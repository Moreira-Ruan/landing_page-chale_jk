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
  isRevalidating: boolean;
}

export const AVAILABILITY_REFRESH_INTERVAL_MS = 5 * 60 * 1000; // 5 minutos
export const SUMMARY_REVALIDATE_MAX_AGE_MS = 60 * 1000; // 1 minuto ao abrir o resumo
export const CLIENT_FETCH_TIMEOUT_MS = 10_000; // 10 segundos para requisições lentas
const MIN_REFETCH_COOLDOWN_MS = 15 * 1000; // Evita loop imediato se CDN retornar resposta antiga em SWR
const ERROR_BACKOFF_SCHEDULE_MS = [30_000, 60_000, 120_000, 300_000]; // 30s, 1m, 2m, 5m

let state: AvailabilityStoreState = {
  status: 'idle',
  updatedAt: null,
  lastAttemptAt: null,
  externalBlockedPeriods: [],
  isRevalidating: false,
};

let lastFetchTimestampMs = 0;
let consecutiveErrors = 0;
let nextRetryAllowedAtMs = 0;
let latestRequestSeq = 0;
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
  maxAgeMs: number = AVAILABILITY_REFRESH_INTERVAL_MS,
): boolean {
  if (current.status === 'idle') return true;
  if (current.status === 'loading') return false;

  if (current.status === 'error' || current.status === 'stale') {
    return nowMs >= nextRetryAllowedAtMs;
  }

  if (current.status === 'unconfigured') {
    return nowMs - lastFetchTimestampMs >= maxAgeMs;
  }

  // status === 'success'
  if (nowMs - lastFetchTimestampMs < MIN_REFETCH_COOLDOWN_MS) {
    return false;
  }

  const updatedMs = current.updatedAt ? Date.parse(current.updatedAt) : NaN;
  if (Number.isNaN(updatedMs)) {
    return nowMs - lastFetchTimestampMs >= maxAgeMs;
  }
  return nowMs - updatedMs >= maxAgeMs;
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
    isRevalidating: false,
  };
  lastFetchTimestampMs = 0;
  consecutiveErrors = 0;
  nextRetryAllowedAtMs = 0;
  latestRequestSeq += 1;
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
  options: {
    force?: boolean;
    maxAgeMs?: number;
    timeoutMs?: number;
    fetchImpl?: typeof fetch;
    nowMs?: number;
  } = {},
): Promise<AvailabilityStoreState> {
  if (typeof window === 'undefined' && !options.fetchImpl) {
    return state;
  }

  if (inFlightPromise) {
    return inFlightPromise;
  }

  const nowMs = options.nowMs ?? Date.now();
  const maxAgeMs = options.maxAgeMs ?? AVAILABILITY_REFRESH_INTERVAL_MS;
  if (!options.force && !isAvailabilityStale(state, nowMs, maxAgeMs)) {
    return state;
  }

  const fetchImpl = options.fetchImpl ?? fetch;
  const timeoutMs = options.timeoutMs ?? CLIENT_FETCH_TIMEOUT_MS;
  const requestSeq = ++latestRequestSeq;

  state = {
    ...state,
    status: state.status === 'idle' ? 'loading' : state.status,
    isRevalidating: true,
  };
  emitChange();

  inFlightPromise = (async () => {
    const attemptMs = options.nowMs ?? Date.now();
    const controller =
      typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timeoutId =
      controller && timeoutMs > 0
        ? setTimeout(() => controller.abort(), timeoutMs)
        : null;

    try {
      const response = await fetchImpl('/api/availability', {
        method: 'GET',
        headers: { Accept: 'application/json' },
        ...(controller ? { signal: controller.signal } : {}),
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

      // Ignora respostas antigas fora de ordem caso o store tenha sido reiniciado/atualizado
      if (requestSeq !== latestRequestSeq) {
        return state;
      }

      const attemptIso = data.lastAttemptAt ?? new Date(attemptMs).toISOString();
      lastFetchTimestampMs = attemptMs;

      const currentUpdatedMs = state.updatedAt ? Date.parse(state.updatedAt) : NaN;
      const incomingUpdatedMs = data.updatedAt ? Date.parse(data.updatedAt) : NaN;
      const isIncomingOlderThanCurrent =
        !Number.isNaN(currentUpdatedMs) &&
        !Number.isNaN(incomingUpdatedMs) &&
        incomingUpdatedMs < currentUpdatedMs;

      if (data.status === 'success') {
        consecutiveErrors = 0;
        nextRetryAllowedAtMs = 0;
        state = {
          status: 'success',
          updatedAt: isIncomingOlderThanCurrent
            ? state.updatedAt
            : (data.updatedAt ?? attemptIso),
          lastAttemptAt: attemptIso,
          externalBlockedPeriods: isIncomingOlderThanCurrent
            ? state.externalBlockedPeriods
            : sanitizeClientPeriods(data.blockedPeriods),
          isRevalidating: false,
        };
      } else if (data.status === 'stale') {
        recordErrorBackoff(attemptMs);
        state = {
          status: 'stale',
          updatedAt: isIncomingOlderThanCurrent
            ? state.updatedAt
            : (data.updatedAt ?? state.updatedAt),
          lastAttemptAt: attemptIso,
          externalBlockedPeriods: isIncomingOlderThanCurrent
            ? state.externalBlockedPeriods
            : sanitizeClientPeriods(data.blockedPeriods),
          isRevalidating: false,
        };
      } else if (data.status === 'unconfigured') {
        if (state.externalBlockedPeriods.length > 0) {
          // Estratégia conservadora: preserva bloqueios já conhecidos como 'stale'
          recordErrorBackoff(attemptMs);
          state = {
            status: 'stale',
            updatedAt: state.updatedAt,
            lastAttemptAt: attemptIso,
            externalBlockedPeriods: state.externalBlockedPeriods,
            isRevalidating: false,
          };
        } else {
          consecutiveErrors = 0;
          nextRetryAllowedAtMs = 0;
          state = {
            status: 'unconfigured',
            updatedAt: null,
            lastAttemptAt: attemptIso,
            externalBlockedPeriods: [],
            isRevalidating: false,
          };
        }
      } else {
        recordErrorBackoff(attemptMs);
        state = {
          status:
            state.externalBlockedPeriods.length > 0 ? 'stale' : 'error',
          updatedAt: state.updatedAt,
          lastAttemptAt: attemptIso,
          externalBlockedPeriods: state.externalBlockedPeriods,
          isRevalidating: false,
        };
      }
    } catch {
      if (requestSeq !== latestRequestSeq) {
        return state;
      }
      lastFetchTimestampMs = attemptMs;
      recordErrorBackoff(attemptMs);
      state = {
        status: state.externalBlockedPeriods.length > 0 ? 'stale' : 'error',
        updatedAt: state.updatedAt,
        lastAttemptAt: new Date(attemptMs).toISOString(),
        externalBlockedPeriods: state.externalBlockedPeriods,
        isRevalidating: false,
      };
    } finally {
      if (timeoutId !== null) {
        clearTimeout(timeoutId);
      }
      if (requestSeq === latestRequestSeq) {
        inFlightPromise = null;
        if (state.isRevalidating) {
          state = { ...state, isRevalidating: false };
        }
        emitChange();
      }
    }

    return state;
  })();

  return inFlightPromise;
}
