import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Home,
  Users,
  Star,
  Headphones,
  Lock,
  CheckCircle2,
  ShieldCheck,
  MessageSquare,
  Luggage,
  User,
  Check,
  Building2,
  ArrowRight,
  ArrowLeft,
} from 'lucide-react';
import HowItWorks from '../components/common/HowItWorks';
import useSeo from '../hooks/useSeo';

const STATS = [
  { value: '10 000+', label: 'Logements disponibles', icon: Home },
  { value: '50 000+', label: 'Voyageurs satisfaits',  icon: Users },
  { value: '4.8 / 5', label: 'Note moyenne',          icon: Star },
  { value: '24 / 7',  label: 'Support disponible',    icon: Headphones },
];

const GUARANTEES = [
  {
    icon: Lock,
    title: 'Paiements sécurisés',
    description:
      'Tous les paiements transitent par IMOYA. Vos fonds sont protégés ' +
      'jusqu\'à votre arrivée confirmée dans le logement.',
  },
  {
    icon: CheckCircle2,
    title: 'Annonces vérifiées',
    description:
      'Chaque hôte est vérifié avant de publier. Les photos et descriptions ' +
      'sont contrôlées pour garantir leur exactitude.',
  },
  {
    icon: ShieldCheck,
    title: 'Protection voyageur',
    description:
      'Si votre logement ne correspond pas à la description, nous vous ' +
      'remboursons ou trouvons une alternative dans les 24h.',
  },
  {
    icon: MessageSquare,
    title: 'Support 7j/7',
    description:
      'Notre équipe est disponible tous les jours pour répondre à vos ' +
      'questions et résoudre tout problème rapidement.',
  },
];

