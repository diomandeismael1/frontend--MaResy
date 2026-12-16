import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Cookie, ShieldCheck, SlidersHorizontal, X } from 'lucide-react';
import {
  getCookieConsent,
  saveCookieConsent,
  OPEN_COOKIE_SETTINGS_EVENT,
} from '../../utils/cookieConsent';
import { initAnalyticsIfConsented } from '../../utils/analytics';

export default function CookieConsentBanner() {
  const [visible, setVisible] = useState(false);
  const [showCustomize, setShowCustomize] = useState(false);
  const [analyticsEnabled, setAnalyticsEnabled] = useState(false);

  useEffect(() => {
    const existing = getCookieConsent();
    if (!existing) {
      setVisible(true);
    } else {
      setAnalyticsEnabled(existing.analytics);
      if (existing.analytics) {
        initAnalyticsIfConsented();
      }
    }

    const handleOpenSettings = () => {
      const current = getCookieConsent();
      setAnalyticsEnabled(Boolean(current?.analytics));
      setShowCustomize(true);
      setVisible(true);
    };

    window.addEventListener(OPEN_COOKIE_SETTINGS_EVENT, handleOpenSettings);
    return () => window.removeEventListener(OPEN_COOKIE_SETTINGS_EVENT, handleOpenSettings);
  }, []);

  if (!visible) return null;

  const handleAcceptAll = () => {
    saveCookieConsent({ analytics: true });
    initAnalyticsIfConsented();
    setVisible(false);
    setShowCustomize(false);
  };

  const handleRejectAll = () => {
    saveCookieConsent({ analytics: false });
    setVisible(false);
    setShowCustomize(false);
  };

  const handleSaveCustom = () => {
    saveCookieConsent({ analytics: analyticsEnabled });
    if (analyticsEnabled) {
      initAnalyticsIfConsented();
    }
    setVisible(false);
    setShowCustomize(false);
  };

  return (
    <aside
      role="dialog"
      aria-label="Gestion des cookies"
      className="fixed bottom-20 md:bottom-5 left-3 right-3 md:left-5 md:right-auto z-[1050] md:max-w-md bg-[#0E2E26] text-[#F8F6F0] border border-[#E5C78B]/40 rounded-2xl shadow-2xl p-4 sm:p-5 animate-in fade-in slide-in-from-bottom-4 duration-200"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-[#E5C78B]/15 border border-[#E5C78B]/40 text-[#E5C78B] flex items-center justify-center shrink-0">
            <Cookie className="w-4 h-4" />
          </div>
          <h2 className="text-sm font-extrabold text-white">Vos préférences cookies</h2>
        </div>
        <button
          type="button"
          onClick={handleRejectAll}
          aria-label="Continuer sans accepter les cookies d'analyse"
          className="p-1 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <p className="text-xs text-slate-200 leading-relaxed mt-2.5">
        IMOYA utilise des cookies essentiels pour sécuriser votre session et, avec votre accord, des mesures d'audience anonymes pour améliorer la plateforme.{' '}
        <Link to="/confidentialite" className="text-[#E5C78B] font-semibold underline hover:text-white">
          En savoir plus
        </Link>
      </p>

      {showCustomize && (
        <div className="mt-3.5 pt-3 border-t border-white/15 space-y-2.5">
          <div className="flex items-center justify-between gap-3 bg-white/5 rounded-xl p-2.5">
            <div>
              <p className="text-xs font-bold text-white flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
                Cookies essentiels
              </p>
              <p className="text-[11px] text-slate-300">Authentification, sécurité et préférences de base.</p>
            </div>
            <span className="text-[11px] font-bold text-emerald-300 shrink-0">Toujours actif</span>
          </div>

          <label className="flex items-center justify-between gap-3 bg-white/5 rounded-xl p-2.5 cursor-pointer">
            <div>
              <p className="text-xs font-bold text-white">Mesure d'audience (Analytics)</p>
              <p className="text-[11px] text-slate-300">Nous aide à améliorer la recherche et les annonces.</p>
            </div>
            <input
              type="checkbox"
              checked={analyticsEnabled}
              onChange={(e) => setAnalyticsEnabled(e.target.checked)}
              className="h-4 w-4 rounded accent-[#E5C78B] cursor-pointer shrink-0"
            />
          </label>
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {showCustomize ? (
          <>
            <button
              type="button"
              onClick={handleSaveCustom}
              className="flex-1 px-3.5 py-2 rounded-xl bg-[#E5C78B] hover:bg-[#d9b873] text-[#0E2E26] text-xs font-extrabold transition cursor-pointer"
            >
              Enregistrer mes choix
            </button>
            <button
              type="button"
              onClick={handleAcceptAll}
              className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition cursor-pointer"
            >
              Tout accepter
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={handleAcceptAll}
              className="flex-1 px-3.5 py-2 rounded-xl bg-[#E5C78B] hover:bg-[#d9b873] text-[#0E2E26] text-xs font-extrabold transition cursor-pointer"
            >
              Accepter
            </button>
            <button
              type="button"
              onClick={handleRejectAll}
              className="flex-1 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition cursor-pointer"
            >
              Refuser
            </button>
            <button
              type="button"
              onClick={() => setShowCustomize(true)}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-white/25 hover:bg-white/10 text-slate-100 text-xs font-semibold transition cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Personnaliser
            </button>
          </>
        )}
      </div>
    </aside>
  );
}
