import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { toggleFavorite } from '../../features/favorites/favoriteSlice';
import {
  formatPropertyPrice,
  getPropertySpecs,
  getListingBadge,
  normalizeListingType,
  getPropertyCoverImage,
  DEFAULT_PROPERTY_IMAGES,
} from '../../utils/propertyHelpers';
import {
  Heart,
  MapPin,
  Maximize2,
  Bed,
  ShowerHead,
  Zap,
  Car,
  CheckCircle2,
  ImageOff,
} from 'lucide-react';

export default function PropertyCard({ property, onBook, isRental }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [imageError, setImageError] = useState(false);

  // Authentification pour protection des favoris
  const { isAuthenticated, user } = useSelector((state) => state.auth);

  // Configuration métier consolidée via les helpers
  const badgeConfig = getListingBadge(property);
  const specs = getPropertySpecs(property);
  const priceData = formatPropertyPrice(property);
  const listingType = normalizeListingType(property);
  const isDedicatedRental = Boolean(
    isRental ||
    property?.is_rental === true ||
    property?.rental_property_id ||
    property?.financials?.total_upfront !== undefined
  );
  const isRentalMode = isDedicatedRental || listingType === 'rental' || listingType === 'rent_land';

  // Gestion des favoris avec matching multi-identifiants
  const favorites = useSelector((state) => state.favorites?.favorites || []);
  const propId = String(property?.id || property?.property_id || property?.rental_property_id || '');
  const isFavorite = favorites.some((item) => {
    const itemId = String(item?.id || item?.property_id || item?.rental_property_id || item?.favorite_id || '');
    return Boolean(propId && itemId === propId);
  });

  // Image de couverture principale avec fallback garanti
  const coverImage = getPropertyCoverImage(property);
  const fallbackImage = DEFAULT_PROPERTY_IMAGES[listingType] || DEFAULT_PROPERTY_IMAGES.residence;
  const displayImage = imageError ? fallbackImage : coverImage;

  const handleCardClick = () => {
    if (isDedicatedRental) {
      navigate(`/rentals/${property?.id}`);
    } else {
      navigate(`/properties/${property?.id}`);
    }
  };

  const handleToggleFavorite = (e) => {
    e.stopPropagation();
    if (!isAuthenticated && !user) {
      navigate(`/login?redirect=${encodeURIComponent(window.location.pathname)}`, {
        state: { from: window.location.pathname, message: 'Connectez-vous pour ajouter ce bien à vos favoris.' },
      });
      return;
    }
    dispatch(toggleFavorite({ ...property, id: propId, is_rental: isDedicatedRental }));
  };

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
        border-slate-100
        ${property?.is_boosted ? 'ring-2 ring-amber-400/90 shadow-md shadow-amber-500/10' : badgeConfig.cardBorder}
      `}
    >
      <div>
        {/* IMAGE & BADGES */}
        <div className="relative h-60 w-full overflow-hidden bg-[#F8F6F0] aspect-[16/9]">
          {displayImage ? (
            <img
              src={displayImage}
              alt={property?.title || 'Annonce immobilière IMOYA'}
              onError={() => {
                if (!imageError) setImageError(true);
              }}
              className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
              loading="lazy"
              decoding="async"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#F8F6F0] to-[#E7E8E3] text-slate-400">
              <ImageOff className="w-10 h-10 mb-2 stroke-[1.5]" />
              <span className="text-[11px] font-medium text-slate-400">
                Photo indisponible
              </span>
            </div>
          )}

          {/* BADGE BOOST À LA UNE */}
          {property?.is_boosted && (
            <span
              className="absolute top-3.5 left-3.5 text-xs font-extrabold px-3 py-1 rounded-xl shadow-md bg-gradient-to-r from-amber-500 to-orange-500 text-white select-none z-10 flex items-center gap-1 border border-amber-300/40"
            >
              <Zap className="w-3 h-3 fill-white" />
              À la Une
            </span>
          )}

          {/* BADGE CATÉGORIE D'ANNONCE */}
          <span
            className={`
              absolute ${property?.is_boosted ? 'top-12' : 'top-3.5'} left-3.5 text-xs font-semibold px-3 py-1 rounded-xl shadow-md backdrop-blur-md text-white select-none z-10
              ${badgeConfig.bgClass}
            `}
          >
            {badgeConfig.label}
          </span>

          {/* PASTILLE DE RÉDUCTION TARIFAIRE */}
          {(property?.discount_percentage || property?.discount_rate || property?.reduction_percentage) && (
            <span
              className="absolute top-3.5 right-14 text-xs font-extrabold px-2.5 py-1 rounded-xl shadow-md bg-[#E5C78B] text-[#123C32] select-none z-10 flex items-center gap-1 border border-[#C9A867]/50"
            >
              -{property.discount_percentage || property.discount_rate || property.reduction_percentage}%
            </span>
          )}

          {/* OVERLAY STATUT VENDU OU ARCHIVÉ */}
          {property?.status === 'sold' && (
            <div className="absolute inset-0 bg-slate-950/45 backdrop-blur-[1px] z-10 flex items-center justify-center pointer-events-none">
              <span className="bg-red-600 text-white font-black text-xs sm:text-sm tracking-widest uppercase px-4 py-1.5 rounded-2xl shadow-2xl border border-white/30 flex items-center gap-1.5 rotate-[-5deg]">
                🏷️ VENDU
              </span>
            </div>
          )}

          {property?.status === 'archived' && (
            <div className="absolute inset-0 bg-slate-950/50 backdrop-blur-[1px] z-10 flex items-center justify-center pointer-events-none">
              <span className="bg-slate-800 text-slate-200 font-bold text-xs tracking-wider uppercase px-3 py-1 rounded-xl shadow-lg border border-slate-700 flex items-center gap-1">
                📦 ARCHIVÉ
              </span>
            </div>
          )}

          {/* BOUTON FAVORI */}
          <button
            type="button"
            aria-label={isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
            onClick={handleToggleFavorite}
            className={`
              absolute top-3.5 right-3.5 w-9 h-9 rounded-full
              backdrop-blur-md flex items-center justify-center
              shadow-sm transition-all duration-200 active:scale-90 z-10
              ${isFavorite
                ? 'bg-rose-50/95 border border-rose-200 text-rose-500 shadow-rose-500/10'
                : 'bg-white/80 hover:bg-white text-slate-600 hover:text-rose-500'}
            `}
          >
            <Heart
              className={`w-4 h-4 transition-transform duration-200 ${
                isFavorite
                  ? 'fill-rose-500 text-rose-500 scale-110'
                  : 'hover:scale-110'
              }`}
            />
          </button>
        </div>

        {/* CONTENU PRINCIPAL */}
        <div className="p-5 flex flex-col space-y-3">
          {/* LIGNE LOCALISATION & SPÉCIFICATIONS CLÉS */}
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 gap-2">
            <span className="inline-flex items-center gap-1 truncate max-w-[170px]" title={shortLocation}>
              <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="truncate">{shortLocation}</span>
            </span>

            {/* SPÉCIFICITÉS SELON LA CATÉGORIE */}
            {specs.isLand ? (
              <div className="flex items-center gap-1.5 text-slate-700 font-bold shrink-0">
                {specs.surface && (
                  <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-700 px-2 py-0.5 rounded-lg border border-amber-200/60">
                    <Maximize2 className="w-3 h-3" />
                    <span>{specs.surface.toLocaleString('fr-FR')} m²</span>
                  </span>
                )}
                {specs.titleDeed && (
                  <span className="bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded-lg text-[11px]">
                    {specs.titleDeed}
                  </span>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-1.5 text-slate-600 font-bold shrink-0">
                {specs.rooms && (
                  <span className="inline-flex items-center gap-1">
                    <Bed className="w-3.5 h-3.5 text-slate-400" />
                    <span>
                      {specs.rooms} {isRentalMode ? 'ch.' : 'pièces'}
                    </span>
                  </span>
                )}
                {specs.surface && (
                  <span className="inline-flex items-center gap-1 text-slate-400 font-normal text-[11px]">
                    <span>•</span>
                    <Maximize2 className="w-3 h-3 text-slate-400" />
                    <span>{specs.surface.toLocaleString('fr-FR')} m²</span>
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
            {specs.isLand && property?.is_serviced !== undefined && (
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg font-medium text-[11px] ${
                  specs.isServiced
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/80'
                    : 'bg-slate-100 text-slate-500'
                }`}
              >
                {specs.isServiced ? (
                  <>
                    <Zap className="w-3 h-3 text-emerald-600" />
                    <span>Viabilisé</span>
                  </>
                ) : (
                  'Non viabilisé'
                )}
              </span>
            )}

            {specs.hasGarage && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] bg-slate-100 text-slate-600 font-medium">
                <Car className="w-3 h-3 text-slate-500" />
                <span>Garage</span>
              </span>
            )}

            {specs.bathrooms && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] bg-slate-100 text-slate-600 font-medium">
                <ShowerHead className="w-3 h-3 text-slate-500" />
                <span>{specs.bathrooms} sdb</span>
              </span>
            )}

            {specs.staggeredPayment && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] bg-emerald-50 text-emerald-700 font-medium border border-emerald-100">
                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                <span>Paiement échelonné</span>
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
              {priceData.formattedAmount} FCFA
            </span>
            <span className="text-slate-400 text-xs ml-1 font-medium">
              {priceData.label.replace('FCFA', '').trim() || ''}
            </span>
          </div>

          <button
            type="button"
            disabled={property?.status === 'sold' || property?.status === 'archived'}
            onClick={(e) => {
              e.stopPropagation();
              if (property?.status === 'sold' || property?.status === 'archived') return;
              if (onBook) {
                onBook(property);
              } else {
                handleCardClick();
              }
            }}
            className={`
              px-4 py-2.5 rounded-2xl text-xs font-extrabold text-white
              shadow-sm transition active:scale-95 whitespace-nowrap
              ${property?.status === 'sold'
                ? 'bg-slate-400 cursor-not-allowed opacity-90'
                : property?.status === 'archived'
                ? 'bg-slate-400 cursor-not-allowed opacity-80'
                : badgeConfig.btnClass}
            `}
          >
            {property?.status === 'sold'
              ? '🏷️ Vendu'
              : property?.status === 'archived'
              ? '📦 Archivé'
              : badgeConfig.btnText}
          </button>
        </div>
      </div>
    </article>
  );
}