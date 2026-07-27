import { useState } from 'react';

import { useDispatch, useSelector } from 'react-redux';

import {
  updateFormData,
  prevStep,
  addMyProperties,
  nextStep,
} from '../../../../features/properties/myPropertiesSlice';
import AmenitiesPicker from '../../AmenitiesPicker';

export default function StepDetails() {

  const dispatch = useDispatch();

  const {
    formData,
    submitting,
    error,
  } = useSelector((s) => s.myProperties);

  const [local, setLocal] = useState({
    title: formData.title,
    description: formData.description,
    price_per_night: formData.price_per_night,
    max_guests: formData.max_guests,
    num_rooms: formData.num_rooms,
    type: formData.type || 'apartment',
    amenities: formData.amenities || [],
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

    if (
      !local.price_per_night ||
      local.price_per_night <= 0
    ) {
      e.price_per_night = 'Prix invalide';
    }

    if (
      !local.max_guests ||
      local.max_guests <= 0
    ) {
      e.max_guests = 'Nombre requis';
    }

    return e;
  }

  async function handleSubmit() {

    const errs = validate();

    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    const allData = {
      ...formData,
      ...local,

      price_per_night:
        parseFloat(local.price_per_night),

      max_guests:
        parseInt(local.max_guests),

      num_rooms:
        parseInt(local.num_rooms) || 1,
    };

    const result =
      await dispatch(
        addMyProperties(allData)
      );

    if (
      addMyProperties.fulfilled.match(result)
    ) {

      dispatch({
        type: 'properties/createProperties/fulfilled',
        payload: result.payload,
      });

      dispatch(nextStep());
    }
  }

  // TYPE CARD

  function TypeBtn({
    value,
    label,
    icon,
  }) {

    const active = local.type === value;

    return (
      <button
        type="button"

        onClick={() =>
          setLocal({
            ...local,
            type: value,
          })
        }

        className={`
          p-5
          rounded-2xl
          border-2
          transition-all
          text-left
          hover:scale-[1.02]
          ${
            active
              ? 'border-rose-400 bg-rose-50'
              : 'border-slate-200 hover:border-slate-300'
          }
        `}
      >

        <div className="text-3xl mb-3">
          {icon}
        </div>

        <p className="font-semibold text-slate-700">
          {label}
        </p>

      </button>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">

      {/* CARD */}

      <div className="bg-white rounded-3xl shadow-xl border border-slate-100 p-8">

        {/* HEADER */}

        <div className="mb-8">

          <div className="
            inline-flex
            items-center
            gap-2
            bg-rose-50
            text-rose-500
            px-4 py-2
            rounded-full
            text-sm
            font-medium
            mb-4
          ">
            Étape 4
          </div>

          <h2 className="text-3xl font-bold text-slate-800">
            Votre logement
          </h2>

          <p className="text-slate-500 mt-2">
            Présentez votre logement aux voyageurs
          </p>

        </div>

        {/* ERROR */}

        {error && (
          <div className="
            bg-red-50
            border
            border-red-200
            text-red-500
            px-4 py-3
            rounded-2xl
            mb-6
            text-sm
          ">
            {error}
          </div>
        )}

        {/* TYPE */}

        <div className="mb-8">

          <label className="
            block
            text-sm
            font-semibold
            text-slate-700
            mb-4
          ">
            Type de logement
          </label>

          <div className="
            grid
            grid-cols-2
            md:grid-cols-4
            gap-4
          ">

            <TypeBtn
              value="apartment"
              label="Appartement"
              icon="🏢"
            />

            <TypeBtn
              value="house"
              label="Maison"
              icon="🏡"
            />

            <TypeBtn
              value="villa"
              label="Villa"
              icon="🏖️"
            />

            <TypeBtn
              value="studio"
              label="Studio"
              icon="🛋️"
            />

          </div>

        </div>

        {/* TITLE */}

        <div className="mb-5">

          <label className="
            block
            text-sm
            font-semibold
            text-slate-700
            mb-2
          ">
            Titre de l'annonce
          </label>

          <input
            type="text"

            placeholder="Appartement lumineux vue sur lagune"

            value={local.title}

            onChange={set('title')}

            className={`
              w-full
              rounded-2xl
              border
              px-4
              py-3
              shadow-sm
              transition
              focus:outline-none
              focus:ring-4
              focus:ring-rose-100
              focus:border-rose-400
              ${
                errors.title
                  ? 'border-red-400'
                  : 'border-slate-200'
              }
            `}
          />

          {errors.title && (
            <p className="text-red-500 text-xs mt-2">
              {errors.title}
            </p>
          )}

        </div>

        {/* DESCRIPTION */}

        <div className="mb-6">

          <label className="
            block
            text-sm
            font-semibold
            text-slate-700
            mb-2
          ">
            Description
          </label>

          <textarea
            rows={5}

            value={local.description}

            onChange={set('description')}

            placeholder="Décrivez votre logement, les équipements, le quartier..."

            className="
              w-full
              rounded-2xl
              border
              border-slate-200
              px-4
              py-3
              resize-none
              shadow-sm
              transition
              focus:outline-none
              focus:ring-4
              focus:ring-rose-100
              focus:border-rose-400
            "
          />

        </div>

        {/* NUMBERS */}

        <div className="
          grid
          grid-cols-1
          md:grid-cols-3
          gap-5
        ">

          {/* PRICE */}

          <div>

            <label className="
              block
              text-sm
              font-semibold
              text-slate-700
              mb-2
            ">
              Prix / nuit
            </label>

            <div className="relative">

              <span className="
                absolute
                left-4
                top-1/2
                -translate-y-1/2
                text-slate-400
              ">
                €
              </span>

              <input
                type="number"

                min="1"

                value={local.price_per_night}

                onChange={set('price_per_night')}

                className={`
                  w-full
                  rounded-2xl
                  border
                  border-slate-200
                  pl-10
                  pr-4
                  py-3
                  shadow-sm
                  focus:outline-none
                  focus:ring-4
                  focus:ring-rose-100
                  focus:border-rose-400
                  ${
                    errors.price_per_night
                      ? 'border-red-400'
                      : ''
                  }
                `}
              />

            </div>

          </div>

          {/* GUESTS */}

          <div>

            <label className="
              block
              text-sm
              font-semibold
              text-slate-700
              mb-2
            ">
              Voyageurs max
            </label>

            <input
              type="number"

              min="1"

              value={local.max_guests}

              onChange={set('max_guests')}

              className="
                w-full
                rounded-2xl
                border
                border-slate-200
                px-4
                py-3
                shadow-sm
                focus:outline-none
                focus:ring-4
                focus:ring-rose-100
                focus:border-rose-400
              "
            />

          </div>

          {/* ROOMS */}

          <div>

            <label className="
              block
              text-sm
              font-semibold
              text-slate-700
              mb-2
            ">
              Chambres
            </label>

            <input
              type="number"

              min="1"

              value={local.num_rooms}

              onChange={set('num_rooms')}

              className="
                w-full
                rounded-2xl
                border
                border-slate-200
                px-4
                py-3
                shadow-sm
                focus:outline-none
                focus:ring-4
                focus:ring-rose-100
                focus:border-rose-400
              "
            />

          </div>

        </div>

         {/* ── Section équipements ── */}
      <div>
        <label className="block text-xs font-semibold text-slate-600 mb-2 uppercase tracking-wide">
          Équipements & services
        </label>
        <div className="border border-slate-200 rounded-2xl p-4 bg-slate-50/50">
          <AmenitiesPicker
            amenities={local.amenities}
            onChange={(updated) => setLocal({ ...local, amenities: updated })}
          />
        </div>
      </div>


        {/* FOOTER */}

        <div className="
          flex
          flex-col
          md:flex-row
          gap-4
          mt-10
        ">

          <button
            onClick={() =>
              dispatch(prevStep())
            }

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
            onClick={handleSubmit}

            disabled={submitting}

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
              disabled:opacity-50
            "
          >

            {submitting ? (

              <span className="
                flex
                items-center
                justify-center
                gap-3
              ">

                <span className="
                  w-5 h-5
                  border-2
                  border-white
                  border-t-transparent
                  rounded-full
                  animate-spin
                " />

                Création...

              </span>

            ) : (
              'Créer mon compte →'
            )}

          </button>

        </div>

      </div>

    </div>
  );
}