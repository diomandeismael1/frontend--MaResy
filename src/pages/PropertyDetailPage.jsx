import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useParams, useNavigate, useLocation, useSearchParams, Navigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import api from '../services/api';
import { toggleFavorite } from '../features/favorites/favoriteSlice';
import BookingModal from '../components/bookings/BookingModal';
import ImageManagerModal from '../components/common/ImageManagerModal';
import VisitRequestModal from '../components/rental_property/VisitRequestModal';
import BoostModal from '../components/property/BoostModal';
import ReportOfferModal from '../components/property/ReportOfferModal';
import BoostCountdown from '../components/properties/BoostCountdown';
import { useFeatureFlags } from '../hooks/useFeatureFlags';
import useSeo from '../hooks/useSeo';
import ReelCommentsDrawer from '../components/reels/ReelCommentsDrawer';
import OwnerProfileSection from '../components/property/OwnerProfileSection';
import { getHostPhone, buildWhatsAppUrl, buildPropertyWhatsAppMessage } from '../utils/whatsapp';
import { getPropertyImages } from '../utils/propertyHelpers';
import {
  Camera, Pencil, Heart, MapPin, Maximize2, FileText, Zap, BedDouble, ShowerHead, Car, Users,
  Calendar, ShieldCheck, ExternalLink, MessageCircle, ChevronLeft, ChevronRight, Sparkles, Wifi,
  Wind, Tv, Utensils, Share2, Clock, BadgeCheck, Clapperboard, Play, X, Grid2x2, Check, Flag,
} from 'lucide-react';

/* -------------------------------------------------------------------------- */
/*  Helpers                                                                    */
/* -------------------------------------------------------------------------- */

const fmt = (n) => Number(n || 0).toLocaleString('fr-FR');

function renderAmenityIcon(name = '') {
  const c = String(name).toLowerCase().trim();
  const cls = 'w-5 h-5';
  if (c.includes('wifi') || c.includes('internet')) return <Wifi className={`${cls} text-indigo-600`} />;
  if (c.includes('clim') || c.includes('air')) return <Wind className={`${cls} text-sky-500`} />;
  if (c.includes('tv') || c.includes('télé')) return <Tv className={`${cls} text-purple-500`} />;
  if (c.includes('cuisine')) return <Utensils className={`${cls} text-amber-500`} />;
  if (c.includes('parking') || c.includes('garage')) return <Car className={`${cls} text-slate-600`} />;
  if (c.includes('securit') || c.includes('sécurit') || c.includes('gardien'))
    return <ShieldCheck className={`${cls} text-emerald-600`} />;
  return <Sparkles className={`${cls} text-amber-500`} />;
}

