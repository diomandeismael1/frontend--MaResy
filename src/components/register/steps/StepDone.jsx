// src/components/register/steps/StepDone.jsx
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { resetRegistration } from '../../../features/auth/registerHostSlice';
import {
  CheckCircle2,
  Building2,
  UserCheck,
  Image as ImageIcon,
  ArrowRight,
  AlertTriangle,
  PartyPopper,
  Sparkles,
} from 'lucide-react';

export default function StepDone() {
  const { createdUser, createdProperty, uploadedCount } = useSelector(
    (s) => s.registerHost
  );
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [progress, setProgress] = useState(100);

  // Animation de la barre de progression sur 4 secondes
  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => Math.max(0, prev - 100 / 40));
    }, 100);

    const timer = setTimeout(() => {
      dispatch(resetRegistration());
      navigate('/dashboard');
    }, 4000);

    return () => {
      clearInterval(interval);
      clearTimeout(timer);
    };
  }, [dispatch, navigate]);

  const handleManualRedirect = () => {
    dispatch(resetRegistration());
  };

  return (
    <div className="mx-auto max-w-md px-4 py-8 text-center animate-[fadeIn_0.6s_ease-out]">
      {/* Badge de succès animé */}
      <div className="relative mx-auto mb-8 inline-flex items-center justify-center">
        {/* Cercles d'animation */}
        <div className="absolute inset-0 scale-150 rounded-full bg-emerald-200/40 animate-ping" />
        <div className="absolute inset-0 scale-125 rounded-full bg-emerald-100/60 animate-pulse" />

        <div className="relative flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 text-white shadow-xl shadow-emerald-200">
          <PartyPopper className="h-11 w-11" strokeWidth={1.8} />
        </div>

        {/* Petite étincelle */}
        <div className="absolute -right-1 -top-1 flex h-8 w-8 items-center justify-center rounded-full bg-white shadow-md">
          <Sparkles className="h-4 w-4 text-amber-400" />
        </div>
      </div>

      {/* Message de félicitations */}
      <div className="mb-8">
        <h2 className="text-3xl font-black tracking-tight text-slate-900">
          Bienvenue, {createdUser?.first_name || 'Hôte'} !
        </h2>
        <p className="mt-3 text-slate-500">
          Votre compte hôte et votre logement sont prêts.
          <br />
          <span className="font-semibold text-slate-700">MaResy</span> vous
          souhaite une excellente aventure.
        </p>
      </div>

      {/* Cartes récapitulatives */}
      <div className="mb-8 space-y-3 rounded-3xl border border-slate-100 bg-slate-50/80 p-5 text-left shadow-sm">
        {/* Compte */}
        <div className="flex items-center gap-3.5 rounded-2xl border border-slate-100 bg-white p-3.5 shadow-sm">
          <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <UserCheck className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium text-slate-400">Compte hôte</p>
            <p className="truncate text-sm font-semibold text-slate-800">
              {createdUser?.email || '—'}
            </p>
          </div>
          <CheckCircle2 className="h-5 w-5 flex-shrink-0 text-emerald-500" />
        </div>

        {/* Propriété */}
        <div className="flex items-center gap-3.5 rounded-2xl border border-slate-100 bg-white p-3.5 shadow-sm">
          <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <Building2 className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium text-slate-400">Logement publié</p>
            <p className="truncate text-sm font-semibold text-slate-800">
              {createdProperty?.title || 'Votre résidence'}
            </p>
          </div>
          <CheckCircle2 className="h-5 w-5 flex-shrink-0 text-emerald-500" />
        </div>

        {/* Photos */}
        {uploadedCount > 0 ? (
          <div className="flex items-center gap-3.5 rounded-2xl border border-slate-100 bg-white p-3.5 shadow-sm">
            <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <ImageIcon className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-slate-400">
                Galerie d'images
              </p>
              <p className="text-sm font-semibold text-slate-800">
                {uploadedCount} photo{uploadedCount > 1 ? 's' : ''} ajoutée
                {uploadedCount > 1 ? 's' : ''}
              </p>
            </div>
            <CheckCircle2 className="h-5 w-5 flex-shrink-0 text-emerald-500" />
          </div>
        ) : (
          <div className="flex items-center gap-3.5 rounded-2xl border border-amber-100 bg-amber-50/70 p-3.5">
            <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-amber-600">Aucune photo</p>
              <p className="text-xs font-medium text-amber-700/90">
                Ajoutez-en depuis votre tableau de bord pour attirer plus de
                voyageurs.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Barre de progression + redirection */}
      <div className="mb-7 space-y-2.5">
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-emerald-500 transition-all duration-100 ease-linear"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="text-xs text-slate-400">
          Redirection automatique dans quelques secondes…
        </p>
      </div>

      {/* Bouton principal */}
      <Link
        to="/dashboard"
        onClick={handleManualRedirect}
        className="
          group inline-flex w-full items-center justify-center gap-2.5
          rounded-2xl bg-slate-900 px-6 py-4
          text-sm font-bold text-white
          shadow-lg shadow-slate-200
          transition-all duration-200
          hover:bg-slate-800 hover:shadow-xl hover:shadow-slate-300
          active:scale-[0.98]
        "
      >
        <span>Accéder à mon tableau de bord</span>
        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
      </Link>

      {/* Petit message rassurant */}
      <p className="mt-5 text-xs text-slate-400">
        Vous pourrez modifier vos informations à tout moment.
      </p>
    </div>
  );
}