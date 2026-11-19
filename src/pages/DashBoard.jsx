// src/pages/DashBoard.jsx
import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';

import {
  Home,
  Building2,
  Plus,
  AlertTriangle,
  Calendar,
  Clock,
  Wallet,
  ClipboardList,
  User,
  MapPin,
  RefreshCw,
  ArrowRight,
  ShieldCheck,
  Building,
  X,
  Ban,
  Zap,
  Sparkles,
  ExternalLink,
  Bell,
  MessageCircle,
  CheckCircle2,
  Pencil,
  Phone,
  HelpCircle,
  PauseCircle,
  PlayCircle,
} from 'lucide-react';

import api from '../services/api';
import { fetchMe } from '../features/auth/authSlice';
import { fetchMyProperties } from '../features/properties/myPropertiesSlice';
import { fetchMyRentalProperties } from '../features/properties/myRentalPropertiesSlice';
import { fetchHostBookings } from '../features/bookings/bookingSlice';
import {
  getPropertyCoverImage,
  formatPropertyPrice,
  getListingBadge,
} from '../utils/propertyHelpers';
import { buildWhatsAppUrl } from '../utils/whatsapp';
import BoostModal from '../components/property/BoostModal';
import BoostCountdown from '../components/properties/BoostCountdown';
import PlanCountdownBanner from '../components/subscription/PlanCountdownBanner';
import { useFeatureFlags } from '../hooks/useFeatureFlags';

// ============================================================
// HELPERS
// ============================================================

const formatPrice = (value) => {
  if (value === null || value === undefined || value === '' || isNaN(value)) return '0';
  return Number(value).toLocaleString('fr-FR');
};

const formatDate = (date) => {
  if (!date) return 'Date non définie';
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return 'Date non définie';
  return d.toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

const formatTime = (date) => {
  if (!date) return '';
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleTimeString('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
  });
};

const getStatusConfig = (status) => {
  switch (status) {
    case 'confirmed':
      return {
        label: 'Confirmée',
        className: 'bg-emerald-50 text-emerald-800 border border-emerald-200',
      };
    case 'rejected':
    case 'cancelled':
      return {
        label: 'Refusée',
        className: 'bg-rose-50 text-rose-700 border border-rose-200',
      };
    case 'completed':
      return {
        label: 'Effectuée',
        className: 'bg-slate-100 text-slate-700 border border-slate-200',
      };
    case 'pending':
    default:
      return {
        label: 'En attente',
        className: 'bg-[#E5C78B]/25 text-[#123C32] border border-[#E5C78B]',
      };
  }
};

// ============================================================
// SUB-COMPONENTS
// ============================================================

