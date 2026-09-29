import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { toggleFavorite } from '../../features/favorites/favoriteSlice';

export default function PropertyCard({ property, onBook, isRental = false }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // Détection si c'est une location mensuelle
  const rentalMode = isRental || Boolean(property?.is_rental) || property?.type === 'rental' || property?.monthly_rent !== undefined || property?.financials?.monthly_rent !== undefined || property?.price_per_month !== undefined;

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

  // Prix et Période
  const price = rentalMode
    ? (property?.financials?.monthly_rent ?? property?.monthly_rent ?? property?.price_per_month)
    : (property?.price_per_night ?? property?.price);

  const unit = rentalMode ? '/ mois' : '/ nuit';
  const formattedPrice = price ? Number(price).toLocaleString('fr-FR') : 'N/C';

  return (
    <div
      onClick={() => navigate(rentalMode ? `/rentals/${property?.id}` : `/properties/${property?.id}`)}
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
        ${rentalMode ? 'border-blue-100 hover:border-blue-300' : 'border-slate-100 hover:border-rose-200'}
      `}
    >
      <div>
        {/* IMAGE */}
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
            <div className="w-full h-full flex items-center justify-center text-4xl text-slate-300">
              {rentalMode ? '🏡' : '🏢'}
            </div>
          )}

          {/* BADGE TYPE DE LOGEMENT */}
          <span
            className={`
              absolute top-4 left-4 text-xs font-semibold px-3 py-1.5 rounded-xl shadow-md backdrop-blur-md text-white
              ${rentalMode ? 'bg-blue-400/90' : 'bg-rose-500/90'}
            `}
          >
            {rentalMode ? 'Location mensuelle' : 'Résidence meublée'}
          </span>

          {/* FAVORI */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              dispatch(toggleFavorite({ ...property, is_rental: rentalMode }));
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

        {/* CONTENT */}
        <div className="p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-400 mb-1">
            <span className="truncate max-w-[170px]" title={property?.locality || property?.city || 'Abidjan'}>
              📍 {property?.locality ? `${property.locality}` : (property?.city || 'Abidjan')}
            </span>
            {(property?.num_rooms || property?.bedrooms) && (
              <span>🛏 {property?.num_rooms || property?.bedrooms} {rentalMode && property?.bedrooms ? 'ch.' : 'pièces'}</span>
            )}
          </div>

          <h2 className="text-lg font-bold text-slate-800 line-clamp-1 group-hover:text-slate-900">
            {property?.title}
          </h2>

          <p className="text-slate-500 mt-2 text-sm line-clamp-2">
            {property?.description || 'Aucune description disponible.'}
          </p>
        </div>
      </div>

      {/* FOOTER & PRIX */}
      <div className="px-5 pb-5 pt-0">
        <div className="flex items-center justify-between pt-3 border-t border-slate-100">
          <div>
            <span className="text-xl font-extrabold text-slate-800" >
              {formattedPrice} FCFA
            </span>
            <span className="text-slate-400 text-xs ml-1 font-medium">{unit}</span>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (onBook) {
                onBook(property);
              } else {
                navigate(rentalMode ? `/rentals/${property?.id}` : `/properties/${property?.id}`);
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
              ${rentalMode
                ? 'bg-blue-600 hover:bg-blue-500 shadow-blue-200'
                : 'bg-rose-500 hover:bg-rose-600 shadow-rose-200'
              }
            `}
          >
            {rentalMode ? 'Voir offre' : 'Réserver'}
          </button>
        </div>
      </div>
    </div>
  );
}