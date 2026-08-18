import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { toggleFavorite } from '../features/favorites/favoriteSlice';

export default function PropertyDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  // Dates et voyageurs pour le widget de réservation
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guests, setGuests] = useState(1);

  // Récupération des favoris Redux
  const favorites = useSelector((state) => state.favorites?.favorites || []);
  const isFavorite = favorites.some((item) => String(item.id) === String(id));

  // Simulation / Fetch des données de la propriété
  useEffect(() => {
    const fetchProperty = async () => {
      try {
        setLoading(true);
        // Remplace l'URL par ton endpoint API réel (ex: http://localhost:5000/api/properties/${id})
        const res = await fetch(`http://localhost:5000/api/properties/${id}`);
        if (res.ok) {
          const data = await res.json();
          setProperty(data);
        } else {
          console.error("Erreur de chargement");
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
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-rose-500 border-t-transparent"></div>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 p-4">
        <h2 className="text-2xl font-bold text-slate-800 mb-2">Propriété introuvable</h2>
        <p className="text-slate-500 mb-6">Le logement que vous cherchez n'existe pas ou a été supprimé.</p>
        <button
          onClick={() => navigate('/')}
          className="bg-rose-500 hover:bg-rose-600 text-white px-6 py-2.5 rounded-xl transition"
        >
          Retour à l'accueil
        </button>
      </div>
    );
  }

  // Traitement des images
  const images = property.images && property.images.length > 0
    ? property.images.map((img) => {
        const url = img.url || img.image_url;
        return url.startsWith('http') ? url : `http://localhost:5000${url}`;
      })
    : ['https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=1200&q=80'];

  // Calcul du prix total si dates sélectionnées
  const calculateTotalNights = () => {
    if (!checkIn || !checkOut) return 0;
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    const diff = (end - start) / (1000 * 60 * 60 * 24);
    return diff > 0 ? diff : 0;
  };

  const nights = calculateTotalNights();
  const totalPrice = nights * (property.price_per_night || 0);

  return (
    <div className="min-h-screen bg-slate-50 pb-16">
      {/* 🧭 NAVIGATION DE EN-TÊTE */}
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

        <button
          onClick={() => dispatch(toggleFavorite(property))}
          className="w-10 h-10 rounded-full bg-slate-100 hover:bg-rose-50 flex items-center justify-center text-xl transition active:scale-90"
        >
          {isFavorite ? '❤️' : '🤍'}
        </button>
      </nav>

      <main className="max-w-7xl mx-auto px-4 md:px-8 pt-6">
        {/* 🖼️ GALERIE / CARROUSEL D'IMAGES */}
        <section className="mb-8">
          <div className="relative h-[350px] md:h-[500px] w-full rounded-3xl overflow-hidden shadow-lg bg-slate-200">
            <img
              src={images[activeImageIndex]}
              alt={property.title}
              className="w-full h-full object-cover transition-all duration-500"
            />

            {/* Navigation carrousel (si plus d'une image) */}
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

          {/* Miniatures */}
          {images.length > 1 && (
            <div className="flex gap-3 mt-4 overflow-x-auto pb-2 scrollbar-none">
              {images.map((imgUrl, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImageIndex(idx)}
                  className={`relative w-24 h-20 rounded-2xl overflow-hidden flex-shrink-0 border-2 transition ${
                    activeImageIndex === idx ? 'border-rose-500 scale-105' : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={imgUrl} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </section>

        {/* 📑 DISPOSITION PRINCIPALE (DETAILS & RÉSERVATION) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          
          {/* COLONNE GAUCHE : DÉTAILS DU LOGEMENT */}
          <div className="lg:col-span-2 space-y-8">
            <div>
              <div className="flex items-center gap-2 text-sm font-semibold text-rose-500 uppercase tracking-wide">
                <span>📍 {property.city || 'Abidjan'}</span>
                {property.neighborhood && <span>• {property.neighborhood}</span>}
              </div>
              <h1 className="text-3xl font-extrabold text-slate-800 mt-1">
                {property.title}
              </h1>
            </div>

            {/* ÉQUIPEMENTS EN BREF */}
            <div className="flex flex-wrap gap-4 py-4 border-y border-slate-200 text-slate-600 text-sm font-medium">
              <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-2xl shadow-sm border border-slate-100">
                <span>🛏</span>
                <span>{property.num_rooms || 1} Chambre(s)</span>
              </div>
              <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-2xl shadow-sm border border-slate-100">
                <span>🚿</span>
                <span>{property.num_bathrooms || 1} Salle(s) de bain</span>
              </div>
              <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-2xl shadow-sm border border-slate-100">
                <span>👥</span>
                <span>Jusqu'à {property.max_guests || 2} personnes</span>
              </div>
            </div>

            {/* DESCRIPTION */}
            <div className="space-y-3">
              <h3 className="text-xl font-bold text-slate-800">À propos de ce logement</h3>
              <p className="text-slate-600 leading-relaxed whitespace-pre-line">
                {property.description || "Aucune description fournie pour ce logement."}
              </p>
            </div>

            {/* AMÉNAGEMENTS ET SERVICES */}
            <div className="space-y-4">
              <h3 className="text-xl font-bold text-slate-800">Ce que propose ce logement</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm text-slate-700">
                {property.amenities && property.amenities.length > 0 ? (
                  property.amenities.map((amenity, idx) => (
                    <div key={idx} className="flex items-center gap-2 bg-slate-50 px-3 py-2 rounded-xl shadow-sm border border-slate-100">
                      <span className="text-rose-500">{amenity.icon}</span>
                      <span>{amenity.label}</span>
                    </div>
                  ))
                ) : (
                  <p className="text-slate-500 italic">Aucun aménagement ou service spécifié.</p>
                )}
              </div>
            </div>
          </div>

          {/* COLONNE DROITE : WIDGET DE RÉSERVATION (STICKY) */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 bg-white rounded-3xl p-6 shadow-xl border border-slate-100 space-y-6">
              <div className="flex items-baseline justify-between border-b border-slate-100 pb-4">
                <div>
                  <span className="text-3xl font-bold text-slate-800">
                    €{property.price_per_night}
                  </span>
                  <span className="text-slate-400 text-sm ml-1">/ nuit</span>
                </div>
                <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full">
                  Disponible
                </span>
              </div>

              {/* FORMULAIRE DATES */}
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-2 bg-slate-50 p-2 rounded-2xl border border-slate-200">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase px-2">Arrivée</label>
                    <input
                      type="date"
                      value={checkIn}
                      onChange={(e) => setCheckIn(e.target.value)}
                      className="w-full bg-transparent text-xs font-semibold text-slate-700 p-2 focus:outline-none"
                    />
                  </div>
                  <div className="border-l border-slate-200 pl-2">
                    <label className="block text-[10px] font-bold text-slate-400 uppercase px-2">Départ</label>
                    <input
                      type="date"
                      value={checkOut}
                      onChange={(e) => setCheckOut(e.target.value)}
                      className="w-full bg-transparent text-xs font-semibold text-slate-700 p-2 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Voyageurs</label>
                  <select
                    value={guests}
                    onChange={(e) => setGuests(Number(e.target.value))}
                    className="w-full bg-transparent text-xs font-semibold text-slate-700 focus:outline-none"
                  >
                    {[...Array(property.max_guests || 4)].map((_, i) => (
                      <option key={i + 1} value={i + 1}>
                        {i + 1} voyageur{i > 0 ? 's' : ''}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* DÉTAIL DES FRAIS */}
              {nights > 0 && (
                <div className="space-y-2 text-sm text-slate-600 border-t border-slate-100 pt-4">
                  <div className="flex justify-between">
                    <span>{property.price_per_night}FCFA x {nights} nuit(s)</span>
                    <span>{totalPrice}FCFA</span>
                  </div>
                  <div className="flex justify-between font-bold text-slate-800 text-base pt-2 border-t border-slate-100">
                    <span>Total</span>
                    <span>{totalPrice}FCFA</span>
                  </div>
                </div>
              )}

              {/* BOUTON D'ACTION */}
              <button
                onClick={() => alert(`Réservation soumise pour ${nights || 1} nuit(s) !`)}
                className="w-full bg-rose-500 hover:bg-rose-600 text-white font-bold py-3.5 rounded-2xl shadow-lg hover:shadow-rose-500/25 transition active:scale-95"
              >
                {nights > 0 ? 'Réserver maintenant' : 'Vérifier la disponibilité'}
              </button>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}