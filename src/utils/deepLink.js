// src/utils/deepLink.js
/**
 * Validation stricte des URLs de deep linking issues des notifications push.
 * Protège contre les open redirects, schémas javascript:/data:/http:, et chemins hors périmètre.
 */

export const ALLOWED_DEEP_LINK_PREFIXES = [
  '/reels',
  '/bookings',
  '/dashboard/visits',
  '/messages',
  '/notifications',
];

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
      (pathname === prefix && trimmed.startsWith(`${prefix}?`))
  );
}

/**
 * Retourne le chemin nettoyé s'il est valide, sinon '/' (accueil).
 * @param {unknown} rawUrl
 * @returns {string}
 */
export function sanitizeTargetUrl(rawUrl) {
  if (!isSafeInternalPath(rawUrl)) {
    return '/';
  }
  return rawUrl.trim();
}

