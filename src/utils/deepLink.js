// src/utils/deepLink.js
/**
 * Validation stricte des URLs de deep linking issues des notifications push.
 * Protège contre les open redirects, schémas javascript:/data:/http:, et chemins hors périmètre.
 */

export const ALLOWED_DEEP_LINK_PREFIXES = [
  '/reels',
  '/properties',
  '/rentals',
  '/hosts',
  '/bookings',
  '/dashboard/visits',
  '/visits',
  '/my-visits',
  '/my-bookings',
  '/host-bookings',
  '/dashboard',
  '/messages',
  '/notifications',
];

/**
 * Convertit une ancienne URL de notification de commentaire pointant vers /reels
 * (ex: /reels?propertyId=123&openComments=true&commentId=45)
 * vers la page de détail du bien directement dans la section commentaires :
 * /properties/123?commentId=45#comments
 *
 * @param {string} rawUrl
 * @param {object|null} notif
 * @returns {string}
 */
export function normalizeCommentNotificationUrl(rawUrl, notif = null) {
  if (typeof rawUrl !== 'string') return '/';
  const trimmed = rawUrl.trim();
  if (!trimmed) return '/';

  // Si l'URL pointe vers /reels avec un identifiant de propriété (cas des anciennes notifications en base)
  if (trimmed.startsWith('/reels?') || notif?.type === 'COMMENT_REPLY' || notif?.type === 'NEW_COMMENT') {
    const queryIndex = trimmed.indexOf('?');
    if (trimmed.startsWith('/reels') && queryIndex !== -1) {
      const hashIndex = trimmed.indexOf('#', queryIndex);
      const queryStr =
        hashIndex !== -1
          ? trimmed.slice(queryIndex + 1, hashIndex)
          : trimmed.slice(queryIndex + 1);
      const params = new URLSearchParams(queryStr);
      const propertyId = params.get('propertyId') || params.get('property_id');
      const commentId =
        params.get('commentId') ||
        params.get('comment_id') ||
        (notif?.entity_id ? String(notif.entity_id) : '');

      if (propertyId) {
        const commentQuery = commentId
          ? `?commentId=${encodeURIComponent(commentId)}`
          : '';
        return `/properties/${encodeURIComponent(propertyId)}${commentQuery}#comments`;
      }
    }
  }

  return trimmed;
}

/**
 * Vérifie qu'une cible est un chemin interne sûr et autorisé par la liste blanche.
 * @param {unknown} rawUrl
 * @returns {boolean}
 */
export function isSafeInternalPath(rawUrl) {
  if (typeof rawUrl !== 'string') return false;
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;

  // Doit commencer par un seul '/' (pas '//' ni '/\')
  if (!trimmed.startsWith('/') || trimmed.startsWith('//') || trimmed.startsWith('/\\')) {
    return false;
  }

  // Aucun caractère de contrôle ni antislash
  if (/[\u0000-\u001F\u007F\\]/.test(trimmed)) {
    return false;
  }

  // Séparer le pathname des query/hash
  const [pathname] = trimmed.split(/[?#]/, 1);

  // Interdire tout schéma déguisé (ex: /javascript:...) ou traversée de chemin '..'
  if (pathname.includes(':') || pathname.split('/').some((seg) => seg === '..')) {
    return false;
  }

  // Vérifier l'appartenance à la liste blanche avec respect des frontières de segment
  return ALLOWED_DEEP_LINK_PREFIXES.some(
    (prefix) =>
      pathname === prefix ||
      pathname.startsWith(`${prefix}/`) ||
      (pathname === prefix && (trimmed.startsWith(`${prefix}?`) || trimmed.startsWith(`${prefix}#`)))
  );
}

/**
 * Retourne le chemin nettoyé s'il est valide (avec conversion automatique des notifications
 * de commentaires vers la page de détail du bien), sinon '/' (accueil).
 * @param {unknown} rawUrl
 * @param {object|null} notif
 * @returns {string}
 */
export function sanitizeTargetUrl(rawUrl, notif = null) {
  // Détection de repli intelligent si l'URL est absente ou vide mais qu'on a le type & l'id d'entité
  const fallbackForNotif = () => {
    if (!notif?.entity_id) return '/';
    if (notif.type === 'VISIT_REQUEST') {
      return `/dashboard/visits/${encodeURIComponent(notif.entity_id)}`;
    }
    if (notif.type === 'BOOKING_UPDATE') {
      return `/bookings/${encodeURIComponent(notif.entity_id)}`;
    }
    return '/';
  };

  if (typeof rawUrl !== 'string') {
    return fallbackForNotif();
  }

  const normalized = normalizeCommentNotificationUrl(rawUrl, notif);
  if (!normalized || normalized === '/') {
    const fallback = fallbackForNotif();
    if (fallback !== '/') return fallback;
  }

  if (!isSafeInternalPath(normalized)) {
    const fallback = fallbackForNotif();
    return fallback;
  }

  return normalized;
}
