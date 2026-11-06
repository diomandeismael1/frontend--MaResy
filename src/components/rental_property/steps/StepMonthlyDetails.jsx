//src/components/rental_property/steps/StepMonthlyDetail

import { useState, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Building2, Home, Palmtree, Sofa, Coins } from 'lucide-react';
import {
  updateFormData,
  prevStep,
  createRentalProperty,
  updateRentalProperty,
  nextStep
} from '../../../features/properties/myRentalPropertiesSlice';
import AmenitiesPicker from '../../property/AmenitiesPicker';

export default function StepMonthlyDetails() {
  const dispatch = useDispatch();

  const { formData, createdProperty, loading, error } = useSelector((s) => s.myRentalProperties);
  const submittingRef = useRef(false);

  const [local, setLocal] = useState({
    title: formData.title || '',
    description: formData.description || '',
    property_type: formData.property_type || 'apartment',
    
    // Volet Financier
    monthly_rent: formData.monthly_rent || '',
    deposit_months: formData.deposit_months || 2,
    advance_months: formData.advance_months || 2,
    agency_fee: formData.agency_fee || '',
    utility_deposit: formData.utility_deposit || '',
    utilities_included: formData.utilities_included || false,
    
    // Caractéristiques
    furnished: formData.furnished || false,
    bedrooms: formData.bedrooms || 1,
    bathrooms: formData.bathrooms || 1,
    living_rooms: formData.living_rooms || 1,
    kitchens: formData.kitchens || 1,
    total_area: formData.total_area || '',
    minimum_lease_months: formData.minimum_lease_months || 12,

    amenities: formData.amenities || [],
  });

  const [errors, setErrors] = useState({});

  function set(field, isCheckbox = false) {
    return (e) => {
      const val = isCheckbox ? e.target.checked : e.target.value;
      setLocal((prev) => ({
        ...prev,
        [field]: val,
      }));

      if (errors[field]) {
        setErrors((prev) => ({
          ...prev,
          [field]: null,
        }));
      }
    };
  }

  function validate() {
    const e = {};

    if (!local.title.trim()) {
      e.title = 'Titre requis';
    }

    if (!local.monthly_rent || parseFloat(local.monthly_rent) <= 0) {
      e.monthly_rent = 'Loyer mensuel invalide';
    }

    return e;
  }

  async function handleSubmit() {
    if (submittingRef.current || loading) return;

    const errs = validate();

    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    submittingRef.current = true;

    try {
      const payload = {
        ...formData,
        ...local,
        monthly_rent: parseFloat(local.monthly_rent),
        deposit_months: parseInt(local.deposit_months, 10),
        advance_months: parseInt(local.advance_months, 10),
        agency_fee: local.agency_fee ? parseFloat(local.agency_fee) : 0,
        utility_deposit: local.utility_deposit ? parseFloat(local.utility_deposit) : 0,
        bedrooms: parseInt(local.bedrooms, 10),
        bathrooms: parseInt(local.bathrooms, 10),
        living_rooms: parseInt(local.living_rooms, 10),
        kitchens: parseInt(local.kitchens, 10),
        total_area: local.total_area ? parseFloat(local.total_area) : null,
        minimum_lease_months: parseInt(local.minimum_lease_months, 10),
      };

      // 1. Sauvegarder localement dans Redux
      dispatch(updateFormData(payload));

      // 2. Si le logement a déjà été créé à cette session, mettre à jour au lieu de créer un doublon
      if (createdProperty?.id) {
        const updateRes = await dispatch(updateRentalProperty({ id: createdProperty.id, data: payload }));
        if (updateRentalProperty.fulfilled.match(updateRes)) {
          dispatch(nextStep());
        }
        return;
      }

      // 3. Sinon, créer le logement sur le Backend
      const result = await dispatch(createRentalProperty(payload));

      // 4. Passer à l'étape suivante en cas de succès
      if (createRentalProperty.fulfilled.match(result)) {
        dispatch(nextStep());
      }
    } finally {
      submittingRef.current = false;
    }
  }

  function TypeBtn({ value, label, IconComp }) {
    const active = local.property_type === value;

    return (
      <button
        type="button"
        onClick={() => setLocal({ ...local, property_type: value })}
        className={`p-4 rounded-2xl border-2 transition-all text-left hover:scale-[1.02] ${
          active
            ? 'border-indigo-500 bg-indigo-50/60'
            : 'border-slate-200 hover:border-slate-300'
        }`}
      >
        <div className="mb-2 text-indigo-600">
          <IconComp className="w-7 h-7" />
        </div>
        <p className="font-semibold text-slate-700 text-sm">{label}</p>
      </button>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="bg-white rounded-3xl shadow-xl border border-slate-100 p-8">
        {/* HEADER */}
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-600 px-4 py-2 rounded-full text-sm font-medium mb-4">
            Étape 2
          </div>
          <h2 className="text-3xl font-bold text-slate-800">
            Détails de la location mensuelle
          </h2>
          <p className="text-slate-500 mt-2">
            Configurez les conditions du bail, le loyer et les caractéristiques
          </p>
        </div>

        {/* ERROR */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-500 px-4 py-3 rounded-2xl mb-6 text-sm">
            {error}
          </div>
        )}

        {/* TYPE DE BIEN */}
        <div className="mb-8">
          <label className="block text-sm font-semibold text-slate-700 mb-4">
            Type de bien
          </label>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <TypeBtn value="apartment" label="Appartement" IconComp={Building2} />
            <TypeBtn value="house" label="Maison" IconComp={Home} />
            <TypeBtn value="villa" label="Villa" IconComp={Palmtree} />
            <TypeBtn value="studio" label="Studio" IconComp={Sofa} />
          </div>
        </div>

        {/* TITRE */}
        <div className="mb-5">
          <label className="block text-sm font-semibold text-slate-700 mb-2">
            Titre de l'annonce
          </label>
          <input
            type="text"
            placeholder="Appartement 3 pièces meublé à Cocody"
            value={local.title}
            onChange={set('title')}
            className={`w-full rounded-2xl border px-4 py-3 shadow-sm transition focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:border-indigo-500 ${
              errors.title ? 'border-red-400' : 'border-slate-200'
            }`}
          />
          {errors.title && (
            <p className="text-red-500 text-xs mt-2">{errors.title}</p>
          )}
        </div>

        {/* DESCRIPTION */}
        <div className="mb-8">
          <label className="block text-sm font-semibold text-slate-700 mb-2">
            Description détaillée
          </label>
          <textarea
            rows={4}
            value={local.description}
            onChange={set('description')}
            placeholder="Présentez le bien, l'environnement, les conditions du bail..."
            className="w-full rounded-2xl border border-slate-200 px-4 py-3 resize-none shadow-sm transition focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:border-indigo-500"
          />
        </div>

        {/* SECTION FINANCIÈRE */}
        <div className="p-6 bg-slate-50/70 rounded-2xl border border-slate-200 mb-8">
          <h3 className="text-base font-bold text-slate-800 mb-4 flex items-center gap-2">
            <Coins className="w-5 h-5 text-indigo-600" />
            <span>Conditions financières</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-5">
            {/* LOYER */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Loyer mensuel *
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm">
                  FCFA
                </span>
                <input
                  type="number"
                  min="1"
                  value={local.monthly_rent}
                  onChange={set('monthly_rent')}
                  className={`w-full rounded-xl border border-slate-200 pl-16 pr-4 py-2.5 shadow-sm focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:border-indigo-500 ${
                    errors.monthly_rent ? 'border-red-400' : ''
                  }`}
                />
              </div>
              {errors.monthly_rent && (
                <p className="text-red-500 text-xs mt-1">{errors.monthly_rent}</p>
              )}
            </div>

            {/* MOIS DE CAUTION */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Caution (mois)
              </label>
              <input
                type="number"
                min="0"
                value={local.deposit_months}
                onChange={set('deposit_months')}
                className="w-full rounded-xl border border-slate-200 px-4 py-2.5 shadow-sm focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:border-indigo-500"
              />
            </div>

            {/* MOIS D'AVANCE */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Avance (mois)
              </label>
              <input
                type="number"
                min="0"
                value={local.advance_months}
                onChange={set('advance_months')}
                className="w-full rounded-xl border border-slate-200 px-4 py-2.5 shadow-sm focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
            {/* FRAIS D'AGENCE */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Frais d'agence (FCFA)
              </label>
              <input
                type="number"
                min="0"
                value={local.agency_fee}
                onChange={set('agency_fee')}
                className="w-full rounded-xl border border-slate-200 px-4 py-2.5 shadow-sm focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:border-indigo-500"
              />
            </div>

            {/* CAUTION EAU / ÉLECTRICITÉ */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Avance compteur eau/électricité
              </label>
              <input
                type="number"
                min="0"
                value={local.utility_deposit}
                onChange={set('utility_deposit')}
                className="w-full rounded-xl border border-slate-200 px-4 py-2.5 shadow-sm focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="flex items-center gap-6 mt-4 pt-4 border-t border-slate-200">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={local.furnished}
                onChange={set('furnished', true)}
                className="w-5 h-5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              <span className="text-sm font-semibold text-slate-700">
                Logement meublé
              </span>
            </label>

            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={local.utilities_included}
                onChange={set('utilities_included', true)}
                className="w-5 h-5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              <span className="text-sm font-semibold text-slate-700">
                Charges incluses dans le loyer
              </span>
            </label>
          </div>
        </div>

        {/* DÉTAILS DU BIEN */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">
              Chambres
            </label>
            <input
              type="number"
              min="1"
              value={local.bedrooms}
              onChange={set('bedrooms')}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">
              Salles de bain
            </label>
            <input
              type="number"
              min="1"
              value={local.bathrooms}
              onChange={set('bathrooms')}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">
              Superficie (m²)
            </label>
            <input
              type="number"
              min="1"
              value={local.total_area}
              onChange={set('total_area')}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">
              Bail min. (mois)
            </label>
            <input
              type="number"
              min="1"
              value={local.minimum_lease_months}
              onChange={set('minimum_lease_months')}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:border-indigo-500"
            />
          </div>
        </div>

        {/* COMMODITÉS */}
        <div className="mb-8">
          <label className="block text-xs font-semibold text-slate-600 mb-2 uppercase tracking-wide">
            Équipements & Commodités
          </label>
          <div className="border border-slate-200 rounded-2xl p-4 bg-slate-50/50">
            <AmenitiesPicker
              amenities={local.amenities}
              onChange={(updated) =>
                setLocal({ ...local, amenities: updated })
              }
            />
          </div>
        </div>

        {/* FOOTER */}
        <div className="flex flex-col md:flex-row gap-4 mt-10">
          <button
            type="button"
            onClick={() => dispatch(prevStep())}
            disabled={loading}
            className="flex-1 py-4 rounded-2xl border border-slate-200 text-slate-700 font-semibold hover:bg-slate-50 transition disabled:opacity-50"
          >
            ← Retour
          </button>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={loading}
            className="flex-1 py-4 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold shadow-lg shadow-indigo-200 hover:shadow-xl transition disabled:opacity-50"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-3">
                <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                {createdProperty?.id ? 'Mise à jour en cours...' : 'Création en cours...'}
              </span>
            ) : (
              createdProperty?.id ? 'Continuer vers les photos →' : 'Créer la location →'
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
