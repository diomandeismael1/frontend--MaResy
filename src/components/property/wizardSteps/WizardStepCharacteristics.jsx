import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  FileText,
  Layers,
  Sparkles,
  Droplets,
  Zap,
  Car,
  Check,
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Maximize2,
  Calendar,
  Hammer,
  Clock,
  Compass,
} from 'lucide-react';
import AmenitiesPicker from '../AmenitiesPicker';
import {
  updateFormData,
  nextStep,
  prevStep,
} from '../../../features/properties/myPropertiesSlice';

const HOUSE_DEED_TYPES = [
  { value: '', label: 'Veuillez choisir un document' },
  { value: 'ACD', label: 'ACD (Arrêté de Concession Définitive)' },
  { value: 'Titre Foncier', label: 'Titre Foncier (TF)' },
  { value: 'Extrait Topographique', label: 'Extrait Topographique' },
  { value: 'Attestation Villageoise', label: 'Attestation Villageoise' },
  {value: 'attestation de vente', label: 'attestation de vente' },
  { value: 'ACP', label: 'ACP (Arrêté de Concession Provisoire)' }
];

const LAND_DEED_TYPES = [
  { value: '', label: 'Veuillez choisir un document' },
  { value: 'ACD', label: 'ACD (Arrêté de Concession Définitive)' },
  { value: 'Titre Foncier', label: 'Titre Foncier (TF)' },
  { value: 'Attestation Villageoise', label: 'Attestation Villageoise' },
  { value: 'Extrait Topo', label: 'Extrait Topo' },
  {value: 'attestation de vente', label: 'attestation de vente'},
];

const PROPERTY_CONDITIONS = [
  { value: 'Neuf', label: 'Neuf' },
  { value: 'En construction', label: 'En construction' },
  { value: 'Seconde main', label: 'Seconde main' },
];

const TOPOGRAPHY_TYPES = [
  { value: 'Plat', label: 'Plat' },
  { value: 'En pente', label: 'En pente' },
  { value: 'Bas-fond', label: 'Bas-fond' },
];

const LAND_USAGES = [
  { value: 'Agricole', label: 'Agricole' },
  { value: 'Commercial', label: 'Commercial' },
  { value: 'Industriel', label: 'Industriel' },
  { value: 'Événementiel', label: 'Événementiel' },
  { value: 'Parking', label: 'Parking' },
  { value: 'Habitation', label: 'Habitation' },

];

const LEASE_DURATIONS = [
  { value: 'Bail habitation', label: 'Bail à usage habitation' },
  { value: 'Bail commercial', label: 'Bail commercial' },
  { value: 'Bail emphytéotique', label: 'Bail emphytéotique' },
  { value: 'Courte durée', label: 'Courte durée' },
];

