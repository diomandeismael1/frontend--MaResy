import { useEffect, useMemo, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";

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
  Check,
  ArrowRight,
  ShieldCheck,
  Building,
  X,
  Ban,
} from "lucide-react";

import api from "../services/api";
import { fetchMyProperties } from "../features/properties/myPropertiesSlice";
import { fetchMyRentalProperties } from "../features/properties/myRentalPropertiesSlice";
import { fetchHostBookings } from "../features/bookings/bookingSlice";
import { getPropertyCoverImage } from "../utils/propertyHelpers";
import BoostModal from "../components/property/BoostModal";

// ============================================================
// HELPERS
// ============================================================

const formatPrice = (value) => {
  if (value === null || value === undefined || value === "" || isNaN(value)) return "0";
  return Number(value).toLocaleString("fr-FR");
};

const formatDate = (date) => {
  if (!date) return "Date inconnue";
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return "Date inconnue";
  return d.toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const formatTime = (date) => {
  if (!date) return "";
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleTimeString("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getStatusConfig = (status) => {
  switch (status) {
    case "confirmed":
      return {
        label: "Confirmée",
        className: "bg-emerald-50 text-emerald-700 ring-emerald-600/20 border border-emerald-200",
      };
    case "rejected":
    case "cancelled":
      return {
        label: "Refusée",
        className: "bg-rose-50 text-rose-700 ring-rose-600/20 border border-rose-200",
      };
    case "completed":
      return {
        label: "Terminée",
        className: "bg-blue-50 text-blue-700 ring-blue-600/20 border border-blue-200",
      };
    case "pending":
    default:
      return {
        label: "En attente",
        className: "bg-amber-50 text-amber-700 ring-amber-600/20 border border-amber-200",
      };
  }
};

// ============================================================
// SUB-COMPONENTS
// ============================================================

function StatCard({ title, value, icon, accent, footer }) {
  return (
    <div className="group relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm transition-all duration-300 hover:shadow-md">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{title}</p>
          <p
            className={`mt-2 text-3xl font-black tracking-tight ${accent || "text-slate-900"
              }`}
          >
            {value}
          </p>
        </div>
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-50 text-slate-600 transition duration-300 group-hover:scale-105 border border-slate-100">
          {icon}
        </div>
      </div>
      {footer && <div className="mt-5 text-xs text-slate-500 font-medium">{footer}</div>}
    </div>
  );
}

function QuickAction({ to, icon, title, description, color }) {
  const colors = {
    rose: "hover:border-rose-300 bg-rose-50 text-rose-600",
    blue: "hover:border-blue-300 bg-blue-50 text-blue-600",
    amber: "hover:border-amber-300 bg-amber-50 text-amber-600",
    purple: "hover:border-purple-300 bg-purple-50 text-purple-600",
    emerald: "hover:border-emerald-300 bg-emerald-50 text-emerald-600",
  };

  return (
    <Link
      to={to}
      className="group rounded-3xl border border-slate-200/80 bg-white p-5 transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5"
    >
      <div
        className={`mb-3 flex h-11 w-11 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-110 ${colors[color]}`}
      >
        {icon}
      </div>
      <h3 className="font-bold text-slate-800 text-sm">{title}</h3>
      <p className="mt-1 text-xs text-slate-400 leading-relaxed">{description}</p>
    </Link>
  );
}

// ============================================================
// MAIN COMPONENT
// ============================================================

export default function Dashboard() {
  const dispatch = useDispatch();

  const { user } = useSelector((s) => s.auth);
  const { properties = [] } = useSelector((state) => state.myProperties);
  const { rentalProperties = [] } = useSelector(
    (state) => state.myRentalProperties
  );
  const { hostBookings = [] } = useSelector((state) => state.bookings);
  const role = user?.role;
  const isCompany = user?.account_type === "company" || role === "real_estate_company" || role === "agency";

  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [error, setError] = useState(null);
  const [boostingProperty, setBoostingProperty] = useState(null);
  const [rejectModalVisit, setRejectModalVisit] = useState(null);
  const [rejectReason, setRejectReason] = useState("");
  const [rejectReasonError, setRejectReasonError] = useState("");

  const QUICK_REJECT_REASONS = [
    "Créneau horaire indisponible",
    "Logement déjà réservé ou loué",
    "Dossier incomplet",
    "Autre motif",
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
      const visitsRes = await api.get("/visit-requests/host");
      const rawVisits = visitsRes.data;
      const visitsList =
        rawVisits?.visit_requests ||
        rawVisits?.visits?.visit_requests ||
        rawVisits?.visits ||
        (Array.isArray(rawVisits) ? rawVisits : []);

      setVisits(visitsList);
    } catch (err) {
      console.error("Erreur chargement dashboard :", err);
      setError(
        err.response?.data?.error ||
        "Impossible de charger les demandes de visite."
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
        map.set(String(p.id), p);
      }
    });
    return Array.from(map.values());
  }, [properties, rentalProperties]);

  // ------------------ STATISTIQUES ET CALCULS ------------------
  const stats = useMemo(() => {
    const totalProperties = allProperties.length;
    const soldProperties = allProperties.filter((p) => p.status === "sold").length;
    const activeProperties = allProperties.filter(
      (p) => (p.status === "published" || (!p.status && p.is_available !== false)) && p.status !== "sold" && p.status !== "archived"
    ).length;
    const inactiveProperties = totalProperties - activeProperties;

    const totalVisits = visits.length;
    const pendingVisits = visits.filter((v) => v.status === "pending").length;
    const confirmedVisits = visits.filter(
      (v) => v.status === "confirmed"
    ).length;
    const cancelledVisits = visits.filter(
      (v) => v.status === "rejected" || v.status === "cancelled"
    ).length;

    const confirmedBookings = hostBookings.filter(
      (b) => b.status === "confirmed"
    ).length;

    // Revenus potentiels cumulés des biens actifs
    const estimatedRevenue = allProperties.reduce((total, property) => {
      if (property.is_available === false) return total;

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
      inactiveProperties,
      totalVisits,
      pendingVisits,
      confirmedVisits,
      cancelledVisits,
      estimatedRevenue,
      confirmedBookings,
    };
  }, [allProperties, visits, hostBookings]);

  const recentVisits = useMemo(() => {
    return [...visits]
      .sort(
        (a, b) =>
          new Date(b.visit_date || b.created_at || 0) -
          new Date(a.visit_date || a.created_at || 0)
      )
      .slice(0, 5);
  }, [visits]);

  const recentProperties = useMemo(() => {
    return [...allProperties]
      .sort(
        (a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0)
      )
      .slice(0, 3);
  }, [allProperties]);

  // ------------------ ACTIONS STATUT VISITE (API EXACTE PUT /visit-requests/:id/status) ------------------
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
        prev.map((v) => (v.id === visitId ? { ...v, status: newStatus, cancellation_reason: reason || v.cancellation_reason } : v))
      );
    } catch (err) {
      console.error("Erreur changement statut visite :", err);
      alert(
        err.response?.data?.error ||
        err.response?.data?.message ||
        "Erreur lors de la mise à jour du statut de la visite."
      );
    } finally {
      setActionLoading(null);
    }
  };

  const handleConfirmRejectVisit = async () => {
    if (!rejectModalVisit) return;
    const trimmed = rejectReason.trim();
    if (!trimmed) {
      setRejectReasonError("Le motif du refus est obligatoire.");
      return;
    }
    await handleStatusChange(rejectModalVisit.id, "rejected", trimmed);
    setRejectModalVisit(null);
    setRejectReason("");
    setRejectReasonError("");
  };

  // ------------------ REDIRECTION CLIENT ------------------
  if (role === "client") {
    return <Navigate to="/" replace />;
  }

  // ------------------ SPÉCIFICATIONS DES ROLES & SOUS-TITRES ------------------
  const spaceSubtitle = isCompany
    ? `Compte Société · ${user?.company_name || "Agence Immobilière"}`
    : "Espace Hôte & Propriétaire Indépendant";

  // ------------------ SQUELETTE DE CHARGEMENT ------------------
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="animate-pulse space-y-8">
            <div className="flex justify-between">
              <div className="space-y-3">
                <div className="h-8 w-72 rounded-lg bg-slate-200" />
                <div className="h-4 w-96 rounded-lg bg-slate-200" />
              </div>
              <div className="h-12 w-44 rounded-2xl bg-slate-200" />
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-32 rounded-3xl bg-white border border-slate-100" />
              ))}
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
              <div className="h-96 rounded-3xl bg-white border border-slate-100 lg:col-span-2" />
              <div className="h-96 rounded-3xl bg-white border border-slate-100" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* ========== EN-TÊTE ========== */}
        <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <div
                className={`flex h-12 w-12 items-center justify-center rounded-2xl shadow-sm ${isCompany
                    ? "bg-indigo-600 text-white"
                    : "bg-rose-500 text-white"
                  }`}
              >
                {isCompany ? (
                  <Building2 className="h-6 w-6" />
                ) : (
                  <Home className="h-6 w-6" />
                )}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    {spaceSubtitle}
                  </p>
                  {isCompany && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 text-[10px] font-extrabold text-indigo-700">
                      <ShieldCheck className="w-3 h-3 text-indigo-600" /> Compte Entreprise
                    </span>
                  )}
                </div>
                <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">
                  Tableau de bord
                </h1>
              </div>
            </div>
            <p className="mt-2 text-slate-500 text-sm max-w-2xl">
              Gérez vos publications (résidences, locations, ventes), suivez les demandes de visite et vos performances immobilières.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/addproperty"
              className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-rose-500 to-orange-500 hover:from-rose-600 hover:to-orange-600 px-5 py-3 text-xs font-extrabold text-white shadow-md shadow-rose-200 transition active:scale-95"
            >
              <Plus className="h-4 w-4" />
              <span>Publier une nouvelle annonce</span>
            </Link>
          </div>
        </div>

        {/* ========== MESSAGE D'ERREUR ÉVENTUEL ========== */}
        {error && (
          <div className="mb-8 flex items-center justify-between gap-4 rounded-3xl border border-rose-200 bg-rose-50/80 p-4 text-rose-800 shadow-sm">
            <div className="flex items-center gap-3">
              <AlertTriangle className="h-5 w-5 flex-shrink-0 text-rose-600" />
              <p className="text-sm font-medium">{error}</p>
            </div>
            <button
              onClick={fetchDashboardData}
              className="rounded-xl border border-rose-200 bg-white px-4 py-2 text-xs font-bold text-rose-600 transition hover:bg-rose-100 cursor-pointer"
            >
              Réessayer
            </button>
          </div>
        )}

        {/* ========== KPI STATISTIQUES ========== */}
        <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Annonces Publiées"
            value={stats.totalProperties}
            icon={isCompany ? <Building2 className="h-5 w-5 text-indigo-600" /> : <Home className="h-5 w-5 text-rose-500" />}
            footer={
              <div className="flex gap-2.5 flex-wrap">
                <span className="font-bold text-emerald-600">
                  {stats.activeProperties} actives
                </span>
                {stats.soldProperties > 0 && (
                  <span className="font-bold text-rose-600">
                    • {stats.soldProperties} vendue(s)
                  </span>
                )}
                <span className="text-slate-400">
                  • {stats.inactiveProperties} inactives
                </span>
              </div>
            }
          />

          <StatCard
            title="Réservations Réçues"
            value={hostBookings.length}
            icon={<ClipboardList className="h-5 w-5 text-blue-600" />}
            footer={`${stats.confirmedBookings} séjours confirmés`}
          />

          <StatCard
            title="Demandes de Visites"
            value={stats.totalVisits}
            icon={<Calendar className="h-5 w-5 text-amber-500" />}
            accent="text-amber-600"
            footer={
              stats.pendingVisits > 0 ? (
                <span className="font-bold text-amber-600">
                  {stats.pendingVisits} demande(s) en attente
                </span>
              ) : (
                `${stats.confirmedVisits} visite(s) confirmée(s)`
              )
            }
          />

          <StatCard
            title="Portefeuille Annonces (FCFA)"
            value={`${formatPrice(stats.estimatedRevenue)}`}
            icon={<Wallet className="h-5 w-5 text-emerald-600" />}
            footer="Valeur estimée des biens actifs"
          />
        </div>

        {/* ========== ACTIONS RAPIDES ========== */}
        <div className="mb-8">
          <div className="mb-4">
            <h2 className="text-lg font-bold text-slate-900">
              Actions rapides
            </h2>
            <p className="text-xs text-slate-500">
              Accès direct aux fonctionnalités de votre compte hôte/propriétaire.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-5">
            <QuickAction
              to="/addproperty"
              icon={<Plus className="h-5 w-5" />}
              title="Créer annonce"
              description="Publier résidences, locations ou ventes"
              color="rose"
            />
            <QuickAction
              to="/myprops"
              icon={<Building className="h-5 w-5" />}
              title="Mes annonces"
              description="Modifier & gérer mon catalogue"
              color="blue"
            />
            <QuickAction
              to="/host-bookings"
              icon={<ClipboardList className="h-5 w-5" />}
              title="Réservations"
              description="Séjours reçus & paiements"
              color="emerald"
            />
            <QuickAction
              to="/visits"
              icon={<Calendar className="h-5 w-5" />}
              title="Demandes Visite"
              description="Gérer le planning des visites"
              color="amber"
            />
            <QuickAction
              to="/profile"
              icon={<User className="h-5 w-5" />}
              title="Profil & Compte"
              description="Coordonnées & infos légales"
              color="purple"
            />
          </div>
        </div>

        {/* ========== CONTENU PRINCIPAL (DEMANDES DE VISITES & VUE D'ENSEMBLE) ========== */}
        <div className="mb-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* LISTE DES DEMANDES DE VISITE RÉCENTES */}
          <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm lg:col-span-2 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    Demandes de visite récentes
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Acceptez ou refusez directement les demandes des clients.
                  </p>
                </div>
                <Link
                  to="/visits"
                  className="inline-flex items-center gap-1 text-xs font-bold text-rose-500 transition hover:text-rose-600"
                >
                  <span>Voir toutes les demandes</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {recentVisits.length === 0 ? (
                <div className="py-16 text-center">
                  <div className="mb-3 flex justify-center">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                      <Calendar className="h-7 w-7" />
                    </div>
                  </div>
                  <h3 className="font-bold text-slate-700 text-base">
                    Aucune demande de visite en attente
                  </h3>
                  <p className="mt-1 text-xs text-slate-400 max-w-sm mx-auto">
                    Lorsque des clients sollicitent une visite sur vos logements, elles s’afficheront immédiatement ici.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {recentVisits.map((visit) => {
                    const status = getStatusConfig(visit.status);
                    const visitDate = visit.visit_date || visit.created_at;
                    const propertyTitle = visit.property?.title || visit.rental_property?.title || visit.property_title || "Logement";

                    return (
                      <div
                        key={visit.id}
                        className="px-6 py-4.5 transition hover:bg-slate-50/80"
                      >
                        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                          <div className="min-w-0">
                            <div className="flex items-center gap-3">
                              <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-2xl bg-slate-100 text-slate-600 border border-slate-200/60 font-bold">
                                <User className="h-5 w-5" />
                              </div>
                              <div className="min-w-0">
                                <h3 className="truncate font-bold text-slate-800 text-sm">
                                  {visit.client_name || visit.client?.first_name ? `${visit.client?.first_name || ''} ${visit.client?.last_name || ''}`.trim() : "Visiteur"}
                                </h3>
                                <p className="truncate text-xs text-slate-500">
                                  ✉️ {visit.client_email || visit.client?.email || "Non renseigné"}
                                  {visit.client_phone || visit.client?.phone ? ` • 📞 ${visit.client_phone || visit.client?.phone}` : ""}
                                </p>
                              </div>
                            </div>

                            <div className="mt-2.5">
                              <p className="text-xs font-bold text-slate-700">
                                🏠 {propertyTitle}
                              </p>
                              <p className="mt-0.5 text-[11px] text-slate-400 font-medium">
                                📅 {formatDate(visitDate)}
                                {formatTime(visitDate)
                                  ? ` · ${formatTime(visitDate)}${visit.visit_time ? ` (${visit.visit_time})` : ""
                                  }`
                                  : ""}
                              </p>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`inline-flex items-center rounded-xl px-3 py-1 text-[11px] font-extrabold ${status.className}`}
                            >
                              {status.label}
                            </span>

                            {visit.status === "pending" && (
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  disabled={actionLoading === visit.id}
                                  onClick={() => handleStatusChange(visit.id, "confirmed")}
                                  className="rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
                                >
                                  {actionLoading === visit.id ? "..." : "Accepter"}
                                </button>

                                <button
                                  type="button"
                                  disabled={actionLoading === visit.id}
                                  onClick={() => {
                                    setRejectModalVisit(visit);
                                    setRejectReason("");
                                    setRejectReasonError("");
                                  }}
                                  className="rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-600 border border-slate-200 transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50 cursor-pointer"
                                >
                                  Refuser
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* VUE D'ENSEMBLE ACTIVITÉ */}
          <div className="relative overflow-hidden rounded-3xl bg-slate-900 p-6 sm:p-7 text-white shadow-xl flex flex-col justify-between">
            <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-white/5 pointer-events-none" />
            <div className="absolute -bottom-16 -left-16 h-48 w-48 rounded-full bg-rose-500/10 pointer-events-none" />

            <div className="relative">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Vue d'ensemble</p>
              <h2 className="mt-1 text-xl font-extrabold">Activité & Taux d’occupation</h2>

              {/* Taux d'annonces actives */}
              <div className="mt-7">
                <div className="mb-2 flex justify-between text-xs">
                  <span className="text-slate-300 font-medium">Annonces en ligne</span>
                  <span className="font-bold text-emerald-400">
                    {stats.activeProperties} / {stats.totalProperties}
                  </span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-emerald-400 transition-all duration-500"
                    style={{
                      width:
                        stats.totalProperties > 0
                          ? `${Math.min(
                            100,
                            (stats.activeProperties / stats.totalProperties) * 100
                          )}%`
                          : "0%",
                    }}
                  />
                </div>
              </div>

              {/* Réservations et visites */}
              <div className="mt-6">
                <div className="mb-2 flex items-center justify-between text-xs">
                  <div>
                    <p className="font-medium text-slate-300">Réservations & Visites confirmées</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {stats.confirmedBookings} réservations • {stats.confirmedVisits} visites
                    </p>
                  </div>
                  <span className="font-bold text-white text-sm">
                    {stats.totalVisits + hostBookings.length > 0
                      ? `${Math.round(
                        ((stats.confirmedBookings + stats.confirmedVisits) /
                          (hostBookings.length + stats.totalVisits)) *
                        100
                      )}%`
                      : "0%"}
                  </span>
                </div>

                <div className="h-2.5 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-blue-400 to-indigo-400 transition-all duration-700 ease-out"
                    style={{
                      width: `${hostBookings.length + stats.totalVisits > 0
                          ? Math.min(
                            100,
                            ((stats.confirmedBookings + stats.confirmedVisits) /
                              (hostBookings.length + stats.totalVisits)) *
                            100
                          )
                          : 0
                        }%`,
                    }}
                  />
                </div>
              </div>

              {stats.pendingVisits > 0 && (
                <div className="mt-7 rounded-2xl border border-amber-400/30 bg-amber-500/10 p-4">
                  <div className="flex gap-3">
                    <Clock className="h-5 w-5 flex-shrink-0 text-amber-400 mt-0.5" />
                    <div>
                      <p className="text-xs font-bold text-amber-300">Action requise</p>
                      <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                        Vous avez {stats.pendingVisits} demande(s) de visite en attente de réponse.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ========== LOGEMENTS RÉCENTS (CATALOGUE) ========== */}
        <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm">
          <div className="flex flex-col gap-3 border-b border-slate-100 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Dernières annonces publiées
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Aperçu rapide des biens enregistrés dans votre compte.
              </p>
            </div>
            <Link
              to="/myprops"
              className="inline-flex items-center gap-1 text-xs font-bold text-rose-500 transition hover:text-rose-600"
            >
              <span>Gérer l’ensemble des annonces</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {recentProperties.length === 0 ? (
            <div className="py-14 text-center">
              <div className="mb-3 flex justify-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                  <Building2 className="h-7 w-7" />
                </div>
              </div>
              <h3 className="font-bold text-slate-700 text-base">
                Aucune annonce publiée pour le moment
              </h3>
              <p className="mb-5 mt-1 text-xs text-slate-400 max-w-sm mx-auto">
                Commencez à proposer vos logements, appartements, villas ou terrains en quelques clics.
              </p>
              <Link
                to="/addproperty"
                className="inline-flex items-center gap-2 rounded-2xl bg-rose-500 px-5 py-3 text-xs font-bold text-white shadow-sm transition hover:bg-rose-600"
              >
                <Plus className="h-4 w-4" />
                <span>Publier ma première annonce</span>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 divide-y divide-slate-100 md:grid-cols-3 md:divide-x md:divide-y-0">
              {recentProperties.map((property) => {
                const imageUrl = getPropertyCoverImage(property);

                const price =
                  property.price ??
                  property.price_per_night ??
                  property.financials?.monthly_rent ??
                  property.monthly_rent ??
                  property.price_per_month;

                const detailRoute = `/properties/${property.id}`;

                return (
                  <Link
                    key={property.id}
                    to={detailRoute}
                    className="group p-5 transition hover:bg-slate-50/80 flex flex-col justify-between"
                  >
                    <div>
                      <div className="relative h-44 overflow-hidden rounded-2xl bg-slate-100">
                        {imageUrl ? (
                          <img
                            src={imageUrl}
                            alt={property.title || "Logement"}
                            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                            loading="lazy"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-slate-300">
                            <Home className="h-10 w-10 text-slate-300" />
                          </div>
                        )}

                        <span
                          className={`absolute left-3 top-3 rounded-lg px-2.5 py-1 text-[10px] font-extrabold backdrop-blur ${
                            property.status === "sold"
                              ? "bg-rose-600 text-white shadow-sm"
                              : property.status === "archived"
                              ? "bg-slate-700 text-white"
                              : property.status === "rented"
                              ? "bg-blue-600 text-white"
                              : property.is_available !== false
                              ? "bg-emerald-500/90 text-white"
                              : "bg-slate-700/90 text-white"
                          }`}
                        >
                          {property.status === "sold"
                            ? "🏷️ Vendu"
                            : property.status === "archived"
                            ? "📦 Archivé"
                            : property.status === "rented"
                            ? "🔑 Loué"
                            : property.is_available !== false
                            ? "Disponible"
                            : "Désactivé"}
                        </span>

                        {property.is_boosted && (
                          <span className="absolute right-3 top-3 rounded-lg px-2.5 py-1 text-[10px] font-extrabold bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-sm flex items-center gap-1 z-10">
                            ⚡ À la Une
                          </span>
                        )}
                      </div>

                      <div className="mt-4">
                        <h3 className="truncate font-bold text-slate-800 text-sm transition group-hover:text-rose-500">
                          {property.title || "Logement sans titre"}
                        </h3>
                        <p className="mt-1 flex items-center gap-1 text-xs text-slate-400">
                          <MapPin className="h-3.5 w-3.5 flex-shrink-0 text-slate-400" />
                          <span className="truncate">
                            {[property.locality || property.quarter, property.city].filter(Boolean).join(", ") || "Abidjan"}
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between pt-3 border-t border-slate-100 gap-2">
                      <span className="font-extrabold text-slate-900 text-sm truncate">
                        {formatPrice(price)}{" "}
                        <span className="text-[11px] font-medium text-slate-400">
                          FCFA
                        </span>
                      </span>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            setBoostingProperty(property);
                          }}
                          className={`px-2.5 py-1 rounded-xl text-xs font-bold transition flex items-center gap-1 cursor-pointer ${
                            property.is_boosted
                              ? "bg-amber-500 hover:bg-amber-600 text-white shadow-xs"
                              : "bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200"
                          }`}
                          title="Mettre en avant cette annonce avec Wave ou Mobile Money"
                        >
                          <span>⚡</span>
                          <span>{property.is_boosted ? "Prolonger" : "Booster"}</span>
                        </button>
                        <span className="inline-flex items-center gap-0.5 text-xs font-bold text-rose-500">
                          Voir
                          <ArrowRight className="h-3.5 w-3.5" />
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
        {/* ========== FOOTER BOTTOM ========== */}
        <div className="mt-8 flex flex-col items-center justify-between gap-3 text-xs text-slate-400 sm:flex-row border-t border-slate-200/60 pt-6">
          <p>IMOYA · Espace Gestionnaire & Propriétaire</p>
          <button
            type="button"
            onClick={fetchDashboardData}
            className="inline-flex items-center gap-1.5 font-semibold text-slate-600 hover:text-slate-800 transition cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Actualiser les données
          </button>
        </div>
      </div>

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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-slate-100 animate-in zoom-in-95 duration-200 relative space-y-4">
            <button
              onClick={() => {
                if (!actionLoading) {
                  setRejectModalVisit(null);
                  setRejectReason("");
                  setRejectReasonError("");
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
                  Décliner la visite ?
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Demande de {rejectModalVisit.client_name || "Visiteur"} pour {rejectModalVisit.property?.title || rejectModalVisit.rental_property?.title || rejectModalVisit.property_title || "ce bien"}.
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-2xl border border-slate-100">
              Veuillez préciser la raison du refus. Le prospect en sera immédiatement informé.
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
                      setRejectReasonError("");
                    }}
                    className={`text-[11px] px-2.5 py-1 rounded-lg border font-medium transition cursor-pointer text-left ${
                      rejectReason === r
                        ? "bg-rose-50 text-rose-700 border-rose-300 font-bold"
                        : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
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
                  if (rejectReasonError) setRejectReasonError("");
                }}
                placeholder="Renseignez le motif du refus (obligatoire)..."
                className="w-full rounded-2xl border border-slate-200 p-3 text-xs text-slate-800 focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-500/20 transition resize-none placeholder:text-slate-400"
              />
              {rejectReasonError && (
                <p className="text-xs font-bold text-rose-600">
                  ⚠️ {rejectReasonError}
                </p>
              )}
            </div>

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  setRejectModalVisit(null);
                  setRejectReason("");
                  setRejectReasonError("");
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
                className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl transition shadow-md shadow-rose-200 active:scale-95 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {actionLoading === rejectModalVisit.id ? "Refus en cours..." : "Confirmer le refus"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
