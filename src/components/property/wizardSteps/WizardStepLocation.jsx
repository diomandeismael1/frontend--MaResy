import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { MapPin, Navigation, ArrowLeft, ArrowRight, AlertCircle, Sparkles } from 'lucide-react';
import LocationPicker from '../LocationPicker';
import {
  updateFormData,
  nextStep,
  prevStep,
} from '../../../features/properties/myPropertiesSlice';

const CITIES = [
  'Abidjan',
  'Yamoussoukro',
  'Bouaké',
  'San Pedro',
  'Grand-Bassam',
  'Bingerville',
  'Assinie',
  'Korhogo',
  'Daloa',
  'Man',
];

export default function WizardStepLocation() {
  const dispatch = useDispatch();
  const { formData } = useSelector((state) => state.myProperties);

  const [local, setLocal] = useState({
    title: formData.title || '',
    description: formData.description || '',
    country: formData.country || "Côte d'Ivoire",
    city: formData.city || 'Abidjan',
    locality: formData.locality || '',
    quarter: formData.quarter || '',
    address: formData.address || '',
    lat: formData.lat || 5.359952,
    lng: formData.lng || -4.008256,
  });

  const [errors, setErrors] = useState({});

  const handleChange = (field) => (e) => {
    setLocal((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: null }));
    }
  };

  const handleMapChange = ({ lat, lng }) => {
    setLocal((prev) => ({ ...prev, lat, lng }));
    if (errors.position) {
      setErrors((prev) => ({ ...prev, position: null }));
    }
  };

  const validate = () => {
    const errs = {};
    if (!local.title.trim()) {
      errs.title = "Le titre de l'annonce est obligatoire.";
    } else if (local.title.trim().length < 5) {
      errs.title = 'Le titre doit comporter au moins 5 caractères.';
    }

    if (!local.description.trim()) {
      errs.description = 'La description détaillée est requise.';
    } else if (local.description.trim().length < 15) {
      errs.description = 'La description doit comporter au moins 15 caractères.';
    }

    if (!local.city.trim()) {
      errs.city = 'Veuillez renseigner la ville.';
    }

    if (local.lat === null || local.lng === null) {
      errs.position = 'Veuillez positionner le bien sur la carte ci-dessous.';
    }

    return errs;
  };

  const handleNext = () => {
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      window.scrollTo({ top: 100, behavior: 'smooth' });
      return;
    }

    dispatch(updateFormData(local));
    dispatch(nextStep());
  };

  const handleBack = () => {
    dispatch(updateFormData(local));
    dispatch(prevStep());
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* En-tête */}
      <div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-600 border border-rose-100 mb-3">
          Étape 2 sur 5
        </span>
        <h2 className="text-2xl sm:text-3xl font-bold text-slate-800 tracking-tight">
          Informations générales & Localisation
        </h2>
        <p className="text-slate-500 text-sm sm:text-base mt-1.5">
          Donnez un titre percutant, décrivez le cadre et précisez l’emplacement exact sur la carte.
        </p>
      </div>

      {/* Titre & Description */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-6">
        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
            Titre de l’annonce *
          </label>
          <input
            type="text"
            value={local.title}
            onChange={handleChange('title')}
            placeholder="Ex : Superbe Villa Duplex 5 Pièces avec Piscine — Cocody Angré"
            className={`w-full px-4 py-3.5 rounded-2xl border text-sm transition-all focus:outline-none focus:ring-2 ${
              errors.title
                ? 'border-rose-400 bg-rose-50/30 focus:ring-rose-200 text-rose-900'
                : 'border-slate-200 focus:border-rose-500 focus:ring-rose-100'
            }`}
          />
          {errors.title && (
            <p className="text-rose-500 text-xs font-medium mt-1.5 flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5" />
              {errors.title}
            </p>
          )}
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
            Description détaillée *
          </label>
          <textarea
            rows={4}
            value={local.description}
            onChange={handleChange('description')}
            placeholder="Décrivez les atouts majeurs, l'accès, le cadre de vie, la proximité des commerces, des écoles ou des voies principales..."
            className={`w-full px-4 py-3.5 rounded-2xl border text-sm transition-all focus:outline-none focus:ring-2 ${
              errors.description
                ? 'border-rose-400 bg-rose-50/30 focus:ring-rose-200 text-rose-900'
                : 'border-slate-200 focus:border-rose-500 focus:ring-rose-100'
            }`}
          />
          {errors.description && (
            <p className="text-rose-500 text-xs font-medium mt-1.5 flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5" />
              {errors.description}
            </p>
          )}
        </div>
      </div>

      {/* Adresse et zone géographique */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-6">
        <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
          <MapPin className="w-5 h-5 text-rose-500" />
          Localisation administrative
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {/* Pays */}
          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">
              Pays
            </label>
            <input
              type="text"
              value={local.country}
              onChange={handleChange('country')}
              className="w-full px-4 py-3.5 rounded-2xl border border-slate-200 bg-slate-50 text-slate-700 text-sm focus:outline-none"
            />
          </div>

          {/* Ville */}
          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">
              Ville *
            </label>
            <input
              type="text"
              list="cities-list"
              value={local.city}
              onChange={handleChange('city')}
              placeholder="Ex : Abidjan"
              className={`w-full px-4 py-3.5 rounded-2xl border text-sm transition-all focus:outline-none focus:ring-2 ${
                errors.city
                  ? 'border-rose-400 bg-rose-50/30 focus:ring-rose-200'
                  : 'border-slate-200 focus:border-rose-500 focus:ring-rose-100'
              }`}
            />
            <datalist id="cities-list">
              {CITIES.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
            {errors.city && (
              <p className="text-rose-500 text-xs font-medium mt-1.5 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" />
                {errors.city}
              </p>
            )}
          </div>

          {/* Commune / Localité */}
          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">
              Commune / Localité
            </label>
            <input
              type="text"
              value={local.locality}
              onChange={handleChange('locality')}
              placeholder="Ex : Cocody, Marcory, Plateau..."
              className="w-full px-4 py-3.5 rounded-2xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-100 focus:border-rose-500"
            />
          </div>

          {/* Quartier */}
          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">
              Quartier / Secteur
            </label>
            <input
              type="text"
              value={local.quarter}
              onChange={handleChange('quarter')}
              placeholder="Ex : Angré 8ème Tranche, Zone 4..."
              className="w-full px-4 py-3.5 rounded-2xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-100 focus:border-rose-500"
            />
          </div>

          {/* Adresse / Repère */}
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">
              Adresse ou Repère d'accès
            </label>
            <input
              type="text"
              value={local.address}
              onChange={handleChange('address')}
              placeholder="Ex : Rue L14, à 200m du supermarché, non loin du rond-point"
              className="w-full px-4 py-3.5 rounded-2xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-100 focus:border-rose-500"
            />
          </div>
        </div>
      </div>

      {/* Carte interactive */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <Navigation className="w-5 h-5 text-rose-500" />
              Positionnement GPS précis sur la carte
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Cliquez directement sur la carte pour déposer l’épingle de localisation.
            </p>
          </div>

          <div className="text-xs font-medium px-3 py-1.5 rounded-xl bg-slate-100 text-slate-600">
            Lat : {Number(local.lat).toFixed(5)} | Lng : {Number(local.lng).toFixed(5)}
          </div>
        </div>

        {errors.position && (
          <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2 font-medium">
            <AlertCircle className="w-4 h-4 text-rose-500" />
            {errors.position}
          </div>
        )}

        <div className="rounded-2xl overflow-hidden border border-slate-200">
          <LocationPicker
            initialPosition={
              local.lat && local.lng ? { lat: local.lat, lng: local.lng } : null
            }
            onChange={handleMapChange}
          />
        </div>
      </div>

      {/* Boutons de navigation */}
      <div className="pt-4 flex items-center justify-between border-t border-slate-100">
        <button
          type="button"
          onClick={handleBack}
          className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl border border-slate-300 text-slate-700 font-bold hover:bg-slate-50 transition-all cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Précédent</span>
        </button>

        <button
          type="button"
          onClick={handleNext}
          className="inline-flex items-center gap-2 bg-gradient-to-r from-rose-500 to-rose-600 hover:from-rose-600 hover:to-rose-700 text-white font-bold px-8 py-3.5 rounded-2xl shadow-lg shadow-rose-200 transition-all hover:scale-[1.02] active:scale-95 cursor-pointer"
        >
          <span>Continuer vers les caractéristiques</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
