import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Users,
  Building,
  Calendar,
  CreditCard,
  Search,
  RefreshCw,
  CheckCircle2,
  Ban,
  Trash2,
  Eye,
  Clock,
  TrendingUp,
  MapPin,
  X,
  ExternalLink,
  Shield,
  Layers,
  Check,
  AlertTriangle,
  Tag,
  Phone,
  User,
  Flag
} from 'lucide-react';
import api from '../services/api';
import { formatPropertyPrice, getListingBadge, getPropertyCoverImage } from '../utils/propertyHelpers';
import AdminPlansPage from './admin/AdminPlansPage';
import AdminReportsTab from './admin/AdminReportsTab';

const ROLES_MAP = {
  client: { label: 'Client', color: 'bg-blue-50 text-blue-700 border-blue-200' },
  host: { label: 'Hôte Résidence', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  residence_owner: { label: 'Hôte Résidence', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  rental_owner: { label: 'Bailleur', color: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
  individual_host: { label: 'Hôte Particulier', color: 'bg-amber-50 text-amber-700 border-amber-200' },
  agency: { label: 'Agence Immobilière', color: 'bg-purple-50 text-purple-700 border-purple-200' },
  real_estate_company: { label: 'Société Immobilière', color: 'bg-violet-50 text-violet-700 border-violet-200' },
  seller: { label: 'Vendeur', color: 'bg-cyan-50 text-cyan-700 border-cyan-200' },
  admin: { label: 'Administrateur', color: 'bg-rose-50 text-rose-700 border-rose-200 font-bold' }
};

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('overview'); // overview | users | properties | bookings | visits
  const [stats, setStats] = useState(null);

  // Données des onglets
  const [users, setUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('all');

  const [properties, setProperties] = useState([]);
  const [loadingProperties, setLoadingProperties] = useState(false);
  const [propertySearch, setPropertySearch] = useState('');
  const [propertyTypeFilter, setPropertyTypeFilter] = useState('all');

  const [bookings, setBookings] = useState([]);
  const [loadingBookings, setLoadingBookings] = useState(false);
  const [bookingStatusFilter, setBookingStatusFilter] = useState('all');

  const [visits, setVisits] = useState([]);
  const [loadingVisits, setLoadingVisits] = useState(false);
  const [visitStatusFilter, setVisitStatusFilter] = useState('all');

  const [reportsRefreshKey, setReportsRefreshKey] = useState(0);

  // Modales
  const [roleModalUser, setRoleModalUser] = useState(null);
  const [selectedNewRole, setSelectedNewRole] = useState('');
  const [isUpdatingRole, setIsUpdatingRole] = useState(false);

  const [deletePropertyModal, setDeletePropertyModal] = useState(null);
  const [isDeletingProperty, setIsDeletingProperty] = useState(false);

  // Toast
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // ── CHARGEMENT DES STATS ──────────────────────────────────
  const fetchStats = async () => {
    try {
      const res = await api.get('/admin/stats');
      setStats(res.data);
    } catch {
      showToast("Erreur lors du chargement des statistiques.");
    }
  };

  // ── CHARGEMENT DES UTILISATEURS ────────────────────────────
  const fetchUsers = async () => {
    try {
      setLoadingUsers(true);
      const res = await api.get('/admin/users');
      setUsers(res.data?.users || []);
    } catch {
      showToast("Erreur lors du chargement des utilisateurs.");
    } finally {
      setLoadingUsers(false);
    }
  };

  // ── CHARGEMENT DES PROPRIÉTÉS ─────────────────────────────
  const fetchProperties = async () => {
    try {
      setLoadingProperties(true);
      const res = await api.get('/admin/properties');
      setProperties(res.data?.properties || []);
    } catch {
      showToast("Erreur lors du chargement des annonces.");
    } finally {
      setLoadingProperties(false);
    }
  };

  // ── CHARGEMENT DES RÉSERVATIONS ───────────────────────────
  const fetchBookings = async () => {
    try {
      setLoadingBookings(true);
      const res = await api.get('/admin/bookings');
      setBookings(res.data?.bookings || []);
    } catch {
      showToast("Erreur lors du chargement des réservations.");
    } finally {
      setLoadingBookings(false);
    }
  };

  // ── CHARGEMENT DES VISITES ────────────────────────────────
  const fetchVisits = async () => {
    try {
      setLoadingVisits(true);
      const res = await api.get('/admin/visits');
      setVisits(res.data?.visits || []);
    } catch {
      showToast("Erreur lors du chargement des demandes de visites.");
    } finally {
      setLoadingVisits(false);
    }
  };

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    if (tabId === 'users' && users.length === 0) fetchUsers();
    if (tabId === 'properties' && properties.length === 0) fetchProperties();
    if (tabId === 'bookings' && bookings.length === 0) fetchBookings();
    if (tabId === 'visits' && visits.length === 0) fetchVisits();
  };

  useEffect(() => {
    document.title = "Administration • IMOYA";
    let isMounted = true;
    api.get('/admin/stats')
      .then((res) => {
        if (isMounted) setStats(res.data);
      })
      .catch(() => {});
    return () => {
      isMounted = false;
    };
  }, []);

  // ── ACTIONS UTILISATEURS ──────────────────────────────────
  const handleToggleUserStatus = async (user) => {
    try {
      const res = await api.put(`/admin/users/${user.id}/toggle-status`);
      setUsers((prev) => prev.map((u) => (u.id === user.id ? res.data.user : u)));
      showToast(res.data.message);
      fetchStats();
    } catch (err) {
      showToast(err?.response?.data?.error || "Erreur lors de la mise à jour.");
    }
  };

  const handleToggleUserVerify = async (user) => {
    try {
      const res = await api.put(`/admin/users/${user.id}/toggle-verify`);
      setUsers((prev) => prev.map((u) => (u.id === user.id ? res.data.user : u)));
      showToast(res.data.message);
      fetchStats();
    } catch (err) {
      showToast(err?.response?.data?.error || "Erreur lors de la validation.");
    }
  };

  const handleUpdateRole = async () => {
    if (!roleModalUser || !selectedNewRole) return;
    try {
      setIsUpdatingRole(true);
      const res = await api.put(`/admin/users/${roleModalUser.id}/role`, { role: selectedNewRole });
      setUsers((prev) => prev.map((u) => (u.id === roleModalUser.id ? res.data.user : u)));
      showToast(res.data.message);
      setRoleModalUser(null);
      fetchStats();
    } catch (err) {
      showToast(err?.response?.data?.error || "Erreur lors du changement de rôle.");
    } finally {
      setIsUpdatingRole(false);
    }
  };

  // ── ACTIONS PROPRIÉTÉS ────────────────────────────────────
  const handleTogglePropertyStatus = async (prop) => {
    try {
      const res = await api.put(`/admin/properties/${prop.id}/toggle-status`);
      setProperties((prev) => prev.map((p) => (p.id === prop.id ? res.data.property : p)));
      showToast(res.data.message);
      fetchStats();
    } catch (err) {
      showToast(err?.response?.data?.error || "Erreur lors de la modération.");
    }
  };

  const handleDeleteProperty = async () => {
    if (!deletePropertyModal) return;
    try {
      setIsDeletingProperty(true);
      await api.delete(`/admin/properties/${deletePropertyModal.id}`);
      setProperties((prev) => prev.filter((p) => p.id !== deletePropertyModal.id));
      showToast("Annonce supprimée avec succès.");
      setDeletePropertyModal(null);
      fetchStats();
    } catch (err) {
      showToast(err?.response?.data?.error || "Erreur lors de la suppression.");
    } finally {
      setIsDeletingProperty(false);
    }
  };

  // ── ACTIONS RÉSERVATIONS ──────────────────────────────────
  const handleUpdateBookingStatus = async (bookingId, newStatus) => {
    try {
      const res = await api.put(`/admin/bookings/${bookingId}/status`, { status: newStatus });
      setBookings((prev) => prev.map((b) => (b.id === bookingId ? res.data.booking : b)));
      showToast(res.data.message);
      fetchStats();
    } catch (err) {
      showToast(err?.response?.data?.error || "Erreur lors de la mise à jour.");
    }
  };

  // Filtrage local Utilisateurs
  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      if (userRoleFilter !== 'all' && u.role !== userRoleFilter) return false;
      if (userSearch.trim()) {
        const q = userSearch.toLowerCase();
        const fullName = `${u.first_name || ''} ${u.last_name || ''}`.toLowerCase();
        const email = (u.email || '').toLowerCase();
        const phone = (u.phone || '').toLowerCase();
        const comp = (u.company_name || '').toLowerCase();
        return fullName.includes(q) || email.includes(q) || phone.includes(q) || comp.includes(q);
      }
      return true;
    });
  }, [users, userRoleFilter, userSearch]);

  // Filtrage local Propriétés
  const filteredProperties = useMemo(() => {
    return properties.filter((p) => {
      if (propertyTypeFilter !== 'all' && p.listing_type !== propertyTypeFilter) return false;
      if (propertySearch.trim()) {
        const q = propertySearch.toLowerCase();
        const title = (p.title || '').toLowerCase();
        const city = (p.city || '').toLowerCase();
        const locality = (p.locality || p.quarter || '').toLowerCase();
        return title.includes(q) || city.includes(q) || locality.includes(q);
      }
      return true;
    });
  }, [properties, propertyTypeFilter, propertySearch]);

  // Filtrage local Réservations
  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      if (bookingStatusFilter !== 'all' && b.status !== bookingStatusFilter) return false;
      return true;
    });
  }, [bookings, bookingStatusFilter]);

  // Filtrage local Visites
  const filteredVisits = useMemo(() => {
    return visits.filter((v) => {
      if (visitStatusFilter !== 'all' && v.status !== visitStatusFilter) return false;
      return true;
    });
  }, [visits, visitStatusFilter]);

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col selection:bg-rose-500 selection:text-white">
      
      {/* ── TOAST NOTIFICATION ── */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-rose-600 text-white px-5 py-3.5 rounded-2xl shadow-2xl flex items-center gap-3 border border-rose-500 animate-in fade-in slide-in-from-bottom-5 duration-300">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span className="text-sm font-semibold">{toastMessage}</span>
          <button onClick={() => setToastMessage(null)} className="ml-2 opacity-70 hover:opacity-100">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* ── BARRE D'EN-TÊTE ADMIN ── */}
      <header className="bg-slate-950/80 backdrop-blur-md border-b border-slate-800 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-rose-500 to-purple-600 flex items-center justify-center shadow-lg shadow-rose-500/20">
              <ShieldCheck className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-black text-lg text-white tracking-tight">IMOYA Admin</span>
                <span className="px-2 py-0.5 rounded-md bg-[#E5C78B]/20 text-[#E5C78B] text-[10px] font-black uppercase tracking-wider border border-[#E5C78B]/30">
                  Superuser
                </span>
              </div>
              <p className="text-xs text-slate-400">Panneau de contrôle et modération</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                fetchStats();
                if (activeTab === 'users') fetchUsers();
                if (activeTab === 'properties') fetchProperties();
                if (activeTab === 'bookings') fetchBookings();
                if (activeTab === 'visits') fetchVisits();
                if (activeTab === 'reports') setReportsRefreshKey((k) => k + 1);
              }}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold border border-slate-700 transition cursor-pointer"
              title="Rafraîchir les données"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Actualiser</span>
            </button>

            <Link
              to="/"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold border border-slate-700 transition"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Voir le site</span>
            </Link>
          </div>
        </div>

        {/* ── NAVIGATION PAR ONGLETS ── */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-slate-800/80">
          <nav className="flex space-x-2 sm:space-x-4 overflow-x-auto py-2.5">
            {[
              { id: 'overview', label: "Vue d'ensemble", icon: TrendingUp },
              { id: 'users', label: 'Utilisateurs', icon: Users, count: stats?.users?.total },
              { id: 'properties', label: 'Annonces & Modération', icon: Building, count: stats?.properties?.total },
              { id: 'bookings', label: 'Réservations', icon: Calendar, count: stats?.bookings?.total },
              { id: 'visits', label: 'Demandes de Visite', icon: Clock, count: stats?.visits?.total },
              {
                id: 'reports',
                label: 'Signalements',
                icon: Flag,
                count: stats?.reports?.pending ?? 0,
                isAlert: (stats?.reports?.pending || 0) > 0
              },
              { id: 'plans', label: 'Plans & Tarifs', icon: Tag, count: stats?.subscriptions?.active }
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => handleTabChange(tab.id)}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'bg-rose-600 text-white shadow-md shadow-rose-600/30'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                  {tab.count !== undefined && (
                    <span
                      className={`text-[11px] px-1.5 py-0.2 rounded-md ${
                        isActive
                          ? 'bg-white/20 text-white'
                          : tab.isAlert
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 font-black'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* ── CONTENU PRINCIPAL ── */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 w-full">

        {/* 1. ONGLET VUE D'ENSEMBLE */}
        {activeTab === 'overview' && (
          <div className="space-y-8 animate-in fade-in duration-300">
            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              <div className="bg-slate-800/80 rounded-3xl p-6 border border-slate-700/80 shadow-lg relative overflow-hidden">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Utilisateurs</span>
                  <div className="w-9 h-9 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center">
                    <Users className="w-5 h-5" />
                  </div>
                </div>
                <div className="text-3xl font-black text-white">{stats?.users?.total ?? '--'}</div>
                <div className="flex items-center gap-2 text-xs text-slate-400 mt-2">
                  <span className="text-emerald-400 font-bold">{stats?.users?.verified ?? 0} vérifiés</span>
                  <span>•</span>
                  <span>{stats?.users?.recent_30d ?? 0} ce mois</span>
                </div>
              </div>

              <div className="bg-slate-800/80 rounded-3xl p-6 border border-slate-700/80 shadow-lg relative overflow-hidden">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Annonces publiées</span>
                  <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                    <Building className="w-5 h-5" />
                  </div>
                </div>
                <div className="text-3xl font-black text-white">{stats?.properties?.total ?? '--'}</div>
                <div className="flex items-center gap-2 text-xs text-slate-400 mt-2">
                  <span className="text-emerald-400 font-bold">{stats?.properties?.active ?? 0} actives</span>
                  <span>•</span>
                  <span className="text-amber-400">{stats?.properties?.inactive ?? 0} masquées</span>
                </div>
              </div>

              <div className="bg-slate-800/80 rounded-3xl p-6 border border-slate-700/80 shadow-lg relative overflow-hidden">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Réservations</span>
                  <div className="w-9 h-9 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center">
                    <Calendar className="w-5 h-5" />
                  </div>
                </div>
                <div className="text-3xl font-black text-white">{stats?.bookings?.total ?? '--'}</div>
                <div className="flex items-center gap-2 text-xs text-slate-400 mt-2">
                  <span className="text-indigo-400 font-bold">{stats?.bookings?.confirmed ?? 0} confirmées</span>
                  <span>•</span>
                  <span>{stats?.bookings?.pending ?? 0} en attente</span>
                </div>
              </div>

              <div className="bg-slate-800/80 rounded-3xl p-6 border border-slate-700/80 shadow-lg relative overflow-hidden">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Volume d'affaires</span>
                  <div className="w-9 h-9 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center">
                    <CreditCard className="w-5 h-5" />
                  </div>
                </div>
                <div className="text-2xl sm:text-3xl font-black text-white">
                  {stats?.bookings?.revenue_cfa ? Number(stats.bookings.revenue_cfa).toLocaleString('fr-FR') : '0'} <span className="text-sm font-semibold text-rose-400">FCFA</span>
                </div>
                <div className="text-xs text-slate-400 mt-2">
                  Cumul des séjours confirmés & validés
                </div>
              </div>
            </div>

            {/* Répartition par rôles et par types d'annonces */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* Répartition Utilisateurs */}
              <div className="bg-slate-800/60 rounded-3xl p-6 border border-slate-700/80">
                <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
                  <Users className="w-5 h-5 text-rose-500" />
                  <span>Répartition des comptes par profil</span>
                </h3>
                <div className="space-y-3">
                  {stats?.users?.by_role && Object.entries(stats.users.by_role).map(([role, count]) => {
                    const rConfig = ROLES_MAP[role] || { label: role };
                    const total = stats.users.total || 1;
                    const pct = Math.round((count / total) * 100);
                    return (
                      <div key={role} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="font-semibold text-slate-300">{rConfig.label}</span>
                          <span className="text-slate-400">{count} ({pct}%)</span>
                        </div>
                        <div className="w-full bg-slate-700 rounded-full h-2 overflow-hidden">
                          <div className="bg-rose-500 h-full rounded-full" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Répartition Annonces */}
              <div className="bg-slate-800/60 rounded-3xl p-6 border border-slate-700/80">
                <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
                  <Layers className="w-5 h-5 text-indigo-400" />
                  <span>Annonces par typologie de biens</span>
                </h3>
                <div className="space-y-3">
                  {stats?.properties?.by_type && Object.entries(stats.properties.by_type).map(([t, count]) => {
                    const badge = getListingBadge(t);
                    const total = stats.properties.total || 1;
                    const pct = Math.round((count / total) * 100);
                    return (
                      <div key={t} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="font-semibold text-slate-300">{badge.label}</span>
                          <span className="text-slate-400">{count} ({pct}%)</span>
                        </div>
                        <div className="w-full bg-slate-700 rounded-full h-2 overflow-hidden">
                          <div className="bg-indigo-500 h-full rounded-full" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

            </div>

            {/* Raccourcis d'administration */}
            <div className="bg-gradient-to-r from-rose-900/40 via-slate-800/80 to-purple-900/40 rounded-3xl p-6 sm:p-8 border border-slate-700/80 flex flex-col sm:flex-row items-center justify-between gap-6">
              <div className="space-y-1 text-center sm:text-left">
                <h4 className="text-lg font-black text-white">Action rapide requise ?</h4>
                <p className="text-xs sm:text-sm text-slate-300">
                  {stats?.visits?.pending ?? 0} demandes de visites en attente et {stats?.properties?.inactive ?? 0} annonces désactivées.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  onClick={() => handleTabChange('properties')}
                  className="px-5 py-2.5 rounded-xl bg-white text-slate-900 font-bold text-xs hover:bg-slate-100 transition"
                >
                  Modérer les annonces
                </button>
                <button
                  onClick={() => handleTabChange('users')}
                  className="px-5 py-2.5 rounded-xl bg-rose-600 text-white font-bold text-xs hover:bg-rose-500 transition"
                >
                  Gérer les utilisateurs
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 2. ONGLET UTILISATEURS */}
        {activeTab === 'users' && (
          <div className="space-y-6 animate-in fade-in duration-300">
            {/* Barre de recherche et filtre de rôle */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="Rechercher par nom, email, téléphone..."
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-800 border border-slate-700 rounded-2xl text-xs sm:text-sm text-white placeholder-slate-400 focus:outline-none focus:border-rose-500"
                />
              </div>

              <div className="flex items-center gap-2 overflow-x-auto">
                <select
                  value={userRoleFilter}
                  onChange={(e) => setUserRoleFilter(e.target.value)}
                  className="px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-2xl text-xs font-semibold text-slate-300 focus:outline-none"
                >
                  <option value="all">Tous les rôles</option>
                  <option value="client">Clients</option>
                  <option value="host">Hôtes Résidence</option>
                  <option value="rental_owner">Bailleurs</option>
                  <option value="individual_host">Hôtes Particuliers</option>
                  <option value="agency">Agences</option>
                  <option value="real_estate_company">Sociétés Immobilières</option>
                  <option value="seller">Vendeurs</option>
                  <option value="admin">Administrateurs</option>
                </select>
              </div>
            </div>

            {/* Tableau des utilisateurs */}
            <div className="bg-slate-800/80 rounded-3xl border border-slate-700/80 overflow-hidden shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-slate-900/60 border-b border-slate-700/80 text-slate-400 font-bold uppercase text-[11px] tracking-wider">
                      <th className="py-4 px-6">Utilisateur</th>
                      <th className="py-4 px-4">Rôle</th>
                      <th className="py-4 px-4">Statut Compte</th>
                      <th className="py-4 px-4">Email Vérifié</th>
                      <th className="py-4 px-4">Date Inscription</th>
                      <th className="py-4 px-6 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-700/50">
                    {loadingUsers ? (
                      <tr>
                        <td colSpan="6" className="py-12 text-center text-slate-400">
                          <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-rose-500" />
                          <span>Chargement des utilisateurs...</span>
                        </td>
                      </tr>
                    ) : filteredUsers.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="py-12 text-center text-slate-400">
                          Aucun utilisateur trouvé.
                        </td>
                      </tr>
                    ) : (
                      filteredUsers.map((u) => {
                        const rBadge = ROLES_MAP[u.role] || { label: u.role, color: 'bg-slate-700 text-slate-300' };
                        return (
                          <tr key={u.id} className="hover:bg-slate-700/30 transition-colors">
                            <td className="py-4 px-6">
                              <div className="flex items-center gap-3">
                                <div className="w-9 h-9 rounded-full bg-slate-700 text-rose-400 font-bold flex items-center justify-center shrink-0 border border-slate-600">
                                  {u.first_name ? u.first_name[0].toUpperCase() : 'U'}
                                </div>
                                <div>
                                  <div className="font-bold text-white">
                                    {u.first_name} {u.last_name}
                                    {u.company_name && (
                                      <span className="text-slate-400 font-normal ml-1">({u.company_name})</span>
                                    )}
                                  </div>
                                  <div className="text-xs text-slate-400">{u.email}</div>
                                  {u.phone && (
                                    <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                                      <Phone className="w-3 h-3 shrink-0" />
                                      <span>{u.phone}</span>
                                    </div>
                                  )}
                                </div>
                              </div>
                            </td>

                            <td className="py-4 px-4">
                              <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${rBadge.color}`}>
                                {rBadge.label}
                              </span>
                            </td>

                            <td className="py-4 px-4">
                              {u.is_active ? (
                                <span className="inline-flex items-center gap-1.5 text-xs text-emerald-400 font-semibold">
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  <span>Actif</span>
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1.5 text-xs text-rose-400 font-semibold">
                                  <Ban className="w-3.5 h-3.5" />
                                  <span>Bloqué</span>
                                </span>
                              )}
                            </td>

                            <td className="py-4 px-4">
                              {u.is_verified ? (
                                <span className="text-emerald-400 text-xs font-bold">Vérifié</span>
                              ) : (
                                <span className="text-amber-400 text-xs font-semibold">En attente</span>
                              )}
                            </td>

                            <td className="py-4 px-4 text-slate-400 text-xs">
                              {u.created_at ? new Date(u.created_at).toLocaleDateString('fr-FR') : '--'}
                            </td>

                            <td className="py-4 px-6 text-right">
                              <div className="flex items-center justify-end gap-2">
                                <button
                                  onClick={() => {
                                    setRoleModalUser(u);
                                    setSelectedNewRole(u.role);
                                  }}
                                  className="px-2.5 py-1 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs font-semibold transition"
                                  title="Changer le rôle"
                                >
                                  Rôle
                                </button>

                                <button
                                  onClick={() => handleToggleUserVerify(u)}
                                  className="px-2.5 py-1 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs font-semibold transition"
                                  title="Basculer statut vérifié"
                                >
                                  {u.is_verified ? 'Dé-vérifier' : 'Vérifier'}
                                </button>

                                <button
                                  onClick={() => handleToggleUserStatus(u)}
                                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
                                    u.is_active
                                      ? 'bg-rose-500/20 text-rose-300 hover:bg-rose-500/30'
                                      : 'bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30'
                                  }`}
                                  title={u.is_active ? 'Bloquer le compte' : 'Débloquer le compte'}
                                >
                                  {u.is_active ? 'Bloquer' : 'Activer'}
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 3. ONGLET ANNONCES ET MODÉRATION */}
        {activeTab === 'properties' && (
          <div className="space-y-6 animate-in fade-in duration-300">
            {/* Barre de recherche et type */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={propertySearch}
                  onChange={(e) => setPropertySearch(e.target.value)}
                  placeholder="Rechercher par titre, ville, quartier..."
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-800 border border-slate-700 rounded-2xl text-xs sm:text-sm text-white placeholder-slate-400 focus:outline-none focus:border-rose-500"
                />
              </div>

              <select
                value={propertyTypeFilter}
                onChange={(e) => setPropertyTypeFilter(e.target.value)}
                className="px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-2xl text-xs font-semibold text-slate-300 focus:outline-none"
              >
                <option value="all">Toutes les catégories</option>
                <option value="residence">Résidences Meublées</option>
                <option value="rental">Locations Mensuelles</option>
                <option value="sale_house">Maisons en Vente</option>
                <option value="sale_land">Terrains en Vente</option>
                <option value="rent_land">Terrains en Location</option>
              </select>
            </div>

            {/* Grille des annonces */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {loadingProperties ? (
                <div className="col-span-full py-16 text-center text-slate-400">
                  <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-2 text-rose-500" />
                  <span>Chargement des annonces...</span>
                </div>
              ) : filteredProperties.length === 0 ? (
                <div className="col-span-full py-16 text-center text-slate-400">
                  Aucune annonce ne correspond à vos critères.
                </div>
              ) : (
                filteredProperties.map((prop) => {
                  const badge = getListingBadge(prop);
                  const priceInfo = formatPropertyPrice(prop);
                  const imgUrl = getPropertyCoverImage(prop);
                  const location = [prop.locality || prop.quarter, prop.city].filter(Boolean).join(', ') || prop.city || 'Abidjan';

                  return (
                    <div
                      key={prop.id}
                      className="bg-slate-800/80 rounded-3xl border border-slate-700/80 overflow-hidden shadow-lg flex flex-col justify-between group"
                    >
                      <div>
                        {/* Image avec badges */}
                        <div className="relative h-44 bg-slate-900 overflow-hidden">
                          {imgUrl ? (
                            <img
                              src={imgUrl}
                              alt={prop.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-slate-500">
                              <Building className="w-10 h-10" />
                            </div>
                          )}
                          <div className="absolute top-3 left-3 bg-slate-950/80 backdrop-blur-xs text-white text-[11px] font-bold px-2.5 py-1 rounded-xl">
                            {badge.shortLabel}
                          </div>
                          <div
                            className={`absolute top-3 right-3 text-[11px] font-bold px-2.5 py-1 rounded-xl backdrop-blur-xs ${
                              prop.is_active
                                ? 'bg-emerald-500/90 text-white'
                                : 'bg-rose-500/90 text-white'
                            }`}
                          >
                            {prop.is_active ? 'Publiée' : 'Masquée'}
                          </div>
                        </div>

                        {/* Contenu */}
                        <div className="p-5 space-y-2">
                          <h4 className="font-bold text-white text-base line-clamp-1" title={prop.title}>
                            {prop.title}
                          </h4>
                          <div className="flex items-center gap-1.5 text-xs text-slate-400">
                            <MapPin className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                            <span className="truncate">{location}</span>
                          </div>
                          <div className="font-extrabold text-sm text-rose-400 pt-1">
                            {priceInfo.full}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            Hôte : {prop.host?.email || prop.host_id || 'ID Masqué'}
                          </div>
                        </div>
                      </div>

                      {/* Actions modération */}
                      <div className="p-4 bg-slate-900/60 border-t border-slate-700/80 flex items-center justify-between gap-2">
                        <Link
                          to={`/properties/${prop.id}`}
                          target="_blank"
                          className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-1.5 transition"
                          title="Voir sur le site"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Voir</span>
                        </Link>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleTogglePropertyStatus(prop)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                              prop.is_active
                                ? 'bg-amber-500/20 text-amber-300 hover:bg-amber-500/30'
                                : 'bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30'
                            }`}
                          >
                            {prop.is_active ? 'Masquer' : 'Activer'}
                          </button>

                          <button
                            onClick={() => setDeletePropertyModal(prop)}
                            className="p-2 rounded-xl bg-rose-500/20 text-rose-300 hover:bg-rose-500/30 transition cursor-pointer"
                            title="Supprimer définitivement"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* 4. ONGLET RÉSERVATIONS */}
        {activeTab === 'bookings' && (
          <div className="space-y-6 animate-in fade-in duration-300">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-white text-base">Suivi centralisé des séjours et réservations</h3>
              <select
                value={bookingStatusFilter}
                onChange={(e) => setBookingStatusFilter(e.target.value)}
                className="px-3.5 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs font-semibold text-slate-300 focus:outline-none"
              >
                <option value="all">Tous les statuts</option>
                <option value="pending">En attente</option>
                <option value="confirmed">Confirmées</option>
                <option value="completed">Terminées</option>
                <option value="cancelled">Annulées</option>
                <option value="refunded">Remboursées</option>
              </select>
            </div>

            <div className="bg-slate-800/80 rounded-3xl border border-slate-700/80 overflow-hidden shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-slate-900/60 border-b border-slate-700/80 text-slate-400 font-bold uppercase text-[11px] tracking-wider">
                      <th className="py-4 px-6">ID & Logement</th>
                      <th className="py-4 px-4">Voyageur</th>
                      <th className="py-4 px-4">Dates de séjour</th>
                      <th className="py-4 px-4">Montant total</th>
                      <th className="py-4 px-4">Statut</th>
                      <th className="py-4 px-6 text-right">Modifier statut</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-700/50">
                    {loadingBookings ? (
                      <tr>
                        <td colSpan="6" className="py-12 text-center text-slate-400">
                          <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-rose-500" />
                          <span>Chargement des réservations...</span>
                        </td>
                      </tr>
                    ) : filteredBookings.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="py-12 text-center text-slate-400">
                          Aucune réservation trouvée.
                        </td>
                      </tr>
                    ) : (
                      filteredBookings.map((b) => (
                        <tr key={b.id} className="hover:bg-slate-700/30 transition-colors">
                          <td className="py-4 px-6">
                            <div className="font-bold text-white line-clamp-1">
                              {b.property?.title || 'Résidence de vacances'}
                            </div>
                            <div className="text-[11px] text-slate-400 font-mono">#{b.id.substring(0, 8)}</div>
                          </td>

                          <td className="py-4 px-4">
                            <div className="font-semibold text-slate-200">
                              {b.client ? `${b.client.first_name} ${b.client.last_name}` : 'Client'}
                            </div>
                            <div className="text-xs text-slate-400">{b.client?.email}</div>
                          </td>

                          <td className="py-4 px-4 text-xs text-slate-300">
                            <div>Du {b.start_date}</div>
                            <div>Au {b.end_date}</div>
                          </td>

                          <td className="py-4 px-4 font-black text-rose-400">
                            {Number(b.total_price || 0).toLocaleString('fr-FR')} FCFA
                          </td>

                          <td className="py-4 px-4">
                            <span
                              className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                                b.status === 'confirmed'
                                  ? 'bg-emerald-500/20 text-emerald-300'
                                  : b.status === 'completed'
                                  ? 'bg-blue-500/20 text-blue-300'
                                  : b.status === 'pending'
                                  ? 'bg-amber-500/20 text-amber-300'
                                  : 'bg-rose-500/20 text-rose-300'
                              }`}
                            >
                              {b.status}
                            </span>
                          </td>

                          <td className="py-4 px-6 text-right">
                            <select
                              value={b.status}
                              onChange={(e) => handleUpdateBookingStatus(b.id, e.target.value)}
                              className="bg-slate-700 text-xs font-semibold text-white px-2.5 py-1 rounded-lg border border-slate-600 focus:outline-none"
                            >
                              <option value="pending">pending</option>
                              <option value="confirmed">confirmed</option>
                              <option value="completed">completed</option>
                              <option value="cancelled">cancelled</option>
                              <option value="refunded">refunded</option>
                            </select>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 5. ONGLET DEMANDES DE VISITES */}
        {activeTab === 'visits' && (
          <div className="space-y-6 animate-in fade-in duration-300">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-white text-base">Demandes de visite sur le parc immobilier</h3>
              <select
                value={visitStatusFilter}
                onChange={(e) => setVisitStatusFilter(e.target.value)}
                className="px-3.5 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs font-semibold text-slate-300 focus:outline-none"
              >
                <option value="all">Tous les statuts</option>
                <option value="pending">En attente</option>
                <option value="confirmed">Confirmées</option>
                <option value="completed">Effectuées</option>
                <option value="cancelled">Annulées</option>
                <option value="rejected">Refusées</option>
              </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {loadingVisits ? (
                <div className="col-span-full py-16 text-center text-slate-400">
                  <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-2 text-rose-500" />
                  <span>Chargement des visites...</span>
                </div>
              ) : filteredVisits.length === 0 ? (
                <div className="col-span-full py-16 text-center text-slate-400">
                  Aucune demande de visite enregistrée.
                </div>
              ) : (
                filteredVisits.map((v) => (
                  <div key={v.id} className="bg-slate-800/80 rounded-3xl p-5 border border-slate-700/80 space-y-3">
                    <div className="flex justify-between items-start gap-2">
                      <h4 className="font-bold text-white text-sm line-clamp-1">
                        {v.property?.title || v.property_title || 'Logement'}
                      </h4>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-700 text-slate-300">
                        {v.status}
                      </span>
                    </div>

                    <div className="space-y-1 text-xs text-slate-400">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                        <span>Date : <strong className="text-slate-200">{v.visit_date}</strong> {v.visit_time && `(${v.visit_time})`}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                        <span>Demandeur : <span className="text-slate-200">{v.client_name || 'Anonyme'}</span></span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                        <span>Téléphone : <span className="text-slate-200">{v.client_phone}</span></span>
                      </div>
                    </div>

                    {v.message && (
                      <p className="text-[11px] text-slate-400 italic bg-slate-900/60 p-2.5 rounded-xl">
                        « {v.message} »
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* 6. ONGLET SIGNALEMENTS D'OFFRES */}
        {activeTab === 'reports' && (
          <AdminReportsTab
            onNotify={showToast}
            onStatsChange={fetchStats}
            refreshKey={reportsRefreshKey}
          />
        )}

        {/* 7. ONGLET GESTION DES PLANS & TARIFS */}
        {activeTab === 'plans' && (
          <AdminPlansPage embedded={true} />
        )}

      </main>

      {/* ── MODALE MODIFIER LE RÔLE ── */}
      {roleModalUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in">
          <div className="bg-slate-800 rounded-3xl max-w-md w-full p-6 border border-slate-700 shadow-2xl relative">
            <button
              onClick={() => setRoleModalUser(null)}
              className="absolute top-5 right-5 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="w-10 h-10 rounded-2xl bg-rose-500/20 text-rose-400 flex items-center justify-center mb-4">
              <Shield className="w-5 h-5" />
            </div>

            <h3 className="text-lg font-black text-white mb-1">Modifier le rôle</h3>
            <p className="text-xs text-slate-400 mb-4">
              Attribuez un nouveau niveau d'autorisation pour <strong>{roleModalUser.email}</strong>.
            </p>

            <div className="space-y-3 mb-6">
              {[
                { id: 'client', label: 'Client (Voyageur / Locataire)' },
                { id: 'host', label: 'Hôte Résidence de vacances' },
                { id: 'rental_owner', label: 'Bailleur Location Mensuelle' },
                { id: 'individual_host', label: 'Hôte Particulier' },
                { id: 'agency', label: 'Agence Immobilière' },
                { id: 'real_estate_company', label: 'Société Immobilière' },
                { id: 'seller', label: 'Vendeur' },
                { id: 'admin', label: 'Administrateur (Accès Total)' }
              ].map((r) => (
                <label
                  key={r.id}
                  onClick={() => setSelectedNewRole(r.id)}
                  className={`flex items-center justify-between p-3 rounded-xl border text-xs font-semibold cursor-pointer transition ${
                    selectedNewRole === r.id
                      ? 'bg-rose-600/20 border-rose-500 text-white'
                      : 'bg-slate-900/60 border-slate-700 text-slate-300 hover:bg-slate-700/50'
                  }`}
                >
                  <span>{r.label}</span>
                  {selectedNewRole === r.id && <Check className="w-4 h-4 text-rose-400" />}
                </label>
              ))}
            </div>

            <div className="flex items-center justify-end gap-3">
              <button
                onClick={() => setRoleModalUser(null)}
                className="px-4 py-2 rounded-xl bg-slate-700 text-slate-300 text-xs font-bold hover:bg-slate-600 transition"
              >
                Annuler
              </button>
              <button
                onClick={handleUpdateRole}
                disabled={isUpdatingRole}
                className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition flex items-center gap-2"
              >
                {isUpdatingRole ? 'Mise à jour...' : 'Confirmer le rôle'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── MODALE SUPPRESSION ANNONCE ── */}
      {deletePropertyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in">
          <div className="bg-slate-800 rounded-3xl max-w-md w-full p-6 border border-slate-700 shadow-2xl relative">
            <button
              onClick={() => setDeletePropertyModal(null)}
              className="absolute top-5 right-5 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="w-10 h-10 rounded-2xl bg-rose-500/20 text-rose-400 flex items-center justify-center mb-4">
              <AlertTriangle className="w-5 h-5" />
            </div>

            <h3 className="text-lg font-black text-white mb-1">Supprimer l'annonce ?</h3>
            <p className="text-xs text-slate-400 mb-6">
              Êtes-vous sûr de vouloir supprimer définitivement l'annonce <strong>« {deletePropertyModal.title} »</strong> ? Cette action est irréversible.
            </p>

            <div className="flex items-center justify-end gap-3">
              <button
                onClick={() => setDeletePropertyModal(null)}
                className="px-4 py-2 rounded-xl bg-slate-700 text-slate-300 text-xs font-bold hover:bg-slate-600 transition"
              >
                Annuler
              </button>
              <button
                onClick={handleDeleteProperty}
                disabled={isDeletingProperty}
                className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition flex items-center gap-2"
              >
                {isDeletingProperty ? 'Suppression...' : 'Supprimer définitivement'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
