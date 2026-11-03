import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  CalendarCheck,
  ShieldCheck,
  MessageCircle,
  Play,
  MapPin,
  Building2,
  Rocket,
  CreditCard,
  CheckCircle2,
  ArrowRight,
  ChevronDown,
  Home,
  KeyRound,
  Sparkles,
} from 'lucide-react';

// ── Données des parcours par profil ─────────────────────────────

const CLIENT_RENT_BUY_STEPS = [
  {
    number: '01',
    icon: Search,
    badge: 'Exploration & Reels',
    title: 'Explorez par Carte, Filtres ou Vidéos Reels',
    description:
      'Parcourez les maisons en location mensuelle, villas en vente et terrains vérifiés. ' +
      'Filtrez par commune, budget en FCFA, superficie ou type de titre foncier (ACD, Titre Foncier) ' +
      'et visitez les biens en vidéo plein écran dans l’onglet Reels.',
    details: [
      '4 catégories : Location mensuelle, Résidences, Vente maisons & Terrains',
      'Immersion vidéo verticale via IMOYA Reels avec commentaires en direct',
      'Carte interactive précise par ville, commune et quartier',
      'Filtres fonciers dédiés : ACD, Titre Foncier, viabilisation, superficie m²',
    ],
  },
  {
    number: '02',
    icon: Building2,
    badge: 'Transparence',
    title: 'Consultez la vitrine du propriétaire ou de l’agence',
    description:
      'Chaque annonce affiche le profil public du propriétaire ou de l’agence immobilière : ' +
      'statut vérifié, numéro RCCM pour les sociétés, catalogue complet de ses autres biens ' +
      'et coordonnées directes.',
    details: [
      'Vitrine publique dédiée avec toutes les annonces actives de l’annonceur',
      'Distinction claire entre Particulier vérifié et Société / Agence (RCCM)',
      'Conditions financières transparentes (loyer, caution, avance, prix de vente)',
      'Questions-réponses publiques sous les vidéos et annonces',
    ],
  },
  {
    number: '03',
    icon: CalendarCheck,
    badge: 'Contact & Visite',
    title: 'Planifiez une visite ou discutez sur WhatsApp',
    description:
      'Envoyez une demande de visite à la date et au créneau de votre choix directement depuis l’annonce, ' +
      'ou contactez immédiatement le propriétaire en un clic sur WhatsApp avec un message pré-rempli.',
    details: [
      'Planification de visite en ligne avec suivi du statut (En attente, Confirmée)',
      'Bouton WhatsApp direct avec référence automatique de l’annonce',
      'Notifications push instantanées dès que le propriétaire répond',
      'Espace « Mes Visites » dédié pour retrouver tous vos rendez-vous',
    ],
  },
  {
    number: '04',
    icon: KeyRound,
    badge: 'Concrétisation',
    title: 'Visitez sur place et concrétisez en confiance',
    description:
      'Rencontrez le bailleur ou l’agence lors de la visite confirmée, vérifiez les lieux ' +
      'et les documents afférents au bien, puis finalisez votre location ou acquisition en toute sérénité.',
    details: [
      'Aucun frais d’inscription ni abonnement pour les chercheurs de biens',
      'Coordonnées directes du propriétaire disponibles à tout moment',
      'Historique complet de vos favoris et de vos demandes de visite',
      'Possibilité de signaler toute annonce non conforme à notre équipe',
    ],
  },
];

