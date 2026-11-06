import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, CheckCircle2, AlertCircle, Loader2, Clock, Folder } from 'lucide-react';
import api from '../services/api';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;

    setLoading(true);
    setError(null);

    try {
      await api.post('/auth/forgot-password', { email: email.trim() });
      setSubmitted(true);
    } catch (err) {
      setError(
        err.response?.data?.error ||
        err.response?.data?.msg ||
        "Une erreur est survenue lors de l'envoi de la demande. Veuillez réessayer."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 px-4 py-12">
      <div className="bg-white shadow-xl rounded-3xl w-full max-w-md p-8 transition-all">
        {/* En-tête */}
        <div className="mb-6 text-center">
          <div className="w-14 h-14 bg-rose-50 text-rose-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm border border-rose-100">
            <Mail className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-bold text-slate-800">
            Mot de passe oublié ?
          </h1>
          <p className="text-slate-500 text-sm mt-2">
            Entrez votre adresse e-mail ci-dessous. Nous vous enverrons un lien sécurisé pour créer un nouveau mot de passe.
          </p>
        </div>

        {/* Message d'erreur */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl mb-5 text-sm flex items-start gap-2">
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* État : Email envoyé (Succès) */}
        {submitted ? (
          <div className="space-y-6">
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-2xl text-sm flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-emerald-900">Demande envoyée avec succès</p>
                <p className="mt-1 text-emerald-700 text-xs leading-relaxed">
                  Si un compte est associé à <strong className="font-medium text-emerald-900">{email}</strong>, vous recevrez un e-mail contenant le lien de réinitialisation.
                </p>
              </div>
            </div>

            <div className="text-xs text-slate-500 bg-slate-50 border border-slate-100 p-3.5 rounded-xl space-y-1.5">
              <p className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>Le lien reçu expirera dans <strong>15 minutes</strong>.</span>
              </p>
              <p className="flex items-center gap-1.5">
                <Folder className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>Pensez à vérifier vos courriers indésirables (spams) si vous ne trouvez pas l'e-mail.</span>
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setSubmitted(false);
                setEmail('');
              }}
              className="w-full text-slate-600 hover:text-slate-900 border border-slate-200 hover:border-slate-300 py-2.5 rounded-xl text-sm font-medium transition"
            >
              Renvoyer avec une autre adresse
            </button>

            <div className="text-center pt-2">
              <Link
                to="/login"
                className="inline-flex items-center text-rose-500 hover:text-rose-600 font-medium text-sm transition"
              >
                <ArrowLeft className="w-4 h-4 mr-1.5" />
                Retour à la page de connexion
              </Link>
            </div>
          </div>
        ) : (
          /* Formulaire standard */
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-2">
                Adresse e-mail
              </label>
              <div className="relative">
                <input
                  id="email"
                  type="email"
                  name="email"
                  autoComplete="email"
                  placeholder="nom@exemple.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-400 focus:border-transparent transition text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-rose-500 hover:bg-rose-600 text-white py-3 rounded-xl font-semibold transition duration-200 disabled:opacity-50 flex items-center justify-center gap-2 shadow-sm shadow-rose-200"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Envoi en cours...</span>
                </>
              ) : (
                'Envoyer le lien de réinitialisation'
              )}
            </button>

            <div className="text-center pt-2">
              <Link
                to="/login"
                className="inline-flex items-center text-slate-500 hover:text-slate-800 text-sm font-medium transition"
              >
                <ArrowLeft className="w-4 h-4 mr-1.5" />
                Retour à la connexion
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
