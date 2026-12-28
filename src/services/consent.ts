export const CONSENT_STORAGE_KEY = 'chale_jk_cookie_consent';
export const CONSENT_VERSION = 1;
export const CONSENT_VALIDITY_DAYS = 180;
export const CONSENT_VALIDITY_MS = CONSENT_VALIDITY_DAYS * 24 * 60 * 60 * 1000;

export interface StoredCookieConsent {
  version: number;
  analytics: boolean;
  updatedAt: string;
  expiresAt: number;
}

export interface GoogleConsentState {
  analytics_storage: 'granted' | 'denied';
  ad_storage: 'denied';
  ad_user_data: 'denied';
  ad_personalization: 'denied';
}

export function buildGoogleConsentState(
  analyticsGranted: boolean,
): GoogleConsentState {
  return {
    analytics_storage: analyticsGranted ? 'granted' : 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  };
}

export function parseStoredConsent(
  rawValue: string | null,
  nowMs: number = Date.now(),
): StoredCookieConsent | null {
  if (!rawValue) return null;

  try {
    const parsed = JSON.parse(rawValue) as Partial<StoredCookieConsent>;
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      parsed.version !== CONSENT_VERSION ||
      typeof parsed.analytics !== 'boolean' ||
      typeof parsed.updatedAt !== 'string' ||
      typeof parsed.expiresAt !== 'number' ||
      !Number.isFinite(parsed.expiresAt)
    ) {
      return null;
    }

    if (nowMs >= parsed.expiresAt) {
      return null;
    }

    return {
      version: parsed.version,
      analytics: parsed.analytics,
      updatedAt: parsed.updatedAt,
      expiresAt: parsed.expiresAt,
    };
  } catch {
    return null;
  }
}

export function readStoredConsent(
  storage: Pick<Storage, 'getItem' | 'removeItem'> | null =
    typeof window !== 'undefined' ? window.localStorage : null,
  nowMs: number = Date.now(),
): StoredCookieConsent | null {
  if (!storage) return null;
  try {
    const raw = storage.getItem(CONSENT_STORAGE_KEY);
    const parsed = parseStoredConsent(raw, nowMs);
    if (!parsed && raw !== null) {
      storage.removeItem(CONSENT_STORAGE_KEY);
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveStoredConsent(
  analytics: boolean,
  storage: Pick<Storage, 'setItem'> | null =
    typeof window !== 'undefined' ? window.localStorage : null,
  nowMs: number = Date.now(),
): StoredCookieConsent {
  const record: StoredCookieConsent = {
    version: CONSENT_VERSION,
    analytics,
    updatedAt: new Date(nowMs).toISOString(),
    expiresAt: nowMs + CONSENT_VALIDITY_MS,
  };

  if (storage) {
    try {
      storage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(record));
    } catch {
      // Ignora indisponibilidade de storage em navegação privada restrita
    }
  }

  return record;
}
