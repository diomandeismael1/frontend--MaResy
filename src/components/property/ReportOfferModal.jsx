import React, { useState, useEffect } from 'react';
import { Flag, X, AlertTriangle, CheckCircle2, Loader2 } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../common/ToastProvider';

const REPORT_REASONS = [
  {
    value: 'scam_fraud',
    label: 'Arnaque ou tentative de fraude',
    desc: 'Demande de paiement suspecte, faux propriétaire ou usurpation.',
  },
  {
    value: 'inappropriate_content',
    label: 'Contenu inapproprié ou offensant',
    desc: 'Photos non conformes, propos déplacés ou illicites.',
  },
  {
    value: 'false_or_expired',
    label: 'Informations fausses ou offre expirée',
    desc: 'Prix trompeur, bien déjà loué/vendu ou faux document foncier.',
  },
  {
    value: 'duplicate',
    label: 'Annonce en double / Spam',
    desc: 'Offre publiée plusieurs fois ou publicité non pertinente.',
  },
  {
    value: 'other',
    label: 'Autre',
    desc: 'Précisez la nature du problème ci-dessous.',
  },
];

export default function ReportOfferModal({ isOpen, onClose, offerId, offerTitle }) {
  const { showToast } = useToast();
  const [reason, setReason] = useState('scam_fraud');
  const [details, setDetails] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [alreadyReported, setAlreadyReported] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setReason('scam_fraud');
      setDetails('');
      setError('');
      setAlreadyReported(false);
    }
  }, [isOpen, offerId]);

  if (!isOpen) return null;

  const isOther = reason === 'other';
  const trimmedDetails = details.trim();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (isOther && trimmedDetails.length < 5) {
      setError('Veuillez préciser le motif de votre signalement (au moins 5 caractères).');
      return;
    }
    if (trimmedDetails.length > 500) {
      setError('Les précisions ne peuvent pas dépasser 500 caractères.');
      return;
    }

    try {
      setSubmitting(true);
      await api.post(`/offers/${offerId}/report`, {
        reason,
        details: trimmedDetails || undefined,
        website: honeypot,
      });

      showToast({
        title: 'Signalement envoyé',
        body: 'Merci. Notre équipe de modération va examiner cette offre rapidement.',
      });
      onClose();
    } catch (err) {
      const status = err?.response?.status;
      const msg = err?.response?.data?.error || 'Impossible d’envoyer le signalement pour le moment.';
      if (status === 409) {
        setAlreadyReported(true);
        setError(msg);
      } else {
        setError(msg);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* En-tête */}
        <div className="bg-gradient-to-r from-[#0E2E26] to-[#123C32] text-white px-6 py-5 flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-[#E5C78B]/15 border border-[#E5C78B]/40 flex items-center justify-center shrink-0">
              <Flag className="w-5 h-5 text-[#E5C78B]" />
            </div>
            <div className="min-w-0">
              <h2 id="report-modal-title" className="text-lg font-extrabold tracking-tight">
                Signaler cette offre
              </h2>
              {offerTitle && (
                <p className="text-xs text-emerald-100/80 truncate mt-0.5">{offerTitle}</p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Formulaire */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          {/* Champ honeypot anti-spam invisible */}
          <div className="sr-only" aria-hidden="true">
            <label htmlFor="report-website">Ne pas remplir</label>
            <input
              id="report-website"
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
            />
          </div>
          {error && (
            <div
              className={`rounded-2xl p-3.5 text-xs sm:text-sm flex items-start gap-2.5 border ${
                alreadyReported
                  ? 'bg-amber-50 border-amber-200 text-amber-900'
                  : 'bg-rose-50 border-rose-200 text-rose-800'
              }`}
            >
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <fieldset className="space-y-2.5">
            <legend className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              Choisissez un motif *
            </legend>
            {REPORT_REASONS.map((item) => {
              const selected = reason === item.value;
              return (
                <label
                  key={item.value}
                  className={`flex items-start gap-3 p-3.5 rounded-2xl border transition cursor-pointer ${
                    selected
                      ? 'border-[#123C32] bg-[#123C32]/5 ring-1 ring-[#123C32]/20'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <input
                    type="radio"
                    name="report_reason"
                    value={item.value}
                    checked={selected}
                    onChange={() => {
                      setReason(item.value);
                      if (error) setError('');
                    }}
                    className="mt-1 accent-[#123C32] w-4 h-4 shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-800 leading-snug">{item.label}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{item.desc}</p>
                  </div>
                </label>
              );
            })}
          </fieldset>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="report-details"
                className="text-xs font-bold uppercase tracking-wider text-slate-600"
              >
                Précisez le motif {isOther ? <span className="text-rose-500">*</span> : '(optionnel)'}
              </label>
              <span className="text-[11px] text-slate-400">{details.length}/500</span>
            </div>
            <textarea
              id="report-details"
              rows={3}
              maxLength={500}
              required={isOther}
              value={details}
              onChange={(e) => {
                setDetails(e.target.value);
                if (error) setError('');
              }}
              placeholder={
                isOther
                  ? 'Expliquez précisément le problème constaté sur cette annonce...'
                  : 'Ajoutez tout détail utile pour notre équipe de modération...'
              }
              className="w-full rounded-2xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#123C32] focus:ring-2 focus:ring-[#123C32]/15 resize-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-sm font-semibold transition cursor-pointer disabled:opacity-50"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={submitting || alreadyReported}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#123C32] hover:bg-[#0E2E26] text-white text-sm font-bold transition shadow-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Envoi en cours…</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4 text-[#E5C78B]" />
                  <span>Envoyer le signalement</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
