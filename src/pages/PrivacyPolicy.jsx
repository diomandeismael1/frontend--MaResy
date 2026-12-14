import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Lock, Calendar, FileText, ArrowRight, ArrowLeft, ShieldCheck } from 'lucide-react';
import useSeo from '../hooks/useSeo';

const LAST_UPDATED = '14 décembre 2026';
const COMPANY = 'IMOYA';
const EMAIL = 'contact@imoya.ci';
const EMAIL_SUPPORT = 'support@imoya.ci';
const ADDRESS = "Abidjan, Côte d'Ivoire";

const SECTIONS = [
  {
    id: 'intro',
    title: '1. Introduction et cadre légal',
    content: `${COMPANY} (https://www.imoya.ci) s'engage à protéger la vie privée et les données personnelles de ses utilisateurs conformément à la Loi ivoirienne n°2013-450 du 19 juin 2013 relative à la protection des données à caractère personnel (supervisée par l'ARTCI) ainsi qu'aux meilleurs standards internationaux.

La présente Politique de Confidentialité explique quelles informations nous collectons, comment nous les utilisons, comment nous les sécurisons et quels sont vos droits lorsque vous utilisez le site web ou l'application mobile IMOYA.`,
  },
  {
    id: 'collect',
    title: '2. Données que nous collectons',
    subsections: [
      {
        title: '2.1 Informations fournies lors de l’inscription et de l’utilisation',
        items: [
          'Identité et contact : nom, prénom, adresse e-mail et numéro de téléphone WhatsApp (vérifié par code OTP à 6 chiffres).',
          'Informations professionnelles (Agences & Sociétés Immobilières) : raison sociale, RCCM, identifiant fiscal (N° CC), adresse du siège et coordonnées du gérant.',
          'Données d’annonces : photos, vidéos (Réels), descriptions, localisation GPS, tarifs et nature des documents fonciers (ACD, Titre Foncier, etc.).',
          'Demandes de visite, réservations de résidences meublées, commentaires et favoris.',
        ],
      },
      {
        title: '2.2 Données techniques et de sécurité',
        items: [
          'Journaux de sécurité et adresse IP (utilisés pour la limitation de requêtes anti-brute-force et la détection d’abus).',
          'Jeton d’appareil (FCM) sur application mobile Android uniquement si vous activez les notifications push.',
          'Cookies techniques de session (cookies JWT HttpOnly sécurisés nécessaires au maintien de votre connexion).',
        ],
      },
    ],
  },
  {
    id: 'use',
    title: '3. Finalités d’utilisation des données',
    subsections: [
      {
        title: '3.1 Fonctionnement de la plateforme',
        items: [
          'Créer, vérifier (OTP WhatsApp) et sécuriser votre compte utilisateur.',
          'Publier vos annonces immobilières et afficher les coordonnées publiques de contact aux clients intéressés.',
          'Gérer les demandes de visite, réservations de résidences meublées, rappels WhatsApp et notifications.',
        ],
      },
      {
        title: '3.2 Confiance, conformité et lutte contre la fraude',
        items: [
          'Contrôler l’éligibilité des agences et sociétés immobilières habilitées à publier des biens en vente.',
          'Prévenir les fausses annonces, usurpations d’identité et accès non autorisés.',
          'Respecter nos obligations légales et répondre aux réquisitions judiciaires le cas échéant.',
        ],
      },
    ],
  },
  {
    id: 'share',
    title: '4. Partage des données et confidentialité KYC',
    content: `IMOYA ne vend jamais vos données personnelles à des tiers. Le partage est strictement limité aux cas suivants :`,
    subsections: [
      {
        title: '4.1 Visibilité publique maîtrisée',
        items: [
          'Sur une annonce publique, seuls le nom/raison sociale de l’annonceur, son statut vérifié et ses coordonnées de contact commercial (téléphone/WhatsApp) sont affichés.',
          'Les données sensibles de vérification professionnelle (numéro de CNI/Passeport du gérant, RCCM, identifiant fiscal, crédits ou informations d’abonnement) restent strictement confidentielles et ne sont JAMAIS exposées publiquement sur les fiches biens.',
        ],
      },
      {
        title: '4.2 Prestataires techniques essentiels',
        items: [
          'Hébergement sécurisé de l’application et de la base de données PostgreSQL (Vercel, Render, Supabase) avec chiffrement TLS/HTTPS.',
          'Stockage et optimisation des photos et vidéos d’annonces (Cloudinary).',
          'Envoi des codes OTP et notifications (WaAPI WhatsApp, Resend e-mail, Firebase Cloud Messaging).',
          'Partenaires de paiement Mobile Money / carte bancaire lors des transactions payantes.',
        ],
      },
    ],
  },
  {
    id: 'security',
    title: '5. Sécurité et chiffrement',
    items: [
      'Toutes les communications transitent exclusivement en HTTPS (chiffrement TLS).',
      'Les mots de passe et codes OTP sont hachés cryptographiquement et ne sont jamais stockés en clair.',
      'Les sessions web reposent sur des cookies HttpOnly sécurisés et un contrôle d’accès strict côté serveur (RBAC).',
      'Les liens de réinitialisation de mot de passe sont hachés en SHA-256, à usage unique et expirent après 15 minutes.',
    ],
  },
  {
    id: 'retention',
    title: '6. Durée de conservation',
    items: [
      'Données de compte actif : conservées tant que votre compte reste ouvert.',
      'Codes OTP WhatsApp et tokens de réinitialisation : expirés et invalidés automatiquement après 10 à 15 minutes.',
      'Historique de transactions et pièces comptables : conservés selon les durées légales applicables en Côte d’Ivoire.',
      'Après demande de suppression de compte : anonymisation ou suppression définitive dans un délai maximum de 30 jours, hors obligations légales.',
    ],
  },
  {
    id: 'rights',
    title: '7. Vos droits',
    content: `Conformément à la législation ivoirienne sur la protection des données personnelles, vous disposez des droits suivants :`,
    items: [
      'Droit d’accès et de rectification de vos informations depuis votre espace Profil ou via notre support.',
      'Droit à l’effacement (suppression de votre compte et de vos annonces).',
      'Droit d’opposition aux communications non essentielles.',
      `Pour exercer vos droits, écrivez-nous à ${EMAIL} ou ${EMAIL_SUPPORT} (réponse sous 15 à 30 jours maximum).`,
    ],
  },
  {
    id: 'minors',
    title: '8. Protection des mineurs',
    content: `Le service IMOYA est réservé aux personnes majeures (18 ans et plus). Nous ne collectons pas sciemment de données relatives à des mineurs. Si vous constatez qu'un mineur a créé un compte, contactez-nous immédiatement à ${EMAIL} pour suppression.`,
  },
  {
    id: 'changes',
    title: '9. Mise à jour de la politique',
    content: `Cette Politique de Confidentialité peut évoluer pour refléter les améliorations de la plateforme ou les exigences légales. La date de « Dernière mise à jour » en haut de cette page indique la version en vigueur.`,
  },
  {
    id: 'contact',
    title: '10. Nous contacter',
    content: 'Pour toute question relative à vos données personnelles ou à la sécurité de votre compte :',
    items: [
      `Contact confidentialité & DPO : ${EMAIL}`,
      `Support utilisateurs : ${EMAIL_SUPPORT}`,
      `Adresse : ${COMPANY}, ${ADDRESS}`,
      'Site officiel : https://www.imoya.ci',
    ],
  },
];

