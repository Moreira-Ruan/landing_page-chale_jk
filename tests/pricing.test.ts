import assert from 'node:assert/strict';
import test from 'node:test';
import { getTodayInSaoPaulo } from '../src/utils/dates';
import { calculatePricingQuote } from '../src/utils/pricing';

const REF_2026 = '2026-12-19';
const REF_2027 = '2027-01-02';

test('1. Diárias individuais de segunda, terça e quarta (R$ 649,00)', () => {
  const seg = calculatePricingQuote({
    checkIn: '2027-01-11',
    checkOut: '2027-01-12',
    referenceToday: REF_2027,
  });
  assert.equal(seg.valid, true);
  assert.equal(seg.nights, 1);
  assert.equal(seg.totalCents, 64900);

  const ter = calculatePricingQuote({
    checkIn: '2027-01-12',
    checkOut: '2027-01-13',
    referenceToday: REF_2027,
  });
  assert.equal(ter.valid, true);
  assert.equal(ter.totalCents, 64900);

  const qua = calculatePricingQuote({
    checkIn: '2027-01-13',
    checkOut: '2027-01-14',
    referenceToday: REF_2027,
  });
  assert.equal(qua.valid, true);
  assert.equal(qua.totalCents, 64900);
});

test('2 & 3. Uma diária de quinta com saída na sexta (R$ 749,00, sem mínimo de 2 noites)', () => {
  const qui = calculatePricingQuote({
    checkIn: '2027-01-14',
    checkOut: '2027-01-15',
    referenceToday: REF_2027,
  });
  assert.equal(qui.valid, true);
  assert.equal(qui.nights, 1);
  assert.equal(qui.totalCents, 74900);
  assert.equal(qui.restrictions.length, 0);
});

test('4 & 5. Estadia mínima de final de semana (sexta, sábado ou domingo->segunda de 1 noite não permitida)', () => {
  const sex = calculatePricingQuote({
    checkIn: '2027-01-15',
    checkOut: '2027-01-16',
    referenceToday: REF_2027,
  });
  assert.equal(sex.valid, false);
  assert.equal(sex.totalCents, null);
  assert.equal(sex.restrictions[0]?.code, 'MIN_STAY_WEEKEND');

  const sab = calculatePricingQuote({
    checkIn: '2027-01-16',
    checkOut: '2027-01-17',
    referenceToday: REF_2027,
  });
  assert.equal(sab.valid, false);
  assert.equal(sab.totalCents, null);
  assert.equal(sab.restrictions[0]?.code, 'MIN_STAY_WEEKEND');

  const dom = calculatePricingQuote({
    checkIn: '2027-01-17',
    checkOut: '2027-01-18',
    referenceToday: REF_2027,
  });
  assert.equal(dom.valid, false);
  assert.equal(dom.totalCents, null);
  assert.equal(dom.restrictions[0]?.code, 'MIN_STAY_WEEKEND');
});

test('6. Duas noites de final de semana (sex->dom R$ 1.548,00; sáb->seg R$ 1.598,00)', () => {
  const sexDom = calculatePricingQuote({
    checkIn: '2027-01-15',
    checkOut: '2027-01-17',
    referenceToday: REF_2027,
  });
  assert.equal(sexDom.valid, true);
  assert.equal(sexDom.nights, 2);
  assert.equal(sexDom.subtotalCents, 154800);
  assert.equal(sexDom.discountCents, 0);
  assert.equal(sexDom.totalCents, 154800);

  const sabSeg = calculatePricingQuote({
    checkIn: '2027-01-16',
    checkOut: '2027-01-18',
    referenceToday: REF_2027,
  });
  assert.equal(sabSeg.valid, true);
  assert.equal(sabSeg.nights, 2);
  assert.equal(sabSeg.totalCents, 159800);
});

test('7 & 9. Três noites em dias comuns (seg->qui) com desconto de 10%', () => {
  const segQui = calculatePricingQuote({
    checkIn: '2027-01-11',
    checkOut: '2027-01-14',
    referenceToday: REF_2027,
  });
  assert.equal(segQui.valid, true);
  assert.equal(segQui.appliedRateType, 'extended_stay_discount');
  assert.equal(segQui.subtotalCents, 194700);
  assert.equal(segQui.discountPercentage, 10);
  assert.equal(segQui.discountCents, 19470);
  assert.equal(segQui.totalSavingsCents, 19470);
  assert.equal(segQui.totalCents, 175230);
});

