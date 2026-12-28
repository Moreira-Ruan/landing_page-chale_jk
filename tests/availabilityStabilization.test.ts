import assert from 'node:assert/strict';
import test from 'node:test';
import { parseICalendar } from '../server/calendarParser';
import { getAllBlockedPeriods } from '../src/config/availability';
import {
  AVAILABILITY_REFRESH_INTERVAL_MS,
  SUMMARY_REVALIDATE_MAX_AGE_MS,
  isAvailabilityStale,
  refreshAvailability,
  resetClientAvailabilityStoreForTests,
} from '../src/services/availability';
import { getAirbnbAvailabilityPayload } from '../server/airbnbCalendar';
import { PROMOTIONS } from '../src/data/promotions';
import { resolveEffectivePromotionStatus } from '../src/utils/promotions';
import { isMonthFullyUnavailable } from '../src/utils/bookingRules';
import { calculatePricingQuote } from '../src/utils/pricing';

test('1. Expiração por updatedAt (5 min) e proteção contra resposta antiga de cache CDN', async () => {
  resetClientAvailabilityStoreForTests();
  const t0 = Date.parse('2026-12-19T12:00:00.000Z');
  let fetchCount = 0;

  const state1 = await refreshAvailability({
    nowMs: t0,
    fetchImpl: async () => {
      fetchCount++;
      return new Response(
        JSON.stringify({
          status: 'success',
          updatedAt: '2026-12-19T11:57:00.000Z', // CDN já tinha 3 min
          lastAttemptAt: '2026-12-19T12:00:00.000Z',
          blockedPeriods: [],
        }),
        { status: 200 },
      );
    },
  });
  assert.equal(state1.status, 'success');
  assert.equal(fetchCount, 1);

  // 1 minuto depois (updatedAt tem 4 min) -> ainda válido na janela de 5 min
  const t1m = t0 + 60 * 1000;
  assert.equal(isAvailabilityStale(state1, t1m), false);

  // 2 minutos depois de t0 (updatedAt tem 5 min!) -> expira baseado em updatedAt
  const t2m = t0 + 2 * 60 * 1000;
  assert.equal(isAvailabilityStale(state1, t2m), true);

  // Se o navegador acabou de buscar há < 15s (mesmo com updatedAt antigo de SWR), não entra em loop
  assert.equal(isAvailabilityStale(state1, t0 + 2_000), false);
});

test('2. Deduplicação de requisições simultâneas', async () => {
  resetClientAvailabilityStoreForTests();
  let fetchCalls = 0;

  const slowFetch: typeof fetch = async () => {
    fetchCalls++;
    await new Promise((r) => setTimeout(r, 20));
    return new Response(
      JSON.stringify({
        status: 'success',
        updatedAt: '2026-12-19T12:00:00.000Z',
        blockedPeriods: [{ startDate: '2027-01-23', endDate: '2027-01-24' }],
      }),
      { status: 200 },
    );
  };

  const [a, b, c] = await Promise.all([
    refreshAvailability({ fetchImpl: slowFetch, nowMs: 1_000_000 }),
    refreshAvailability({ fetchImpl: slowFetch, nowMs: 1_000_000 }),
    refreshAvailability({ fetchImpl: slowFetch, nowMs: 1_000_000 }),
  ]);

  assert.equal(fetchCalls, 1);
  assert.equal(a.externalBlockedPeriods.length, 1);
  assert.equal(b.externalBlockedPeriods.length, 1);
  assert.equal(c.externalBlockedPeriods.length, 1);
});

