// frontend/src/components/property/UserBoostCreditsHeader.jsx
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Rocket, Zap, ArrowUpRight, Sparkles, ShieldCheck, RefreshCw } from "lucide-react";
import api from "../../services/api";

/**
 * UserBoostCreditsHeader
 * En-tête de tableau de bord affichant le solde de crédits de Boost
 * inclus dans le forfait d'abonnement de l'utilisateur.
 *
 * @param {Object} props
 * @param {number} [props.credits] - Solde de crédits fourni en prop (optionnel)
 * @param {Function} [props.onRefresh] - Fonction de callback pour rafraîchir le solde
 * @param {Object} [props.quotaInfo] - Données optionnelles sur le forfait actif
 */
export default function UserBoostCreditsHeader({ credits: propCredits, onRefresh, quotaInfo }) {
  const [internalCredits, setInternalCredits] = useState(0);
  const [loading, setLoading] = useState(propCredits === undefined);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchCredits = () => {
    setIsRefreshing(true);
    api.get("/user/boost-credits")
      .then((res) => {
        const balance = res.data?.credits ?? res.data?.boost_credits ?? 0;
        setInternalCredits(balance);
      })
      .catch((err) => {
        console.warn("Impossible de récupérer le solde de boosts utilisateur", err);
      })
      .finally(() => {
        setLoading(false);
        setIsRefreshing(false);
      });
  };

  useEffect(() => {
    if (propCredits !== undefined) return;
    let isMounted = true;
    api.get("/user/boost-credits")
      .then((res) => {
        if (isMounted) {
          const balance = res.data?.credits ?? res.data?.boost_credits ?? 0;
          setInternalCredits(balance);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (isMounted) {
          console.warn("Erreur chargement boost credits:", err);
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [propCredits]);

  const currentCredits = typeof propCredits === "number" ? propCredits : (internalCredits ?? 0);
  const planName = quotaInfo?.plan?.name || "Abonnement Immobilia";

  const handleManualRefresh = () => {
    if (onRefresh) {
      onRefresh();
    }
    fetchCredits();
  };

  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white p-6 sm:p-8 shadow-xl border border-slate-800/80 mb-8">
      {/* Halo lumineux décoratif en arrière-plan */}
      <div className="absolute -top-24 -right-24 w-80 h-80 bg-amber-500/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-indigo-500/15 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        {/* Colonne Gauche : Titre, description et avantages */}
        <div className="space-y-3 max-w-2xl">
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black tracking-wider uppercase bg-gradient-to-r from-amber-500/20 to-orange-500/20 text-amber-300 border border-amber-400/30">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              Boosters Inclus
            </span>

            <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-300 bg-white/5 px-2.5 py-1 rounded-full border border-white/10">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              {planName}
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl lg:text-3xl font-black tracking-tight text-white flex items-center gap-2.5">
            <Rocket className="w-7 h-7 text-amber-400 shrink-0" />
            Propulsez la Visibilité de Vos Biens
          </h2>

          <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
            Chaque crédit active un <strong className="text-amber-300">Boost Prioritaire de 7 jours</strong> qui
            positionne automatiquement votre annonce en tête des recherches publiques et du flux d&apos;accueil.
          </p>
        </div>

        {/* Colonne Droite : Compteur de crédits et action */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 bg-white/5 backdrop-blur-md p-4 sm:p-5 rounded-2xl border border-white/10 shrink-0">
          <div className="flex items-center gap-3 pr-2">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-lg shadow-amber-500/20 shrink-0">
              <Zap className="w-6 h-6 text-slate-950 fill-slate-950 animate-pulse" />
            </div>

            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                Solde Disponible
                <button
                  type="button"
                  onClick={handleManualRefresh}
                  disabled={isRefreshing}
                  title="Rafraîchir le solde"
                  className="hover:text-amber-300 transition-colors"
                >
                  <RefreshCw className={`w-3 h-3 ${isRefreshing ? "animate-spin text-amber-400" : ""}`} />
                </button>
              </div>

              <div className="flex items-baseline gap-1.5">
                {loading ? (
                  <div className="h-8 w-12 bg-white/10 rounded animate-pulse my-0.5" />
                ) : (
                  <>
                    <span className="text-3xl font-black text-amber-300 tracking-tight">
                      {currentCredits}
                    </span>
                    <span className="text-xs font-semibold text-slate-300">
                      crédit{currentCredits > 1 ? "s" : ""}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Séparateur vertical sur grand écran */}
          <div className="hidden sm:block w-px h-12 bg-white/10" />

          {/* Bouton de redirection vers les forfaits pour obtenir plus de crédits */}
          <Link
            to="/subscriptions"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs transition-all shadow-md shadow-amber-400/20 hover:scale-[1.02] active:scale-[0.98] shrink-0"
          >
            <span>Obtenir plus de boosts</span>
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
