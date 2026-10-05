// src/components/property/RentalPropertiesMap.jsx
import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { House } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import L from 'leaflet';

import { fetchRentalProperties } from '../../features/properties/myRentalPropertiesSlice';

// ── Fix icônes Leaflet avec Vite
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon   from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl:       markerIcon,
  shadowUrl:     markerShadow,
});

// ── Icône personnalisée bleue ─────────────────────────────────
const customIcon = L.divIcon({
  className: '',
  html: `
    <div style="
      background: #3b82f6;
      color: white;
      border-radius: 50% 50% 50% 0;
      transform: rotate(-45deg);
      width: 36px;
      height: 36px;
      border: 3px solid white;
      box-shadow: 0 2px 8px rgba(0,0,0,0.3);
      display: flex;
      align-items: center;
      justify-content: center;
    ">
      <span style="transform: rotate(45deg); font-size: 14px;">⌂</span>
    </div>
  `,
  iconSize:   [36, 36],
  iconAnchor: [18, 36],
  popupAnchor:[0, -40],
});

// ── Icône active (sélectionnée) ────────────────────────────────
const activeIcon = L.divIcon({
  className: '',
  html: `
    <div style="
      background: #f97316;
      color: white;
      border-radius: 50% 50% 50% 0;
      transform: rotate(-45deg);
      width: 44px;
      height: 44px;
      border: 3px solid white;
      box-shadow: 0 4px 16px rgba(0,0,0,0.4);
      display: flex;
      align-items: center;
      justify-content: center;
    ">
      <span style="transform: rotate(45deg); font-size: 18px;">⌂</span>
    </div>
  `,
  iconSize:   [44, 44],
  iconAnchor: [22, 44],
  popupAnchor:[0, -48],
});

// Helper pour extraire des coordonnées [lat, lng] valides
function parseCoords(p) {
  if (!p) return null;
  const rawLat = p.latitude ?? p.lat ?? p.location?.lat;
  const rawLng = p.longitude ?? p.lng ?? p.location?.lng;
  if (rawLat == null || rawLng == null) return null;
  const lat = parseFloat(rawLat);
  const lng = parseFloat(rawLng);
  if (isNaN(lat) || isNaN(lng) || (lat === 0 && lng === 0)) return null;
  return [lat, lng];
}

// ── Force le redimensionnement de la carte ─────────────────────
function MapResizer() {
  const map = useMap();
  useEffect(() => {
    const timer = setTimeout(() => {
      map.invalidateSize();
    }, 150);
    return () => clearTimeout(timer);
  }, [map]);
  return null;
}

// ── Recentre la carte automatiquement ─────────────────────────
function FitBounds({ properties }) {
  const map = useMap();

  useEffect(() => {
    const valid = properties
      .map((p) => parseCoords(p))
      .filter((coords) => coords !== null);

    if (valid.length === 0) return;

    if (valid.length === 1) {
      map.setView(valid[0], 13);
      return;
    }

    const bounds = L.latLngBounds(valid);
    map.fitBounds(bounds, { padding: [50, 50] });
  }, [properties, map]);
  return null;
}

