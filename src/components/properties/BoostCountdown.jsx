// frontend/src/components/properties/BoostCountdown.jsx
import React, { useState, useEffect, useMemo } from 'react';
import { Zap, Clock, AlertTriangle, RotateCcw } from 'lucide-react';

/**
 * Composant de décompte en temps réel pour les annonces boostées IMOYA.
 *
 * @param {Object} props
 * @param {string|Date} props.boostedUntil - Date d'expiration du boost (format ISO-8601 UTC ou Date)
 * @param {Function} [props.onReboost] - Callback lors du clic sur le bouton de renouvellement/reboost
 * @param {boolean} [props.showReboostButton=true] - Affiche le bouton d'action si expiré ou bientôt expiré
 * @param {'badge'|'card'|'compact'} [props.variant='badge'] - Style d'affichage (badge flottant, encart carte, ou compact)
 * @param {string} [props.className=''] - Classes Tailwind supplémentaires
 */
export default function BoostCountdown({
  boostedUntil,
  onReboost,
  showReboostButton = true,
  variant = 'badge',
  className = '',
}) {
  const [now, setNow] = useState(() => Date.now());

  // Mise à jour chaque minute (60 000 ms)
  useEffect(() => {
    const interval = setInterval(() => {
      setNow(Date.now());
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  const countdown = useMemo(() => {
    if (!boostedUntil) {
      return { isExpired: true, text: 'Inactif', days: 0, hours: 0, minutes: 0 };
    }

    const expiryTime = new Date(boostedUntil).getTime();
    if (isNaN(expiryTime)) {
      return { isExpired: true, text: 'Inactif', days: 0, hours: 0, minutes: 0 };
    }

    const diff = expiryTime - now;
    if (diff <= 0) {
      return { isExpired: true, text: 'Boost expiré', days: 0, hours: 0, minutes: 0 };
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const isExpiringSoon = diff <= 24 * 60 * 60 * 1000; // Moins de 24 heures

    // Format selon les spécifications IMOYA :
    // - Si > 24h -> "Reste Xj Yh" (ex: "Boosté • Reste 4j 12h")
    // - Si <= 24h -> "Reste Xh Ym" avec style d'alerte visuelle
    let formattedText = '';
    if (days > 0) {
      formattedText = `Reste ${days}j ${hours}h`;
    } else if (hours > 0) {
      formattedText = `Reste ${hours}h ${minutes}m`;
    } else {
      formattedText = `Reste ${maxOne(minutes)}m`;
    }

    return {
      isExpired: false,
      isExpiringSoon,
      days,
      hours,
      minutes,
      text: formattedText,
      fullText: `Boosté • ${formattedText}`,
    };
  }, [boostedUntil, now]);

  function maxOne(val) {
    return val <= 0 ? 1 : val;
  }

  // 1. CAS EXPIRÉ
  if (countdown.isExpired) {
    if (!onReboost || !showReboostButton) {
      return null;
    }

    return (
      <div
        className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold ${className}`}
      >
        <span className="text-slate-500">Boost expiré</span>
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onReboost();
          }}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#123C32] hover:bg-[#28665A] text-[#E5C78B] font-extrabold text-[11px] transition shadow-xs cursor-pointer active:scale-95"
        >
          <RotateCcw className="w-3 h-3 text-[#E5C78B]" />
          <span>Rebooster</span>
        </button>
      </div>
    );
  }

  // 2. CAS ACTIF : VARIANT CARTE (pour tableau de bord ou encart dédié)
  if (variant === 'card') {
    return (
      <div
        className={`rounded-2xl p-3 border transition-all ${
          countdown.isExpiringSoon
            ? 'bg-amber-500/10 border-amber-300 ring-1 ring-amber-400/40'
            : 'bg-[#123C32]/5 border-[#123C32]/15'
        } ${className}`}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {countdown.isExpiringSoon ? (
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-500" />
              </span>
            ) : (
              <Zap className="w-4 h-4 text-[#E5C78B] fill-current" />
            )}
            <span
              className={`text-xs font-black ${
                countdown.isExpiringSoon ? 'text-amber-900' : 'text-[#123C32]'
              }`}
            >
              {countdown.fullText}
            </span>
          </div>

          {onReboost && showReboostButton && (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onReboost();
              }}
              className="text-[11px] font-extrabold px-2.5 py-1 rounded-lg bg-[#123C32] hover:bg-[#28665A] text-[#E5C78B] transition cursor-pointer active:scale-95 shadow-xs"
            >
              Prolonger
            </button>
          )}
        </div>
      </div>
    );
  }

  // 3. CAS ACTIF : VARIANT COMPACT
  if (variant === 'compact') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg text-[10px] font-extrabold tracking-tight ${
          countdown.isExpiringSoon
            ? 'bg-amber-100 text-amber-900 border border-amber-300 animate-pulse'
            : 'bg-[#123C32] text-[#E5C78B] border border-[#28665A]'
        } ${className}`}
        title={`Expiration du boost : ${new Date(boostedUntil).toLocaleString('fr-FR')}`}
      >
        <Zap className="w-3 h-3 fill-current text-[#E5C78B]" />
        <span>{countdown.text}</span>
      </span>
    );
  }

  // 4. CAS ACTIF : VARIANT BADGE (Défaut pour cartes et fiches)
  return (
    <div
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black shadow-sm transition-all ${
        countdown.isExpiringSoon
          ? 'bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 text-white shadow-amber-500/25 ring-2 ring-amber-300 animate-pulse'
          : 'bg-[#123C32] text-[#E5C78B] border border-[#28665A]/80 shadow-xs'
      } ${className}`}
      title={`Boost actif • Fin prévue le ${new Date(boostedUntil).toLocaleString('fr-FR')}`}
    >
      {countdown.isExpiringSoon ? (
        <AlertTriangle className="w-3.5 h-3.5 text-white" />
      ) : (
        <Zap className="w-3.5 h-3.5 fill-current text-[#E5C78B]" />
      )}
      <span>{countdown.fullText}</span>

      {onReboost && showReboostButton && countdown.isExpiringSoon && (
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onReboost();
          }}
          className="ml-1 px-1.5 py-0.5 rounded-md bg-white/20 hover:bg-white/30 text-white text-[10px] font-black uppercase tracking-wider transition cursor-pointer"
        >
          Prolonger
        </button>
      )}
    </div>
  );
}
