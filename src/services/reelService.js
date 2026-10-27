// src/services/reelService.js
import api from './api';

/**
 * Récupère la liste paginée des vidéos Reels avec compteurs et états utilisateur
 */
export async function fetchReelsFeed(params = {}) {
  const response = await api.get('/properties/reels', { params });
  return response.data;
}

/**
 * Bascule l'état de Like sur un bien immobilier
 * POST /api/properties/:id/like -> { liked: bool, like_count: int }
 */
export async function togglePropertyLike(propertyId) {
  const response = await api.post(`/properties/${propertyId}/like`);
  return response.data;
}

/**
 * Bascule l'état de Favori sur un bien immobilier
 * POST /api/properties/:id/favorite -> { favorited: bool }
 */
export async function togglePropertyFavorite(propertyId) {
  const response = await api.post(`/properties/${propertyId}/favorite`);
  return response.data;
}

/**
 * Récupère les commentaires hiérarchiques d'un bien immobilier
 * GET /api/properties/:id/comments -> { comments: [...], total: int }
 */
export async function fetchPropertyComments(propertyId) {
  const response = await api.get(`/properties/${propertyId}/comments`);
  return response.data;
}

/**
 * Publie un nouveau commentaire ou une réponse (si parent_id est fourni)
 * POST /api/properties/:id/comments -> { comment: {...}, is_owner: bool, comment_count: int }
 */
export async function createPropertyComment(propertyId, { content, parent_id = null }) {
  const response = await api.post(`/properties/${propertyId}/comments`, {
    content,
    parent_id,
  });
  return response.data;
}

