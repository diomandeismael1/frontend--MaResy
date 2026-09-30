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
} from "lucide-react";

import api from "../services/api";
import { fetchMyProperties } from "../features/properties/myPropertiesSlice";
import { fetchMyRentalProperties } from "../features/properties/myRentalPropertiesSlice";
import { fetchHostBookings } from "../features/bookings/bookingSlice";

// ============================================================
// HELPERS
// ============================================================

const formatPrice = (value) => {
  if (value === null || value === undefined || value === "") return "0";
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
        className: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
      };
    case "rejected":
      return {
        label: "Refusée",
        className: "bg-rose-50 text-rose-700 ring-rose-600/20",
      };
    case "completed":
      return {
        label: "Terminée",
        className: "bg-blue-50 text-blue-700 ring-blue-600/20",
      };
    case "pending":
    default:
      return {
        label: "En attente",
        className: "bg-amber-50 text-amber-700 ring-amber-600/20",
      };
  }
};

// ============================================================
// SUB-COMPONENTS
// ============================================================

function StatCard({ title, value, icon, accent, footer }) {
  return (
    <div className="group relative overflow-hidden rounded-3xl border border-slate-100 bg-white p-6 shadow-sm transition hover:shadow-md">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-400">{title}</p>
          <p
            className={`mt-2 text-3xl font-black tracking-tight ${
              accent || "text-slate-900"
            }`}
          >
            {value}
          </p>
        </div>
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-50 text-slate-500 transition group-hover:scale-105">
          {icon}
        </div>
      </div>
      {footer && <div className="mt-5 text-xs text-slate-400">{footer}</div>}
    </div>
  );
}

