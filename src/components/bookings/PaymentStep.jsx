// src/components/bookings/PaymentStep.jsx
import React, { useState } from 'react';

const PAYMENT_METHODS = [
  {
    id: 'wave',
    name: 'Wave',
    type: 'mobile_money',
    badgeColor: 'bg-cyan-50 text-cyan-700 border-cyan-200',
    iconColor: 'bg-cyan-500 text-white',
    icon: '🌊',
    description: 'Sans frais supplémentaires',
  },
  {
    id: 'orange_money',
    name: 'Orange Money',
    type: 'mobile_money',
    badgeColor: 'bg-orange-50 text-orange-700 border-orange-200',
    iconColor: 'bg-orange-500 text-white',
    icon: '🍊',
    description: 'Validation par code secret',
  },
  {
    id: 'mtn',
    name: 'MTN MoMo',
    type: 'mobile_money',
    badgeColor: 'bg-amber-50 text-amber-700 border-amber-200',
    iconColor: 'bg-amber-400 text-slate-900',
    icon: '⚡',
    description: 'Paiement direct MoMo',
  },
  {
    id: 'card',
    name: 'Carte Bancaire',
    type: 'card',
    badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    iconColor: 'bg-indigo-600 text-white',
    icon: '💳',
    description: 'Visa, Mastercard',
  },
];

