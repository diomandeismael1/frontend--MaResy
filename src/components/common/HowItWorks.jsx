import { useState } from 'react';
import { Link } from 'react-router-dom';

// ── Données des étapes ─────────────────────────────────────────

const TRAVELER_STEPS = [
  {
    number: '01',
    icon: '🔍',
    title: 'Recherchez votre logement',
    description:
      'Entrez votre destination, vos dates et le nombre de voyageurs. ' +
      'Filtrez par prix, quartier, équipements ou type de logement. ' +
      'Visualisez les résultats en liste ou directement sur la carte.',
    details: [
      'Recherche par ville, localité ou quartier',
      'Filtres avancés : prix, chambres, équipements',
      'Vue carte interactive avec marqueurs',
      'Disponibilité en temps réel',
    ],
    color: 'bg-blue-50 text-blue-600 border-blue-100',
    dot:   'bg-blue-500',
  },
  {
    number: '02',
    icon: '🏠',
    title: 'Choisissez et réservez',
    description:
      'Consultez les photos, les équipements, la localisation exacte et les avis ' +
      'des voyageurs précédents. Sélectionnez vos dates et réservez en quelques clics.',
    details: [
      'Galerie photos haute résolution',
      'Carte de localisation précise',
      'Avis vérifiés d\'anciens voyageurs',
      'Vérification de disponibilité instantanée',
    ],
    color: 'bg-rose-50 text-rose-600 border-rose-100',
    dot:   'bg-rose-500',
  },
  {
    number: '03',
    icon: '💳',
    title: 'Payez en toute sécurité',
    description:
      'Votre paiement est sécurisé et protégé par notre système. Les fonds sont ' +
      'conservés par StayNow jusqu\'à votre arrivée, garantissant votre sécurité ' +
      'à chaque étape.',
    details: [
      'Paiement sécurisé SSL/TLS',
      'Fonds bloqués jusqu\'à l\'arrivée',
      'Remboursement garanti si annulation',
      'Aucun frais caché',
    ],
    color: 'bg-green-50 text-green-600 border-green-100',
    dot:   'bg-green-500',
  },
  {
    number: '04',
    icon: '🗝',
    title: 'Profitez de votre séjour',
    description:
      'Recevez les instructions d\'accès et l\'adresse exacte après confirmation. ' +
      'En cas de problème, notre support est disponible 7j/7. ' +
      'Laissez un avis à la fin de votre séjour.',
    details: [
      'Instructions d\'accès détaillées',
      'Messagerie directe avec l\'hôte',
      'Support client 7j/7',
      'Avis et notation à la fin du séjour',
    ],
    color: 'bg-orange-50 text-orange-600 border-orange-100',
    dot:   'bg-orange-500',
  },
];

const HOST_STEPS = [
  {
    number: '01',
    icon: '📝',
    title: 'Créez votre compte hôte',
    description:
      'Inscrivez-vous en quelques minutes en tant qu\'hôte. Renseignez vos ' +
      'informations personnelles, vérifiez votre identité et configurez ' +
      'votre profil pour inspirer confiance aux voyageurs.',
    details: [
      'Inscription guidée en 5 étapes',
      'Vérification d\'identité simple',
      'Profil personnalisable',
      'Accès immédiat au tableau de bord',
    ],
    color: 'bg-purple-50 text-purple-600 border-purple-100',
    dot:   'bg-purple-500',
  },
  {
    number: '02',
    icon: '🏡',
    title: 'Publiez votre logement',
    description:
      'Décrivez votre logement, ajoutez des photos attractives, précisez ' +
      'la localisation sur la carte et listez vos équipements. ' +
      'Plus votre annonce est complète, plus vous recevrez de réservations.',
    details: [
      'Formulaire de publication guidé',
      'Upload de photos jusqu\'à 10 images',
      'Localisation précise sur carte OSM',
      'Gestion des équipements et services',
    ],
    color: 'bg-teal-50 text-teal-600 border-teal-100',
    dot:   'bg-teal-500',
  },
  {
    number: '03',
    icon: '📅',
    title: 'Gérez vos réservations',
    description:
      'Recevez des demandes de réservation, consultez le profil des voyageurs ' +
      'et suivez vos réservations depuis votre tableau de bord. ' +
      'Gérez vos disponibilités et votre calendrier facilement.',
    details: [
      'Tableau de bord centralisé',
      'Notifications en temps réel',
      'Calendrier de disponibilité',
      'Profil détaillé des voyageurs',
    ],
    color: 'bg-amber-50 text-amber-600 border-amber-100',
    dot:   'bg-amber-500',
  },
  {
    number: '04',
    icon: '💰',
    title: 'Recevez vos paiements',
    description:
      'Les paiements sont automatiquement versés sur votre compte 24h après ' +
      'l\'arrivée du voyageur. Suivez vos revenus et historique de paiements ' +
      'depuis votre espace personnel.',
    details: [
      'Versement automatique sous 24h',
      'Historique des paiements détaillé',
      `Commission transparente de 3% seulement`,
      'Relevé mensuel de vos revenus',
    ],
    color: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    dot:   'bg-emerald-500',
  },
];

