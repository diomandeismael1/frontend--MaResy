import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link, Navigate } from 'react-router-dom';
import {
  Sparkles,
  ShieldCheck,
  Check,
  Zap,
  HelpCircle,
  Clock,
  ArrowRight,
  TrendingUp,
  CreditCard,
  Building2,
  User,
  AlertCircle,
  Rocket
} from 'lucide-react';
import SubscriptionPlans from '../components/subscription/SubscriptionPlans';
import api from '../services/api';
import { fetchMe } from '../features/auth/authSlice';

export default function SubscriptionsPage() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  // Les tarifs et abonnements ne concernent pas les clients (locataires/voyageurs)
  if (user?.role === 'client') {
    return <Navigate to="/" replace />;
  }

  const [currentQuota, setCurrentQuota] = useState(null);
  const [loadingQuota, setLoadingQuota] = useState(false);

  const fetchQuota = async () => {
    if (!user) return;
    try {
      setLoadingQuota(true);
      const res = await api.get('/subscriptions/current');
      setCurrentQuota(res.data);
    } catch (err) {
      console.error("Erreur récupération quota:", err);
    } finally {
      setLoadingQuota(false);
    }
  };

  useEffect(() => {
    if (user?.id) {
      fetchQuota();
    }
  }, [user?.id]);

  const activeCount = currentQuota?.current_active_listings || 0;
  const maxListings = currentQuota?.max_active_listings || 1;
  const planCode = currentQuota?.plan?.code || 'free';
  const planName = currentQuota?.plan?.name || 'Plan Gratuit (Free)';
  const percentage = Math.min(100, Math.round((activeCount / maxListings) * 100));

  return (
    <div className="min-h-screen bg-slate-50/60 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-12">
        {/* En-tête de la page */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200/80 text-blue-700 text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-4 h-4 text-blue-600" />
            <span>Paliers de Compte & Quotas SaaS</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
            Multipliez vos opportunités immobilières
          </h1>

          <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
            Choisissez le forfait adapté à votre activité. Quotas d’annonces actives simultanées,
            mises en avant offertes et passerelles de paiement sécurisées via Wave, Orange Money et MTN MoMo.
          </p>
        </div>

        {/* Dashboard utilisateur en temps réel si connecté */}
        {user && currentQuota && (
          <div className="max-w-4xl mx-auto bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200/80">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-6 border-b border-slate-100">
              <div className="flex items-center gap-4">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${
                  planCode === 'pro'
                    ? 'bg-emerald-50 text-emerald-600'
                    : planCode === 'starter'
                    ? 'bg-blue-50 text-blue-600'
                    : 'bg-slate-100 text-slate-600'
                }`}>
                  {planCode === 'pro' ? (
                    <Building2 className="w-7 h-7" />
                  ) : planCode === 'starter' ? (
                    <Sparkles className="w-7 h-7" />
                  ) : (
                    <User className="w-7 h-7" />
                  )}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">
                      Votre Forfait Actuel
                    </span>
                    {planCode === 'pro' && (
                      <span className="inline-flex items-center text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                        <ShieldCheck className="w-3.5 h-3.5 mr-1 text-emerald-600" /> Agence Pro
                      </span>
                    )}
                    {planCode === 'starter' && (
                      <span className="inline-flex items-center text-[11px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md border border-blue-200">
                        <Sparkles className="w-3.5 h-3.5 mr-1 text-blue-600" /> Vendeur Actif
                      </span>
                    )}
                    {planCode === 'free' && (
                      <span className="inline-flex items-center text-[11px] font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md">
                        <Check className="w-3.5 h-3.5 mr-1 text-slate-500" /> Compte Particulier
                      </span>
                    )}
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-0.5">
                    {planName}
                  </h2>
                </div>
              </div>

              {/* Statut d'expiration */}
              <div className="text-left md:text-right">
                <span className="text-xs text-slate-400 font-semibold block">Statut du compte</span>
                <div className="flex items-center gap-1.5 mt-0.5 text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span>Actif & Valide</span>
                </div>
                {currentQuota.subscription?.expires_at && (
                  <p className="text-[11px] text-slate-400 mt-1">
                    Renouvellement le : {new Date(currentQuota.subscription.expires_at).toLocaleDateString('fr-FR')}
                  </p>
                )}
              </div>
            </div>

            {/* Jauge d'utilisation du quota */}
            <div className="mt-6 space-y-3">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-slate-600">
                  Utilisation du quota d'annonces actives :
                </span>
                <span className="text-slate-900">
                  <strong className="text-blue-600 font-black">{activeCount}</strong> / {maxListings} annonce{maxListings > 1 ? 's' : ''} ({percentage}%)
                </span>
              </div>
              <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    percentage >= 100
                      ? 'bg-amber-500'
                      : percentage >= 66
                      ? 'bg-blue-600'
                      : 'bg-emerald-500'
                  }`}
                  style={{ width: `${percentage}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-400">
                <span>
                  {maxListings - activeCount > 0
                    ? `Il vous reste ${maxListings - activeCount} emplacement(s) d'annonce active.`
                    : 'Limite atteinte. Mettez votre compte à niveau pour ajouter plus de biens.'}
                </span>
                <Link to="/properties/new" className="text-blue-600 font-bold hover:underline">
                  Publier une annonce →
                </Link>
              </div>
            </div>

            {/* Bandeau Solde Crédit Booster Inclus */}
            <div className="mt-6 pt-5 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-amber-50 to-orange-50/50 p-4 rounded-2xl border border-amber-200/70">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 text-white flex items-center justify-center shadow-md shadow-amber-500/20 shrink-0">
                  <Zap className="w-5 h-5 fill-white" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black uppercase tracking-wider text-amber-900">
                      Solde de Boosts Disponibles
                    </span>
                    <span className="text-xs font-black text-amber-700 bg-amber-100/90 px-2.5 py-0.5 rounded-md border border-amber-300">
                      {currentQuota?.available_boost_tokens ?? currentQuota?.boost_credits ?? user?.available_boost_tokens ?? user?.boost_credits ?? 0} boost{(currentQuota?.available_boost_tokens ?? currentQuota?.boost_credits ?? user?.boost_credits ?? 0) > 1 ? 's' : ''} (7 jours/boost)
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    Inclus avec votre forfait. Chaque boost propulse votre annonce en tête des résultats et dans le fil Réels pendant 7 jours.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <Link
                  to="/myprops"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-xs transition hover:scale-105"
                >
                  <Rocket className="w-3.5 h-3.5" />
                  <span>Booster une annonce</span>
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Grille Tarifaire Principale */}
        <div className="pt-4">
          <SubscriptionPlans onSubscriptionChange={fetchQuota} />
        </div>

        {/* Section FAQ & Garanties */}
        <div className="max-w-4xl mx-auto pt-10 border-t border-slate-200/80">
          <h3 className="text-2xl font-bold text-slate-900 text-center mb-8">
            Questions Fréquentes sur les Abonnements
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-xs space-y-2">
              <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-blue-600 shrink-0" />
                Comment fonctionne le quota d'annonces ?
              </h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Le quota correspond au nombre d'annonces simultanément <strong>publiées</strong> et visibles par les clients. Vous pouvez avoir d'autres annonces en statut brouillon ou archivé sans qu'elles ne soient décomptées de votre forfait.
              </p>
            </div>

            <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-xs space-y-2">
              <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-emerald-600 shrink-0" />
                Quels moyens de paiement sont supportés ?
              </h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Nous supportons les paiements Mobile Money les plus utilisés en Côte d'Ivoire et Afrique de l'Ouest : <strong>Wave</strong>, <strong>Orange Money</strong> et <strong>MTN MoMo</strong> avec activation immédiate en FCFA.
              </p>
            </div>

            <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-xs space-y-2">
              <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-600 shrink-0" />
                Que se passe-t-il si mon abonnement expire ?
              </h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Votre compte repasse automatiquement sur le <strong>Plan Gratuit</strong>. Votre annonce la plus récente reste active, tandis que les annonces excédentaires sont archivées en toute sécurité sans être supprimées.
              </p>
            </div>

            <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-xs space-y-2">
              <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Zap className="w-4 h-4 text-purple-600 shrink-0" />
                Comment utiliser mes boosts offerts ?
              </h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Chaque mois de souscription active vous donne droit à vos boosts offerts (1 boost Express pour Starter, 2 boosts Semaine pour Pro). Ils sont directement disponibles depuis la gestion de vos annonces.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
