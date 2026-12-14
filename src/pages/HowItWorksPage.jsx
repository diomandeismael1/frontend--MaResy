import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Home,
  CheckCircle2,
  ShieldCheck,
  MessageSquare,
  Lock,
  Check,
  Building2,
  ArrowRight,
  ArrowLeft,
  Search,
  FileCheck2,
  Clapperboard,
} from 'lucide-react';
import HowItWorks from '../components/common/HowItWorks';
import useSeo from '../hooks/useSeo';

const PILLARS = [
  { value: '4 types de biens', label: 'Résidences, Locations, Maisons & Terrains', icon: Home },
  { value: '100% vérifiés', label: 'Comptes validés par OTP WhatsApp', icon: ShieldCheck },
  { value: 'Visites Réels', label: 'Vidéos immersives & localisation GPS', icon: Clapperboard },
  { value: 'Support 7j/7', label: 'Équipe dédiée à Abidjan', icon: MessageSquare },
];

const GUARANTEES = [
  {
    icon: ShieldCheck,
    title: 'Annonceurs vérifiés par OTP',
    description:
      'Chaque propriétaire, bailleur ou agence immobilière valide son numéro WhatsApp actif avant de pouvoir publier.',
  },
  {
    icon: FileCheck2,
    title: 'Transparence foncière (ACD)',
    description:
      'La vente de maisons et terrains est réservée aux agences et sociétés immobilières avec mention claire du titre foncier.',
  },
  {
    icon: Lock,
    title: 'Réservations encadrées',
    description:
      'Pour les résidences meublées, le suivi du check-in et la règle des 3 heures protègent votre arrivée en cas de non-conformité.',
  },
  {
    icon: MessageSquare,
    title: 'Contact direct & rapide',
    description:
      'Planifiez vos visites en ligne ou contactez directement le propriétaire / l’agence par WhatsApp en un clic.',
  },
];

