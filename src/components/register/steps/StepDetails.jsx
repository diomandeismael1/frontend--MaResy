// src/components/registerHost/steps/StepDetails.jsx

import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Building2, Home, Palmtree, Sofa } from 'lucide-react';

import {
  prevStep,
  submitHostRegistration,
} from '../../../features/auth/registerHostSlice';

export default function StepDetails() {
  const dispatch = useDispatch();

  const { formData, submitting, error } = useSelector(
    (s) => s.registerHost
  );

  const [local, setLocal] = useState({
    title: formData.title || '',
    description: formData.description || '',
    price_per_night: formData.price_per_night || '',
    max_guests: formData.max_guests || '',
    num_rooms: formData.num_rooms || '',
    type: formData.type || 'apartment',
  });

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
    if (!local.title.trim()) {
      e.title = 'Titre requis';
    }

    if (!local.price_per_night || Number(local.price_per_night) <= 0) {
      e.price_per_night = 'Prix invalide';
    }
    if (!local.max_guests || Number(local.max_guests) <= 0) {
      e.max_guests = 'Nombre de voyageurs requis';
    }
    return e;
  }

  async function handleSubmit() {
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    // Normalisation des coordonnées GPS (support lat/lng & latitude/longitude)
    const latitude = formData.latitude ?? formData.lat ?? null;
    const longitude = formData.longitude ?? formData.lng ?? null;

    const allData = {
      ...formData,
      ...local,
      lat: latitude,
      lng: longitude,
      latitude: latitude,
      longitude: longitude,
      price_per_night: Number(local.price_per_night),
      max_guests: Number(local.max_guests),
      num_rooms: Number(local.num_rooms) || 1,
    };

    console.log('Données complètes envoyées au backend :', allData);
    console.log('Données contenu dans formaData:',formData)

    const result = await dispatch(submitHostRegistration(allData));

    if (submitHostRegistration.fulfilled.match(result)) {
      dispatch({
        type: 'auth/login/fulfilled',
        payload: result.payload,
      });
    }
  }

  function TypeBtn({ value, label, IconComp }) {
    const active = local.type === value;
    return (
      <button
        type="button"
        onClick={() => setLocal({ ...local, type: value })}
        className={`group p-5 rounded-3xl border-2 transition-all duration-300 text-left hover:-translate-y-1 hover:shadow-lg ${
          active
            ? 'border-rose-500 bg-rose-50 shadow-md'
            : 'border-slate-200 hover:border-rose-200'
        }`}
      >
        <div className="mb-3 text-rose-500 transition group-hover:scale-110">
          <IconComp className="w-8 h-8" />
        </div>
        <p className="font-semibold text-slate-700">{label}</p>
      </button>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 animate-[fadeIn_0.5s_ease-out]">
      <div className="bg-white rounded-[2rem] shadow-[0_20px_50px_rgba(0,0,0,0.08)] border border-slate-100 p-6 md:p-10">
        <div className="mb-8">
          <div className="inline-flex items-center bg-rose-50 text-rose-500 px-4 py-2 rounded-full text-sm font-semibold">
            Étape 4 / 4
          </div>
          <div className="mt-5">
            <div className="flex justify-between text-xs text-slate-400 mb-2">
              <span>Progression</span>
              <span>100%</span>
            </div>
            <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
              <div className="h-full w-full bg-gradient-to-r from-rose-400 to-pink-500" />
            </div>
          </div>
          <h2 className="text-3xl font-bold text-slate-800 mt-8">
            Votre logement
          </h2>
          <p className="text-slate-500 mt-2">
            Présentez votre logement aux voyageurs
          </p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 rounded-2xl p-4 mb-6">
            {error}
          </div>
        )}

        <div className="mb-8">
          <label className="block font-semibold text-slate-700 mb-4">
            Type de logement
          </label>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <TypeBtn value="apartment" label="Appartement" IconComp={Building2} />
            <TypeBtn value="house" label="Maison" IconComp={Home} />
            <TypeBtn value="villa" label="Villa" IconComp={Palmtree} />
            <TypeBtn value="studio" label="Studio" IconComp={Sofa} />
          </div>
        </div>

        <div className="mb-6">
          <label className="block font-semibold text-slate-700 mb-2">
            Titre de l'annonce
          </label>
          <input
            className={`w-full rounded-2xl border px-4 py-3 focus:outline-none focus:ring-4 focus:ring-rose-100 ${
              errors.title ? 'border-red-400' : 'border-slate-200'
            }`}
            placeholder="Appartement moderne vue lagune"
            value={local.title}
            onChange={set('title')}
          />
          {errors.title && (
            <p className="text-red-500 text-sm mt-2">{errors.title}</p>
          )}
        </div>

        <div className="mb-6">
          <label className="block font-semibold text-slate-700 mb-2">
            Description
          </label>
          <textarea
            rows="5"
            className="w-full rounded-2xl border border-slate-200 px-4 py-3 resize-none focus:outline-none focus:ring-4 focus:ring-rose-100"
            placeholder="Décrivez votre logement..."
            value={local.description}
            onChange={set('description')}
          />
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          <div>
            <label className="font-semibold text-slate-700 text-sm">
              Prix / nuit
            </label>
            <div className="relative mt-2">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-semibold">
                FCFA
              </span>
              <input
                type="number"
                className={`w-full rounded-2xl border pl-16 px-4 py-3 focus:outline-none focus:ring-4 focus:ring-rose-100 ${
                  errors.price_per_night ? 'border-red-400' : 'border-slate-200'
                }`}
                value={local.price_per_night}
                onChange={set('price_per_night')}
              />
            </div>
            {errors.price_per_night && (
              <p className="text-red-500 text-sm mt-1">
                {errors.price_per_night}
              </p>
            )}
          </div>

          <div>
            <label className="font-semibold text-slate-700 text-sm">
              Voyageurs max
            </label>
            <input
              type="number"
              className={`mt-2 w-full rounded-2xl border px-4 py-3 focus:outline-none focus:ring-4 focus:ring-rose-100 ${
                errors.max_guests ? 'border-red-400' : 'border-slate-200'
              }`}
              value={local.max_guests}
              onChange={set('max_guests')}
            />
            {errors.max_guests && (
              <p className="text-red-500 text-sm mt-1">{errors.max_guests}</p>
            )}
          </div>

          <div>
            <label className="font-semibold text-slate-700 text-sm">
              Chambres
            </label>
            <input
              type="number"
              className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 focus:outline-none focus:ring-4 focus:ring-rose-100"
              value={local.num_rooms}
              onChange={set('num_rooms')}
            />
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-4 mt-10">
          <button
            type="button"
            disabled={submitting}
            onClick={() => dispatch(prevStep())}
            className="flex-1 py-4 rounded-2xl border font-semibold hover:bg-slate-50 disabled:opacity-50"
          >
            ← Retour
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={submitting}
            className="flex-1 py-4 rounded-2xl bg-gradient-to-r from-rose-500 to-pink-500 text-white font-bold shadow-lg hover:shadow-xl transition disabled:opacity-50"
          >
            {submitting ? 'Création...' : 'Créer mon compte →'}
          </button>
        </div>
      </div>
    </div>
  );
}