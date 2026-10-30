import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import api, { BACKEND_URL } from '../services/api';
import { toggleFavorite } from '../features/favorites/favoriteSlice';
import VisitRequestModal from '../components/rental_property/VisitRequestModal';
import EditRentalModal from '../components/rental_property/EditRentalModal';
import VersionHistoryModal from '../components/common/VersionHistoryModal';
import ImageManagerModal from '../components/common/ImageManagerModal';
import BoostModal from '../components/property/BoostModal';
import OwnerProfileSection from '../components/property/OwnerProfileSection';
import {
  getHostPhone,
  buildWhatsAppUrl,
  buildPropertyWhatsAppMessage,
} from '../utils/whatsapp';
import { Heart, Camera, Clapperboard, Play, Video, MessageCircle, Phone } from 'lucide-react';

// Mappage des icônes pour les aménagement/équipements de location
const RENTAL_AMENITY_ICONS = {
  wifi: '📶',
  climatisation: '❄️',
  piscine: '🏊‍♂️',
  parking: '🅿️',
  securite: '🛡️',
  balcon: '🌅',
  cuisine: '🍳',
  machine: '🧺',
};

function getAmenityIcon(name = '') {
  const cleanName = name.toLowerCase().trim();
  for (const [key, icon] of Object.entries(RENTAL_AMENITY_ICONS)) {
    if (cleanName.includes(key)) return icon;
  }
  return '✨';
}

