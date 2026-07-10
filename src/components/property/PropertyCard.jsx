import { useDispatch, useSelector } from 'react-redux';

import {
  toggleFavorite,
} from '../../features/favorites/favoriteSlice';

export default function PropertyCard({
  property,
  onBook,
}) {

  const dispatch = useDispatch();

  const { favorites } = useSelector(
    (state) => state.favorites
  );

  const isFavorite = favorites.find(
    (item) => item.id === property.id
  );

  return (

    <div className="
      bg-white
      rounded-3xl
      overflow-hidden
      shadow-lg
      hover:shadow-2xl
      transition-all
      duration-300
      hover:-translate-y-2
      group
    ">

      {/* IMAGE */}

      <div className="
        relative
        h-72
        overflow-hidden
      ">
        <img
          src={`http://localhost:5000${property.images?.[0]?.image_url}`}
          alt={property.title}
          className="
            w-full
            h-full
            object-cover
            group-hover:scale-105
            transition
            duration-500
          "
        />

        {/* FAVORI */}

        <button
          onClick={() =>
            dispatch(toggleFavorite(property))
          }

          className="
            absolute
            top-4
            right-4
            w-10
            h-10
            rounded-full
            bg-white/80
            backdrop-blur
            flex
            items-center
            justify-center
            text-xl
          "
        >
          {isFavorite ? '❤️' : '🤍'}
        </button>

      </div>

      {/* CONTENT */}

      <div className="p-5">

        <h2 className="
          text-xl
          font-bold
          text-slate-800
        ">
          {property.title}
        </h2>

        <p className="
          text-slate-500
          mt-2
          text-sm
          line-clamp-2
        ">
          {property.description}
        </p>

        <div className="
          flex
          items-center
          justify-between
          mt-5
        ">

          <div>

            <span className="
              text-2xl
              font-bold
              text-slate-800
            ">
              €{property.price_per_night}
            </span>

            <span className="
              text-slate-400
              ml-1
            ">
              / nuit
            </span>

          </div>

          <button
            onClick={() => onBook(property)}

            className="
              bg-rose-500
              hover:bg-rose-600
              text-white
              px-5
              py-2
              rounded-2xl
              font-medium
              transition
            "
          >
            Réserver
          </button>

        </div>

      </div>

    </div>
  );
}