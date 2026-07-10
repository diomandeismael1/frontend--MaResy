import { useState } from 'react';

import { useDispatch, useSelector } from 'react-redux';

import {
  updateFormData,
  nextStep,
  prevStep,
} from '../../../../features/properties/myPropertiesSlice';

const COUNTRIES = [
  "Côte d'Ivoire",
  'Sénégal',
  'Mali',
  'Burkina Faso',
  'Guinée',
  'Cameroun',
  'France',
  'Belgique',
  'Canada',
  'Maroc',
  'Algérie',
  'Tunisie',
];

export default function StepLocation() {

  const dispatch = useDispatch();

  const { formData } =
    useSelector((s) => s.myProperties);

  const [local, setLocal] = useState({
    country: formData.country,
    city: formData.city,
    address: formData.address,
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

    if (!local.country) {
      e.country = 'Sélectionnez un pays';
    }

    if (!local.city.trim()) {
      e.city = 'La ville est requise';
    }

    return e;
  }

  function handleNext() {

    const errs = validate();

    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    dispatch(updateFormData(local));

    dispatch(nextStep());
  }

  function FieldError({ error }) {

    if (!error) return null;

    return (
      <p className="text-red-500 text-xs mt-2">
        {error}
      </p>
    );
  }

  return (
    <div className="max-w-xl mx-auto">

      {/* CARD */}

      <div className="bg-white rounded-3xl shadow-xl border border-slate-100 p-8">

        {/* HEADER */}

        <div className="mb-8">

          <div className="inline-flex items-center gap-2 bg-rose-50 text-rose-500 px-4 py-2 rounded-full text-sm font-medium mb-4">
            Étape 2
          </div>

          <h2 className="text-3xl font-bold text-slate-800">
            Localisation
          </h2>

          <p className="text-slate-500 mt-2">
            Où se trouve votre logement ?
          </p>

        </div>

        {/* FORM */}

        <div className="space-y-5">

          {/* COUNTRY */}

          <div>

            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Pays
            </label>

            <select
              value={local.country}
              onChange={set('country')}
              className={`
                w-full
                rounded-2xl
                border
                px-4
                py-3
                bg-white
                text-slate-700
                shadow-sm
                transition
                focus:outline-none
                focus:ring-4
                focus:ring-rose-100
                focus:border-rose-400
                ${
                  errors.country
                    ? 'border-red-400'
                    : 'border-slate-200'
                }
              `}
            >

              <option value="">
                Sélectionner un pays…
              </option>

              {COUNTRIES.map((country) => (
                <option
                  key={country}
                  value={country}
                >
                  {country}
                </option>
              ))}

            </select>

            <FieldError error={errors.country} />

          </div>

          {/* CITY */}

          <div>

            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Ville
            </label>

            <input
              type="text"
              placeholder="Ex : Abidjan, Dakar, Paris..."
              value={local.city}
              onChange={set('city')}
              className={`
                w-full
                rounded-2xl
                border
                px-4
                py-3
                bg-white
                text-slate-700
                placeholder:text-slate-400
                shadow-sm
                transition
                focus:outline-none
                focus:ring-4
                focus:ring-rose-100
                focus:border-rose-400
                ${
                  errors.city
                    ? 'border-red-400'
                    : 'border-slate-200'
                }
              `}
            />

            <FieldError error={errors.city} />

          </div>

          {/* ADDRESS */}

          <div>

            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Adresse
              <span className="text-slate-400 font-normal ml-1">
                (optionnel)
              </span>
            </label>

            <input
              type="text"
              placeholder="Ex : Cocody Angré 8e tranche"
              value={local.address}
              onChange={set('address')}
              className="
                w-full
                rounded-2xl
                border
                border-slate-200
                px-4
                py-3
                bg-white
                text-slate-700
                placeholder:text-slate-400
                shadow-sm
                transition
                focus:outline-none
                focus:ring-4
                focus:ring-rose-100
                focus:border-rose-400
              "
            />

            <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 mt-3">

              <p className="text-sm text-slate-500 leading-relaxed">
                🔒 L'adresse exacte ne sera partagée
                qu'après confirmation d'une réservation.
              </p>

            </div>

          </div>

        </div>

        {/* FOOTER BUTTONS */}

        <div className="flex flex-col md:flex-row gap-4 mt-8">

          <button
            onClick={() => dispatch(prevStep())}
            className="
              flex-1
              py-4
              rounded-2xl
              border
              border-slate-200
              text-slate-700
              font-semibold
              hover:bg-slate-50
              transition
            "
          >
            ← Retour
          </button>

          <button
            onClick={handleNext}
            className="
              flex-1
              py-4
              rounded-2xl
              bg-rose-500
              hover:bg-rose-600
              text-white
              font-semibold
              shadow-lg
              hover:shadow-xl
              transition
            "
          >
            Continuer →
          </button>

        </div>

      </div>

    </div>
  );
}