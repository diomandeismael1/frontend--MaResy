import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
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
  Award,
  CheckSquare,
  AlertTriangle
} from 'lucide-react';
import BrandLogo from '../components/common/BrandLogo';
import useSeo from '../hooks/useSeo';

export default function AboutFounderPage() {
  const currentYear = new Date().getFullYear();
  const { hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.replace('#', ''));
      if (target) {
        setTimeout(() => target.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80);
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [hash]);
  useSeo({
    title: 'À propos & Fondateur',
    description:
      "Découvrez la vision d'IMOYA et son fondateur : digitaliser et sécuriser le marché immobilier en Côte d'Ivoire.",
    canonicalPath: '/a-propos',
  });

  const EXPERTISE_PILLARS = [
    {
      id: 'software-qa',
      title: 'Architecture Logicielle & Testeur Logiciel Certifié (QA)',
      category: 'Excellence Technique & Assurance qualité logiciel',
      badge: 'QA Certifié & Full-Stack',
      badgeColor: 'bg-emerald-50 text-emerald-800 border-emerald-200',
      icon: <CheckSquare className="w-7 h-7 text-emerald-700" />,
      accentGradient: 'from-[#123C32] to-[#28665A]',
      bgGlow: 'bg-emerald-500/10',
      description:
        'Conception de systèmes web robustes guidée par les standards internationaux du test logiciel (ISTQB). Chaque fonctionnalité est soumise à des protocoles de validation rigoureux garantissant zéro faille dans les flux de réservation et de transaction.',
      points: [
        'Ingénierie de test rigoureuse : tests unitaires, d\'intégration, de charge et de non-régression sur les parcours critiques.',
        'Architecture Full-Stack résiliente (React, Python Flask, PostgreSQL) conçue pour les connexions mobiles à débit variable.',
        'Sécurisation transactionnelle de bout en bout : intégrité des données financières, gestion des tokens et chiffrement des baux.',
        'Validation systématique des cas limites (edge cases) pour neutraliser les risques de doubles réservations ou de failles de paiement.'
      ],
      tags: ['Testeur Certifié (ISTQB)', 'Architecture REST', 'Qualité Logicielle (QA)', 'Python Flask', 'React', 'PostgreSQL', 'CI/CD']
    },
    {
      id: 'mclu-foncier',
      title: 'Procédures administratives foncière',
      category: 'Ministère de la Construction, du Logement et de l\'Urbanisme',
      badge: 'Réglementation & Droit Domanial CI',
      badgeColor: 'bg-amber-50 text-amber-800 border-amber-200',
      icon: <LandPlot className="w-7 h-7 text-[#28665A]" />,
      accentGradient: 'from-[#28665A] to-[#E5C78B]',
      bgGlow: 'bg-amber-500/10',
      description:
        'Maîtrise approfondie des circuits administratifs pour sécuriser chaque mètre carré et éliminer les risques de spoliation.',
      points: [
        '',
        'Contrôle de conformité des arrêtés d\'approbation de lotissement au Journal Officiel et vérification cadastrale.',
        'Vérification des attestations de cession villageoise, des états fonciers et conformité des actes auprès des études notariales.',
        'Sécurisation intégrale des transactions de la diaspora ivoirienne contre les litiges de doubles attributions.'
      ],
      tags: ['ACD', 'Approbation de lotissement', 'Sécurisation Foncière', 'Domanialité', 'Conformité Notariée', 'Protection Diaspora','']
    },
    {
      id: 'process',
      title: 'Réingénierie des Procédures Opérationnelles',
      category: 'Efficience, Numérisation & Automatisation',
      badge: 'BPM & Dématérialisation',
      badgeColor: 'bg-teal-50 text-teal-800 border-teal-200',
      icon: <Workflow className="w-7 h-7 text-[#123C32]" />,
      accentGradient: 'from-[#123C32] to-[#E5C78B]',
      bgGlow: 'bg-teal-500/10',
      description:
        'Modélisation et dématérialisation des démarches administratives complexes. Remplacement des frictions manuelles par des flux automatisés réduisant drastiquement les délais de traitement.',
      points: [
        'Cartographie et refonte des parcours d\'acquisition et de location résidentielle (réduction des délais de plusieurs semaines à quelques minutes).',
        'Automatisation des vérifications contractuelles et génération dynamique de contrats de bail conformes.',
        'Workflows asynchrones en temps réel : alertes d\'échéance, quittances numériques et traçabilité inviolable.',
        'Standardisation des critères de sélection des biens pour garantir un écosystème 100% conforme aux normes d\'habitabilité.'
      ],
      tags: ['Réingénierie des Processus', 'Zéro Papier', 'Automatisation Workflows', 'Audit Opérationnel', 'Souveraineté Numérique']
    }
  ];

  const TIMELINE_STEPS = [
    {
      step: '01',
      title: 'Le Diagnostic : L’opacité et l’insécurité du marché',
      subtitle: 'Confrontation au terrain immobilier ivoirien',
      description:
        'Face à la récurrence des arnaques au logement, des conflits de doubles attributions et des lotissements non approuvés, la création d’une barrière technique et réglementaire est apparue comme une urgence absolue.',
      icon: <Shield className="w-5 h-5 text-rose-500" />
    },
    {
      step: '02',
      title: 'L’Alliance du Code, de la QA et du Droit Domanial',
      subtitle: 'Modélisation des procédures domaniales officielles',
      description:
        'Traduction des exigences en règles de validation inviolables au sein de l\'architecture backend.',
      icon: <Cpu className="w-5 h-5 text-[#28665A]" />
    },
    {
      step: '03',
      title: 'Le Déploiement d’IMOYA : Le tiers de confiance',
      subtitle: 'Résidences meublées, locations pérennes et transactions foncières',
      description:
        'Mise en ligne d’une plateforme tout-en-un connectant acquéreurs, locataires, hôtes et agences agréées avec des données vérifiées et une traçabilité documentaire sans faille.',
      icon: <Layers className="w-5 h-5 text-[#123C32]" />
    },
    {
      step: '04',
      title: 'L’Ambition Régionale : Standardiser la PropTech ouest-africaine',
      subtitle: 'Expansion et intégration institutionnelle',
      description:
        'Déploiement d’outils d’audit foncier instantanés et renforcement continu des passerelles numériques avec les acteurs notariaux et institutionnels de l\'UEMOA.',
      icon: <Target className="w-5 h-5 text-[#E5C78B]" />
    }
  ]

  const VALUE_CARDS = [
    {
      title: 'Conformité MCLU Absolue',
      desc: 'Zéro ambiguïté sur la validité domaniale des parcelles et la légitimité des actes de propriété présentés.',
      icon: <ShieldCheck className="w-6 h-6 text-[#123C32]" />
    },
    {
      title: 'Rigueur Quallity Assurance & Zéro Bug',
      desc: 'Méthodologie de test rigoureuse certifiée garantissant la sécurité des transactions et la disponibilité du service.',
      icon: <CheckSquare className="w-6 h-6 text-[#28665A]" />
    },
    {
      title: 'Sécurité Juridique Bipartite',
      desc: 'Protection équilibrée sauvegardant les droits des locataires/acheteurs tout en sécurisant les revenus des propriétaires.',
      icon: <Scale className="w-6 h-6 text-[#E5C78B]" />
    },
    {
      title: 'Ancrage Local & Diaspora',
      desc: 'Conçu à Abidjan pour apporter les garanties de transparence attendues par les ivoiriens de l\'intérieur et de l\'extérieur.',
      icon: <Building2 className="w-6 h-6 text-[#123C32]" />
    }
  ];

  return (
    <div className="min-h-screen bg-[#F8F6F0] text-[#252B28] selection:bg-[#123C32] selection:text-[#E5C78B]">
      {/* ─────────────────────────────────────────────────────────────
          1. SECTION HERO : IDENTITÉ & POSITIONNEMENT
          ───────────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-28 bg-white border-b border-[#E7E8E3]">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-gradient-to-tr from-[#123C32]/10 via-[#28665A]/10 to-[#E5C78B]/20 blur-3xl pointer-events-none" />

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            
            {/* Colonne gauche : Titre & Pitch */}
            <div className="lg:col-span-7 text-center lg:text-left space-y-6">
              
              {/* Badge d'en-tête */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider bg-[#123C32]/10 text-[#123C32] border border-[#123C32]/20 shadow-xs">
                <Sparkles className="w-3.5 h-3.5 text-[#E5C78B]" />
                <span>Fondateur & Ingénieur Concepteur</span>
              </div>

              {/* Titre Principal */}
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#123C32] tracking-tight leading-tight">
                L’Ingénierie Logicielle & QA au Service de la{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#123C32] via-[#28665A] to-[#E5C78B]">
                  Sécurité Foncière
                </span>
              </h1>

              {/* Sous-titre de positionnement */}
              <p className="text-base sm:text-lg font-medium text-slate-600 max-w-2xl leading-relaxed">
                Ingénieur Concepteur et <strong className="text-[#123C32]">Testeur Logiciel Certifié</strong>. 
                J'associe la rigueur méthodologique du contrôle qualité logiciel, la <strong className="text-[#123C32]">réingénierie des procédures</strong> et 
                une maîtrise éprouvée des <strong className="text-[#123C32]">circuits fonciers du Ministère de la Construction et du Logement (MCLU)</strong> pour assainir durablement l'immobilier en Côte d'Ivoire.
              </p>

              {/* Phrase de mission centrale */}
              <div className="p-4 sm:p-5 rounded-2xl bg-[#F8F6F0] border border-[#E7E8E3] shadow-xs relative overflow-hidden">
                <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-gradient-to-b from-[#123C32] via-[#28665A] to-[#E5C78B]" />
                <p className="text-xs sm:text-sm text-slate-700 italic pl-2 leading-relaxed">
                  « La vision d’IMOYA est de transformer des processus fonciers historiquement opaques et vulnérables 
                  en un parcours fluide, vérifiable et sécurisé par le code et la conformité administrative. »
                </p>
              </div>

              {/* Boutons d'actions Hero */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-2">
                <a
                  href="#contact"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-bold text-sm text-white bg-[#123C32] hover:bg-[#28665A] shadow-md transition-all hover:scale-[1.02] active:scale-95 cursor-pointer"
                >
                  <Mail className="w-4 h-4 text-[#E5C78B]" />
                  <span>Entrer en contact</span>
                </a>
                <a
                  href="#competences"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-bold text-sm text-[#123C32] bg-white hover:bg-slate-50 border border-[#E7E8E3] shadow-xs transition-all hover:scale-[1.02] active:scale-95 cursor-pointer"
                >
                  <span>Explorer les expertises</span>
                  <ArrowRight className="w-4 h-4 text-[#28665A]" />
                </a>
              </div>
            </div>

            {/* Colonne droite : Carte Profil & Badges Flottants */}
            <div className="lg:col-span-5 flex justify-center">
              <div className="relative w-full max-w-sm sm:max-w-md">
                
                {/* Cadre Principal de la Carte */}
                <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E7E8E3] shadow-xl relative z-10 overflow-hidden">
                  
                  {/* Header Carte : Avatar stylisé */}
                  <div className="flex items-center gap-4 mb-6 relative">
                    <div className="w-20 h-20 rounded-2xl bg-[#123C32] p-1 shadow-lg ring-4 ring-[#E5C78B]/40 shrink-0 flex items-center justify-center">
                      <div className="w-full h-full rounded-xl bg-[#28665A] flex flex-col items-center justify-center text-white">
                        <CheckSquare className="w-8 h-8 text-[#E5C78B] mb-0.5" />
                        <span className="text-[9px] font-black uppercase tracking-widest text-[#E5C78B]">CERTIFIÉ</span>
                      </div>
                    </div>
                    <div>
                      <h2 className="text-xl font-black text-[#123C32]">Fondateur & Architecte</h2>
                      <p className="text-xs font-semibold text-[#28665A]">IMOYA Platform</p>
                      <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-1">
                        <MapPin className="w-3.5 h-3.5 text-[#E5C78B]" />
                        <span>Abidjan, Côte d'Ivoire</span>
                      </div>
                    </div>
                  </div>

                  {/* Badges d'Expertise */}
                  <div className="space-y-3 mb-6">
                    <div className="flex items-center gap-3 p-3 rounded-xl bg-[#F8F6F0] border border-[#E7E8E3] transition hover:bg-white">
                      <div className="w-8 h-8 rounded-lg bg-[#123C32] text-[#E5C78B] flex items-center justify-center shrink-0">
                        <CheckSquare className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-[#123C32]">Testeur Logiciel Certifié (QA)</div>
                        <div className="text-[11px] text-slate-500">Validation fonctionnelle & zéro régression</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 p-3 rounded-xl bg-[#F8F6F0] border border-[#E7E8E3] transition hover:bg-white">
                      <div className="w-8 h-8 rounded-lg bg-[#28665A] text-white flex items-center justify-center shrink-0">
                        <LandPlot className="w-4 h-4 text-[#E5C78B]" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-[#123C32]">Procédures Foncières MCLU</div>
                        <div className="text-[11px] text-slate-500">Conformité ACD, lotissements & cadastre</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 p-3 rounded-xl bg-[#F8F6F0] border border-[#E7E8E3] transition hover:bg-white">
                      <div className="w-8 h-8 rounded-lg bg-emerald-100 text-[#123C32] flex items-center justify-center shrink-0">
                        <Workflow className="w-4 h-4 text-[#123C32]" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-[#123C32]">Réingénierie & Numérisation</div>
                        <div className="text-[11px] text-slate-500">Dématérialisation et automatisation des flux</div>
                      </div>
                    </div>
                  </div>

                  {/* Statistiques clés en bas de carte */}
                  <div className="grid grid-cols-3 gap-2 pt-4 border-t border-[#E7E8E3] text-center">
                    <div className="p-2 rounded-xl bg-[#F8F6F0]">
                      <span className="block text-base font-extrabold text-[#123C32]">QA</span>
                      <span className="block text-[10px] font-medium text-slate-500 uppercase">Certifié</span>
                    </div>
                    <div className="p-2 rounded-xl bg-[#F8F6F0]">
                      <span className="block text-base font-extrabold text-[#28665A]">MCLU</span>
                      <span className="block text-[10px] font-medium text-slate-500 uppercase">Expert Foncier</span>
                    </div>
                    <div className="p-2 rounded-xl bg-[#F8F6F0]">
                      <span className="block text-base font-extrabold text-[#123C32]">100%</span>
                      <span className="block text-[10px] font-medium text-slate-500 uppercase">Sécurisé</span>
                    </div>
                  </div>

                </div>

                {/* Badge flottant décoratif externe */}
                <div className="hidden sm:flex items-center gap-2 absolute -bottom-5 -left-5 bg-[#123C32] text-white px-4 py-2.5 rounded-2xl shadow-xl border border-[#28665A] z-20 text-xs font-bold">
                  <Award className="w-4 h-4 text-[#E5C78B]" />
                  <span>Triple Synergie Tech + QA + Foncier</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          2. SECTION LES 3 PILIERS STRATÉGIQUES D'EXPERTISE
          ───────────────────────────────────────────────────────────── */}
      <section id="competences" className="py-20 lg:py-28 bg-[#F8F6F0] relative">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* En-tête de section */}
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
            <span className="inline-block text-xs font-bold uppercase tracking-wider text-[#28665A] bg-emerald-100/70 px-3.5 py-1.5 rounded-full border border-emerald-200">
              Socle Méthodologique & Métier
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-[#123C32] tracking-tight">
              3 Piliers d’Expertise pour Assainir l’Immobilier
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              La force d’IMOYA repose sur une convergence rare : la rigueur d'un profil de testeur certifié, 
              l'expertise concrète des rouages du Ministère de la Construction (MCLU) et l'optimisation par la réingénierie logicielle.
            </p>
          </div>

          {/* Grille des 3 Cartes */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {EXPERTISE_PILLARS.map((pillar) => (
              <div
                key={pillar.id}
                className="group relative bg-white rounded-3xl border border-[#E7E8E3] p-7 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1.5 flex flex-col justify-between overflow-hidden"
              >
                {/* Liseré supérieur */}
                <div className={`absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r ${pillar.accentGradient}`} />

                <div>
                  {/* Header de la carte */}
                  <div className="flex items-center justify-between gap-3 mb-5">
                    <div className="p-3.5 rounded-2xl bg-[#F8F6F0] border border-[#E7E8E3] group-hover:scale-105 transition-transform">
                      {pillar.icon}
                    </div>
                    <span className={`text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full border ${pillar.badgeColor}`}>
                      {pillar.badge}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-[#123C32] leading-snug mb-2 group-hover:text-[#28665A] transition-colors">
                    {pillar.title}
                  </h3>
                  <p className="text-xs font-semibold text-[#28665A] uppercase tracking-wider mb-3">
                    {pillar.category}
                  </p>
                  <p className="text-xs text-slate-600 leading-relaxed mb-6">
                    {pillar.description}
                  </p>

                  {/* Points clés */}
                  <ul className="space-y-3 mb-6 text-xs text-slate-700">
                    {pillar.points.map((pt, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
                        <CheckCircle2 className="w-4 h-4 text-[#28665A] shrink-0 mt-0.5" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Tags */}
                <div className="pt-4 border-t border-[#E7E8E3]">
                  <div className="flex flex-wrap gap-1.5">
                    {pillar.tags.map((t, idx) => (
                      <span
                        key={idx}
                        className="text-[10px] font-semibold bg-[#F8F6F0] text-slate-700 px-2 py-0.5 rounded-md border border-[#E7E8E3]"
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
      <section className="py-16 sm:py-24 bg-[#123C32] text-white relative overflow-hidden">
        <div className="absolute top-1/2 left-0 w-96 h-96 bg-[#28665A]/30 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-[#E5C78B]/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          
          <div className="max-w-3xl mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-[#E5C78B] bg-white/10 border border-[#E5C78B]/30 px-3.5 py-1.5 rounded-full">
              L'Avantage Concurrentiel IMOYA
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight mt-4 text-white">
              Pourquoi la Rigueur « QA + Expertise MCLU » Fait la Différence
            </h2>
            <p className="mt-3 text-slate-200 text-sm sm:text-base leading-relaxed">
              Dans l'immobilier ivoirien, une application sans maîtrise foncière est impuissante face aux fraudes, 
              et le droit foncier sans rigueur logicielle reste lourd et faillible. Réunir les deux offre un bouclier total.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Colonne 1 : Approche traditionnelle */}
            <div className="p-6 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xs flex flex-col justify-between">
              <div>
                <div className="text-xs font-extrabold uppercase tracking-wider text-slate-400 mb-2">Modèle 1</div>
                <h3 className="text-base font-bold text-white mb-3">L’Intermédiation Traditionnelle</h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Connaissance empirique du terrain mais démarches manuelles, lenteurs au niveau des dépôts, absence de traçabilité des dossiers et risques élevés de documents frauduleux.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-white/10 flex items-center gap-2 text-rose-300 text-xs font-semibold">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>Risque d'opacité et délais longs</span>
              </div>
            </div>

            {/* Colonne 2 : Startups Tech Pures */}
            <div className="p-6 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xs flex flex-col justify-between">
              <div>
                <div className="text-xs font-extrabold uppercase tracking-wider text-slate-400 mb-2">Modèle 2</div>
                <h3 className="text-base font-bold text-white mb-3">La Plateforme Tech Sans Métier</h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Interface moderne mais méconnaissance des arrêtés ministériels, de la chaîne d'attribution de l'ACD et des protocoles du Ministère de la Construction (MCLU).
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-white/10 flex items-center gap-2 text-amber-300 text-xs font-semibold">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>Vulnérabilité aux litiges réels</span>
              </div>
            </div>

            {/* Colonne 3 : Notre Approche Hybride */}
            <div className="p-6 sm:p-7 rounded-3xl bg-gradient-to-b from-[#28665A] to-[#123C32] border-2 border-[#E5C78B]/60 backdrop-blur-md relative overflow-hidden shadow-2xl flex flex-col justify-between">
              <div className="absolute top-3 right-3 text-[10px] font-extrabold uppercase bg-[#E5C78B] text-[#123C32] px-2.5 py-0.5 rounded-full font-mono">
                LE STANDARD IMOYA
              </div>
              <div>
                <div className="text-xs font-extrabold uppercase tracking-wider text-[#E5C78B] mb-2">Notre Modèle</div>
                <h3 className="text-lg font-black text-white mb-3">QA Logicielle & Maîtrise Foncier MCLU</h3>
                <p className="text-xs text-slate-100 leading-relaxed">
                  Chaque flux technique est conçu selon les exigences du Ministère de la Construction et testé selon les standards QA internationaux. Vérification des ACD, protection des cautions et traçabilité inviolable.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-[#E5C78B]/30 flex items-center gap-2 text-[#E5C78B] text-xs font-bold">
                <CheckCircle2 className="w-4 h-4 text-[#E5C78B]" />
                <span>Sécurité juridique & robustesse informatique</span>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          4. SECTION TIMELINE : VISION & PARCOURS
          ───────────────────────────────────────────────────────────── */}
      <section id="vision" className="scroll-mt-20 py-20 lg:py-28 bg-white relative">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-[#123C32] bg-[#F8F6F0] px-3.5 py-1.5 rounded-full border border-[#E7E8E3]">
              Méthodologie & Vision
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-[#123C32] tracking-tight">
              De l’Analyse des Risques à la Solution Déployée
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Une démarche méthodique calquée sur les standards d'assurance qualité logicielle et les réalités du marché ivoirien.
            </p>
          </div>

          <div className="space-y-6">
            {TIMELINE_STEPS.map((item, index) => (
              <div
                key={index}
                className="flex flex-col sm:flex-row items-start gap-4 sm:gap-6 p-6 sm:p-8 rounded-3xl bg-[#F8F6F0] border border-[#E7E8E3] hover:shadow-md transition-shadow relative overflow-hidden"
              >
                <div className="flex items-center gap-3 sm:flex-col sm:items-center shrink-0">
                  <span className="text-2xl sm:text-3xl font-black text-[#28665A]/40 font-mono">
                    {item.step}
                  </span>
                  <div className="p-3 rounded-2xl bg-white border border-[#E7E8E3] shadow-xs">
                    {item.icon}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base sm:text-lg font-bold text-[#123C32]">{item.title}</h3>
                    <span className="text-[11px] font-semibold text-[#28665A] bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-100">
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
      <section className="py-16 bg-[#F8F6F0] border-y border-[#E7E8E3]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-xl mx-auto mb-12">
            <h2 className="text-xl sm:text-2xl font-bold text-[#123C32]">
              Nos Engagements d'Intégrité
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Les principes cardinaux qui régissent chaque ligne de code et chaque procédure sur IMOYA.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {VALUE_CARDS.map((val, idx) => (
              <div key={idx} className="p-5 rounded-2xl bg-white border border-[#E7E8E3] flex flex-col justify-between shadow-xs">
                <div>
                  <div className="mb-3.5 p-2.5 bg-[#F8F6F0] rounded-xl w-fit border border-[#E7E8E3]">
                    {val.icon}
                  </div>
                  <h3 className="font-bold text-[#123C32] text-sm mb-1.5">{val.title}</h3>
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
      <section id="contact" className="py-20 lg:py-28 bg-white relative overflow-hidden">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="bg-[#123C32] text-white rounded-3xl p-8 sm:p-12 shadow-2xl border border-[#28665A] relative overflow-hidden text-center sm:text-left">
            
            <div className="absolute top-0 right-0 w-80 h-80 bg-[#28665A]/40 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-80 h-80 bg-[#E5C78B]/20 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              
              <div className="lg:col-span-8 space-y-4">
                <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#E5C78B] bg-white/10 border border-[#E5C78B]/30 px-3 py-1 rounded-full">
                  Échanger avec le Fondateur
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-white leading-tight">
                  Bâtissons Ensemble l'Écosystème Foncier & Numérique de Demain
                </h2>
                <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                  Vous êtes investisseur institutionnel, agence immobilière agréée, 
                  promoteur foncier ou partenaire technologique ? Échangeons sur vos enjeux de dématérialisation 
                  et de mise en conformité avec les standards du Ministère de la Construction.
                </p>

                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 pt-2 text-xs text-slate-300">
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-[#E5C78B]" />
                    <span>Cocody, Abidjan - Côte d'Ivoire</span>
                  </div>
                  <span className="hidden sm:inline text-slate-500">•</span>
                  <div className="flex items-center gap-1.5">
                    <Mail className="w-4 h-4 text-[#E5C78B]" />
                    <a href="mailto:contact@imoya.ci" className="hover:text-white underline">
                      contact@imoya.ci
                    </a>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-4 flex flex-col gap-3 justify-center">
                <a
                  href="mailto:contact@imoya.ci?subject=Demande%20d%27%C3%A9change%20professionnel%20-%20IMOYA"
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl font-bold text-xs sm:text-sm text-[#123C32] bg-[#E5C78B] hover:bg-[#ebd29f] shadow-md transition-all hover:scale-[1.02] active:scale-95 cursor-pointer"
                >
                  <Mail className="w-4 h-4 text-[#123C32]" />
                  <span>Planifier un échange</span>
                </a>

                <Link
                  to="/register/owner"
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl font-bold text-xs sm:text-sm text-white bg-[#28665A] hover:bg-[#1f5248] shadow-md transition-all hover:scale-[1.02] active:scale-95 cursor-pointer border border-[#E5C78B]/20"
                >
                  <Building2 className="w-4 h-4 text-[#E5C78B]" />
                  <span>Rejoindre comme Partenaire / Hôte</span>
                </Link>

                <Link
                  to="/"
                  className="inline-flex items-center justify-center gap-1.5 text-xs text-slate-300 hover:text-white transition pt-2"
                >
                  <span>Explorer les biens certifiés</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#E5C78B]" />
                </Link>
              </div>

            </div>

          </div>

        </div>
      </section>
    </div>
  );
}