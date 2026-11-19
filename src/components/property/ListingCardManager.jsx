// frontend/src/components/property/ListingCardManager.jsx
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Rocket,
  Zap,
  Clock,
  AlertCircle,
  Tag,
  Archive,
  RefreshCw,
  Edit,
  Camera,
  History,
  ExternalLink,
  HelpCircle,
  CheckCircle2,
  PauseCircle,
  PlayCircle,
} from "lucide-react";
import PropertyCard from "./PropertyCard";
import { useCountdown } from "../../hooks/useCountdown";
import api from "../../services/api";

/**
 * ListingCardManager
 * Composant de gestion d'une annonce dans le Dashboard hôte.
 * Intègre le hook de décompte en temps réel `useCountdown`, l'affichage
 * du statut Boost Actif pulsant ou le bouton "Booster avec 1 crédit".
 *
 * @param {Object} props
 * @param {Object} props.property - L'objet annonce (Property/Listing)
 * @param {number} props.userCredits - Le solde de crédits de boost de l'utilisateur
 * @param {Function} [props.onBoostSuccess] - Callback (updatedListing, remainingCredits)
 * @param {Function} [props.onEdit] - Callback pour ouvrir l'édition
 * @param {Function} [props.onManagePhotos] - Callback pour gérer les photos
 * @param {Function} [props.onViewHistory] - Callback pour l'historique des versions
 * @param {Function} [props.onStatusChange] - Callback pour changer le statut (vendu, archivé, en ligne)
 * @param {boolean} [props.isActionLoading] - Indique si une action est en cours sur cette annonce
 */