export default function RentalDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [rental, setRental] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [mediaMode, setMediaMode] = useState('photos'); // 'photos' | 'video'

  // État d'ouverture des modals
  const [isVisitModalOpen, setIsVisitModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  const [isPhotosModalOpen, setIsPhotosModalOpen] = useState(false);
  const [isBoostModalOpen, setIsBoostModalOpen] = useState(false);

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
        // Fallback transparent vers /properties/:id si le bien est une résidence ou vente
        const res = await api.get(`/properties/${id}`);
        data = res.data;
      }
      setRental(data);
    } catch (err) {
      console.error("Erreur de chargement de la location :", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRental();
    window.addEventListener('app:refresh', fetchRental);
    return () => window.removeEventListener('app:refresh', fetchRental);
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
      </div>
    );
  }

  if (!rental) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 p-4">
        <h2 className="text-2xl font-bold text-slate-800 mb-2">Location introuvable</h2>
        <p className="text-slate-500 mb-6">Ce logement n'est plus disponible ou a été supprimé.</p>
        <button
          onClick={() => navigate('/rentals')}
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-xl transition font-medium"
        >
          Voir les autres locations
        </button>
      </div>
    );
  }

  // Traitement des images
  const images = rental.images && rental.images.length > 0
    ? rental.images.map((img) => {
        const url = typeof img === 'string' ? img : (img.url || img.image_url);
        return url?.startsWith('http') ? url : `${BACKEND_URL}${url?.startsWith('/') ? '' : '/'}${url}`;
      })
    : ['https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=80'];

  // Normalisation des Amenities
  let parsedAmenities = [];
  if (Array.isArray(rental.amenities)) {
    parsedAmenities = rental.amenities.map((item) => {
      if (typeof item === 'object' && item !== null) {
        return { label: item.label || item.name, icon: item.icon || getAmenityIcon(item.label || item.name) };
      }
      return { label: item, icon: getAmenityIcon(item) };
    });
  } else if (typeof rental.amenities === 'string') {
    try {
      const parsed = JSON.parse(rental.amenities);
      if (Array.isArray(parsed)) {
        parsedAmenities = parsed.map((item) => ({ label: item, icon: getAmenityIcon(item) }));
      }
    } catch {
      parsedAmenities = rental.amenities.split(',').map((item) => ({
        label: item.trim(),
        icon: getAmenityIcon(item.trim()),
      }));
    }
  }

  const monthlyPrice = rental.financials?.monthly_rent || rental.price;
  const formattedPrice = monthlyPrice ? Number(monthlyPrice).toLocaleString('fr-FR') : 'N/C';

  return (
    <div className="min-h-screen bg-slate-50 pb-16">
      {/* 🧭 NAVIGATION */}
      <nav className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-100 px-4 md:px-12 py-4 flex items-center justify-between">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-slate-600 hover:text-slate-900 font-medium transition group"
        >
          <span className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center group-hover:bg-slate-200 transition">
            ←
          </span>
          <span className="hidden sm:inline">Retour</span>
        </button>

        <h1 className="text-lg font-bold text-slate-800 truncate max-w-xs md:max-w-md">
          {rental.title}
        </h1>

        <div className="flex items-center gap-2">
          {isOwner && (
            <>
              <button
                type="button"
                onClick={() => setIsBoostModalOpen(true)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-sm ${
                  rental.is_boosted
                    ? 'bg-amber-500 hover:bg-amber-600 text-white'
                    : 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white'
                }`}
                title="Mettre en avant cette annonce avec Wave ou Mobile Money"
              >
                <span>⚡</span>
                <span>{rental.is_boosted ? 'Sponsorisé (Prolonger)' : 'Sponsoriser / À la Une'}</span>
              </button>
              <button
                onClick={() => setIsPhotosModalOpen(true)}
                className="bg-indigo-50 hover:bg-indigo-100 text-indigo-600 border border-indigo-200 px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5"
                title="Gérer les photos du logement"
              >
                <span>📸</span> Photos
              </button>
              <button
                onClick={() => setIsEditModalOpen(true)}
                className="bg-blue-50 hover:bg-blue-100 text-blue-600 border border-blue-200 px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5"
              >
                <span>✏️</span> Modifier
              </button>
            </>
          )}
          <button
            type="button"
            onClick={handleToggleFavorite}
            aria-label={isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
            title={isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
            className={`w-10 h-10 rounded-full flex items-center justify-center transition active:scale-90 shadow-sm ${
              isFavorite
                ? 'bg-rose-50 text-rose-500 border border-rose-200 hover:bg-rose-100'
                : 'bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-500'
            }`}
          >
            <Heart className={`w-5 h-5 transition-transform duration-200 ${isFavorite ? 'fill-rose-500 text-rose-500 scale-110' : 'hover:scale-110'}`} />
          </button>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 md:px-8 pt-6">
        {/* 🖼️ GALERIE PHOTO & VIDÉO */}
        <section className="mb-8">
          {/* Commutateur Photos / Vidéo si une vidéo est disponible */}
          {rental.video_url && (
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

          <div className="relative h-[350px] md:h-[500px] w-full rounded-3xl overflow-hidden shadow-lg bg-black">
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
                  className="w-full h-full object-cover transition-all duration-500"
                />

                {images.length > 1 && (
                  <>
                    <button
                      onClick={() =>
                        setActiveImageIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1))
                      }
                      className="absolute left-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/80 hover:bg-white backdrop-blur shadow-md flex items-center justify-center text-xl cursor-pointer"
                    >
                      ❮
                    </button>
                    <button
                      onClick={() =>
                        setActiveImageIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1))
                      }
                      className="absolute right-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/80 hover:bg-white backdrop-blur shadow-md flex items-center justify-center text-xl cursor-pointer"
                    >
                      ❯
                    </button>
                  </>
                )}

                {/* Bouton raccourci vidéo flottant sur l'image principale si vidéo dispo */}
                {rental.video_url && (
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
            {rental.video_url && (
              <button
                type="button"
                onClick={() => setMediaMode('video')}
                className={`relative w-24 h-20 rounded-2xl overflow-hidden flex-shrink-0 border-2 transition bg-slate-900 group cursor-pointer ${
                  mediaMode === 'video'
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
                    ? 'border-blue-600 scale-105'
                    : 'border-transparent opacity-70 hover:opacity-100'
                }`}
              >
                <img src={imgUrl} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </section>

        {/* 📑 DISPOSITION DES DÉTAILS */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          
          {/* COLONNE GAUCHE : DÉTAILS DU LOGEMENT */}
          <div className="lg:col-span-2 space-y-8">
            <div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-semibold text-blue-600 uppercase tracking-wide">
                  <span>📍 {rental.city || 'Abidjan'}</span>
                  {rental.locality && <span>• {rental.locality}</span>}
                  {rental.quarter && <span>• {rental.quarter}</span>}
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-black px-2.5 py-1 rounded-xl bg-slate-900 text-white shadow-sm">
                    Version {rental.version || 1}
                  </span>
                  <button
                    onClick={() => setIsHistoryModalOpen(true)}
                    className="text-xs text-slate-500 hover:text-slate-800 underline font-semibold"
                  >
                    Historique
                  </button>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mt-1">
                <h1 className="text-3xl font-extrabold text-slate-800">
                  {rental.title}
                </h1>
                {isOwner && (
                  <button
                    onClick={() => setIsEditModalOpen(true)}
                    className="self-start sm:self-auto bg-blue-50 hover:bg-blue-100 text-blue-600 border border-blue-200 px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
                  >
                    <span>✏️</span> Modifier ce logement
                  </button>
                )}
              </div>
            </div>

            {/* SPÉCIFICATIONS DU BAIL */}
            <div className="flex flex-wrap gap-4 py-4 border-y border-slate-200 text-slate-600 text-sm font-medium">
              <div className="flex items-center gap-2 bg-white px-4 py-2.5 rounded-2xl shadow-sm border border-slate-100">
                <span>🛏</span>
                <span>{(rental.living_rooms || 0) + (rental.bedrooms || 0) || 1} Pièce(s)</span>
              </div>
              {rental.bedrooms && (
                <div className="flex items-center gap-2 bg-white px-4 py-2.5 rounded-2xl shadow-sm border border-slate-100">
                  <span>🛌</span>
                  <span>{rental.bedrooms} Chambre(s)</span>
                </div>
              )}
              {rental.bathrooms && (
                <div className="flex items-center gap-2 bg-white px-4 py-2.5 rounded-2xl shadow-sm border border-slate-100">
                  <span>🚿</span>
                  <span>{rental.bathrooms} Salle(s) de bain</span>
                </div>
              )}
              {rental.total_area && (
                <div className="flex items-center gap-2 bg-white px-4 py-2.5 rounded-2xl shadow-sm border border-slate-100">
                  <span>📐</span>
                  <span>{rental.total_area} m²</span>
                </div>
              )}
              <div className="flex items-center gap-2 bg-white px-4 py-2.5 rounded-2xl shadow-sm border border-slate-100">
                <span>🛋</span>
                <span>{rental.furnished ? 'Meublé' : 'Non meublé'}</span>
              </div>

              {rental.living_rooms && (
                <div className="flex items-center gap-2 bg-white px-4 py-2.5 rounded-2xl shadow-sm border border-slate-100">
                  <span>🛋️</span>
                  <span>{rental.living_rooms} Salle de séjour</span>
                </div>
              )}

              {rental.minimum_lease_months && (
                <div className="flex items-center gap-2 bg-white px-4 py-2.5 rounded-2xl shadow-sm border border-slate-100">
                  <span>📜</span>
                  <span>{rental.minimum_lease_months} mois de bail minimum</span>
                </div>
              )}
            </div>

            {/* DESCRIPTION */}
            <div className="space-y-3">
              <h3 className="text-xl font-bold text-slate-800">Description du bien</h3>
              <p className="text-slate-600 leading-relaxed whitespace-pre-line">
                {rental.description || "Aucune description renseignée pour cette location."}
              </p>
            </div>

            {/* 🎬 VISITE VIDÉO IMMERSIVE IMOYA */}
            {rental.video_url && (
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
                        Découvrez la location en immersion vidéo réelle.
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
                    src={rental.video_url}
                    poster={rental.video_thumbnail || images[0] || undefined}
                    controls
                    playsInline
                    className="w-full h-full object-contain"
                  />
                </div>
              </div>
            )}

            {/* AMÉNAGEMENTS ET ÉQUIPEMENTS */}
            <div className="space-y-4">
              <h3 className="text-xl font-bold text-slate-800">Caractéristiques & Équipements</h3>
              {parsedAmenities.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm text-slate-700">
                  {parsedAmenities.map((amenity, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-3 bg-white px-4 py-3 rounded-2xl shadow-sm border border-slate-100"
                    >
                      <span className="text-xl">{amenity.icon}</span>
                      <span className="font-medium text-slate-800">{amenity.label}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-slate-500 italic">Aucun équipement spécifique listé.</p>
              )}
            </div>

            {/* 👤 FICHE DU PROPRIÉTAIRE / AGENCE & SES AUTRES ANNONCES */}
            <OwnerProfileSection property={rental} />
          </div>

          {/* COLONNE DROITE : WIDGET TARIF ET ACTION DE VISITE */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 bg-white rounded-3xl p-6 shadow-xl border border-slate-100 space-y-6">
              
              {/* TARIFICATION MENSUELLE & DEPOSIT */}
              <div className="border-b border-slate-100 pb-4">
                <span className="text-xs font-bold text-blue-600 uppercase tracking-wider block mb-1">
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
                    <span className="font-bold text-slate-800">{Number(rental.deposit).toLocaleString('fr-FR')} FCFA</span>
                  </div>
                )}
              </div>

              {/* ACTION PRINCIPALE : PLANIFIER UNE VISITE */}
              <div className="space-y-3">
                {/* ACTION PRINCIPALE : PLANIFIER UNE VISITE */}
                <button
                  type="button"
                  onClick={() => setIsVisitModalOpen(true)}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-2xl shadow-lg hover:shadow-blue-500/25 transition active:scale-95 flex items-center justify-center gap-2"
                >
                  <span>📅</span> Planifier une visite
                </button>

                {/* ACTIONS SECONDAIRES : WHATSAPP, APPEL & PROFIL PROPRIÉTAIRE */}
                {(() => {
                  const hostPhone = getHostPhone(rental.host);
                  const hostWhatsapp = buildWhatsAppUrl(
                    hostPhone,
                    buildPropertyWhatsAppMessage(rental)
                  );
                  const hostTargetId = rental.host?.entity_id || rental.host?.id || rental.host_id;
                  return (
                    <>
                      {hostWhatsapp && (
                        <a
                          href={hostWhatsapp}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full bg-[#25D366] hover:bg-[#1ebe5d] text-white font-extrabold py-3.5 rounded-2xl shadow-sm transition active:scale-95 flex items-center justify-center gap-2 text-xs sm:text-sm"
                        >
                          <MessageCircle className="w-4 h-4 fill-current" />
                          <span>Contacter sur WhatsApp</span>
                        </a>
                      )}
                      {hostPhone && (
                        <a
                          href={`tel:${hostPhone}`}
                          className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold py-3 rounded-2xl text-xs transition flex items-center justify-center gap-2"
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
                    </>
                  );
                })()}
              </div>

            </div>
          </div>

        </div>
      </main>

      {/* MODAL DE DEMANDE DE VISITE */}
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

      <VersionHistoryModal
        isOpen={isHistoryModalOpen}
        onClose={() => setIsHistoryModalOpen(false)}
        title={`Historique de : ${rental.title}`}
        historyEndpoint={`/rentals/${rental.entity_id || rental.id}/history`}
      />

      <BoostModal
        isOpen={isBoostModalOpen}
        onClose={() => {
          setIsBoostModalOpen(false);
          fetchRental();
        }}
        property={rental}
      />
    </div>
  );
}