import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { registerUser, clearAuthError } from '../features/auth/authSlice';
import BrandLogo from '../components/common/BrandLogo';
import { UserCheck, Building2, ShieldCheck, FileText, User, AlertTriangle } from 'lucide-react';

const ENTITY_TYPES = [
  {
    id: 'individual',
    role: 'residence_owner',
    title: 'Particulier / Individu',
    badge: 'Propriétaire Indépendant',
    description: 'Vous êtes un particulier souhaitant louer ou vendre vos propres logements ou résidences.',
    icon: <UserCheck className="w-6 h-6 text-rose-500" />,
    borderSelected: 'border-rose-500 ring-2 ring-rose-500/20 bg-rose-50/30',
    badgeClass: 'bg-rose-100 text-rose-700',
  },
  {
    id: 'company',
    role: 'real_estate_company',
    title: 'Professionnel / Société',
    badge: 'Société & Agence Immobilière',
    description: 'Vous représentez une agence immobilière, une société de gestion ou un promoteur.',
    icon: <Building2 className="w-6 h-6 text-indigo-600" />,
    borderSelected: 'border-indigo-500 ring-2 ring-indigo-500/20 bg-indigo-50/30',
    badgeClass: 'bg-indigo-100 text-indigo-700',
  },
];

export default function RegisterOwner() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, isAuthenticated, user } = useSelector((s) => s.auth);

  const [accountType, setAccountType] = useState('individual');
  const [form, setForm] = useState({
    // Compte principal
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    password: '',
    confirm_password: '',

    // Infos Société (Obligatoires si company)
    company_name: '',
    rccm_number: '',
    id_fiscale: '',
    company_address: '',
    company_phone: '',

    // Infos Gérant / Représentant Légal (Obligatoires si company)
    manager_full_name: '',
    manager_email: '',
    manager_phone: '',
    manager_id_card_number: '',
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

    if (!agreeTerms) {
      setClientError("Veuillez accepter les conditions d'utilisation et la politique de confidentialité pour continuer.");
      return;
    }

    // Validation stricte des champs société si compte professionnel
    if (accountType === 'company') {
      const companyRequired = [
        { key: 'company_name', label: "Nom de l'entreprise / Raison sociale" },
        { key: 'rccm_number', label: 'Numéro RCCM' },
        { key: 'id_fiscale', label: 'Identifiant Fiscal / N° CC' },
        { key: 'company_address', label: 'Adresse du siège social' },
        { key: 'company_phone', label: "Téléphone de l'entreprise" },
        { key: 'manager_full_name', label: 'Nom complet du gérant' },
        { key: 'manager_email', label: 'Email du gérant' },
        { key: 'manager_phone', label: 'Téléphone direct du gérant' },
        { key: 'manager_id_card_number', label: 'N° CNI ou Passeport du gérant' },
      ];

      for (const item of companyRequired) {
        if (!form[item.key] || !form[item.key].trim()) {
          setClientError(`Veuillez renseigner le champ obligatoire : ${item.label}`);
          return;
        }
      }
    }

    const cleanPhone = form.phone.trim();
    const digitsOnly = cleanPhone.replace(/\D/g, '');
    if (digitsOnly.length < 10) {
      setClientError("Veuillez renseigner un numéro WhatsApp valide (au moins 10 chiffres pour la Côte d'Ivoire, ex: 0700000000).");
      return;
    }

    const payload = {
      account_type: accountType,
      first_name: form.first_name.trim(),
      last_name: form.last_name.trim(),
      email: form.email.trim().toLowerCase(),
      phone: form.phone.trim(),
      password: form.password,
      role: accountType === 'company' ? 'real_estate_company' : 'residence_owner',
      terms_accepted: true,
    };

    if (accountType === 'company') {
      payload.company_name = form.company_name.trim();
      payload.rccm_number = form.rccm_number.trim();
      payload.id_fiscale = form.id_fiscale.trim();
      payload.company_address = form.company_address.trim();
      payload.company_phone = form.company_phone.trim();
      payload.manager_full_name = form.manager_full_name.trim();
      payload.manager_email = form.manager_email.trim().toLowerCase();
      payload.manager_phone = form.manager_phone.trim();
      payload.manager_id_card_number = form.manager_id_card_number.trim();
    }

    const res = await dispatch(registerUser(payload));
    if (registerUser.fulfilled.match(res)) {
      const targetPhone = res.payload?.phone_number || res.payload?.user?.phone_number || payload.phone;
      navigate(`/verify-otp?phone=${encodeURIComponent(targetPhone)}`, {
        state: { phone: targetPhone, email: payload.email },
      });
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-rose-50 via-white to-slate-100 px-4 py-12">
      <div className="relative z-10 w-full max-w-3xl mx-auto">
        {/* EN-TÊTE */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-block mb-4 hover:opacity-95 transition">
            <BrandLogo variant="dark" size="lg" showSlogan={true} />
          </Link>
          <span className="block text-xs font-bold uppercase tracking-wider text-rose-600 bg-rose-100/80 px-3 py-1 rounded-full w-max mx-auto mb-2">
            Espace Hôte & Propriétaire
          </span>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            Créer un compte <span className="text-rose-500">Propriétaire</span>
          </h1>
          <p className="mt-2 text-slate-500 text-sm max-w-md mx-auto">
            Sélectionnez votre type d'entité (Particulier ou Société) pour publier vos logements en toute légalité.
          </p>
        </div>

        {/* SÉLECTION DU TYPE D'ENTITÉ */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
          {ENTITY_TYPES.map((type) => {
            const isSelected = accountType === type.id;
            return (
              <button
                key={type.id}
                type="button"
                onClick={() => setAccountType(type.id)}
                className={`p-5 rounded-3xl border text-left transition-all ${
                  isSelected
                    ? `${type.borderSelected} shadow-md scale-[1.01]`
                    : 'border-slate-200 bg-white hover:border-slate-300 shadow-sm'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="p-2.5 rounded-2xl bg-white shadow-sm border border-slate-100">
                    {type.icon}
                  </span>
                  <span className={`text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full ${type.badgeClass}`}>
                    {type.badge}
                  </span>
                </div>
                <h3 className="font-bold text-slate-800 text-base">{type.title}</h3>
                <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">{type.description}</p>
              </button>
            );
          })}
        </div>

        {/* FORMULAIRE D'INSCRIPTION */}
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xl p-6 sm:p-9 space-y-6">
          {(clientError || error) && (
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div className="font-medium text-xs sm:text-sm">{clientError || error}</div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* SECTION 1 : COMPTE & IDENTIFIANTS */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-2.5">
                <User className="w-4 h-4 text-rose-500" />
                <h3 className="text-sm font-bold text-slate-800">
                  {accountType === 'company'
                    ? '1. Identifiants & Contact de la Société'
                    : 'Informations Personnelles'}
                </h3>
              </div>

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
                    Adresse email de connexion <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="email"
                    type="email"
                    required
                    placeholder="contact@entreprise.com"
                    value={form.email}
                    onChange={handleChange('email')}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="phone">
                    Numéro WhatsApp <span className="text-emerald-600 font-normal">(pour validation par code OTP)</span> <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="phone"
                    type="tel"
                    required
                    placeholder="+225 07 00 00 00 00"
                    value={form.phone}
                    onChange={handleChange('phone')}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
                  />
                  <p className="text-[11px] text-slate-500 mt-1">
                    Format recommandé : +225 07 •• •• •• •• (10 chiffres).
                  </p>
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
                    placeholder="8 caractères min. dont 1 chiffre"
                    value={form.password}
                    onChange={handleChange('password')}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
                  />
                  <p className="mt-1 text-[11px] text-slate-400">8 caractères min. avec au moins 1 chiffre</p>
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
            </div>

            {/* SECTION 2 : INFORMATIONS SOCIÉTÉ (UNIQUEMENT SI SOCIÉTÉ) */}
            {accountType === 'company' && (
              <>
                <div className="pt-2 space-y-4">
                  <div className="flex items-center gap-2 border-b border-slate-100 pb-2.5">
                    <FileText className="w-4 h-4 text-indigo-600" />
                    <h3 className="text-sm font-bold text-slate-800">
                      2. Informations Légales de l’Entreprise
                    </h3>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="company_name">
                      Raison Sociale / Nom de l’Entreprise <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="company_name"
                      type="text"
                      required
                      placeholder="Immobilière de Côte d'Ivoire SARL"
                      value={form.company_name}
                      onChange={handleChange('company_name')}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="rccm_number">
                        Numéro RCCM (Registre du Commerce) <span className="text-rose-500">*</span>
                      </label>
                      <input
                        id="rccm_number"
                        type="text"
                        required
                        placeholder="CI-ABJ-2024-B-12345"
                        value={form.rccm_number}
                        onChange={handleChange('rccm_number')}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="id_fiscale">
                        Identifiant Fiscal (N° CC / DFE) <span className="text-rose-500">*</span>
                      </label>
                      <input
                        id="id_fiscale"
                        type="text"
                        required
                        placeholder="1234567 A"
                        value={form.id_fiscale}
                        onChange={handleChange('id_fiscale')}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="company_address">
                        Adresse du Siège Social <span className="text-rose-500">*</span>
                      </label>
                      <input
                        id="company_address"
                        type="text"
                        required
                        placeholder="Abidjan, Cocody Riviera 3"
                        value={form.company_address}
                        onChange={handleChange('company_address')}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="company_phone">
                        Téléphone Officiel de l’Entreprise <span className="text-rose-500">*</span>
                      </label>
                      <input
                        id="company_phone"
                        type="tel"
                        required
                        placeholder="+225 2722000000"
                        value={form.company_phone}
                        onChange={handleChange('company_phone')}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                      />
                    </div>
                  </div>
                </div>

                {/* SECTION 3 : INFORMATIONS GÉRANT / REPRÉSENTANT LÉGAL */}
                <div className="pt-2 space-y-4">
                  <div className="flex items-center gap-2 border-b border-slate-100 pb-2.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    <h3 className="text-sm font-bold text-slate-800">
                      3. Coordonnées du Gérant / Représentant Légal
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="manager_full_name">
                        Nom & Prénom du Gérant <span className="text-rose-500">*</span>
                      </label>
                      <input
                        id="manager_full_name"
                        type="text"
                        required
                        placeholder="Kouassi Yao Marc"
                        value={form.manager_full_name}
                        onChange={handleChange('manager_full_name')}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="manager_email">
                        Email du Gérant <span className="text-rose-500">*</span>
                      </label>
                      <input
                        id="manager_email"
                        type="email"
                        required
                        placeholder="gerant@entreprise.com"
                        value={form.manager_email}
                        onChange={handleChange('manager_email')}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="manager_phone">
                        Téléphone Direct du Gérant <span className="text-rose-500">*</span>
                      </label>
                      <input
                        id="manager_phone"
                        type="tel"
                        required
                        placeholder="+225 0708091011"
                        value={form.manager_phone}
                        onChange={handleChange('manager_phone')}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="manager_id_card_number">
                        N° CNI ou Passeport du Gérant <span className="text-rose-500">*</span>
                      </label>
                      <input
                        id="manager_id_card_number"
                        type="text"
                        required
                        placeholder="C0123456789"
                        value={form.manager_id_card_number}
                        onChange={handleChange('manager_id_card_number')}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                      />
                    </div>
                  </div>
                </div>
              </>
            )}

            <div className="pt-2">
              <label className="flex items-start gap-3 cursor-pointer select-none group">
                <input
                  id="agree_terms_owner"
                  type="checkbox"
                  required
                  checked={agreeTerms}
                  onChange={(e) => {
                    setClientError(null);
                    setAgreeTerms(e.target.checked);
                  }}
                  className={`mt-1 h-4 w-4 rounded border-slate-300 focus:ring-2 cursor-pointer shrink-0 ${
                    accountType === 'company'
                      ? 'text-indigo-600 focus:ring-indigo-500 accent-indigo-600'
                      : 'text-rose-600 focus:ring-rose-500 accent-rose-600'
                  }`}
                />
                <span className="text-xs text-slate-600 leading-relaxed group-hover:text-slate-800 transition">
                  J'accepte les{' '}
                  <Link
                    to="/terms"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`font-semibold hover:underline ${
                      accountType === 'company' ? 'text-indigo-600' : 'text-rose-600'
                    }`}
                    onClick={(e) => e.stopPropagation()}
                  >
                    Conditions Générales d'Utilisation
                  </Link>{' '}
                  et la{' '}
                  <Link
                    to="/privacy"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`font-semibold hover:underline ${
                      accountType === 'company' ? 'text-indigo-600' : 'text-rose-600'
                    }`}
                    onClick={(e) => e.stopPropagation()}
                  >
                    Politique de Confidentialité
                  </Link>
                  . <span className={accountType === 'company' ? 'text-indigo-600' : 'text-rose-500'}>*</span>
                </span>
              </label>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className={`w-full py-3.5 px-6 rounded-2xl font-extrabold text-sm text-white shadow-lg transition active:scale-[0.99] disabled:opacity-50 cursor-pointer ${
                  accountType === 'company'
                    ? 'bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 shadow-indigo-200'
                    : 'bg-gradient-to-r from-rose-500 to-orange-500 hover:from-rose-600 hover:to-orange-600 shadow-rose-200'
                }`}
              >
                {loading
                  ? 'Création du compte en cours...'
                  : accountType === 'company'
                  ? 'Créer un Compte Société / Agence'
                  : 'Créer un Compte Particulier / Hôte'}
              </button>
            </div>
          </form>

          <div className="mt-6 text-center text-xs text-slate-500 space-y-2 pt-2 border-t border-slate-100">
            <div>
              Vous cherchez à louer un bien ?{' '}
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

