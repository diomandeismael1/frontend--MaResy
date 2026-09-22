// src/components/bookings/BookingModal.jsx
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  createBooking,
  fetchAvailability,
  clearStatus,
} from '../../features/bookings/bookingSlice';

const BookingModal = ({ property, onClose }) => {
  const dispatch = useDispatch();
  const { loading, error, success, availability } = useSelector(
    (state) => state.bookings
  );

  const propertyId = property?.id;
  const pricePerNight = property?.price_per_night || property?.price || 0;

  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [dateError, setDateError] = useState(null);

  const disabledDates = propertyId ? availability[propertyId] || [] : [];

  // Charger les disponibilités du logement à l'ouverture
  useEffect(() => {
    if (propertyId) {
      dispatch(fetchAvailability(propertyId));
    }
    return () => {
      dispatch(clearStatus());
    };
  }, [dispatch, propertyId]);

  // Fermer la modale avec la touche "Échap"
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  // Fermeture automatique après une réservation réussie
  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => {
        onClose();
      }, 1800);
      return () => clearTimeout(timer);
    }
  }, [success, onClose]);

  // Calcul du nombre de nuits
  const calculateNights = () => {
    if (!checkIn || !checkOut) return 0;
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    const diffTime = end - start;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
  };

  const nights = calculateNights();
  const totalPrice = nights * pricePerNight;

  // Validation des dates
  const validateDates = (start, end) => {
    if (!start || !end) return true;
    const startDate = new Date(start);
    const endDate = new Date(end);

    if (endDate <= startDate) {
      setDateError('La date de départ doit être supérieure à la date d’arrivée.');
      return false;
    }

    // Vérification des chevauchements avec les réservations existantes
    const isOverlapping = disabledDates.some((range) => {
      const bookedStart = new Date(range.check_in);
      const bookedEnd = new Date(range.check_out);
      return startDate < bookedEnd && endDate > bookedStart;
    });

    if (isOverlapping) {
      setDateError('Ces dates sont déjà réservées. Veuillez choisir une autre période.');
      return false;
    }

    setDateError(null);
    return true;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validateDates(checkIn, checkOut)) return;

    dispatch(createBooking({ propertyId, checkIn, checkOut }));
  };

  // Date minimale pour l'input (Aujourd'hui)
  const today = new Date().toISOString().split('T')[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden transform transition-all"
        onClick={(e) => e.stopPropagation()} // Évite la fermeture quand on clique à l'intérieur
      >
        {/* En-tête de la Modale */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-gray-50/50">
          <div>
            <h3 className="text-xl font-bold text-gray-800">
              Réserver votre séjour
            </h3>
            {property?.title && (
              <p className="text-sm text-gray-500 font-medium truncate max-w-xs">
                {property.title}
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-200/60 rounded-full transition"
            aria-label="Fermer"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Corps de la Modale */}
        <div className="p-6">
          {/* Messages d'alerte */}
          {success && (
            <div className="mb-4 p-4 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl flex items-center gap-3 text-sm">
              <svg className="w-5 h-5 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span>Réservation effectuée avec succès ! Redirection...</span>
            </div>
          )}

          {(error || dateError) && (
            <div className="mb-4 p-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl flex items-center gap-3 text-sm">
              <svg className="w-5 h-5 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <span>{error || dateError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-1.5">
                  Date d'arrivée
                </label>
                <input
                  type="date"
                  min={today}
                  value={checkIn}
                  onChange={(e) => {
                    setCheckIn(e.target.value);
                    validateDates(e.target.value, checkOut);
                  }}
                  required
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-1.5">
                  Date de départ
                </label>
                <input
                  type="date"
                  min={checkIn || today}
                  value={checkOut}
                  onChange={(e) => {
                    setCheckOut(e.target.value);
                    validateDates(checkIn, e.target.value);
                  }}
                  required
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm transition"
                />
              </div>
            </div>

            {/* Récapitulatif du prix si renseigné */}
            {nights > 0 && pricePerNight > 0 && (
              <div className="mt-4 p-4 bg-indigo-50/60 rounded-xl border border-indigo-100 text-sm space-y-2">
                <div className="flex justify-between text-gray-600">
                  <span>{pricePerNight.toLocaleString()} FCFA × {nights} nuit{nights > 1 ? 's' : ''}</span>
                  <span>{(pricePerNight * nights).toLocaleString()} FCFA</span>
                </div>
                <div className="flex justify-between font-bold text-gray-900 pt-2 border-t border-indigo-100 text-base">
                  <span>Total</span>
                  <span className="text-indigo-600">{totalPrice.toLocaleString()} FCFA</span>
                </div>
              </div>
            )}

            {/* Boutons d'actions */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100 mt-6">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-xl transition"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={loading.create || success}
                className="px-6 py-2.5 text-sm font-medium bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-md hover:shadow-lg transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {loading.create && (
                  <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                )}
                {loading.create ? 'Réservation...' : 'Confirmer la réservation'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default BookingModal;