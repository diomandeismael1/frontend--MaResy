// src/components/bookings/BookingDetail.jsx
import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchBookingById,
  clearCurrent,
} from '../../features/bookings/bookingSlice';

const BookingDetail = ({ bookingId }) => {
  const dispatch = useDispatch();
  const { current, loading, error } = useSelector((state) => state.bookings);

  useEffect(() => {
    if (bookingId) {
      dispatch(fetchBookingById(bookingId));
    }
    return () => {
      dispatch(clearCurrent());
    };
  }, [dispatch, bookingId]);

  if (loading.current) {
    return (
      <div className="p-8 text-center text-slate-400 text-xs font-medium">
        <div className="animate-spin rounded-full h-6 w-6 border-2 border-indigo-600 border-t-transparent mx-auto mb-2"></div>
        Chargement des détails de la réservation...
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-2xl text-xs">
        {error}
      </div>
    );
  }

  if (!current) return null;

  const txnRef = current.payment?.transaction_ref || current.payment_reference || current.reference || 'TXN-SIMULATED';
  const amountPaid = current.payment?.amount ?? current.amount_paid ?? current.total_price;

  return (
    <div className="p-6 max-w-lg bg-white rounded-3xl shadow-lg border border-slate-100 space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div>
          <h3 className="text-base font-bold text-slate-800">
            Réservation #{current.id?.slice(0, 8)}
          </h3>
          <p className="text-[11px] font-mono text-indigo-600 font-semibold">
            {txnRef}
          </p>
        </div>
        <span
          className={`px-2.5 py-1 rounded-full text-xs font-bold ${
            current.status === 'confirmed'
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              : 'bg-rose-50 text-rose-700 border border-rose-200'
          }`}
        >
          {current.status === 'confirmed' ? 'Confirmée' : current.status}
        </span>
      </div>

      <div className="py-2 space-y-2.5 text-xs text-slate-600">
        <div className="flex justify-between">
          <span className="text-slate-400">Date d'arrivée :</span>
          <span className="font-semibold text-slate-800">{current.check_in}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-400">Date de départ :</span>
          <span className="font-semibold text-slate-800">{current.check_out}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-400">Durée :</span>
          <span className="font-semibold text-slate-800">{current.nights || 1} nuit(s)</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-400">Tarif total :</span>
          <span className="font-bold text-slate-900">{Number(current.total_price || 0).toLocaleString('fr-FR')} FCFA</span>
        </div>
        <div className="flex justify-between pt-2 border-t border-slate-100">
          <span className="text-slate-500 font-medium">Montant réglé :</span>
          <span className="font-black text-emerald-600">{Number(amountPaid).toLocaleString('fr-FR')} FCFA</span>
        </div>
        {current.remaining_balance > 0 && (
          <div className="flex justify-between text-amber-700 bg-amber-50 p-2 rounded-xl text-[11px]">
            <span>Solde à régler à l'arrivée :</span>
            <span className="font-bold">{Number(current.remaining_balance).toLocaleString('fr-FR')} FCFA</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default BookingDetail;