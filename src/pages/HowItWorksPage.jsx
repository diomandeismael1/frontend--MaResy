import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import HowItWorks from '../components/common/HowItWorks';

const STATS = [
  { value: '10 000+', label: 'Logements disponibles', icon: '🏠' },
  { value: '50 000+', label: 'Voyageurs satisfaits',  icon: '😊' },
  { value: '4.8 / 5', label: 'Note moyenne',          icon: '⭐' },
  { value: '24 / 7',  label: 'Support disponible',    icon: '🛎' },
];

const GUARANTEES = [
  {
    icon: '🔒',
    title: 'Paiements sécurisés',
    description:
      'Tous les paiements transitent par StayNow. Vos fonds sont protégés ' +
      'jusqu\'à votre arrivée confirmée dans le logement.',
  },
  {
    icon: '✅',
    title: 'Annonces vérifiées',
    description:
      'Chaque hôte est vérifié avant de publier. Les photos et descriptions ' +
      'sont contrôlées pour garantir leur exactitude.',
  },
  {
    icon: '🛡',
    title: 'Protection voyageur',
    description:
      'Si votre logement ne correspond pas à la description, nous vous ' +
      'remboursons ou trouvons une alternative dans les 24h.',
  },
  {
    icon: '💬',
    title: 'Support 7j/7',
    description:
      'Notre équipe est disponible tous les jours pour répondre à vos ' +
      'questions et résoudre tout problème rapidement.',
  },
];

