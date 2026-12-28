import assert from 'node:assert/strict';
import fs from 'node:fs';
import { register } from 'node:module';
import path from 'node:path';
import test from 'node:test';

const WEBP_STUB_LOADER =
  'export function load(url, context, nextLoad) { if (url.endsWith(".webp")) { return { format: "module", shortCircuit: true, source: "export default " + JSON.stringify(url) + ";" }; } return nextLoad(url, context); }';
register(`data:text/javascript,${encodeURIComponent(WEBP_STUB_LOADER)}`);

const galleryModule = await import('../src/data/gallery.ts');

const ROOT_DIR = process.cwd();
const ACCOMMODATION_DIR = path.join(ROOT_DIR, 'src/assets/images/accommodation');

function readWebpDimensions(filePath: string): { width: number; height: number } {
  const buf = fs.readFileSync(filePath);
  const fourcc = buf.toString('ascii', 12, 16);
  if (fourcc === 'VP8 ') {
    return {
      width: buf.readUInt16LE(26) & 0x3fff,
      height: buf.readUInt16LE(28) & 0x3fff,
    };
  }
  if (fourcc === 'VP8L') {
    const bits = buf.readUInt32LE(21);
    return {
      width: (bits & 0x3fff) + 1,
      height: ((bits >> 14) & 0x3fff) + 1,
    };
  }
  if (fourcc === 'VP8X') {
    return {
      width: (buf[24] | (buf[25] << 8) | (buf[26] << 16)) + 1,
      height: (buf[27] | (buf[28] << 8) | (buf[29] << 16)) + 1,
    };
  }
  throw new Error(`Formato WebP não suportado em ${filePath}`);
}

const EXPECTED_SLUGS = [
  'hidromassagem',
  'fachada-ampla-horizontal',
  'quarto-horizontal',
  'sala-horizontal',
  'cozinha-horizontal',
  'visao-fundo-horizontal',
  'mesa-jantar-horizontal',
  'fachada',
  'balcao-horizontal',
  'banheiro',
  'quarto',
  'sala-cortina',
  'cozinha-vertical',
  'hidromassagem-horizontal',
  'mesa-jantar-vertical',
  'fachada-horizontal',
  'visao-fundo-vertical',
  'mesa-horizontal',
  'balcao-vertical',
  'banheiro-horizontal',
  'sala-mesa-vista',
  'mesa-jantar',
  'sala',
] as const;

test('1. Galeria possui 23 fotografias e 69 variantes WebP válidas no diretório accommodation', () => {
  const files = fs
    .readdirSync(ACCOMMODATION_DIR)
    .filter((f) => f.endsWith('.webp'));
  assert.equal(files.length, 69);

  for (const slug of EXPECTED_SLUGS) {
    for (const size of ['600', '1080', '1800']) {
      const filePath = path.join(ACCOMMODATION_DIR, `${slug}-${size}.webp`);
      assert.equal(
        fs.existsSync(filePath),
        true,
        `Variante ausente: ${slug}-${size}.webp`,
      );
    }
  }
});

test('2. gallery.ts registra 23 itens com IDs e slugs únicos e mosaico atualizado', () => {
  const gallerySource = fs.readFileSync(
    path.join(ROOT_DIR, 'src/data/gallery.ts'),
    'utf8',
  );

  const ids = [...gallerySource.matchAll(/id:\s*'([^']+)'/g)].map((m) => m[1]);
  const slugs = [...gallerySource.matchAll(/slug:\s*'([^']+)'/g)].map(
    (m) => m[1],
  );

  assert.equal(ids.length, 23);
  assert.equal(slugs.length, 23);
  assert.equal(new Set(ids).size, 23);
  assert.equal(new Set(slugs).size, 23);

  for (const expectedSlug of EXPECTED_SLUGS) {
    assert.ok(slugs.includes(expectedSlug), `Slug ausente em gallery.ts: ${expectedSlug}`);
  }

  const mosaicBlock = gallerySource.match(
    /export const MOSAIC_FEATURED_SLUGS = \[([\s\S]*?)\] as const;/,
  )?.[1];
  assert.ok(mosaicBlock);
  const mosaicSlugs = [...mosaicBlock.matchAll(/'([^']+)'/g)].map((m) => m[1]);
  assert.deepEqual(mosaicSlugs, [
    'hidromassagem',
    'fachada-ampla-horizontal',
    'quarto-horizontal',
    'sala-horizontal',
    'cozinha-horizontal',
  ]);

  assert.ok(
    gallerySource.includes('export const HERO_BACKGROUND_URL = fachadaAmplaHorizontal1800;'),
  );
  assert.ok(
    gallerySource.includes('small: fachada600,\n  medium: fachada1080,\n  large: fachada1800,'),
  );
});

