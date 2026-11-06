import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Calendar, Scale, ShieldAlert, AlertTriangle, Check, CheckCircle2, Lock, ArrowRight } from 'lucide-react';

const LAST_UPDATED  = '1er janvier 2025';
const COMPANY       = 'StayNow SAS';
const EMAIL_SUPPORT = 'support@staynow.com';
const EMAIL_LEGAL   = 'legal@staynow.com';
const ADDRESS       = 'Abidjan, Côte d\'Ivoire';
const PLATFORM_FEE  = '10%';
const HOST_FEE      = '3%';
const MIN_AGE       = '18';

const SECTIONS = [
  {
    id: 'intro',
    title: '1. Introduction et acceptation',
    content: `Bienvenue sur StayNow, la plateforme de mise en relation entre voyageurs 
    et hôtes proposant des logements à la location de courte durée.

    Les présentes Conditions Générales d'Utilisation ("CGU") constituent un accord juridiquement 
    contraignant entre vous et ${COMPANY} ("StayNow", "nous"). En créant un compte ou en 
    utilisant notre Service, vous déclarez avoir lu, compris et accepté ces CGU dans leur intégralité.

    Si vous n'acceptez pas ces conditions, vous ne devez pas utiliser notre Service. 
    L'utilisation continue de StayNow après toute modification des CGU vaut acceptation de 
    ces modifications.`,
  },
  {
    id: 'definitions',
    title: '2. Définitions',
    items: [
      '"Service" : la plateforme StayNow accessible via notre site web et nos applications mobiles',
      '"Utilisateur" : toute personne ayant créé un compte sur StayNow',
      '"Hôte" (ou "residence_owner") : utilisateur qui publie un ou plusieurs logements à la location',
      '"Voyageur" (ou "client") : utilisateur qui effectue une réservation de logement',
      '"Logement" : bien immobilier proposé à la location par un hôte via le Service',
      '"Réservation" : accord conclu entre un voyageur et un hôte via notre plateforme',
      '"Contenu" : tout texte, photo, vidéo, avis ou autre élément publié sur le Service',
      '"Frais de service" : commission prélevée par StayNow sur chaque transaction',
    ],
  },
  {
    id: 'eligibility',
    title: '3. Éligibilité et création de compte',
    subsections: [
      {
        title: '3.1 Conditions d\'éligibilité',
        items: [
          `Vous devez avoir au moins ${MIN_AGE} ans pour utiliser StayNow`,
          'Vous devez avoir la capacité légale de conclure des contrats contraignants',
          'Vous devez fournir des informations exactes, complètes et à jour lors de l\'inscription',
          'Un seul compte personnel est autorisé par personne',
          'Les comptes créés pour le compte d\'une entité juridique doivent être dûment autorisés',
        ],
      },
      {
        title: '3.2 Sécurité du compte',
        items: [
          'Vous êtes responsable de la confidentialité de votre mot de passe',
          'Vous devez nous notifier immédiatement de toute utilisation non autorisée de votre compte',
          'StayNow ne saurait être tenu responsable des pertes résultant d\'un accès non autorisé',
          'Nous nous réservons le droit de suspendre ou supprimer tout compte suspecté d\'être compromis',
        ],
      },
      {
        title: '3.3 Vérification d\'identité',
        items: [
          'StayNow peut exiger une vérification d\'identité à tout moment',
          'Les hôtes doivent obligatoirement vérifier leur identité avant de publier un logement',
          'Le refus de vérification peut entraîner la suspension ou suppression du compte',
        ],
      },
    ],
  },
  {
    id: 'hosts',
    title: '4. Règles pour les hôtes',
    subsections: [
      {
        title: '4.1 Publication d\'un logement',
        items: [
          'Les informations publiées doivent être exactes, complètes et à jour en permanence',
          'Les photos doivent représenter fidèlement l\'état réel du logement',
          'Le prix affiché doit inclure tous les frais obligatoires (hors frais de service StayNow)',
          'Vous devez décrire honnêtement toutes les caractéristiques pertinentes (équipements, règles, restrictions)',
          'Vous devez indiquer la capacité maximale d\'accueil réelle et légale du logement',
        ],
      },
      {
        title: '4.2 Obligations légales',
        items: [
          'Vous êtes seul responsable du respect des lois locales applicables à la location courte durée',
          'Obtenir toutes les autorisations, licences et permis requis par la réglementation locale',
          'Déclarer vos revenus locatifs aux autorités fiscales compétentes',
          'Respecter les règlements de copropriété et les contrats de bail le cas échéant',
          'Souscrire une assurance responsabilité civile adaptée à l\'activité de location',
        ],
      },
      {
        title: '4.3 Accueil des voyageurs',
        items: [
          'Garantir que le logement est propre et conforme à la description lors de l\'arrivée',
          'Respecter les dates et horaires de check-in/check-out convenus',
          'Fournir toutes les informations nécessaires à l\'accès au logement',
          'Être disponible ou désigner un représentant pour répondre aux urgences',
          'Interdiction absolue de discrimination basée sur la race, religion, origine, genre, handicap ou orientation sexuelle',
        ],
      },
      {
        title: '4.4 Politique d\'annulation',
        items: [
          'Flexible : remboursement intégral jusqu\'à 24h avant l\'arrivée',
          'Modérée : remboursement intégral jusqu\'à 5 jours avant l\'arrivée',
          'Stricte : remboursement de 50% jusqu\'à 7 jours avant l\'arrivée, aucun remboursement ensuite',
          'Les annulations répétées de la part des hôtes peuvent entraîner des pénalités et la suspension du compte',
        ],
      },
    ],
  },
  {
    id: 'travelers',
    title: '5. Règles pour les voyageurs',
    subsections: [
      {
        title: '5.1 Réservation',
        items: [
          'Toute réservation constitue un accord contraignant avec l\'hôte',
          'Vous devez respecter le nombre maximum d\'occupants indiqué dans l\'annonce',
          'Vous devez informer l\'hôte de tout besoin spécial ou restriction avant de réserver',
          'Les réservations doivent correspondre à votre usage personnel (pas de sous-location)',
        ],
      },
      {
        title: '5.2 Séjour',
        items: [
          'Respecter le logement et le traiter avec le même soin que votre propre domicile',
          'Respecter le règlement intérieur de l\'hôte (animaux, fumée, nuisances sonores, etc.)',
          'Respecter les horaires d\'arrivée et de départ convenus',
          'Signaler immédiatement à l\'hôte tout dommage ou problème constaté',
          'Rendre le logement dans l\'état dans lequel vous l\'avez trouvé',
        ],
      },
      {
        title: '5.3 Responsabilité',
        items: [
          'Vous êtes responsable de tous les dommages causés au logement pendant votre séjour',
          'Le coût des dommages peut être réclamé via notre processus de résolution des litiges',
          'StayNow peut débiter votre moyen de paiement enregistré pour couvrir les dommages prouvés',
        ],
      },
    ],
  },
  {
    id: 'payments',
    title: '6. Paiements et frais',
    subsections: [
      {
        title: '6.1 Structure des frais',
        items: [
          `Frais de service voyageur : ${PLATFORM_FEE} du montant de la réservation (affiché avant confirmation)`,
          `Frais de service hôte : ${HOST_FEE} du montant reversé à l\'hôte`,
          'Ces frais couvrent le service de mise en relation, le support client et la protection des paiements',
          'Les frais de service ne sont pas remboursables sauf annulation dans les 48h suivant la réservation',
        ],
      },
      {
        title: '6.2 Traitement des paiements',
        items: [
          'Le paiement est débité au moment de la confirmation de la réservation',
          'Les fonds sont versés à l\'hôte 24 heures après l\'arrivée du voyageur',
          'Tous les paiements sont traités de manière sécurisée par nos partenaires de paiement certifiés',
          'StayNow ne stocke pas vos données bancaires complètes',
        ],
      },
      {
        title: '6.3 Remboursements et litiges',
        items: [
          'Les remboursements sont traités selon la politique d\'annulation applicable',
          'En cas de litige, StayNow peut intervenir comme médiateur',
          'La décision de StayNow en matière de remboursement est définitive sauf recours judiciaire',
          'Les remboursements sont effectués via le moyen de paiement original dans un délai de 5 à 10 jours ouvrés',
        ],
      },
    ],
  },
  {
    id: 'content',
    title: '7. Contenu et propriété intellectuelle',
    subsections: [
      {
        title: '7.1 Votre contenu',
        items: [
          'Vous conservez la propriété de tout contenu que vous publiez sur StayNow',
          'En publiant du contenu, vous accordez à StayNow une licence mondiale, non exclusive, gratuite pour l\'utiliser',
          'Cette licence nous permet d\'afficher, distribuer et promouvoir votre contenu dans le cadre du Service',
          'Vous garantissez que votre contenu ne viole aucun droit de tiers',
        ],
      },
      {
        title: '7.2 Contenu interdit',
        items: [
          'Contenu faux, trompeur ou frauduleux',
          'Contenu offensant, haineux, discriminatoire ou pornographique',
          'Contenu violant les droits d\'auteur, marques ou autres droits de propriété intellectuelle',
          'Informations personnelles de tiers sans leur consentement',
          'Code malveillant, spam ou tentatives de phishing',
        ],
      },
      {
        title: '7.3 Propriété de StayNow',
        items: [
          'La marque StayNow, le logo et le design de la plateforme sont la propriété exclusive de StayNow',
          'Le code source, les algorithmes et les bases de données sont protégés par le droit d\'auteur',
          'Toute reproduction non autorisée est strictement interdite',
        ],
      },
    ],
  },
  {
    id: 'prohibited',
    title: '8. Comportements interdits',
    content: 'Les comportements suivants sont strictement interdits sur StayNow et peuvent entraîner la suspension immédiate du compte :',
    items: [
      'Contourner le système de paiement de StayNow pour effectuer des transactions hors plateforme',
      'Créer de faux profils, avis ou évaluations',
      'Harceler, menacer ou intimider d\'autres utilisateurs',
      'Utiliser le Service à des fins illégales ou contraires à l\'ordre public',
      'Collecter des données d\'utilisateurs sans leur consentement',
      'Interférer avec le bon fonctionnement technique de la plateforme',
      'Publier de fausses annonces ou des logements inexistants',
      'Discriminer des utilisateurs sur la base de caractéristiques protégées par la loi',
      'Utiliser le Service pour promouvoir d\'autres plateformes concurrentes',
    ],
  },
  {
    id: 'liability',
    title: '9. Limitation de responsabilité',
    subsections: [
      {
        title: '9.1 Rôle de StayNow',
        items: [
          'StayNow est une plateforme de mise en relation et n\'est pas partie au contrat entre hôtes et voyageurs',
          'Nous ne contrôlons pas les logements publiés et ne garantissons pas leur conformité aux descriptions',
          'Nous ne sommes pas responsables des actes ou omissions des utilisateurs',
        ],
      },
      {
        title: '9.2 Limitation de responsabilité',
        items: [
          'Notre responsabilité est limitée au montant des frais de service perçus pour la transaction concernée',
          'Nous ne sommes pas responsables des dommages indirects, consécutifs ou punitifs',
          'Nous ne garantissons pas la disponibilité ininterrompue du Service',
          'Certaines juridictions ne permettent pas ces limitations — elles s\'appliquent dans la mesure permise par la loi',
        ],
      },
      {
        title: '9.3 Indemnisation',
        items: [
          'Vous acceptez d\'indemniser StayNow contre tout claim résultant de votre utilisation du Service',
          'Cette indemnisation couvre les frais d\'avocat et de justice raisonnables',
          'Elle s\'applique en cas de violation de ces CGU ou de droits de tiers',
        ],
      },
    ],
  },
  {
    id: 'disputes',
    title: '10. Résolution des litiges',
    subsections: [
      {
        title: '10.1 Résolution amiable',
        items: [
          'En cas de litige entre utilisateurs, nous encourageons d\'abord la résolution directe',
          'StayNow propose un service de médiation gratuit pour aider à résoudre les conflits',
          'Contactez notre support à ${EMAIL_SUPPORT} pour initier le processus',
        ],
      },
      {
        title: '10.2 Arbitrage',
        items: [
          'Tout litige non résolu à l\'amiable sera soumis à un arbitrage contraignant',
          'L\'arbitrage se déroulera conformément aux règles du Centre d\'Arbitrage de Côte d\'Ivoire',
          'La langue de la procédure sera le français',
          'La décision arbitrale sera définitive et exécutoire',
        ],
      },
      {
        title: '10.3 Droit applicable',
        items: [
          'Ces CGU sont régies par le droit ivoirien',
          'Pour les utilisateurs résidant dans l\'UE, les dispositions protectrices du droit européen s\'appliquent également',
          'Les tribunaux compétents sont ceux d\'Abidjan, sauf disposition légale contraire',
        ],
      },
    ],
  },
  {
    id: 'suspension',
    title: '11. Suspension et résiliation',
    subsections: [
      {
        title: '11.1 Par StayNow',
        items: [
          'Nous pouvons suspendre ou supprimer votre compte en cas de violation de ces CGU',
          'En cas de violation grave, la suppression peut être immédiate et sans préavis',
          'Nous pouvons résilier le Service à tout moment avec un préavis de 30 jours',
        ],
      },
      {
        title: '11.2 Par l\'utilisateur',
        items: [
          'Vous pouvez supprimer votre compte à tout moment depuis les paramètres',
          'La suppression prend effet immédiatement mais les réservations en cours doivent être honorées',
          'Vos données seront conservées selon notre Politique de Confidentialité',
        ],
      },
      {
        title: '11.3 Effets de la résiliation',
        items: [
          'L\'accès au Service cesse immédiatement',
          'Les obligations nées avant la résiliation restent applicables',
          'Les avis et évaluations publiés peuvent rester visibles sous forme anonymisée',
        ],
      },
    ],
  },
  {
    id: 'modifications',
    title: '12. Modifications des CGU',
    content: `Nous nous réservons le droit de modifier ces CGU à tout moment. En cas de 
    modifications substantielles, nous vous informerons par e-mail ou notification dans 
    l'application avec un préavis minimum de 30 jours.

    Si vous continuez à utiliser StayNow après l'entrée en vigueur des nouvelles CGU, 
    vous acceptez les modifications. Si vous n'acceptez pas les nouvelles conditions, 
    vous devez cesser d'utiliser le Service et supprimer votre compte.`,
  },
  {
    id: 'contact',
    title: '13. Contact',
    content: `Pour toute question relative à ces CGU, contactez notre équipe juridique :`,
    items: [
      `Support général : ${EMAIL_SUPPORT}`,
      `Questions légales : ${EMAIL_LEGAL}`,
      `Adresse : ${COMPANY}, ${ADDRESS}`,
      'Délai de réponse : 5 jours ouvrés',
    ],
  },
];

