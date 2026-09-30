// src/components/layout/Footer.jsx
import { Link } from 'react-router-dom';
import { 
  Building2, 
  Mail, 
  Phone, 
  MapPin, 
   
  Heart 
} from 'lucide-react';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-slate-900 text-slate-300 pt-14 pb-8 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Grille principale du Footer */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-slate-800">
          
          {/* Colonne 1 : Branding & Description */}
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" className="flex items-center gap-2 text-white font-bold text-2xl tracking-tight">
              <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center text-white shadow-md shadow-emerald-900/30">
                <Building2 className="w-6 h-6" />
              </div>
              <span className="font-display">MaResy</span>
            </Link>
            <p className="text-slate-400 text-sm leading-relaxed max-w-sm">
              Votre plateforme simplifiée pour la réservation de résidences meublées et la location de logements à court et long terme.
            </p>

            {/* Réseaux sociaux */}
            <div className="flex items-center gap-3 pt-2">
              <a 
                href="https://facebook.com" 
                target="_blank" 
                rel="noreferrer"
                className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-emerald-500 hover:text-white flex items-center justify-center text-slate-400 transition-all duration-200"
                aria-label="Facebook"
              >
              </a>
              <a 
                href="https://instagram.com" 
                target="_blank" 
                rel="noreferrer"
                className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-emerald-500 hover:text-white flex items-center justify-center text-slate-400 transition-all duration-200"
                aria-label="Instagram"
              >
                
              </a>
              <a 
                href="https://twitter.com" 
                target="_blank" 
                rel="noreferrer"
                className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-emerald-500 hover:text-white flex items-center justify-center text-slate-400 transition-all duration-200"
                aria-label="Twitter"
              >
                
              </a>
              <a 
                href="https://linkedin.com" 
                target="_blank" 
                rel="noreferrer"
                className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-emerald-500 hover:text-white flex items-center justify-center text-slate-400 transition-all duration-200"
                aria-label="LinkedIn"
              >
                
              </a>
            </div>
          </div>

          {/* Colonne 2 : Navigation Rapide */}
          <div>
            <h3 className="text-white font-semibold text-sm tracking-wider uppercase mb-4 font-display">
              Navigation
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/" className="hover:text-emerald-400 transition-colors">
                  Accueil
                </Link>
              </li>
              <li>
                <Link to="/properties" className="hover:text-emerald-400 transition-colors">
                  Résidences meublées
                </Link>
              </li>
              <li>
                <Link to="/rentals" className="hover:text-emerald-400 transition-colors">
                  Locations longues durées
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-emerald-400 transition-colors">
                  À propos
                </Link>
              </li>
            </ul>
          </div>

          {/* Colonne 3 : Espace Hôtes */}
          <div>
            <h3 className="text-white font-semibold text-sm tracking-wider uppercase mb-4 font-display">
              Espace Hôtes
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/register-host" className="hover:text-emerald-400 transition-colors">
                  Devenir hôte
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-emerald-400 transition-colors">
                  Tableau de bord
                </Link>
              </li>
              <li>
                <Link to="/host-guides" className="hover:text-emerald-400 transition-colors">
                  Guide du propriétaire
                </Link>
              </li>
              <li>
                <Link to="/faq" className="hover:text-emerald-400 transition-colors">
                  Foire aux questions
                </Link>
              </li>
            </ul>
          </div>

          {/* Colonne 4 : Contact */}
          <div>
            <h3 className="text-white font-semibold text-sm tracking-wider uppercase mb-4 font-display">
              Contact
            </h3>
            <ul className="space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
                <span>Abidjan, Côte d'Ivoire</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <a href="tel:+22500000000" className="hover:text-white transition-colors">
                  +225 07 00 00 00 00
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <a href="mailto:support@maresy.com" className="hover:text-white transition-colors">
                  contact@maresy.com
                </a>
              </li>
            </ul>
          </div>

        </div>

        {/* Section Bas de Footer : Copyright & Liens Légaux */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p className="flex items-center gap-1">
            © {currentYear} MaResy. Tous droits réservés. Conçu avec{' '}
            <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500" />
          </p>

          <div className="flex items-center gap-6">
            <Link to="/terms" className="hover:text-slate-300 transition-colors">
              Conditions d'utilisation
            </Link>
            <Link to="/privacy" className="hover:text-slate-300 transition-colors">
              Politique de confidentialité
            </Link>
            <Link to="/cookies" className="hover:text-slate-300 transition-colors">
              Cookies
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}