test('3. Backoff progressivo previne loops em caso de falha temporária', async () => {
  resetClientAvailabilityStoreForTests();
  const baseMs = Date.parse('2026-12-19T12:00:00.000Z');
  let fetchCalls = 0;

  const failingFetch: typeof fetch = async () => {
    fetchCalls++;
    throw new Error('Network error');
  };

  const s1 = await refreshAvailability({ fetchImpl: failingFetch, nowMs: baseMs });
  assert.equal(s1.status, 'error');
  assert.equal(fetchCalls, 1);

  // 10s depois -> ainda dentro do backoff inicial de 30s -> NÃO faz nova chamada
  await refreshAvailability({
    fetchImpl: failingFetch,
    nowMs: baseMs + 10_000,
  });
  assert.equal(fetchCalls, 1);

  // 31s depois -> backoff de 30s expirou -> permite nova tentativa (e novo backoff de 60s)
  await refreshAvailability({
    fetchImpl: failingFetch,
    nowMs: baseMs + 31_000,
  });
  assert.equal(fetchCalls, 2);

  // 45s depois da 2ª falha (< 60s) -> bloqueado pelo 2º degrau de backoff
  await refreshAvailability({
    fetchImpl: failingFetch,
    nowMs: baseMs + 31_000 + 45_000,
  });
  assert.equal(fetchCalls, 2);
});

test('4. Bloqueio prolongado superior a 1 ano (01/02/2027 a 19/12/2028) e mês completamente indisponível', () => {
  const longIcs = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'BEGIN:VEVENT',
    'DTSTART;VALUE=DATE:20270201',
    'DTEND;VALUE=DATE:20281219',
    'UID:long-block',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const parsed = parseICalendar(longIcs);
  assert.deepEqual(parsed, [
    { startDate: '2027-02-01', endDate: '2028-12-19' },
  ]);

  const externalBlocks = parsed.map((p, i) => ({
    id: `ext-${i}`,
    startDate: p.startDate,
    endDate: p.endDate,
    source: 'airbnb_ical' as const,
  }));
  const allBlocks = getAllBlockedPeriods(externalBlocks);

  // Fevereiro/2027 completamente indisponível
  assert.equal(
    isMonthFullyUnavailable(2027, 2, '2026-12-26', allBlocks),
    true,
  );
  // Março/2028 (ano bissexto) completamente indisponível
  assert.equal(
    isMonthFullyUnavailable(2028, 3, '2026-12-26', allBlocks),
    true,
  );
  // Dezembro/2028 tem dias livres a partir de 19/12
  assert.equal(
    isMonthFullyUnavailable(2028, 12, '2026-12-26', allBlocks),
    false,
  );
  // Janeiro/2027 tem apenas 23/01 bloqueado -> mês não é totalmente indisponível
  assert.equal(
    isMonthFullyUnavailable(2027, 1, '2026-12-26', allBlocks),
    false,
  );
});

test('5. Reserva duplicada entre origem manual e Airbnb (23/01/2027) e cancelamento externo', () => {
  const dupExternal = [
    {
      id: 'airbnb-jan23',
      startDate: '2027-01-23',
      endDate: '2027-01-24',
      source: 'airbnb_ical' as const,
    },
  ];

  // Check-out em 23/01 continua válido; entrada em 24/01 continua válida (sex/dom -> 2 noites)
  const out23 = calculatePricingQuote({
    checkIn: '2027-01-21',
    checkOut: '2027-01-23',
    referenceToday: '2026-12-19',
    extraBlockedPeriods: dupExternal,
  });
  assert.equal(out23.valid, true);

  const in24 = calculatePricingQuote({
    checkIn: '2027-01-24',
    checkOut: '2027-01-26',
    referenceToday: '2026-12-19',
    extraBlockedPeriods: dupExternal,
  });
  assert.equal(in24.valid, true);

  // Evento cancelado no Airbnb libera as datas externas, mas mantém o bloqueio manual de 23/01
  const cancelledExternalIcs = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'BEGIN:VEVENT',
    'DTSTART;VALUE=DATE:20270210',
    'DTEND;VALUE=DATE:20270212',
    'STATUS:CANCELLED',
    'UID:cancelled-ev',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
  assert.deepEqual(parseICalendar(cancelledExternalIcs), []);

  const manualStillBlocked = calculatePricingQuote({
    checkIn: '2027-01-23',
    checkOut: '2027-01-25',
    referenceToday: '2026-12-19',
    extraBlockedPeriods: [],
  });
  assert.equal(manualStillBlocked.valid, false);
  assert.equal(manualStillBlocked.restrictions[0]?.code, 'BLOCKED_PERIOD');
});

