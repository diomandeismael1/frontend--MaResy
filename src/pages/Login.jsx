import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Heart, MessageCircle, ArrowRight } from 'lucide-react';
import { loginUser, clearAuthError } from '../features/auth/authSlice';
import BrandLogo from '../components/common/BrandLogo';

export default function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { loading, error, isAuthenticated } = useSelector((state) => state.auth);

  const searchParams = new URLSearchParams(location.search);
  const fromStateUrl = location.state?.from?.pathname
    ? `${location.state.from.pathname}${location.state.from.search || ''}`
    : typeof location.state?.from === 'string'
      ? location.state.from
      : null;
  const redirectTarget = searchParams.get('redirect') || fromStateUrl || '/';

  const [formData, setFormData] = useState({
    identifier: '',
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

  function handleChange(e) {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    await dispatch(loginUser(formData));
  }

  async function resendVerification() {
    setResending(true);
    try {
      const res = await import('../services/api').then(({ default: api }) =>
        api.post('/auth/resend-verification', { email: formData.identifier })
      );
      setResendMessage(res.data.message);
    } catch {
      setResendMessage('Impossible de renvoyer le message. Réessayez plus tard.');
    } finally {
      setResending(false);
    }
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
            <Heart className="w-4 h-4 text-[#123C32] shrink-0" />
            <span>{location.state.message}</span>
          </div>
        )}

        {/* ERROR */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-2xl mb-4 text-xs font-medium">
            {error}
          </div>
        )}
        {(error?.toLowerCase().includes('confirmer') ||
          error?.toLowerCase().includes('whatsapp') ||
          error?.toLowerCase().includes('valider')) && (
          <div className="mb-5 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-slate-800 text-xs space-y-2">
            <p className="font-semibold text-emerald-900 flex items-center gap-1.5">
              <MessageCircle className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>Validation par code WhatsApp requise</span>
            </p>
            <p className="text-slate-600">
              Un code à 6 chiffres vous a été envoyé pour activer votre compte.
            </p>
            <button
              type="button"
              onClick={() => {
                const val = formData.identifier.trim();
                const param = val.includes('@') ? `email=${encodeURIComponent(val)}` : `phone=${encodeURIComponent(val)}`;
                navigate(`/verify-otp?${param}`);
              }}
              className="w-full mt-1.5 bg-[#123C32] hover:bg-[#28665A] text-white py-2.5 px-4 rounded-xl font-bold transition flex items-center justify-center gap-2 shadow-sm"
            >
              <span>Saisir mon code de vérification WhatsApp</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* FORM */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* EMAIL OU TÉLÉPHONE WHATSAPP */}
          <div>
            <label htmlFor="login-identifier" className="block text-sm font-medium text-slate-700 mb-2">
              Email ou numéro WhatsApp vérifié
            </label>
            <input
              id="login-identifier"
              type="text"
              name="identifier"
              autoComplete="username"
              placeholder="ex. nom@domaine.ci ou +225 07 00 00 00 00"
              value={formData.identifier}
              onChange={handleChange}
              required
              className="w-full border border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#123C32]/30"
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
