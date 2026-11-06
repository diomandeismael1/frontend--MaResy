import { Link } from 'react-router-dom';

import { useSelector } from 'react-redux';
import { User, MapPin, Home, Camera, CheckCircle2, Check } from 'lucide-react';

import StepPersonal from './steps/StepPersonal';
import StepLocation from './steps/StepLocation';
import StepDetails from './steps/StepDetails';
import StepPhotos from './steps/StepPhotos';
import StepDone from './steps/StepDone';

const STEPS = [
  {
    n: 1,
    label: 'Profil',
    IconComp: User,
  },

  {
    n: 2,
    label: 'Lieu',
    IconComp: MapPin,
  },

  {
    n: 3,
    label: 'Logement',
    IconComp: Home,
  },

  {
    n: 4,
    label: 'Photos',
    IconComp: Camera,
  },

  {
    n: 5,
    label: 'Terminé',
    IconComp: CheckCircle2,
  },
];

export default function RegisterHost() {

  const { step, done } =
    useSelector((s) => s.registerHost);

  const currentStep =
    done ? 5 : step;

  const progress =
    ((currentStep - 1) /
      (STEPS.length - 1)) * 100;

  return (

    <div className="
      min-h-screen
      relative
      overflow-hidden
      bg-linear-to-br
      from-rose-50
      via-white
      to-slate-100
      px-4
      py-10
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
        bg-orange-100/40
        rounded-full
        blur-3xl
      " />

      {/* MAIN */}

      <div className="
        relative
        z-10
        max-w-5xl
        mx-auto
      ">

        {/* HEADER */}

        <div className="
          text-center
          mb-10
        ">

          <Link
            to="/register"

            className="
              inline-flex
              items-center
              gap-2
              text-slate-500
              hover:text-slate-700
              text-sm
              transition
              mb-5
            "
          >
            ← Choisir un autre rôle
          </Link>

          {/* LOGO */}

          <Link
            to="/"

            className="
              inline-flex
              items-center
              gap-2
              text-rose-500
              font-bold
              text-2xl
            "
          >
            <span className="
              w-10 h-10
              rounded-2xl
              bg-rose-500
              text-white
              flex
              items-center
              justify-center
              shadow-lg
            ">
              ⌂
            </span>

            StayNow
          </Link>

          {/* TITLE */}

          <h1 className="
            mt-6
            text-4xl
            md:text-5xl
            font-bold
            text-slate-800
            tracking-tight
          ">
            Devenez hôte
          </h1>

          <p className="
            text-slate-500
            mt-3
            text-lg
          ">
            Commencez à accueillir des voyageurs
            partout dans le monde.
          </p>

        </div>

        {/* PROGRESS CARD */}

        <div className="
          bg-white/80
          backdrop-blur-xl
          border
          border-white/50
          shadow-xl
          rounded-3xl
          p-6
          mb-8
        ">

          {/* TOP */}

          <div className="
            flex
            items-center
            justify-between
            mb-6
          ">

            <div>

              <p className="
                text-sm
                font-medium
                text-rose-500
              ">
                Étape {currentStep}
              </p>

              <h2 className="
                text-xl
                font-bold
                text-slate-800
              ">
                {STEPS[currentStep - 1].label}
              </h2>

            </div>

            <div className="
              text-sm
              text-slate-400
              font-medium
            ">
              {currentStep}/{STEPS.length}
            </div>

          </div>

          {/* PROGRESS BAR */}

          <div className="
            h-3
            bg-slate-100
            rounded-full
            overflow-hidden
            mb-8
          ">

            <div
              className="
                h-full
                bg-linear-to-r
                from-rose-400
                to-rose-500
                rounded-full
                transition-all
                duration-500
              "

              style={{
                width: `${progress}%`,
              }}
            />

          </div>

          {/* STEPS */}

          <div className="
            grid
            grid-cols-5
            gap-2
          ">

            {STEPS.map((s) => {

              const completed =
                currentStep > s.n;

              const active =
                currentStep === s.n;

              return (

                <div
                  key={s.n}

                  className="
                    flex
                    flex-col
                    items-center
                    text-center
                  "
                >

                  {/* ICON */}

                  <div className={`
                    w-12
                    h-12
                    rounded-2xl
                    flex
                    items-center
                    justify-center
                    text-lg
                    transition-all
                    duration-300
                    ${
                      completed
                        ? `
                          bg-rose-500
                          text-white
                          shadow-lg
                        `
                        : active
                        ? `
                          bg-rose-100
                          text-rose-500
                          ring-4
                          ring-rose-50
                        `
                        : `
                          bg-slate-100
                          text-slate-400
                        `
                    }
                  `}>

                    {completed ? <Check className="w-5 h-5" /> : <s.IconComp className="w-5 h-5" />}

                  </div>

                  {/* LABEL */}

                  <span className={`
                    mt-3
                    text-xs
                    md:text-sm
                    font-medium
                    transition-colors
                    ${
                      active || completed
                        ? 'text-slate-700'
                        : 'text-slate-400'
                    }
                  `}>
                    {s.label}
                  </span>

                </div>
              );
            })}

          </div>

        </div>

        {/* STEP CONTENT */}

        <div
          key={currentStep}

          className="
            animate-fade-up
          "
        >

          {currentStep === 1 && (
            <StepPersonal />
          )}

          {currentStep === 2 && (
            <StepLocation />
          )}

          {currentStep === 3 && (
            <StepDetails />
          )}

          {currentStep === 4 && (
            <StepPhotos />
          )}

          {currentStep === 5 && (
            <StepDone />
          )}

        </div>

      </div>

    </div>
  );
}