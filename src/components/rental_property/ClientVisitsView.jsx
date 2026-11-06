import { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  Clock,
  MapPin,
  Building,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Ban,
  BadgeCheck,
  Search,
  Sparkles,
  CalendarPlus,
  RefreshCw,
  MessageSquareQuote,
  X,
  Compass,
  ChevronRight,
  Info,
  Coins,
} from 'lucide-react';
import api from '../../services/api';
import { formatPropertyPrice, getListingBadge, getPropertyCoverImage } from '../../utils/propertyHelpers';

const STATUS_CONFIG = {
  pending: {
    label: "En attente de confirmation",
    shortLabel: "En attente",
    description: "L'hôte examine votre demande de visite",
    icon: Clock,
    iconColor: "text-amber-500",
    dotColor: "bg-amber-400",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200/90",
    headerBg: "bg-amber-500",
  },
  confirmed: {
    label: "Visite confirmée",
    shortLabel: "Confirmée",
    description: "Rendez-vous validé ! Préparez votre visite",
    icon: CheckCircle2,
    iconColor: "text-emerald-500",
    dotColor: "bg-emerald-500",
    badgeClass: "bg-emerald-50 text-emerald-800 border-emerald-200/90",
    headerBg: "bg-emerald-500",
  },
  rejected: {
    label: "Demande déclinée",
    shortLabel: "Déclinée",
    description: "Le créneau ou le bien n'est plus disponible",
    icon: XCircle,
    iconColor: "text-rose-500",
    dotColor: "bg-rose-500",
    badgeClass: "bg-rose-50 text-rose-800 border-rose-200/90",
    headerBg: "bg-rose-500",
  },
  cancelled: {
    label: "Visite annulée",
    shortLabel: "Annulée",
    description: "Cette demande a été annulée",
    icon: Ban,
    iconColor: "text-slate-400",
    dotColor: "bg-slate-400",
    badgeClass: "bg-slate-100 text-slate-700 border-slate-200/90",
    headerBg: "bg-slate-400",
  },
  completed: {
    label: "Visite effectuée",
    shortLabel: "Effectuée",
    description: "Ce rendez-vous a déjà eu lieu",
    icon: BadgeCheck,
    iconColor: "text-blue-500",
    dotColor: "bg-blue-500",
    badgeClass: "bg-blue-50 text-blue-800 border-blue-200/90",
    headerBg: "bg-blue-500",
  },
};

/**
 * Découpe une date 'YYYY-MM-DD' en format calendrier visuel
 */
