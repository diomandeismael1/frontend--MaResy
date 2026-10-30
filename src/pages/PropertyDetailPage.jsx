import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import api from '../services/api';
import { toggleFavorite } from '../features/favorites/favoriteSlice';
import BookingModal from '../components/bookings/BookingModal';
import EditPropertyModal from '../components/property/EditPropertyModal';
import ImageManagerModal from '../components/common/ImageManagerModal';
import VisitRequestModal from '../components/rental_property/VisitRequestModal';
import BoostModal from '../components/property/BoostModal';
import ReelCommentsDrawer from '../components/reels/ReelCommentsDrawer';
import OwnerProfileSection from '../components/property/OwnerProfileSection';
import {
  getHostPhone,
  buildWhatsAppUrl,
  buildPropertyWhatsAppMessage,
} from '../utils/whatsapp';
import { 
  Camera, 
  Pencil, 
  Heart, 
  MapPin, 
  Maximize2, 
  FileText, 
  Zap, 
  BedDouble, 
  ShowerHead, 
  Car, 
  Users, 
  Calendar, 
  CheckCircle2, 
  Building2, 
  ShieldCheck, 
  ExternalLink,
  Phone,
  Mail,
  MessageCircle,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Wifi,
  Wind,
  Tv,
  Utensils,
  Video,
  Clapperboard,
  Play,
} from 'lucide-react';
import { getPropertyImages } from '../utils/propertyHelpers';

// Icônes Lucide pour les commodités
function renderAmenityIcon(name = '') {
  const clean = name.toLowerCase().trim();
  if (clean.includes('wifi') || clean.includes('internet')) return <Wifi className="w-5 h-5 text-indigo-600" />;
  if (clean.includes('clim') || clean.includes('air')) return <Wind className="w-5 h-5 text-sky-500" />;
  if (clean.includes('tv') || clean.includes('télé')) return <Tv className="w-5 h-5 text-purple-500" />;
  if (clean.includes('cuisine')) return <Utensils className="w-5 h-5 text-amber-500" />;
  if (clean.includes('parking') || clean.includes('garage')) return <Car className="w-5 h-5 text-slate-600" />;
  if (clean.includes('securit') || clean.includes('gardien')) return <ShieldCheck className="w-5 h-5 text-emerald-600" />;
  return <Sparkles className="w-5 h-5 text-amber-500" />;
}

