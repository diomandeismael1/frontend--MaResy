// src/utils/whatsapp.js

/**
 * Extrait le meilleur numéro de téléphone disponible sur un objet hôte / propriétaire.
 */
export function getHostPhone(host) {
  if (!host) return '';
  return (
    host.whatsapp_phone ||
    host.company_phone ||
    host.phone ||
    host.phone_number ||
    host.manager_phone ||
    ''
  ).trim();
}

/**
 * Normalise un numéro de téléphone pour l'API WhatsApp (wa.me/<digits>).
 * Gère automatiquement les numéros ivoiriens à 10 chiffres (07..., 05..., 01..., 27...)
 * en préfixant l'indicatif international 225 s'il est absent.
 */
export function formatPhoneForWhatsApp(rawPhone) {
  if (!rawPhone || typeof rawPhone !== 'string') return '';
  let digits = rawPhone.replace(/[^\d]/g, '');
  if (!digits) return '';

  // Retirer le préfixe international 00 éventuel (ex: 00225...)
  if (digits.startsWith('00')) {
    digits = digits.slice(2);
  }

  // Numéro local Côte d'Ivoire à 10 chiffres (ex: 0707070707 -> 2250707070707)
  if (digits.length === 10 && /^(01|05|07|21|25|27)/.test(digits)) {
    digits = `225${digits}`;
  } else if (digits.length === 8) {
    // Ancien format 8 chiffres éventuel
    digits = `225${digits}`;
  }

  return digits;
}

/**
 * Construit l'URL WhatsApp (`https://wa.me/...`) avec un message pré-rempli.
 */
export function buildWhatsAppUrl(rawPhone, message = '') {
  const digits = formatPhoneForWhatsApp(rawPhone);
  if (!digits) return null;
  const baseUrl = `https://wa.me/${digits}`;
  if (!message || !message.trim()) return baseUrl;
  return `${baseUrl}?text=${encodeURIComponent(message.trim())}`;
}

/**
 * Génère un message WhatsApp pré-rempli pour une annonce ou pour un contact général.
 */
export function buildPropertyWhatsAppMessage(property, hostName = '') {
  if (!property) {
    return `Bonjour${hostName ? ` ${hostName}` : ''}, j'ai consulté votre profil et vos annonces sur IMOYA et je souhaiterais avoir plus d'informations.`;
  }
  const title = property.title || 'votre annonce';
  const city = property.city || 'Abidjan';
  const quarter = property.quarter || property.locality || '';
  const locationLabel = quarter ? `${city} (${quarter})` : city;
  return `Bonjour, je vous contacte depuis IMOYA au sujet de votre annonce « ${title} » située à ${locationLabel}. Est-elle toujours disponible ?`;
}

/**
 * Retourne un libellé lisible en français pour le rôle du propriétaire / agence.
 */
export function getHostRoleLabel(host) {
  const role = host?.role || '';
  if (host?.company_name || role === 'agency') return 'Agence Immobilière';
  if (role === 'real_estate_company') return 'Société Immobilière';
  if (role === 'residence_owner') return 'Propriétaire de Résidence';
  if (role === 'rental_owner') return 'Bailleur & Propriétaire';
  if (role === 'seller') return 'Vendeur & Lotisseur';
  return 'Propriétaire Certifié IMOYA';
}

