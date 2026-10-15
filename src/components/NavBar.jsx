import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logoutUser } from '../features/auth/authSlice';
import { House, Building, CircleUser, ClipboardList, Plus, DoorOpen, CalendarCheck, Bookmark, Sparkles, ShieldCheck } from 'lucide-react';

import logo from '../assets/logo.png';

export default function Navbar() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isAuthenticated, user } = useSelector((state) => state.auth);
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
    <nav className="bg-white/90 backdrop-blur-md border-b border-slate-100 sticky top-0 z-1000">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          {/* LOGO */}
          <Link to="/" className="flex items-center gap-2">
            <img src={logo} alt="Immobilia" className="h-10 w-auto object-contain" />
          </Link>

          {/* NAVIGATION DESKTOP */}
          <div className="hidden md:flex items-center gap-6 lg:gap-8">
            <Link to="/" className="text-slate-600 hover:text-rose-500 font-medium transition-colors">
              Accueil
            </Link>

            {(!isAuthenticated || role !== 'client') && (
              <Link to="/subscriptions" className="text-slate-600 hover:text-rose-500 font-medium transition-colors">
                Tarifs
              </Link>
            )}

            {isAuthenticated && (
              <>
                <Link to="/my-bookings" className="text-slate-600 hover:text-rose-500 font-medium transition-colors">
                  Mes Réservations
                </Link>
                <Link to="/my-visits" className="text-slate-600 hover:text-rose-500 font-medium transition-colors">
                  Mes Visites
                </Link>
              </>
            )}

            {/* Espace Propriétaire / Dashboard */}
            {isAuthenticated && isOwner && (
              <Link to="/dashboard" className="text-slate-600 hover:text-rose-500 font-medium transition-colors">
                Tableau de bord
              </Link>
            )}

            {/* Espace Super Admin */}
            {isAuthenticated && role === 'admin' && (
              <Link
                to="/admin"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200 text-xs font-bold transition-all shadow-xs"
              >
                <ShieldCheck className="w-4 h-4 text-rose-600" />
                <span>Administration</span>
              </Link>
            )}

            {/* BOUTON D'AJOUT CONDITIONNEL SELON LE RÔLE */}
            {isAuthenticated && isAnyHost && (
              <Link
                to="/addproperty"
                className="inline-flex items-center gap-2 bg-gradient-to-r from-rose-500 to-rose-600 hover:from-rose-600 hover:to-rose-700 text-white font-bold text-xs px-4 py-2.5 rounded-2xl shadow-md shadow-rose-200 transition-all hover:scale-[1.02] active:scale-95"
              >
                <Plus className="w-4 h-4" />
                <span>Publier une annonce</span>
              </Link>
            )}

            {/* Espace Visiteur / Auth */}
            {!isAuthenticated ? (
              <div className="flex items-center gap-4 pl-4 border-l border-slate-200">
                <Link
                  to="/login"
                  className="text-slate-700 hover:text-rose-500 font-semibold text-sm transition-colors"
                >
                  Se connecter
                </Link>
                <Link
                  to="/register"
                  className="bg-rose-500 hover:bg-rose-600 text-white font-semibold text-sm px-5 py-2.5 rounded-2xl shadow-md shadow-rose-200 transition-all active:scale-95"
                >
                  Inscription
                </Link>
              </div>
            ) : (
              /* MENU DROPDOWN PROFIL */
              <div className="relative pl-4 border-l border-slate-200">
                <button
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  className="flex items-center gap-3 p-1.5 rounded-2xl hover:bg-slate-50 transition-all focus:outline-none cursor-pointer"
                >
                  <div className="w-10 h-10 rounded-full bg-rose-100 text-rose-600 font-bold flex items-center justify-center border border-rose-200">
                    {user?.first_name ? user.first_name[0].toUpperCase() + (user.last_name ? user.last_name[0].toUpperCase() : '') : '👤'}
                  </div>
                  <div className="text-left hidden lg:block">
                    <p className="text-sm font-bold text-slate-800 leading-tight">
                      {user?.first_name} {user?.last_name}
                    </p>
                    <p className="text-xs text-slate-400 capitalize">{getRoleLabel(role)}</p>
                  </div>
                </button>

                {/* Dropdown Menu */}
                {isDropdownOpen && (
                  <div
                    className="absolute right-0 mt-3 w-60 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 animate-fade-in z-50"
                    onMouseLeave={() => setIsDropdownOpen(false)}
                  >
                    <div className="px-4 py-2.5 border-b border-slate-100">
                      <p className="text-sm font-bold text-slate-800">{user?.first_name} {user?.last_name}</p>
                      <p className="text-xs text-slate-400 truncate">{user?.email}</p>
                      <span className="mt-1 inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                        {getRoleLabel(role)}
                      </span>
                    </div>

                    <Link
                      to="/profile"
                      onClick={() => setIsDropdownOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 font-medium transition-colors"
                    >
                      <CircleUser />
                      <span>Mon Profil</span>
                    </Link>

                    {role === 'admin' && (
                      <Link
                        to="/admin"
                        onClick={() => setIsDropdownOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 text-sm text-rose-600 hover:bg-rose-50 font-bold transition-colors"
                      >
                        <ShieldCheck className="w-4 h-4" />
                        <span>Panneau Admin</span>
                      </Link>
                    )}

                    {/* Liens spécifiques propriétaire de résidence */}
                    {isResidenceOwner && (
                      <>
                        <Link
                          to="/myprops"
                          onClick={() => setIsDropdownOpen(false)}
                          className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 font-medium transition-colors"
                        >
                          <span className="mr-1"><Building /></span> Mes Résidences
                        </Link>
                        <Link
                          to="/host-bookings"
                          onClick={() => setIsDropdownOpen(false)}
                          className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 font-medium transition-colors"
                        >
                          <ClipboardList /> Réservations reçues
                        </Link>
                        <Link
                          to="/addproperty"
                          onClick={() => setIsDropdownOpen(false)}
                          className="flex items-center gap-2 px-4 py-2 text-sm text-rose-600 hover:bg-rose-50 font-semibold transition-colors"
                        >
                          <Plus /> Ajouter une résidence
                        </Link>
                      </>
                    )}

                    {/* Liens spécifiques Agence, Société Immobilière ou Hôte Particulier */}
                    {(isAgencyOrCompany || isIndividualHost) && (
                      <>
                        <Link
                          to="/myprops"
                          onClick={() => setIsDropdownOpen(false)}
                          className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 font-medium transition-colors"
                        >
                          <Building className="w-4 h-4 text-slate-500" />
                          <span>Mes Annonces</span>
                        </Link>
                        <Link
                          to="/addproperty"
                          onClick={() => setIsDropdownOpen(false)}
                          className="flex items-center gap-2 px-4 py-2 text-sm text-rose-600 hover:bg-rose-50 font-semibold transition-colors"
                        >
                          <Plus className="w-4 h-4" />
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
                          className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 font-medium transition-colors"
                        >
                          <House /> Mes Logements
                        </Link>
                        <Link
                          to="/add-monthly-property"
                          onClick={() => setIsDropdownOpen(false)}
                          className="flex items-center gap-2 px-4 py-2 text-sm text-indigo-600 hover:bg-indigo-50 font-semibold transition-colors"
                        >
                          <Plus /> Ajouter un logement
                        </Link>
                        <Link
                          to="/visits"
                          onClick={() => setIsDropdownOpen(false)}
                          className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 font-medium transition-colors"
                        >
                          <CalendarCheck />Demandes de visites reçues
                        </Link>
                      </>
                    )}

                    {/* Liens client */}
                    {role === 'client' && (
                      <>
                        <Link
                          to="/my-bookings"
                          onClick={() => setIsDropdownOpen(false)}
                          className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 font-medium transition-colors"
                        >
                        <Bookmark /> Mes Réservations
                        </Link>
                        <Link
                          to="/my-visits"
                          onClick={() => setIsDropdownOpen(false)}
                          className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 font-medium transition-colors"
                        >
                          <CalendarCheck /> Mes Visites demandées
                        </Link>
                      </>
                    )}
                    
                    {/* Lien vers les forfaits et abonnements (réservé aux propriétaires et hôtes) */}
                    {isOwner && (
                      <Link
                        to="/subscriptions"
                        onClick={() => setIsDropdownOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 text-sm text-indigo-700 hover:bg-indigo-50 font-semibold transition-colors"
                      >
                        <Sparkles className="w-4 h-4 text-indigo-600" /> Mon Forfait & Quota
                      </Link>
                    )}

                    <div className="my-1 border-t border-slate-100"></div>


                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-2 text-sm text-rose-600 font-semibold hover:bg-rose-50 transition-colors cursor-pointer"
                    >
                      <DoorOpen /> Déconnexion
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* BOUTON BURGER MOBILE */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition-all cursor-pointer"
            >
              {isMobileMenuOpen ? '✕' : '☰'}
            </button>
          </div>
        </div>
      </div>

      {/* MENU MOBILE */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-slate-200 px-4 pt-2 pb-6 space-y-2">
          <Link
            to="/"
            onClick={() => setIsMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-xl text-base font-medium text-slate-700 hover:bg-slate-50"
          >
            Accueil
          </Link>

          {(!isAuthenticated || role !== 'client') && (
            <Link
              to="/subscriptions"
              onClick={() => setIsMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-xl text-base font-medium text-slate-700 hover:bg-slate-50"
            >
              Tarifs
            </Link>
          )}

          {isAuthenticated ? (
            <>
              {isOwner && (
                <>
                  <Link
                    to="/dashboard"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="block px-3 py-2 rounded-xl text-base font-medium text-slate-700 hover:bg-slate-50"
                  >
                   Tableau de bord
                  </Link>
                  <Link
                    to="/subscriptions"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="block px-3 py-2 rounded-xl text-base font-medium text-indigo-700 hover:bg-indigo-50"
                  >
                    Mon Forfait & Quota
                  </Link>
                </>
              )}

              {/* Actions mobiles conditionnelles */}
              {isResidenceOwner && (
                <>
                  <Link
                    to="/myprops"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="block px-3 py-2 rounded-xl text-base font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Mes Résidences
                  </Link>
                  <Link
                    to="/host-bookings"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="block px-3 py-2 rounded-xl text-base font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Réservations reçues
                  </Link>
                  <Link
                    to="/addproperty"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="block px-3 py-2 rounded-xl text-base font-semibold text-rose-600 bg-rose-50"
                  >
                    ＋ Ajouter une résidence
                  </Link>
                </>
              )}

              {role === 'admin' && (
                <Link
                  to="/admin"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center gap-2 px-3 py-2 rounded-xl text-base font-bold text-rose-600 bg-rose-50 mb-2"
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
                    className="block px-3 py-2 rounded-xl text-base font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Mes Logements
                  </Link>
                  <Link
                    to="/add-monthly-property"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="block px-3 py-2 rounded-xl text-base font-semibold text-indigo-600 bg-indigo-50"
                  >
                    ＋ Ajouter un logement
                  </Link>
                  <Link
                    to="/visits"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="block px-3 py-2 rounded-xl text-base font-medium text-slate-700 hover:bg-slate-50"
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
                    className="block px-3 py-2 rounded-xl text-base font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Mes Réservations
                  </Link>
                  <Link
                    to="/my-visits"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="block px-3 py-2 rounded-xl text-base font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Mes Visites
                  </Link>
                </>
              )}


              <Link
                to="/profile"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-xl text-base font-medium text-slate-700 hover:bg-slate-50"
              >
                Mon Profil
              </Link>

              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  handleLogout();
                }}
                className="w-full text-left px-3 py-2 rounded-xl text-base font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer"
              >
                Déconnexion
              </button>
            </>
          ) : (
            <div className="pt-4 space-y-2 border-t border-slate-100">
              <Link
                to="/login"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block w-full text-center py-2.5 text-slate-700 font-semibold border border-slate-200 rounded-xl"
              >
                Se connecter
              </Link>
              <Link
                to="/register"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block w-full text-center py-2.5 bg-rose-500 text-white font-semibold rounded-xl"
              >
                Inscription
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}