export default function ListingCardManager({
  property,
  userCredits = 0,
  onBoostSuccess,
  onEdit,
  onManagePhotos,
  onViewHistory,
  onStatusChange,
  isActionLoading = false,
}) {
  const [localProperty, setLocalProperty] = useState(property);
  const [isBoosting, setIsBoosting] = useState(false);
  const [boostError, setBoostError] = useState(null);
  const [boostSuccessMsg, setBoostSuccessMsg] = useState(null);
  const [showTooltip, setShowTooltip] = useState(false);

  // Synchronisation si la prop property change
  const currentProp = localProperty.id === property.id ? { ...property, ...localProperty } : property;

  // Calcul du temps restant avec le hook personnalisé
  const countdown = useCountdown(currentProp.boost_expires_at);

  // Le boost est actif si le flag est vrai et que la date n'est pas expirée
  const isBoostActive = Boolean(currentProp.is_boosted && !countdown.isExpired);

  const isSold = currentProp.status === "sold";
  const isArchived = currentProp.status === "archived";
  const isPaused = currentProp.status === "paused";
  const isPublished =
    (currentProp.status === "published" ||
      currentProp.status === "active" ||
      (!currentProp.status && currentProp.is_available !== false)) &&
    !isSold &&
    !isArchived &&
    !isPaused;

  /**
   * Activation du boost avec 1 crédit
   */
  const handleApplyBoost = async () => {
    if (userCredits <= 0) {
      setShowTooltip(true);
      return;
    }

    setIsBoosting(true);
    setBoostError(null);
    setBoostSuccessMsg(null);

    try {
      // Endpoint spécifié : POST /api/listings/<listing_id>/apply-boost
      const res = await api.post(`/listings/${currentProp.id}/apply-boost`);
      const data = res.data;

      const updatedProp = {
        ...currentProp,
        is_boosted: true,
        boost_activated_at: data.boost_activated_at,
        boost_expires_at: data.boost_expires_at,
        boost_package_name: "Inclus (Abonnement)",
      };

      setLocalProperty(updatedProp);
      setBoostSuccessMsg("Boost activé avec succès pour 7 jours !");

      if (onBoostSuccess) {
        onBoostSuccess(data.listing || updatedProp, data.remaining_credits);
      }

      setTimeout(() => {
        setBoostSuccessMsg(null);
      }, 5000);
    } catch (err) {
      console.error("Erreur lors de l'application du boost :", err);
      const errMsg =
        err.response?.data?.error ||
        err.response?.data?.message ||
        "Impossible d'appliquer le boost. Veuillez réessayer.";
      setBoostError(errMsg);
      setTimeout(() => {
        setBoostError(null);
      }, 6000);
    } finally {
      setIsBoosting(false);
    }
  };

  return (
    <div className="relative group/card flex flex-col h-full">
      {/* Carte d'aperçu de l'annonce */}
      <PropertyCard property={currentProp} isRental={false} />

      {/* PANNEAU DE CONTRÔLE & GESTION DU BOOSTER */}
      <div className="mt-2.5 bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-xs space-y-3 flex flex-col justify-between flex-1">
        {/* Ligne 1 : Statuts et Versions */}
        <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
          <div className="flex items-center gap-1.5 flex-wrap">
            {isSold ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-black text-rose-700 bg-rose-50 px-2.5 py-0.5 rounded-lg border border-rose-200">
                <Tag className="w-3 h-3 text-rose-600" />
                Vendu
              </span>
            ) : isPaused ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-amber-900 bg-amber-100 px-2.5 py-0.5 rounded-lg border border-amber-300">
                <PauseCircle className="w-3 h-3 text-amber-700" />
                En pause (Limite du plan gratuit atteinte)
              </span>
            ) : isArchived ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-700 bg-slate-100 px-2.5 py-0.5 rounded-lg">
                <Archive className="w-3 h-3 text-slate-500" />
                Archivé
              </span>
            ) : isPublished ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-lg border border-emerald-200">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                En ligne
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500 bg-slate-50 px-2 py-0.5 rounded-lg">
                {currentProp.status}
              </span>
            )}

            <span className="text-[10px] font-bold px-2 py-0.5 rounded-lg bg-slate-900 text-white">
              v{currentProp.version || 1}
            </span>
          </div>

          {/* Boutons de changement de statut */}
          {onStatusChange && (
            <div className="flex items-center gap-1">
              {!isSold && (
                <button
                  type="button"
                  disabled={isActionLoading}
                  onClick={() => onStatusChange(currentProp, "sold")}
                  className="text-[11px] font-extrabold px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200/80 transition flex items-center gap-1 disabled:opacity-50"
                  title="Marquer comme vendu"
                >
                  <Tag className="w-3 h-3" />
                  <span className="hidden sm:inline">Vendu</span>
                </button>
              )}

              {isPublished && (
                <>
                  <button
                    type="button"
                    disabled={isActionLoading}
                    onClick={() => onStatusChange(currentProp, "paused")}
                    className="text-[11px] font-bold px-2 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 transition flex items-center gap-1 disabled:opacity-50"
                    title="Mettre en pause cette annonce pour libérer 1 place de votre quota"
                  >
                    <PauseCircle className="w-3 h-3" />
                    <span className="hidden sm:inline">Pause</span>
                  </button>
                  <button
                    type="button"
                    disabled={isActionLoading}
                    onClick={() => onStatusChange(currentProp, "archived")}
                    className="text-[11px] font-bold px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition flex items-center gap-1 disabled:opacity-50"
                    title="Archiver l'annonce"
                  >
                    <Archive className="w-3 h-3" />
                    <span className="hidden sm:inline">Archiver</span>
                  </button>
                </>
              )}

              {(isSold || isArchived || isPaused) && (
                <button
                  type="button"
                  disabled={isActionLoading}
                  onClick={() => onStatusChange(currentProp, "published")}
                  className="text-[11px] font-bold px-2 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 transition flex items-center gap-1 disabled:opacity-50"
                  title="Remettre en ligne (selon votre quota)"
                >
                  <PlayCircle className="w-3 h-3" />
                  <span className="hidden sm:inline">{isPaused ? "Activer" : "Republier"}</span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* SECTION BOOST : DÉCOMPTE ACTIF OU BOUTON D'ACTIVATION */}
        <div className="rounded-xl overflow-hidden">
          {isBoostActive ? (
            /* 1. ÉTAT BOOST ACTIF AVEC DÉCOMPTE EN TEMPS RÉEL */
            <div className="bg-gradient-to-br from-amber-500/10 via-emerald-500/10 to-amber-500/15 border border-amber-300/80 rounded-xl p-3 shadow-xs space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {/* Badge vert/ambré pulsant avec icône animée */}
                  <span className="relative flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500" />
                  </span>

                  <span className="inline-flex items-center gap-1 text-xs font-black text-amber-900 bg-amber-100/90 px-2.5 py-0.5 rounded-lg border border-amber-300">
                    <Rocket className="w-3.5 h-3.5 text-amber-600 animate-bounce" />
                    Boost Actif
                  </span>
                </div>

                <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-700 bg-emerald-100/70 px-2 py-0.5 rounded-md">
                  En tête de liste
                </span>
              </div>

              {/* Bloc d'information avec Clock et décompte Xj Xh Xm */}
              <div className="flex items-center justify-between bg-white/80 backdrop-blur-xs px-2.5 py-1.5 rounded-lg border border-amber-200/60 text-xs">
                <div className="flex items-center gap-1.5 text-slate-700 font-semibold">
                  <Clock className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>Temps restant :</span>
                </div>
                <span className="font-mono font-black text-amber-800 text-xs tracking-tight">
                  {countdown.formatted}
                </span>
              </div>
            </div>
          ) : (
            /* 2. ÉTAT BOOST INACTIF AVEC BOUTON D'ACTIVATION ET TOOLTIP */
            <div className="space-y-1.5">
              <div className="relative">
                <button
                  type="button"
                  disabled={userCredits <= 0 || isBoosting || isSold || isArchived}
                  onClick={handleApplyBoost}
                  onMouseEnter={() => {
                    if (userCredits <= 0) setShowTooltip(true);
                  }}
                  onMouseLeave={() => setShowTooltip(false)}
                  className={`w-full py-2.5 px-3 rounded-xl font-black text-xs flex items-center justify-center gap-2 transition-all shadow-xs ${
                    userCredits > 0 && !isSold && !isArchived
                      ? "bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-600 hover:to-orange-600 text-white shadow-amber-500/20 hover:shadow-md hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
                      : "bg-slate-100 text-slate-400 border border-slate-200/80 cursor-not-allowed opacity-80"
                  }`}
                  title={
                    userCredits <= 0
                      ? "Solde insuffisant (0 crédit restant). Rechargez vos crédits dans votre abonnement."
                      : "Booster cette annonce pour 7 jours avec 1 crédit inclus"
                  }
                >
                  {isBoosting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Activation du boost...</span>
                    </>
                  ) : (
                    <>
                      <Zap
                        className={`w-4 h-4 ${
                          userCredits > 0 && !isSold && !isArchived
                            ? "text-white fill-white animate-pulse"
                            : "text-slate-400"
                        }`}
                      />
                      <span>Booster avec 1 crédit</span>
                      {userCredits > 0 && !isSold && !isArchived && (
                        <span className="text-[10px] font-bold bg-white/20 px-1.5 py-0.5 rounded-full text-white ml-0.5">
                          7 jours
                        </span>
                      )}
                    </>
                  )}
                </button>

                {/* Tooltip si solde épuisé (credits === 0) */}
                {showTooltip && userCredits <= 0 && (
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 p-2.5 bg-slate-900 text-white text-[11px] rounded-xl shadow-2xl z-30 pointer-events-none animate-in fade-in duration-200 border border-slate-700">
                    <div className="flex items-start gap-1.5">
                      <HelpCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                      <div className="leading-snug">
                        <strong className="text-amber-300 block mb-0.5">Solde de crédits épuisé</strong>
                        Vous n&apos;avez plus de crédits de boost disponibles ce mois-ci. Passez au forfait supérieur
                        pour en débloquer davantage.
                      </div>
                    </div>
                    {/* Flèche tooltip */}
                    <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 border-4 border-transparent border-t-slate-900" />
                  </div>
                )}
              </div>

              {/* Message contextuel sous le bouton si solde nul */}
              {userCredits <= 0 && !isSold && !isArchived && (
                <div className="flex items-center justify-between text-[10px] text-slate-500 px-1 font-medium">
                  <span>0 crédit disponible</span>
                  <Link
                    to="/subscriptions"
                    className="text-amber-700 font-bold hover:underline flex items-center gap-0.5"
                  >
                    Obtenir des crédits &rarr;
                  </Link>
                </div>
              )}
            </div>
          )}

          {/* Feedback inline en cas de succès ou d'erreur */}
          {boostSuccessMsg && (
            <div className="mt-2 p-2 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold flex items-center gap-1.5 animate-in fade-in">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>{boostSuccessMsg}</span>
            </div>
          )}

          {boostError && (
            <div className="mt-2 p-2 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-[11px] font-bold flex items-center gap-1.5 animate-in fade-in">
              <AlertCircle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
              <span>{boostError}</span>
            </div>
          )}
        </div>

        {/* Ligne 3 : Actions d'administration de l'annonce */}
        <div className="flex items-center justify-between gap-1.5 pt-1 border-t border-slate-100 flex-wrap">
          <div className="flex items-center gap-1">
            {onManagePhotos && (
              <button
                type="button"
                onClick={() => onManagePhotos(currentProp)}
                className="text-[11px] font-bold px-2 py-1.5 rounded-lg bg-pink-50 hover:bg-pink-100 text-pink-700 border border-pink-200/80 transition flex items-center gap-1"
                title="Gérer les photos de l'annonce"
              >
                <Camera className="w-3 h-3 text-pink-600" />
                <span>Photos {currentProp.images?.length > 0 && `(${currentProp.images.length})`}</span>
              </button>
            )}

            {onViewHistory && (
              <button
                type="button"
                onClick={() => onViewHistory(currentProp)}
                className="text-[11px] font-semibold px-2 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition flex items-center gap-1"
                title="Consulter l'historique des modifications"
              >
                <History className="w-3 h-3 text-slate-500" />
                <span>Versions</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-1">
            {onEdit && (
              <button
                type="button"
                onClick={() => onEdit(currentProp)}
                className="text-[11px] font-bold px-2 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 transition flex items-center gap-1"
                title="Modifier les détails de l'annonce"
              >
                <Edit className="w-3 h-3" />
                <span>Modifier</span>
              </button>
            )}

            <Link
              to={`/properties/${currentProp.id}`}
              className="text-[11px] font-bold px-2 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white transition flex items-center gap-1"
              title="Voir la page publique"
            >
              <ExternalLink className="w-3 h-3" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
