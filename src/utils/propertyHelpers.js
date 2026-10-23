import { BACKEND_URL } from '../services/api';

/**
 * propertyHelpers.js
 * Utilitaires unifiés et fonctions métier pour l'affichage et le traitement
 * de toutes les catégories de biens immobiliers (résidences meublées, locations longue durée,
 * ventes de maisons, ventes et locations de terrains).
 */

/**
 * Normalise le type de bien immobilier vers l'identifiant canonique
 * @param {string|object} propertyOrType
 * @returns {string} 'residence' | 'rental' | 'sale_house' | 'sale_land' | 'rent_land'
 */
export function normalizeListingType(propertyOrType) {
  const raw =
    typeof propertyOrType === 'string'
      ? propertyOrType
      : propertyOrType?.listing_type || propertyOrType?.type;

  switch (raw) {
    case 'residence':
    case 'residences':
      return 'residence';
    case 'rental':
    case 'rentals':
      return 'rental';
    case 'sale_house':
      return 'sale_house';
    case 'sale_land':
      return 'sale_land';
    case 'rent_land':
      return 'rent_land';
    default:
      return raw || 'residence';
  }
}

/**
 * Retourne le montant numérique pertinent selon la catégorie du bien :
 * - Tarif par nuitée pour une résidence meublée
 * - Loyer mensuel pour une location longue durée ou terrain loué
 * - Prix de vente total pour les ventes (maisons, terrains)
 *
 * @param {object} property
 * @returns {number}
 */
export function getPropertyPrice(property) {
  if (!property) return 0;

  // 1. Priorité au champ consolidé `price` si renseigné et non nul
  if (property.price != null && property.price !== '') {
    const num = Number(property.price);
    if (!isNaN(num) && num > 0) return num;
  }

  // 2. Si price est nul/zéro, fallback sur les colonnes spécialisées
  const type = normalizeListingType(property);

  if (type === 'residence' && property.price_per_night != null) {
    const ppn = Number(property.price_per_night);
    if (!isNaN(ppn)) return ppn;
  }

  if (type === 'rental' || type === 'rent_land') {
    const rent =
      property.monthly_rent ??
      property.financials?.monthly_rent ??
      property.price_per_month;
    if (rent != null) {
      const numRent = Number(rent);
      if (!isNaN(numRent)) return numRent;
    }
  }

  // 3. Fallback générique
  const fallback =
    property.price ??
    property.monthly_rent ??
    property.price_per_night ??
    property.financials?.monthly_rent ??
    0;

  return Number(fallback) || 0;
}

/**
 * Retourne le libellé d'unité tarifaire adapté au type de contrat :
 * - "FCFA / nuit" pour les résidences
 * - "FCFA / mois" (ou "FCFA / an") pour les locations
 * - "FCFA" pour les ventes
 *
 * @param {object} property
 * @returns {string}
 */
export function getPriceLabel(property) {
  if (!property) return 'FCFA';
  const type = normalizeListingType(property);

  switch (type) {
    case 'residence':
      return 'FCFA / nuit';
    case 'rental':
      return 'FCFA / mois';
    case 'rent_land':
      return property.rent_period === 'yearly' ? 'FCFA / an' : 'FCFA / mois';
    case 'sale_house':
    case 'sale_land':
      return 'FCFA';
    default:
      return 'FCFA';
  }
}

/**
 * Formate un prix avec séparateur de milliers et son libellé
 * @param {object} property
 * @returns {{ amount: number, formattedAmount: string, label: string, full: string }}
 */
export function formatPropertyPrice(property) {
  const price = getPropertyPrice(property);
  const label = getPriceLabel(property);
  const formattedAmount =
    price > 0 ? Number(price).toLocaleString('fr-FR') : 'N/C';

  return {
    amount: price,
    formattedAmount,
    label,
    full: `${formattedAmount} ${label}`,
  };
}

/**
 * Retourne un objet unifié regroupant les caractéristiques clés du bien :
 * { surface, rooms, bedrooms, bathrooms, maxGuests, isServiced, titleDeed, isLand, hasGarage, staggeredPayment }
 *
 * @param {object} property
 * @returns {object}
 */
