import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../services/api';

export default function VerifyEmail() {
  const [params] = useSearchParams();
  const token = params.get('token') || '';
  const [status, setStatus] = useState(token ? 'loading' : 'error');
  const [message, setMessage] = useState(token ? '' : 'Le lien de confirmation est invalide ou incomplet.');

  useEffect(() => {
    if (!token) return;
    api.post('/auth/verify-email', { token })
      .then((res) => { setMessage(res.data.message); setStatus('success'); })
      .catch((err) => { setMessage(err.response?.data?.error || 'La confirmation a échoué.'); setStatus('error'); });
  }, [token]);

  return <main className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
    <section className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-lg">
      <h1 className="text-2xl font-bold text-slate-800">Confirmation de votre e-mail</h1>
      <p className="mt-4 text-slate-600">{status === 'loading' ? 'Vérification du lien…' : message}</p>
      {status !== 'loading' && <Link className="mt-6 inline-block rounded-xl bg-rose-500 px-5 py-3 font-semibold text-white" to="/login">Aller à la connexion</Link>}
    </section>
  </main>;
}
