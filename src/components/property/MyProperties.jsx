import { useEffect, useState, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchMyProperties,
  updatePropertyStatus,
  markPropertySold,
  archiveProperty,
} from "../../features/properties/myPropertiesSlice";
import PropertyCard from "./PropertyCard";
import { Link } from "react-router-dom";
import EditPropertyModal from "./EditPropertyModal";
import VersionHistoryModal from "../common/VersionHistoryModal";
import ImageManagerModal from "../common/ImageManagerModal";
import BoostModal from "./BoostModal";
import UpgradeModal from "../subscription/UpgradeModal";
import api from "../../services/api";
import {
  Tag,
  Archive,
  RefreshCw,
  Plus,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Zap,
  Building,
  Layers,
  ArrowUpRight,
  Info,
} from "lucide-react";

export default function MyProperties() {
  const dispatch = useDispatch();
  const { properties = [], loading, error } = useSelector((state) => state.myProperties);

  // Onglet actif : 'all', 'published', 'sold', 'archived'
  const [activeTab, setActiveTab] = useState("all");

  // Modales existantes
  const [editingProperty, setEditingProperty] = useState(null);
  const [historyProperty, setHistoryProperty] = useState(null);
  const [managingPhotosProperty, setManagingPhotosProperty] = useState(null);
  const [boostingProperty, setBoostingProperty] = useState(null);

  // Modale Upgrade / Quota
  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);
  const [quotaInfo, setQuotaInfo] = useState(null);

  // Modale de confirmation de changement de statut
  const [confirmModal, setConfirmModal] = useState({
    isOpen: false,
    property: null,
    targetStatus: null,
    title: "",
    description: "",
  });

  // Notifications inline (Toast éphémère)
  const [feedbackMessage, setFeedbackMessage] = useState(null);
  const [actionLoadingId, setActionLoadingId] = useState(null);

  // Charger les propriétés et le quota actuel
  useEffect(() => {
    dispatch(fetchMyProperties());
    fetchSubscriptionQuota();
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

  // Compteurs d'annonces par statut
  const counts = useMemo(() => {
    const total = properties.length;
    let published = 0;
    let sold = 0;
    let archived = 0;

    properties.forEach((p) => {
      if (p.status === "sold") {
        sold += 1;
      } else if (p.status === "archived") {
        archived += 1;
      } else if (p.status === "published" || (!p.status && p.is_available !== false)) {
        published += 1;
      }
    });

    return { total, published, sold, archived };
  }, [properties]);

  // Filtrage des propriétés selon l'onglet
  const filteredProperties = useMemo(() => {
    return properties.filter((p) => {
      if (activeTab === "all") return true;
      if (activeTab === "sold") return p.status === "sold";
      if (activeTab === "archived") return p.status === "archived";
      if (activeTab === "published") {
        return p.status === "published" || (!p.status && p.is_available !== false);
      }
      return true;
    });
  }, [properties, activeTab]);

  // Demander confirmation avant changement de statut
  const promptStatusChange = (property, targetStatus) => {
    if (targetStatus === "sold") {
      setConfirmModal({
        isOpen: true,
        property,
        targetStatus: "sold",
        title: "Marquer ce bien comme VENDU ?",
        description: `L'annonce "${property.title}" sera retirée des recherches publiques et archivée dans votre onglet "Objets & Biens vendus". Cela libérera automatiquement 1 place dans votre quota d'annonces actives.`,
      });
    } else if (targetStatus === "archived") {
      setConfirmModal({
        isOpen: true,
        property,
        targetStatus: "archived",
        title: "Archiver cette annonce ?",
        description: `L'annonce "${property.title}" ne sera plus visible du public. Vous pourrez la republier à tout moment. Cela libère 1 place de votre quota actif.`,
      });
    } else if (targetStatus === "published") {
      // Remise en ligne directe avec gestion QuotaGuard
      executeStatusUpdate(property, "published");
    }
  };

  // Exécuter la mise à jour de statut
  const executeStatusUpdate = async (property, targetStatus) => {
    setConfirmModal({ isOpen: false, property: null, targetStatus: null, title: "", description: "" });
    setActionLoadingId(property.id);

    try {
      await dispatch(updatePropertyStatus({ id: property.id, status: targetStatus })).unwrap();
      
      // Rafraîchir immédiatement la liste et le quota depuis le serveur
      await dispatch(fetchMyProperties());
      fetchSubscriptionQuota();

      if (targetStatus === "sold") {
        setActiveTab("sold");
        showToast("success", `🎉 "${property.title}" a été marqué comme VENDU. Il apparaît désormais dans votre onglet "Objets & Biens vendus" et votre quota actif est libéré !`);
      } else if (targetStatus === "archived") {
        showToast("info", `📦 "${property.title}" a été archivée avec succès.`);
      } else if (targetStatus === "published") {
        showToast("success", `🚀 "${property.title}" est de nouveau en ligne et visible par tous !`);
      }
    } catch (err) {
      console.error("Erreur statut annonce:", err);
      if (err?.code === "LIMIT_REACHED" || err?.error?.includes("Limite d'annonces")) {
        // Déclencher la modal d'abonnement / quota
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
        {/* EN-TÊTE PRINCIPAL */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-2 bg-rose-100 text-rose-600 rounded-2xl">
                <Building className="w-5 h-5" />
              </span>
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                Mes Annonces & Propriétés
              </h1>
            </div>
            <p className="text-slate-500 text-sm mt-1">
              Gérez le statut de vos biens (en ligne, vendus, archivés) et suivez votre quota de publication.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/subscriptions"
              className="inline-flex items-center gap-1.5 bg-white hover:bg-slate-100 text-slate-700 font-bold px-4 py-2.5 rounded-2xl border border-slate-200 text-xs shadow-xs transition"
            >
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>Gérer mon forfait</span>
            </Link>

            <Link
              to="/addproperty"
              className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-rose-500 to-orange-500 hover:from-rose-600 hover:to-orange-600 text-white font-extrabold px-5 py-2.5 rounded-2xl shadow-md shadow-rose-200 transition active:scale-95 text-xs"
            >
              <Plus className="w-4 h-4" />
              <span>Ajouter une annonce</span>
            </Link>
          </div>
        </div>

        {/* BANDEAU RECAPITULATIF QUOTA & ABONNEMENT */}
        {quotaInfo && (
          <div className="mb-6 p-4 sm:p-5 rounded-3xl bg-white border border-slate-200/80 shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-rose-50 to-orange-50 border border-rose-100 flex items-center justify-center text-rose-600 shrink-0">
                <Layers className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black uppercase tracking-wider text-rose-600 bg-rose-50 px-2.5 py-0.5 rounded-lg border border-rose-200/50">
                    Plan {quotaInfo.plan_name || "Free"}
                  </span>
                  <span className="text-xs text-slate-400">•</span>
                  <span className="text-xs font-bold text-slate-700">
                    {quotaInfo.current_active_listings} / {quotaInfo.max_active_listings >= 9999 ? "Illimité" : quotaInfo.max_active_listings} annonce(s) en ligne
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  💡 Les biens <span className="font-semibold text-rose-600">Vendus</span> ou <span className="font-semibold text-slate-700">Archivés</span> ne consomment aucun quota et libèrent vos créneaux.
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
        )}

        {/* ONGLET DE FILTRAGE PAR STATUT */}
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
            <span>Toutes les annonces</span>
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
            <span>En ligne (Actives)</span>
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
            onClick={() => setActiveTab("sold")}
            className={`px-4 py-2.5 rounded-2xl text-xs font-bold transition flex items-center gap-2 shrink-0 ${
              activeTab === "sold"
                ? "bg-rose-600 text-white shadow-sm shadow-rose-200"
                : "bg-white text-slate-600 hover:bg-rose-50 hover:text-rose-700 border border-slate-200"
            }`}
          >
            <Tag className="w-3.5 h-3.5" />
            <span>Objets & Biens vendus</span>
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                activeTab === "sold" ? "bg-white/25 text-white" : "bg-rose-50 text-rose-700"
              }`}
            >
              {counts.sold}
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
            <span>Archivées</span>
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
          <div className="w-10 h-10 border-4 border-rose-500 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-slate-500 text-sm font-medium">Chargement de vos logements...</p>
        </div>
      )}

      {error && !loading && (
        <div className="max-w-md mx-auto px-4 py-12 text-center">
          <div className="p-6 bg-rose-50 rounded-3xl border border-rose-200 text-rose-800">
            <AlertCircle className="w-8 h-8 text-rose-500 mx-auto mb-2" />
            <h3 className="font-bold text-sm">Erreur de chargement</h3>
            <p className="text-xs text-rose-600 mt-1">{error}</p>
            <button
              onClick={() => dispatch(fetchMyProperties())}
              className="mt-4 px-4 py-2 bg-white rounded-xl text-xs font-bold text-rose-600 border border-rose-200 hover:bg-rose-100 transition"
            >
              Réessayer
            </button>
          </div>
        </div>
      )}

      {/* ÉTAT VIDE POUR L'ONGLET SÉLECTIONNÉ */}
      {!loading && !error && filteredProperties.length === 0 && (
        <div className="text-center py-16 bg-white max-w-md mx-auto rounded-3xl shadow-xs border border-slate-200/80 p-8 my-6">
          <p className="text-5xl mb-3">
            {activeTab === "sold" ? "🏷️" : activeTab === "archived" ? "📦" : "🏢"}
          </p>
          <h3 className="font-bold text-slate-800 text-base">
            {activeTab === "sold"
              ? "Aucun bien vendu pour le moment"
              : activeTab === "archived"
              ? "Aucune annonce archivée"
              : activeTab === "published"
              ? "Aucune annonce en ligne"
              : "Aucune annonce enregistrée"}
          </h3>
          <p className="text-slate-400 text-xs mt-1 mb-6">
            {activeTab === "sold"
              ? "Lorsque vous marquez une annonce comme vendue, elle apparaîtra ici et libèrera votre quota."
              : activeTab === "archived"
              ? "Vos annonces désactivées ou archivées apparaîtront ici."
              : "Publiez vos biens immobiliers et gérez-les en toute sérénité."}
          </p>
          {activeTab !== "all" ? (
            <button
              type="button"
              onClick={() => setActiveTab("all")}
              className="inline-block bg-slate-900 text-white font-semibold px-5 py-2.5 rounded-xl text-xs hover:bg-slate-800 transition"
            >
              Voir toutes les annonces
            </button>
          ) : (
            <Link
              to="/addproperty"
              className="inline-block bg-rose-500 text-white font-semibold px-5 py-2.5 rounded-xl text-xs hover:bg-rose-600 transition"
            >
              Publier une annonce
            </Link>
          )}
        </div>
      )}

      {/* LISTE DES ANNONCES */}
      {!loading && filteredProperties.length > 0 && (
        <div className="max-w-6xl mx-auto px-4 grid gap-6 grid-cols-1 sm:grid-cols-2 md:grid-cols-3">
          {filteredProperties.map((property) => {
            const isSold = property.status === "sold";
            const isArchived = property.status === "archived";
            const isPublished = property.status === "published" || (!property.status && property.is_available !== false);
            const isActionLoading = actionLoadingId === property.id;

            return (
              <div key={property.id} className="relative group/card flex flex-col">
                <PropertyCard property={property} isRental={false} />

                {/* PANNEAU DE CONTRÔLE DU PROPRIÉTAIRE */}
                <div className="mt-2.5 bg-white p-3 rounded-2xl border border-slate-200/80 shadow-xs space-y-2.5">
                  {/* Ligne 1 : Statut du bien & Version */}
                  <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2">
                    <div className="flex items-center gap-1.5">
                      {isSold ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-black text-rose-700 bg-rose-50 px-2.5 py-0.5 rounded-lg border border-rose-200">
                          <Tag className="w-3 h-3 text-rose-600" />
                          Vendu
                        </span>
                      ) : isArchived ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-700 bg-slate-100 px-2.5 py-0.5 rounded-lg">
                          <Archive className="w-3 h-3 text-slate-500" />
                          Archivé
                        </span>
                      ) : isPublished ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-lg border border-emerald-200">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                          En ligne
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500 bg-slate-50 px-2 py-0.5 rounded-lg">
                          {property.status}
                        </span>
                      )}

                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-lg bg-slate-900 text-white">
                        v{property.version || 1}
                      </span>
                    </div>

                    {/* Actions de statut directes */}
                    <div className="flex items-center gap-1.5">
                      {!isSold && (
                        <button
                          type="button"
                          disabled={isActionLoading}
                          onClick={() => promptStatusChange(property, "sold")}
                          className="text-[11px] font-extrabold px-2.5 py-1 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200/80 transition flex items-center gap-1 disabled:opacity-50"
                          title="Marquer comme vendu (libère votre quota d'annonces actives)"
                        >
                          <Tag className="w-3 h-3" />
                          <span>Marquer vendu</span>
                        </button>
                      )}

                      {isPublished && (
                        <button
                          type="button"
                          disabled={isActionLoading}
                          onClick={() => promptStatusChange(property, "archived")}
                          className="text-[11px] font-bold px-2 py-1 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition flex items-center gap-1 disabled:opacity-50"
                          title="Archiver pour libérer un créneau de quota"
                        >
                          <Archive className="w-3 h-3" />
                          <span>Archiver</span>
                        </button>
                      )}

                      {(isSold || isArchived) && (
                        <button
                          type="button"
                          disabled={isActionLoading}
                          onClick={() => promptStatusChange(property, "published")}
                          className="text-[11px] font-bold px-2.5 py-1 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 transition flex items-center gap-1 disabled:opacity-50"
                          title="Remettre en ligne (vérifie la disponibilité du quota)"
                        >
                          <RefreshCw className="w-3 h-3" />
                          <span>Remettre en ligne</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Ligne 2 : Outils d'édition, Boost & Photos */}
                  <div className="flex items-center justify-between gap-1.5 flex-wrap pt-0.5">
                    {property.is_boosted ? (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setBoostingProperty(property);
                        }}
                        className="text-[11px] font-bold px-2.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white shadow-xs transition flex items-center gap-1"
                      >
                        ⚡ Sponsorisé
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setBoostingProperty(property);
                        }}
                        className="text-[11px] font-bold px-2.5 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 transition flex items-center gap-1"
                      >
                        <Zap className="w-3 h-3" /> Boost
                      </button>
                    )}

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setManagingPhotosProperty(property);
                        }}
                        className="text-[11px] font-bold px-2.5 py-1.5 rounded-xl bg-pink-50 hover:bg-pink-100 text-pink-600 border border-pink-200 transition flex items-center gap-1"
                      >
                        📸 Photos {property.images?.length > 0 && `(${property.images.length})`}
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setHistoryProperty(property);
                        }}
                        className="text-[11px] font-semibold px-2 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
                      >
                        📜 Versions
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditingProperty(property);
                        }}
                        className="text-[11px] font-bold px-2.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 transition"
                      >
                        ✏️ Éditer
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* MODALE DE CONFIRMATION DE CHANGEMENT DE STATUT */}
      {confirmModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-6 border border-slate-100 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center gap-3 mb-4">
              <div
                className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                  confirmModal.targetStatus === "sold"
                    ? "bg-rose-100 text-rose-600"
                    : "bg-slate-100 text-slate-700"
                }`}
              >
                {confirmModal.targetStatus === "sold" ? (
                  <Tag className="w-6 h-6" />
                ) : (
                  <Archive className="w-6 h-6" />
                )}
              </div>
              <div>
                <h3 className="font-extrabold text-slate-900 text-base">
                  {confirmModal.title}
                </h3>
                <span className="text-xs text-slate-400 font-medium">Action immédiate</span>
              </div>
            </div>

            <p className="text-slate-600 text-xs sm:text-sm leading-relaxed mb-6">
              {confirmModal.description}
            </p>

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() =>
                  setConfirmModal({
                    isOpen: false,
                    property: null,
                    targetStatus: null,
                    title: "",
                    description: "",
                  })
                }
                className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition"
              >
                Annuler
              </button>

              <button
                type="button"
                onClick={() => executeStatusUpdate(confirmModal.property, confirmModal.targetStatus)}
                className={`px-5 py-2.5 rounded-xl text-xs font-black text-white shadow-md transition ${
                  confirmModal.targetStatus === "sold"
                    ? "bg-rose-600 hover:bg-rose-700 shadow-rose-200"
                    : "bg-slate-800 hover:bg-slate-900 shadow-slate-200"
                }`}
              >
                Confirmer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODALE GESTION PHOTOS */}
      {managingPhotosProperty && (
        <ImageManagerModal
          isOpen={Boolean(managingPhotosProperty)}
          onClose={() => setManagingPhotosProperty(null)}
          property={managingPhotosProperty}
          isRental={false}
          onImagesUpdated={() => dispatch(fetchMyProperties())}
        />
      )}

      {/* MODALE ÉDITION */}
      {editingProperty && (
        <EditPropertyModal
          isOpen={Boolean(editingProperty)}
          onClose={() => setEditingProperty(null)}
          property={editingProperty}
          onUpdated={() => dispatch(fetchMyProperties())}
        />
      )}

      {/* MODALE HISTORIQUE DES VERSIONS */}
      {historyProperty && (
        <VersionHistoryModal
          isOpen={Boolean(historyProperty)}
          onClose={() => setHistoryProperty(null)}
          title={`Historique de : ${historyProperty.title}`}
          historyEndpoint={`/properties/${historyProperty.entity_id || historyProperty.id}/history`}
        />
      )}

      {/* MODALE BOOST */}
      {boostingProperty && (
        <BoostModal
          isOpen={Boolean(boostingProperty)}
          onClose={() => {
            setBoostingProperty(null);
            dispatch(fetchMyProperties());
          }}
          property={boostingProperty}
        />
      )}

      {/* MODALE QUOTA & UPGRADE (déclenchée si limite d'annonces atteinte lors de la remise en ligne) */}
      <UpgradeModal
        isOpen={isUpgradeModalOpen}
        onClose={() => setIsUpgradeModalOpen(false)}
        currentPlanName={quotaInfo?.plan_name || "Free"}
        currentMaxListings={quotaInfo?.max_active_listings || 1}
        currentActiveListings={quotaInfo?.current_active_listings || 1}
        message="Vous avez atteint le quota maximal d'annonces actives de votre forfait. Passez au forfait supérieur ou archivez une autre annonce pour remettre ce bien en ligne."
      />
    </div>
  );
}
