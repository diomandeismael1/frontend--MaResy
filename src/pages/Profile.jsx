import { useDispatch, useSelector } from 'react-redux';

import { logout } from '../features/auth/authSlice';

import { Link, useNavigate } from 'react-router-dom';
import { fetchMyProperties } from '../features/properties/myPropertiesSlice';



export default function Profile() {

  const dispatch = useDispatch();

  const navigate = useNavigate();

  const { user } = useSelector(
    (state) => state.auth
  );

  const {properties } = useSelector(
    (state) => state.myProperties
  );
console.log(properties)
  const { favorites } = useSelector(
    (state) => state.favorites
  );

  const handleLogout = () => {

    dispatch(logout());

    localStorage.removeItem('token');

    navigate('/login');
  };

  if (!user) {

    return (

      <div className="
        min-h-screen
        flex
        items-center
        justify-center
      ">

        <div className="
          bg-white
          p-10
          rounded-3xl
          shadow-xl
          text-center
        ">

          <h1 className="
            text-2xl
            font-bold
            text-slate-800
          ">
            Aucun utilisateur connecté
          </h1>

        </div>

      </div>
    );
  }

  return (

    <div className="
      min-h-screen
      bg-slate-50
      py-10
      px-4
    ">

      <div className="
        max-w-6xl
        mx-auto
      ">

        {/* HEADER */}

        <div className="
          bg-white
          rounded-3xl
          shadow-xl
          overflow-hidden
          mb-8
        ">

          {/* COVER */}

          <div className="
            h-48
            bg-gradient-to-r
            from-rose-500
            to-orange-400
          " />

          {/* USER INFO */}

          <div className="
            px-8
            pb-8
            relative
          ">

            {/* AVATAR */}

            <div className="
              w-32
              h-32
              rounded-full
              border-4
              border-white
              overflow-hidden
              absolute
              -top-16
              bg-white
              shadow-xl
            ">
              <img
                src={
                  user.avatar ||
                  'https://i.pravatar.cc/300'
                }
                alt={user.first_name}

                className="
                  w-full
                  h-full
                  object-cover
                "
              />

            </div>
            {/* CONTENT */}
            <div className="pt-20">
              <div className="
                flex
                flex-col
                md:flex-row
                md:items-center
                md:justify-between
                gap-6
              ">
                <div>
                  <h1 className="
                    text-4xl
                    font-bold
                    text-slate-800
                  ">
                    {user.first_name} {user.last_name}
                  </h1>
                  <p className="
                    text-slate-500
                    mt-2
                  ">
                    {user.email}
                  </p>
                  <p className="
                    text-slate-400
                    mt-1
                  ">
                    {user.phone || 'Téléphone non renseigné'}
                  </p>
                </div>
                {/* BUTTONS */}
                <div className="
                  flex
                  gap-3
                ">
                  <button className="
                    bg-slate-100
                    hover:bg-slate-200
                    px-5
                    py-3
                    rounded-2xl
                    font-medium
                    transition
                  ">
                    Modifier profil
                  </button>
                  <button
                    onClick={handleLogout}
                    className="
                      bg-rose-500
                      hover:bg-rose-600
                      text-white
                      px-5
                      py-3
                      rounded-2xl
                      font-medium
                      transition
                    "
                  >
                    Déconnexion
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
        {/* STATS */}
        <div className="
          grid
          grid-cols-1
          md:grid-cols-3
          gap-6
          mb-8
        ">
          <div className="
            bg-white
            rounded-3xl
            p-6
            shadow-lg
          ">
            <p className="
              text-slate-400
              text-sm
            ">
              Favoris
            </p>
            <h2 className="
              text-4xl
              font-bold
              mt-2
              text-slate-800
            ">
              {favorites.length}
            </h2>
          </div>
          <div className="
            bg-white
            rounded-3xl
            p-6
            shadow-lg
          ">
            <p className="
              text-slate-400
              text-sm
            ">
              Réservations
            </p>

            <h2 className="
              text-4xl
              font-bold
              mt-2
              text-slate-800
            ">
              0
            </h2>

          </div>


          <Link to="/myprops">
          <div className="
            bg-white
            rounded-3xl
            p-6
            shadow-lg
          ">

            <p className="
              text-slate-400
              text-sm
            ">
              Logements
            </p>

            <h2 className="
              text-4xl
              font-bold
              mt-2
              text-slate-800
            ">
              {properties.length}
            </h2>

          </div>
          
          </Link>
          

        </div>

        {/* FAVORITES */}

        <div className="
          bg-white
          rounded-3xl
          p-8
          shadow-xl
        ">

          <div className="
            flex
            items-center
            justify-between
            mb-8
          ">

            <h2 className="
              text-2xl
              font-bold
              text-slate-800
            ">
              Logements favoris
            </h2>

          </div>

          {favorites.length === 0 ? (

            <div className="
              text-center
              py-16
            ">

              <div className="text-6xl mb-4">
                ❤️
              </div>

              <h3 className="
                text-xl
                font-semibold
                text-slate-700
              ">
                Aucun favori
              </h3>

              <p className="
                text-slate-400
                mt-2
              ">
                Ajoutez des logements à vos favoris.
              </p>

            </div>

          ) : (

            <div className="
              grid
              grid-cols-1
              md:grid-cols-2
              lg:grid-cols-3
              gap-6
            ">

              {favorites.map((property) => (

                <div
                  key={property.id}

                  className="
                    border
                    border-slate-100
                    rounded-3xl
                    overflow-hidden
                    hover:shadow-lg
                    transition
                  "
                >

                  <img
                    src={property.images?.[0]?.url}
                    alt={property.title}

                    className="
                      w-full
                      h-52
                      object-cover
                    "
                  />

                  <div className="p-5">

                    <h3 className="
                      font-bold
                      text-lg
                      text-slate-800
                    ">
                      {property.title}
                    </h3>

                    <p className="
                      text-slate-500
                      text-sm
                      mt-2
                    ">
                      {property.description}
                    </p>

                    <div className="
                      mt-4
                      flex
                      items-center
                      justify-between
                    ">

                      <span className="
                        font-bold
                        text-rose-500
                      ">
                        €{property.price_per_night}
                      </span>

                      <button className="
                        bg-rose-500
                        hover:bg-rose-600
                        text-white
                        px-4
                        py-2
                        rounded-xl
                        text-sm
                      ">
                        Voir
                      </button>

                    </div>

                  </div>

                </div>

              ))}

            </div>

          )}

        </div>

      </div>

    </div>
  );
}