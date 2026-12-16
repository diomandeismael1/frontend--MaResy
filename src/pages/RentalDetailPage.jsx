import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import api, { BACKEND_URL } from '../services/api';
import { toggleFavorite } from '../features/favorites/favoriteSlice';
import VisitRequestModal from '../components/rental_property/VisitRequestModal';
import EditRentalModal from '../components/rental_property/EditRentalModal';
import ImageManagerModal from '../components/common/ImageManagerModal';
import BoostModal from '../components/property/BoostModal';
import ReportOfferModal from '../components/property/ReportOfferModal';
import BoostCountdown from '../components/properties/BoostCountdown';
import { useFeatureFlags } from '../hooks/useFeatureFlags';
import useSeo from '../hooks/useSeo';
import OwnerProfileSection from '../components/property/OwnerProfileSection';
import {
  getHostPhone,
  buildWhatsAppUrl,
  buildPropertyWhatsAppMessage,
} from '../utils/whatsapp';
import {
  Heart,
  Camera,
  MessageCircle,
  Phone,
  Calendar,
  MapPin,
  ChevronLeft,
  ChevronRight,
  Zap,
  Pencil,
  BadgeCheck,
  ShieldCheck,
  Clock,
  Clapperboard,
  Play,
  Wifi,
  Snowflake,
  Waves,
  Car,
  Shield,
  Sunrise,
  Utensils,
  Sparkles,
  DoorOpen,
  BedDouble,
  ShowerHead,
  Maximize2,
  Sofa,
  FileText,
  CheckCircle2,
  Flag,
} from 'lucide-react';

// Mappage des icônes pour les aménagements/équipements de location
const RENTAL_AMENITY_ICONS = {
  wifi: Wifi,
  climatisation: Snowflake,
  piscine: Waves,
  parking: Car,
  securite: Shield,
  balcon: Sunrise,
  cuisine: Utensils,
  machine: Sparkles,
};

function getAmenityIcon(name = '') {
  const cleanName = name.toLowerCase().trim();
  for (const [key, IconComp] of Object.entries(RENTAL_AMENITY_ICONS)) {
    if (cleanName.includes(key)) return IconComp;
  }
  return CheckCircle2;
}

