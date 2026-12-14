import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  FileText,
  Calendar,
  Scale,
  ShieldAlert,
  AlertTriangle,
  Check,
  CheckCircle2,
  Lock,
  ArrowRight,
  ArrowLeft,
} from 'lucide-react';
import useSeo from '../hooks/useSeo';

const LAST_UPDATED = '14 décembre 2026';
const COMPANY = 'IMOYA';
const EMAIL_SUPPORT = 'support@imoya.ci';
const EMAIL_LEGAL = 'contact@imoya.ci';
const ADDRESS = "Abidjan, Côte d'Ivoire";
const MIN_AGE = '18';

const SECTIONS = [
  {
    id: 'intro',
    title: '1. Introduction et acceptation',
    content: `Bienvenue sur ${COMPANY} (https://www.imoya.ci), la plateforme immobilière digitale dédiée au marché ivoirien et ouest-africain. ${COMPANY} met en relation des particuliers, bailleurs, propriétaires, agences et sociétés immobilières avec des clients recherchant :
• des résidences meublées (location courte durée) ;
• des appartements, maisons et villas en location longue durée ;
• des maisons, villas et immeubles à la vente ;
• des terrains à vendre ou à louer (avec mention claire des titres fonciers : ACD, Titre Foncier, CMPF, etc.).

Les présentes Conditions Générales d'Utilisation (« CGU ») constituent un accord juridiquement contraignant entre vous et ${COMPANY}. En créant un compte ou en utilisant notre site web ou notre application mobile, vous déclarez avoir lu, compris et accepté ces CGU dans leur intégralité.`,
  },
  {
    id: 'definitions',
    title: '2. Définitions',
    items: [
      '"Service" ou "Plateforme" : le site web www.imoya.ci et l’application mobile IMOYA.',
      '"Utilisateur" : toute personne physique ou morale disposant d’un compte sur IMOYA.',
      '"Client / Locataire / Acquéreur" : utilisateur qui recherche un bien, demande une visite ou réserve une résidence meublée.',
      '"Hôte / Bailleur Particulier" : utilisateur particulier publiant des résidences meublées ou des logements en location longue durée.',
      '"Agence / Société Immobilière" : professionnel enregistré (avec RCCM et identifiant fiscal) habilité à publier des ventes de maisons, ventes de terrains et baux fonciers en plus des locations.',
      '"Annonce" : fiche descriptive d’un bien immobilier (photos, visite vidéo/Réel, localisation, tarif, caractéristiques et titre foncier le cas échéant).',
    ],
  },
  {
    id: 'eligibility',
    title: '3. Éligibilité, comptes et vérification',
    subsections: [
      {
        title: "3.1 Conditions d'inscription",
        items: [
          `Vous devez être âgé d'au moins ${MIN_AGE} ans et disposer de la pleine capacité juridique.`,
          'Les informations renseignées lors de l’inscription (identité, e-mail, numéro WhatsApp, informations légales de société) doivent être exactes et à jour.',
          'La création d’un compte est validée par un code OTP à 6 chiffres envoyé sur votre numéro WhatsApp actif.',
        ],
      },
      {
        title: '3.2 Rôles et autorisations',
        items: [
          'Les hôtes particuliers peuvent publier des résidences meublées et des locations longue durée.',
          'La publication de biens en vente (maisons, villas, terrains) et de terrains en location est strictement réservée aux comptes professionnels (Agence Immobilière ou Société Immobilière).',
          'IMOYA se réserve le droit de demander des justificatifs complémentaires (pièce d’identité, RCCM, mandat de gestion, copie d’ACD ou Titre Foncier) et de suspendre tout compte frauduleux.',
        ],
      },
      {
        title: '3.3 Sécurité du compte',
        items: [
          'Vous êtes responsable de la confidentialité de vos identifiants de connexion.',
          `En cas d'accès non autorisé suspecté, prévenez immédiatement notre équipe à ${EMAIL_SUPPORT}.`,
        ],
      },
    ],
  },
  {
    id: 'hosts',
    title: '4. Engagements des propriétaires, bailleurs et agences',
    subsections: [
      {
        title: '4.1 Exactitude des annonces',
        items: [
          'Les photos, vidéos (Réels), superficies, loyers, prix de vente et équipements doivent refléter fidèlement la réalité du bien.',
          'Pour les locations longue durée, les conditions d’entrée (caution, avance, frais d’agence) doivent être clairement affichées et conformes à la réglementation en vigueur en Côte d’Ivoire.',
          'Pour les biens en vente, la nature exacte du document foncier (ACD, Titre Foncier, Extrait Topographique, Attestation Villageoise, CMPF) doit être renseignée de bonne foi.',
          'Les annonces vendues, louées ou indisponibles doivent être mises en pause ou archivées sans délai.',
        ],
      },
      {
        title: '4.2 Conformité légale et notariale',
        items: [
          'Les annonceurs garantissent détenir les droits légitimes ou un mandat écrit pour louer ou vendre chaque bien publié.',
          'Toute transaction définitive de vente immobilière ou foncière en Côte d’Ivoire doit impérativement être conclue devant un notaire agréé avec vérification préalable au livre foncier.',
          'Toute discrimination fondée sur l’origine, la religion, le genre, le handicap ou la nationalité est strictement interdite.',
        ],
      },
    ],
  },
  {
    id: 'clients',
    title: '5. Engagements des clients, voyageurs et acquéreurs',
    subsections: [
      {
        title: '5.1 Visites immobilières',
        items: [
          'Les demandes de visite engagées sur IMOYA doivent être honorées aux dates et horaires convenus avec le propriétaire ou l’agence.',
          'En cas d’empêchement, l’utilisateur s’engage à annuler sa demande depuis son espace personnel en précisant le motif.',
        ],
      },
      {
        title: '5.2 Séjours en résidence meublée',
        items: [
          'Respecter le règlement intérieur, le voisinage, la capacité d’accueil maximale et l’état des lieux du logement.',
          'Ne pas sous-louer le bien ni y organiser d’événements non autorisés.',
        ],
      },
    ],
  },
  {
    id: 'payments',
    title: '6. Tarifs, paiements, réservations et annulations',
    subsections: [
      {
        title: '6.1 Devises et moyens de paiement',
        items: [
          'Tous les prix et loyers sont exprimés en Francs CFA (XOF).',
          'Les paiements pris en charge incluent les solutions locales (Wave, Orange Money, MTN MoMo) et cartes bancaires selon disponibilité.',
          'Pendant la phase de lancement, la publication d’annonces peut bénéficier d’un accès gratuit ; lorsque la monétisation (forfaits et boosts de visibilité) est active, les tarifs applicables sont affichés en toute transparence avant validation.',
        ],
      },
      {
        title: "6.2 Check-in et droit d'annulation (Résidences meublées)",
        items: [
          "Avant la date d'arrivée prévue, une réservation confirmée peut être annulée depuis le tableau de bord en précisant le motif.",
          "À l'arrivée dans la résidence, le voyageur valide son entrée (« Check-in ») dans l'application. Il dispose alors d'un délai de 3 heures pour signaler toute non-conformité majeure et annuler si le logement ne correspond pas à l'annonce.",
          "Passé ce délai de 3 heures ou à l'issue du séjour, les fonds en séquestre sont libérés au profit de l'hôte.",
        ],
      },
    ],
  },
  {
    id: 'prohibited',
    title: '7. Comportements et contenus interdits',
    items: [
      'Publier de fausses annonces, des photos volées ou des informations foncières mensongères (faux ACD ou faux Titre Foncier).',
      'Usurper l’identité d’un propriétaire, d’une agence immobilière ou d’un notaire.',
      'Solliciter des paiements frauduleux hors cadre sécurisé avant visite pour une location longue durée ou un achat foncier.',
      'Utiliser des robots, scripts de scraping ou tenter de contourner les mécanismes de sécurité de la plateforme.',
      'Publier des commentaires injurieux, diffamatoires, à caractère spam ou portant atteinte à la vie privée d’autrui.',
    ],
  },
  {
    id: 'ip',
    title: '8. Propriété intellectuelle',
    content: `La marque IMOYA, le logo, la charte graphique, le code source et les interfaces de la plateforme sont la propriété exclusive de ${COMPANY}. Toute reproduction non autorisée est interdite.

En publiant des photos, descriptions ou visites vidéo (Réels) sur IMOYA, vous conservez la propriété de vos contenus et accordez à ${COMPANY} une licence non exclusive et gratuite pour les diffuser, optimiser et promouvoir sur la plateforme et nos canaux officiels.`,
  },
  {
    id: 'liability',
    title: '9. Rôle d’intermédiaire et limitation de responsabilité',
    content: `${COMPANY} agit en qualité de plateforme technologique de mise en relation et de vitrine immobilière. ${COMPANY} n'est ni propriétaire des biens publiés, ni agence immobilière partie aux baux ou actes de vente, ni office notarial.

Bien que nous mettions en œuvre des contrôles (vérification OTP WhatsApp, validation des comptes sociétés, modération), chaque utilisateur reste responsable de ses vérifications préalables avant tout engagement financier, notamment la vérification notariale des titres fonciers lors d'un achat.`,
  },
  {
    id: 'disputes',
    title: '10. Droit applicable et résolution des litiges',
    subsections: [
      {
        title: '10.1 Médiation amiable',
        items: [
          'En cas de différend lié à une annonce, une visite ou une réservation, nous encourageons d’abord un règlement amiable.',
          `Notre équipe support peut être saisie à l'adresse ${EMAIL_SUPPORT} pour faciliter la médiation.`,
        ],
      },
      {
        title: '10.2 Juridiction compétente',
        items: [
          'Les présentes CGU sont régies par le droit ivoirien et les Actes Uniformes OHADA applicables.',
          "À défaut d'accord amiable, tout litige relève de la compétence exclusive des juridictions d'Abidjan (Côte d'Ivoire).",
        ],
      },
    ],
  },
  {
    id: 'suspension',
    title: '11. Suspension et résiliation',
    items: [
      'IMOYA peut suspendre ou résilier sans préavis tout compte violant gravement les présentes CGU (fraude, fausse annonce, usurpation, tentative d’intrusion).',
      'Vous pouvez demander la fermeture de votre compte à tout moment via notre support ; les engagements et réservations en cours restent toutefois applicables.',
    ],
  },
  {
    id: 'contact',
    title: '12. Contact',
    content: 'Pour toute question relative aux présentes Conditions Générales d’Utilisation :',
    items: [
      `Support utilisateurs : ${EMAIL_SUPPORT}`,
      `Contact légal & partenariats : ${EMAIL_LEGAL}`,
      `Siège : ${COMPANY}, ${ADDRESS}`,
      'Site officiel : https://www.imoya.ci',
    ],
  },
];

