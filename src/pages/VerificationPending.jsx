import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import api from '../services/api';

export default function VerificationPending() {
  const email = useLocation().state?.email || '';
  const [message, setMessage] = useState('Consultez votre boîte mail et cliquez sur le lien de confirmation (valable 24 heures).');
  const [loading, setLoading] = useState(false);

  const resend = async () => {
    setLoading(true);
    try {
      const response = await api.post('/auth/resend-verification', { email });
      setMessage(response.data.message);
    } catch {
      setMessage('Impossible de renvoyer le message. Réessayez plus tard.');
    } finally {
      setLoading(false);
    }
  };

  return <main className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
    <section className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-lg">
      <h1 className="text-2xl font-bold text-slate-800">Vérifiez votre adresse e-mail</h1>
      <p className="mt-4 text-slate-600">{message}</p>
      {email && <p className="mt-2 font-semibold text-slate-800">{email}</p>}
      <button onClick={resend} disabled={loading || !email} className="mt-6 rounded-xl border border-slate-300 px-5 py-3 font-semibold text-slate-700 disabled:opacity-50">
        {loading ? 'Envoi…' : 'Renvoyer le lien'}
      </button>
      <p className="mt-5"><Link className="font-semibold text-rose-600" to="/login">Retour à la connexion</Link></p>
    </section>
  </main>;
}