function parseVisitDate(dateStr) {
  if (!dateStr) return { day: '--', month: '---', weekday: '', full: 'Date à définir' };
  try {
    const parts = dateStr.split('-');
    let date;
    if (parts.length === 3) {
      date = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
    } else {
      date = new Date(dateStr);
    }
    if (isNaN(date.getTime())) {
      return { day: '?', month: '?', weekday: '', full: dateStr };
    }
    const day = date.getDate().toString().padStart(2, '0');
    const month = date.toLocaleDateString('fr-FR', { month: 'short' }).toUpperCase().replace('.', '');
    const weekday = date.toLocaleDateString('fr-FR', { weekday: 'short' });
    const full = date.toLocaleDateString('fr-FR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
    return { day, month, weekday, full };
  } catch {
    return { day: '--', month: '---', weekday: '', full: dateStr };
  }
}

/**
 * Génère le lien Google Calendar pour les visites confirmées
 */
function getGoogleCalendarUrl(visit, propertyTitle, locationText) {
  if (!visit.visit_date) return null;
  const title = encodeURIComponent(`Visite immobilière : ${propertyTitle}`);
  const details = encodeURIComponent(
    `Rendez-vous de visite confirmé via IMOYA pour le bien : ${propertyTitle}.\n` +
    (visit.host_notes ? `Note de l'hôte : ${visit.host_notes}\n` : '') +
    (visit.visit_time ? `Créneau : ${visit.visit_time}\n` : '')
  );
  const location = encodeURIComponent(locationText || 'Abidjan');
  const cleanDate = visit.visit_date.replace(/-/g, '');

  let startHour = '100000';
  let endHour = '110000';
  if (visit.visit_time && visit.visit_time.includes(':')) {
    const timeParts = visit.visit_time.split(':');
    const h = timeParts[0].padStart(2, '0');
    const m = (timeParts[1] || '00').substring(0, 2).padStart(2, '0');
    startHour = `${h}${m}00`;
    const endH = String((parseInt(h, 10) + 1) % 24).padStart(2, '0');
    endHour = `${endH}${m}00`;
  }
  const dates = `${cleanDate}T${startHour}/${cleanDate}T${endHour}`;
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${dates}&details=${details}&location=${location}`;
}

export default function ClientVisitsView() {
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filtre et recherche
  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Modale d'annulation
  const [cancellingVisit, setCancellingVisit] = useState(null);
  const [isCancelling, setIsCancelling] = useState(false);
  const [cancelError, setCancelError] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelReasonError, setCancelReasonError] = useState('');

  const CLIENT_CANCEL_REASONS = [
    "Imprévu personnel / indisponibilité",
    "J'ai déjà trouvé un autre logement",
    "Créneau horaire plus du tout convenable",
    "Changement de budget ou de projet",
    "Critères de localisation inadaptés",
    "Autre motif",
  ];

  // Toast temporaire
  const [toastMessage, setToastMessage] = useState(null);

  const loadVisits = async () => {
    try {
      const res = await api.get('/visit-requests/my-requests');
      setVisits(res.data?.visit_requests || []);
    } catch {
      setError("Impossible de charger vos demandes de visite pour le moment.");
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setLoading(true);
    setError(null);
    await loadVisits();
  };

  useEffect(() => {
    let ignore = false;
    api.get('/visit-requests/my-requests')
      .then((res) => {
        if (!ignore) {
          setVisits(res.data?.visit_requests || []);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!ignore) {
          setError("Impossible de charger vos demandes de visite pour le moment.");
          setLoading(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, []);

  const handleConfirmCancel = async () => {
    if (!cancellingVisit) return;
    const trimmedReason = cancelReason.trim();
    if (!trimmedReason) {
      setCancelReasonError("Veuillez obligatoirement sélectionner ou saisir un motif d'annulation.");
      return;
    }

    try {
      setIsCancelling(true);
      setCancelError(null);
      setCancelReasonError('');
      await api.put(`/visit-requests/${cancellingVisit.id}/cancel`, {
        reason: trimmedReason,
        cancellation_reason: trimmedReason
      });
      setVisits((prev) =>
        prev.map((v) =>
          v.id === cancellingVisit.id
            ? { ...v, status: 'cancelled', cancellation_reason: trimmedReason }
            : v
        )
      );
      setCancellingVisit(null);
      setCancelReason('');
      setCancelReasonError('');
      setToastMessage("Votre demande de visite a bien été annulée.");
      setTimeout(() => setToastMessage(null), 4000);
    } catch (err) {
      setCancelError(
        err?.response?.data?.message || "Une erreur est survenue lors de l'annulation. Veuillez réessayer."
      );
    } finally {
      setIsCancelling(false);
    }
  };

  // Compteurs pour les onglets
  const counts = useMemo(() => {
    return {
      all: visits.length,
      confirmed: visits.filter((v) => v.status === 'confirmed').length,
      pending: visits.filter((v) => v.status === 'pending').length,
      history: visits.filter((v) => ['cancelled', 'rejected', 'completed'].includes(v.status)).length,
    };
  }, [visits]);

  // Filtrage combiné : Onglet + Recherche textuelle
  const filteredVisits = useMemo(() => {
    return visits.filter((visit) => {
      // 1. Filtre par onglet
      if (activeTab === 'confirmed' && visit.status !== 'confirmed') return false;
      if (activeTab === 'pending' && visit.status !== 'pending') return false;
      if (activeTab === 'history' && !['cancelled', 'rejected', 'completed'].includes(visit.status)) return false;

      // 2. Filtre par recherche
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        const prop = visit.property || visit.rental_property;
        const title = (prop?.title || visit.property_title || '').toLowerCase();
        const city = (prop?.city || '').toLowerCase();
        const locality = (prop?.locality || prop?.quarter || '').toLowerCase();
        return title.includes(query) || city.includes(query) || locality.includes(query);
      }
      return true;
    });
  }, [visits, activeTab, searchQuery]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50/80 via-slate-50/40 to-white py-8 sm:py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-8">

        {/* ── TOAST NOTIFICATION ── */}
        {toastMessage && (
          <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-5 py-3.5 rounded-2xl shadow-2xl flex items-center gap-3 border border-slate-800 animate-in fade-in slide-in-from-bottom-5 duration-300">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <span className="text-sm font-semibold">{toastMessage}</span>
            <button
              onClick={() => setToastMessage(null)}
              className="ml-2 text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* ── EN-TÊTE PRINCIPAL ── */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-rose-100/40 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
          
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold uppercase tracking-wider">
                <Calendar className="w-3.5 h-3.5 text-rose-600" />
                <span>Espace Voyageur • Mes Visites</span>
              </div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 tracking-tight">
                Demandes de Visites
              </h1>
              <p className="text-sm sm:text-base text-slate-500 max-w-2xl leading-relaxed">
                Suivez en temps réel la validation de vos rendez-vous, accédez aux consignes des hôtes et préparez vos visites de logements en toute sérénité.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                onClick={handleRefresh}
                disabled={loading}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-100 hover:bg-slate-200/80 text-slate-700 text-xs font-bold rounded-2xl transition-all active:scale-95 cursor-pointer disabled:opacity-50"
                title="Actualiser la liste"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                <span>Actualiser</span>
              </button>

              <Link
                to="/"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-rose-500 to-rose-600 hover:from-rose-600 hover:to-rose-700 text-white text-xs font-bold rounded-2xl shadow-md shadow-rose-200 transition-all hover:scale-[1.02] active:scale-95"
              >
                <Compass className="w-4 h-4" />
                <span>Explorer les logements</span>
              </Link>
            </div>
          </div>

          {/* ── CARTES KPI / STATS ── */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mt-8 pt-6 border-t border-slate-100">
            <button
              onClick={() => setActiveTab('all')}
              className={`p-4 rounded-2xl text-left border transition-all cursor-pointer ${
                activeTab === 'all'
                  ? 'bg-slate-900 text-white border-slate-900 shadow-md scale-[1.01]'
                  : 'bg-slate-50/80 hover:bg-white text-slate-700 border-slate-200/70 hover:border-slate-300'
              }`}
            >
              <div className="text-xs font-medium opacity-80 mb-1">Total Demandes</div>
              <div className="text-2xl font-black">{counts.all}</div>
            </button>

            <button
              onClick={() => setActiveTab('confirmed')}
              className={`p-4 rounded-2xl text-left border transition-all cursor-pointer ${
                activeTab === 'confirmed'
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-md shadow-emerald-200 scale-[1.01]'
                  : 'bg-emerald-50/50 hover:bg-emerald-50 text-emerald-900 border-emerald-200/70 hover:border-emerald-300'
              }`}
            >
              <div className="text-xs font-medium opacity-80 mb-1 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>Confirmées</span>
              </div>
              <div className="text-2xl font-black">{counts.confirmed}</div>
            </button>

            <button
              onClick={() => setActiveTab('pending')}
              className={`p-4 rounded-2xl text-left border transition-all cursor-pointer ${
                activeTab === 'pending'
                  ? 'bg-amber-500 text-white border-amber-500 shadow-md shadow-amber-200 scale-[1.01]'
                  : 'bg-amber-50/50 hover:bg-amber-50 text-amber-900 border-amber-200/70 hover:border-amber-300'
              }`}
            >
              <div className="text-xs font-medium opacity-80 mb-1 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-400" />
                <span>En attente</span>
              </div>
              <div className="text-2xl font-black">{counts.pending}</div>
            </button>

            <button
              onClick={() => setActiveTab('history')}
              className={`p-4 rounded-2xl text-left border transition-all cursor-pointer ${
                activeTab === 'history'
                  ? 'bg-slate-700 text-white border-slate-700 shadow-md scale-[1.01]'
                  : 'bg-slate-50/80 hover:bg-white text-slate-700 border-slate-200/70 hover:border-slate-300'
              }`}
            >
              <div className="text-xs font-medium opacity-80 mb-1">Historique</div>
              <div className="text-2xl font-black">{counts.history}</div>
            </button>
          </div>
        </div>

        {/* ── BARRE DE FILTRES ET RECHERCHE ── */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          {/* Onglets Pills */}
          <div className="flex items-center gap-1.5 p-1 bg-white rounded-2xl border border-slate-200 shadow-xs overflow-x-auto">
            <button
              onClick={() => setActiveTab('all')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                activeTab === 'all'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              Toutes ({counts.all})
            </button>
            <button
              onClick={() => setActiveTab('confirmed')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                activeTab === 'confirmed'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-emerald-700 hover:bg-emerald-50/50'
              }`}
            >
              Confirmées ({counts.confirmed})
            </button>
            <button
              onClick={() => setActiveTab('pending')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                activeTab === 'pending'
                  ? 'bg-amber-500 text-white shadow-xs'
                  : 'text-slate-600 hover:text-amber-700 hover:bg-amber-50/50'
              }`}
            >
              En attente ({counts.pending})
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                activeTab === 'history'
                  ? 'bg-slate-700 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              Historique ({counts.history})
            </button>
          </div>

          {/* Recherche */}
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher par titre, quartier..."
              className="w-full pl-9 pr-8 py-2 bg-white rounded-2xl border border-slate-200 text-xs font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition-all shadow-xs"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* ── GESTION DES ÉTATS : ERREUR, CHARGEMENT, VIDE OU LISTE ── */}
        {error ? (
          <div className="bg-rose-50 border border-rose-200 rounded-3xl p-6 sm:p-8 text-center max-w-lg mx-auto space-y-4">
            <div className="w-12 h-12 bg-rose-100 text-rose-600 rounded-2xl flex items-center justify-center mx-auto">
              <AlertCircle className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-rose-900 text-base">Oups, une erreur est survenue</h3>
              <p className="text-xs text-rose-700 mt-1">{error}</p>
            </div>
            <button
              onClick={handleRefresh}
              className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs active:scale-95 cursor-pointer"
            >
              Réessayer
            </button>
          </div>
        ) : loading ? (
          /* SQUELETTES DE CHARGEMENT MODERNES (SKELETONS) */
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs flex flex-col md:flex-row items-center gap-5 animate-pulse"
              >
                <div className="w-20 h-20 bg-slate-100 rounded-2xl shrink-0" />
                <div className="flex-1 space-y-2.5 w-full">
                  <div className="h-5 bg-slate-200 rounded-lg w-2/3" />
                  <div className="h-4 bg-slate-100 rounded-lg w-1/3" />
                  <div className="h-4 bg-slate-100 rounded-lg w-1/2" />
                </div>
                <div className="w-28 h-10 bg-slate-100 rounded-xl shrink-0" />
              </div>
            ))}
          </div>
        ) : filteredVisits.length === 0 ? (
          /* ÉTAT VIDE (EMPTY STATE SOIGNÉ) */
          <div className="bg-white border border-slate-200/80 rounded-3xl p-10 sm:p-14 text-center max-w-xl mx-auto shadow-xs">
            <div className="w-16 h-16 mx-auto mb-4 bg-rose-50 rounded-2xl flex items-center justify-center text-rose-500 shadow-xs">
              <Building className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-1">
              {searchQuery
                ? "Aucune visite ne correspond à votre recherche"
                : activeTab === 'confirmed'
                ? "Aucune visite confirmée pour le moment"
                : activeTab === 'pending'
                ? "Aucune demande en attente"
                : "Aucune demande de visite enregistrée"}
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 max-w-sm mx-auto mb-6 leading-relaxed">
              {searchQuery
                ? "Essayez d'ajuster vos termes de recherche ou réinitialisez le filtre."
                : "Vous n'avez pas encore planifié de visites. Parcourez nos annonces et demandez une visite en un clic !"}
            </p>
            {searchQuery ? (
              <button
                onClick={() => setSearchQuery('')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold hover:bg-slate-200 transition cursor-pointer"
              >
                Réinitialiser la recherche
              </button>
            ) : (
              <Link
                to="/"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-rose-500 to-rose-600 hover:from-rose-600 hover:to-rose-700 text-white text-xs font-bold shadow-md shadow-rose-200 transition-all hover:scale-[1.02] active:scale-95"
              >
                <Compass className="w-4 h-4" />
                <span>Explorer les logements disponibles</span>
              </Link>
            )}
          </div>
        ) : (
          /* ── LISTE DES VISITES ── */
          <div className="space-y-5">
            {filteredVisits.map((visit) => {
              const property = visit.property || visit.rental_property;
              const propertyTitle =
                property?.title || visit.property_title || 'Logement sélectionné';
              const propertyId = property?.id || visit.property_id || visit.rental_property_id;

              const locationText =
                [property?.locality || property?.quarter, property?.city]
                  .filter(Boolean)
                  .join(', ') || property?.city || 'Côte d\'Ivoire';

              const badgeConfig = getListingBadge(property || 'rental');
              const priceInfo = property ? formatPropertyPrice(property) : null;
              const imageUrl = getPropertyCoverImage(property);

              const dateInfo = parseVisitDate(visit.visit_date);
              const status = STATUS_CONFIG[visit.status] || STATUS_CONFIG.pending;
              const StatusIcon = status.icon;

              const isConfirmed = visit.status === 'confirmed';
              const canCancel = ['pending', 'confirmed'].includes(visit.status);
              const calendarUrl = isConfirmed ? getGoogleCalendarUrl(visit, propertyTitle, locationText) : null;

              return (
                <div
                  key={visit.id}
                  className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-xs hover:shadow-xl hover:border-rose-200 transition-all duration-300 flex flex-col lg:flex-row gap-5 lg:gap-6 justify-between group"
                >
                  {/* BLOC PRINCIPAL GAUCHE */}
                  <div className="flex flex-col sm:flex-row items-start gap-4 sm:gap-5 flex-1 min-w-0">
                    
                    {/* ENCART CALENDRIER MODERNE (WIDGET DATE) */}
                    <div className="flex sm:flex-col items-center justify-center w-full sm:w-20 bg-gradient-to-b from-rose-50/90 to-white rounded-2xl border border-rose-100/90 p-2.5 sm:p-3 text-center shadow-xs shrink-0 gap-2 sm:gap-0">
                      <span className="text-[11px] font-black uppercase tracking-wider text-rose-600">
                        {dateInfo.month}
                      </span>
                      <span className="text-2xl sm:text-3xl font-black text-slate-900 leading-none my-0.5">
                        {dateInfo.day}
                      </span>
                      <span className="text-[11px] font-semibold text-slate-500 capitalize">
                        {dateInfo.weekday}
                      </span>
                    </div>

                    {/* MINIATURE LOGEMENT AVEC BADGE */}
                    <div className="relative w-full sm:w-32 h-44 sm:h-28 rounded-2xl overflow-hidden bg-slate-100 shrink-0 border border-slate-100">
                      {imageUrl ? (
                        <img
                          src={imageUrl}
                          alt={propertyTitle}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-400 bg-slate-50">
                          <Building2 className="w-8 h-8" />
                        </div>
                      )}
                      <div className="absolute top-2 left-2 bg-slate-900/80 backdrop-blur-xs text-white text-[10px] font-bold px-2 py-0.5 rounded-lg">
                        {badgeConfig.shortLabel || 'Logement'}
                      </div>
                    </div>

                    {/* DÉTAILS DE L'ANNONCE ET DU CRÉNEAU */}
                    <div className="space-y-2 flex-1 min-w-0">
                      {/* STATUT + TITRE */}
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${status.badgeClass}`}
                        >
                          <StatusIcon className="w-3.5 h-3.5" />
                          <span>{status.label}</span>
                        </span>

                        {isConfirmed && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200/80">
                            <Sparkles className="w-3 h-3 text-emerald-600" />
                            <span>Validé par l'hôte</span>
                          </span>
                        )}
                      </div>

                      {/* TITRE CLICABLE */}
                      {propertyId ? (
                        <Link
                          to={`/properties/${propertyId}`}
                          className="font-black text-slate-900 text-base sm:text-lg hover:text-rose-600 transition-colors line-clamp-1 block group-hover:translate-x-0.5 transition-transform"
                          title={propertyTitle}
                        >
                          {propertyTitle}
                        </Link>
                      ) : (
                        <h3 className="font-black text-slate-900 text-base sm:text-lg line-clamp-1">
                          {propertyTitle}
                        </h3>
                      )}

                      {/* INFORMATIONS COMPLÉMENTAIRES (LIEU, PRIX, CRÉNEAU) */}
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-slate-500 font-medium pt-0.5">
                        <span className="flex items-center gap-1.5 text-slate-600">
                          <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                          <span className="truncate max-w-[200px]">{locationText}</span>
                        </span>

                        {priceInfo && (
                          <span className="font-bold text-slate-900 bg-slate-100 px-2.5 py-0.5 rounded-lg border border-slate-200/60 inline-flex items-center gap-1">
                            <Coins className="w-3.5 h-3.5 text-slate-500" />
                            <span>{priceInfo.full}</span>
                          </span>
                        )}

                        {visit.visit_time && (
                          <span className="flex items-center gap-1 font-bold text-indigo-700 bg-indigo-50 border border-indigo-200/70 px-2.5 py-0.5 rounded-lg">
                            <Clock className="w-3.5 h-3.5 text-indigo-500" />
                            <span>{visit.visit_time}</span>
                          </span>
                        )}
                      </div>

                      {/* NOTES OU CONSIGNES DE L'HÔTE */}
                      {visit.host_notes && (
                        <div className="bg-amber-50/90 border border-amber-200/80 rounded-2xl p-3 text-xs text-amber-900 mt-2 flex items-start gap-2.5">
                          <MessageSquareQuote className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                          <div>
                            <span className="font-bold block text-amber-950">Instructions de l'hôte :</span>
                            <p className="mt-0.5 leading-relaxed">{visit.host_notes}</p>
                          </div>
                        </div>
                      )}

                      {/* MOTIF DE REFUS OU D'ANNULATION */}
                      {visit.cancellation_reason && (
                        <div className="bg-rose-50/90 border border-rose-200/80 rounded-2xl p-3 text-xs text-rose-900 mt-2 flex items-start gap-2.5">
                          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                          <div>
                            <span className="font-bold block text-rose-950">
                              {visit.status === 'rejected' ? 'Motif du refus :' : "Motif de l'annulation :"}
                            </span>
                            <p className="mt-0.5 leading-relaxed italic">« {visit.cancellation_reason} »</p>
                          </div>
                        </div>
                      )}

                      {/* MESSAGE ENVOYÉ PAR LE CLIENT */}
                      {visit.message && (
                        <p className="text-[11px] text-slate-500 italic bg-slate-50 border border-slate-100 rounded-xl p-2.5 mt-1">
                          « {visit.message} »
                        </p>
                      )}

                      <p className="text-[11px] text-slate-400 pt-1">
                        Demande soumise le{' '}
                        {new Date(visit.created_at).toLocaleDateString('fr-FR', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                        })}
                      </p>
                    </div>
                  </div>

                  {/* BLOC ACTIONS DROITE */}
                  <div className="flex flex-row lg:flex-col items-center lg:items-end justify-between lg:justify-center gap-2.5 pt-4 lg:pt-0 border-t lg:border-t-0 border-slate-100 shrink-0">
                    
                    {/* VOIR L'ANNONCE */}
                    {propertyId && (
                      <Link
                        to={`/properties/${propertyId}`}
                        className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition-all active:scale-95 shadow-xs"
                      >
                        <span>Voir l'annonce</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </Link>
                    )}

                    {/* AJOUTER À GOOGLE CALENDAR (SI CONFIRMÉE) */}
                    {calendarUrl && (
                      <a
                        href={calendarUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200/90 text-xs font-bold rounded-xl transition-all shadow-xs"
                        title="Ajouter à votre agenda Google"
                      >
                        <CalendarPlus className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Ajouter à l'agenda</span>
                      </a>
                    )}

                    {/* ANNULER LA VISITE */}
                    {canCancel && (
                      <button
                        onClick={() => setCancellingVisit(visit)}
                        className="px-3 py-2 text-rose-600 hover:text-rose-700 hover:bg-rose-50 text-xs font-semibold rounded-xl transition-all cursor-pointer"
                      >
                        Annuler la visite
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* ── BANNIÈRE D'AIDE ET BONNES PRATIQUES ── */}
        <div className="bg-slate-100/80 border border-slate-200/80 rounded-3xl p-6 flex flex-col sm:flex-row items-start sm:items-center gap-4 text-xs sm:text-sm text-slate-600">
          <div className="w-10 h-10 rounded-2xl bg-white border border-slate-200 flex items-center justify-center shrink-0 text-slate-700 shadow-xs">
            <Info className="w-5 h-5 text-indigo-600" />
          </div>
          <div className="space-y-0.5">
            <h4 className="font-bold text-slate-900">Conseil pour le jour de la visite</h4>
            <p className="text-slate-500 leading-relaxed text-xs">
              Présentez-vous à l'heure convenue au point de rendez-vous. En cas d'imprévu, veillez à annuler votre demande à l'avance afin de libérer le créneau pour l'hôte.
            </p>
          </div>
        </div>

      </div>

      {/* ── MODALE DE CONFIRMATION D'ANNULATION AVEC MOTIF OBLIGATOIRE ── */}
      {cancellingVisit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-slate-100 animate-in zoom-in-95 duration-200 relative space-y-4">
            <button
              onClick={() => {
                if (!isCancelling) {
                  setCancellingVisit(null);
                  setCancelError(null);
                  setCancelReason('');
                  setCancelReasonError('');
                }
              }}
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-rose-50 rounded-2xl text-rose-600 flex items-center justify-center shrink-0">
                <Ban className="w-6 h-6" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-black text-slate-900">
                  Annuler la demande de visite ?
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Pour le logement <strong className="text-slate-800">« {cancellingVisit.property?.title || cancellingVisit.property_title || 'ce logement'} »</strong> prévu le <strong>{parseVisitDate(cancellingVisit.visit_date).full}</strong>.
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-600 bg-slate-50 p-3.5 rounded-2xl border border-slate-100">
              L'ajout d'un motif est obligatoire pour informer l'hôte et libérer le créneau dans son agenda.
            </p>

            {/* Suggestions rapides */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-slate-600 block">
                Motifs fréquents (cliquez pour sélectionner) :
              </label>
              <div className="flex flex-wrap gap-1.5">
                {CLIENT_CANCEL_REASONS.map((reason) => {
                  const isSelected = cancelReason === reason;
                  return (
                    <button
                      key={reason}
                      type="button"
                      onClick={() => {
                        setCancelReason(reason);
                        setCancelReasonError('');
                      }}
                      className={`text-[11px] px-2.5 py-1 rounded-lg border font-medium transition cursor-pointer text-left ${
                        isSelected
                          ? 'bg-rose-50 text-rose-700 border-rose-300 font-bold shadow-xs'
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {reason}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Champ textarea motif obligatoire */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-800">
                  Motif d'annulation <span className="text-rose-600">*</span>
                </label>
                <span className="text-[10px] text-slate-400">
                  {cancelReason.length} caractères
                </span>
              </div>
              <textarea
                rows={3}
                value={cancelReason}
                onChange={(e) => {
                  setCancelReason(e.target.value);
                  if (cancelReasonError) setCancelReasonError('');
                }}
                placeholder="Précisez la raison de votre annulation (obligatoire)..."
                className="w-full rounded-2xl border border-slate-200 p-3 text-xs text-slate-800 focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-500/20 transition resize-none placeholder:text-slate-400"
              />
              {cancelReasonError && (
                <p className="text-xs font-bold text-rose-600 animate-in fade-in duration-150 flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{cancelReasonError}</span>
                </p>
              )}
            </div>

            {cancelError && (
              <div className="p-3 bg-rose-50 text-rose-700 text-xs rounded-xl border border-rose-200 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{cancelError}</span>
              </div>
            )}

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  setCancellingVisit(null);
                  setCancelError(null);
                  setCancelReason('');
                  setCancelReasonError('');
                }}
                disabled={isCancelling}
                className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition cursor-pointer disabled:opacity-50"
              >
                Garder le rendez-vous
              </button>

              <button
                type="button"
                onClick={handleConfirmCancel}
                disabled={isCancelling || !cancelReason.trim()}
                className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl transition shadow-md shadow-rose-200 active:scale-95 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {isCancelling ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Annulation...</span>
                  </>
                ) : (
                  <span>Valider l'annulation</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
