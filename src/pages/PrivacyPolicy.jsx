import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Lock, Calendar, FileText, ArrowRight } from 'lucide-react';

const LAST_UPDATED = '1er janvier 2025';
const COMPANY      = 'StayNow SAS';
const EMAIL        = 'privacy@staynow.com';
const ADDRESS      = 'Abidjan, Côte d\'Ivoire';

// Structure des sections
const SECTIONS = [
  {
    id: 'intro',
    title: '1. Introduction',
    content: `
      ${COMPANY} ("StayNow", "nous", "notre") s'engage à protéger votre vie privée. 
      La présente Politique de Confidentialité explique comment nous collectons, utilisons, 
      partageons et protégeons vos informations personnelles lorsque vous utilisez notre 
      plateforme de location de logements (le "Service").

      En accédant à notre Service, vous acceptez les pratiques décrites dans cette politique. 
      Si vous n'acceptez pas ces pratiques, veuillez ne pas utiliser notre Service.

      Cette politique s'applique à tous les utilisateurs de StayNow, qu'ils soient voyageurs 
      (clients) ou hôtes (propriétaires de logements).
    `,
  },
  {
    id: 'collect',
    title: '2. Données que nous collectons',
    subsections: [
      {
        title: '2.1 Informations que vous nous fournissez',
        items: [
          'Informations d\'identité : nom, prénom, date de naissance, photo de profil',
          'Coordonnées : adresse e-mail, numéro de téléphone, adresse postale',
          'Informations de paiement : coordonnées bancaires (traitées par nos partenaires sécurisés)',
          'Informations de logement (hôtes) : adresse, photos, description, tarifs, équipements',
          'Communications : messages échangés via notre messagerie interne, avis et évaluations',
          'Pièces d\'identité : documents fournis lors de la vérification d\'identité',
        ],
      },
      {
        title: '2.2 Informations collectées automatiquement',
        items: [
          'Données de navigation : pages visitées, durée des sessions, clics, recherches effectuées',
          'Données techniques : adresse IP, type de navigateur, système d\'exploitation, identifiants de l\'appareil',
          'Données de localisation : localisation approximative déduite de l\'adresse IP (avec votre consentement, localisation précise via GPS)',
          'Cookies et technologies similaires : préférences, session, analyses d\'audience',
        ],
      },
      {
        title: '2.3 Informations provenant de tiers',
        items: [
          'Services de connexion sociale (Google, Facebook) : profil public, adresse e-mail',
          'Partenaires de vérification d\'identité : résultats de vérification',
          'Partenaires de paiement : confirmation de transactions',
          'Autres plateformes avec lesquelles vous choisissez de lier votre compte',
        ],
      },
    ],
  },
  {
    id: 'use',
    title: '3. Comment nous utilisons vos données',
    subsections: [
      {
        title: '3.1 Fourniture du Service',
        items: [
          'Créer et gérer votre compte utilisateur',
          'Faciliter les réservations entre voyageurs et hôtes',
          'Traiter les paiements et rembourser en cas d\'annulation',
          'Permettre la communication entre utilisateurs via notre messagerie',
          'Afficher les logements sur la carte et dans les résultats de recherche',
        ],
      },
      {
        title: '3.2 Amélioration et personnalisation',
        items: [
          'Personnaliser votre expérience (recommandations de logements, prix adaptés)',
          'Analyser l\'utilisation du Service pour l\'améliorer',
          'Développer de nouvelles fonctionnalités',
          'Réaliser des études statistiques anonymisées',
        ],
      },
      {
        title: '3.3 Sécurité et conformité',
        items: [
          'Vérifier l\'identité des utilisateurs et prévenir la fraude',
          'Détecter et prévenir les activités illicites ou contraires à nos Conditions',
          'Respecter nos obligations légales et réglementaires',
          'Résoudre les litiges entre utilisateurs',
        ],
      },
      {
        title: '3.4 Communications',
        items: [
          'Envoyer des confirmations de réservation et rappels',
          'Vous informer des mises à jour importantes de notre Service',
          'Avec votre consentement : envoyer des offres promotionnelles et newsletters',
        ],
      },
    ],
  },
  {
    id: 'share',
    title: '4. Partage de vos données',
    content: `Nous ne vendons jamais vos données personnelles à des tiers. Nous pouvons 
    partager vos informations dans les cas suivants :`,
    subsections: [
      {
        title: '4.1 Avec les autres utilisateurs',
        items: [
          'Voyageurs → Hôtes : nom, photo de profil, messages, dates de séjour',
          'Hôtes → Voyageurs : informations sur le logement, localisation exacte (après confirmation de réservation uniquement)',
          'Avis et évaluations : votre nom et votre avis sont visibles publiquement',
        ],
      },
      {
        title: '4.2 Avec nos prestataires',
        items: [
          'Prestataires de paiement (ex. : Stripe, Orange Money) pour traiter les transactions',
          'Services d\'hébergement cloud pour stocker vos données en sécurité',
          'Outils d\'analyse (ex. : Google Analytics) dans une forme anonymisée',
          'Services de vérification d\'identité pour la sécurité de la plateforme',
        ],
      },
      {
        title: '4.3 Pour des raisons légales',
        items: [
          'En réponse à une demande légale (autorités, tribunaux)',
          'Pour protéger les droits, la propriété ou la sécurité de StayNow et de ses utilisateurs',
          'En cas de fusion, acquisition ou vente d\'actifs (vous serez notifié)',
        ],
      },
    ],
  },
  {
    id: 'retention',
    title: '5. Conservation des données',
    content: `Nous conservons vos données personnelles aussi longtemps que nécessaire pour 
    les finalités décrites dans cette politique :`,
    items: [
      'Données de compte actif : durée de vie du compte + 3 ans après la clôture',
      'Historique des réservations : 5 ans (obligations comptables et fiscales)',
      'Messages : 3 ans après la dernière réservation concernée',
      'Données de paiement : 10 ans (obligations légales)',
      'Cookies non essentiels : 13 mois maximum',
      'Après ces délais, vos données sont supprimées ou anonymisées de manière irréversible',
    ],
  },
  {
    id: 'rights',
    title: '6. Vos droits',
    content: `Conformément au Règlement Général sur la Protection des Données (RGPD) et 
    aux lois applicables, vous disposez des droits suivants :`,
    subsections: [
      {
        title: '6.1 Droits d\'accès et de portabilité',
        items: [
          'Accéder à toutes les données personnelles que nous détenons sur vous',
          'Recevoir une copie de vos données dans un format structuré et lisible par machine',
        ],
      },
      {
        title: '6.2 Droits de rectification et d\'effacement',
        items: [
          'Corriger des informations inexactes ou incomplètes',
          'Demander la suppression de vos données ("droit à l\'oubli") sous réserve de nos obligations légales',
        ],
      },
      {
        title: '6.3 Droits de limitation et d\'opposition',
        items: [
          'Limiter le traitement de vos données dans certaines circonstances',
          'Vous opposer au traitement à des fins de marketing direct (à tout moment)',
          'Vous opposer aux décisions entièrement automatisées vous concernant',
        ],
      },
    ],
    footer: `Pour exercer vos droits, contactez-nous à ${EMAIL}. Nous répondrons dans un délai de 30 jours. 
    Vous pouvez également déposer une réclamation auprès de votre autorité de protection des données locale.`,
  },
  {
    id: 'security',
    title: '7. Sécurité des données',
    items: [
      'Chiffrement TLS/SSL pour toutes les transmissions de données',
      'Chiffrement AES-256 pour les données stockées sensibles',
      'Authentification par JWT avec expiration automatique des sessions',
      'Audits de sécurité réguliers et tests de pénétration',
      'Accès aux données restreint au personnel autorisé uniquement',
      'Plan de réponse aux incidents en cas de violation de données',
    ],
    footer: `En cas de violation de données susceptible de vous affecter, nous vous notifierons 
    dans les 72 heures conformément à nos obligations légales.`,
  },
  {
    id: 'cookies',
    title: '8. Cookies et technologies similaires',
    subsections: [
      {
        title: '8.1 Cookies essentiels',
        items: [
          'Authentification et maintien de session (obligatoires)',
          'Préférences de langue et de devise',
          'Sécurité et prévention de la fraude',
        ],
      },
      {
        title: '8.2 Cookies analytiques (avec consentement)',
        items: [
          'Mesure d\'audience et statistiques de navigation',
          'Analyse des performances du Service',
          'Tests A/B pour améliorer l\'expérience',
        ],
      },
      {
        title: '8.3 Cookies de personnalisation (avec consentement)',
        items: [
          'Mémorisation de vos préférences de recherche',
          'Recommandations de logements basées sur votre historique',
        ],
      },
    ],
    footer: 'Vous pouvez gérer vos préférences de cookies à tout moment via les paramètres de votre compte ou de votre navigateur.',
  },
  {
    id: 'transfer',
    title: '9. Transferts internationaux',
    content: `Vos données peuvent être transférées et traitées dans des pays autres que celui 
    où vous résidez. Ces transferts sont encadrés par :`,
    items: [
      'Des clauses contractuelles types approuvées par la Commission européenne',
      'Des décisions d\'adéquation reconnaissant le niveau de protection du pays destinataire',
      'Votre consentement explicite pour certains transferts spécifiques',
    ],
  },
  {
    id: 'minors',
    title: '10. Protection des mineurs',
    content: `Notre Service est destiné aux personnes âgées d'au moins 18 ans. Nous ne 
    collectons pas sciemment de données personnelles de personnes mineures. Si vous êtes 
    parent ou tuteur et pensez que votre enfant nous a fourni des informations, contactez-nous 
    immédiatement à ${EMAIL} pour procéder à leur suppression.`,
  },
  {
    id: 'changes',
    title: '11. Modifications de cette politique',
    content: `Nous pouvons mettre à jour cette Politique de Confidentialité périodiquement. 
    En cas de modifications importantes, nous vous informerons par e-mail ou via une notification 
    dans l'application au moins 30 jours avant l'entrée en vigueur des changements. 
    La date de "dernière mise à jour" en haut de ce document indique quand la politique a été 
    révisée pour la dernière fois.`,
  },
  {
    id: 'contact',
    title: '12. Nous contacter',
    content: `Pour toute question relative à cette Politique de Confidentialité ou à l'exercice 
    de vos droits, contactez notre Délégué à la Protection des Données (DPO) :`,
    items: [
      `Email : ${EMAIL}`,
      `Adresse : ${COMPANY}, ${ADDRESS}`,
      'Délai de réponse : 30 jours maximum',
    ],
  },
];

