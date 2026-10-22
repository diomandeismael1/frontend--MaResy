import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import {
  updateFormData,
  nextStep,
  clearError,
} from '../../../features/auth/registerHostSlice';
import { UserCheck, Building2 } from 'lucide-react';
import oeil from "../../../assets/oeil.png";
import oeilBarre from "../../../assets/cacher.png";

export default function StepPersonal() {
  const dispatch = useDispatch();
  const { formData, error } = useSelector((s) => s.registerHost);

  const [local, setLocal] = useState({
    account_type: formData.account_type || 'individual',
    first_name: formData.first_name || '',
    last_name: formData.last_name || '',
    email: formData.email || '',
    password: formData.password || '',
    phone: formData.phone || '',
    agree_terms: formData.agree_terms || false,

    // Société
    company_name: formData.company_name || '',
    rccm_number: formData.rccm_number || '',
    id_fiscale: formData.id_fiscale || '',
    company_address: formData.company_address || '',
    company_phone: formData.company_phone || '',

    // Gérant
    manager_full_name: formData.manager_full_name || '',
    manager_email: formData.manager_email || '',
    manager_phone: formData.manager_phone || '',
    manager_id_card_number: formData.manager_id_card_number || '',
  });

  const [showPwd, setShowPwd] = useState(false);
  const [errors, setErrors] = useState({});

  function set(field) {
    return (e) => {
      setLocal({
        ...local,
        [field]: e.target.value,
      });

      if (errors[field]) {
        setErrors({
          ...errors,
          [field]: null,
        });
      }
    };
  }

  function validate() {
    const e = {};

    if (!local.first_name.trim()) e.first_name = 'Prénom requis';
    if (!local.last_name.trim()) e.last_name = 'Nom requis';
    if (!local.email.includes('@')) e.email = 'Email invalide';
    if (local.password.length < 8) {
      e.password = 'Minimum 8 caractères requis';
    } else if (!/\d/.test(local.password)) {
      e.password = 'Le mot de passe doit contenir au moins un chiffre';
    }

    if (local.account_type === 'company') {
      if (!local.company_name.trim()) e.company_name = 'Raison sociale requise';
      if (!local.rccm_number.trim()) e.rccm_number = 'Numéro RCCM requis';
      if (!local.id_fiscale.trim()) e.id_fiscale = 'Identifiant fiscal requis';
      if (!local.company_address.trim()) e.company_address = 'Adresse du siège requise';
      if (!local.company_phone.trim()) e.company_phone = 'Téléphone officiel requis';
      if (!local.manager_full_name.trim()) e.manager_full_name = 'Nom du gérant requis';
      if (!local.manager_email.trim()) e.manager_email = 'Email du gérant requis';
      if (!local.manager_phone.trim()) e.manager_phone = 'Téléphone du gérant requis';
      if (!local.manager_id_card_number.trim()) e.manager_id_card_number = 'N° CNI/Passeport du gérant requis';
    }

    if (!local.agree_terms) {
      e.agree_terms = "Veuillez accepter les conditions d'utilisation";
    }

    return e;
  }

  function handleNext() {
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    dispatch(clearError());
    dispatch(updateFormData(local));
    dispatch(nextStep());
  }

  function Field({
    label,
    field,
    type = 'text',
    placeholder,
    right,
  }) {
    return (
      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">
          {label} <span className="text-rose-500">*</span>
        </label>
        <div className="relative">
          <input
            type={type}
            placeholder={placeholder}
            value={local[field] || ''}
            onChange={set(field)}
            className={`
              w-full rounded-xl border px-4 py-2.5 text-sm text-slate-700
              transition duration-200 bg-white shadow-sm
              focus:outline-none focus:ring-2 focus:ring-rose-100 focus:border-rose-400
              ${errors[field] ? 'border-red-400' : 'border-slate-200'}
            `}
          />
          {right && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2">
              {right}
            </div>
          )}
        </div>
        {errors[field] && (
          <p className="text-red-500 text-xs mt-1">{errors[field]}</p>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      {/* CARD */}
      <div className="bg-white rounded-3xl shadow-xl border border-slate-100 p-6 sm:p-8">
        {/* HEADER */}
        <div className="mb-6">
          <span className="inline-flex items-center gap-2 bg-rose-50 text-rose-600 px-3.5 py-1.5 rounded-full text-xs font-bold mb-3">
            Étape 1 sur 5
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-800 tracking-tight">
            Profil & Entité Juridique
          </h2>
          <p className="text-slate-500 mt-1 text-sm">
            Choisissez votre statut hôte (Particulier ou Société) et renseignez vos informations.
          </p>
        </div>

        {/* SÉLECTION TYPE D'ENTITÉ */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          <button
            type="button"
            onClick={() => setLocal({ ...local, account_type: 'individual' })}
            className={`p-3.5 rounded-2xl border text-left flex items-center gap-3 transition-all ${
              local.account_type === 'individual'
                ? 'border-rose-500 ring-2 ring-rose-500/20 bg-rose-50/40 font-bold text-rose-700'
                : 'border-slate-200 hover:border-slate-300 text-slate-600'
            }`}
          >
            <UserCheck className="w-5 h-5 shrink-0" />
            <div>
              <p className="text-xs font-bold">Particulier</p>
              <p className="text-[10px] text-slate-400 font-normal">Hôte indépendant</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setLocal({ ...local, account_type: 'company' })}
            className={`p-3.5 rounded-2xl border text-left flex items-center gap-3 transition-all ${
              local.account_type === 'company'
                ? 'border-indigo-500 ring-2 ring-indigo-500/20 bg-indigo-50/40 font-bold text-indigo-700'
                : 'border-slate-200 hover:border-slate-300 text-slate-600'
            }`}
          >
            <Building2 className="w-5 h-5 shrink-0" />
            <div>
              <p className="text-xs font-bold">Société / Agence</p>
              <p className="text-[10px] text-slate-400 font-normal">Professionnel de l'immo</p>
            </div>
          </button>
        </div>

        {/* GLOBAL ERROR */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-2xl mb-6 text-sm">
            {error}
          </div>
        )}

        {/* FORM FIELDS */}
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Prénom" field="first_name" placeholder="Alice" />
            <Field label="Nom" field="last_name" placeholder="Martin" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Adresse email" field="email" type="email" placeholder="alice@exemple.com" />
            <Field label="Téléphone" field="phone" type="tel" placeholder="+225 07 00 00 00" />
          </div>

          <Field
            label="Mot de passe"
            field="password"
            type={showPwd ? 'text' : 'password'}
            placeholder="8 caractères min. dont 1 chiffre"
            right={
              <button
                type="button"
                onClick={() => setShowPwd(!showPwd)}
                className="text-xs text-slate-400 hover:text-slate-600 transition"
              >
                {showPwd ? <img className="w-6 h-6" src={oeilBarre} alt="Masquer" /> : <img src={oeil} className="w-6 h-6" alt="Voir" />}
              </button>
            }
          />

          {/* CHAMPS COMPLÉMENTAIRES SOCIÉTÉ & GÉRANT */}
          {local.account_type === 'company' && (
            <div className="pt-4 border-t border-slate-100 space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                Informations Légales Entreprise
              </h3>
              <Field label="Raison sociale / Nom société" field="company_name" placeholder="Immo CI SARL" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="N° RCCM" field="rccm_number" placeholder="CI-ABJ-2024-B-12345" />
                <Field label="Identifiant Fiscal / N° CC" field="id_fiscale" placeholder="1234567 A" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="Adresse Siège Social" field="company_address" placeholder="Cocody Riviera 3" />
                <Field label="Téléphone Officiel Société" field="company_phone" placeholder="+225 27 22 00 00" />
              </div>

              <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-600 pt-2">
                Coordonnées du Gérant / Représentant Légal
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="Nom complet du gérant" field="manager_full_name" placeholder="Kouassi Marc" />
                <Field label="Email du gérant" field="manager_email" type="email" placeholder="gerant@immo.com" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="Téléphone direct du gérant" field="manager_phone" type="tel" placeholder="+225 07 08 09 10" />
                <Field label="N° CNI / Passeport gérant" field="manager_id_card_number" placeholder="C0123456789" />
              </div>
            </div>
          )}
        </div>

        {/* CGU CHECKBOX */}
        <div className="mt-6">
          <label className="flex items-start gap-3 cursor-pointer select-none group text-left">
            <input
              type="checkbox"
              checked={Boolean(local.agree_terms)}
              onChange={(e) => {
                setLocal({ ...local, agree_terms: e.target.checked });
                if (errors.agree_terms) {
                  setErrors({ ...errors, agree_terms: null });
                }
              }}
              className="mt-1 h-4 w-4 rounded border-slate-300 text-rose-600 focus:ring-rose-500 cursor-pointer accent-rose-600 shrink-0"
            />
            <span className="text-xs text-slate-600 leading-relaxed group-hover:text-slate-800 transition">
              J'accepte les{' '}
              <Link
                to="/terms"
                target="_blank"
                rel="noopener noreferrer"
                className="text-rose-600 font-semibold hover:underline"
                onClick={(e) => e.stopPropagation()}
              >
                Conditions Générales d'Utilisation
              </Link>{' '}
              et la{' '}
              <Link
                to="/privacy"
                target="_blank"
                rel="noopener noreferrer"
                className="text-rose-600 font-semibold hover:underline"
                onClick={(e) => e.stopPropagation()}
              >
                Politique de Confidentialité
              </Link>
              . <span className="text-rose-500">*</span>
            </span>
          </label>
          {errors.agree_terms && (
            <p className="text-xs text-red-500 mt-1.5 font-medium">{errors.agree_terms}</p>
          )}
        </div>

        {/* FOOTER */}
        <div className="mt-6">
          <button
            type="button"
            onClick={handleNext}
            className="w-full bg-rose-500 hover:bg-rose-600 text-white font-bold py-3.5 rounded-2xl transition duration-200 shadow-lg shadow-rose-200 cursor-pointer"
          >
            Continuer →
          </button>
        </div>
      </div>
    </div>
  );
}