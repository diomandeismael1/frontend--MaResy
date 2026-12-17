import { useState, useEffect, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { CheckCircle2, Clock, XCircle, RefreshCw, ArrowRight, ShieldCheck } from 'lucide-react';
import { verifySasPayTransaction, retrySasPayTransaction } from '../services/saspayApi';
import { fetchMe } from '../features/auth/authSlice';
import useSeo from '../hooks/useSeo';

const MAX_AUTO_POLLS = 6;
const POLL_INTERVAL_MS = 4000;
const refreshedTransactions = new Set();

export default function PaymentReturnPage() {
  const [searchParams] = useSearchParams();
  const dispatch = useDispatch();
  const txId = searchParams.get('tx_id') || '';

  const [status, setStatus] = useState('LOADING'); // LOADING | PENDING | SUCCESS | FAILED | CANCELLED | ERROR
  const [transaction, setTransaction] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [checking, setChecking] = useState(false);
  const [retrying, setRetrying] = useState(false);

  useSeo({
    title: 'Vérification du paiement',
    description: 'Vérification sécurisée de votre paiement SasPay sur IMOYA.',
    noIndex: true,
  });

  const checkStatus = useCallback(async () => {
    if (!txId) {
      setStatus('ERROR');
      setErrorMessage('Identifiant de transaction manquant dans le lien de retour.');
      return null;
    }

    setChecking(true);
    setErrorMessage('');
    try {
      const data = await verifySasPayTransaction(txId);
      const nextStatus = (data?.status || 'PENDING').toUpperCase();
      setStatus(nextStatus);
      setTransaction(data?.transaction || null);

      if (nextStatus === 'SUCCESS' && !refreshedTransactions.has(txId)) {
        refreshedTransactions.add(txId);
        dispatch(fetchMe());
      }
      return nextStatus;
    } catch (err) {
      const msg =
        err?.response?.data?.error ||
        'Impossible de vérifier le statut du paiement pour le moment.';
      setErrorMessage(msg);
      setStatus('ERROR');
      return 'ERROR';
    } finally {
      setChecking(false);
    }
  }, [txId, dispatch]);

  useEffect(() => {
    let active = true;
    let pollCount = 0;
    let timerId = null;

    const runCheck = async () => {
      const result = await checkStatus();
      if (!active) return;
      if (result === 'PENDING' && pollCount < MAX_AUTO_POLLS) {
        pollCount += 1;
        timerId = setTimeout(runCheck, POLL_INTERVAL_MS);
      }
    };

    runCheck();
    return () => {
      active = false;
      if (timerId) clearTimeout(timerId);
    };
  }, [checkStatus]);

  const handleRetry = async () => {
    if (!txId) return;
    setRetrying(true);
    setErrorMessage('');
    try {
      await retrySasPayTransaction(txId);
      await checkStatus();
    } catch (err) {
      setErrorMessage(
        err?.response?.data?.error || 'Impossible de relancer ce paiement.'
      );
    } finally {
      setRetrying(false);
    }
  };

  const destinationLink =
    transaction?.transaction_type === 'subscription' ? '/subscriptions' : '/my-bookings';
  const destinationLabel =
    transaction?.transaction_type === 'subscription'
      ? 'Voir mon abonnement'
      : 'Voir mes réservations';

  return (
    <main className="min-h-[75vh] bg-[#F8F6F0] px-4 py-12 flex items-center justify-center">
      <div className="w-full max-w-lg bg-white rounded-3xl border border-slate-200 shadow-xl p-6 sm:p-8 text-center space-y-5">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#123C32]/10 text-[#123C32] text-xs font-bold">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Vérification sécurisée SasPay</span>
        </div>

        {(status === 'LOADING' || status === 'PENDING') && (
          <>
            <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center">
              <Clock className="w-8 h-8 animate-pulse" />
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900">
              {status === 'LOADING'
                ? 'Vérification du paiement…'
                : 'Paiement en attente de confirmation'}
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Nous vérifions le statut réel de votre règlement auprès de SasPay. Votre commande sera activée dès confirmation définitive.
            </p>
            <button
              type="button"
              onClick={checkStatus}
              disabled={checking}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#123C32] hover:bg-[#0E2E26] text-white text-sm font-bold transition disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${checking ? 'animate-spin' : ''}`} />
              <span>{checking ? 'Vérification…' : 'Revérifier le statut'}</span>
            </button>
          </>
        )}

        {status === 'SUCCESS' && (
          <>
            <div className="w-16 h-16 mx-auto rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900">Paiement confirmé !</h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Votre règlement de{' '}
              <strong className="text-slate-900">
                {transaction?.charged_amount || transaction?.amount}{' '}
                {transaction?.currency || 'XOF'}
              </strong>{' '}
              a été validé par SasPay et votre accès est activé.
            </p>
            <div className="pt-2">
              <Link
                to={destinationLink}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#123C32] hover:bg-[#0E2E26] text-white text-sm font-bold shadow-md transition"
              >
                <span>{destinationLabel}</span>
                <ArrowRight className="w-4 h-4 text-[#E5C78B]" />
              </Link>
            </div>
          </>
        )}

        {(status === 'FAILED' || status === 'CANCELLED' || status === 'ERROR') && (
          <>
            <div className="w-16 h-16 mx-auto rounded-2xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center">
              <XCircle className="w-9 h-9" />
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900">
              {status === 'CANCELLED'
                ? 'Paiement annulé'
                : status === 'FAILED'
                ? 'Paiement non abouti'
                : 'Vérification impossible'}
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              {errorMessage ||
                "Le paiement n'a pas pu être confirmé. Aucune livraison n'a été effectuée."}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              {status === 'FAILED' && transaction?.saspay_payment_id && (
                <button
                  type="button"
                  onClick={handleRetry}
                  disabled={retrying}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#123C32] hover:bg-[#0E2E26] text-white text-sm font-bold transition disabled:opacity-50 cursor-pointer"
                >
                  <RefreshCw className={`w-4 h-4 ${retrying ? 'animate-spin' : ''}`} />
                  <span>{retrying ? 'Nouvelle tentative…' : 'Réessayer le paiement'}</span>
                </button>
              )}
              <Link
                to={destinationLink}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-bold transition"
              >
                <span>{destinationLabel}</span>
              </Link>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
