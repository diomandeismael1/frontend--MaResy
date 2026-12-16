import { Link } from 'react-router-dom';
import BrandLogo from '../common/BrandLogo';
import { LockKeyhole, BookText, UserCheck, ShieldCheck, Scale, Cookie } from 'lucide-react';
import { useFeatureFlags } from '../../hooks/useFeatureFlags';
import { openCookieSettings } from '../../utils/cookieConsent';

export default function Footer() {
  const year = new Date().getFullYear();
  const { monetizationEnabled } = useFeatureFlags();

  return (
    <>
    {/* Barre légale compacte sur mobile (au-dessus de BottomNav) */}
    <footer className="md:hidden bg-[#0E2E26] text-slate-200 border-t border-[#1C4D41] px-4 pt-5 pb-24 text-xs">
      <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2">
        <Link to="/mentions-legales" className="hover:text-[#E5C78B] transition-colors">
          Mentions légales
        </Link>
        <span aria-hidden="true">·</span>
        <Link to="/confidentialite" className="hover:text-[#E5C78B] transition-colors">
          Confidentialité
        </Link>
        <span aria-hidden="true">·</span>
        <Link to="/cgu" className="hover:text-[#E5C78B] transition-colors">
          CGU
        </Link>
        <span aria-hidden="true">·</span>
        <button
          type="button"
          onClick={openCookieSettings}
          className="hover:text-[#E5C78B] transition-colors cursor-pointer"
        >
          Cookies
        </button>
      </div>
      <p className="text-center text-slate-300 mt-3">© {year} IMOYA · Côte d'Ivoire</p>
    </footer>

    <footer className="hidden md:block bg-[#0E2E26] text-slate-200 mt-auto border-t border-[#1C4D41] pb-safe">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
          {/* COLONNE MARQUE & MISSION */}
          <div className="md:col-span-1">
            <Link to="/" className="inline-block mb-4">
              <BrandLogo variant="light" size="md" showSlogan={true} />
            </Link>
            <p className="text-sm leading-relaxed text-slate-200 mb-4">
              La référence immobilière en Côte d’Ivoire : résidences meublées d’exception, locations longue durée et ventes de biens & terrains avec sécurisation foncière (ACD).
            </p>
            <div className="flex items-center gap-2 text-xs text-[#E5C78B] font-medium">
              <ShieldCheck className="w-4 h-4" />
              <span>Plateforme sécurisée certifiée</span>
            </div>
          </div>

          {/* ASSISTANCE & SUPPORT */}
          <div>
            <p className="text-white font-bold text-sm uppercase tracking-wider mb-4 border-l-2 border-[#E5C78B] pl-2.5">
              Assistance
            </p>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a href="mailto:support@imoya.ci" className="hover:text-[#E5C78B] transition-colors">
                  Centre d'aide : support@imoya.ci
                </a>
              </li>
              <li>
                <Link to="/comment-fonctionne" className="hover:text-[#E5C78B] transition-colors">
                  Comment ça marche
                </Link>
              </li>
              <li>
                <Link to="/a-propos#contact" className="hover:text-[#E5C78B] transition-colors">
                  Signaler un problème
                </Link>
              </li>
              <li>
                <Link to="/terms#payments" className="hover:text-[#E5C78B] transition-colors">
                  Garanties & Annulations
                </Link>
              </li>
            </ul>
          </div>

          {/* OFFRES & COMMUNAUTÉ */}
          <div>
            <p className="text-white font-bold text-sm uppercase tracking-wider mb-4 border-l-2 border-[#E5C78B] pl-2.5">
              Explorer
            </p>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/?type=residence" className="hover:text-[#E5C78B] transition-colors">
                  Résidences meublées (Séjours)
                </Link>
              </li>
              <li>
                <Link to="/?type=rental" className="hover:text-[#E5C78B] transition-colors">
                  Locations d'appartements & villas
                </Link>
              </li>
              <li>
                <Link to="/?type=sale_house" className="hover:text-[#E5C78B] transition-colors">
                  Achat de maisons & villas
                </Link>
              </li>
              <li>
                <Link to="/?type=sale_land" className="hover:text-[#E5C78B] transition-colors">
                  Terrains sécurisés (ACD)
                </Link>
              </li>
              <li>
                <Link to="/reels" className="hover:text-[#E5C78B] transition-colors">
                  Visites Vidéo (Réels)
                </Link>
              </li>
              <li>
                <Link to="/register/owner" className="hover:text-[#E5C78B] transition-colors font-medium text-emerald-300">
                  Devenir hôte / Partenaire
                </Link>
              </li>
            </ul>
          </div>

          {/* IMOYA & EXPERTISE */}
          <div>
            <p className="text-white font-bold text-sm uppercase tracking-wider mb-4 border-l-2 border-[#E5C78B] pl-2.5">
              L'Entreprise IMOYA
            </p>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/a-propos" className="hover:text-[#E5C78B] transition-colors inline-flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-[#E5C78B]" />
                  <span>Parcours du Fondateur</span>
                </Link>
              </li>
              {monetizationEnabled && (
                <li>
                  <Link to="/subscriptions" className="hover:text-[#E5C78B] transition-colors">
                    Grille des Tarifs & Forfaits
                  </Link>
                </li>
              )}
              <li>
                <Link to="/a-propos#vision" className="hover:text-[#E5C78B] transition-colors">
                  Notre Vision Ouest-Africaine
                </Link>
              </li>
              <li>
                <Link to="/a-propos#contact" className="hover:text-[#E5C78B] transition-colors">
                  Partenariats & Investisseurs
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* LIGNE DE COPYRIGHT & MENTIONS LÉGALES */}
        <div className="border-t border-[#1C4D41] pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-200">
          <p>© {year} IMOYA. Tous droits réservés. L'immobilier à votre portée en Côte d'Ivoire.</p>
          <div className="flex flex-wrap items-center gap-3">
            <Link to="/mentions-legales" className="flex items-center gap-1 hover:text-[#E5C78B] transition-colors">
              <Scale className="w-3.5 h-3.5" /> Mentions légales
            </Link>
            <span aria-hidden="true">·</span>
            <Link to="/confidentialite" className="flex items-center gap-1 hover:text-[#E5C78B] transition-colors">
              <LockKeyhole className="w-3.5 h-3.5" /> Confidentialité
            </Link>
            <span aria-hidden="true">·</span>
            <Link to="/cgu" className="flex items-center gap-1 hover:text-[#E5C78B] transition-colors">
              <BookText className="w-3.5 h-3.5" /> CGU
            </Link>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={openCookieSettings}
              className="flex items-center gap-1 hover:text-[#E5C78B] transition-colors cursor-pointer"
            >
              <Cookie className="w-3.5 h-3.5" /> Gérer les cookies
            </button>
            <span aria-hidden="true">·</span>
            <span className="text-[#E5C78B] font-medium">🇨🇮 Abidjan · Côte d'Ivoire</span>
          </div>
        </div>
      </div>
    </footer>
    </>
  );
}