test('8. Três noites incluindo final de semana (qui->dom e sex->seg) com desconto de 10%', () => {
  const quiDom = calculatePricingQuote({
    checkIn: '2027-01-14',
    checkOut: '2027-01-17',
    referenceToday: REF_2027,
  });
  assert.equal(quiDom.valid, true);
  assert.equal(quiDom.subtotalCents, 229700);
  assert.equal(quiDom.discountCents, 22970);
  assert.equal(quiDom.totalCents, 206730);

  const sexSeg = calculatePricingQuote({
    checkIn: '2027-01-15',
    checkOut: '2027-01-18',
    referenceToday: REF_2027,
  });
  assert.equal(sexSeg.valid, true);
  assert.equal(sexSeg.subtotalCents, 234700);
  assert.equal(sexSeg.discountCents, 23470);
  assert.equal(sexSeg.totalCents, 211230);
});

test('10. Reserva de 3 noites contendo feriado (3 × R$ 899,00 = R$ 2.697,00, sem desconto)', () => {
  // 2027-04-21 é quarta-feira (Tiradentes)
  const res = calculatePricingQuote({
    checkIn: '2027-04-19',
    checkOut: '2027-04-22',
    referenceToday: REF_2027,
  });
  assert.equal(res.valid, true);
  assert.equal(res.appliedRateType, 'holiday');
  assert.equal(res.nights, 3);
  assert.equal(res.subtotalCents, 269700);
  assert.equal(res.discountCents, 0);
  assert.equal(res.totalCents, 269700);
  assert.equal(res.identifiedHolidays[0]?.name, 'Tiradentes');
});

test('11. Check-out realizado em feriado NÃO aplica tarifa de feriado', () => {
  // Check-in 20/04 (terça), check-out 21/04 (Tiradentes)
  const res = calculatePricingQuote({
    checkIn: '2027-04-20',
    checkOut: '2027-04-21',
    referenceToday: REF_2027,
  });
  assert.equal(res.valid, true);
  assert.equal(res.appliedRateType, 'standard');
  assert.equal(res.totalCents, 64900);
  assert.equal(res.identifiedHolidays.length, 0);
});

test('12. Reserva de 1 noite em feriado fora do final de semana é permitida (R$ 899,00)', () => {
  const res = calculatePricingQuote({
    checkIn: '2027-04-21',
    checkOut: '2027-04-22',
    referenceToday: REF_2027,
  });
  assert.equal(res.valid, true);
  assert.equal(res.nights, 1);
  assert.equal(res.appliedRateType, 'holiday');
  assert.equal(res.totalCents, 89900);
});

test('13. Dois feriados dentro da mesma reserva mantêm R$ 899,00 por noite sem desconto', () => {
  // 15/11 (Proclamação) e 20/11 (Consciência Negra) em novembro de 2027
  const res = calculatePricingQuote({
    checkIn: '2027-11-15',
    checkOut: '2027-11-21',
    referenceToday: REF_2027,
  });
  assert.equal(res.valid, true);
  assert.equal(res.nights, 6);
  assert.equal(res.identifiedHolidays.length, 2);
  assert.equal(res.discountCents, 0);
  assert.equal(res.totalCents, 6 * 89900);
});

test('14. Réveillon 2027 iniciando em 29, 30 e 31 de dezembro (3 × R$ 1.249,00 = R$ 3.747,00)', () => {
  for (const [checkIn, checkOut] of [
    ['2026-12-29', '2027-01-01'],
    ['2026-12-30', '2027-01-02'],
    ['2026-12-31', '2027-01-03'],
  ] as const) {
    const res = calculatePricingQuote({
      checkIn,
      checkOut,
      referenceToday: REF_2026,
    });
    assert.equal(res.valid, true);
    assert.equal(res.appliedRateType, 'reveillon_package');
    assert.equal(res.nights, 3);
    assert.equal(res.totalCents, 374700);
    assert.equal(res.depositCents, 112410);
    assert.equal(res.remainingBalanceCents, 262290);
    assert.equal(res.appliedCampaign?.id, 'reveillon-2027');
  }
});