const TRAVELER_RESIDENCE_STEPS = [
  {
    number: '01',
    icon: Play,
    badge: 'Découverte',
    title: 'Trouvez votre résidence meublée idéale',
    description:
      'Sélectionnez l’onglet « Résidences meublées » ou explorez les Reels vidéo pour ' +
      'découvrir des appartements et villas meublés à Abidjan, Assinie, Yamoussoukro et partout en Côte d’Ivoire.',
    details: [
      'Tarifs affichés clairement par nuitée en FCFA',
      'Vérification de la capacité d’accueil, du nombre de pièces et des équipements',
      'Visite vidéo immersive avant même de réserver',
      'Consultation des avis et de la vitrine de l’hôte',
    ],
  },
  {
    number: '02',
    icon: CalendarCheck,
    badge: 'Disponibilité',
    title: 'Sélectionnez vos dates d’arrivée et de départ',
    description:
      'Choisissez vos dates de séjour et le nombre de voyageurs. Le système vérifie ' +
      'instantanément la disponibilité du logement et calcule le montant exact du séjour sans frais cachés.',
    details: [
      'Calcul automatique du prix total selon le nombre de nuits',
      'Blocage immédiat des dates réservées sur le calendrier',
      'Récapitulatif détaillé avant validation',
      'Contact WhatsApp disponible avec l’hôte pour toute question préalable',
    ],
  },
  {
    number: '03',
    icon: CreditCard,
    badge: 'Mobile Money & Séquestre',
    title: 'Réglez en FCFA avec protection par séquestre',
    description:
      'Payez facilement via Wave, Orange Money ou MTN MoMo. Vos fonds sont conservés ' +
      'en sécurité sur le compte séquestre IMOYA et ne sont débloqués au propriétaire qu’après votre entrée dans les lieux.',
    details: [
      'Paiement local instantané : Wave, Orange Money, MTN MoMo',
      'Protection par séquestre (Escrow) jusqu’à la confirmation du séjour',
      'Reçu et statut de réservation accessibles dans « Mes Réservations »',
      'Notifications push à chaque étape de validation',
    ],
  },
  {
    number: '04',
    icon: Home,
    badge: 'Séjour serein',
    title: 'Profitez de votre séjour et partagez votre avis',
    description:
      'Accédez à votre résidence meublée en toute tranquillité. À la fin du séjour, ' +
      'le versement est libéré à l’hôte et vous pouvez évaluer votre expérience pour guider la communauté.',
    details: [
      'Accès direct au téléphone et au WhatsApp de l’hôte',
      'Assistance IMOYA en cas d’imprévu à l’arrivée',
      'Notation et commentaires vérifiés après le séjour',
      'Historique complet de vos réservations passées et à venir',
    ],
  },
];

const HOST_OWNER_STEPS = [
  {
    number: '01',
    icon: ShieldCheck,
    badge: 'Inscription & OTP WhatsApp',
    title: 'Créez votre compte Particulier ou Société vérifié',
    description:
      'Inscrivez-vous en tant que propriétaire individuel ou société/agence immobilière (avec RCCM et Identifiant Fiscal). ' +
      'Validez votre numéro en quelques secondes grâce au code OTP à 6 chiffres reçu sur WhatsApp.',
    details: [
      'Validation de sécurité immédiate par code OTP WhatsApp',
      'Support des comptes Particuliers et Sociétés / Agences agréées',
      'Création automatique de votre vitrine publique professionnelle',
      '1 annonce active gratuite dès l’ouverture du compte (Plan Free)',
    ],
  },
  {
    number: '02',
    icon: Sparkles,
    badge: 'Publication Unifiée',
    title: 'Publiez vos biens avec photos, vidéos Reels & GPS',
    description:
      'Utilisez notre assistant de création unifié pour publier une location mensuelle, une résidence meublée, ' +
      'une maison en vente ou un terrain. Ajoutez vos photos HD, une vidéo verticale Reel et la position exacte sur la carte.',
    details: [
      'Formulaire intelligent adapté au type de bien (caution/avance, nuitée, ACD/Titre Foncier)',
      'Diffusion automatique de votre vidéo dans le flux IMOYA Reels',
      'Géolocalisation interactive sur carte pour rassurer vos clients',
      'Modification et mise à jour du statut (Disponible, Loué, Vendu) en 1 clic',
    ],
  },
  {
    number: '03',
    icon: MessageCircle,
    badge: 'Pilotage Temps Réel',
    title: 'Gérez vos visites, réservations et contacts WhatsApp',
    description:
      'Depuis votre Tableau de bord, acceptez ou déclinez les demandes de visite, suivez vos réservations ' +
      'de résidences meublées et relancez directement vos prospects sur WhatsApp en un clic.',
    details: [
      'Alertes Push Android & notifications à chaque nouvelle demande ou commentaire',
      'Bouton de relance directe WhatsApp sur chaque demande de visite reçue',
      'Suivi du portefeuille actif en FCFA et du taux de réponse',
      'Réponse directe aux commentaires des clients sous vos vidéos Reels',
    ],
  },
  {
    number: '04',
    icon: Rocket,
    badge: 'Croissance & Boost',
    title: 'Développez votre visibilité avec les Packs & Boosts',
    description:
      'Passez aux forfaits Starter (3 annonces), Pro (15 annonces) ou Entreprise (Illimité) payables par Mobile Money, ' +
      'et utilisez vos crédits Boost pour propulser vos biens dans la section « En vogue & À la Une ».',
    details: [
      'Forfaits flexibles payables via Wave, Orange Money et MTN MoMo',
      'Crédits Boost inclus chaque mois dans les offres Starter, Pro et Entreprise',
      'Positionnement prioritaire en tête des recherches et encart Sponsorisé',
      'Versement sécurisé des revenus de résidences meublées après séjour',
    ],
  },
];

