import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { fetchMe } from '../../features/auth/authSlice';
import {
  User,
  Sparkles,
  Building2,
  Flame,
  Check,
  X,
  ShieldCheck,
  ArrowRight,
  Smartphone,
  CreditCard,
  Loader2,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Percent,
  Tag,
  Zap
} from 'lucide-react';
import api from '../../services/api';

export default function SubscriptionPlans({ onSubscriptionChange, showEnterpriseToggle = true }) {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user, isCheckingAuth } = useSelector((state) => state.auth);

  const [currentQuota, setCurrentQuota] = useState(null);
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showEnterprise, setShowEnterprise] = useState(false);

  // Modal de paiement Mobile Money
  const [selectedPlanForPayment, setSelectedPlanForPayment] = useState(null);
  const [selectedProvider, setSelectedProvider] = useState('wave'); // 'wave', 'orange_money', 'mtn_momo'
  const [phoneNumber, setPhoneNumber] = useState(user?.phone || '');
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [paymentError, setPaymentError] = useState(null);

  // Chargement des données
  const fetchSubscriptionData = async () => {
    try {
      setLoading(true);
      const [plansRes, currentRes] = await Promise.all([
        api.get('/subscriptions/plans'),
        user ? api.get('/subscriptions/current').catch(() => null) : Promise.resolve(null),
      ]);

      if (plansRes.data?.plans) {
        setPlans(plansRes.data.plans);
      }
      if (currentRes?.data) {
        setCurrentQuota(currentRes.data);
      }
    } catch (err) {
      console.error('Erreur lors du chargement des abonnements:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubscriptionData();
  }, [user?.id]);

  const currentPlanCode = currentQuota?.plan?.code || 'free';

  // Plans de base statiques pour affichage robuste et garanti
  const staticPlansConfig = [
    {
      code: 'free',
      name: 'Plan Gratuit',
      priceCFA: 0,
      priceFormatted: '0 FCFA',
      period: '/ mois',
      target: 'Particuliers qui louent ou vendent occasionnellement leur propre bien.',
      quota: "Jusqu'à 5 annonces actives simultanément • 0 Boost",
      icon: <User className="w-5 h-5 text-slate-500" />,
      iconBg: 'bg-slate-100 text-slate-600',
      profileBadge: (
        <span className="inline-flex items-center text-[11px] font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md">
          <Check className="w-3.5 h-3.5 mr-1 text-slate-500" /> Compte Particulier
        </span>
      ),
      features: [
        { label: "Jusqu'à 5 offres actives simultanées", included: true },
        { label: '0 boost inclus', included: true },
        { label: 'Fiche bien standard', included: true },
        { label: 'Réception des demandes de visite', included: true },
        { label: 'Messagerie intégrée acheteurs / locataires', included: true },
        { label: 'Support standard', included: true },
        { label: 'Visibilité prioritaire en tête de recherche & Réels', included: false },
        { label: 'Statistiques de vues détaillées', included: false },
        { label: 'Badge profil certifié', included: false },
      ],
      ctaLabel: 'Plan Actuel',
      popular: false,
    },
    {
      code: 'starter',
      name: 'Plan Starter / Hôte Pro',
      priceCFA: 9900,
      priceFormatted: '9 900 FCFA',
      period: '/ mois',
      target: 'Bailleurs actifs, propriétaires multi-biens, hôtes indépendants.',
      quota: "Jusqu'à 15 annonces actives • 2 Boosts offerts (7 jours de visibilité chacun)",
      icon: <Sparkles className="w-5 h-5 text-blue-600" />,
      iconBg: 'bg-blue-50 text-blue-600',
      profileBadge: (
        <span className="inline-flex items-center text-[11px] font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md border border-blue-200">
          <Sparkles className="w-3.5 h-3.5 mr-1 text-blue-600" /> Hôte Vérifié
        </span>
      ),
      features: [
        { label: "Jusqu'à 15 offres actives simultanées", included: true },
        { label: '2 Boosts offerts (7 jours de visibilité chacun)', included: true, highlight: true },
        { label: 'Mise en avant en tête de recherche & Réels pendant 7 jours', included: true, highlight: true },
        { label: 'Badge Hôte Vérifié', included: true },
        { label: 'Statistiques de vues et contacts générés', included: true },
        { label: 'Support prioritaire WhatsApp', included: true },
        { label: 'Messagerie instantanée directe', included: true },
        { label: 'Gestion multi-agents collaborateurs', included: false },
      ],
      ctaLabel: 'Choisir Starter',
      popular: false,
      btnStyle: 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-200',
    },
    {
      code: 'pro',
      name: 'Plan Business / Agence',
      priceCFA: 29900,
      priceFormatted: '29 900 FCFA',
      period: '/ mois',
      target: 'Agences immobilières, résidences meublées, cabinets de gestion locative.',
      quota: "Annonces illimitées (jusqu'à 50) • 5 Boosts offerts (7 jours chacun)",
      icon: <Building2 className="w-5 h-5 text-emerald-600" />,
      iconBg: 'bg-emerald-50 text-emerald-600',
      profileBadge: (
        <span className="inline-flex items-center text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
          <ShieldCheck className="w-3.5 h-3.5 mr-1 text-emerald-600" /> Agence Partenaire
        </span>
      ),
      features: [
        { label: "Annonces illimitées (jusqu'à 50 offres simultanées)", included: true },
        { label: '5 Boosts offerts (7 jours chacun)', included: true, highlight: true },
        { label: 'Mise en avant en tête de recherche et dans la section Réels', included: true, highlight: true },
        { label: 'Gestion multi-agents collaborateurs', included: true, highlight: true },
        { label: 'Remises exclusives sur recharges de tokens boost', included: true },
        { label: 'Badge Agence Partenaire certifiée', included: true, highlight: true },
        { label: 'Tableau de bord analytique complet (clics, contacts)', included: true },
        { label: 'Page profil agence dédiée avec logo et coordonnées', included: true },
        { label: 'Support dédié & assistance prioritaire WhatsApp', included: true },
      ],
      ctaLabel: 'Passer Business',
      popular: true,
      btnStyle: 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-emerald-200',
    },
  ];

  const enterprisePlanConfig = {
    code: 'enterprise',
    name: 'Plan Entreprise (Illimité)',
    priceCFA: 69900,
    priceFormatted: '69 900 FCFA',
    period: '/ mois',
    target: 'Grandes agences, promoteurs immobiliers et réseaux de courtage.',
    quota: 'Annonces actives ILLIMITÉES',
    icon: <Building2 className="w-5 h-5 text-amber-600" />,
    iconBg: 'bg-amber-50 text-amber-600',
    profileBadge: (
      <span className="inline-flex items-center text-[11px] font-semibold text-amber-800 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
        <Building2 className="w-3.5 h-3.5 mr-1 text-amber-600" /> Partenaire Entreprise
      </span>
    ),
    features: [
      { label: 'Annonces actives illimitées', included: true, highlight: true },
      { label: '5 boosts "Mois" (30 jours) offerts par mois', included: true, highlight: true },
      { label: 'Badge Partenaire Officiel vérifié', included: true },
      { label: 'Account Manager dédié disponible 24/7', included: true },
      { label: 'Exports CSV, rapports PDF & accès API', included: true },
      { label: 'Page agence sur-mesure avec intégration vidéo', included: true },
    ],
    ctaLabel: 'Souscrire Entreprise',
    popular: false,
    btnStyle: 'bg-slate-900 hover:bg-slate-800 text-white shadow-slate-300',
  };

  // Fusion dynamique entre les données temps réel reçues de l'API et la configuration visuelle
  const displayedPlans = useMemo(() => {
    const baseConfigs = showEnterprise
      ? [...staticPlansConfig, enterprisePlanConfig]
      : staticPlansConfig;

    return baseConfigs
      .map((cfg) => {
        const dynamic = plans.find((p) => p.code === cfg.code);
        if (!dynamic) {
          return {
            ...cfg,
            basePrice: cfg.priceCFA,
            finalPrice: cfg.priceCFA,
            basePriceFormatted: cfg.priceFormatted,
            savings: 0,
            savingsFormatted: '0 FCFA',
            discountPercentage: 0,
            isDiscountActive: false,
            is_active: true,
          };
        }

        const basePrice = dynamic.base_price !== undefined ? Number(dynamic.base_price) : Number(dynamic.price_cfa || 0);
        const finalPrice = dynamic.final_price !== undefined ? Number(dynamic.final_price) : basePrice;
        const discountPct = Number(dynamic.discount_percentage) || 0;
        const isDiscountActive = Boolean(dynamic.is_discount_active) && discountPct > 0;
        const savings = dynamic.savings_cfa !== undefined ? Number(dynamic.savings_cfa) : Math.max(0, basePrice - finalPrice);

        const period =
          dynamic.billing_cycle === 'yearly'
            ? '/ an'
            : dynamic.billing_cycle === 'quarterly'
            ? '/ trimestre'
            : '/ mois';

        let quotaText = cfg.quota;
        const incBoosts = dynamic.features?.included_boosts ?? (cfg.code === 'free' ? 0 : cfg.code === 'starter' ? 2 : cfg.code === 'pro' ? 5 : 10);
        if (cfg.code === 'free') {
          quotaText = "Jusqu'à 5 annonces actives simultanément • 0 Boost";
        } else if (cfg.code === 'starter') {
          quotaText = "Jusqu'à 15 annonces actives • 2 Boosts offerts (7 jours de visibilité chacun)";
        } else if (cfg.code === 'pro') {
          quotaText = "Annonces illimitées (50 max) • 5 Boosts offerts (7 jours chacun)";
        } else if (dynamic.max_listings !== undefined) {
          if (Number(dynamic.max_listings) >= 999999) {
            quotaText = `Annonces illimitées • ${incBoosts} Boosts offerts (7 jours chacun)`;
          } else {
            quotaText = `Jusqu'à ${dynamic.max_listings} annonces actives • ${incBoosts} Boosts offerts`;
          }
        }

        return {
          ...cfg,
          name: dynamic.name || cfg.name,
          target: dynamic.description || cfg.target,
          basePrice,
          finalPrice,
          priceCFA: finalPrice, // Transmis pour le paiement Mobile Money
          basePriceFormatted: basePrice.toLocaleString('fr-FR') + ' FCFA',
          priceFormatted: finalPrice.toLocaleString('fr-FR') + ' FCFA',
          savings,
          savingsFormatted: savings.toLocaleString('fr-FR') + ' FCFA',
          discountPercentage: discountPct,
          isDiscountActive,
          period,
          quota: quotaText,
          is_active: dynamic.is_active !== undefined ? Boolean(dynamic.is_active) : true,
        };
      })
      .filter((plan) => plan.is_active !== false);
  }, [plans, showEnterprise]);

  // Lancement de la procédure de souscription
  const handleSelectPlan = (plan) => {
    if (isCheckingAuth) {
      return;
    }
    if (!user) {
      navigate('/login?redirect=/subscriptions');
      return;
    }
    if (plan.code === currentPlanCode) {
      return;
    }
    if (plan.priceCFA === 0) {
      return;
    }

    setSelectedPlanForPayment(plan);
    setPaymentError(null);
    setPaymentSuccess(false);
  };

  // Validation du paiement Mobile Money
  const handleConfirmMobileMoneyPayment = async () => {
    if (!selectedPlanForPayment) return;
    setIsProcessing(true);
    setPaymentError(null);

    try {
      const response = await api.post('/subscriptions/subscribe', {
        plan_code: selectedPlanForPayment.code,
        payment_method: selectedProvider,
        phone_number: phoneNumber,
      });

      const { provider_reference, checkout_url } = response.data;

      // Simulation automatique pour le développement / test
      // Permet de valider immédiatement le webhook sans attendre de webhook externe réel
      const simResponse = await api.post('/subscriptions/simulate-payment', {
        provider_reference: provider_reference,
        status: 'SUCCESS',
      });

      if (simResponse.status === 200) {
        setPaymentSuccess(true);
        // Rafraîchir immédiatement l'utilisateur dans Redux (crédits de boost et rôle)
        dispatch(fetchMe());
        setTimeout(async () => {
          setIsProcessing(false);
          setSelectedPlanForPayment(null);
          await fetchSubscriptionData();
          if (onSubscriptionChange) {
            onSubscriptionChange(selectedPlanForPayment, simResponse.data);
          }
        }, 1500);
      }
    } catch (err) {
      console.error('Erreur souscription:', err);
      setPaymentError(
        err.response?.data?.error ||
        "Impossible d'initialiser le paiement Mobile Money. Veuillez réessayer."
      );
      setIsProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-16">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600 mb-3" />
        <p className="text-sm font-medium text-slate-500">Chargement de la grille tarifaire...</p>
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* Sélecteur de toggle Entreprise optionnel */}
      {showEnterpriseToggle && (
        <div className="flex items-center justify-center mb-8">
          <div className="bg-slate-100 p-1 rounded-xl inline-flex items-center">
            <button
              type="button"
              onClick={() => setShowEnterprise(false)}
              className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all ${
                !showEnterprise
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Particuliers & Petites Agences
            </button>
            <button
              type="button"
              onClick={() => setShowEnterprise(true)}
              className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all ${
                showEnterprise
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Grands Comptes & Promoteurs
            </button>
          </div>
        </div>
      )}

      {/* Bannière / Tooltip explicatif Boosts */}
      <div className="mb-8 p-4 rounded-2xl bg-[#F8F6F0] border border-[#123C32]/15 flex items-center gap-3.5 text-xs text-[#123C32] shadow-xs">
        <div className="w-9 h-9 rounded-xl bg-[#123C32] text-[#E5C78B] flex items-center justify-center shrink-0 shadow-xs">
          <HelpCircle className="w-5 h-5" />
        </div>
        <div className="flex-1">
          <span className="font-extrabold text-[#123C32]">Comment fonctionnent les Boosts ? </span>
          <span className="text-slate-700">
            Chaque boost propulse votre annonce en tête des résultats et dans le fil Réels pendant 7 jours.
          </span>
        </div>
      </div>

      {/* Grille des cartes comparatives */}
      <div className={`grid grid-cols-1 ${displayedPlans.length === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'} gap-6 sm:gap-8 items-stretch`}>
        {displayedPlans.map((plan) => {
          const isCurrent = plan.code === currentPlanCode;
          const isPro = plan.popular;

          return (
            <div
              key={plan.code}
              className={`relative flex flex-col rounded-3xl transition-all duration-300 ${
                isPro
                  ? 'bg-white border-2 border-emerald-500 shadow-xl shadow-emerald-500/10 lg:-translate-y-2'
                  : 'bg-white border border-slate-200/90 hover:border-slate-300 hover:shadow-lg'
              }`}
            >
              {/* Badge Populaire pour le Plan Pro */}
              {isPro && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 z-10">
                  <span className="inline-flex items-center gap-1.5 bg-gradient-to-r from-orange-500 to-amber-500 text-white font-black text-[11px] uppercase tracking-wider px-3.5 py-1 rounded-full shadow-md">
                    <Flame className="w-4 h-4 text-orange-100" />
                    Le plus populaire
                  </span>
                </div>
              )}

              {/* En-tête de la carte */}
              <div className="p-6 sm:p-7 pb-4 border-b border-slate-100">
                <div className="flex items-center justify-between gap-3 mb-4">
                  <div className={`w-11 h-11 rounded-2xl flex items-center justify-center ${plan.iconBg} shadow-xs`}>
                    {plan.icon}
                  </div>
                  {plan.profileBadge}
                </div>

                <h3 className="text-xl font-bold text-slate-900 mb-1">{plan.name}</h3>
                <p className="text-xs text-slate-500 min-h-[34px] leading-relaxed mb-4">
                  {plan.target}
                </p>

                {/* Tarif & Promotion */}
                <div className="mt-2 mb-2 space-y-1">
                  {plan.isDiscountActive && (
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-400 line-through font-semibold decoration-rose-500/70">
                        {plan.basePriceFormatted}
                      </span>
                      <span className="inline-flex items-center gap-1 bg-gradient-to-r from-rose-500 to-pink-500 text-white font-black text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full shadow-xs">
                        <Percent className="w-2.5 h-2.5" />
                        -{plan.discountPercentage}%
                      </span>
                    </div>
                  )}

                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl sm:text-4xl font-extrabold text-slate-950 tracking-tight">
                      {plan.priceFormatted}
                    </span>
                    <span className="text-xs font-semibold text-slate-400">{plan.period}</span>
                  </div>

                  {plan.isDiscountActive && plan.savings > 0 && (
                    <p className="text-[11px] font-bold text-emerald-600 flex items-center gap-1">
                      <span>Économisez {plan.savingsFormatted}</span>
                    </p>
                  )}
                </div>

                {/* Quota d'annonces & Boosts inclus avec tooltip */}
                <div className="mt-3 py-2.5 px-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                  <div className="flex items-start gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse mt-1 shrink-0" />
                    <span className="text-xs font-bold text-slate-800 leading-snug">
                      {plan.quota}
                    </span>
                  </div>
                  <div className="group/tip relative inline-flex items-center gap-1 text-[11px] text-slate-500 cursor-help pl-4">
                    <HelpCircle className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="underline decoration-dotted text-slate-600">7 jours de visibilité / boost</span>
                    <div className="invisible group-hover/tip:visible opacity-0 group-hover/tip:opacity-100 transition-opacity absolute bottom-full left-0 mb-1.5 w-64 p-3 bg-slate-900 text-white text-[11px] rounded-xl shadow-xl z-30 pointer-events-none leading-relaxed">
                      Chaque boost propulse votre annonce en tête des résultats et dans le fil Réels pendant 7 jours.
                    </div>
                  </div>
                </div>
              </div>

              {/* Liste à puces des fonctionnalités */}
              <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between">
                <ul className="space-y-3.5 mb-8">
                  {plan.features.map((feat, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-xs text-slate-600">
                      {feat.included ? (
                        <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      ) : (
                        <X className="w-4 h-4 text-slate-300 shrink-0 mt-0.5" />
                      )}
                      <span className={`${feat.highlight ? 'font-bold text-slate-900' : ''} ${!feat.included ? 'text-slate-400 line-through decoration-slate-300' : ''}`}>
                        {feat.label}
                      </span>
                    </li>
                  ))}
                </ul>

                {/* Bouton d'action */}
                <div>
                  {isCurrent ? (
                    <button
                      type="button"
                      disabled
                      className="w-full py-3 px-4 rounded-xl font-bold text-xs sm:text-sm bg-slate-100 text-slate-400 cursor-not-allowed text-center border border-slate-200"
                    >
                      Plan Actuel
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleSelectPlan(plan)}
                      disabled={isCheckingAuth}
                      className={`w-full py-3 px-4 rounded-xl font-bold text-xs sm:text-sm transition-all duration-200 flex items-center justify-center gap-2 shadow-md cursor-pointer ${
                        plan.btnStyle || 'bg-slate-900 hover:bg-slate-800 text-white'
                      } ${isCheckingAuth ? 'opacity-70 cursor-wait' : ''}`}
                    >
                      <span>{isCheckingAuth ? 'Vérification...' : plan.ctaLabel}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* ========================================================================= */}
      {/* TABLEAU COMPARATIF DÉTAILLÉ DES OFFRES IMOYA                            */}
      {/* ========================================================================= */}
      <div className="mt-16 bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden">
        <div className="p-6 sm:p-8 bg-gradient-to-r from-slate-50 to-slate-100/60 border-b border-slate-200/80">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <span className="text-[11px] font-black uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200/60 inline-flex items-center gap-1.5 mb-2">
                <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                Tableau Comparatif Détaillé
              </span>
              <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                Comparez les fonctionnalités et avantages réels
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                Choisissez en toute transparence le forfait taillé pour votre volume d’activité.
              </p>
            </div>
            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 shadow-2xs">
              <Zap className="w-4 h-4 text-amber-500 fill-current" />
              <span>1 Boost = 7 jours de visibilité tête de liste & Réels</span>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70">
                <th className="py-4 px-6 font-extrabold text-slate-900 w-1/3">Fonctionnalités & Quotas</th>
                <th className="py-4 px-4 font-extrabold text-slate-700 text-center">
                  <div className="font-black text-slate-900">Plan Gratuit</div>
                  <div className="text-[11px] font-semibold text-slate-500">0 FCFA / mois</div>
                </th>
                <th className="py-4 px-4 font-extrabold text-blue-700 text-center bg-blue-50/30">
                  <div className="font-black text-blue-900">Starter / Hôte Pro</div>
                  <div className="text-[11px] font-semibold text-blue-600">9 900 FCFA / mois</div>
                </th>
                <th className="py-4 px-4 font-extrabold text-emerald-700 text-center bg-emerald-50/40">
                  <div className="font-black text-emerald-950">Business / Agence</div>
                  <div className="text-[11px] font-semibold text-emerald-700">29 900 FCFA / mois</div>
                </th>
                {showEnterprise && (
                  <th className="py-4 px-4 font-extrabold text-slate-900 text-center">
                    <div className="font-black">Entreprise</div>
                    <div className="text-[11px] font-semibold text-slate-500">69 900 FCFA / mois</div>
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {/* Section Quotas */}
              <tr className="bg-slate-50/40 font-extrabold text-[11px] uppercase tracking-wider text-slate-500">
                <td colSpan={showEnterprise ? 5 : 4} className="py-2.5 px-6">
                  Quotas & Visibilité Réels
                </td>
              </tr>
              <tr>
                <td className="py-3.5 px-6 font-bold text-slate-800">
                  Offres actives en simultané
                  <p className="text-[11px] font-normal text-slate-500">Annonces publiées en ligne visibles des clients</p>
                </td>
                <td className="py-3.5 px-4 text-center font-black text-slate-900">5 annonces</td>
                <td className="py-3.5 px-4 text-center font-black text-blue-700 bg-blue-50/20">15 annonces</td>
                <td className="py-3.5 px-4 text-center font-black text-emerald-700 bg-emerald-50/30">
                  Illimité (jusqu’à 50)
                </td>
                {showEnterprise && (
                  <td className="py-3.5 px-4 text-center font-black text-slate-900">Illimité</td>
                )}
              </tr>
              <tr>
                <td className="py-3.5 px-6 font-bold text-slate-800">
                  Boosts de visibilité inclus
                  <p className="text-[11px] font-normal text-slate-500">Crédités chaque mois avec le forfait</p>
                </td>
                <td className="py-3.5 px-4 text-center text-slate-400 font-semibold">0 boost</td>
                <td className="py-3.5 px-4 text-center font-black text-blue-700 bg-blue-50/20">
                  2 Boosts offerts
                </td>
                <td className="py-3.5 px-4 text-center font-black text-emerald-700 bg-emerald-50/30">
                  5 Boosts offerts
                </td>
                {showEnterprise && (
                  <td className="py-3.5 px-4 text-center font-black text-slate-900">10 Boosts offerts</td>
                )}
              </tr>
              <tr>
                <td className="py-3.5 px-6 font-bold text-slate-800">
                  Durée de mise en avant par boost
                  <p className="text-[11px] font-normal text-slate-500">Durée consécutive par jeton de boost</p>
                </td>
                <td className="py-3.5 px-4 text-center text-slate-400 font-semibold">—</td>
                <td className="py-3.5 px-4 text-center font-bold text-slate-800 bg-blue-50/20">7 jours consécutifs</td>
                <td className="py-3.5 px-4 text-center font-bold text-slate-800 bg-emerald-50/30">7 jours consécutifs</td>
                {showEnterprise && (
                  <td className="py-3.5 px-4 text-center font-bold text-slate-800">7 jours consécutifs</td>
                )}
              </tr>
              <tr>
                <td className="py-3.5 px-6 font-bold text-slate-800">
                  Tête des résultats de recherche
                  <p className="text-[11px] font-normal text-slate-500">Position prioritaire devant les annonces standards</p>
                </td>
                <td className="py-3.5 px-4 text-center"><X className="w-4 h-4 text-slate-300 mx-auto" /></td>
                <td className="py-3.5 px-4 text-center bg-blue-50/20">
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-blue-700">
                    <Check className="w-4 h-4 text-blue-600" /> Oui (via boost)
                  </span>
                </td>
                <td className="py-3.5 px-4 text-center bg-emerald-50/30">
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                    <Check className="w-4 h-4 text-emerald-600" /> Prioritaire
                  </span>
                </td>
                {showEnterprise && (
                  <td className="py-3.5 px-4 text-center">
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                      <Check className="w-4 h-4 text-emerald-600" /> Prioritaire VIP
                    </span>
                  </td>
                )}
              </tr>
              <tr>
                <td className="py-3.5 px-6 font-bold text-slate-800">
                  Mise en avant section Réels & Shorts
                  <p className="text-[11px] font-normal text-slate-500">Diffusion boostée dans le fil vidéo immersif</p>
                </td>
                <td className="py-3.5 px-4 text-center text-slate-400 font-semibold">Standard</td>
                <td className="py-3.5 px-4 text-center bg-blue-50/20">
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-blue-700">
                    <Check className="w-4 h-4 text-blue-600" /> Propulsé (7j)
                  </span>
                </td>
                <td className="py-3.5 px-4 text-center bg-emerald-50/30">
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                    <Check className="w-4 h-4 text-emerald-600" /> Propulsé & Prioritaire (7j)
                  </span>
                </td>
                {showEnterprise && (
                  <td className="py-3.5 px-4 text-center">
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                      <Check className="w-4 h-4 text-emerald-600" /> Maximale
                    </span>
                  </td>
                )}
              </tr>

              {/* Section Fiche & Outils */}
              <tr className="bg-slate-50/40 font-extrabold text-[11px] uppercase tracking-wider text-slate-500">
                <td colSpan={showEnterprise ? 5 : 4} className="py-2.5 px-6">
                  Fonctionnalités, Outils & Profil
                </td>
              </tr>
              <tr>
                <td className="py-3.5 px-6 font-bold text-slate-800">Fiche bien standard & photos HD</td>
                <td className="py-3.5 px-4 text-center"><Check className="w-4 h-4 text-emerald-500 mx-auto" /></td>
                <td className="py-3.5 px-4 text-center bg-blue-50/20"><Check className="w-4 h-4 text-emerald-500 mx-auto" /></td>
                <td className="py-3.5 px-4 text-center bg-emerald-50/30"><Check className="w-4 h-4 text-emerald-500 mx-auto" /></td>
                {showEnterprise && (
                  <td className="py-3.5 px-4 text-center"><Check className="w-4 h-4 text-emerald-500 mx-auto" /></td>
                )}
              </tr>
              <tr>
                <td className="py-3.5 px-6 font-bold text-slate-800">Réception demandes de visite & messagerie</td>
                <td className="py-3.5 px-4 text-center"><Check className="w-4 h-4 text-emerald-500 mx-auto" /></td>
                <td className="py-3.5 px-4 text-center bg-blue-50/20"><Check className="w-4 h-4 text-emerald-500 mx-auto" /></td>
                <td className="py-3.5 px-4 text-center bg-emerald-50/30"><Check className="w-4 h-4 text-emerald-500 mx-auto" /></td>
                {showEnterprise && (
                  <td className="py-3.5 px-4 text-center"><Check className="w-4 h-4 text-emerald-500 mx-auto" /></td>
                )}
              </tr>
              <tr>
                <td className="py-3.5 px-6 font-bold text-slate-800">Badge de profil certifié</td>
                <td className="py-3.5 px-4 text-center">
                  <span className="text-[11px] font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded">Particulier</span>
                </td>
                <td className="py-3.5 px-4 text-center bg-blue-50/20">
                  <span className="text-[11px] font-bold text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded inline-flex items-center gap-1">
                    <Sparkles className="w-3 h-3" /> Hôte Vérifié
                  </span>
                </td>
                <td className="py-3.5 px-4 text-center bg-emerald-50/30">
                  <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded inline-flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3" /> Agence Partenaire
                  </span>
                </td>
                {showEnterprise && (
                  <td className="py-3.5 px-4 text-center">
                    <span className="text-[11px] font-bold text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded inline-flex items-center gap-1">
                      <Building2 className="w-3 h-3" /> Entreprise
                    </span>
                  </td>
                )}
              </tr>
              <tr>
                <td className="py-3.5 px-6 font-bold text-slate-800">Statistiques de vues et contacts</td>
                <td className="py-3.5 px-4 text-center text-slate-400 font-semibold">—</td>
                <td className="py-3.5 px-4 text-center font-bold text-blue-700 bg-blue-50/20">Vues & contacts</td>
                <td className="py-3.5 px-4 text-center font-bold text-emerald-700 bg-emerald-50/30">Tableau de bord complet</td>
                {showEnterprise && (
                  <td className="py-3.5 px-4 text-center font-bold text-slate-800">Analytics & API / Exports</td>
                )}
              </tr>
              <tr>
                <td className="py-3.5 px-6 font-bold text-slate-800">Gestion multi-agents collaborateurs</td>
                <td className="py-3.5 px-4 text-center"><X className="w-4 h-4 text-slate-300 mx-auto" /></td>
                <td className="py-3.5 px-4 text-center bg-blue-50/20"><X className="w-4 h-4 text-slate-300 mx-auto" /></td>
                <td className="py-3.5 px-4 text-center bg-emerald-50/30">
                  <span className="text-xs font-bold text-emerald-700 inline-flex items-center gap-1">
                    <Check className="w-4 h-4 text-emerald-600" /> Inclus
                  </span>
                </td>
                {showEnterprise && (
                  <td className="py-3.5 px-4 text-center font-bold text-emerald-700">Illimité</td>
                )}
              </tr>
              <tr>
                <td className="py-3.5 px-6 font-bold text-slate-800">Remises sur recharges de tokens boost</td>
                <td className="py-3.5 px-4 text-center"><X className="w-4 h-4 text-slate-300 mx-auto" /></td>
                <td className="py-3.5 px-4 text-center bg-blue-50/20"><X className="w-4 h-4 text-slate-300 mx-auto" /></td>
                <td className="py-3.5 px-4 text-center bg-emerald-50/30">
                  <span className="text-xs font-bold text-emerald-700 inline-flex items-center gap-1">
                    <Check className="w-4 h-4 text-emerald-600" /> Tarifs remisés (-20%)
                  </span>
                </td>
                {showEnterprise && (
                  <td className="py-3.5 px-4 text-center font-bold text-emerald-700">Tarifs remisés (-35%)</td>
                )}
              </tr>
              <tr>
                <td className="py-3.5 px-6 font-bold text-slate-800">Niveau de support client</td>
                <td className="py-3.5 px-4 text-center text-slate-600 font-semibold">Standard</td>
                <td className="py-3.5 px-4 text-center font-bold text-blue-700 bg-blue-50/20">Prioritaire WhatsApp</td>
                <td className="py-3.5 px-4 text-center font-bold text-emerald-700 bg-emerald-50/30">Dédié & WhatsApp direct</td>
                {showEnterprise && (
                  <td className="py-3.5 px-4 text-center font-bold text-slate-800">Account Manager 24/7</td>
                )}
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* MODAL DE SÉLECTION DU PAIEMENT MOBILE MONEY (Wave, Orange, MTN MoMo)      */}
      {/* ========================================================================= */}
      {selectedPlanForPayment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95 duration-200 border border-slate-100">
            {/* Header */}
            <div className="p-6 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md">
                  Souscription Sécurisée
                </span>
                <h3 className="text-lg font-bold text-slate-900 mt-1">
                  Passer au {selectedPlanForPayment.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPlanForPayment(null)}
                className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Corps du modal */}
            <div className="p-6 space-y-5">
              {/* Récapitulatif montant */}
              <div className="bg-slate-900 text-white p-4 rounded-2xl flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-400">
                    Montant à régler ({selectedPlanForPayment.period?.replace('/', '').trim() || 'mensuel'})
                  </p>
                  <div className="flex items-baseline gap-2 mt-0.5">
                    {selectedPlanForPayment.isDiscountActive && (
                      <span className="text-xs text-slate-400 line-through font-semibold">
                        {selectedPlanForPayment.basePriceFormatted}
                      </span>
                    )}
                    <p className="text-xl font-black text-white">{selectedPlanForPayment.priceFormatted}</p>
                    {selectedPlanForPayment.isDiscountActive && (
                      <span className="text-[10px] font-black text-rose-300 bg-rose-500/20 px-2 py-0.5 rounded-md border border-rose-500/30">
                        -{selectedPlanForPayment.discountPercentage}%
                      </span>
                    )}
                  </div>
                  {selectedPlanForPayment.isDiscountActive && selectedPlanForPayment.savings > 0 && (
                    <p className="text-[11px] text-emerald-400 font-semibold mt-1">
                      Remise appliquée : économie de {selectedPlanForPayment.savingsFormatted}
                    </p>
                  )}
                </div>
                <div className="text-right">
                  <span className="text-xs font-semibold text-emerald-400 bg-emerald-950/60 border border-emerald-800 px-2.5 py-1 rounded-lg">
                    Activation instantanée
                  </span>
                </div>
              </div>

              {/* Sélection du fournisseur Mobile Money */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-2">
                  Choisissez votre moyen de paiement Mobile Money :
                </label>
                <div className="grid grid-cols-3 gap-2.5">
                  {/* Wave */}
                  <button
                    type="button"
                    onClick={() => setSelectedProvider('wave')}
                    className={`p-3 rounded-2xl border-2 text-center transition-all flex flex-col items-center gap-1.5 cursor-pointer ${
                      selectedProvider === 'wave'
                        ? 'border-[#1dc4ff] bg-sky-50/50 shadow-sm'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="w-8 h-8 rounded-full bg-[#1dc4ff] text-white flex items-center justify-center font-black text-xs shadow-xs">
                      W
                    </div>
                    <span className="text-xs font-bold text-slate-900">Wave</span>
                  </button>

                  {/* Orange Money */}
                  <button
                    type="button"
                    onClick={() => setSelectedProvider('orange_money')}
                    className={`p-3 rounded-2xl border-2 text-center transition-all flex flex-col items-center gap-1.5 cursor-pointer ${
                      selectedProvider === 'orange_money'
                        ? 'border-[#ff7900] bg-orange-50/50 shadow-sm'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="w-8 h-8 rounded-full bg-[#ff7900] text-white flex items-center justify-center font-black text-xs shadow-xs">
                      OM
                    </div>
                    <span className="text-xs font-bold text-slate-900">Orange</span>
                  </button>

                  {/* MTN MoMo */}
                  <button
                    type="button"
                    onClick={() => setSelectedProvider('mtn_momo')}
                    className={`p-3 rounded-2xl border-2 text-center transition-all flex flex-col items-center gap-1.5 cursor-pointer ${
                      selectedProvider === 'mtn_momo'
                        ? 'border-[#ffcc00] bg-amber-50/50 shadow-sm'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="w-8 h-8 rounded-full bg-[#ffcc00] text-slate-900 flex items-center justify-center font-black text-xs shadow-xs">
                      M
                    </div>
                    <span className="text-xs font-bold text-slate-900">MTN MoMo</span>
                  </button>
                </div>
              </div>

              {/* Champ Numéro Mobile Money */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Numéro de téléphone Mobile Money :
                </label>
                <div className="relative">
                  <Smartphone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    placeholder="Ex: 07 00 00 00 00"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  Une notification de validation de paiement sera envoyée sur votre téléphone.
                </p>
              </div>

              {/* Message d'erreur */}
              {paymentError && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-center gap-2 text-xs text-rose-700">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                  <span>{paymentError}</span>
                </div>
              )}

              {/* Succès */}
              {paymentSuccess && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-2 text-xs text-emerald-800">
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                  <span>Paiement validé avec succès ! Votre compte est mis à niveau.</span>
                </div>
              )}

              {/* Bouton de confirmation */}
              <button
                type="button"
                onClick={handleConfirmMobileMoneyPayment}
                disabled={isProcessing || paymentSuccess}
                className="w-full py-3.5 px-4 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white font-bold text-sm rounded-xl transition flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20 cursor-pointer"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Traitement sécurisé en cours...</span>
                  </>
                ) : paymentSuccess ? (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Abonnement Activé !</span>
                  </>
                ) : (
                  <>
                    <CreditCard className="w-4 h-4" />
                    <span>Payer {selectedPlanForPayment.priceFormatted}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
