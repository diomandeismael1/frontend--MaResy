// src/components/layout/BottomNav.jsx
import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  Home,
  Bell,
  Clapperboard,
  User,
} from 'lucide-react';
import useNotificationBadge from '../../hooks/useNotificationBadge';

export default function BottomNav() {
  const location = useLocation();
  const { isAuthenticated, user } = useSelector((state) => state.auth || {});
  const { unreadCount } = useNotificationBadge();

  // Lien dynamique Profil selon l'état de connexion
  const profilePath = isAuthenticated ? '/profile' : '/login';

  const navItems = [
    {
      id: 'home',
      label: 'Accueil',
      path: '/',
      icon: Home,
      exact: true,
    },
    {
      id: 'notifications',
      label: 'Alertes',
      path: '/notifications',
      icon: Bell,
      unreadCount,
    },
    {
      id: 'reels',
      label: 'Réels',
      path: '/reels',
      icon: Clapperboard,
      hasReelPulse: true,
    },
    {
      id: 'profile',
      label: isAuthenticated ? (user?.first_name || 'Profil') : 'Profil',
      path: profilePath,
      icon: User,
      matchPaths: ['/profile', '/profil', '/login'],
    },
  ];

  const handleTabClick = () => {
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      try {
        navigator.vibrate(10);
      } catch {}
    }
  };

  return (
    <div
      className="md:hidden fixed bottom-4 inset-x-0 z-40 px-4 pointer-events-none select-none"
      style={{
        paddingBottom: 'calc(0.5rem + env(safe-area-inset-bottom, 0px))',
      }}
    >
      <nav
        aria-label="Navigation principale mobile IMOYA"
        className="pointer-events-auto max-w-md mx-auto rounded-[28px] bg-[#123C32]/95 backdrop-blur-xl border border-[#28665A]/80 shadow-[0_12px_30px_rgba(18,60,50,0.35)] px-2 py-1.5"
      >
        <div className="flex items-center justify-around h-14">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = item.exact
              ? location.pathname === item.path
              : item.matchPaths
              ? item.matchPaths.some((p) => location.pathname.startsWith(p))
              : location.pathname.startsWith(item.path);

            const formattedBadge =
              item.unreadCount > 99 ? '99+' : item.unreadCount;

            return (
              <NavLink
                key={item.id}
                to={item.path}
                onClick={handleTabClick}
                className={`
                  relative flex flex-col items-center justify-center flex-1 h-full py-1 rounded-2xl
                  transition-all duration-200 group active:scale-95
                  ${
                    isActive
                      ? 'text-[#E5C78B] scale-105'
                      : 'text-slate-300/80 hover:text-white'
                  }
                `}
              >
                {/* Conteneur de l'icône avec badges */}
                <div className="relative flex items-center justify-center">
                  <Icon
                    className={`
                      w-5 h-5 transition-transform duration-200
                      ${
                        isActive
                          ? 'stroke-[2.4] drop-shadow-[0_0_6px_rgba(229,199,139,0.4)]'
                          : 'stroke-[1.9] group-hover:scale-105'
                      }
                    `}
                  />

                  {/* Badge dynamique de notifications non lues */}
                  {item.id === 'notifications' && item.unreadCount > 0 && (
                    <span
                      className="absolute -top-2 -right-3 min-w-[18px] h-[18px] px-1 rounded-full bg-[#E5C78B] text-[#123C32] text-[10px] font-extrabold flex items-center justify-center leading-none ring-2 ring-[#123C32] shadow-md animate-pulse"
                      aria-label={`${item.unreadCount} notifications non lues`}
                    >
                      {formattedBadge}
                    </span>
                  )}

                  {/* Pastille lumineuse animée distinctive sur l'onglet Réels */}
                  {item.hasReelPulse && (
                    <span className="absolute -top-1 -right-2.5 flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#E5C78B] opacity-75" />
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-[#E5C78B]" />
                    </span>
                  )}
                </div>

                {/* Libellé de l'onglet */}
                <span
                  className={`
                    text-[10px] tracking-tight mt-1 transition-all truncate max-w-[72px]
                    ${isActive ? 'font-extrabold text-[#E5C78B]' : 'font-medium'}
                  `}
                >
                  {item.label}
                </span>

                {/* Point lumineux centré sous l'icône active */}
                {isActive && (
                  <span
                    className="absolute -bottom-0.5 w-1.5 h-1.5 rounded-full bg-[#E5C78B] shadow-[0_0_8px_#E5C78B] animate-in zoom-in duration-200"
                    aria-hidden="true"
                  />
                )}
              </NavLink>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
