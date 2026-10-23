import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { loginUser, clearAuthError } from '../features/auth/authSlice';
import BrandLogo from '../components/common/BrandLogo';

export default function Login() {

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const {
    loading,
    error,
    isAuthenticated,
  } = useSelector((state) => state.auth);

  const searchParams = new URLSearchParams(location.search);
  const redirectTarget =
    searchParams.get('redirect') ||
    location.state?.from?.pathname ||
    (typeof location.state?.from === 'string' ? location.state.from : null) ||
    '/';

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [resendMessage, setResendMessage] = useState('');
  const [resending, setResending] = useState(false);

  // Nettoyer les erreurs résiduelles lors du chargement de la page de connexion
  useEffect(() => {
    dispatch(clearAuthError());
    return () => {
      dispatch(clearAuthError());
    };
  }, [dispatch]);

  // Redirection automatique si connecté
  useEffect(() => {
    if (isAuthenticated) {
      navigate(redirectTarget, { replace: true });
    }
  }, [isAuthenticated, navigate, redirectTarget]);

  // Gestion des inputs

  function handleChange(e) {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  }

  // Submit login

  async function handleSubmit(e) {
    e.preventDefault();
    await dispatch(loginUser(formData));
  }
  async function resendVerification() {
    setResending(true);
    try {
      const res = await import('../services/api').then(({ default: api }) => api.post('/auth/resend-verification', { email: formData.email }));
      setResendMessage(res.data.message);
    } catch {
      setResendMessage('Impossible de renvoyer le message. Réessayez plus tard.');
    } finally { setResending(false); }
  }
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8F6F0] px-4 py-12">
      <div className="bg-surface shadow-xl rounded-3xl w-full max-w-md p-8 border border-border-soft">
        {/* LOGO & TITLE */}
        <div className="mb-8 text-center flex flex-col items-center">
          <Link to="/" className="inline-block mb-4 hover:opacity-95 transition">
            <BrandLogo variant="dark" size="lg" showSlogan={true} />
          </Link>
          <h1 className="text-2xl font-black text-text-main mt-2">
            Ravi de vous revoir
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Connectez-vous à votre espace personnel IMOYA
          </p>
        </div>

        {/* CONTEXTUAL MESSAGE FROM REDIRECT */}
        {location.state?.message && !error && (
          <div className="bg-[#E5C78B]/20 border border-[#C9A867]/50 text-[#123C32] px-4 py-3 rounded-2xl mb-4 text-xs font-semibold flex items-center gap-2 shadow-sm">
            <span>❤️</span>
            <span>{location.state.message}</span>
          </div>
        )}

        {/* ERROR */}
        {error && (
          <div className="bg-red-100 border border-red-300 text-red-600 px-4 py-3 rounded-xl mb-4 text-sm">
            {error}
          </div>
        )}
        {error?.toLowerCase().includes('confirmer') && <div className="mb-4 text-sm">
          <button type="button" onClick={resendVerification} disabled={resending || !formData.email} className="font-semibold text-rose-600 underline disabled:opacity-50">
            {resending ? 'Envoi…' : 'Renvoyer l’e-mail de confirmation'}
          </button>
          {resendMessage && <p className="mt-2 text-slate-600">{resendMessage}</p>}
        </div>}

        {/* FORM */}
        <form
          onSubmit={handleSubmit}
          className="space-y-5"
        >

          {/* EMAIL */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Email
            </label>
            <input
              type="email"
              name="email"
              placeholder="Votre email"
              value={formData.email}
              onChange={handleChange}
              required
              className="w-full border border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-rose-400"
            />
          </div>

          {/* PASSWORD */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-medium text-slate-700">
                Mot de passe
              </label>
              <Link
                to="/forgot-password"
                className="text-xs font-semibold text-rose-500 hover:text-rose-600 hover:underline transition"
              >
                Mot de passe oublié ?
              </Link>
            </div>
            <input
              type="password"
              name="password"
              placeholder="Votre mot de passe"
              value={formData.password}
              onChange={handleChange}
              required
              className="w-full border border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-rose-400"
            />
          </div>
          {/* BUTTON */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary hover:bg-secondary text-white py-3.5 rounded-2xl font-bold transition duration-200 shadow-md shadow-primary/20 disabled:opacity-50 cursor-pointer"
          >
            {loading ? 'Connexion...' : 'Se connecter'}
          </button>
        </form>
        {/* FOOTER */}
        <p className="text-center text-slate-500 text-sm mt-6">
          Vous n'avez pas de compte ?
          <Link
            to="/register"
            className="text-primary font-bold ml-1.5 hover:underline"
          >
            Créer un compte
          </Link>
        </p>
      </div>
    </div>
  );
}
