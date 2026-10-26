// src/components/layout/BottomNav.jsx
import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  Home,
  Compass,
  Clapperboard,
  CalendarCheck,
  CircleUser,
  Sparkles,
} from 'lucide-react';

export default function BottomNav() {
  const location = useLocation();
  const { isAuthenticated, user } = useSelector((state) => state.auth);

  const isReelsPage = location.pathname.startsWith('/reels');

  // Liens dynamiques selon l'état de connexion
  const profilePath = isAuthenticated ? '/profile' : '/login';
  const bookingsPath = isAuthenticated ? '/my-bookings' : '/login';

  const navItems = [
    {
      id: 'home',
      label: 'Accueil',
      path: '/',
      icon: Home,
      exact: true,
    },
    {
      id: 'explore',
      label: 'Explorer',
      path: '/comment-fonctionne',
      icon: Compass,
    },
    {
      id: 'reels',
      label: 'Réels',
      path: '/reels',
      icon: Clapperboard,
      badge: 'Nouveau',
    },
    {
      id: 'bookings',
      label: 'Réservations',
      path: bookingsPath,
      icon: CalendarCheck,
    },
    {
      id: 'profile',
      label: isAuthenticated ? (user?.first_name || 'Profil') : 'Connexion',
      path: profilePath,
      icon: CircleUser,
    },
  ];

  const handleTabClick = () => {
    // Petit retour haptique sur mobile
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      try {
        navigator.vibrate(10);
      } catch {}
    }
  };

  return (
    <nav
      className={`
        md:hidden fixed bottom-0 left-0 right-0 z-40
        transition-colors duration-300 select-none
        ${
          isReelsPage
            ? 'bg-black/80 backdrop-blur-xl border-t border-white/10 text-slate-300'
            : 'bg-white/95 backdrop-blur-xl border-t border-[#E7E8E3] text-slate-500 shadow-[0_-4px_20px_rgba(0,0,0,0.04)]'
        }
      `}
      style={{
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
      }}
      aria-label="Navigation principale mobile"
    >
      <div className="flex items-center justify-around h-16 max-w-md mx-auto px-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = item.exact
            ? location.pathname === item.path
            : location.pathname.startsWith(item.path);

          return (
            <NavLink
              key={item.id}
              to={item.path}
              onClick={handleTabClick}
              className={`
                relative flex flex-col items-center justify-center flex-1 h-full py-1
                transition-all duration-200 group active:scale-95
                ${
                  isActive
                    ? isReelsPage
                      ? 'text-[#E5C78B]'
                      : 'text-[#123C32]'
                    : isReelsPage
                    ? 'text-slate-400 hover:text-white'
                    : 'text-slate-500 hover:text-slate-800'
                }
              `}
            >
              {/* Conteneur de l'icône avec badge éventuel */}
              <div className="relative flex items-center justify-center">
                <Icon
                  className={`
                    w-5 h-5 transition-transform duration-200
                    ${isActive ? 'scale-110 stroke-[2.4]' : 'stroke-[1.8] group-hover:scale-105'}
                  `}
                />

                {/* Badge visuel "Nouveau" pour l'onglet Réels */}
                {item.badge && (
                  <span className="absolute -top-1.5 -right-3 flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#E5C78B] opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-[#E5C78B]"></span>
                  </span>
                )}
              </div>

              {/* Libellé de l'onglet */}
              <span
                className={`
                  text-[10px] tracking-tight mt-1 transition-all truncate max-w-[68px]
                  ${isActive ? 'font-bold' : 'font-medium'}
                `}
              >
                {item.label}
              </span>

              {/* Indicateur doré de l'onglet actif */}
              {isActive && (
                <span
                  className="absolute bottom-1 w-1.5 h-1.5 rounded-full bg-[#E5C78B] animate-in zoom-in duration-200 shadow-sm"
                  aria-hidden="true"
                />
              )}
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
