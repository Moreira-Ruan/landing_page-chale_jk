import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  parseICalendar,
  type SanitizedBlockedPeriod,
} from './calendarParser.js';

export type AvailabilitySyncStatus =
  | 'success'
  | 'stale'
  | 'error'
  | 'unconfigured';

export interface AvailabilityApiResponse {
  status: AvailabilitySyncStatus;
  updatedAt: string | null;
  lastAttemptAt: string;
  blockedPeriods: SanitizedBlockedPeriod[];
}

const REQUEST_TIMEOUT_MS = 8000;
const MAX_ICS_BYTES = 2 * 1024 * 1024; // 2 MB
const MAX_REDIRECTS = 3;

let lastSuccessfulSnapshot: {
  updatedAt: string;
  blockedPeriods: SanitizedBlockedPeriod[];
} | null = null;

export function resetServerAvailabilityCacheForTests(): void {
  lastSuccessfulSnapshot = null;
}

export function isAllowedAirbnbIcalUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'https:') {
      return false;
    }
    const host = parsed.hostname.toLowerCase();
    return (
      host === 'airbnb.com' ||
      host.endsWith('.airbnb.com') ||
      host === 'airbnb.com.br' ||
      host.endsWith('.airbnb.com.br')
    );
  } catch {
    return false;
  }
}

async function fetchIcsWithSecurityChecks(
  initialUrl: string,
  fetchImpl: typeof fetch = fetch,
): Promise<string> {
  let currentUrl = initialUrl.trim();

  for (let redirectCount = 0; redirectCount <= MAX_REDIRECTS; redirectCount++) {
    if (!isAllowedAirbnbIcalUrl(currentUrl)) {
      throw new Error('Origem de calendário não autorizada.');
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const response = await fetchImpl(currentUrl, {
        method: 'GET',
        redirect: 'manual',
        signal: controller.signal,
        headers: {
          Accept: 'text/calendar, text/plain;q=0.9',
          'User-Agent': 'ChaleJK-AvailabilitySync/1.0',
        },
      });

      if (
        response.status >= 300 &&
        response.status < 400 &&
        response.headers.get('location')
      ) {
        const nextLocation = response.headers.get('location')!;
        const resolvedNext = new URL(nextLocation, currentUrl).toString();
        if (!isAllowedAirbnbIcalUrl(resolvedNext)) {
          throw new Error('Redirecionamento para origem não autorizada.');
        }
        currentUrl = resolvedNext;
        continue;
      }

      if (!response.ok) {
        throw new Error('Falha ao consultar calendário externo.');
      }

      const contentType = response.headers.get('content-type') ?? '';
      if (contentType.toLowerCase().includes('text/html')) {
        throw new Error('Tipo de conteúdo HTML inesperado.');
      }

      const contentLengthHeader = response.headers.get('content-length');
      if (
        contentLengthHeader &&
        Number(contentLengthHeader) > MAX_ICS_BYTES
      ) {
        throw new Error('Tamanho do calendário excede o limite permitido.');
      }

      const text = await response.text();
      if (Buffer.byteLength(text, 'utf8') > MAX_ICS_BYTES) {
        throw new Error('Conteúdo do calendário excede o limite permitido.');
      }

      return text;
    } finally {
      clearTimeout(timeoutId);
    }
  }

  throw new Error('Limite de redirecionamentos excedido.');
}

export async function getAirbnbAvailabilityPayload(
  icalUrl: string | undefined,
  options: { fetchImpl?: typeof fetch; now?: Date } = {},
): Promise<{
  payload: AvailabilityApiResponse;
  cacheControl: string;
}> {
  const nowIso = (options.now ?? new Date()).toISOString();

  if (!icalUrl || !icalUrl.trim()) {
    return {
      payload: {
        status: 'unconfigured',
        updatedAt: null,
        lastAttemptAt: nowIso,
        blockedPeriods: [],
      },
      cacheControl: 'public, max-age=60, s-maxage=300',
    };
  }

  try {
    const icsText = await fetchIcsWithSecurityChecks(
      icalUrl,
      options.fetchImpl ?? fetch,
    );
    const blockedPeriods = parseICalendar(icsText);

    lastSuccessfulSnapshot = {
      updatedAt: nowIso,
      blockedPeriods,
    };

    return {
      payload: {
        status: 'success',
        updatedAt: nowIso,
        lastAttemptAt: nowIso,
        blockedPeriods,
      },
      // Cache compartilhado na Vercel Edge de 15 min (900s) com revalidação curta (60s) e max-age=0 no navegador
      cacheControl:
        'public, max-age=0, s-maxage=900, stale-while-revalidate=60',
    };
  } catch {
    if (lastSuccessfulSnapshot) {
      return {
        payload: {
          status: 'stale',
          updatedAt: lastSuccessfulSnapshot.updatedAt,
          lastAttemptAt: nowIso,
          blockedPeriods: lastSuccessfulSnapshot.blockedPeriods,
        },
        cacheControl: 'no-store',
      };
    }

    return {
      payload: {
        status: 'error',
        updatedAt: null,
        lastAttemptAt: nowIso,
        blockedPeriods: [],
      },
      cacheControl: 'no-store',
    };
  }
}

export async function handleAvailabilityRequest(
  req: IncomingMessage,
  res: ServerResponse,
  icalUrl: string | undefined,
): Promise<void> {
  if (req.method && req.method !== 'GET' && req.method !== 'HEAD') {
    res.statusCode = 405;
    res.setHeader('Allow', 'GET, HEAD');
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(JSON.stringify({ error: 'Method not allowed' }));
    return;
  }

  const { payload, cacheControl } = await getAirbnbAvailabilityPayload(icalUrl);
  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', cacheControl);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.end(req.method === 'HEAD' ? undefined : JSON.stringify(payload));
}
