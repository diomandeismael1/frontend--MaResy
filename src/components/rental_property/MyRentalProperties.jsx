// components/rental_property/MyRentalProperties.jsx

import { useEffect, useState, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchMyRentalProperties,
  updateRentalPropertyStatus,
} from "../../features/properties/myRentalPropertiesSlice";
import RentalPropertyCard from "./RentalPropertyCard";
import { Link } from "react-router-dom";
import EditRentalModal from "./EditRentalModal";
import ImageManagerModal from "../common/ImageManagerModal";
import BoostModal from "../property/BoostModal";
import UserBoostCreditsHeader from "../property/UserBoostCreditsHeader";
import UpgradeModal from "../subscription/UpgradeModal";
import { useFeatureFlags } from "../../hooks/useFeatureFlags";
import api from "../../services/api";
import {
  Key,
  Archive,
  RefreshCw,
  Plus,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Zap,
  Home,
  Layers,
  Info,
  Camera,
  Pencil,
} from "lucide-react";

export default function MyRentalProperties() {
  const dispatch = useDispatch();
  const { monetizationEnabled } = useFeatureFlags();
  const {
    rentalProperties: properties = [],
    loading,
    error,
  } = useSelector((state) => state.myRentalProperties);

  // Onglet actif : 'all', 'published', 'rented', 'archived'
  const [activeTab, setActiveTab] = useState("all");

  const [editingProperty, setEditingProperty] = useState(null);
  const [managingPhotosProperty, setManagingPhotosProperty] = useState(null);
  const [boostingProperty, setBoostingProperty] = useState(null);
  const [boostCredits, setBoostCredits] = useState(0);

  // Modale Upgrade / Quota
  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);
  const [quotaInfo, setQuotaInfo] = useState(null);

  // Notifications inline (Toast)
  const [feedbackMessage, setFeedbackMessage] = useState(null);
  const [actionLoadingId, setActionLoadingId] = useState(null);

  const fetchBoostCredits = () => {
    api.get("/user/boost-credits")
      .then((res) => {
        const credits = res.data?.credits ?? res.data?.boost_credits ?? 0;
        setBoostCredits(credits);
      })
      .catch(() => setBoostCredits(0));
  };

  useEffect(() => {
    dispatch(fetchMyRentalProperties());
    fetchSubscriptionQuota();
    fetchBoostCredits();
  }, [dispatch]);

  const fetchSubscriptionQuota = async () => {
    try {
      const res = await api.get("/subscriptions/current");
      setQuotaInfo(res.data);
    } catch (err) {
      console.warn("Impossible de charger les quotas d'abonnement", err);
    }
  };

  const showToast = (type, text) => {
    setFeedbackMessage({ type, text });
    setTimeout(() => {
      setFeedbackMessage(null);
    }, 4500);
  };

  // Compteurs par statut
  const counts = useMemo(() => {
    const total = properties.length;
    let published = 0;
    let rented = 0;
    let archived = 0;

    properties.forEach((p) => {
      if (p.status === "rented") {
        rented += 1;
      } else if (p.status === "archived") {
        archived += 1;
      } else if (p.status === "published" || (!p.status && p.is_available !== false)) {
        published += 1;
      }
    });

    return { total, published, rented, archived };
  }, [properties]);

  // Filtrage selon l'onglet
  const filteredProperties = useMemo(() => {
    return properties.filter((p) => {
      if (activeTab === "all") return true;
      if (activeTab === "rented") return p.status === "rented";
      if (activeTab === "archived") return p.status === "archived";
      if (activeTab === "published") {
        return p.status === "published" || (!p.status && p.is_available !== false);
      }
      return true;
    });
  }, [properties, activeTab]);

  const handleStatusChange = async (property, newStatus) => {
    setActionLoadingId(property.id);
    try {
      await dispatch(updateRentalPropertyStatus({ id: property.id, status: newStatus })).unwrap();
      fetchSubscriptionQuota();

      if (newStatus === "rented") {
        showToast("success", `Le logement "${property.title}" a été marqué comme LOUÉ. Votre quota d'annonces en ligne est libéré !`);
      } else if (newStatus === "archived") {
        showToast("info", `L'annonce "${property.title}" a été archivée avec succès.`);
      } else if (newStatus === "published") {
        showToast("success", `L'annonce "${property.title}" est de nouveau en location et visible en ligne !`);
      }
    } catch (err) {
      console.error("Erreur statut location:", err);
      if (err?.code === "LIMIT_REACHED" || err?.error?.includes("Limite d'annonces")) {
        setIsUpgradeModalOpen(true);
      } else {
        showToast("error", err?.error || err?.message || "Erreur lors du changement de statut.");
      }
    } finally {
      setActionLoadingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/70 py-8">
      {/* Toast de notification */}
      {feedbackMessage && (
        <div className="fixed top-5 right-5 z-50 max-w-md animate-in slide-in-from-top duration-300">
          <div
            className={`p-4 rounded-2xl shadow-xl border flex items-start gap-3 backdrop-blur-md ${
              feedbackMessage.type === "success"
                ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                : feedbackMessage.type === "error"
                ? "bg-rose-50 border-rose-200 text-rose-900"
                : "bg-slate-900 border-slate-800 text-white"
            }`}
          >
            {feedbackMessage.type === "success" ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            ) : feedbackMessage.type === "error" ? (
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            ) : (
              <Info className="w-5 h-5 text-sky-400 shrink-0 mt-0.5" />
            )}
            <p className="text-xs sm:text-sm font-semibold leading-relaxed">
              {feedbackMessage.text}
            </p>
          </div>
        </div>
      )}

      <div className="max-w-6xl mx-auto px-4 mb-8">
        {/* EN-TÊTE */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-2 bg-blue-100 text-blue-600 rounded-2xl">
                <Home className="w-5 h-5" />
              </span>
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                Mes Logements en Location
              </h1>
            </div>
            <p className="text-slate-500 text-sm mt-1">
              Gérez vos baux, marquez vos logements loués ou archivés et suivez vos quotas.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {monetizationEnabled && (
              <Link
                to="/subscriptions"
                className="inline-flex items-center gap-1.5 bg-white hover:bg-slate-100 text-slate-700 font-bold px-4 py-2.5 rounded-2xl border border-slate-200 text-xs shadow-xs transition"
              >
                <Sparkles className="w-4 h-4 text-amber-500" />
                <span>Gérer mon forfait</span>
              </Link>
            )}

            <Link
              to="/add-monthly-property"
              className="inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-extrabold px-5 py-2.5 rounded-2xl shadow-md shadow-blue-200 transition active:scale-95 text-xs"
            >
              <Plus className="w-4 h-4" />
              <span>Ajouter un logement</span>
            </Link>
          </div>
        </div>

        {/* BANDEAU QUOTA */}
        {monetizationEnabled ? (
          quotaInfo && (
            <div className="mb-6 p-4 sm:p-5 rounded-3xl bg-white border border-slate-200/80 shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 shrink-0">
                  <Layers className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black uppercase tracking-wider text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-lg border border-blue-200/50">
                      Plan {quotaInfo.plan_name || "Free"}
                    </span>
                    <span className="text-xs text-slate-400">•</span>
                    <span className="text-xs font-bold text-slate-700">
                      {quotaInfo.current_active_listings} / {quotaInfo.max_active_listings >= 9999 ? "Illimité" : quotaInfo.max_active_listings} annonce(s) en ligne
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
                    <Info className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>Les logements <span className="font-semibold text-blue-600">Loués</span> ou <span className="font-semibold text-slate-700">Archivés</span> ne consomment aucun quota actif.</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                {quotaInfo.max_active_listings < 9999 && (
                  <button
                    type="button"
                    onClick={() => setIsUpgradeModalOpen(true)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-800 font-extrabold text-xs transition cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                    <span>Augmenter mon quota</span>
                  </button>
                )}
              </div>
            </div>
          )
        ) : (
          <div className="mb-6 p-4 sm:p-5 rounded-3xl bg-white border border-[#E7E8E3] shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-[#123C32] text-[#E5C78B] flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-black uppercase tracking-wider text-[#E5C78B] bg-[#123C32] px-3 py-1 rounded-xl">
                    Accès Lancement — Publication d&apos;annonces ouverte
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-1">
                  Publiez et gérez vos baux et logements en location gratuitement sans restriction de quota.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* BANDEAU CRÉDITS DE BOOST DU PACK */}
        {monetizationEnabled && (
          <UserBoostCreditsHeader
            credits={boostCredits}
            onRefresh={fetchBoostCredits}
            quotaInfo={quotaInfo}
          />
        )}

        {/* ONGLETS */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none border-b border-slate-200 mb-6">
          <button
            type="button"
            onClick={() => setActiveTab("all")}
            className={`px-4 py-2.5 rounded-2xl text-xs font-bold transition flex items-center gap-2 shrink-0 ${
              activeTab === "all"
                ? "bg-slate-900 text-white shadow-sm"
                : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
            }`}
          >
            <span>Tous les logements</span>
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                activeTab === "all" ? "bg-white/20 text-white" : "bg-slate-100 text-slate-600"
              }`}
            >
              {counts.total}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("published")}
            className={`px-4 py-2.5 rounded-2xl text-xs font-bold transition flex items-center gap-2 shrink-0 ${
              activeTab === "published"
                ? "bg-emerald-600 text-white shadow-sm shadow-emerald-200"
                : "bg-white text-slate-600 hover:bg-emerald-50 hover:text-emerald-700 border border-slate-200"
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            <span>En location (Actifs)</span>
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                activeTab === "published" ? "bg-white/25 text-white" : "bg-emerald-50 text-emerald-700"
              }`}
            >
              {counts.published}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("rented")}
            className={`px-4 py-2.5 rounded-2xl text-xs font-bold transition flex items-center gap-2 shrink-0 ${
              activeTab === "rented"
                ? "bg-blue-600 text-white shadow-sm shadow-blue-200"
                : "bg-white text-slate-600 hover:bg-blue-50 hover:text-blue-700 border border-slate-200"
            }`}
          >
            <Key className="w-3.5 h-3.5" />
            <span>Logements loués</span>
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                activeTab === "rented" ? "bg-white/25 text-white" : "bg-blue-50 text-blue-700"
              }`}
            >
              {counts.rented}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("archived")}
            className={`px-4 py-2.5 rounded-2xl text-xs font-bold transition flex items-center gap-2 shrink-0 ${
              activeTab === "archived"
                ? "bg-slate-700 text-white shadow-sm"
                : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
            }`}
          >
            <Archive className="w-3.5 h-3.5" />
            <span>Archivés</span>
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                activeTab === "archived" ? "bg-white/20 text-white" : "bg-slate-100 text-slate-600"
              }`}
            >
              {counts.archived}
            </span>
          </button>
        </div>
      </div>

      {/* ÉTATS CHARGEMENT & ERREUR */}
      {loading && (
        <div className="max-w-6xl mx-auto px-4 py-16 text-center">
          <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-slate-500 text-sm font-medium">Chargement de vos logements en location...</p>
        </div>
      )}

      {error && !loading && (
        <div className="max-w-md mx-auto px-4 py-12 text-center">
          <div className="p-6 bg-rose-50 rounded-3xl border border-rose-200 text-rose-800">
            <AlertCircle className="w-8 h-8 text-rose-500 mx-auto mb-2" />
            <h3 className="font-bold text-sm">Erreur de chargement</h3>
            <p className="text-xs text-rose-600 mt-1">{error}</p>
          </div>
        </div>
      )}

      {/* VIDE */}
      {!loading && !error && filteredProperties.length === 0 && (
        <div className="text-center py-16 bg-white max-w-md mx-auto rounded-3xl shadow-xs border border-slate-200/80 p-8 my-6">
          <div className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto mb-3">
            {activeTab === "rented" ? (
              <Key className="w-7 h-7 text-blue-600" />
            ) : activeTab === "archived" ? (
              <Archive className="w-7 h-7 text-slate-500" />
            ) : (
              <Home className="w-7 h-7 text-slate-500" />
            )}
          </div>
          <h3 className="font-bold text-slate-800 text-base">
            {activeTab === "rented"
              ? "Aucun logement loué"
              : activeTab === "archived"
              ? "Aucun logement archivé"
              : "Aucun logement"}
          </h3>
          <p className="text-slate-400 text-xs mt-1 mb-6">
            {activeTab === "rented"
              ? "Les logements que vous marquez comme loués apparaîtront ici."
              : "Vos annonces de location gérées avec simplicité."}
          </p>
          <Link
            to="/add-monthly-property"
            className="inline-block bg-blue-600 text-white font-semibold px-5 py-2.5 rounded-xl text-xs hover:bg-blue-700 transition"
          >
            Publier un logement
          </Link>
        </div>
      )}

      {/* LISTE */}
      {!loading && filteredProperties.length > 0 && (
        <div className="max-w-6xl mx-auto px-4 grid gap-6 grid-cols-1 sm:grid-cols-2 md:grid-cols-3">
          {filteredProperties.map((property) => {
            const isRented = property.status === "rented";
            const isArchived = property.status === "archived";
            const isPublished = property.status === "published" || (!property.status && property.is_available !== false);
            const isActionLoading = actionLoadingId === property.id;

            return (
              <div key={property.id} className="relative group/card flex flex-col">
                <RentalPropertyCard property={property} />

                <div className="mt-2.5 bg-white p-3 rounded-2xl border border-slate-200/80 shadow-xs space-y-2.5">
                  {/* Ligne 1 : Statut & Actions directes */}
                  <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2">
                    <div className="flex items-center gap-1.5">
                      {isRented ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-black text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-lg border border-blue-200">
                          <Key className="w-3 h-3 text-blue-600" />
                          Loué
                        </span>
                      ) : isArchived ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-700 bg-slate-100 px-2.5 py-0.5 rounded-lg">
                          <Archive className="w-3 h-3 text-slate-500" />
                          Archivé
                        </span>
                      ) : isPublished ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-lg border border-emerald-200">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                          En location
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500 bg-slate-50 px-2 py-0.5 rounded-lg">
                          {property.status}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      {!isRented && (
                        <button
                          type="button"
                          disabled={isActionLoading}
                          onClick={() => handleStatusChange(property, "rented")}
                          className="text-[11px] font-bold px-2.5 py-1 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200/80 transition flex items-center gap-1 disabled:opacity-50"
                          title="Marquer comme loué (libère le quota actif)"
                        >
                          <Key className="w-3 h-3" />
                          <span>Marquer loué</span>
                        </button>
                      )}

                      {isPublished && (
                        <button
                          type="button"
                          disabled={isActionLoading}
                          onClick={() => handleStatusChange(property, "archived")}
                          className="text-[11px] font-bold px-2 py-1 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition flex items-center gap-1 disabled:opacity-50"
                          title="Archiver"
                        >
                          <Archive className="w-3 h-3" />
                          <span>Archiver</span>
                        </button>
                      )}

                      {(isRented || isArchived) && (
                        <button
                          type="button"
                          disabled={isActionLoading}
                          onClick={() => handleStatusChange(property, "published")}
                          className="text-[11px] font-bold px-2.5 py-1 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 transition flex items-center gap-1 disabled:opacity-50"
                          title="Remettre en location"
                        >
                          <RefreshCw className="w-3 h-3" />
                          <span>Remettre en ligne</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Ligne 2 : Outils */}
                  <div className="flex items-center justify-between gap-1.5 flex-wrap pt-0.5">
                    {monetizationEnabled ? (
                      property.is_boosted ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setBoostingProperty(property);
                          }}
                          className="text-[11px] font-black px-2.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white shadow-xs transition flex items-center gap-1 cursor-pointer"
                          title="Boost actif ! Cliquez pour voir ou prolonger"
                        >
                          <Zap className="w-3 h-3 fill-white" />
                          <span>Boost Actif</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setBoostingProperty(property);
                          }}
                          className={`text-[11px] font-bold px-2.5 py-1.5 rounded-xl transition flex items-center gap-1 cursor-pointer ${
                            boostCredits > 0
                              ? "bg-amber-500 hover:bg-amber-400 text-slate-950 font-black shadow-xs"
                              : "bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200"
                          }`}
                          title={boostCredits > 0 ? "Booster ce logement avec 1 crédit inclus" : "Booster ce logement"}
                        >
                          <Zap className={`w-3 h-3 ${boostCredits > 0 ? "fill-slate-950" : ""}`} />
                          <span>{boostCredits > 0 ? "Booster (1 crédit)" : "Boost"}</span>
                        </button>
                      )
                    ) : (
                      <div />
                    )}

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setManagingPhotosProperty(property);
                        }}
                        className="text-[11px] font-bold px-2.5 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-600 border border-indigo-200 transition flex items-center gap-1"
                      >
                        <Camera className="w-3.5 h-3.5" />
                        <span>Photos {property.images?.length > 0 && `(${property.images.length})`}</span>
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditingProperty(property);
                        }}
                        className="text-[11px] font-bold px-2.5 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-600 border border-blue-200 transition flex items-center gap-1"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        <span>Éditer</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* MODALES */}
      {managingPhotosProperty && (
        <ImageManagerModal
          isOpen={Boolean(managingPhotosProperty)}
          onClose={() => setManagingPhotosProperty(null)}
          property={managingPhotosProperty}
          isRental={true}
          onImagesUpdated={() => dispatch(fetchMyRentalProperties())}
        />
      )}

      {editingProperty && (
        <EditRentalModal
          isOpen={Boolean(editingProperty)}
          onClose={() => setEditingProperty(null)}
          property={editingProperty}
          onUpdated={() => dispatch(fetchMyRentalProperties())}
        />
      )}

      {boostingProperty && (
        <BoostModal
          isOpen={Boolean(boostingProperty)}
          onClose={() => {
            setBoostingProperty(null);
            dispatch(fetchMyRentalProperties());
            fetchBoostCredits();
          }}
          property={boostingProperty}
          userCredits={boostCredits}
          onBoostSuccess={(updatedListing, remainingCredits) => {
            setBoostCredits(remainingCredits);
            dispatch(fetchMyRentalProperties());
            showToast(
              "success",
              `Le logement "${updatedListing.title}" a été propulsé pour 7 jours avec succès !`
            );
          }}
        />
      )}

      <UpgradeModal
        isOpen={isUpgradeModalOpen}
        onClose={() => setIsUpgradeModalOpen(false)}
        currentPlanName={quotaInfo?.plan_name || "Free"}
        currentMaxListings={quotaInfo?.max_active_listings || 1}
        currentActiveListings={quotaInfo?.current_active_listings || 1}
        message="Vous avez atteint le quota maximal de logements en ligne de votre forfait. Passez au forfait supérieur ou archivez une autre annonce pour remettre ce bien en location."
      />
    </div>
  );
}