export function getPropertySpecs(property) {
  if (!property) {
    return {
      surface: null,
      rooms: null,
      bedrooms: null,
      bathrooms: null,
      maxGuests: null,
      isServiced: false,
      titleDeed: null,
      isLand: false,
      hasGarage: false,
      staggeredPayment: false,
    };
  }

  const type = normalizeListingType(property);
  const isLand = type === 'sale_land' || type === 'rent_land';

  const surface =
    property.surface_area != null
      ? Number(property.surface_area)
      : property.land_surface_area != null
      ? Number(property.land_surface_area)
      : property.total_area != null
      ? Number(property.total_area)
      : null;

  const bedrooms =
    property.bedrooms != null ? Number(property.bedrooms) : null;

  const bathrooms =
    property.bathrooms != null ? Number(property.bathrooms) : null;

  const maxGuests =
    property.max_guests != null ? Number(property.max_guests) : null;

  // Extraction du total de pièces
  let rooms = null;
  if (!isLand) {
    if (property.num_rooms != null) {
      rooms = Number(property.num_rooms);
    } else if (property.rooms != null) {
      rooms = Number(property.rooms);
    } else if (bedrooms != null) {
      const livingRooms = Number(property.living_rooms || 0);
      rooms = bedrooms + (livingRooms > 0 ? livingRooms : 1);
    }
  }

  const isServiced = Boolean(
    property.is_serviced ||
      (property.serviced_water && property.serviced_electricity)
  );

  const titleDeed =
    property.title_deed_type || property.title_deed || null;

  const hasGarage = Boolean(property.has_garage);
  const staggeredPayment = Boolean(property.staggered_payment);

  return {
    surface,
    rooms,
    bedrooms,
    bathrooms,
    maxGuests,
    isServiced,
    titleDeed,
    isLand,
    hasGarage,
    staggeredPayment,
  };
}

/**
 * Configuration complète de badge (libellé, icône, couleurs Tailwind)
 * selon le type de bien.
 *
 * @param {string|object} listingTypeOrProperty
 * @returns {object}
 */
export function getListingBadge(listingTypeOrProperty) {
  const type = normalizeListingType(listingTypeOrProperty);

  switch (type) {
    case 'sale_land':
      return {
        type: 'sale_land',
        label: 'Terrain en Vente',
        shortLabel: 'Parcelle',
        iconName: 'LandPlot',
        emoji: '🏞️',
        color: 'amber',
        bgClass: 'bg-amber-600/90',
        badgeClass: 'bg-amber-50 text-amber-700 border border-amber-200/80',
        btnClass: 'bg-amber-600 hover:bg-amber-700 shadow-amber-200',
        btnText: 'Voir le terrain',
        cardBorder: 'hover:shadow-amber-100/50 hover:border-amber-200',
      };
    case 'rent_land':
      return {
        type: 'rent_land',
        label: 'Terrain en Location',
        shortLabel: 'Bail foncier',
        iconName: 'Tractor',
        emoji: '🚜',
        color: 'indigo',
        bgClass: 'bg-indigo-600/90',
        badgeClass: 'bg-indigo-50 text-indigo-700 border border-indigo-200/80',
        btnClass: 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-200',
        btnText: 'Voir l’offre',
        cardBorder: 'hover:shadow-indigo-100/50 hover:border-indigo-200',
      };
    case 'sale_house':
      return {
        type: 'sale_house',
        label: 'Maison en Vente',
        shortLabel: 'Achat',
        iconName: 'Home',
        emoji: '🏡',
        color: 'emerald',
        bgClass: 'bg-emerald-600/90',
        badgeClass: 'bg-emerald-50 text-emerald-700 border border-emerald-200/80',
        btnClass: 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-200',
        btnText: 'Voir la maison',
        cardBorder: 'hover:shadow-emerald-100/50 hover:border-emerald-200',
      };
    case 'rental':
      return {
        type: 'rental',
        label: 'Location mensuelle',
        shortLabel: 'Longue durée',
        iconName: 'House',
        emoji: '🏢',
        color: 'blue',
        bgClass: 'bg-blue-600/90',
        badgeClass: 'bg-blue-50 text-blue-700 border border-blue-200/80',
        btnClass: 'bg-blue-600 hover:bg-blue-700 shadow-blue-200',
        btnText: 'Voir le logement',
        cardBorder: 'hover:shadow-blue-100/50 hover:border-blue-200',
      };
    case 'residence':
    default:
      return {
        type: 'residence',
        label: 'Résidence meublée',
        shortLabel: 'Courte durée',
        iconName: 'Sparkles',
        emoji: '✨',
        color: 'emerald',
        bgClass: 'bg-[#123C32]/95',
        badgeClass: 'bg-[#123C32]/10 text-[#123C32] border border-[#123C32]/25',
        btnClass: 'bg-[#123C32] hover:bg-[#28665A] shadow-sm',
        btnText: 'Réserver',
        cardBorder: 'hover:shadow-emerald-950/10 hover:border-[#28665A]/40',
      };
  }
}

