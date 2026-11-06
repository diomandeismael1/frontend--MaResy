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
  ChevronRight,
  Info,
  PhoneCall,
  Mail,
  User,
  Check,
  CheckCheck,
  Coins,
} from 'lucide-react';
import api from '../../services/api';
import { formatPropertyPrice, getListingBadge, getPropertyCoverImage } from '../../utils/propertyHelpers';

const STATUS_CONFIG = {
  pending: {
    label: "En attente de votre réponse",
    shortLabel: "À traiter",
    description: "Le client attend la confirmation de son créneau",
    icon: Clock,
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200/90",
    dotColor: "bg-amber-400",
  },
  confirmed: {
    label: "Visite confirmée",
    shortLabel: "Confirmée",
    description: "Rendez-vous programmé et validé",
    icon: CheckCircle2,
    badgeClass: "bg-emerald-50 text-emerald-800 border-emerald-200/90",
    dotColor: "bg-emerald-500",
  },
  rejected: {
    label: "Demande déclinée",
    shortLabel: "Refusée",
    description: "Vous avez décliné cette demande",
    icon: XCircle,
    badgeClass: "bg-rose-50 text-rose-800 border-rose-200/90",
    dotColor: "bg-rose-500",
  },
  cancelled: {
    label: "Visite annulée",
    shortLabel: "Annulée",
    description: "Le rendez-vous a été annulé",
    icon: Ban,
    badgeClass: "bg-slate-100 text-slate-700 border-slate-200/90",
    dotColor: "bg-slate-400",
  },
  completed: {
    label: "Visite effectuée",
    shortLabel: "Effectuée",
    description: "La visite a bien eu lieu",
    icon: BadgeCheck,
    badgeClass: "bg-blue-50 text-blue-800 border-blue-200/90",
    dotColor: "bg-blue-500",
  },
};

/**
 * Formatage calendrier visuel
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
 * Génère le lien Google Calendar pour l'hôte
 */