export default function HowItWorksPage() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useSeo({
    title: 'Comment fonctionne IMOYA',
    description:
      "Découvrez comment louer, réserver une résidence meublée ou acheter un terrain sécurisé avec ACD sur IMOYA en Côte d'Ivoire.",
    canonicalPath: '/comment-fonctionne',
  });

  return (
    <div className="min-h-screen bg-[#F8F6F0]">
      {/* ── Hero IMOYA ── */}
      <div className="bg-gradient-to-br from-[#0E2E26] via-[#123C32] to-[#1A5244] text-white">
        <div className="max-w-5xl mx-auto px-4 py-16 sm:py-20 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-[#E5C78B]/90 hover:text-white text-sm mb-8 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Retour à l'accueil</span>
          </Link>

          <div className="block">
            <span className="inline-flex items-center gap-2 bg-[#E5C78B]/15 border border-[#E5C78B]/35 rounded-full px-4 py-1.5 text-[#E5C78B] text-xs font-semibold uppercase tracking-widest mb-6">
              Simple · Transparent · Sécurisé
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold mb-5 leading-tight tracking-tight">
            Comment fonctionne{' '}
            <span className="text-[#E5C78B]">IMOYA</span> ?
          </h1>

          <p className="text-emerald-100/90 text-base sm:text-lg max-w-2xl mx-auto mb-10 leading-relaxed">
            Que vous recherchiez une résidence meublée, un appartement à louer, une villa ou un
            terrain avec ACD en Côte d’Ivoire, ou que vous souhaitiez publier vos biens, découvrez
            le fonctionnement complet de la plateforme.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              to="/"
              className="bg-[#E5C78B] hover:bg-[#d9b878] text-[#123C32] font-bold px-7 py-3.5 rounded-xl transition-colors shadow-lg text-sm inline-flex items-center justify-center gap-2"
            >
              <Search className="w-4 h-4" />
              <span>Explorer les annonces</span>
            </Link>
            <Link
              to="/register/owner"
              className="bg-white/10 hover:bg-white/20 border border-white/25 text-white font-bold px-7 py-3.5 rounded-xl transition-colors text-sm inline-flex items-center justify-center gap-2"
            >
              <Building2 className="w-4 h-4 text-[#E5C78B]" />
              <span>Publier un bien (Hôte / Agence)</span>
            </Link>
          </div>
        </div>
      </div>

      {/* ── Points clés ── */}
      <div className="bg-white border-b border-slate-200/80">
        <div className="max-w-5xl mx-auto px-4 py-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {PILLARS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="text-center">
                  <div className="w-11 h-11 rounded-2xl bg-[#123C32]/10 text-[#123C32] flex items-center justify-center mx-auto mb-2.5">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="text-base sm:text-lg font-extrabold text-slate-900">{item.value}</div>
                  <div className="text-slate-500 text-xs mt-0.5 leading-snug">{item.label}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ── Composant central HowItWorks (3 parcours + FAQ) ── */}
      <div className="max-w-5xl mx-auto px-4 py-14">
        <HowItWorks compact={false} />
      </div>

      {/* ── Garanties ── */}
      <div className="bg-white border-t border-slate-200/80 py-14">
        <div className="max-w-5xl mx-auto px-4">
          <div className="text-center mb-10">
            <span className="inline-block bg-[#123C32]/10 text-[#123C32] text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full mb-3">
              Nos engagements
            </span>
            <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900">
              Louez, réservez et investissez en toute sérénité
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {GUARANTEES.map((g) => {
              const Icon = g.icon;
              return (
                <div
                  key={g.title}
                  className="bg-[#F8F6F0] rounded-2xl p-5 border border-slate-200/80 hover:border-[#123C32]/30 hover:shadow-md transition-all duration-200"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#123C32] text-[#E5C78B] flex items-center justify-center shadow-xs mb-3">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-bold text-slate-900 mb-2 text-sm">{g.title}</h3>
                  <p className="text-slate-600 text-xs leading-relaxed">{g.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ── Comparaison Clients / Propriétaires & Agences ── */}
      <div className="max-w-5xl mx-auto px-4 py-14">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-extrabold text-slate-900">
            Que vous cherchiez ou proposiez un bien…
          </h2>
          <p className="text-slate-500 mt-2 text-sm">
            IMOYA accompagne chaque profil sur le marché immobilier ivoirien.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Carte Clients / Locataires / Acquéreurs */}
          <div className="bg-white rounded-3xl p-7 border border-slate-200 shadow-sm flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-[#123C32]/10 text-[#123C32] flex items-center justify-center mb-4">
                <Search className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-extrabold text-slate-900 mb-2">
                Pour les clients, locataires & acquéreurs
              </h3>
              <p className="text-slate-600 text-sm mb-5 leading-relaxed">
                Filtrez par commune, budget, superficie ou titre foncier (ACD), visionnez les
                visites vidéo (Réels) et contactez directement l’annonceur.
              </p>
              <ul className="space-y-2.5 mb-6">
                {[
                  'Inscription et recherche 100% gratuites',
                  'Visites vidéo immersives et carte interactive',
                  'Demandes de visite et contact WhatsApp direct',
                  'Réservation sécurisée de résidences meublées',
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2.5 text-sm text-slate-700">
                    <Check className="w-4 h-4 text-[#123C32] shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <Link
              to="/"
              className="inline-flex items-center justify-center gap-2 bg-[#123C32] hover:bg-[#0E2E26] text-white font-semibold px-5 py-3 rounded-xl text-sm transition-colors"
            >
              <span>Rechercher un bien</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Carte Propriétaires, Bailleurs & Agences */}
          <div className="bg-gradient-to-br from-[#0E2E26] to-[#123C32] text-white rounded-3xl p-7 border border-[#1C4D41] shadow-md flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-[#E5C78B]/15 border border-[#E5C78B]/40 text-[#E5C78B] flex items-center justify-center mb-4">
                <Building2 className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-extrabold text-white mb-2">
                Pour les hôtes, bailleurs & agences
              </h3>
              <p className="text-emerald-100/90 text-sm mb-5 leading-relaxed">
                Publiez vos résidences, locations, villas et terrains en quelques minutes avec
                photos, vidéos Réels et vitrine publique dédiée.
              </p>
              <ul className="space-y-2.5 mb-6">
                {[
                  'Formulaire multi-étapes adapté à chaque type de bien',
                  'Profil public professionnel avec toutes vos annonces',
                  'Gestion centralisée des visites et réservations',
                  'Rappels automatiques WhatsApp et notifications push',
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2.5 text-sm text-emerald-50">
                    <CheckCircle2 className="w-4 h-4 text-[#E5C78B] shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <Link
              to="/register/owner"
              className="inline-flex items-center justify-center gap-2 bg-[#E5C78B] hover:bg-[#d9b878] text-[#123C32] font-bold px-5 py-3 rounded-xl text-sm transition-colors"
            >
              <span>Créer un compte Propriétaire / Agence</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
