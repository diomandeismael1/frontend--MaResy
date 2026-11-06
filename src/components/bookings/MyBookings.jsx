// src/components/bookings/MyBookings.jsx
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { Search, AlertCircle, Luggage } from 'lucide-react';
import { fetchMyBookings } from '../../features/bookings/bookingSlice';
import BookingReceiptModal from './BookingReceiptModal';
import BookingCheckInCard from './BookingCheckInCard';

const MyBookings = () => {
  const dispatch = useDispatch();
  const { myBookings, loading, error } = useSelector((state) => state.bookings);
  const [selectedReceiptBooking, setSelectedReceiptBooking] = useState(null);

  useEffect(() => {
    dispatch(fetchMyBookings());
  }, [dispatch]);

  return (
    <div className="min-h-screen bg-slate-50/60 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Titre et en-tête */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Mes Réservations de Vacances
            </h1>
            <p className="text-slate-500 text-sm mt-1">
              Validez votre entrée dans les lieux, suivez votre garantie de 3 heures et gérez vos séjours.
            </p>
          </div>
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-2xl shadow transition active:scale-95"
          >
            <Search className="w-4 h-4" />
            <span>Explorer d'autres résidences</span>
          </Link>
        </div>

        {/* Message d'erreur */}
        {error && (
          <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-2xl text-sm flex items-center gap-3">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* État de chargement */}
        {loading.myBookings ? (
          <div className="p-16 text-center">
            <div className="animate-spin rounded-full h-10 w-10 border-4 border-indigo-600 border-t-transparent mx-auto"></div>
            <p className="mt-4 text-sm text-slate-500 font-medium">Chargement de vos réservations...</p>
          </div>
        ) : myBookings.length === 0 ? (
          /* Aucun séjour */
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-100 shadow-sm max-w-lg mx-auto">
            <Luggage className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-slate-800">Aucune réservation pour l'instant</h3>
            <p className="text-xs text-slate-500 mt-2 mb-6">
              Vous n'avez pas encore effectué de réservation de résidence de vacances sur IMOYA.
            </p>
            <Link
              to="/"
              className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition shadow-md"
            >
              Découvrir les résidences disponibles
            </Link>
          </div>
        ) : (
          /* Cartes d'état et de validation de séjour */
          <div className="space-y-5">
            {myBookings.map((booking) => (
              <BookingCheckInCard
                key={booking.id}
                booking={booking}
                onReceiptClick={(b) => setSelectedReceiptBooking(b)}
              />
            ))}
          </div>
        )}
      </div>

      {/* MODALE DE REÇU DÉTAILLÉ */}
      {selectedReceiptBooking && (
        <BookingReceiptModal
          booking={selectedReceiptBooking}
          receipt={selectedReceiptBooking.payment}
          onClose={() => setSelectedReceiptBooking(null)}
        />
      )}
    </div>
  );
};

export default MyBookings;