test('3. Hero desktop usa nova fachada, Hero mobile preservada e background.webp removido', () => {
  assert.equal(
    fs.existsSync(path.join(ROOT_DIR, 'public/background.webp')),
    false,
  );

  const heroSource = fs.readFileSync(
    path.join(ROOT_DIR, 'src/components/HeroSection.tsx'),
    'utf8',
  );
  assert.ok(heroSource.includes('HERO_DESKTOP_SOURCES'));
  assert.ok(heroSource.includes('HERO_MOBILE_SOURCES'));
  assert.ok(heroSource.includes('width={1800}'));
  assert.ok(heroSource.includes('height={1350}'));
  assert.ok(heroSource.includes('loading="eager"'));
  assert.ok(heroSource.includes('fetchPriority="high"'));

  const entryServer = fs.readFileSync(
    path.join(ROOT_DIR, 'src/entry-server.tsx'),
    'utf8',
  );
  assert.ok(entryServer.includes('media="(min-width: 768px)"'));
  assert.ok(entryServer.includes('media="(max-width: 767px)"'));
  assert.ok(entryServer.includes('HERO_DESKTOP_SOURCES'));
  assert.ok(entryServer.includes('HERO_MOBILE_SOURCES'));

  const indexHtml = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf8');
  assert.equal(indexHtml.includes('background.webp'), false);
});

test('4. Galeria mantém curadoria responsiva, contadores dinâmicos e evento gallery_open preservado', () => {
  const accSource = fs.readFileSync(
    path.join(ROOT_DIR, 'src/components/AccommodationSection.tsx'),
    'utf8',
  );
  assert.ok(accSource.includes('getGalleryItemsForDevice'));
  assert.ok(accSource.includes('resolveGalleryIndexInCollection'));
  assert.ok(accSource.includes('{mobileSlideIndex + 1} / {totalItems}'));
  assert.ok(accSource.includes('{totalItems} fotos'));
  assert.ok(accSource.includes("trackAnalyticsEvent('gallery_open'"));
  assert.equal(accSource.includes('window.innerWidth'), false);

  const lightboxSource = fs.readFileSync(
    path.join(ROOT_DIR, 'src/components/PhotoLightbox.tsx'),
    'utf8',
  );
  assert.ok(lightboxSource.includes('{activeIndex + 1} / {totalItems}'));
  assert.ok(lightboxSource.includes('resolveGalleryIndexInCollection'));
});

