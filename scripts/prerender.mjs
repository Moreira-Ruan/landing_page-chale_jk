import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.resolve(ROOT_DIR, 'dist');
const SSR_DIR = path.resolve(ROOT_DIR, 'dist-ssr');

const BASE_ROUTES = [
  { urlPath: '/', htmlRelPath: 'index.html' },
  { urlPath: '/privacidade', htmlRelPath: path.join('privacidade', 'index.html') },
];

const OPTIONAL_PROMOTION_SLUGS = ['reveillon-em-pirenopolis'];

async function main() {
  console.log('Iniciando pré-renderização estática (SSG)...');

  await build({
    root: ROOT_DIR,
    logLevel: 'silent',
    build: {
      ssr: path.resolve(ROOT_DIR, 'src', 'entry-server.tsx'),
      outDir: SSR_DIR,
      emptyOutDir: true,
    },
  });

  try {
    const serverEntryUrl = pathToFileURL(
      path.join(SSR_DIR, 'entry-server.js'),
    ).href;
    const {
      render,
      renderHomeJsonLd,
      renderPromotionJsonLd,
      renderHomeHeadPreloads,
      getIndexablePromotionSlugs,
      renderSitemapXml,
    } = await import(serverEntryUrl);

    const activePromoSlugs =
      typeof getIndexablePromotionSlugs === 'function'
        ? getIndexablePromotionSlugs()
        : [];

    const routes = [...BASE_ROUTES];

    for (const slug of OPTIONAL_PROMOTION_SLUGS) {
      const promoDir = path.join(DIST_DIR, slug);
      if (activePromoSlugs.includes(slug)) {
        routes.push({
          urlPath: `/${slug}`,
          htmlRelPath: path.join(slug, 'index.html'),
        });
      } else {
        // Remove rota promocional do build quando o módulo comercial estiver desativado ou encerrado
        await fs.rm(promoDir, { recursive: true, force: true });
      }
    }

    for (const route of routes) {
      const htmlPath = path.join(DIST_DIR, route.htmlRelPath);
      const template = await fs.readFile(htmlPath, 'utf-8');

      if (!template.includes('<!--app-html-->')) {
        throw new Error(
          `Marcador <!--app-html--> não encontrado em ${route.htmlRelPath}.`,
        );
      }

      const appHtml = render(route.urlPath);
      let finalHtml = template.replace('<!--app-html-->', appHtml);

      if (route.urlPath === '/') {
        if (typeof renderHomeHeadPreloads === 'function') {
          finalHtml = finalHtml.replace(
            '    <!--app-head-preload-->',
            renderHomeHeadPreloads(),
          );
        }

        if (typeof renderHomeJsonLd === 'function') {
          const jsonLdString = renderHomeJsonLd();
          const jsonLdBlockRegex =
            /<script type="application\/ld\+json">[\s\S]*?<\/script>/;
          if (jsonLdBlockRegex.test(finalHtml)) {
            finalHtml = finalHtml.replace(
              jsonLdBlockRegex,
              `<script type="application/ld+json">\n${jsonLdString}\n    </script>`,
            );
          }
        }
      } else if (
        route.urlPath !== '/privacidade' &&
        typeof renderPromotionJsonLd === 'function'
      ) {
        const jsonLdString = renderPromotionJsonLd(route.urlPath);
        if (jsonLdString) {
          const scriptBlock = `<script type="application/ld+json">\n${jsonLdString}\n    </script>`;
          if (finalHtml.includes('<!--app-json-ld-->')) {
            finalHtml = finalHtml.replace('<!--app-json-ld-->', scriptBlock);
          } else {
            const jsonLdBlockRegex =
              /<script type="application\/ld\+json">[\s\S]*?<\/script>/;
            if (jsonLdBlockRegex.test(finalHtml)) {
              finalHtml = finalHtml.replace(jsonLdBlockRegex, scriptBlock);
            }
          }
        } else {
          finalHtml = finalHtml.replace('    <!--app-json-ld-->\n', '');
        }
      }

      await fs.writeFile(htmlPath, finalHtml, 'utf-8');

      console.log(
        `Pré-renderização concluída em ${route.htmlRelPath} (${(finalHtml.length / 1024).toFixed(1)} kB).`,
      );
    }

    // Atualiza dist/sitemap.xml a partir da configuração centralizada em src/config/site.ts
    const sitemapPath = path.join(DIST_DIR, 'sitemap.xml');
    const sitemapXml = renderSitemapXml(activePromoSlugs);
    await fs.writeFile(sitemapPath, sitemapXml, 'utf-8');
  } finally {
    await fs.rm(SSR_DIR, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error('Erro na pré-renderização estática:', err);
  process.exit(1);
});
