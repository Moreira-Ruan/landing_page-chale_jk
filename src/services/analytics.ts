import { buildGoogleConsentState } from './consent';

const OFFICIAL_PRODUCTION_HOSTS = new Set([
  'www.chalejkpiri.com.br',
  'chalejkpiri.com.br',
]);

const ALLOWED_MARKETING_PARAMS = new Set([
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_term',
  'utm_content',
  'gclid',
  'gbraid',
  'wbraid',
  'fbclid',
  'ref',
]);

const SENSITIVE_PARAM_KEYS = new Set([
  'nome',
  'name',
  'telefone',
  'phone',
  'tel',
  'whatsapp',
  'email',
  'e-mail',
  'mensagem',
  'message',
  'text',
  'checkin',
  'checkout',
  'check_in',
  'check_out',
  'entrada',
  'saida',
  'guests',
  'hospedes',
  'adults',
  'cpf',
  'rg',
]);

const EMAIL_PATTERN = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;
const PHONE_PATTERN = /(?:\+?\d[\d\s().-]{7,}\d)/;
const ISO_DATE_VALUE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const GA_ID_PATTERN = /^G-[A-Z0-9]+$/i;

export type AnalyticsEventName =
  | 'page_view'
  | 'whatsapp_inquiry_click'
  | 'booking_start'
  | 'booking_dates_selected'
  | 'booking_summary_view'
  | 'booking_whatsapp_click'
  | 'airbnb_channel_click'
  | 'directions_click'
  | 'gallery_open'
  | 'faq_open';

export type AnalyticsPageType = 'home' | 'promotion' | 'privacy';
export type AnalyticsBookingType = 'standard' | 'promotion';
export type AnalyticsChannel = 'whatsapp' | 'airbnb';
export type AnalyticsNavigationProvider = 'google_maps' | 'waze';

export interface AnalyticsEventParamsMap {
  page_view: never;
  whatsapp_inquiry_click: {
    section: string;
    placement: string;
    channel: 'whatsapp';
    page_type: AnalyticsPageType;
  };
  booking_start: {
    section: string;
    placement: string;
    page_type: AnalyticsPageType;
    booking_type: AnalyticsBookingType;
  };
  booking_dates_selected: {
    section: string;
    placement: string;
    page_type: AnalyticsPageType;
    booking_type: AnalyticsBookingType;
    nights_count: number;
  };
  booking_summary_view: {
    section: string;
    placement: string;
    page_type: AnalyticsPageType;
    booking_type: AnalyticsBookingType;
    nights_count: number;
  };
  booking_whatsapp_click: {
    section: string;
    placement: string;
    channel: 'whatsapp';
    page_type: AnalyticsPageType;
    booking_type: AnalyticsBookingType;
    nights_count: number;
  };
  airbnb_channel_click: {
    section: string;
    placement: string;
    channel: 'airbnb';
    page_type: AnalyticsPageType;
    booking_type?: AnalyticsBookingType;
    nights_count?: number;
  };
  directions_click: {
    section: string;
    placement: string;
    navigation_provider: AnalyticsNavigationProvider;
    page_type: AnalyticsPageType;
  };
  gallery_open: {
    section: string;
    placement: string;
    page_type: AnalyticsPageType;
  };
  faq_open: {
    section: string;
    placement: string;
    faq_id: string;
    page_type: AnalyticsPageType;
  };
}

export type AnalyticsParamKey =
  | 'section'
  | 'placement'
  | 'channel'
  | 'page_type'
  | 'booking_type'
  | 'nights_count'
  | 'navigation_provider'
  | 'faq_id';

export const ALLOWED_EVENT_PARAMS: Record<
  AnalyticsEventName,
  readonly AnalyticsParamKey[]
> = {
  page_view: [],
  whatsapp_inquiry_click: ['section', 'placement', 'channel', 'page_type'],
  booking_start: ['section', 'placement', 'page_type', 'booking_type'],
  booking_dates_selected: [
    'section',
    'placement',
    'page_type',
    'booking_type',
    'nights_count',
  ],
  booking_summary_view: [
    'section',
    'placement',
    'page_type',
    'booking_type',
    'nights_count',
  ],
  booking_whatsapp_click: [
    'section',
    'placement',
    'channel',
    'page_type',
    'booking_type',
    'nights_count',
  ],
  airbnb_channel_click: [
    'section',
    'placement',
    'channel',
    'page_type',
    'booking_type',
    'nights_count',
  ],
  directions_click: [
    'section',
    'placement',
    'navigation_provider',
    'page_type',
  ],
  gallery_open: ['section', 'placement', 'page_type'],
  faq_open: ['section', 'placement', 'faq_id', 'page_type'],
};

