import { useState } from 'react';

import { useDispatch, useSelector } from 'react-redux';

import {
  updateFormData,
  nextStep,
  clearError,
} from '../../../features/auth/registerHostSlice';

import oeil from "../../../assets/oeil.png";
import oeilBarre from "../../../assets/cacher.png";

export default function StepPersonal() {

  const dispatch = useDispatch();

  const { formData, error } =
    useSelector((s) => s.registerHost);

  const [local, setLocal] = useState({
    first_name: formData.first_name,
    last_name: formData.last_name,
    email: formData.email,
    password: formData.password,
    phone: formData.phone,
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

    if (!local.first_name.trim()) {
      e.first_name = 'Prénom requis';
    }

    if (!local.last_name.trim()) {
      e.last_name = 'Nom requis';
    }

    if (!local.email.includes('@')) {
      e.email = 'Email invalide';
    }

    if (local.password.length < 6) {
      e.password = 'Minimum 6 caractères';
    }

    return e;
  }

  // function handleChange(e) {
  //   setLocal({
  //     ...local,
  //     [e.target.name]: e.target.value,
  //   });
  // }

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
  local,  
  errors, 
  onChange 
}) {
  return (
    <div>
      <label className="block text-sm font-semibold text-slate-700 mb-2">
        {label}
      </label>
      <div className="relative">
        <input
          type={type}
          placeholder={placeholder}
          value={local[field]}
          onChange={onChange} 
          className={`
            w-full rounded-2xl border px-4 py-3 text-slate-700
            transition duration-200 bg-white shadow-sm
            focus:outline-none focus:ring-4 focus:ring-rose-100 focus:border-rose-400
            ${errors[field] ? 'border-red-400' : 'border-slate-200'}
          `}
        />
        {right && (
          <div className="absolute right-4 top-1/2 -translate-y-1/2">
            {right}
          </div>
        )}
      </div>
      {errors[field] && (
        <p className="text-red-500 text-xs mt-2">{errors[field]}</p>
      )}
    </div>
  );
}

  return (
    <div className="max-w-xl mx-auto">

      {/* CARD */}

      <div className="bg-white rounded-3xl shadow-xl border border-slate-100 p-8">

        {/* HEADER */}

        <div className="mb-8">

          <div className="inline-flex items-center gap-2 bg-rose-50 text-rose-500 px-4 py-2 rounded-full text-sm font-medium mb-4">
            Étape 1
          </div>

          <h2 className="text-3xl font-bold text-slate-800">
            Vos informations
          </h2>

          <p className="text-slate-500 mt-2">
            Commençons par créer votre profil hôte
          </p>

        </div>

        {/* GLOBAL ERROR */}

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-500 px-4 py-3 rounded-2xl mb-6 text-sm">
            {error}
          </div>
        )}

        {/* FORM */}

        <div className="space-y-5">

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

            <Field
              label="Prénom"
              field="first_name"
              placeholder="Alice"
              local={local}
              errors={errors}
              onChange={set('first_name')}
            />

            <Field
              label="Nom"
              field="last_name"
              placeholder="Martin"
              local={local}
              errors={errors}
              onChange={set('last_name')}
            />

          </div>

          <Field
            label="Adresse email"
            field="email"
            type="email"
            placeholder="alice@exemple.com"
            local={local}
            errors={errors}
            onChange={set('email')}
          />

          <Field
            label="Téléphone"
            field="phone"
            type="tel"
            placeholder="+225 07 00 00 00"
            local={local}
            errors={errors}
            onChange={set('phone')}
          />

          <Field
            label="Mot de passe"
            field="password"
            type={showPwd ? 'text' : 'password'}
            placeholder="Minimum 6 caractères"
            local={local}
            errors={errors}
            onChange={set('password')}
            right={
              <button
                type="button"
                onClick={() => setShowPwd(!showPwd)}
                className="text-sm text-slate-400 hover:text-slate-600 transition"
              >
                {showPwd ? <img className='w-10 h-8' src={oeilBarre} alt="Masquer" />  : <img src={oeil} className='w-10 h-8' alt="Voir" />}
              </button>
            }
          />

        </div>

        {/* FOOTER */}

        <div className="mt-8">

          <button
            onClick={handleNext}
            className="
              w-full
              bg-rose-500
              hover:bg-rose-600
              text-white
              font-semibold
              py-4
              rounded-2xl
              transition
              duration-200
              shadow-lg
              hover:shadow-xl
            "
          >
            Continuer →
          </button>

        </div>

      </div>

    </div>
  );
}