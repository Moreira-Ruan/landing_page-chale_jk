import assert from 'node:assert/strict';
import test from 'node:test';
import {
  getAirbnbAvailabilityPayload,
  isAllowedAirbnbIcalUrl,
  resetServerAvailabilityCacheForTests,
} from '../server/airbnbCalendar';
import { parseICalendar } from '../server/calendarParser';
import { getAllBlockedPeriods } from '../src/config/availability';
import { PROMOTIONS } from '../src/data/promotions';
import {
  refreshAvailability,
  resetClientAvailabilityStoreForTests,
} from '../src/services/availability';
import { calculatePricingQuote } from '../src/utils/pricing';
import {
  isPromotionFeaturedOnHome,
  resolveEffectivePromotionStatus,
} from '../src/utils/promotions';

const VALID_SYNTHETIC_ICS = [
  'BEGIN:VCALENDAR',
  'VERSION:2.0',
  'PRODID:-//Airbnb Inc//Hosting Calendar 0.8.8//EN',
  'BEGIN:VEVENT',
  'DTEND;VALUE=DATE:20270212',
  'DTSTART;VALUE=DATE:20270210',
  'UID:synthetic-uid-1@airbnb.com',
  'SUMMARY:Reserved',
  'DESCRIPTION:CHECKIN: 10/02/2027\\nPHONE: +55 62 99999-0000\\nGUEST: Fulano',
  'END:VEVENT',
  'BEGIN:VEVENT',
  'DTSTART;VALUE=DATE:20270215',
  'DTEND;VALUE=DATE:20270216',
  'UID:synthetic-uid-2@airbnb.com',
  'SUMMARY:Airbnb (Not available)',
  'END:VEVENT',
  'END:VCALENDAR',
].join('\r\n');

test('1. Valida protocolo HTTPS e domínios oficiais do Airbnb', () => {
  assert.equal(
    isAllowedAirbnbIcalUrl(
      'https://www.airbnb.com.br/calendar/ical/12345.ics?s=token',
    ),
    true,
  );
  assert.equal(
    isAllowedAirbnbIcalUrl(
      'https://www.airbnb.com/calendar/ical/12345.ics?s=token',
    ),
    true,
  );
  assert.equal(
    isAllowedAirbnbIcalUrl('http://www.airbnb.com/calendar/ical/123.ics'),
    false,
  );
  assert.equal(
    isAllowedAirbnbIcalUrl('https://evil.example.com/calendar.ics'),
    false,
  );
});

test('2. Interpreta calendário válido, vazio, malformado e HTML', () => {
  const valid = parseICalendar(VALID_SYNTHETIC_ICS);
  assert.deepEqual(valid, [
    { startDate: '2027-02-10', endDate: '2027-02-12' },
    { startDate: '2027-02-15', endDate: '2027-02-16' },
  ]);

  const emptyValid = parseICalendar(
    'BEGIN:VCALENDAR\r\nVERSION:2.0\r\nEND:VCALENDAR',
  );
  assert.deepEqual(emptyValid, []);

  assert.throws(() => parseICalendar('<html><body>Blocked</body></html>'));
  assert.throws(() => parseICalendar('not-a-calendar'));
  assert.throws(() => parseICalendar('   '));
});

