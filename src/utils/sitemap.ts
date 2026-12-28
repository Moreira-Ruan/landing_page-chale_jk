import {
  PAGE_LAST_MODIFIED,
  SITE_CONFIG,
  type PageLastModifiedConfig,
} from '../config/site';

export interface SitemapEntry {
  loc: string;
  lastmod: string | null;
  priority: string;
}

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function sanitizeLastMod(date: string | null | undefined): string | null {
  if (!date || !ISO_DATE_PATTERN.test(date)) {
    return null;
  }
  return date;
}

/**
 * Constrói a lista de URLs do sitemap.xml a partir de uma única fonte de verdade
 * (`SITE_CONFIG.domain` + `PAGE_LAST_MODIFIED`).
 */
export function buildSitemapEntries(
  activePromotionSlugs: string[],
  lastModifiedConfig: PageLastModifiedConfig = PAGE_LAST_MODIFIED,
  domain: string = SITE_CONFIG.domain,
): SitemapEntry[] {
  const uniqueSlugs = Array.from(
    new Set(
      activePromotionSlugs
        .map((slug) => slug.replace(/^\/+|\/+$/g, ''))
        .filter(Boolean),
    ),
  );

  return [
    {
      loc: `${domain}/`,
      lastmod: sanitizeLastMod(lastModifiedConfig.home),
      priority: '1.0',
    },
    ...uniqueSlugs.map((slug) => ({
      loc: `${domain}/${slug}`,
      lastmod: sanitizeLastMod(lastModifiedConfig.promotions[slug]),
      priority: '0.8',
    })),
    {
      loc: `${domain}/privacidade`,
      lastmod: sanitizeLastMod(lastModifiedConfig.privacy),
      priority: '0.3',
    },
  ];
}

export function buildSitemapXml(
  activePromotionSlugs: string[],
  lastModifiedConfig: PageLastModifiedConfig = PAGE_LAST_MODIFIED,
  domain: string = SITE_CONFIG.domain,
): string {
  const entries = buildSitemapEntries(
    activePromotionSlugs,
    lastModifiedConfig,
    domain,
  );

  const urlBlocks = entries.flatMap((entry) => {
    const lines = ['  <url>', `    <loc>${entry.loc}</loc>`];
    if (entry.lastmod) {
      lines.push(`    <lastmod>${entry.lastmod}</lastmod>`);
    }
    lines.push(`    <priority>${entry.priority}</priority>`, '  </url>');
    return lines;
  });

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urlBlocks,
    '</urlset>',
    '',
  ].join('\n');
}
