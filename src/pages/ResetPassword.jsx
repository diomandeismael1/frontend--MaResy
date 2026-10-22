import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { KeyRound, Lock, Eye, EyeOff, CheckCircle2, AlertCircle, Loader2, ArrowLeft } from 'lucide-react';
import api from '../services/api';

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  // Extraction automatique du token depuis l'URL (?token=...)
  const token = searchParams.get('token') || '';

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(null);
  const [countdown, setCountdown] = useState(3);

  // Validation côté client en temps réel
  const isMinLength = password.length >= 8;
  const hasNumber = /\d/.test(password);
  const isMatching = password.length > 0 && password === confirmPassword;
  const canSubmit = isMinLength && hasNumber && isMatching && Boolean(token);

  // Compte à rebours et redirection après succès
  useEffect(() => {
    let timer;
    if (success) {
      timer = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            navigate('/login');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [success, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!token) {
      setError("Token de réinitialisation manquant ou invalide dans l'adresse URL.");
      return;
    }

    if (password.length < 8) {
      setError("Le mot de passe doit comporter au moins 8 caractères.");
      return;
    }

    if (!/\d/.test(password)) {
      setError("Le mot de passe doit contenir au moins un chiffre.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Les deux mots de passe ne correspondent pas.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await api.post('/auth/reset-password', {
        token,
        password,
      });
      setSuccess(true);
    } catch (err) {
      setError(
        err.response?.data?.error ||
        err.response?.data?.msg ||
        "Impossible de réinitialiser le mot de passe. Le lien a peut-être expiré ou a déjà été utilisé."
      );
    } finally {
      setLoading(false);
    }
  };

  // Si aucun token n'est présent dans l'URL
  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100 px-4 py-12">
        <div className="bg-white shadow-xl rounded-3xl w-full max-w-md p-8 text-center">
          <div className="w-14 h-14 bg-amber-50 text-amber-500 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-amber-100">
            <AlertCircle className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-bold text-slate-800">
            Lien manquant ou invalide
          </h1>
          <p className="text-slate-500 text-sm mt-3 leading-relaxed">
            Aucun jeton de réinitialisation n'a été détecté dans l'URL. Veuillez vous assurer d'avoir cliqué sur le lien complet reçu par e-mail ou effectuez une nouvelle demande.
          </p>
          <div className="mt-6">
            <Link
              to="/forgot-password"
              className="inline-block w-full bg-rose-500 hover:bg-rose-600 text-white py-3 rounded-xl font-semibold transition duration-200 text-sm shadow-sm"
            >
              Demander un nouveau lien
            </Link>
          </div>
          <div className="mt-4">
            <Link
              to="/login"
              className="inline-flex items-center text-slate-500 hover:text-slate-800 text-sm font-medium transition"
            >
              <ArrowLeft className="w-4 h-4 mr-1.5" />
              Retour à la page de connexion
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 px-4 py-12">
      <div className="bg-white shadow-xl rounded-3xl w-full max-w-md p-8 transition-all">
        {/* En-tête */}
        <div className="mb-6 text-center">
          <div className="w-14 h-14 bg-rose-50 text-rose-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm border border-rose-100">
            <KeyRound className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-bold text-slate-800">
            Nouveau mot de passe
          </h1>
          <p className="text-slate-500 text-sm mt-2">
            Choisissez un mot de passe robuste d'au moins 8 caractères pour sécuriser votre compte.
          </p>
        </div>

        {/* Message d'erreur */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl mb-5 text-sm flex items-start gap-2">
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <span>{error}</span>
              {error.includes("expiré") && (
                <div className="mt-2">
                  <Link
                    to="/forgot-password"
                    className="text-xs font-semibold text-rose-600 underline hover:text-rose-700"
                  >
                    Demander un nouveau lien de réinitialisation
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}

        {/* État : Succès & Redirection automatique */}
        {success ? (
          <div className="space-y-6 text-center">
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-6 rounded-2xl">
              <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
              <h2 className="text-lg font-bold text-emerald-900">
                Mot de passe réinitialisé avec succès !
              </h2>
              <p className="text-xs text-emerald-700 mt-2">
                Vous pouvez désormais vous connecter avec votre nouveau mot de passe.
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-100 p-4 rounded-xl text-sm text-slate-600">
              Redirection automatique vers la page de connexion dans{' '}
              <span className="font-bold text-rose-500 text-base">{countdown}</span> seconde{countdown > 1 ? 's' : ''}...
            </div>

            <button
              type="button"
              onClick={() => navigate('/login')}
              className="w-full bg-rose-500 hover:bg-rose-600 text-white py-3 rounded-xl font-semibold transition duration-200 text-sm shadow-sm"
            >
              Aller à la connexion maintenant
            </button>
          </div>
        ) : (
          /* Formulaire */
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Nouveau mot de passe */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-2">
                Nouveau mot de passe
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  placeholder="8 caractères min. dont 1 chiffre"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full border border-slate-200 rounded-xl px-4 py-3 pr-11 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-400 focus:border-transparent transition text-sm"
                />
                <button
                  type="button"
                  tabIndex={-1}
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition"
                  aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {/* Confirmation du mot de passe */}
            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-slate-700 mb-2">
                Confirmer le mot de passe
              </label>
              <div className="relative">
                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  name="confirmPassword"
                  placeholder="Répétez le mot de passe"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  className="w-full border border-slate-200 rounded-xl px-4 py-3 pr-11 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-400 focus:border-transparent transition text-sm"
                />
                <button
                  type="button"
                  tabIndex={-1}
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition"
                  aria-label={showConfirmPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                >
                  {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {/* Indicateurs de validation en temps réel */}
            <div className="bg-slate-50 border border-slate-100 p-3 rounded-xl space-y-1.5 text-xs">
              <div className={`flex items-center gap-2 ${isMinLength ? 'text-emerald-600 font-medium' : 'text-slate-400'}`}>
                <span className={`w-2 h-2 rounded-full ${isMinLength ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                <span>Au moins 8 caractères</span>
              </div>
              <div className={`flex items-center gap-2 ${hasNumber ? 'text-emerald-600 font-medium' : 'text-slate-400'}`}>
                <span className={`w-2 h-2 rounded-full ${hasNumber ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                <span>Au moins un chiffre</span>
              </div>
              <div className={`flex items-center gap-2 ${isMatching ? 'text-emerald-600 font-medium' : 'text-slate-400'}`}>
                <span className={`w-2 h-2 rounded-full ${isMatching ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                <span>Les deux mots de passe correspondent</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || !canSubmit}
              className="w-full bg-rose-500 hover:bg-rose-600 text-white py-3 rounded-xl font-semibold transition duration-200 disabled:opacity-50 flex items-center justify-center gap-2 shadow-sm shadow-rose-200"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Enregistrement...</span>
                </>
              ) : (
                'Réinitialiser le mot de passe'
              )}
            </button>

            <div className="text-center pt-2">
              <Link
                to="/login"
                className="inline-flex items-center text-slate-500 hover:text-slate-800 text-sm font-medium transition"
              >
                <ArrowLeft className="w-4 h-4 mr-1.5" />
                Annuler et revenir à la connexion
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
