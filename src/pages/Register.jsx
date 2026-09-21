import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { registerUser, clearAuthError } from '../features/auth/authSlice';
import logo from '../assets/logo.png';

const ROLES = [
  {
    id: 'client',
    title: 'Client / Locataire',
    badge: 'Voyageur & Locataire',
    description: 'Je cherche un logement ou une résidence pour mes séjours ou mon installation.',
    icon: '👤',
    accentColor: 'emerald',
    borderSelected: 'border-emerald-500 ring-2 ring-emerald-500/20 bg-emerald-50/40',
    badgeClass: 'bg-emerald-100 text-emerald-700',
    activeDot: 'bg-emerald-500',
  },
  {
    id: 'residence_owner',
    title: 'Propriétaire de Résidence',
    badge: 'Courte durée / Hôte',
    description: 'Je propose des résidences meublées pour des séjours temporaires ou touristiques.',
    icon: '🏢',
    accentColor: 'rose',
    borderSelected: 'border-rose-500 ring-2 ring-rose-500/20 bg-rose-50/40',
    badgeClass: 'bg-rose-100 text-rose-700',
    activeDot: 'bg-rose-500',
  },
  {
    id: 'rental_owner',
    title: 'Propriétaire de Logement',
    badge: 'Longue durée / Bail',
    description: 'Je mets en location une maison, une villa ou un appartement avec bail mensuel.',
    icon: '🏠',
    accentColor: 'indigo',
    borderSelected: 'border-indigo-500 ring-2 ring-indigo-500/20 bg-indigo-50/40',
    badgeClass: 'bg-indigo-100 text-indigo-700',
    activeDot: 'bg-indigo-500',
  },
];