test('15. Réveillon com menos de três noites retorna restrição de estadia mínima', () => {
  const res = calculatePricingQuote({
    checkIn: '2026-12-30',
    checkOut: '2027-01-01',
    referenceToday: REF_2026,
  });
  assert.equal(res.valid, false);
  assert.equal(res.totalCents, null);
  assert.equal(res.restrictions[0]?.code, 'MIN_STAY_REVEILLON');
});

test('16. Réveillon com noites adicionais (4ª noite com tarifa normal e desconto provisório de 10% só na adicional)', () => {
  // 29/12 a 02/01: 3 noites principais (374700) + 01/01 sexta (74900)
  // Desconto provisório 10% só sobre 74900 = 7490 => total 442110
  const withDiscount = calculatePricingQuote({
    checkIn: '2026-12-29',
    checkOut: '2027-01-02',
    referenceToday: REF_2026,
  });
  assert.equal(withDiscount.valid, true);
  assert.equal(withDiscount.nights, 4);
  assert.equal(withDiscount.subtotalCents, 449600);
  assert.equal(withDiscount.discountCents, 7490);
  assert.equal(withDiscount.totalCents, 442110);

  const withoutDiscount = calculatePricingQuote({
    checkIn: '2026-12-29',
    checkOut: '2027-01-02',
    referenceToday: REF_2026,
    configOverride: {
      reveillonPackage: {
        id: 'reveillon-2027',
        name: 'Réveillon 2027',
        firstEligibleCheckIn: '2026-12-29',
        mandatoryTurnNight: '2026-12-31',
        minimumNights: 3,
        mainPackageNights: 3,
        nightlyRateCents: 124900,
        capacityAdults: 2,
        additionalNightsDiscount: {
          enabled: false,
          minTotalNights: 4,
          percentage: 10,
          provisionalPendingConfirmation: true,
        },
      },
    },
  });
  assert.equal(withoutDiscount.valid, true);
  assert.equal(withoutDiscount.discountCents, 0);
  assert.equal(withoutDiscount.totalCents, 449600);
});

test('17. Reserva iniciada antes de 29/12 atravessando a virada exige consulta manual', () => {
  const res = calculatePricingQuote({
    checkIn: '2026-12-27',
    checkOut: '2027-01-02',
    referenceToday: REF_2026,
  });
  assert.equal(res.valid, false);
  assert.equal(res.requiresManualConsultation, true);
  assert.equal(res.totalCents, null);
  assert.equal(res.restrictions[0]?.code, 'MANUAL_CONSULTATION_REQUIRED');
});

test('18, 19, 20, 21 & 22. Validação de datas anteriores à abertura, passadas, inválidas, iguais e invertidas', () => {
  const beforeOpening = calculatePricingQuote({
    checkIn: '2026-12-24',
    checkOut: '2026-12-26',
    referenceToday: '2026-12-19',
  });
  assert.equal(beforeOpening.valid, false);
  assert.equal(beforeOpening.restrictions[0]?.code, 'BEFORE_OPENING');

  const past = calculatePricingQuote({
    checkIn: '2027-01-05',
    checkOut: '2027-01-07',
    referenceToday: '2027-01-10',
  });
  assert.equal(past.valid, false);
  assert.equal(past.restrictions[0]?.code, 'PAST_DATE');

  const invalid = calculatePricingQuote({
    checkIn: '2027-02-30',
    checkOut: '2027-03-02',
    referenceToday: REF_2027,
  });
  assert.equal(invalid.valid, false);
  assert.equal(invalid.restrictions[0]?.code, 'INVALID_DATE_FORMAT');

  const equal = calculatePricingQuote({
    checkIn: '2027-01-11',
    checkOut: '2027-01-11',
    referenceToday: REF_2027,
  });
  assert.equal(equal.valid, false);
  assert.equal(equal.restrictions[0]?.code, 'INVALID_DATE_ORDER');

  const reversed = calculatePricingQuote({
    checkIn: '2027-01-14',
    checkOut: '2027-01-11',
    referenceToday: REF_2027,
  });
  assert.equal(reversed.valid, false);
  assert.equal(reversed.restrictions[0]?.code, 'INVALID_DATE_ORDER');
});

