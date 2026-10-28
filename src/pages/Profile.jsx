// src/pages/Profile.jsx
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import {
  Pencil,
  LogOut,
  Calendar,
  Clock,
  History,
  Heart,
  Home,
  Building2,
  Mail,
  Phone,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  Plus,
  Compass,
  Zap,
  Rocket,
  X,
  HelpCircle,
  BookOpen,
  Lock,
  UserCheck,
  ChevronRight,
  MessageSquareWarning,
} from 'lucide-react';

import { logoutUser, fetchMe } from '../features/auth/authSlice';
import { FetchFavorites } from '../features/favorites/favoriteSlice';
import { fetchMyProperties } from '../features/properties/myPropertiesSlice';
import { fetchMyRentalProperties } from '../features/properties/myRentalPropertiesSlice';
import PropertyCard from '../components/property/PropertyCard';
import RentalPropertyCard from '../components/rental_property/RentalPropertyCard';
import EditProfileModal from '../components/profile/EditProfileModal';
import VersionHistoryModal from '../components/common/VersionHistoryModal';
import BoostModal from '../components/property/BoostModal';
import api from '../services/api';

// Générateur d'initiales pour l'avatar par défaut
const getInitials = (firstName, lastName) => {
  const first = firstName ? firstName.trim().charAt(0) : '';
  const last = lastName ? lastName.trim().charAt(0) : '';
  return `${first}${last}`.toUpperCase() || '?';
};

// Formatage de la date en français
const formatDateFR = (dateStr) => {
  if (!dateStr) return 'N/A';
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return dateStr;
  }
};

// Libellé convivial selon le rôle utilisateur
const getRoleLabel = (role) => {
  switch (role) {
    case 'client':
      return 'Voyageur / Locataire';
    case 'agency':
      return 'Agence Immobilière';
    case 'real_estate_company':
      return 'Société Immobilière';
    case 'individual_host':
      return 'Hôte Particulier';
    case 'residence_owner':
    case 'host':
      return 'Hôte Résidence';
    case 'rental_owner':
      return 'Bailleur Propriétaire';
    case 'seller':
      return 'Vendeur / Agence';
    case 'admin':
      return 'Administrateur';
    default:
      return 'Membre IMOYA';
  }
};

// Badge de statut pour les réservations
const getBookingStatusBadge = (status) => {
  switch (status) {
    case 'confirmed':
      return {
        label: 'Confirmée',
        className: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      };
    case 'checked_in':
      return {
        label: 'En séjour',
        className: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      };
    case 'completed':
      return {
        label: 'Terminée',
        className: 'bg-blue-50 text-blue-700 border-blue-200',
      };
    case 'cancelled':
      return {
        label: 'Annulée',
        className: 'bg-rose-50 text-rose-700 border-rose-200',
      };
    case 'pending':
    default:
      return {
        label: 'En attente',
        className: 'bg-amber-50 text-amber-700 border-amber-200',
      };
  }
};