export default function WizardStepCharacteristics() {
  const dispatch = useDispatch();
  const { formData } = useSelector((state) => state.myProperties);
  const listingType = formData.listing_type || 'residence';

  const isLand = listingType === 'sale_land' || listingType === 'rent_land';
  const isSaleHouse = listingType === 'sale_house';
  const isRental = listingType === 'rental';
  const isResidence = listingType === 'residence';

  const [local, setLocal] = useState({
    surface_area: formData.surface_area || '',
    land_surface_area: formData.land_surface_area || '',
    num_rooms: formData.num_rooms || (isLand ? 0 : 3),
    bedrooms: formData.bedrooms || (isLand ? 0 : 2),
    bathrooms: formData.bathrooms || (isLand ? 0 : 2),
    max_guests: formData.max_guests || 2,
    has_garage: formData.has_garage || false,
    year_built: formData.year_built || '',
    property_condition: formData.property_condition || 'Neuf',
    staggered_payment: formData.staggered_payment || false,
    title_deed_type: formData.title_deed_type,
    topography: formData.topography || 'Plat',
    land_usage: formData.land_usage || 'Commercial',
    lease_duration: formData.lease_duration || 'Bail commercial',
    is_serviced: formData.is_serviced || false,
    serviced_water: formData.serviced_water || false,
    serviced_electricity: formData.serviced_electricity || false,
    serviced_access_road: formData.serviced_access_road || false,
    amenities: formData.amenities || [],
  });

  const [errors, setErrors] = useState({});

  const handleChange = (field) => (e) => {
    const val = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setLocal((prev) => ({ ...prev, [field]: val }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: null }));
    }
  };

  const handleAmenitiesChange = (newAmenities) => {
    setLocal((prev) => ({ ...prev, amenities: newAmenities }));
  };

  const validate = () => {
    const errs = {};

    // 1. Validation Location Longue Durée (rental)
    if (isRental) {
      if (!local.surface_area || Number(local.surface_area) <= 0) {
        errs.surface_area = 'La surface habitable (m²) est obligatoire (> 0 m²).';
      }
      if (!local.num_rooms || Number(local.num_rooms) <= 0) {
        errs.num_rooms = 'Le nombre de pièces est obligatoire (min 1).';
      }
    }

    // 2. Validation Vente Maison (sale_house)
    else if (isSaleHouse) {
      if (!local.surface_area || Number(local.surface_area) <= 0) {
        errs.surface_area = 'La surface habitable (m²) est obligatoire (> 0 m²).';
      }
      if (!local.num_rooms || Number(local.num_rooms) <= 0) {
        errs.num_rooms = 'Le nombre de pièces est obligatoire (min 1).';
      }
      if (!local.title_deed_type) {
        errs.title_deed_type = 'Le type de document de propriété est obligatoire.';
      }
      if (!local.property_condition) {
        errs.property_condition = "L'état du bien est obligatoire.";
      }
    }

    // 3. Validation Terrain en Vente (sale_land)
    else if (listingType === 'sale_land') {
      if (!local.surface_area || Number(local.surface_area) <= 0) {
        errs.surface_area = 'La superficie totale (m²) est obligatoire (> 0 m²).';
      }
      if (!local.title_deed_type) {
        errs.title_deed_type = 'Le type de document foncier est obligatoire.';
      }
      if (!local.topography) {
        errs.topography = 'Le relief / topographie est obligatoire.';
      }
    }

    // 4. Validation Terrain en Location (rent_land)
    else if (listingType === 'rent_land') {
      if (!local.surface_area || Number(local.surface_area) <= 0) {
        errs.surface_area = 'La superficie totale (m²) est obligatoire (> 0 m²).';
      }
      if (!local.land_usage) {
        errs.land_usage = "L'usage autorisé est obligatoire.";
      }
      if (!local.lease_duration) {
        errs.lease_duration = 'La durée du bail est obligatoire.';
      }
    }

    // 5. Validation Résidence Meublée (residence)
    else if (isResidence) {
      if (!local.num_rooms || Number(local.num_rooms) <= 0) {
        errs.num_rooms = 'Le nombre de pièces est obligatoire (min 1).';
      }
      if (!local.max_guests || Number(local.max_guests) <= 0) {
        errs.max_guests = 'Capacité d’accueil requise (au moins 1 personne).';
      }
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

    // Synchronisation automatique de viabilisé si eau ou électricité cochée
    const isServicedResolved =
      local.is_serviced || local.serviced_water || local.serviced_electricity;

    dispatch(
      updateFormData({
        ...local,
        is_serviced: isServicedResolved,
        rooms: local.num_rooms,
      })
    );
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
          Étape 3 sur 5
        </span>
        <h2 className="text-2xl sm:text-3xl font-bold text-slate-800 tracking-tight">
          Caractéristiques & Spécificités du bien
        </h2>
        <p className="text-slate-500 text-sm sm:text-base mt-1.5">
          {isLand
            ? 'Précisez la superficie du terrain, les viabilisations et la nature juridique des documents.'
            : 'Indiquez les dimensions, les pièces, les équipements et les caractéristiques techniques.'}
        </p>
      </div>

      {/* CAS A & B : HABITATIONS (rental, sale_house, residence) */}
      {!isLand && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-6">
          <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <Maximize2 className="w-5 h-5 text-rose-500" />
            Surfaces & Pièces
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {/* Surface habitable */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Surface habitable (m²) *
              </label>
              <input
                type="number"
                min="1"
                value={local.surface_area}
                onChange={handleChange('surface_area')}
                placeholder="Ex : 120"
                className={`w-full px-4 py-3.5 rounded-2xl border text-sm transition-all focus:outline-none focus:ring-2 ${
                  errors.surface_area
                    ? 'border-rose-400 bg-rose-50/30 focus:ring-rose-200'
                    : 'border-slate-200 focus:border-rose-500 focus:ring-rose-100'
                }`}
              />
              {errors.surface_area && (
                <p className="text-rose-500 text-xs font-medium mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  {errors.surface_area}
                </p>
              )}
            </div>

            {/* Surface terrain pour vente maison */}
            {isSaleHouse && (
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Surface totale du terrain (m²)
                </label>
                <input
                  type="number"
                  min="1"
                  value={local.land_surface_area}
                  onChange={handleChange('land_surface_area')}
                  placeholder="Ex : 400"
                  className="w-full px-4 py-3.5 rounded-2xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-100 focus:border-rose-500"
                />
              </div>
            )}

            {/* Capacité pour résidence meublée */}
            {isResidence && (
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Capacité d’accueil (voyageurs) *
                </label>
                <input
                  type="number"
                  min="1"
                  value={local.max_guests}
                  onChange={handleChange('max_guests')}
                  placeholder="Ex : 2"
                  className={`w-full px-4 py-3.5 rounded-2xl border text-sm transition-all focus:outline-none focus:ring-2 ${
                    errors.max_guests
                      ? 'border-rose-400 bg-rose-50/30 focus:ring-rose-200'
                      : 'border-slate-200 focus:border-rose-500 focus:ring-rose-100'
                  }`}
                />
                {errors.max_guests && (
                  <p className="text-rose-500 text-xs font-medium mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    {errors.max_guests}
                  </p>
                )}
              </div>
            )}

            {/* Nombre de pièces */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Nombre de pièces *
              </label>
              <input
                type="number"
                min="1"
                value={local.num_rooms}
                onChange={handleChange('num_rooms')}
                placeholder="Ex : 4"
                className={`w-full px-4 py-3.5 rounded-2xl border text-sm transition-all focus:outline-none focus:ring-2 ${
                  errors.num_rooms
                    ? 'border-rose-400 bg-rose-50/30 focus:ring-rose-200'
                    : 'border-slate-200 focus:border-rose-500 focus:ring-rose-100'
                }`}
              />
              {errors.num_rooms && (
                <p className="text-rose-500 text-xs font-medium mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  {errors.num_rooms}
                </p>
              )}
            </div>

            {/* Chambres */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Chambres
              </label>
              <input
                type="number"
                min="0"
                value={local.bedrooms}
                onChange={handleChange('bedrooms')}
                placeholder="Ex : 3"
                className="w-full px-4 py-3.5 rounded-2xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-100 focus:border-rose-500"
              />
            </div>

            {/* Salles de bain */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Salles de bain / d’eau
              </label>
              <input
                type="number"
                min="1"
                value={local.bathrooms}
                onChange={handleChange('bathrooms')}
                placeholder="Ex : 2"
                className="w-full px-4 py-3.5 rounded-2xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-100 focus:border-rose-500"
              />
            </div>
          </div>
        </div>
      )}

      {/* CAS B : SPÉCIFICITÉS VENTE DE MAISON (sale_house) */}
      {isSaleHouse && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-6">
          <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <FileText className="w-5 h-5 text-emerald-600" />
            Titre juridique, état & modalités de vente
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {/* Titre de propriété */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Type de document de propriété *
              </label>
              <select
                value={local.title_deed_type}
                onChange={handleChange('title_deed_type')}
                className={`w-full px-4 py-3.5 rounded-2xl border text-sm focus:outline-none focus:ring-2 bg-white ${
                  errors.title_deed_type
                    ? 'border-rose-400 bg-rose-50/30 focus:ring-rose-200'
                    : 'border-slate-200 focus:ring-emerald-200 focus:border-emerald-500'
                }`}
              >
                {HOUSE_DEED_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
              {errors.title_deed_type && (
                <p className="text-rose-500 text-xs font-medium mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  {errors.title_deed_type}
                </p>
              )}
            </div>

            {/* État du bien */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                État du bien *
              </label>
              <select
                value={local.property_condition}
                onChange={handleChange('property_condition')}
                className={`w-full px-4 py-3.5 rounded-2xl border text-sm focus:outline-none focus:ring-2 bg-white ${
                  errors.property_condition
                    ? 'border-rose-400 bg-rose-50/30 focus:ring-rose-200'
                    : 'border-slate-200 focus:ring-emerald-200 focus:border-emerald-500'
                }`}
              >
                {PROPERTY_CONDITIONS.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
              {errors.property_condition && (
                <p className="text-rose-500 text-xs font-medium mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  {errors.property_condition}
                </p>
              )}
            </div>

            {/* Année de construction */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Année de construction
              </label>
              <input
                type="number"
                min="1950"
                max={new Date().getFullYear() + 2}
                value={local.year_built}
                onChange={handleChange('year_built')}
                placeholder={`Ex : ${new Date().getFullYear() - 1}`}
                className="w-full px-4 py-3.5 rounded-2xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-100 focus:border-emerald-500"
              />
            </div>

            {/* Paiement échelonné */}
            <div className="flex items-center justify-between p-4 rounded-2xl border border-slate-200 bg-slate-50">
              <div>
                <p className="text-sm font-bold text-slate-800">
                  Possibilité de paiement échelonné
                </p>
                <p className="text-xs text-slate-500">
                  Acceptez-vous un règlement en plusieurs tranches / échéancier ?
                </p>
              </div>
              <div className="inline-flex rounded-xl p-1 bg-slate-200 shrink-0">
                <button
                  type="button"
                  onClick={() => setLocal((prev) => ({ ...prev, staggered_payment: false }))}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                    !local.staggered_payment ? 'bg-white text-slate-800 shadow-xs' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Non
                </button>
                <button
                  type="button"
                  onClick={() => setLocal((prev) => ({ ...prev, staggered_payment: true }))}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                    local.staggered_payment ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Oui
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CAS C & D : TERRAINS (sale_land / rent_land) */}
      {isLand && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-6">
          <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <Compass className="w-5 h-5 text-amber-600" />
            Superficie & Spécificités du terrain
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {/* Superficie totale */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Superficie totale (m²) *
              </label>
              <input
                type="number"
                min="10"
                value={local.surface_area}
                onChange={handleChange('surface_area')}
                placeholder="Ex : 500"
                className={`w-full px-4 py-3.5 rounded-2xl border text-sm transition-all focus:outline-none focus:ring-2 ${
                  errors.surface_area
                    ? 'border-rose-400 bg-rose-50/30 focus:ring-rose-200'
                    : 'border-slate-200 focus:border-amber-500 focus:ring-amber-100'
                }`}
              />
              {errors.surface_area && (
                <p className="text-rose-500 text-xs font-medium mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  {errors.surface_area}
                </p>
              )}
            </div>

            {/* Document foncier (pour vente de terrain) */}
            {listingType === 'sale_land' && (
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Document / Titre foncier légal *
                </label>
                <select
                  value={local.title_deed_type}
                  onChange={handleChange('title_deed_type')}
                  className={`w-full px-4 py-3.5 rounded-2xl border text-sm focus:outline-none focus:ring-2 bg-white ${
                    errors.title_deed_type
                      ? 'border-rose-400 bg-rose-50/30 focus:ring-rose-200'
                      : 'border-slate-200 focus:ring-amber-200 focus:border-amber-500'
                  }`}
                >
                  {LAND_DEED_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
                {errors.title_deed_type && (
                  <p className="text-rose-500 text-xs font-medium mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    {errors.title_deed_type}
                  </p>
                )}
              </div>
            )}

            {/* Relief / Topographie (pour vente de terrain) */}
            {listingType === 'sale_land' && (
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Relief / Topographie *
                </label>
                <select
                  value={local.topography}
                  onChange={handleChange('topography')}
                  className={`w-full px-4 py-3.5 rounded-2xl border text-sm focus:outline-none focus:ring-2 bg-white ${
                    errors.topography
                      ? 'border-rose-400 bg-rose-50/30 focus:ring-rose-200'
                      : 'border-slate-200 focus:ring-amber-200 focus:border-amber-500'
                  }`}
                >
                  {TOPOGRAPHY_TYPES.map((top) => (
                    <option key={top.value} value={top.value}>
                      {top.label}
                    </option>
                  ))}
                </select>
                {errors.topography && (
                  <p className="text-rose-500 text-xs font-medium mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    {errors.topography}
                  </p>
                )}
              </div>
            )}

            {/* Usage autorisé (pour location de terrain) */}
            {listingType === 'rent_land' && (
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Usage autorisé *
                </label>
                <select
                  value={local.land_usage}
                  onChange={handleChange('land_usage')}
                  className={`w-full px-4 py-3.5 rounded-2xl border text-sm focus:outline-none focus:ring-2 bg-white ${
                    errors.land_usage
                      ? 'border-rose-400 bg-rose-50/30 focus:ring-rose-200'
                      : 'border-slate-200 focus:ring-teal-200 focus:border-teal-500'
                  }`}
                >
                  {LAND_USAGES.map((u) => (
                    <option key={u.value} value={u.value}>
                      {u.label}
                    </option>
                  ))}
                </select>
                {errors.land_usage && (
                  <p className="text-rose-500 text-xs font-medium mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    {errors.land_usage}
                  </p>
                )}
              </div>
            )}

            {/* Durée du bail (pour location de terrain) */}
            {listingType === 'rent_land' && (
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Type / Durée du bail *
                </label>
                <select
                  value={local.lease_duration}
                  onChange={handleChange('lease_duration')}
                  className={`w-full px-4 py-3.5 rounded-2xl border text-sm focus:outline-none focus:ring-2 bg-white ${
                    errors.lease_duration
                      ? 'border-rose-400 bg-rose-50/30 focus:ring-rose-200'
                      : 'border-slate-200 focus:ring-teal-200 focus:border-teal-500'
                  }`}
                >
                  {LEASE_DURATIONS.map((b) => (
                    <option key={b.value} value={b.value}>
                      {b.label}
                    </option>
                  ))}
                </select>
                {errors.lease_duration && (
                  <p className="text-rose-500 text-xs font-medium mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    {errors.lease_duration}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Cases à cocher Viabilisation & Aménagements */}
          <div className="pt-4 border-t border-slate-100">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">
              Viabilisation & Réseaux disponibles
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              {/* Eau */}
              <label
                className={`flex items-center gap-3 p-4 rounded-2xl border cursor-pointer transition-all ${
                  local.serviced_water
                    ? 'border-blue-500 bg-blue-50 text-blue-900 font-semibold'
                    : 'border-slate-200 hover:border-slate-300 text-slate-700 bg-white'
                }`}
              >
                <input
                  type="checkbox"
                  checked={local.serviced_water}
                  onChange={handleChange('serviced_water')}
                  className="w-4 h-4 text-blue-600 rounded"
                />
                <Droplets className="w-5 h-5 text-blue-500" />
                <span className="text-xs sm:text-sm">Raccordé Eau (SODECI)</span>
              </label>

              {/* Électricité */}
              <label
                className={`flex items-center gap-3 p-4 rounded-2xl border cursor-pointer transition-all ${
                  local.serviced_electricity
                    ? 'border-amber-500 bg-amber-50 text-amber-900 font-semibold'
                    : 'border-slate-200 hover:border-slate-300 text-slate-700 bg-white'
                }`}
              >
                <input
                  type="checkbox"
                  checked={local.serviced_electricity}
                  onChange={handleChange('serviced_electricity')}
                  className="w-4 h-4 text-amber-600 rounded"
                />
                <Zap className="w-5 h-5 text-amber-500" />
                <span className="text-xs sm:text-sm">Raccordé Électricité (CIE)</span>
              </label>

              {/* Voie d'accès */}
              <label
                className={`flex items-center gap-3 p-4 rounded-2xl border cursor-pointer transition-all ${
                  local.serviced_access_road
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-900 font-semibold'
                    : 'border-slate-200 hover:border-slate-300 text-slate-700 bg-white'
                }`}
              >
                <input
                  type="checkbox"
                  checked={local.serviced_access_road}
                  onChange={handleChange('serviced_access_road')}
                  className="w-4 h-4 text-emerald-600 rounded"
                />
                <Car className="w-5 h-5 text-emerald-500" />
                <span className="text-xs sm:text-sm">Voie d’accès carrossable</span>
              </label>
            </div>
          </div>
        </div>
      )}

      {/* ÉQUIPEMENTS & COMMODITÉS (pour habitations) */}
      {!isLand && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-6">
          <div>
            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-rose-500" />
              Équipements & Prestations
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Sélectionnez les commodités qui valorisent votre bien auprès des acquéreurs ou locataires.
            </p>
          </div>

          {/* Sélection rapide des équipements phares demandés */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2.5">
              Équipements phares (Garage, Piscine, Balcon, Climatisation...)
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { key: 'garage', label: 'Garage', icon: '🚗', field: 'has_garage' },
                { key: 'piscine', label: 'Piscine', icon: '🏊' },
                { key: 'balcon', label: 'Balcon', icon: '🪴' },
                { key: 'clim', label: 'Climatisation', icon: '❄️' },
                { key: 'jardin', label: 'Jardin', icon: '🌿' },
                { key: 'gardien', label: 'Gardien / Sécurité', icon: '💂' },
                { key: 'wifi', label: 'Wi-Fi Fibre', icon: '📶' },
                { key: 'cuisine', label: 'Cuisine équipée', icon: '🍳' },
              ].map((item) => {
                const isChecked = item.field
                  ? Boolean(local[item.field])
                  : local.amenities.some((a) => a.label === item.label);

                const handleToggle = () => {
                  if (item.field) {
                    const nextVal = !local[item.field];
                    setLocal((prev) => ({
                      ...prev,
                      [item.field]: nextVal,
                      amenities: nextVal
                        ? [...prev.amenities.filter((a) => a.label !== item.label), { label: item.label, icon: item.icon }]
                        : prev.amenities.filter((a) => a.label !== item.label),
                    }));
                  } else {
                    const exists = local.amenities.some((a) => a.label === item.label);
                    setLocal((prev) => ({
                      ...prev,
                      amenities: exists
                        ? prev.amenities.filter((a) => a.label !== item.label)
                        : [...prev.amenities, { label: item.label, icon: item.icon }],
                    }));
                  }
                };

                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={handleToggle}
                    className={`flex items-center gap-2.5 p-3 rounded-2xl border text-xs font-bold transition-all text-left cursor-pointer ${
                      isChecked
                        ? 'bg-rose-50 border-rose-500 text-rose-800 shadow-xs ring-1 ring-rose-200'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-100/70'
                    }`}
                  >
                    <span className="text-base">{item.icon}</span>
                    <span className="flex-1 truncate">{item.label}</span>
                    <span
                      className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] ${
                        isChecked ? 'bg-rose-500 text-white' : 'border border-slate-300'
                      }`}
                    >
                      {isChecked ? '✓' : ''}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Autres équipements détaillés
            </label>
            <AmenitiesPicker
              amenities={local.amenities}
              onChange={handleAmenitiesChange}
            />
          </div>
        </div>
      )}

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
          <span>Continuer vers le prix & modalités</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
