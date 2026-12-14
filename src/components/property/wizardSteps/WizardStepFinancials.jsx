import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Banknote,
  Coins,
  Calculator,
  ShieldCheck,
  ArrowLeft,
  ArrowRight,
  AlertCircle,
  HelpCircle,
  CheckCircle,
} from 'lucide-react';
import {
  updateFormData,
  nextStep,
  prevStep,
} from '../../../features/properties/myPropertiesSlice';

export default function WizardStepFinancials() {
  const dispatch = useDispatch();
  const { formData } = useSelector((state) => state.myProperties);
  const listingType = formData.listing_type || 'residence';

  const isRental = listingType === 'rental';
  const isSaleHouse = listingType === 'sale_house';
  const isSaleLand = listingType === 'sale_land';
  const isRentLand = listingType === 'rent_land';
  const isResidence = listingType === 'residence';

  const [local, setLocal] = useState({
    price: formData.price || formData.price_per_night || formData.monthly_rent || '',
    price_per_night: formData.price_per_night || formData.price || '',
    monthly_rent: formData.monthly_rent || formData.price || '',
    rent_period: formData.rent_period || 'monthly',
    caution_months: formData.caution_months ?? 2,
    advance_months: formData.advance_months ?? 2,
    agency_fee: formData.agency_fee || formData.agency_fees || '',
    price_per_sqm:
      formData.surface_area && formData.price
        ? Math.round(Number(formData.price) / Number(formData.surface_area))
        : '',
  });

  const [errors, setErrors] = useState({});

  // Formattage des nombres en FCFA
  const formatFCFA = (val) => {
    if (!val || isNaN(val)) return '0 FCFA';
    return Number(val).toLocaleString('fr-FR') + ' FCFA';
  };

  const handlePriceChange = (e) => {
    const val = e.target.value;
    const numVal = parseFloat(val);

    const updated = {
      price: val,
      monthly_rent: isRental || isRentLand ? val : local.monthly_rent,
      price_per_night: isResidence ? val : local.price_per_night,
    };

    if (formData.surface_area && numVal > 0) {
      updated.price_per_sqm = Math.round(numVal / Number(formData.surface_area));
    }

    setLocal((prev) => ({ ...prev, ...updated }));
    if (errors.price) setErrors((prev) => ({ ...prev, price: null }));
  };

  const handleSqmPriceChange = (e) => {
    const val = e.target.value;
    const numSqm = parseFloat(val);

    const updated = { price_per_sqm: val };
    if (formData.surface_area && numSqm > 0) {
      const calcPrice = Math.round(numSqm * Number(formData.surface_area));
      updated.price = calcPrice;
      updated.monthly_rent = isRental || isRentLand ? calcPrice : local.monthly_rent;
      updated.price_per_night = isResidence ? calcPrice : local.price_per_night;
    }

    setLocal((prev) => ({ ...prev, ...updated }));
    if (errors.price) setErrors((prev) => ({ ...prev, price: null }));
  };

  const handleChange = (field) => (e) => {
    setLocal((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: null }));
    }
  };

  const validate = () => {
    const errs = {};
    const effectivePrice = isResidence ? local.price_per_night : local.price;

    if (!effectivePrice || Number(effectivePrice) <= 0) {
      errs.price = 'Veuillez saisir un montant financier valide (> 0 FCFA).';
    }

    if (isRental) {
      if (!local.caution_months || Number(local.caution_months) <= 0) {
        errs.caution_months = 'Le nombre de mois de caution est requis.';
      }
      if (!local.advance_months || Number(local.advance_months) <= 0) {
        errs.advance_months = "Le nombre de mois d'avance est requis.";
      }
    }

    return errs;
  };

  const handleNext = () => {
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    const priceNum = parseFloat(local.price || local.price_per_night || 0);

    dispatch(
      updateFormData({
        ...local,
        price: priceNum,
        price_per_night: isResidence ? priceNum : 0,
        monthly_rent:
          isRental || (isRentLand && local.rent_period === 'monthly')
            ? priceNum
            : isRentLand && local.rent_period === 'yearly'
            ? Math.round(priceNum / 12)
            : local.monthly_rent
            ? parseFloat(local.monthly_rent)
            : null,
        rent_period: local.rent_period || 'monthly',
        caution_months: isRental ? parseInt(local.caution_months, 10) : null,
        advance_months: isRental ? parseInt(local.advance_months, 10) : null,
        agency_fee: isRental && local.agency_fee ? parseFloat(local.agency_fee) : null,
        agency_fees: isRental && local.agency_fee ? parseFloat(local.agency_fee) : null,
      })
    );
    dispatch(nextStep());
  };

  const handleBack = () => {
    dispatch(updateFormData(local));
    dispatch(prevStep());
  };

  // Calculs pour la simulation Location Longue Durée
  const rentVal = parseFloat(local.price || 0);
  const cautionCount = parseInt(local.caution_months || 0, 10);
  const advanceCount = parseInt(local.advance_months || 0, 10);
  const cautionTotal = rentVal * cautionCount;
  const advanceTotal = rentVal * advanceCount;
  const agencyTotal = parseFloat(local.agency_fee || 0);
  const entryTotal = cautionTotal + advanceTotal + agencyTotal;

  return (
    <div className="space-y-8 animate-fade-in">
      {/* En-tête */}
      <div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-600 border border-rose-100 mb-3">
          Étape 4 sur 5
        </span>
        <h2 className="text-2xl sm:text-3xl font-bold text-slate-800 tracking-tight">
          Prix & Modalités Financières
        </h2>
        <p className="text-slate-500 text-sm sm:text-base mt-1.5">
          Fixez le prix ou le loyer et définissez les conditions financières associées à votre annonce.
        </p>
      </div>

      {/* CAS 1 : LOCATION LONGUE DURÉE (rental) */}
      {isRental && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-6">
            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <Banknote className="w-5 h-5 text-indigo-600" />
              Loyer mensuel & Conditions d’entrée
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {/* Loyer mensuel */}
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Loyer mensuel (FCFA) *
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min="1000"
                    value={local.price}
                    onChange={handlePriceChange}
                    placeholder="Ex : 250000"
                    className={`w-full pl-4 pr-16 py-3.5 rounded-2xl border text-base font-semibold transition-all focus:outline-none focus:ring-2 ${
                      errors.price
                        ? 'border-rose-400 bg-rose-50/30 focus:ring-rose-200 text-rose-900'
                        : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-100'
                    }`}
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                    FCFA / mois
                  </span>
                </div>
                {errors.price && (
                  <p className="text-rose-500 text-xs font-medium mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    {errors.price}
                  </p>
                )}
              </div>

              {/* Mois de caution */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Nombre de mois de caution
                </label>
                <select
                  value={local.caution_months}
                  onChange={handleChange('caution_months')}
                  className="w-full px-4 py-3.5 rounded-2xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 bg-white"
                >
                  <option value={1}>1 mois de caution</option>
                  <option value={2}>2 mois de caution (conforme à la loi)</option>
                  <option value={3}>3 mois de caution</option>
                  <option value={4}>4 mois de caution</option>
                </select>
              </div>

              {/* Mois d'avance */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Nombre de mois d'avance de loyer
                </label>
                <select
                  value={local.advance_months}
                  onChange={handleChange('advance_months')}
                  className="w-full px-4 py-3.5 rounded-2xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 bg-white"
                >
                  <option value={1}>1 mois d'avance</option>
                  <option value={2}>2 mois d'avance (conforme à la loi)</option>
                  <option value={3}>3 mois d'avance</option>
                  <option value={6}>6 mois d'avance</option>
                </select>
              </div>

              {/* Frais d'agence / Honoraires */}
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Frais d'agence ou d'intermédiaire (FCFA)
                  <span className="text-slate-400 font-normal ml-1">(optionnel)</span>
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min="0"
                    value={local.agency_fee}
                    onChange={handleChange('agency_fee')}
                    placeholder={`Ex : ${rentVal || 100000} (généralement 1 mois de loyer)`}
                    className="w-full pl-4 pr-16 py-3.5 rounded-2xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                    FCFA
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Simulateur Récapitulatif Total Entrée */}
          <div className="bg-gradient-to-br from-indigo-900 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 text-indigo-300">
                <Calculator className="w-5 h-5" />
                <span className="text-xs font-bold uppercase tracking-wider">
                  Simulation des conditions d'entrée locataire
                </span>
              </div>
              <span className="text-xs px-2.5 py-1 rounded-full bg-indigo-800/80 text-indigo-200 font-semibold border border-indigo-700">
                Cadre réglementaire CI
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 border-y border-white/10 text-left">
              <div>
                <p className="text-xs text-indigo-300">Loyer mensuel</p>
                <p className="text-base font-bold mt-1 text-white">{formatFCFA(rentVal)}</p>
              </div>
              <div>
                <p className="text-xs text-indigo-300">Caution ({cautionCount} mois)</p>
                <p className="text-base font-bold mt-1 text-white">{formatFCFA(cautionTotal)}</p>
              </div>
              <div>
                <p className="text-xs text-indigo-300">Avance ({advanceCount} mois)</p>
                <p className="text-base font-bold mt-1 text-white">{formatFCFA(advanceTotal)}</p>
              </div>
              <div>
                <p className="text-xs text-indigo-300">Frais d'agence</p>
                <p className="text-base font-bold mt-1 text-white">{formatFCFA(agencyTotal)}</p>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between flex-wrap gap-2">
              <span className="text-sm font-medium text-indigo-200">
                Total à décaisser à l’entrée :
              </span>
              <span className="text-2xl sm:text-3xl font-extrabold text-emerald-400">
                {formatFCFA(entryTotal)}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* CAS 2 : VENTE DE MAISON / VILLA (sale_house) */}
      {isSaleHouse && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-6">
          <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <Coins className="w-5 h-5 text-emerald-600" />
            Prix de vente de la maison / villa
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Prix total de vente (FCFA) *
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="1000000"
                  value={local.price}
                  onChange={handlePriceChange}
                  placeholder="Ex : 85000000"
                  className={`w-full pl-4 pr-16 py-3.5 rounded-2xl border text-lg font-bold text-slate-800 transition-all focus:outline-none focus:ring-2 ${
                    errors.price
                      ? 'border-rose-400 bg-rose-50/30 focus:ring-rose-200 text-rose-900'
                      : 'border-slate-200 focus:border-emerald-500 focus:ring-emerald-100'
                  }`}
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                  FCFA
                </span>
              </div>
              {errors.price && (
                <p className="text-rose-500 text-xs font-medium mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  {errors.price}
                </p>
              )}
            </div>

            {/* Calcul prix/m² si surface disponible */}
            {formData.surface_area && Number(formData.surface_area) > 0 && (
              <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 text-emerald-900">
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
                  Prix au m² habitable indicatif
                </p>
                <p className="text-xl font-bold mt-1 text-emerald-950">
                  {formatFCFA(local.price_per_sqm)} / m²
                </p>
                <p className="text-xs text-emerald-700 mt-1">
                  Calculé sur la base de {formData.surface_area} m² habitables.
                </p>
              </div>
            )}

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-slate-700">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Sécurité juridique
              </p>
              <p className="text-xs mt-1 leading-relaxed">
                Toutes les transactions de vente sur IMOYA sont conclues obligatoirement par devant notaire avec vérification préalable du livre foncier.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* CAS 3 : VENTE DE TERRAIN (sale_land) */}
      {isSaleLand && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-6">
          <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <Coins className="w-5 h-5 text-amber-600" />
            Prix du terrain en vente
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {/* Prix total */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Prix total du terrain (FCFA) *
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="500000"
                  value={local.price}
                  onChange={handlePriceChange}
                  placeholder="Ex : 25000000"
                  className={`w-full pl-4 pr-16 py-3.5 rounded-2xl border text-base font-bold transition-all focus:outline-none focus:ring-2 ${
                    errors.price
                      ? 'border-rose-400 bg-rose-50/30 focus:ring-rose-200 text-rose-900'
                      : 'border-slate-200 focus:border-amber-500 focus:ring-amber-100'
                  }`}
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                  FCFA
                </span>
              </div>
              {errors.price && (
                <p className="text-rose-500 text-xs font-medium mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  {errors.price}
                </p>
              )}
            </div>

            {/* Prix au m² */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Ou Prix au m² (FCFA / m²)
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="1000"
                  value={local.price_per_sqm}
                  onChange={handleSqmPriceChange}
                  placeholder="Ex : 50000"
                  className="w-full pl-4 pr-20 py-3.5 rounded-2xl border border-slate-200 text-base font-bold focus:outline-none focus:ring-2 focus:ring-amber-100 focus:border-amber-500"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                  FCFA / m²
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                La mise à jour du prix au m² recalcule automatiquement le prix global selon les {formData.surface_area || 0} m².
              </p>
            </div>
          </div>
        </div>
      )}

      {/* CAS 4 : TERRAIN EN LOCATION (rent_land) */}
      {isRentLand && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-6">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <Banknote className="w-5 h-5 text-teal-600" />
              Loyer du terrain (Bail commercial / agricole)
            </h3>

            {/* Périodicité du loyer */}
            <div className="inline-flex rounded-xl p-1 bg-slate-100 border border-slate-200 shrink-0">
              <button
                type="button"
                onClick={() => setLocal((prev) => ({ ...prev, rent_period: 'monthly' }))}
                className={`px-3 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  local.rent_period !== 'yearly'
                    ? 'bg-teal-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Loyer mensuel
              </button>
              <button
                type="button"
                onClick={() => setLocal((prev) => ({ ...prev, rent_period: 'yearly' }))}
                className={`px-3 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  local.rent_period === 'yearly'
                    ? 'bg-teal-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Loyer annuel
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Montant du loyer {local.rent_period === 'yearly' ? 'annuel' : 'mensuel'} (FCFA) *
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="10000"
                  value={local.price}
                  onChange={handlePriceChange}
                  placeholder={local.rent_period === 'yearly' ? "Ex : 6000000" : "Ex : 500000"}
                  className={`w-full pl-4 pr-24 py-3.5 rounded-2xl border text-base font-bold transition-all focus:outline-none focus:ring-2 ${
                    errors.price
                      ? 'border-rose-400 bg-rose-50/30 focus:ring-rose-200 text-rose-900'
                      : 'border-slate-200 focus:border-teal-500 focus:ring-teal-100'
                  }`}
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                  {local.rent_period === 'yearly' ? 'FCFA / an' : 'FCFA / mois'}
                </span>
              </div>
              {errors.price && (
                <p className="text-rose-500 text-xs font-medium mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  {errors.price}
                </p>
              )}
            </div>

            {/* Équivalence calculée */}
            {local.price && Number(local.price) > 0 && (
              <div className="p-4 rounded-2xl bg-teal-50 border border-teal-200 text-teal-900">
                <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
                  Équivalence calculée
                </p>
                <p className="text-base font-bold mt-1 text-teal-950">
                  {local.rent_period === 'yearly'
                    ? `Soit ~ ${formatFCFA(Math.round(Number(local.price) / 12))} / mois`
                    : `Soit ~ ${formatFCFA(Number(local.price) * 12)} / an`}
                </p>
              </div>
            )}

            {/* Rappel superficie */}
            {formData.surface_area && Number(formData.surface_area) > 0 && (
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-slate-700">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Superficie du terrain
                </p>
                <p className="text-base font-bold mt-1 text-slate-900">
                  {formData.surface_area} m²
                  {local.price && Number(local.price) > 0 && (
                    <span className="text-xs font-normal text-slate-500 ml-2">
                      (~ {formatFCFA(Math.round(Number(local.price) / Number(formData.surface_area)))} / m²)
                    </span>
                  )}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* CAS 5 : RÉSIDENCE MEUBLÉE (residence) */}
      {isResidence && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-6">
          <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <Coins className="w-5 h-5 text-rose-500" />
            Tarification courte durée (nuitée)
          </h3>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Prix par nuitée (FCFA) *
            </label>
            <div className="relative max-w-md">
              <input
                type="number"
                min="5000"
                value={local.price_per_night}
                onChange={handlePriceChange}
                placeholder="Ex : 45000"
                className={`w-full pl-4 pr-20 py-3.5 rounded-2xl border text-lg font-bold text-slate-800 transition-all focus:outline-none focus:ring-2 ${
                  errors.price
                    ? 'border-rose-400 bg-rose-50/30 focus:ring-rose-200 text-rose-900'
                    : 'border-slate-200 focus:border-rose-500 focus:ring-rose-100'
                }`}
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                FCFA / nuit
              </span>
            </div>
            {errors.price && (
              <p className="text-rose-500 text-xs font-medium mt-1 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" />
                {errors.price}
              </p>
            )}
          </div>

          {/* Estimations indicatives */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <p className="text-xs text-slate-500 font-semibold">Tarif estimé pour 1 semaine (7 nuits)</p>
              <p className="text-lg font-bold text-slate-800 mt-1">
                {formatFCFA(parseFloat(local.price_per_night || 0) * 7)}
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <p className="text-xs text-slate-500 font-semibold">Tarif estimé pour 1 mois (30 nuits)</p>
              <p className="text-lg font-bold text-slate-800 mt-1">
                {formatFCFA(parseFloat(local.price_per_night || 0) * 30)}
              </p>
            </div>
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
          <span>Continuer vers photos & validation</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
