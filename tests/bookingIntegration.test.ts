import assert from 'node:assert/strict';
import test from 'node:test';
import { buildAirbnbUrl } from '../src/utils/airbnb';
import {
  buildQuoteBreakdownLines,
  calculatePricingQuote,
} from '../src/utils/pricing';
import {
  buildWhatsAppMessage,
  buildWhatsAppUrl,
} from '../src/utils/whatsapp';

const REF_DATE = '2026-12-19';

test('Cenário 1: 01/02/2027 -> 02/02/2027 (Total R$ 649,00 | Sinal R$ 194,70 | Saldo R$ 454,30)', () => {
  const quote = calculatePricingQuote({
    checkIn: '2027-02-01',
    checkOut: '2027-02-02',
    referenceToday: REF_DATE,
  });
  assert.equal(quote.valid, true);
  assert.equal(quote.totalCents, 64900);
  assert.equal(quote.depositCents, 19470);
  assert.equal(quote.remainingBalanceCents, 45430);

  const lines = buildQuoteBreakdownLines(quote);
  assert.equal(lines.length, 1);
  assert.match(lines[0].label, /1 diária de R\$\s*649,00/);

  const msg = buildWhatsAppMessage({
    type: 'availability',
    inquiry: { checkIn: '2027-02-01', checkOut: '2027-02-02', adults: 2 },
    quote,
  });
  assert.match(msg, /Total estimado: R\$\s*649,00/);
  assert.doesNotMatch(msg, /Desconto/);
});

test('Cenário 2: 01/02/2027 -> 04/02/2027 (Subtotal R$ 1.947,00 | Desc R$ 194,70 | Total R$ 1.752,30)', () => {
  const quote = calculatePricingQuote({
    checkIn: '2027-02-01',
    checkOut: '2027-02-04',
    referenceToday: REF_DATE,
  });
  assert.equal(quote.valid, true);
  assert.equal(quote.subtotalCents, 194700);
  assert.equal(quote.discountCents, 19470);
  assert.equal(quote.totalCents, 175230);
  assert.equal(quote.depositCents, 52569);
  assert.equal(quote.remainingBalanceCents, 122661);

  const lines = buildQuoteBreakdownLines(quote);
  assert.equal(lines.length, 2);
  assert.match(lines[0].label, /3 diárias de R\$\s*649,00/);
  assert.equal(lines[1].label, 'Desconto de 10%');

  const url = buildWhatsAppUrl({
    type: 'availability',
    inquiry: { checkIn: '2027-02-01', checkOut: '2027-02-04', adults: 2 },
    quote,
  });
  assert.ok(url.startsWith('https://wa.me/5562992600095?text='));
  const decoded = decodeURIComponent(url.split('?text=')[1]);
  assert.match(decoded, /Entrada: 01\/02\/2027/);
  assert.match(decoded, /Saída: 04\/02\/2027/);
  assert.match(decoded, /Desconto de 10%: R\$\s*194,70/);
  assert.match(decoded, /\*Total estimado: R\$\s*1\.752,30\*/);
  assert.equal(decoded.includes('\uFFFD'), false);

  const airbnb = buildAirbnbUrl({
    checkIn: '2027-02-01',
    checkOut: '2027-02-04',
    adults: 2,
  });
  assert.equal(
    airbnb,
    'https://www.airbnb.com.br/rooms/1838357965560157052?check_in=2027-02-01&check_out=2027-02-04&adults=2',
  );
  assert.doesNotMatch(airbnb, /1752|total|price|deposit/i);
});

test('Cenário 3: 05/02/2027 -> 06/02/2027 rejeitado pela estadia mínima de final de semana', () => {
  const quote = calculatePricingQuote({
    checkIn: '2027-02-05',
    checkOut: '2027-02-06',
    referenceToday: REF_DATE,
  });
  assert.equal(quote.valid, false);
  assert.equal(quote.totalCents, null);
  assert.equal(quote.restrictions[0]?.code, 'MIN_STAY_WEEKEND');
});

test('Cenário 4: 15/01/2027 -> 17/01/2027 (Total R$ 1.548,00 | Sinal R$ 464,40 | Saldo R$ 1.083,60)', () => {
  const quote = calculatePricingQuote({
    checkIn: '2027-01-15',
    checkOut: '2027-01-17',
    referenceToday: REF_DATE,
  });
  assert.equal(quote.valid, true);
  assert.equal(quote.totalCents, 154800);
  assert.equal(quote.depositCents, 46440);
  assert.equal(quote.remainingBalanceCents, 108360);

  const lines = buildQuoteBreakdownLines(quote);
  assert.equal(lines.length, 2);
  assert.match(lines[0].label, /1 diária de R\$\s*749,00/);
  assert.match(lines[1].label, /1 diária de R\$\s*799,00/);
});

