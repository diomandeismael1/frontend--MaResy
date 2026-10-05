import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { toggleFavorite } from '../../features/favorites/favoriteSlice';

export default function PropertyCard({ property, onBook, isRental = false }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // Détection précise de la catégorie
  const rawType = property?.listing_type || property?.type;
  const isRentalMode =
    isRental ||
    rawType === 'rental' ||
    Boolean(property?.is_rental) ||
    property?.monthly_rent !== undefined ||
    property?.financials?.monthly_rent !== undefined ||
    property?.price_per_month !== undefined;

  const isLand = rawType === 'sale_land';
  const isSaleHouse = rawType === 'sale_house';
  const isSale = isLand || isSaleHouse;

  // Sécurisation de la lecture des favoris
  const favorites = useSelector((state) => state.favorites?.favorites || []);
  const isFavorite = favorites.some((item) => String(item.id) === String(property?.id));

  // Gestion des images
  const primaryImg =
    property?.images?.find((img) => img.is_primary) || property?.images?.[0];

  const rawUrl = primaryImg?.url || primaryImg?.image_url;
  const imageUrl = rawUrl
    ? rawUrl.startsWith('http')
      ? rawUrl
      : `http://localhost:5000${rawUrl}`
    : null;

  // Configuration dynamique selon la catégorie (badge, prix, couleurs, libellés)
  let badgeLabel = 'Résidence meublée';
  let badgeBg = 'bg-rose-500/90';
  let borderHover = 'border-slate-100 hover:border-rose-200';
  let btnClass = 'bg-rose-500 hover:bg-rose-600 shadow-rose-200';
  let btnText = 'Réserver';
  let priceValue = property?.price_per_night ?? property?.price;
  let unitLabel = '/ nuit';
  let defaultIcon = '🏢';

  if (isLand) {
    badgeLabel = 'Terrain à Vendre';
    badgeBg = 'bg-amber-600/90';
    borderHover = 'border-slate-100 hover:border-amber-300';
    btnClass = 'bg-amber-600 hover:bg-amber-700 shadow-amber-200';
    btnText = 'Voir le terrain';
    priceValue = property?.price ?? property?.price_per_night;
    unitLabel = '(Prix total)';
    defaultIcon = '🏞️';
  } else if (isSaleHouse) {
    badgeLabel = 'Maison à Vendre';
    badgeBg = 'bg-emerald-600/90';
    borderHover = 'border-slate-100 hover:border-emerald-300';
    btnClass = 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-200';
    btnText = 'Voir la maison';
    priceValue = property?.price ?? property?.price_per_night;
    unitLabel = '(Prix total)';
    defaultIcon = '🏡';
  } else if (isRentalMode) {
    badgeLabel = 'Location mensuelle';
    badgeBg = 'bg-blue-600/90';
    borderHover = 'border-blue-100 hover:border-blue-300';
    btnClass = 'bg-blue-600 hover:bg-blue-700 shadow-blue-200';
    btnText = 'Voir offre';
    priceValue =
      property?.financials?.monthly_rent ??
      property?.monthly_rent ??
      property?.price_per_month;
    unitLabel = '/ mois';
    defaultIcon = '🏢';
  }

  const formattedPrice = priceValue
    ? Number(priceValue).toLocaleString('fr-FR')
    : 'N/C';

  const handleCardClick = () => {
    if (isRentalMode) {
      navigate(`/rentals/${property?.id}`);
    } else {
      navigate(`/properties/${property?.id}`);
    }
  };

  return (
    <div
      onClick={handleCardClick}
      className={`
        bg-white
        rounded-3xl
        overflow-hidden
        shadow-md
        hover:shadow-2xl
        transition-all
        duration-300
        hover:-translate-y-1.5
        group
        cursor-pointer
        flex flex-col justify-between
        border
        ${borderHover}
      `}
    >
      <div>
        {/* IMAGE & BADGES */}
        <div className="relative h-64 overflow-hidden bg-slate-100">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={property?.title}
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
            <div className="w-full h-full flex items-center justify-center text-5xl text-slate-300">
              {defaultIcon}
            </div>
          )}

          {/* BADGE CATÉGORIE D'ANNONCE */}
          <span
            className={`
              absolute top-4 left-4 text-xs font-semibold px-3 py-1.5 rounded-xl shadow-md backdrop-blur-md text-white
              ${badgeBg}
            `}
          >
            {badgeLabel}
          </span>

          {/* BOUTON FAVORI */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              dispatch(toggleFavorite({ ...property, is_rental: isRentalMode }));
            }}
            className="
              absolute
              top-4
              right-4
              w-10
              h-10
              rounded-full
              bg-white/80
              hover:bg-white
              backdrop-blur
              flex
              items-center
              justify-center
              text-xl
              shadow-sm
              transition
              active:scale-90
            "
          >
            {isFavorite ? '❤️' : '🤍'}
          </button>
        </div>

        {/* CONTENU PRINCIPAL */}
        <div className="p-5">
          {/* LIGNE LOCALISATION & SPÉCIFICATIONS CLÉS */}
          <div className="flex items-center justify-between text-xs font-semibold text-slate-400 mb-1.5 gap-2">
            <span
              className="truncate max-w-[160px]"
              title={property?.locality || property?.city || 'Abidjan'}
            >
              📍 {property?.locality ? `${property.locality}` : property?.city || 'Abidjan'}
            </span>

            {/* SPÉCIFICITÉS SELON LA CATÉGORIE */}
            {isLand ? (
              <div className="flex items-center gap-1.5 text-slate-600 font-bold shrink-0">
                {property?.surface_area && (
                  <span className="bg-amber-50 text-amber-700 px-2 py-0.5 rounded-lg border border-amber-200/60">
                    📐 {Number(property.surface_area).toLocaleString('fr-FR')} m²
                  </span>
                )}
                {property?.title_deed_type && (
                  <span className="bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded-lg">
                    {property.title_deed_type}
                  </span>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-1.5 text-slate-600 font-bold shrink-0">
                {(property?.num_rooms || property?.bedrooms) && (
                  <span>
                    🛏 {property?.num_rooms || property?.bedrooms}{' '}
                    {isRentalMode ? 'ch.' : 'pièces'}
                  </span>
                )}
                {isSaleHouse && property?.surface_area && (
                  <span className="text-slate-400 font-normal">
                    • 📐 {Number(property.surface_area).toLocaleString('fr-FR')} m²
                  </span>
                )}
              </div>
            )}
          </div>

          <h2 className="text-lg font-bold text-slate-800 line-clamp-1 group-hover:text-slate-900">
            {property?.title}
          </h2>

          <p className="text-slate-500 mt-2 text-sm line-clamp-2">
            {property?.description || 'Aucune description disponible.'}
          </p>

          {/* SPÉCIFICITÉS TERRAIN COMPLÉMENTAIRES */}
          {isLand && property?.is_serviced !== undefined && (
            <div className="mt-2.5 flex items-center gap-2 text-xs">
              <span
                className={`px-2 py-0.5 rounded-lg font-medium ${
                  property.is_serviced
                    ? 'bg-green-50 text-green-700 border border-green-200'
                    : 'bg-slate-100 text-slate-500'
                }`}
              >
                {property.is_serviced ? '⚡ Viabilisé (Eau & Élec)' : 'Non viabilisé'}
              </span>
              {property.topography && (
                <span className="text-slate-400 capitalize">
                  Terrain {property.topography}
                </span>
              )}
            </div>
          )}

          {/* SPÉCIFICITÉS VENTE MAISON COMPLÉMENTAIRES */}
          {isSaleHouse && (property?.has_garage || property?.bathrooms) && (
            <div className="mt-2.5 flex items-center gap-2 text-xs text-slate-500 font-medium">
              {property.has_garage && <span>🚗 Avec garage</span>}
              {property.bathrooms && <span>🚿 {property.bathrooms} sdb</span>}
            </div>
          )}
        </div>
      </div>

      {/* FOOTER & PRIX D'ACHAT / LOYER */}
      <div className="px-5 pb-5 pt-0">
        <div className="flex items-center justify-between pt-3 border-t border-slate-100">
          <div>
            <span className="text-xl font-extrabold text-slate-800">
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
              text-sm
              font-semibold
              text-white
              shadow-md
              transition
              active:scale-95
              ${btnClass}
            `}
          >
            {btnText}
          </button>
        </div>
      </div>
    </div>
  );
}