// src/services/storageService.js
import { Capacitor } from '@capacitor/core';
import { Preferences } from '@capacitor/preferences';

export const STORAGE_KEYS = {
  ACCESS_TOKEN: 'access_token',
  LEGACY_TOKEN: 'token',
  REFRESH_TOKEN: 'refresh_token',
  USER: 'user',
};

// Cache mémoire rapide synchronisé avec @capacitor/preferences (Mobile) et localStorage (Web)
const memoryCache = {
  [STORAGE_KEYS.ACCESS_TOKEN]: null,
  [STORAGE_KEYS.REFRESH_TOKEN]: null,
  [STORAGE_KEYS.USER]: null,
  hydrated: false,
};

const isNativePlatform = () => {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
};

const safeLocalGet = (key) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};

const safeLocalSet = (key, value) => {
  try {
    if (value === null || value === undefined) {
      localStorage.removeItem(key);
    } else {
      localStorage.setItem(key, value);
    }
  } catch {
    // Ignore QuotaExceededError / private mode restrictions
  }
};

const safeLocalRemove = (key) => {
  try {
    localStorage.removeItem(key);
  } catch {
    // Ignore storage errors
  }
};

// Initialisation synchrone initiale depuis localStorage (utile pour le premier rendu React)
(() => {
  const initialAccess =
    safeLocalGet(STORAGE_KEYS.ACCESS_TOKEN) || safeLocalGet(STORAGE_KEYS.LEGACY_TOKEN);
  const initialRefresh = safeLocalGet(STORAGE_KEYS.REFRESH_TOKEN);
  const initialUserRaw = safeLocalGet(STORAGE_KEYS.USER);

  memoryCache[STORAGE_KEYS.ACCESS_TOKEN] = initialAccess || null;
  memoryCache[STORAGE_KEYS.REFRESH_TOKEN] = initialRefresh || null;
  if (initialUserRaw) {
    try {
      memoryCache[STORAGE_KEYS.USER] = JSON.parse(initialUserRaw);
    } catch {
      memoryCache[STORAGE_KEYS.USER] = null;
    }
  }
})();

