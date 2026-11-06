import React from 'react';
import { X, Printer } from 'lucide-react';
import BrandLogo from '../common/BrandLogo';

const formatFCFA = (val) => {
  if (val === null || val === undefined) return '0 FCFA';
  return `${Number(val).toLocaleString('fr-FR')} FCFA`;
};

const getMethodLabel = (method) => {
  switch (method) {
    case 'wave':
      return 'Wave Mobile Money';
    case 'orange_money':
      return 'Orange Money';
    case 'mtn':
      return 'MTN Mobile Money';
    case 'card':
      return 'Carte Bancaire (Visa/Mastercard)';
    default:
      return method || 'Paiement sécurisé';
  }
};

const BookingReceiptModal = ({ booking, receipt, onClose }) => {
  if (!booking && !receipt) return null;

  const property = booking?.property || {};
  const payment = receipt || booking?.payment || {};

  const checkIn = booking?.check_in || 'N/A';
  const checkOut = booking?.check_out || 'N/A';
  const nights = booking?.nights || 0;
  const totalPrice = booking?.total_price || payment?.amount || 0;
  const amountPaid = payment?.amount ?? booking?.amount_paid ?? totalPrice;
  const remainingBalance = Math.max(0, totalPrice - amountPaid);
  const isDeposit = remainingBalance > 0;
  const txnRef = payment?.reference || payment?.transaction_ref || booking?.payment_reference || booking?.reference || `TXN-${booking?.id?.slice(0, 8).toUpperCase()}`;
  const method = payment?.payment_method || 'wave';

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-100 max-h-[95vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* EN-TÊTE MODALE & IMPRESSION */}
        <div className="bg-[#123C32] text-white p-6 relative">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <BrandLogo variant="light" size="sm" showSlogan={false} />
              <div>
                <p className="text-[10px] text-[#E5C78B] uppercase tracking-widest font-semibold">
                  Reçu Officiel de Réservation
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-slate-300 hover:text-white p-1 rounded-full transition print:hidden"
              aria-label="Fermer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="mt-4 pt-4 border-t border-slate-800 flex justify-between items-baseline">
            <div>
              <p className="text-[10px] text-slate-400 uppercase">Référence Transaction</p>
              <p className="text-sm font-mono font-bold text-emerald-400">{txnRef}</p>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-bold border border-emerald-500/30">
              RÉSERVATION CONFIRMÉE
            </span>
          </div>
        </div>

        {/* CORPS DU REÇU */}
        <div className="p-6 overflow-y-auto space-y-5 text-slate-700 text-xs">
          {/* Détails Résidence */}
          <div className="border-b border-slate-100 pb-4">
            <p className="text-[10px] uppercase font-bold text-slate-400 mb-1">Logement réservé</p>
            <h4 className="text-base font-bold text-slate-900">{property.title || 'Résidence de vacances'}</h4>
            <p className="text-slate-500 text-xs mt-0.5">
              {[property.address, property.quarter, property.locality, property.city]
                .filter(Boolean)
                .join(', ') || 'Abidjan, Côte d’Ivoire'}
            </p>
          </div>

          {/* Détails Période */}
          <div className="grid grid-cols-3 gap-2 bg-slate-50 p-3.5 rounded-2xl border border-slate-100 text-center">
            <div>
              <p className="text-[10px] uppercase text-slate-400 font-bold">Arrivée</p>
              <p className="font-bold text-slate-800 text-xs mt-0.5">{checkIn}</p>
            </div>
            <div className="border-x border-slate-200">
              <p className="text-[10px] uppercase text-slate-400 font-bold">Durée</p>
              <p className="font-bold text-indigo-600 text-xs mt-0.5">{nights} nuit{nights > 1 ? 's' : ''}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase text-slate-400 font-bold">Départ</p>
              <p className="font-bold text-slate-800 text-xs mt-0.5">{checkOut}</p>
            </div>
          </div>

          {/* Décomposition Financière */}
          <div className="space-y-2 border-b border-slate-100 pb-4">
            <p className="text-[10px] uppercase font-bold text-slate-400 mb-2">Détail financier</p>
            <div className="flex justify-between text-slate-600">
              <span>Tarif total du séjour :</span>
              <span className="font-semibold">{formatFCFA(totalPrice)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Moyen de paiement :</span>
              <span className="font-semibold text-slate-800">{getMethodLabel(method)}</span>
            </div>
            <div className="flex justify-between items-center pt-2 border-t border-slate-100 text-sm font-bold text-slate-900">
              <span>Montant débité (réglé) :</span>
              <span className="text-emerald-600 text-base">{formatFCFA(amountPaid)}</span>
            </div>
            {isDeposit && (
              <div className="flex justify-between text-amber-700 bg-amber-50 p-2.5 rounded-xl border border-amber-200 text-xs font-semibold">
                <span>Solde restant dû à l'arrivée (75%) :</span>
                <span>{formatFCFA(remainingBalance)}</span>
              </div>
            )}
          </div>

          {/* Mention de confirmation de réservation */}
          <div className="p-3 bg-[#F8F6F0] rounded-xl text-[11px] text-[#123C32] text-center leading-relaxed border border-[#E7E8E3]">
            Reçu officiel émis par la plateforme IMOYA. Réservation enregistrée et transmise directement à l'hôte.
          </div>
        </div>

        {/* PIED DE MODALE & ACTIONS */}
        <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-3 print:hidden">
          <button
            type="button"
            onClick={handlePrint}
            className="px-4 py-2.5 bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-bold rounded-xl transition flex items-center gap-1.5"
          >
            <Printer className="w-4 h-4" /> Imprimer / Enregistrer PDF
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition shadow"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
};

export default BookingReceiptModal;