test('3. Suporta eventos de 1 noite, várias noites, virada de ano, duplicados, consecutivos, sobrepostos, cancelados, UTC e dia inteiro', () => {
  const complexIcs = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    // Evento 1 noite
    'BEGIN:VEVENT',
    'DTSTART;VALUE=DATE:20270301',
    'DTEND;VALUE=DATE:20270302',
    'UID:e1',
    'END:VEVENT',
    // Evento duplicado
    'BEGIN:VEVENT',
    'DTSTART;VALUE=DATE:20270301',
    'DTEND;VALUE=DATE:20270302',
    'UID:e1-dup',
    'END:VEVENT',
    // Evento consecutivo (02 -> 04) deve mesclar com 01 -> 02 formando 01 -> 04
    'BEGIN:VEVENT',
    'DTSTART;VALUE=DATE:20270302',
    'DTEND;VALUE=DATE:20270304',
    'UID:e2',
    'END:VEVENT',
    // Evento sobreposto (03 -> 05) mescla para 01 -> 05
    'BEGIN:VEVENT',
    'DTSTART;VALUE=DATE:20270303',
    'DTEND;VALUE=DATE:20270305',
    'UID:e3',
    'END:VEVENT',
    // Evento atravessando dezembro e janeiro
    'BEGIN:VEVENT',
    'DTSTART;VALUE=DATE:20271230',
    'DTEND;VALUE=DATE:20280102',
    'UID:e4',
    'END:VEVENT',
    // Evento cancelado deve ser ignorado
    'BEGIN:VEVENT',
    'DTSTART;VALUE=DATE:20270410',
    'DTEND;VALUE=DATE:20270412',
    'STATUS:CANCELLED',
    'UID:e5',
    'END:VEVENT',
    // Evento UTC (2027-05-02T01:00:00Z = 2027-05-01 22:00 em São Paulo -> 01/05 a 03/05)
    'BEGIN:VEVENT',
    'DTSTART:20270502T010000Z',
    'DTEND:20270503T140000Z',
    'UID:e6',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const periods = parseICalendar(complexIcs);
  assert.deepEqual(periods, [
    { startDate: '2027-03-01', endDate: '2027-03-05' },
    { startDate: '2027-05-01', endDate: '2027-05-03' },
    { startDate: '2027-12-30', endDate: '2028-01-02' },
  ]);
});

test('4. Resposta sanitizada sem dados privados e tratamento de erros/timeout/variável ausente', async () => {
  resetServerAvailabilityCacheForTests();

  // Variável não configurada
  const unconfigured = await getAirbnbAvailabilityPayload(undefined);
  assert.equal(unconfigured.payload.status, 'unconfigured');
  assert.deepEqual(unconfigured.payload.blockedPeriods, []);

  // Sucesso sanitizado (zero nome/telefone/UID/descrição/URL)
  const success = await getAirbnbAvailabilityPayload(
    'https://www.airbnb.com.br/calendar/ical/999.ics?s=secret-token',
    {
      fetchImpl: async () =>
        new Response(VALID_SYNTHETIC_ICS, {
          status: 200,
          headers: { 'content-type': 'text/calendar' },
        }),
    },
  );
  assert.equal(success.payload.status, 'success');
  assert.equal(success.payload.blockedPeriods.length, 2);
  const serialized = JSON.stringify(success.payload);
  assert.equal(serialized.includes('Fulano'), false);
  assert.equal(serialized.includes('99999-0000'), false);
  assert.equal(serialized.includes('synthetic-uid'), false);
  assert.equal(serialized.includes('secret-token'), false);

  // Erro de rede preserva snapshot anterior como 'stale'
  const stale = await getAirbnbAvailabilityPayload(
    'https://www.airbnb.com.br/calendar/ical/999.ics?s=secret-token',
    {
      fetchImpl: async () => {
        throw new Error('Network error');
      },
    },
  );
  assert.equal(stale.payload.status, 'stale');
  assert.equal(stale.payload.blockedPeriods.length, 2);

  // Sem snapshot anterior -> 'error' sem inventar disponibilidade
  resetServerAvailabilityCacheForTests();
  const errorNoCache = await getAirbnbAvailabilityPayload(
    'https://www.airbnb.com.br/calendar/ical/999.ics?s=secret-token',
    {
      fetchImpl: async () => {
        throw new DOMException('Aborted', 'AbortError');
      },
    },
  );
  assert.equal(errorNoCache.payload.status, 'error');
  assert.deepEqual(errorNoCache.payload.blockedPeriods, []);
});