export default function Profile() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { user } = useSelector((state) => state.auth);
  const { properties = [] } = useSelector((state) => state.myProperties);
  const { rentalProperties = [] } = useSelector((state) => state.myRentalProperties);
  const { favorites = [] } = useSelector((state) => state.favorites);

  // État local
  const [imageError, setImageError] = useState(false);
  const [bookings, setBookings] = useState([]);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingError, setBookingError] = useState('');
  const [visitsCount, setVisitsCount] = useState(0);
  const [quotaInfo, setQuotaInfo] = useState(null);
  const [boostCredits, setBoostCredits] = useState(user?.boost_credits ?? 0);
  const [favoriteFilter, setFavoriteFilter] = useState('all'); // 'all' | 'properties' | 'rentals'

  // Modales
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  const [selectedPropertyToBoost, setSelectedPropertyToBoost] = useState(null);
  const [isBoostModalOpen, setIsBoostModalOpen] = useState(false);
  const [isPropertyPickerOpen, setIsPropertyPickerOpen] = useState(false);

  // Identification du rôle
  const role = user?.role;
  const isHost = [
    'host',
    'residence_owner',
    'rental_owner',
    'individual_host',
    'agency',
    'real_estate_company',
    'seller',
  ].includes(role);
  const isClient = role === 'client' || !isHost;

  // Liste consolidée des biens de l'utilisateur
  const allUserProperties = [
    ...properties.map((p) => ({ ...p, _listingType: 'residence' })),
    ...rentalProperties.map((p) => ({ ...p, _listingType: 'rental' })),
  ];

  // Chargement des réservations réelles
  useEffect(() => {
    if (!user) return;
    setBookingLoading(true);
    setBookingError('');

    const endpoint = isClient ? '/bookings/my' : '/bookings/host';
    api
      .get(endpoint)
      .then(({ data }) => {
        setBookings(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        setBookingError('Impossible de charger les réservations.');
      })
      .finally(() => {
        setBookingLoading(false);
      });
  }, [user, isClient]);

  // Chargement dynamique du nombre réel de demandes de visite
  useEffect(() => {
    if (!user) return;
    const visitsEndpoint = isClient
      ? '/visit-requests/my-requests'
      : '/visit-requests/host';

    api
      .get(visitsEndpoint)
      .then(({ data }) => {
        const list = data?.visit_requests || (Array.isArray(data) ? data : []);
        setVisitsCount(list.length);
      })
      .catch(() => {
        setVisitsCount(0);
      });
  }, [user, isClient]);

  // Chargement des logements de l'utilisateur
  useEffect(() => {
    if (user) {
      dispatch(fetchMyProperties());
      dispatch(fetchMyRentalProperties());
    }
  }, [dispatch, user]);

  // Actualisation globale via le geste Pull-To-Refresh
  useEffect(() => {
    const handleGlobalRefresh = () => {
      if (user) {
        dispatch(fetchMe());
        dispatch(fetchMyProperties());
        dispatch(fetchMyRentalProperties());
        dispatch(FetchFavorites());
      }
    };
    window.addEventListener('app:refresh', handleGlobalRefresh);
    return () => window.removeEventListener('app:refresh', handleGlobalRefresh);
  }, [dispatch, user]);

  // Synchronisation du solde de boost quand user change
  useEffect(() => {
    if (user?.boost_credits !== undefined) {
      setBoostCredits(user.boost_credits);
    }
  }, [user?.boost_credits]);

  // Chargement du statut d'abonnement, de quota et des crédits de boost (réservé aux hôtes)
  useEffect(() => {
    if (user && isHost) {
      api.get('/subscriptions/current')
        .then(({ data }) => {
          setQuotaInfo(data);
          if (data?.boost_credits !== undefined || data?.credits !== undefined) {
            setBoostCredits(data?.boost_credits ?? data?.credits ?? user?.boost_credits ?? 0);
          }
        })
        .catch(() => setQuotaInfo(null));

      api.get('/user/boost-credits')
        .then(({ data }) => setBoostCredits(data?.credits ?? data?.boost_credits ?? 0))
        .catch(() => setBoostCredits(user?.boost_credits ?? 0));
    }
  }, [user?.id, isHost]);

  // Déclencheur du boost d'un bien
  const handleOpenBoostSelector = () => {
    if (allUserProperties.length === 0) {
      navigate('/addproperty');
      return;
    }
    if (allUserProperties.length === 1) {
      setSelectedPropertyToBoost(allUserProperties[0]);
      setIsBoostModalOpen(true);
      return;
    }
    setIsPropertyPickerOpen(true);
  };

  // Callback de succès après activation du boost
  const handleBoostSuccess = (updatedProp, remainingCredits) => {
    if (typeof remainingCredits === 'number') {
      setBoostCredits(remainingCredits);
    } else {
      setBoostCredits((prev) => Math.max(0, prev - 1));
    }
    dispatch(fetchMe());
    dispatch(fetchMyProperties());
    dispatch(fetchMyRentalProperties());
  };


  const handleLogout = async () => {
    await dispatch(logoutUser());
    navigate('/login');
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
        <div className="bg-white p-10 rounded-3xl shadow-xl text-center max-w-md w-full border border-slate-100">
          <div className="w-16 h-16 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center mx-auto text-3xl mb-4">
            🔒
          </div>
          <h1 className="text-2xl font-black text-slate-800 mb-2">Session expirée</h1>
          <p className="text-slate-500 mb-6 text-sm">
            Veuillez vous reconnecter pour accéder à votre profil et gérer votre compte.
          </p>
          <Link
            to="/login"
            className="inline-block bg-rose-500 hover:bg-rose-600 text-white font-bold px-6 py-3 rounded-2xl transition shadow-lg shadow-rose-500/25 text-sm"
          >
            Se connecter
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/70 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* ========================================================= */}
        {/* 1. EN-TÊTE / CARTE PROFIL PRINCIPALE                      */}
        {/* ========================================================= */}
        <div className="bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden">
          {/* Bannière dégradée avec motif */}
          <div className="h-44 sm:h-52 bg-gradient-to-r from-rose-500 via-rose-600 to-amber-500 relative overflow-hidden">
            <div className="absolute inset-0 bg-white/5 backdrop-blur-[1px]" />
            <div className="absolute -right-10 -bottom-10 w-60 h-60 rounded-full bg-white/10 blur-2xl" />
          </div>

          <div className="px-6 sm:px-8 pb-8 relative">
            {/* AVATAR AVEC FALLBACK INITIALES */}
            <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-3xl border-4 border-white overflow-hidden absolute -top-14 sm:-top-16 bg-white shadow-2xl flex items-center justify-center select-none ring-1 ring-slate-100">
              {user.avatar && !imageError ? (
                <img
                  src={user.avatar}
                  alt={`${user.first_name || ''} ${user.last_name || ''}`}
                  className="w-full h-full object-cover"
                  onError={() => setImageError(true)}
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-indigo-600 to-purple-600 text-white flex items-center justify-center text-3xl font-black tracking-wider">
                  {getInitials(user.first_name, user.last_name)}
                </div>
              )}
            </div>

            {/* CONTENU PRINCIPAL */}
            <div className="pt-16 sm:pt-20">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                      {user.first_name} {user.last_name}
                    </h1>

                    {/* Badge Rôle */}
                    <span className="text-xs font-bold px-3 py-1 rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-200/80">
                      {getRoleLabel(role)}
                    </span>

                    {/* Badge Forfait selon la grille tarifaire */}
                    {(() => {
                      const pCode = quotaInfo?.plan?.code || user?.subscription?.plan?.code || 'free';
                      if (pCode === 'pro') {
                        return (
                          <span className="inline-flex items-center text-xs font-bold px-2.5 py-1 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <ShieldCheck className="w-3.5 h-3.5 mr-1 text-emerald-600" /> Agence Pro Recommandée
                          </span>
                        );
                      }
                      if (pCode === 'starter') {
                        return (
                          <span className="inline-flex items-center text-xs font-bold px-2.5 py-1 rounded-xl bg-blue-50 text-blue-700 border border-blue-200">
                            <Sparkles className="w-3.5 h-3.5 mr-1 text-blue-600" /> Vendeur / Bailleur Actif
                          </span>
                        );
                      }
                      
                    })()}

                  </div>

                  {/* Coordonnées & vérification */}
                  <div className="flex flex-wrap items-center gap-y-1.5 gap-x-4 text-xs text-slate-500 font-medium">
                    <span className="flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-slate-400" />
                      {user.email}
                    </span>

                    {user.phone && (
                      <span className="flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-slate-400" />
                        {user.phone}
                      </span>
                    )}

                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                      {user.is_verified ? 'Compte vérifié' : 'Email enregistré'}
                    </span>
                  </div>

                  {/* Détails Société si présent */}
                  {user.company_name && (
                    <div className="pt-1 text-xs text-slate-600 flex items-center gap-2">
                      <Building2 className="w-3.5 h-3.5 text-slate-400" />
                      <span>
                        Société : <strong>{user.company_name}</strong>
                        {user.rccm_number && ` • RCCM : ${user.rccm_number}`}
                      </span>
                    </div>
                  )}
                </div>

                {/* BOUTONS D'ACTION DU PROFIL */}
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setIsEditModalOpen(true)}
                    className="bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition flex items-center gap-2 shadow-xs cursor-pointer"
                  >
                    <Pencil className="w-4 h-4" />
                    <span>Modifier profil</span>
                  </button>

                  {isHost && (
                    <Link
                      to="/subscriptions"
                      className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition flex items-center gap-2 shadow-xs cursor-pointer"
                    >
                      <Sparkles className="w-4 h-4 text-indigo-600" />
                      <span>Mon Forfait & Quota</span>
                    </Link>
                  )}

                  <button
                    type="button"
                    onClick={() => setIsHistoryModalOpen(true)}
                    className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition flex items-center gap-2 shadow-xs cursor-pointer"
                  >

                    <History className="w-4 h-4 text-slate-400" />
                    <span>Historique</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="bg-slate-900 hover:bg-slate-800 text-white px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition shadow-sm flex items-center gap-2 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Déconnexion</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ========================================================= */}
        {/* 2. CARTES DE STATISTIQUES & ACTIONS RAPIDES               */}
        {/* ========================================================= */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {/* CARTE 1 : RÉSERVATIONS */}
          <Link
            to={isHost ? '/host-bookings' : '/my-bookings'}
            className="group bg-white rounded-3xl p-5 shadow-sm border border-slate-200/80 hover:border-indigo-300 hover:shadow-md transition-all duration-200"
          >
            <div className="flex items-center justify-between pb-3">
              <span className="p-2.5 rounded-2xl bg-indigo-50 text-indigo-600 group-hover:scale-110 transition-transform">
                <Calendar className="w-5 h-5" />
              </span>
              <span className="text-xs font-bold text-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity">
                Ouvrir →
              </span>
            </div>
            <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider">
              {isHost ? 'Réservations reçues' : 'Mes Réservations'}
            </p>
            <h2 className="text-3xl font-black mt-1 text-slate-900">{bookings.length}</h2>
          </Link>

          {/* CARTE 2 : DEMANDES DE VISITES (DYNAMIQUE) */}
          <Link
            to={isHost ? '/visits' : '/my-visits'}
            className="group bg-white rounded-3xl p-5 shadow-sm border border-slate-200/80 hover:border-amber-300 hover:shadow-md transition-all duration-200"
          >
            <div className="flex items-center justify-between pb-3">
              <span className="p-2.5 rounded-2xl bg-amber-50 text-amber-600 group-hover:scale-110 transition-transform">
                <Clock className="w-5 h-5" />
              </span>
              <span className="text-xs font-bold text-amber-600 opacity-0 group-hover:opacity-100 transition-opacity">
                Gérer →
              </span>
            </div>
            <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider">
              Demandes de visite
            </p>
            <h2 className="text-3xl font-black mt-1 text-slate-900">{visitsCount}</h2>
          </Link>

          {/* CARTE 3 : FAVORIS OU MES RÉSIDENCES */}
          {isHost ? (
            <Link
              to="/myprops"
              className="group bg-white rounded-3xl p-5 shadow-sm border border-slate-200/80 hover:border-rose-300 hover:shadow-md transition-all duration-200"
            >
              <div className="flex items-center justify-between pb-3">
                <span className="p-2.5 rounded-2xl bg-rose-50 text-rose-600 group-hover:scale-110 transition-transform">
                  <Home className="w-5 h-5" />
                </span>
                <span className="text-xs font-bold text-rose-600 opacity-0 group-hover:opacity-100 transition-opacity">
                  Voir tout →
                </span>
              </div>
              <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider">
                Mes annonces
              </p>
              <h2 className="text-3xl font-black mt-1 text-slate-900">{properties.length}</h2>
            </Link>
          ) : (
            <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-200/80">
              <div className="flex items-center justify-between pb-3">
                <span className="p-2.5 rounded-2xl bg-rose-50 text-rose-500">
                  <Heart className="w-5 h-5" />
                </span>
                <span className="text-xs font-semibold text-slate-400">Enregistrés</span>
              </div>
              <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider">
                Logements favoris
              </p>
              <h2 className="text-3xl font-black mt-1 text-slate-900">{favorites.length}</h2>
            </div>
          )}

          {/* CARTE 4 : LOGEMENTS LOCATION/VENTE OU ACTION AJOUT */}
          {isHost ? (
            <Link
              to="/meslogements"
              className="group bg-white rounded-3xl p-5 shadow-sm border border-slate-200/80 hover:border-emerald-300 hover:shadow-md transition-all duration-200"
            >
              <div className="flex items-center justify-between pb-3">
                <span className="p-2.5 rounded-2xl bg-emerald-50 text-emerald-600 group-hover:scale-110 transition-transform">
                  <Building2 className="w-5 h-5" />
                </span>
                <span className="text-xs font-bold text-emerald-600 opacity-0 group-hover:opacity-100 transition-opacity">
                  Voir tout →
                </span>
              </div>
              <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider">
                Baux & Maisons/Terrains
              </p>
              <h2 className="text-3xl font-black mt-1 text-slate-900">{rentalProperties.length}</h2>
            </Link>
          ) : (
            <Link
              to="/"
              className="group bg-gradient-to-br from-indigo-50 to-purple-50 rounded-3xl p-5 shadow-sm border border-indigo-100 hover:shadow-md transition-all duration-200"
            >
              <div className="flex items-center justify-between pb-3">
                <span className="p-2.5 rounded-2xl bg-white text-indigo-600 shadow-xs">
                  <Compass className="w-5 h-5" />
                </span>
                <span className="text-xs font-bold text-indigo-600">Explorer →</span>
              </div>
              <p className="text-indigo-900 text-xs font-bold uppercase tracking-wider">
                Trouver un bien
              </p>
              <p className="text-xs text-indigo-700/80 mt-1 font-medium">
                Résidences, baux et terrains disponibles
              </p>
            </Link>
          )}
        </div>

        {/* BANDEAU BOOSTERS DE PROFIL (RÉSERVÉ AUX HÔTES ET PROPRIÉTAIRES) */}
        {isHost && !isClient && (
          <div className="bg-gradient-to-r from-amber-500/10 via-orange-500/10 to-amber-500/15 border border-amber-300/80 rounded-3xl p-5 sm:p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-5 shadow-xs">
            <div className="flex items-start sm:items-center gap-4">
              <div className="w-13 h-13 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 text-slate-950 flex items-center justify-center font-black shadow-md shadow-amber-500/20 shrink-0">
                <Rocket className="w-6 h-6 text-slate-950" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-black uppercase tracking-wider text-amber-900 bg-amber-100 px-2.5 py-0.5 rounded-lg border border-amber-300">
                    Boosters Inclus
                  </span>
                  <span className="text-xs font-black text-slate-900 bg-white/90 px-2.5 py-0.5 rounded-lg border border-amber-200 shadow-2xs">
                    {boostCredits} crédit{boostCredits > 1 ? 's' : ''} disponible{boostCredits > 1 ? 's' : ''}
                  </span>
                  {boostCredits > 0 ? (
                    <span className="text-[11px] font-bold text-emerald-700 bg-emerald-100/90 px-2 py-0.5 rounded-md border border-emerald-300">
                      Prêt à activer (7 jours)
                    </span>
                  ) : (
                    <span className="text-[11px] font-medium text-slate-500">
                      Inclus avec les packs
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-600 mt-1 max-w-xl">
                  {boostCredits > 0
                    ? "Activez vos crédits booster offerts pour propulser directement l'une de vos annonces (résidence meublée ou bail/location) en tête de recherche pendant 7 jours."
                    : "Propulsez vos annonces en tête des résultats de recherche pendant 7 jours grâce aux crédits booster inclus à l'achat de vos packs d'abonnement."}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
              {boostCredits > 0 ? (
                <button
                  type="button"
                  onClick={handleOpenBoostSelector}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs shadow-md shadow-amber-500/20 transition hover:scale-105 cursor-pointer"
                >
                  <Zap className="w-4 h-4 fill-slate-950" />
                  <span>Booster une annonce ({boostCredits})</span>
                </button>
              ) : (
                <Link
                  to="/subscriptions"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-sm transition hover:scale-105"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>Découvrir les packs</span>
                </Link>
              )}

              <Link
                to="/myprops"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white hover:bg-slate-100 text-slate-700 font-bold text-xs border border-slate-200 transition"
              >
                <span>Mes annonces</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* 3. SECTION RÉSERVATIONS RÉCENTES                          */}
        {/* ========================================================= */}
        <section className="bg-white rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-100 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
                <Calendar className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-black text-slate-900">
                  {isHost ? 'Réservations récentes reçues' : 'Mes réservations récentes'}
                </h2>
                <p className="text-xs text-slate-500 font-medium">
                  {isHost
                    ? 'Suivi des réservations confirmées de vos voyageurs'
                    : 'Vos séjours confirmés et détails de vos hébergements'}
                </p>
              </div>
            </div>

            <Link
              to={isHost ? '/host-bookings' : '/my-bookings'}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:text-indigo-800 transition"
            >
              <span>Voir toutes les réservations</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {bookingLoading && (
            <div className="py-8 text-center text-xs text-slate-500 font-medium">
              Chargement des réservations...
            </div>
          )}

          {bookingError && (
            <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-rose-700 text-xs font-semibold">
              ⚠️ {bookingError}
            </div>
          )}

          {!bookingLoading && !bookingError && bookings.length === 0 && (
            <div className="text-center py-12 px-4 rounded-2xl bg-slate-50/60 border border-dashed border-slate-200">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto text-xl mb-3">
                📅
              </div>
              <h3 className="text-sm font-bold text-slate-700">Aucune réservation pour le moment</h3>
              <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                {isHost
                  ? 'Vos futures réservations apparaîtront ici dès confirmation par vos clients.'
                  : 'Réservez votre première résidence meublée sans faux formulaire de paiement.'}
              </p>
              {!isHost && (
                <Link
                  to="/"
                  className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-sm transition"
                >
                  <span>Découvrir les résidences</span>
                  <span>→</span>
                </Link>
              )}
            </div>
          )}

          {/* Grille des réservations récentes */}
          {!bookingLoading && bookings.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {bookings.slice(0, 4).map((booking) => {
                const statusBadge = getBookingStatusBadge(booking.status);
                const propertyTitle = booking.property?.title || 'Résidence de vacances';
                const clientName = booking.client
                  ? `${booking.client.first_name || ''} ${booking.client.last_name || ''}`.trim()
                  : null;

                return (
                  <div
                    key={booking.id}
                    className="p-4 sm:p-5 rounded-2xl border border-slate-200/90 bg-white hover:border-slate-300 hover:shadow-xs transition space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h4 className="font-extrabold text-sm text-slate-900 truncate">
                          {propertyTitle}
                        </h4>
                        {booking.property?.city && (
                          <p className="text-xs text-slate-400 truncate">
                            📍 {booking.property.city}
                          </p>
                        )}
                      </div>
                      <span
                        className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border shrink-0 ${statusBadge.className}`}
                      >
                        {statusBadge.label}
                      </span>
                    </div>

                    {/* Voyageur (si vue hôte) */}
                    {clientName && (
                      <div className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-100 flex items-center justify-between">
                        <span className="text-slate-400 font-medium">Voyageur :</span>
                        <span className="font-bold text-slate-800 truncate ml-2">
                          {clientName}
                        </span>
                      </div>
                    )}

                    {/* Motif d'annulation si annulée */}
                    {booking.status === 'cancelled' && booking.cancellation_reason && (
                      <div className="text-[11px] bg-rose-50 border border-rose-200/80 p-2 rounded-xl text-rose-800">
                        <span className="font-bold block text-[10px] text-rose-900">Motif d'annulation :</span>
                        <p className="italic leading-snug">« {booking.cancellation_reason} »</p>
                      </div>
                    )}

                    <div className="text-xs space-y-1.5 pt-1 border-t border-slate-100">
                      <div className="flex justify-between text-slate-500">
                        <span>Période :</span>
                        <span className="font-semibold text-slate-700">
                          {formatDateFR(booking.check_in)} ➔ {formatDateFR(booking.check_out)} (
                          {booking.nights} nuit{booking.nights > 1 ? 's' : ''})
                        </span>
                      </div>
                      <div className="flex justify-between items-baseline pt-1">
                        <span className="text-slate-500">Total :</span>
                        <span className="font-extrabold text-indigo-700 text-sm">
                          {Number(booking.total_price || 0).toLocaleString('fr-FR')} FCFA
                        </span>
                      </div>
                    </div>

                    <div className="pt-2 flex items-center justify-between text-[11px] text-slate-400 border-t border-slate-100">
                      <span className="font-mono">
                        Réf: {booking.payment_reference || booking.reference || 'TXN-CONFIRMED'}
                      </span>
                      <Link
                        to={isHost ? '/host-bookings' : '/my-bookings'}
                        className="font-bold text-indigo-600 hover:underline"
                      >
                        Détails →
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* ========================================================= */}
        {/* 4. SECTION GESTION DU PATRIMOINE (POUR LES HÔTES)         */}
        {/* ========================================================= */}
        {isHost && (
          <section className="bg-white rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-100 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center font-bold">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg sm:text-xl font-black text-slate-900">
                    Mon parc immobilier
                  </h2>
                  <p className="text-xs text-slate-500 font-medium">
                    Gérez vos résidences, baux de longue durée et terrains en vente
                  </p>
                </div>
              </div>

              <Link
                to="/addproperty"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-rose-500 hover:bg-rose-600 text-white rounded-xl text-xs font-bold shadow-md shadow-rose-500/20 transition cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Publier un nouveau bien</span>
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Link
                to="/myprops"
                className="p-5 rounded-2xl border border-slate-200/90 hover:border-rose-300 hover:shadow-xs transition bg-slate-50/50 flex items-center justify-between"
              >
                <div>
                  <h3 className="font-bold text-slate-800 text-sm">Résidences meublées</h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {properties.length} bien{properties.length > 1 ? 's' : ''} actif
                    {properties.length > 1 ? 's' : ''}
                  </p>
                </div>
                <span className="text-rose-600 font-bold text-xs">Gérer & Booster →</span>
              </Link>

              <Link
                to="/meslogements"
                className="p-5 rounded-2xl border border-slate-200/90 hover:border-emerald-300 hover:shadow-xs transition bg-slate-50/50 flex items-center justify-between"
              >
                <div>
                  <h3 className="font-bold text-slate-800 text-sm">Locations & Ventes</h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {rentalProperties.length} logement{rentalProperties.length > 1 ? 's' : ''}
                  </p>
                </div>
                <span className="text-emerald-600 font-bold text-xs">Gérer & Booster →</span>
              </Link>

              <Link
                to="/dashboard"
                className="p-5 rounded-2xl border border-amber-200 hover:border-amber-400 hover:shadow-xs transition bg-gradient-to-br from-amber-50/60 to-orange-50/40 flex items-center justify-between"
              >
                <div>
                  <h3 className="font-bold text-amber-900 text-sm flex items-center gap-1.5">
                    <span>⚡</span> Annonces à la Une
                  </h3>
                  <p className="text-xs text-amber-700/80 mt-0.5">
                    Booster et propulser vos biens
                  </p>
                </div>
                <span className="text-amber-600 font-bold text-xs">Tableau de bord →</span>
              </Link>
            </div>
          </section>
        )}

        {/* ========================================================= */}
        {/* 5. SECTION FAVORIS                                        */}
        {/* ========================================================= */}
        <section className="bg-white rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-100 space-y-6">
          {/* Entête avec filtres de catégorie */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-100 gap-4 mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center font-bold shadow-sm border border-rose-100">
                <Heart className="w-5 h-5 fill-rose-500" />
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-black text-slate-900">
                  Logements favoris
                </h2>
                <p className="text-xs text-slate-500 font-medium">
                  {favorites.length} bien{favorites.length > 1 ? 's' : ''} sauvegardé{favorites.length > 1 ? 's' : ''}
                </p>
              </div>
            </div>

            {/* Filtres de catégorie si plusieurs favoris */}
            {favorites.length > 1 && (
              <div className="flex items-center gap-1.5 bg-slate-100/80 p-1 rounded-2xl self-start sm:self-auto">
                <button
                  type="button"
                  onClick={() => setFavoriteFilter('all')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    favoriteFilter === 'all'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Tous ({favorites.length})
                </button>
                <button
                  type="button"
                  onClick={() => setFavoriteFilter('properties')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    favoriteFilter === 'properties'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Résidences & Ventes
                </button>
                <button
                  type="button"
                  onClick={() => setFavoriteFilter('rentals')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    favoriteFilter === 'rentals'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Locations
                </button>
              </div>
            )}
          </div>

          {favorites.length === 0 ? (
            <div className="text-center py-12 px-4 rounded-2xl bg-[#FDFBF7] border border-dashed border-[#E5C78B]/40">
              <div className="w-14 h-14 mx-auto mb-3 rounded-full bg-rose-50 flex items-center justify-center text-rose-500">
                <Heart className="w-7 h-7 fill-rose-500" />
              </div>
              <h3 className="text-base font-bold text-slate-800">Aucun favori enregistré</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                Ajoutez des logements en favoris depuis les annonces pour les retrouver rapidement ici et comparer leurs disponibilités.
              </p>
              <Link
                to="/"
                className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 bg-[#123C32] hover:bg-[#0e2f27] text-[#E5C78B] rounded-xl text-xs font-extrabold transition shadow-md"
              >
                <span>Explorer les annonces IMOYA</span>
                <span>→</span>
              </Link>
            </div>
          ) : (
            (() => {
              const filteredFavorites = favorites.filter((property) => {
                const isRental = Boolean(
                  property.is_rental === true ||
                  property.rental_property_id ||
                  property.financials?.total_upfront !== undefined
                );
                if (favoriteFilter === 'rentals') return isRental;
                if (favoriteFilter === 'properties') return !isRental;
                return true;
              });

              if (filteredFavorites.length === 0) {
                return (
                  <div className="text-center py-10 px-4 rounded-2xl bg-slate-50 border border-slate-100">
                    <p className="text-xs font-medium text-slate-500">
                      Aucun bien dans cette catégorie pour le moment.
                    </p>
                    <button
                      type="button"
                      onClick={() => setFavoriteFilter('all')}
                      className="mt-3 text-xs font-bold text-[#123C32] underline"
                    >
                      Afficher tous les favoris
                    </button>
                  </div>
                );
              }

              return (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredFavorites.map((property) => {
                    const isRental = Boolean(
                      property.is_rental === true ||
                      property.rental_property_id ||
                      property.financials?.total_upfront !== undefined
                    );
                    const itemKey = property.favorite_id || property.id || property.property_id || property.rental_property_id;
                    return (
                      <PropertyCard key={itemKey} property={property} isRental={isRental} />
                    );
                  })}
                </div>
              );
            })()
          )}
        </section>

        {/* ========================================================= */}
        {/* 5b. ASSISTANCE, INFORMATIONS & MENTIONS LÉGALES (MOBILE)  */}
        {/* ========================================================= */}
        <section className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-sm space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#123C32] text-[#E5C78B] flex items-center justify-center shadow-xs">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  Assistance & Informations IMOYA
                </h2>
                <p className="text-xs text-slate-500">
                  Centre d'aide, garanties et mentions légales
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Link
              to="/comment-fonctionne"
              className="flex items-center justify-between p-4 rounded-2xl bg-[#F8F6F0]/70 hover:bg-[#F8F6F0] border border-[#E7E8E3] transition group"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#123C32]/10 text-[#123C32] flex items-center justify-center">
                  <HelpCircle className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs sm:text-sm font-bold text-slate-900">
                    Comment ça marche
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Guide voyageur & propriétaire
                  </p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-[#123C32] transition" />
            </Link>

            <Link
              to="/a-propos"
              className="flex items-center justify-between p-4 rounded-2xl bg-[#F8F6F0]/70 hover:bg-[#F8F6F0] border border-[#E7E8E3] transition group"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#123C32]/10 text-[#123C32] flex items-center justify-center">
                  <UserCheck className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs sm:text-sm font-bold text-slate-900">
                    À propos d'IMOYA
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Parcours du fondateur & vision
                  </p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-[#123C32] transition" />
            </Link>

            <a
              href="mailto:support@imoya.ci"
              className="flex items-center justify-between p-4 rounded-2xl bg-[#F8F6F0]/70 hover:bg-[#F8F6F0] border border-[#E7E8E3] transition group"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#123C32]/10 text-[#123C32] flex items-center justify-center">
                  <MessageSquareWarning className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs sm:text-sm font-bold text-slate-900">
                    Contacter le support
                  </p>
                  <p className="text-[11px] text-slate-500">
                    support@imoya.ci
                  </p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-[#123C32] transition" />
            </a>

            <Link
              to="/subscriptions"
              className="flex items-center justify-between p-4 rounded-2xl bg-[#F8F6F0]/70 hover:bg-[#F8F6F0] border border-[#E7E8E3] transition group"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#E5C78B]/30 text-[#123C32] flex items-center justify-center">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs sm:text-sm font-bold text-slate-900">
                    Tarifs & Forfaits Hôtes
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Offres de publication & boosts
                  </p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-[#123C32] transition" />
            </Link>

            <Link
              to="/terms"
              className="flex items-center justify-between p-4 rounded-2xl bg-[#F8F6F0]/70 hover:bg-[#F8F6F0] border border-[#E7E8E3] transition group"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
                  <BookOpen className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs sm:text-sm font-bold text-slate-900">
                    Conditions Générales
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Garanties, réservations & règles
                  </p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-[#123C32] transition" />
            </Link>

            <Link
              to="/privacy"
              className="flex items-center justify-between p-4 rounded-2xl bg-[#F8F6F0]/70 hover:bg-[#F8F6F0] border border-[#E7E8E3] transition group"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
                  <Lock className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs sm:text-sm font-bold text-slate-900">
                    Politique de Confidentialité
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Protection de vos données
                  </p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-[#123C32] transition" />
            </Link>
          </div>

          <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-400">
            <span>© {new Date().getFullYear()} IMOYA · Plateforme immobilière certifiée</span>
            <span className="text-[#123C32] font-bold">🇨🇮 Abidjan · Côte d'Ivoire</span>
          </div>
        </section>
      </div>

      {/* ========================================================= */}
      {/* 6. MODALES D'ÉDITION & D'HISTORIQUE DE VERSION            */}
      {/* ========================================================= */}
      <EditProfileModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
      />

      <VersionHistoryModal
        isOpen={isHistoryModalOpen}
        onClose={() => setIsHistoryModalOpen(false)}
        title="Historique des versions de mon profil"
        historyEndpoint="/auth/me/history"
      />

      {/* Modale de sélection d'une propriété à booster */}
      {isHost && isPropertyPickerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-xl overflow-hidden flex flex-col max-h-[85vh] border border-slate-100">
            <div className="flex items-center justify-between p-6 border-b border-slate-100 bg-slate-50/50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center shadow-sm">
                  <Zap className="w-5 h-5 fill-slate-950" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-black text-slate-900">
                    Sélectionner un bien à booster
                  </h3>
                  <p className="text-xs text-slate-500">
                    Solde : <strong className="text-amber-600 font-bold">{boostCredits} crédit{boostCredits > 1 ? 's' : ''}</strong> (1 crédit = 7 jours)
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsPropertyPickerOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-2 rounded-xl hover:bg-slate-100 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-3 divide-y divide-slate-100">
              {allUserProperties.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-sm text-slate-500">Aucune annonce trouvée sur votre compte.</p>
                  <Link
                    to="/addproperty"
                    className="mt-3 inline-block bg-rose-500 text-white font-bold text-xs px-4 py-2 rounded-xl"
                  >
                    Créer une annonce
                  </Link>
                </div>
              ) : (
                allUserProperties.map((prop) => {
                  const title = prop.title || 'Annonce sans titre';
                  const city = prop.city || prop.location || 'Localisation non renseignée';
                  const isBoosted = Boolean(prop.is_boosted);
                  const isRental = prop._listingType === 'rental';
                  const imageSrc =
                    (Array.isArray(prop.images) && prop.images[0]) ||
                    (Array.isArray(prop.photos) && prop.photos[0]) ||
                    (typeof prop.cover_image === 'string' && prop.cover_image) ||
                    null;

                  return (
                    <div
                      key={`${prop._listingType}-${prop.id}`}
                      className="pt-3 first:pt-0 flex items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-14 h-14 rounded-2xl bg-slate-100 overflow-hidden shrink-0 border border-slate-200/80 flex items-center justify-center">
                          {imageSrc ? (
                            <img
                              src={imageSrc}
                              alt={title}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <span className="text-xl">{isRental ? '🏢' : '🏡'}</span>
                          )}
                        </div>
                        <div className="min-w-0">
                          <h4 className="text-sm font-extrabold text-slate-900 truncate">
                            {title}
                          </h4>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-[11px] text-slate-500 truncate">
                              📍 {city}
                            </span>
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                              {isRental ? 'Bail / Location' : 'Résidence'}
                            </span>
                          </div>
                          {isBoosted && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200 mt-1">
                              <Zap className="w-2.5 h-2.5 fill-amber-600" />
                              Boost actif
                            </span>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setSelectedPropertyToBoost(prop);
                          setIsPropertyPickerOpen(false);
                          setIsBoostModalOpen(true);
                        }}
                        className={`shrink-0 px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                          isBoosted
                            ? 'bg-slate-100 hover:bg-amber-50 text-slate-700 hover:text-amber-800 border border-slate-200 hover:border-amber-300'
                            : 'bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold shadow-sm hover:scale-105'
                        }`}
                      >
                        <Zap className="w-3.5 h-3.5 fill-current" />
                        <span>{isBoosted ? 'Prolonger' : 'Booster'}</span>
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* BoostModal */}
      {isHost && selectedPropertyToBoost && (
        <BoostModal
          isOpen={isBoostModalOpen}
          onClose={() => {
            setIsBoostModalOpen(false);
            setSelectedPropertyToBoost(null);
          }}
          property={selectedPropertyToBoost}
          userCredits={boostCredits}
          onBoostSuccess={handleBoostSuccess}
        />
      )}
    </div>
  );
}
