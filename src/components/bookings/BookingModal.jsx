// src/components/bookings/BookingModal.jsx
import React, { useEffect, useState, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  createBooking,
  fetchAvailability,
  clearStatus,
} from '../../features/bookings/bookingSlice';
import BookingCalendar from './BookingCalendar';
import PaymentStep from './PaymentStep';
import BookingReceiptModal from './BookingReceiptModal';

const BookingModal = ({ property, onClose }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { loading, error, success, availability, receipt, current } = useSelector(
    (state) => state.bookings
  );

  const propertyId = property?.id;
  const pricePerNight = Number(property?.price_per_night || property?.price || 0);

  // Étape courante du Wizard : 1 = Dates, 2 = Paiement, 3 = Confirmation
  const [currentStep, setCurrentStep] = useState(1);

  // Dates sélectionnées
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [dateError, setDateError] = useState(null);

  // Modale de reçu dédiée
  const [showReceiptModal, setShowReceiptModal] = useState(false);

  // Plages de dates indisponibles pour ce logement
  const disabledDates = useMemo(() => {
    return propertyId ? availability[propertyId] || [] : [];
  }, [propertyId, availability]);

  // Chargement des disponibilités à l'ouverture de la modale
  useEffect(() => {
    dispatch(clearStatus());
    if (propertyId) {
      dispatch(fetchAvailability(propertyId));
    }
    return () => {
      dispatch(clearStatus());
    };
  }, [dispatch, propertyId]);

  // Passage automatique à l'étape 3 en cas de succès
  useEffect(() => {
    if (success) {
      setCurrentStep(3);
    }
  }, [success]);

  // Fermer la modale avec la touche "Échap"
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  // Calcul dynamique du nombre de nuits
  const nights = useMemo(() => {
    if (!checkIn || !checkOut) return 0;
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    const diffTime = end - start;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
  }, [checkIn, checkOut]);

  // Calcul du prix total du séjour
  const totalPrice = nights * pricePerNight;

  // Gestion de la sélection dans le calendrier
  const handleSelectDates = (start, end) => {
    setCheckIn(start);
    setCheckOut(end);
    setDateError(null);
  };

  // Passage à l'étape 2 (Paiement) après validation des dates
  const handleProceedToPayment = () => {
    if (!checkIn || !checkOut) {
      setDateError("Veuillez sélectionner à la fois une date d'arrivée et une date de départ.");
      return;
    }

    if (nights <= 0) {
      setDateError("La date de départ doit être postérieure à la date d'arrivée.");
      return;
    }

    // Vérification finale des conflits avec les dates réservées
    const startDate = new Date(checkIn);
    const endDate = new Date(checkOut);
    const isOverlapping = disabledDates.some((range) => {
      const bookedStart = new Date(range.check_in);
      const bookedEnd = new Date(range.check_out);
      return startDate < bookedEnd && endDate > bookedStart;
    });

    if (isOverlapping) {
      setDateError("Ces dates sont déjà réservées. Veuillez choisir une autre période.");
      return;
    }

    setDateError(null);
    setCurrentStep(2);
  };

  // Déclenchement de l'action Redux de réservation et simulation de paiement
  const handleExecuteBooking = ({ paymentMethod, paymentOption, amount, paymentDetails }) => {
    dispatch(
      createBooking({
        propertyId,
        checkIn,
        checkOut,
        paymentMethod,
        paymentOption,
        amount,
        paymentDetails,
      })
    );
  };

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-sm animate-fade-in"
        onClick={onClose}
      >
        <div
          className="relative w-full max-w-xl max-h-[92vh] overflow-y-auto bg-white rounded-3xl shadow-2xl border border-slate-100 flex flex-col"
          onClick={(e) => e.stopPropagation()}
        >
          {/* EN-TÊTE DU MODAL AVEC INDICATEUR D'ÉTAPES */}
          <div className="px-6 pt-5 pb-4 border-b border-slate-100 bg-slate-50/60 sticky top-0 z-20 backdrop-blur-md">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg sm:text-xl font-black text-slate-800">
                  {currentStep === 1 && "Choisir vos dates de séjour"}
                  {currentStep === 2 && "Simulation du paiement"}
                  {currentStep === 3 && "Réservation confirmée !"}
                </h3>
                {property?.title && (
                  <p className="text-xs text-slate-500 font-medium truncate max-w-xs sm:max-w-md">
                    {property.title} • {Number(pricePerNight).toLocaleString('fr-FR')} FCFA / nuit
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 rounded-full transition cursor-pointer"
                aria-label="Fermer"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Stepper / Indicateur d'avancement */}
            <div className="flex items-center gap-2 text-xs font-semibold">
              <div
                className={`flex-1 py-1.5 px-2 rounded-xl text-center transition-all ${
                  currentStep === 1
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-indigo-50 text-indigo-700'
                }`}
              >
                1. Dates
              </div>
              <div
                className={`flex-1 py-1.5 px-2 rounded-xl text-center transition-all ${
                  currentStep === 2
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : currentStep > 2
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'bg-slate-100 text-slate-400'
                }`}
              >
                2. Paiement
              </div>
              <div
                className={`flex-1 py-1.5 px-2 rounded-xl text-center transition-all ${
                  currentStep === 3
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-400'
                }`}
              >
                3. Reçu
              </div>
            </div>
          </div>

          {/* CORPS DE LA MODALE */}
          <div className="p-6 overflow-y-auto space-y-6">
            {/* ===================== ÉTAPE 1 : DATES & CALENDRIER ===================== */}
            {currentStep === 1 && (
              <div className="space-y-5 animate-fade-in">
                {/* Calendrier interactif avec dates bloquées */}
                <BookingCalendar
                  checkIn={checkIn}
                  checkOut={checkOut}
                  onSelectDates={handleSelectDates}
                  disabledRanges={disabledDates}
                  errorMessage={dateError}
                  setErrorMessage={setDateError}
                />

                {/* Détails du séjour et calcul automatique */}
                <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 sm:p-5 space-y-3">
                  <div className="flex items-center justify-between text-xs text-slate-600">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-400 block">Arrivée</span>
                      <span className="font-bold text-slate-800 text-sm">
                        {checkIn || 'Non sélectionnée'}
                      </span>
                    </div>
                    <span className="text-slate-300">➔</span>
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-400 block">Départ</span>
                      <span className="font-bold text-slate-800 text-sm">
                        {checkOut || 'Non sélectionnée'}
                      </span>
                    </div>
                  </div>

                  {nights > 0 && pricePerNight > 0 && (
                    <div className="pt-3 border-t border-slate-200/80 space-y-1.5 text-xs text-slate-600">
                      <div className="flex justify-between">
                        <span>
                          {pricePerNight.toLocaleString('fr-FR')} FCFA × {nights} nuit{nights > 1 ? 's' : ''}
                        </span>
                        <span className="font-semibold text-slate-800">
                          {totalPrice.toLocaleString('fr-FR')} FCFA
                        </span>
                      </div>
                      <div className="flex justify-between items-baseline pt-2 border-t border-slate-200 text-sm font-extrabold text-slate-900">
                        <span>Total séjour</span>
                        <span className="text-indigo-600 text-base">
                          {totalPrice.toLocaleString('fr-FR')} FCFA
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Bouton d'action Étape 1 */}
                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2.5 text-xs sm:text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-xl transition"
                  >
                    Annuler
                  </button>
                  <button
                    type="button"
                    onClick={handleProceedToPayment}
                    disabled={!checkIn || !checkOut || nights <= 0}
                    className="px-6 py-3 text-xs sm:text-sm font-bold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-lg shadow-indigo-600/25 transition duration-200 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2 cursor-pointer"
                  >
                    <span>Passer au paiement</span>
                    <span>→</span>
                  </button>
                </div>
              </div>
            )}

            {/* ===================== ÉTAPE 2 : SIMULATION DE PAIEMENT ===================== */}
            {currentStep === 2 && (
              <PaymentStep
                property={property}
                checkIn={checkIn}
                checkOut={checkOut}
                nights={nights}
                totalPrice={totalPrice}
                onBack={() => setCurrentStep(1)}
                onSubmitPayment={handleExecuteBooking}
                isSubmitting={loading.create}
                backendError={error}
              />
            )}

            {/* ===================== ÉTAPE 3 : CONFIRMATION & SUCCÈS ===================== */}
            {currentStep === 3 && (
              <div className="space-y-6 text-center animate-fade-in py-2">
                <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto text-3xl shadow-inner">
                  ✓
                </div>

                <div>
                  <h4 className="text-xl font-black text-slate-900">
                    Réservation Confirmée !
                  </h4>
                  <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                    Votre paiement simulé a été traité avec succès. La résidence est désormais réservée pour vos dates.
                  </p>
                </div>

                {/* Synthèse du reçu */}
                <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-5 text-left space-y-3 text-xs">
                  <div className="flex justify-between items-center pb-2.5 border-b border-slate-200">
                    <span className="text-slate-500">Référence de transaction</span>
                    <span className="font-mono font-bold text-indigo-600 text-sm">
                      {receipt?.reference || receipt?.transaction_ref || current?.payment_reference || 'TXN-CONFIRMED'}
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-slate-500">Résidence</span>
                    <span className="font-semibold text-slate-800">{property?.title}</span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-slate-500">Période ({nights} nuits)</span>
                    <span className="font-semibold text-slate-800">{checkIn} ➔ {checkOut}</span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-slate-500">Montant débité (simulé)</span>
                    <span className="font-bold text-emerald-600 text-sm">
                      {Number(receipt?.amount || current?.amount_paid || totalPrice).toLocaleString('fr-FR')} FCFA
                    </span>
                  </div>

                  {current?.remaining_balance > 0 && (
                    <div className="flex justify-between text-amber-700 bg-amber-50 p-2.5 rounded-xl border border-amber-200">
                      <span>Solde restant à l'arrivée (75%) :</span>
                      <span className="font-bold">{Number(current.remaining_balance).toLocaleString('fr-FR')} FCFA</span>
                    </div>
                  )}
                </div>

                {/* Actions post-réservation */}
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowReceiptModal(true)}
                    className="w-full sm:w-auto px-5 py-2.5 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl font-bold text-xs transition flex items-center justify-center gap-1.5"
                  >
                    <span>📄</span> Afficher le reçu détaillé
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      navigate('/my-bookings');
                    }}
                    className="w-full sm:w-auto px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-xs transition shadow-md"
                  >
                    Voir mes réservations
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* MODALE DE REÇU DÉTAILLÉ IMPRIMABLE */}
      {showReceiptModal && (
        <BookingReceiptModal
          booking={{
            ...current,
            property: property || current?.property,
            check_in: checkIn,
            check_out: checkOut,
            nights,
            total_price: totalPrice,
          }}
          receipt={receipt}
          onClose={() => setShowReceiptModal(false)}
        />
      )}
    </>
  );
};

export default BookingModal;