test('5. Combinação de bloqueios manuais e externos + check-out/check-in nas bordas', () => {
  const external = [
    {
      id: 'airbnb-1',
      startDate: '2027-02-10',
      endDate: '2027-02-12',
      source: 'airbnb_ical' as const,
    },
  ];

  // Bloqueio manual (23/01 -> 24/01) permanece preservado junto aos externos
  const combined = getAllBlockedPeriods(external);
  assert.equal(combined.length, 2);

  // Check-out em 10/02 (início do bloqueio) permitido
  const checkoutAtStart = calculatePricingQuote({
    checkIn: '2027-02-08',
    checkOut: '2027-02-10',
    referenceToday: '2026-12-19',
    extraBlockedPeriods: external,
  });
  assert.equal(checkoutAtStart.valid, true);

  // Check-in em 12/02 (após término do bloqueio) permitido (sex->dom)
  const checkinAfterEnd = calculatePricingQuote({
    checkIn: '2027-02-12',
    checkOut: '2027-02-14',
    referenceToday: '2026-12-19',
    extraBlockedPeriods: external,
  });
  assert.equal(checkinAfterEnd.valid, true);

  // Reserva atravessando bloqueio (09/02 -> 13/02) rejeitada
  const crossing = calculatePricingQuote({
    checkIn: '2027-02-09',
    checkOut: '2027-02-13',
    referenceToday: '2026-12-19',
    extraBlockedPeriods: external,
  });
  assert.equal(crossing.valid, false);
  assert.equal(crossing.restrictions[0]?.code, 'BLOCKED_PERIOD');
});

test('6. Réveillon disponível, bloqueado por iCal, sem combinação elegível e desativado manualmente', () => {
  const reveillon = PROMOTIONS.find((p) => p.id === 'reveillon-2027')!;

  // Disponível
  assert.equal(
    resolveEffectivePromotionStatus(reveillon, '2026-12-19', []),
    'active',
  );

  // Noite da virada (31/12) bloqueada -> sold_out
  assert.equal(
    resolveEffectivePromotionStatus(reveillon, '2026-12-19', [
      {
        id: 'ical-virada',
        startDate: '2026-12-31',
        endDate: '2027-01-01',
        source: 'airbnb_ical',
      },
    ]),
    'sold_out',
  );

  // Virada livre, mas 30/12 e 01/01 bloqueados -> nenhuma combinação de 3 noites possível -> sold_out
  assert.equal(
    resolveEffectivePromotionStatus(reveillon, '2026-12-19', [
      {
        id: 'b1',
        startDate: '2026-12-30',
        endDate: '2026-12-31',
        source: 'airbnb_ical',
      },
      {
        id: 'b2',
        startDate: '2027-01-01',
        endDate: '2027-01-02',
        source: 'airbnb_ical',
      },
    ]),
    'sold_out',
  );

  // Campanha manualmente desativada permanece ended mesmo sem bloqueios
  assert.equal(
    isPromotionFeaturedOnHome(
      { ...reveillon, status: 'ended' },
      { isPreview: false, promotionsEnabled: true, todayStr: '2026-12-19', blockedPeriods: [] },
    ),
    false,
  );
});

test('7. Revalidação do store do cliente e preservação em falha de rede', async () => {
  resetClientAvailabilityStoreForTests();

  const state1 = await refreshAvailability({
    force: true,
    fetchImpl: async () =>
      new Response(
        JSON.stringify({
          status: 'success',
          updatedAt: '2026-12-19T12:00:00Z',
          lastAttemptAt: '2026-12-19T12:00:00Z',
          blockedPeriods: [{ startDate: '2027-02-10', endDate: '2027-02-12' }],
        }),
        { status: 200 },
      ),
  });
  assert.equal(state1.status, 'success');
  assert.equal(state1.externalBlockedPeriods.length, 1);

  // Falha de rede subsequente mantém bloqueios anteriores como 'stale'
  const state2 = await refreshAvailability({
    force: true,
    fetchImpl: async () => {
      throw new Error('Offline');
    },
  });
  assert.equal(state2.status, 'stale');
  assert.equal(state2.externalBlockedPeriods.length, 1);
});
