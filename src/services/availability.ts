import type { AvailabilityBlock } from '../types/pricing';
import { isValidISODate } from '../utils/dates';

export type ClientAvailabilityStatus =
  | 'idle'
  | 'loading'
  | 'success'
  | 'stale'
  | 'error'
  | 'unconfigured';

export interface AvailabilityStoreState {
  status: ClientAvailabilityStatus;
  updatedAt: string | null;
  lastAttemptAt: string | null;
  externalBlockedPeriods: AvailabilityBlock[];
}

export const AVAILABILITY_REFRESH_INTERVAL_MS = 15 * 60 * 1000; // 15 minutos
const MIN_REFETCH_COOLDOWN_MS = 15 * 1000; // Evita loop imediato se CDN retornar resposta antiga em SWR
const ERROR_BACKOFF_SCHEDULE_MS = [30_000, 60_000, 120_000, 300_000]; // 30s, 1m, 2m, 5m

let state: AvailabilityStoreState = {
  status: 'idle',
  updatedAt: null,
  lastAttemptAt: null,
  externalBlockedPeriods: [],
};

let lastFetchTimestampMs = 0;
let consecutiveErrors = 0;
let nextRetryAllowedAtMs = 0;
let inFlightPromise: Promise<AvailabilityStoreState> | null = null;
const listeners = new Set<() => void>();

// Coordenador único compartilhado para atualização periódica, retorno de aba e rede
let periodicTimerId: ReturnType<typeof setInterval> | null = null;
let coordinatorAttached = false;

function emitChange() {
  for (const listener of listeners) {
    listener();
  }
}

export function getAvailabilitySnapshot(): AvailabilityStoreState {
  return state;
}

/**
 * Avalia se os dados atuais estão desatualizados usando `updatedAt` (última sincronização
 * bem-sucedida no servidor) e respeitando o backoff em falhas temporárias.
 */
export function isAvailabilityStale(
  current: AvailabilityStoreState = state,
  nowMs: number = Date.now(),
): boolean {
  if (current.status === 'idle') return true;
  if (current.status === 'loading') return false;

  if (current.status === 'error' || current.status === 'stale') {
    return nowMs >= nextRetryAllowedAtMs;
  }

  if (current.status === 'unconfigured') {
    return nowMs - lastFetchTimestampMs >= AVAILABILITY_REFRESH_INTERVAL_MS;
  }

  // status === 'success'
  if (nowMs - lastFetchTimestampMs < MIN_REFETCH_COOLDOWN_MS) {
    return false;
  }

  const updatedMs = current.updatedAt ? Date.parse(current.updatedAt) : NaN;
  if (Number.isNaN(updatedMs)) {
    return nowMs - lastFetchTimestampMs >= AVAILABILITY_REFRESH_INTERVAL_MS;
  }
  return nowMs - updatedMs >= AVAILABILITY_REFRESH_INTERVAL_MS;
}

function handleVisibilityChange() {
  if (
    typeof document !== 'undefined' &&
    document.visibilityState === 'visible' &&
    isAvailabilityStale(state)
  ) {
    void refreshAvailability();
  }
}

function handleOnline() {
  if (
    state.status === 'error' ||
    state.status === 'stale' ||
    isAvailabilityStale(state)
  ) {
    // Ao recuperar conexão, permite tentativa imediata sem aguardar backoff antigo
    nextRetryAllowedAtMs = 0;
    void refreshAvailability();
  }
}

function handlePeriodicTick() {
  if (
    typeof document !== 'undefined' &&
    document.visibilityState !== 'visible'
  ) {
    return;
  }
  if (isAvailabilityStale(state)) {
    void refreshAvailability();
  }
}

function startCoordinatorIfNeeded() {
  if (coordinatorAttached || typeof window === 'undefined') return;
  coordinatorAttached = true;

  periodicTimerId = setInterval(
    handlePeriodicTick,
    AVAILABILITY_REFRESH_INTERVAL_MS,
  );
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', handleVisibilityChange);
  }
  window.addEventListener('online', handleOnline);
}

function stopCoordinatorIfIdle() {
  if (!coordinatorAttached || listeners.size > 0) return;
  coordinatorAttached = false;

  if (periodicTimerId !== null) {
    clearInterval(periodicTimerId);
    periodicTimerId = null;
  }
  if (typeof document !== 'undefined') {
    document.removeEventListener('visibilitychange', handleVisibilityChange);
  }
  if (typeof window !== 'undefined') {
    window.removeEventListener('online', handleOnline);
  }
}

export function subscribeAvailability(listener: () => void): () => void {
  listeners.add(listener);
  startCoordinatorIfNeeded();

  return () => {
    listeners.delete(listener);
    stopCoordinatorIfIdle();
  };
}

