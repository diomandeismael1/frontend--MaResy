// src/pages/BookingDeepLinkPage.jsx
import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  ArrowLeft,
  Calendar,
  MapPin,
  ShieldAlert,
  Loader2,
  User,
  Phone,
  CheckCircle2,
  XCircle,
  Clock,
  Receipt,
} from 'lucide-react';
import api from '../services/api';
import BookingCheckInCard from '../components/bookings/BookingCheckInCard';
import BookingReceiptModal from '../components/bookings/BookingReceiptModal';

export default function BookingDeepLinkPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth || {});

  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorStatus, setErrorStatus] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [selectedReceiptBooking, setSelectedReceiptBooking] = useState(null);

  const loadBooking = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setErrorStatus(null);
    setErrorMessage('');
    try {
      const res = await api.get(`/bookings/${id}`);
      setBooking(res.data?.booking || res.data);
    } catch (err) {
      const status = err.response?.status || 500;
      setErrorStatus(status);
      setErrorMessage(
        err.response?.data?.error ||
          (status === 403
            ? "Vous n'êtes pas autorisé à consulter cette réservation."
            : status === 404
            ? "Cette réservation est introuvable ou a été supprimée."
            : 'Impossible de charger les détails de la réservation.')
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadBooking();
  }, [loadBooking]);

  const isClient =
    booking && user && String(booking.client_id || booking.user_id || '') === String(user.id);
  const isHost =
    booking &&
    user &&
    ((booking.property &&
      (String(booking.property.owner_id) === String(user.id) ||
        String(booking.property.host_id) === String(user.id))) ||
      (!isClient && user.role !== 'client'));

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#F8F6F0] px-4">
        <Loader2 className="w-10 h-10 text-[#123C32] animate-spin" />
        <p className="mt-3 text-sm text-slate-600 font-semibold">
          Chargement de la réservation…
        </p>
      </div>
    );
  }

  if (errorStatus || !booking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8F6F0] px-4 py-12">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 border border-slate-200 shadow-lg text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <h1 className="text-xl font-black text-slate-900">
            {errorStatus === 403
              ? 'Accès non autorisé'
              : 'Réservation introuvable'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            {errorMessage}
          </p>
          <div className="pt-2 flex flex-col sm:flex-row gap-2.5 justify-center">
            <button
              type="button"
              onClick={() => navigate('/my-bookings')}
              className="px-5 py-2.5 rounded-2xl bg-[#123C32] text-[#E5C78B] font-bold text-xs cursor-pointer"
            >
              Mes réservations
            </button>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="px-5 py-2.5 rounded-2xl bg-slate-100 text-slate-700 font-bold text-xs cursor-pointer"
            >
              Retour à l'accueil
            </button>
          </div>
        </div>
      </div>
    );
  }

  const statusBadge = {
    confirmed: {
      label: 'Confirmée',
      className: 'bg-emerald-50 text-emerald-800 border-emerald-200',
      icon: CheckCircle2,
    },
    checked_in: {
      label: 'Entrée validée (Check-in)',
      className: 'bg-indigo-50 text-indigo-800 border-indigo-200',
      icon: Clock,
    },
    cancelled: {
      label: 'Annulée',
      className: 'bg-rose-50 text-rose-800 border-rose-200',
      icon: XCircle,
    },
  }[booking.status] || {
    label: booking.status || 'En cours',
    className: 'bg-slate-100 text-slate-700 border-slate-200',
    icon: Clock,
  };
  const StatusIcon = statusBadge.icon;

  return (
    <div className="min-h-screen bg-[#F8F6F0] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <button
            type="button"
            onClick={() =>
              navigate(isHost ? '/host-bookings' : '/my-bookings')
            }
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#123C32] hover:underline cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>
              {isHost
                ? 'Toutes les réservations reçues'
                : 'Toutes mes réservations'}
            </span>
          </button>

          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${statusBadge.className}`}
          >
            <StatusIcon className="w-3.5 h-3.5" />
            <span>{statusBadge.label}</span>
          </span>
        </div>

        {/* Vue Voyageur : Carte interactive de check-in et garantie 3h */}
        {isClient ? (
          <BookingCheckInCard
            booking={booking}
            onReceiptClick={(b) => setSelectedReceiptBooking(b)}
          />
        ) : (
          /* Vue Hôte / Propriétaire : Détails complets du séjour et du client */
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
              <div>
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#123C32]">
                  Détail Réservation Hôte
                </span>
                <h1 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
                  {booking.property?.title || 'Résidence IMOYA'}
                </h1>
                {booking.property?.city && (
                  <p className="text-xs text-slate-500 flex items-center gap-1 mt-1">
                    <MapPin className="w-3.5 h-3.5 text-[#123C32]" />
                    <span>
                      {booking.property.commune || booking.property.city}
                    </span>
                  </p>
                )}
              </div>

              <div className="text-left sm:text-right">
                <span className="text-xs text-slate-400 block">
                  Montant total du séjour
                </span>
                <span className="text-xl font-black text-[#123C32]">
                  {Number(booking.total_price || 0).toLocaleString('fr-FR')} FCFA
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Période du séjour
                </p>
                <p className="text-sm font-bold text-slate-800 flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-[#123C32]" />
                  <span>
                    Du {booking.check_in} au {booking.check_out} ({booking.nights}{' '}
                    nuit{booking.nights > 1 ? 's' : ''})
                  </span>
                </p>
              </div>

              {booking.client && (
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Voyageur
                  </p>
                  <p className="text-sm font-bold text-slate-800 flex items-center gap-2">
                    <User className="w-4 h-4 text-[#123C32]" />
                    <span>
                      {booking.client.first_name} {booking.client.last_name}
                    </span>
                  </p>
                  {booking.client.phone && (
                    <p className="text-xs text-slate-600 flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-emerald-600" />
                      <a
                        href={`tel:${booking.client.phone}`}
                        className="font-semibold hover:underline"
                      >
                        {booking.client.phone}
                      </a>
                    </p>
                  )}
                </div>
              )}
            </div>

            {booking.status === 'cancelled' && booking.cancellation_reason && (
              <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs space-y-1">
                <p className="font-bold">Motif d'annulation signalé :</p>
                <p>{booking.cancellation_reason}</p>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              {booking.property?.id && (
                <Link
                  to={`/properties/${booking.property.id}`}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition"
                >
                  Voir l'annonce
                </Link>
              )}
              {booking.payment && (
                <button
                  type="button"
                  onClick={() => setSelectedReceiptBooking(booking)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#123C32] text-[#E5C78B] text-xs font-bold transition cursor-pointer"
                >
                  <Receipt className="w-4 h-4" />
                  <span>Voir le reçu financier</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {selectedReceiptBooking && (
        <BookingReceiptModal
          booking={selectedReceiptBooking}
          receipt={selectedReceiptBooking.payment}
          onClose={() => setSelectedReceiptBooking(null)}
        />
      )}
    </div>
  );
}

