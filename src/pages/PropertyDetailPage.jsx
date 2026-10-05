import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { toggleFavorite } from '../features/favorites/favoriteSlice';
import BookingModal from '../components/bookings/BookingModal';
import EditPropertyModal from '../components/property/EditPropertyModal';
import VersionHistoryModal from '../components/common/VersionHistoryModal';
import ImageManagerModal from '../components/common/ImageManagerModal';
import VisitRequestModal from '../components/rental_property/VisitRequestModal';
import { Camera, Calendar } from 'lucide-react';

// Dictionnaire de secours pour associer des icônes aux amenities si le backend ne renvoie que du texte
const AMENITY_ICONS = {
  wifi: '📶',
  climatisation: '❄️',
  piscine: '🏊‍♂️',
  parking: '🅿️',
  tv: '📺',
  cuisine: '🍳',
  machine: '🧺',
  securite: '🛡️',
  balcon: '🌅',
  jardin: '🏡',
};

function getAmenityIcon(name = '') {
  const cleanName = name.toLowerCase().trim();
  for (const [key, icon] of Object.entries(AMENITY_ICONS)) {
    if (cleanName.includes(key)) return icon;
  }
  return '✨';
}

export default function PropertyDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [bookingOpen, setBookingOpen] = useState(false);

  // Widget de réservation / demande
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guests, setGuests] = useState(1);

  // Modals
  const [isVisitModalOpen, setIsVisitModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  const [isPhotosModalOpen, setIsPhotosModalOpen] = useState(false);

  // Auth & Permissions
  const { user } = useSelector((state) => state.auth);
  const isOwner = Boolean(
    user &&
    (user.id === property?.host_id ||
      user.id === property?.host?.id ||
      user.entity_id === property?.host?.entity_id ||
      user.role === 'residence_owner' ||
      user.role === 'host')
  );

  // Favoris Redux
  const favorites = useSelector((state) => state.favorites?.favorites || []);
  const isFavorite = favorites.some((item) => String(item.id) === String(id));

  // Récupération des données avec fallback d'URL (Properties -> Rentals)
  useEffect(() => {
    const fetchProperty = async () => {
      try {
        setLoading(true);
        let res = await fetch(`http://localhost:5000/api/properties/${id}`);
        if (!res.ok) {
          res = await fetch(`http://localhost:5000/api/rentals/${id}`);
        }
        if (res.ok) {
          const data = await res.json();
          setProperty(data);
        } else {
          console.error("Erreur de chargement du logement");
        }
      } catch (err) {
        console.error("Erreur réseau :", err);
      } finally {
        setLoading(false);
      }
    };

    fetchProperty();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-indigo-600 border-t-transparent"></div>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 p-4">
        <h2 className="text-2xl font-bold text-slate-800 mb-2">Logement introuvable</h2>
        <p className="text-slate-500 mb-6">Ce logement n'existe pas ou a été retiré.</p>
        <button
          onClick={() => navigate('/')}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-xl transition font-medium"
        >
          Retour à l'accueil
        </button>
      </div>
    );
  }

  // Détection de la catégorie
  const listingType = property.listing_type || (property.price_per_month ? 'rental' : 'residence');
  const isLand = listingType === 'sale_land' || listingType === 'rent_land';
  const isSaleHouse = listingType === 'sale_house';
  const isSale = isLand || isSaleHouse;
  const isRental = listingType === 'rental' || Boolean(property.price_per_month);

  // Prix d'affichage
  const effectivePrice = isSale
    ? (property.price ?? property.price_per_night ?? 0)
    : (isRental ? (property.price_per_month ?? property.monthly_rent ?? 0) : (property.price_per_night ?? 0));

  const priceUnitLabel = isSale ? "Prix d'achat" : (isRental ? '/ mois' : '/ nuit');

  // Traitement et formatage des images
  const images = property.images && property.images.length > 0
    ? property.images.map((img) => {
        const url = typeof img === 'string' ? img : (img.url || img.image_url);
        return url?.startsWith('http') ? url : `http://localhost:5000${url}`;
      })
    : ['https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=1200&q=80'];

  // Parsing et normalisation des amenities (tableau, string JSON ou liste séparée par des virgules)
  let parsedAmenities = [];
  if (Array.isArray(property.amenities)) {
    parsedAmenities = property.amenities.map((item) => {
      if (typeof item === 'object' && item !== null) {
        return { label: item.label || item.name, icon: item.icon || getAmenityIcon(item.label || item.name) };
      }
      return { label: item, icon: getAmenityIcon(item) };
    });
  } else if (typeof property.amenities === 'string') {
    try {
      const parsed = JSON.parse(property.amenities);
      if (Array.isArray(parsed)) {
        parsedAmenities = parsed.map((item) => ({ label: item, icon: getAmenityIcon(item) }));
      }
    } catch {
      parsedAmenities = property.amenities.split(',').map((item) => ({
        label: item.trim(),
        icon: getAmenityIcon(item.trim()),
      }));
    }
  }

  // Calcul du tarif global
  const calculateTotalNights = () => {
    if (!checkIn || !checkOut) return 0;
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    const diff = (end - start) / (1000 * 60 * 60 * 24);
    return diff > 0 ? diff : 0;
  };

  const nights = calculateTotalNights();
  const priceUnit = isRental ? property.price_per_month : property.price_per_night;
  const totalPrice = nights * (priceUnit || 0);

  return (
    <div className="min-h-screen bg-slate-50 pb-16">
      {/* 🧭 NAVIGATION EN-TÊTE */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-100 px-4 md:px-12 py-4 flex items-center justify-between">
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
          {property.title}
        </h1>

        <div className="flex items-center gap-2">
          {isOwner && (
            <>
              <button
                onClick={() => setIsPhotosModalOpen(true)}
                className="bg-pink-50 hover:bg-pink-100 text-pink-600 border border-pink-200 px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5"
                title="Gérer les photos du logement"
              >
                <span><Camera size={14} /></span> Photos
              </button>
              <button
                onClick={() => setIsEditModalOpen(true)}
                className="bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5"
              >
                <span>✏️</span> Modifier
              </button>
            </>
          )}
          <button
            onClick={() => dispatch(toggleFavorite({ ...property, is_rental: false }))}
            className="w-10 h-10 rounded-full bg-slate-100 hover:bg-rose-50 flex items-center justify-center text-xl transition active:scale-90"
          >
            {isFavorite ? '❤️' : '🤍'}
          </button>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 md:px-8 pt-6">
        {/* 🖼️ GALERIE D'IMAGES */}
        <section className="mb-8">
          <div className="relative h-[350px] md:h-[500px] w-full rounded-3xl overflow-hidden shadow-lg bg-slate-200">
            <img
              src={images[activeImageIndex]}
              alt={property.title}
              className="w-full h-full object-cover transition-all duration-500"
            />

            {images.length > 1 && (
              <>
                <button
                  onClick={() =>
                    setActiveImageIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1))
                  }
                  className="absolute left-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/80 hover:bg-white backdrop-blur shadow-md flex items-center justify-center text-xl"
                >
                  ❮
                </button>
                <button
                  onClick={() =>
                    setActiveImageIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1))
                  }
                  className="absolute right-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/80 hover:bg-white backdrop-blur shadow-md flex items-center justify-center text-xl"
                >
                  ❯
                </button>
              </>
            )}
          </div>

          {images.length > 1 && (
            <div className="flex gap-3 mt-4 overflow-x-auto pb-2 scrollbar-none">
              {images.map((imgUrl, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImageIndex(idx)}
                  className={`relative w-24 h-20 rounded-2xl overflow-hidden flex-shrink-0 border-2 transition ${
                    activeImageIndex === idx
                      ? 'border-indigo-600 scale-105'
                      : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={imgUrl} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </section>

        {/* 📑 DISPOSITION DÉTAILS / CÔTÉ DROIT */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          
          {/* COLONNE GAUCHE : DESCRIPTION & AMENITIES */}
          <div className="lg:col-span-2 space-y-8">
            <div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide">
                  <span className={isRental ? 'text-blue-600' : 'text-rose-500'}>
                    📍 {property.city || 'Abidjan'}
                  </span>
                  {property.quarter && <span className="text-slate-400">• {property.quarter}</span>}
                </div>

                <div className="flex items-center gap-2">
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mt-1">
                <h1 className="text-3xl font-extrabold text-slate-800">
                  {property.title}
                </h1>
                {isOwner && (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setIsPhotosModalOpen(true)}
                      className="self-start sm:self-auto bg-pink-50 hover:bg-pink-100 text-pink-600 border border-pink-200 px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
                    >
                      <span><Camera size={14} /></span> Gérer les photos
                    </button>
                    <button
                      onClick={() => setIsEditModalOpen(true)}
                      className="self-start sm:self-auto bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
                    >
                      <span>✏️</span> Modifier ce logement
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* SPÉCIFICATIONS EN BREF */}
            <div className="flex flex-wrap gap-4 py-4 border-y border-slate-200 text-slate-600 text-sm font-medium">
              {isLand ? (
                <>
                  {property.surface_area && (
                    <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-2xl shadow-sm border border-slate-100">
                      <span>📐</span>
                      <span className="font-bold text-slate-800">{Number(property.surface_area).toLocaleString('fr-FR')} m²</span>
                    </div>
                  )}
                  {property.title_deed_type && (
                    <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-2xl shadow-sm border border-slate-100">
                      <span>📄</span>
                      <span>Titre : {property.title_deed_type}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-2xl shadow-sm border border-slate-100">
                    <span>⚡</span>
                    <span>{property.is_serviced ? 'Viabilisé (Eau/Élec)' : 'Non viabilisé'}</span>
                  </div>
                  {property.topography && (
                    <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-2xl shadow-sm border border-slate-100 capitalize">
                      <span>🌄</span>
                      <span>Terrain {property.topography}</span>
                    </div>
                  )}
                </>
              ) : (
                <>
                  <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-2xl shadow-sm border border-slate-100">
                    <span>🛏</span>
                    <span>{property.num_rooms || property.num_bedrooms || 1} Pièce(s)</span>
                  </div>
                  {property.surface_area && (
                    <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-2xl shadow-sm border border-slate-100">
                      <span>📐</span>
                      <span>{Number(property.surface_area).toLocaleString('fr-FR')} m²</span>
                    </div>
                  )}
                  {property.bathrooms && (
                    <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-2xl shadow-sm border border-slate-100">
                      <span>🚿</span>
                      <span>{property.bathrooms} Salle(s) de bain</span>
                    </div>
                  )}
                  {isSaleHouse && property.has_garage && (
                    <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-2xl shadow-sm border border-slate-100">
                      <span>🚗</span>
                      <span>Garage inclus</span>
                    </div>
                  )}
                  {!isSale && property.max_guests && (
                    <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-2xl shadow-sm border border-slate-100">
                      <span>👥</span>
                      <span>Jusqu'à {property.max_guests} personnes</span>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* DESCRIPTION */}
            <div className="space-y-3">
              <h3 className="text-xl font-bold text-slate-800">
                {isLand ? 'À propos de ce terrain' : (isSaleHouse ? 'À propos de cette maison' : 'À propos de ce logement')}
              </h3>
              <p className="text-slate-600 leading-relaxed whitespace-pre-line">
                {property.description || 'Aucune description fournie.'}
              </p>
            </div>

            {/* AMÉNAGEMENTS ET SERVICES (AMENITIES) */}
            {!isLand && (
              <div className="space-y-4">
                <h3 className="text-xl font-bold text-slate-800">Ce que propose ce bien</h3>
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
                  <p className="text-slate-500 italic">Aucun aménagement spécifié.</p>
                )}
              </div>
            )}
          </div>

          {/* COLONNE DROITE : CARD TARIF / RÉSERVATION / VISITE */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 bg-white rounded-3xl p-6 shadow-xl border border-slate-100 space-y-6">
              <div className="flex items-baseline justify-between border-b border-slate-100 pb-4">
                <div>
                  <span className="text-3xl font-extrabold text-slate-800">
                    {Number(effectivePrice || 0).toLocaleString('fr-FR')} FCFA
                  </span>
                  <span className="text-slate-400 text-sm ml-1">
                    {priceUnitLabel}
                  </span>
                </div>
                <span
                  className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                    isLand
                      ? 'bg-amber-50 text-amber-700 border border-amber-200'
                      : (isSaleHouse
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : (isRental ? 'bg-blue-50 text-blue-600' : 'bg-rose-50 text-rose-600'))
                  }`}
                >
                  {isLand ? 'Terrain à Vendre' : (isSaleHouse ? 'Maison à Vendre' : (isRental ? 'Location mensuelle' : 'Résidence meublée'))}
                </span>
              </div>

              {/* SECTION ACTION : BOUTON DE VISITE OU RÉSERVATION */}
              {isSale ? (
                <div className="space-y-4">
                  <p className="text-slate-500 text-sm leading-relaxed">
                    {isLand
                      ? "Ce terrain est disponible à l'achat direct. Vous pouvez enregistrer une date et heure pour planifier une visite du site."
                      : "Cette propriété est disponible à l'acquisition. Enregistrez une date et heure souhaitées pour visiter la maison."}
                  </p>
                  <button
                    type="button"
                    onClick={() => setIsVisitModalOpen(true)}
                    className={`w-full font-extrabold py-3.5 rounded-2xl text-white shadow-lg transition active:scale-95 flex items-center justify-center gap-2 ${
                      isLand
                        ? 'bg-amber-600 hover:bg-amber-700 shadow-amber-500/25'
                        : 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/25'
                    }`}
                  >
                    <span>📅</span> {isLand ? 'Planifier une visite du terrain' : 'Planifier une visite de la maison'}
                  </button>
                </div>
              ) : isRental ? (
                <div className="space-y-4">
                  <p className="text-slate-500 text-sm leading-relaxed">
                    Ce logement est disponible pour un bail de longue durée. Enregistrez une date et heure de visite avec le propriétaire.
                  </p>
                  <button
                    type="button"
                    onClick={() => setIsVisitModalOpen(true)}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-extrabold py-3.5 rounded-2xl shadow-lg hover:shadow-blue-500/25 transition active:scale-95 flex items-center justify-center gap-2"
                  >
                    <span>📅</span> Planifier une visite
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {nights > 0 && (
                    <div className="space-y-2 text-sm text-slate-600 border-t border-slate-100 pt-4">
                      <div className="flex justify-between">
                        <span>{Number(effectivePrice).toLocaleString('fr-FR')} FCFA x {nights} nuit(s)</span>
                        <span>{Number(totalPrice).toLocaleString('fr-FR')} FCFA</span>
                      </div>
                      <div className="flex justify-between font-bold text-slate-800 text-base pt-2 border-t border-slate-100">
                        <span>Total</span>
                        <span>{Number(totalPrice).toLocaleString('fr-FR')} FCFA</span>
                      </div>
                    </div>
                  )}

                  <button
                    onClick={() => setBookingOpen(true)}
                    className="w-full bg-rose-500 hover:bg-rose-600 text-white font-extrabold py-3.5 rounded-2xl shadow-lg hover:shadow-rose-500/25 transition active:scale-95"
                  >
                    {nights > 0 ? 'Réserver maintenant' : 'Vérifier la disponibilité'}
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsVisitModalOpen(true)}
                    className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2.5 rounded-2xl text-xs transition flex items-center justify-center gap-1.5"
                  >
                    <span>📅</span> Planifier une visite préalable
                  </button>
                </div>
              )}
            </div>
          </div>

        </div>
      </main>

      {bookingOpen && <BookingModal property={property} onClose={() => setBookingOpen(false)} />}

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

      <VersionHistoryModal
        isOpen={isHistoryModalOpen}
        onClose={() => setIsHistoryModalOpen(false)}
        title={`Historique de : ${property.title}`}
        historyEndpoint={`/properties/${property.entity_id || property.id}/history`}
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
    </div>
  );
}

