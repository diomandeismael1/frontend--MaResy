import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { CheckCircle2, Eye, LayoutDashboard, PlusCircle, Sparkles } from 'lucide-react';
import { resetRegistration } from '../../../features/properties/myPropertiesSlice';

export default function WizardDone() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { createdProperty, uploadedCount } = useSelector((s) => s.myProperties);

  const handleFinish = (path) => {
    dispatch(resetRegistration());
    navigate(path);
  };

  const propertyId = createdProperty?.id || createdProperty?.entity_id;
  const isRental = createdProperty?.listing_type === 'rental';
  const detailLink = isRental ? `/rentals/${propertyId}` : `/properties/${propertyId}`;

  return (
    <div className="bg-white rounded-3xl p-8 sm:p-12 border border-slate-200/80 shadow-xl text-center max-w-2xl mx-auto space-y-6 animate-fade-in">
      {/* Animation de succès */}
      <div className="w-24 h-24 bg-gradient-to-tr from-emerald-400 to-teal-500 rounded-full flex items-center justify-center mx-auto shadow-lg shadow-emerald-200">
        <CheckCircle2 className="w-14 h-14 text-white" />
      </div>

      <div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800 mb-2">
          <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
          Publication Réussie
        </span>
        <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight">
          Votre annonce est en ligne !
        </h2>
        <p className="text-slate-500 text-base mt-2">
          Félicitations, votre bien est maintenant visible auprès de milliers d'acquéreurs et locataires.
        </p>
      </div>

      {/* Résumé de création */}
      <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-5 text-left space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Titre de l'annonce
          </span>
          <span className="text-xs font-bold text-slate-700">
            {createdProperty?.title || 'Annonce Immobilière'}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Catégorie
          </span>
          <span className="text-xs font-bold text-rose-600">
            {createdProperty?.listing_type}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Photos associées
          </span>
          <span className="text-xs font-bold text-emerald-700">
            {uploadedCount > 0 ? `${uploadedCount} photo(s) téléversée(s)` : 'Aucune photo'}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Statut
          </span>
          <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            Actif & Disponible
          </span>
        </div>
      </div>

      {/* Actions */}
      <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
        {propertyId && (
          <button
            type="button"
            onClick={() => handleFinish(detailLink)}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-gradient-to-r from-rose-500 to-rose-600 hover:from-rose-600 hover:to-rose-700 text-white font-bold px-7 py-3.5 rounded-2xl shadow-lg shadow-rose-200 transition-all hover:scale-[1.02] cursor-pointer"
          >
            <Eye className="w-4 h-4" />
            <span>Voir mon annonce</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => handleFinish('/dashboard')}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold px-7 py-3.5 rounded-2xl transition-all cursor-pointer"
        >
          <LayoutDashboard className="w-4 h-4" />
          <span>Tableau de bord</span>
        </button>

        <button
          type="button"
          onClick={() => dispatch(resetRegistration())}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 border border-slate-300 hover:bg-slate-50 text-slate-700 font-bold px-6 py-3.5 rounded-2xl transition-all cursor-pointer"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Ajouter une autre annonce</span>
        </button>
      </div>
    </div>
  );
}
