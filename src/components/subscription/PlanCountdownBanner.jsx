// frontend/src/components/subscription/PlanCountdownBanner.jsx
import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Clock,
  AlertTriangle,
  Sparkles,
  ArrowRight,
  Zap,
  RotateCcw,
  PauseCircle,
} from 'lucide-react';

const PLAN_LABELS = {
  free: 'Plan Gratuit',
  starter: 'Hôte Pro (Starter)',
  pro: 'Business / Agence',
  business: 'Business / Agence',
  enterprise: 'Entreprise (Illimité)',
};

/**
 * Bannière de décompte en temps réel et de suivi de quota du forfait IMOYA.
 *
 * @param {Object} props
 * @param {string} [props.planType='free'] - Code du plan ('free', 'starter', 'pro', 'business', 'enterprise')
 * @param {string} [props.planName] - Libellé lisible du plan
 * @param {string|Date} [props.planExpiresAt] - Date d'expiration ISO-8601 UTC
 * @param {number} [props.maxListings=5] - Quota maximal d'annonces simultanées
 * @param {number} [props.activeListings=0] - Nombre d'annonces actuellement en ligne
 * @param {number} [props.pausedListings=0] - Nombre d'annonces mises en pause (dépassement quota)
 * @param {number} [props.availableBoosts=0] - Solde de crédits de boost disponibles
 */
