// src/components/bookings/BookingModal.jsx
import React, { useEffect, useState, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Check, FileText, Bell, AlertTriangle, Info } from 'lucide-react';
import {
  createBooking,
  fetchAvailability,
  clearStatus,
} from '../../features/bookings/bookingSlice';
import BookingCalendar from './BookingCalendar';
import BookingSummaryStep from './BookingSummaryStep';
import BookingReceiptModal from './BookingReceiptModal';

const BookingModal = ({ property, initialCheckIn = '', initialCheckOut = '', onClose }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { user } = useSelector((state) => state.auth);
  const { loading, error, success, availability, receipt, current } = useSelector(
    (state) => state.bookings
  );
  const propertyId = property?.id;
  const pricePerNight = Number(property?.price_per_night || property?.price || 0);

  // Étape courante du Wizard : 1 = Dates, 2 = Récapitulatif, 3 = Confirmation
  const [currentStep, setCurrentStep] = useState(1);

  // Dates sélectionnées
  const [checkIn, setCheckIn] = useState(initialCheckIn || '');
  const [checkOut, setCheckOut] = useState(initialCheckOut || '');
  const [dateError, setDateError] = useState(null);

  // Modal de confirmation en 2 étapes
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);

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
      setShowConfirmDialog(false);
      setCurrentStep(3);
    }
  }, [success]);

  // Fermer la modale avec la touche "Échap"
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (showConfirmDialog) {
          setShowConfirmDialog(false);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, showConfirmDialog]);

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

  // Passage à l'étape 2 (Récapitulatif) après validation des dates
  const handleProceedToSummary = () => {
    if (!checkIn || !checkOut) {
      setDateError("Veuillez sélectionner à la fois une date d'arrivée et une date de départ.");
      return;
    }

    if (nights <= 0) {
      setDateError("La date de départ doit être postérieure à la date d'arrivée.");
      return;
    }

    // Vérification des conflits avec les dates réservées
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

  // Déclenchement direct de la réservation vers le backend
  const handleConfirmReservation = async () => {
    if (loading.create) return;

    await dispatch(
      createBooking({
        propertyId,
        checkIn,
        checkOut,
        paymentMethod: 'direct',
        amount: totalPrice,
      })
    );
  };

  const isSubmitting = Boolean(loading.create);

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
          <div className="px-6 pt-5 pb-4 border-b border-slate-100 bg-slate-50/75 sticky top-0 z-20 backdrop-blur-md">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg sm:text-xl font-black text-slate-800">
                  {currentStep === 1 && "Choisir vos dates de séjour"}
                  {currentStep === 2 && "Récapitulatif de la réservation"}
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

            {/* Stepper / Indicateur d'avancement clair */}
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
                2. Récapitulatif
              </div>
              <div
                className={`flex-1 py-1.5 px-2 rounded-xl text-center transition-all ${
                  currentStep === 3
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-400'
                }`}
              >
                3. Confirmation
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
                    <ArrowRight className="w-4 h-4 text-slate-300" />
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
                        <span>Total estimé séjour</span>
                        <span className="text-indigo-600 text-base">
                          {totalPrice.toLocaleString('fr-FR')} FCFA
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Boutons d'action Étape 1 */}
                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2.5 text-xs sm:text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-xl transition cursor-pointer"
                  >
                    Annuler
                  </button>
                  <button
                    type="button"
                    onClick={handleProceedToSummary}
                    disabled={!checkIn || !checkOut || nights <= 0}
                    className="px-6 py-3 text-xs sm:text-sm font-bold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-lg shadow-indigo-600/25 transition duration-200 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2 cursor-pointer"
                  >
                    <span>Vérifier le récapitulatif</span>
                    <span>→</span>
                  </button>
                </div>
              </div>
            )}

            {/* ===================== ÉTAPE 2 : RÉCAPITULATIF & CONFIRMATION ===================== */}
            {currentStep === 2 && (
              <BookingSummaryStep
                property={property}
                checkIn={checkIn}
                checkOut={checkOut}
                nights={nights}
                pricePerNight={pricePerNight}
                totalPrice={totalPrice}
                user={user}
                onBack={() => setCurrentStep(1)}
                onProceedToConfirm={() => setShowConfirmDialog(true)}
                backendError={error}
              />
            )}

            {/* ===================== ÉTAPE 3 : CONFIRMATION & SUCCÈS DIRECT ===================== */}
            {currentStep === 3 && (
              <div className="space-y-6 text-center animate-fade-in py-2">
                <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
                  <Check className="w-8 h-8" />
                </div>

                <div>
                  <h4 className="text-xl font-black text-slate-900">
                    Réservation Confirmée !
                  </h4>
                  <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                    Votre réservation a été validée avec succès. Les détails ont été enregistrés et transmis à l'hôte.
                  </p>
                </div>

                {/* Synthèse du reçu officiel */}
                <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-5 text-left space-y-3 text-xs">
                  <div className="flex justify-between items-center pb-2.5 border-b border-slate-200">
                    <span className="text-slate-500">Référence de réservation</span>
                    <span className="font-mono font-bold text-indigo-600 text-sm">
                      {receipt?.reference || receipt?.transaction_ref || current?.payment_reference || current?.reference || 'TXN-CONFIRMED'}
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-slate-500">Résidence</span>
                    <span className="font-semibold text-slate-800">{property?.title}</span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-slate-500">Période ({nights} nuits)</span>
                    <span className="font-semibold text-slate-800 inline-flex items-center gap-1">
                      <span>{checkIn}</span>
                      <ArrowRight className="w-3 h-3 text-slate-400" />
                      <span>{checkOut}</span>
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-slate-500">Total réservation</span>
                    <span className="font-bold text-emerald-600 text-sm">
                      {Number(current?.total_price || totalPrice).toLocaleString('fr-FR')} FCFA
                    </span>
                  </div>

                  <div className="p-3 bg-indigo-50/60 rounded-xl border border-indigo-100 text-[11px] text-indigo-900 flex items-center gap-2">
                    <Info className="w-4 h-4 text-indigo-600 shrink-0" />
                    <span>Statut : <strong>Confirmé</strong>. L'hôte est informé de votre arrivée prochaine.</span>
                  </div>
                </div>

                {/* Actions post-réservation */}
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowReceiptModal(true)}
                    className="w-full sm:w-auto px-5 py-2.5 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl font-bold text-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <FileText className="w-4 h-4" /> Afficher le reçu officiel
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      navigate('/my-bookings');
                    }}
                    className="w-full sm:w-auto px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-xs transition shadow-md cursor-pointer"
                  >
                    Voir mes réservations
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* BOÎTE DE DIALOGUE DE CONFIRMATION (MODAL NATIVE TAILWIND) */}
      {showConfirmDialog && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm animate-fade-in"
          onClick={() => !isSubmitting && setShowConfirmDialog(false)}
        >
          <div
            className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-100 p-6 space-y-5 animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shrink-0">
                <Bell className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-base sm:text-lg font-black text-slate-900">
                  Confirmer votre réservation
                </h4>
                <p className="text-xs text-slate-500 font-medium">
                  Validation directe auprès de l'hôte
                </p>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed bg-slate-50 p-4 rounded-2xl border border-slate-100">
              Êtes-vous sûr de vouloir valider cette réservation pour un montant total de{' '}
              <strong className="text-indigo-700 font-extrabold">
                {Number(totalPrice).toLocaleString('fr-FR')} FCFA
              </strong>{' '}
              auprès de l'hôte ?
            </p>

            {error && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl font-semibold flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowConfirmDialog(false)}
                disabled={isSubmitting}
                className="px-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition disabled:opacity-50 cursor-pointer"
              >
                Annuler
              </button>

              <button
                type="button"
                onClick={handleConfirmReservation}
                disabled={isSubmitting}
                className="px-5 py-2.5 text-xs sm:text-sm font-extrabold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-md transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
                    </svg>
                    <span>Validation en cours...</span>
                  </>
                ) : (
                  <span>Oui, confirmer définitivement</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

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