export default function TermsOfService() {
  const [activeSection, setActiveSection] = useState('intro');
  const [accepted, setAccepted] = useState(false);
  const { hash } = useLocation();

  useSeo({
    title: "Conditions Générales d'Utilisation (CGU)",
    description:
      "Consultez les Conditions Générales d'Utilisation d'IMOYA : règles pour résidences meublées, locations longue durée, ventes immobilières et terrains ACD en Côte d'Ivoire.",
    canonicalPath: '/terms',
  });

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.replace('#', ''));
      if (target) {
        setTimeout(() => target.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80);
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [hash]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveSection(entry.target.id);
        });
      },
      { rootMargin: '-20% 0px -70% 0px' }
    );
    SECTIONS.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  return (
    <div className="min-h-screen bg-[#F8F6F0]">
      {/* ── Hero IMOYA ── */}
      <div className="bg-gradient-to-br from-[#0E2E26] via-[#123C32] to-[#1A5244] text-white">
        <div className="max-w-5xl mx-auto px-4 py-14 sm:py-16">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-[#E5C78B]/90 hover:text-white text-sm mb-6 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Retour à l'accueil</span>
          </Link>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-11 h-11 rounded-2xl bg-[#E5C78B]/15 border border-[#E5C78B]/40 flex items-center justify-center shrink-0">
              <FileText className="w-6 h-6 text-[#E5C78B]" />
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">
              Conditions Générales d'Utilisation
            </h1>
          </div>
          <p className="text-emerald-100/90 text-base sm:text-lg max-w-2xl leading-relaxed">
            Veuillez lire attentivement ces conditions avant d'utiliser IMOYA. Elles encadrent
            l'utilisation de la plateforme pour les résidences meublées, locations, achats de biens
            et terrains sécurisés en Côte d'Ivoire.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <span className="inline-flex items-center gap-2 bg-white/10 border border-white/15 rounded-full px-4 py-2 text-xs sm:text-sm">
              <Calendar className="w-4 h-4 text-[#E5C78B] shrink-0" />
              <span>Dernière mise à jour : {LAST_UPDATED}</span>
            </span>
            <span className="inline-flex items-center gap-2 bg-white/10 border border-white/15 rounded-full px-4 py-2 text-xs sm:text-sm">
              <Scale className="w-4 h-4 text-[#E5C78B] shrink-0" />
              <span>Droit ivoirien & OHADA · Abidjan</span>
            </span>
          </div>
        </div>
      </div>

      {/* ── Bandeau résumé clé ── */}
      <div className="bg-amber-50 border-b border-amber-200/80">
        <div className="max-w-5xl mx-auto px-4 py-4">
          <div className="flex items-start gap-3 text-sm text-amber-950">
            <ShieldAlert className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong className="font-semibold">En résumé :</strong> IMOYA vérifie les comptes par
              OTP WhatsApp et réserve la publication des ventes (maisons/terrains) aux agences et
              sociétés immobilières. Toute acquisition foncière doit impérativement être finalisée
              devant notaire.
            </p>
          </div>
        </div>
      </div>

      {/* ── Contenu principal + Table des matières ── */}
      <div className="max-w-5xl mx-auto px-4 py-10 flex gap-8">
        <aside className="hidden lg:block w-60 flex-shrink-0">
          <div className="sticky top-24 bg-white rounded-2xl border border-slate-200/80 p-4 shadow-sm">
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-3 px-2">
              Table des matières
            </p>
            <nav className="space-y-0.5">
              {SECTIONS.map((s) => (
                <a
                  key={s.id}
                  href={`#${s.id}`}
                  className={`block px-3 py-2 rounded-xl text-xs transition-all ${
                    activeSection === s.id
                      ? 'bg-[#123C32]/10 text-[#123C32] font-bold border-l-2 border-[#123C32]'
                      : 'text-slate-600 hover:text-[#123C32] hover:bg-slate-50'
                  }`}
                >
                  {s.title}
                </a>
              ))}
            </nav>
          </div>
        </aside>

        <main className="flex-1 min-w-0 space-y-6">
          {SECTIONS.map((section) => (
            <Section key={section.id} section={section} />
          ))}

          {/* Encadré de prise de connaissance */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <p className="font-bold text-slate-900 mb-3 flex items-center gap-2 text-sm">
              <CheckCircle2 className="w-4 h-4 text-[#123C32]" />
              <span>Prise de connaissance des CGU</span>
            </p>
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={accepted}
                onChange={(e) => setAccepted(e.target.checked)}
                className="mt-1 accent-[#123C32] w-4 h-4 rounded"
              />
              <span className="text-sm text-slate-600 leading-relaxed">
                J'ai lu et compris l'intégralité des Conditions Générales d'Utilisation d'{COMPANY}.
              </span>
            </label>
            {accepted && (
              <div className="mt-4 flex items-center gap-2 text-emerald-700 text-xs bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-2.5 font-medium">
                <Check className="w-4 h-4 shrink-0" />
                <span>Merci. Vous pouvez poursuivre votre navigation en toute sérénité sur IMOYA.</span>
              </div>
            )}
          </div>

          {/* Lien vers Politique de Confidentialité */}
          <div className="text-center py-6">
            <p className="text-slate-500 text-sm mb-3">
              Consultez également la manière dont nous protégeons vos données personnelles :
            </p>
            <Link
              to="/privacy"
              className="inline-flex items-center gap-2 bg-[#123C32] hover:bg-[#0E2E26] text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-sm"
            >
              <Lock className="w-4 h-4 text-[#E5C78B]" />
              <span>Politique de Confidentialité</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </main>
      </div>
    </div>
  );
}

function Section({ section }) {
  return (
    <section
      id={section.id}
      className="scroll-mt-24 bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-7 shadow-xs"
    >
      <h2 className="text-lg sm:text-xl font-bold text-[#123C32] mb-4 pb-2.5 border-b border-slate-100">
        {section.title}
      </h2>

      {section.content && (
        <p className="text-slate-600 text-sm leading-relaxed mb-4 whitespace-pre-line">
          {section.content.trim()}
        </p>
      )}

      {section.items && (
        <ul className="space-y-2.5 mb-2">
          {section.items.map((item, i) => (
            <li key={i} className="flex items-start gap-2.5 text-sm text-slate-600 leading-relaxed">
              <span className="w-1.5 h-1.5 bg-[#E5C78B] rounded-full mt-2 shrink-0" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      )}

      {section.subsections?.map((sub, i) => (
        <div key={i} className="mb-5 last:mb-0">
          <h3 className="text-sm font-bold text-slate-800 mb-2.5 flex items-center gap-2">
            <span className="w-1.5 h-1.5 bg-[#123C32] rounded-full shrink-0" />
            {sub.title}
          </h3>
          <ul className="space-y-2 pl-4">
            {sub.items.map((item, j) => (
              <li key={j} className="flex items-start gap-2.5 text-sm text-slate-600 leading-relaxed">
                <span className="text-[#123C32]/60 mt-0.5 shrink-0">–</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}

      {section.warning && (
        <div className="mt-4 bg-amber-50 border border-amber-200 rounded-xl p-4 text-xs text-amber-900 leading-relaxed flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <span>{section.warning}</span>
        </div>
      )}
    </section>
  );
}