// ── Questions fréquentes cohérentes avec la plateforme ──────────

const FAQ_BY_TAB = {
  client: [
    {
      q: 'L’utilisation d’IMOYA est-elle payante pour chercher un logement ou un terrain ?',
      a: 'Non, la recherche d’annonces, le visionnage des vidéos Reels, la prise de rendez-vous pour une visite et la mise en relation directe par WhatsApp avec les propriétaires ou agences sont 100 % gratuits pour les clients.',
    },
    {
      q: 'Comment planifier une visite ou contacter directement le propriétaire ?',
      a: 'Sur la fiche de chaque bien, vous disposez d’un module pour demander une visite à la date souhaitée ainsi qu’un bouton « Contacter sur WhatsApp » et « Voir le profil » permettant de joindre immédiatement l’annonceur et de consulter toutes ses autres offres.',
    },
    {
      q: 'Comment sont vérifiées les annonces de terrains et de maisons en vente ?',
      a: 'Les propriétaires et agences renseignent la nature exacte du document foncier (ACD, Titre Foncier, Attestation villageoise, CMPF), la superficie en m² et l’état de viabilisation. Les comptes Sociétés/Agences affichent également leur numéro RCCM sur leur vitrine publique.',
    },
    {
      q: 'Comment fonctionnent les vidéos dans l’onglet Reels ?',
      a: 'L’onglet Reels vous permet de visiter les biens en vidéo plein écran, d’aimer ou sauvegarder une annonce en favori, de poser vos questions en commentaire et d’ouvrir la fiche complète du bien en un geste.',
    },
  ],
  traveler: [
    {
      q: 'Comment fonctionne le paiement d’une résidence meublée ?',
      a: 'Vous réglez votre réservation en FCFA via Mobile Money (Wave, Orange Money ou MTN MoMo). Le montant est conservé en séquestre par IMOYA et n’est reversé à l’hôte qu’une fois votre entrée dans les lieux effective.',
    },
    {
      q: 'Puis-je échanger avec l’hôte avant ou après ma réservation ?',
      a: 'Oui ! Vous pouvez consulter la vitrine publique de l’hôte et le contacter en un clic sur WhatsApp ou par téléphone pour préciser votre heure d’arrivée ou poser vos questions.',
    },
    {
      q: 'Où retrouver le suivi de mes réservations et de mes visites ?',
      a: 'Depuis votre menu personnel, les espaces « Mes Réservations » et « Mes Visites » centralisent l’état de vos séjours, vos reçus et vos prochains rendez-vous avec alertes push en temps réel.',
    },
  ],
  host: [
    {
      q: 'Combien d’annonces puis-je publier gratuitement ?',
      a: 'Le Plan Gratuit (Free) à 0 FCFA/mois vous permet d’avoir 1 annonce active simultanément avec accès complet à la carte, aux Reels vidéo et aux demandes de visite. Pour publier davantage de biens simultanément, vous pouvez passer au Plan Starter (jusqu’à 3 annonces), Pro (jusqu’à 15 annonces) ou Entreprise (illimité).',
    },
    {
      q: 'Pourquoi la vérification par code OTP WhatsApp est-elle demandée ?',
      a: 'La validation par code OTP WhatsApp à 6 chiffres garantit que chaque propriétaire, bailleur ou agence dispose d’un numéro actif et joignable par les clients, éliminant les faux profils sur la plateforme.',
    },
    {
      q: 'Comment fonctionne le système de Boost d’annonce ?',
      a: 'Un crédit Boost place votre annonce en tête des résultats de recherche et dans la section « En vogue & À la Une » avec le badge Sponsorisé. Des crédits Boost sont offerts chaque mois dans les forfaits Starter, Pro et Entreprise.',
    },
    {
      q: 'Que deviennent mes annonces si mon abonnement arrive à expiration ?',
      a: 'Aucune donnée n’est perdue : votre compte repasse automatiquement sur le Plan Gratuit. Votre annonce la plus récente demeure active et visible, tandis que les autres sont conservées en archive prête à être réactivée dès le renouvellement.',
    },
  ],
};

