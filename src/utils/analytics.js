// src/utils/analytics.js
import { hasAnalyticsConsent } from './cookieConsent';

let initialized = false;

/**
 * Initialise l'outil d'analytics configuré via variables d'environnement :
 *   - VITE_PLAUSIBLE_DOMAIN (ex: imoya.ci) — recommandé, léger et sans cookie tiers
 *   - VITE_GA_MEASUREMENT_ID (ex: G-XXXXXXXXXX) — Google Analytics 4
 *
 * Ne charge AUCUN script tant que l'utilisateur n'a pas accepté les cookies d'analyse.
 */
export function initAnalyticsIfConsented() {
  if (initialized || typeof window === 'undefined' || !hasAnalyticsConsent()) {
    return;
  }

  const plausibleDomain = (import.meta.env.VITE_PLAUSIBLE_DOMAIN || '').trim();
  const gaId = (import.meta.env.VITE_GA_MEASUREMENT_ID || '').trim();

  if (!plausibleDomain && !gaId) {
    return;
  }

  initialized = true;

  if (plausibleDomain && !document.getElementById('imoya-plausible-script')) {
    const script = document.createElement('script');
    script.id = 'imoya-plausible-script';
    script.defer = true;
    script.setAttribute('data-domain', plausibleDomain);
    script.src = 'https://plausible.io/js/script.js';
    document.head.appendChild(script);
  }

  if (gaId && !document.getElementById('imoya-ga4-script')) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() {
      window.dataLayer.push(arguments);
    };
    window.gtag('js', new Date());
    window.gtag('config', gaId, { anonymize_ip: true, send_page_view: false });

    const script = document.createElement('script');
    script.id = 'imoya-ga4-script';
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
    document.head.appendChild(script);
  }
}

export function trackPageView(pathname) {
  if (!hasAnalyticsConsent()) return;
  initAnalyticsIfConsented();

  const gaId = (import.meta.env.VITE_GA_MEASUREMENT_ID || '').trim();
  if (gaId && typeof window.gtag === 'function') {
    window.gtag('event', 'page_view', {
      page_path: pathname,
      page_location: window.location.href,
      page_title: document.title,
    });
  }
}
