import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Building2, Server, Mail, ShieldCheck, Scale, FileText, ArrowLeft } from 'lucide-react';
import useSeo from '../hooks/useSeo';

export default function LegalNotice() {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useSeo({
    title: 'Mentions légales',
    description:
      "Mentions légales d'IMOYA : informations sur l'éditeur, l'hébergement, la propriété intellectuelle et les contacts officiels.",
    canonicalPath: '/mentions-legales',
  });

  return (
    <main className="min-h-screen bg-[#F8F6F0] text-slate-800 pb-16">
      {/* En-tête */}
      <section className="bg-gradient-to-br from-[#0E2E26] via-[#123C32] to-[#184F42] text-white py-12 px-4 sm:px-6 lg:px-8 border-b border-[#E5C78B]/20">
        <div className="max-w-4xl mx-auto">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#E5C78B] hover:underline mb-5"
          >
            <ArrowLeft className="w-4 h-4" />
            Retour à l'accueil
          </Link>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-[#E5C78B]/30 text-[#E5C78B] text-xs font-bold mb-4">
            <Scale className="w-3.5 h-3.5" />
            <span>Informations réglementaires</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">Mentions légales</h1>
          <p className="mt-3 text-sm sm:text-base text-slate-200 max-w-2xl leading-relaxed">
            Conformément aux dispositions légales relatives aux services numériques et à la confiance dans l'économie numérique en Côte d'Ivoire, voici les informations légales relatives à la plateforme IMOYA.
          </p>
        </div>
      </section>

      {/* Contenu */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 space-y-6">
        {/* 1. Éditeur */}
        <article className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#123C32]/10 text-[#123C32] flex items-center justify-center shrink-0">
              <Building2 className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-bold text-slate-900">1. Éditeur du site</h2>
          </div>
          <div className="text-sm text-slate-700 leading-relaxed space-y-1.5">
            <p>
              <strong>Nom de la plateforme :</strong> IMOYA (accessible sur{' '}
              <a href="https://www.imoya.ci" className="text-[#123C32] font-semibold underline">
                https://www.imoya.ci
              </a>
              )
            </p>
            <p>
              <strong>Raison sociale / Éditeur :</strong> [À COMPLÉTER — ex. IMOYA SARL / Nom de l'entité juridique]
            </p>
            <p>
              <strong>Forme juridique & Capital social :</strong> [À COMPLÉTER — ex. SARL au capital de … FCFA]
            </p>
            <p>
              <strong>RCCM :</strong> [À COMPLÉTER — Numéro RCCM Abidjan]
            </p>
            <p>
              <strong>Compte Contribuable (CC) :</strong> [À COMPLÉTER]
            </p>
            <p>
              <strong>Siège social :</strong> [À COMPLÉTER — Commune, Quartier, Abidjan, Côte d'Ivoire]
            </p>
            <p>
              <strong>Directeur de la publication :</strong> [À COMPLÉTER — Nom & Prénom du représentant légal]
            </p>
          </div>
        </article>

        {/* 2. Contact */}
        <article className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#123C32]/10 text-[#123C32] flex items-center justify-center shrink-0">
              <Mail className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-bold text-slate-900">2. Contact officiel</h2>
          </div>
          <div className="text-sm text-slate-700 leading-relaxed space-y-1.5">
            <p>
              <strong>Support utilisateurs :</strong>{' '}
              <a href="mailto:support@imoya.ci" className="text-[#123C32] font-semibold underline">
                support@imoya.ci
              </a>
            </p>
            <p>
              <strong>Contact général & juridique :</strong>{' '}
              <a href="mailto:contact@imoya.ci" className="text-[#123C32] font-semibold underline">
                contact@imoya.ci
              </a>
            </p>
            <p>
              <strong>Téléphone :</strong> [À COMPLÉTER — +225 XX XX XX XX XX]
            </p>
          </div>
        </article>

        {/* 3. Hébergement */}
        <article className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#123C32]/10 text-[#123C32] flex items-center justify-center shrink-0">
              <Server className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-bold text-slate-900">3. Hébergement technique</h2>
          </div>
          <div className="text-sm text-slate-700 leading-relaxed space-y-2">
            <p>
              <strong>Application Web (Frontend) :</strong> Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis (
              <a
                href="https://vercel.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#123C32] font-semibold underline"
              >
                vercel.com
              </a>
              ).
            </p>
            <p>
              <strong>API Backend :</strong> Render Services, Inc., 525 Brannan St Suite 300, San Francisco, CA 94107, États-Unis (
              <a
                href="https://render.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#123C32] font-semibold underline"
              >
                render.com
              </a>
              ).
            </p>
            <p>
              <strong>Base de données & Médias :</strong> Supabase Inc. (PostgreSQL managé) et Cloudinary Ltd. (stockage sécurisé des images et vidéos).
            </p>
          </div>
        </article>

        {/* 4. Propriété intellectuelle */}
        <article className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#123C32]/10 text-[#123C32] flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-bold text-slate-900">4. Propriété intellectuelle</h2>
          </div>
          <p className="text-sm text-slate-700 leading-relaxed">
            L'ensemble des éléments composant la plateforme IMOYA (marque, logo, charte graphique, textes, interfaces, code source et bases de données) est la propriété exclusive de l'éditeur ou fait l'objet d'une autorisation d'utilisation. Toute reproduction, représentation ou diffusion sans autorisation écrite préalable est interdite. Les photographies et descriptions publiées par les propriétaires, agences et sociétés immobilières demeurent sous la responsabilité de leurs auteurs respectifs.
          </p>
        </article>

        {/* 5. Données personnelles & CGU */}
        <article className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#123C32]/10 text-[#123C32] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-bold text-slate-900">5. Données personnelles & Conditions d'utilisation</h2>
          </div>
          <p className="text-sm text-slate-700 leading-relaxed">
            Pour connaître nos engagements en matière de protection des données personnelles, de cookies et d'utilisation de la plateforme, veuillez consulter nos documents dédiés :
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              to="/confidentialite"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#123C32] text-white text-xs font-bold hover:bg-[#0E2E26] transition"
            >
              Politique de confidentialité
            </Link>
            <Link
              to="/cgu"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 text-slate-800 border border-slate-300 text-xs font-bold hover:bg-slate-200 transition"
            >
              Conditions Générales d'Utilisation (CGU)
            </Link>
          </div>
        </article>
      </section>
    </main>
  );
}