export default function RentalDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { monetizationEnabled } = useFeatureFlags();

  const [rental, setRental] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [mediaMode, setMediaMode] = useState('photos'); // 'photos' | 'video'

  // État d'ouverture des modals
  const [isVisitModalOpen, setIsVisitModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isPhotosModalOpen, setIsPhotosModalOpen] = useState(false);
  const [isBoostModalOpen, setIsBoostModalOpen] = useState(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);

  // Auth & Permissions
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const isOwner = Boolean(
    user &&
    (user.id === rental?.host_id ||
      user.id === rental?.host?.id ||
      user.entity_id === rental?.host?.entity_id ||
      user.role === 'rental_owner' ||
      user.role === 'host')
  );

  // Redux Favorites avec matching multi-identifiants
  const favorites = useSelector((state) => state.favorites?.favorites || []);
  const isFavorite = favorites.some((item) => {
    const itemId = String(item?.id || item?.property_id || item?.rental_property_id || item?.favorite_id || '');
    return Boolean(id && itemId === String(id));
  });

  const handleToggleFavorite = () => {
    if (!isAuthenticated && !user) {
      navigate(`/login?redirect=${encodeURIComponent(window.location.pathname)}`, {
        state: { from: window.location.pathname, message: 'Connectez-vous pour ajouter ce logement à vos favoris.' },
      });
      return;
    }
    dispatch(toggleFavorite({ ...rental, id, is_rental: true }));
  };

  const fetchRental = async () => {
    try {
      setLoading(true);
      let data;
      try {
        const res = await api.get(`/rentals/${id}`);
        data = res.data;
      } catch (firstErr) {
        const res = await api.get(`/properties/${id}`);
        data = res.data;
      }
      setRental(data);
    } catch (err) {
      console.error('Erreur de chargement de la location :', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRental();
    window.addEventListener('app:refresh', fetchRental);
    return () => window.removeEventListener('app:refresh', fetchRental);
  }, [id]);

  // SEO dynamique + Schema.org pour Google Search Console
  const firstRentalImg = (() => {
    const raw = rental?.images?.[0];
    const url = typeof raw === 'string' ? raw : raw?.url || raw?.image_url;
    if (!url) return undefined;
    return url.startsWith('http') ? url : `${BACKEND_URL}/${url.replace(/^\/+/, '')}`;
  })();

  useSeo({
    title: rental
      ? `${rental.title} — Location à ${rental.locality || rental.city || "Abidjan"}`
      : 'Annonce de location',
    description: rental?.description || undefined,
    canonicalPath: `/rentals/${id}`,
    image: firstRentalImg,
    type: 'article',
    noIndex: !loading && !rental,
    jsonLd: rental
      ? {
          '@context': 'https://schema.org',
          '@type': 'RealEstateListing',
          name: rental.title,
          description: rental.description || '',
          url: `https://www.imoya.ci/rentals/${id}`,
          ...(firstRentalImg ? { image: [firstRentalImg] } : {}),
          ...(rental.monthly_rent
            ? {
                offers: {
                  '@type': 'Offer',
                  price: Number(rental.monthly_rent),
                  priceCurrency: 'XOF',
                  availability: rental.is_available === false
                    ? 'https://schema.org/OutOfStock'
                    : 'https://schema.org/InStock',
                },
              }
            : {}),
          address: {
            '@type': 'PostalAddress',
            addressLocality: rental.locality || rental.city || 'Abidjan',
            addressRegion: rental.city || 'Abidjan',
            addressCountry: 'CI',
          },
        }
      : null,
  });

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-emerald-600 border-t-transparent" />
      </div>
    );
  }

  if (!rental) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 p-4">
        <h2 className="text-2xl font-bold text-slate-800 mb-2">Location introuvable</h2>
        <p className="text-slate-500 mb-6">Ce logement n'est plus disponible ou a été supprimé.</p>
        <button
          onClick={() => navigate('/')}
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2.5 rounded-xl transition font-medium"
        >
          Retour aux annonces
        </button>
      </div>
    );
  }

  // Traitement des images
  const images =
    rental.images && rental.images.length > 0
      ? rental.images.map((img) => {
        const url = typeof img === 'string' ? img : img.url || img.image_url;
        return url?.startsWith('http')
          ? url
          : `${BACKEND_URL}${url?.startsWith('/') ? '' : '/'}${url}`;
      })
      : ['https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=80'];

  // Normalisation des Amenities
  let parsedAmenities = [];
  if (Array.isArray(rental.amenities)) {
    parsedAmenities = rental.amenities.map((item) => {
      if (typeof item === 'object' && item !== null) {
        const label = item.label || item.name || '';
        return { label, Icon: getAmenityIcon(label) };
      }
      return { label: item, Icon: getAmenityIcon(item) };
    });
  } else if (typeof rental.amenities === 'string') {
    try {
      const parsed = JSON.parse(rental.amenities);
      if (Array.isArray(parsed)) {
        parsedAmenities = parsed.map((item) => ({ label: item, Icon: getAmenityIcon(item) }));
      }
    } catch {
      parsedAmenities = rental.amenities.split(',').map((item) => ({
        label: item.trim(),
        Icon: getAmenityIcon(item.trim()),
      }));
    }
  }

  const monthlyPrice = rental.financials?.monthly_rent || rental.monthly_rent || rental.price;
  const formattedPrice = monthlyPrice ? Number(monthlyPrice).toLocaleString('fr-FR') : 'N/C';
  const hostPhone = getHostPhone(rental.host);
  const hostWhatsapp = buildWhatsAppUrl(hostPhone, buildPropertyWhatsAppMessage(rental));
  const hostTargetId = rental.host?.entity_id || rental.host?.id || rental.host_id;

  return (
    <div className="min-h-screen bg-slate-50 pb-36 lg:pb-20">
      {/* NAVIGATION COLLANTE AVEC BOUTON PLANIFIER VISITE IMMÉDIAT */}
      <nav className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200/80 px-4 md:px-10 py-3 flex items-center justify-between gap-3 shadow-2xs">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-slate-700 hover:text-slate-950 font-semibold transition group shrink-0 cursor-pointer"
          >
            <span className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center group-hover:bg-slate-200 transition">
              <ChevronLeft className="w-5 h-5 text-slate-700" />
            </span>
            <span className="hidden sm:inline text-sm">Retour</span>
          </button>

          <div className="min-w-0 hidden md:block">
            <h1 className="text-sm font-bold text-slate-800 truncate max-w-xs lg:max-w-md">
              {rental.title}
            </h1>
            <p className="text-xs text-emerald-700 font-bold">{formattedPrice} FCFA / mois</p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setIsVisitModalOpen(true)}
            className="bg-[#123C32] hover:bg-[#1a5245] text-[#E5C78B] font-extrabold px-3.5 py-2 rounded-xl text-xs sm:text-sm shadow-sm transition active:scale-95 flex items-center gap-1.5 cursor-pointer"
          >
            <Calendar className="w-3.5 h-3.5 shrink-0" />
            <span>Planifier une visite</span>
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

          {isOwner && (
            <>
              {monetizationEnabled && (
                <button
                  type="button"
                  onClick={() => setIsBoostModalOpen(true)}
                  className={`px-3 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-sm cursor-pointer ${rental.is_boosted
                      ? 'bg-amber-500 hover:bg-amber-600 text-white'
                      : 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white'
                    }`}
                >
                  <Zap className="w-3.5 h-3.5 fill-current" />
                  <span className="hidden xl:inline">
                    {rental.is_boosted ? 'Sponsorisé' : 'Sponsoriser'}
                  </span>
                </button>
              )}
              <button
                onClick={() => setIsPhotosModalOpen(true)}
                className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 px-3 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
              >
                <Camera className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Photos</span>
              </button>
              <button
                onClick={() => setIsEditModalOpen(true)}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 px-3 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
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
            className={`w-9 h-9 rounded-xl flex items-center justify-center transition active:scale-95 shadow-xs cursor-pointer ${isFavorite
                ? 'bg-rose-50 text-rose-500 border border-rose-200 hover:bg-rose-100'
                : 'bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-500'
              }`}
          >
            <Heart className={`w-4 h-4 transition-transform duration-200 ${isFavorite ? 'fill-rose-500 text-rose-500 scale-110' : 'hover:scale-110'}`} />
          </button>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 md:px-8 pt-5">
        {/* CARROUSEL PHOTOS & VIDÉO */}
        <section className="mb-6">
          {/* Commutateur Photos / Vidéo si une vidéo est disponible */}
          {rental.video_url && (
            <div className="flex items-center gap-2 mb-3">
              <button
                type="button"
                onClick={() => setMediaMode('photos')}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition cursor-pointer shadow-xs ${mediaMode === 'photos'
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
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition cursor-pointer shadow-xs ${mediaMode === 'video'
                    ? 'bg-[#123C32] text-[#E5C78B] shadow-sm ring-2 ring-[#E5C78B]'
                    : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
                  }`}
              >
                <Clapperboard className="w-4 h-4 text-[#E5C78B]" />
                <span>Vidéo</span>
                <span className="w-2 h-2 rounded-full bg-[#E5C78B] animate-pulse" />
              </button>
            </div>
          )}

          <div className="relative h-[300px] sm:h-[380px] md:h-[460px] w-full rounded-3xl overflow-hidden shadow-sm border border-slate-200 bg-slate-900">
            {mediaMode === 'video' && rental.video_url ? (
              <video
                src={rental.video_url}
                poster={rental.video_thumbnail || images[0] || undefined}
                controls
                autoPlay
                playsInline
                className="w-full h-full object-contain bg-black"
              />
            ) : (
              <>
                <img
                  src={images[activeImageIndex]}
                  alt={rental.title}
                  className="w-full h-full object-cover transition-all duration-300"
                />

                <div className="absolute top-4 left-4 flex flex-wrap items-center gap-2 z-10">
                  <span className="px-3 py-1.5 rounded-full text-xs font-extrabold bg-[#123C32]/90 text-[#E5C78B] backdrop-blur-md shadow-sm">
                    Location Mensuelle
                  </span>
                  {rental.is_boosted && (
                    <BoostCountdown
                      boostedUntil={rental.boosted_until || rental.boost_expires_at}
                      variant="badge"
                      onReboost={isOwner ? () => setIsBoostModalOpen(true) : undefined}
                      showReboostButton={isOwner}
                    />
                  )}
                </div>

                <div className="absolute top-4 right-4 px-3 py-1.5 rounded-full bg-black/65 text-white text-xs font-semibold backdrop-blur-md">
                  {activeImageIndex + 1} / {images.length}
                </div>

                {images.length > 1 && (
                  <>
                    <button
                      onClick={() =>
                        setActiveImageIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1))
                      }
                      className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/85 hover:bg-white backdrop-blur shadow flex items-center justify-center cursor-pointer"
                    >
                      <ChevronLeft className="w-5 h-5 text-slate-800" />
                    </button>
                    <button
                      onClick={() =>
                        setActiveImageIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1))
                      }
                      className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/85 hover:bg-white backdrop-blur shadow flex items-center justify-center cursor-pointer"
                    >
                      <ChevronRight className="w-5 h-5 text-slate-800" />
                    </button>
                  </>
                )}

                {rental.video_url && (
                  <button
                    type="button"
                    onClick={() => setMediaMode('video')}
                    className="absolute bottom-4 right-4 px-3.5 py-2 rounded-2xl bg-black/75 hover:bg-black text-white text-xs font-bold backdrop-blur-md border border-white/20 shadow-lg flex items-center gap-2 cursor-pointer transition active:scale-95"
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

          {(images.length > 1 || rental.video_url) && (
            <div className="flex gap-2.5 mt-3 overflow-x-auto pb-1 scrollbar-none items-center">
              {rental.video_url && (
                <button
                  type="button"
                  onClick={() => setMediaMode('video')}
                  className={`relative w-20 h-16 sm:w-24 sm:h-18 rounded-2xl overflow-hidden flex-shrink-0 border-2 transition bg-slate-900 group cursor-pointer ${mediaMode === 'video'
                      ? 'border-[#E5C78B] ring-2 ring-[#E5C78B]/50 scale-105'
                      : 'border-transparent opacity-80 hover:opacity-100'
                    }`}
                >
                  {rental.video_thumbnail || images[0] ? (
                    <img
                      src={rental.video_thumbnail || images[0]}
                      alt="Miniature vidéo"
                      className="w-full h-full object-cover opacity-60"
                    />
                  ) : null}
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-white">
                    <div className="w-7 h-7 rounded-full bg-[#E5C78B] text-[#123C32] flex items-center justify-center shadow-md">
                      <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                    </div>
                    <span className="text-[10px] font-bold mt-0.5 text-[#E5C78B]">Vidéo</span>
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
                  className={`relative w-20 h-16 sm:w-24 sm:h-18 rounded-2xl overflow-hidden flex-shrink-0 border-2 transition cursor-pointer ${mediaMode === 'photos' && activeImageIndex === idx
                      ? 'border-emerald-600 scale-105 shadow-xs'
                      : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                >
                  <img src={imgUrl} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </section>

        {/* CARTE D'ACTION IMMÉDIATE EN HAUT DE PAGE */}
        <section className="mb-8 bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-sm">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
            <div className="space-y-2 min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-bold text-emerald-700">
                <span className="inline-flex items-center gap-1 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
                  <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{rental.city || 'Abidjan'}</span>
                  {rental.locality && <span>• {rental.locality}</span>}
                  {rental.quarter && <span>• {rental.quarter}</span>}
                </span>
                <span className="inline-flex items-center gap-1 bg-slate-100 text-slate-700 px-2.5 py-1 rounded-full text-xs font-semibold">
                  <BadgeCheck className="w-3.5 h-3.5 text-emerald-600" />
                  Location vérifiée IMOYA
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                {rental.title}
              </h1>

              <div className="flex items-baseline gap-2 pt-1">
                <span className="text-2xl sm:text-3xl font-black text-[#123C32]">
                  {formattedPrice} FCFA
                </span>
                <span className="text-slate-500 text-sm font-semibold">/ mois</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setIsVisitModalOpen(true)}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold px-6 py-3.5 rounded-2xl shadow-md hover:shadow-emerald-600/20 transition active:scale-95 flex items-center justify-center gap-2 text-sm sm:text-base cursor-pointer"
              >
                <Calendar className="w-4 h-4 shrink-0" />
                <span>Planifier une visite</span>
              </button>

              {hostWhatsapp && (
                <a
                  href={hostWhatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-[#25D366] hover:bg-[#1ebe5d] text-white font-extrabold px-4 py-3.5 rounded-2xl shadow-xs transition active:scale-95 flex items-center justify-center gap-2 text-xs sm:text-sm"
                >
                  <MessageCircle className="w-4 h-4 fill-current shrink-0" />
                  <span>WhatsApp</span>
                </a>
              )}
            </div>
          </div>
        </section>

        {/* DISPOSITION DES DÉTAILS */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* COLONNE GAUCHE : DÉTAILS DU LOGEMENT */}
          <div className="lg:col-span-2 space-y-8">
            {/* SPÉCIFICATIONS DU BAIL */}
            <div className="flex flex-wrap gap-3">
              <div className="flex items-center gap-2 bg-white px-4 py-2.5 rounded-2xl shadow-2xs border border-slate-200 text-slate-700 text-sm font-semibold">
                <DoorOpen className="w-4 h-4 text-emerald-600" />
                <span>{(rental.living_rooms || 0) + (rental.bedrooms || 0) || 1} Pièce(s)</span>
              </div>
              {rental.bedrooms && (
                <div className="flex items-center gap-2 bg-white px-4 py-2.5 rounded-2xl shadow-2xs border border-slate-200 text-slate-700 text-sm font-semibold">
                  <BedDouble className="w-4 h-4 text-emerald-600" />
                  <span>{rental.bedrooms} Chambre(s)</span>
                </div>
              )}
              {rental.bathrooms && (
                <div className="flex items-center gap-2 bg-white px-4 py-2.5 rounded-2xl shadow-2xs border border-slate-200 text-slate-700 text-sm font-semibold">
                  <ShowerHead className="w-4 h-4 text-emerald-600" />
                  <span>{rental.bathrooms} Salle(s) de bain</span>
                </div>
              )}
              {rental.total_area && (
                <div className="flex items-center gap-2 bg-white px-4 py-2.5 rounded-2xl shadow-2xs border border-slate-200 text-slate-700 text-sm font-semibold">
                  <Maximize2 className="w-4 h-4 text-emerald-600" />
                  <span>{rental.total_area} m²</span>
                </div>
              )}
              <div className="flex items-center gap-2 bg-white px-4 py-2.5 rounded-2xl shadow-2xs border border-slate-200 text-slate-700 text-sm font-semibold">
                <Sofa className="w-4 h-4 text-emerald-600" />
                <span>{rental.furnished ? 'Meublé' : 'Non meublé'}</span>
              </div>
              {rental.minimum_lease_months && (
                <div className="flex items-center gap-2 bg-white px-4 py-2.5 rounded-2xl shadow-2xs border border-slate-200 text-slate-700 text-sm font-semibold">
                  <FileText className="w-4 h-4 text-emerald-600" />
                  <span>{rental.minimum_lease_months} mois de bail minimum</span>
                </div>
              )}
            </div>

            {/* DESCRIPTION */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-2xs space-y-3">
              <h3 className="text-xl font-bold text-slate-800">Description du bien</h3>
              <p className="text-slate-600 leading-relaxed whitespace-pre-line">
                {rental.description || 'Aucune description renseignée pour cette location.'}
              </p>
            </div>

            {/* AMÉNAGEMENTS ET ÉQUIPEMENTS */}
            <div className="space-y-4">
              <h3 className="text-xl font-bold text-slate-800">Caractéristiques & Équipements</h3>
              {parsedAmenities.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm text-slate-700">
                  {parsedAmenities.map((amenity, idx) => {
                    const AmenityIcon = amenity.Icon || CheckCircle2;
                    return (
                      <div
                        key={idx}
                        className="flex items-center gap-3 bg-white px-4 py-3 rounded-2xl shadow-2xs border border-slate-200"
                      >
                        <AmenityIcon className="w-5 h-5 text-emerald-600 shrink-0" />
                        <span className="font-medium text-slate-800">{amenity.label}</span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-slate-500 italic">Aucun équipement spécifique listé.</p>
              )}
            </div>

            {/* FICHE DU PROPRIÉTAIRE / AGENCE & SES AUTRES ANNONCES */}
            <OwnerProfileSection property={rental} />
          </div>

          {/* COLONNE DROITE : WIDGET TARIF ET ACTION DE VISITE */}
          <div className="lg:col-span-1">
            <div className="sticky top-20 bg-white rounded-3xl p-6 shadow-md border border-slate-200/90 space-y-5">
              <div className="border-b border-slate-100 pb-4">
                <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider block mb-1">
                  Loyer Mensuel
                </span>
                <div className="flex items-baseline justify-between">
                  <span className="text-3xl font-extrabold text-slate-800">
                    {formattedPrice} FCFA
                  </span>
                  <span className="text-slate-400 text-sm ml-1">/ mois</span>
                </div>

                {rental.deposit && (
                  <div className="mt-3 text-xs bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-slate-600 flex justify-between">
                    <span>Caution / Dépôt :</span>
                    <span className="font-bold text-slate-800">
                      {Number(rental.deposit).toLocaleString('fr-FR')} FCFA
                    </span>
                  </div>
                )}
              </div>

              <div className="space-y-3">
                <button
                  type="button"
                  onClick={() => setIsVisitModalOpen(true)}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold py-3.5 rounded-2xl shadow-md transition active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Planifier une visite</span>
                </button>

                {hostWhatsapp && (
                  <a
                    href={hostWhatsapp}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full bg-[#25D366] hover:bg-[#1ebe5d] text-white font-extrabold py-3 rounded-2xl shadow-xs transition active:scale-95 flex items-center justify-center gap-2 text-xs sm:text-sm"
                  >
                    <MessageCircle className="w-4 h-4 fill-current" />
                    <span>Contacter sur WhatsApp</span>
                  </a>
                )}

                {hostPhone && (
                  <a
                    href={`tel:${hostPhone}`}
                    className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold py-2.5 rounded-2xl text-xs transition flex items-center justify-center gap-2"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>Appeler ({hostPhone})</span>
                  </a>
                )}

                {hostTargetId && (
                  <button
                    type="button"
                    onClick={() =>
                      navigate(`/hosts/${hostTargetId}?fromProperty=${encodeURIComponent(rental.id)}`)
                    }
                    className="w-full bg-[#F8F6F0] hover:bg-[#123C32] text-[#123C32] hover:text-[#E5C78B] border border-[#123C32]/20 font-bold py-2.5 rounded-2xl text-xs transition cursor-pointer"
                  >
                    Voir le profil & les annonces du propriétaire
                  </button>
                )}
              </div>

              <div className="pt-3 border-t border-slate-100 space-y-2 text-[11px] text-slate-500">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Visite accompagnée avec le propriétaire ou l'agence</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Rappel WhatsApp automatique le matin de la visite</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* BARRE D'ACTION FLOTTANTE MOBILE */}
      <div className="lg:hidden fixed bottom-[82px] md:bottom-4 inset-x-3 z-30">
        <div className="max-w-lg mx-auto bg-white/95 backdrop-blur-xl border border-slate-200/90 rounded-2xl px-4 py-3 shadow-[0_10px_30px_rgba(15,23,42,0.16)] flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-bold text-slate-400 uppercase truncate">
              Location Mensuelle
            </p>
            <div className="flex items-baseline gap-1">
              <span className="text-base sm:text-lg font-black text-[#123C32]">
                {formattedPrice} FCFA
              </span>
              <span className="text-[11px] font-semibold text-slate-500">/ mois</span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {hostWhatsapp && (
              <a
                href={hostWhatsapp}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Contacter sur WhatsApp"
                className="w-11 h-11 rounded-xl bg-[#25D366] hover:bg-[#1ebe5d] text-white flex items-center justify-center shadow-xs transition active:scale-95"
              >
                <MessageCircle className="w-5 h-5 fill-current" />
              </a>
            )}
            <button
              type="button"
              onClick={() => setIsVisitModalOpen(true)}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold px-4 py-3 rounded-xl shadow-sm transition active:scale-95 flex items-center gap-1.5 text-xs sm:text-sm cursor-pointer"
            >
              <Calendar className="w-4 h-4 shrink-0" />
              <span>Planifier une visite</span>
            </button>
          </div>
        </div>
      </div>

      {/* MODALS */}
      <VisitRequestModal
        isOpen={isVisitModalOpen}
        onClose={() => setIsVisitModalOpen(false)}
        property={rental}
        isRental={true}
      />

      <EditRentalModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        property={rental}
        onUpdated={(updatedRental) => setRental(updatedRental)}
      />

      <ImageManagerModal
        isOpen={isPhotosModalOpen}
        onClose={() => setIsPhotosModalOpen(false)}
        property={rental}
        isRental={true}
        onImagesUpdated={(updatedImages) => {
          setRental((prev) => ({ ...prev, images: updatedImages }));
        }}
      />

      <BoostModal
        isOpen={isBoostModalOpen}
        onClose={() => {
          setIsBoostModalOpen(false);
          fetchRental();
        }}
        property={rental}
      />

      <ReportOfferModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        offerId={rental?.id || id}
        offerTitle={rental?.title}
      />
    </div>
  );
}