export const storageService = {
  isNative: isNativePlatform,

  /**
   * Enregistre une valeur brute (string) dans le stockage natif (@capacitor/preferences) et/ou localStorage.
   */
  async setItem(key, value) {
    const strValue = value === null || value === undefined ? null : String(value);
    safeLocalSet(key, strValue);

    if (isNativePlatform()) {
      try {
        if (strValue === null) {
          await Preferences.remove({ key });
        } else {
          await Preferences.set({ key, value: strValue });
        }
      } catch (err) {
        console.warn(`[storageService] Erreur Preferences.set(${key}):`, err);
      }
    }
  },

  /**
   * Lit une valeur brute (string) depuis @capacitor/preferences (sur mobile) ou localStorage (sur web).
   */
  async getItem(key) {
    if (isNativePlatform()) {
      try {
        const { value } = await Preferences.get({ key });
        if (value !== null && value !== undefined) {
          safeLocalSet(key, value);
          return value;
        }
      } catch (err) {
        console.warn(`[storageService] Erreur Preferences.get(${key}):`, err);
      }
    }
    return safeLocalGet(key);
  },

  /**
   * Supprime une entrée du stockage natif et de localStorage.
   */
  async removeItem(key) {
    safeLocalRemove(key);
    if (isNativePlatform()) {
      try {
        await Preferences.remove({ key });
      } catch (err) {
        console.warn(`[storageService] Erreur Preferences.remove(${key}):`, err);
      }
    }
  },

  /**
   * Hydrate le cache mémoire depuis le stockage natif @capacitor/preferences au démarrage de l'application.
   * Garantit sur Android que même si le WebView a purgé localStorage en arrière-plan,
   * les tokens persistés dans SharedPreferences restaurent la session de manière transparente.
   */
  async hydrate() {
    try {
      const accessToken =
        (await this.getItem(STORAGE_KEYS.ACCESS_TOKEN)) ||
        (await this.getItem(STORAGE_KEYS.LEGACY_TOKEN));
      const refreshToken = await this.getItem(STORAGE_KEYS.REFRESH_TOKEN);
      const userRaw = await this.getItem(STORAGE_KEYS.USER);

      if (accessToken) {
        memoryCache[STORAGE_KEYS.ACCESS_TOKEN] = accessToken;
        safeLocalSet(STORAGE_KEYS.ACCESS_TOKEN, accessToken);
        safeLocalSet(STORAGE_KEYS.LEGACY_TOKEN, accessToken);
      } else {
        memoryCache[STORAGE_KEYS.ACCESS_TOKEN] = null;
      }

      if (refreshToken) {
        memoryCache[STORAGE_KEYS.REFRESH_TOKEN] = refreshToken;
        safeLocalSet(STORAGE_KEYS.REFRESH_TOKEN, refreshToken);
      } else {
        memoryCache[STORAGE_KEYS.REFRESH_TOKEN] = null;
      }

      if (userRaw) {
        try {
          memoryCache[STORAGE_KEYS.USER] = JSON.parse(userRaw);
          safeLocalSet(STORAGE_KEYS.USER, userRaw);
        } catch {
          memoryCache[STORAGE_KEYS.USER] = null;
        }
      } else {
        memoryCache[STORAGE_KEYS.USER] = null;
      }
    } finally {
      memoryCache.hydrated = true;
    }

    return {
      accessToken: memoryCache[STORAGE_KEYS.ACCESS_TOKEN],
      refreshToken: memoryCache[STORAGE_KEYS.REFRESH_TOKEN],
      user: memoryCache[STORAGE_KEYS.USER],
    };
  },

  /**
   * Sauvegarde les tokens d'authentification (Access Token + Refresh Token).
   */
  async setTokens({ accessToken, refreshToken } = {}) {
    if (accessToken !== undefined) {
      memoryCache[STORAGE_KEYS.ACCESS_TOKEN] = accessToken || null;
      await this.setItem(STORAGE_KEYS.ACCESS_TOKEN, accessToken);
      await this.setItem(STORAGE_KEYS.LEGACY_TOKEN, accessToken);
    }
    if (refreshToken !== undefined && refreshToken !== null) {
      memoryCache[STORAGE_KEYS.REFRESH_TOKEN] = refreshToken;
      await this.setItem(STORAGE_KEYS.REFRESH_TOKEN, refreshToken);
    }
  },

  /**
   * Accès synchrone rapide à l'Access Token (pour les intercepteurs ou l'état initial).
   */
  getAccessTokenSync() {
    return (
      memoryCache[STORAGE_KEYS.ACCESS_TOKEN] ||
      safeLocalGet(STORAGE_KEYS.ACCESS_TOKEN) ||
      safeLocalGet(STORAGE_KEYS.LEGACY_TOKEN)
    );
  },

  /**
   * Accès asynchrone résilient à l'Access Token (interroge @capacitor/preferences si nécessaire).
   */
  async getAccessToken() {
    const syncToken = this.getAccessTokenSync();
    if (syncToken) return syncToken;

    const nativeToken =
      (await this.getItem(STORAGE_KEYS.ACCESS_TOKEN)) ||
      (await this.getItem(STORAGE_KEYS.LEGACY_TOKEN));
    if (nativeToken) {
      memoryCache[STORAGE_KEYS.ACCESS_TOKEN] = nativeToken;
    }
    return nativeToken;
  },

  /**
   * Accès synchrone au Refresh Token.
   */
  getRefreshTokenSync() {
    return memoryCache[STORAGE_KEYS.REFRESH_TOKEN] || safeLocalGet(STORAGE_KEYS.REFRESH_TOKEN);
  },

  /**
   * Accès asynchrone résilient au Refresh Token (interroge @capacitor/preferences sur Android).
   */
  async getRefreshToken() {
    const syncRefresh = this.getRefreshTokenSync();
    if (syncRefresh) return syncRefresh;

    const nativeRefresh = await this.getItem(STORAGE_KEYS.REFRESH_TOKEN);
    if (nativeRefresh) {
      memoryCache[STORAGE_KEYS.REFRESH_TOKEN] = nativeRefresh;
    }
    return nativeRefresh;
  },

  /**
   * Sauvegarde le profil utilisateur sérialisé.
   */
  async setUser(user) {
    if (!user) {
      memoryCache[STORAGE_KEYS.USER] = null;
      await this.removeItem(STORAGE_KEYS.USER);
      return;
    }
    memoryCache[STORAGE_KEYS.USER] = user;
    await this.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
  },

  /**
   * Accès synchrone au profil utilisateur en cache.
   */
  getUserSync() {
    if (memoryCache[STORAGE_KEYS.USER]) {
      return memoryCache[STORAGE_KEYS.USER];
    }
    const raw = safeLocalGet(STORAGE_KEYS.USER);
    if (!raw) return null;
    try {
      const parsed = JSON.parse(raw);
      memoryCache[STORAGE_KEYS.USER] = parsed;
      return parsed;
    } catch {
      return null;
    }
  },

  /**
   * Accès asynchrone résilient au profil utilisateur.
   */
  async getUser() {
    const syncUser = this.getUserSync();
    if (syncUser) return syncUser;

    const raw = await this.getItem(STORAGE_KEYS.USER);
    if (!raw) return null;
    try {
      const parsed = JSON.parse(raw);
      memoryCache[STORAGE_KEYS.USER] = parsed;
      return parsed;
    } catch {
      return null;
    }
  },

  /**
   * Purge intégrale de la session (Access Token, Refresh Token, Profil Utilisateur)
   * sur @capacitor/preferences, localStorage et le cache mémoire.
   */
  async clearAuth() {
    memoryCache[STORAGE_KEYS.ACCESS_TOKEN] = null;
    memoryCache[STORAGE_KEYS.REFRESH_TOKEN] = null;
    memoryCache[STORAGE_KEYS.USER] = null;

    await Promise.all([
      this.removeItem(STORAGE_KEYS.ACCESS_TOKEN),
      this.removeItem(STORAGE_KEYS.LEGACY_TOKEN),
      this.removeItem(STORAGE_KEYS.REFRESH_TOKEN),
      this.removeItem(STORAGE_KEYS.USER),
    ]);
  },
};

export default storageService;

