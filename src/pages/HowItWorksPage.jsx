import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  Home,
  KeyRound,
  LandPlot,
  Play,
  ShieldCheck,
  Smartphone,
  MessageCircle,
  MapPin,
  Rocket,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  Sparkles,
  BellRing,
  CreditCard,
  BadgeCheck,
} from 'lucide-react';
import HowItWorks from '../components/common/HowItWorks';

const PLATFORM_HIGHLIGHTS = [
  {
    value: '4 Univers',
    label: 'Locations, Résidences, Ventes & Terrains',
    icon: Building2,
  },
  {
    value: 'Reels HD',
    label: 'Visites vidéo immersives plein écran',
    icon: Play,
  },
  {
    value: 'OTP WhatsApp',
    label: 'Comptes propriétaires & agences vérifiés',
    icon: ShieldCheck,
  },
  {
    value: '100% FCFA',
    label: 'Wave, Orange Money & MTN MoMo',
    icon: CreditCard,
  },
];

const REAL_ESTATE_UNIVERSES = [
  {
    id: 'rentals',
    icon: Building2,
    badge: 'Location Mensuelle',
    unit: 'Loyer / mois (FCFA)',
    title: 'Maisons, Studios & Appartements à Louer',
    description:
      'Trouvez votre logement principal avec affichage clair du loyer mensuel, du nombre de mois de caution et d’avance, ainsi que des conditions d’entrée.',
    features: [
      'Détail transparent : loyer mensuel, caution et avance',
      'Demande de visite en ligne avec choix de la date',
      'Contact direct WhatsApp avec le bailleur ou l’agence',
    ],
    ctaLabel: 'Voir les locations mensuelles',
    ctaLink: '/',
  },
  {
    id: 'residences',
    icon: KeyRound,
    badge: 'Court & Moyen Séjour',
    unit: 'Tarif / nuit (FCFA)',
    title: 'Résidences Meublées & Séjours',
    description:
      'Réservez des appartements et villas entièrement équipés pour vos séjours d’affaires, vacances ou week-ends à Abidjan, Assinie et à l’intérieur du pays.',
    features: [
      'Réservation en ligne selon vos dates d’arrivée et de départ',
      'Paiement Mobile Money protégé par séquestre (Escrow)',
      'Fonds libérés à l’hôte uniquement après votre entrée dans les lieux',
    ],
    ctaLabel: 'Explorer les résidences',
    ctaLink: '/',
  },
  {
    id: 'sale_house',
    icon: Home,
    badge: 'Acquisition Bâtie',
    unit: 'Prix de vente (FCFA)',
    title: 'Maisons, Villas & Duplex à Vendre',
    description:
      'Investissez dans la pierre auprès de propriétaires particuliers ou de promoteurs et agences immobilières immatriculées au RCCM.',
    features: [
      'Superficie en m², nombre de pièces et localisation GPS exacte',
      'Vitrine publique du vendeur avec l’ensemble de son portefeuille',
      'Planification de visite sur place et négociation directe',
    ],
    ctaLabel: 'Voir les maisons à vendre',
    ctaLink: '/',
  },
  {
    id: 'lands',
    icon: LandPlot,
    badge: 'Foncier & Parcelles',
    unit: 'Vente ou Location de Terrain',
    title: 'Terrains Urbains, Lots & Parcelles',
    description:
      'Achetez ou louez un terrain en filtrant selon la sécurité juridique du document foncier et l’état de viabilisation du site.',
    features: [
      'Filtre par titre : ACD, Titre Foncier, Attestation villageoise, CMPF',
      'Indication de viabilisation (eau, électricité, accès voirie) et surface m²',
      'Repérage géographique précis sur la carte interactive IMOYA',
    ],
    ctaLabel: 'Découvrir les terrains',
    ctaLink: '/',
  },
];