function StatCard({ title, value, icon, iconBg, accent, footer, to }) {
  const CardWrapper = to ? Link : 'div';
  const wrapperProps = to ? { to } : {};

  return (
    <CardWrapper
      {...wrapperProps}
      className="group relative overflow-hidden rounded-3xl border border-[#E7E8E3] bg-white p-5 sm:p-6 shadow-xs transition-all duration-200 hover:border-[#123C32]/40 hover:shadow-md flex flex-col justify-between"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
            {title}
          </p>
          <p
            className={`mt-2 text-2xl sm:text-3xl font-black tracking-tight truncate ${
              accent || 'text-slate-900'
            }`}
          >
            {value}
          </p>
        </div>
        <div
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl transition duration-300 group-hover:scale-105 shadow-2xs ${
            iconBg || 'bg-[#123C32] text-[#E5C78B]'
          }`}
        >
          {icon}
        </div>
      </div>
      {footer && <div className="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-500 font-medium">{footer}</div>}
    </CardWrapper>
  );
}

function QuickAction({ to, icon, title, description, variant = 'primary' }) {
  const variants = {
    primary: 'bg-[#123C32] text-[#E5C78B]',
    emerald: 'bg-[#28665A] text-white',
    gold: 'bg-[#E5C78B]/30 text-[#123C32] border border-[#E5C78B]',
    soft: 'bg-[#123C32]/10 text-[#123C32]',
  };

  return (
    <Link
      to={to}
      className="group rounded-3xl border border-[#E7E8E3] bg-white p-4 sm:p-5 transition-all duration-200 hover:border-[#123C32] hover:shadow-md hover:-translate-y-0.5 flex flex-col justify-between"
    >
      <div>
        <div
          className={`mb-3 flex h-11 w-11 items-center justify-center rounded-2xl transition-transform duration-200 group-hover:scale-105 ${
            variants[variant] || variants.primary
          }`}
        >
          {icon}
        </div>
        <h3 className="font-extrabold text-slate-900 text-sm group-hover:text-[#123C32] transition-colors">
          {title}
        </h3>
        <p className="mt-1 text-xs text-slate-500 leading-relaxed">{description}</p>
      </div>
      <div className="mt-3 inline-flex items-center gap-1 text-[11px] font-extrabold text-[#123C32]">
        <span>Accéder</span>
        <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
      </div>
    </Link>
  );
}

// ============================================================
// MAIN COMPONENT
// ============================================================

export default function Dashboard() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { monetizationEnabled } = useFeatureFlags();

  const { user } = useSelector((s) => s.auth);
  const { properties = [] } = useSelector((state) => state.myProperties);
  const { rentalProperties = [] } = useSelector((state) => state.myRentalProperties);
  const { hostBookings = [] } = useSelector((state) => state.bookings);
  const { unreadCount = 0 } = useSelector((state) => state.notifications || {});

  const role = user?.role;
  const isCompany =
    user?.account_type === 'company' ||
    role === 'real_estate_company' ||
    role === 'agency' ||
    Boolean(user?.company_name);

  const [visits, setVisits] = useState([]);
  const [visitFilter, setVisitFilter] = useState('all'); // 'all' | 'pending' | 'confirmed'
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [error, setError] = useState(null);
  const [subscriptionQuota, setSubscriptionQuota] = useState(null);
  const [boostingProperty, setBoostingProperty] = useState(null);
  const [boostConfirmProperty, setBoostConfirmProperty] = useState(null);
  const [boostActionLoading, setBoostActionLoading] = useState(false);
  const [boostSuccessMsg, setBoostSuccessMsg] = useState('');
  const [boostErrorMsg, setBoostErrorMsg] = useState('');
  const [rejectModalVisit, setRejectModalVisit] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [rejectReasonError, setRejectReasonError] = useState('');

  const QUICK_REJECT_REASONS = [
    'Créneau horaire indisponible',
    'Logement déjà réservé ou loué',
    'Dossier incomplet',
    'Autre motif',
  ];

  useEffect(() => {
    fetchDashboardData();
    if (user) {
      dispatch(fetchMyProperties());
      dispatch(fetchMyRentalProperties());
      dispatch(fetchHostBookings());
    }
  }, [dispatch, user]);

  const fetchDashboardData = async () => {
    setLoading(true);
    setError(null);

    try {
      const [visitsRes, quotaRes, subStatusRes] = await Promise.all([
        api.get('/visit-requests/host'),
        api.get('/subscriptions/current').catch(() => null),
        api.get('/user/subscription-status').catch(() => null),
      ]);

      const rawVisits = visitsRes.data;
      const visitsList =
        rawVisits?.visit_requests ||
        rawVisits?.visits?.visit_requests ||
        rawVisits?.visits ||
        (Array.isArray(rawVisits) ? rawVisits : []);

      setVisits(visitsList);

      if (quotaRes?.data || subStatusRes?.data) {
        setSubscriptionQuota({
          ...(quotaRes?.data || {}),
          ...(subStatusRes?.data || {}),
        });
      }
    } catch (err) {
      console.error('Erreur chargement dashboard :', err);
      setError(
        err.response?.data?.error || 'Impossible de charger les demandes de visite.'
      );
    } finally {
      setLoading(false);
    }
  };

  // ------------------ AGRÉGATION UNIFIÉE DES PROPRIÉTÉS ------------------
  const allProperties = useMemo(() => {
    const map = new Map();
    properties.forEach((p) => {
      if (p?.id) map.set(String(p.id), p);
    });
    rentalProperties.forEach((p) => {
      if (p?.id && !map.has(String(p.id))) {
        map.set(String(p.id), { ...p, is_dedicated_rental: true });
      }
    });
    return Array.from(map.values());
  }, [properties, rentalProperties]);

  // ------------------ STATISTIQUES ET CALCULS ------------------
  const stats = useMemo(() => {
    const totalProperties = allProperties.length;
    const soldProperties = allProperties.filter((p) => p.status === 'sold').length;
    const pausedProperties = allProperties.filter((p) => p.status === 'paused').length;
    const boostedProperties = allProperties.filter((p) => Boolean(p.is_boosted)).length;
    const activeProperties = allProperties.filter(
      (p) =>
        (p.status === 'published' || p.status === 'active' || (!p.status && p.is_available !== false)) &&
        p.status !== 'sold' &&
        p.status !== 'archived' &&
        p.status !== 'paused'
    ).length;
    const inactiveProperties = Math.max(0, totalProperties - activeProperties - soldProperties);

    const totalVisits = visits.length;
    const pendingVisits = visits.filter((v) => v.status === 'pending').length;
    const confirmedVisits = visits.filter((v) => v.status === 'confirmed').length;
    const cancelledVisits = visits.filter(
      (v) => v.status === 'rejected' || v.status === 'cancelled'
    ).length;

    const confirmedBookings = hostBookings.filter(
      (b) => b.status === 'confirmed' || b.status === 'checked_in'
    ).length;

    const estimatedRevenue = allProperties.reduce((total, property) => {
      if (property.is_available === false || property.status === 'sold' || property.status === 'paused') return total;

      const val =
        property.price ??
        property.price_per_night ??
        property.financials?.monthly_rent ??
        property.monthly_rent ??
        property.price_per_month ??
        0;

      const numericPrice = Number(val);
      return Number.isNaN(numericPrice) ? total : total + numericPrice;
    }, 0);

    return {
      totalProperties,
      activeProperties,
      soldProperties,
      pausedProperties,
      boostedProperties,
      inactiveProperties,
      totalVisits,
      pendingVisits,
      confirmedVisits,
      cancelledVisits,
      estimatedRevenue,
      confirmedBookings,
    };
  }, [allProperties, visits, hostBookings]);

  // ------------------ DONNÉES DU FORFAIT ET DES QUOTAS ------------------
  const planInfo = useMemo(() => {
    const planName =
      subscriptionQuota?.plan_name ||
      subscriptionQuota?.plan?.name ||
      user?.subscription?.plan?.name ||
      'Plan Gratuit';
    const planCode =
      subscriptionQuota?.plan_type ||
      subscriptionQuota?.plan?.code ||
      user?.plan_type ||
      user?.subscription?.plan?.code ||
      'free';
    const planExpiresAt =
      subscriptionQuota?.plan_expires_at ||
      subscriptionQuota?.subscription?.expires_at ||
      user?.plan_expires_at ||
      user?.subscription?.expires_at ||
      null;
    const maxQuota = Number(
      subscriptionQuota?.max_simultaneous_listings ||
        subscriptionQuota?.max_active_listings ||
        user?.max_simultaneous_listings ||
        5
    );
    const activeListings = Number(
      subscriptionQuota?.active_listings_count !== undefined
        ? subscriptionQuota.active_listings_count
        : subscriptionQuota?.current_active_listings !== undefined
        ? subscriptionQuota.current_active_listings
        : stats.activeProperties
    );
    const pausedListings = Number(
      subscriptionQuota?.paused_listings_count !== undefined
        ? subscriptionQuota.paused_listings_count
        : stats.pausedProperties
    );
    const quotaPct = Math.min(100, Math.round((activeListings / maxQuota) * 100));
    const availableBoosts = Number(
      subscriptionQuota?.available_boost_tokens ??
        subscriptionQuota?.boost_credits ??
        user?.available_boost_tokens ??
        user?.boost_credits ??
        0
    );

    return {
      planName,
      planCode,
      planExpiresAt,
      maxQuota,
      activeListings,
      pausedListings,
      quotaPct,
      availableBoosts,
    };
  }, [subscriptionQuota, user, stats.activeProperties, stats.pausedProperties]);

  const filteredRecentVisits = useMemo(() => {
    const sorted = [...visits].sort(
      (a, b) =>
        new Date(b.visit_date || b.created_at || 0) -
        new Date(a.visit_date || a.created_at || 0)
    );
    if (visitFilter === 'pending') {
      return sorted.filter((v) => v.status === 'pending').slice(0, 6);
    }
    if (visitFilter === 'confirmed') {
      return sorted.filter((v) => v.status === 'confirmed').slice(0, 6);
    }
    return sorted.slice(0, 6);
  }, [visits, visitFilter]);

  const recentProperties = useMemo(() => {
    return [...allProperties]
      .sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0))
      .slice(0, 6);
  }, [allProperties]);

  // ------------------ GESTION PAUSE / RÉACTIVATION D'ANNONCE ------------------
  const handleTogglePropertyPause = async (prop, targetStatus) => {
    if (!prop) return;
    const targetId = prop.entity_id || prop.id;
    try {
      await api.patch(`/properties/${targetId}/status`, { status: targetStatus });
      dispatch(fetchMyProperties());
      const [updatedQuota, updatedStatus] = await Promise.all([
        api.get('/subscriptions/current').catch(() => null),
        api.get('/user/subscription-status').catch(() => null),
      ]);
      if (updatedQuota?.data || updatedStatus?.data) {
        setSubscriptionQuota({
          ...(updatedQuota?.data || {}),
          ...(updatedStatus?.data || {}),
        });
      }
    } catch (err) {
      alert(
        err.response?.data?.message ||
          err.response?.data?.error ||
          "Limite du plan atteinte. Mettez d'abord en pause une annonce active ou passez à un Plan Pro."
      );
    }
  };

  // ------------------ ACTION BOOST 7 JOURS ------------------
  const handleExecuteBoost = async (prop) => {
    if (!prop) return;
    const targetId = prop.entity_id || prop.id;
    setBoostActionLoading(true);
    setBoostErrorMsg('');
    setBoostSuccessMsg('');

    try {
      const res = await api.post(`/properties/${targetId}/boost`);
      setBoostSuccessMsg(res.data?.message || 'Boost de 7 jours activé avec succès !');
      dispatch(fetchMe());
      dispatch(fetchMyProperties());
      dispatch(fetchMyRentalProperties());

      const updatedQuota = await api.get('/subscriptions/current').catch(() => null);
      if (updatedQuota?.data) {
        setSubscriptionQuota(updatedQuota.data);
      }

      setTimeout(() => {
        setBoostConfirmProperty(null);
        setBoostSuccessMsg('');
      }, 1600);
    } catch (err) {
      console.error('Erreur activation boost :', err);
      setBoostErrorMsg(
        err.response?.data?.error ||
          err.response?.data?.message ||
          "Impossible d'activer le boost. Vérifiez votre solde de jetons."
      );
    } finally {
      setBoostActionLoading(false);
    }
  };

  // ------------------ ACTIONS STATUT VISITE ------------------
  const handleStatusChange = async (visitId, newStatus, reason = null) => {
    setActionLoading(visitId);
    try {
      const payload = { status: newStatus };
      if (reason) {
        payload.reason = reason;
        payload.host_notes = reason;
      }
      await api.put(`/visit-requests/${visitId}/status`, payload);
      setVisits((prev) =>
        prev.map((v) =>
          v.id === visitId
            ? {
                ...v,
                status: newStatus,
                cancellation_reason: reason || v.cancellation_reason,
              }
            : v
        )
      );
    } catch (err) {
      console.error('Erreur changement statut visite :', err);
      alert(
        err.response?.data?.error ||
          err.response?.data?.message ||
          'Erreur lors de la mise à jour du statut de la visite.'
      );
    } finally {
      setActionLoading(null);
    }
  };

  const handleConfirmRejectVisit = async () => {
    if (!rejectModalVisit) return;
    const trimmed = rejectReason.trim();
    if (!trimmed) {
      setRejectReasonError('Le motif du refus est obligatoire.');
      return;
    }
    await handleStatusChange(rejectModalVisit.id, 'rejected', trimmed);
    setRejectModalVisit(null);
    setRejectReason('');
    setRejectReasonError('');
  };

  if (role === 'client') {
    return <Navigate to="/" replace />;
  }

  const displayName =
    user?.company_name && user.company_name.trim()
      ? user.company_name
      : `${user?.first_name || ''} ${user?.last_name || ''}`.trim() || 'Propriétaire IMOYA';

  const spaceSubtitle = isCompany
    ? `Espace Agence & Société · ${user?.company_name || 'Partenaire Certifié'}`
    : 'Espace Hôte & Propriétaire Certifié';

  const publicProfileUrl = user ? `/hosts/${user.entity_id || user.id}` : '/profile';

  // ------------------ SQUELETTE DE CHARGEMENT ------------------
  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8F6F0] py-8 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl animate-pulse space-y-6">
          <div className="h-44 rounded-3xl bg-[#123C32]/20" />
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-32 rounded-3xl bg-white border border-[#E7E8E3]"
              />
            ))}
          </div>
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="h-96 rounded-3xl bg-white border border-[#E7E8E3] lg:col-span-2" />
            <div className="h-96 rounded-3xl bg-white border border-[#E7E8E3]" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F6F0] pb-28">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:py-8 sm:px-6 lg:px-8 space-y-8">
        {/* ========================================================= */}
        {/* 1. BANNIÈRE HERO EXÉCUTIVE IMOYA (#123C32 / #E5C78B)      */}
        {/* ========================================================= */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#123C32] via-[#184d40] to-[#28665A] text-white p-6 sm:p-8 border border-[#28665A] shadow-xl">
          <div className="absolute -right-12 -bottom-16 w-72 h-72 rounded-full bg-[#E5C78B]/15 blur-2xl pointer-events-none" />
          <div className="absolute left-1/3 -top-12 w-52 h-52 rounded-full bg-white/5 blur-xl pointer-events-none" />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[#E5C78B] text-xs font-extrabold">
                  {isCompany ? (
                    <Building2 className="w-3.5 h-3.5" />
                  ) : (
                    <ShieldCheck className="w-3.5 h-3.5" />
                  )}
                  <span>{spaceSubtitle}</span>
                </span>

                {monetizationEnabled && Number(user?.boost_credits || 0) > 0 && (
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#E5C78B] text-[#123C32] text-xs font-black">
                    <Zap className="w-3.5 h-3.5 fill-current" />
                    <span>
                      {user.boost_credits} crédit{user.boost_credits > 1 ? 's' : ''} Boost
                    </span>
                  </span>
                )}
              </div>

              <div>
                <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
                  Bonjour, {displayName}
                </h1>
                <p className="mt-1 text-slate-200 text-xs sm:text-sm max-w-2xl leading-relaxed">
                  Pilotez vos annonces immobilières, répondez aux demandes de visite en un clic et suivez l'activité de votre portefeuille sur IMOYA.
                </p>
              </div>
            </div>

            {/* BARRE D'ACTIONS DE LA BANNIÈRE */}
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={fetchDashboardData}
                title="Actualiser les données"
                className="p-3 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/15 text-[#E5C78B] transition cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
              </button>

              <Link
                to="/notifications"
                className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/15 text-white text-xs sm:text-sm font-bold transition"
              >
                <Bell className="w-4 h-4 text-[#E5C78B]" />
                <span>Alertes</span>
                {unreadCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-[#E5C78B] text-[#123C32]">
                    {unreadCount}
                  </span>
                )}
              </Link>

              <Link
                to={publicProfileUrl}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/15 text-white text-xs sm:text-sm font-bold transition"
              >
                <ExternalLink className="w-4 h-4 text-[#E5C78B]" />
                <span>Ma vitrine publique</span>
              </Link>

              <Link
                to="/addproperty"
                className="inline-flex items-center gap-2 rounded-2xl bg-[#E5C78B] hover:brightness-105 px-5 py-3 text-xs sm:text-sm font-black text-[#123C32] shadow-lg transition active:scale-95"
              >
                <Plus className="h-4 w-4 stroke-[2.5]" />
                <span>Publier une annonce</span>
              </Link>
            </div>
          </div>
        </section>

        {/* ========== MESSAGE D'ERREUR ÉVENTUEL ========== */}
        {error && (
          <div className="flex items-center justify-between gap-4 rounded-3xl border border-rose-200 bg-rose-50 p-4 text-rose-800 shadow-xs">
            <div className="flex items-center gap-3">
              <AlertTriangle className="h-5 w-5 shrink-0 text-rose-600" />
              <p className="text-xs sm:text-sm font-bold">{error}</p>
            </div>
            <button
              type="button"
              onClick={fetchDashboardData}
              className="rounded-xl border border-rose-200 bg-white px-4 py-2 text-xs font-extrabold text-rose-700 transition hover:bg-rose-100 cursor-pointer"
            >
              Réessayer
            </button>
          </div>
        )}

        {/* ========================================================= */}
        {/* WIDGET : MON PLAN ACTUEL, DÉCOMPTE & GESTION DES QUOTAS   */}
        {/* ========================================================= */}
        {monetizationEnabled ? (
          <PlanCountdownBanner
            planType={planInfo.planCode}
            planName={planInfo.planName}
            planExpiresAt={planInfo.planExpiresAt}
            maxListings={planInfo.maxQuota}
            activeListings={planInfo.activeListings}
            pausedListings={planInfo.pausedListings}
            availableBoosts={planInfo.availableBoosts}
          />
        ) : (
          <section className="bg-white rounded-3xl p-5 sm:p-6 border border-[#E7E8E3] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-[#123C32] text-[#E5C78B] flex items-center justify-center shrink-0 shadow-xs">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-3 py-1 rounded-xl bg-[#123C32] text-[#E5C78B] text-xs font-black uppercase tracking-wider">
                    Accès Lancement — Publication d&apos;annonces ouverte
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 mt-1">
                  Profitez du lancement IMOYA : publiez et gérez vos annonces immobilières gratuitement, sans restriction de quota.
                </p>
              </div>
            </div>
          </section>
        )}

        {/* ========================================================= */}
        {/* 2. INDICATEURS CLÉS DE PERFORMANCE (KPI)                  */}
        {/* ========================================================= */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            to="/myprops"
            title="Annonces Publiées"
            value={stats.totalProperties}
            icon={<Building2 className="h-5 w-5" />}
            iconBg="bg-[#123C32] text-[#E5C78B]"
            footer={
              <div className="flex gap-2 flex-wrap items-center">
                <span className="font-extrabold text-emerald-700">
                  {stats.activeProperties} active{stats.activeProperties > 1 ? 's' : ''}
                </span>
                {stats.boostedProperties > 0 && (
                  <span className="font-extrabold text-amber-600 inline-flex items-center gap-1">
                    <span>•</span>
                    <Zap className="w-3 h-3 fill-current" />
                    <span>{stats.boostedProperties} boostée{stats.boostedProperties > 1 ? 's' : ''}</span>
                  </span>
                )}
                {stats.soldProperties > 0 && (
                  <span className="font-bold text-rose-600">
                    • {stats.soldProperties} vendue{stats.soldProperties > 1 ? 's' : ''}
                  </span>
                )}
              </div>
            }
          />

          <StatCard
            to="/host-bookings"
            title="Réservations Reçues"
            value={hostBookings.length}
            icon={<ClipboardList className="h-5 w-5" />}
            iconBg="bg-[#28665A] text-white"
            footer={
              <span className="font-bold text-[#123C32]">
                {stats.confirmedBookings} séjour{stats.confirmedBookings > 1 ? 's' : ''} confirmé
                {stats.confirmedBookings > 1 ? 's' : ''}
              </span>
            }
          />

          <StatCard
            to="/visits"
            title="Demandes de Visite"
            value={stats.totalVisits}
            icon={<Calendar className="h-5 w-5" />}
            iconBg="bg-[#E5C78B]/35 text-[#123C32]"
            accent={stats.pendingVisits > 0 ? 'text-amber-600' : 'text-slate-900'}
            footer={
              stats.pendingVisits > 0 ? (
                <span className="font-extrabold text-amber-700">
                  ● {stats.pendingVisits} demande{stats.pendingVisits > 1 ? 's' : ''} en attente de réponse
                </span>
              ) : (
                <span>
                  {stats.confirmedVisits} visite{stats.confirmedVisits > 1 ? 's' : ''} confirmée
                  {stats.confirmedVisits > 1 ? 's' : ''}
                </span>
              )
            }
          />

          <StatCard
            title="Portefeuille Actif (FCFA)"
            value={formatPrice(stats.estimatedRevenue)}
            icon={<Wallet className="h-5 w-5" />}
            iconBg="bg-[#123C32]/10 text-[#123C32]"
            footer="Valeur cumulée des offres disponibles"
          />
        </div>

        {/* ========================================================= */}
        {/* 3. RACCOURCIS D'ACTIONS RAPIDES                           */}
        {/* ========================================================= */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-black text-slate-900">Actions rapides</h2>
              <p className="text-xs text-slate-500">
                Accédez en un clic aux outils de gestion de votre compte propriétaire
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3.5 md:grid-cols-3 lg:grid-cols-6">
            <QuickAction
              to="/addproperty"
              icon={<Plus className="h-5 w-5" />}
              title="Créer une offre"
              description="Résidence, bail, maison ou terrain"
              variant="primary"
            />
            <QuickAction
              to="/myprops"
              icon={<Building className="h-5 w-5" />}
              title="Mes annonces"
              description={monetizationEnabled ? 'Modifier, archiver ou booster' : 'Modifier, publier ou archiver'}
              variant="emerald"
            />
            <QuickAction
              to="/host-bookings"
              icon={<ClipboardList className="h-5 w-5" />}
              title="Réservations"
              description="Séjours reçus & arrivées"
              variant="gold"
            />
            <QuickAction
              to="/visits"
              icon={<Calendar className="h-5 w-5" />}
              title="Visites clients"
              description="Gérer le calendrier de visites"
              variant="soft"
            />
            <QuickAction
              to={publicProfileUrl}
              icon={<ExternalLink className="h-5 w-5" />}
              title="Vitrine publique"
              description="Mon profil vu par les clients"
              variant="gold"
            />
            {monetizationEnabled && (
              <QuickAction
                to="/subscriptions"
                icon={<Sparkles className="h-5 w-5" />}
                title="Packs & Boosts"
                description="Forfaits & mise à la Une"
                variant="soft"
              />
            )}
          </div>
        </section>

        {/* ========================================================= */}
        {/* 4. CONTENU PRINCIPAL : DEMANDES DE VISITE & PERFORMANCE   */}
        {/* ========================================================= */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* COLONNE GAUCHE (2/3) : DEMANDES DE VISITE RÉCENTES AVEC FILTRES & WHATSAPP */}
          <div className="overflow-hidden rounded-3xl border border-[#E7E8E3] bg-white shadow-xs lg:col-span-2 flex flex-col justify-between">
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 px-6 py-5">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-black text-slate-900">
                      Demandes de visite récentes
                    </h2>
                    {stats.pendingVisits > 0 && (
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-black bg-[#E5C78B] text-[#123C32]">
                        {stats.pendingVisits} à traiter
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Confirmez les créneaux ou contactez directement le visiteur sur WhatsApp.
                  </p>
                </div>

                <div className="flex items-center gap-1.5 bg-[#F8F6F0] p-1 rounded-2xl border border-[#E7E8E3] self-start sm:self-auto">
                  {[
                    { id: 'all', label: `Toutes (${visits.length})` },
                    { id: 'pending', label: `En attente (${stats.pendingVisits})` },
                    { id: 'confirmed', label: `Confirmées (${stats.confirmedVisits})` },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setVisitFilter(tab.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                        visitFilter === tab.id
                          ? 'bg-[#123C32] text-[#E5C78B] shadow-2xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {filteredRecentVisits.length === 0 ? (
                <div className="py-16 px-4 text-center">
                  <div className="mb-3 flex justify-center">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#123C32]/10 text-[#123C32]">
                      <Calendar className="h-7 w-7" />
                    </div>
                  </div>
                  <h3 className="font-extrabold text-slate-800 text-base">
                    Aucune demande de visite dans cette vue
                  </h3>
                  <p className="mt-1 text-xs text-slate-500 max-w-sm mx-auto">
                    Lorsque des clients sollicitent une visite sur vos biens, vous pouvez les accepter ou les contacter ici.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {filteredRecentVisits.map((visit) => {
                    const status = getStatusConfig(visit.status);
                    const visitDate = visit.visit_date || visit.created_at;
                    const propertyTitle =
                      visit.property?.title ||
                      visit.rental_property?.title ||
                      visit.property_title ||
                      'Logement IMOYA';
                    const visitorName =
                      visit.client_name ||
                      (visit.client?.first_name
                        ? `${visit.client.first_name || ''} ${visit.client.last_name || ''}`.trim()
                        : 'Visiteur');
                    const visitorPhone = visit.client_phone || visit.client?.phone || '';
                    const visitorWhatsappUrl = buildWhatsAppUrl(
                      visitorPhone,
                      `Bonjour ${visitorName}, je vous contacte depuis IMOYA suite à votre demande de visite pour « ${propertyTitle} » prévue le ${formatDate(
                        visitDate
                      )}.`
                    );

                    return (
                      <div
                        key={visit.id}
                        className="px-6 py-4.5 transition hover:bg-[#F8F6F0]/60"
                      >
                        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                          <div className="min-w-0 space-y-2">
                            <div className="flex items-center gap-3">
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#123C32]/10 text-[#123C32] font-black text-sm">
                                {(visitorName?.[0] || 'V').toUpperCase()}
                              </div>
                              <div className="min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <h3 className="truncate font-extrabold text-slate-900 text-sm">
                                    {visitorName}
                                  </h3>
                                  <span
                                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${status.className}`}
                                  >
                                    {status.label}
                                  </span>
                                </div>
                                <p className="truncate text-xs text-slate-500 mt-0.5 flex items-center gap-1.5">
                                  <span>{visit.client_email || visit.client?.email || 'Email non renseigné'}</span>
                                  {visitorPhone && (
                                    <span className="inline-flex items-center gap-1">
                                      <span>•</span>
                                      <Phone className="w-3 h-3 shrink-0" />
                                      <span>{visitorPhone}</span>
                                    </span>
                                  )}
                                </p>
                              </div>
                            </div>

                            <div className="pl-13 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                              <span className="font-bold text-[#123C32] inline-flex items-center gap-1">
                                <Home className="w-3.5 h-3.5 shrink-0" />
                                <span>{propertyTitle}</span>
                              </span>
                              <span className="text-slate-500 font-medium inline-flex items-center gap-1">
                                <Calendar className="w-3.5 h-3.5 shrink-0" />
                                <span>
                                  {formatDate(visitDate)}
                                  {visit.visit_time
                                    ? ` à ${visit.visit_time}`
                                    : formatTime(visitDate)
                                    ? ` · ${formatTime(visitDate)}`
                                    : ''}
                                </span>
                              </span>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            {visitorWhatsappUrl && (
                              <a
                                href={visitorWhatsappUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                title="Contacter le visiteur sur WhatsApp"
                                className="inline-flex items-center gap-1.5 rounded-xl bg-[#25D366]/15 hover:bg-[#25D366] text-[#128C7E] hover:text-white border border-[#25D366]/30 px-3 py-1.5 text-xs font-extrabold transition"
                              >
                                <MessageCircle className="w-3.5 h-3.5 fill-current" />
                                <span>WhatsApp</span>
                              </a>
                            )}

                            {visit.status === 'pending' && (
                              <>
                                <button
                                  type="button"
                                  disabled={actionLoading === visit.id}
                                  onClick={() => handleStatusChange(visit.id, 'confirmed')}
                                  className="rounded-xl bg-[#123C32] hover:bg-[#28665A] px-3.5 py-1.5 text-xs font-extrabold text-[#E5C78B] shadow-2xs transition disabled:opacity-50 cursor-pointer"
                                >
                                  {actionLoading === visit.id ? '...' : 'Accepter'}
                                </button>

                                <button
                                  type="button"
                                  disabled={actionLoading === visit.id}
                                  onClick={() => {
                                    setRejectModalVisit(visit);
                                    setRejectReason('');
                                    setRejectReasonError('');
                                  }}
                                  className="rounded-xl bg-rose-50 hover:bg-rose-100 px-3 py-1.5 text-xs font-bold text-rose-700 border border-rose-200 transition disabled:opacity-50 cursor-pointer"
                                >
                                  Refuser
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="border-t border-slate-100 bg-[#F8F6F0]/50 px-6 py-3.5 flex items-center justify-between">
              <span className="text-xs text-slate-500 font-medium">
                {stats.totalVisits} demande{stats.totalVisits > 1 ? 's' : ''} au total
              </span>
              <Link
                to="/visits"
                className="inline-flex items-center gap-1 text-xs font-extrabold text-[#123C32] hover:text-[#28665A]"
              >
                <span>Ouvrir le gestionnaire de visites</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {/* COLONNE DROITE (1/3) : PERFORMANCE & RÉSERVATIONS RÉCENTES */}
          <div className="space-y-6">
            {/* CARTE PERFORMANCE & TAUX D'ACTIVITÉ IMOYA */}
            <div className="relative overflow-hidden rounded-3xl bg-[#123C32] p-6 sm:p-7 text-white shadow-xl border border-[#28665A] space-y-6">
              <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-[#E5C78B]/10 pointer-events-none" />

              <div>
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#E5C78B]">
                  Synthèse & Performance
                </span>
                <h2 className="mt-1 text-lg sm:text-xl font-black text-white">
                  Activité du portefeuille
                </h2>
              </div>

              {/* Taux d'annonces actives */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-300 font-semibold">Annonces actives en ligne</span>
                  <span className="font-extrabold text-[#E5C78B]">
                    {stats.activeProperties} / {stats.totalProperties}
                  </span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-[#E5C78B] transition-all duration-500"
                    style={{
                      width:
                        stats.totalProperties > 0
                          ? `${Math.min(
                              100,
                              (stats.activeProperties / stats.totalProperties) * 100
                            )}%`
                          : '0%',
                    }}
                  />
                </div>
              </div>

              {/* Taux de confirmation (Réservations + Visites) */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <div>
                    <p className="font-semibold text-slate-300">
                      Taux de réponse & confirmation
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {stats.confirmedBookings} séjours • {stats.confirmedVisits} visites
                    </p>
                  </div>
                  <span className="font-black text-white text-sm">
                    {stats.totalVisits + hostBookings.length > 0
                      ? `${Math.round(
                          ((stats.confirmedBookings + stats.confirmedVisits) /
                            (hostBookings.length + stats.totalVisits)) *
                            100
                        )}%`
                      : '100%'}
                  </span>
                </div>

                <div className="h-2.5 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-emerald-400 transition-all duration-700 ease-out"
                    style={{
                      width: `${
                        hostBookings.length + stats.totalVisits > 0
                          ? Math.min(
                              100,
                              ((stats.confirmedBookings + stats.confirmedVisits) /
                                (hostBookings.length + stats.totalVisits)) *
                                100
                            )
                          : 100
                      }%`,
                    }}
                  />
                </div>
              </div>

              {stats.pendingVisits > 0 ? (
                <div className="rounded-2xl border border-[#E5C78B]/40 bg-[#E5C78B]/15 p-4">
                  <div className="flex gap-3">
                    <Clock className="h-5 w-5 shrink-0 text-[#E5C78B] mt-0.5" />
                    <div>
                      <p className="text-xs font-extrabold text-[#E5C78B]">
                        Action recommandée
                      </p>
                      <p className="mt-1 text-xs text-slate-200 leading-relaxed">
                        Vous avez {stats.pendingVisits} demande{stats.pendingVisits > 1 ? 's' : ''} de visite en attente de validation.
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl border border-white/15 bg-white/5 p-4 flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                  <p className="text-xs text-slate-200 font-medium">
                    Toutes vos demandes de visite sont à jour.
                  </p>
                </div>
              )}
            </div>

            {/* DERNIÈRES RÉSERVATIONS REÇUES */}
            <div className="rounded-3xl border border-[#E7E8E3] bg-white p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider">
                  Derniers séjours réservés
                </h3>
                <Link
                  to="/host-bookings"
                  className="text-xs font-extrabold text-[#123C32] hover:underline"
                >
                  Tout voir →
                </Link>
              </div>

              {hostBookings.length === 0 ? (
                <p className="text-xs text-slate-500 py-4 text-center bg-[#F8F6F0] rounded-2xl border border-[#E7E8E3]">
                  Aucune réservation enregistrée pour le moment.
                </p>
              ) : (
                <div className="space-y-3">
                  {hostBookings.slice(0, 3).map((b) => (
                    <Link
                      key={b.id}
                      to={`/bookings/${b.id}`}
                      className="block p-3.5 rounded-2xl bg-[#F8F6F0]/70 hover:bg-[#F8F6F0] border border-[#E7E8E3] transition"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-extrabold text-xs text-slate-900 truncate">
                          {b.property?.title || 'Résidence meublée'}
                        </span>
                        <span className="text-xs font-black text-[#123C32] shrink-0">
                          {formatPrice(b.total_price)} FCFA
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-slate-500 mt-1">
                        <span>
                          {formatDate(b.check_in)} → {formatDate(b.check_out)}
                        </span>
                        <span className="font-bold text-emerald-700">Détails →</span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ========================================================= */}
        {/* 5. DERNIÈRES ANNONCES PUBLIÉES (CATALOGUE PROPRIÉTAIRE)    */}
        {/* ========================================================= */}
        <section className="overflow-hidden rounded-3xl border border-[#E7E8E3] bg-white shadow-xs">
          <div className="flex flex-col gap-3 border-b border-slate-100 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-black text-slate-900">
                Dernières annonces publiées
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {monetizationEnabled
                  ? "Aperçu rapide de vos biens récents avec accès direct au Boost et à l'édition."
                  : "Aperçu rapide de vos biens récents avec accès direct à la gestion et à l'édition."}
              </p>
            </div>
            <Link
              to="/myprops"
              className="inline-flex items-center gap-1 text-xs font-extrabold text-[#123C32] hover:text-[#28665A] transition"
            >
              <span>Gérer l’ensemble de mes annonces ({stats.totalProperties})</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* Alerte informative si des annonces sont mises en pause suite au retour au Plan Gratuit */}
          {monetizationEnabled && planInfo.pausedListings > 0 && (
            <div className="mx-5 mt-4 p-4 rounded-2xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <PauseCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs sm:text-sm font-extrabold text-amber-900">
                    {planInfo.pausedListings} annonce{planInfo.pausedListings > 1 ? 's' : ''} en pause (Limite du plan gratuit atteinte)
                  </p>
                  <p className="text-xs text-amber-800 mt-0.5">
                    Choisissez librement quelles {planInfo.maxQuota} annonces garder actives en mettant en pause une annonce en ligne avant d&apos;en réactiver une autre, ou renouvelez votre abonnement Pro.
                  </p>
                </div>
              </div>
              <Link
                to="/subscriptions"
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#123C32] hover:bg-[#28665A] text-[#E5C78B] text-xs font-black transition shrink-0"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Renouveler mon plan</span>
              </Link>
            </div>
          )}

          {recentProperties.length === 0 ? (
            <div className="py-14 px-4 text-center">
              <div className="mb-3 flex justify-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#123C32]/10 text-[#123C32]">
                  <Building2 className="h-7 w-7" />
                </div>
              </div>
              <h3 className="font-extrabold text-slate-800 text-base">
                Aucune annonce publiée pour le moment
              </h3>
              <p className="mb-5 mt-1 text-xs text-slate-500 max-w-sm mx-auto">
                Commencez à proposer vos résidences meublées, appartements en location, villas ou terrains en quelques clics.
              </p>
              <Link
                to="/addproperty"
                className="inline-flex items-center gap-2 rounded-2xl bg-[#123C32] hover:bg-[#28665A] px-5 py-3 text-xs font-extrabold text-[#E5C78B] shadow-sm transition"
              >
                <Plus className="h-4 w-4" />
                <span>Publier ma première annonce</span>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 divide-y divide-slate-100 md:grid-cols-3 md:divide-x md:divide-y-0">
              {recentProperties.map((property) => {
                const imageUrl = getPropertyCoverImage(property);
                const priceInfo = formatPropertyPrice(property);
                const badge = getListingBadge(property);
                const isPaused = property.status === 'paused';
                const isActive =
                  (property.status === 'published' ||
                    property.status === 'active' ||
                    (!property.status && property.is_available !== false)) &&
                  property.status !== 'sold' &&
                  property.status !== 'archived' &&
                  !isPaused;
                const detailRoute = property.is_dedicated_rental
                  ? `/rentals/${property.id}`
                  : `/properties/${property.id}`;

                return (
                  <div
                    key={property.id}
                    onClick={() => navigate(detailRoute)}
                    className={`group p-5 transition hover:bg-[#F8F6F0]/60 flex flex-col justify-between cursor-pointer ${
                      isPaused ? 'bg-amber-50/30' : ''
                    }`}
                  >
                    <div>
                      <div className="relative h-48 overflow-hidden rounded-2xl bg-slate-100">
                        <img
                          src={imageUrl}
                          alt={property.title || 'Logement'}
                          className={`h-full w-full object-cover transition duration-500 group-hover:scale-105 ${
                            isPaused ? 'grayscale-[35%] opacity-85' : ''
                          }`}
                          loading="lazy"
                        />

                        <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
                          <span
                            className={`rounded-full px-2.5 py-1 text-[10px] font-extrabold text-white shadow-xs ${badge.bgClass}`}
                          >
                            {badge.shortLabel}
                          </span>

                          <span
                            className={`rounded-full px-2.5 py-1 text-[10px] font-extrabold backdrop-blur-xs ${
                              property.status === 'sold'
                                ? 'bg-rose-600 text-white'
                                : isPaused
                                ? 'bg-amber-500 text-slate-950'
                                : property.status === 'archived'
                                ? 'bg-slate-700 text-white'
                                : property.is_available !== false
                                ? 'bg-emerald-600/90 text-white'
                                : 'bg-slate-700/90 text-white'
                            }`}
                          >
                            {property.status === 'sold'
                              ? 'Vendu'
                              : isPaused
                              ? 'En pause'
                              : property.status === 'archived'
                              ? 'Archivé'
                              : property.is_available !== false
                              ? 'En ligne'
                              : 'Masqué'}
                          </span>
                        </div>

                        {property.is_boosted && (
                          <div className="absolute right-3 top-3 z-10">
                            <BoostCountdown
                              boostedUntil={property.boosted_until || property.boost_expires_at}
                              variant="compact"
                              onReboost={() => setBoostConfirmProperty(property)}
                              showReboostButton={false}
                            />
                          </div>
                        )}
                      </div>

                      <div className="mt-4">
                        <h3 className="truncate font-extrabold text-slate-900 text-sm transition group-hover:text-[#123C32]">
                          {property.title || 'Logement sans titre'}
                        </h3>
                        <p className="mt-1 flex items-center gap-1 text-xs text-slate-500 font-medium">
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-[#28665A]" />
                          <span className="truncate">
                            {[property.locality || property.quarter, property.city]
                              .filter(Boolean)
                              .join(', ') || 'Abidjan'}
                          </span>
                        </p>

                        {/* Badge explicite si l'annonce a été mise en pause suite à la limite du plan gratuit */}
                        {isPaused && (
                          <div className="mt-2.5 p-2.5 rounded-xl bg-amber-100/80 border border-amber-300 text-amber-900 text-[11px] font-extrabold flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5">
                              <PauseCircle className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                              <span>En pause (Limite du plan gratuit atteinte)</span>
                            </div>
                          </div>
                        )}

                        {/* Décompte du boost en temps réel */}
                        {property.is_boosted && (
                          <div className="mt-2.5">
                            <BoostCountdown
                              boostedUntil={property.boosted_until || property.boost_expires_at}
                              variant="card"
                              onReboost={() => setBoostConfirmProperty(property)}
                              showReboostButton={false}
                            />
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between pt-3 border-t border-slate-100 gap-2">
                      <div>
                        <span className="font-black text-[#123C32] text-sm">
                          {priceInfo.formattedAmount}
                        </span>
                        <span className="text-[11px] font-bold text-slate-500 ml-1">
                          {priceInfo.label}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {!property.is_dedicated_rental && isPaused && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              handleTogglePropertyPause(property, 'published');
                            }}
                            className="px-2.5 py-1.5 rounded-xl text-xs font-extrabold bg-emerald-600 hover:bg-emerald-700 text-white transition flex items-center gap-1 cursor-pointer shadow-2xs"
                            title="Réactiver cette annonce (si votre quota de 5 annonces le permet)"
                          >
                            <PlayCircle className="w-3.5 h-3.5" />
                            <span>Activer</span>
                          </button>
                        )}

                        {!property.is_dedicated_rental && isActive && planInfo.pausedListings > 0 && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              handleTogglePropertyPause(property, 'paused');
                            }}
                            className="px-2.5 py-1.5 rounded-xl text-xs font-bold bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300 transition flex items-center gap-1 cursor-pointer"
                            title="Mettre en pause cette annonce pour libérer 1 place dans votre quota"
                          >
                            <PauseCircle className="w-3.5 h-3.5" />
                            <span>Pause</span>
                          </button>
                        )}

                        {monetizationEnabled && !isPaused && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              setBoostConfirmProperty(property);
                            }}
                            className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition flex items-center gap-1 cursor-pointer ${
                              property.is_boosted
                                ? 'bg-[#E5C78B] hover:brightness-105 text-[#123C32] shadow-2xs font-black'
                                : 'bg-[#123C32] hover:bg-[#28665A] text-[#E5C78B]'
                            }`}
                            title={
                              property.is_boosted
                                ? 'Prolonger la visibilité de cette annonce de 7 jours'
                                : 'Consommer 1 boost pour mettre en avant ce bien pendant 7 jours'
                            }
                          >
                            <Zap className="w-3 h-3 fill-current" />
                            <span>{property.is_boosted ? 'Prolonger le boost' : 'Booster (7j)'}</span>
                          </button>
                        )}

                        {!property.is_dedicated_rental && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              navigate(
                                `/properties/${property.entity_id || property.id}/edit`
                              );
                            }}
                            title="Modifier cette annonce"
                            className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* ========== PIED DE PAGE DU TABLEAU DE BORD ========== */}
        <div className="flex flex-col items-center justify-between gap-3 text-xs text-slate-500 sm:flex-row border-t border-[#E7E8E3] pt-5">
          <p className="font-semibold text-[#123C32]">
            IMOYA · Tableau de bord Propriétaire & Agence
          </p>
          <button
            type="button"
            onClick={fetchDashboardData}
            className="inline-flex items-center gap-1.5 font-extrabold text-[#123C32] hover:text-[#28665A] transition cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Actualiser les données</span>
          </button>
        </div>
      </div>

      {/* MODALE DE CONFIRMATION DE BOOST 7 JOURS */}
      {boostConfirmProperty && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-[#E7E8E3] animate-in zoom-in-95 duration-200 relative space-y-4">
            <button
              type="button"
              onClick={() => {
                setBoostConfirmProperty(null);
                setBoostErrorMsg('');
                setBoostSuccessMsg('');
              }}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-white flex items-center justify-center font-bold shadow-md shadow-amber-500/25 shrink-0">
                <Zap className="w-6 h-6 fill-current" />
              </div>
              <div>
                <h3 className="text-lg font-black text-slate-900">
                  Mettre en avant cette annonce
                </h3>
                <p className="text-xs text-slate-500 font-medium">
                  {boostConfirmProperty.is_boosted ? 'Prolonger la visibilité' : 'Activation du Boost IMOYA'}
                </p>
              </div>
            </div>

            {/* Récapitulatif du bien */}
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 flex items-center gap-3">
              <img
                src={getPropertyCoverImage(boostConfirmProperty)}
                alt={boostConfirmProperty.title || 'Bien'}
                className="w-14 h-14 rounded-xl object-cover shrink-0"
              />
              <div className="min-w-0 flex-1">
                <p className="font-bold text-slate-900 text-xs truncate">
                  {boostConfirmProperty.title || 'Logement sans titre'}
                </p>
                <p className="text-[11px] text-slate-500 truncate">
                  {[boostConfirmProperty.locality || boostConfirmProperty.quarter, boostConfirmProperty.city].filter(Boolean).join(', ') || 'Abidjan'}
                </p>
                <p className="text-xs font-black text-[#123C32] mt-0.5">
                  {formatPropertyPrice(boostConfirmProperty)?.full}
                </p>
              </div>
            </div>

            {/* Confirmation claire */}
            <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200/80 space-y-2">
              <p className="text-xs font-extrabold text-amber-950">
                Consommer 1 boost pour mettre en avant ce bien pendant 7 jours ?
              </p>
              <p className="text-[11px] text-amber-900/80 leading-relaxed">
                Chaque boost propulse votre annonce en tête des résultats et dans le fil Réels pendant 7 jours.
              </p>
              <div className="pt-2 border-t border-amber-200/60 flex items-center justify-between text-xs font-bold text-amber-950">
                <span>Solde disponible :</span>
                <span className="font-black text-[#123C32]">
                  {planInfo.availableBoosts} jeton{planInfo.availableBoosts > 1 ? 's' : ''} restant{planInfo.availableBoosts > 1 ? 's' : ''}
                </span>
              </div>
            </div>

            {boostErrorMsg && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{boostErrorMsg}</span>
              </div>
            )}

            {boostSuccessMsg && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                <span>{boostSuccessMsg}</span>
              </div>
            )}

            {/* Actions */}
            <div className="flex items-center gap-2.5 pt-2">
              <button
                type="button"
                disabled={boostActionLoading}
                onClick={() => {
                  setBoostConfirmProperty(null);
                  setBoostErrorMsg('');
                }}
                className="flex-1 py-2.5 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs transition cursor-pointer"
              >
                Annuler
              </button>

              {planInfo.availableBoosts > 0 ? (
                <button
                  type="button"
                  disabled={boostActionLoading || Boolean(boostSuccessMsg)}
                  onClick={() => handleExecuteBoost(boostConfirmProperty)}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-[#123C32] hover:bg-[#28665A] text-[#E5C78B] font-extrabold text-xs transition shadow-md disabled:opacity-50 cursor-pointer flex items-center justify-center gap-1.5"
                >
                  {boostActionLoading ? (
                    <span>Application...</span>
                  ) : (
                    <>
                      <Zap className="w-3.5 h-3.5 fill-current" />
                      <span>Confirmer (1 Boost)</span>
                    </>
                  )}
                </button>
              ) : (
                <Link
                  to="/subscriptions"
                  className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-extrabold text-xs transition shadow-md text-center"
                >
                  Recharger mes boosts
                </Link>
              )}
            </div>
          </div>
        </div>
      )}

      {boostingProperty && (
        <BoostModal
          isOpen={Boolean(boostingProperty)}
          onClose={() => {
            setBoostingProperty(null);
            fetchDashboardData();
          }}
          property={boostingProperty}
        />
      )}

      {/* MODALE DE REFUS DE VISITE */}
      {rejectModalVisit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-[#E7E8E3] animate-in zoom-in-95 duration-200 relative space-y-4">
            <button
              type="button"
              onClick={() => {
                if (!actionLoading) {
                  setRejectModalVisit(null);
                  setRejectReason('');
                  setRejectReasonError('');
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
                  Demande de {rejectModalVisit.client_name || 'Visiteur'} pour{' '}
                  {rejectModalVisit.property?.title ||
                    rejectModalVisit.rental_property?.title ||
                    rejectModalVisit.property_title ||
                    'ce bien'}
                  .
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-600 bg-[#F8F6F0] p-3 rounded-2xl border border-[#E7E8E3]">
              Veuillez préciser la raison du refus. Le client recevra immédiatement une notification avec ce motif.
            </p>

            {/* Suggestions rapides */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-slate-600 block">
                Motifs fréquents :
              </label>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_REJECT_REASONS.map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => {
                      setRejectReason(r);
                      setRejectReasonError('');
                    }}
                    className={`text-[11px] px-2.5 py-1 rounded-lg border font-medium transition cursor-pointer text-left ${
                      rejectReason === r
                        ? 'bg-[#123C32] text-[#E5C78B] border-[#123C32] font-bold'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            {/* Textarea obligatoire */}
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
                  if (rejectReasonError) setRejectReasonError('');
                }}
                placeholder="Renseignez le motif du refus (obligatoire)..."
                className="w-full rounded-2xl border border-slate-200 p-3 text-xs text-slate-800 focus:border-[#123C32] focus:outline-none focus:ring-2 focus:ring-[#123C32]/15 transition resize-none placeholder:text-slate-400"
              />
              {rejectReasonError && (
                <p className="text-xs font-bold text-rose-600 flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  <span>{rejectReasonError}</span>
                </p>
              )}
            </div>

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  setRejectModalVisit(null);
                  setRejectReason('');
                  setRejectReasonError('');
                }}
                disabled={actionLoading === rejectModalVisit.id}
                className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition cursor-pointer disabled:opacity-50"
              >
                Annuler
              </button>

              <button
                type="button"
                onClick={handleConfirmRejectVisit}
                disabled={actionLoading === rejectModalVisit.id || !rejectReason.trim()}
                className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold rounded-xl transition shadow-sm active:scale-95 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {actionLoading === rejectModalVisit.id
                  ? 'Refus en cours...'
                  : 'Confirmer le refus'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