export default function PropertyDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const dispatch = useDispatch();

  const urlCommentId = searchParams.get('commentId') || searchParams.get('comment_id') || null;
  const [highlightCommentId, setHighlightCommentId] = useState(urlCommentId);

  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [mediaMode, setMediaMode] = useState('photos'); // 'photos' | 'video'
  const [bookingOpen, setBookingOpen] = useState(false);

  // Widget réservation
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');

  // Modals
  const [isVisitModalOpen, setIsVisitModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isPhotosModalOpen, setIsPhotosModalOpen] = useState(false);
  const [isBoostModalOpen, setIsBoostModalOpen] = useState(false);

  // Auth & Permissions
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const isOwner = Boolean(
    user &&
    (user.id === property?.host_id ||
      user.id === property?.host?.id ||
      user.entity_id === property?.host?.entity_id ||
      user.role === 'agency' ||
      user.role === 'real_estate_company' ||
      user.role === 'host')
  );

  // Favoris Redux avec matching multi-identifiants
  const favorites = useSelector((state) => state.favorites?.favorites || []);
  const isFavorite = favorites.some((item) => {
    const itemId = String(item?.id || item?.property_id || item?.rental_property_id || item?.favorite_id || '');
    return Boolean(id && itemId === String(id));
  });

  const handleToggleFavorite = () => {
    if (!isAuthenticated && !user) {
      navigate(`/login?redirect=${encodeURIComponent(window.location.pathname)}`, {
        state: { from: window.location.pathname, message: 'Connectez-vous pour ajouter ce bien à vos favoris.' },
      });
      return;
    }
    const isDedicatedRental = Boolean(
      property?.is_rental === true ||
      property?.rental_property_id ||
      property?.financials?.total_upfront !== undefined
    );
    dispatch(toggleFavorite({ ...property, id, is_rental: isDedicatedRental }));
  };

  const fetchProperty = async () => {
    try {
      setLoading(true);
      let data;
      try {
        const res = await api.get(`/properties/${id}`);
        data = res.data;
      } catch (firstErr) {
        const res = await api.get(`/rentals/${id}`);
        data = res.data;
      }
      setProperty(data);
    } catch (err) {
      console.error("Erreur de chargement du logement :", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProperty();
    window.addEventListener('app:refresh', fetchProperty);
    return () => window.removeEventListener('app:refresh', fetchProperty);
  }, [id]);

  useEffect(() => {
    if (urlCommentId) {
      setHighlightCommentId(urlCommentId);
    }
  }, [urlCommentId]);

  useEffect(() => {
    if (loading || !property) return undefined;
    if (location.hash === '#comments' || Boolean(urlCommentId)) {
      const timer = setTimeout(() => {
        const commentsSection = document.getElementById('comments');
        if (commentsSection && typeof commentsSection.scrollIntoView === 'function') {
          commentsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 100);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [loading, property, location.hash, urlCommentId]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-emerald-600 border-t-transparent" />
      </div>
    );
  }

  if (!property) {
    return (
      navigate("*"))
  }

  // Détection du type
  const listingType = property.listing_type || (property.price_per_month ? 'rental' : 'residence');
  const isLand = listingType === 'sale_land' || listingType === 'rent_land';
  const isSaleHouse = listingType === 'sale_house';
  const isSale = isLand || isSaleHouse;
  const isRental = listingType === 'rental' || listingType === 'rent_land' || Boolean(property.price_per_month);

  const effectivePrice = isSale
    ? (property.price ?? property.price_per_night ?? 0)
    : (isRental ? (property.price_per_month ?? property.monthly_rent ?? property.price ?? 0) : (property.price_per_night ?? property.price ?? 0));

  const priceUnitLabel = isSale ? "Prix global" : (isRental ? '/ mois' : '/ nuit');
  const images = getPropertyImages(property);

  // Normalisation des équipements
  let parsedAmenities = [];
  if (Array.isArray(property.amenities)) {
    parsedAmenities = property.amenities.map((item) => (typeof item === 'object' && item !== null ? item.name || item.label : item));
  } else if (typeof property.amenities === 'string') {
    try {
      const parsed = JSON.parse(property.amenities);
      if (Array.isArray(parsed)) parsedAmenities = parsed;
    } catch {
      parsedAmenities = property.amenities.split(',').map((s) => s.trim()).filter(Boolean);
    }
  }

  // Coordonnées GPS (par défaut Abidjan : Plateau 5.32° N, -4.01° W)
  const latitude = property.latitude || property.lat || 5.3261;
  const longitude = property.longitude || property.lng || -4.0197;
  const mapEmbedUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${Number(longitude) - 0.01}%2C${Number(latitude) - 0.01}%2C${Number(longitude) + 0.01}%2C${Number(latitude) + 0.01}&layer=mapnik&marker=${latitude}%2C${longitude}`;

  const calculateTotalNights = () => {
    if (!checkIn || !checkOut) return 0;
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    const diff = (end - start) / (1000 * 60 * 60 * 24);
    return diff > 0 ? diff : 0;
  };
  const nights = calculateTotalNights();
  const totalPrice = nights * (effectivePrice || 0);

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      {/* 🧭 NAVIGATION EN-TÊTE */}
      <nav className="sticky top-0 z-40 bg-white/85 backdrop-blur-md border-b border-slate-200/80 px-4 md:px-12 py-3.5 flex items-center justify-between">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-slate-600 hover:text-slate-900 font-semibold transition group"
        >
          <span className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center group-hover:bg-slate-200 transition">
            <ChevronLeft className="w-5 h-5 text-slate-700" />
          </span>
          <span className="hidden sm:inline text-sm">Retour</span>
        </button>

        <h1 className="text-base font-bold text-slate-800 truncate max-w-xs md:max-w-md">
          {property.title}
        </h1>

        <div className="flex items-center gap-2">
          {isOwner && (
            <>
              <button
                type="button"
                onClick={() => setIsBoostModalOpen(true)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-sm ${
                  property.is_boosted
                    ? 'bg-amber-500 hover:bg-amber-600 text-white'
                    : 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white'
                }`}
                title="Mettre en avant cette annonce avec Wave ou Mobile Money"
              >
                <Zap className="w-3.5 h-3.5 fill-current" />
                <span>{property.is_boosted ? '⚡ Sponsorisé (Prolonger)' : '🚀 Sponsoriser / À la Une'}</span>
              </button>
              <button
                onClick={() => setIsPhotosModalOpen(true)}
                className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5"
              >
                <Camera className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Photos</span>
              </button>
              <button
                onClick={() => navigate(`/properties/${property.entity_id || property.id}/edit`)}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Modifier</span>
              </button>
            </>
          )}
          <button
            type="button"
            onClick={handleToggleFavorite}
            aria-label={isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
            title={isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
            className={`w-9 h-9 rounded-xl flex items-center justify-center transition active:scale-95 shadow-sm ${
              isFavorite
                ? 'bg-rose-50 text-rose-500 border border-rose-200 hover:bg-rose-100'
                : 'bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-500'
            }`}
          >
            <Heart className={`w-4 h-4 transition-transform duration-200 ${isFavorite ? 'fill-rose-500 text-rose-500 scale-110' : 'hover:scale-110'}`} />
          </button>
        </div>
      </nav>

      {/* BANNIÈRE STATUT DU BIEN (VENDU OU ARCHIVÉ) */}
      {property.status === 'sold' && (
        <div className="bg-rose-50 border-b border-rose-200 px-4 py-3">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-rose-800 text-sm font-bold">
            <div className="flex items-center gap-2">
              <span className="bg-rose-600 text-white text-xs px-2.5 py-0.5 rounded-lg font-black uppercase tracking-wider shrink-0">
                🏷️ VENDU
              </span>
              <span>Ce bien a été marqué comme vendu et n'est plus disponible sur le marché.</span>
            </div>
            {isOwner && (
              <button
                onClick={() => navigate('/myproperties')}
                className="text-xs bg-white text-rose-700 font-extrabold px-3 py-1.5 rounded-xl border border-rose-200 hover:bg-rose-100 transition shrink-0"
              >
                Gérer dans Mes Annonces
              </button>
            )}
          </div>
        </div>
      )}

      {property.status === 'archived' && (
        <div className="bg-slate-100 border-b border-slate-200 px-4 py-3">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-slate-800 text-sm font-bold">
            <div className="flex items-center gap-2">
              <span className="bg-slate-700 text-white text-xs px-2.5 py-0.5 rounded-lg font-black uppercase tracking-wider shrink-0">
                📦 ARCHIVÉE
              </span>
              <span>Cette annonce a été archivée par son propriétaire.</span>
            </div>
            {isOwner && (
              <button
                onClick={() => navigate('/myproperties')}
                className="text-xs bg-white text-slate-700 font-extrabold px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 transition shrink-0"
              >
                Gérer dans Mes Annonces
              </button>
            )}
          </div>
        </div>
      )}

      <main className="max-w-7xl mx-auto px-4 md:px-8 pt-6">
        {/* GALERIE D'IMAGES & VIDÉO */}
        <section className="mb-8">
          {/* Commutateur Photos / Vidéo si une vidéo est disponible */}
          {property.video_url && (
            <div className="flex items-center gap-2 mb-3">
              <button
                type="button"
                onClick={() => setMediaMode('photos')}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition cursor-pointer shadow-xs ${
                  mediaMode === 'photos'
                    ? 'bg-[#123C32] text-white shadow-sm'
                    : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                <Camera className="w-4 h-4 text-[#E5C78B]" />
                <span>Photos ({images.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setMediaMode('video')}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition cursor-pointer shadow-xs ${
                  mediaMode === 'video'
                    ? 'bg-[#123C32] text-[#E5C78B] shadow-sm ring-2 ring-[#E5C78B]'
                    : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                <Clapperboard className="w-4 h-4 text-[#E5C78B]" />
                <span>Visite Vidéo</span>
                <span className="w-2 h-2 rounded-full bg-[#E5C78B] animate-pulse" />
              </button>
            </div>
          )}

          <div className="relative h-[340px] md:h-[480px] w-full rounded-3xl overflow-hidden shadow-sm border border-slate-200 bg-black">
            {mediaMode === 'video' && property.video_url ? (
              <video
                src={property.video_url}
                poster={property.video_thumbnail || images[0] || undefined}
                controls
                autoPlay
                playsInline
                className="w-full h-full object-contain bg-black"
              />
            ) : (
              <>
                <img
                  src={images[activeImageIndex]}
                  alt={property.title}
                  className="w-full h-full object-cover transition-all duration-300"
                />

                {images.length > 1 && (
                  <>
                    <button
                      onClick={() => setActiveImageIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1))}
                      className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/80 hover:bg-white backdrop-blur shadow flex items-center justify-center cursor-pointer"
                    >
                      <ChevronLeft className="w-5 h-5 text-slate-700" />
                    </button>
                    <button
                      onClick={() => setActiveImageIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1))}
                      className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/80 hover:bg-white backdrop-blur shadow flex items-center justify-center cursor-pointer"
                    >
                      <ChevronRight className="w-5 h-5 text-slate-700" />
                    </button>
                  </>
                )}

                {/* Bouton raccourci vidéo flottant sur l'image si vidéo dispo */}
                {property.video_url && (
                  <button
                    type="button"
                    onClick={() => setMediaMode('video')}
                    className="absolute bottom-4 right-4 px-3.5 py-2 rounded-2xl bg-black/75 hover:bg-black text-white text-xs font-bold backdrop-blur-md border border-white/20 shadow-lg flex items-center gap-2 cursor-pointer transition active:scale-95 group"
                  >
                    <div className="w-6 h-6 rounded-full bg-[#E5C78B] text-[#123C32] flex items-center justify-center">
                      <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                    </div>
                    <span>Voir la vidéo</span>
                  </button>
                )}
              </>
            )}
          </div>

          {/* Miniatures avec option vidéo */}
          <div className="flex gap-3 mt-4 overflow-x-auto pb-2 scrollbar-none items-center">
            {property.video_url && (
              <button
                type="button"
                onClick={() => setMediaMode('video')}
                className={`relative w-24 h-20 rounded-2xl overflow-hidden flex-shrink-0 border-2 transition bg-slate-900 group cursor-pointer ${
                  mediaMode === 'video'
                    ? 'border-[#E5C78B] ring-2 ring-[#E5C78B]/50 scale-105'
                    : 'border-transparent opacity-80 hover:opacity-100'
                }`}
              >
                {property.video_thumbnail || images[0] ? (
                  <img
                    src={property.video_thumbnail || images[0]}
                    alt="Miniature vidéo"
                    className="w-full h-full object-cover opacity-60"
                  />
                ) : null}
                <div className="absolute inset-0 flex flex-col items-center justify-center text-white">
                  <div className="w-7 h-7 rounded-full bg-[#E5C78B] text-[#123C32] flex items-center justify-center shadow-md">
                    <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                  </div>
                  <span className="text-[10px] font-bold mt-1 text-[#E5C78B]">Vidéo</span>
                </div>
              </button>
            )}

            {images.map((imgUrl, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setMediaMode('photos');
                  setActiveImageIndex(idx);
                }}
                className={`relative w-24 h-20 rounded-2xl overflow-hidden flex-shrink-0 border-2 transition cursor-pointer ${
                  mediaMode === 'photos' && activeImageIndex === idx
                    ? 'border-emerald-600 scale-105'
                    : 'border-transparent opacity-65 hover:opacity-100'
                }`}
              >
                <img src={imgUrl} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </section>

        {/* CONTENU PRINCIPAL */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          
          {/* COLONNE GAUCHE (INFOS, CARTE, DÉTAILS) */}
          <div className="lg:col-span-2 space-y-8">
            <div>
              <div className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-emerald-600 mb-1">
                <MapPin className="w-4 h-4 text-emerald-600" />
                <span>{property.city || 'Abidjan'}</span>
                {property.quarter && <span className="text-slate-400">• {property.quarter}</span>}
                {property.locality && <span className="text-slate-400">• {property.locality}</span>}
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                {property.title}
              </h1>
            </div>

            {/* BADGES CARACTÉRISTIQUES CLÉS */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-4 border-y border-slate-200">
              {isLand ? (
                <>
                  <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-2.5">
                    <Maximize2 className="w-5 h-5 text-amber-600" />
                    <div>
                      <p className="text-[11px] text-slate-400 uppercase font-semibold">Superficie</p>
                      <p className="font-bold text-slate-800 text-sm">{Number(property.surface_area || 0).toLocaleString('fr-FR')} m²</p>
                    </div>
                  </div>
                  <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-2.5">
                    <FileText className="w-5 h-5 text-blue-600 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-[11px] text-slate-400 uppercase font-semibold">Titre(s) / Documents</p>
                      <p className="font-bold text-slate-800 text-sm truncate" title={property.title_deed_type}>
                        {property.title_deed_type || 'Non spécifié'}
                      </p>
                    </div>
                  </div>
                  <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-2.5">
                    <Zap className="w-5 h-5 text-emerald-600" />
                    <div>
                      <p className="text-[11px] text-slate-400 uppercase font-semibold">Viabilisation</p>
                      <p className="font-bold text-slate-800 text-sm">{property.is_serviced ? 'Viabilisé' : 'Non viabilisé'}</p>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-2.5">
                    <BedDouble className="w-5 h-5 text-indigo-600" />
                    <div>
                      <p className="text-[11px] text-slate-400 uppercase font-semibold">Pièces</p>
                      <p className="font-bold text-slate-800 text-sm">{property.rooms || property.num_rooms || 1} pièces</p>
                    </div>
                  </div>
                  <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-2.5">
                    <Maximize2 className="w-5 h-5 text-amber-600" />
                    <div>
                      <p className="text-[11px] text-slate-400 uppercase font-semibold">Superficie</p>
                      <p className="font-bold text-slate-800 text-sm">{property.surface_area ? `${Number(property.surface_area).toLocaleString('fr-FR')} m²` : 'N/C'}</p>
                    </div>
                  </div>
                  <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-2.5">
                    <ShowerHead className="w-5 h-5 text-sky-500" />
                    <div>
                      <p className="text-[11px] text-slate-400 uppercase font-semibold">Sanitaires</p>
                      <p className="font-bold text-slate-800 text-sm">{property.bathrooms || 1} SdB</p>
                    </div>
                  </div>
                  <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-2.5">
                    <Users className="w-5 h-5 text-slate-600" />
                    <div>
                      <p className="text-[11px] text-slate-400 uppercase font-semibold">Capacité</p>
                      <p className="font-bold text-slate-800 text-sm">{property.max_guests ? `${property.max_guests} pers.` : 'Standard'}</p>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* DESCRIPTION */}
            <div className="space-y-3">
              <h3 className="text-xl font-bold text-slate-900">À propos de ce bien</h3>
              <p className="text-slate-600 leading-relaxed whitespace-pre-line text-sm sm:text-base">
                {property.description || 'Aucune description fournie.'}
              </p>
            </div>

            {/* 🎬 VISITE VIDÉO IMMERSIVE IMOYA */}
            {property.video_url ? (
              <div className="bg-gradient-to-br from-slate-900 via-slate-950 to-[#123C32] text-white p-6 sm:p-7 rounded-3xl shadow-xl border border-white/10 space-y-4">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 rounded-xl bg-[#E5C78B] text-[#123C32]">
                      <Clapperboard className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-base sm:text-lg text-white flex items-center gap-2">
                        <span>Visite Vidéo du logement</span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-[#E5C78B] text-[#123C32]">
                          Réels IMOYA
                        </span>
                      </h3>
                      <p className="text-xs text-slate-400">
                        Découvrez le bien en conditions réelles comme si vous y étiez.
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => navigate('/reels')}
                    className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-[#E5C78B] font-bold text-xs flex items-center gap-1.5 border border-white/20 transition active:scale-95 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Ouvrir dans les Réels →</span>
                  </button>
                </div>

                <div className="relative max-w-lg mx-auto aspect-9/16 sm:aspect-16/9 rounded-2xl overflow-hidden bg-black border border-white/10 shadow-2xl">
                  <video
                    src={property.video_url}
                    poster={property.video_thumbnail || images[0] || undefined}
                    controls
                    playsInline
                    className="w-full h-full object-contain"
                  />
                </div>
              </div>
            ) : isOwner ? (
              <div className="p-5 rounded-3xl bg-[#123C32]/5 border border-[#123C32]/20 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-[#123C32] text-[#E5C78B] flex items-center justify-center shrink-0">
                    <Video className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-slate-800">Ajoutez une courte visite vidéo</h4>
                    <p className="text-xs text-slate-500">
                      Les annonces avec vidéo apparaissent dans l'onglet « Réels » et obtiennent jusqu'à 3x plus de réservations.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => navigate(`/properties/${property.entity_id || property.id}/edit`)}
                  className="px-4 py-2 rounded-xl bg-[#123C32] hover:bg-[#28665A] text-[#E5C78B] font-bold text-xs shrink-0 transition"
                >
                  Ajouter une vidéo
                </button>
              </div>
            ) : null}

            {/* CONDITIONS FINANCIÈRES DÉTAILLÉES */}
            <div className="bg-slate-100/70 p-5 rounded-3xl border border-slate-200 space-y-3">
              <h4 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
                Conditions & Modalités financières
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs sm:text-sm">
                {isRental ? (
                  <>
                    <div className="bg-white p-3 rounded-xl border border-slate-200">
                      <span className="text-slate-400 block mb-0.5">Caution demandée :</span>
                      <span className="font-bold text-slate-800">{property.caution_months || 2} mois de loyer</span>
                    </div>
                    <div className="bg-white p-3 rounded-xl border border-slate-200">
                      <span className="text-slate-400 block mb-0.5">Avance de loyer :</span>
                      <span className="font-bold text-slate-800">{property.advance_months || 2} mois</span>
                    </div>
                    <div className="bg-white p-3 rounded-xl border border-slate-200">
                      <span className="text-slate-400 block mb-0.5">Frais d'agence :</span>
                      <span className="font-bold text-slate-800">{property.agency_fees ? `${property.agency_fees} FCFA` : '1 mois'}</span>
                    </div>
                  </>
                ) : isSale ? (
                  <>
                    <div className="bg-white p-3 rounded-xl border border-slate-200">
                      <span className="text-slate-400 block mb-0.5">Frais de notaire estimés :</span>
                      <span className="font-bold text-slate-800">~ 7% à 10%</span>
                    </div>
                    <div className="bg-white p-3 rounded-xl border border-slate-200">
                      <span className="text-slate-400 block mb-1">Documents & Titres légaux :</span>
                      {property.title_deed_type ? (
                        <div className="flex flex-wrap gap-1">
                          {property.title_deed_type.split(',').map((doc, idx) => (
                            <span
                              key={idx}
                              className="inline-flex items-center gap-1 bg-blue-50 text-blue-700 border border-blue-200 px-2 py-0.5 rounded-md text-xs font-bold"
                            >
                              <FileText className="w-3 h-3 text-blue-600" />
                              <span>{doc.trim()}</span>
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="font-bold text-slate-800">Vente directe</span>
                      )}
                    </div>
                    <div className="bg-white p-3 rounded-xl border border-slate-200">
                      <span className="text-slate-400 block mb-0.5">Paiement échelonné :</span>
                      <span className="font-bold text-slate-800">{property.staggered_payment ? 'Accepté' : 'Non disponible'}</span>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="bg-white p-3 rounded-xl border border-slate-200">
                      <span className="text-slate-400 block mb-0.5">Check-in :</span>
                      <span className="font-bold text-slate-800">À partir de 14:00</span>
                    </div>
                    <div className="bg-white p-3 rounded-xl border border-slate-200">
                      <span className="text-slate-400 block mb-0.5">Check-out :</span>
                      <span className="font-bold text-slate-800">Jusqu'à 12:00</span>
                    </div>
                    <div className="bg-white p-3 rounded-xl border border-slate-200">
                      <span className="text-slate-400 block mb-0.5">Annulation gratuite :</span>
                      <span className="font-bold text-emerald-600">Sous 3h après entrée</span>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* ÉQUIPEMENTS & COMMODITÉS */}
            {!isLand && (
              <div className="space-y-4">
                <h3 className="text-xl font-bold text-slate-900">Équipements & Prestations</h3>
                {parsedAmenities.length > 0 ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
                    {parsedAmenities.map((amenity, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-2.5 bg-white px-3.5 py-3 rounded-2xl border border-slate-200 shadow-sm"
                      >
                        {renderAmenityIcon(amenity)}
                        <span className="font-medium text-slate-700">{amenity}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-slate-400 italic text-sm">Aucun équipement additionnel spécifié.</p>
                )}
              </div>
            )}

            {/* 🗺️ CARTE DE LOCALISATION DU BIEN */}
            <div className="space-y-4 pt-2">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-slate-900">Localisation précise</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {property.address || property.quarter || 'Abidjan, Côte d\'Ivoire'}
                  </p>
                </div>
                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 hover:text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Itinéraire
                </a>
              </div>

              {/* Rendu carte OpenStreetMap */}
              <div className="h-72 w-full rounded-3xl overflow-hidden border border-slate-200 shadow-sm relative bg-slate-100">
                <iframe
                  title="Carte du bien"
                  width="100%"
                  height="100%"
                  frameBorder="0"
                  scrolling="no"
                  src={mapEmbedUrl}
                  className="filter contrast-[1.05]"
                />
              </div>
            </div>

            {/* 👤 FICHE DU PROPRIÉTAIRE / AGENCE & SES AUTRES ANNONCES */}
            <OwnerProfileSection property={property} />

            {/* 💬 QUESTIONS & COMMENTAIRES SYNCHRONISÉS AVEC LES RÉELS */}
            <ReelCommentsDrawer
              mode="inline"
              propertyId={property.id}
              propertyTitle={property.title}
              propertyOwnerId={property.host_id || property.host?.id}
              currentUser={user}
              isAuthenticated={Boolean(isAuthenticated || user)}
              highlightCommentId={highlightCommentId}
              onHighlightConsumed={() => setHighlightCommentId(null)}
              onRequireAuth={() =>
                navigate(`/login?redirect=${encodeURIComponent(window.location.pathname)}`)
              }
            />
          </div>

          {/* COLONNE DROITE : CARD RÉSERVATION & ACTIONS */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 bg-white rounded-3xl p-6 shadow-sm border border-slate-200 space-y-6">
              <div className="flex items-baseline justify-between border-b border-slate-100 pb-4">
                <div>
                  <span className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                    {Number(effectivePrice || 0).toLocaleString('fr-FR')} FCFA
                  </span>
                  <span className="text-slate-400 text-xs ml-1 font-medium">
                    {priceUnitLabel}
                  </span>
                </div>
                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
                  {isLand ? 'Terrain' : (isSaleHouse ? 'Vente' : (isRental ? 'Location' : 'Meublé'))}
                </span>
              </div>

              {/* ACTIONS SELON LE STATUT ET LE TYPE */}
              {property.status === 'sold' ? (
                <div className="space-y-4 text-center p-5 bg-rose-50/70 rounded-2xl border border-rose-200/80">
                  <div className="w-12 h-12 bg-rose-100 text-rose-600 rounded-2xl flex items-center justify-center mx-auto text-xl shadow-xs">
                    🏷️
                  </div>
                  <div>
                    <h3 className="font-black text-rose-950 text-sm">Bien Déjà Vendu</h3>
                    <p className="text-slate-500 text-xs mt-1.5 leading-relaxed">
                      Cette annonce n'est plus disponible sur le marché. Les demandes de visite et réservations sont désactivées.
                    </p>
                  </div>
                  <div className="pt-2">
                    <button
                      type="button"
                      disabled
                      className="w-full bg-slate-200 text-slate-500 font-bold py-3 rounded-2xl cursor-not-allowed text-xs"
                    >
                      Annonce non disponible
                    </button>
                  </div>
                </div>
              ) : property.status === 'archived' ? (
                <div className="space-y-4 text-center p-5 bg-slate-100/80 rounded-2xl border border-slate-200">
                  <div className="w-12 h-12 bg-slate-200 text-slate-600 rounded-2xl flex items-center justify-center mx-auto text-xl shadow-xs">
                    📦
                  </div>
                  <div>
                    <h3 className="font-black text-slate-900 text-sm">Annonce Archivée</h3>
                    <p className="text-slate-500 text-xs mt-1.5 leading-relaxed">
                      Ce bien est actuellement hors ligne. Seul le propriétaire peut le republier.
                    </p>
                  </div>
                  <div className="pt-2">
                    <button
                      type="button"
                      disabled
                      className="w-full bg-slate-200 text-slate-500 font-bold py-3 rounded-2xl cursor-not-allowed text-xs"
                    >
                      Annonce archivée
                    </button>
                  </div>
                </div>
              ) : isSale ? (
                <div className="space-y-4">
                  <p className="text-slate-500 text-xs leading-relaxed">
                    Ce bien est disponible à la vente. Réservez une visite pour vérifier le site et consulter les documents fonciers originaux.
                  </p>
                  <button
                    type="button"
                    onClick={() => setIsVisitModalOpen(true)}
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 rounded-2xl shadow-sm transition active:scale-95 flex items-center justify-center gap-2 text-sm"
                  >
                    <Calendar className="w-4 h-4" /> Planifier une visite
                  </button>
                </div>
              ) : isRental ? (
                <div className="space-y-4">
                  <p className="text-slate-500 text-xs leading-relaxed">
                    Logement destiné à la location longue durée. Prenez rendez-vous directement avec le gestionnaire pour une visite des lieux.
                  </p>
                  <button
                    type="button"
                    onClick={() => setIsVisitModalOpen(true)}
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 rounded-2xl shadow-sm transition active:scale-95 flex items-center justify-center gap-2 text-sm"
                  >
                    <Calendar className="w-4 h-4" /> Demander une visite
                  </button>
                </div>
              ) : (
                /* Résidence courte durée */
                <div className="space-y-4">

                  {nights > 0 && (
                    <div className="space-y-2 text-xs text-slate-600 border-t border-slate-100 pt-3">
                      <div className="flex justify-between">
                        <span>{Number(effectivePrice).toLocaleString('fr-FR')} FCFA x {nights} nuit(s)</span>
                        <span className="font-semibold">{Number(totalPrice).toLocaleString('fr-FR')} FCFA</span>
                      </div>
                      <div className="flex justify-between font-bold text-slate-900 text-sm pt-2 border-t border-slate-100">
                        <span>Total estimé</span>
                        <span>{Number(totalPrice).toLocaleString('fr-FR')} FCFA</span>
                      </div>
                    </div>
                  )}

                  <button
                    onClick={() => setBookingOpen(true)}
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 rounded-2xl shadow-sm transition active:scale-95 text-sm"
                  >
                    {nights > 0 ? 'Réserver maintenant' : 'Reservé votre séjour'}
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsVisitModalOpen(true)}
                    className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold py-2.5 rounded-2xl text-xs transition flex items-center justify-center gap-1.5"
                  >
                    <Calendar className="w-3.5 h-3.5" /> Planifier une visite préalable
                  </button>
                </div>
              )}

              {/* BOUTON RAPIDE WHATSAPP & PROFIL PROPRIÉTAIRE DANS LA SIDEBAR */}
              {property.status !== 'sold' && property.status !== 'archived' && (() => {
                const hostPhone = getHostPhone(property.host);
                const hostWhatsapp = buildWhatsAppUrl(
                  hostPhone,
                  buildPropertyWhatsAppMessage(property)
                );
                const hostTargetId = property.host?.entity_id || property.host?.id || property.host_id;
                return (
                  <div className="pt-3 border-t border-slate-100 space-y-2.5">
                    {hostWhatsapp && (
                      <a
                        href={hostWhatsapp}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full bg-[#25D366] hover:bg-[#1ebe5d] text-white font-extrabold py-3 rounded-2xl shadow-sm transition active:scale-95 flex items-center justify-center gap-2 text-xs sm:text-sm"
                      >
                        <MessageCircle className="w-4 h-4 fill-current" />
                        <span>Contacter le propriétaire sur WhatsApp</span>
                      </a>
                    )}
                    {hostTargetId && (
                      <button
                        type="button"
                        onClick={() =>
                          navigate(`/hosts/${hostTargetId}?fromProperty=${encodeURIComponent(property.id)}`)
                        }
                        className="w-full bg-[#F8F6F0] hover:bg-[#123C32] text-[#123C32] hover:text-[#E5C78B] border border-[#123C32]/20 font-bold py-2.5 rounded-2xl text-xs transition cursor-pointer"
                      >
                        Voir le profil & les autres annonces du propriétaire
                      </button>
                    )}
                  </div>
                );
              })()}
            </div>
          </div>

        </div>
      </main>

      {/* MODALS */}
      {bookingOpen && (
        <BookingModal
          property={property}
          initialCheckIn={checkIn}
          initialCheckOut={checkOut}
          onClose={() => setBookingOpen(false)}
        />
      )}

      <VisitRequestModal
        isOpen={isVisitModalOpen}
        onClose={() => setIsVisitModalOpen(false)}
        property={property}
        isRental={isRental}
      />

      <EditPropertyModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        property={property}
        onUpdated={(updatedProp) => setProperty(updatedProp)}
      />

      <ImageManagerModal
        isOpen={isPhotosModalOpen}
        onClose={() => setIsPhotosModalOpen(false)}
        property={property}
        isRental={false}
        onImagesUpdated={(updatedImages) => {
          setProperty((prev) => ({ ...prev, images: updatedImages }));
        }}
      />

      <BoostModal
        isOpen={isBoostModalOpen}
        onClose={() => {
          setIsBoostModalOpen(false);
          fetchProperty();
        }}
        property={property}
      />
    </div>
  );
}