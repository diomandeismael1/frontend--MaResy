// src/services/api.js
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api',
  withCredentials: true, // Envoi et réception automatiques des cookies HTTP-Only de session
});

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
        await api.post('/auth/refresh');
        // Le cookie access_token_cookie est renouvelé directement par le backend
        // Rejoue la requête originale avec le nouveau cookie
        return api(originalRequest);
      } catch (refreshError) {
        // En cas d'échec du rafraîchissement, la session est expirée
        window.dispatchEvent(new Event('auth:session_expired'));
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default api;