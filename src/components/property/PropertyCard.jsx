import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { toggleFavorite } from '../../features/favorites/favoriteSlice';

export default function PropertyCard({ property, onBook }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // ✅ Sécurisation de la lecture du store favorites avec un tableau par défaut
  const favorites = useSelector((state) => state.favorites?.favorites || []);

  // ✅ Vérification si le logement est en favori
  const isFavorite = favorites.some((item) => item.id === property?.id);

  // ✅ Gestion souple de la photo (url vs image_url, image principale ou première image)
  const primaryImg =
    property?.images?.find((img) => img.is_primary) || property?.images?.[0];
  
  const rawUrl = primaryImg?.url || primaryImg?.image_url;
  const imageUrl = rawUrl
    ? rawUrl.startsWith('http')
      ? rawUrl
      : `http://localhost:5000${rawUrl}`
    : null;

  return (
    <div
      onClick={() => navigate(`/properties/${property?.id}`)}
      className="
        bg-white
        rounded-3xl
        overflow-hidden
        shadow-lg
        hover:shadow-2xl
        transition-all
        duration-300
        hover:-translate-y-2
        group
        cursor-pointer
        flex flex-col justify-between
      "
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
              🏠
            </div>
          )}

          {/* FAVORI */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation(); // ⚠️ Empêche la redirection vers la page de détail
              dispatch(toggleFavorite(property));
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
            <span>📍 {property?.city || 'Abidjan'}</span>
            {property?.num_rooms && <span>🛏 {property.num_rooms} ch.</span>}
          </div>

          <h2 className="text-lg font-bold text-slate-800 line-clamp-1">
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
            <span className="text-xl font-bold text-slate-800">
              €{property?.price_per_night}
            </span>
            <span className="text-slate-400 text-xs ml-1">/ nuit</span>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation(); // ⚠️ Empêche le clic carte
              if (onBook) {
                onBook(property);
              } else {
                navigate(`/properties/${property?.id}`);
              }
            }}
            className="
              bg-rose-500
              hover:bg-rose-600
              text-white
              px-4
              py-2
              rounded-2xl
              text-sm
              font-medium
              transition
              active:scale-95
            "
          >
            Réserver
          </button>
        </div>
      </div>
    </div>
  );
}