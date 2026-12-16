import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import {
  Home,
  ArrowLeft,
  Compass,
  DoorClosed,
  DoorOpen,
  Sparkles,
  RefreshCw,
  Key,
  HelpCircle,
  CreditCard,
  User,
  PartyPopper,
  Ghost
} from 'lucide-react';
import useSeo from '../hooks/useSeo';
import { useFeatureFlags } from '../hooks/useFeatureFlags';


export default function NotFound() {
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { monetizationEnabled } = useFeatureFlags();

  // Scroll to top on load
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useSeo({
    title: 'Page introuvable (404)',
    description: "Cette page n'existe pas ou l'annonce n'est plus disponible sur IMOYA.",
    noIndex: true,
  });

  // Excuse generator state

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-100 text-slate-800 relative overflow-hidden py-12 px-4 sm:px-6 lg:px-8 flex flex-col justify-center">
      {/* Cercles d'ambiance en arrière-plan */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 -left-40 w-96 h-96 bg-rose-200/40 rounded-full blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/3 -right-32 w-80 h-80 bg-orange-200/40 rounded-full blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 left-1/3 w-96 h-96 bg-pink-100/50 rounded-full blur-3xl"
      />

      <div className="max-w-4xl mx-auto w-full relative z-10">

        {/* En-tête Badge 404 */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#123C32]/10 border border-[#123C32]/20 text-[#123C32] text-xs sm:text-sm font-semibold shadow-xs mb-4">
            <Ghost className="w-4 h-4 text-[#123C32]" />
            <span>Page introuvable</span>
          </div>

          {/* Grand numéro 404 avec animation & illustration */}
          <div className="relative inline-block select-none my-2">
            <h1 className="text-8xl sm:text-9xl md:text-[11rem] font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-[#0E2E26] via-[#123C32] to-[#28665A] drop-shadow-sm leading-none">
              404
            </h1>
            <div className="absolute -top-3 -right-4 sm:-right-8 bg-[#E5C78B] text-[#0E2E26] text-xs font-black px-3 py-1 rounded-full shadow-md rotate-12 border-2 border-white flex items-center gap-1">
              <Key className="w-3.5 h-3.5" />
              <span>Logement égaré</span>
            </div>
          </div>

          {/* Titre et description principale */}
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-900 mt-2 mb-3 flex items-center justify-center gap-2">
            <span>Oups ! Cette porte ne mène nulle part</span>
            <DoorOpen className="w-8 h-8 text-[#123C32] shrink-0" />
          </h2>
          <p className="max-w-2xl mx-auto text-sm sm:text-base text-slate-600 leading-relaxed">
            Même avec notre meilleur GPS immobilier, impossible de trouver cette pièce au cadastre.
            Soit le bail a expiré dans une autre dimension, soit l’adresse n’a jamais été construite !
          </p>
        </div>

        {/* ── BOUTONS D'ACTION PRINCIPAUX (REDirection vers la page principale) ── */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 mb-12">
          {/* Bouton principal de redirection vers la page d'accueil */}
          <Link
            id="notfound-home-button"
            to="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-3 bg-[#123C32] hover:bg-[#0E2E26] text-white font-bold text-base px-8 py-3.5 rounded-2xl shadow-lg hover:-translate-y-0.5 active:translate-y-0 active:scale-95 transition-all duration-200 group cursor-pointer"
          >
            <Home className="w-5 h-5 text-[#E5C78B] group-hover:scale-110 transition-transform" />
            <span>Retour à l'accueil</span>
            <Sparkles className="w-4 h-4 text-[#E5C78B]" />
          </Link>

          {/* Bouton retour arrière */}
          <button
            id="notfound-back-button"
            type="button"
            onClick={() => navigate(-1)}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200/90 font-semibold text-base px-6 py-3.5 rounded-2xl shadow-sm hover:shadow hover:border-slate-300 transition-all duration-200 active:scale-95 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5 text-slate-500" />
            <span>Page précédente</span>
          </button>
        </div>

        {/* ── SECTION AMUSANTE 1 : LE MINI-JEU DES 3 PORTES ── */}
        

        {/* ── SECTION AMUSANTE 2 : GÉNÉRATEUR D'EXCUSES D'AGENT IMMOBILIER ── */}

        {/* ── RACCOURCIS UTILES ── */}
        <div className="bg-slate-100/80 rounded-2xl p-6 text-center border border-slate-200/60">
          <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4">
            Besoin d'un itinéraire direct ? Voici quelques portes sûres :
          </h4>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold bg-white hover:bg-slate-50 text-slate-700 px-4 py-2 rounded-xl border border-slate-200/80 shadow-xs hover:border-slate-300 transition-all"
            >
              <Compass className="w-4 h-4 text-rose-500" />
              <span>Explorer les logements</span>
            </Link>

            <Link
              to="/comment-fonctionne"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold bg-white hover:bg-slate-50 text-slate-700 px-4 py-2 rounded-xl border border-slate-200/80 shadow-xs hover:border-slate-300 transition-all"
            >
              <HelpCircle className="w-4 h-4 text-amber-500" />
              <span>Comment ça marche</span>
            </Link>

            {monetizationEnabled && user?.role !== 'client' && (
              <Link
                to="/subscriptions"
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold bg-white hover:bg-slate-50 text-slate-700 px-4 py-2 rounded-xl border border-slate-200/80 shadow-xs hover:border-slate-300 transition-all"
              >
                <CreditCard className="w-4 h-4 text-emerald-500" />
                <span>Nos Formules & Tarifs</span>
              </Link>
            )}

            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold bg-white hover:bg-slate-50 text-slate-700 px-4 py-2 rounded-xl border border-slate-200/80 shadow-xs hover:border-slate-300 transition-all"
            >
              <User className="w-4 h-4 text-indigo-500" />
              <span>Espace Connexion</span>
            </Link>
          </div>
        </div>

      </div>
    </main>
  );
}
