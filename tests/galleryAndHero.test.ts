import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

const ROOT_DIR = process.cwd();
const ACCOMMODATION_DIR = path.join(ROOT_DIR, 'src/assets/images/accommodation');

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

test('4. Galeria mantém contadores dinâmicos e evento gallery_open preservado', () => {
  const accSource = fs.readFileSync(
    path.join(ROOT_DIR, 'src/components/AccommodationSection.tsx'),
    'utf8',
  );
  assert.ok(accSource.includes('{mobileSlideIndex + 1} / {totalItems}'));
  assert.ok(accSource.includes('{totalItems} fotos'));
  assert.ok(accSource.includes("trackAnalyticsEvent('gallery_open'"));
});