// Alias pour compatibilité
export const getListingTypeBadge = getListingBadge;

/**
 * Photos de couverture professionnelles par défaut selon le type d'annonce
 */
export const DEFAULT_PROPERTY_IMAGES = {
  residence:
    'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1200&q=80',
  rental:
    'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=80',
  sale_house:
    'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80',
  sale_land:
    'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80',
  rent_land:
    'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80',
};

/**
 * Normalise une URL d'image vers une URL absolue accessible depuis le frontend
 * @param {string} rawUrl
 * @param {string} fallbackType
 * @returns {string}
 */
export function formatImageUrl(rawUrl, fallbackType = 'residence') {
  if (!rawUrl || typeof rawUrl !== 'string' || !rawUrl.trim()) {
    return DEFAULT_PROPERTY_IMAGES[fallbackType] || DEFAULT_PROPERTY_IMAGES.residence;
  }
  const clean = rawUrl.trim();
  if (
    clean.startsWith('http://') ||
    clean.startsWith('https://') ||
    clean.startsWith('blob:') ||
    clean.startsWith('data:')
  ) {
    return clean;
  }
  return `${BACKEND_URL}${clean.startsWith('/') ? '' : '/'}${clean}`;
}

/**
 * Retourne l'URL de l'image de couverture principale d'un bien
 * avec fallback élégant garanti s'il n'y a pas de photo uploadée
 * @param {object} property
 * @returns {string}
 */
export function getPropertyCoverImage(property) {
  if (!property) return DEFAULT_PROPERTY_IMAGES.residence;

  const type = normalizeListingType(property);
  const fallback = DEFAULT_PROPERTY_IMAGES[type] || DEFAULT_PROPERTY_IMAGES.residence;

  const images = property.images || property.photos || property.rental_property_images || [];
  if (!Array.isArray(images) || images.length === 0) {
    return fallback;
  }

  const primaryObj =
    images.find((img) => typeof img === 'object' && (img?.is_primary === true || img?.is_primary === 1 || img?.is_primary === 'true')) ||
    images[0];

  const rawUrl =
    typeof primaryObj === 'string'
      ? primaryObj
      : primaryObj?.url || primaryObj?.image_url || primaryObj?.path;

  return formatImageUrl(rawUrl, type);
}

/**
 * Retourne la liste complète des images formatées pour la galerie photo
 * @param {object} property
 * @returns {string[]}
 */
export function getPropertyImages(property) {
  if (!property) return [DEFAULT_PROPERTY_IMAGES.residence];

  const type = normalizeListingType(property);
  const fallback = DEFAULT_PROPERTY_IMAGES[type] || DEFAULT_PROPERTY_IMAGES.residence;

  const images = property.images || property.photos || property.rental_property_images || [];
  if (!Array.isArray(images) || images.length === 0) {
    return [fallback];
  }

  const urls = images
    .map((img) => {
      const raw =
        typeof img === 'string' ? img : img?.url || img?.image_url || img?.path;
      return formatImageUrl(raw, type);
    })
    .filter(Boolean);

  return urls.length > 0 ? urls : [fallback];
}