/** Bloc de section : titre + contenu, séparé par un filet, sans carte supplémentaire. */
function Section({ id, title, subtitle, action, children }) {
  return (
    <section id={id} className="scroll-mt-32 py-8 first:pt-0 border-b border-slate-200 last:border-b-0">
      <div className="flex items-end justify-between gap-3 mb-5">
        <div className="min-w-0">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">{title}</h2>
          {subtitle && <p className="text-sm text-slate-500 mt-1">{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function InfoRow({ label, children }) {
  return (
    <div className="flex items-start justify-between gap-4 py-3 border-b border-slate-100 last:border-b-0 text-sm">
      <dt className="text-slate-500">{label}</dt>
      <dd className="font-semibold text-slate-900 text-right">{children}</dd>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Page                                                                       */
/* -------------------------------------------------------------------------- */

export default function PropertyDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const dispatch = useDispatch();
  const { monetizationEnabled } = useFeatureFlags();

  const urlCommentId = searchParams.get('commentId') || searchParams.get('comment_id') || null;
  const [highlightCommentId, setHighlightCommentId] = useState(urlCommentId);

  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [mediaMode, setMediaMode] = useState('photos'); // 'photos' | 'video'
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [activeSection, setActiveSection] = useState('overview');
  const [bookingCardVisible, setBookingCardVisible] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);

  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');

  const [bookingOpen, setBookingOpen] = useState(false);
  const [isVisitModalOpen, setIsVisitModalOpen] = useState(false);
  const [isPhotosModalOpen, setIsPhotosModalOpen] = useState(false);
  const [isBoostModalOpen, setIsBoostModalOpen] = useState(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);

  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const favorites = useSelector((state) => state.favorites?.favorites || []);

  // SEO dynamique + données structurées Schema.org pour Google Search Console
  const seoImage = useMemo(() => {
    const imgs = property ? getPropertyImages(property) : [];
    const first = imgs[0];
    return first && typeof first === 'string' && first.startsWith('http') ? first : undefined;
  }, [property]);

  const seoJsonLd = useMemo(() => {
    if (!property) return null;
    const effectivePrice = Number(property.price || property.price_per_night || property.monthly_rent || 0);
    return {
      '@context': 'https://schema.org',
      '@type': 'RealEstateListing',
      name: property.title,
      description: property.description || '',
      url: `https://www.imoya.ci/properties/${id}`,
      ...(seoImage ? { image: [seoImage] } : {}),
      ...(effectivePrice > 0
        ? {
            offers: {
              '@type': 'Offer',
              price: effectivePrice,
              priceCurrency: 'XOF',
              availability: property.is_available === false
                ? 'https://schema.org/OutOfStock'
                : 'https://schema.org/InStock',
            },
          }
        : {}),
      address: {
        '@type': 'PostalAddress',
        addressLocality: property.locality || property.city || 'Abidjan',
        addressRegion: property.city || 'Abidjan',
        addressCountry: 'CI',
      },
    };
  }, [property, id, seoImage]);

  useSeo({
    title: property
      ? `${property.title} — ${property.locality || property.city || "Côte d'Ivoire"}`
      : 'Détail du bien immobilier',
    description: property?.description || undefined,
    canonicalPath: `/properties/${id}`,
    image: seoImage,
    type: 'article',
    noIndex: notFound,
    jsonLd: seoJsonLd,
  });

  /* ----------------------------- Chargement ----------------------------- */

  const fetchProperty = useCallback(async () => {
    try {
      setLoading(true);
      let data;
      try {
        data = (await api.get(`/properties/${id}`)).data;
      } catch {
        data = (await api.get(`/rentals/${id}`)).data;
      }
      setProperty(data);
      setNotFound(false);
    } catch (err) {
      console.error('Erreur de chargement du logement :', err);
      setNotFound(true);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchProperty();
    window.addEventListener('app:refresh', fetchProperty);
    return () => window.removeEventListener('app:refresh', fetchProperty);
  }, [fetchProperty]);

  useEffect(() => {
    if (urlCommentId) setHighlightCommentId(urlCommentId);
  }, [urlCommentId]);

  // Scroll automatique vers les commentaires (lien de notification)
  useEffect(() => {
    if (loading || !property) return undefined;
    if (location.hash === '#comments' || urlCommentId) {
      const t = setTimeout(() => {
        document.getElementById('comments')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [loading, property, location.hash, urlCommentId]);

  // Scrollspy : met en surbrillance l'onglet de la section visible
  useEffect(() => {
    if (loading || !property) return undefined;
    const ids = ['overview', 'amenities', 'conditions', 'location-map', 'owner-section', 'comments'];
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => e.isIntersecting && setActiveSection(e.target.id));
      },
      { rootMargin: '-30% 0px -60% 0px' }
    );
    ids.forEach((s) => {
      const el = document.getElementById(s);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [loading, property]);

  // Masque la barre flottante mobile quand la carte d'action est déjà à l'écran
  useEffect(() => {
    if (loading || !property) return undefined;
    const el = document.getElementById('booking-card');
    if (!el) return undefined;
    const obs = new IntersectionObserver(([e]) => setBookingCardVisible(e.isIntersecting), { threshold: 0.15 });
    obs.observe(el);
    return () => obs.disconnect();
  }, [loading, property]);

  // Clavier pour la galerie plein écran
  const images = useMemo(() => (property ? getPropertyImages(property) : []), [property]);

  useEffect(() => {
    if (lightboxIndex === null) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') setLightboxIndex((i) => (i + 1) % images.length);
      if (e.key === 'ArrowLeft') setLightboxIndex((i) => (i - 1 + images.length) % images.length);
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [lightboxIndex, images.length]);

  /* ------------------------------ États vides ----------------------------- */

  if (loading && !property) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-emerald-600 border-t-transparent" />
      </div>
    );
  }
  if (notFound || !property) return <Navigate to="*" replace />;

  /* ------------------------------ Dérivés -------------------------------- */

  const hostId = property.host?.id || property.host_id;
  // Propriétaire = uniquement l'auteur de l'annonce (plus de droits par simple rôle)
  const isOwner = Boolean(
    user &&
      (user.id === property.host_id ||
        user.id === property.host?.id ||
        (user.entity_id && user.entity_id === property.host?.entity_id))
  );

  const isFavorite = favorites.some((item) => {
    const itemId = String(item?.id || item?.property_id || item?.rental_property_id || item?.favorite_id || '');
    return Boolean(id && itemId === String(id));
  });

  const listingType = property.listing_type || (property.price_per_month ? 'rental' : 'residence');
  const isLand = listingType === 'sale_land' || listingType === 'rent_land';
  const isSaleHouse = listingType === 'sale_house';
  const isSale = isLand || isSaleHouse;
  const isRental = listingType === 'rental' || listingType === 'rent_land' || Boolean(property.price_per_month);
  const isUnavailable = property.status === 'sold' || property.status === 'archived';

  const effectivePrice = isSale
    ? property.price ?? property.price_per_night ?? 0
    : isRental
    ? property.price_per_month ?? property.monthly_rent ?? property.price ?? 0
    : property.price_per_night ?? property.price ?? 0;

  const priceUnitLabel = isSale ? 'prix global' : isRental ? '/ mois' : '/ nuit';
  const categoryLabel = isLand
    ? listingType === 'rent_land' ? 'Terrain à louer' : 'Terrain à vendre'
    : isSaleHouse ? 'Vente immobilière'
    : isRental ? 'Location longue durée'
    : 'Résidence meublée';

  const needsVisit = isSale || isRental;
  const primaryLabel = needsVisit
    ? isSale ? 'Planifier une visite' : 'Demander une visite'
    : null; // calculé plus bas pour les séjours (dépend des nuits)

  // Équipements
  let amenities = [];
  if (Array.isArray(property.amenities)) {
    amenities = property.amenities.map((a) => (typeof a === 'object' && a !== null ? a.name || a.label : a)).filter(Boolean);
  } else if (typeof property.amenities === 'string') {
    try {
      const parsed = JSON.parse(property.amenities);
      if (Array.isArray(parsed)) amenities = parsed;
    } catch {
      amenities = property.amenities.split(',').map((s) => s.trim()).filter(Boolean);
    }
  }

  // Carte (par défaut : Abidjan Plateau)
  const latitude = property.latitude || property.lat || 5.3261;
  const longitude = property.longitude || property.lng || -4.0197;
  const mapEmbedUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${Number(longitude) - 0.01}%2C${Number(latitude) - 0.01}%2C${Number(longitude) + 0.01}%2C${Number(latitude) + 0.01}&layer=mapnik&marker=${latitude}%2C${longitude}`;

  // Séjour
  const nights = (() => {
    if (!checkIn || !checkOut) return 0;
    const diff = (new Date(checkOut) - new Date(checkIn)) / 86400000;
    return diff > 0 ? diff : 0;
  })();
  const totalPrice = nights * (effectivePrice || 0);
  const deposit25 = Math.round(totalPrice * 0.25);
  const todayIso = new Date().toISOString().split('T')[0];
  const stayLabel = nights > 0 ? `Réserver · ${nights} nuit${nights > 1 ? 's' : ''}` : 'Réserver ce séjour';

  // Contact
  const hostWhatsapp = buildWhatsAppUrl(getHostPhone(property.host), buildPropertyWhatsAppMessage(property));
  const hostTargetId = property.host?.entity_id || property.host?.id || property.host_id;

  // Caractéristiques clés
  const facts = isLand
    ? [
        { icon: Maximize2, color: 'text-amber-600', label: 'Superficie', value: `${fmt(property.surface_area)} m²` },
        { icon: FileText, color: 'text-blue-600', label: 'Titre', value: property.title_deed_type || 'Non spécifié' },
        { icon: Zap, color: 'text-emerald-600', label: 'Viabilisation', value: property.is_serviced ? 'Viabilisé' : 'Non viabilisé' },
      ]
    : [
        { icon: BedDouble, color: 'text-indigo-600', label: 'Pièces', value: `${property.rooms || property.num_rooms || 1}` },
        { icon: Maximize2, color: 'text-amber-600', label: 'Superficie', value: property.surface_area ? `${fmt(property.surface_area)} m²` : '—' },
        { icon: ShowerHead, color: 'text-sky-500', label: 'Salles de bain', value: `${property.bathrooms || 1}` },
        { icon: Users, color: 'text-slate-600', label: 'Capacité', value: property.max_guests ? `${property.max_guests} pers.` : '—' },
      ];

  const tabs = [
    { id: 'overview', label: 'Aperçu' },
    ...(!isLand ? [{ id: 'amenities', label: `Équipements${amenities.length ? ` (${amenities.length})` : ''}` }] : []),
    { id: 'conditions', label: 'Conditions' },
    { id: 'location-map', label: 'Localisation' },
    { id: 'owner-section', label: 'Propriétaire' },
    { id: 'comments', label: 'Questions & avis' },
  ];

  /* ------------------------------ Actions -------------------------------- */

  const goto = (sectionId) => document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  const requireAuthRedirect = () =>
    navigate(`/login?redirect=${encodeURIComponent(window.location.pathname)}`, {
      state: { from: window.location.pathname, message: 'Connectez-vous pour ajouter ce bien à vos favoris.' },
    });

  const handleToggleFavorite = () => {
    if (!isAuthenticated && !user) return requireAuthRedirect();
    const isDedicatedRental = Boolean(
      property.is_rental === true || property.rental_property_id || property.financials?.total_upfront !== undefined
    );
    dispatch(toggleFavorite({ ...property, id, is_rental: isDedicatedRental }));
    return undefined;
  };

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: property.title || 'Annonce IMOYA', text: `Découvrez "${property.title}" sur IMOYA`, url });
        return;
      } catch {
        /* repli : copie */
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setShareCopied(true);
      setTimeout(() => setShareCopied(false), 2500);
    } catch {
      /* ignoré */
    }
  };

  const handlePrimaryAction = () => {
    if (isUnavailable) return;
    if (needsVisit) setIsVisitModalOpen(true);
    else setBookingOpen(true);
  };

  /* ---------------------------- Blocs réutilisés ------------------------- */

  const priceBlock = (size = 'lg') => (
    <div className="flex items-baseline gap-1.5">
      <span className={`${size === 'lg' ? 'text-3xl' : 'text-lg'} font-black text-[#123C32] tracking-tight`}>
        {fmt(effectivePrice)} FCFA
      </span>
      <span className="text-sm font-medium text-slate-500">{priceUnitLabel}</span>
    </div>
  );

  const whatsappButton = (full = true) =>
    hostWhatsapp && (
      <a
        href={hostWhatsapp}
        target="_blank"
        rel="noopener noreferrer"
        className={`${full ? 'w-full' : ''} bg-[#25D366] hover:bg-[#1ebe5d] text-white font-bold py-3 px-4 rounded-xl transition active:scale-[0.98] flex items-center justify-center gap-2 text-sm`}
      >
        <MessageCircle className="w-4 h-4 fill-current" />
        <span>Écrire sur WhatsApp</span>
      </a>
    );

  const roundBtn =
    'w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition active:scale-95 cursor-pointer';

  /* ------------------------------- Rendu --------------------------------- */

  return (
    <div className="min-h-screen bg-slate-50 pb-52 lg:pb-16">
      {/* BARRE DU HAUT : navigation + partage + favori */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 md:px-8 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-slate-700 hover:text-slate-950 font-semibold cursor-pointer shrink-0">
              <span className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition">
                <ChevronLeft className="w-5 h-5" />
              </span>
              <span className="hidden sm:inline text-sm">Retour</span>
            </button>
            <p className="hidden md:block text-sm font-bold text-slate-800 truncate max-w-md">{property.title}</p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {!isUnavailable && (
              <button
                onClick={handlePrimaryAction}
                className="hidden sm:flex bg-[#123C32] hover:bg-[#1a5245] text-[#E5C78B] font-bold px-4 py-2 rounded-xl text-sm items-center gap-2 transition active:scale-95 cursor-pointer"
              >
                <Calendar className="w-4 h-4" />
                {needsVisit ? primaryLabel : 'Réserver'}
              </button>
            )}
            <button onClick={handleShare} title="Partager" aria-label="Partager cette annonce" className={roundBtn}>
              <Share2 className="w-4 h-4" />
            </button>
            {!isOwner && (
              <button
                type="button"
                onClick={() => setIsReportModalOpen(true)}
                title="Signaler cette offre"
                aria-label="Signaler cette offre"
                className="inline-flex items-center gap-1.5 h-9 px-2.5 sm:px-3 rounded-xl bg-slate-100 hover:bg-amber-50 text-slate-600 hover:text-amber-700 text-xs font-semibold transition active:scale-95 cursor-pointer"
              >
                <Flag className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden lg:inline">Signaler</span>
              </button>
            )}
            <button
              onClick={handleToggleFavorite}
              aria-label={isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
              className={`w-9 h-9 rounded-xl flex items-center justify-center transition active:scale-95 cursor-pointer ${
                isFavorite ? 'bg-rose-50 text-rose-500 border border-rose-200' : 'bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-500'
              }`}
            >
              <Heart className={`w-4 h-4 ${isFavorite ? 'fill-rose-500' : ''}`} />
            </button>
          </div>
        </div>
      </header>

      {shareCopied && (
        <div role="status" className="fixed bottom-6 right-4 sm:right-6 z-[1100] bg-slate-900 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-lg flex items-center gap-2 animate-in fade-in slide-in-from-bottom-3 duration-200">
          <Check className="w-4 h-4 text-emerald-400" /> Lien copié
        </div>
      )}

      {/* BANDEAU DE STATUT */}
      {isUnavailable && (
        <div className={`${property.status === 'sold' ? 'bg-rose-50 border-rose-200 text-rose-800' : 'bg-slate-100 border-slate-200 text-slate-800'} border-b px-4 py-3`}>
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm font-semibold">
            <p>
              {property.status === 'sold'
                ? 'Ce bien est vendu et n’est plus disponible.'
                : 'Cette annonce a été archivée par son propriétaire.'}
            </p>
            {isOwner && (
              <button onClick={() => navigate('/myproperties')} className="text-xs bg-white font-bold px-3 py-1.5 rounded-lg border border-current/20 hover:bg-white/70 transition self-start sm:self-auto">
                Gérer dans Mes annonces
              </button>
            )}
          </div>
        </div>
      )}

      <main className="max-w-7xl mx-auto px-4 md:px-8 pt-5">
        {/* ------------------------------ GALERIE ------------------------------ */}
        <section aria-label="Photos et vidéo" className="relative">
          {property.video_url && (
            <div className="absolute top-3 left-3 z-10 flex gap-1 p-1 rounded-xl bg-white/90 backdrop-blur shadow-sm">
              {[
                { k: 'photos', label: `Photos (${images.length})`, icon: Camera },
                { k: 'video', label: 'Vidéo', icon: Clapperboard },
              ].map(({ k, label, icon: Icon }) => (
                <button
                  key={k}
                  onClick={() => setMediaMode(k)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
                    mediaMode === k ? 'bg-[#123C32] text-[#E5C78B]' : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" /> {label}
                </button>
              ))}
            </div>
          )}

          {mediaMode === 'video' && property.video_url ? (
            <div className="h-[280px] sm:h-[400px] md:h-[460px] rounded-3xl overflow-hidden bg-black">
              <video
                src={property.video_url}
                poster={property.video_thumbnail || images[0] || undefined}
                controls
                autoPlay
                playsInline
                className="w-full h-full object-contain"
              />
            </div>
          ) : (
            <>
              {/* Mobile : une image, un tap ouvre la galerie */}
              <button
                onClick={() => setLightboxIndex(0)}
                className="md:hidden relative block w-full h-[280px] rounded-3xl overflow-hidden bg-slate-200 cursor-pointer"
                aria-label="Voir toutes les photos"
              >
                {images[0] && <img src={images[0]} alt={property.title} className="w-full h-full object-cover" />}
                <span className="absolute bottom-3 right-3 px-3 py-1.5 rounded-lg bg-white/90 text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Grid2x2 className="w-3.5 h-3.5" /> {images.length} photo{images.length > 1 ? 's' : ''}
                </span>
              </button>

              {/* Desktop : grille 1 grande + 4 petites */}
              <div className={`hidden md:grid gap-2 h-[460px] rounded-3xl overflow-hidden ${images.length > 1 ? 'grid-cols-4 grid-rows-2' : 'grid-cols-1'}`}>
                {images.slice(0, 5).map((src, i) => (
                  <button
                    key={i}
                    onClick={() => setLightboxIndex(i)}
                    className={`relative overflow-hidden bg-slate-200 cursor-pointer group ${i === 0 && images.length > 1 ? 'col-span-2 row-span-2' : ''}`}
                    aria-label={`Agrandir la photo ${i + 1}`}
                  >
                    <img src={src} alt={i === 0 ? property.title : ''} className="w-full h-full object-cover group-hover:scale-[1.03] transition duration-500" />
                    {i === 4 && images.length > 5 && (
                      <span className="absolute inset-0 bg-black/50 text-white font-bold flex items-center justify-center gap-2 text-sm">
                        <Grid2x2 className="w-4 h-4" /> +{images.length - 5} photos
                      </span>
                    )}
                  </button>
                ))}
              </div>

              {property.is_boosted && (
                <div className="absolute top-3 right-3 z-10">
                  <BoostCountdown
                    boostedUntil={property.boosted_until || property.boost_expires_at}
                    variant="badge"
                    onReboost={isOwner ? () => setIsBoostModalOpen(true) : undefined}
                    showReboostButton={isOwner}
                  />
                </div>
              )}
            </>
          )}
        </section>

        {/* ESPACE PROPRIÉTAIRE : regroupé, discret */}
        {isOwner && (
          <div className="mt-4 flex flex-wrap items-center gap-2 bg-white border border-slate-200 rounded-2xl px-4 py-3">
            <p className="text-sm font-bold text-slate-700 mr-auto">Vous gérez cette annonce</p>
            {monetizationEnabled && (
              <button
                onClick={() => setIsBoostModalOpen(true)}
                className="px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 bg-gradient-to-r from-amber-500 to-orange-500 text-white hover:opacity-90 transition cursor-pointer"
                title="Mettre en avant cette annonce avec Wave ou Mobile Money"
              >
                <Zap className="w-3.5 h-3.5 fill-current" /> {property.is_boosted ? 'Annonce sponsorisée' : 'Sponsoriser'}
              </button>
            )}
            <button onClick={() => setIsPhotosModalOpen(true)} className="px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 transition cursor-pointer">
              <Camera className="w-3.5 h-3.5" /> Photos
            </button>
            <button onClick={() => navigate(`/properties/${property.entity_id || property.id}/edit`)} className="px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 bg-slate-100 text-slate-700 border border-slate-300 hover:bg-slate-200 transition cursor-pointer">
              <Pencil className="w-3.5 h-3.5" /> Modifier
            </button>
          </div>
        )}

        {/* --------------------------- EN-TÊTE DE L'ANNONCE --------------------------- */}
        <div className="mt-6 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
          <div className="min-w-0 space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              <span className="px-3 py-1 rounded-full bg-[#123C32] text-[#E5C78B] font-bold">{categoryLabel}</span>
              <span className="inline-flex items-center gap-1 text-slate-600">
                <BadgeCheck className="w-4 h-4 text-emerald-600" /> Annonce vérifiée IMOYA
              </span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">{property.title}</h1>
            <button onClick={() => goto('location-map')} className="inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-emerald-700 transition cursor-pointer text-left">
              <MapPin className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{[property.city || 'Abidjan', property.quarter, property.locality].filter(Boolean).join(' · ')}</span>
            </button>
          </div>
          <div className="lg:text-right">{priceBlock('lg')}</div>
        </div>

        {/* Caractéristiques clés : une seule ligne lisible */}
        <dl className="mt-5 grid grid-cols-2 sm:grid-cols-4 bg-white rounded-2xl border border-slate-200 divide-x divide-y sm:divide-y-0 divide-slate-100 overflow-hidden">
          {facts.map(({ icon: Icon, color, label, value }) => (
            <div key={label} className="p-4 flex items-center gap-3 min-w-0">
              <Icon className={`w-5 h-5 shrink-0 ${color}`} />
              <div className="min-w-0">
                <dt className="text-xs text-slate-500">{label}</dt>
                <dd className="font-bold text-slate-900 text-sm truncate" title={String(value)}>{value}</dd>
              </div>
            </div>
          ))}
        </dl>

        {/* ONGLETS COLLANTS (scrollspy) */}
        <nav aria-label="Sections de l'annonce" className="sticky top-14 z-30 -mx-4 md:-mx-8 px-4 md:px-8 mt-6 bg-slate-50/95 backdrop-blur border-b border-slate-200">
          <div className="flex gap-1 overflow-x-auto scrollbar-none">
            {tabs.map((t) => (
              <button
                key={t.id}
                onClick={() => goto(t.id)}
                aria-current={activeSection === t.id ? 'true' : undefined}
                className={`px-4 py-3 text-sm font-semibold whitespace-nowrap border-b-2 transition cursor-pointer ${
                  activeSection === t.id ? 'border-[#123C32] text-[#123C32]' : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </nav>

        {/* --------------------------- CONTENU + CARTE D'ACTION --------------------------- */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start mt-6">
          {/* COLONNE PRINCIPALE */}
          <div className="lg:col-span-2 min-w-0 bg-white rounded-3xl border border-slate-200 px-5 sm:px-8 py-8">
            <Section id="overview" title="À propos de ce bien">
              <p className="text-slate-700 leading-relaxed whitespace-pre-line max-w-prose">
                {property.description || 'Aucune description fournie.'}
              </p>
            </Section>

            {!isLand && (
              <Section id="amenities" title="Équipements et prestations">
                {amenities.length > 0 ? (
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1">
                    {amenities.map((a, i) => (
                      <li key={i} className="flex items-center gap-3 py-2.5 border-b border-slate-100 text-sm text-slate-700">
                        {renderAmenityIcon(a)}
                        <span className="font-medium">{a}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-slate-400 text-sm">Aucun équipement renseigné pour cette annonce.</p>
                )}
              </Section>
            )}

            <Section id="conditions" title="Conditions financières">
              <dl>
                {isRental ? (
                  <>
                    <InfoRow label="Caution">{property.caution_months || 2} mois de loyer</InfoRow>
                    <InfoRow label="Avance de loyer">{property.advance_months || 2} mois</InfoRow>
                    <InfoRow label="Frais d’agence">{property.agency_fees ? `${fmt(property.agency_fees)} FCFA` : '1 mois'}</InfoRow>
                  </>
                ) : isSale ? (
                  <>
                    <InfoRow label="Frais de notaire estimés">environ 7 % à 10 %</InfoRow>
                    <InfoRow label="Titres et documents">
                      {property.title_deed_type ? (
                        <span className="flex flex-wrap justify-end gap-1">
                          {property.title_deed_type.split(',').map((d, i) => (
                            <span key={i} className="inline-flex items-center gap-1 bg-blue-50 text-blue-700 border border-blue-200 px-2 py-0.5 rounded-md text-xs font-bold">
                              <FileText className="w-3 h-3" /> {d.trim()}
                            </span>
                          ))}
                        </span>
                      ) : (
                        'Vente directe'
                      )}
                    </InfoRow>
                    <InfoRow label="Paiement échelonné">{property.staggered_payment ? 'Accepté' : 'Non disponible'}</InfoRow>
                  </>
                ) : (
                  <>
                    <InfoRow label="Arrivée">à partir de 14h00</InfoRow>
                    <InfoRow label="Départ">jusqu’à 12h00</InfoRow>
                    <InfoRow label="Protection séquestre">
                      <span className="text-emerald-700">3 h après l’entrée pour vérifier le logement</span>
                    </InfoRow>
                  </>
                )}
              </dl>
            </Section>

            <Section
              id="location-map"
              title="Localisation"
              subtitle={property.address || property.quarter || 'Abidjan, Côte d’Ivoire'}
              action={
                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`}
                  target="_blank"
                  rel="noreferrer"
                  className="shrink-0 inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:text-emerald-800 bg-emerald-50 px-3 py-2 rounded-xl border border-emerald-200 transition"
                >
                  <ExternalLink className="w-3.5 h-3.5" /> Itinéraire
                </a>
              }
            >
              <div className="h-72 w-full rounded-2xl overflow-hidden border border-slate-200 bg-slate-100">
                <iframe title="Carte du bien" width="100%" height="100%" frameBorder="0" scrolling="no" loading="lazy" src={mapEmbedUrl} />
              </div>
            </Section>

            <section id="owner-section" className="scroll-mt-32 py-8 border-b border-slate-200">
              <OwnerProfileSection property={property} />
            </section>

            <section id="comments" className="scroll-mt-32 pt-8">
              <ReelCommentsDrawer
                mode="inline"
                propertyId={property.id}
                propertyTitle={property.title}
                propertyOwnerId={property.host_id || property.host?.id}
                currentUser={user}
                isAuthenticated={Boolean(isAuthenticated || user)}
                highlightCommentId={highlightCommentId}
                onHighlightConsumed={() => setHighlightCommentId(null)}
                onRequireAuth={() => navigate(`/login?redirect=${encodeURIComponent(window.location.pathname)}`)}
              />
            </section>
          </div>

          {/* CARTE D'ACTION COLLANTE (desktop) */}
          <aside id="booking-card" className="lg:col-span-1 lg:sticky lg:top-32 scroll-mt-32">
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-5">
              <div className="pb-4 border-b border-slate-100">{priceBlock('lg')}</div>

              {property.status === 'sold' ? (
                <p className="text-sm text-rose-800 bg-rose-50 border border-rose-200 rounded-2xl p-4">
                  <strong>Bien vendu.</strong> Les demandes de visite sont désactivées.
                </p>
              ) : property.status === 'archived' ? (
                <p className="text-sm text-slate-700 bg-slate-100 border border-slate-200 rounded-2xl p-4">
                  <strong>Annonce archivée.</strong> Seul le propriétaire peut la republier.
                </p>
              ) : needsVisit ? (
                <div className="space-y-3">
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {isSale
                      ? 'Visitez le bien sur place et vérifiez les documents fonciers avant de vous décider.'
                      : 'Prenez rendez-vous avec le propriétaire ou l’agence pour visiter les lieux.'}
                  </p>
                  <button
                    onClick={() => setIsVisitModalOpen(true)}
                    className="w-full bg-[#123C32] hover:bg-[#1a5245] text-[#E5C78B] font-bold py-3.5 rounded-xl transition active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Calendar className="w-4 h-4" /> {primaryLabel}
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 rounded-xl border border-slate-300 overflow-hidden divide-x divide-slate-300">
                    <label className="block p-2.5 focus-within:bg-emerald-50/60">
                      <span className="block text-xs font-semibold text-slate-500 mb-0.5">Arrivée</span>
                      <input
                        type="date"
                        min={todayIso}
                        value={checkIn}
                        onChange={(e) => {
                          setCheckIn(e.target.value);
                          if (checkOut && e.target.value >= checkOut) setCheckOut('');
                        }}
                        className="w-full bg-transparent text-sm font-semibold text-slate-900 focus:outline-none"
                      />
                    </label>
                    <label className="block p-2.5 focus-within:bg-emerald-50/60">
                      <span className="block text-xs font-semibold text-slate-500 mb-0.5">Départ</span>
                      <input
                        type="date"
                        min={checkIn || todayIso}
                        value={checkOut}
                        onChange={(e) => setCheckOut(e.target.value)}
                        className="w-full bg-transparent text-sm font-semibold text-slate-900 focus:outline-none"
                      />
                    </label>
                  </div>

                  <button
                    onClick={() => setBookingOpen(true)}
                    className="w-full bg-[#123C32] hover:bg-[#1a5245] text-[#E5C78B] font-bold py-3.5 rounded-xl transition active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Calendar className="w-4 h-4" /> {stayLabel}
                  </button>

                  {nights > 0 && (
                    <dl className="text-sm space-y-2">
                      <div className="flex justify-between text-slate-600">
                        <dt>{fmt(effectivePrice)} FCFA × {nights} nuit{nights > 1 ? 's' : ''}</dt>
                        <dd>{fmt(totalPrice)} FCFA</dd>
                      </div>
                      <div className="flex justify-between font-extrabold text-slate-900 pt-2 border-t border-slate-200">
                        <dt>Total du séjour</dt>
                        <dd>{fmt(totalPrice)} FCFA</dd>
                      </div>
                      <div className="flex justify-between text-xs text-emerald-700 font-semibold">
                        <dt>Acompte de 25 % possible</dt>
                        <dd>{fmt(deposit25)} FCFA</dd>
                      </div>
                    </dl>
                  )}

                  <button
                    onClick={() => setIsVisitModalOpen(true)}
                    className="w-full text-slate-700 hover:bg-slate-100 font-semibold py-2.5 rounded-xl text-sm transition flex items-center justify-center gap-2 border border-slate-200 cursor-pointer"
                  >
                    Visiter avant de réserver
                  </button>
                </div>
              )}

              {!isUnavailable && (
                <div className="pt-4 border-t border-slate-100 space-y-2.5">
                  {whatsappButton()}
                  {hostTargetId && (
                    <button
                      onClick={() => navigate(`/hosts/${hostTargetId}?fromProperty=${encodeURIComponent(property.id)}`)}
                      className="w-full text-[#123C32] hover:bg-[#F8F6F0] border border-[#123C32]/25 font-semibold py-2.5 rounded-xl text-sm transition cursor-pointer"
                    >
                      Voir le profil et les autres annonces
                    </button>
                  )}
                </div>
              )}

              <ul className="pt-4 border-t border-slate-100 space-y-2 text-xs text-slate-500">
                <li className="flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  Paiement protégé par séquestre IMOYA (Wave et Mobile Money)
                </li>
                <li className="flex items-start gap-2">
                  <Clock className="w-4 h-4 text-emerald-600 shrink-0" />
                  Rappel WhatsApp le matin de votre visite ou de votre entrée
                </li>
              </ul>
            </div>
          </aside>
        </div>
      </main>

      {/* BARRE D'ACTION MOBILE (sans prix, placée au-dessus de la navigation de l'app) */}
      {!isUnavailable && !bookingCardVisible && (
        <div className="lg:hidden fixed inset-x-3 bottom-[128px] md:bottom-4 z-30 pointer-events-none">
          <div className="max-w-lg mx-auto flex items-center gap-2 pointer-events-auto">
            {hostWhatsapp && (
              <a href={hostWhatsapp} target="_blank" rel="noopener noreferrer" aria-label="Contacter sur WhatsApp" className="w-12 h-12 rounded-2xl bg-[#25D366] text-white flex items-center justify-center shadow-lg transition active:scale-95 shrink-0">
                <MessageCircle className="w-5 h-5 fill-current" />
              </a>
            )}
            <button onClick={handlePrimaryAction} className="flex-1 h-12 bg-[#123C32] text-[#E5C78B] font-bold rounded-2xl shadow-lg flex items-center justify-center gap-2 text-sm transition active:scale-[0.98] cursor-pointer">
              <Calendar className="w-4 h-4" /> {needsVisit ? primaryLabel : 'Réserver'}
            </button>
          </div>
        </div>
      )}

      {/* GALERIE PLEIN ÉCRAN */}
      {lightboxIndex !== null && images.length > 0 && (
        <div className="fixed inset-0 z-[60] bg-black/95 flex flex-col" role="dialog" aria-modal="true" aria-label="Galerie photos">
          <div className="flex items-center justify-between px-4 py-3 text-white">
            <span className="text-sm font-semibold">{lightboxIndex + 1} / {images.length}</span>
            <button onClick={() => setLightboxIndex(null)} aria-label="Fermer" className="w-10 h-10 rounded-full hover:bg-white/10 flex items-center justify-center cursor-pointer">
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="relative flex-1 min-h-0 flex items-center justify-center px-4">
            <img src={images[lightboxIndex]} alt="" className="max-h-full max-w-full object-contain" />
            {images.length > 1 && (
              <>
                <button onClick={() => setLightboxIndex((i) => (i - 1 + images.length) % images.length)} aria-label="Photo précédente" className="absolute left-3 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer">
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <button onClick={() => setLightboxIndex((i) => (i + 1) % images.length)} aria-label="Photo suivante" className="absolute right-3 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer">
                  <ChevronRight className="w-6 h-6" />
                </button>
              </>
            )}
          </div>
          <div className="flex gap-2 overflow-x-auto px-4 py-3 scrollbar-none justify-center">
            {images.map((src, i) => (
              <button key={i} onClick={() => setLightboxIndex(i)} className={`w-16 h-12 rounded-lg overflow-hidden shrink-0 border-2 transition cursor-pointer ${i === lightboxIndex ? 'border-[#E5C78B]' : 'border-transparent opacity-60 hover:opacity-100'}`}>
                <img src={src} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* MODALES */}
      {bookingOpen && (
        <BookingModal property={property} initialCheckIn={checkIn} initialCheckOut={checkOut} onClose={() => setBookingOpen(false)} />
      )}

      <VisitRequestModal isOpen={isVisitModalOpen} onClose={() => setIsVisitModalOpen(false)} property={property} isRental={isRental} />

      <ImageManagerModal
        isOpen={isPhotosModalOpen}
        onClose={() => setIsPhotosModalOpen(false)}
        property={property}
        isRental={false}
        onImagesUpdated={(updated) => setProperty((prev) => ({ ...prev, images: updated }))}
      />

      <BoostModal
        isOpen={isBoostModalOpen}
        onClose={() => {
          setIsBoostModalOpen(false);
          fetchProperty();
        }}
        property={property}
      />

      <ReportOfferModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        offerId={property?.id || id}
        offerTitle={property?.title}
      />
    </div>
  );
}