export default function PrivacyPolicy() {
  const [activeSection, setActiveSection] = useState('intro');

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Scroll spy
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
      <div className="bg-gradient-to-br from-rose-500 to-rose-700 text-white">
        <div className="max-w-5xl mx-auto px-4 py-16">
          <Link to="/" className="inline-flex items-center gap-2 text-rose-200 hover:text-white text-sm mb-6 transition-colors">
            ← Retour à l'accueil
          </Link>
          <div className="flex items-center gap-3 mb-4">
            <Lock className="w-9 h-9 text-rose-200 shrink-0" />
            <h1 className="text-3xl md:text-4xl font-bold">Politique de Confidentialité</h1>
          </div>
          <p className="text-rose-100 text-lg max-w-2xl">
            Chez StayNow, la protection de vos données personnelles est une priorité absolue. 
            Cette politique explique en toute transparence comment nous traitons vos informations.
          </p>
          <div className="mt-6 inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm 
            rounded-full px-4 py-2 text-sm">
            <Calendar className="w-4 h-4 shrink-0" />
            <span>Dernière mise à jour : {LAST_UPDATED}</span>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-10 flex gap-8">

        {/* ── Table des matières (sticky) ── */}
        <aside className="hidden lg:block w-56 flex-shrink-0">
          <div className="sticky top-6">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">
              Table des matières
            </p>
            <nav className="space-y-0.5">
              {SECTIONS.map((s) => (
                <a
                  key={s.id}
                  href={`#${s.id}`}
                  className={`block px-3 py-2 rounded-lg text-xs transition-all ${
                    activeSection === s.id
                      ? 'bg-rose-50 text-rose-600 font-semibold border-l-2 border-rose-500'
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
          {SECTIONS.map((section) => (
            <Section key={section.id} section={section} />
          ))}

          {/* Footer légal */}
          <div className="bg-rose-50 border border-rose-100 rounded-2xl p-6 text-sm text-gray-600">
            <p className="font-semibold text-gray-800 mb-2 flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-rose-500 shrink-0" />
              <span>Note légale</span>
            </p>
            <p>
              Cette Politique de Confidentialité constitue un contrat entre vous et {COMPANY}. 
              En utilisant notre Service, vous reconnaissez avoir lu, compris et accepté 
              les termes de cette politique. Pour toute question, contactez-nous à{' '}
              <a href={`mailto:${EMAIL}`} className="text-rose-500 hover:underline">{EMAIL}</a>.
            </p>
          </div>

          {/* Lien vers CGU */}
          <div className="text-center pb-8">
            <p className="text-gray-500 text-sm mb-3">
              Vous souhaitez consulter nos Conditions Générales d'Utilisation ?
            </p>
            <Link
              to="/terms"
              className="inline-flex items-center gap-2 bg-white border border-gray-200 
                hover:border-rose-300 hover:bg-rose-50 text-gray-700 hover:text-rose-600
                px-5 py-2.5 rounded-xl text-sm font-medium transition-all shadow-sm"
            >
              <FileText className="w-4 h-4" />
              <span>Lire les CGU</span>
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
      <h2 className="text-xl font-bold text-gray-900 mb-4 pb-2 border-b border-gray-100">
        {section.title}
      </h2>

      {section.content && (
        <p className="text-gray-600 text-sm leading-relaxed mb-4 whitespace-pre-line">
          {section.content.trim()}
        </p>
      )}

      {section.items && (
        <ul className="space-y-2 mb-4">
          {section.items.map((item, i) => (
            <li key={i} className="flex items-start gap-2.5 text-sm text-gray-600">
              <span className="text-rose-400 mt-0.5 flex-shrink-0">•</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      )}

      {section.subsections?.map((sub, i) => (
        <div key={i} className="mb-5">
          <h3 className="text-sm font-semibold text-gray-800 mb-2.5 flex items-center gap-2">
            <span className="w-1.5 h-1.5 bg-rose-400 rounded-full" />
            {sub.title}
          </h3>
          <ul className="space-y-2 pl-4">
            {sub.items.map((item, j) => (
              <li key={j} className="flex items-start gap-2.5 text-sm text-gray-600">
                <span className="text-rose-300 mt-0.5 flex-shrink-0">–</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}

      {section.footer && (
        <div className="mt-3 bg-gray-50 border border-gray-200 rounded-xl p-4 text-xs text-gray-500 leading-relaxed">
          ℹ️ {section.footer}
        </div>
      )}
    </section>
  );
}