const TABS = [
  {
    key: 'client',
    label: 'Locataires & Acheteurs',
    sublabel: 'Locations mensuelles, Maisons & Terrains',
    icon: Building2,
  },
  {
    key: 'traveler',
    label: 'Séjours & Résidences',
    sublabel: 'Résidences meublées à la nuitée',
    icon: KeyRound,
  },
  {
    key: 'host',
    label: 'Propriétaires & Agences',
    sublabel: 'Publication, Gestion & Boosts',
    icon: Rocket,
  },
];

export default function HowItWorks({ compact = false }) {
  const [tab, setTab] = useState('client');

  const steps =
    tab === 'client'
      ? CLIENT_RENT_BUY_STEPS
      : tab === 'traveler'
      ? TRAVELER_RESIDENCE_STEPS
      : HOST_OWNER_STEPS;

  const faqs = FAQ_BY_TAB[tab] || FAQ_BY_TAB.client;

  return (
    <div className={compact ? '' : 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'}>
      {/* ── En-tête de section ── */}
      {!compact ? (
        <div className="text-center max-w-3xl mx-auto mb-10">
          <span className="inline-flex items-center gap-1.5 bg-[#123C32]/10 text-[#123C32] border border-[#123C32]/20 text-xs font-extrabold uppercase tracking-widest px-3.5 py-1.5 rounded-full mb-4">
            <Sparkles className="w-3.5 h-3.5 text-[#C9A867]" aria-hidden="true" />
            Parcours Sur-Mesure
          </span>
          <h2 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight mb-3">
            Un parcours fluide adapté à votre besoin
          </h2>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
            Sélectionnez votre profil pour découvrir étape par étape comment rechercher,
            visiter, réserver ou rentabiliser vos biens immobiliers sur IMOYA.
          </p>
        </div>
      ) : (
        <h2 className="text-2xl font-black text-slate-900 mb-6 text-center">
          Comment fonctionne IMOYA ?
        </h2>
      )}

      {/* ── Sélecteur d'onglets (3 parcours) ── */}
      <div className="flex justify-center mb-10">
        <div
          role="tablist"
          aria-label="Choisir un parcours utilisateur"
          className="grid grid-cols-1 sm:grid-cols-3 gap-2 bg-white border border-[#E7E8E3] rounded-2xl p-2 shadow-sm w-full max-w-4xl"
        >
          {TABS.map(({ key, label, sublabel, icon: Icon }) => {
            const isActive = tab === key;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setTab(key)}
                className={`flex items-center gap-3 px-4 py-3.5 rounded-xl text-left transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#123C32] text-white shadow-md shadow-[#123C32]/15'
                    : 'text-slate-600 hover:bg-[#F8F6F0] hover:text-slate-900'
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    isActive
                      ? 'bg-[#E5C78B] text-[#123C32]'
                      : 'bg-[#F8F6F0] text-[#123C32] border border-[#E7E8E3]'
                  }`}
                >
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-black truncate">{label}</p>
                  <p
                    className={`text-[11px] truncate ${
                      isActive ? 'text-[#E5C78B]' : 'text-slate-400'
                    }`}
                  >
                    {sublabel}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Grille des 4 étapes ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-14">
        {steps.map((step, idx) => {
          const StepIcon = step.icon;
          return (
            <article
              key={`${tab}-${step.number}`}
              className="relative bg-white rounded-3xl border border-[#E7E8E3] shadow-xs hover:shadow-lg hover:border-[#C9A867]/60 transition-all duration-200 p-6 flex flex-col justify-between group"
            >
              <div>
                {/* En-tête de l'étape : Numéro + Badge */}
                <div className="flex items-center justify-between gap-2 mb-5">
                  <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[#123C32] text-[#E5C78B] font-black text-xs tracking-wider shadow-xs">
                    {step.number}
                  </span>
                  <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#F8F6F0] text-[#123C32] border border-[#E7E8E3]">
                    {step.badge}
                  </span>
                </div>

                {/* Icône */}
                <div className="w-12 h-12 rounded-2xl bg-[#123C32]/8 border border-[#123C32]/15 text-[#123C32] flex items-center justify-center mb-4 group-hover:bg-[#123C32] group-hover:text-[#E5C78B] transition-colors">
                  <StepIcon className="w-6 h-6" aria-hidden="true" />
                </div>

                {/* Titre */}
                <h3 className="font-black text-slate-900 text-base sm:text-lg mb-2.5 leading-snug">
                  {step.title}
                </h3>

                {/* Description */}
                <p className="text-slate-600 text-xs sm:text-sm leading-relaxed mb-5">
                  {step.description}
                </p>
              </div>

              {/* Liste des points clés */}
              <ul className="space-y-2 pt-4 border-t border-[#E7E8E3]/80">
                {step.details.map((detail, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-slate-700 font-medium">
                    <CheckCircle2
                      className="w-3.5 h-3.5 text-[#28665A] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{detail}</span>
                  </li>
                ))}
              </ul>

              {/* Connecteur visuel sur grand écran */}
              {idx < steps.length - 1 && (
                <div
                  className="hidden lg:flex absolute -right-3.5 top-1/2 -translate-y-1/2 z-10 w-7 h-7 rounded-full bg-[#F8F6F0] border border-[#E7E8E3] items-center justify-center text-[#123C32] shadow-xs"
                  aria-hidden="true"
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              )}
            </article>
          );
        })}
      </div>

      {/* ── Accordéon natif <details name="imoya-faq"> pour la FAQ ── */}
      {!compact && (
        <div className="max-w-3xl mx-auto mb-14">
          <div className="text-center mb-6">
            <h3 className="text-xl sm:text-2xl font-black text-slate-900">
              Questions fréquentes —{' '}
              <span className="text-[#28665A]">
                {TABS.find((t) => t.key === tab)?.label}
              </span>
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Tout ce qu’il faut savoir pour utiliser IMOYA en toute sérénité
            </p>
          </div>

          <div className="space-y-3">
            {faqs.map((faq, i) => (
              <details
                key={`${tab}-faq-${i}`}
                name="imoya-faq"
                open={i === 0}
                className="group bg-white border border-[#E7E8E3] open:border-[#123C32]/40 rounded-2xl shadow-xs transition-all overflow-hidden"
              >
                <summary className="flex items-center justify-between gap-4 px-5 py-4 cursor-pointer list-none font-bold text-slate-900 text-sm sm:text-base hover:bg-[#F8F6F0]/60 transition-colors">
                  <span>{faq.q}</span>
                  <span
                    className="w-7 h-7 rounded-full bg-[#F8F6F0] border border-[#E7E8E3] flex items-center justify-center text-[#123C32] shrink-0 transition-transform duration-200 group-open:rotate-180 group-open:bg-[#123C32] group-open:text-[#E5C78B]"
                    aria-hidden="true"
                  >
                    <ChevronDown className="w-4 h-4" />
                  </span>
                </summary>
                <div className="px-5 pb-5 pt-2 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-[#E7E8E3]/60">
                  {faq.a}
                </div>
              </details>
            ))}
          </div>
        </div>
      )}

      {/* ── Bandeau d'appel à l'action contextuel ── */}
      <div className="bg-gradient-to-br from-[#123C32] via-[#194D40] to-[#28665A] rounded-3xl p-8 sm:p-10 text-white text-center relative overflow-hidden shadow-xl border border-[#28665A]">
        <div
          className="absolute -top-24 -right-24 w-64 h-64 rounded-full bg-[#E5C78B]/10 blur-2xl pointer-events-none"
          aria-hidden="true"
        />
        {tab === 'host' ? (
          <div className="relative z-10 max-w-2xl mx-auto space-y-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E5C78B]/20 text-[#E5C78B] text-xs font-bold">
              <Rocket className="w-3.5 h-3.5" aria-hidden="true" />
              Espace Propriétaires, Bailleurs & Agences
            </span>
            <h3 className="text-2xl sm:text-3xl font-black tracking-tight">
              Prêt à diffuser vos annonces sur IMOYA ?
            </h3>
            <p className="text-emerald-100/90 text-xs sm:text-sm leading-relaxed">
              Publiez votre première annonce gratuitement, ajoutez une vidéo Reel immersive
              et recevez vos premières demandes de visite et contacts WhatsApp dès aujourd’hui.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                to="/register/owner"
                className="inline-flex items-center gap-2 bg-[#E5C78B] hover:bg-[#d8b774] text-[#123C32] font-black px-6 py-3.5 rounded-2xl transition shadow-md text-xs sm:text-sm"
              >
                <span>Créer mon compte propriétaire</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link
                to="/pricing"
                className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold px-6 py-3.5 rounded-2xl transition text-xs sm:text-sm"
              >
                <span>Voir les forfaits & Boosts</span>
              </Link>
            </div>
          </div>
        ) : (
          <div className="relative z-10 max-w-2xl mx-auto space-y-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E5C78B]/20 text-[#E5C78B] text-xs font-bold">
              <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
              Immobilier Vérifié en Côte d’Ivoire
            </span>
            <h3 className="text-2xl sm:text-3xl font-black tracking-tight">
              Trouvez votre prochain bien en quelques clics
            </h3>
            <p className="text-emerald-100/90 text-xs sm:text-sm leading-relaxed">
              Explorez les annonces sur la carte interactive ou plongez dans le flux vidéo
              IMOYA Reels pour visiter les biens comme si vous y étiez.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                to="/"
                className="inline-flex items-center gap-2 bg-[#E5C78B] hover:bg-[#d8b774] text-[#123C32] font-black px-6 py-3.5 rounded-2xl transition shadow-md text-xs sm:text-sm"
              >
                <Search className="w-4 h-4" aria-hidden="true" />
                <span>Explorer le catalogue</span>
              </Link>
              <Link
                to="/reels"
                className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold px-6 py-3.5 rounded-2xl transition text-xs sm:text-sm"
              >
                <Play className="w-4 h-4" aria-hidden="true" />
                <span>Découvrir les Reels vidéo</span>
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