export default function TermsOfService() {
  const [activeSection, setActiveSection] = useState('intro');
  const [accepted, setAccepted]           = useState(false);

  useEffect(() => { window.scrollTo(0, 0); }, []);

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
    <div className="min-h-screen bg-gray-50">

      {/* ── Hero ── */}
      <div className="bg-gradient-to-br from-slate-800 to-slate-900 text-white">
        <div className="max-w-5xl mx-auto px-4 py-16">
          <Link to="/" className="inline-flex items-center gap-2 text-slate-400 hover:text-white text-sm mb-6 transition-colors">
            ← Retour à l'accueil
          </Link>
          <div className="flex items-center gap-3 mb-4">
            <FileText className="w-9 h-9 text-slate-300 shrink-0" />
            <h1 className="text-3xl md:text-4xl font-bold">Conditions Générales d'Utilisation</h1>
          </div>
          <p className="text-slate-300 text-lg max-w-2xl">
            Ces conditions régissent votre utilisation de StayNow. Veuillez les lire 
            attentivement avant d'utiliser notre Service.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm 
              rounded-full px-4 py-2 text-sm">
              <Calendar className="w-4 h-4 shrink-0" />
              <span>Dernière mise à jour : {LAST_UPDATED}</span>
            </div>
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm 
              rounded-full px-4 py-2 text-sm">
              <Scale className="w-4 h-4 shrink-0" />
              <span>Droit ivoirien applicable</span>
            </div>
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm 
              rounded-full px-4 py-2 text-sm">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>Réservé aux +{MIN_AGE} ans</span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-10 flex gap-8">

        {/* ── Table des matières ── */}
        <aside className="hidden lg:block w-56 flex-shrink-0">
          <div className="sticky top-6">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">
              Sommaire
            </p>
            <nav className="space-y-0.5">
              {SECTIONS.map((s) => (
                <a
                  key={s.id}
                  href={`#${s.id}`}
                  className={`block px-3 py-1.5 rounded-lg text-xs transition-all ${
                    activeSection === s.id
                      ? 'bg-slate-100 text-slate-800 font-semibold border-l-2 border-slate-700'
                      : 'text-gray-500 hover:text-gray-800 hover:bg-gray-100'
                  }`}
                >
                  {s.title}
                </a>
              ))}
            </nav>
          </div>
        </aside>

        {/* ── Contenu ── */}
        <main className="flex-1 min-w-0 space-y-10">

          {/* Alerte importante */}
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 flex gap-3">
            <AlertTriangle className="w-6 h-6 text-amber-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-amber-800 mb-1">À lire attentivement</p>
              <p className="text-amber-700 text-sm">
                Ces CGU contiennent des clauses importantes concernant vos droits et obligations, 
                notamment les sections sur les <strong>paiements</strong>, la <strong>limitation 
                de responsabilité</strong> et la <strong>résolution des litiges</strong>. 
                En utilisant StayNow, vous acceptez d'être lié par ces conditions.
              </p>
            </div>
          </div>

          {SECTIONS.map((section) => (
            <Section key={section.id} section={section} />
          ))}

          {/* Case à cocher d'acceptation */}
          <div className="bg-slate-800 rounded-2xl p-6 text-white">
            <p className="font-semibold mb-3 text-lg">Acceptation des conditions</p>
            <p className="text-slate-300 text-sm mb-5">
              En cochant cette case, vous confirmez avoir lu et compris l'intégralité 
              des Conditions Générales d'Utilisation de StayNow et vous engagez à les respecter.
            </p>
            <label className="flex items-start gap-3 cursor-pointer group">
              <div className={`w-5 h-5 rounded flex-shrink-0 mt-0.5 border-2 flex items-center 
                justify-center transition-all ${
                accepted
                  ? 'bg-rose-500 border-rose-500'
                  : 'border-slate-500 group-hover:border-rose-400'
              }`}
                onClick={() => setAccepted(!accepted)}
              >
                {accepted && <Check className="w-3.5 h-3.5 text-white" />}
              </div>
              <span className="text-slate-300 text-sm leading-relaxed">
                J'ai lu et j'accepte les Conditions Générales d'Utilisation de StayNow, 
                y compris la{' '}
                <Link to="/privacy" className="text-rose-400 hover:underline">
                  Politique de Confidentialité
                </Link>
                .
              </span>
            </label>
            {accepted && (
              <div className="mt-4 flex items-center gap-2 text-green-400 text-sm">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Conditions acceptées — merci !</span>
              </div>
            )}
          </div>

          {/* Lien vers Politique de confidentialité */}
          <div className="text-center pb-8">
            <p className="text-gray-500 text-sm mb-3">
              Vous souhaitez consulter notre Politique de Confidentialité ?
            </p>
            <Link
              to="/privacy"
              className="inline-flex items-center gap-2 bg-white border border-gray-200 
                hover:border-rose-300 hover:bg-rose-50 text-gray-700 hover:text-rose-600
                px-5 py-2.5 rounded-xl text-sm font-medium transition-all shadow-sm"
            >
              <Lock className="w-4 h-4" />
              <span>Lire la Politique de Confidentialité</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </main>
      </div>
    </div>
  );
}

