// src/pages/Profile.jsx
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import {
  Pencil,
  LogOut,
  Calendar,
  Clock,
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
  ExternalLink,
  Bell,
  LayoutGrid,
  FileText,
  MapPin,
  AlertTriangle,
} from 'lucide-react';

import { logoutUser, fetchMe } from '../features/auth/authSlice';
import { FetchFavorites } from '../features/favorites/favoriteSlice';
import { fetchMyProperties } from '../features/properties/myPropertiesSlice';
import { fetchMyRentalProperties } from '../features/properties/myRentalPropertiesSlice';
import PropertyCard from '../components/property/PropertyCard';
import EditProfileModal from '../components/profile/EditProfileModal';
import BoostModal from '../components/property/BoostModal';
import { useFeatureFlags } from '../hooks/useFeatureFlags';
import api from '../services/api';

// Générateur d'initiales pour l'avatar par défaut
const getInitials = (firstName, lastName, companyName = '') => {
  if (companyName && companyName.trim()) {
    return companyName.trim().slice(0, 2).toUpperCase();
  }
  const first = firstName ? firstName.trim().charAt(0) : '';
  const last = lastName ? lastName.trim().charAt(0) : '';
  return `${first}${last}`.toUpperCase() || 'IM';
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

// Calcul du temps restant avant expiration d'un forfait
const getSubscriptionRemainingInfo = (expiresAtStr, nowMs = Date.now()) => {
  if (!expiresAtStr) {
    return {
      hasExpiry: false,
      expired: false,
      label: 'Sans date d’expiration',
      shortLabel: 'Illimité',
      urgency: 'neutral',
      daysLeft: null,
    };
  }

  // Normalisation ISO (si date naive UTC sans 'Z', on la traite en UTC)
  const normalized =
    typeof expiresAtStr === 'string' && !/[zZ]|[+-]\d{2}:\d{2}$/.test(expiresAtStr)
      ? `${expiresAtStr}Z`
      : expiresAtStr;
  const expiryTime = new Date(normalized).getTime();
  if (Number.isNaN(expiryTime)) {
    return {
      hasExpiry: false,
      expired: false,
      label: 'Date inconnue',
      shortLabel: 'N/A',
      urgency: 'neutral',
      daysLeft: null,
    };
  }

  const diffMs = expiryTime - nowMs;
  if (diffMs <= 0) {
    return {
      hasExpiry: true,
      expired: true,
      label: 'Forfait expiré',
      shortLabel: 'Expiré',
      urgency: 'danger',
      daysLeft: 0,
    };
  }

  const totalMinutes = Math.floor(diffMs / 60000);
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;

  let label = '';
  let shortLabel = '';
  if (days >= 1) {
    const dUnit = days > 1 ? 'jours' : 'jour';
    label = hours > 0 ? `${days} ${dUnit} ${hours} h` : `${days} ${dUnit}`;
    shortLabel = `${days} j restant${days > 1 ? 's' : ''}`;
  } else if (hours >= 1) {
    label = minutes > 0 ? `${hours} h ${minutes} min` : `${hours} h`;
    shortLabel = `${hours} h restantes`;
  } else {
    label = minutes > 0 ? `${minutes} min` : "Moins d'1 min";
    shortLabel = label;
  }

  return {
    hasExpiry: true,
    expired: false,
    label,
    shortLabel,
    urgency: days <= 5 ? 'warning' : 'ok',
    daysLeft: days,
  };
};

// Libellé du forfait actif à partir du code ou du nom
const getPlanDisplayName = (quotaInfo, user) => {
  if (quotaInfo?.plan?.name) return quotaInfo.plan.name;
  if (user?.subscription?.plan?.name) return user.subscription.plan.name;
  const code = (
    quotaInfo?.plan?.code ||
    quotaInfo?.plan_type ||
    user?.plan_type ||
    user?.subscription?.plan?.code ||
    'free'
  ).toLowerCase();
  const labels = {
    free: 'Plan Gratuit',
    starter: 'Forfait Starter',
    pro: 'Forfait Pro',
    enterprise: 'Forfait Entreprise',
  };
  return labels[code] || `Forfait ${code}`;
};

// Libellé convivial selon le rôle utilisateur
const getRoleLabel = (role) => {
  switch (role) {
    case 'client':
      return 'Client/Locataire';
    case 'agency':
      return 'Agence Immobilière';
    case 'real_estate_company':
      return 'Société Immobilière';
    case 'individual_host':
      return 'Hôte Particulier';
    case 'residence_owner':
    case 'host':
      return 'Propriétaire Résidence';
    case 'rental_owner':
      return 'Bailleur & Propriétaire';
    case 'seller':
      return 'Vendeur & Lotisseur';
    case 'admin':
      return 'Administrateur IMOYA';
    default:
      return 'Membre Certifié IMOYA';
  }
};

// Badge de statut pour les réservations
const getBookingStatusBadge = (status) => {
  switch (status) {
    case 'confirmed':
      return {
        label: 'Confirmée',
        className: 'bg-emerald-50 text-emerald-800 border-emerald-200',
      };
    case 'checked_in':
      return {
        label: 'En séjour',
        className: 'bg-[#123C32]/10 text-[#123C32] border-[#123C32]/25',
      };
    case 'completed':
      return {
        label: 'Terminée',
        className: 'bg-slate-100 text-slate-700 border-slate-200',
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
        className: 'bg-[#E5C78B]/25 text-[#123C32] border-[#E5C78B]',
      };
  }
};

export default function Profile() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { monetizationEnabled } = useFeatureFlags();

  const { user } = useSelector((state) => state.auth);
  const { properties = [] } = useSelector((state) => state.myProperties);
  const { rentalProperties = [] } = useSelector((state) => state.myRentalProperties);
  const { favorites = [] } = useSelector((state) => state.favorites);
  const { unreadCount = 0 } = useSelector((state) => state.notifications || {});

  // État local
  const [imageError, setImageError] = useState(false);
  const [bookings, setBookings] = useState([]);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingError, setBookingError] = useState('');
  const [visitsCount, setVisitsCount] = useState(0);
  const [quotaInfo, setQuotaInfo] = useState(null);
  const [boostCredits, setBoostCredits] = useState(user?.boost_credits ?? 0);
  const [nowTick, setNowTick] = useState(() => Date.now());
  const [favoriteFilter, setFavoriteFilter] = useState('all'); // 'all' | 'properties' | 'rentals'
  const [activeSection, setActiveSection] = useState('overview'); // 'overview' | 'bookings' | 'portfolio' | 'favorites' | 'support'

  // Modales
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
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
      api
        .get('/subscriptions/current')
        .then(({ data }) => {
          setQuotaInfo(data);
          if (data?.boost_credits !== undefined || data?.credits !== undefined) {
            setBoostCredits(data?.boost_credits ?? data?.credits ?? user?.boost_credits ?? 0);
          }
        })
        .catch(() => setQuotaInfo(null));

      api
        .get('/user/boost-credits')
        .then(({ data }) => setBoostCredits(data?.credits ?? data?.boost_credits ?? 0))
        .catch(() => setBoostCredits(user?.boost_credits ?? 0));
    }
  }, [user?.id, isHost]);

  // Mise à jour du compte à rebours d'expiration du forfait chaque minute
  useEffect(() => {
    if (!isHost) return undefined;
    const timer = setInterval(() => setNowTick(Date.now()), 60000);
    return () => clearInterval(timer);
  }, [isHost]);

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
      <div className="min-h-screen flex items-center justify-center bg-[#F8F6F0] p-4">
        <div className="bg-white p-10 rounded-3xl shadow-xl text-center max-w-md w-full border border-[#E7E8E3]">
          <div className="w-16 h-16 rounded-2xl bg-[#123C32]/10 text-[#123C32] flex items-center justify-center mx-auto mb-4">
            <Lock className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-black text-slate-900 mb-2">Session expirée</h1>
          <p className="text-slate-500 mb-6 text-sm">
            Veuillez vous reconnecter pour accéder à votre espace personnel IMOYA.
          </p>
          <Link
            to="/login"
            className="inline-block bg-[#123C32] hover:bg-[#28665A] text-[#E5C78B] font-extrabold px-6 py-3 rounded-2xl transition shadow-md text-sm"
          >
            Se connecter
          </Link>
        </div>
      </div>
    );
  }

  const displayName =
    user.company_name && user.company_name.trim()
      ? user.company_name
      : `${user.first_name || ''} ${user.last_name || ''}`.trim() || 'Utilisateur IMOYA';

  const memberSince = user.created_at
    ? new Date(user.created_at).toLocaleDateString('fr-FR', {
        month: 'long',
        year: 'numeric',
      })
    : null;

  const publicProfileUrl = `/hosts/${user.entity_id || user.id}`;

  const navTabs = [
    { id: 'overview', label: "Vue d'ensemble", icon: LayoutGrid },
    {
      id: 'bookings',
      label: isHost ? `Réservations (${bookings.length})` : `Mes Séjours (${bookings.length})`,
      icon: Calendar,
    },
    ...(isHost
      ? [
          {
            id: 'portfolio',
            label: `Mon Parc (${allUserProperties.length})`,
            icon: Building2,
          },
        ]
      : []),
    { id: 'favorites', label: `Favoris (${favorites.length})`, icon: Heart },
    { id: 'support', label: 'Aide & Infos', icon: ShieldCheck },
  ];

  const showBookingsSection = activeSection === 'overview' || activeSection === 'bookings';
  const showPortfolioSection =
    isHost && (activeSection === 'overview' || activeSection === 'portfolio');
  const showFavoritesSection = activeSection === 'overview' || activeSection === 'favorites';
  const showSupportSection = activeSection === 'overview' || activeSection === 'support';

  return (
    <div className="min-h-screen bg-[#F8F6F0] py-6 sm:py-8 px-4 sm:px-6 lg:px-8 pb-28">
      <div className="max-w-6xl mx-auto space-y-6 sm:space-y-8">
        {/* ========================================================= */}
        {/* 1. CARTE PROFIL PRINCIPALE (CHARTE IMOYA #123C32 / #E5C78B) */}
        {/* ========================================================= */}
        <div className="bg-white rounded-3xl shadow-md border border-[#E7E8E3] overflow-hidden">
          {/* Bannière architecturale IMOYA */}
          <div className="h-36 sm:h-44 bg-gradient-to-r from-[#123C32] via-[#184d40] to-[#28665A] relative overflow-hidden px-6 sm:px-8 pt-5 flex items-start justify-between">
            <div className="absolute -right-12 -bottom-16 w-72 h-72 rounded-full bg-[#E5C78B]/15 blur-2xl pointer-events-none" />
            <div className="absolute left-1/3 -top-12 w-52 h-52 rounded-full bg-white/5 blur-xl pointer-events-none" />

            {/* Badge supérieur d'espace personnel */}
            <div className="relative z-10 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-xs border border-white/15 text-[#E5C78B] text-xs font-extrabold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Espace Personnel IMOYA</span>
            </div>

            {/* Raccourci Alertes & Notifications + Déconnexion rapide mobile */}
            <div className="relative z-10 flex items-center gap-2">
              <Link
                to="/notifications"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white text-xs font-bold transition"
              >
                <Bell className="w-3.5 h-3.5 text-[#E5C78B]" />
                <span className="hidden sm:inline">Alertes</span>
                {unreadCount > 0 && (
                  <span className="px-1.5 py-0.2 rounded-full text-[10px] font-black bg-[#E5C78B] text-[#123C32]">
                    {unreadCount}
                  </span>
                )}
              </Link>

              {isHost && (
                <Link
                  to={publicProfileUrl}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#E5C78B] hover:brightness-105 text-[#123C32] text-xs font-extrabold shadow-xs transition"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Voir ma vitrine publique</span>
                </Link>
              )}
            </div>
          </div>

          <div className="px-6 sm:px-8 pb-7 relative">
            {/* AVATAR SUPERPOSÉ AVEC BOUTON D'ÉDITION */}
            <div className="relative -mt-14 sm:-mt-16 mb-4 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="relative inline-block self-start">
                <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl border-4 border-white overflow-hidden bg-[#123C32] shadow-xl flex items-center justify-center select-none ring-2 ring-[#E5C78B]/60">
                  {user.avatar && !imageError ? (
                    <img
                      src={user.avatar}
                      alt={displayName}
                      className="w-full h-full object-cover"
                      onError={() => setImageError(true)}
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-[#123C32] to-[#28665A] text-[#E5C78B] flex items-center justify-center text-2xl sm:text-3xl font-black tracking-wider">
                      {getInitials(user.first_name, user.last_name, user.company_name)}
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(true)}
                  title="Modifier mes informations"
                  className="absolute -bottom-1 -right-1 w-8 h-8 rounded-xl bg-[#E5C78B] hover:brightness-105 text-[#123C32] border-2 border-white shadow-md flex items-center justify-center transition cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* BARRE D'ACTIONS DU PROFIL */}
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(true)}
                  className="bg-[#123C32] hover:bg-[#28665A] text-[#E5C78B] px-4 py-2.5 rounded-2xl font-extrabold text-xs sm:text-sm transition flex items-center gap-2 shadow-xs cursor-pointer"
                >
                  <Pencil className="w-4 h-4" />
                  <span>Modifier mon profil</span>
                </button>

                {monetizationEnabled && isHost && (
                  <Link
                    to="/subscriptions"
                    className="bg-[#F8F6F0] hover:bg-[#E5C78B]/25 text-[#123C32] border border-[#123C32]/20 px-4 py-2.5 rounded-2xl font-extrabold text-xs sm:text-sm transition flex items-center gap-2"
                  >
                    <Sparkles className="w-4 h-4 text-[#28665A]" />
                    <span>Mon Forfait & Quota</span>
                  </Link>
                )}

                <button
                  type="button"
                  onClick={handleLogout}
                  className="bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 px-3.5 py-2.5 rounded-2xl font-bold text-xs sm:text-sm transition flex items-center gap-1.5 cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Déconnexion</span>
                </button>
              </div>
            </div>

            {/* IDENTITÉ & COORDONNÉES */}
            <div className="space-y-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                    {user.first_name} {user.last_name}
                  </h1>

                  {/* Badge Rôle */}
                  <span className="inline-flex items-center gap-1 text-xs font-extrabold px-3 py-1 rounded-full bg-[#123C32]/10 text-[#123C32] border border-[#123C32]/20">
                    <UserCheck className="w-3.5 h-3.5" />
                    <span>{getRoleLabel(role)}</span>
                  </span>

                  {/* Badge Vérifié */}
                  <span className="inline-flex items-center gap-1 text-xs font-extrabold text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{user.is_verified ? 'Identité vérifiée' : 'Compte actif'}</span>
                  </span>

                  {/* Badge Forfait Hôte & Temps restant */}
                  {isHost && (() => {
                    const pCode = (
                      quotaInfo?.plan?.code ||
                      quotaInfo?.plan_type ||
                      user?.plan_type ||
                      user?.subscription?.plan?.code ||
                      'free'
                    ).toLowerCase();
                    const pName = getPlanDisplayName(quotaInfo, user);
                    const expiresAt =
                      quotaInfo?.plan_expires_at ||
                      quotaInfo?.subscription?.expires_at ||
                      user?.plan_expires_at ||
                      user?.subscription?.expires_at ||
                      null;
                    const remaining = getSubscriptionRemainingInfo(expiresAt, nowTick);

                    const badgeStyle =
                      pCode === 'pro' || pCode === 'enterprise'
                        ? 'bg-[#123C32] text-[#E5C78B]'
                        : pCode === 'starter'
                        ? 'bg-[#E5C78B]/30 text-[#123C32] border border-[#E5C78B]'
                        : 'bg-slate-100 text-slate-700 border border-slate-200';

                    return (
                      <>
                        <span className={`inline-flex items-center text-xs font-extrabold px-3 py-1 rounded-full ${badgeStyle}`}>
                          {pCode === 'pro' || pCode === 'enterprise' ? (
                            <ShieldCheck className="w-3.5 h-3.5 mr-1" />
                          ) : (
                            <Sparkles className="w-3.5 h-3.5 mr-1" />
                          )}
                          {pName}
                        </span>
                        {remaining.hasExpiry && (
                          <span
                            className={`inline-flex items-center gap-1 text-xs font-extrabold px-3 py-1 rounded-full border ${
                              remaining.expired
                                ? 'bg-rose-50 text-rose-700 border-rose-200'
                                : remaining.urgency === 'warning'
                                ? 'bg-amber-50 text-amber-800 border-amber-200'
                                : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            }`}
                          >
                            <Clock className="w-3.5 h-3.5" />
                            <span>{remaining.shortLabel}</span>
                          </span>
                        )}
                      </>
                    );
                  })()}
                </div>

                {memberSince && (
                  <p className="text-xs text-slate-500 font-medium">
                    Membre IMOYA depuis {memberSince}
                  </p>
                )}
              </div>

              {/* GRILLE D'INFORMATIONS DE CONTACT & SOCIÉTÉ */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
                <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#F8F6F0] border border-[#E7E8E3]">
                  <div className="w-9 h-9 rounded-xl bg-[#123C32] text-[#E5C78B] flex items-center justify-center shrink-0">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[11px] text-slate-400 font-bold uppercase block">
                      Email
                    </span>
                    <span className="text-xs sm:text-sm font-bold text-slate-800 truncate block">
                      {user.email}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#F8F6F0] border border-[#E7E8E3]">
                  <div className="w-9 h-9 rounded-xl bg-[#28665A] text-white flex items-center justify-center shrink-0">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[11px] text-slate-400 font-bold uppercase block">
                      Contact WhatsApp
                    </span>
                    <span className="text-xs sm:text-sm font-bold text-slate-800 truncate block">
                      {user.phone || user.phone_number || user.company_phone || 'Non renseigné'}
                    </span>
                  </div>
                </div>

                {user.company_name ? (
                  <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#F8F6F0] border border-[#E7E8E3]">
                    <div className="w-9 h-9 rounded-xl bg-[#123C32] text-[#E5C78B] flex items-center justify-center shrink-0">
                      <Building2 className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[11px] text-slate-400 font-bold uppercase block">
                        Agence / Société
                      </span>
                      <span className="text-xs sm:text-sm font-bold text-slate-800 truncate block">
                        {user.company_name}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#F8F6F0] border border-[#E7E8E3]">
                    <div className="w-9 h-9 rounded-xl bg-[#123C32]/10 text-[#123C32] flex items-center justify-center shrink-0">
                      <ShieldCheck className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[11px] text-slate-400 font-bold uppercase block">
                        Type de compte
                      </span>
                      <span className="text-xs sm:text-sm font-bold text-slate-800 truncate block">
                        {isHost ? 'Compte Propriétaire' : 'Compte Client'}
                      </span>
                    </div>
                  </div>
                )}

                {user.rccm_number ? (
                  <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#F8F6F0] border border-[#E7E8E3]">
                    <div className="w-9 h-9 rounded-xl bg-[#E5C78B]/30 text-[#123C32] flex items-center justify-center shrink-0">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[11px] text-slate-400 font-bold uppercase block">
                        N° RCCM
                      </span>
                      <span className="text-xs sm:text-sm font-bold text-slate-800 truncate block">
                        {user.rccm_number}
                      </span>
                    </div>
                  </div>
                ) : user.company_address ? (
                  <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#F8F6F0] border border-[#E7E8E3]">
                    <div className="w-9 h-9 rounded-xl bg-[#E5C78B]/30 text-[#123C32] flex items-center justify-center shrink-0">
                      <MapPin className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[11px] text-slate-400 font-bold uppercase block">
                        Adresse
                      </span>
                      <span className="text-xs sm:text-sm font-bold text-slate-800 truncate block">
                        {user.company_address}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#F8F6F0] border border-[#E7E8E3]">
                    <div className="w-9 h-9 rounded-xl bg-[#E5C78B]/30 text-[#123C32] flex items-center justify-center shrink-0">
                      <Heart className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[11px] text-slate-400 font-bold uppercase block">
                        Sélection enregistrée
                      </span>
                      <span className="text-xs sm:text-sm font-bold text-slate-800 truncate block">
                        {favorites.length} favori{favorites.length > 1 ? 's' : ''}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* ========================================================= */}
        {/* BARRE D'ONGLETS DE NAVIGATION RAPIDE                      */}
        {/* ========================================================= */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {navTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeSection === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveSection(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-extrabold whitespace-nowrap transition cursor-pointer ${
                  isActive
                    ? 'bg-[#123C32] text-[#E5C78B] shadow-md'
                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-[#E7E8E3]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* ========================================================= */}
        {/* 2. CARTES DE STATISTIQUES & ACTIONS RAPIDES               */}
        {/* ========================================================= */}
        {activeSection === 'overview' && (
          <div className="space-y-5">
            {/* CARTE FORFAIT ACTIF & COMPTE À REBOURS (HÔTES) */}
            {isHost && (() => {
              const pCode = (
                quotaInfo?.plan?.code ||
                quotaInfo?.plan_type ||
                user?.plan_type ||
                user?.subscription?.plan?.code ||
                'free'
              ).toLowerCase();
              const pName = getPlanDisplayName(quotaInfo, user);
              const expiresAt =
                quotaInfo?.plan_expires_at ||
                quotaInfo?.subscription?.expires_at ||
                user?.plan_expires_at ||
                user?.subscription?.expires_at ||
                null;
              const remaining = getSubscriptionRemainingInfo(expiresAt, nowTick);
              const activeListings = quotaInfo?.current_active_listings ?? allUserProperties.length;
              const maxListings =
                quotaInfo?.plan?.max_active_listings ??
                quotaInfo?.max_active_listings ??
                user?.max_simultaneous_listings ??
                5;

              return (
                <div className="bg-gradient-to-r from-[#0E2E26] via-[#123C32] to-[#1A4E41] text-[#F8F6F0] rounded-3xl p-5 sm:p-6 shadow-md border border-[#E5C78B]/30 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                  <div className="flex items-start gap-4 min-w-0">
                    <div className="w-12 h-12 rounded-2xl bg-[#E5C78B]/20 border border-[#E5C78B]/40 text-[#E5C78B] flex items-center justify-center shrink-0">
                      {pCode === 'pro' || pCode === 'enterprise' ? (
                        <ShieldCheck className="w-6 h-6" />
                      ) : (
                        <Sparkles className="w-6 h-6" />
                      )}
                    </div>
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#E5C78B]">
                          Forfait actif
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold ${
                            remaining.expired
                              ? 'bg-rose-500/20 text-rose-200 border border-rose-400/40'
                              : remaining.urgency === 'warning'
                              ? 'bg-amber-500/20 text-amber-200 border border-amber-400/40'
                              : 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/40'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              remaining.expired
                                ? 'bg-rose-400'
                                : remaining.urgency === 'warning'
                                ? 'bg-amber-400 animate-pulse'
                                : 'bg-emerald-400 animate-pulse'
                            }`}
                          />
                          {remaining.expired ? 'Expiré' : 'Actif'}
                        </span>
                      </div>

                      <h2 className="text-xl sm:text-2xl font-black text-white truncate">
                        {pName}
                      </h2>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-200">
                        <span>
                          Annonces actives :{' '}
                          <strong className="text-white">
                            {activeListings}
                            {maxListings < 99999 ? ` / ${maxListings}` : ''}
                          </strong>
                        </span>
                        <span>•</span>
                        <span>
                          Crédits Boost : <strong className="text-[#E5C78B]">{boostCredits}</strong>
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Bloc Temps restant avant expiration + CTA */}
                  <div className="flex flex-col sm:flex-row sm:items-center gap-3 lg:shrink-0">
                    <div
                      className={`rounded-2xl px-4 py-3 border ${
                        remaining.expired
                          ? 'bg-rose-950/60 border-rose-400/40'
                          : remaining.urgency === 'warning'
                          ? 'bg-amber-950/50 border-amber-400/40'
                          : 'bg-white/10 border-white/15'
                      }`}
                    >
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-200 flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-[#E5C78B]" />
                        <span>Temps restant</span>
                      </p>
                      <p className="text-base sm:text-lg font-black text-white mt-0.5">
                        {remaining.label}
                      </p>
                      {remaining.hasExpiry && (
                        <p className="text-[11px] text-slate-300 mt-0.5">
                          {remaining.expired ? 'Expiré le' : 'Expire le'} {formatDateFR(expiresAt)}
                        </p>
                      )}
                    </div>

                    {monetizationEnabled && (
                      <Link
                        to="/subscriptions"
                        className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-[#E5C78B] hover:bg-[#d9b873] text-[#0E2E26] font-extrabold text-xs sm:text-sm transition shadow-sm whitespace-nowrap"
                      >
                        <span>
                          {remaining.expired || pCode === 'free'
                            ? 'Choisir un forfait'
                            : 'Gérer / Renouveler'}
                        </span>
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    )}
                  </div>
                </div>
              );
            })()}

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {/* CARTE 1 : RÉSERVATIONS */}
            <Link
              to={isHost ? '/host-bookings' : '/my-bookings'}
              className="group bg-white rounded-3xl p-5 shadow-xs border border-[#E7E8E3] hover:border-[#123C32] hover:shadow-md transition-all"
            >
              <div className="flex items-center justify-between pb-3">
                <span className="p-2.5 rounded-2xl bg-[#123C32] text-[#E5C78B] group-hover:scale-105 transition-transform">
                  <Calendar className="w-5 h-5" />
                </span>
                <span className="text-xs font-extrabold text-[#123C32] flex items-center gap-0.5">
                  <span>Ouvrir</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </div>
              <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">
                {isHost ? 'Réservations reçues' : 'Mes Réservations'}
              </p>
              <h2 className="text-2xl sm:text-3xl font-black mt-1 text-slate-900">
                {bookings.length}
              </h2>
            </Link>

            {/* CARTE 2 : DEMANDES DE VISITES */}
            <Link
              to={isHost ? '/visits' : '/my-visits'}
              className="group bg-white rounded-3xl p-5 shadow-xs border border-[#E7E8E3] hover:border-[#28665A] hover:shadow-md transition-all"
            >
              <div className="flex items-center justify-between pb-3">
                <span className="p-2.5 rounded-2xl bg-[#28665A] text-white group-hover:scale-105 transition-transform">
                  <Clock className="w-5 h-5" />
                </span>
                <span className="text-xs font-extrabold text-[#28665A] flex items-center gap-0.5">
                  <span>Gérer</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </div>
              <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">
                Demandes de visite
              </p>
              <h2 className="text-2xl sm:text-3xl font-black mt-1 text-slate-900">
                {visitsCount}
              </h2>
            </Link>

            {/* CARTE 3 : FAVORIS OU MES ANNONCES */}
            {isHost ? (
              <Link
                to="/myprops"
                className="group bg-white rounded-3xl p-5 shadow-xs border border-[#E7E8E3] hover:border-[#123C32] hover:shadow-md transition-all"
              >
                <div className="flex items-center justify-between pb-3">
                  <span className="p-2.5 rounded-2xl bg-[#E5C78B]/30 text-[#123C32] group-hover:scale-105 transition-transform">
                    <Home className="w-5 h-5" />
                  </span>
                  <span className="text-xs font-extrabold text-[#123C32] flex items-center gap-0.5">
                    <span>Gérer</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </div>
                <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">
                  Mes annonces
                </p>
                <h2 className="text-2xl sm:text-3xl font-black mt-1 text-slate-900">
                  {properties.length}
                </h2>
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => setActiveSection('favorites')}
                className="text-left group bg-white rounded-3xl p-5 shadow-xs border border-[#E7E8E3] hover:border-[#123C32] hover:shadow-md transition-all cursor-pointer"
              >
                <div className="flex items-center justify-between pb-3">
                  <span className="p-2.5 rounded-2xl bg-rose-50 text-rose-500">
                    <Heart className="w-5 h-5 fill-rose-500" />
                  </span>
                  <span className="text-xs font-bold text-slate-400">Enregistrés</span>
                </div>
                <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">
                  Logements favoris
                </p>
                <h2 className="text-2xl sm:text-3xl font-black mt-1 text-slate-900">
                  {favorites.length}
                </h2>
              </button>
            )}

            {/* CARTE 4 : BAUX / VITRINE PUBLIQUE OU EXPLORATION */}
            {isHost ? (
              <Link
                to={publicProfileUrl}
                className="group bg-[#123C32] text-white rounded-3xl p-5 shadow-md border border-[#28665A] hover:brightness-105 transition-all"
              >
                <div className="flex items-center justify-between pb-3">
                  <span className="p-2.5 rounded-2xl bg-white/10 text-[#E5C78B] group-hover:scale-105 transition-transform">
                    <ExternalLink className="w-5 h-5" />
                  </span>
                  <span className="text-xs font-extrabold text-[#E5C78B]">Vitrine →</span>
                </div>
                <p className="text-slate-300 text-xs font-bold uppercase tracking-wider">
                  Mon Profil Public
                </p>
                <p className="text-xs text-[#E5C78B] mt-1 font-semibold">
                  Voir comme un client
                </p>
              </Link>
            ) : (
              <Link
                to="/reels"
                className="group bg-[#123C32] text-white rounded-3xl p-5 shadow-md border border-[#28665A] hover:brightness-105 transition-all"
              >
                <div className="flex items-center justify-between pb-3">
                  <span className="p-2.5 rounded-2xl bg-white/10 text-[#E5C78B]">
                    <Compass className="w-5 h-5" />
                  </span>
                  <span className="text-xs font-extrabold text-[#E5C78B]">Explorer →</span>
                </div>
                <p className="text-white text-xs font-extrabold uppercase tracking-wider">
                  Découvrir les Réels
                </p>
                <p className="text-xs text-slate-300 mt-1 font-medium">
                  Visites vidéo immersives
                </p>
              </Link>
            )}
          </div>
          </div>
        )}

        {/* BANDEAU BOOSTERS DE PROFIL (RÉSERVÉ AUX HÔTES ET PROPRIÉTAIRES) */}
        {monetizationEnabled && isHost && !isClient && (activeSection === 'overview' || activeSection === 'portfolio') && (
          <div className="bg-gradient-to-r from-[#123C32] via-[#184d40] to-[#28665A] text-white border border-[#28665A] rounded-3xl p-5 sm:p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-5 shadow-lg">
            <div className="flex items-start sm:items-center gap-4">
              <div className="w-13 h-13 rounded-2xl bg-[#E5C78B] text-[#123C32] flex items-center justify-center font-black shadow-md shrink-0">
                <Rocket className="w-6 h-6" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-black uppercase tracking-wider text-[#123C32] bg-[#E5C78B] px-2.5 py-0.5 rounded-lg">
                    Boosters IMOYA
                  </span>
                  <span className="text-xs font-extrabold text-white bg-white/15 px-2.5 py-0.5 rounded-lg border border-white/20">
                    {boostCredits} crédit{boostCredits > 1 ? 's' : ''} disponible
                    {boostCredits > 1 ? 's' : ''}
                  </span>
                  {boostCredits > 0 && (
                    <span className="text-[11px] font-bold text-[#E5C78B] bg-black/25 px-2.5 py-0.5 rounded-lg">
                      Prêt à activer (7 jours)
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-200 mt-1.5 max-w-xl leading-relaxed">
                  {boostCredits > 0
                    ? "Activez vos crédits booster pour propulser directement l'une de vos annonces en tête de recherche pendant 7 jours."
                    : "Propulsez vos annonces en tête des résultats de recherche pendant 7 jours grâce aux crédits booster inclus dans les packs IMOYA."}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto shrink-0">
              {boostCredits > 0 ? (
                <button
                  type="button"
                  onClick={handleOpenBoostSelector}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#E5C78B] hover:brightness-105 text-[#123C32] font-black text-xs shadow-md transition cursor-pointer"
                >
                  <Zap className="w-4 h-4 fill-current" />
                  <span>Booster une annonce ({boostCredits})</span>
                </button>
              ) : (
                <Link
                  to="/subscriptions"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#E5C78B] hover:brightness-105 text-[#123C32] font-extrabold text-xs shadow-sm transition"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Découvrir les packs</span>
                </Link>
              )}

              <Link
                to="/myprops"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs border border-white/20 transition"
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
        {showBookingsSection && (
          <section className="bg-white rounded-3xl p-6 sm:p-8 shadow-xs border border-[#E7E8E3] space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#123C32] text-[#E5C78B] flex items-center justify-center font-bold">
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
                className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#123C32] hover:text-[#28665A] transition"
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
              <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-rose-700 text-xs font-semibold flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{bookingError}</span>
              </div>
            )}

            {!bookingLoading && !bookingError && bookings.length === 0 && (
              <div className="text-center py-12 px-4 rounded-2xl bg-[#F8F6F0] border border-dashed border-[#E7E8E3]">
                <div className="w-12 h-12 rounded-2xl bg-[#123C32]/10 text-[#123C32] flex items-center justify-center mx-auto mb-3">
                  <Calendar className="w-6 h-6" />
                </div>
                <h3 className="text-sm font-bold text-slate-800">
                  Aucune réservation pour le moment
                </h3>
                <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                  {isHost
                    ? 'Vos futures réservations apparaîtront ici dès confirmation par vos clients.'
                    : 'Explorez nos résidences meublées vérifiées et réservez votre prochain séjour.'}
                </p>
                {!isHost && (
                  <Link
                    to="/"
                    className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 bg-[#123C32] hover:bg-[#28665A] text-[#E5C78B] rounded-xl text-xs font-extrabold shadow-xs transition"
                  >
                    <span>Découvrir les résidences</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                )}
              </div>
            )}

            {/* Grille des réservations récentes */}
            {!bookingLoading && bookings.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(activeSection === 'bookings' ? bookings : bookings.slice(0, 4)).map(
                  (booking) => {
                    const statusBadge = getBookingStatusBadge(booking.status);
                    const propertyTitle = booking.property?.title || 'Résidence IMOYA';
                    const clientName = booking.client
                      ? `${booking.client.first_name || ''} ${booking.client.last_name || ''}`.trim()
                      : null;

                    return (
                      <div
                        key={booking.id}
                        className="p-4 sm:p-5 rounded-2xl border border-[#E7E8E3] bg-[#F8F6F0]/40 hover:bg-white hover:border-[#123C32]/30 hover:shadow-xs transition space-y-3"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <h4 className="font-extrabold text-sm text-slate-900 truncate">
                              {propertyTitle}
                            </h4>
                            {booking.property?.city && (
                              <p className="text-xs text-slate-500 truncate mt-0.5 flex items-center gap-1">
                                <MapPin className="w-3 h-3 shrink-0" />
                                <span>{booking.property.city}</span>
                              </p>
                            )}
                          </div>
                          <span
                            className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full border shrink-0 ${statusBadge.className}`}
                          >
                            {statusBadge.label}
                          </span>
                        </div>

                        {clientName && (
                          <div className="text-xs text-slate-600 bg-white p-2.5 rounded-xl border border-[#E7E8E3] flex items-center justify-between">
                            <span className="text-slate-400 font-medium">Voyageur :</span>
                            <span className="font-bold text-slate-800 truncate ml-2">
                              {clientName}
                            </span>
                          </div>
                        )}

                        {booking.status === 'cancelled' && booking.cancellation_reason && (
                          <div className="text-[11px] bg-rose-50 border border-rose-200/80 p-2.5 rounded-xl text-rose-800">
                            <span className="font-bold block text-[10px] text-rose-900">
                              Motif d'annulation :
                            </span>
                            <p className="italic leading-snug">
                              « {booking.cancellation_reason} »
                            </p>
                          </div>
                        )}

                        <div className="text-xs space-y-1.5 pt-2 border-t border-slate-200/70">
                          <div className="flex justify-between text-slate-500">
                            <span>Période :</span>
                            <span className="font-semibold text-slate-800">
                              {formatDateFR(booking.check_in)} → {formatDateFR(booking.check_out)} (
                              {booking.nights} nuit{booking.nights > 1 ? 's' : ''})
                            </span>
                          </div>
                          <div className="flex justify-between items-baseline pt-1">
                            <span className="text-slate-500">Total :</span>
                            <span className="font-black text-[#123C32] text-sm">
                              {Number(booking.total_price || 0).toLocaleString('fr-FR')} FCFA
                            </span>
                          </div>
                        </div>

                        <div className="pt-2 flex items-center justify-between text-[11px] text-slate-400 border-t border-slate-200/70">
                          <span className="font-mono">
                            Réf: {booking.payment_reference || booking.reference || 'IMOYA-CONFIRMED'}
                          </span>
                          <Link
                            to={`/bookings/${booking.id}`}
                            className="font-extrabold text-[#123C32] hover:underline"
                          >
                            Détails →
                          </Link>
                        </div>
                      </div>
                    );
                  }
                )}
              </div>
            )}
          </section>
        )}

        {/* ========================================================= */}
        {/* 4. SECTION GESTION DU PATRIMOINE (POUR LES HÔTES)         */}
        {/* ========================================================= */}
        {showPortfolioSection && (
          <section className="bg-white rounded-3xl p-6 sm:p-8 shadow-xs border border-[#E7E8E3] space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#123C32] text-[#E5C78B] flex items-center justify-center font-bold">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg sm:text-xl font-black text-slate-900">
                    Mon parc immobilier
                  </h2>
                  <p className="text-xs text-slate-500 font-medium">
                    Gérez vos résidences, baux de longue durée, ventes et vitrine publique
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <Link
                  to={publicProfileUrl}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#F8F6F0] hover:bg-slate-200/70 text-[#123C32] border border-[#123C32]/20 rounded-xl text-xs font-extrabold transition"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Voir ma vitrine client</span>
                </Link>

                <Link
                  to="/addproperty"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#123C32] hover:bg-[#28665A] text-[#E5C78B] rounded-xl text-xs font-extrabold shadow-sm transition cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Publier un nouveau bien</span>
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Link
                to="/myprops"
                className="p-5 rounded-2xl border border-[#E7E8E3] hover:border-[#123C32] hover:shadow-xs transition bg-[#F8F6F0]/60 flex items-center justify-between group"
              >
                <div>
                  <h3 className="font-extrabold text-slate-900 text-sm">
                    Annonces & Résidences
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {properties.length} bien{properties.length > 1 ? 's' : ''} actif
                    {properties.length > 1 ? 's' : ''}
                  </p>
                </div>
                <span className="text-[#123C32] font-extrabold text-xs group-hover:translate-x-0.5 transition-transform">
                  Gérer & Booster →
                </span>
              </Link>

              <Link
                to="/meslogements"
                className="p-5 rounded-2xl border border-[#E7E8E3] hover:border-[#28665A] hover:shadow-xs transition bg-[#F8F6F0]/60 flex items-center justify-between group"
              >
                <div>
                  <h3 className="font-extrabold text-slate-900 text-sm">
                    Locations mensuelles
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {rentalProperties.length} logement{rentalProperties.length > 1 ? 's' : ''}
                  </p>
                </div>
                <span className="text-[#28665A] font-extrabold text-xs group-hover:translate-x-0.5 transition-transform">
                  Gérer & Booster →
                </span>
              </Link>

              <Link
                to="/dashboard"
                className="p-5 rounded-2xl border border-[#E5C78B] hover:border-[#123C32] hover:shadow-xs transition bg-[#E5C78B]/15 flex items-center justify-between group"
              >
                <div>
                  <h3 className="font-extrabold text-[#123C32] text-sm flex items-center gap-1.5">
                    <Zap className="w-4 h-4 fill-current" />
                    <span>Tableau de bord Hôte</span>
                  </h3>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Statistiques, visites et performances
                  </p>
                </div>
                <span className="text-[#123C32] font-extrabold text-xs group-hover:translate-x-0.5 transition-transform">
                  Ouvrir →
                </span>
              </Link>
            </div>
          </section>
        )}

        {/* ========================================================= */}
        {/* 5. SECTION FAVORIS                                        */}
        {/* ========================================================= */}
        {showFavoritesSection && (
          <section className="bg-white rounded-3xl p-6 sm:p-8 shadow-xs border border-[#E7E8E3] space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-5 border-b border-slate-100 gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center font-bold border border-rose-100">
                  <Heart className="w-5 h-5 fill-rose-500" />
                </div>
                <div>
                  <h2 className="text-lg sm:text-xl font-black text-slate-900">
                    Logements favoris
                  </h2>
                  <p className="text-xs text-slate-500 font-medium">
                    {favorites.length} bien{favorites.length > 1 ? 's' : ''} sauvegardé
                    {favorites.length > 1 ? 's' : ''}
                  </p>
                </div>
              </div>

              {favorites.length > 1 && (
                <div className="flex items-center gap-1.5 bg-[#F8F6F0] p-1 rounded-2xl border border-[#E7E8E3] self-start sm:self-auto">
                  <button
                    type="button"
                    onClick={() => setFavoriteFilter('all')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                      favoriteFilter === 'all'
                        ? 'bg-[#123C32] text-[#E5C78B] shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Tous ({favorites.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setFavoriteFilter('properties')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                      favoriteFilter === 'properties'
                        ? 'bg-[#123C32] text-[#E5C78B] shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Résidences & Ventes
                  </button>
                  <button
                    type="button"
                    onClick={() => setFavoriteFilter('rentals')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                      favoriteFilter === 'rentals'
                        ? 'bg-[#123C32] text-[#E5C78B] shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Locations
                  </button>
                </div>
              )}
            </div>

            {favorites.length === 0 ? (
              <div className="text-center py-12 px-4 rounded-2xl bg-[#F8F6F0] border border-dashed border-[#E5C78B]/60">
                <div className="w-14 h-14 mx-auto mb-3 rounded-2xl bg-rose-50 flex items-center justify-center text-rose-500">
                  <Heart className="w-7 h-7 fill-rose-500" />
                </div>
                <h3 className="text-base font-bold text-slate-800">
                  Aucun favori enregistré
                </h3>
                <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                  Ajoutez des logements en favoris depuis le catalogue ou les Réels pour les retrouver rapidement ici.
                </p>
                <Link
                  to="/"
                  className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 bg-[#123C32] hover:bg-[#28665A] text-[#E5C78B] rounded-xl text-xs font-extrabold transition shadow-sm"
                >
                  <span>Explorer les annonces IMOYA</span>
                  <ArrowRight className="w-3.5 h-3.5" />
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
                    <div className="text-center py-10 px-4 rounded-2xl bg-[#F8F6F0] border border-[#E7E8E3]">
                      <p className="text-xs font-medium text-slate-500">
                        Aucun bien dans cette catégorie pour le moment.
                      </p>
                      <button
                        type="button"
                        onClick={() => setFavoriteFilter('all')}
                        className="mt-3 text-xs font-extrabold text-[#123C32] underline cursor-pointer"
                      >
                        Afficher tous les favoris
                      </button>
                    </div>
                  );
                }

                return (
                  <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
                    {filteredFavorites.map((property) => {
                      const isRental = Boolean(
                        property.is_rental === true ||
                          property.rental_property_id ||
                          property.financials?.total_upfront !== undefined
                      );
                      const itemKey =
                        property.favorite_id ||
                        property.id ||
                        property.property_id ||
                        property.rental_property_id;
                      return (
                        <PropertyCard
                          key={itemKey}
                          property={property}
                          isRental={isRental}
                        />
                      );
                    })}
                  </div>
                );
              })()
            )}
          </section>
        )}

        {/* ========================================================= */}
        {/* 5b. ASSISTANCE, INFORMATIONS & MENTIONS LÉGALES           */}
        {/* ========================================================= */}
        {showSupportSection && (
          <section className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E7E8E3] shadow-xs space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#123C32] text-[#E5C78B] flex items-center justify-center shadow-xs">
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
                    <p className="text-[11px] text-slate-500">support@imoya.ci</p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-[#123C32] transition" />
              </a>

              {monetizationEnabled && (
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
              )}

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
        )}
      </div>

      {/* ========================================================= */}
      {/* 6. MODALE D'ÉDITION                                       */}
      {/* ========================================================= */}
      <EditProfileModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
      />

      {/* Modale de sélection d'une propriété à booster */}
      {isHost && isPropertyPickerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-xl overflow-hidden flex flex-col max-h-[85vh] border border-[#E7E8E3]">
            <div className="flex items-center justify-between p-6 border-b border-[#E7E8E3] bg-[#123C32] text-white">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#E5C78B] text-[#123C32] flex items-center justify-center shadow-xs">
                  <Zap className="w-5 h-5 fill-current" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-black text-white">
                    Sélectionner un bien à booster
                  </h3>
                  <p className="text-xs text-slate-300">
                    Solde :{' '}
                    <strong className="text-[#E5C78B] font-extrabold">
                      {boostCredits} crédit{boostCredits > 1 ? 's' : ''}
                    </strong>{' '}
                    (1 crédit = 7 jours)
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsPropertyPickerOpen(false)}
                className="text-slate-300 hover:text-white p-2 rounded-xl hover:bg-white/10 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-3 divide-y divide-slate-100">
              {allUserProperties.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-sm text-slate-500">
                    Aucune annonce trouvée sur votre compte.
                  </p>
                  <Link
                    to="/addproperty"
                    className="mt-3 inline-block bg-[#123C32] text-[#E5C78B] font-extrabold text-xs px-4 py-2 rounded-xl"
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
                    (Array.isArray(prop.images) &&
                      (typeof prop.images[0] === 'string'
                        ? prop.images[0]
                        : prop.images[0]?.url)) ||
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
                            <span className="text-slate-400">
                              {isRental ? <Building2 className="w-6 h-6" /> : <Home className="w-6 h-6" />}
                            </span>
                          )}
                        </div>
                        <div className="min-w-0">
                          <h4 className="text-sm font-extrabold text-slate-900 truncate">
                            {title}
                          </h4>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-[11px] text-slate-500 truncate flex items-center gap-1">
                              <MapPin className="w-3 h-3 shrink-0" />
                              <span>{city}</span>
                            </span>
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                              {isRental ? 'Bail / Location' : 'Résidence'}
                            </span>
                          </div>
                          {isBoosted && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#123C32] bg-[#E5C78B]/30 px-1.5 py-0.5 rounded border border-[#E5C78B] mt-1">
                              <Zap className="w-2.5 h-2.5 fill-current" />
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
                        className={`shrink-0 px-3.5 py-2 rounded-xl text-xs font-extrabold transition flex items-center gap-1.5 cursor-pointer ${
                          isBoosted
                            ? 'bg-slate-100 hover:bg-[#123C32] text-slate-700 hover:text-[#E5C78B] border border-slate-200'
                            : 'bg-[#123C32] hover:bg-[#28665A] text-[#E5C78B] shadow-xs'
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