// ── Statistiques ───────────────────────────────────────────────

const STATS = [
  { value: '10 000+', label: 'Logements disponibles', icon: '🏠' },
  { value: '50 000+', label: 'Voyageurs satisfaits',  icon: '😊' },
  { value: '4.8/5',   label: 'Note moyenne',          icon: '⭐' },
  { value: '24/7',    label: 'Support disponible',    icon: '🛎' },
];

// ── FAQ ────────────────────────────────────────────────────────

const FAQ_TRAVELER = [
  {
    q: 'Comment fonctionne le paiement ?',
    a: 'Le montant total est débité lors de la confirmation de la réservation. Les fonds sont sécurisés par StayNow et reversés à l\'hôte 24h après votre arrivée.',
  },
  {
    q: 'Que faire si le logement ne correspond pas à la description ?',
    a: 'Contactez notre support dans les 24h suivant votre arrivée. Si la réclamation est justifiée, nous vous proposons un remboursement ou un logement alternatif.',
  },
  {
    q: 'Puis-je annuler ma réservation ?',
    a: 'Oui, selon la politique d\'annulation choisie par l\'hôte (flexible, modérée ou stricte). Les conditions de remboursement sont affichées avant la confirmation.',
  },
  {
    q: 'Comment contacter l\'hôte ?',
    a: 'Une fois votre réservation confirmée, vous pouvez envoyer des messages à l\'hôte directement via notre messagerie intégrée.',
  },
];

const FAQ_HOST = [
  {
    q: 'Combien coûte la publication d\'un logement ?',
    a: 'La publication est entièrement gratuite. StayNow prélève une commission de 3% uniquement lorsque vous recevez un paiement.',
  },
  {
    q: 'Comment sont vérifiés les voyageurs ?',
    a: 'Tous les voyageurs doivent créer un compte vérifié avec une adresse e-mail valide. Vous pouvez consulter leur profil et leurs avis avant d\'accepter une réservation.',
  },
  {
    q: 'Que se passe-t-il si un voyageur endommage mon logement ?',
    a: 'Signalez les dommages dans les 72h suivant le départ. Notre équipe examine le cas et peut retenir des frais sur le dépôt de garantie du voyageur.',
  },
  {
    q: 'Puis-je refuser une réservation ?',
    a: 'Oui, vous pouvez gérer vos disponibilités et paramétrer votre calendrier. Attention : les annulations répétées de votre part peuvent affecter votre classement.',
  },
];

// ═══════════════════════════════════════════════════════════════
//  Composant principal exporté — réutilisable partout
// ═══════════════════════════════════════════════════════════════

