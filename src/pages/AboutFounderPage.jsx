import React from 'react';
import { Link } from 'react-router-dom';
import {
  Code2,
  Workflow,
  LandPlot,
  ShieldCheck,
  Briefcase,
  Mail,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Target,
  Cpu,
  Layers,
  Scale,
  Building2,
  MapPin,
  ExternalLink,
  ChevronRight,
  FileCheck,
  Shield,
  Smartphone,
  Flame,
  Award
} from 'lucide-react';
import logo from '../assets/logo.png';

export default function AboutFounderPage() {
  const currentYear = new Date().getFullYear();

  const EXPERTISE_PILLARS = [
    {
      id: 'software',
      title: 'Développement Logiciel & Architecture Web',
      category: 'Excellence Technique & Performance',
      badge: 'Tech & Architecture',
      badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      icon: <Code2 className="w-7 h-7 text-emerald-600" />,
      accentGradient: 'from-emerald-500 to-teal-600',
      bgGlow: 'bg-emerald-500/10',
      description:
        'Conception de systèmes web robustes, scalables et pensés pour les réalités de connectivité africaines. Priorité absolue à la sécurité des transactions et à la fluidité de navigation.',
      points: [
        'Architecture Full-Stack moderne (React, Python/FastAPI/Flask, PostgreSQL, Redis).',
        'APIs REST modulaires, ultra-sécurisées avec authentification JWT via cookies HTTP-Only.',
        'Optimisation réseau & compression avancée pour un chargement instantané sur smartphones et réseaux mobiles (3G/4G).',
        'Modélisation de bases de données relationnelles strictes avec intégrité référentielle et traçabilité systématique des logs.'
      ],
      tags: ['React', 'Python', 'Architecture REST', 'Optimisation Mobile', 'Bases Relationnelles', 'Sécurité JWT']
    },
    {
      id: 'process',
      title: 'Réingénierie des Procédures Opérationnelles',
      category: 'Efficience, Numérisation & Automatisation',
      badge: 'Process & Workflows',
      badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      icon: <Workflow className="w-7 h-7 text-indigo-600" />,
      accentGradient: 'from-indigo-600 to-blue-600',
      bgGlow: 'bg-indigo-500/10',
      description:
        'Audit chirurgical des parcours immobiliers traditionnels, suppression des points de friction et automatisation intelligente des démarches administratives et financières.',
      points: [
        'Cartographie approfondie des flux de réservation, location longue durée et vente de biens.',
        'Élimination des redondances et dématérialisation complète des dossiers locatifs.',
        'Workflows asynchrones en temps réel : notifications automatiques, vérifications de disponibilité et gestion des cautions.',
        'Accélération drastique des cycles de décision : réduction des délais de traitement de plusieurs semaines à quelques minutes.'
      ],
      tags: ['BPMN & Workflows', 'Audit Opérationnel', 'Zéro Papier', 'Automatisation', 'Délais Réduits']
    },
    {
      id: 'real-estate',
      title: 'Expertise Foncière & Sécurisation Juridique',
      category: 'Droit Domanial & Réglementation Ivoirienne',
      badge: 'Droit Foncier & Réglementation',
      badgeColor: 'bg-rose-50 text-rose-700 border-rose-200',
      icon: <LandPlot className="w-7 h-7 text-rose-600" />,
      accentGradient: 'from-rose-500 to-amber-600',
      bgGlow: 'bg-rose-500/10',
      description:
        'Maîtrise approfondie des rouages domaniaux et fonciers en Côte d\'Ivoire pour protéger investisseurs, acheteurs, locataires et bailleurs contre les pièges et litiges.',
      points: [
        'Expertise pointue sur la chaîne d\'obtention de l\'ACD (Arrêté de Concession Définitive) et du CMP.',
        'Sécurisation des opérations sur les lotissements approuvés, attestations villageoises et titres de propriété.',
        'Contrôle préalable rigoureux de conformité notariée et d\'authentification des ayants droit.',
        'Protection juridique et financière de la diaspora pour des investissements au pays en toute sérénité.'
      ],
      tags: ['ACD & Titres Fonciers', 'Vérifications Domaniales', 'Conformité Notariée', 'Protection Diaspora']
    }
  ];

  const TIMELINE_STEPS = [
    {
      step: '01',
      title: 'Le Diagnostic : L’opacité et l’insécurité du marché',
      subtitle: 'Confrontation au terrain immobilier ivoirien',
      description:
        'Face à la récurrence des arnaques au logement, des doublons de titres fonciers et de la lenteur paralysante des démarches administratives, le besoin d’un tiers de confiance technologique est apparu comme une urgence absolue.',
      icon: <Shield className="w-5 h-5 text-rose-500" />
    },
    {
      step: '02',
      title: 'L’Alliance du Code et du Droit : Modéliser la rigueur',
      subtitle: 'Conception algorithmique des règles métiers',
      description:
        'Traduction des réglementations foncières et des exigences contractuelles en architectures logicielles automatisées. Chaque étape (réservation, bail, vérification d’identité, acceptation des CGU) est désormais balisée et inviolable.',
      icon: <Cpu className="w-5 h-5 text-indigo-600" />
    },
    {
      step: '03',
      title: 'Le Déploiement d’Immobilia (MaResy) : La plateforme tout-en-un',
      subtitle: 'Résidences meublées, locations mensuelles et transactions',
      description:
        'Lancement d’une plateforme ultra-performante réconciliant particuliers, gestionnaires de résidences et agences immobilières agréées au sein d’un écosystème sécurisé de bout en bout.',
      icon: <Layers className="w-5 h-5 text-emerald-600" />
    },
    {
      step: '04',
      title: 'L’Ambition Future : Le standard d’intégrité immobilière',
      subtitle: 'Standardisation en Côte d\'Ivoire et en Afrique de l’Ouest',
      description:
        'Poursuite de la digitalisation des circuits domaniaux, intégration d’outils d’audit foncier instantané et accompagnement des investisseurs institutionnels vers une transparence irréprochable.',
      icon: <Target className="w-5 h-5 text-amber-500" />
    }
  ];

  const VALUE_CARDS = [
    {
      title: 'Transparence & Intégrité',
      desc: 'Aucune zone d’ombre sur les prix, les conditions contractuelles ou l’état juridique réel des biens présentés.',
      icon: <ShieldCheck className="w-6 h-6 text-emerald-600" />
    },
    {
      title: 'Performance & Disponibilité',
      desc: 'Un outil web pensé pour une réactivité instantanée, des paiements fluides et une résilience maximale.',
      icon: <Smartphone className="w-6 h-6 text-indigo-600" />
    },
    {
      title: 'Sécurité Juridique Bipartite',
      desc: 'Protection équilibrée protégeant à la fois les droits du voyageur/locataire et la rentabilité du bailleur.',
      icon: <Scale className="w-6 h-6 text-rose-500" />
    },
    {
      title: 'Ancrage Local & Diaspora',
      desc: 'Conçu à Abidjan pour répondre aux spécificités locales tout en offrant des garanties internationales.',
      icon: <Building2 className="w-6 h-6 text-amber-500" />
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 selection:bg-rose-500 selection:text-white">
      {/* ─────────────────────────────────────────────────────────────
          1. SECTION HERO : IDENTITÉ & MISSION
          ───────────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-28 bg-gradient-to-b from-white via-slate-50 to-slate-100 border-b border-slate-200/60">
        {/* Cercles d'ambiance floutés */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-gradient-to-tr from-rose-400/10 via-indigo-500/10 to-emerald-400/10 blur-3xl pointer-events-none -z-0" />
        <div className="absolute -top-24 right-10 w-80 h-80 bg-rose-500/5 rounded-full blur-2xl pointer-events-none" />

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            
            {/* Colonne gauche : Titre & Pitch */}
            <div className="lg:col-span-7 text-center lg:text-left space-y-6">
              
              {/* Badge d'en-tête */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider bg-rose-50 text-rose-600 border border-rose-200/70 shadow-xs">
                <Sparkles className="w-3.5 h-3.5 text-rose-500" />
                <span>Profil Fondateur & Ingénieur Concepteur</span>
              </div>

              {/* Titre Principal */}
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight leading-tight">
                Allier l’Excellence Logicielle à la{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-500 via-rose-600 to-indigo-600">
                  Sécurité Foncière
                </span>
              </h1>

              {/* Sous-titre de positionnement */}
              <p className="text-base sm:text-lg font-medium text-slate-600 max-w-2xl leading-relaxed">
                Ingénieur Concepteur passionné par la transformation numérique des marchés émergents.
                À la croisée de <strong className="text-slate-900">l’architecture logicielle de pointe</strong>, 
                de la <strong className="text-slate-900">réingénierie des processus</strong> et de la 
                <strong className="text-slate-900"> maîtrise foncière ivoirienne</strong>.
              </p>

              {/* Phrase de mission centrale */}
              <div className="p-4 sm:p-5 rounded-2xl bg-white/90 border border-slate-200/80 shadow-md backdrop-blur-xs relative overflow-hidden">
                <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-gradient-to-b from-rose-500 to-indigo-600" />
                <p className="text-xs sm:text-sm text-slate-700 italic pl-2 leading-relaxed">
                  « La mission d’Immobilia (MaResy) est claire : bâtir une plateforme technologique souveraine, 
                  capable d’assainir les transactions, de neutraliser l’opacité et d’inspirer une confiance inébranlable 
                  aux locataires, propriétaires et investisseurs de Côte d’Ivoire et de la diaspora. »
                </p>
              </div>

              {/* Boutons d'actions Hero */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-2">
                <a
                  href="#contact"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-bold text-sm text-white bg-gradient-to-r from-rose-500 to-rose-600 hover:from-rose-600 hover:to-rose-700 shadow-md shadow-rose-200 transition-all hover:scale-[1.02] active:scale-95 cursor-pointer"
                >
                  <Mail className="w-4 h-4" />
                  <span>Entrer en contact</span>
                </a>
                <a
                  href="#competences"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-bold text-sm text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 shadow-xs transition-all hover:scale-[1.02] active:scale-95 cursor-pointer"
                >
                  <span>Découvrir les expertises</span>
                  <ArrowRight className="w-4 h-4 text-slate-400" />
                </a>
              </div>
            </div>

            {/* Colonne droite : Carte Profil & Badges Flottants */}
            <div className="lg:col-span-5 flex justify-center">
              <div className="relative w-full max-w-sm sm:max-w-md">
                
                {/* Cadre Principal de la Carte */}
                <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-2xl relative z-10 overflow-hidden">
                  
                  {/* Halo décoratif interne */}
                  <div className="absolute top-0 right-0 w-44 h-44 bg-gradient-to-bl from-rose-100 via-indigo-50 to-transparent rounded-full -mr-16 -mt-16 pointer-events-none" />

                  {/* Header Carte : Avatar stylisé */}
                  <div className="flex items-center gap-4 mb-6 relative">
                    <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-slate-900 via-indigo-950 to-rose-900 p-1 shadow-lg ring-4 ring-rose-500/20 shrink-0 flex items-center justify-center">
                      <div className="w-full h-full rounded-xl bg-slate-900 flex flex-col items-center justify-center text-white">
                        <Code2 className="w-8 h-8 text-rose-400 mb-0.5" />
                        <span className="text-[9px] font-black uppercase tracking-widest text-emerald-400">LEAD</span>
                      </div>
                    </div>
                    <div>
                      <h2 className="text-xl font-black text-slate-900">Fondateur & Architecte</h2>
                      <p className="text-xs font-semibold text-rose-600">Immobilia / MaResy Platform</p>
                      <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        <span>Abidjan, Côte d'Ivoire</span>
                      </div>
                    </div>
                  </div>

                  {/* Badges d'Expertise Flottants dans la carte */}
                  <div className="space-y-3 mb-6">
                    <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100 transition hover:bg-slate-100/80">
                      <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                        <Cpu className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-slate-900">Tech Lead & Architecture Web</div>
                        <div className="text-[11px] text-slate-500">APIs scalables & sécurité des transactions</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100 transition hover:bg-slate-100/80">
                      <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
                        <Workflow className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-slate-900">Process Optimization & Workflows</div>
                        <div className="text-[11px] text-slate-500">Numérisation chirurgicale des procédures</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100 transition hover:bg-slate-100/80">
                      <div className="w-8 h-8 rounded-lg bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
                        <LandPlot className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-slate-900">Expert Foncier & Domanial CI</div>
                        <div className="text-[11px] text-slate-500">Conformité ACD, titres et actes notariés</div>
                      </div>
                    </div>
                  </div>

                  {/* Statistiques clés en bas de carte */}
                  <div className="grid grid-cols-3 gap-2 pt-4 border-t border-slate-100 text-center">
                    <div className="p-2 rounded-xl bg-slate-50/70">
                      <span className="block text-base font-extrabold text-slate-900">100%</span>
                      <span className="block text-[10px] font-medium text-slate-500 uppercase">Sécurisé</span>
                    </div>
                    <div className="p-2 rounded-xl bg-slate-50/70">
                      <span className="block text-base font-extrabold text-emerald-600">Cloud</span>
                      <span className="block text-[10px] font-medium text-slate-500 uppercase">Temps Réel</span>
                    </div>
                    <div className="p-2 rounded-xl bg-slate-50/70">
                      <span className="block text-base font-extrabold text-rose-600">3-en-1</span>
                      <span className="block text-[10px] font-medium text-slate-500 uppercase">Logements</span>
                    </div>
                  </div>

                </div>

                {/* Badge flottant décoratif externe */}
                <div className="hidden sm:flex items-center gap-2 absolute -bottom-5 -left-5 bg-slate-900 text-white px-4 py-2.5 rounded-2xl shadow-xl border border-slate-800 z-20 text-xs font-bold">
                  <Award className="w-4 h-4 text-amber-400" />
                  <span>Double Compétence Tech + Foncier</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          2. SECTION LES 3 PILIERS STRATÉGIQUES D'EXPERTISE
          ───────────────────────────────────────────────────────────── */}
      <section id="competences" className="py-20 lg:py-28 bg-white relative">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* En-tête de section */}
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
            <span className="inline-block text-xs font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">
              Fondations de la Plateforme
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              3 Piliers d’Expertise pour Réinventer l’Immobilier
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              La conception d'Immobilia repose sur une synergie unique : la rigueur de l'ingénierie informatique, 
              l'efficacité de la réingénierie opérationnelle et la maîtrise chirurgicale du cadre domanial ivoirien.
            </p>
          </div>

          {/* Grille des 3 Cartes Modernes */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {EXPERTISE_PILLARS.map((pillar) => (
              <div
                key={pillar.id}
                className="group relative bg-white rounded-3xl border border-slate-200/80 p-7 shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-1.5 flex flex-col justify-between overflow-hidden"
              >
                {/* Liseré de couleur supérieur */}
                <div className={`absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r ${pillar.accentGradient}`} />

                <div>
                  {/* Header de la carte */}
                  <div className="flex items-center justify-between gap-3 mb-5">
                    <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 shadow-xs group-hover:scale-105 transition-transform">
                      {pillar.icon}
                    </div>
                    <span className={`text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full border ${pillar.badgeColor}`}>
                      {pillar.badge}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-slate-900 leading-snug mb-2 group-hover:text-rose-600 transition-colors">
                    {pillar.title}
                  </h3>
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
                    {pillar.category}
                  </p>
                  <p className="text-xs text-slate-600 leading-relaxed mb-6">
                    {pillar.description}
                  </p>

                  {/* Points clés */}
                  <ul className="space-y-3 mb-6 text-xs text-slate-700">
                    {pillar.points.map((pt, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Tags technologiques et métier */}
                <div className="pt-4 border-t border-slate-100">
                  <div className="flex flex-wrap gap-1.5">
                    {pillar.tags.map((t, idx) => (
                      <span
                        key={idx}
                        className="text-[10px] font-semibold bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

              </div>
            ))}
          </div>

        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          3. SECTION DUALITÉ UNIQUE : POURQUOI CETTE COMPÉTENCE CHANGE TOUT
          ───────────────────────────────────────────────────────────── */}
      <section className="py-16 sm:py-24 bg-gradient-to-br from-slate-900 via-slate-950 to-indigo-950 text-white relative overflow-hidden">
        {/* Glows d'arrière-plan */}
        <div className="absolute top-1/2 left-0 w-96 h-96 bg-rose-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          
          <div className="max-w-3xl mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-rose-400 bg-rose-500/10 border border-rose-500/20 px-3.5 py-1.5 rounded-full">
              L'Avantage Déterminant
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight mt-4 text-white">
              Pourquoi la Dualité « Tech + Foncier » Est Indispensable
            </h2>
            <p className="mt-3 text-slate-300 text-sm sm:text-base leading-relaxed">
              Dans l'immobilier ouest-africain, le code seul est aveugle aux fraudes domaniales, 
              et le droit traditionnel est trop lent sans digitalisation. Réunir les deux transforme radicalement le secteur.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Colonne 1 : Approche traditionnelle */}
            <div className="p-6 rounded-3xl bg-slate-800/40 border border-slate-700/60 backdrop-blur-xs flex flex-col justify-between">
              <div>
                <div className="text-xs font-extrabold uppercase tracking-wider text-slate-400 mb-2">Approche 1</div>
                <h3 className="text-base font-bold text-slate-200 mb-3">L’Agence Traditionnelle</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Bonne connaissance informelle du terrain, mais processus manuels sur papier, 
                  manque cruel de traçabilité, délais d’attente interminables et risque d'opacité.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-700/50 flex items-center gap-2 text-rose-400 text-xs font-semibold">
                <span>⚠️ Frictions et lenteurs</span>
              </div>
            </div>

            {/* Colonne 2 : Startups Tech Pures */}
            <div className="p-6 rounded-3xl bg-slate-800/40 border border-slate-700/60 backdrop-blur-xs flex flex-col justify-between">
              <div>
                <div className="text-xs font-extrabold uppercase tracking-wider text-slate-400 mb-2">Approche 2</div>
                <h3 className="text-base font-bold text-slate-200 mb-3">La Pure Startup Tech</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Belle interface visuelle, mais méconnaissance des subtilités du cadastre ivoirien, 
                  de l'ACD et des litiges coutumiers. Incapable de garantir la validité réelle d'un terrain.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-700/50 flex items-center gap-2 text-amber-400 text-xs font-semibold">
                <span>⚠️ Vulnérabilité aux litiges</span>
              </div>
            </div>

            {/* Colonne 3 : Notre Approche Hybride */}
            <div className="p-6 sm:p-7 rounded-3xl bg-gradient-to-b from-rose-500/20 to-indigo-600/20 border-2 border-rose-500/40 backdrop-blur-md relative overflow-hidden shadow-2xl flex flex-col justify-between">
              <div className="absolute top-3 right-3 text-[10px] font-extrabold uppercase bg-rose-500 text-white px-2.5 py-0.5 rounded-full">
                Le Standard Immobilia
              </div>
              <div>
                <div className="text-xs font-extrabold uppercase tracking-wider text-rose-400 mb-2">Notre Modèle</div>
                <h3 className="text-lg font-black text-white mb-3">Ingénierie & Rigueur Foncier</h3>
                <p className="text-xs text-slate-200 leading-relaxed">
                  Chaque flux technique est pensé d'après la réglementation foncière officielle. 
                  Vérification rigoureuse des documents, zéro paperasse inutile, paiements et baux sécurisés.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-rose-500/30 flex items-center gap-2 text-emerald-400 text-xs font-bold">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Sécurité juridique & vélocité maximale</span>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          4. SECTION TIMELINE : VISION & PARCOURS
          ───────────────────────────────────────────────────────────── */}
      <section className="py-20 lg:py-28 bg-slate-50 relative">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 bg-emerald-100/80 px-3 py-1 rounded-full">
              Trajectoire & Vision
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              De l’Analyse des Frictions à une Solution Pérenne
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Une démarche méthodique et structurée pour convertir les défis de l'immobilier ivoirien en opportunités technologiques tangibles.
            </p>
          </div>

          <div className="space-y-6">
            {TIMELINE_STEPS.map((item, index) => (
              <div
                key={index}
                className="flex flex-col sm:flex-row items-start gap-4 sm:gap-6 p-6 sm:p-8 rounded-3xl bg-white border border-slate-200/80 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden"
              >
                <div className="flex items-center gap-3 sm:flex-col sm:items-center shrink-0">
                  <span className="text-2xl sm:text-3xl font-black text-slate-200 font-mono">
                    {item.step}
                  </span>
                  <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
                    {item.icon}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base sm:text-lg font-bold text-slate-900">{item.title}</h3>
                    <span className="text-[11px] font-semibold text-rose-600 bg-rose-50 px-2.5 py-0.5 rounded-full border border-rose-100">
                      {item.subtitle}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          5. VALEURS FONDATRICES (GRILLE 4 CARTES)
          ───────────────────────────────────────────────────────────── */}
      <section className="py-16 bg-white border-y border-slate-200/60">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-xl mx-auto mb-12">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              Nos Engagements Cardinaux
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Les principes non négociables qui guident chaque ligne de code et chaque décision sur Immobilia.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {VALUE_CARDS.map((val, idx) => (
              <div key={idx} className="p-5 rounded-2xl bg-slate-50 border border-slate-100 flex flex-col justify-between">
                <div>
                  <div className="mb-3.5 p-2.5 bg-white rounded-xl shadow-2xs w-fit border border-slate-100">
                    {val.icon}
                  </div>
                  <h3 className="font-bold text-slate-800 text-sm mb-1.5">{val.title}</h3>
                  <p className="text-xs text-slate-500 leading-relaxed">{val.desc}</p>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          6. SECTION CALL-TO-ACTION (CTA) & CONTACT
          ───────────────────────────────────────────────────────────── */}
      <section id="contact" className="py-20 lg:py-28 bg-gradient-to-b from-slate-50 to-white relative overflow-hidden">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-8 sm:p-12 shadow-2xl border border-slate-800 relative overflow-hidden text-center sm:text-left">
            
            {/* Formes lumineuses décoratives */}
            <div className="absolute top-0 right-0 w-80 h-80 bg-rose-500/10 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              
              <div className="lg:col-span-8 space-y-4">
                <span className="text-[11px] font-extrabold uppercase tracking-widest text-rose-400 bg-rose-500/10 border border-rose-500/20 px-3 py-1 rounded-full">
                  Échanger avec le Fondateur
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-white leading-tight">
                  Construisons Ensemble l'Immobilier de Demain
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  Vous êtes investisseur institutionnel, agence immobilière agréée, 
                  promoteur ou partenaire technique ? Échangeons sur vos enjeux de numérisation 
                  et de sécurisation foncière.
                </p>

                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 pt-2 text-xs text-slate-300">
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-rose-400" />
                    <span>Cocody, Abidjan - Côte d'Ivoire</span>
                  </div>
                  <span className="hidden sm:inline text-slate-600">•</span>
                  <div className="flex items-center gap-1.5">
                    <Mail className="w-4 h-4 text-emerald-400" />
                    <a href="mailto:contact@immobilia.ci" className="hover:text-white underline">
                      contact@immobilia.ci
                    </a>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-4 flex flex-col gap-3 justify-center">
                <a
                  href="mailto:contact@immobilia.ci?subject=Demande%20d%27échange%20professionnel%20-%20Immobilia"
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl font-bold text-xs sm:text-sm text-slate-900 bg-white hover:bg-slate-100 shadow-md transition-all hover:scale-[1.02] active:scale-95 cursor-pointer"
                >
                  <Mail className="w-4 h-4 text-rose-600" />
                  <span>Planifier un échange</span>
                </a>

                <Link
                  to="/register/owner"
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl font-bold text-xs sm:text-sm text-white bg-gradient-to-r from-rose-500 to-rose-600 hover:from-rose-600 hover:to-rose-700 shadow-md shadow-rose-900/50 transition-all hover:scale-[1.02] active:scale-95 cursor-pointer"
                >
                  <Building2 className="w-4 h-4" />
                  <span>Rejoindre comme Hôte</span>
                </Link>

                <Link
                  to="/"
                  className="inline-flex items-center justify-center gap-1.5 text-xs text-slate-400 hover:text-white transition pt-2"
                >
                  <span>Explorer les annonces du site</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

            </div>

          </div>

        </div>
      </section>
    </div>
  );
}