test('6. Constante de atualização periódica de 5 minutos e falha durante orçamento preservando dados', async () => {
  assert.equal(AVAILABILITY_REFRESH_INTERVAL_MS, 5 * 60 * 1000);
  assert.equal(SUMMARY_REVALIDATE_MAX_AGE_MS, 60 * 1000);
  resetClientAvailabilityStoreForTests();

  const t0 = Date.parse('2026-12-19T12:00:00.000Z');
  await refreshAvailability({
    nowMs: t0,
    fetchImpl: async () =>
      new Response(
        JSON.stringify({
          status: 'success',
          updatedAt: '2026-12-19T12:00:00.000Z',
          blockedPeriods: [{ startDate: '2027-02-10', endDate: '2027-02-12' }],
        }),
        { status: 200 },
      ),
  });

  // 6 minutos depois, uma falha preserva os bloqueios anteriores como 'stale'
  const t6m = t0 + 6 * 60 * 1000;
  const staleState = await refreshAvailability({
    nowMs: t6m,
    fetchImpl: async () => {
      throw new Error('Temporary outage');
    },
  });
  assert.equal(staleState.status, 'stale');
  assert.equal(staleState.externalBlockedPeriods.length, 1);

  // Orçamento para 10/02 -> 12/02 continua rejeitado com base nos bloqueios preservados
  const quote = calculatePricingQuote({
    checkIn: '2027-02-10',
    checkOut: '2027-02-12',
    referenceToday: '2026-12-19',
    extraBlockedPeriods: staleState.externalBlockedPeriods,
  });
  assert.equal(quote.valid, false);
  assert.equal(quote.restrictions[0]?.code, 'BLOCKED_PERIOD');
});

test('7. Timeout no cliente, recuperação após falha e calendário não configurado', async () => {
  resetClientAvailabilityStoreForTests();
  const t0 = Date.parse('2026-12-27T12:00:00.000Z');

  // Timeout via AbortController preserva fallback 'error' sem dados falsos
  const timedOut = await refreshAvailability({
    nowMs: t0,
    timeoutMs: 15,
    fetchImpl: async (_url, init) =>
      new Promise<Response>((_resolve, reject) => {
        init?.signal?.addEventListener('abort', () => {
          reject(new DOMException('Aborted', 'AbortError'));
        });
      }),
  });
  assert.equal(timedOut.status, 'error');
  assert.equal(timedOut.externalBlockedPeriods.length, 0);

  // Recuperação após backoff (30s+) limpa erro e atualiza bloqueios
  const recovered = await refreshAvailability({
    nowMs: t0 + 35_000,
    fetchImpl: async () =>
      new Response(
        JSON.stringify({
          status: 'success',
          updatedAt: '2026-12-27T12:00:35.000Z',
          blockedPeriods: [{ startDate: '2027-03-05', endDate: '2027-03-07' }],
        }),
        { status: 200 },
      ),
  });
  assert.equal(recovered.status, 'success');
  assert.equal(recovered.externalBlockedPeriods.length, 1);

  // Calendário não configurado no servidor retorna status unconfigured
  const serverUnconfigured = await getAirbnbAvailabilityPayload(undefined);
  assert.equal(serverUnconfigured.payload.status, 'unconfigured');
});