test('5. Classificação por dimensões reais e coleções desktop (11) e mobile (12)', () => {
  const {
    GALLERY_ITEMS,
    DESKTOP_GALLERY_SLUGS,
    MOBILE_GALLERY_SLUGS,
    getGalleryItemOrientation,
    getDesktopGalleryItems,
    getMobileGalleryItems,
    getGalleryItemsForDevice,
  } = galleryModule;

  assert.equal(GALLERY_ITEMS.length, 23);

  for (const item of GALLERY_ITEMS) {
    const dims1080 = readWebpDimensions(
      path.join(ACCOMMODATION_DIR, `${item.slug}-1080.webp`),
    );
    assert.equal(item.width, dims1080.width, `Largura divergente para ${item.slug}`);
    assert.equal(item.height, dims1080.height, `Altura divergente para ${item.slug}`);

    const expectedOrientation =
      dims1080.width >= dims1080.height ? 'horizontal' : 'vertical';
    assert.equal(getGalleryItemOrientation(item), expectedOrientation);
  }

  const desktopItems = getDesktopGalleryItems();
  const mobileItems = getMobileGalleryItems();

  assert.equal(desktopItems.length, 11);
  assert.equal(mobileItems.length, 12);
  assert.deepEqual(
    desktopItems.map((i) => i.slug),
    [...DESKTOP_GALLERY_SLUGS],
  );
  assert.deepEqual(
    mobileItems.map((i) => i.slug),
    [...MOBILE_GALLERY_SLUGS],
  );
  assert.ok(desktopItems.every((i) => getGalleryItemOrientation(i) === 'horizontal'));
  assert.ok(mobileItems.every((i) => getGalleryItemOrientation(i) === 'vertical'));
  assert.deepEqual(getGalleryItemsForDevice(true), desktopItems);
  assert.deepEqual(getGalleryItemsForDevice(false), mobileItems);
});

test('6. Equivalências, abertura pelo mosaico e preservação de índice ao alternar dispositivo', () => {
  const {
    GALLERY_ITEMS,
    MOSAIC_FEATURED_SLUGS,
    getGalleryItemOrientation,
    getDesktopGalleryItems,
    getMobileGalleryItems,
    getMosaicGalleryItems,
    resolveGalleryIndexInCollection,
  } = galleryModule;

  const bySlug = new Map(GALLERY_ITEMS.map((i) => [i.slug, i]));
  const desktopItems = getDesktopGalleryItems();
  const mobileItems = getMobileGalleryItems();
  const mosaicItems = getMosaicGalleryItems();

  assert.deepEqual(
    mosaicItems.map((i) => i.slug),
    [...MOSAIC_FEATURED_SLUGS],
  );

  // Toda foto deve possuir equivalente válido na orientação oposta
  for (const item of GALLERY_ITEMS) {
    assert.ok(item.equivalentSlug, `Falta equivalentSlug em ${item.slug}`);
    const eq = bySlug.get(item.equivalentSlug);
    assert.ok(eq, `equivalentSlug inválido em ${item.slug}: ${item.equivalentSlug}`);
    assert.notEqual(
      getGalleryItemOrientation(item),
      getGalleryItemOrientation(eq),
      `Equivalente de ${item.slug} deveria ter orientação oposta`,
    );
  }

  // Mosaico desktop: hidromassagem vertical abre hidromassagem-horizontal
  const hidroVertical = mosaicItems[0];
  assert.equal(hidroVertical.slug, 'hidromassagem');
  const resolvedHidroDesktopIdx = resolveGalleryIndexInCollection(
    hidroVertical,
    desktopItems,
  );
  assert.equal(
    desktopItems[resolvedHidroDesktopIdx]?.slug,
    'hidromassagem-horizontal',
  );

  // Os demais 4 itens do mosaico abrem diretamente sua versão correspondente no desktop
  for (const item of mosaicItems.slice(1)) {
    const idx = resolveGalleryIndexInCollection(item, desktopItems);
    assert.equal(desktopItems[idx]?.slug, item.slug);
  }

  // Alternância entre coleções sempre retorna índices válidos e preserva o equivalente
  for (const dItem of desktopItems) {
    const mIdx = resolveGalleryIndexInCollection(dItem, mobileItems);
    assert.ok(mIdx >= 0 && mIdx < mobileItems.length);
    assert.equal(mobileItems[mIdx]?.slug, dItem.equivalentSlug);
  }

  for (const mItem of mobileItems) {
    const dIdx = resolveGalleryIndexInCollection(mItem, desktopItems);
    assert.ok(dIdx >= 0 && dIdx < desktopItems.length);
    assert.equal(desktopItems[dIdx]?.slug, mItem.equivalentSlug);
  }
});
