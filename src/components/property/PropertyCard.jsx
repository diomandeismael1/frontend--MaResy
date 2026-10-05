import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { toggleFavorite } from '../../features/favorites/favoriteSlice';

export default function PropertyCard({ property, onBook, isRental = false }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [imageError, setImageError] = useState(false);

  // Détection de la catégorie d'annonce
  const rawType = property?.listing_type || property?.type;

  const isRentalMode = rawType
    ? rawType === 'rental' || rawType === 'rent_land'
    : isRental ||
      Boolean(property?.is_rental) ||
      property?.financials?.monthly_rent != null ||
      property?.monthly_rent != null ||
      property?.price_per_month != null;

  const usesRentalRoute = !rawType && (isRental || Boolean(property?.is_rental));

  const isSaleLand = rawType === 'sale_land';
  const isRentLand = rawType === 'rent_land';
  const isLand = isSaleLand || isRentLand;
  const isSaleHouse = rawType === 'sale_house';
  const isSale = isSaleLand || isSaleHouse;

  // Favoris
  const favorites = useSelector((state) => state.favorites?.favorites || []);
  const isFavorite = favorites.some(
    (item) => String(item.id) === String(property?.id)
  );

  // Traitement sécurisé des images
  const images = property?.images || property?.photos || [];
  const primaryImg =
    (Array.isArray(images) &&
      images.find((img) => typeof img === 'object' && img?.is_primary)) ||
    (Array.isArray(images) && images[0]) ||
    null;

  const rawUrl =
    typeof primaryImg === 'string'
      ? primaryImg
      : primaryImg?.url || primaryImg?.image_url || primaryImg?.path || null;

  const imageUrl = rawUrl
    ? rawUrl.startsWith('http://')
      ? rawUrl
      : `http://localhost:5000${rawUrl.startsWith('/') ? '' : '/'}${rawUrl}`
    : null;

  // Configuration visuelle dynamique selon la catégorie (badge, prix, couleurs, icônes)
  let badgeLabel = 'Résidence meublée';
  let badgeBg = 'bg-rose-500/90';
  let borderHover = 'border-slate-100 shadow-sm hover:shadow-rose-100/50';
  let btnClass = 'bg-rose-500 hover:bg-rose-600 shadow-rose-200';
  let btnText = 'Réserver';
  let priceValue = property?.price_per_night ?? property?.price;
  let unitLabel = '/ nuit';
  let defaultIcon = '🏢';

  if (isSaleLand) {
    badgeLabel = 'Terrain en Vente';
    badgeBg = 'bg-amber-600/90';
    borderHover = 'border-amber-100  shadow-sm hover:shadow-amber-100/50';
    btnClass = 'bg-amber-600 hover:bg-amber-700 shadow-amber-200';
    btnText = 'Voir le terrain';
    priceValue = property?.price ?? property?.price_per_night;
    unitLabel = '(Prix total)';
    defaultIcon = '🏞️';
  } else if (isRentLand) {
    badgeLabel = 'Terrain en Location';
    badgeBg = 'bg-indigo-600/90';
    borderHover = 'border-indigo-100 shadow-sm hover:shadow-indigo-100/50';
    btnClass = 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-200';
    btnText = 'Voir l’offre';
    priceValue = property?.price ?? property?.monthly_rent;
    unitLabel = property?.rent_period === 'yearly' ? '/ an' : '/ mois';
    defaultIcon = '🚜';
  } else if (isSaleHouse) {
    badgeLabel = 'Maison en vente';
    badgeBg = 'bg-emerald-600/90';
    borderHover = 'border-emerald-100  shadow-sm hover:shadow-emerald-100/50';
    btnClass = 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-200';
    btnText = 'Voir la maison';
    priceValue = property?.price ?? property?.price_per_night;
    unitLabel = '(Prix total)';
    defaultIcon = '🏡';
  } else if (isRentalMode) {
    badgeLabel = 'Location mensuelle';
    badgeBg = 'bg-blue-600/90';
    borderHover = 'border-blue-100  shadow-sm hover:shadow-blue-100/50';
    btnClass = 'bg-blue-600 hover:bg-blue-700 shadow-blue-200';
    btnText = 'Voir offre';
    priceValue =
      property?.financials?.monthly_rent ??
      property?.monthly_rent ??
      property?.price_per_month ??
      property?.price;
    unitLabel = '/ mois';
    defaultIcon = '🏢';
  }

  const formattedPrice =
    priceValue != null && priceValue !== '' && !isNaN(Number(priceValue))
      ? Number(priceValue).toLocaleString('fr-FR')
      : 'N/C';

  // Navigation
  const handleCardClick = () => {
    if (usesRentalRoute) {
      navigate(`/rentals/${property?.id}`);
    } else {
      navigate(`/properties/${property?.id}`);
    }
  };

  // Localisation formatée
  const locationText =
    [property?.locality, property?.quarter, property?.city]
      .filter(Boolean)
      .join(', ') || 'Abidjan';

  const shortLocation =
    [property?.locality || property?.quarter, property?.city]
      .filter(Boolean)
      .join(', ') || 'Abidjan';

  return (
    <article
      onClick={handleCardClick}
      className={`
        bg-white
        rounded-3xl
        overflow-hidden
        hover:shadow-xl
        transition-all
        duration-300
        hover:-translate-y-1
        group
        cursor-pointer
        flex flex-col justify-between
        h-full
        border
        ${borderHover}
      `}
    >
      <div>
        {/* IMAGE & BADGES */}
        <div className="relative h-60 w-full overflow-hidden bg-slate-100">
          {imageUrl && !imageError ? (
            <img
              src={imageUrl}
              alt={property?.title || 'Annonce immobilière'}
              onError={() => setImageError(true)}
              className="
                w-full
                h-full
                object-cover
                group-hover:scale-105
                transition
                duration-500
              "
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 text-slate-400">
              <span className="text-5xl select-none mb-1">{defaultIcon}</span>
              <span className="text-[11px] font-medium text-slate-400">
                Aucune photo disponible
              </span>
            </div>
          )}

          {/* BADGE CATÉGORIE D'ANNONCE */}
          <span
            className={`
              absolute top-3.5 left-3.5 text-xs font-semibold px-3 py-1 rounded-xl shadow-md backdrop-blur-md text-white select-none
              ${badgeBg}
            `}
          >
            {badgeLabel}
          </span>

          {/* BOUTON FAVORI */}
          <button
            type="button"
            aria-label={isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
            onClick={(e) => {
              e.stopPropagation();
              dispatch(toggleFavorite({ ...property, is_rental: isRentalMode }));
            }}
            className="
              absolute
              top-3.5
              right-3.5
              w-9
              h-9
              rounded-full
              bg-white/80
              hover:bg-white
              backdrop-blur-md
              flex
              items-center
              justify-center
              text-lg
              shadow-sm
              transition
              active:scale-90
              z-10
            "
          >
            {isFavorite ? '❤️' : '🤍'}
          </button>
        </div>

        {/* CONTENU PRINCIPAL */}
        <div className="p-5 flex flex-col space-y-3">
          {/* LIGNE LOCALISATION & SPÉCIFICATIONS CLÉS */}
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 gap-2">
            <span
              className="truncate max-w-[170px]"
              title={locationText}
            >
              📍 {shortLocation}
            </span>

            {/* SPÉCIFICITÉS SELON LA CATÉGORIE */}
            {isLand ? (
              <div className="flex items-center gap-1.5 text-slate-700 font-bold shrink-0">
                {(property?.surface_area || property?.land_surface_area) && (
                  <span className="bg-amber-50 text-amber-700 px-2 py-0.5 rounded-lg border border-amber-200/60">
                    📐 {Number(property.surface_area || property.land_surface_area).toLocaleString('fr-FR')} m²
                  </span>
                )}
                {property?.title_deed_type && (
                  <span className="bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded-lg text-[11px]">
                    {property.title_deed_type}
                  </span>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-1.5 text-slate-600 font-bold shrink-0">
                {(property?.num_rooms || property?.rooms || property?.bedrooms) && (
                  <span>
                    🛏 {property?.num_rooms || property?.rooms || property?.bedrooms}{' '}
                    {isRentalMode ? 'ch.' : 'pièces'}
                  </span>
                )}
                {property?.surface_area && (
                  <span className="text-slate-400 font-normal text-[11px]">
                    • 📐 {Number(property.surface_area).toLocaleString('fr-FR')} m²
                  </span>
                )}
              </div>
            )}
          </div>

          <h2 className="text-base font-bold text-slate-800 line-clamp-1 group-hover:text-slate-900 transition-colors">
            {property?.title || 'Logement sans titre'}
          </h2>

          <p className="text-slate-500 text-xs leading-relaxed line-clamp-2">
            {property?.description || 'Aucune description disponible pour ce bien.'}
          </p>

          {/* BADGES SPÉCIFIQUES ACCESSIBILITÉ / ÉQUIPEMENTS */}
          <div className="flex flex-wrap gap-1.5 pt-1">
            {isLand && property?.is_serviced !== undefined && (
              <span
                className={`px-2 py-0.5 rounded-lg font-medium text-[11px] ${
                  property.is_serviced
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/80'
                    : 'bg-slate-100 text-slate-500'
                }`}
              >
                {property.is_serviced ? '⚡ Viabilisé' : 'Non viabilisé'}
              </span>
            )}

            {isSaleHouse && property?.has_garage && (
              <span className="px-2 py-0.5 rounded-lg text-[11px] bg-slate-100 text-slate-600 font-medium">
                🚗 Garage
              </span>
            )}

            {isSaleHouse && property?.bathrooms && (
              <span className="px-2 py-0.5 rounded-lg text-[11px] bg-slate-100 text-slate-600 font-medium">
                🚿 {property.bathrooms} sdb
              </span>
            )}

            {property?.staggered_payment && (
              <span className="px-2 py-0.5 rounded-lg text-[11px] bg-emerald-50 text-emerald-700 font-medium border border-emerald-100">
                ✓ Paiement échelonné
              </span>
            )}
          </div>
        </div>
      </div>

      {/* FOOTER & PRIX */}
      <div className="px-5 pb-5 pt-0">
        <div className="flex items-center justify-between pt-3 border-t border-slate-100 gap-2">
          <div>
            <span className="text-lg font-extrabold text-slate-800">
              {formattedPrice} FCFA
            </span>
            <span className="text-slate-400 text-xs ml-1 font-medium">{unitLabel}</span>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (onBook) {
                onBook(property);
              } else {
                handleCardClick();
              }
            }}
            className={`
              px-4
              py-2.5
              rounded-2xl
              text-xs
              font-extrabold
              text-white
              shadow-sm
              transition
              active:scale-95
              whitespace-nowrap
              ${btnClass}
            `}
          >
            {btnText}
          </button>
        </div>
      </div>
    </article>
  );
}