test('Cenário 5: 29/12/2026 -> 01/01/2027 (Réveillon Total R$ 3.747,00 | Sinal R$ 1.124,10 | Saldo R$ 2.622,90)', () => {
  const quote = calculatePricingQuote({
    checkIn: '2026-12-29',
    checkOut: '2027-01-01',
    referenceToday: REF_DATE,
  });
  assert.equal(quote.valid, true);
  assert.equal(quote.totalCents, 374700);
  assert.equal(quote.depositCents, 112410);
  assert.equal(quote.remainingBalanceCents, 262290);

  const lines = buildQuoteBreakdownLines(quote);
  assert.equal(lines[0].label, 'Réveillon 2027 · 3 noites');
  assert.equal(lines[0].amountCents, 374700);
});

test('Cenário 6: 29/12/2026 -> 02/01/2027 (Subtotal R$ 4.496,00 | Desc R$ 74,90 | Total R$ 4.421,10)', () => {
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

  const lines = buildQuoteBreakdownLines(quote);
  assert.equal(lines[0].label, 'Réveillon 2027 · 3 noites');
  assert.equal(lines[1].label, 'Diária adicional');
  assert.equal(lines[2].label, '10% nas noites adicionais');

  const msg = buildWhatsAppMessage({
    type: 'availability',
    inquiry: { checkIn: '2026-12-29', checkOut: '2027-01-02', adults: 2 },
    quote,
  });
  assert.match(msg, /Pacote de Réveillon: R\$\s*3\.747,00/);
  assert.match(msg, /Diária adicional: R\$\s*749,00/);
  assert.match(msg, /10% nas noites adicionais: R\$\s*74,90/);
  assert.match(msg, /\*Total estimado: R\$\s*4\.421,10\*/);
});

test('Cenário 7: 22/01/2027 -> 25/01/2027 rejeitado por incluir noite bloqueada (23/01)', () => {
  const quote = calculatePricingQuote({
    checkIn: '2027-01-22',
    checkOut: '2027-01-25',
    referenceToday: REF_DATE,
  });
  assert.equal(quote.valid, false);
  assert.equal(quote.totalCents, null);
  assert.equal(quote.restrictions[0]?.code, 'BLOCKED_PERIOD');

  // Mas saída em 23/01 e entrada em 24/01 continuam válidas
  const checkout23 = calculatePricingQuote({
    checkIn: '2027-01-21',
    checkOut: '2027-01-23',
    referenceToday: REF_DATE,
  });
  assert.equal(checkout23.valid, true);
});

test('Cenário 8: Feriado confirmado (19/04/2027 -> 22/04/2027) aplica R$ 899,00 sem desconto', () => {
  const quote = calculatePricingQuote({
    checkIn: '2027-04-19',
    checkOut: '2027-04-22',
    referenceToday: REF_DATE,
  });
  assert.equal(quote.valid, true);
  assert.equal(quote.appliedRateType, 'holiday');
  assert.equal(quote.discountCents, 0);
  assert.equal(quote.totalCents, 269700);

  const lines = buildQuoteBreakdownLines(quote);
  assert.equal(lines.length, 1);
  assert.equal(lines[0].label, '3 diárias de feriado');

  const msg = buildWhatsAppMessage({
    type: 'availability',
    inquiry: { checkIn: '2027-04-19', checkOut: '2027-04-22', adults: 2 },
    quote,
  });
  assert.match(msg, /Diárias de feriado: R\$\s*2\.697,00/);
  assert.doesNotMatch(msg, /Desconto/);
});

test('Cenário 9: Editar datas descarta valores anteriores e atualiza mensagem do WhatsApp', () => {
  const firstQuote = calculatePricingQuote({
    checkIn: '2027-02-01',
    checkOut: '2027-02-04',
    referenceToday: REF_DATE,
  });
  const secondQuote = calculatePricingQuote({
    checkIn: '2027-01-15',
    checkOut: '2027-01-17',
    referenceToday: REF_DATE,
  });
  assert.notEqual(firstQuote.totalCents, secondQuote.totalCents);

  const msg2 = buildWhatsAppMessage({
    type: 'availability',
    inquiry: { checkIn: '2027-01-15', checkOut: '2027-01-17', adults: 2 },
    quote: secondQuote,
  });
  assert.match(msg2, /Entrada: 15\/01\/2027/);
  assert.match(msg2, /\*Total estimado: R\$\s*1\.548,00\*/);
  assert.doesNotMatch(msg2, /1\.752,30/);
});

test('Cenário 10: Consulta manual (27/12/2026 -> 02/01/2027) sem valores financeiros inventados', () => {
  const quote = calculatePricingQuote({
    checkIn: '2026-12-27',
    checkOut: '2027-01-02',
    referenceToday: REF_DATE,
  });
  assert.equal(quote.valid, false);
  assert.equal(quote.requiresManualConsultation, true);
  assert.equal(quote.totalCents, null);
  assert.equal(quote.depositCents, null);

  const msg = buildWhatsAppMessage({
    type: 'availability',
    inquiry: { checkIn: '2026-12-27', checkOut: '2027-01-02', adults: 2 },
    quote,
  });
  assert.match(msg, /Entrada: 27\/12\/2026/);
  assert.match(msg, /Saída: 02\/01\/2027/);
  assert.match(msg, /Duração: 6 noites/);
  assert.match(msg, /condições especiais/);
  assert.doesNotMatch(msg, /R\$/);
});
