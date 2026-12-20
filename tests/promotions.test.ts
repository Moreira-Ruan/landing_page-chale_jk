import assert from 'node:assert/strict';
import test from 'node:test';
import { PROMOTIONS } from '../src/data/promotions';
import { calculatePricingQuote } from '../src/utils/pricing';
import {
  isPromotionFeaturedOnHome,
  isPromotionPageAccessible,
  resolveEffectivePromotionStatus,
} from '../src/utils/promotions';
import { buildWhatsAppMessage } from '../src/utils/whatsapp';

const REF_DATE = '2026-12-19';
const reveillon = PROMOTIONS.find((p) => p.id === 'reveillon-2027')!;

test('1. Réveillon pacote de 3 noites (29/12/2026 -> 01/01/2027)', () => {
  const quote = calculatePricingQuote({
    checkIn: '2026-12-29',
    checkOut: '2027-01-01',
    referenceToday: REF_DATE,
  });
  assert.equal(quote.valid, true);
  assert.equal(quote.appliedCampaign?.id, 'reveillon-2027');
  assert.equal(quote.totalCents, 374700);
  assert.equal(quote.depositCents, 112410);
  assert.equal(quote.remainingBalanceCents, 262290);
});

test('2. Réveillon com 1 noite adicional (29/12/2026 -> 02/01/2027)', () => {
  const quote = calculatePricingQuote({
    checkIn: '2026-12-29',
    checkOut: '2027-01-02',
    referenceToday: REF_DATE,
  });
  assert.equal(quote.valid, true);
  assert.equal(quote.subtotalCents, 449600);
  assert.equal(quote.discountCents, 7490);
  assert.equal(quote.totalCents, 442110);
  assert.equal(quote.depositCents, 132633);
  assert.equal(quote.remainingBalanceCents, 309477);
});

test('3. Réveillon com duração insuficiente (30/12/2026 -> 01/01/2027)', () => {
  const quote = calculatePricingQuote({
    checkIn: '2026-12-30',
    checkOut: '2027-01-01',
    referenceToday: REF_DATE,
  });
  assert.equal(quote.valid, false);
  assert.equal(quote.restrictions[0]?.code, 'MIN_STAY_REVEILLON');
});

test('4. Período sem a noite da virada (29/12/2026 -> 31/12/2026) não é aceito como Réveillon', () => {
  const quote = calculatePricingQuote({
    checkIn: '2026-12-29',
    checkOut: '2026-12-31',
    referenceToday: REF_DATE,
  });
  assert.equal(quote.appliedCampaign, null);
  assert.notEqual(quote.appliedRateType, 'reveillon_package');
});

test('5 & 6. Alteração de datas e geração correta da mensagem do WhatsApp (direta e com orçamento)', () => {
  const directMsg = buildWhatsAppMessage({
    type: 'promotion',
    campaign: reveillon,
  });
  assert.match(directMsg, /Réveillon 2027 para 2 pessoas/);
  assert.match(directMsg, /três noites, no valor de R\$\s*3\.747,00/);
  assert.equal(directMsg.includes('\uFFFD'), false);

  const quote1 = calculatePricingQuote({
    checkIn: '2026-12-29',
    checkOut: '2027-01-01',
    referenceToday: REF_DATE,
  });
  const msg1 = buildWhatsAppMessage({
    type: 'availability',
    inquiry: {
      checkIn: '2026-12-29',
      checkOut: '2027-01-01',
      adults: 2,
      promotionSlug: 'reveillon-2027',
    },
    quote: quote1,
  });
  assert.match(msg1, /disponibilidade para o Réveillon 2027/);
  assert.match(msg1, /Pacote de Réveillon: R\$\s*3\.747,00/);
  assert.match(msg1, /\*Total estimado: R\$\s*3\.747,00\*/);

  // Alteração para 4 noites (30/12 -> 03/01: 3 principais + 02/01 sábado R$ 799,00 - 10% R$ 79,90)
  const quote2 = calculatePricingQuote({
    checkIn: '2026-12-30',
    checkOut: '2027-01-03',
    referenceToday: REF_DATE,
  });
  const msg2 = buildWhatsAppMessage({
    type: 'availability',
    inquiry: {
      checkIn: '2026-12-30',
      checkOut: '2027-01-03',
      adults: 2,
      promotionSlug: 'reveillon-2027',
    },
    quote: quote2,
  });
  assert.match(msg2, /Entrada: 30\/12\/2026/);
  assert.match(msg2, /Saída: 03\/01\/2027/);
  assert.match(msg2, /Diária adicional: R\$\s*799,00/);
  assert.match(msg2, /10% nas noites adicionais: R\$\s*79,90/);
});

test('7. Simulação de campanha ativa no modo comercial e oculta no modo pré-lançamento', () => {
  assert.equal(
    isPromotionFeaturedOnHome(reveillon, {
      isPreview: false,
      promotionsEnabled: true,
      todayStr: REF_DATE,
    }),
    true,
  );
  assert.equal(
    isPromotionFeaturedOnHome(reveillon, {
      isPreview: false,
      promotionsEnabled: false,
      todayStr: REF_DATE,
    }),
    false,
  );
});

test('8. Simulação de campanha encerrada automaticamente após a virada (01/01/2027)', () => {
  const statusAfterTurn = resolveEffectivePromotionStatus(
    reveillon,
    '2027-01-01',
    [],
  );
  assert.equal(statusAfterTurn, 'ended');
  assert.equal(
    isPromotionFeaturedOnHome(reveillon, {
      isPreview: false,
      promotionsEnabled: true,
      todayStr: '2027-01-01',
      blockedPeriods: [],
    }),
    false,
  );
});

test('9. Simulação de campanha vendida (manual sold_out ou bloqueio na noite da virada)', () => {
  const soldOutManual = resolveEffectivePromotionStatus(
    { ...reveillon, status: 'sold_out' },
    REF_DATE,
    [],
  );
  assert.equal(soldOutManual, 'sold_out');

  const soldOutByBlock = resolveEffectivePromotionStatus(reveillon, REF_DATE, [
    {
      id: 'ical-reveillon',
      startDate: '2026-12-31',
      endDate: '2027-01-01',
      source: 'airbnb_ical',
    },
  ]);
  assert.equal(soldOutByBlock, 'sold_out');
  assert.equal(
    isPromotionFeaturedOnHome(reveillon, {
      isPreview: false,
      promotionsEnabled: true,
      todayStr: REF_DATE,
      blockedPeriods: [
        {
          id: 'ical-reveillon',
          startDate: '2026-12-31',
          endDate: '2027-01-01',
          source: 'airbnb_ical',
        },
      ],
    }),
    false,
  );
  assert.equal(
    isPromotionPageAccessible(reveillon, {
      isPreview: false,
      promotionsEnabled: true,
      todayStr: REF_DATE,
    }),
    true,
  );
});

test('10. Reservas comuns continuam funcionando normalmente', () => {
  const common = calculatePricingQuote({
    checkIn: '2027-01-15',
    checkOut: '2027-01-17',
    referenceToday: REF_DATE,
  });
  assert.equal(common.valid, true);
  assert.equal(common.appliedCampaign, null);
  assert.equal(common.totalCents, 154800);
});
