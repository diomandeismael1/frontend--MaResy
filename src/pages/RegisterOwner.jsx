import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { registerUser, clearAuthError } from '../features/auth/authSlice';
import logo from '../assets/logo.png';
import {Building, House} from 'lucide-react'

const OWNER_TYPES = [
  {
    id: 'residence_owner',
    title: 'Propriétaire de Résidence',
    badge: 'Courte durée / Hôte',
    description: 'Je propose des résidences meublées pour des séjours temporaires.',
    icon: <Building/>,
    borderSelected: 'border-rose-500 ring-2 ring-rose-500/20 bg-rose-50/40',
    badgeClass: 'bg-rose-100 text-rose-700',
  },
  {
    id: 'rental_owner',
    title: 'Propriétaire de Logement',
    badge: 'Longue durée / Bail',
    description: 'Je mets en location une maison, villa ou appartement avec bail.',
    icon: <House/>,
    borderSelected: 'border-indigo-500 ring-2 ring-indigo-500/20 bg-indigo-50/40',
    badgeClass: 'bg-indigo-100 text-indigo-700',
  },
];

export default function RegisterOwner() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, isAuthenticated, user } = useSelector((s) => s.auth);

  const [selectedRole, setSelectedRole] = useState('residence_owner');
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
      navigate('/verify-email-sent', { state: { email: payload.email } });
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-rose-50 via-white to-slate-100 px-4 py-12">
      <div className="relative z-10 w-full max-w-2xl mx-auto">
        {/* EN-TÊTE */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-4 hover:opacity-90 transition">
            <img src={logo} alt="MaResy" className="h-10 w-auto object-contain" />
          </Link>
          <span className="block text-xs font-bold uppercase tracking-wider text-rose-600 bg-rose-100/80 px-3 py-1 rounded-full w-max mx-auto mb-2">
            Espace Propriétaire
          </span>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            Proposer mes biens sur <span className="text-rose-500">MaResy</span>
          </h1>
          <p className="mt-2 text-slate-500 text-sm">
            Choisissez votre type d'activité immobilière pour configurer votre espace.
          </p>
        </div>

        {/* SÉLECTION DU TYPE DE PROPRIÉTAIRE */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
          {OWNER_TYPES.map((type) => {
            const isSelected = selectedRole === type.id;
            return (
              <button
                key={type.id}
                type="button"
                onClick={() => setSelectedRole(type.id)}
                className={`p-4 rounded-2xl border text-left transition-all ${
                  isSelected
                    ? `${type.borderSelected} shadow-md scale-[1.01]`
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-2xl">{type.icon}</span>
                  <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-md ${type.badgeClass}`}>
                    {type.badge}
                  </span>
                </div>
                <h3 className="font-bold text-slate-800 text-sm">{type.title}</h3>
                <p className="text-xs text-slate-500 mt-1">{type.description}</p>
              </button>
            );
          })}
        </div>

        {/* CARD FORMULAIRE */}
        <div className="bg-white rounded-3xl border border-slate-100 shadow-xl p-6 sm:p-8">
          {(clientError || error) && (
            <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-center gap-3">
              <span>⚠️</span>
              <div className="font-medium">{clientError || error}</div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="first_name">
                  Prénom <span className="text-rose-500">*</span>
                </label>
                <input
                  id="first_name"
                  type="text"
                  required
                  placeholder="Jean"
                  value={form.first_name}
                  onChange={handleChange('first_name')}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="last_name">
                  Nom <span className="text-rose-500">*</span>
                </label>
                <input
                  id="last_name"
                  type="text"
                  required
                  placeholder="Dupont"
                  value={form.last_name}
                  onChange={handleChange('last_name')}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="email">
                  Adresse email <span className="text-rose-500">*</span>
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  placeholder="exemple@email.com"
                  value={form.email}
                  onChange={handleChange('email')}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="phone">
                  Téléphone <span className="text-rose-500">*</span>
                </label>
                <input
                  id="phone"
                  type="tel"
                  required
                  placeholder="+225 0700000000"
                  value={form.phone}
                  onChange={handleChange('phone')}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-semibold text-slate-700" htmlFor="password">
                    Mot de passe <span className="text-rose-500">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-[11px] text-slate-500 hover:text-rose-600"
                  >
                    {showPassword ? 'Masquer' : 'Afficher'}
                  </button>
                </div>
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="6 caractères min."
                  value={form.password}
                  onChange={handleChange('password')}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="confirm_password">
                  Confirmer le mot de passe <span className="text-rose-500">*</span>
                </label>
                <input
                  id="confirm_password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="Répétez le mot de passe"
                  value={form.confirm_password}
                  onChange={handleChange('confirm_password')}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
                />
              </div>
            </div>

            <div className="pt-4">
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-6 rounded-xl font-bold text-sm text-white bg-rose-500 hover:bg-rose-600 shadow-md shadow-rose-200 transition active:scale-[0.99] disabled:opacity-50"
              >
                {loading
                  ? 'Création en cours...'
                  : selectedRole === 'residence_owner'
                  ? 'Créer un compte Hôte de Résidence'
                  : 'Créer un compte Bailleur'}
              </button>
            </div>
          </form>

          <div className="mt-6 text-center text-xs text-slate-500 space-y-2">
            <div>
              Vous cherchez à louer ?{' '}
              <Link to="/register/client" className="text-emerald-600 font-bold hover:underline">
                Créer un compte Client
              </Link>
            </div>
            <div>
              Déjà inscrit ?{' '}
              <Link to="/login" className="text-rose-600 font-bold hover:underline">
                Se connecter
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
