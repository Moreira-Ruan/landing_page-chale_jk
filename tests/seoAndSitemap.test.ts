import assert from 'node:assert/strict';
import test from 'node:test';
import { ACCOMMODATION } from '../src/data/accommodation';
import { PAGE_LAST_MODIFIED, SITE_CONFIG } from '../src/config/site';
import { PROMOTIONS } from '../src/data/promotions';
import { resolveEffectivePromotionStatus } from '../src/utils/promotions';
import { buildSitemapEntries, buildSitemapXml } from '../src/utils/sitemap';

test('1. Sitemap usa datas independentes por página e omite lastmod quando ausente', () => {
  const entries = buildSitemapEntries(['reveillon-em-pirenopolis', 'futura-campanha']);
  assert.equal(entries.length, 4);

  const home = entries.find((e) => e.loc === `${SITE_CONFIG.domain}/`);
  const reveillon = entries.find(
    (e) => e.loc === `${SITE_CONFIG.domain}/reveillon-em-pirenopolis`,
  );
  const future = entries.find(
    (e) => e.loc === `${SITE_CONFIG.domain}/futura-campanha`,
  );
  const privacy = entries.find(
    (e) => e.loc === `${SITE_CONFIG.domain}/privacidade`,
  );

  assert.equal(home?.lastmod, PAGE_LAST_MODIFIED.home);
  assert.equal(reveillon?.lastmod, '2026-12-27');
  assert.equal(privacy?.lastmod, '2026-12-19');
  assert.equal(future?.lastmod, null);

  const xml = buildSitemapXml(['futura-campanha']);
  assert.ok(!xml.includes('reveillon-em-pirenopolis'));
  assert.ok(xml.includes(`<loc>${SITE_CONFIG.domain}/futura-campanha</loc>\n    <priority>0.8</priority>`));
});

test('2. Sitemap deduplica slugs e preserva domínio canônico', () => {
  const entries = buildSitemapEntries([
    'reveillon-em-pirenopolis',
    '/reveillon-em-pirenopolis/',
  ]);
  assert.equal(
    entries.filter((e) => e.loc.includes('reveillon-em-pirenopolis')).length,
    1,
  );
  assert.ok(entries.every((e) => e.loc.startsWith('https://www.chalejkpiri.com.br/')));
});

test('3. PAGE_LAST_MODIFIED mantém datas independentes em formato YYYY-MM-DD', () => {
  assert.match(PAGE_LAST_MODIFIED.home ?? '', /^\d{4}-\d{2}-\d{2}$/);
  assert.match(PAGE_LAST_MODIFIED.privacy ?? '', /^\d{4}-\d{2}-\d{2}$/);
  assert.notEqual(PAGE_LAST_MODIFIED.home, PAGE_LAST_MODIFIED.privacy);
  assert.equal(
    PAGE_LAST_MODIFIED.promotions['reveillon-em-pirenopolis'],
    '2026-12-27',
  );
});

test('4. Identidade comercial e dados da acomodação consistentes com o Perfil do Google', () => {
  assert.equal(ACCOMMODATION.name, 'Chalé JK Pirenópolis');
  assert.equal(SITE_CONFIG.name, 'Chalé JK');
  assert.equal(SITE_CONFIG.domain, 'https://www.chalejkpiri.com.br');
  assert.equal(SITE_CONFIG.contact.whatsappDirectNumber, '5562992600095');
  assert.equal(SITE_CONFIG.location.city, 'Pirenópolis');
  assert.equal(SITE_CONFIG.location.state, 'Goiás');
  assert.equal(ACCOMMODATION.maxGuests.value, 2);
  assert.equal(ACCOMMODATION.bedrooms.value, 1);
  assert.equal(ACCOMMODATION.bedType.value, 'Queen size');
});

test('5. Campanha de Réveillon transiciona para sold_out e ended conforme regras sazonais', () => {
  const reveillon = PROMOTIONS.find((p) => p.id === 'reveillon-2027')!;
  assert.equal(resolveEffectivePromotionStatus(reveillon, '2026-12-27', []), 'active');
  assert.equal(
    resolveEffectivePromotionStatus(reveillon, '2026-12-27', [
      {
        id: 'test-block-turn',
        startDate: '2026-12-31',
        endDate: '2027-01-01',
        source: 'airbnb_ical',
      },
    ]),
    'sold_out',
  );
  assert.equal(resolveEffectivePromotionStatus(reveillon, '2027-01-01', []), 'ended');
});