test('8. Resposta mais antiga fora de ordem não sobrescreve bloqueio mais recente e invalida orçamento/Réveillon', async () => {
  resetClientAvailabilityStoreForTests();
  const t0 = Date.parse('2026-12-27T12:00:00.000Z');

  const newer = await refreshAvailability({
    nowMs: t0,
    fetchImpl: async () =>
      new Response(
        JSON.stringify({
          status: 'success',
          updatedAt: '2026-12-27T12:00:00.000Z',
          blockedPeriods: [{ startDate: '2026-12-31', endDate: '2027-01-01' }],
        }),
        { status: 200 },
      ),
  });
  assert.equal(newer.externalBlockedPeriods.length, 1);

  // Resposta atrasada de CDN com updatedAt anterior (11:58) NÃO apaga o bloqueio mais novo
  const afterOlder = await refreshAvailability({
    force: true,
    nowMs: t0 + 20_000,
    fetchImpl: async () =>
      new Response(
        JSON.stringify({
          status: 'success',
          updatedAt: '2026-12-27T11:58:00.000Z',
          blockedPeriods: [],
        }),
        { status: 200 },
      ),
  });
  assert.equal(afterOlder.externalBlockedPeriods.length, 1);
  assert.equal(afterOlder.updatedAt, '2026-12-27T12:00:00.000Z');

  // Reserva selecionada anteriormente (29/12 -> 01/01) torna-se indisponível e campanha Réveillon vira sold_out
  const quote = calculatePricingQuote({
    checkIn: '2026-12-29',
    checkOut: '2027-01-01',
    referenceToday: '2026-12-27',
    extraBlockedPeriods: afterOlder.externalBlockedPeriods,
  });
  assert.equal(quote.valid, false);
  assert.equal(quote.restrictions[0]?.code, 'BLOCKED_PERIOD');

  const reveillon = PROMOTIONS.find((p) => p.id === 'reveillon-2027')!;
  const promoStatus = resolveEffectivePromotionStatus(
    reveillon,
    '2026-12-27',
    afterOlder.externalBlockedPeriods,
  );
  assert.equal(promoStatus, 'sold_out');
});

test('9. Resposta unconfigured após sincronização bem-sucedida preserva bloqueios conhecidos como stale', async () => {
  resetClientAvailabilityStoreForTests();
  const t0 = Date.parse('2026-12-27T12:00:00.000Z');

  // Primeiro: sem bloqueios prévios, 'unconfigured' é aceito normalmente
  const initialUnconfigured = await refreshAvailability({
    nowMs: t0,
    fetchImpl: async () =>
      new Response(
        JSON.stringify({ status: 'unconfigured', blockedPeriods: [] }),
        { status: 200 },
      ),
  });
  assert.equal(initialUnconfigured.status, 'unconfigured');
  assert.equal(initialUnconfigured.externalBlockedPeriods.length, 0);

  // Sincronização bem-sucedida traz um bloqueio
  const synced = await refreshAvailability({
    force: true,
    nowMs: t0 + 20_000,
    fetchImpl: async () =>
      new Response(
        JSON.stringify({
          status: 'success',
          updatedAt: '2026-12-27T12:00:20.000Z',
          blockedPeriods: [{ startDate: '2027-04-10', endDate: '2027-04-12' }],
        }),
        { status: 200 },
      ),
  });
  assert.equal(synced.status, 'success');
  assert.equal(synced.externalBlockedPeriods.length, 1);

  // Se uma resposta posterior vier como 'unconfigured', bloqueios conhecidos são preservados como 'stale'
  const afterUnexpectedUnconfigured = await refreshAvailability({
    force: true,
    nowMs: t0 + 40_000,
    fetchImpl: async () =>
      new Response(
        JSON.stringify({ status: 'unconfigured', blockedPeriods: [] }),
        { status: 200 },
      ),
  });
  assert.equal(afterUnexpectedUnconfigured.status, 'stale');
  assert.equal(afterUnexpectedUnconfigured.externalBlockedPeriods.length, 1);
  assert.equal(
    afterUnexpectedUnconfigured.externalBlockedPeriods[0]?.startDate,
    '2027-04-10',
  );
});
