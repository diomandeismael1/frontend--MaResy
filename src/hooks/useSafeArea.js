// src/hooks/useSafeArea.js
import { useEffect } from 'react';
import { Capacitor } from '@capacitor/core';
import { StatusBar, Style } from '@capacitor/status-bar';

/**
 * Hook pour configurer et synchroniser la zone de sécurité (Safe Area)
 * et la barre de statut système sur Android.
 */
export default function useSafeArea() {
  useEffect(() => {
    if (Capacitor.isPluginAvailable('StatusBar') && Capacitor.getPlatform() === 'android') {
      const configureStatusBar = async () => {
        try {
          // Fond vert sombre officiel IMOYA
          await StatusBar.setBackgroundColor({ color: '#123C32' });
          // Style sombre = icônes claires (blanches) sur fond foncé
          await StatusBar.setStyle({ style: Style.Dark });
          // Empêche le recouvrement brutal du contenu web avec la barre d'état système
          await StatusBar.setOverlaysWebView({ overlay: false });
        } catch (error) {
          console.warn('[useSafeArea] Configuration StatusBar:', error);
        }
      };

      configureStatusBar();
    }
  }, []);
}
