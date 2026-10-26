// src/hooks/useAndroidBackHandler.js
import { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Capacitor } from '@capacitor/core';
import { App as CapacitorApp } from '@capacitor/app';

/**
 * Toast personnalisé aux couleurs d'IMOYA :
 * Fond #123C32, bordure #E5C78B, texte #F8F6F0
 */
function showExitToast(message = "Appuyez encore une fois pour quitter l'application") {
  // Supprime un éventuel toast déjà présent
  const existingToast = document.getElementById('imoya-exit-toast');
  if (existingToast) {
    existingToast.remove();
  }

  const toast = document.createElement('div');
  toast.id = 'imoya-exit-toast';
  toast.textContent = message;

  // Styles élégants IMOYA avec micro-animation fluide
  Object.assign(toast.style, {
    position: 'fixed',
    bottom: 'calc(44px + env(safe-area-inset-bottom, 0px))',
    left: '50%',
    transform: 'translateX(-50%) translateY(20px)',
    backgroundColor: '#123C32',
    color: '#F8F6F0',
    border: '1.5px solid #E5C78B',
    borderRadius: '9999px',
    padding: '12px 24px',
    fontSize: '13px',
    fontWeight: '600',
    letterSpacing: '0.01em',
    fontFamily: '"Plus Jakarta Sans", system-ui, -apple-system, sans-serif',
    boxShadow: '0 12px 30px rgba(0, 0, 0, 0.45), 0 4px 10px rgba(18, 60, 50, 0.3)',
    zIndex: '999999',
    pointerEvents: 'none',
    opacity: '0',
    transition: 'opacity 0.25s cubic-bezier(0.16, 1, 0.3, 1), transform 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
    textAlign: 'center',
    maxWidth: '90vw',
    whiteSpace: 'nowrap',
    userSelect: 'none',
  });

  document.body.appendChild(toast);

  // Animation d'apparition
  requestAnimationFrame(() => {
    toast.style.opacity = '1';
    toast.style.transform = 'translateX(-50%) translateY(0)';
  });

  // Disparition et suppression du DOM après 2 secondes
  setTimeout(() => {
    if (toast.parentNode) {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(-50%) translateY(12px)';
      setTimeout(() => {
        if (toast.parentNode) {
          toast.remove();
        }
      }, 300);
    }
  }, 2000);
}

/**
 * Tente de fermer une modale, un drawer ou un menu flottant actuellement ouvert.
 * Renvoie true si un élément a été détecté et fermé, false sinon.
 */
function closeActiveModalOrOverlay() {
  // 1. Dispatch de l'événement clavier Échap (standardisé pour toutes les modales React)
  const escapeEvent = new KeyboardEvent('keydown', {
    key: 'Escape',
    code: 'Escape',
    keyCode: 27,
    which: 27,
    bubbles: true,
    cancelable: true,
  });
  window.dispatchEvent(escapeEvent);
  document.dispatchEvent(escapeEvent);

  // 2. Détection par sélecteurs de modales / drawers / overlays visibles
  const modalSelectors = [
    '[role="dialog"]',
    '[aria-modal="true"]',
    '.modal-open',
    '[data-modal="open"]',
    '[data-drawer="open"]',
    '.fixed.inset-0.z-50',
    '.fixed.inset-0.z-40',
    '.fixed.inset-0.z-30',
  ];

  for (const selector of modalSelectors) {
    const elements = document.querySelectorAll(selector);
    for (let i = elements.length - 1; i >= 0; i--) {
      const el = elements[i];
      const style = window.getComputedStyle(el);
      if (style.display !== 'none' && style.visibility !== 'hidden' && style.opacity !== '0') {
        // Chercher un bouton de fermeture explicite dans cet élément
        const closeBtn = el.querySelector(
          'button[aria-label*="ermer" i], button[aria-label*="lose" i], [data-modal-close], [data-close], button.close'
        );
        if (closeBtn && typeof closeBtn.click === 'function') {
          closeBtn.click();
          return true;
        }

        // Si l'élément lui-même est un backdrop cliquable
        if (el.classList.contains('fixed') && el.classList.contains('inset-0')) {
          el.click();
          return true;
        }

        return true;
      }
    }
  }

  // 3. Détection des menus mobiles ou tiroirs latéraux
  const mobileMenuCloseBtn = document.querySelector('[data-mobile-menu-close]');
  if (mobileMenuCloseBtn && typeof mobileMenuCloseBtn.click === 'function') {
    mobileMenuCloseBtn.click();
    return true;
  }

  return false;
}

/**
 * Hook personnalisé useAndroidBackHandler
 * Gère les 3 niveaux de priorité du bouton retour Android sur Capacitor :
 * 1. Fermeture des modales / menus flottants sans changer d'URL.
 * 2. Navigation arrière React Router (navigate(-1)) sur les sous-pages.
 * 3. Double-tap to Exit avec toast IMOYA sur la page d'accueil ('/').
 */
export default function useAndroidBackHandler() {
  const navigate = useNavigate();
  const location = useLocation();

  // Utilisation de refs pour éviter de recréer le listener natif à chaque transition de route
  const locationRef = useRef(location.pathname);
  locationRef.current = location.pathname;

  const navigateRef = useRef(navigate);
  navigateRef.current = navigate;

  const lastBackPressRef = useRef(0);

  useEffect(() => {
    // SÉCURITÉ MULTIPLATEFORME : Exécution UNIQUEMENT sur Android natif (Capacitor)
    if (!Capacitor.isPluginAvailable('App') || Capacitor.getPlatform() !== 'android') {
      return;
    }

    let backHandler = null;

    const setupListener = async () => {
      try {
        backHandler = await CapacitorApp.addListener('backButton', () => {
          // ── PRIORITÉ 1 : Fermeture des modales / éléments flottants ──
          const wasModalClosed = closeActiveModalOrOverlay();
          if (wasModalClosed) {
            return;
          }

          // ── PRIORITÉ 2 : Navigation arrière sur les sous-pages ──
          const currentPath = locationRef.current;
          if (currentPath && currentPath !== '/') {
            navigateRef.current(-1);
            return;
          }

          // ── PRIORITÉ 3 : Page d'accueil ('/') — Double-Tap pour quitter ──
          const now = Date.now();
          const timeSinceLastPress = now - lastBackPressRef.current;

          if (timeSinceLastPress < 2000) {
            // Second appui en moins de 2 secondes -> Fermeture propre de l'application
            CapacitorApp.exitApp();
          } else {
            // Premier appui -> Enregistrement du timestamp et affichage du toast IMOYA
            lastBackPressRef.current = now;
            showExitToast("Appuyez encore une fois pour quitter l'application");
          }
        });
      } catch (err) {
        console.warn('[useAndroidBackHandler] Erreur configuration listener backButton:', err);
      }
    };

    setupListener();

    return () => {
      if (backHandler && typeof backHandler.remove === 'function') {
        backHandler.remove();
      }
    };
  }, []);
}