export default function PrivacyPolicy() {
  const [activeSection, setActiveSection] = useState('intro');

  useSeo({
    title: 'Politique de Confidentialité',
    description:
      "Découvrez comment IMOYA protège vos données personnelles en Côte d'Ivoire (Loi n°2013-450 / ARTCI), vos documents KYC et vos transactions.",
    canonicalPath: '/privacy',
  });

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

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
              <Lock className="w-6 h-6 text-[#E5C78B]" />
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">
              Politique de Confidentialité
            </h1>
          </div>
          <p className="text-emerald-100/90 text-base sm:text-lg max-w-2xl leading-relaxed">
            Chez IMOYA, la protection de vos données personnelles et de vos informations
            professionnelles est une priorité absolue. Voici en toute transparence comment nous les
            traitons et les sécurisons.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <span className="inline-flex items-center gap-2 bg-white/10 border border-white/15 rounded-full px-4 py-2 text-xs sm:text-sm">
              <Calendar className="w-4 h-4 text-[#E5C78B] shrink-0" />
              <span>Dernière mise à jour : {LAST_UPDATED}</span>
            </span>
            <span className="inline-flex items-center gap-2 bg-white/10 border border-white/15 rounded-full px-4 py-2 text-xs sm:text-sm">
              <ShieldCheck className="w-4 h-4 text-[#E5C78B] shrink-0" />
              <span>Loi n°2013-450 · Côte d'Ivoire (ARTCI)</span>
            </span>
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

          {/* Note légale */}
          <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-2xl p-6 text-sm text-slate-700">
            <p className="font-bold text-[#123C32] mb-2 flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#123C32] shrink-0" />
              <span>Note légale</span>
            </p>
            <p className="leading-relaxed">
              En utilisant {COMPANY}, vous reconnaissez avoir pris connaissance de cette Politique
              de Confidentialité. Pour toute demande relative à vos données, contactez-nous à{' '}
              <a href={`mailto:${EMAIL}`} className="text-[#123C32] font-semibold underline">
                {EMAIL}
              </a>
              .
            </p>
          </div>

          {/* Lien vers CGU */}
          <div className="text-center py-6">
            <p className="text-slate-500 text-sm mb-3">
              Vous souhaitez consulter nos Conditions Générales d'Utilisation ?
            </p>
            <Link
              to="/terms"
              className="inline-flex items-center gap-2 bg-[#123C32] hover:bg-[#0E2E26] text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-sm"
            >
              <FileText className="w-4 h-4 text-[#E5C78B]" />
              <span>Lire les CGU</span>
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
    </section>
  );
}