function getGoogleCalendarUrl(visit, propertyTitle, locationText) {
  if (!visit.visit_date) return null;
  const clientName = visit.client_name || 'Client IMOYA';
  const title = encodeURIComponent(`Visite : ${propertyTitle} avec ${clientName}`);
  const details = encodeURIComponent(
    `Visite immobilière programmée pour le bien : ${propertyTitle}.\n` +
    `Client : ${clientName} (${visit.client_phone || 'Pas de tél'})\n` +
    (visit.message ? `Message du client : « ${visit.message} »\n` : '') +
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

export default function HostVisitsView() {
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filtre et recherche
  const [activeTab, setActiveTab] = useState('all'); // all | pending | confirmed | history
  const [searchQuery, setSearchQuery] = useState('');

  // Modale de confirmation avec note
  const [confirmModalVisit, setConfirmModalVisit] = useState(null);
  const [hostNotesInput, setHostNotesInput] = useState('');
  const [isSubmittingConfirm, setIsSubmittingConfirm] = useState(false);

  // Modale de refus
  const [rejectModalVisit, setRejectModalVisit] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [rejectError, setRejectError] = useState(null);
  const [isSubmittingReject, setIsSubmittingReject] = useState(false);

  const HOST_REJECT_REASONS = [
    "Créneau horaire indisponible",
    "Logement déjà réservé ou loué",
    "Dossier ou profil incomplet",
    "Impossibilité de se déplacer à cette date",
    "Rénovations ou maintenance en cours",
    "Autre motif",
  ];

  // Toast
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const loadVisits = async () => {
    try {
      const res = await api.get('/visit-requests/host');
      setVisits(res.data.visit_requests || []);
    } catch {
      setError("Impossible de charger les demandes de visite reçues.");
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
    let isMounted = true;
    api.get('/visit-requests/host')
      .then((res) => {
        if (isMounted) {
          setVisits(res.data?.visit_requests || []);
          setLoading(false);
        }
      })
      .catch(() => {
        if (isMounted) {
          setError("Impossible de charger les demandes de visite reçues.");
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // Action accepter avec consigne
  const handleConfirmSubmit = async () => {
    if (!confirmModalVisit) return;
    try {
      setIsSubmittingConfirm(true);
      await api.put(`/visit-requests/${confirmModalVisit.id}/status`, {
        status: 'confirmed',
        host_notes: hostNotesInput.trim() || undefined
      });
      setVisits((prev) =>
        prev.map((v) =>
          v.id === confirmModalVisit.id
            ? { ...v, status: 'confirmed', host_notes: hostNotesInput.trim() || v.host_notes }
            : v
        )
      );
      showToast("Visite acceptée et confirmée avec succès !");
      setConfirmModalVisit(null);
      setHostNotesInput('');
    } catch {
      showToast("Erreur lors de la confirmation de la visite.");
    } finally {
      setIsSubmittingConfirm(false);
    }
  };

  // Action refuser avec motif obligatoire
  const handleRejectSubmit = async () => {
    if (!rejectModalVisit) return;
    const trimmedReason = rejectReason.trim();
    if (!trimmedReason) {
      setRejectError("Le motif du refus est obligatoire. Veuillez sélectionner ou renseigner une raison.");
      return;
    }

    try {
      setIsSubmittingReject(true);
      setRejectError(null);
      await api.put(`/visit-requests/${rejectModalVisit.id}/status`, {
        status: 'rejected',
        reason: trimmedReason,
        host_notes: trimmedReason
      });
      setVisits((prev) =>
        prev.map((v) =>
          v.id === rejectModalVisit.id
            ? { ...v, status: 'rejected', cancellation_reason: trimmedReason, host_notes: trimmedReason }
            : v
        )
      );
      showToast("La demande de visite a été refusée.");
      setRejectModalVisit(null);
      setRejectReason('');
      setRejectError(null);
    } catch (err) {
      setRejectError(err?.response?.data?.message || "Erreur lors du refus de la visite.");
    } finally {
      setIsSubmittingReject(false);
    }
  };

  // Action marquer comme effectuée
  const handleMarkCompleted = async (visitId) => {
    try {
      await api.put(`/visit-requests/${visitId}/status`, { status: 'completed' });
      setVisits((prev) =>
        prev.map((v) => (v.id === visitId ? { ...v, status: 'completed' } : v))
      );
      showToast("Visite enregistrée comme effectuée !");
    } catch {
      showToast("Erreur lors de la mise à jour du statut.");
    }
  };

  // Compteurs pour onglets KPI
  const counts = useMemo(() => {
    return {
      all: visits.length,
      pending: visits.filter((v) => v.status === 'pending').length,
      confirmed: visits.filter((v) => v.status === 'confirmed').length,
      history: visits.filter((v) => ['completed', 'rejected', 'cancelled'].includes(v.status)).length,
    };
  }, [visits]);

  // Filtrage combiné : Onglet + Recherche
  const filteredVisits = useMemo(() => {
    return visits.filter((visit) => {
      // 1. Filtre par onglet
      if (activeTab === 'pending' && visit.status !== 'pending') return false;
      if (activeTab === 'confirmed' && visit.status !== 'confirmed') return false;
      if (activeTab === 'history' && !['completed', 'rejected', 'cancelled'].includes(visit.status)) return false;

      // 2. Recherche par texte
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        const prop = visit.property || visit.rental_property;
        const title = (prop?.title || visit.property_title || '').toLowerCase();
        const clientName = (visit.client_name || '').toLowerCase();
        const clientPhone = (visit.client_phone || '').toLowerCase();
        const city = (prop?.city || '').toLowerCase();
        return title.includes(query) || clientName.includes(query) || clientPhone.includes(query) || city.includes(query);
      }
      return true;
    });
  }, [visits, activeTab, searchQuery]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50/80 via-slate-50/40 to-white py-8 sm:py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-8">

        {/* ── TOAST NOTIFICATION ── */}
        {toastMessage && (
          <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-5 py-3.5 rounded-2xl shadow-2xl flex items-center gap-3 border border-slate-800 animate-in fade-in slide-in-from-bottom-5 duration-300">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <span className="text-sm font-semibold">{toastMessage}</span>
            <button
              onClick={() => setToastMessage(null)}
              className="ml-2 text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* ── EN-TÊTE PRINCIPAL HÔTE ── */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-rose-100/30 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />

          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold uppercase tracking-wider">
                <Building className="w-3.5 h-3.5 text-rose-600" />
                <span>Espace Propriétaire • Gestion des Rendez-vous</span>
              </div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 tracking-tight">
                Demandes de Visites Reçues
              </h1>
              <p className="text-sm sm:text-base text-slate-500 max-w-2xl leading-relaxed">
                Consultez et validez les demandes de visite envoyées par vos futurs locataires et acheteurs. Transmettez-leur vos instructions d'accès et gérez vos rendez-vous.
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
                to="/myprops"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-2xl shadow-xs transition-all active:scale-95"
              >
                <Building className="w-3.5 h-3.5" />
                <span>Mes annonces</span>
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
              <div className="text-xs font-medium opacity-80 mb-1">Total Reçues</div>
              <div className="text-2xl font-black">{counts.all}</div>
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
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                <span>À traiter</span>
              </div>
              <div className="text-2xl font-black">{counts.pending}</div>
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
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span>Confirmées</span>
              </div>
              <div className="text-2xl font-black">{counts.confirmed}</div>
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
          {/* Pills Tabs */}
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
              onClick={() => setActiveTab('pending')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                activeTab === 'pending'
                  ? 'bg-amber-500 text-white shadow-xs'
                  : 'text-slate-600 hover:text-amber-700 hover:bg-amber-50/50'
              }`}
            >
              À traiter ({counts.pending})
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

          {/* Champ Recherche */}
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher par client, tél, bien..."
              className="w-full pl-9 pr-8 py-2 bg-white rounded-2xl border border-slate-200 text-xs font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition-all shadow-xs"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* ── GESTION DES ÉTATS : ERREUR, SKELETONS, VIDE OU CARTES ── */}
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
          /* SQUELETTES DE CHARGEMENT */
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
          /* ÉTAT VIDE */
          <div className="bg-white border border-slate-200/80 rounded-3xl p-10 sm:p-14 text-center max-w-xl mx-auto shadow-xs">
            <div className="w-16 h-16 mx-auto mb-4 bg-rose-50 rounded-2xl flex items-center justify-center text-rose-500 shadow-xs">
              <Calendar className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-1">
              {searchQuery
                ? "Aucun résultat trouvé pour votre recherche"
                : activeTab === 'pending'
                ? "Aucune demande en attente de réponse"
                : activeTab === 'confirmed'
                ? "Aucune visite confirmée pour le moment"
                : "Aucune demande de visite reçue"}
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 max-w-sm mx-auto mb-6 leading-relaxed">
              {searchQuery
                ? "Modifiez vos termes de recherche ou réinitialisez le filtre actif."
                : "Dès qu'un client planifie une visite sur vos annonces, elle apparaîtra ici pour que vous puissiez la valider."}
            </p>
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold hover:bg-slate-200 transition cursor-pointer"
              >
                Réinitialiser la recherche
              </button>
            )}
          </div>
        ) : (
          /* ── LISTE DES VISITES ── */
          <div className="space-y-5">
            {filteredVisits.map((visit) => {
              const property = visit.property || visit.rental_property;
              const propertyTitle =
                property?.title || visit.property_title || 'Logement';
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

              const isPending = visit.status === 'pending';
              const isConfirmed = visit.status === 'confirmed';
              const calendarUrl = isConfirmed ? getGoogleCalendarUrl(visit, propertyTitle, locationText) : null;

              return (
                <div
                  key={visit.id}
                  className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-xs hover:shadow-xl hover:border-rose-200 transition-all duration-300 flex flex-col lg:flex-row gap-5 lg:gap-6 justify-between group"
                >
                  {/* BLOC PRINCIPAL GAUCHE */}
                  <div className="flex flex-col sm:flex-row items-start gap-4 sm:gap-5 flex-1 min-w-0">

                    {/* ENCART CALENDRIER MODERNE */}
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

                    {/* CONTENU & INFORMATIONS */}
                    <div className="space-y-2 flex-1 min-w-0">
                      
                      {/* STATUT BADGE */}
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${status.badgeClass}`}
                        >
                          <StatusIcon className="w-3.5 h-3.5" />
                          <span>{status.label}</span>
                        </span>

                        {isPending && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200/80">
                            <Sparkles className="w-3 h-3 text-amber-500" />
                            <span>Action requise</span>
                          </span>
                        )}
                      </div>

                      {/* TITRE DE L'ANNONCE */}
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

                      {/* LOCALISATION, PRIX & CRÉNEAU */}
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

                      {/* ENCART CONTACT PROSPECT / CLIENT */}
                      <div className="bg-slate-50/90 border border-slate-200/70 rounded-2xl p-3 text-xs space-y-1.5 mt-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2 font-bold text-slate-800">
                            <User className="w-3.5 h-3.5 text-slate-400" />
                            <span>{visit.client_name || 'Visiteur intéressé'}</span>
                          </div>
                          
                          {/* Boutons d'action contact direct */}
                          <div className="flex items-center gap-2">
                            {visit.client_phone && (
                              <a
                                href={`tel:${visit.client_phone}`}
                                className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-2.5 py-1 rounded-lg transition"
                                title="Appeler le client"
                              >
                                <PhoneCall className="w-3 h-3" />
                                <span>{visit.client_phone}</span>
                              </a>
                            )}
                            {visit.client_email && (
                              <a
                                href={`mailto:${visit.client_email}`}
                                className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 px-2.5 py-1 rounded-lg transition"
                                title="Envoyer un email"
                              >
                                <Mail className="w-3 h-3" />
                                <span>Email</span>
                              </a>
                            )}
                          </div>
                        </div>

                        {/* Message du client */}
                        {visit.message && (
                          <div className="text-[11px] text-slate-600 italic pt-1 border-t border-slate-200/50 flex items-start gap-1.5">
                            <MessageSquareQuote className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                            <span>« {visit.message} »</span>
                          </div>
                        )}
                      </div>

                      {/* INSTRUCTIONS DE L'HÔTE (SI EXISTANTES) */}
                      {visit.host_notes && (
                        <div className="bg-emerald-50/80 border border-emerald-200/70 rounded-xl p-2.5 text-xs text-emerald-900 mt-2 flex items-start gap-2">
                          <Info className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                          <div>
                            <span className="font-bold block text-emerald-950">Vos consignes transmises au client :</span>
                            <p className="mt-0.5 leading-relaxed text-[11px]">{visit.host_notes}</p>
                          </div>
                        </div>
                      )}

                      {/* MOTIF DE REFUS OU D'ANNULATION */}
                      {visit.cancellation_reason && (
                        <div className="bg-rose-50/90 border border-rose-200/80 rounded-xl p-2.5 text-xs text-rose-900 mt-2 flex items-start gap-2">
                          <AlertCircle className="w-3.5 h-3.5 text-rose-600 shrink-0 mt-0.5" />
                          <div>
                            <span className="font-bold block text-rose-950">
                              {visit.status === 'rejected' ? 'Motif du refus :' : "Motif de l'annulation :"}
                            </span>
                            <p className="mt-0.5 leading-relaxed text-[11px] italic">« {visit.cancellation_reason} »</p>
                          </div>
                        </div>
                      )}

                      <p className="text-[11px] text-slate-400 pt-1">
                        Demande reçue le{' '}
                        {new Date(visit.created_at).toLocaleDateString('fr-FR', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                        })}
                      </p>
                    </div>
                  </div>

                  {/* BLOC ACTIONS DROITE */}
                  <div className="flex flex-col sm:flex-row lg:flex-col items-stretch lg:items-end justify-between lg:justify-center gap-2.5 pt-4 lg:pt-0 border-t lg:border-t-0 border-slate-100 shrink-0 min-w-[170px]">
                    
                    {/* SI EN ATTENTE : ACCEPTER OU DÉCLINER */}
                    {isPending && (
                      <div className="flex flex-row lg:flex-col gap-2 w-full">
                        <button
                          onClick={() => {
                            setConfirmModalVisit(visit);
                            setHostNotesInput(visit.host_notes || '');
                          }}
                          className="flex-1 lg:w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs transition-all active:scale-95 cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Accepter</span>
                        </button>

                        <button
                          onClick={() => setRejectModalVisit(visit)}
                          className="flex-1 lg:w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold rounded-xl transition-all active:scale-95 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                          <span>Décliner</span>
                        </button>
                      </div>
                    )}

                    {/* SI CONFIRMÉE : MARQUER EFFECTUÉE + AGENDA */}
                    {isConfirmed && (
                      <div className="flex flex-row lg:flex-col gap-2 w-full">
                        <button
                          onClick={() => handleMarkCompleted(visit.id)}
                          className="flex-1 lg:w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-xs transition-all active:scale-95 cursor-pointer"
                          title="Marquer que la visite a eu lieu"
                        >
                          <CheckCheck className="w-3.5 h-3.5" />
                          <span>Visite effectuée</span>
                        </button>

                        {calendarUrl && (
                          <a
                            href={calendarUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex-1 lg:w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200/90 text-xs font-bold rounded-xl transition-all shadow-xs"
                            title="Ajouter à votre agenda Google"
                          >
                            <CalendarPlus className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Google Agenda</span>
                          </a>
                        )}

                        <button
                          onClick={() => setRejectModalVisit(visit)}
                          className="text-xs text-rose-600 hover:text-rose-700 py-1 text-center font-semibold cursor-pointer"
                        >
                          Annuler la visite
                        </button>
                      </div>
                    )}

                    {/* VOIR L'ANNONCE */}
                    {propertyId && (
                      <Link
                        to={`/properties/${propertyId}`}
                        className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-all cursor-pointer w-full lg:w-auto mt-1"
                      >
                        <span>Voir l'annonce</span>
                        <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                      </Link>
                    )}

                  </div>
                </div>
              );
            })}
          </div>
        )}

      </div>

      {/* ── MODALE ACCEPTER AVEC CONSIGNES OPTIONNELLES ── */}
      {confirmModalVisit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-slate-100 animate-in zoom-in-95 duration-200 relative">
            <button
              onClick={() => {
                if (!isSubmittingConfirm) setConfirmModalVisit(null);
              }}
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="w-12 h-12 bg-emerald-50 rounded-2xl text-emerald-600 flex items-center justify-center mb-4">
              <CheckCircle2 className="w-6 h-6" />
            </div>

            <h3 className="text-lg font-black text-slate-900 mb-1">
              Confirmer la visite
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed mb-4">
              Vous vous apprêtez à valider la visite avec <strong>{confirmModalVisit.client_name || 'le client'}</strong> pour le{' '}
              <strong>{parseVisitDate(confirmModalVisit.visit_date).full}</strong>.
            </p>

            <div className="space-y-1.5 mb-5">
              <label className="block text-xs font-bold text-slate-700">
                Instructions ou consignes pour le client (optionnel) :
              </label>
              <textarea
                value={hostNotesInput}
                onChange={(e) => setHostNotesInput(e.target.value)}
                placeholder="Ex : Rendez-vous devant le portail vert, appelez-moi 10 min avant, code interphone 1234..."
                rows={3}
                className="w-full p-3 rounded-xl border border-slate-200 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all resize-none"
              />
              <p className="text-[11px] text-slate-400">
                Ces consignes seront visibles directement sur l'espace du client.
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setConfirmModalVisit(null)}
                disabled={isSubmittingConfirm}
                className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition cursor-pointer disabled:opacity-50"
              >
                Annuler
              </button>

              <button
                type="button"
                onClick={handleConfirmSubmit}
                disabled={isSubmittingConfirm}
                className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition shadow-md shadow-emerald-200 active:scale-95 cursor-pointer disabled:opacity-50 flex items-center gap-2"
              >
                {isSubmittingConfirm ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Validation...</span>
                  </>
                ) : (
                  <span>Confirmer la visite</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── MODALE DÉCLINER AVEC MOTIF OBLIGATOIRE ── */}
      {rejectModalVisit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-slate-100 animate-in zoom-in-95 duration-200 relative space-y-4">
            <button
              onClick={() => {
                if (!isSubmittingReject) {
                  setRejectModalVisit(null);
                  setRejectReason('');
                  setRejectError(null);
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
                  Décliner la demande de visite ?
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Pour le logement <strong className="text-slate-800">« {rejectModalVisit.property?.title || rejectModalVisit.property_title || 'ce logement'} »</strong>.
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-600 bg-slate-50 p-3.5 rounded-2xl border border-slate-100">
              Veuillez obligatoirement indiquer un motif. Il sera communiqué en toute transparence au prospect pour lui expliquer le refus.
            </p>

            {/* Suggestions rapides */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-slate-600 block">
                Motifs fréquents (cliquez pour sélectionner) :
              </label>
              <div className="flex flex-wrap gap-1.5">
                {HOST_REJECT_REASONS.map((reason) => {
                  const isSelected = rejectReason === reason;
                  return (
                    <button
                      key={reason}
                      type="button"
                      onClick={() => {
                        setRejectReason(reason);
                        setRejectError(null);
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
                  Motif du refus <span className="text-rose-600">*</span>
                </label>
                <span className="text-[10px] text-slate-400">
                  {rejectReason.length} caractères
                </span>
              </div>
              <textarea
                rows={3}
                value={rejectReason}
                onChange={(e) => {
                  setRejectReason(e.target.value);
                  if (rejectError) setRejectError(null);
                }}
                placeholder="Expliquez la raison du refus (obligatoire)..."
                className="w-full rounded-2xl border border-slate-200 p-3 text-xs text-slate-800 focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-500/20 transition resize-none placeholder:text-slate-400"
              />
              {rejectError && (
                <p className="text-xs font-bold text-rose-600 animate-in fade-in duration-150 flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{rejectError}</span>
                </p>
              )}
            </div>

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  setRejectModalVisit(null);
                  setRejectReason('');
                  setRejectError(null);
                }}
                disabled={isSubmittingReject}
                className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition cursor-pointer disabled:opacity-50"
              >
                Retour
              </button>

              <button
                type="button"
                onClick={handleRejectSubmit}
                disabled={isSubmittingReject || !rejectReason.trim()}
                className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl transition shadow-md shadow-rose-200 active:scale-95 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {isSubmittingReject ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>En cours...</span>
                  </>
                ) : (
                  <span>Confirmer le refus</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}