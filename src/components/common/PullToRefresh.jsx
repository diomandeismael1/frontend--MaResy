// src/components/common/PullToRefresh.jsx
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RotateCw, ArrowDown, Check } from 'lucide-react';
import { FetchFavorites } from '../../features/favorites/favoriteSlice';

const PULL_THRESHOLD = 75; // pixels requis pour déclencher l'actualisation
const MAX_PULL = 110;       // distance visuelle maximale

export default function PullToRefresh({ children }) {
  const dispatch = useDispatch();
  const { isAuthenticated } = useSelector((state) => state.auth);

  const [pullDistance, setPullDistance] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const startYRef = useRef(0);
  const startXRef = useRef(0);
  const isPullingRef = useRef(false);
  const hasVibratedRef = useRef(false);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    setIsSuccess(false);

    // Haptic feedback natif sur mobile Android
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      try {
        navigator.vibrate(20);
      } catch {}
    }

    // Émission de l'événement global pour les pages actives (Home, Profile, etc.)
    window.dispatchEvent(new CustomEvent('app:refresh'));

    // Rechargement des favoris si connecté
    if (isAuthenticated) {
      dispatch(FetchFavorites());
    }

    // Délai minimum pour assurer un ressenti fluide et visuel
    await new Promise((resolve) => setTimeout(resolve, 800));

    setIsSuccess(true);
    await new Promise((resolve) => setTimeout(resolve, 350));

    setIsRefreshing(false);
    setIsSuccess(false);
    setPullDistance(0);
  }, [dispatch, isAuthenticated]);

  useEffect(() => {
    const handleTouchStart = (e) => {
      // Uniquement si on est tout en haut du scroll de la page
      const currentScroll = window.scrollY || document.documentElement.scrollTop || 0;
      if (currentScroll > 2 || isRefreshing) return;

      // Ignorer si le touch démarre sur une carte Leaflet ou une modale scrollable
      const target = e.target;
      if (
        target.closest('.leaflet-container') ||
        target.closest('[role="dialog"]') ||
        target.closest('input') ||
        target.closest('textarea')
      ) {
        return;
      }

      startYRef.current = e.touches[0].clientY;
      startXRef.current = e.touches[0].clientX;
      isPullingRef.current = true;
      hasVibratedRef.current = false;
    };

    const handleTouchMove = (e) => {
      if (!isPullingRef.current || isRefreshing) return;

      const currentScroll = window.scrollY || document.documentElement.scrollTop || 0;
      if (currentScroll > 2) {
        isPullingRef.current = false;
        setPullDistance(0);
        return;
      }

      const currentY = e.touches[0].clientY;
      const currentX = e.touches[0].clientX;
      const deltaY = currentY - startYRef.current;
      const deltaX = currentX - startXRef.current;

      // Si le geste est plutôt horizontal (ex: slider d'images), on annule
      if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 10) {
        isPullingRef.current = false;
        setPullDistance(0);
        return;
      }

      if (deltaY > 0) {
        // Courbe de résistance progressive pour un effet élastique premium
        const distance = Math.min(Math.pow(deltaY, 0.82), MAX_PULL);
        setPullDistance(distance);

        // Vibration discrète dès qu'on franchit le seuil d'activation
        if (distance >= PULL_THRESHOLD && !hasVibratedRef.current) {
          hasVibratedRef.current = true;
          if (typeof navigator !== 'undefined' && navigator.vibrate) {
            try {
              navigator.vibrate(10);
            } catch {}
          }
        }
      }
    };

    const handleTouchEnd = () => {
      if (!isPullingRef.current) return;
      isPullingRef.current = false;

      if (pullDistance >= PULL_THRESHOLD && !isRefreshing) {
        handleRefresh();
      } else {
        setPullDistance(0);
      }
    };

    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });
    window.addEventListener('touchcancel', handleTouchEnd, { passive: true });

    return () => {
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
      window.removeEventListener('touchcancel', handleTouchEnd);
    };
  }, [pullDistance, isRefreshing, handleRefresh]);

  const progress = Math.min(pullDistance / PULL_THRESHOLD, 1);
  const showIndicator = pullDistance > 8 || isRefreshing;

  return (
    <>
      {/* ── INDICATEUR DE RAFRAÎCHISSEMENT MOBILE (PULL-TO-REFRESH) ── */}
      {showIndicator && (
        <div
          className="fixed left-0 right-0 z-50 flex justify-center pointer-events-none transition-all duration-200"
          style={{
            top: isRefreshing
              ? 'calc(24px + env(safe-area-inset-top, 0px))'
              : `calc(${Math.max(12, pullDistance - 25)}px + env(safe-area-inset-top, 0px))`,
            opacity: Math.min(1, pullDistance / 25),
          }}
        >
          <div
            className={`
              w-11 h-11 rounded-full flex items-center justify-center
              shadow-2xl border backdrop-blur-md transition-all duration-200
              ${
                isSuccess
                  ? 'bg-emerald-600 border-emerald-400 text-white scale-105'
                  : 'bg-[#123C32] border-[#E5C78B]/40 text-[#E5C78B]'
              }
            `}
            style={{
              transform: `scale(${Math.min(1, 0.6 + progress * 0.4)})`,
            }}
          >
            {isSuccess ? (
              <Check className="w-5 h-5 stroke-[2.5] animate-scale-in" />
            ) : isRefreshing ? (
              <RotateCw className="w-5 h-5 animate-spin" />
            ) : (
              <ArrowDown
                className="w-5 h-5 transition-transform duration-150"
                style={{
                  transform: `rotate(${progress >= 1 ? 180 : progress * 180}deg)`,
                }}
              />
            )}
          </div>
        </div>
      )}

      {/* Contenu de l'application */}
      {children}
    </>
  );
}
