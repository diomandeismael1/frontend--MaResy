// components/property/AddMonthlyProperty.jsx
import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { MapPin, Building2, Camera, CheckCircle2, Check } from "lucide-react";
import { resetRegistration } from "../../features/properties/myRentalPropertiesSlice";

// Vous pouvez réutiliser les mêmes étapes ou importer des étapes spécifiques
import StepMonthlyLocation from "../rental_property/steps/StepMonthlyLocation";
import StepMonthlyDetails from "../rental_property/steps/StepMonthlyDetails";
import StepMonthlyPhotos from "../../components/rental_property/steps/StepMonthlyPhotos";
import StepDone from "../property/addProperties/steps/StepDone";

const STEPS = [
  {
    n: 1,
    label: 'Lieu',
    IconComp: MapPin,
  },
  {
    n: 2,
    label: 'Logement & Bail',
    IconComp: Building2,
  },
  {
    n: 3,
    label: 'Photos',
    IconComp: Camera,
  },
  {
    n: 4,
    label: 'Terminé',
    IconComp: CheckCircle2,
  },
];

export default function AddMonthlyProperty() {
  const dispatch = useDispatch();
  const { step, done } = useSelector((s) => s.myRentalProperties);

  useEffect(() => {
    if (done) {
      dispatch(resetRegistration());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const currentStep = done ? 4 : step;

  const progress =
    ((currentStep - 1) / (STEPS.length - 1)) * 100;

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-indigo-50 via-white to-slate-100 px-4 py-10">
      
      {/* BACKGROUND BLOBS (Thème Indigo/Violet) */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-indigo-200/30 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-violet-100/40 rounded-full blur-3xl pointer-events-none" />

      {/* MAIN CONTENT */}
      <div className="relative z-10 max-w-5xl mx-auto">

        {/* HEADER */}
        <div className="text-center mb-10">
          
          {/* LOGO */}
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-indigo-600 font-bold text-2xl hover:opacity-90 transition-opacity"
          >
            <span className="w-10 h-10 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-lg shadow-indigo-200">
              ⌂
            </span>
            StayNow <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full uppercase tracking-wider font-semibold">Mensuel</span>
          </Link>

          {/* TITLE */}
          <h1 className="mt-6 text-4xl md:text-5xl font-bold text-slate-800 tracking-tight">
            Publier une location mensuelle
          </h1>

          <p className="text-slate-500 mt-3 text-lg">
            Proposez votre logement à un locataire pour des séjours de moyenne ou longue durée.
          </p>
        </div>

        {/* PROGRESS CARD */}
        <div className="bg-white/80 backdrop-blur-xl border border-white/50 shadow-xl rounded-3xl p-6 mb-8">

          {/* TOP INFO */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="text-sm font-medium text-indigo-600">
                Étape {currentStep}
              </p>
              <h2 className="text-xl font-bold text-slate-800">
                {STEPS[currentStep - 1]?.label}
              </h2>
            </div>

            <div className="text-sm text-slate-400 font-medium">
              {currentStep}/{STEPS.length}
            </div>
          </div>

          {/* PROGRESS BAR */}
          <div className="h-3 bg-slate-100 rounded-full overflow-hidden mb-8">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 to-indigo-600 rounded-full transition-all duration-500"
              style={{
                width: `${progress}%`,
              }}
            />
          </div>

          {/* STEPS LIST (grid-cols-4) */}
          <div className="grid grid-cols-4 gap-2">
            {STEPS.map((s) => {
              const completed = currentStep > s.n;
              const active = currentStep === s.n;

              return (
                <div
                  key={s.n}
                  className="flex flex-col items-center text-center"
                >
                  {/* ICON */}
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center text-lg transition-all duration-300 ${
                      completed
                        ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200'
                        : active
                        ? 'bg-indigo-100 text-indigo-600 ring-4 ring-indigo-50 font-bold'
                        : 'bg-slate-100 text-slate-400'
                    }`}
                  >
                    {completed ? <Check className="w-5 h-5" /> : <s.IconComp className="w-5 h-5" />}
                  </div>

                  {/* LABEL */}
                  <span
                    className={`mt-3 text-xs md:text-sm font-medium transition-colors ${
                      active || completed ? 'text-slate-700' : 'text-slate-400'
                    }`}
                  >
                    {s.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* STEP CONTENT */}
        <div key={currentStep} className="animate-fade-up">
          {currentStep === 1 && <StepMonthlyLocation />}
          {currentStep === 2 && <StepMonthlyDetails />}
          {currentStep === 3 && <StepMonthlyPhotos />}
          {currentStep === 4 && <StepDone />}
        </div>

      </div>
    </div>
  );
}
