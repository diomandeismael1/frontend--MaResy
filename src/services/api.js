// src/services/api.js
import axios from 'axios';
import storageService from './storageService';

const isLocalDevHost =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

export const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  (isLocalDevHost
    ? 'http://localhost:5000/api'
    : 'https://backend-preprod-ylth.onrender.com/api');

// Base backend URL without trailing /api for static assets / uploads
export const BACKEND_URL = API_BASE_URL.replace(/\/api\/?$/, '');

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true, // Envoi et réception automatiques des cookies HTTP-Only de session
});

// File d'attente pour éviter les appels concurrents à /auth/refresh lors de requêtes parallèles
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

const isAuthBypassRoute = (url = '') =>
  url.includes('/auth/login') ||
  url.includes('/auth/register') ||
  url.includes('/auth/verify-otp') ||
  url.includes('/auth/verify-email') ||
  url.includes('/auth/refresh');

// Intercepteur requête : injecte l'en-tête Authorization depuis storageService (sauf sur /auth/refresh)
api.interceptors.request.use(
  async (config) => {
    if (config.url?.includes('/auth/refresh')) {
      return config;
    }

    const token = await storageService.getAccessToken();
    if (token && !config.headers.Authorization) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Intercepteur réponse : rafraîchissement silencieux avec file d'attente sur code 401
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !isAuthBypassRoute(originalRequest.url)
    ) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((newToken) => {
            if (newToken) {
              originalRequest.headers.Authorization = `Bearer ${newToken}`;
            }
            return api(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const refreshToken = await storageService.getRefreshToken();
        const refreshHeaders = refreshToken
          ? { Authorization: `Bearer ${refreshToken}` }
          : {};

        // Appel dédié sans passer par l'intercepteur d'access_token expiré
        const refreshRes = await axios.post(
          `${API_BASE_URL}/auth/refresh`,
          {},
          {
            withCredentials: true,
            headers: refreshHeaders,
          }
        );

        const newAccessToken =
          refreshRes.data?.access_token || refreshRes.data?.token;
        const newRefreshToken = refreshRes.data?.refresh_token;

        if (newAccessToken) {
          await storageService.setTokens({
            accessToken: newAccessToken,
            refreshToken: newRefreshToken,
          });
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        }

        if (refreshRes.data?.user) {
          await storageService.setUser(refreshRes.data.user);
        }

        processQueue(null, newAccessToken);
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);

        const status = refreshError.response?.status;
        // Déconnexion uniquement si le serveur rejette explicitement le refresh token (401, 403, 422).
        // En cas de coupure réseau temporaire (!refreshError.response), on préserve la session locale.
        if (status === 401 || status === 403 || status === 422) {
          await storageService.clearAuth();
          window.dispatchEvent(new Event('auth:session_expired'));
        }
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default api;
