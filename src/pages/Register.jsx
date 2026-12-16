import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { registerUser, clearAuthError } from '../features/auth/authSlice';
import BrandLogo from '../components/common/BrandLogo';

export default function RegisterClient() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, isAuthenticated, user } = useSelector((s) => s.auth);

  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    password: '',
    confirm_password: '',
    website: '', // Champ honeypot anti-spam (doit rester vide)
  });

  const [showPassword, setShowPassword] = useState(false);
  const [clientError, setClientError] = useState(null);
  const [agreeTerms, setAgreeTerms] = useState(false);

  useEffect(() => {
    if (isAuthenticated && user) {
      navigate(user.role === 'client' ? '/' : '/dashboard');
    }
  }, [isAuthenticated, user, navigate]);

  useEffect(() => {
    return () => {
      dispatch(clearAuthError());
    };
  }, [dispatch]);

  const handleChange = (field) => (e) => {
    setClientError(null);
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setClientError(null);

    if (form.password.length < 8) {
      setClientError('Le mot de passe doit contenir au moins 8 caractères.');
      return;
    }

    if (!/\d/.test(form.password)) {
      setClientError('Le mot de passe doit contenir au moins un chiffre.');
      return;
    }

    if (form.password !== form.confirm_password) {
      setClientError('Les mots de passe ne correspondent pas.');
      return;
    }

    const cleanPhone = form.phone.trim();
    if (!cleanPhone) {
      setClientError('Le numéro de téléphone WhatsApp est obligatoire.');
      return;
    }

    const digitsOnly = cleanPhone.replace(/\D/g, '');
    if (digitsOnly.length < 10) {
      setClientError('Veuillez saisir un numéro de téléphone valide (ex: +225 07 00 00 00 00, minimum 10 chiffres).');
      return;
    }

    if (!agreeTerms) {
      setClientError("Veuillez accepter les conditions d'utilisation et la politique de confidentialité pour continuer.");
      return;
    }

    const payload = {
      first_name: form.first_name.trim(),
      last_name: form.last_name.trim(),
      email: form.email.trim().toLowerCase(),
      phone: cleanPhone,
      password: form.password,
      role: 'client',
      terms_accepted: true,
      website: form.website,
    };

    const res = await dispatch(registerUser(payload));
    if (registerUser.fulfilled.match(res)) {
      const targetPhone = res.payload?.phone_number || payload.phone;
      navigate(`/verify-otp?phone=${encodeURIComponent(targetPhone)}`, {
        state: { phone: targetPhone, email: payload.email },
      });
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-emerald-50 via-white to-slate-100 px-4 py-12">
      <div className="relative z-10 w-full max-w-xl mx-auto">
        {/* EN-TÊTE */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-block mb-4 hover:opacity-95 transition">
            <BrandLogo variant="dark" size="lg" showSlogan={true} />
          </Link>
          <span className="block text-xs font-bold uppercase tracking-wider text-emerald-600 bg-emerald-100/80 px-3 py-1 rounded-full w-max mx-auto mb-2">
            Espace Voyageur & Locataire
          </span>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            Créer un compte <span className="text-emerald-600">Client</span>
          </h1>
          <p className="mt-2 text-slate-500 text-sm">
            Réservez des résidences meublées ou trouvez votre prochain logement.
          </p>
        </div>

        {/* CARD FORMULAIRE */}
        <div className="bg-white rounded-3xl border border-slate-100 shadow-xl p-6 sm:p-8">
          {(clientError || error) && (
            <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-center gap-3">
              
              <div className="font-medium">{clientError || error}</div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="last_name">
                  Nom <span className="text-emerald-600">*</span>
                </label>
                <input
                  id="last_name"
                  type="text"
                  required
                  placeholder="Dupont"
                  value={form.last_name}
                  onChange={handleChange('last_name')}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="first_name">
                  Prénom <span className="text-emerald-600">*</span>
                </label>
                <input
                  id="first_name"
                  type="text"
                  required
                  placeholder="Jean"
                  value={form.first_name}
                  onChange={handleChange('first_name')}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="email">
                  Adresse email <span className="text-emerald-600">*</span>
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  placeholder="exemple@email.com"
                  value={form.email}
                  onChange={handleChange('email')}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="phone">
                  Numéro WhatsApp <span className="text-emerald-600">*</span>
                </label>
                <input
                  id="phone"
                  type="tel"
                  required
                  placeholder="+225 07 00 00 00 00"
                  value={form.phone}
                  onChange={handleChange('phone')}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                />
                <p className="text-[10px] text-slate-400 mt-0.5">Code de vérification OTP envoyé par WhatsApp.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-semibold text-slate-700" htmlFor="password">
                    Mot de passe <span className="text-emerald-600">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-[11px] text-slate-500 hover:text-emerald-600"
                  >
                    {showPassword ? 'Masquer' : 'Afficher'}
                  </button>
                </div>
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="8 caractères min. dont 1 chiffre"
                  value={form.password}
                  onChange={handleChange('password')}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                />
                <p className="mt-1 text-[11px] text-slate-400">8 caractères min. avec au moins 1 chiffre</p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="confirm_password">
                  Confirmer le mot de passe <span className="text-emerald-600">*</span>
                </label>
                <input
                  id="confirm_password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="Répétez le mot de passe"
                  value={form.confirm_password}
                  onChange={handleChange('confirm_password')}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                />
              </div>
            </div>

            <div className="pt-2">
              <label className="flex items-start gap-3 cursor-pointer select-none group">
                <input
                  id="agree_terms"
                  type="checkbox"
                  required
                  checked={agreeTerms}
                  onChange={(e) => {
                    setClientError(null);
                    setAgreeTerms(e.target.checked);
                  }}
                  className="mt-1 h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 cursor-pointer accent-emerald-600 shrink-0"
                />
                <span className="text-xs text-slate-600 leading-relaxed group-hover:text-slate-800 transition">
                  J'accepte les{' '}
                  <Link
                    to="/terms"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-emerald-600 font-semibold hover:underline"
                    onClick={(e) => e.stopPropagation()}
                  >
                    Conditions Générales d'Utilisation
                  </Link>{' '}
                  et la{' '}
                  <Link
                    to="/privacy"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-emerald-600 font-semibold hover:underline"
                    onClick={(e) => e.stopPropagation()}
                  >
                    Politique de Confidentialité
                  </Link>
                  . <span className="text-emerald-600">*</span>
                </span>
              </label>
            </div>

            {/* Champ honeypot invisible anti-spam */}
            <div className="sr-only" aria-hidden="true">
              <label htmlFor="register_website">Ne pas remplir ce champ</label>
              <input
                id="register_website"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={form.website}
                onChange={handleChange('website')}
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-6 rounded-xl font-bold text-sm text-white bg-emerald-600 hover:bg-emerald-700 shadow-md shadow-emerald-200 transition active:scale-[0.99] disabled:opacity-50 cursor-pointer"
              >
                {loading ? 'Création en cours...' : 'S\'inscrire en tant que Client'}
              </button>
            </div>
          </form>

          <div className="mt-6 text-center text-xs text-slate-500 space-y-2">
            <div>
              Vous êtes propriétaire ?{' '}
              <Link to="/register/owner" className="text-rose-600 font-bold hover:underline">
                Créer un compte Propriétaire
              </Link>
            </div>
            <div>
              Déjà inscrit ?{' '}
              <Link to="/login" className="text-emerald-600 font-bold hover:underline">
                Se connecter
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}