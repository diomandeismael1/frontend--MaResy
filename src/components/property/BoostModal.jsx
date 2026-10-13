import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { fetchMe } from '../../features/auth/authSlice';
import { TrendingUp, X, CheckCircle, Zap, Clock, Rocket, Sparkles, ArrowRight } from "lucide-react";

const PACKAGES = [
  { id: 'express', name: 'Express', days: 3, price: 2500, description: 'Idéal pour un week-end' },
  { id: 'week', name: 'Semaine', days: 7, price: 5000, description: 'Meilleur rapport visibilité/prix', popular: true },
  { id: 'month', name: 'Mois', days: 30, price: 15000, description: 'Visibilité maximale continue' },
];

export default function BoostModal({ isOpen, onClose, property, userCredits, onBoostSuccess }) {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  const [selectedPackage, setSelectedPackage] = useState('week');
  const [isLoading, setIsLoading] = useState(false);
  const [isApplyingCredit, setIsApplyingCredit] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [error, setError] = useState(null);
  const [internalCredits, setInternalCredits] = useState(userCredits ?? user?.boost_credits ?? 0);

  useEffect(() => {
    if (!isOpen) return;
    if (typeof userCredits === 'number') {
      setInternalCredits(userCredits);
    } else {
      api.get('/user/boost-credits')
        .then((res) => {
          const bal = res.data?.credits ?? res.data?.boost_credits ?? 0;
          setInternalCredits(bal);
        })
        .catch(() => {
          setInternalCredits(user?.boost_credits ?? 0);
        });
    }
  }, [isOpen, userCredits, user]);

  if (!isOpen || !property) return null;

  const creditsCount = typeof userCredits === 'number' ? userCredits : internalCredits;
  const isAlreadyBoosted = Boolean(property.is_boosted);
  const formattedExpiry = property.boost_expires_at
    ? new Date(property.boost_expires_at).toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    : null;

  // Activation du Boost avec 1 crédit inclus dans l'abonnement
  const handleApplyCreditBoost = async () => {
    if (creditsCount <= 0) return;
    setIsApplyingCredit(true);
    setError(null);
    try {
      const targetId = property.entity_id || property.id;
      const res = await api.post(`/listings/${targetId}/apply-boost`);
      const data = res.data;

      setInternalCredits(data.remaining_credits ?? Math.max(0, creditsCount - 1));
      dispatch(fetchMe());

      setSuccessMessage(
        data.message || '🚀 Boost de 7 jours activé avec succès avec votre crédit inclus !'
      );
      setIsSuccess(true);

      if (onBoostSuccess) {
        onBoostSuccess(data.listing || data.property || property, data.remaining_credits);
      }

      setTimeout(() => {
        setIsSuccess(false);
        onClose();
      }, 2000);
    } catch (err) {
      console.error('Erreur application boost par crédit:', err);
      setError(
        err.response?.data?.error ||
        err.response?.data?.message ||
        "Impossible d'activer le boost avec votre crédit. Veuillez réessayer."
      );
    } finally {
      setIsApplyingCredit(false);
    }
  };

  const handleBoost = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await api.post('/promotions/initiate', {
        listing_id: property.entity_id || property.id,
        package_id: selectedPackage
      });

      if (response.data.checkout_url && response.data.checkout_url !== '/') {
        // Redirection vers passerelle réelle (Wave/Orange Money)
        window.location.href = response.data.checkout_url;
      } else {
        // En mode test / validation immédiate
        dispatch(fetchMe());
        setIsLoading(false);
        setSuccessMessage(
          isAlreadyBoosted ? 'Boost prolongé avec succès !' : 'Annonce sponsorisée avec succès !'
        );
        setIsSuccess(true);
        if (onBoostSuccess) {
          onBoostSuccess({ ...property, is_boosted: true }, creditsCount);
        }
        setTimeout(() => {
          setIsSuccess(false);
          onClose();
        }, 1800);
      }
    } catch (err) {
      setError(err.response?.data?.error || "Une erreur s'est produite lors de l'initialisation du paiement.");
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-200">

        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-100">
          <div className="flex items-center space-x-3">
            <div className={`p-2 rounded-lg ${isAlreadyBoosted ? 'bg-indigo-100 text-indigo-600' : 'bg-amber-100 text-amber-600'}`}>
              {isAlreadyBoosted ? <Zap className="w-6 h-6" /> : <TrendingUp className="w-6 h-6" />}
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                {isAlreadyBoosted ? "Prolonger le boost de l'annonce" : "Mettre en avant votre annonce"}
              </h2>
              <p className="text-sm text-gray-500">
                {isAlreadyBoosted ? "Ajoutez des jours supplémentaires de visibilité" : "Augmentez vos vues et réservations"}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 hover:bg-gray-100 p-2 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Success View */}
        {isSuccess ? (
          <div className="p-10 flex flex-col items-center justify-center text-center space-y-4">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center">
              <CheckCircle className="w-10 h-10" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900">
              {isAlreadyBoosted ? "Boost prolongé avec succès !" : "Annonce sponsorisée !"}
            </h3>
            <p className="text-gray-600 max-w-md text-sm">
              Votre annonce a été mise à jour. Les jours supplémentaires ont été ajoutés et elle est propulsée en tête des résultats.
            </p>
          </div>
        ) : (
          <>
            {/* Content */}
            <div className="p-6 overflow-y-auto">
              {/* Info active boost banner */}
              {isAlreadyBoosted && (
                <div className="mb-5 p-4 bg-indigo-50 border border-indigo-100 rounded-xl flex items-start gap-3 text-sm text-indigo-900">
                  <Clock className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold">
                      Cette annonce est actuellement activement boostée {formattedExpiry && `jusqu'au ${formattedExpiry}`}.
                    </p>
                    <p className="text-xs text-indigo-700 mt-0.5">
                      Le forfait choisi s'ajoutera cumulativement à votre date d'expiration actuelle.
                    </p>
                  </div>
                </div>
              )}

              <p className="text-gray-600 mb-6 text-sm">
                En sponsorisant "{property.title}", votre annonce sera épinglée en haut des résultats de recherche avec un badge distinctif <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-amber-100 text-amber-800">À la Une</span>.
              </p>

              {error && (
                <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 text-sm rounded">
                  {error}
                </div>
              )}

              {/* OPTION 1 : UTILISER UN CRÉDIT DE BOOST DU PACK */}
              {creditsCount > 0 ? (
                <div className="mb-6 p-4 sm:p-5 bg-gradient-to-br from-amber-500/15 via-orange-500/10 to-amber-500/20 border-2 border-amber-400 rounded-2xl shadow-sm space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950 flex items-center justify-center font-black shadow-md shadow-amber-500/25 shrink-0">
                        <Rocket className="w-6 h-6 text-slate-950" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-black uppercase tracking-wider text-amber-900 bg-amber-200/80 px-2.5 py-0.5 rounded-md border border-amber-300">
                            Inclus avec votre pack
                          </span>
                          <span className="text-xs font-black text-slate-900 bg-white px-2 py-0.5 rounded-md shadow-2xs border border-amber-200">
                            {creditsCount} crédit{creditsCount > 1 ? 's' : ''} disponible{creditsCount > 1 ? 's' : ''}
                          </span>
                        </div>
                        <p className="text-xs text-slate-700 mt-1">
                          Utilisez 1 crédit pour propulser cette annonce en tête des résultats pendant <strong>7 jours</strong>.
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleApplyCreditBoost}
                      disabled={isApplyingCredit}
                      className="w-full sm:w-auto px-5 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-black text-xs shadow-md shadow-amber-500/20 hover:scale-[1.02] active:scale-[0.98] transition flex items-center justify-center gap-2 shrink-0 cursor-pointer disabled:opacity-50"
                    >
                      {isApplyingCredit ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          <span>Activation en cours...</span>
                        </>
                      ) : (
                        <>
                          <Zap className="w-4 h-4 fill-white" />
                          <span>Activer le Boost (1 crédit)</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="mb-6 p-3.5 bg-slate-50 border border-slate-200/80 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-600">
                  <div className="flex items-center gap-2">
                    <Zap className="w-4 h-4 text-amber-500 shrink-0" />
                    <span>Vous avez <strong>0 crédit de boost</strong> disponible ce mois-ci.</span>
                  </div>
                  <Link
                    to="/subscriptions"
                    className="font-bold text-amber-700 hover:underline flex items-center gap-1 shrink-0"
                  >
                    <span>Recharger avec un pack</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              )}

              <div className="relative flex py-2 items-center mb-4">
                <div className="flex-grow border-t border-slate-200"></div>
                <span className="flex-shrink mx-4 text-xs font-bold text-slate-400 uppercase tracking-wider">
                  {creditsCount > 0 ? "Ou acheter un forfait supplémentaire" : "Forfaits disponibles"}
                </span>
                <div className="flex-grow border-t border-slate-200"></div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {PACKAGES.map((pkg) => (
                  <div
                    key={pkg.id}
                    onClick={() => setSelectedPackage(pkg.id)}
                    className={`relative rounded-xl border-2 p-5 cursor-pointer transition-all duration-200 ${selectedPackage === pkg.id
                      ? 'border-indigo-600 bg-indigo-50 shadow-md transform -translate-y-1'
                      : 'border-gray-200 hover:border-indigo-300 hover:bg-gray-50'
                      }`}
                  >
                    {pkg.popular && (
                      <span className="absolute -top-3 inset-x-0 mx-auto w-fit bg-gradient-to-r from-orange-400 to-amber-500 text-white text-[10px] font-bold uppercase tracking-wider py-1 px-3 rounded-full shadow-sm">
                        Recommandé
                      </span>
                    )}

                    <div className="text-center mt-2">
                      <h3 className="font-bold text-gray-900 text-lg">{pkg.name}</h3>
                      <p className="text-xs text-gray-500 mt-1 h-8">{pkg.description}</p>

                      <div className="my-4">
                        <span className="text-2xl font-extrabold text-gray-900">{pkg.price.toLocaleString('fr-FR')}</span>
                        <span className="text-sm text-gray-500"> FCFA</span>
                      </div>

                      <div className="flex items-center justify-center space-x-1 text-sm font-medium text-indigo-600 bg-indigo-100/50 py-1.5 rounded-md">
                        <CheckCircle className="w-4 h-4" />
                        <span>{isAlreadyBoosted ? `+${pkg.days} jours` : `${pkg.days} jours`}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Footer */}
            <div className="p-6 border-t border-gray-100 bg-gray-50 flex items-center justify-between rounded-b-2xl">
              <div className="text-sm text-gray-500 flex items-center space-x-2">
                <span>Paiement sécurisé via</span>
                <div className="flex space-x-1 items-center">
                  <span className="font-bold text-blue-600">Wave</span> /
                  <span className="font-bold text-orange-500">Orange Money</span> /
                  <span className="font-bold text-yellow-500">MTN</span>
                </div>
              </div>
              <button
                onClick={handleBoost}
                disabled={isLoading}
                className="flex items-center justify-center space-x-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2.5 px-6 rounded-lg transition-colors shadow-sm disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span>Traitement en cours...</span>
                  </>
                ) : (
                  <span>
                    {isAlreadyBoosted ? 'Prolonger' : 'Payer'} {PACKAGES.find(p => p.id === selectedPackage)?.price.toLocaleString('fr-FR')} FCFA
                  </span>
                )}
              </button>
            </div>
          </>
        )}

      </div>
    </div>
  );
}