export default function HowItWorksPage() {
  useEffect(() => { window.scrollTo(0, 0); }, []);

  return (
    <div className="min-h-screen bg-slate-50">

      {/* ── Hero ── */}
      <div className="bg-gradient-to-br from-slate-800 via-slate-900 to-slate-800 text-white">
        <div className="max-w-5xl mx-auto px-4 py-20 text-center">
          <Link to="/"
            className="inline-flex items-center gap-1.5 text-slate-400 hover:text-white
              text-sm mb-8 transition-colors">
            ← Retour à l'accueil
          </Link>

          <div className="inline-flex items-center gap-2 bg-rose-500/20 border border-rose-500/30
            rounded-full px-4 py-1.5 text-rose-300 text-xs font-semibold uppercase
            tracking-widest mb-6">
            Simple · Rapide · Sécurisé
          </div>

          <h1 className="text-4xl md:text-6xl font-bold mb-5 leading-tight">
            Comment fonctionne
            <span className="text-rose-400"> StayNow </span>?
          </h1>

          <p className="text-slate-300 text-lg max-w-2xl mx-auto mb-10 leading-relaxed">
            Que vous cherchiez un logement pour votre prochain voyage ou que vous 
            souhaitiez mettre votre bien en location, découvrez comment StayNow 
            simplifie tout.
          </p>

          {/* Boutons CTA hero */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/"
              className="bg-rose-500 hover:bg-rose-600 text-white font-bold
                px-7 py-3.5 rounded-xl transition-colors shadow-lg text-sm">
              🧳 Trouver un logement
            </Link>
            <Link to="/register"
              className="bg-white/10 hover:bg-white/20 border border-white/20
                text-white font-bold px-7 py-3.5 rounded-xl transition-colors text-sm">
              🏠 Devenir hôte
            </Link>
          </div>
        </div>
      </div>

      {/* ── Statistiques ── */}
      <div className="bg-white border-b border-slate-100">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {STATS.map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-2xl mb-1">{stat.icon}</div>
                <div className="text-2xl font-black text-slate-800">{stat.value}</div>
                <div className="text-slate-500 text-xs mt-0.5">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Composant central HowItWorks ── */}
      <div className="max-w-5xl mx-auto px-4 py-14">
        <HowItWorks compact={false} />
      </div>

      {/* ── Garanties ── */}
      <div className="bg-white border-t border-slate-100 py-14">
        <div className="max-w-5xl mx-auto px-4">
          <div className="text-center mb-10">
            <span className="inline-block bg-green-100 text-green-600 text-xs font-bold
              uppercase tracking-widest px-3 py-1 rounded-full mb-3">
              Notre engagement
            </span>
            <h2 className="text-2xl md:text-3xl font-bold text-slate-800">
              Voyagez et louez en toute confiance
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {GUARANTEES.map((g) => (
              <div key={g.title}
                className="bg-slate-50 rounded-2xl p-5 border border-slate-100
                  hover:border-rose-200 hover:shadow-md transition-all duration-200">
                <div className="text-3xl mb-3">{g.icon}</div>
                <h3 className="font-bold text-slate-800 mb-2 text-sm">{g.title}</h3>
                <p className="text-slate-500 text-xs leading-relaxed">{g.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Comparaison voyageur / hôte ── */}
      <div className="max-w-5xl mx-auto px-4 py-14">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-slate-800">
            Que vous soyez voyageur ou hôte…
          </h2>
          <p className="text-slate-500 mt-2 text-sm">
            StayNow est conçu pour les deux.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

          {/* Carte voyageur */}
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-3xl p-7
            border border-blue-200">
            <div className="text-4xl mb-4">🧳</div>
            <h3 className="text-xl font-bold text-blue-900 mb-2">Pour les voyageurs</h3>
            <p className="text-blue-700 text-sm mb-5 leading-relaxed">
              Trouvez des logements uniques à des prix transparents, réservez en toute 
              sécurité et profitez d'un séjour inoubliable.
            </p>
            <ul className="space-y-2 mb-6">
              {[
                'Aucun frais d\'inscription',
                'Paiement sécurisé garanti',
                'Remboursement si problème',
                'Support disponible 24h/24',
              ].map((item) => (
                <li key={item} className="flex items-center gap-2 text-sm text-blue-800">
                  <span className="text-blue-500 font-bold">✓</span> {item}
                </li>
              ))}
            </ul>
            <Link to="/"
              className="inline-block bg-blue-600 hover:bg-blue-700 text-white
                font-semibold px-5 py-2.5 rounded-xl text-sm transition-colors">
              Rechercher un logement →
            </Link>
          </div>

          {/* Carte hôte */}
          <div className="bg-gradient-to-br from-rose-50 to-rose-100 rounded-3xl p-7
            border border-rose-200">
            <div className="text-4xl mb-4">🏠</div>
            <h3 className="text-xl font-bold text-rose-900 mb-2">Pour les hôtes</h3>
            <p className="text-rose-700 text-sm mb-5 leading-relaxed">
              Publiez votre logement gratuitement, accueillez des voyageurs vérifiés 
              et générez des revenus complémentaires en toute simplicité.
            </p>
            <ul className="space-y-2 mb-6">
              {[
                'Publication gratuite',
                'Commission de 3% seulement',
                'Paiement automatique sous 24h',
                'Tableau de bord complet',
              ].map((item) => (
                <li key={item} className="flex items-center gap-2 text-sm text-rose-800">
                  <span className="text-rose-500 font-bold">✓</span> {item}
                </li>
              ))}
            </ul>
            <Link to="/register"
              className="inline-block bg-rose-500 hover:bg-rose-600 text-white
                font-semibold px-5 py-2.5 rounded-xl text-sm transition-colors">
              Devenir hôte gratuitement →
            </Link>
          </div>
        </div>
      </div>

      {/* ── Témoignages ── */}
      <div className="bg-slate-800 py-14">
        <div className="max-w-5xl mx-auto px-4">
          <h2 className="text-2xl font-bold text-white text-center mb-8">
            Ils nous font confiance
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                name: 'Kouamé A.',
                role: 'Voyageur • Abidjan',
                avatar: '👨🏾',
                text: 'J\'ai trouvé un appartement magnifique à Dakar en 5 minutes. La réservation était simple et le paiement sécurisé. Je recommande vivement StayNow !',
                stars: 5,
              },
              {
                name: 'Fatou D.',
                role: 'Hôte • Dakar',
                avatar: '👩🏾',
                text: 'En 3 mois sur StayNow, j\'ai déjà accueilli 12 voyageurs. La plateforme est très intuitive et je reçois mes paiements rapidement. Excellent service !',
                stars: 5,
              },
              {
                name: 'Jean-Marc B.',
                role: 'Voyageur • Paris',
                avatar: '👨🏼',
                text: 'StayNow m\'a permis de découvrir Abidjan autrement, chez l\'habitant. L\'hôte était accueillant et le logement parfaitement conforme aux photos.',
                stars: 5,
              },
            ].map((t) => (
              <div key={t.name}
                className="bg-slate-700/50 border border-slate-600 rounded-2xl p-5">
                <div className="flex items-center gap-3 mb-4">
                  <span className="text-3xl">{t.avatar}</span>
                  <div>
                    <p className="font-semibold text-white text-sm">{t.name}</p>
                    <p className="text-slate-400 text-xs">{t.role}</p>
                  </div>
                </div>
                <div className="flex gap-0.5 mb-3">
                  {Array(t.stars).fill(0).map((_, i) => (
                    <span key={i} className="text-amber-400 text-sm">★</span>
                  ))}
                </div>
                <p className="text-slate-300 text-sm leading-relaxed italic">
                  "{t.text}"
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

    </div>
  );
}