export function resetClientAvailabilityStoreForTests(): void {
  state = {
    status: 'idle',
    updatedAt: null,
    lastAttemptAt: null,
    externalBlockedPeriods: [],
  };
  lastFetchTimestampMs = 0;
  consecutiveErrors = 0;
  nextRetryAllowedAtMs = 0;
  inFlightPromise = null;
  emitChange();
}

function sanitizeClientPeriods(raw: unknown): AvailabilityBlock[] {
  if (!Array.isArray(raw)) return [];
  const blocks: AvailabilityBlock[] = [];
  raw.forEach((item, idx) => {
    if (
      item &&
      typeof item === 'object' &&
      'startDate' in item &&
      'endDate' in item &&
      typeof item.startDate === 'string' &&
      typeof item.endDate === 'string' &&
      isValidISODate(item.startDate) &&
      isValidISODate(item.endDate)
    ) {
      blocks.push({
        id: `airbnb-ical-${idx}-${item.startDate}`,
        startDate: item.startDate,
        endDate: item.endDate,
        source: 'airbnb_ical',
      });
    }
  });
  return blocks;
}

function recordErrorBackoff(nowMs: number) {
  const idx = Math.min(
    consecutiveErrors,
    ERROR_BACKOFF_SCHEDULE_MS.length - 1,
  );
  nextRetryAllowedAtMs = nowMs + ERROR_BACKOFF_SCHEDULE_MS[idx];
  consecutiveErrors += 1;
}

/**
 * Busca os bloqueios sanitizados em `/api/availability` com deduplicação de requisições
 * simultâneas, controle por `updatedAt`, backoff progressivo em falhas e preservação de
 * dados anteriores confiáveis.
 */
export async function refreshAvailability(
  options: { force?: boolean; fetchImpl?: typeof fetch; nowMs?: number } = {},
): Promise<AvailabilityStoreState> {
  if (typeof window === 'undefined' && !options.fetchImpl) {
    return state;
  }

  if (inFlightPromise) {
    return inFlightPromise;
  }

  const nowMs = options.nowMs ?? Date.now();
  if (!options.force && !isAvailabilityStale(state, nowMs)) {
    return state;
  }

  const fetchImpl = options.fetchImpl ?? fetch;
  if (state.status === 'idle') {
    state = { ...state, status: 'loading' };
    emitChange();
  }

  inFlightPromise = (async () => {
    const attemptMs = options.nowMs ?? Date.now();
    try {
      const response = await fetchImpl('/api/availability', {
        method: 'GET',
        headers: { Accept: 'application/json' },
      });

      if (!response.ok) {
        throw new Error('Falha na resposta de disponibilidade.');
      }

      const data = (await response.json()) as {
        status?: string;
        updatedAt?: string | null;
        lastAttemptAt?: string | null;
        blockedPeriods?: unknown;
      };

      const attemptIso = data.lastAttemptAt ?? new Date(attemptMs).toISOString();
      lastFetchTimestampMs = attemptMs;

      if (data.status === 'success') {
        consecutiveErrors = 0;
        nextRetryAllowedAtMs = 0;
        state = {
          status: 'success',
          updatedAt: data.updatedAt ?? attemptIso,
          lastAttemptAt: attemptIso,
          externalBlockedPeriods: sanitizeClientPeriods(data.blockedPeriods),
        };
      } else if (data.status === 'stale') {
        recordErrorBackoff(attemptMs);
        state = {
          status: 'stale',
          updatedAt: data.updatedAt ?? state.updatedAt,
          lastAttemptAt: attemptIso,
          externalBlockedPeriods: sanitizeClientPeriods(data.blockedPeriods),
        };
      } else if (data.status === 'unconfigured') {
        consecutiveErrors = 0;
        nextRetryAllowedAtMs = 0;
        state = {
          status: 'unconfigured',
          updatedAt: null,
          lastAttemptAt: attemptIso,
          externalBlockedPeriods: [],
        };
      } else {
        recordErrorBackoff(attemptMs);
        state = {
          status:
            state.externalBlockedPeriods.length > 0 ? 'stale' : 'error',
          updatedAt: state.updatedAt,
          lastAttemptAt: attemptIso,
          externalBlockedPeriods: state.externalBlockedPeriods,
        };
      }
    } catch {
      lastFetchTimestampMs = attemptMs;
      recordErrorBackoff(attemptMs);
      state = {
        status: state.externalBlockedPeriods.length > 0 ? 'stale' : 'error',
        updatedAt: state.updatedAt,
        lastAttemptAt: new Date(attemptMs).toISOString(),
        externalBlockedPeriods: state.externalBlockedPeriods,
      };
    } finally {
      inFlightPromise = null;
      emitChange();
    }

    return state;
  })();

  return inFlightPromise;
}