// ── Composant principal ────────────────────────────────────────
export default function RentalPropertiesMap({ height = '500px', properties: propsProperties, filters = {} }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // Lecture depuis le bon sous-état Redux myRentalProperties ou properties
  const { rentalProperties: reduxProperties = [], loading = false } = useSelector(
    (s) => s.myRentalProperties || s.properties || {}
  );
  const [activeId, setActiveId] = useState(null);

  const allProperties = propsProperties || reduxProperties || [];

  useEffect(() => {
    if (!propsProperties) {
      dispatch(fetchRentalProperties(filters));
    }
  }, [dispatch, propsProperties]);

  // Extraction des logements ayant des coordonnées GPS valides
  const mapped = allProperties.filter((p) => parseCoords(p) !== null);

  return (
    <div
      className="relative rounded-2xl overflow-hidden shadow-lg border border-slate-200"
      style={{ height }}
    >
      {/* ── Compteur de logements ── */}
      <div className="
        absolute top-3 left-3 z-[1000]
        bg-white/95 backdrop-blur-sm
        px-3 py-1.5 rounded-xl
        shadow text-sm font-medium text-slate-700
        flex items-center gap-1.5
      ">
        🏠 {mapped.length} logement{mapped.length > 1 ? 's' : ''}
      </div>

      {/* ── Spinner pendant le chargement ── */}
      {loading && (
        <div className="
          absolute inset-0 z-[999]
          bg-white/70 backdrop-blur-sm
          flex items-center justify-center
        ">
          <div className="w-8 h-8 border-2 border-rose-500 border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      {/* ── Carte OpenStreetMap ── */}
      <MapContainer
        center={[5.359952, -4.008256]} // Abidjan par défaut
        zoom={12}
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={true}
        zoomControl={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapResizer />
        <FitBounds properties={mapped} />

        {/* ── Marqueurs ── */}
        {mapped.map((property) => {
          const coords = parseCoords(property);
          return (
            <Marker
              key={property.id}
              position={coords}
              icon={activeId === property.id ? activeIcon : customIcon}
              eventHandlers={{
                click: () => setActiveId(property.id),
              }}
            >
              {/* ── Popup de détail ── */}
              <Popup
                minWidth={260}
                maxWidth={300}
                onClose={() => setActiveId(null)}
              >
                <PropertyPopup
                  property={property}
                  onViewDetail={() => navigate(`/rentals/${property.id}`)}
                />
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>

      {/* ── Message si aucune position GPS valide ── */}
      {!loading && mapped.length === 0 && allProperties.length > 0 && (
        <div className="
          absolute inset-0 z-[998]
          flex items-center justify-center
          pointer-events-none
        ">
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow p-4 text-center text-sm text-slate-600 border border-slate-200 pointer-events-auto">
            ⚠️ Aucun logement avec des coordonnées GPS valides sur cette sélection
          </div>
        </div>
      )}
    </div>
  );
}

// ── Popup de détail d'un logement ─────────────────────────────

function PropertyPopup({ property, onViewDetail }) {
  const images = property.images || property.photos || [];
  const primaryImg =
    (Array.isArray(images) && images.find((i) => typeof i === 'object' && i?.is_primary)) ||
    (Array.isArray(images) && images[0]) ||
    null;

  const rawUrl =
    typeof primaryImg === 'string'
      ? primaryImg
      : primaryImg?.url || primaryImg?.image_url || primaryImg?.path || null;

  const imageUrl = rawUrl
    ? rawUrl.startsWith('http://') ||
      rawUrl.startsWith('https://') ||
      rawUrl.startsWith('blob:')
      ? rawUrl
      : `http://localhost:5000${rawUrl.startsWith('/') ? '' : '/'}${rawUrl}`
    : null;

  const priceValue =
    property.financials?.monthly_rent ??
    property.monthly_rent ??
    property.price_per_month ??
    property.price;

  const formattedPrice =
    priceValue != null && priceValue !== '' && !isNaN(Number(priceValue))
      ? Number(priceValue).toLocaleString('fr-FR')
      : 'N/C';

  const totalArea = property.total_area || property.surface_area || property.land_surface_area;
  const bedrooms = Number(property.bedrooms || property.num_bedrooms || 0);
  const livingRooms = Number(property.living_rooms || 0);
  const totalRooms = property.num_rooms || (bedrooms > 0 ? bedrooms + livingRooms : 1);

  const locationText = [property.locality || property.quarter, property.city, property.country]
    .filter(Boolean)
    .join(', ') || 'Abidjan';

  return (
    <div style={{ fontFamily: 'inherit', minWidth: '240px' }}>
      {/* Image */}
      <div style={{
        height: '140px',
        borderRadius: '10px',
        overflow: 'hidden',
        marginBottom: '10px',
        background: '#f1f5f9',
      }}>
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={property.title || 'Logement'}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        ) : (
          <div style={{
            width: '100%', height: '100%',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#94a3b8',
          }}>
            <House size={32} />
          </div>
        )}
      </div>

      {/* Infos */}
      <div style={{ padding: '0 2px' }}>
        <p style={{
          fontWeight: 600, fontSize: '14px',
          color: '#1e293b', margin: '0 0 4px',
          whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
        }}>
          {property.title || 'Logement sans titre'}
        </p>

        <p style={{ fontSize: '12px', color: '#64748b', margin: '0 0 6px' }}>
          📍 {locationText}
        </p>

        {/* Badges */}
        <div style={{ display: 'flex', gap: '6px', marginBottom: '10px', flexWrap: 'wrap' }}>
          <span style={badgeStyle('#fef2f2', '#dc2626')}>
            💰 {formattedPrice} FCFA/mois
          </span>
          {totalArea && (
            <span style={badgeStyle('#f0fdf4', '#16a34a')}>
              📐 {Number(totalArea).toLocaleString('fr-FR')} m²
            </span>
          )}
          <span style={badgeStyle('#eff6ff', '#2563eb')}>
            🛏 {totalRooms} {totalRooms > 1 ? 'Pièces' : 'Pièce'}
          </span>
        </div>

        {/* Disponibilité */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: '5px',
          marginBottom: '10px', fontSize: '12px',
          color: property.is_available !== false ? '#16a34a' : '#dc2626',
        }}>
          <span>{property.is_available !== false ? '✅' : '❌'}</span>
          <span>{property.is_available !== false ? 'Disponible' : 'Indisponible'}</span>
        </div>

        {/* Bouton voir le détail */}
        <button
          onClick={onViewDetail}
          style={{
            width: '100%', padding: '8px',
            background: '#2499bf', color: 'white',
            border: 'none', borderRadius: '8px',
            fontSize: '13px', fontWeight: 600,
            cursor: 'pointer', transition: 'background 0.15s',
          }}
          onMouseEnter={(e) => (e.target.style.background = '#1e7f9e')}
          onMouseLeave={(e) => (e.target.style.background = '#2499bf')}
        >
          Voir le logement →
        </button>
      </div>
    </div>
  );
}

function badgeStyle(bg, color) {
  return {
    background: bg,
    color,
    padding: '2px 7px',
    borderRadius: '20px',
    fontSize: '11px',
    fontWeight: 500,
  };
}