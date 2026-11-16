import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { toggleFavorite } from '../../features/favorites/favoriteSlice';
import {
  formatPropertyPrice,
  getPropertySpecs,
  getListingBadge,
  normalizeListingType,
  getPropertyImages,
  DEFAULT_PROPERTY_IMAGES,
} from '../../utils/propertyHelpers';
import {
  getHostPhone,
  buildWhatsAppUrl,
  buildPropertyWhatsAppMessage,
} from '../../utils/whatsapp';
import {
  Heart,
  MapPin,
  Maximize2,
  BedDouble,
  ShowerHead,
  Zap,
  Car,
  CheckCircle2,
  ImageOff,
  Clapperboard,
  MessageCircle,
  ChevronLeft,
  ChevronRight,
  Camera,
  UserCheck,
  Tag,
  Archive,
} from 'lucide-react';

export default function PropertyCard({
  property,
  onBook,
  isRental,
  hostOverride = null,
  highlightCurrent = false,
  compact = false,
}) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [imageError, setImageError] = useState(false);
  const [currentImgIdx, setCurrentImgIdx] = useState(0);

  // Authentification pour protection des favoris
  const { isAuthenticated, user } = useSelector((state) => state.auth || {});

  // Configuration métier consolidée via les helpers
  const badgeConfig = getListingBadge(property);
  const specs = getPropertySpecs(property);
  const priceData = formatPropertyPrice(property);
  const listingType = normalizeListingType(property);
  const isDedicatedRental = Boolean(
    isRental ||
      property?.is_dedicated_rental === true ||
      property?.is_rental === true ||
      property?.rental_property_id ||
      property?.financials?.total_upfront !== undefined
  );

  // Gestion des favoris avec matching multi-identifiants
  const favorites = useSelector((state) => state.favorites?.favorites || []);
  const propId = String(property?.id || property?.property_id || property?.rental_property_id || '');
  const isFavorite = favorites.some((item) => {
    const itemId = String(item?.id || item?.property_id || item?.rental_property_id || item?.favorite_id || '');
    return Boolean(propId && itemId === propId);
  });

  // Galerie d'images pour le mini-carrousel sur la carte
  const allImages = getPropertyImages(property);
  const fallbackImage = DEFAULT_PROPERTY_IMAGES[listingType] || DEFAULT_PROPERTY_IMAGES.residence;
  const activeImageUrl = imageError
    ? fallbackImage
    : allImages[currentImgIdx] || allImages[0] || fallbackImage;

  const targetPath = isDedicatedRental
    ? `/rentals/${property?.id}`
    : `/properties/${property?.id}`;

  const handleCardClick = () => {
    navigate(targetPath);
  };

  const handlePrevImage = (e) => {
    e.stopPropagation();
    setImageError(false);
    setCurrentImgIdx((prev) => (prev === 0 ? allImages.length - 1 : prev - 1));
  };

  const handleNextImage = (e) => {
    e.stopPropagation();
    setImageError(false);
    setCurrentImgIdx((prev) => (prev === allImages.length - 1 ? 0 : prev + 1));
  };

  const handleToggleFavorite = (e) => {
    e.stopPropagation();
    if (!isAuthenticated && !user) {
      navigate(`/login?redirect=${encodeURIComponent(window.location.pathname)}`, {
        state: { from: window.location.pathname, message: 'Connectez-vous pour ajouter ce bien à vos favoris.' },
      });
      return;
    }
    dispatch(toggleFavorite({ ...property, id: propId, is_rental: isDedicatedRental }));
  };

  // Informations propriétaire & WhatsApp direct
  const rawHost = hostOverride || property?.host || {};
  const hostId = rawHost?.entity_id || rawHost?.id || property?.host_id || null;
  const hostDisplayName =
    rawHost?.display_name ||
    rawHost?.company_name ||
    (rawHost?.first_name ? `${rawHost.first_name} ${rawHost.last_name || ''}`.trim() : null);
  const hostPhone = getHostPhone(rawHost) || property?.host_phone || property?.contact_phone || null;
  const whatsappUrl = buildWhatsAppUrl(
    hostPhone,
    buildPropertyWhatsAppMessage(property, hostDisplayName || 'Propriétaire IMOYA')
  );

  const locationLine = [
    property?.city || 'Abidjan',
    property?.quarter,
    property?.locality,
  ]
    .filter(Boolean)
    .filter((val, idx, arr) => arr.indexOf(val) === idx)
    .join(' • ');

  const isUnavailable = property?.status === 'sold' || property?.status === 'archived';

  return (
    <article
      onClick={handleCardClick}
      className={`
        group bg-white rounded-2xl sm:rounded-3xl border overflow-hidden
        shadow-xs hover:shadow-xl hover:-translate-y-1
        transition-all duration-300 cursor-pointer
        flex flex-col justify-between h-full
        ${
          highlightCurrent
            ? 'border-[#123C32] ring-2 ring-[#E5C78B]'
            : property?.is_boosted
            ? 'border-amber-300 ring-2 ring-amber-400/90 shadow-md shadow-amber-500/10'
            : 'border-[#E7E8E3] hover:border-[#123C32]/30'
        }
      `}
    >
      {/* 1. IMAGE DE COUVERTURE AVEC MINI-CARROUSEL & BADGES HARMONISÉS */}
      <div className={`relative ${compact ? 'h-28 sm:h-44' : 'h-28 sm:h-56'} w-full overflow-hidden bg-slate-200`}>
        {activeImageUrl ? (
          <img
            src={activeImageUrl}
            alt={property?.title || 'Annonce immobilière IMOYA'}
            onError={() => {
              if (!imageError) setImageError(true);
            }}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
            decoding="async"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#F8F6F0] to-[#E7E8E3] text-slate-400">
            <ImageOff className="w-6 h-6 sm:w-10 sm:h-10 mb-1 sm:mb-2 stroke-[1.5]" />
            <span className="text-[9px] sm:text-[11px] font-medium text-slate-400">Photo indisponible</span>
          </div>
        )}

        {/* Dégradé subtil en bas de l'image pour la lisibilité des badges */}
        <div className="absolute inset-x-0 bottom-0 h-10 sm:h-16 bg-gradient-to-t from-black/50 via-black/15 to-transparent pointer-events-none" />

        {/* BADGES SUPÉRIEURS GAUCHE (Catégorie + À la Une) */}
        <div className="absolute top-1.5 sm:top-3 left-1.5 sm:left-3 flex flex-wrap items-center gap-1 sm:gap-1.5 z-10 pr-8 sm:pr-12">
          <span
            className={`px-1.5 py-0.5 sm:px-3 sm:py-1 rounded-full text-[9px] sm:text-[11px] font-extrabold text-white shadow-xs backdrop-blur-xs select-none truncate max-w-[75px] sm:max-w-none ${badgeConfig.bgClass}`}
          >
            <span className="sm:hidden">{badgeConfig.shortLabel || badgeConfig.label}</span>
            <span className="hidden sm:inline">{compact ? badgeConfig.shortLabel : badgeConfig.label}</span>
          </span>

          {property?.is_boosted && (
            <span className="p-1 sm:px-2.5 sm:py-1 rounded-full text-[9px] sm:text-[10px] font-extrabold bg-amber-500 text-white flex items-center gap-0.5 sm:gap-1 shadow-xs select-none">
              <Zap className="w-2.5 h-2.5 sm:w-3 sm:h-3 fill-current" />
              <span className="hidden sm:inline">À la Une</span>
            </span>
          )}
        </div>

        {/* PASTILLE DE RÉDUCTION TARIFAIRE */}
        {(property?.discount_percentage || property?.discount_rate || property?.reduction_percentage) && (
          <span className="absolute top-1.5 right-8 sm:top-3 sm:right-14 text-[8px] sm:text-[11px] font-extrabold px-1 sm:px-2.5 py-0.5 sm:py-1 rounded-full shadow-xs bg-[#E5C78B] text-[#123C32] select-none z-10 border border-[#C9A867]/50">
            -{property.discount_percentage || property.discount_rate || property.reduction_percentage}%
          </span>
        )}

        {/* BOUTON FAVORI */}
        <button
          type="button"
          aria-label={isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
          onClick={handleToggleFavorite}
          className={`
            absolute top-1.5 right-1.5 sm:top-3 sm:right-3 w-6 h-6 sm:w-9 sm:h-9 rounded-full
            backdrop-blur-md flex items-center justify-center
            shadow-xs transition-all duration-200 active:scale-90 z-10 cursor-pointer
            ${
              isFavorite
                ? 'bg-rose-50/95 border border-rose-200 text-rose-500 shadow-rose-500/10'
                : 'bg-white/85 hover:bg-white text-slate-700 hover:text-rose-500'
            }
          `}
        >
          <Heart
            className={`w-3 h-3 sm:w-4 sm:h-4 transition-transform duration-200 ${
              isFavorite ? 'fill-rose-500 text-rose-500 scale-110' : 'hover:scale-110'
            }`}
          />
        </button>

        {/* FLÈCHES DU MINI-CARROUSEL D'IMAGES SUR LA CARTE (masquées sur mobile très étroit pour ne pas gêner le clic) */}
        {allImages.length > 1 && !isUnavailable && (
          <>
            <button
              type="button"
              onClick={handlePrevImage}
              aria-label="Photo précédente"
              className="
                hidden sm:flex absolute left-2.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full
                bg-white/85 hover:bg-white text-slate-800 shadow-md
                items-center justify-center opacity-0 group-hover:opacity-100
                transition-opacity duration-200 z-10 cursor-pointer
              "
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleNextImage}
              aria-label="Photo suivante"
              className="
                hidden sm:flex absolute right-2.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full
                bg-white/85 hover:bg-white text-slate-800 shadow-md
                items-center justify-center opacity-0 group-hover:opacity-100
                transition-opacity duration-200 z-10 cursor-pointer
              "
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </>
        )}

        {/* BADGES INFÉRIEURS SUR L'IMAGE (Compteur photos, Vidéo, Annonce consultée) */}
        <div className="absolute bottom-1.5 inset-x-1.5 sm:bottom-3 sm:inset-x-3 flex items-center justify-between gap-1 z-10 pointer-events-none">
          <div className="flex items-center gap-1">
            {highlightCurrent ? (
              <span className="px-1.5 py-0.5 sm:px-2.5 sm:py-1 rounded-md sm:rounded-xl bg-[#123C32] text-[#E5C78B] text-[8px] sm:text-[10px] font-extrabold shadow-xs truncate max-w-[80px] sm:max-w-none">
                Consulté
              </span>
            ) : allImages.length > 1 ? (
              <span className="px-1.5 py-0.5 sm:px-2.5 sm:py-1 rounded-md sm:rounded-xl bg-black/65 text-white text-[8px] sm:text-[10px] font-bold flex items-center gap-0.5 sm:gap-1 backdrop-blur-xs">
                <Camera className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-[#E5C78B]" />
                <span>
                  {currentImgIdx + 1}/{allImages.length}
                </span>
              </span>
            ) : null}
          </div>

          {property?.video_url && (
            <span className="px-1.5 py-0.5 sm:px-2.5 sm:py-1 rounded-md sm:rounded-xl bg-black/75 text-[#E5C78B] text-[8px] sm:text-[11px] font-bold flex items-center gap-0.5 sm:gap-1.5 backdrop-blur-xs shadow-xs">
              <Clapperboard className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5" />
              <span className="hidden sm:inline">Vidéo</span>
            </span>
          )}
        </div>

        {/* OVERLAY STATUT VENDU OU ARCHIVÉ */}
        {property?.status === 'sold' && (
          <div className="absolute inset-0 bg-slate-950/45 backdrop-blur-[1px] z-20 flex items-center justify-center pointer-events-none">
            <span className="bg-red-600 text-white font-black text-[9px] sm:text-xs md:text-sm tracking-widest uppercase px-2 sm:px-4 py-1 sm:py-1.5 rounded-xl sm:rounded-2xl shadow-2xl border border-white/30 flex items-center gap-1 rotate-[-5deg]">
              <Tag className="w-3 h-3 sm:w-4 sm:h-4" />
              <span>VENDU</span>
            </span>
          </div>
        )}

        {property?.status === 'archived' && (
          <div className="absolute inset-0 bg-slate-950/50 backdrop-blur-[1px] z-20 flex items-center justify-center pointer-events-none">
            <span className="bg-slate-800 text-slate-200 font-bold text-[9px] sm:text-xs tracking-wider uppercase px-2 sm:px-3 py-0.5 sm:py-1 rounded-lg sm:rounded-xl shadow-lg border border-slate-700 flex items-center gap-1">
              <Archive className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              <span>ARCHIVÉ</span>
            </span>
          </div>
        )}
      </div>

      {/* 2. CORPS DE LA CARTE (HARMONISÉ AVEC LE PROFIL PROPRIÉTAIRE) */}
      <div className="p-2 sm:p-5 flex-1 flex flex-col justify-between space-y-2 sm:space-y-4">
        <div className="space-y-1 sm:space-y-1.5">
          {/* Localisation émeraude + Accès rapide vitrine propriétaire */}
          <div className="flex items-center justify-between gap-1 sm:gap-2">
            <div className="flex items-center gap-1 text-[10px] sm:text-xs font-bold text-emerald-700 min-w-0">
              <MapPin className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 shrink-0 text-emerald-600" />
              <span className="truncate" title={locationLine}>
                {locationLine}
              </span>
            </div>

            {hostId && !hostOverride && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  navigate(`/hosts/${hostId}?fromProperty=${encodeURIComponent(propId)}`);
                }}
                title={hostDisplayName ? `Voir le profil de ${hostDisplayName}` : 'Voir le profil du propriétaire'}
                className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#F8F6F0] hover:bg-[#123C32] text-[#123C32] hover:text-[#E5C78B] border border-[#123C32]/15 text-[10px] font-extrabold transition shrink-0 cursor-pointer"
              >
                <UserCheck className="w-3 h-3" />
                <span className="max-w-[90px] truncate">{hostDisplayName || 'Propriétaire'}</span>
              </button>
            )}
          </div>

          <h3 className="font-bold sm:font-extrabold text-slate-900 text-xs sm:text-base line-clamp-1 group-hover:text-[#123C32] transition-colors leading-tight">
            {property?.title || 'Logement sans titre'}
          </h3>

          {!compact && (
            <p className="hidden sm:block text-xs text-slate-500 line-clamp-2 leading-relaxed">
              {property?.description || 'Aucune description disponible pour ce bien.'}
            </p>
          )}

          {/* Badges spécifiques Terrain / Équipements */}
          {!compact && (specs.isLand || specs.hasGarage || specs.staggeredPayment) && (
            <div className="hidden sm:flex flex-wrap gap-1.5 pt-1">
              {specs.isLand && property?.is_serviced !== undefined && (
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg font-semibold text-[10px] ${
                    specs.isServiced
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/80'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {specs.isServiced ? (
                    <>
                      <Zap className="w-3 h-3 text-emerald-600" />
                      <span>Viabilisé</span>
                    </>
                  ) : (
                    'Non viabilisé'
                  )}
                </span>
              )}

              {specs.isLand && specs.titleDeed && (
                <span className="bg-amber-50 text-amber-800 border border-amber-200/70 px-2 py-0.5 rounded-lg text-[10px] font-bold truncate max-w-[140px]">
                  {specs.titleDeed}
                </span>
              )}

              {specs.hasGarage && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] bg-slate-100 text-slate-600 font-semibold">
                  <Car className="w-3 h-3 text-slate-500" />
                  <span>Garage</span>
                </span>
              )}

              {specs.staggeredPayment && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] bg-emerald-50 text-emerald-700 font-semibold border border-emerald-100">
                  <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                  <span>Paiement échelonné</span>
                </span>
              )}
            </div>
          )}
        </div>

        {/* 3. PIED DE CARTE : PRIX, CARACTÉRISTIQUES & BOUTONS D'ACTION HARMONISÉS */}
        <div className="space-y-1.5 sm:space-y-3 pt-1.5 sm:pt-3 border-t border-slate-100">
          {/* Ligne Prix & Caractéristiques */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-2">
            <div className="min-w-0">
              <span className="text-xs sm:text-lg font-black text-[#123C32] truncate block leading-tight">
                {priceData.formattedAmount}
              </span>
              <span className="text-[9px] sm:text-xs font-bold text-slate-500 block leading-tight truncate">
                {priceData.label}
              </span>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2.5 text-[9px] sm:text-xs text-slate-600 font-medium sm:font-semibold shrink-0">
              {specs.rooms && (
                <span className="inline-flex items-center gap-0.5" title={`${specs.rooms} pièce(s)`}>
                  <BedDouble className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 text-slate-400" />
                  <span>{specs.rooms}p</span>
                </span>
              )}
              {specs.bathrooms && (
                <span className="inline-flex items-center gap-0.5" title={`${specs.bathrooms} salle(s) de bain`}>
                  <ShowerHead className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 text-slate-400" />
                  <span>{specs.bathrooms}</span>
                </span>
              )}
              {specs.surface && (
                <span className="inline-flex items-center gap-0.5" title={`Superficie : ${specs.surface} m²`}>
                  <Maximize2 className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 text-slate-400" />
                  <span>{specs.surface.toLocaleString('fr-FR')}m²</span>
                </span>
              )}
            </div>
          </div>

          {/* Barre d'actions : Bouton Principal IMOYA + Bouton WhatsApp direct */}
          <div className="flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              disabled={isUnavailable}
              onClick={(e) => {
                e.stopPropagation();
                if (isUnavailable) return;
                if (onBook) {
                  onBook(property);
                } else {
                  handleCardClick();
                }
              }}
              className={`
                flex-1 py-1.5 sm:py-2.5 px-1 sm:px-3 rounded-lg sm:rounded-xl text-[10px] sm:text-xs font-extrabold transition cursor-pointer truncate text-center
                ${
                  property?.status === 'sold'
                    ? 'bg-slate-300 text-slate-600 cursor-not-allowed'
                    : property?.status === 'archived'
                    ? 'bg-slate-300 text-slate-600 cursor-not-allowed'
                    : 'bg-[#123C32] hover:bg-[#28665A] text-[#E5C78B] shadow-xs active:scale-95'
                }
              `}
            >
              {property?.status === 'sold'
                ? 'Vendu'
                : property?.status === 'archived'
                ? 'Archivé'
                : onBook
                ? badgeConfig.btnText
                : (
                  <>
                    <span className="sm:hidden">Détails</span>
                    <span className="hidden sm:inline">Voir les détails</span>
                  </>
                )}
            </button>

            {whatsappUrl && !isUnavailable && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                title="Contacter sur WhatsApp pour cette offre"
                className="inline-flex items-center justify-center gap-1 py-1.5 sm:py-2.5 px-2 sm:px-3.5 rounded-lg sm:rounded-xl bg-[#25D366] hover:bg-[#1ebe5d] text-white text-[10px] sm:text-xs font-extrabold transition shadow-xs active:scale-95 shrink-0"
              >
                <MessageCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-current shrink-0" />
                <span className="hidden md:inline">WhatsApp</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