const STATIC_IDENTIFIER_PATTERN = /^[a-z0-9_-]{1,64}$/i;
const ALLOWED_PAGE_TYPES = new Set<string>(['home', 'promotion', 'privacy']);
const ALLOWED_BOOKING_TYPES = new Set<string>(['standard', 'promotion']);
const ALLOWED_CHANNELS = new Set<string>(['whatsapp', 'airbnb']);
const ALLOWED_PROVIDERS = new Set<string>(['google_maps', 'waze']);

export function getAnalyticsPageType(
  pathname: string = typeof window !== 'undefined' ? window.location.pathname : '/',
): AnalyticsPageType {
  const cleaned = pathname.replace(/\/+$/, '') || '/';
  if (cleaned === '/privacidade') return 'privacy';
  if (cleaned !== '/') return 'promotion';
  return 'home';
}

interface RuntimeEnvironment {
  isProd: boolean;
  hostname: string;
  measurementId: string | undefined;
}

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    [key: `ga-disable-${string}`]: boolean | undefined;
  }
}

let initializedMeasurementId: string | null = null;
let lastTrackedPageKey: string | null = null;
let currentAnalyticsConsent = false;

export function getConfiguredGaMeasurementId(): string | undefined {
  const raw =
    typeof import.meta !== 'undefined'
      ? (
          import.meta as {
            env?: { VITE_GA_MEASUREMENT_ID?: string };
          }
        ).env?.VITE_GA_MEASUREMENT_ID
      : undefined;
  const trimmed = raw?.trim();
  return trimmed && GA_ID_PATTERN.test(trimmed) ? trimmed : undefined;
}

export function shouldEnableAnalyticsRuntime(env?: Partial<RuntimeEnvironment>): boolean {
  const isProd =
    env?.isProd ??
    (typeof import.meta !== 'undefined'
      ? Boolean((import.meta as { env?: { PROD?: boolean } }).env?.PROD)
      : false);
  const hostname =
    env?.hostname ??
    (typeof window !== 'undefined' ? window.location.hostname.toLowerCase() : '');
  const measurementId = env?.measurementId ?? getConfiguredGaMeasurementId();

  if (!isProd || !measurementId || !GA_ID_PATTERN.test(measurementId)) {
    return false;
  }

  return OFFICIAL_PRODUCTION_HOSTS.has(hostname.toLowerCase());
}

function isSensitiveValue(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (EMAIL_PATTERN.test(trimmed)) return true;
  if (ISO_DATE_VALUE_PATTERN.test(trimmed)) return true;
  if (PHONE_PATTERN.test(trimmed)) return true;
  if (/wa\.me|whatsapp\.com|airbnb\.com/i.test(trimmed)) return true;
  return false;
}

/**
 * Sanitiza URL e query string antes de qualquer envio ao GA4:
 * remove parâmetros pessoais ou de reserva e mantém apenas parâmetros de campanha seguros.
 */
export function sanitizeAnalyticsUrl(rawUrl: string): {
  pageLocation: string;
  pagePath: string;
} {
  try {
    const parsed = new URL(rawUrl, 'https://www.chalejkpiri.com.br');
    const cleanParams = new URLSearchParams();

    parsed.searchParams.forEach((value, key) => {
      const lowerKey = key.toLowerCase();
      if (SENSITIVE_PARAM_KEYS.has(lowerKey)) return;
      if (!ALLOWED_MARKETING_PARAMS.has(lowerKey)) return;
      if (isSensitiveValue(value)) return;
      cleanParams.set(key, value);
    });

    const queryString = cleanParams.toString();
    const pagePath = queryString
      ? `${parsed.pathname}?${queryString}`
      : parsed.pathname;
    const pageLocation = `${parsed.origin}${pagePath}`;

    return { pageLocation, pagePath };
  } catch {
    return {
      pageLocation: 'https://www.chalejkpiri.com.br/',
      pagePath: '/',
    };
  }
}

export function sanitizeEventParams(
  params: Record<string, unknown> = {},
  eventName?: AnalyticsEventName,
): Record<string, string | number | boolean> {
  const clean: Record<string, string | number | boolean> = {};
  const allowedKeys = eventName ? ALLOWED_EVENT_PARAMS[eventName] : null;

  for (const [key, value] of Object.entries(params)) {
    const lowerKey = key.toLowerCase();
    if (SENSITIVE_PARAM_KEYS.has(lowerKey)) continue;
    if (allowedKeys && !allowedKeys.includes(key as AnalyticsParamKey)) {
      continue;
    }

    if (key === 'nights_count') {
      if (
        typeof value === 'number' &&
        Number.isInteger(value) &&
        value > 0 &&
        value <= 365
      ) {
        clean[key] = value;
      }
      continue;
    }

    if (typeof value === 'string') {
      if (isSensitiveValue(value)) continue;
      if (allowedKeys) {
        if (!STATIC_IDENTIFIER_PATTERN.test(value)) continue;
        if (key === 'page_type' && !ALLOWED_PAGE_TYPES.has(value)) continue;
        if (key === 'booking_type' && !ALLOWED_BOOKING_TYPES.has(value)) continue;
        if (key === 'channel' && !ALLOWED_CHANNELS.has(value)) continue;
        if (key === 'navigation_provider' && !ALLOWED_PROVIDERS.has(value)) continue;
      }
      clean[key] = value.slice(0, 120);
    } else if (!allowedKeys) {
      if (typeof value === 'number' && Number.isFinite(value)) {
        clean[key] = value;
      } else if (typeof value === 'boolean') {
        clean[key] = value;
      }
    }
  }

  return clean;
}

