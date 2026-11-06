// src/components/bookings/BookingCheckInCard.jsx
import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Clock,
  CheckCircle,
  AlertTriangle,
  ShieldCheck,
  Home,
  Calendar,
  X,
  Loader2,
  MapPin,
} from 'lucide-react';
import {
  checkInBooking,
  cancelBooking,
} from '../../features/bookings/bookingSlice';

const THREE_HOURS_IN_SECONDS = 3 * 60 * 60; // 10 800 secondes

/**
 * Calcule le temps restant en secondes avant l'expiration des 3h post check-in.
 */
const calculateRemainingSeconds = (checkInAt) => {
  if (!checkInAt) return 0;
  const checkInTime = new Date(checkInAt).getTime();
  const deadline = checkInTime + THREE_HOURS_IN_SECONDS * 1000;
  const now = Date.now();
  const diff = Math.floor((deadline - now) / 1000);
  return Math.max(0, diff);
};

/**
 * Formate les secondes au format standard HH:MM:SS.
 */
const formatHHMMSS = (totalSeconds) => {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return [hours, minutes, seconds]
    .map((v) => String(v).padStart(2, '0'))
    .join(':');
};

const BookingCheckInCard = ({ booking, onReceiptClick }) => {
  const dispatch = useDispatch();
  const { loading } = useSelector((state) => state.bookings);

  const [secondsRemaining, setSecondsRemaining] = useState(() =>
    calculateRemainingSeconds(booking?.check_in_at)
  );
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [actionError, setActionError] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelReasonError, setCancelReasonError] = useState('');

  const QUICK_CANCELLATION_REASONS = [
    "Logement non conforme aux photos",
    "Problème d'insalubrité ou de propreté",
    "Équipements essentiels absents ou en panne",
    "Impossibilité d'accéder au logement",
    "Hôte injoignable",
    "Changement de programme imprévu",
  ];

  const status = booking?.status || 'confirmed';
  const checkInAt = booking?.check_in_at;

  // Vérifie si le séjour a déjà débuté (date du jour >= date d'arrivée)
  const todayStr = new Date().toISOString().split('T')[0];
  const hasStayStarted = booking?.check_in ? booking.check_in <= todayStr : false;

  // Effet de compte à rebours précis (décrément chaque seconde)
  useEffect(() => {
    if (status !== 'checked_in' || !checkInAt) {
      setSecondsRemaining(0);
      return;
    }

    // Calcul initial
    setSecondsRemaining(calculateRemainingSeconds(checkInAt));

    const interval = setInterval(() => {
      const remaining = calculateRemainingSeconds(checkInAt);
      setSecondsRemaining(remaining);
      if (remaining <= 0) {
        clearInterval(interval);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [status, checkInAt]);

  // Action : "Je suis bien rentré dans le logement"
  const handleCheckIn = async () => {
    setActionError(null);
    try {
      await dispatch(checkInBooking(booking.id)).unwrap();
    } catch (err) {
      setActionError(err || "Impossible de confirmer l'entrée dans le logement.");
    }
  };

  // Action : Confirmation de l'annulation dans le délai avec motif obligatoire
  const handleConfirmCancel = async () => {
    const trimmedReason = cancelReason.trim();
    if (!trimmedReason) {
      setCancelReasonError("Le motif d'annulation est obligatoire. Veuillez sélectionner ou saisir une raison.");
      return;
    }

    setActionError(null);
    setCancelReasonError('');
    try {
      await dispatch(cancelBooking({ bookingId: booking.id, reason: trimmedReason })).unwrap();
      setShowCancelModal(false);
      setCancelReason('');
    } catch (err) {
      setActionError(err || "L'annulation n'a pas pu être effectuée.");
    }
  };

  const prop = booking.property || {};
  const images = prop.images || [];
  const coverImg = images[0]?.image_url || 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=500&auto=format&fit=crop';
  const txnRef = booking.payment?.transaction_ref || booking.payment_reference || booking.reference || `TXN-${booking.id?.slice(0, 8).toUpperCase()}`;

  const progressPercent = Math.max(
    0,
    Math.min(100, (secondsRemaining / THREE_HOURS_IN_SECONDS) * 100)
  );

  return (
    <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-100 shadow-sm hover:shadow-md transition-all space-y-4">
      {/* ── EN-TÊTE DE LA CARTE ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-slate-100">
        <div className="flex items-start sm:items-center gap-4">
          <img
            src={coverImg}
            alt={prop.title || 'Résidence'}
            className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover shrink-0 border border-slate-100 shadow-inner"
          />
          <div className="space-y-1">
            <h3 className="font-bold text-slate-900 text-base sm:text-lg leading-snug">
              {prop.title || 'Résidence réservée'}
            </h3>
            <p className="text-xs text-slate-500 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              Séjour du <span className="font-semibold text-slate-700">{booking.check_in}</span> au{' '}
              <span className="font-semibold text-slate-700">{booking.check_out}</span>
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              {[prop.quarter, prop.city].filter(Boolean).length > 0 && (
                <span className="text-[11px] text-slate-500 inline-flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-slate-400" />
                  <span>{[prop.quarter, prop.city].filter(Boolean).join(', ')}</span>
                </span>
              )}
              <span className="text-[11px] font-mono text-indigo-600 font-semibold">
                Réf: {txnRef}
              </span>
            </div>
          </div>
        </div>

        {/* Badges de statut & paiement */}
        <div className="flex flex-wrap items-center gap-2 self-start sm:self-center">
          {status === 'confirmed' && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200">
              <Clock className="w-3.5 h-3.5" /> Confirmée
            </span>
          )}
          {status === 'checked_in' && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
              <Clock className="w-3.5 h-3.5 animate-pulse text-amber-600" /> Entrée validée (3h)
            </span>
          )}
          {status === 'completed' && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
              <ShieldCheck className="w-3.5 h-3.5" /> Terminée (Fonds libérés)
            </span>
          )}
          {status === 'cancelled' && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">
              <AlertTriangle className="w-3.5 h-3.5" /> Annulée
            </span>
          )}
        </div>
      </div>

      {/* Message d'erreur local éventuel */}
      {actionError && (
        <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-2xl text-xs flex items-center justify-between">
          <span>{actionError}</span>
          <button
            type="button"
            onClick={() => setActionError(null)}
            className="text-rose-400 hover:text-rose-600"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* ── WORKFLOW PRINCIPAL SELON LE STATUT ── */}

      {/* CAS 1 : Séjour confirmé, en attente de validation d'entrée */}
      {status === 'confirmed' && (
        <div className="space-y-3">
          {hasStayStarted ? (
            <div className="p-4 bg-emerald-50/70 border border-emerald-200/80 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="text-sm font-bold text-emerald-950 flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                  Vous êtes arrivé sur les lieux ?
                </p>
                <p className="text-xs text-emerald-800 leading-relaxed">
                  Cliquez sur le bouton ci-contre dès votre entrée. Une garantie de <strong>3 heures</strong> s'enclenchera
                  pour vérifier la conformité du logement.
                </p>
              </div>

              <button
                type="button"
                onClick={handleCheckIn}
                disabled={loading.checkIn}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm rounded-xl shadow-sm transition-all transform active:scale-95 shrink-0 disabled:opacity-50"
              >
                {loading.checkIn ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Validation...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-4 h-4" />
                    <span>Je suis bien rentré dans le logement</span>
                  </>
                )}
              </button>
            </div>
          ) : (
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl flex items-center gap-3 text-xs text-slate-600">
              <Clock className="w-4 h-4 text-slate-400 shrink-0" />
              <span>
                Le bouton de confirmation d'entrée s'activera automatiquement le jour de votre arrivée prévu le{' '}
                <strong>{booking.check_in}</strong>.
              </span>
            </div>
          )}
        </div>
      )}

      {/* CAS 2 : Entrée validée avec COMPTE À REBOURS ACTIF (< 3 heures) */}
      {status === 'checked_in' && secondsRemaining > 0 && (
        <div className="p-4 sm:p-5 bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-2xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-amber-600 animate-pulse" />
                <h4 className="font-extrabold text-slate-900 text-sm sm:text-base">
                  Garantie tranquillité active
                </h4>
              </div>
              <p className="text-xs text-slate-600 max-w-md">
                Prenez le temps d'inspecter le logement. En cas de problème grave ou de non-conformité, vous pouvez annuler la réservation sans frais.
              </p>
            </div>

            {/* Compte à rebours visuel HH:MM:SS */}
            <div className="flex flex-col items-center sm:items-end bg-white/90 backdrop-blur-xs px-4 py-2.5 rounded-2xl border border-amber-200 shadow-xs shrink-0">
              <span className="text-[10px] uppercase font-bold text-amber-800 tracking-wider">
                Temps restant pour annuler
              </span>
              <span className="text-2xl sm:text-3xl font-black font-mono tracking-tight text-amber-600">
                {formatHHMMSS(secondsRemaining)}
              </span>
            </div>
          </div>

          {/* Barre de progression visuelle */}
          <div className="w-full bg-amber-200/60 rounded-full h-2 overflow-hidden">
            <div
              className="bg-amber-500 h-full rounded-full transition-all duration-1000 ease-linear"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          {/* Bouton de demande d'annulation tant que le compte à rebours est actif */}
          <div className="flex justify-end pt-1">
            <button
              type="button"
              onClick={() => setShowCancelModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2 bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-bold rounded-xl transition shadow-xs active:scale-95"
            >
              <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
              <span>Demander l'annulation</span>
            </button>
          </div>
        </div>
      )}

      {/* CAS 3 : Entrée validée et les 3 heures sont ÉCOULÉES */}
      {status === 'checked_in' && secondsRemaining <= 0 && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-start sm:items-center gap-3 text-xs text-emerald-800">
          <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5 sm:mt-0" />
          <div className="space-y-0.5">
            <p className="font-bold text-emerald-950">Entrée définitivement validée</p>
            <p>
              Le délai de rétractation de 3 heures est écoulé. Les fonds sont sécurisés sous séquestre et seront libérés au profit de l'hôte à la date de départ ({booking.check_out}).
            </p>
          </div>
        </div>
      )}

      {/* CAS 4 : Séjour terminé (Fonds débloqués à l'hôte) */}
      {status === 'completed' && (
        <div className="p-4 bg-indigo-50 border border-indigo-200 rounded-2xl flex items-start sm:items-center gap-3 text-xs text-indigo-900">
          <ShieldCheck className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5 sm:mt-0" />
          <div className="space-y-0.5">
            <p className="font-bold text-indigo-950">Séjour terminé & Séquestre clôturé</p>
            <p>
              Votre séjour est arrivé à son terme. Le paiement sécurisé a été débloqué et transféré avec succès à l'hôte.
            </p>
          </div>
        </div>
      )}

      {/* CAS 5 : Réservation annulée */}
      {status === 'cancelled' && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl flex items-start gap-3 text-xs text-rose-800">
          <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div className="space-y-1.5 flex-1">
            <p className="font-bold text-rose-950">Réservation annulée</p>
            <p>
              Cette réservation a été annulée durant la période autorisée. Les fonds sous séquestre ne seront pas transférés à l'hôte.
            </p>
            {booking.cancellation_reason && (
              <div className="mt-2 p-3 bg-white/90 rounded-xl border border-rose-200 text-slate-700 shadow-2xs">
                <span className="font-bold text-rose-900 block text-[11px] mb-0.5">Motif d'annulation :</span>
                <p className="italic text-slate-800 leading-relaxed">« {booking.cancellation_reason} »</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── PIED DE CARTE (INFOS COMPLÉMENTAIRES & REÇU) ── */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs text-slate-500">
        <div>
          <span>Montant du séjour : </span>
          <span className="font-extrabold text-slate-900">
            {Number(booking.amount_paid || booking.total_price || 0).toLocaleString('fr-FR')} FCFA
          </span>
        </div>

        {onReceiptClick && (
          <button
            type="button"
            onClick={() => onReceiptClick(booking)}
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 underline"
          >
            Voir le reçu
          </button>
        )}
      </div>

      {/* ── MODALE DE CONFIRMATION D'ANNULATION (3H) AVEC MOTIF OBLIGATOIRE ── */}
      {showCancelModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-slate-100 space-y-5 animate-in zoom-in-95 duration-200">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-rose-100 text-rose-600 rounded-2xl shrink-0">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-black text-slate-900">
                  Confirmer l'annulation du séjour ?
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Garantie de 3 heures active. Veuillez obligatoirement motiver votre demande.
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3.5 rounded-2xl border border-slate-100">
              Les fonds conservés sous séquestre ne seront pas reversés à l'hôte. Conformément aux conditions de garantie, l'annulation nécessite un motif explicatif vérifiable.
            </p>

            {/* Suggestions rapides de motifs */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-slate-600 block">
                Motifs fréquents (cliquez pour sélectionner) :
              </label>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_CANCELLATION_REASONS.map((reason) => {
                  const isSelected = cancelReason === reason;
                  return (
                    <button
                      key={reason}
                      type="button"
                      onClick={() => {
                        setCancelReason(reason);
                        setCancelReasonError('');
                      }}
                      className={`text-[11px] px-2.5 py-1 rounded-lg border font-medium transition cursor-pointer text-left ${
                        isSelected
                          ? 'bg-rose-50 text-rose-700 border-rose-300 font-bold shadow-xs'
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {reason}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Champ motif obligatoire */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-800">
                  Motif d'annulation <span className="text-rose-600">*</span>
                </label>
                <span className="text-[10px] text-slate-400">
                  {cancelReason.length} caractères
                </span>
              </div>
              <textarea
                rows={3}
                value={cancelReason}
                onChange={(e) => {
                  setCancelReason(e.target.value);
                  if (cancelReasonError) setCancelReasonError('');
                }}
                placeholder="Décrivez précisément la non-conformité constatée ou la raison de votre annulation (obligatoire)..."
                className="w-full rounded-2xl border border-slate-200 p-3 text-xs text-slate-800 focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-500/20 transition resize-none placeholder:text-slate-400"
              />
              {cancelReasonError && (
                <p className="text-xs font-bold text-rose-600 animate-in fade-in duration-150 flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  <span>{cancelReasonError}</span>
                </p>
              )}
            </div>

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  if (!loading.cancel) {
                    setShowCancelModal(false);
                    setCancelReason('');
                    setCancelReasonError('');
                  }
                }}
                disabled={loading.cancel}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50 transition cursor-pointer"
              >
                Garder ma réservation
              </button>

              <button
                type="button"
                onClick={handleConfirmCancel}
                disabled={loading.cancel || !cancelReason.trim()}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition shadow-sm disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                {loading.cancel ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Annulation...</span>
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-4 h-4" />
                    <span>Valider l'annulation</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BookingCheckInCard;
