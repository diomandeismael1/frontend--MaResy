import { useEffect, useState, useRef } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { CheckCircle2, AlertCircle, Loader2, ArrowRight, Check } from 'lucide-react';
import api from '../services/api';
import { fetchMe, setCredentials } from '../features/auth/authSlice';

export default function VerifyEmail() {
  const [params] = useSearchParams();
  const token = params.get('token') || '';
  const [status, setStatus] = useState(token ? 'loading' : 'error');
  const [message, setMessage] = useState(token ? '' : 'Le lien de confirmation est invalide ou incomplet.');
  const [verifiedUser, setVerifiedUser] = useState(null);
  const [countdown, setCountdown] = useState(4);
  const calledRef = useRef(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    if (!token || calledRef.current) return;
    calledRef.current = true;

    api.post('/auth/verify-email', { token })
      .then((res) => {
        setMessage(res.data.message || 'Votre adresse e-mail a été confirmée avec succès !');
        setStatus('success');
        if (res.data.user) {
          setVerifiedUser(res.data.user);
          dispatch(
            setCredentials({
              user: res.data.user,
              token: res.data.token,
              access_token: res.data.access_token,
              refresh_token: res.data.refresh_token,
            })
          );
        }
        // Met à jour la session dans Redux immédiatement
        dispatch(fetchMe());
      })
      .catch((err) => {
        setMessage(err.response?.data?.error || 'La confirmation a échoué ou le lien est expiré.');
        setStatus('error');
      });
  }, [token, dispatch]);

  // Redirection automatique après confirmation réussie
  useEffect(() => {
    let timer;
    if (status === 'success') {
      timer = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            const destination = verifiedUser?.role === 'client' ? '/' : '/dashboard';
            navigate(destination);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [status, verifiedUser, navigate]);

  const targetPath = verifiedUser?.role === 'client' ? '/' : '/dashboard';
  const targetLabel = verifiedUser?.role === 'client' ? "Accéder à l'accueil" : "Accéder à mon tableau de bord";

  return (
    <main className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-white to-slate-100 px-4 py-12">
      <section className="w-full max-w-md rounded-3xl bg-white p-8 text-center shadow-xl border border-slate-100 transition-all">
        {status === 'loading' && (
          <div className="py-6 space-y-4">
            <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto shadow-sm">
              <Loader2 className="w-8 h-8 animate-spin" />
            </div>
            <h1 className="text-2xl font-bold text-slate-800">Vérification en cours…</h1>
            <p className="text-sm text-slate-500">Validation de votre lien de confirmation en cours.</p>
          </div>
        )}

        {status === 'success' && (
          <div className="space-y-6 animate-fade-in">
            <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto shadow-sm border border-emerald-100">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-800">Adresse e-mail confirmée !</h1>
              <p className="mt-2 text-sm text-slate-600">{message}</p>
              <div className="mt-3 inline-flex items-center gap-1 px-3 py-1 bg-emerald-50 text-emerald-700 text-xs font-semibold rounded-full border border-emerald-200">
                <Check className="w-3.5 h-3.5 shrink-0" />
                <span>Compte activé & connecté</span>
              </div>
            </div>

            <p className="text-xs text-slate-400">
              Redirection automatique dans <strong className="text-slate-700 font-bold">{countdown}s</strong>…
            </p>

            <Link
              to={targetPath}
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-6 rounded-xl font-bold text-sm text-white bg-rose-500 hover:bg-rose-600 shadow-md shadow-rose-200 transition active:scale-[0.99]"
            >
              <span>{targetLabel}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}

        {status === 'error' && (
          <div className="space-y-6 animate-fade-in">
            <div className="w-16 h-16 bg-rose-50 text-rose-600 rounded-2xl flex items-center justify-center mx-auto shadow-sm border border-rose-100">
              <AlertCircle className="w-9 h-9" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-800">Échec de la confirmation</h1>
              <p className="mt-2 text-sm text-rose-600 font-medium">{message}</p>
              <p className="mt-2 text-xs text-slate-500">
                Le lien a peut-être expiré ou a déjà été utilisé. Vous pouvez demander un nouveau lien depuis la page de connexion.
              </p>
            </div>

            <Link
              to="/login"
              className="w-full inline-flex items-center justify-center py-3 px-6 rounded-xl font-bold text-sm text-white bg-slate-800 hover:bg-slate-900 shadow-md transition"
            >
              Aller à la page de connexion
            </Link>
          </div>
        )}
      </section>
    </main>
  );
}
