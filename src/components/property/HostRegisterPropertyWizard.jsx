import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
  Sparkles,
  MapPin,
  Maximize2,
  Coins,
  Camera,
  CheckCircle2,
  ShieldCheck,
  Building,
} from 'lucide-react';

import WizardStepType from './wizardSteps/WizardStepType';
import WizardStepLocation from './wizardSteps/WizardStepLocation';
import WizardStepCharacteristics from './wizardSteps/WizardStepCharacteristics';
import WizardStepFinancials from './wizardSteps/WizardStepFinancials';
import WizardStepPhotosReview from './wizardSteps/WizardStepPhotosReview';
import WizardDone from './wizardSteps/WizardDone';
import BrandLogo from '../common/BrandLogo';

import { goToStep, resetRegistration } from '../../features/properties/myPropertiesSlice';

const STEPS = [
  {
    n: 1,
    label: 'Type & Catégorie',
    icon: Sparkles,
  },
  {
    n: 2,
    label: 'Localisation',
    icon: MapPin,
  },
  {
    n: 3,
    label: 'Caractéristiques',
    icon: Maximize2,
  },
  {
    n: 4,
    label: 'Prix & Modalités',
    icon: Coins,
  },
  {
    n: 5,
    label: 'Photos & Validation',
    icon: Camera,
  },
];

export default function HostRegisterPropertyWizard() {
  const dispatch = useDispatch();
  const { step, done } = useSelector((state) => state.myProperties);

  // Si une création précédente était terminée (done=true) et que l'utilisateur revient sur la page de création, réinitialiser le formulaire
  useEffect(() => {
    if (done) {
      dispatch(resetRegistration());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Scroll to top whenever step changes
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [step, done]);

  const currentStep = done ? 6 : step;
  const progressPercent = Math.min(100, Math.round(((step - 1) / (STEPS.length - 1)) * 100));

  return (
    <div className="min-h-screen relative overflow-hidden bg-slate-50/60 px-4 py-8 sm:py-12">
      {/* Arrière-plans décoratifs */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-rose-200/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-orange-100/30 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 max-w-4xl mx-auto space-y-8">
        {/* EN-TÊTE PRINCIPAL */}
        {!done && (
          <div className="text-center space-y-3">
            <Link
              to="/"
              className="inline-block"
            >
              <BrandLogo variant="dark" size="lg" showSlogan={true} />
            </Link>

            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-800 tracking-tight">
              Publier une annonce immobilière
            </h1>
            <p className="text-slate-500 text-sm sm:text-base max-w-xl mx-auto">
              Complétez chaque étape pour mettre en ligne votre bien : résidence meublée, location longue durée, vente de maison ou terrain.
            </p>
          </div>
        )}

        {/* BARRE DE PROGRESSION & ÉTAPES */}
        {!done && (
          <div className="bg-white/90 backdrop-blur-xl border border-slate-200/80 shadow-md rounded-3xl p-4 sm:p-6">
            {/* Ligne des étapes */}
            <div className="grid grid-cols-5 gap-2 relative">
              {STEPS.map((s) => {
                const Icon = s.icon;
                const isCompleted = step > s.n;
                const isCurrent = step === s.n;

                return (
                  <button
                    key={s.n}
                    type="button"
                    disabled={s.n > step}
                    onClick={() => dispatch(goToStep(s.n))}
                    className={`flex flex-col items-center text-center group cursor-pointer transition-all select-none ${
                      s.n > step ? 'cursor-not-allowed opacity-50' : ''
                    }`}
                  >
                    {/* Pastille de l'étape */}
                    <div
                      className={`w-10 h-10 sm:w-12 sm:h-12 rounded-2xl flex items-center justify-center font-bold text-sm sm:text-base transition-all ${
                        isCompleted
                          ? 'bg-emerald-500 text-white shadow-md shadow-emerald-200'
                          : isCurrent
                          ? 'bg-gradient-to-tr from-rose-500 to-rose-600 text-white shadow-md shadow-rose-200 ring-4 ring-rose-100 scale-105'
                          : 'bg-slate-100 text-slate-500 border border-slate-200'
                      }`}
                    >
                      {isCompleted ? (
                        <CheckCircle2 className="w-5 h-5 text-white" />
                      ) : (
                        <Icon className="w-5 h-5" />
                      )}
                    </div>

                    {/* Label sous l'étape */}
                    <span
                      className={`text-[10px] sm:text-xs mt-2 font-bold tracking-tight line-clamp-1 transition-colors ${
                        isCurrent
                          ? 'text-rose-600'
                          : isCompleted
                          ? 'text-slate-700'
                          : 'text-slate-400'
                      }`}
                    >
                      {s.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Barre de pourcentage animée */}
            <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 font-semibold">
              <span>Progression : Étape {step} sur 5</span>
              <span>{progressPercent}% complété</span>
            </div>
            <div className="w-full h-2 bg-slate-100 rounded-full mt-2 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-rose-500 to-orange-500 rounded-full transition-all duration-500 ease-out"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        )}

        {/* CONTENU DE L'ÉTAPE COURANTE */}
        <div className="transition-all duration-300">
          {done ? (
            <WizardDone />
          ) : step === 1 ? (
            <WizardStepType />
          ) : step === 2 ? (
            <WizardStepLocation />
          ) : step === 3 ? (
            <WizardStepCharacteristics />
          ) : step === 4 ? (
            <WizardStepFinancials />
          ) : (
            <WizardStepPhotosReview />
          )}
        </div>

        {/* PIED DE PAGE SÉCURITÉ */}
        {!done && (
          <div className="text-center pt-6 text-xs text-slate-400 flex items-center justify-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <span>
              Plateforme sécurisée IMOYA — Vérification des annonces & conformité légale
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