export default function HowItWorksPage() {
  useEffect(() => { window.scrollTo(0, 0); }, []);
  useSeo({
    title: 'Comment fonctionne IMOYA',
    description:
      "Découvrez comment louer, réserver une résidence meublée ou acheter un terrain sécurisé avec ACD sur IMOYA en Côte d'Ivoire.",
    canonicalPath: '/comment-fonctionne',
  });

  return (
    <div className="min-h-screen bg-slate-50">

      {/* ── Hero ── */}
      <div className="bg-gradient-to-br from-slate-800 via-slate-900 to-slate-800 text-white">
        <div className="max-w-5xl mx-auto px-4 py-20 text-center">
          <Link to="/"
            className="inline-flex items-center gap-1.5 text-slate-400 hover:text-white
              text-sm mb-8 transition-colors">
            <ArrowLeft className="w-4 h-4" />
            <span>Retour à l'accueil</span>
          </Link>

          <div className="inline-flex items-center gap-2 bg-rose-500/20 border border-rose-500/30
            rounded-full px-4 py-1.5 text-rose-300 text-xs font-semibold uppercase
            tracking-widest mb-6">
            Simple · Rapide · Sécurisé
          </div>

          <h1 className="text-4xl md:text-6xl font-bold mb-5 leading-tight">
            Comment fonctionne
            <span className="text-rose-400"> IMOYA </span>?
          </h1>

          <p className="text-slate-300 text-lg max-w-2xl mx-auto mb-10 leading-relaxed">
            Que vous cherchiez un logement pour votre prochain séjour ou que vous 
            souhaitiez mettre votre bien en location, découvrez comment IMOYA 
            simplifie tout.
          </p>

          {/* Boutons CTA hero */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/"
              className="bg-rose-500 hover:bg-rose-600 text-white font-bold
                px-7 py-3.5 rounded-xl transition-colors shadow-lg text-sm inline-flex items-center justify-center gap-2">
              <Luggage className="w-4 h-4" />
              <span>Trouver un logement</span>
            </Link>
            <Link to="/register"
              className="bg-white/10 hover:bg-white/20 border border-white/20
                text-white font-bold px-7 py-3.5 rounded-xl transition-colors text-sm inline-flex items-center justify-center gap-2">
              <Building2 className="w-4 h-4" />
              <span>Devenir hôte</span>
            </Link>
          </div>
        </div>
      </div>

      {/* ── Statistiques ── */}
      <div className="bg-white border-b border-slate-100">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {STATS.map((stat) => {
              const Icon = stat.icon;
              return (
                <div key={stat.label} className="text-center">
                  <div className="w-10 h-10 rounded-2xl bg-slate-100 text-[#123C32] flex items-center justify-center mx-auto mb-2">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="text-2xl font-black text-slate-800">{stat.value}</div>
                  <div className="text-slate-500 text-xs mt-0.5">{stat.label}</div>
                </div>
              );
            })}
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
            <span className="inline-block bg-green-100 text-green-700 text-xs font-bold
              uppercase tracking-widest px-3 py-1 rounded-full mb-3">
              Notre engagement
            </span>
            <h2 className="text-2xl md:text-3xl font-bold text-slate-800">
              Voyagez et louez en toute confiance
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {GUARANTEES.map((g) => {
              const Icon = g.icon;
              return (
                <div key={g.title}
                  className="bg-slate-50 rounded-2xl p-5 border border-slate-100
                    hover:border-rose-200 hover:shadow-md transition-all duration-200">
                  <div className="w-10 h-10 rounded-xl bg-white text-[#123C32] flex items-center justify-center shadow-xs border border-slate-100 mb-3">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-bold text-slate-800 mb-2 text-sm">{g.title}</h3>
                  <p className="text-slate-500 text-xs leading-relaxed">{g.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ── Comparaison voyageur / hôte ── */}
      <div className="max-w-5xl mx-auto px-4 py-14">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-slate-800">
            Que vous soyez client ou hôte…
          </h2>
          <p className="text-slate-500 mt-2 text-sm">
            IMOYA est conçu pour les deux.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

          {/* Carte voyageur */}
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-3xl p-7
            border border-blue-200">
            <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center mb-4 shadow-sm">
              <Luggage className="w-6 h-6" />
            </div>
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
                  <Check className="w-4 h-4 text-blue-600 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <Link to="/"
              className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white
                font-semibold px-5 py-2.5 rounded-xl text-sm transition-colors">
              <span>Rechercher un logement</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Carte hôte */}
          <div className="bg-gradient-to-br from-rose-50 to-rose-100 rounded-3xl p-7
            border border-rose-200">
            <div className="w-12 h-12 rounded-2xl bg-rose-500 text-white flex items-center justify-center mb-4 shadow-sm">
              <Building2 className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-rose-900 mb-2">Pour les hôtes</h3>
            <p className="text-rose-700 text-sm mb-5 leading-relaxed">
              Publiez votre logement gratuitement, accueillez des clients 
              et générez des revenus en toute simplicité.
            </p>
            <ul className="space-y-2 mb-6">
              {[
                'Publication gratuite',
                'Commission de 3% seulement',
                'Paiement automatique sous 24h',
                'Tableau de bord complet',
              ].map((item) => (
                <li key={item} className="flex items-center gap-2 text-sm text-rose-800">
                  <Check className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <Link to="/register"
              className="inline-flex items-center gap-2 bg-rose-500 hover:bg-rose-600 text-white
                font-semibold px-5 py-2.5 rounded-xl text-sm transition-colors">
              <span>Devenir hôte gratuitement</span>
              <ArrowRight className="w-4 h-4" />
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
                text: 'J\'ai trouvé un appartement magnifique à Dakar en 5 minutes. La réservation était simple et le paiement sécurisé. Je recommande vivement IMOYA !',
                stars: 5,
              },
              {
                name: 'Fatou D.',
                role: 'Hôte • Dakar',
                text: 'En 3 mois sur IMOYA, j\'ai déjà accueilli 12 voyageurs. La plateforme est très intuitive et je reçois mes paiements rapidement. Excellent service !',
                stars: 5,
              },
              {
                name: 'Jean-Marc B.',
                role: 'Voyageur • Paris',
                text: 'IMOYA m\'a permis de découvrir Abidjan autrement, chez l\'habitant. L\'hôte était accueillant et le logement parfaitement conforme aux photos.',
                stars: 5,
              },
            ].map((t) => (
              <div key={t.name}
                className="bg-slate-700/50 border border-slate-600 rounded-2xl p-5">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-full bg-slate-600 text-slate-300 flex items-center justify-center shrink-0">
                    <User className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-white text-sm">{t.name}</p>
                    <p className="text-slate-400 text-xs">{t.role}</p>
                  </div>
                </div>
                <div className="flex gap-1 mb-3">
                  {Array(t.stars).fill(0).map((_, i) => (
                    <Star key={i} className="w-4 h-4 text-amber-400 fill-amber-400" />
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
