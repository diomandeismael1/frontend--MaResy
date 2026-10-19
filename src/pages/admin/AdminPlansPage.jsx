import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Tag,
  Percent,
  Save,
  CheckCircle2,
  AlertCircle,
  Coins,
  ShieldAlert,
  Sparkles,
  RefreshCw,
  Sliders,
  HelpCircle,
  Check,
  X,
  Building2,
  Clock,
  Layers,
  ArrowRight,
  TrendingDown,
  Info,
  Calendar,
  AlertTriangle,
  RotateCcw
} from 'lucide-react';
import api from '../../services/api';

/**
 * Formatage des montants en devise FCFA (XOF)
 */
const formatFCFA = (val) => {
  const num = Number(val) || 0;
  return num.toLocaleString('fr-FR') + ' FCFA';
};

/**
 * Palette visuelle par type de plan
 */
const PLAN_THEMES = {
  free: {
    border: 'border-slate-700',
    headerBg: 'bg-slate-800/80',
    badge: 'bg-slate-700/80 text-slate-300 border-slate-600',
    accentText: 'text-slate-400',
    iconColor: 'text-slate-400',
    gradient: 'from-slate-700 to-slate-900',
    label: 'Particulier',
  },
  starter: {
    border: 'border-blue-500/40',
    headerBg: 'bg-blue-950/30',
    badge: 'bg-blue-500/20 text-blue-300 border-blue-500/40',
    accentText: 'text-blue-400',
    iconColor: 'text-blue-400',
    gradient: 'from-blue-600 to-indigo-900',
    label: 'Vendeur / Démarcheur',
  },
  pro: {
    border: 'border-emerald-500/50',
    headerBg: 'bg-emerald-950/30',
    badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 font-bold',
    accentText: 'text-emerald-400',
    iconColor: 'text-emerald-400',
    gradient: 'from-emerald-600 to-teal-900',
    label: 'Agence Pro',
  },
  enterprise: {
    border: 'border-purple-500/50',
    headerBg: 'bg-purple-950/30',
    badge: 'bg-purple-500/20 text-purple-300 border-purple-500/40 font-bold',
    accentText: 'text-purple-400',
    iconColor: 'text-purple-400',
    gradient: 'from-purple-600 to-pink-900',
    label: 'Grand Compte',
  },
};