function ensureGtagStub() {
  if (typeof window === 'undefined') return;
  window.dataLayer = window.dataLayer || [];
  const dataLayer = window.dataLayer;
  if (typeof window.gtag !== 'function') {
    window.gtag = function gtag(..._args: unknown[]) {
      dataLayer.push(arguments);
    };
  }
}

function removeAccessibleGaCookies() {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  const cookieNames = document.cookie
    .split(';')
    .map((c) => c.trim().split('=')[0])
    .filter((name) => /^(_ga|_gid|_gat)/.test(name));

  if (cookieNames.length === 0) return;

  const host = window.location.hostname;
  const domains = [undefined, host, `.${host.replace(/^www\./, '')}`];

  for (const name of cookieNames) {
    for (const domain of domains) {
      const domainAttr = domain ? `; domain=${domain}` : '';
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${domainAttr}; SameSite=Lax`;
    }
  }
}

export function initializeGa4WithConsent(
  measurementId: string | undefined = getConfiguredGaMeasurementId(),
  env?: Partial<RuntimeEnvironment>,
): boolean {
  if (
    typeof window === 'undefined' ||
    typeof document === 'undefined' ||
    !measurementId ||
    !shouldEnableAnalyticsRuntime({ ...env, measurementId })
  ) {
    return false;
  }

  currentAnalyticsConsent = true;
  window[`ga-disable-${measurementId}`] = false;

  if (initializedMeasurementId === measurementId) {
    window.gtag?.('consent', 'update', buildGoogleConsentState(true));
    return true;
  }

  ensureGtagStub();
  window.gtag?.('consent', 'default', buildGoogleConsentState(false));
  window.gtag?.('consent', 'update', buildGoogleConsentState(true));

  if (!document.querySelector('script[data-ga4-script="true"]')) {
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
    script.setAttribute('data-ga4-script', 'true');
    document.head.appendChild(script);
  }

  window.gtag?.('js', new Date());
  window.gtag?.('config', measurementId, {
    send_page_view: false,
    anonymize_ip: true,
  });

  initializedMeasurementId = measurementId;
  return true;
}

export function revokeGa4Consent(
  measurementId: string | undefined = getConfiguredGaMeasurementId(),
): void {
  currentAnalyticsConsent = false;
  lastTrackedPageKey = null;

  if (typeof window === 'undefined') return;

  if (measurementId) {
    window[`ga-disable-${measurementId}`] = true;
  }

  if (typeof window.gtag === 'function') {
    window.gtag('consent', 'update', buildGoogleConsentState(false));
  }

  removeAccessibleGaCookies();
}

export function trackPageView(
  pathname: string,
  title: string,
  env?: Partial<RuntimeEnvironment>,
): boolean {
  if (
    !currentAnalyticsConsent ||
    typeof window === 'undefined' ||
    !shouldEnableAnalyticsRuntime(env)
  ) {
    return false;
  }

  const { pageLocation, pagePath } = sanitizeAnalyticsUrl(
    `${window.location.origin}${pathname}${window.location.search}`,
  );
  const dedupeKey = `${pagePath}::${title}`;
  if (lastTrackedPageKey === dedupeKey) {
    return false;
  }

  lastTrackedPageKey = dedupeKey;
  window.gtag?.('event', 'page_view', {
    page_location: pageLocation,
    page_path: pagePath,
    page_title: title,
  });
  return true;
}

export function trackAnalyticsEvent<
  T extends Exclude<AnalyticsEventName, 'page_view'>,
>(
  eventName: T,
  params: AnalyticsEventParamsMap[T],
  env?: Partial<RuntimeEnvironment>,
): boolean {
  try {
    if (
      !currentAnalyticsConsent ||
      typeof window === 'undefined' ||
      !shouldEnableAnalyticsRuntime(env)
    ) {
      return false;
    }

    const sanitized = sanitizeEventParams(
      params as unknown as Record<string, unknown>,
      eventName,
    );
    window.gtag?.('event', eventName, sanitized);
    return true;
  } catch {
    return false;
  }
}

export function resetAnalyticsStateForTests(): void {
  initializedMeasurementId = null;
  lastTrackedPageKey = null;
  currentAnalyticsConsent = false;
}
