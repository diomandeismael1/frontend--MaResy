//scr/components/rental_property/steps/StepMonthlyLocation.jsx

import LocationPicker from '../../../components/property/LocationPicker'
import {useState} from 'react' ;
import { useDispatch, useSelector } from 'react-redux';
import { MapPin } from 'lucide-react';
import { nextStep, prevStep, goToStep, updateFormData} from '../../../features/properties/myRentalPropertiesSlice'

export default function StepMonthlyLocation(){
    const dispatch =  useDispatch()
    const {formData} = useSelector((state)=> state.myRentalProperties)


    const [local, setLocal]= useState({
        country : formData.country || 'côte d\'Ivoire', 
        city:    formData.city    || '',
        address: formData.address || '',
        locality : formData.locality || '',
        quarter : formData.quarter || '',
        lat:     formData.lat    || null,
        lng:     formData.lng    || null,
    });

    const [errors, setErrors] = useState({})

    const set = (f) => (e) => {
    setLocal({ ...local, [f]: e.target.value });
    if (errors[f]) setErrors({ ...errors, [f]: null });
    };

    const handleMapClick = ({ lat, lng }) => {
    setLocal((prev) => ({ ...prev, lat, lng }));
    if (errors.position) setErrors({ ...errors, position: null });
    };

    const validate = () => {
    const e = {};
    if (!local.city.trim()) e.city     = 'La ville est requise';
    if (!local.lat)         e.position = 'Cliquez sur la carte pour placer le logement';
    return e;
    };

    const handleNext = () => {
        const errs = validate();
        if (Object.keys(errs).length) { setErrors(errs); return; }
        dispatch(updateFormData(local));
        dispatch(nextStep());
      };

      return (
  <div className="bg-white/80 backdrop-blur-xl border border-white/50 shadow-xl rounded-3xl p-6 space-y-5">
    <div>
      <h2 className="text-xl font-bold text-slate-800 mb-1">Localisation</h2>
      <p className="text-slate-500 text-sm">Indiquez où se trouve votre logement.</p>
    </div>

    {/* Ville + Adresse */}
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div>
        <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">
          Ville *
        </label>
        <input
          className={`w-full border rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300
            ${errors.city ? 'border-red-400 ring-1 ring-red-200' : 'border-slate-200 focus:border-indigo-500'}`}
          placeholder="Ex : Abidjan"
          value={local.city}
          onChange={set('city')}
        />
        {errors.city && <p className="text-red-500 text-xs mt-1">{errors.city}</p>}
      </div>

      {/* Localité */}
      <div>
        <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">
          Commune/localité
          <span className="text-slate-400 font-normal normal-case ml-1">(optionnel)</span>
        </label>
        <input
          className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-indigo-500 transition-all"
          placeholder="Ex : Cocody, Yopougon, Plateau…"
          value={local.locality}
          onChange={set('locality')}
        />
        <p className="text-slate-400 text-xs mt-1">
          Commune ou arrondissement
        </p>
      </div>

      {/* ── Quartier ── */}
      <div>
        <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">
          Quartier
          <span className="text-slate-400 font-normal normal-case ml-1">(optionnel)</span>
        </label>
        <input
          className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-indigo-500 transition-all"
          placeholder="Ex : Riviera 3, Angré, Zone 4…"
          value={local.quarter}
          onChange={set('quarter')}
        />
        <p className="text-slate-400 text-xs mt-1">
          Quartier précis — visible par les locataires pour se repérer
        </p>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">
          Adresse <span className="text-slate-300 font-normal normal-case">(optionnel)</span>
        </label>
        <input
          className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-indigo-500 transition-all"
          placeholder="Ex : 12 rue des Palmiers, Cocody"
          value={local.address}
          onChange={set('address')}
        />
      </div>
    </div>

    {/* Carte */}
    <div>
      <label className="block text-xs font-semibold text-slate-600 mb-2 uppercase tracking-wide">
        Position sur la carte *
      </label>
      <LocationPicker
        onChange={handleMapClick}
        initialPosition={local.lat ? { lat: local.lat, lng: local.lng } : null}
      />
      {errors.position && (
        <p className="text-red-500 text-xs mt-1">{errors.position}</p>
      )}
    </div>

    {/* Résumé de localisation sous la carte */}
    {(local.city || local.locality || local.quarter) && (
      <div className="mt-3 flex items-center gap-2 text-sm text-slate-600 bg-indigo-50/50 border border-indigo-100 rounded-xl px-4 py-2.5">
        <MapPin className="w-4 h-4 text-indigo-600 shrink-0" />
        <span>
          {[local.quarter, local.locality, local.city]
            .filter(Boolean)
            .join(', ')}
        </span>
        {local.lat && (
          <span className="ml-auto text-xs text-indigo-400 font-mono">
            {local.lat.toFixed(4)}, {local.lng.toFixed(4)}
          </span>
        )}
      </div>
    )}

    {/* Bouton suivant */}
    <button
      onClick={handleNext}
      className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold text-sm shadow-md shadow-indigo-200 hover:shadow-lg transition-all"
    >
      Continuer — Détails du logement →
    </button>
  </div>
);
}