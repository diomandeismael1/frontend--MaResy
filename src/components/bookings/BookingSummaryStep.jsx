// src/components/bookings/BookingSummaryStep.jsx
import React from 'react';
import { Home, MapPin, Calendar, User, AlertTriangle } from 'lucide-react';

const formatDateFR = (dateStr) => {
  if (!dateStr) return 'N/A';
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString('fr-FR', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return dateStr;
  }
};

const BookingSummaryStep = ({
  property,
  checkIn,
  checkOut,
  nights,
  pricePerNight,
  totalPrice,
  user,
  onBack,
  onProceedToConfirm,
  backendError,
}) => {
  const clientFullName =
    [user?.first_name, user?.last_name].filter(Boolean).join(' ') ||
    user?.name ||
    'Voyageur';

  const propertyCover =
    Array.isArray(property?.images) && property.images.length > 0
      ? property.images[0]
      : property?.image_url || null;

  return (
    <div className="space-y-6 animate-fade-in text-slate-800">
      {/* 1. CARTE DU LOGEMENT & HÔTE */}
      <div className="bg-slate-50 border border-slate-200/90 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row gap-4 items-start sm:items-center">
        {propertyCover ? (
          <img
            src={propertyCover}
            alt={property?.title || 'Logement'}
            className="w-full sm:w-24 h-24 sm:h-24 object-cover rounded-xl border border-slate-200 shadow-sm"
          />
        ) : (
          <div className="w-full sm:w-24 h-24 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-500">
            <Home className="w-8 h-8" />
          </div>
        )}
        <div className="flex-1 min-w-0 space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded-md text-[10px] font-bold tracking-wider uppercase bg-indigo-100 text-indigo-700">
              Résidence
            </span>
            {property?.city && (
              <span className="text-xs text-slate-500 font-medium truncate inline-flex items-center gap-1">
                <MapPin className="w-3 h-3" />
                <span>
                  {property.city}
                  {property.quarter ? `, ${property.quarter}` : ''}
                </span>
              </span>
            )}
          </div>
          <h4 className="font-extrabold text-slate-900 text-base sm:text-lg leading-tight truncate">
            {property?.title || 'Résidence de vacances'}
          </h4>
          <p className="text-xs text-slate-500 font-medium">
            Hôte :{' '}
            <span className="text-slate-700 font-semibold">
              {property?.host_name ||
                property?.host?.first_name ||
                'Hôte certifié'}
            </span>
          </p>
        </div>
      </div>

      {/* 2. DÉTAILS DU SÉJOUR & COORDONNÉES */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Dates du séjour */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3 shadow-xs">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
            <Calendar className="w-4 h-4 text-slate-500" />
            <h5 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Dates du séjour
            </h5>
          </div>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between items-baseline">
              <span className="text-slate-500">Arrivée :</span>
              <span className="font-bold text-slate-800">{formatDateFR(checkIn)}</span>
            </div>
            <div className="flex justify-between items-baseline">
              <span className="text-slate-500">Départ :</span>
              <span className="font-bold text-slate-800">{formatDateFR(checkOut)}</span>
            </div>
            <div className="flex justify-between items-baseline pt-2 border-t border-slate-100">
              <span className="text-slate-500 font-medium">Nombre de nuits :</span>
              <span className="font-extrabold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md">
                {nights} nuit{nights > 1 ? 's' : ''}
              </span>
            </div>
          </div>
        </div>

        {/* Coordonnées du voyageur */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3 shadow-xs">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
            <User className="w-4 h-4 text-slate-500" />
            <h5 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Voyageur / Locataire
            </h5>
          </div>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between items-baseline truncate">
              <span className="text-slate-500">Nom complet :</span>
              <span className="font-bold text-slate-800 truncate ml-2">
                {clientFullName}
              </span>
            </div>
            <div className="flex justify-between items-baseline truncate">
              <span className="text-slate-500">Email :</span>
              <span className="font-medium text-slate-700 truncate ml-2">
                {user?.email || 'Non renseigné'}
              </span>
            </div>
            <div className="flex justify-between items-baseline pt-2 border-t border-slate-100">
              <span className="text-slate-500">Téléphone :</span>
              <span className="font-semibold text-slate-800">
                {user?.phone || 'Non renseigné'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 3. DÉCOMPOSITION DU TARIF */}
      <div className="bg-gradient-to-br from-indigo-50/70 via-slate-50 to-emerald-50/50 border border-indigo-100/90 rounded-2xl p-5 space-y-3">
        <h5 className="text-xs font-bold uppercase tracking-wider text-indigo-800 flex items-center justify-between">
          <span>Détail du tarif</span>
          <span className="text-[10px] font-normal text-indigo-600 lowercase">
            prix certifié serveur
          </span>
        </h5>

        <div className="space-y-2 text-xs text-slate-600">
          <div className="flex justify-between items-center">
            <span>Prix unitaire</span>
            <span className="font-semibold text-slate-800">
              {Number(pricePerNight).toLocaleString('fr-FR')} FCFA / nuit
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span>Nombre d'unités</span>
            <span className="font-semibold text-slate-800">
              × {nights} nuit{nights > 1 ? 's' : ''}
            </span>
          </div>
          <div className="flex justify-between items-center text-slate-500 text-[11px]">
            <span>Frais de service & simulation</span>
            <span className="font-medium text-emerald-600">0 FCFA (Inclus)</span>
          </div>
          <div className="flex justify-between items-baseline pt-3 border-t border-slate-200/90 text-sm font-black text-slate-900">
            <span>Total estimé du séjour</span>
            <span className="text-lg font-black text-indigo-700">
              {Number(totalPrice).toLocaleString('fr-FR')} FCFA
            </span>
          </div>
        </div>
      </div>

      {/* 4. RAPPEL DES RÈGLES CLÉS */}
      <div className="bg-emerald-50/80 border border-emerald-200 rounded-2xl p-4 text-xs text-emerald-900 space-y-2">
        <div className="flex items-center gap-2 font-bold text-emerald-800">
          <svg className="w-4 h-4 text-emerald-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span>Règles et garanties clés</span>
        </div>
        <ul className="space-y-1.5 pl-6 list-disc text-emerald-950/80 leading-relaxed text-[11px] sm:text-xs">
          <li>
            <strong className="text-emerald-950">Garantie 3 heures :</strong> Possibilité d'annuler sans frais jusqu'à 3h après l'entrée effective dans les lieux.
          </li>
          <li>
            <strong className="text-emerald-950">Confirmation directe :</strong> Votre demande bloque immédiatement les dates et notifie l'hôte.
          </li>
          <li>
            <strong className="text-emerald-950">Pas de prélèvement fictif :</strong> Tout le processus est sécurisé et sans faux simulateur bancaire.
          </li>
        </ul>
      </div>

      {/* Affichage d'erreur éventuelle */}
      {backendError && (
        <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs font-semibold flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{backendError}</span>
        </div>
      )}

      {/* 5. ACTIONS DU FORMULAIRE */}
      <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-100">
        <button
          type="button"
          onClick={onBack}
          className="px-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition flex items-center gap-1.5 cursor-pointer"
        >
          <span>←</span>
          <span>Modifier les dates</span>
        </button>

        <button
          type="button"
          onClick={onProceedToConfirm}
          className="px-6 py-3 text-xs sm:text-sm font-extrabold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-lg shadow-indigo-600/25 transition duration-200 flex items-center gap-2 cursor-pointer"
        >
          <span>Confirmer la réservation</span>
          <span>→</span>
        </button>
      </div>
    </div>
  );
};

export default BookingSummaryStep;