export default function Register() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { loading, error, isAuthenticated, user } = useSelector((s) => s.auth);

  const [selectedRole, setSelectedRole] = useState('client');
  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    password: '',
    confirm_password: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [clientError, setClientError] = useState(null);

  // Redirection si déjà connecté
  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.role === 'client') {
        navigate('/');
      } else {
        navigate('/dashboard');
      }
    }
  }, [isAuthenticated, user, navigate]);

  // Nettoyage des erreurs au démontage
  useEffect(() => {
    return () => {
      dispatch(clearAuthError());
    };
  }, [dispatch]);

  const handleChange = (field) => (e) => {
    setClientError(null);
    setForm((prev) => ({
      ...prev,
      [field]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setClientError(null);

    // Validations côté client
    if (form.password.length < 6) {
      setClientError('Le mot de passe doit contenir au moins 6 caractères.');
      return;
    }

    if (form.password !== form.confirm_password) {
      setClientError('Les mots de passe ne correspondent pas.');
      return;
    }

    const payload = {
      first_name: form.first_name.trim(),
      last_name: form.last_name.trim(),
      email: form.email.trim().toLowerCase(),
      phone: form.phone.trim(),
      password: form.password,
      role: selectedRole,
    };

    const res = await dispatch(registerUser(payload));

    if (registerUser.fulfilled.match(res)) {
      const createdUser = res.payload.user;
      if (createdUser?.role === 'client') {
        navigate('/');
      } else {
        navigate('/dashboard');
      }
    }
  };

  const currentRoleConfig = ROLES.find((r) => r.id === selectedRole) || ROLES[0];

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-rose-50 via-white to-slate-100 px-4 py-12">
      {/* BACKGROUND DECORATION */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-rose-200/30 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-1/4 w-96 h-96 bg-indigo-200/30 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 w-full max-w-4xl mx-auto">
        {/* HEADER */}
        <div className="text-center mb-10">
          <Link to="/" className="inline-flex items-center gap-2 mb-4 hover:opacity-90 transition">
            <img src={logo} alt="MaResy" className="h-10 w-auto object-contain" />
          </Link>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Créer un compte sur <span className="text-rose-500">MaResy</span>
          </h1>
          <p className="mt-2 text-slate-500 text-sm sm:text-base max-w-xl mx-auto">
            Rejoignez notre communauté en choisissant le profil qui correspond à votre projet immobilier.
          </p>
        </div>

        {/* STEP 1: SÉLECTION DU RÔLE */}
        <div className="mb-10">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">
              Étape 1 : Choisissez votre profil
            </h2>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
              3 types de compte
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4" role="radiogroup" aria-label="Type de compte">
            {ROLES.map((roleItem) => {
              const isSelected = selectedRole === roleItem.id;

              return (
                <button
                  key={roleItem.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => setSelectedRole(roleItem.id)}
                  className={`relative p-5 rounded-2xl border text-left transition-all duration-200 flex flex-col justify-between ${
                    isSelected
                      ? `${roleItem.borderSelected} shadow-md scale-[1.02]`
                      : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-sm'
                  }`}
                >
                  <div>
                    {/* EN-TÊTE CARTE */}
                    <div className="flex items-center justify-between mb-3">
                      <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl bg-white shadow-sm border border-slate-100">
                        {roleItem.icon}
                      </div>

                      {/* Indicateur radio */}
                      <div
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                          isSelected ? `border-${roleItem.accentColor}-500` : 'border-slate-300'
                        }`}
                      >
                        {isSelected && (
                          <div className={`w-2.5 h-2.5 rounded-full ${roleItem.activeDot}`} />
                        )}
                      </div>
                    </div>

                    <span className={`inline-block text-[11px] font-bold uppercase px-2 py-0.5 rounded-md mb-2 ${roleItem.badgeClass}`}>
                      {roleItem.badge}
                    </span>

                    <h3 className="text-base font-bold text-slate-900 leading-snug">
                      {roleItem.title}
                    </h3>

                    <p className="mt-1 text-xs text-slate-500 leading-relaxed">
                      {roleItem.description}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100/80 flex items-center justify-between text-xs font-medium">
                    <span className={isSelected ? 'text-slate-800 font-bold' : 'text-slate-400'}>
                      {isSelected ? 'Sélectionné' : 'Cliquer pour choisir'}
                    </span>
                    {isSelected && <span className="text-sm">✓</span>}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* STEP 2: FORMULAIRE D'INFORMATIONS */}
        <div className="bg-white/95 backdrop-blur-xl rounded-3xl border border-slate-100 shadow-xl p-6 sm:p-10">
          <div className="mb-6 pb-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Étape 2 : Vos coordonnées personnelles
              </h2>
              <p className="text-xs text-slate-400">
                Remplissez les informations pour finaliser votre inscription en tant que{' '}
                <strong className="text-slate-700">{currentRoleConfig.title}</strong>.
              </p>
            </div>
            <div className="self-start sm:self-auto">
              <span className={`text-xs font-bold px-3 py-1 rounded-full ${currentRoleConfig.badgeClass}`}>
                {currentRoleConfig.icon} {currentRoleConfig.title}
              </span>
            </div>
          </div>

          {/* MESSAGES D'ERREUR */}
          {(clientError || error) && (
            <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-start gap-3 animate-fade-in">
              <span className="text-base">⚠️</span>
              <div className="flex-1 font-medium">{clientError || error}</div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* PRÉNOM & NOM */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5" htmlFor="first_name">
                  Prénom <span className="text-rose-500">*</span>
                </label>
                <input
                  id="first_name"
                  type="text"
                  autoComplete="given-name"
                  required
                  placeholder="Ex : Jean"
                  value={form.first_name}
                  onChange={handleChange('first_name')}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5" htmlFor="last_name">
                  Nom <span className="text-rose-500">*</span>
                </label>
                <input
                  id="last_name"
                  type="text"
                  autoComplete="family-name"
                  required
                  placeholder="Ex : Dupont"
                  value={form.last_name}
                  onChange={handleChange('last_name')}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition"
                />
              </div>
            </div>

            {/* EMAIL & TÉLÉPHONE */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5" htmlFor="email">
                  Adresse email <span className="text-rose-500">*</span>
                </label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  required
                  placeholder="exemple@email.com"
                  value={form.email}
                  onChange={handleChange('email')}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5" htmlFor="phone">
                  Numéro de téléphone <span className="text-rose-500">*</span>
                </label>
                <input
                  id="phone"
                  type="tel"
                  autoComplete="tel"
                  required
                  placeholder="+225 0700000000"
                  value={form.phone}
                  onChange={handleChange('phone')}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition"
                />
              </div>
            </div>

            {/* MOT DE PASSE & CONFIRMATION */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold text-slate-700" htmlFor="password">
                    Mot de passe <span className="text-rose-500">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-[11px] text-slate-500 hover:text-rose-600 focus:outline-none"
                  >
                    {showPassword ? 'Masquer' : 'Afficher'}
                  </button>
                </div>
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  placeholder="6 caractères minimum"
                  value={form.password}
                  onChange={handleChange('password')}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5" htmlFor="confirm_password">
                  Confirmer le mot de passe <span className="text-rose-500">*</span>
                </label>
                <input
                  id="confirm_password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  placeholder="Répétez le mot de passe"
                  value={form.confirm_password}
                  onChange={handleChange('confirm_password')}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition"
                />
              </div>
            </div>

            {/* BOUTON DE SOUMISSION */}
            <div className="pt-4">
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 px-6 rounded-2xl bg-rose-500 hover:bg-rose-600 text-white font-bold text-sm shadow-lg shadow-rose-200 hover:shadow-xl hover:shadow-rose-300 transition-all active:scale-[0.99] disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
              >
                {loading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Création du compte en cours...</span>
                  </>
                ) : (
                  <>
                    <span>{currentRoleConfig.icon}</span>
                    <span>
                      {selectedRole === 'client' && 'Créer mon compte Locataire'}
                      {selectedRole === 'residence_owner' && 'Créer mon compte Hôte de Résidence'}
                      {selectedRole === 'rental_owner' && 'Créer mon compte Bailleur'}
                    </span>
                    <span>→</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {/* LIEN CONNEXION */}
          <div className="mt-8 text-center text-sm text-slate-500">
            Déjà inscrit sur MaResy ?{' '}
            <Link to="/login" className="text-rose-600 font-semibold hover:underline">
              Se connecter
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}