export default function PlanCountdownBanner({
  planType = 'free',
  planName,
  planExpiresAt,
  maxListings = 5,
  activeListings = 0,
  pausedListings = 0,
  availableBoosts = 0,
}) {
  const [now, setNow] = useState(() => Date.now());

  // Rafraîchissement automatique du décompte toutes les minutes (60 000 ms)
  useEffect(() => {
    const timer = setInterval(() => {
      setNow(Date.now());
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  const normalizedType = (planType || 'free').toLowerCase();
  const displayPlanName =
    planName || PLAN_LABELS[normalizedType] || `Plan ${normalizedType.toUpperCase()}`;

  const countdown = useMemo(() => {
    if (normalizedType === 'free' || !planExpiresAt) {
      return {
        isFree: true,
        isExpired: false,
        isExpiringSoon: false,
        formatted: null,
      };
    }

    const expiryMs = new Date(planExpiresAt).getTime();
    if (Number.isNaN(expiryMs)) {
      return {
        isFree: true,
        isExpired: false,
        isExpiringSoon: false,
        formatted: null,
      };
    }

    const diff = expiryMs - now;
    if (diff <= 0) {
      return {
        isFree: false,
        isExpired: true,
        isExpiringSoon: true,
        formatted: 'Expiré',
      };
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);

    // Moins de 48 heures restantes -> état d'alerte préventive
    const isExpiringSoon = diff <= 48 * 60 * 60 * 1000;

    let formatted = '';
    if (days > 0) {
      formatted = `${days}j ${hours}h`;
    } else if (hours > 0) {
      formatted = `${hours}h ${minutes}m`;
    } else {
      formatted = `${Math.max(1, minutes)}m`;
    }

    return {
      isFree: false,
      isExpired: false,
      isExpiringSoon,
      days,
      hours,
      minutes,
      formatted,
    };
  }, [normalizedType, planExpiresAt, now]);

  const safeMax = maxListings >= 9999 ? 999999 : Math.max(1, Number(maxListings || 5));
  const isUnlimited = safeMax >= 9999;
  const quotaPct = isUnlimited
    ? Math.min(100, activeListings * 2)
    : Math.min(100, Math.round((activeListings / safeMax) * 100));

  return (
    <section
      className={`rounded-3xl p-5 sm:p-6 border shadow-xs transition-all ${
        !countdown.isFree && countdown.isExpiringSoon
          ? 'bg-gradient-to-r from-amber-50 via-orange-50/70 to-amber-50 border-amber-300 ring-1 ring-amber-400/40'
          : 'bg-white border-[#E7E8E3]'
      }`}
    >
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-6">
        {/* Colonne Gauche : Statut du Plan, Décompte & Jauge de Quota */}
        <div className="flex-1 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* 1. CAS PLAN GRATUIT */}
            {countdown.isFree || countdown.isExpired ? (
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-slate-100 text-slate-800 border border-slate-200/80 text-xs font-black tracking-wide">
                  <ShieldCheck className="w-4 h-4 text-[#123C32]" />
                  <span>Plan Gratuit ({safeMax} annonces max)</span>
                </span>
                {countdown.isExpired && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-100 text-rose-800 text-[11px] font-extrabold">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Ancien abonnement arrivé à terme</span>
                  </span>
                )}
              </div>
            ) : countdown.isExpiringSoon ? (
              /* 2. CAS PLAN PAYANT EXPIRANT DANS MOINS DE 48H (ALERTE AMBRE / DORÉ) */
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-[#E5C78B] text-[#123C32] border border-amber-400 text-xs font-black shadow-xs animate-pulse">
                  <AlertTriangle className="w-4 h-4 text-[#123C32] shrink-0" />
                  <span>
                    {displayPlanName} actif — Expire dans {countdown.formatted}
                  </span>
                </span>
                <span className="text-[11px] font-extrabold text-amber-900 bg-amber-100/90 px-2.5 py-1 rounded-lg border border-amber-300">
                  Échéance proche (&lt; 48h)
                </span>
              </div>
            ) : (
              /* 3. CAS PLAN PAYANT ACTIF (> 48H RESTANTES - CHARTE IMOYA #123C32) */
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-[#123C32] text-[#E5C78B] border border-[#28665A] text-xs font-black shadow-xs">
                  <Clock className="w-3.5 h-3.5 text-[#E5C78B] shrink-0" />
                  <span>
                    {displayPlanName} actif — Expire dans {countdown.formatted}
                  </span>
                </span>
              </div>
            )}

            {/* Bouton CTA selon l'état du plan */}
            {countdown.isFree || countdown.isExpired ? (
              <Link
                to="/subscriptions"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#123C32] hover:bg-[#28665A] text-[#E5C78B] text-xs font-black shadow-sm transition active:scale-95"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Passer Pro</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            ) : countdown.isExpiringSoon ? (
              <Link
                to="/subscriptions"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#123C32] hover:bg-[#28665A] text-[#E5C78B] text-xs font-black shadow-md transition active:scale-95"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Renouveler mon plan</span>
              </Link>
            ) : (
              <Link
                to="/subscriptions"
                className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#123C32] hover:text-[#28665A] hover:underline"
              >
                <span>Gérer mon abonnement</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>

          {/* Jauge de quota d'annonces simultanées */}
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold text-slate-700">
                Quota d&apos;annonces simultanées :{' '}
                <strong className="text-slate-900 font-black">
                  {activeListings} / {isUnlimited ? 'Illimité' : safeMax} active{activeListings > 1 ? 's' : ''}
                </strong>
              </span>

              <div className="flex items-center gap-2">
                {pausedListings > 0 && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 border border-amber-300 text-[11px] font-extrabold">
                    <PauseCircle className="w-3 h-3 text-amber-700" />
                    <span>
                      {pausedListings} en pause (limite atteinte)
                    </span>
                  </span>
                )}
                {!isUnlimited && (
                  <span
                    className={`font-extrabold ${
                      quotaPct >= 100 ? 'text-rose-600' : 'text-slate-500'
                    }`}
                  >
                    {quotaPct}% utilisé
                  </span>
                )}
              </div>
            </div>

            <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden p-0.5 border border-slate-200/60">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  quotaPct >= 100
                    ? 'bg-rose-500'
                    : quotaPct >= 80
                    ? 'bg-amber-500'
                    : 'bg-gradient-to-r from-[#123C32] to-[#28665A]'
                }`}
                style={{ width: `${quotaPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Séparateur vertical */}
        <div className="hidden lg:block w-px h-16 bg-slate-200" />

        {/* Colonne Droite : Solde de Boosts */}
        <div className="lg:w-80 bg-[#F8F6F0] p-4 rounded-2xl border border-[#123C32]/10 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-white flex items-center justify-center font-black shadow-md shadow-amber-500/20 shrink-0">
              <Zap className="w-5 h-5 fill-current" />
            </div>
            <div>
              <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                Solde de boosts
              </p>
              <p className="text-sm sm:text-base font-black text-slate-900">
                {availableBoosts} Boost{availableBoosts > 1 ? 's' : ''} disponible{availableBoosts > 1 ? 's' : ''}
              </p>
              <p className="text-[11px] font-medium text-slate-500">
                7 jours/boost de mise en avant
              </p>
            </div>
          </div>
          <Link
            to="/subscriptions"
            className="px-3 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-[#123C32] text-xs font-black shadow-2xs transition shrink-0"
          >
            Recharger
          </Link>
        </div>
      </div>
    </section>
  );
}
