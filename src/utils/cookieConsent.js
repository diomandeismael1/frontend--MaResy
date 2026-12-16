// src/utils/cookieConsent.js
const CONSENT_STORAGE_KEY = 'imoya_cookie_consent_v1';
export const CONSENT_UPDATED_EVENT = 'imoya:cookie-consent-updated';
export const OPEN_COOKIE_SETTINGS_EVENT = 'imoya:open-cookie-settings';

export function getCookieConsent() {
  try {
    const raw = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return null;
    return {
      essential: true,
      analytics: Boolean(parsed.analytics),
      updatedAt: parsed.updatedAt || null,
    };
  } catch {
    return null;
  }
}

export function saveCookieConsent({ analytics }) {
  const value = {
    essential: true,
    analytics: Boolean(analytics),
    updatedAt: new Date().toISOString(),
  };
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(value));
  } catch {
    // Stockage local indisponible (navigation privée stricte)
  }
  window.dispatchEvent(new CustomEvent(CONSENT_UPDATED_EVENT, { detail: value }));
  return value;
}

export function hasAnalyticsConsent() {
  const consent = getCookieConsent();
  return Boolean(consent && consent.analytics);
}

export function openCookieSettings() {
  window.dispatchEvent(new CustomEvent(OPEN_COOKIE_SETTINGS_EVENT));
}
