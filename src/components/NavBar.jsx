import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logoutUser } from '../features/auth/authSlice';
import { House, Building, CircleUser, ClipboardList, Plus, DoorOpen, CalendarCheck, Bookmark, Sparkles, ShieldCheck, Bell, Clapperboard, Menu, X } from 'lucide-react';
import BrandLogo from './common/BrandLogo';
import useNotificationBadge from '../hooks/useNotificationBadge';
import useFeatureFlags from '../hooks/useFeatureFlags';

export default function Navbar() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const { unreadCount, formattedCount: formattedUnread } = useNotificationBadge();
  const { monetizationEnabled } = useFeatureFlags();
  const role = user?.role;

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const handleLogout = async () => {
    await dispatch(logoutUser());
    setIsDropdownOpen(false);
    navigate('/login');
  };

  const getRoleLabel = (r) => {
    switch (r) {
      case 'client':
        return 'Client';
      case 'agency':
        return 'Agence Immobilière';
      case 'real_estate_company':
        return 'Société Immobilière';
      case 'individual_host':
        return 'Hôte Particulier';
      case 'residence_owner':
      case 'host':
        return 'Hôte Résidence';
      case 'rental_owner':
        return 'Bailleur';
      case 'seller':
        return 'Vendeur / Agence';
      case 'admin':
        return 'Admin';
      default:
        return 'Membre';
    }
  };

  const isAgencyOrCompany = role === 'agency' || role === 'real_estate_company' || role === 'seller';
  const isIndividualHost = role === 'individual_host';
  const isResidenceOwner = role === 'residence_owner' || role === 'host';
  const isRentalOwner = role === 'rental_owner';
  const isAnyHost = isAgencyOrCompany || isIndividualHost || isResidenceOwner || isRentalOwner;
  const isOwner = isAnyHost || role === 'admin';

  return (
    <nav className="bg-surface/95 backdrop-blur-md border-b border-border-soft sticky top-0 z-1000 pt-safe">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          {/* LOGO OFFICIEL IMOYA */}
          <Link to="/" className="flex items-center gap-2 group">
            <BrandLogo variant="dark" size="md" showSlogan={false} />
          </Link>

          {/* NAVIGATION DESKTOP */}
          <div className="hidden md:flex items-center gap-6 lg:gap-8">
            <Link to="/" className="text-text-main hover:text-secondary font-medium transition-colors">
              Accueil
            </Link>

            <Link
              to="/reels"
              className="inline-flex items-center gap-1.5 text-text-main hover:text-secondary font-medium transition-colors"
            >
              <Clapperboard className="w-4 h-4 text-[#123C32]" />
              <span>Réels</span>
            </Link>

            {monetizationEnabled && (!isAuthenticated || role !== 'client') && (
              <Link to="/subscriptions" className="text-text-main hover:text-secondary font-medium transition-colors">
                Tarifs
              </Link>
            )}

            {isAuthenticated && (
              <>
                <Link to="/my-bookings" className="text-text-main hover:text-secondary font-medium transition-colors">
                  Mes Réservations
                </Link>
                <Link to="/my-visits" className="text-text-main hover:text-secondary font-medium transition-colors">
                  Mes Visites
                </Link>
              </>
            )}

            {/* Espace Propriétaire / Dashboard */}
            {isAuthenticated && isOwner && (
              <Link to="/dashboard" className="text-text-main hover:text-secondary font-medium transition-colors">
                Tableau de bord
              </Link>
            )}

            {/* Espace Super Admin */}
            {isAuthenticated && role === 'admin' && (
              <Link
                to="/admin"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary/10 text-primary hover:bg-primary/20 border border-primary/20 text-xs font-bold transition-all shadow-xs"
              >
                <ShieldCheck className="w-4 h-4 text-primary" />
                <span>Administration</span>
              </Link>
            )}

            {/* BOUTON D'AJOUT CONDITIONNEL SELON LE RÔLE */}
            {isAuthenticated && isAnyHost && (
              <Link
                to="/addproperty"
                className="inline-flex items-center gap-2 bg-primary hover:bg-secondary text-white font-bold text-xs px-4 py-2.5 rounded-2xl shadow-md shadow-primary/20 transition-all hover:scale-[1.02] active:scale-95"
              >
                <Plus className="w-4 h-4 text-accent" />
                <span>Publier une annonce</span>
              </Link>
            )}

            {/* Espace Visiteur / Auth */}
            {!isAuthenticated ? (
              <div className="flex items-center gap-4 pl-4 border-l border-border-soft">
                <Link
                  to="/login"
                  className="text-text-main hover:text-secondary font-semibold text-sm transition-colors"
                >
                  Se connecter
                </Link>
                <Link
                  to="/register"
                  className="bg-primary hover:bg-secondary text-white font-semibold text-sm px-5 py-2.5 rounded-2xl shadow-md shadow-primary/20 transition-all active:scale-95"
                >
                  Inscription
                </Link>
              </div>
            ) : (
              /* ZONE CLOCHE NOTIFICATIONS + MENU DROPDOWN PROFIL */
              <div className="flex items-center gap-3 pl-4 border-l border-border-soft">
                <Link
                  to="/notifications"
                  className="relative w-10 h-10 rounded-2xl bg-[#123C32]/8 hover:bg-[#123C32]/15 border border-[#123C32]/15 text-[#123C32] flex items-center justify-center transition-all active:scale-95"
                  title="Notifications et alertes"
                  aria-label="Notifications et alertes"
                >
                  <Bell className="w-5 h-5" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 min-w-[19px] h-[19px] px-1 rounded-full bg-[#E5C78B] text-[#123C32] text-[10px] font-extrabold flex items-center justify-center leading-none ring-2 ring-[#123C32] shadow-md animate-pulse">
                      {formattedUnread}
                    </span>
                  )}
                </Link>

                <div className="relative">
                  <button
                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                    className="flex items-center gap-3 p-1.5 rounded-2xl hover:bg-background transition-all focus:outline-none cursor-pointer"
                  >
                  <div className="w-10 h-10 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center border border-primary/20">
                    {user?.first_name ? user.first_name[0].toUpperCase() + (user.last_name ? user.last_name[0].toUpperCase() : '') : <CircleUser className="w-5 h-5" />}
                  </div>
                  <div className="text-left hidden lg:block">
                    <p className="text-sm font-bold text-text-main leading-tight">
                      {user?.first_name} {user?.last_name}
                    </p>
                    <p className="text-xs text-slate-500 capitalize">{getRoleLabel(role)}</p>
                  </div>
                </button>

                {/* Dropdown Menu */}
                {isDropdownOpen && (
                  <div
                    className="absolute right-0 mt-3 w-60 bg-surface rounded-2xl shadow-xl border border-border-soft py-2 animate-fade-in z-50"
                    onMouseLeave={() => setIsDropdownOpen(false)}
                  >
                    <div className="px-4 py-2.5 border-b border-border-soft">
                      <p className="text-sm font-bold text-text-main">{user?.first_name} {user?.last_name}</p>
                      <p className="text-xs text-slate-500 truncate">{user?.email}</p>
                      <span className="mt-1 inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-background text-primary border border-border-soft">
                        {getRoleLabel(role)}
                      </span>
                    </div>

                    <Link
                      to="/profile"
                      onClick={() => setIsDropdownOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-sm text-text-main hover:bg-background font-medium transition-colors"
                    >
                      <CircleUser className="w-4 h-4 text-primary" />
                      <span>Mon Profil</span>
                    </Link>

                    <Link
                      to="/notifications"
                      onClick={() => setIsDropdownOpen(false)}
                      className="flex items-center justify-between px-4 py-2 text-sm text-text-main hover:bg-background font-medium transition-colors"
                    >
                      <span className="flex items-center gap-2">
                        <Bell className="w-4 h-4 text-primary" />
                        <span>Notifications</span>
                      </span>
                      {unreadCount > 0 && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-[#E5C78B] text-[#123C32]">
                          {formattedUnread}
                        </span>
                      )}
                    </Link>

                    {role === 'admin' && (
                      <Link
                        to="/admin"
                        onClick={() => setIsDropdownOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 text-sm text-primary hover:bg-primary/10 font-bold transition-colors"
                      >
                        <ShieldCheck className="w-4 h-4 text-primary" />
                        <span>Panneau Admin</span>
                      </Link>
                    )}

                    {/* Liens spécifiques propriétaire de résidence */}
                    {isResidenceOwner && (
                      <>
                        <Link
                          to="/myprops"
                          onClick={() => setIsDropdownOpen(false)}
                          className="flex items-center gap-2 px-4 py-2 text-sm text-text-main hover:bg-background font-medium transition-colors"
                        >
                          <Building className="w-4 h-4 text-primary" />
                          <span>Mes Résidences</span>
                        </Link>
                        <Link
                          to="/host-bookings"
                          onClick={() => setIsDropdownOpen(false)}
                          className="flex items-center gap-2 px-4 py-2 text-sm text-text-main hover:bg-background font-medium transition-colors"
                        >
                          <ClipboardList className="w-4 h-4 text-primary" />
                          <span>Réservations reçues</span>
                        </Link>
                        <Link
                          to="/addproperty"
                          onClick={() => setIsDropdownOpen(false)}
                          className="flex items-center gap-2 px-4 py-2 text-sm text-primary hover:bg-primary/10 font-semibold transition-colors"
                        >
                          <Plus className="w-4 h-4 text-accent" />
                          <span>Ajouter une résidence</span>
                        </Link>
                      </>
                    )}

                    {/* Liens spécifiques Agence, Société Immobilière ou Hôte Particulier */}
                    {(isAgencyOrCompany || isIndividualHost) && (
                      <>
                        <Link
                          to="/myprops"
                          onClick={() => setIsDropdownOpen(false)}
                          className="flex items-center gap-2 px-4 py-2 text-sm text-text-main hover:bg-background font-medium transition-colors"
                        >
                          <Building className="w-4 h-4 text-primary" />
                          <span>Mes Annonces</span>
                        </Link>
                        <Link
                          to="/addproperty"
                          onClick={() => setIsDropdownOpen(false)}
                          className="flex items-center gap-2 px-4 py-2 text-sm text-primary hover:bg-primary/10 font-semibold transition-colors"
                        >
                          <Plus className="w-4 h-4 text-accent" />
                          <span>Publier une annonce</span>
                        </Link>
                      </>
                    )}

                    {/* Liens spécifiques bailleur / location longue durée */}
                    {isRentalOwner && (
                      <>
                        <Link
                          to="/meslogements"
                          onClick={() => setIsDropdownOpen(false)}
                          className="flex items-center gap-2 px-4 py-2 text-sm text-text-main hover:bg-background font-medium transition-colors"
                        >
                          <House className="w-4 h-4 text-primary" />
                          <span>Mes Logements</span>
                        </Link>
                        <Link
                          to="/add-monthly-property"
                          onClick={() => setIsDropdownOpen(false)}
                          className="flex items-center gap-2 px-4 py-2 text-sm text-primary hover:bg-primary/10 font-semibold transition-colors"
                        >
                          <Plus className="w-4 h-4 text-accent" />
                          <span>Ajouter un logement</span>
                        </Link>
                        <Link
                          to="/visits"
                          onClick={() => setIsDropdownOpen(false)}
                          className="flex items-center gap-2 px-4 py-2 text-sm text-text-main hover:bg-background font-medium transition-colors"
                        >
                          <CalendarCheck className="w-4 h-4 text-primary" />
                          <span>Demandes de visites reçues</span>
                        </Link>
                      </>
                    )}

                    {/* Liens client */}
                    {role === 'client' && (
                      <>
                        <Link
                          to="/my-bookings"
                          onClick={() => setIsDropdownOpen(false)}
                          className="flex items-center gap-2 px-4 py-2 text-sm text-text-main hover:bg-background font-medium transition-colors"
                        >
                          <Bookmark className="w-4 h-4 text-primary" />
                          <span>Mes Réservations</span>
                        </Link>
                        <Link
                          to="/my-visits"
                          onClick={() => setIsDropdownOpen(false)}
                          className="flex items-center gap-2 px-4 py-2 text-sm text-text-main hover:bg-background font-medium transition-colors"
                        >
                          <CalendarCheck className="w-4 h-4 text-primary" />
                          <span>Mes Visites demandées</span>
                        </Link>
                      </>
                    )}
                    
                    {/* Lien vers les forfaits et abonnements */}
                    {monetizationEnabled && isOwner && (
                      <Link
                        to="/subscriptions"
                        onClick={() => setIsDropdownOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 text-sm text-primary hover:bg-primary/10 font-semibold transition-colors"
                      >
                        <Sparkles className="w-4 h-4 text-accent" />
                        <span>Mon Forfait & Quota</span>
                      </Link>
                    )}

                    <div className="my-1 border-t border-border-soft"></div>

                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-2 text-sm text-red-600 font-semibold hover:bg-red-50 transition-colors cursor-pointer flex items-center gap-2"
                    >
                      <DoorOpen className="w-4 h-4" />
                      <span>Déconnexion</span>
                    </button>
                  </div>
                )}
                </div>
              </div>
            )}
          </div>

          {/* BOUTON BURGER MOBILE */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 rounded-xl text-text-main hover:bg-border-soft transition-all cursor-pointer"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* MENU MOBILE */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-surface border-b border-border-soft px-4 pt-2 pb-6 space-y-2">
          <Link
            to="/"
            onClick={() => setIsMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-xl text-base font-medium text-text-main hover:bg-background"
          >
            Accueil
          </Link>

          {monetizationEnabled && (!isAuthenticated || role !== 'client') && (
            <Link
              to="/subscriptions"
              onClick={() => setIsMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-xl text-base font-medium text-text-main hover:bg-background"
            >
              Tarifs & Abonnements
            </Link>
          )}

          {isAuthenticated ? (
            <>
              {isOwner && (
                <>
                  <Link
                    to="/dashboard"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="block px-3 py-2 rounded-xl text-base font-medium text-text-main hover:bg-background"
                  >
                    Tableau de bord
                  </Link>
                  {monetizationEnabled && (
                    <Link
                      to="/subscriptions"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="block px-3 py-2 rounded-xl text-base font-medium text-primary hover:bg-primary/10"
                    >
                      Mon Forfait & Quota
                    </Link>
                  )}
                </>
              )}

              {/* Actions mobiles conditionnelles */}
              {isResidenceOwner && (
                <>
                  <Link
                    to="/myprops"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="block px-3 py-2 rounded-xl text-base font-medium text-text-main hover:bg-background"
                  >
                    Mes Résidences
                  </Link>
                  <Link
                    to="/host-bookings"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="block px-3 py-2 rounded-xl text-base font-medium text-text-main hover:bg-background"
                  >
                    Réservations reçues
                  </Link>
                  <Link
                    to="/addproperty"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="block px-3 py-2 rounded-xl text-base font-semibold text-primary bg-primary/10"
                  >
                    ＋ Publier une annonce
                  </Link>
                </>
              )}

              {role === 'admin' && (
                <Link
                  to="/admin"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center gap-2 px-3 py-2 rounded-xl text-base font-bold text-primary bg-primary/10 mb-2"
                >
                  <ShieldCheck className="w-5 h-5" />
                  <span>Panneau d'Administration</span>
                </Link>
              )}

              {isRentalOwner && (
                <>
                  <Link
                    to="/meslogements"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="block px-3 py-2 rounded-xl text-base font-medium text-text-main hover:bg-background"
                  >
                    Mes Logements
                  </Link>
                  <Link
                    to="/add-monthly-property"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="block px-3 py-2 rounded-xl text-base font-semibold text-primary bg-primary/10"
                  >
                    ＋ Ajouter un logement
                  </Link>
                  <Link
                    to="/visits"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="block px-3 py-2 rounded-xl text-base font-medium text-text-main hover:bg-background"
                  >
                    Demandes de visite
                  </Link>
                </>
              )}

              {role === 'client' && (
                <>
                  <Link
                    to="/my-bookings"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="block px-3 py-2 rounded-xl text-base font-medium text-text-main hover:bg-background"
                  >
                    Mes Réservations
                  </Link>
                  <Link
                    to="/my-visits"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="block px-3 py-2 rounded-xl text-base font-medium text-text-main hover:bg-background"
                  >
                    Mes Visites
                  </Link>
                </>
              )}

              <Link
                to="/profile"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-xl text-base font-medium text-text-main hover:bg-background"
              >
                Mon Profil
              </Link>

              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  handleLogout();
                }}
                className="w-full text-left px-3 py-2 rounded-xl text-base font-semibold text-red-600 hover:bg-red-50 cursor-pointer"
              >
                Déconnexion
              </button>
            </>
          ) : (
            <div className="pt-4 space-y-2 border-t border-border-soft">
              <Link
                to="/login"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block w-full text-center py-2.5 text-text-main font-semibold border border-border-soft rounded-xl"
              >
                Se connecter
              </Link>
              <Link
                to="/register"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block w-full text-center py-2.5 bg-primary text-white font-semibold rounded-xl"
              >
                Inscription
              </Link>
            </div>
          )}

          {/* Liens rapides Assistance & Légal dans le menu mobile */}
          <div className="pt-3 mt-2 border-t border-border-soft flex flex-wrap items-center justify-between gap-2 px-2 text-xs text-slate-500">
            <Link
              to="/comment-fonctionne"
              onClick={() => setIsMobileMenuOpen(false)}
              className="hover:text-primary font-medium"
            >
              Comment ça marche
            </Link>
            <span>·</span>
            <Link
              to="/a-propos"
              onClick={() => setIsMobileMenuOpen(false)}
              className="hover:text-primary font-medium"
            >
              À propos
            </Link>
            <span>·</span>
            <Link
              to="/terms"
              onClick={() => setIsMobileMenuOpen(false)}
              className="hover:text-primary font-medium"
            >
              Conditions
            </Link>
            <span>·</span>
            <Link
              to="/privacy"
              onClick={() => setIsMobileMenuOpen(false)}
              className="hover:text-primary font-medium"
            >
              Confidentialité
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
}