function QuickAction({ to, icon, title, description, color }) {
  const colors = {
    rose: "hover:border-rose-200 bg-rose-50 text-rose-500",
    blue: "hover:border-blue-200 bg-blue-50 text-blue-500",
    amber: "hover:border-amber-200 bg-amber-50 text-amber-500",
    purple: "hover:border-purple-200 bg-purple-50 text-purple-500",
    emerald: "hover:border-emerald-200 bg-emerald-50 text-emerald-600",
  };

  return (
    <Link
      to={to}
      className="group rounded-3xl border border-slate-100 bg-white p-5 transition hover:shadow-lg"
    >
      <div
        className={`mb-4 flex h-11 w-11 items-center justify-center rounded-2xl transition group-hover:scale-110 ${colors[color]}`}
      >
        {icon}
      </div>
      <h3 className="font-bold text-slate-800">{title}</h3>
      <p className="mt-1 text-xs text-slate-400">{description}</p>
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

  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [error, setError] = useState(null);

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
      const [visitsRes, propsRes] = await Promise.all([
        api.get("/visit-requests/host"),
        api.get("/properties"),
      ]);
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
          "Impossible de charger les données du tableau de bord."
      );
    } finally {
      setLoading(false);
    }
  };

  // ------------------ STATS ------------------
  const stats = useMemo(() => {
    const totalProperties = properties.length;
    const totalRentalProperties = rentalProperties.length;
    const activeProperties = properties.filter(
      (p) => p.is_available === true
    ).length;
    const activeRentalProperties = rentalProperties.filter(
      (p) => p.is_available === true
    ).length;
    const inactiveProperties = totalProperties - activeProperties;
    const inactiveRentalProperties =
      totalRentalProperties - activeRentalProperties;

    const totalVisits = visits.length;
    const pendingVisits = visits.filter((v) => v.status === "pending").length;
    const confirmedVisits = visits.filter(
      (v) => v.status === "confirmed"
    ).length;
    const cancelledVisits = visits.filter(
      (v) => v.status === "rejected"
    ).length;

    const confirmedBookings = hostBookings.filter(
      (b) => b.status === "confirmed"
    ).length;

    const estimatedRevenue = properties.reduce((total, property) => {
      const price =
        property.financials?.monthly_rent ??
        property.monthly_rent ??
        property.price_per_month ??
        0;
      const numericPrice = Number(price);
      return Number.isNaN(numericPrice) ? total : total + numericPrice;
    }, 0);

    return {
      totalProperties,
      totalRentalProperties,
      activeProperties,
      inactiveProperties,
      activeRentalProperties,
      inactiveRentalProperties,
      totalVisits,
      pendingVisits,
      confirmedVisits,
      cancelledVisits,
      estimatedRevenue,
      confirmedBookings,
    };
  }, [properties, rentalProperties, visits, hostBookings]);

  const recentVisits = useMemo(() => {
    return [...visits]
      .sort(
        (a, b) =>
          new Date(b.visit_date || b.created_at) -
          new Date(a.visit_date || a.created_at)
      )
      .slice(0, 5);
  }, [visits]);

  const recentProperties = useMemo(() => {
    return [...properties]
      .sort(
        (a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0)
      )
      .slice(0, 3);
  }, [properties]);

  // ------------------ ACTIONS ------------------
  const handleStatusChange = async (visitId, newStatus) => {
    setActionLoading(visitId);
    try {
      await api.patch(`/host/visits/${visitId}/status`, { status: newStatus });
      setVisits((prev) =>
        prev.map((v) => (v.id === visitId ? { ...v, status: newStatus } : v))
      );
    } catch (err) {
      console.error("Erreur changement statut :", err);
      alert(
        err.response?.data?.error ||
          "Erreur lors de la mise à jour du statut."
      );
    } finally {
      setActionLoading(null);
    }
  };

  // ------------------ LOADING ------------------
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
                <div key={i} className="h-32 rounded-3xl bg-white" />
              ))}
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
              <div className="h-96 rounded-3xl bg-white lg:col-span-2" />
              <div className="h-96 rounded-3xl bg-white" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (role === "client") {
    return <Navigate to="/" replace />;
  }

  const isResidenceOwner = role === "residence_owner" || role === "host";
  const addLink = isResidenceOwner ? "/addproperty" : "/add-monthly-property";
  const addLabel = isResidenceOwner
    ? "Ajouter une résidence"
    : "Ajouter un logement";
  const myPropsLink = isResidenceOwner ? "/myprops" : "/meslogements";
  const myPropsLabel = isResidenceOwner ? "Mes résidences" : "Mes logements";
  const spaceSubtitle = isResidenceOwner
    ? "Espace Hôte Résidence"
    : "Espace Propriétaire Bailleur";
  const data_property = isResidenceOwner ? properties : rentalProperties;

  // ------------------ RENDER ------------------
  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* ========== HEADER ========== */}
        <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-100 text-rose-500">
                {isResidenceOwner ? (
                  <Building2 className="h-5 w-5" />
                ) : (
                  <Home className="h-5 w-5" />
                )}
              </div>
              <div>
                <p className="text-sm font-medium text-slate-400">
                  {spaceSubtitle}
                </p>
                <h1 className="text-3xl font-black tracking-tight text-slate-900">
                  Tableau de bord
                </h1>
              </div>
            </div>
            <p className="mt-3 max-w-xl text-slate-500">
              Suivez vos {isResidenceOwner ? "résidences" : "logements"}, vos
              visites et votre activité immobilière depuis un seul espace.
            </p>
          </div>

        </div>

        {/* ========== ERROR ========== */}
        {error && (
          <div className="mb-8 flex items-center justify-between gap-4 rounded-2xl border border-red-200 bg-red-50 p-4 text-red-700">
            <div className="flex items-center gap-3">
              <AlertTriangle className="h-5 w-5 flex-shrink-0" />
              <p className="text-sm font-medium">{error}</p>
            </div>
            <button
              onClick={fetchDashboardData}
              className="rounded-xl border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50"
            >
              Réessayer
            </button>
          </div>
        )}

        {/* ========== KPI ========== */}
        <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title={isResidenceOwner ? "Résidences" : "Logements"}
            value={data_property.length}
            icon={
              isResidenceOwner ? (
                <Building2 className="h-5 w-5" />
              ) : (
                <Home className="h-5 w-5" />
              )
            }
            footer={
              <div className="flex gap-3">
                <span className="font-semibold text-emerald-600">
                  {isResidenceOwner
                    ? stats.activeProperties
                    : stats.activeRentalProperties}{" "}
                  actifs
                </span>
                <span>
                  {isResidenceOwner
                    ? stats.inactiveProperties
                    : stats.inactiveRentalProperties}{" "}
                  inactifs
                </span>
              </div>
            }
          />

          {isResidenceOwner ? (
            <StatCard
              title="Réservations"
              value={hostBookings.length}
              icon={<Calendar className="h-5 w-5" />}
              footer={`${stats.confirmedBookings} réservations confirmées`}
            />
          ) : (
            <StatCard
              title="Visites"
              value={visits.length}
              icon={<Calendar className="h-5 w-5" />}
              footer={`${stats.confirmedVisits} visites confirmées`}
            />
          )}

          <StatCard
            title="À traiter"
            value={stats.pendingVisits}
            icon={<Clock className="h-5 w-5" />}
            accent="text-amber-600"
            footer="Demandes en attente de réponse"
          />

          <StatCard
            title="Revenus potentiels"
            value={`${formatPrice(stats.estimatedRevenue)}`}
            icon={<Wallet className="h-5 w-5" />}
            footer="Somme mensuelle théorique (FCFA)"
          />
        </div>

        {/* ========== ACTIONS RAPIDES ========== */}
        <div className="mb-8">
          <div className="mb-4">
            <h2 className="text-xl font-bold text-slate-900">
              Actions rapides
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Accédez rapidement aux fonctionnalités principales.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-5">
            <QuickAction
              to={addLink}
              icon={<Plus className="h-5 w-5" />}
              title="Ajouter"
              description={
                isResidenceOwner
                  ? "Publier une résidence"
                  : "Publier un logement"
              }
              color="rose"
            />
            <QuickAction
              to={myPropsLink}
              icon={
                isResidenceOwner ? (
                  <Building2 className="h-5 w-5" />
                ) : (
                  <Home className="h-5 w-5" />
                )
              }
              title={isResidenceOwner ? "Résidences" : "Logements"}
              description={
                isResidenceOwner
                  ? "Gérer mes résidences"
                  : "Gérer mes biens"
              }
              color="blue"
            />
            {isResidenceOwner && (
              <QuickAction
                to="/host-bookings"
                icon={<ClipboardList className="h-5 w-5" />}
                title="Réservations"
                description="Séjours reçus & paiements"
                color="emerald"
              />
            )}
            <QuickAction
              to="/visits"
              icon={<Calendar className="h-5 w-5" />}
              title="Visites"
              description="Gérer les demandes"
              color="amber"
            />
            <QuickAction
              to="/profile"
              icon={<User className="h-5 w-5" />}
              title="Profil"
              description="Gérer mon compte"
              color="purple"
            />
          </div>
        </div>

        {/* ========== CONTENU PRINCIPAL ========== */}
        <div className="mb-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* VISITES */}
          <div className="overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm lg:col-span-2">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Demandes de visite
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  Les dernières demandes reçues.
                </p>
              </div>
              <Link
                to="/visits"
                className="inline-flex items-center gap-1 text-sm font-semibold text-rose-500 transition hover:text-rose-600"
              >
                Voir tout
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {recentVisits.length === 0 ? (
              <div className="py-16 text-center">
                <div className="mb-4 flex justify-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                    <Calendar className="h-8 w-8" />
                  </div>
                </div>
                <h3 className="font-semibold text-slate-700">
                  Aucune demande de visite
                </h3>
                <p className="mt-2 text-sm text-slate-400">
                  Les nouvelles demandes apparaîtront ici.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {recentVisits.map((visit) => {
                  const status = getStatusConfig(visit.status);
                  const visitDate = visit.visit_date || visit.created_at;

                  return (
                    <div
                      key={visit.id}
                      className="px-6 py-5 transition hover:bg-slate-50/80"
                    >
                      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                        <div className="min-w-0">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
                              <User className="h-5 w-5" />
                            </div>
                            <div className="min-w-0">
                              <h3 className="truncate font-semibold text-slate-800">
                                {visit.client_name || "Visiteur"}
                              </h3>
                              <p className="truncate text-xs text-slate-400">
                                {visit.client_email || "Email non renseigné"}
                              </p>
                              <p className="truncate text-xs text-slate-400">
                                {visit.client_phone ||
                                  "Téléphone non renseigné"}
                              </p>
                            </div>
                          </div>

                          <div className="mt-3">
                            <p className="text-sm font-semibold text-slate-700">
                              {visit.rental_property?.title || "Logement"}
                            </p>
                            <p className="mt-1 text-xs text-slate-400">
                              {formatDate(visitDate)}
                              {formatTime(visitDate)
                                ? ` · ${formatTime(visitDate)}${
                                    visit.visit_time
                                      ? ` - ${visit.visit_time}`
                                      : ""
                                  }`
                                : ""}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`inline-flex items-center rounded-xl px-3 py-1.5 text-xs font-bold ring-1 ring-inset ${status.className}`}
                          >
                            {status.label}
                          </span>

                          {visit.status === "pending" && (
                            <>
                              <button
                                type="button"
                                disabled={actionLoading === visit.id}
                                onClick={() =>
                                  handleStatusChange(visit.id, "confirmed")
                                }
                                className="rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                              >
                                {actionLoading === visit.id
                                  ? "..."
                                  : "Accepter"}
                              </button>

                              <button
                                type="button"
                                disabled={actionLoading === visit.id}
                                onClick={() =>
                                  handleStatusChange(visit.id, "cancelled")
                                }
                                className="rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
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

          {/* RÉSUMÉ */}
          <div className="relative overflow-hidden rounded-3xl bg-slate-900 p-6 text-white">
            <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-white/5" />
            <div className="absolute -bottom-16 -left-16 h-48 w-48 rounded-full bg-rose-500/10" />

            <div className="relative">
              <p className="text-sm text-slate-400">Vue d'ensemble</p>
              <h2 className="mt-1 text-2xl font-bold">Votre activité</h2>

              {/* Logements actifs */}
              <div className="mt-8">
                <div className="mb-2 flex justify-between">
                  <span className="text-sm text-slate-300">
                    Logements actifs
                  </span>
                  <span className="text-sm font-bold">
                    {isResidenceOwner
                      ? stats.activeProperties
                      : stats.activeRentalProperties}{" "}
                    / {data_property.length}
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-emerald-400 transition-all"
                    style={{
                      width:
                        data_property.length > 0
                          ? `${Math.min(
                              100,
                              ((isResidenceOwner
                                ? stats.activeProperties
                                : stats.activeRentalProperties) /
                                data_property.length) *
                                100
                            )}%`
                          : "0%",
                    }}
                  />
                </div>
              </div>

              {/* VISITES / RÉSERVATIONS CONFIRMÉES */}
              <div className="mt-7">
                <div className="mb-2 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-300">
                      {isResidenceOwner
                        ? "Réservations confirmées"
                        : "Visites confirmées"}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {isResidenceOwner
                        ? `${stats.confirmedBookings} sur ${hostBookings.length} réservations`
                        : `${stats.confirmedVisits} sur ${stats.totalVisits} visites`}
                    </p>
                  </div>
                  <span className="text-sm font-bold text-white">
                    {isResidenceOwner
                      ? hostBookings.length > 0
                        ? `${Math.round(
                            (stats.confirmedBookings / hostBookings.length) *
                              100
                          )}%`
                        : "0%"
                      : stats.totalVisits > 0
                      ? `${Math.round(
                          (stats.confirmedVisits / stats.totalVisits) * 100
                        )}%`
                      : "0%"}
                  </span>
                </div>

                <div className="h-2.5 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-blue-400 transition-all duration-700 ease-out"
                    style={{
                      width: `${
                        isResidenceOwner
                          ? hostBookings.length > 0
                            ? Math.min(
                                100,
                                (stats.confirmedBookings /
                                  hostBookings.length) *
                                  100
                              )
                            : 0
                          : stats.totalVisits > 0
                          ? Math.min(
                              100,
                              (stats.confirmedVisits / stats.totalVisits) * 100
                            )
                          : 0
                      }%`,
                    }}
                  />
                </div>

                <div className="mt-3 flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1 text-emerald-400">
                    <Check className="h-3.5 w-3.5" />
                    {stats.confirmedVisits} confirmée
                    {stats.confirmedVisits > 1 ? "s" : ""}
                  </span>

                  {stats.pendingVisits > 0 && (
                    <span className="flex items-center gap-1 text-amber-400">
                      <Clock className="h-3.5 w-3.5" />
                      {stats.pendingVisits} en attente
                    </span>
                  )}
                </div>
              </div>

              {stats.pendingVisits > 0 && (
                <div className="mt-8 rounded-2xl border border-amber-400/20 bg-amber-400/10 p-4">
                  <div className="flex gap-3">
                    <Clock className="h-5 w-5 flex-shrink-0 text-amber-400" />
                    <div>
                      <p className="text-sm font-semibold">Action requise</p>
                      <p className="mt-1 text-xs text-slate-400">
                        Vous avez {stats.pendingVisits} demande
                        {stats.pendingVisits > 1 ? "s" : ""} de visite à
                        traiter.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ========== LOGEMENTS RÉCENTS ========== */}
        <div className="overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm">
          <div className="flex flex-col gap-3 border-b border-slate-100 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Mes logements
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                Aperçu de vos dernières annonces.
              </p>
            </div>
            <Link
              to={myPropsLink}
              className="inline-flex items-center gap-1 text-sm font-semibold text-rose-500 transition hover:text-rose-600"
            >
              Gérer mes logements
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {recentProperties.length === 0 ? (
            <div className="py-14 text-center">
              <div className="mb-4 flex justify-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                  {isResidenceOwner ? (
                    <Building2 className="h-8 w-8" />
                  ) : (
                    <Home className="h-8 w-8" />
                  )}
                </div>
              </div>
              <h3 className="font-semibold text-slate-700">
                Vous n'avez pas encore de{" "}
                {isResidenceOwner ? "résidence" : "logement"}
              </h3>
              <p className="mb-5 mt-2 text-sm text-slate-400">
                Commencez par ajouter votre première publication.
              </p>
              <Link
                to={addLink}
                className="inline-flex items-center gap-2 rounded-2xl bg-rose-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-rose-600"
              >
                <Plus className="h-4 w-4" />
                {addLabel}
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 divide-y divide-slate-100 md:grid-cols-3 md:divide-x md:divide-y-0">
              {recentProperties.map((property) => {
                const image =
                  property.images?.find((img) => img.is_primary) ||
                  property.images?.[0];
                const imageUrl = image?.url || image?.image_url || null;
                const price = isResidenceOwner
                  ? property.price_per_month
                  : property.financials?.monthly_rent ??
                    property.monthly_rent;

                return (
                  <Link
                    key={property.id}
                    to={`/rentals/${property.id}`}
                    className="group p-5 transition hover:bg-slate-50"
                  >
                    <div className="relative h-44 overflow-hidden rounded-2xl bg-slate-100">
                      {imageUrl ? (
                        <img
                          src={
                            imageUrl.startsWith("http")
                              ? imageUrl
                              : `http://localhost:5000${
                                  imageUrl.startsWith("/") ? "" : "/"
                                }${imageUrl}`
                          }
                          alt={property.title || "Logement"}
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-slate-300">
                          <Home className="h-12 w-12" />
                        </div>
                      )}

                      <span className="absolute left-3 top-3 rounded-lg bg-white/90 px-2.5 py-1 text-xs font-semibold text-slate-700 backdrop-blur">
                        {property.is_available ? "Disponible" : "Désactivé"}
                      </span>
                    </div>

                    <div className="mt-4">
                      <h3 className="truncate font-bold text-slate-800 transition group-hover:text-rose-500">
                        {property.title || "Logement sans titre"}
                      </h3>
                      <p className="mt-1 flex items-center gap-1 text-sm text-slate-400">
                        <MapPin className="h-3.5 w-3.5 flex-shrink-0" />
                        {property.city || "Localisation inconnue"}
                      </p>

                      <div className="mt-4 flex items-center justify-between">
                        <span className="font-extrabold text-slate-900">
                          {formatPrice(price)}{" "}
                          <span className="text-xs font-medium text-slate-400">
                            FCFA/mois
                          </span>
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-500">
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

        {/* ========== FOOTER ========== */}
        <div className="mt-8 flex flex-col items-center justify-between gap-3 text-xs text-slate-400 sm:flex-row">
          <p>MaResy · Espace propriétaire</p>
          <button
            type="button"
            onClick={fetchDashboardData}
            className="inline-flex items-center gap-1.5 transition hover:text-slate-700"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Actualiser les données
          </button>
        </div>
      </div>
    </div>
  );
}