const ECOSYSTEM_PILLARS = [
  {
    icon: Play,
    badge: 'Immersion Vidéo',
    title: 'IMOYA Reels & Commentaires en direct',
    description:
      'Visitez chaque bien en vidéo verticale plein écran avant même de vous déplacer. Posez vos questions en commentaire sous la vidéo : une notification vous ramène directement à la discussion dès que le propriétaire vous répond.',
  },
  {
    icon: BadgeCheck,
    badge: 'Confiance & Transparence',
    title: 'Vitrine Publique Propriétaire & Agence',
    description:
      'Accédez en un clic au profil public de chaque annonceur : identité vérifiée, raison sociale et numéro RCCM pour les entreprises, statistiques d’annonces actives et catalogue complet de ses autres biens.',
  },
  {
    icon: MessageCircle,
    badge: 'Mise en Relation Instantanée',
    title: 'Demandes de Visite & WhatsApp en 1 clic',
    description:
      'Planifiez vos rendez-vous de visite depuis l’application ou démarrez une conversation WhatsApp pré-remplie avec la référence du bien pour échanger rapidement avec le propriétaire.',
  },
  {
    icon: ShieldCheck,
    badge: 'Sécurité Multi-Niveaux',
    title: 'Validation OTP WhatsApp & Séquestre Mobile Money',
    description:
      'Chaque compte est validé par code OTP à 6 chiffres sur WhatsApp. Les paiements d’abonnements, de Boosts et de réservations s’effectuent en FCFA via Wave, Orange Money et MTN MoMo.',
  },
  {
    icon: BellRing,
    badge: 'Temps Réel Web & Android',
    title: 'Notifications Push & Suivi Continu',
    description:
      'Sur le Web comme sur l’application Android IMOYA, recevez des alertes instantanées pour chaque nouvelle demande de visite, confirmation de réservation ou réponse à vos commentaires.',
  },
  {
    icon: Rocket,
    badge: 'Visibilité Accélérée',
    title: 'Mise en avant « En vogue & À la Une »',
    description:
      'Les propriétaires et agences peuvent propulser leurs annonces stratégiques en tête de liste et dans l’encart Sponsorisé grâce aux crédits Boost inclus dans leurs forfaits.',
  },
];

const HOST_PLANS_SUMMARY = [
  {
    name: 'Plan Gratuit (Free)',
    price: '0 FCFA',
    period: '/ mois',
    quota: '1 annonce active simultanée',
    boosts: 'Visibilité standard Carte & Reels',
    audience: 'Idéal pour un particulier mettant un bien unique en location ou en vente.',
    highlight: false,
  },
  {
    name: 'Plan Starter',
    price: '9 900 FCFA',
    period: '/ mois',
    quota: 'Jusqu’à 3 annonces actives',
    boosts: '1 Boost Express (3 jours) offert / mois',
    audience: 'Conçu pour les propriétaires multi-biens et bailleurs réguliers.',
    highlight: false,
  },
  {
    name: 'Plan Pro',
    price: '29 900 FCFA',
    period: '/ mois',
    quota: 'Jusqu’à 15 annonces actives',
    boosts: '2 Boosts Semaine (7 jours) offerts / mois',
    audience: 'Pour les agences immobilières, résidences meublées et cabinets de gestion.',
    highlight: true,
  },
  {
    name: 'Plan Entreprise',
    price: '69 900 FCFA',
    period: '/ mois',
    quota: 'Annonces actives illimitées',
    boosts: '5 Boosts Mois (30 jours) offerts / mois',
    audience: 'Pour les promoteurs immobiliers, aménageurs fonciers et grands réseaux.',
    highlight: false,
  },
];

