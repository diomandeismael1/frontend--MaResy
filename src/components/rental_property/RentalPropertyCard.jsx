
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { toggleFavorite } from "../../features/favorites/favoriteSlice";

export default function RentalPropertyCard({ property, onBook }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const favorites = useSelector(
    (state) => state.favorites?.favorites || []
  );

  if (!property) {
    return null;
  }

  const isFavorite = favorites.some(
    (item) => String(item.id) === String(property.id)
  );

  /*
   * IMAGE PRINCIPALE
   */
  const primaryImg =
    property.images?.find((img) => img.is_primary) ||
    property.images?.[0];

  const rawUrl =
    primaryImg?.url ||
    primaryImg?.image_url ||
    primaryImg?.path;

  const imageUrl = rawUrl
    ? rawUrl.startsWith("http")
      ? rawUrl
      : `http://localhost:5000${rawUrl.startsWith("/") ? "" : "/"}${rawUrl}`
    : null;

  /*
   * PRIX MENSUEL
   *
   * Exemple attendu :
   * property.financials.monthly_rent
   */
  const price =
    property.financials?.monthly_rent ??
    property.monthly_rent ??
    property.price_per_month;

  const formattedPrice =
    price !== null && price !== undefined && price !== ""
      ? Number(price).toLocaleString("fr-FR")
      : "N/C";

  /*
   * NAVIGATION
   */
  const handleCardClick = () => {
    navigate(`/rentals/${property.id}`);
  };

  /*
   * FAVORI
   */
  const handleFavorite = (event) => {
    event.stopPropagation();
    dispatch(toggleFavorite({ ...property, is_rental: true }));
  };

  /*
   * VISITE
   */
  const handleBook = (event) => {
    event.stopPropagation();

    if (onBook) {
      onBook(property);
    } else {
      navigate(`/rentals/${property.id}`);
    }
  };

  return (
    <article
      onClick={handleCardClick}
      className="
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
        flex
        flex-col
        justify-between
        border
        border-blue-100
        hover:border-blue-300
      "
    >

      {/* IMAGE */}
      <div className="relative h-64 overflow-hidden bg-slate-100">

        {imageUrl ? (
          <img
            src={imageUrl}
            alt={property.title || "Logement"}
            className="
              w-full
              h-full
              object-cover
              group-hover:scale-105
              transition
              duration-500
            "
            onError={(event) => {
              event.currentTarget.style.display = "none";
            }}
          />
        ) : (
          <div
            className="
              w-full
              h-full
              flex
              items-center
              justify-center
              text-5xl
              text-slate-300
            "
          >
            🏡
          </div>
        )}

        {/* BADGE */}
        <span
          className="
            absolute
            top-4
            left-4
            text-xs
            font-semibold
            px-3
            py-1.5
            rounded-xl
            shadow-md
            backdrop-blur-md
            bg-blue-600/90
            text-white
          "
        >
          Location mensuelle
        </span>

        {/* FAVORI */}
        <button
          type="button"
          aria-label={
            isFavorite
              ? "Retirer des favoris"
              : "Ajouter aux favoris"
          }
          onClick={handleFavorite}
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
          {isFavorite ? "❤️" : "🤍"}
        </button>
      </div>

      {/* INFORMATIONS */}
      <div className="p-5">

        <div
          className="
            flex
            items-center
            justify-between
            text-xs
            font-semibold
            text-slate-400
            mb-2
          "
        >
          <span>
            📍 {property.city || "Localisation inconnue"}
          </span>

          {property.num_rooms && (
            <span>
              🛏 {property.num_rooms} ch.
            </span>
          )}
        </div>

        <h2
          className="
            text-lg
            font-bold
            text-slate-800
            line-clamp-1
            group-hover:text-blue-600
            transition-colors
          "
        >
          {property.title || "Logement sans titre"}
        </h2>

        <p
          className="
            text-slate-500
            mt-2
            text-sm
            line-clamp-2
          "
        >
          {property.description ||
            "Aucune description disponible."}
        </p>

        {/* DETAILS */}
        <div className="flex flex-wrap gap-2 mt-4">

          {(property.total_area || property.surface) && (
            <span
              className="
                px-2.5
                py-1
                rounded-lg
                bg-slate-100
                text-slate-600
                text-xs
              "
            >
              📐 {property.total_area || property.surface} m²
            </span>
          )}

          {(property.bedrooms || property.num_bedrooms) && (
            <span
              className="
                px-2.5
                py-1
                rounded-lg
                bg-slate-100
                text-slate-600
                text-xs
              "
            >
              🛏 {property.bedrooms || property.num_bedrooms} chambres
            </span>
          )}

          {property.furnished && (
            <span
              className="
                px-2.5
                py-1
                rounded-lg
                bg-blue-50
                text-blue-600
                text-xs
              "
            >
              Meublé
            </span>
          )}

        </div>
      </div>

      {/* FOOTER */}
      <div className="px-5 pb-5 pt-0">

        <div
          className="
            flex
            items-center
            justify-between
            pt-3
            border-t
            border-slate-100
            gap-3
          "
        >

          {/* PRIX */}
          <div>
            <span
              className="
                text-xl
                font-extrabold
                text-blue-600
              "
            >
              {formattedPrice} FCFA
            </span>

            <span
              className="
                text-slate-400
                text-xs
                ml-1
                font-medium
              "
            >
              /mois
            </span>
          </div>

          {/* VISITE */}
          <button
            type="button"
            onClick={handleBook}
            className="
              px-4
              py-2.5
              rounded-2xl
              text-sm
              font-semibold
              text-white
              bg-blue-600
              hover:bg-blue-700
              shadow-md
              shadow-blue-200
              transition
              active:scale-95
              whitespace-nowrap
            "
          >
            Visiter
          </button>

        </div>
      </div>
    </article>
  );
}