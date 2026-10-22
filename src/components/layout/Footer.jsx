import { Link } from 'react-router-dom';
import logo from '../../assets/logo.png';
import {LockKeyhole,Cookie,BookText } from "lucide-react"

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="bg-slate-900 text-slate-400 mt-auto">
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-10">
          <div className="col-span-2 md:col-span-1">
            <Link to="/" className="flex items-center gap-2 text-white font-bold text-xl mb-3">
              <img src={logo} alt="Immobilia" className="h-10 w-auto object-contain" />
            </Link>
            <p className="text-sm leading-relaxed text-slate-500">
              La plateforme de location de logements entre particuliers en Afrique et dans le monde.
            </p>
          </div>
          <div>
            <p className="text-white font-semibold text-sm mb-4">Assistance</p>
            <ul className="space-y-2.5 text-sm">
              <li><a href="mailto:support@immobilia.com" className="hover:text-white transition-colors">Centre d'aide</a></li>
              <li><Link to="/" className="hover:text-white transition-colors">Signaler un problème</Link></li>
              <li><Link to="/comment-fonctionne" className="hover:text-white transition-colors">Comment ça marche</Link></li>
              <li><Link to="/" className="hover:text-white transition-colors">Options d'annulation</Link></li>
            </ul>
          </div>
          <div>
            <p className="text-white font-semibold text-sm mb-4">Communauté</p>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/register" className="hover:text-white transition-colors">Devenir hôte</Link></li>
              <li><Link to="/" className="hover:text-white transition-colors">Accueil responsable</Link></li>
              <li><Link to="/" className="hover:text-white transition-colors">Forum des hôtes</Link></li>
              <li><Link to="/" className="hover:text-white transition-colors">Invitez des amis</Link></li>
            </ul>
          </div>
          <div>
            <p className="text-white font-semibold text-sm mb-4">Immobilia</p>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/a-propos" className="hover:text-white transition-colors inline-flex items-center gap-1.5">
                  <span>À propos du Fondateur</span>
                  <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-rose-500/20 text-rose-400">Vision</span>
                </Link>
              </li>
              <li><Link to="/comment-fonctionne" className="hover:text-white transition-colors">Comment ça marche</Link></li>
              <li><Link to="/subscriptions" className="hover:text-white transition-colors">Tarifs & Abonnements</Link></li>
              <li><Link to="/a-propos#contact" className="hover:text-white transition-colors">Partenariats & Contact</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-slate-800 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-slate-600">© 2027 Immobilia SAS. Tous droits réservés.</p>
          <div className="flex flex-wrap items-center gap-1 text-xs">
            <Link to="/a-propos" className="text-slate-500 hover:text-white transition-colors px-2 py-1 rounded hover:bg-slate-800 font-medium">
              Le Fondateur
            </Link>
            <span className="text-slate-700">·</span>
            <Link to="/privacy" className="flex items-center gap-1 text-slate-500 hover:text-white transition-colors px-2 py-1 rounded hover:bg-slate-800">
              <LockKeyhole className="w-3.5 h-3.5" /> Politique de confidentialité
            </Link>
            <span className="text-slate-700">·</span>
            <Link to="/terms" className="flex items-center gap-1 text-slate-500 hover:text-white transition-colors px-2 py-1 rounded hover:bg-slate-800">
              <BookText className="w-3.5 h-3.5" /> Conditions d'utilisation
            </Link>
            <span className="text-slate-700">·</span>
            <Link to="/" className="flex items-center gap-1 text-slate-500 hover:text-white transition-colors px-2 py-1 rounded hover:bg-slate-800">
              <Cookie className="w-3.5 h-3.5" /> Cookies
            </Link>
            <span className="text-slate-700">·</span>
            <span className="text-slate-600 px-2 py-1">🌍 Français (FR)</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
