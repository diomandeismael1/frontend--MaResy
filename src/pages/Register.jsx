import { useState } from 'react';

import { Link } from 'react-router-dom';

import RegisterClient from '../components/register/RegisterClient';

import RegisterHost from '../components/register/RegisterHost';
import AddMonthlyProperty from '../components/rental_property/AddMonthlyProperty';

export default function Register() {

  const [role, setRole] = useState(null);

  // REDIRECT

  if (role === 'client') {
    return <RegisterClient />;
  }

  if (role === 'host') {
    return <RegisterHost />;
  }
  if (role === 'propertyOwner') {
    return <AddMonthlyProperty />;
  }

  return (

    <div className="
      min-h-screen
      relative
      overflow-hidden
      bg-gradient-to-br
      from-rose-50
      via-white
      to-orange-50
      px-4
      py-10
      flex
      items-center
      justify-center
    ">

      {/* BACKGROUND BLOBS */}

      <div className="
        absolute
        top-0
        left-0
        w-96
        h-96
        bg-rose-200/30
        rounded-full
        blur-3xl
      " />

      <div className="
        absolute
        bottom-0
        right-0
        w-96
        h-96
        bg-orange-200/30
        rounded-full
        blur-3xl
      " />

      {/* MAIN CONTENT */}

      <div className="
        relative
        z-10
        w-full
        max-w-5xl
        animate-fade-up
      ">

        {/* HEADER */}

        <div className="
          text-center
          mb-14
        ">

          {/* LOGO */}

          <Link
            to="/"

            className="
              inline-flex
              items-center
              gap-3
              text-rose-500
              font-bold
              text-2xl
            "
          >

            <span className="
              w-12
              h-12
              rounded-2xl
              bg-rose-500
              text-white
              flex
              items-center
              justify-center
              shadow-xl
            ">
              ⌂
            </span>

            MaResy

          </Link>

          {/* TITLE */}

          <h1 className="
            mt-8
            text-4xl
            md:text-6xl
            font-bold
            text-slate-800
            tracking-tight
            leading-tight
          ">
            Bienvenue sur
            <span className="text-rose-500">
              {' '}MaResy
            </span>
          </h1>

          {/* SUBTITLE */}

          <p className="
            text-slate-500
            mt-5
            text-lg
            md:text-xl
            max-w-2xl
            mx-auto
            leading-relaxed
          ">
            Réservez des logements uniques
            ou partagez votre espace avec
            des voyageurs du monde entier.
          </p>
        </div>
        {/* ROLE CARDS */}
        <div className="
          grid
          grid-cols-1
          md:grid-cols-2
          gap-8
        ">

          {/* CLIENT */}

          <button
            onClick={() => setRole('client')}

            className="
              group
              relative
              overflow-hidden
              bg-white/80
              backdrop-blur-xl
              border
              border-white/50
              rounded-3xl
              p-8
              shadow-xl
              hover:shadow-2xl
              transition-all
              duration-300
              hover:-translate-y-2
              text-left
            "
          >

            {/* GLOW */}

            <div className="
              absolute
              inset-0
              bg-gradient-to-br
              from-rose-100/0
              to-rose-100/40
              opacity-0
              group-hover:opacity-100
              transition
            " />

            <div className="relative z-10">

              {/* ICON */}

              <div className="
                w-20
                h-20
                rounded-3xl
                bg-rose-100
                flex
                items-center
                justify-center
                text-4xl
                mb-6
                group-hover:scale-110
                transition-transform
              ">
                🧳
              </div>

              {/* TITLE */}

              <h2 className="
                text-2xl
                font-bold
                text-slate-800
                mb-3
              ">
                Voyageur
              </h2>

              {/* DESC */}

              <p className="
                text-slate-500
                leading-relaxed
                text-base
              ">
                Explorez des logements uniques,
                réservez vos séjours et vivez
                des expériences inoubliables.
              </p>

              {/* CTA */}

              <div className="
                mt-8
                flex
                items-center
                text-rose-500
                font-semibold
                text-sm
              ">

                Commencer

                <span className="
                  ml-2
                  transition-transform
                  group-hover:translate-x-2
                ">
                  →
                </span>

              </div>

            </div>

          </button>

          {/* HOST */}

          <button
            onClick={() => setRole('host')}

            className="
              group
              relative
              overflow-hidden
              bg-white/80
              backdrop-blur-xl
              border
              border-white/50
              rounded-3xl
              p-8
              shadow-xl
              hover:shadow-2xl
              transition-all
              duration-300
              hover:-translate-y-2
              text-left
            "
          >

            {/* GLOW */}

            <div className="
              absolute
              inset-0
              bg-gradient-to-br
              from-orange-100/0
              to-orange-100/40
              opacity-0
              group-hover:opacity-100
              transition
            " />

            <div className="relative z-10">

              {/* ICON */}

              <div className="
                w-20
                h-20
                rounded-3xl
                bg-orange-100
                flex
                items-center
                justify-center
                text-4xl
                mb-6
                group-hover:scale-110
                transition-transform
              ">
                🏠
              </div>

              {/* TITLE */}

              <h2 className="
                text-2xl
                font-bold
                text-slate-800
                mb-3
              ">
                Hôte
              </h2>

              {/* DESC */}

              <p className="
                text-slate-500
                leading-relaxed
                text-base
              ">
                Publiez votre logement,
                accueillez des voyageurs
                et générez des revenus.
              </p>

              {/* CTA */}

              <div className="
                mt-8
                flex
                items-center
                text-rose-500
                font-semibold
                text-sm
              ">

                Commencer

                <span className="
                  ml-2
                  transition-transform
                  group-hover:translate-x-2
                ">
                  →
                </span>

              </div>

            </div>

          </button>


          {/* Propriétaire de logement */}

          <button
            onClick={() => setRole('propertyOwner')}

            className="
              group
              relative
              overflow-hidden
              bg-white/80
              backdrop-blur-xl
              border
              border-white/50
              rounded-3xl
              p-8
              shadow-xl
              hover:shadow-2xl
              transition-all
              duration-300
              hover:-translate-y-2
              text-left
            "
          >

            {/* GLOW */}

            <div className="
              absolute
              inset-0
              bg-gradient-to-br
              from-orange-100/0
              to-orange-100/40
              opacity-0
              group-hover:opacity-100
              transition
            " />

            <div className="relative z-10">

              {/* ICON */}

              <div className="
                w-20
                h-20
                rounded-3xl
                bg-orange-100
                flex
                items-center
                justify-center
                text-4xl
                mb-6
                group-hover:scale-110
                transition-transform
              ">
                🏠
              </div>

              {/* TITLE */}

              <h2 className="
                text-2xl
                font-bold
                text-slate-800
                mb-3
              ">
                Propriétaire de logement
              </h2>

              {/* DESC */}

              <p className="
                text-slate-500
                leading-relaxed
                text-base
              ">
                Publiez votre logement,
                accueillez des locataires et générez des revenus.
              </p>

              {/* CTA */}

              <div className="
                mt-8
                flex
                items-center
                text-rose-500
                font-semibold
                text-sm
              ">

                Commencer

                <span className="
                  ml-2
                  transition-transform
                  group-hover:translate-x-2
                ">
                  →
                </span>

              </div>

            </div>

          </button>

        </div>

        {/* LOGIN */}

        <div className="
          text-center
          mt-10
        ">

          <p className="
            text-slate-500
            text-sm
          ">

            Déjà un compte ?

            <Link
              to="/login"

              className="
                text-rose-500
                hover:text-rose-600
                font-semibold
                ml-2
                transition
              "
            >
              Se connecter
            </Link>

          </p>

        </div>

      </div>

    </div>
  );
}