// ── Composant de section réutilisable ──────────────────────────
function Section({ section }) {
  return (
    <section id={section.id} className="scroll-mt-6">
      <h2 className="text-xl font-bold text-gray-900 mb-4 pb-2 border-b-2 border-gray-100">
        {section.title}
      </h2>

      {section.content && (
        <p className="text-gray-600 text-sm leading-relaxed mb-4 whitespace-pre-line">
          {section.content.trim()}
        </p>
      )}

      {section.items && (
        <ul className="space-y-2.5 mb-4">
          {section.items.map((item, i) => (
            <li key={i} className="flex items-start gap-2.5 text-sm text-gray-600">
              <span className="text-slate-400 mt-0.5 flex-shrink-0">•</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      )}

      {section.subsections?.map((sub, i) => (
        <div key={i} className="mb-5 pl-4 border-l-2 border-slate-200">
          <h3 className="text-sm font-semibold text-gray-800 mb-2.5">
            {sub.title}
          </h3>
          <ul className="space-y-2">
            {sub.items.map((item, j) => (
              <li key={j} className="flex items-start gap-2.5 text-sm text-gray-600">
                <span className="text-slate-300 mt-0.5 flex-shrink-0">–</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}

      {section.footer && (
        <div className="mt-3 bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs text-slate-500 leading-relaxed">
          ℹ️ {section.footer}
        </div>
      )}
    </section>
  );
}
