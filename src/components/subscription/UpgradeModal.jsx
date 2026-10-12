import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  X,
  Sparkles,
  Building2,
  ArrowRight,
  ShieldAlert,
  CheckCircle2
} from 'lucide-react';

export default function UpgradeModal({
  isOpen,
  onClose,
  currentPlanName = 'Free',
  currentMaxListings = 1,
  currentActiveListings = 1,
  message
}) {
  const navigate = useNavigate();

  if (!isOpen) return null;

  const handleGoToPricing = () => {
    onClose();
    navigate('/subscriptions');
  };

  const defaultMessage = `Vous avez atteint la limite de votre plan ${currentPlanName} (${currentMaxListings} annonce${currentMaxListings > 1 ? 's' : ''} active${currentMaxListings > 1 ? 's' : ''}). Passez au plan Starter ou Pro pour publier immédiatement.`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
      <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden animate-in fade-in zoom-in-95 duration-200 border border-slate-100 flex flex-col">
        {/* Bandeau d'en-tête */}
        <div className="p-6 bg-gradient-to-r from-amber-500/10 via-orange-500/10 to-transparent border-b border-amber-100/80 flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-600 flex items-center justify-center shrink-0 shadow-xs">
              <AlertCircle className="w-6 h-6 text-amber-500" />
            </div>
            <div>
              <span className="text-[11px] font-black uppercase tracking-wider text-amber-700 bg-amber-100 px-2.5 py-0.5 rounded-full">
                Quota d'annonces atteint
              </span>
              <h3 className="text-lg font-bold text-slate-900 mt-1">
                Limite de publication atteinte
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-400 hover:text-slate-600 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Corps du message */}
        <div className="p-6 sm:p-7 space-y-5">
          <p className="text-sm text-slate-600 leading-relaxed">
            {message || defaultMessage}
          </p>

          {/* Jauge visuelle de quota */}
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
            <div className="flex items-center justify-between text-xs font-bold text-slate-700 mb-2">
              <span>Annonces publiées</span>
              <span className="text-amber-600 font-black">
                {currentActiveListings} / {currentMaxListings} actives (100%)
              </span>
            </div>
            <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
              <div className="h-full bg-amber-500 rounded-full w-full" />
            </div>
          </div>

          {/* Comparatif rapide pour inciter à l'upgrade */}
          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="p-3.5 bg-blue-50/70 border border-blue-100 rounded-2xl flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-1.5 text-blue-700 font-bold text-xs mb-1">
                  <Sparkles className="w-4 h-4 text-blue-600" />
                  <span>Plan Starter</span>
                </div>
                <p className="text-xs font-black text-slate-900">9 900 FCFA</p>
                <p className="text-[11px] text-slate-500 mt-1">Jusqu'à 3 annonces actives + 1 boost offert</p>
              </div>
            </div>

            <div className="p-3.5 bg-emerald-50/70 border border-emerald-100 rounded-2xl flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-1.5 text-emerald-700 font-bold text-xs mb-1">
                  <Building2 className="w-4 h-4 text-emerald-600" />
                  <span>Plan Pro</span>
                </div>
                <p className="text-xs font-black text-slate-900">29 900 FCFA</p>
                <p className="text-[11px] text-slate-500 mt-1">Jusqu'à 15 annonces actives + 2 boosts offerts</p>
              </div>
            </div>
          </div>
        </div>

        {/* Pied de page et CTA */}
        <div className="p-6 bg-slate-50 border-t border-slate-100 flex flex-col sm:flex-row items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-200/60 transition cursor-pointer"
          >
            Plus tard
          </button>
          <button
            type="button"
            onClick={handleGoToPricing}
            className="w-full sm:flex-1 py-3 px-5 rounded-xl font-bold text-xs sm:text-sm bg-gradient-to-r from-blue-600 via-indigo-600 to-emerald-600 hover:opacity-95 text-white shadow-lg shadow-blue-500/20 transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Débloquer mon quota maintenant</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