export default function AdminPlansPage({ embedded = false }) {
  const [plans, setPlans] = useState([]);
  const [formState, setFormState] = useState({});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [savingPlanId, setSavingPlanId] = useState(null);
  const [viewMode, setViewMode] = useState('cards'); // 'cards' | 'table'

  // Modale de confirmation pour remise importante (> 50%)
  const [highDiscountConfirmModal, setHighDiscountConfirmModal] = useState(null);

  // Système de notifications Toast
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast(null);
    setTimeout(() => {
      setToast({ message, type });
      setTimeout(() => setToast(null), 4500);
    }, 50);
  };

  /**
   * Chargement des forfaits depuis l'API Flask
   */
  const fetchPlans = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    try {
      const res = await api.get('/admin/plans');
      const loadedPlans = res.data?.plans || [];
      setPlans(loadedPlans);

      // Initialisation de l'état local éditable pour chaque plan
      const initialForm = {};
      loadedPlans.forEach((p) => {
        initialForm[p.id] = {
          name: p.name || '',
          description: p.description || '',
          base_price: p.base_price !== undefined ? p.base_price : p.price_cfa || 0,
          discount_percentage: p.discount_percentage || 0,
          is_discount_active: Boolean(p.is_discount_active),
          billing_cycle: p.billing_cycle || 'monthly',
          max_listings: p.max_listings !== undefined ? p.max_listings : 1,
          commitment_months: p.commitment_months || 1,
          is_active: Boolean(p.is_active),
        };
      });
      setFormState(initialForm);

      if (isRefresh) {
        showToast('Grille tarifaire actualisée avec succès.', 'success');
      }
    } catch (err) {
      console.error('Erreur chargement des plans:', err);
      showToast(
        err.response?.data?.error || 'Impossible de récupérer la grille tarifaire.',
        'error'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchPlans();
  }, [fetchPlans]);

  /**
   * Mise à jour d'un champ du formulaire d'un plan
   */
  const handleFieldChange = (planId, field, value) => {
    setFormState((prev) => ({
      ...prev,
      [planId]: {
        ...prev[planId],
        [field]: value,
      },
    }));
  };

  /**
   * Calcul du prix final et de l'économie en direct
   */
  const computeLivePricing = (state) => {
    if (!state) return { finalPrice: 0, savings: 0, hasDiscount: false };
    const base = Math.max(0, Number(state.base_price) || 0);
    const pct = Math.min(100, Math.max(0, Number(state.discount_percentage) || 0));
    const active = Boolean(state.is_discount_active);

    if (active && pct > 0) {
      const discountFactor = 1.0 - pct / 100.0;
      const finalPrice = Math.round(base * discountFactor);
      const savings = Math.max(0, base - finalPrice);
      return { finalPrice, savings, hasDiscount: true };
    }

    return { finalPrice: base, savings: 0, hasDiscount: false };
  };

  /**
   * Vérifie si un plan a des modifications en attente de sauvegarde
   */
  const isPlanDirty = (planId) => {
    const original = plans.find((p) => p.id === planId);
    const current = formState[planId];
    if (!original || !current) return false;

    return (
      Number(current.base_price) !== Number(original.base_price) ||
      Number(current.discount_percentage) !== Number(original.discount_percentage) ||
      Boolean(current.is_discount_active) !== Boolean(original.is_discount_active) ||
      Number(current.max_listings) !== Number(original.max_listings) ||
      Number(current.commitment_months) !== Number(original.commitment_months) ||
      current.billing_cycle !== original.billing_cycle ||
      Boolean(current.is_active) !== Boolean(original.is_active) ||
      (current.name || '').trim() !== (original.name || '').trim() ||
      (current.description || '').trim() !== (original.description || '').trim()
    );
  };

  /**
   * Réinitialise les modifications locales d'un plan
   */
  const handleResetPlan = (planId) => {
    const original = plans.find((p) => p.id === planId);
    if (!original) return;

    setFormState((prev) => ({
      ...prev,
      [planId]: {
        name: original.name || '',
        description: original.description || '',
        base_price: original.base_price !== undefined ? original.base_price : original.price_cfa || 0,
        discount_percentage: original.discount_percentage || 0,
        is_discount_active: Boolean(original.is_discount_active),
        billing_cycle: original.billing_cycle || 'monthly',
        max_listings: original.max_listings !== undefined ? original.max_listings : 1,
        commitment_months: original.commitment_months || 1,
        is_active: Boolean(original.is_active),
      },
    }));
    showToast(`Modifications réinitialisées pour "${original.name}".`, 'info');
  };

  /**
   * Bascule rapide de la remise (PATCH /api/admin/plans/<id>/discount)
   */
  const handleToggleDiscountQuick = async (planId) => {
    const current = formState[planId];
    if (!current) return;

    const newDiscountActive = !current.is_discount_active;

    // Mise à jour optimiste de l'UI
    handleFieldChange(planId, 'is_discount_active', newDiscountActive);

    try {
      const res = await api.patch(`/admin/plans/${planId}/discount`, {
        is_discount_active: newDiscountActive,
        discount_percentage: Number(current.discount_percentage) || 0,
      });

      // Synchroniser avec la réponse serveur
      setPlans((prev) => prev.map((p) => (p.id === planId ? res.data.plan : p)));
      showToast(res.data.message || 'Statut de réduction mis à jour.', 'success');
    } catch (err) {
      console.error('Erreur switch réduction:', err);
      // Rollback
      handleFieldChange(planId, 'is_discount_active', !newDiscountActive);
      showToast(
        err.response?.data?.error || 'Erreur lors de la modification de la réduction.',
        'error'
      );
    }
  };

  /**
   * Déclencheur de sauvegarde d'un plan avec contrôle de sécurité > 50%
   */
  const requestSavePlan = (planId) => {
    const current = formState[planId];
    if (!current) return;

    const basePrice = Number(current.base_price);
    const discountPct = Number(current.discount_percentage);

    if (isNaN(basePrice) || basePrice < 0) {
      showToast('Le prix de base doit être un nombre positif (>= 0 FCFA).', 'error');
      return;
    }

    if (isNaN(discountPct) || discountPct < 0 || discountPct > 100) {
      showToast('Le pourcentage de réduction doit être compris entre 0 et 100 %.', 'error');
      return;
    }

    // Alerte de sécurité si réduction > 50%
    if (current.is_discount_active && discountPct > 50) {
      const plan = plans.find((p) => p.id === planId);
      setHighDiscountConfirmModal({
        planId,
        planName: current.name || plan?.name,
        discountPct,
        basePrice,
        finalPrice: Math.round(basePrice * (1 - discountPct / 100)),
      });
      return;
    }

    executeSavePlan(planId);
  };

  /**
   * Envoi de la requête PUT /api/admin/plans/<id>
   */
  const executeSavePlan = async (planId) => {
    const current = formState[planId];
    if (!current) return;

    setSavingPlanId(planId);
    setHighDiscountConfirmModal(null);

    const payload = {
      name: current.name.trim(),
      description: (current.description || '').trim(),
      base_price: Number(current.base_price),
      discount_percentage: Number(current.discount_percentage),
      is_discount_active: Boolean(current.is_discount_active),
      billing_cycle: current.billing_cycle,
      max_listings: Number(current.max_listings),
      commitment_months: Number(current.commitment_months) || 1,
      is_active: Boolean(current.is_active),
    };

    try {
      const res = await api.put(`/admin/plans/${planId}`, payload);
      const updatedPlan = res.data?.plan;

      // Mise à jour de la liste locale et état
      setPlans((prev) => prev.map((p) => (p.id === planId ? updatedPlan : p)));
      setFormState((prev) => ({
        ...prev,
        [planId]: {
          name: updatedPlan.name,
          description: updatedPlan.description || '',
          base_price: updatedPlan.base_price,
          discount_percentage: updatedPlan.discount_percentage,
          is_discount_active: updatedPlan.is_discount_active,
          billing_cycle: updatedPlan.billing_cycle,
          max_listings: updatedPlan.max_listings,
          commitment_months: updatedPlan.commitment_months || 1,
          is_active: updatedPlan.is_active,
        },
      }));

      showToast(res.data?.message || 'Tarification mise à jour avec succès.', 'success');
    } catch (err) {
      console.error('Erreur sauvegarde plan:', err);
      showToast(
        err.response?.data?.error || "Erreur lors de la sauvegarde du forfait.",
        'error'
      );
    } finally {
      setSavingPlanId(null);
    }
  };

  // Statistiques calculées pour les indicateurs (KPIs)
  const stats = useMemo(() => {
    const total = plans.length;
    const activePlans = plans.filter((p) => p.is_active).length;
    const activeDiscounts = plans.filter((p) => p.is_discount_active && p.discount_percentage > 0).length;
    const avgDiscount =
      activeDiscounts > 0
        ? Math.round(
            plans
              .filter((p) => p.is_discount_active && p.discount_percentage > 0)
              .reduce((acc, curr) => acc + curr.discount_percentage, 0) / activeDiscounts
          )
        : 0;

    return { total, activePlans, activeDiscounts, avgDiscount };
  }, [plans]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-20 min-h-[400px]">
        <div className="w-12 h-12 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center mb-4">
          <RefreshCw className="w-6 h-6 animate-spin text-rose-500" />
        </div>
        <h3 className="text-sm font-bold text-white mb-1">Chargement de la grille tarifaire...</h3>
        <p className="text-xs text-slate-400">Récupération des abonnements et promotions en direct.</p>
      </div>
    );
  }

  return (
    <div className={`space-y-8 animate-in fade-in duration-300 ${embedded ? '' : 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8'}`}>
      {/* ── NOTIFICATION TOAST FLOTTANT ── */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 animate-in slide-in-from-bottom-5 duration-300">
          <div
            className={`flex items-center gap-3 px-4 py-3 rounded-2xl shadow-2xl border text-xs font-semibold backdrop-blur-md ${
              toast.type === 'success'
                ? 'bg-emerald-950/90 text-emerald-200 border-emerald-500/50 shadow-emerald-900/30'
                : toast.type === 'error'
                ? 'bg-rose-950/90 text-rose-200 border-rose-500/50 shadow-rose-900/30'
                : 'bg-slate-900/90 text-slate-200 border-slate-700 shadow-black/40'
            }`}
          >
            {toast.type === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
            {toast.type === 'error' && <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />}
            {toast.type === 'info' && <Info className="w-4 h-4 text-blue-400 shrink-0" />}
            <span>{toast.message}</span>
            <button
              onClick={() => setToast(null)}
              className="ml-2 text-slate-400 hover:text-white transition cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* ── HEADER DE LA SECTION ADMIN PLANS ── */}
      <div className="bg-slate-900/90 backdrop-blur-md rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-xl relative overflow-hidden">
        {/* Lueur décorative */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-rose-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-bold uppercase tracking-wider">
              <Tag className="w-3.5 h-3.5" />
              <span>Module SaaS & Monétisation</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight flex items-center gap-3">
              <span>Gestion des Plans & Tarifs</span>
              <Coins className="w-6 h-6 text-amber-400" />
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              Configurez les prix de base en FCFA, appliquez des remises promotionnelles calculées en temps réel,
              définissez les quotas d'annonces actives et gérez l'activation des forfaits sur Immobilia.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Bascule de vue (Cartes / Tableau) */}
            <div className="bg-slate-800/80 p-1 rounded-xl border border-slate-700/80 flex items-center">
              <button
                type="button"
                onClick={() => setViewMode('cards')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  viewMode === 'cards'
                    ? 'bg-rose-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Cartes
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  viewMode === 'table'
                    ? 'bg-rose-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Tableau
              </button>
            </div>

            {/* Bouton de rafraîchissement */}
            <button
              onClick={() => fetchPlans(true)}
              disabled={refreshing}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              <span>{refreshing ? 'Actualisation...' : 'Actualiser'}</span>
            </button>
          </div>
        </div>

        {/* ── KPI STATISTIQUES RAPIDES ── */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mt-6 pt-6 border-t border-slate-800/80">
          <div className="bg-slate-950/60 rounded-2xl p-4 border border-slate-800/80">
            <div className="flex items-center justify-between text-slate-400 text-xs mb-1 font-semibold">
              <span>Plans Configurés</span>
              <Layers className="w-3.5 h-3.5 text-blue-400" />
            </div>
            <div className="text-xl font-black text-white">{stats.total}</div>
          </div>

          <div className="bg-slate-950/60 rounded-2xl p-4 border border-slate-800/80">
            <div className="flex items-center justify-between text-slate-400 text-xs mb-1 font-semibold">
              <span>Plans Actifs</span>
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            </div>
            <div className="text-xl font-black text-emerald-400">{stats.activePlans}</div>
          </div>

          <div className="bg-slate-950/60 rounded-2xl p-4 border border-slate-800/80">
            <div className="flex items-center justify-between text-slate-400 text-xs mb-1 font-semibold">
              <span>Promos Actives</span>
              <Percent className="w-3.5 h-3.5 text-rose-400" />
            </div>
            <div className="text-xl font-black text-rose-400">{stats.activeDiscounts}</div>
          </div>

          <div className="bg-slate-950/60 rounded-2xl p-4 border border-slate-800/80">
            <div className="flex items-center justify-between text-slate-400 text-xs mb-1 font-semibold">
              <span>Remise Moyenne</span>
              <TrendingDown className="w-3.5 h-3.5 text-amber-400" />
            </div>
            <div className="text-xl font-black text-amber-400">
              {stats.avgDiscount > 0 ? `-${stats.avgDiscount}%` : '0%'}
            </div>
          </div>
        </div>
      </div>

      {/* ── VUE 1 : CARTES INTERACTIVES DE CONFIGURATION ── */}
      {viewMode === 'cards' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          {plans.map((plan) => {
            const current = formState[plan.id] || {};
            const theme = PLAN_THEMES[plan.code] || PLAN_THEMES.starter;
            const live = computeLivePricing(current);
            const isSaving = savingPlanId === plan.id;
            const dirty = isPlanDirty(plan.id);

            return (
              <div
                key={plan.id}
                className={`bg-slate-900 rounded-3xl border ${theme.border} shadow-xl overflow-hidden transition-all duration-300 relative`}
              >
                {/* Bandeau d'en-tête du plan */}
                <div className={`${theme.headerBg} p-6 border-b border-slate-800 flex items-center justify-between gap-4`}>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-slate-900/90 border border-slate-700 flex items-center justify-center shadow-inner">
                      <Tag className={`w-5 h-5 ${theme.iconColor}`} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-lg font-black text-white">{current.name || plan.name}</span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${theme.badge}`}>
                          {plan.code}
                        </span>
                      </div>
                      <span className="text-xs text-slate-400 font-medium">{theme.label}</span>
                    </div>
                  </div>

                  {/* Switch d'état global du plan */}
                  <div className="flex items-center gap-2">
                    <label className="flex items-center gap-2 cursor-pointer select-none">
                      <span className={`text-xs font-bold ${current.is_active ? 'text-emerald-400' : 'text-slate-500'}`}>
                        {current.is_active ? 'Actif' : 'Désactivé'}
                      </span>
                      <div className="relative">
                        <input
                          type="checkbox"
                          checked={current.is_active}
                          onChange={(e) => handleFieldChange(plan.id, 'is_active', e.target.checked)}
                          className="sr-only"
                        />
                        <div
                          className={`w-11 h-6 rounded-full transition-colors ${
                            current.is_active ? 'bg-emerald-500' : 'bg-slate-700'
                          }`}
                        />
                        <div
                          className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform ${
                            current.is_active ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </div>
                    </label>
                  </div>
                </div>

                {/* Corps de la carte */}
                <div className="p-6 space-y-6">

                  {/* 1. SECTION PRIX DE BASE (FCFA) */}
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
                      Prix de base standard (FCFA)
                    </label>
                    <div className="relative rounded-2xl shadow-inner">
                      <input
                        type="number"
                        min="0"
                        step="100"
                        value={current.base_price !== undefined ? current.base_price : ''}
                        onChange={(e) => handleFieldChange(plan.id, 'base_price', e.target.value)}
                        className="w-full pl-4 pr-16 py-3 rounded-2xl bg-slate-950 border border-slate-700 text-white text-lg font-black focus:border-rose-500 focus:outline-hidden transition"
                        placeholder="Ex: 29900"
                      />
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-black text-slate-400 uppercase pointer-events-none">
                        FCFA
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 flex items-center justify-between">
                      <span>Tarif standard affiché : <strong>{formatFCFA(current.base_price)}</strong></span>
                      {Number(current.base_price) === 0 && (
                        <span className="text-amber-400 font-bold">Plan Gratuit</span>
                      )}
                    </p>
                  </div>

                  {/* 2. SECTION PROMOTION & RÉDUCTION (%) */}
                  <div className="bg-slate-950/70 rounded-2xl p-5 border border-slate-800 space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Percent className="w-4 h-4 text-rose-400" />
                        <span className="text-xs font-bold text-white uppercase tracking-wider">
                          Remise Promotionnelle
                        </span>
                      </div>

                      {/* Toggle switch rapide de remise */}
                      <button
                        type="button"
                        onClick={() => handleToggleDiscountQuick(plan.id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition border cursor-pointer ${
                          current.is_discount_active
                            ? 'bg-rose-500/20 text-rose-300 border-rose-500/40 shadow-xs shadow-rose-500/20'
                            : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
                        }`}
                        title="Activer ou désactiver immédiatement la remise"
                      >
                        <span className={`w-2 h-2 rounded-full ${current.is_discount_active ? 'bg-rose-500 animate-pulse' : 'bg-slate-500'}`} />
                        <span>{current.is_discount_active ? 'Promo Active' : 'Promo Inactive'}</span>
                      </button>
                    </div>

                    {/* Curseur (Slider) de réduction */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-400 font-medium">Pourcentage de réduction :</span>
                        <div className="flex items-center gap-1">
                          <input
                            type="number"
                            min="0"
                            max="100"
                            value={current.discount_percentage !== undefined ? current.discount_percentage : 0}
                            onChange={(e) => handleFieldChange(plan.id, 'discount_percentage', e.target.value)}
                            className="w-16 px-2 py-1 text-center rounded-lg bg-slate-900 border border-slate-700 text-rose-400 font-black text-xs focus:border-rose-500 focus:outline-hidden"
                          />
                          <span className="font-bold text-rose-400">%</span>
                        </div>
                      </div>

                      <input
                        type="range"
                        min="0"
                        max="100"
                        step="5"
                        value={current.discount_percentage || 0}
                        onChange={(e) => handleFieldChange(plan.id, 'discount_percentage', Number(e.target.value))}
                        disabled={!current.is_discount_active}
                        className={`w-full h-2 rounded-lg appearance-none cursor-pointer accent-rose-500 transition ${
                          current.is_discount_active ? 'bg-slate-800' : 'bg-slate-800 opacity-50 cursor-not-allowed'
                        }`}
                      />

                      {/* Boutons paliers rapides */}
                      <div className="flex items-center gap-1.5 pt-1">
                        {[0, 10, 20, 30, 50].map((preset) => (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => {
                              handleFieldChange(plan.id, 'discount_percentage', preset);
                              if (!current.is_discount_active && preset > 0) {
                                handleFieldChange(plan.id, 'is_discount_active', true);
                              }
                            }}
                            className={`flex-1 py-1 text-[11px] font-bold rounded-lg transition border cursor-pointer ${
                              Number(current.discount_percentage) === preset
                                ? 'bg-rose-600 text-white border-rose-500'
                                : 'bg-slate-900 text-slate-400 border-slate-800 hover:bg-slate-800 hover:text-slate-200'
                            }`}
                          >
                            {preset === 0 ? 'Aucune' : `-${preset}%`}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Alerte si remise importante (> 50%) */}
                    {current.is_discount_active && Number(current.discount_percentage) > 50 && (
                      <div className="flex items-center gap-2 p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs">
                        <ShieldAlert className="w-4 h-4 shrink-0 text-amber-400" />
                        <span>Réduction importante &gt; 50%. Une confirmation sera requise.</span>
                      </div>
                    )}

                    {/* 3. CALCUL EN TEMPS RÉEL (Live Preview) */}
                    <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-3">
                      <div>
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                          Prix final calculé
                        </span>
                        <div className="flex items-baseline gap-2 mt-0.5">
                          {live.hasDiscount && (
                            <span className="text-xs text-slate-500 line-through font-semibold">
                              {formatFCFA(current.base_price)}
                            </span>
                          )}
                          <span className="text-lg font-black text-white">
                            {formatFCFA(live.finalPrice)}
                          </span>
                          <span className="text-[11px] text-slate-400">/{current.billing_cycle === 'yearly' ? 'an' : 'mois'}</span>
                        </div>
                      </div>

                      {live.hasDiscount ? (
                        <div className="text-right">
                          <span className="inline-block px-2 py-0.5 rounded-md bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-black">
                            -{current.discount_percentage}%
                          </span>
                          <span className="block text-[11px] text-emerald-400 font-semibold mt-0.5">
                            Économie : {formatFCFA(live.savings)}
                          </span>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400 italic">Sans remise</span>
                      )}
                    </div>
                  </div>

                  {/* 4. PARAMÈTRES SUPPLÉMENTAIRES (Cycle, Quotas, Engagement) */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Cycle de facturation */}
                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider">
                        Période de facturation
                      </label>
                      <select
                        value={current.billing_cycle || 'monthly'}
                        onChange={(e) => handleFieldChange(plan.id, 'billing_cycle', e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs font-semibold focus:border-rose-500 focus:outline-hidden"
                      >
                        <option value="monthly">Mensuel (1 mois)</option>
                        <option value="quarterly">Trimestriel (3 mois)</option>
                        <option value="yearly">Annuel (1 an)</option>
                      </select>
                    </div>

                    {/* Quota d'annonces actives */}
                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider">
                        Quota d'annonces actives
                      </label>
                      <div className="relative">
                        <input
                          type="number"
                          min="1"
                          max="999999"
                          value={current.max_listings !== undefined ? current.max_listings : 1}
                          onChange={(e) => handleFieldChange(plan.id, 'max_listings', e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs font-bold focus:border-rose-500 focus:outline-hidden"
                        />
                        {Number(current.max_listings) >= 999999 && (
                          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-black text-amber-400 uppercase">
                            Illimité
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Description / Cible */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider">
                      Description & Public cible
                    </label>
                    <textarea
                      rows="2"
                      value={current.description || ''}
                      onChange={(e) => handleFieldChange(plan.id, 'description', e.target.value)}
                      placeholder="Description du forfait..."
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs font-medium focus:border-rose-500 focus:outline-hidden resize-none"
                    />
                  </div>

                  {/* 5. ACTIONS & BOUTON DE SAUVEGARDE */}
                  <div className="flex items-center justify-between pt-4 border-t border-slate-800">
                    <div>
                      {dirty ? (
                        <span className="text-[11px] font-semibold text-amber-400 flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping" />
                          Modifications non enregistrées
                        </span>
                      ) : (
                        <span className="text-[11px] text-slate-400 flex items-center gap-1">
                          <Check className="w-3.5 h-3.5 text-emerald-500" />
                          Synchronisé avec la base
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      {dirty && (
                        <button
                          type="button"
                          onClick={() => handleResetPlan(plan.id)}
                          className="p-2 rounded-xl text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 transition cursor-pointer"
                          title="Annuler les modifications"
                        >
                          <RotateCcw className="w-4 h-4" />
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => requestSavePlan(plan.id)}
                        disabled={isSaving}
                        className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs transition shadow-lg cursor-pointer disabled:opacity-60 ${
                          dirty
                            ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-rose-600/30'
                            : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                        }`}
                      >
                        {isSaving ? (
                          <>
                            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                            <span>Enregistrement...</span>
                          </>
                        ) : (
                          <>
                            <Save className="w-3.5 h-3.5" />
                            <span>Enregistrer</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── VUE 2 : TABLEAU SYNTHÉTIQUE ── */}
      {viewMode === 'table' && (
        <div className="bg-slate-900 rounded-3xl border border-slate-800 shadow-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-950/80 border-b border-slate-800 text-slate-400 font-bold uppercase tracking-wider">
                  <th className="py-4 px-6">Plan</th>
                  <th className="py-4 px-4">Prix de Base</th>
                  <th className="py-4 px-4">Réduction</th>
                  <th className="py-4 px-4">Prix Final</th>
                  <th className="py-4 px-4">Quota</th>
                  <th className="py-4 px-4">Cycle</th>
                  <th className="py-4 px-4 text-center">Statut</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-slate-300">
                {plans.map((plan) => {
                  const current = formState[plan.id] || {};
                  const live = computeLivePricing(current);
                  const isSaving = savingPlanId === plan.id;
                  const dirty = isPlanDirty(plan.id);

                  return (
                    <tr key={plan.id} className="hover:bg-slate-800/40 transition">
                      <td className="py-4 px-6">
                        <div className="font-bold text-white text-sm">{current.name || plan.name}</div>
                        <span className="text-[10px] text-slate-400 font-mono">{plan.code}</span>
                      </td>

                      <td className="py-4 px-4">
                        <input
                          type="number"
                          min="0"
                          value={current.base_price !== undefined ? current.base_price : ''}
                          onChange={(e) => handleFieldChange(plan.id, 'base_price', e.target.value)}
                          className="w-28 px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white font-bold"
                        />
                      </td>

                      <td className="py-4 px-4">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleToggleDiscountQuick(plan.id)}
                            className={`p-1.5 rounded-lg border cursor-pointer transition ${
                              current.is_discount_active
                                ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                                : 'bg-slate-800 text-slate-500 border-slate-700'
                            }`}
                            title="Activer / Désactiver la remise"
                          >
                            <Percent className="w-3.5 h-3.5" />
                          </button>
                          <input
                            type="number"
                            min="0"
                            max="100"
                            value={current.discount_percentage || 0}
                            onChange={(e) => handleFieldChange(plan.id, 'discount_percentage', e.target.value)}
                            disabled={!current.is_discount_active}
                            className="w-14 px-2 py-1.5 text-center rounded-lg bg-slate-950 border border-slate-700 text-rose-400 font-bold disabled:opacity-40"
                          />
                          <span className="text-slate-500 font-bold">%</span>
                        </div>
                      </td>

                      <td className="py-4 px-4">
                        <div className="font-extrabold text-white text-sm">
                          {formatFCFA(live.finalPrice)}
                        </div>
                        {live.hasDiscount && (
                          <div className="text-[10px] text-emerald-400 font-medium">
                            Eco: {formatFCFA(live.savings)}
                          </div>
                        )}
                      </td>

                      <td className="py-4 px-4">
                        <span className="font-semibold text-slate-300">
                          {Number(current.max_listings) >= 999999 ? 'Illimité' : `${current.max_listings} annonces`}
                        </span>
                      </td>

                      <td className="py-4 px-4">
                        <span className="capitalize text-slate-400">{current.billing_cycle || 'monthly'}</span>
                      </td>

                      <td className="py-4 px-4 text-center">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                            current.is_active
                              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                              : 'bg-slate-800 text-slate-400 border-slate-700'
                          }`}
                        >
                          {current.is_active ? 'Actif' : 'Inactif'}
                        </span>
                      </td>

                      <td className="py-4 px-6 text-right">
                        <button
                          type="button"
                          onClick={() => requestSavePlan(plan.id)}
                          disabled={isSaving}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold text-xs transition cursor-pointer ${
                            dirty
                              ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-md'
                              : 'bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white'
                          }`}
                        >
                          <Save className="w-3.5 h-3.5" />
                          <span>{isSaving ? '...' : 'Sauvegarder'}</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── MODALE DE CONFIRMATION POUR REMISE IMPORTANTE (> 50%) ── */}
      {highDiscountConfirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs animate-in fade-in">
          <div className="bg-slate-900 rounded-3xl max-w-md w-full p-6 border border-amber-500/40 shadow-2xl relative">
            <button
              onClick={() => setHighDiscountConfirmModal(null)}
              className="absolute top-5 right-5 text-slate-400 hover:text-white transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center mb-4">
              <ShieldAlert className="w-6 h-6" />
            </div>

            <h3 className="text-lg font-black text-white mb-2">
              Confirmer la réduction importante ?
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed mb-4">
              Vous êtes sur le point d'appliquer une remise de{' '}
              <strong className="text-rose-400 font-black text-sm">
                -{highDiscountConfirmModal.discountPct}%
              </strong>{' '}
              sur le forfait <strong>« {highDiscountConfirmModal.planName} »</strong>.
            </p>

            <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-1.5 mb-6 text-xs">
              <div className="flex justify-between text-slate-400">
                <span>Prix de base standard :</span>
                <span className="line-through">{formatFCFA(highDiscountConfirmModal.basePrice)}</span>
              </div>
              <div className="flex justify-between text-white font-bold">
                <span>Nouveau prix remisé :</span>
                <span className="text-emerald-400 font-black text-sm">
                  {formatFCFA(highDiscountConfirmModal.finalPrice)}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setHighDiscountConfirmModal(null)}
                className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold hover:bg-slate-700 transition cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={() => executeSavePlan(highDiscountConfirmModal.planId)}
                className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition shadow-lg shadow-rose-600/30 flex items-center gap-2 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>Appliquer la remise</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
