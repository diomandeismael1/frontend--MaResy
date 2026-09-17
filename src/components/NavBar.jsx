import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logoutUser } from '../features/auth/authSlice';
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

  return (
    <nav className="bg-white/90 backdrop-blur-md border-b border-slate-100 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          
          {/* LOGO */}
          <Link to="/" className="flex items-center gap-2">
            <img src={logo} alt="MaResy Logo" className="h-10 w-auto object-contain" />
          </Link>

          {/* NAVIGATION DESKTOP */}
          <div className="hidden md:flex items-center gap-8">
            <Link to="/" className="text-slate-600 hover:text-rose-500 font-medium transition-colors">
              Accueil
            </Link>

            <Link to="/rentals" className="text-slate-600 hover:text-rose-500 font-medium transition-colors">
              Locations
            </Link>

            {/* Si l'utilisateur est un Hôte ou Admin */}
            {isAuthenticated && (role === 'host' || role === 'admin') && (
              <Link to="/dashboard" className="text-slate-600 hover:text-rose-500 font-medium transition-colors">
                Tableau de bord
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
                  className="flex items-center gap-3 p-1.5 rounded-2xl hover:bg-slate-50 transition-all focus:outline-none"
                >
                  <div className="w-10 h-10 rounded-full bg-rose-100 text-rose-600 font-bold flex items-center justify-center border border-rose-200">
                    {user?.first_name ? user.first_name[0].toUpperCase()+user.last_name[0].toUpperCase() : '👤'}
                  </div>
                  <div className="text-left hidden lg:block">
                    <p className="text-sm font-bold text-slate-800 leading-tight">
                      {user?.first_name} {user?.last_name}
                    </p>
                    <p className="text-xs text-slate-400 capitalize">{role || 'Membre'}</p>
                  </div>
                </button>

                {/* Dropdown Menu */}
                {isDropdownOpen && (
                  <div 
                    className="absolute right-0 mt-3 w-56 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 animate-fade-in"
                    onMouseLeave={() => setIsDropdownOpen(false)}
                  >
                    <div className="px-4 py-2 border-b border-slate-100 lg:hidden">
                      <p className="text-sm font-bold text-slate-800">{user?.first_name}</p>
                      <p className="text-xs text-slate-400">{user?.email}</p>
                    </div>

                    <Link
                      to="/profile"
                      onClick={() => setIsDropdownOpen(false)}
                      className="block px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 font-medium transition-colors"
                    >
                      👤 Mon Profil
                    </Link>

                    <Link
                      to="/my-visits"
                      onClick={() => setIsDropdownOpen(false)}
                      className="block px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 font-medium transition-colors"
                    >
                      🗓️ Mes Visites
                    </Link>

                    <div className="my-1 border-t border-slate-100"></div>

                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-2.5 text-sm text-rose-600 font-semibold hover:bg-rose-50 transition-colors"
                    >
                      🚪 Déconnexion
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
              className="p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition-all"
            >
              {isMobileMenuOpen ? '✕' : '☰'}
            </button>
          </div>
        </div>
      </div>

      {/* MENU MOBILE */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-slate-200 px-4 pt-2 pb-6 space-y-3">
          <Link
            to="/"
            onClick={() => setIsMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-xl text-base font-medium text-slate-700 hover:bg-slate-50"
          >
            Accueil
          </Link>
          <Link
            to="/rentals"
            onClick={() => setIsMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-xl text-base font-medium text-slate-700 hover:bg-slate-50"
          >
            Locations
          </Link>

          {isAuthenticated ? (
            <>
              <Link
                to="/profile"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-xl text-base font-medium text-slate-700 hover:bg-slate-50"
              >
                Mon Profil
              </Link>
              <Link
                to="/my-visits"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-xl text-base font-medium text-slate-700 hover:bg-slate-50"
              >
                Mes Visites
              </Link>
              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  handleLogout();
                }}
                className="w-full text-left px-3 py-2 rounded-xl text-base font-semibold text-rose-600 hover:bg-rose-50"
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