export default function HowItWorksPage() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <main className="min-h-screen bg-[#F8F6F0] text-slate-900">
      {/* ── 1. HERO EXÉCUTIF IMOYA ── */}
      <header className="relative overflow-hidden bg-gradient-to-br from-[#123C32] via-[#194D40] to-[#28665A] text-white border-b border-[#28665A]">
        <div
          className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-[#E5C78B]/15 blur-3xl pointer-events-none"
          aria-hidden="true"
        />
        <div
          className="absolute -bottom-32 -left-32 w-96 h-96 rounded-full bg-emerald-400/10 blur-3xl pointer-events-none"
          aria-hidden="true"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 text-center">
          <div className="flex justify-center mb-6">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-emerald-100/90 hover:text-[#E5C78B] bg-white/10 hover:bg-white/15 border border-white/15 px-4 py-2 rounded-full transition"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Retour à l’accueil</span>
            </Link>
          </div>

          <div className="inline-flex items-center gap-2 bg-[#E5C78B]/15 border border-[#E5C78B]/40 rounded-full px-4 py-1.5 text-[#E5C78B] text-xs font-extrabold uppercase tracking-widest mb-5">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>La Plateforme Immobilière Nouvelle Génération en Côte d’Ivoire</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight mb-5 leading-tight max-w-4xl mx-auto">
            Comment fonctionne l’écosystème{' '}
            <span className="text-[#E5C78B]">IMOYA</span> ?
          </h1>

          <p className="text-emerald-50/90 text-sm sm:text-lg max-w-2xl mx-auto mb-9 leading-relaxed">
            De la découverte en vidéo <strong>Reels</strong> à la prise de rendez-vous de visite,
            en passant par la réservation de résidences meublées et la vérification des titres
            fonciers (ACD, Titre Foncier), découvrez comment IMOYA sécurise et accélère vos projets immobiliers.
          </p>

          {/* Boutons d'action principaux */}
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
            <Link
              to="/"
              className="inline-flex items-center gap-2 bg-[#E5C78B] hover:bg-[#d8b774] text-[#123C32] font-black px-6 py-3.5 rounded-2xl transition shadow-lg text-xs sm:text-sm"
            >
              <MapPin className="w-4 h-4" aria-hidden="true" />
              <span>Explorer les biens sur la carte</span>
            </Link>
            <Link
              to="/reels"
              className="inline-flex items-center gap-2 bg-white/12 hover:bg-white/20 border border-white/25 text-white font-bold px-6 py-3.5 rounded-2xl transition text-xs sm:text-sm"
            >
              <Play className="w-4 h-4 text-[#E5C78B]" aria-hidden="true" />
              <span>Visiter en vidéo (Reels)</span>
            </Link>
            <Link
              to="/register/owner"
              className="inline-flex items-center gap-2 bg-white/12 hover:bg-white/20 border border-white/25 text-white font-bold px-6 py-3.5 rounded-2xl transition text-xs sm:text-sm"
            >
              <Building2 className="w-4 h-4 text-[#E5C78B]" aria-hidden="true" />
              <span>Publier une annonce</span>
            </Link>
          </div>
        </div>
      </header>

      {/* ── 2. BANDEAU DES PILIERS CLÉS ── */}
      <section
        aria-label="Points clés de la plateforme IMOYA"
        className="bg-white border-b border-[#E7E8E3] shadow-2xs"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {PLATFORM_HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.value}
                  className="flex items-center gap-3.5 p-4 rounded-2xl bg-[#F8F6F0]/70 border border-[#E7E8E3]"
                >
                  <div className="w-11 h-11 rounded-2xl bg-[#123C32] text-[#E5C78B] flex items-center justify-center shrink-0 shadow-xs">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-base sm:text-lg font-black text-slate-900 leading-tight">
                      {item.value}
                    </p>
                    <p className="text-xs text-slate-600 leading-snug mt-0.5">{item.label}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── 3. LES 4 UNIVERS IMMOBILIERS D'IMOYA ── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="inline-flex items-center gap-1.5 bg-[#123C32]/10 text-[#123C32] border border-[#123C32]/20 text-xs font-extrabold uppercase tracking-widest px-3.5 py-1.5 rounded-full mb-3">
            Catalogue Unifié
          </span>
          <h2 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight mb-3">
            4 univers immobiliers réunis sur une seule plateforme
          </h2>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
            Contrairement aux sites généralistes, IMOYA adapte ses filtres, ses fiches techniques
            et son mode de mise en relation à la nature exacte de chaque bien immobilier.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {REAL_ESTATE_UNIVERSES.map((universe) => {
            const Icon = universe.icon;
            return (
              <article
                key={universe.id}
                className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E7E8E3] shadow-xs hover:shadow-md hover:border-[#C9A867]/60 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                    <div className="inline-flex items-center gap-2.5">
                      <div className="w-12 h-12 rounded-2xl bg-[#123C32] text-[#E5C78B] flex items-center justify-center shadow-xs">
                        <Icon className="w-6 h-6" aria-hidden="true" />
                      </div>
                      <div>
                        <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#28665A] block">
                          {universe.badge}
                        </span>
                        <span className="text-xs font-semibold text-slate-500">
                          {universe.unit}
                        </span>
                      </div>
                    </div>
                  </div>

                  <h3 className="text-xl font-black text-slate-900 mb-2.5">
                    {universe.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed mb-5">
                    {universe.description}
                  </p>

                  <ul className="space-y-2.5 mb-6 pt-4 border-t border-[#E7E8E3]/80">
                    {universe.features.map((feat, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 font-medium">
                        <CheckCircle2
                          className="w-4 h-4 text-[#28665A] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <Link
                    to={universe.ctaLink}
                    className="inline-flex items-center gap-2 text-xs sm:text-sm font-black text-[#123C32] hover:text-[#28665A] group"
                  >
                    <span>{universe.ctaLabel}</span>
                    <ArrowRight
                      className="w-4 h-4 transition-transform group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* ── 4. PARCOURS ÉTAPE PAR ÉTAPE INTERACTIF (HowItWorks) ── */}
      <section className="py-14 sm:py-16 bg-white border-y border-[#E7E8E3]">
        <HowItWorks compact={false} />
      </section>

      {/* ── 5. ÉCOSYSTÈME TECHNOLOGIQUE & GARANTIES DE SÉCURITÉ ── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="inline-flex items-center gap-1.5 bg-[#28665A]/10 text-[#123C32] border border-[#28665A]/20 text-xs font-extrabold uppercase tracking-widest px-3.5 py-1.5 rounded-full mb-3">
            Technologie & Confiance
          </span>
          <h2 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight mb-3">
            Ce qui rend IMOYA unique au quotidien
          </h2>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
            Chaque fonctionnalité a été pensée pour répondre aux réalités du marché immobilier
            ivoirien : rapidité, transparence du propriétaire et paiements locaux sécurisés.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {ECOSYSTEM_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <article
                key={pillar.title}
                className="bg-white rounded-3xl p-6 border border-[#E7E8E3] shadow-xs hover:shadow-md transition-all flex flex-col"
              >
                <div className="flex items-center justify-between gap-2 mb-4">
                  <div className="w-11 h-11 rounded-2xl bg-[#F8F6F0] border border-[#E7E8E3] text-[#123C32] flex items-center justify-center">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <span className="text-[11px] font-bold text-[#28665A] bg-[#28665A]/10 px-2.5 py-1 rounded-full">
                    {pillar.badge}
                  </span>
                </div>
                <h3 className="text-base sm:text-lg font-black text-slate-900 mb-2">
                  {pillar.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed flex-1">
                  {pillar.description}
                </p>
              </article>
            );
          })}
        </div>
      </section>

      {/* ── 6. SYNTHÈSE DES FORFAITS PROPRIÉTAIRES & AGENCES ── */}
      <section className="bg-white border-t border-[#E7E8E3] py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 bg-[#E5C78B]/25 text-[#123C32] border border-[#C9A867]/40 text-xs font-extrabold uppercase tracking-widest px-3.5 py-1.5 rounded-full mb-3">
                <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
                Pour les Propriétaires, Bailleurs & Agences
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                Des quotas d’annonces et Boosts adaptés à votre portefeuille
              </h2>
              <p className="text-slate-600 text-sm mt-2 leading-relaxed">
                Démarrez gratuitement avec 1 annonce active, puis évoluez à votre rythme avec
                activation instantanée par <strong>Wave</strong>, <strong>Orange Money</strong> ou <strong>MTN MoMo</strong>.
              </p>
            </div>

            <Link
              to="/pricing"
              className="inline-flex items-center gap-2 self-start md:self-auto bg-[#123C32] hover:bg-[#28665A] text-white font-black text-xs sm:text-sm px-5 py-3 rounded-2xl transition shadow-sm shrink-0"
            >
              <span>Comparer les forfaits en détail</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {HOST_PLANS_SUMMARY.map((plan) => (
              <article
                key={plan.name}
                className={`rounded-3xl p-6 flex flex-col justify-between border transition-all ${
                  plan.highlight
                    ? 'bg-gradient-to-b from-[#123C32] to-[#1d5246] text-white border-[#123C32] shadow-xl'
                    : 'bg-[#F8F6F0]/70 text-slate-900 border-[#E7E8E3]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <h3 className="font-black text-base">{plan.name}</h3>
                    {plan.highlight && (
                      <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#E5C78B] text-[#123C32]">
                        Populaire
                      </span>
                    )}
                  </div>

                  <div className="flex items-baseline gap-1 mb-4">
                    <span className="text-2xl font-black">{plan.price}</span>
                    <span
                      className={`text-xs font-semibold ${
                        plan.highlight ? 'text-emerald-200' : 'text-slate-500'
                      }`}
                    >
                      {plan.period}
                    </span>
                  </div>

                  <div
                    className={`text-xs font-bold px-3 py-2 rounded-xl mb-3 ${
                      plan.highlight
                        ? 'bg-white/10 text-[#E5C78B] border border-white/15'
                        : 'bg-white text-[#123C32] border border-[#E7E8E3]'
                    }`}
                  >
                    {plan.quota}
                  </div>

                  <p
                    className={`text-xs font-semibold mb-3 flex items-center gap-1.5 ${
                      plan.highlight ? 'text-emerald-100' : 'text-[#28665A]'
                    }`}
                  >
                    <Rocket className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{plan.boosts}</span>
                  </p>
                </div>

                <p
                  className={`text-xs leading-relaxed pt-3 border-t ${
                    plan.highlight
                      ? 'text-emerald-100/80 border-white/15'
                      : 'text-slate-500 border-[#E7E8E3]'
                  }`}
                >
                  {plan.audience}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