test('23, 24, 25 & 26. Bloqueio de 23/01/2027 em intervalo semiaberto [2027-01-23, 2027-01-24)', () => {
  const blocked = calculatePricingQuote({
    checkIn: '2027-01-23',
    checkOut: '2027-01-25',
    referenceToday: REF_2027,
  });
  assert.equal(blocked.valid, false);
  assert.equal(blocked.restrictions[0]?.code, 'BLOCKED_PERIOD');

  const crossing = calculatePricingQuote({
    checkIn: '2027-01-22',
    checkOut: '2027-01-25',
    referenceToday: REF_2027,
  });
  assert.equal(crossing.valid, false);
  assert.equal(crossing.restrictions[0]?.code, 'BLOCKED_PERIOD');

  const checkoutOnBlocked = calculatePricingQuote({
    checkIn: '2027-01-21',
    checkOut: '2027-01-23',
    referenceToday: REF_2027,
  });
  assert.equal(checkoutOnBlocked.valid, true);
  assert.equal(checkoutOnBlocked.nights, 2);

  const checkinAfterBlocked = calculatePricingQuote({
    checkIn: '2027-01-24',
    checkOut: '2027-01-26',
    referenceToday: REF_2027,
  });
  assert.equal(checkinAfterBlocked.valid, true);
  assert.equal(checkinAfterBlocked.nights, 2);
});

test('27. Arredondamento monetário, cálculo de sinal (30%) e consistência sinal + saldo = total', () => {
  // Segunda a quinta: total 175230 => sinal 30% = 52569, saldo = 122661
  const segQui = calculatePricingQuote({
    checkIn: '2027-01-11',
    checkOut: '2027-01-14',
    referenceToday: REF_2027,
  });
  assert.equal(segQui.depositCents, 52569);
  assert.equal(segQui.remainingBalanceCents, 122661);
  assert.equal(
    (segQui.depositCents ?? 0) + (segQui.remainingBalanceCents ?? 0),
    segQui.totalCents,
  );

  // Teste com dízima no sinal (ex.: 175231 * 0.30 = 52569.3 -> 52569)
  const oddTotal = calculatePricingQuote({
    checkIn: '2027-01-11',
    checkOut: '2027-01-12',
    referenceToday: REF_2027,
    configOverride: {
      nightlyRatesByWeekday: {
        0: 79900,
        1: 64901,
        2: 64900,
        3: 64900,
        4: 74900,
        5: 74900,
        6: 79900,
      },
    },
  });
  assert.equal(oddTotal.totalCents, 64901);
  assert.equal(oddTotal.depositCents, 19470);
  assert.equal(oddTotal.remainingBalanceCents, 45431);
  assert.equal(
    (oddTotal.depositCents ?? 0) + (oddTotal.remainingBalanceCents ?? 0),
    oddTotal.totalCents,
  );
});

test('28 & 29. Mudanças de mês, ano e ano bissexto (2028)', () => {
  const monthTurn = calculatePricingQuote({
    checkIn: '2027-01-30',
    checkOut: '2027-02-02',
    referenceToday: REF_2027,
  });
  assert.equal(monthTurn.valid, true);
  assert.equal(monthTurn.nights, 3);

  const leapYearValid = calculatePricingQuote({
    checkIn: '2028-02-28',
    checkOut: '2028-03-01',
    referenceToday: '2028-02-01',
  });
  assert.equal(leapYearValid.valid, true);
  assert.equal(leapYearValid.nights, 2); // 28/02 e 29/02

  const nonLeapInvalid = calculatePricingQuote({
    checkIn: '2027-02-29',
    checkOut: '2027-03-01',
    referenceToday: REF_2027,
  });
  assert.equal(nonLeapInvalid.valid, false);
  assert.equal(nonLeapInvalid.restrictions[0]?.code, 'INVALID_DATE_FORMAT');
});

test('30. Fuso horário America/Sao_Paulo independe do fuso do servidor', () => {
  // 2026-12-26T02:30:00Z = 2026-12-25 23:30:00 em Brasília (UTC-3)
  assert.equal(
    getTodayInSaoPaulo(new Date('2026-12-26T02:30:00.000Z')),
    '2026-12-25',
  );
  // 2026-12-26T03:00:00Z = 2026-12-26 00:00:00 em Brasília (UTC-3)
  assert.equal(
    getTodayInSaoPaulo(new Date('2026-12-26T03:00:00.000Z')),
    '2026-12-26',
  );
});