export default function HowItWorks({ compact = false }) {
  const [tab, setTab] = useState('traveler'); // 'traveler' | 'host'
  const [openFaq, setOpenFaq] = useState(null);

  const steps = tab === 'traveler' ? TRAVELER_STEPS : HOST_STEPS;
  const faqs  = tab === 'traveler' ? FAQ_TRAVELER   : FAQ_HOST;

  return (
    <div className={compact ? '' : 'max-w-5xl mx-auto px-4'}>

      {/* ── Titre de section ── */}
      {!compact && (
        <div className="text-center mb-10">
          <span className="inline-block bg-rose-100 text-rose-600 text-xs font-bold
            uppercase tracking-widest px-3 py-1 rounded-full mb-4">
            Simple & rapide
          </span>
          <h2 className="text-3xl md:text-4xl font-bold text-slate-800 mb-3">
            Comment ça marche ?
          </h2>
          <p className="text-slate-500 text-lg max-w-xl mx-auto">
            Que vous soyez voyageur à la recherche du logement parfait ou hôte 
            souhaitant rentabiliser votre bien, StayNow vous accompagne à chaque étape.
          </p>
        </div>
      )}

      {compact && (
        <h2 className="text-2xl font-bold text-slate-800 mb-6 text-center">
          Comment ça marche ?
        </h2>
      )}

      {/* ── Sélecteur d'onglets ── */}
      <div className="flex justify-center mb-10">
        <div className="inline-flex bg-slate-100 rounded-2xl p-1.5 gap-1">
          {[
            { key: 'traveler', label: '🧳 Je suis voyageur' },
            { key: 'host',     label: '🏠 Je suis hôte' },
          ].map(({ key, label }) => (
            <button
              key={key}
              onClick={() => { setTab(key); setOpenFaq(null); }}
              className={`
                px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200
                ${tab === key
                  ? 'bg-white text-slate-800 shadow-md'
                  : 'text-slate-500 hover:text-slate-700'}
              `}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* ── Étapes ── */}
      <div
        key={tab}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-14"
        style={{ animation: 'fadeSlide 0.3s ease forwards' }}
      >
        {steps.map((step, idx) => (
          <div
            key={step.number}
            className="relative bg-white rounded-2xl border border-slate-100
              shadow-sm hover:shadow-md transition-all duration-200 p-5 flex flex-col"
            style={{ animationDelay: `${idx * 60}ms` }}
          >
            {/* Numéro + connecteur */}
            <div className="flex items-center gap-3 mb-4">
              <span className="text-xs font-black text-slate-300 tracking-widest">
                {step.number}
              </span>
              {idx < steps.length - 1 && (
                <div className="hidden lg:block absolute -right-3 top-8 z-10">
                  <span className="text-slate-300 text-lg">→</span>
                </div>
              )}
            </div>

            {/* Icône */}
            <div className={`
              w-14 h-14 rounded-2xl border flex items-center justify-center
              text-2xl mb-4 ${step.color}
            `}>
              {step.icon}
            </div>

            {/* Titre */}
            <h3 className="font-bold text-slate-800 text-base mb-2 leading-tight">
              {step.title}
            </h3>

            {/* Description */}
            <p className="text-slate-500 text-sm leading-relaxed mb-4 flex-1">
              {step.description}
            </p>

            {/* Points détaillés */}
            <ul className="space-y-1.5">
              {step.details.map((detail, i) => (
                <li key={i} className="flex items-start gap-2 text-xs text-slate-500">
                  <span className={`w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0 ${step.dot}`} />
                  {detail}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* ── FAQ ── */}
      {!compact && (
        <div className="mb-14">
          <h3 className="text-xl font-bold text-slate-800 mb-5 text-center">
            Questions fréquentes — {tab === 'traveler' ? 'Voyageurs' : 'Hôtes'}
          </h3>
          <div className="max-w-2xl mx-auto space-y-3">
            {faqs.map((faq, i) => (
              <div
                key={i}
                className="bg-white border border-slate-100 rounded-2xl overflow-hidden
                  shadow-sm hover:shadow-md transition-shadow"
              >
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center justify-between px-5 py-4 text-left"
                >
                  <span className="font-semibold text-slate-700 text-sm pr-4">
                    {faq.q}
                  </span>
                  <span className={`
                    w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center
                    text-slate-500 text-xs flex-shrink-0 transition-transform duration-200
                    ${openFaq === i ? 'rotate-180' : ''}
                  `}>
                    ▼
                  </span>
                </button>
                {openFaq === i && (
                  <div className="px-5 pb-4 text-sm text-slate-500 leading-relaxed
                    border-t border-slate-50 pt-3">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── CTA ── */}
      <div className="bg-gradient-to-br from-rose-500 to-rose-600 rounded-3xl p-8
        text-white text-center">
        {tab === 'traveler' ? (
          <>
            <div className="text-4xl mb-3">🧳</div>
            <h3 className="text-2xl font-bold mb-2">Prêt à explorer ?</h3>
            <p className="text-rose-100 mb-6 text-sm max-w-md mx-auto">
              Des milliers de logements uniques vous attendent. Commencez votre 
              recherche et trouvez l'endroit parfait pour votre prochain séjour.
            </p>
            <Link
              to="/"
              className="inline-block bg-white text-rose-600 hover:bg-rose-50
                font-bold px-8 py-3 rounded-xl transition-colors shadow-lg text-sm"
            >
              Rechercher un logement →
            </Link>
          </>
        ) : (
          <>
            <div className="text-4xl mb-3">🏠</div>
            <h3 className="text-2xl font-bold mb-2">Commencez à gagner</h3>
            <p className="text-rose-100 mb-6 text-sm max-w-md mx-auto">
              Rejoignez des milliers d'hôtes qui génèrent des revenus complémentaires 
              en louant leur logement sur StayNow.
            </p>
            <Link
              to="/register"
              className="inline-block bg-white text-rose-600 hover:bg-rose-50
                font-bold px-8 py-3 rounded-xl transition-colors shadow-lg text-sm"
            >
              Devenir hôte gratuitement →
            </Link>
          </>
        )}
      </div>

      <style>{`
        @keyframes fadeSlide {
          from { opacity: 0; transform: translateY(10px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}