const PaymentStep = ({
  property,
  checkIn,
  checkOut,
  nights,
  totalPrice,
  onBack,
  onSubmitPayment,
  isSubmitting,
  backendError,
}) => {
  // Option de paiement : 'full' (100%) ou 'deposit_25' (25%)
  const [paymentOption, setPaymentOption] = useState('full');
  const [paymentMethod, setPaymentMethod] = useState('wave');

  // Champs de formulaire fictif
  const [phoneNumber, setPhoneNumber] = useState('0701020304');
  const [pinCode, setPinCode] = useState('1234');
  const [cardNumber, setCardNumber] = useState('4532 •••• •••• 8890');
  const [cardExpiry, setCardExpiry] = useState('12/28');
  const [cardCvv, setCardCvv] = useState('321');
  const [cardHolder, setCardHolder] = useState('Client Voyageur');

  // États pour la simulation visuelle de 2 secondes
  const [simulatingStep, setSimulatingStep] = useState(null); // 'connecting', 'processing', 'finalizing'

  const depositAmount = Math.round(totalPrice * 0.25);
  const remainingBalance = totalPrice - depositAmount;

  // Montant à payer selon l'option choisie
  const amountToCharge = paymentOption === 'deposit_25' ? depositAmount : totalPrice;

  const handleStartSimulation = (e) => {
    e.preventDefault();
    if (isSubmitting || simulatingStep) return;

    // Déroulement de la simulation réaliste de passerelle (2 secondes au total)
    setSimulatingStep('connecting');

    setTimeout(() => {
      setSimulatingStep('processing');
    }, 700);

    setTimeout(() => {
      setSimulatingStep('finalizing');
    }, 1400);

    setTimeout(() => {
      setSimulatingStep(null);
      // Appel de l'action Redux
      onSubmitPayment({
        paymentMethod,
        paymentOption,
        amount: amountToCharge,
        paymentDetails: {
          phoneNumber: paymentMethod !== 'card' ? phoneNumber : null,
          cardHolder: paymentMethod === 'card' ? cardHolder : null,
        },
      });
    }, 2000);
  };

  const isSimulating = Boolean(simulatingStep) || isSubmitting;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Récapitulatif synthétique de la réservation */}
      <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between pb-3 border-b border-slate-200/70">
          <div>
            <h4 className="font-bold text-slate-800 text-sm sm:text-base">
              {property?.title || 'Résidence de vacances'}
            </h4>
            <p className="text-xs text-slate-500">
              {property?.city}{property?.locality ? `, ${property.locality}` : ''}
            </p>
          </div>
          <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
            Dates vérifiées
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 text-xs text-slate-600">
          <div>
            <span className="block text-[10px] uppercase font-bold text-slate-400">Arrivée</span>
            <span className="font-semibold text-slate-800">{checkIn}</span>
          </div>
          <div>
            <span className="block text-[10px] uppercase font-bold text-slate-400">Départ</span>
            <span className="font-semibold text-slate-800">{checkOut}</span>
          </div>
        </div>

        <div className="pt-2 text-xs flex justify-between items-center text-slate-500">
          <span>{Number(property?.price_per_night || 0).toLocaleString('fr-FR')} FCFA × {nights} nuit{nights > 1 ? 's' : ''}</span>
          <span className="font-bold text-slate-800 text-sm">
            {totalPrice.toLocaleString('fr-FR')} FCFA
          </span>
        </div>
      </div>

      {/* CHOIX DE LA FORMULE : 100% ou ACOMPTE DE 25% */}
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2.5">
          Formule de paiement
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Option Acompte 25% */}
          <div
            onClick={() => !isSimulating && setPaymentOption('deposit_25')}
            className={`cursor-pointer rounded-2xl p-3.5 border-2 transition-all relative ${
              paymentOption === 'deposit_25'
                ? 'border-indigo-600 bg-indigo-50/40 shadow-sm'
                : 'border-slate-200 bg-white hover:border-slate-300'
            }`}
          >
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <span>🛡️</span> Acompte de 25%
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700">
                Souplesse
              </span>
            </div>
            <p className="text-base font-extrabold text-indigo-600">
              {depositAmount.toLocaleString('fr-FR')} FCFA
            </p>
            <p className="text-[11px] text-slate-500 mt-1">
              Payé maintenant. Solde de <span className="font-semibold">{remainingBalance.toLocaleString('fr-FR')} FCFA</span> à l'arrivée.
            </p>
          </div>

          {/* Option Paiement Intégral 100% */}
          <div
            onClick={() => !isSimulating && setPaymentOption('full')}
            className={`cursor-pointer rounded-2xl p-3.5 border-2 transition-all relative ${
              paymentOption === 'full'
                ? 'border-indigo-600 bg-indigo-50/40 shadow-sm'
                : 'border-slate-200 bg-white hover:border-slate-300'
            }`}
          >
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <span>⚡</span> Paiement Intégral (100%)
              </span>
            </div>
            <p className="text-base font-extrabold text-slate-900">
              {totalPrice.toLocaleString('fr-FR')} FCFA
            </p>
            <p className="text-[11px] text-slate-500 mt-1">
              Règlement complet immédiat. Aucun frais lors du check-in.
            </p>
          </div>
        </div>
      </div>

      {/* SÉLECTION DU MOYEN DE PAIEMENT */}
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2.5">
          Moyen de paiement simulé
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {PAYMENT_METHODS.map((method) => {
            const isSelected = paymentMethod === method.id;
            return (
              <button
                key={method.id}
                type="button"
                disabled={isSimulating}
                onClick={() => setPaymentMethod(method.id)}
                className={`p-3 rounded-2xl border-2 text-left transition-all flex flex-col justify-between ${
                  isSelected
                    ? 'border-indigo-600 bg-white ring-2 ring-indigo-600/10 shadow-sm'
                    : 'border-slate-200 bg-slate-50/60 hover:border-slate-300 hover:bg-white'
                }`}
              >
                <div className="flex items-center justify-between w-full mb-2">
                  <span className="text-xl">{method.icon}</span>
                  {isSelected && (
                    <span className="w-2 h-2 rounded-full bg-indigo-600" />
                  )}
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-800 leading-tight">
                    {method.name}
                  </p>
                  <p className="text-[10px] text-slate-400 mt-0.5 truncate">
                    {method.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* FORMULAIRE DE SAISIE FICTIVE SELON LA MÉTHODE */}
      <form onSubmit={handleStartSimulation} className="space-y-4">
        <div className="bg-slate-50/80 border border-slate-200 rounded-2xl p-4 space-y-3">
          {paymentMethod === 'card' ? (
            /* Champs Carte Bancaire */
            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Nom sur la carte
                </label>
                <input
                  type="text"
                  value={cardHolder}
                  onChange={(e) => setCardHolder(e.target.value)}
                  disabled={isSimulating}
                  required
                  className="w-full text-xs font-medium px-3 py-2 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Numéro de carte (simulé)
                </label>
                <input
                  type="text"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  disabled={isSimulating}
                  required
                  className="w-full text-xs font-mono font-medium px-3 py-2 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 tracking-wider"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Expiration
                  </label>
                  <input
                    type="text"
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(e.target.value)}
                    disabled={isSimulating}
                    required
                    className="w-full text-xs font-medium px-3 py-2 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-center"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    CVC
                  </label>
                  <input
                    type="password"
                    maxLength={3}
                    value={cardCvv}
                    onChange={(e) => setCardCvv(e.target.value)}
                    disabled={isSimulating}
                    required
                    className="w-full text-xs font-medium px-3 py-2 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-center font-mono"
                  />
                </div>
              </div>
            </div>
          ) : (
            /* Champs Mobile Money */
            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Numéro de téléphone mobile ({PAYMENT_METHODS.find((m) => m.id === paymentMethod)?.name})
                </label>
                <input
                  type="tel"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  disabled={isSimulating}
                  required
                  placeholder="Ex: 0701020304"
                  className="w-full text-xs font-mono font-medium px-3 py-2 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Code secret PIN simulé (4 chiffres)
                </label>
                <input
                  type="password"
                  maxLength={4}
                  value={pinCode}
                  onChange={(e) => setPinCode(e.target.value)}
                  disabled={isSimulating}
                  required
                  className="w-full text-xs font-mono font-medium px-3 py-2 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 tracking-widest text-center"
                />
              </div>
            </div>
          )}

          {/* Bandeau d'information Sandbox */}
          <div className="pt-2 border-t border-slate-200/80 flex items-center gap-2 text-[11px] text-slate-500">
            <span>🛡️</span>
            <span>Simulation de paiement sandbox — Aucun débit bancaire réel ne sera effectué.</span>
          </div>
        </div>

        {backendError && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs flex items-center gap-2">
            <span>❌</span>
            <span>{backendError}</span>
          </div>
        )}

        {/* RECAPITULATIF FINAL AVANT DÉCLENCHEMENT */}
        <div className="p-4 bg-indigo-900 text-white rounded-2xl flex items-center justify-between shadow-lg">
          <div>
            <p className="text-xs text-indigo-200 font-medium">Montant à débiter (simulé)</p>
            <p className="text-2xl font-black tracking-tight text-white">
              {amountToCharge.toLocaleString('fr-FR')} FCFA
            </p>
            {paymentOption === 'deposit_25' && (
              <p className="text-[10px] text-indigo-300 mt-0.5">
                (Acompte 25% • Reste {remainingBalance.toLocaleString('fr-FR')} FCFA sur place)
              </p>
            )}
          </div>
          <div className="text-right text-xs text-indigo-200">
            <p className="font-semibold uppercase tracking-wider">{paymentMethod.replace('_', ' ')}</p>
            <p className="text-[10px] text-indigo-300">Sécurisé SSL 256-bit</p>
          </div>
        </div>

        {/* ANIMATION DE CHARGEMENT DE SIMULATION DE PASSERELLE */}
        {simulatingStep && (
          <div className="p-4 bg-indigo-50 border border-indigo-200 rounded-2xl flex items-center gap-3 animate-pulse">
            <svg className="animate-spin h-5 w-5 text-indigo-600 shrink-0" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            <div className="text-xs text-indigo-900 font-medium">
              {simulatingStep === 'connecting' && 'Connexion sécurisée à la passerelle de paiement...'}
              {simulatingStep === 'processing' && 'Validation des identifiants et autorisation opérateur...'}
              {simulatingStep === 'finalizing' && 'Confirmation de la transaction et émission du reçu...'}
            </div>
          </div>
        )}

        {/* BOUTONS D'ACTION */}
        <div className="flex items-center justify-between gap-3 pt-2">
          <button
            type="button"
            disabled={isSimulating}
            onClick={onBack}
            className="px-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition disabled:opacity-50"
          >
            ← Modifier les dates
          </button>

          <button
            type="submit"
            disabled={isSimulating}
            className="px-6 py-3 text-xs sm:text-sm font-bold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-lg shadow-indigo-600/25 transition-all duration-200 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {isSimulating ? (
              <>
                <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                <span>Traitement en cours...</span>
              </>
            ) : (
              <span>Simuler la transaction ({amountToCharge.toLocaleString('fr-FR')} FCFA)</span>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default PaymentStep;
