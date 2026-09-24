// src/components/bookings/MyBookings.jsx
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import {
  fetchMyBookings,
  cancelBooking,
} from '../../features/bookings/bookingSlice';
import BookingReceiptModal from './BookingReceiptModal';

const formatFCFA = (val) => {
  if (val === null || val === undefined) return '0 FCFA';
  return `${Number(val).toLocaleString('fr-FR')} FCFA`;
};

const MyBookings = () => {
  const dispatch = useDispatch();
  const { myBookings, loading, error } = useSelector((state) => state.bookings);
  const [selectedReceiptBooking, setSelectedReceiptBooking] = useState(null);

  useEffect(() => {
    dispatch(fetchMyBookings());
  }, [dispatch]);

  const handleCancel = (bookingId) => {
    if (window.confirm('Voulez-vous vraiment annuler cette réservation ?')) {
      dispatch(cancelBooking(bookingId));
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'confirmed':
        return (
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
            Confirmée
          </span>
        );
      case 'cancelled':
        return (
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">
            Annulée
          </span>
        );
      default:
        return (
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
            {status}
          </span>
        );
    }
  };

  const getPaymentBadge = (booking) => {
    const isCancelled = booking.status === 'cancelled';
    if (isCancelled) {
      return (
        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-500">
          Paiement Annulé
        </span>
      );
    }

    if (booking.is_deposit || (booking.amount_paid && booking.amount_paid < booking.total_price - 1)) {
      return (
        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
          Acompte 25% Payé
        </span>
      );
    }

    return (
      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
        Payé (100%)
      </span>
    );
  };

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
              Consultez vos séjours passés et à venir, téléchargez vos reçus et gérez vos réservations.
            </p>
          </div>
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-2xl shadow transition active:scale-95"
          >
            <span>🔍</span>
            <span>Explorer d'autres résidences</span>
          </Link>
        </div>

        {/* Message d'erreur */}
        {error && (
          <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-2xl text-sm flex items-center gap-3">
            <span>❌</span>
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
            <span className="text-5xl block mb-4">🧳</span>
            <h3 className="text-lg font-bold text-slate-800">Aucune réservation pour l'instant</h3>
            <p className="text-xs text-slate-500 mt-2 mb-6">
              Vous n'avez pas encore effectué de réservation de résidence de vacances sur MaResy.
            </p>
            <Link
              to="/"
              className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition shadow-md"
            >
              Découvrir les résidences disponibles
            </Link>
          </div>
        ) : (
          /* Liste des réservations */
          <div className="space-y-5">
            {myBookings.map((booking) => {
              const prop = booking.property || {};
              const images = prop.images || [];
              const coverImg = images[0]?.image_url || 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=500&auto=format&fit=crop';
              const txnRef = booking.payment?.transaction_ref || booking.payment_reference || booking.reference || `TXN-${booking.id?.slice(0, 8).toUpperCase()}`;
              const isPastCheckIn = new Date(booking.check_in) <= new Date();
              const canCancel = booking.status !== 'cancelled' && !isPastCheckIn;

              return (
                <div
                  key={booking.id}
                  className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-100 shadow-sm hover:shadow-md transition-all flex flex-col md:flex-row gap-6 items-start md:items-center justify-between"
                >
                  {/* Image & Titre */}
                  <div className="flex items-start sm:items-center gap-4 w-full md:w-auto">
                    <img
                      src={coverImg}
                      alt={prop.title || 'Résidence'}
                      className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover shrink-0 border border-slate-100 shadow-inner"
                    />
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        {getStatusBadge(booking.status)}
                        {getPaymentBadge(booking)}
                      </div>
                      <h3 className="font-bold text-slate-900 text-base sm:text-lg leading-snug">
                        {prop.title || 'Résidence MaResy'}
                      </h3>
                      <p className="text-xs text-slate-500">
                        📍 {[prop.quarter, prop.city].filter(Boolean).join(', ') || 'Abidjan'}
                      </p>
                      <p className="text-[11px] font-mono text-indigo-600 pt-0.5">
                        Réf. Trans: <span className="font-bold">{txnRef}</span>
                      </p>
                    </div>
                  </div>

                  {/* Détails du séjour (dates & montant) */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 w-full md:w-auto text-xs border-t md:border-t-0 md:border-l border-slate-100 pt-4 md:pt-0 md:pl-6">
                    <div>
                      <span className="block text-[10px] uppercase font-bold text-slate-400">Période</span>
                      <span className="font-bold text-slate-800">{booking.check_in}</span>
                      <span className="text-[11px] text-slate-400 block">au {booking.check_out}</span>
                    </div>

                    <div>
                      <span className="block text-[10px] uppercase font-bold text-slate-400">Montant</span>
                      <span className="font-extrabold text-slate-900 text-sm">
                        {formatFCFA(booking.amount_paid || booking.total_price)}
                      </span>
                      {booking.remaining_balance > 0 && (
                        <span className="text-[10px] text-amber-600 block font-semibold">
                          Reste: {formatFCFA(booking.remaining_balance)}
                        </span>
                      )}
                    </div>

                    <div className="col-span-2 sm:col-span-1 flex flex-row md:flex-col gap-2 justify-end items-center md:items-end">
                      <button
                        type="button"
                        onClick={() => setSelectedReceiptBooking(booking)}
                        className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition flex items-center gap-1.5"
                      >
                        <span>📄</span> Reçu
                      </button>

                      {canCancel && (
                        <button
                          type="button"
                          onClick={() => handleCancel(booking.id)}
                          disabled={loading.cancel}
                          className="px-3.5 py-2 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl text-xs font-bold transition disabled:opacity-50"
                        >
                          {loading.cancel ? '...' : 'Annuler'}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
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