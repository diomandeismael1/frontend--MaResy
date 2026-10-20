// src/services/api.js
import axios from 'axios';

export const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  'https://backend-preprod-ylth.onrender.com/api';

// Base backend URL without trailing /api for static assets / uploads
export const BACKEND_URL = API_BASE_URL.replace(/\/api\/?$/, '');

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true, // Envoi et réception automatiques des cookies HTTP-Only de session
});

// Intercepteur requête : injecte l'en-tête Authorization en fallback si token dans localStorage
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token && !config.headers.Authorization) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Intercepteur réponse : gère le rafraîchissement transparent du token sur code 401
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Si erreur 401 et qu'il ne s'agit pas déjà d'une tentative de login, register ou refresh
    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !originalRequest.url?.includes('/auth/login') &&
      !originalRequest.url?.includes('/auth/register') &&
      !originalRequest.url?.includes('/auth/refresh')
    ) {
      originalRequest._retry = true;

      try {
        // Tente de rafraîchir le token d'accès via le cookie refresh_token_cookie
        const refreshRes = await api.post('/auth/refresh');
        if (refreshRes.data?.token) {
          localStorage.setItem('token', refreshRes.data.token);
          originalRequest.headers.Authorization = `Bearer ${refreshRes.data.token}`;
        }
        // Rejoue la requête originale avec le nouveau cookie et en-tête
        return api(originalRequest);
      } catch (refreshError) {
        // En cas d'échec du rafraîchissement, la session est expirée
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.dispatchEvent(new Event('auth:session_expired'));
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default api;