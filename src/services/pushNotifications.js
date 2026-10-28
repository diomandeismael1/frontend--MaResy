// src/services/pushNotifications.js
import { Capacitor } from '@capacitor/core';
import { PushNotifications } from '@capacitor/push-notifications';
import api from './api';

const DEVICE_TOKEN_STORAGE_KEY = 'imoya_fcm_device_token';

export function isAndroidNative() {
  try {
    return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
  } catch {
    return false;
  }
}

export function getStoredDeviceToken() {
  try {
    return localStorage.getItem(DEVICE_TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredDeviceToken(token) {
  try {
    if (token) {
      localStorage.setItem(DEVICE_TOKEN_STORAGE_KEY, token);
    } else {
      localStorage.removeItem(DEVICE_TOKEN_STORAGE_KEY);
    }
  } catch {
    // Stockage local indisponible
  }
}

/**
 * Enregistre ou met à jour le jeton FCM auprès du backend Flask
 */
export async function registerDeviceTokenOnServer(token, platform = 'android') {
  if (!token) return null;
  const res = await api.post('/user/fcm-token', { token, platform });
  setStoredDeviceToken(token);
  return res.data;
}

/**
 * Désinscrit l'appareil courant côté serveur (avant invalidation de session au logout)
 * et nettoie les écouteurs Capacitor. Ne lève jamais d'erreur bloquante.
 */
export async function unregisterDevice() {
  const token = getStoredDeviceToken();

  if (token) {
    try {
      await api.delete('/user/fcm-token', { data: { token } });
    } catch (err) {
      console.warn('[Push] Échec suppression jeton FCM au logout (ignoré):', err?.message || err);
    } finally {
      setStoredDeviceToken(null);
    }
  }

  if (isAndroidNative()) {
    try {
      await PushNotifications.removeAllListeners();
    } catch (err) {
      console.warn('[Push] removeAllListeners ignoré:', err?.message || err);
    }
  }
}

