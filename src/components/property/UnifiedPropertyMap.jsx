// src/components/property/UnifiedPropertyMap.jsx
import { useEffect, useState, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import L from 'leaflet';
import { Zap, LocateFixed, Loader2, MapPin, Coins, BedDouble, FileText, Building } from 'lucide-react';

import { fetchProperties } from '../../features/properties/propertiesSlice';
import {
  formatPropertyPrice,
  getPropertySpecs,
  getListingBadge,
  normalizeListingType,
  getPropertyCoverImage,
} from '../../utils/propertyHelpers';

// ── Fix icônes Leaflet avec Vite ─────────────────────────────────
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

// Coordonnées par défaut : Abidjan, Côte d'Ivoire
const DEFAULT_CENTER = [5.359952, -4.008256];
const DEFAULT_ZOOM = 12;

// Palette de couleurs pour les marqueurs selon la catégorie
const CATEGORY_COLORS = {
  residence: '#f43f5e',   // rose-500
  rental: '#2563eb',      // blue-600
  sale_house: '#059669',  // emerald-600
  sale_land: '#d97706',   // amber-600
  rent_land: '#4f46e5',   // indigo-600
};

/**
 * Création d'icônes SVG Leaflet dynamiques
 */
function createMarkerIcon(category, isActive = false, isBoosted = false) {
  let bg = CATEGORY_COLORS[category] || '#2563eb';
  let border = '3px solid white';
  let shadow = '0 4px 12px rgba(0,0,0,0.35)';

  if (isBoosted) {
    bg = 'linear-gradient(135deg, #fbbf24 0%, #f59e0b 50%, #ea580c 100%)'; // Or solaire éclatant dégradé
    border = '3px solid #fef08a'; // Bordure or clair
    shadow = '0 0 16px 4px rgba(245, 158, 11, 0.8), 0 4px 12px rgba(0,0,0,0.35)';
  }

  if (isActive) {
    bg = '#0f172a'; // slate-900 pour la sélection active
    border = '3px solid white';
    shadow = '0 6px 16px rgba(15, 23, 42, 0.5)';
  }
  
  const size = isActive ? 44 : (isBoosted ? 42 : 36);
  const half = size / 2;
  const svgSize = isActive ? 18 : (isBoosted ? 17 : 15);
  const iconSvg = isBoosted
    ? `<svg xmlns="http://www.w3.org/2000/svg" width="${svgSize}" height="${svgSize}" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`
    : `<svg xmlns="http://www.w3.org/2000/svg" width="${svgSize}" height="${svgSize}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>`;

  const pulseRingHtml = isBoosted ? `
    <span style="
      position: absolute;
      top: -6px;
      left: -6px;
      width: ${size + 12}px;
      height: ${size + 12}px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(245, 158, 11, 0.4) 0%, rgba(245, 158, 11, 0) 70%);
      pointer-events: none;
    "></span>
  ` : '';

  return L.divIcon({
    className: 'custom-property-pin',
    html: `
      <div style="position: relative; width: ${size}px; height: ${size}px;">
        ${pulseRingHtml}
        <div style="
          background: ${bg};
          color: white;
          border-radius: 50% 50% 50% 0;
          transform: rotate(-45deg);
          width: ${size}px;
          height: ${size}px;
          border: ${border};
          box-shadow: ${shadow};
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: transform 0.2s ease;
          position: relative;
          z-index: 2;
        ">
          <span style="transform: rotate(45deg); display: flex; align-items: center; justify-content: center; filter: drop-shadow(0 1px 2px rgba(0,0,0,0.5));">${iconSvg}</span>
        </div>
      </div>
    `,
    iconSize: [size, size],
    iconAnchor: [half, size],
    popupAnchor: [0, -size - 4],
  });
}

/**
 * Extraction sécurisée des coordonnées GPS
 */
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

/**
 * Force le rafraîchissement des tuiles Leaflet
 */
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

/**
 * Recentre la vue sur les annonces filtrées
 */
function FitBounds({ properties }) {
  const map = useMap();

  useEffect(() => {
    const valid = properties
      .map((p) => parseCoords(p))
      .filter((coords) => coords !== null);

    if (valid.length === 0) {
      map.setView(DEFAULT_CENTER, DEFAULT_ZOOM);
      return;
    }

    if (valid.length === 1) {
      map.setView(valid[0], 14);
      return;
    }

    const bounds = L.latLngBounds(valid);
    map.fitBounds(bounds, { padding: [50, 50], maxZoom: 15 });
  }, [properties, map]);

  return null;
}

const userLocationMapIcon = L.divIcon({
  className: "custom-user-gps-pulse-pin",
  html: `
    <div style="position: relative; width: 22px; height: 22px;">
      <span style="
        position: absolute;
        top: -9px;
        left: -9px;
        width: 40px;
        height: 40px;
        border-radius: 50%;
        background: rgba(37, 99, 235, 0.25);
        border: 1px solid rgba(37, 99, 235, 0.45);
        animation: pulse 2s infinite ease-in-out;
        pointer-events: none;
      "></span>
      <div style="
        position: relative;
        width: 22px;
        height: 22px;
        border-radius: 50%;
        background: #2563eb;
        border: 3px solid #ffffff;
        box-shadow: 0 3px 10px rgba(0,0,0,0.35);
        display: flex;
        align-items: center;
        justify-content: center;
      ">
        <div style="width: 6px; height: 6px; border-radius: 50%; background: #ffffff;"></div>
      </div>
    </div>
  `,
  iconSize: [22, 22],
  iconAnchor: [11, 11],
});

function MapUserLocationControl() {
  const map = useMap();
  const [userCoords, setUserCoords] = useState(null);
  const [locating, setLocating] = useState(false);

  const locateUser = () => {
    if (!navigator.geolocation) {
      alert("La géolocalisation n'est pas supportée par votre navigateur.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        const coords = { lat: latitude, lng: longitude };
        setUserCoords(coords);
        setLocating(false);
        map.flyTo([latitude, longitude], 14, { duration: 1.2 });
      },
      () => {
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  return (
    <>
      <div className="leaflet-top leaflet-right" style={{ margin: "14px", zIndex: 1000 }}>
        <div className="leaflet-control">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              locateUser();
            }}
            disabled={locating}
            title="Afficher ma position sur la carte"
            className="flex items-center gap-1.5 px-3 py-2 bg-white/95 hover:bg-white text-slate-800 hover:text-blue-600 rounded-xl shadow-lg border border-slate-200/80 backdrop-blur-md text-xs font-semibold transition-all hover:scale-105 active:scale-95 disabled:opacity-50"
          >
            {locating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <LocateFixed className="w-3.5 h-3.5" />}
            <span>{locating ? "Recherche..." : "Autour de moi"}</span>
          </button>
        </div>
      </div>

      {userCoords && (
        <Marker position={[userCoords.lat, userCoords.lng]} icon={userLocationMapIcon}>
          <Popup>
            <div className="text-xs font-medium space-y-1">
              <p className="font-bold text-blue-600 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />
                <span>Votre position actuelle</span>
              </p>
              <p className="text-slate-500 font-mono">
                {userCoords.lat.toFixed(5)}, {userCoords.lng.toFixed(5)}
              </p>
            </div>
          </Popup>
        </Marker>
      )}
    </>
  );
}


/**
 * Composant Carte Unifié
 * @param {{ height?: string, properties?: Array, filters?: object }} props
 */
export default function UnifiedPropertyMap({
  height = '500px',
  properties: propsProperties,
  filters = {},
}) {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // Redux fallback si la liste n'est pas fournie directement
  const { items: reduxItems = [], properties: reduxProps = [], loading = false } = useSelector(
    (s) => s.properties || {}
  );
  const [activeId, setActiveId] = useState(null);

  const rawList = propsProperties || (reduxItems.length > 0 ? reduxItems : reduxProps);

  useEffect(() => {
    if (!propsProperties) {
      dispatch(fetchProperties(filters));
    }
  }, [dispatch, propsProperties]);

  // Propriétés avec coordonnées valides
  const mapped = useMemo(() => {
    return (rawList || []).filter((p) => parseCoords(p) !== null);
  }, [rawList]);

  return (
    <div
      className="relative rounded-3xl overflow-hidden shadow-lg border border-slate-200"
      style={{ height }}
    >
      {/* ── Badge compteur supérieur ── */}
      <div className="absolute top-3.5 left-3.5 z-[1000] flex items-center gap-2 flex-wrap">
        <div className="bg-white/95 backdrop-blur-md px-3.5 py-1.5 rounded-xl shadow-sm text-xs font-semibold text-slate-700 flex items-center gap-1.5 border border-slate-100">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>
            {mapped.length} bien{mapped.length > 1 ? 's' : ''} géolocalisé{mapped.length > 1 ? 's' : ''}
          </span>
        </div>
        {mapped.some((p) => p.is_boosted) && (
          <div className="bg-gradient-to-r from-amber-500 to-orange-500 text-white px-3 py-1.5 rounded-xl shadow-md text-xs font-extrabold flex items-center gap-1.5 border border-amber-300/40">
            <Zap className="w-3.5 h-3.5 fill-current" />
            <span>{mapped.filter((p) => p.is_boosted).length} À la Une</span>
          </div>
        )}
      </div>

      {/* ── Spinner de chargement ── */}
      {loading && (
        <div className="absolute inset-0 z-[999] bg-white/60 backdrop-blur-sm flex items-center justify-center">
          <div className="w-9 h-9 border-3 border-slate-800 border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      {/* ── Carte OpenStreetMap ── */}
      <MapContainer
        center={DEFAULT_CENTER}
        zoom={DEFAULT_ZOOM}
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={true}
        zoomControl={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapResizer />
        <FitBounds properties={mapped} />
        <MapUserLocationControl />


        {/* ── Marqueurs unifiés ── */}
        {mapped.map((property) => {
          const coords = parseCoords(property);
          const category = normalizeListingType(property);
          const isSelected = activeId === property.id;
          const icon = createMarkerIcon(category, isSelected, property.is_boosted);

          return (
            <Marker
              key={property.id}
              position={coords}
              icon={icon}
              eventHandlers={{
                click: () => setActiveId(property.id),
              }}
            >
              <Popup
                minWidth={270}
                maxWidth={320}
                onClose={() => setActiveId(null)}
              >
                <PropertyMapPopup
                  property={property}
                  onViewDetail={() => {
                    navigate(`/properties/${property.id}`);
                  }}
                />
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>

      {/* ── Alerte si aucun bien géolocalisé ── */}
      {!loading && mapped.length === 0 && rawList.length > 0 && (
        <div className="absolute inset-0 z-[998] flex items-center justify-center pointer-events-none p-4">
          <div className="bg-white/95 backdrop-blur-md rounded-2xl shadow-md p-4 text-center text-xs font-medium text-slate-600 border border-slate-200 pointer-events-auto max-w-sm flex items-center gap-2">
            <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
            <span>Aucun bien avec coordonnées GPS valides parmi la sélection courante.</span>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Popup de détail unifiée réutilisable
 */
function PropertyMapPopup({ property, onViewDetail }) {
  const imageUrl = getPropertyCoverImage(property);

  const badgeConfig = getListingBadge(property);
  const specs = getPropertySpecs(property);
  const priceData = formatPropertyPrice(property);

  const locationText =
    [property.locality || property.quarter, property.city].filter(Boolean).join(', ') || 'Abidjan';

  return (
    <div style={{ fontFamily: 'inherit', minWidth: '250px' }}>
      {/* Aperçu Image */}
      <div
        style={{
          height: '140px',
          borderRadius: '12px',
          overflow: 'hidden',
          marginBottom: '10px',
          background: '#f8fafc',
          position: 'relative',
        }}
      >
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={property.title || 'Annonce'}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        ) : (
          <div
            style={{
              width: '100%',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#94a3b8',
            }}
          >
            <Building className="w-10 h-10" />
          </div>
        )}

        {/* Badge catégorie */}
        <span
          style={{
            position: 'absolute',
            top: '8px',
            left: '8px',
            background: 'rgba(15, 23, 42, 0.75)',
            color: 'white',
            backdropFilter: 'blur(4px)',
            borderRadius: '8px',
            padding: '2px 8px',
            fontSize: '10px',
            fontWeight: 600,
          }}
        >
          {badgeConfig.label}
        </span>

        {/* Badge À la Une / Sponsorisé */}
        {property.is_boosted && (
          <span
            style={{
              position: 'absolute',
              top: '8px',
              right: '8px',
              background: 'linear-gradient(135deg, #f59e0b, #ea580c)',
              color: 'white',
              borderRadius: '8px',
              padding: '2px 8px',
              fontSize: '10px',
              fontWeight: 800,
              boxShadow: '0 2px 6px rgba(0,0,0,0.25)',
              display: 'flex',
              alignItems: 'center',
              gap: '3px',
            }}
          >
            <Zap className="w-3 h-3 fill-current" /> À la Une
          </span>
        )}
      </div>

      {/* Titre & Localisation */}
      <div style={{ padding: '0 2px' }}>
        <p
          style={{
            fontWeight: 700,
            fontSize: '14px',
            color: '#0f172a',
            margin: '0 0 3px',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
          title={property.title}
        >
          {property.title || 'Bien immobilier'}
        </p>

        <p style={{ fontSize: '12px', color: '#64748b', margin: '0 0 8px', display: 'flex', alignItems: 'center', gap: '4px' }}>
          <MapPin className="w-3.5 h-3.5" /> {locationText}
        </p>

        {/* Badges Caractéristiques unifiés */}
        <div style={{ display: 'flex', gap: '6px', marginBottom: '10px', flexWrap: 'wrap' }}>
          {/* Prix */}
          <span
            style={{
              background: '#f1f5f9',
              color: '#0f172a',
              padding: '2px 8px',
              borderRadius: '8px',
              fontSize: '11px',
              fontWeight: 700,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
            }}
          >
            <Coins className="w-3 h-3" /> {priceData.full}
          </span>

          {/* Superficie */}
          {specs.surface && (
            <span
              style={{
                background: '#f8fafc',
                color: '#475569',
                padding: '2px 8px',
                borderRadius: '8px',
                fontSize: '11px',
                border: '1px solid #e2e8f0',
              }}
            >
               {specs.surface.toLocaleString('fr-FR')} m²
            </span>
          )}

          {/* Pièces (non-terrains) */}
          {!specs.isLand && specs.rooms && (
            <span
              style={{
                background: '#eff6ff',
                color: '#1d4ed8',
                padding: '2px 8px',
                borderRadius: '8px',
                fontSize: '11px',
                fontWeight: 600,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
              }}
            >
              <BedDouble className="w-3 h-3" /> {specs.rooms} {specs.rooms > 1 ? 'pièces' : 'pièce'}
            </span>
          )}

          {/* Terrains : Titre foncier */}
          {specs.isLand && specs.titleDeed && (
            <span
              style={{
                background: '#fef3c7',
                color: '#b45309',
                padding: '2px 8px',
                borderRadius: '8px',
                fontSize: '11px',
                fontWeight: 600,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
              }}
            >
              <FileText className="w-3 h-3" /> {specs.titleDeed}
            </span>
          )}

          {/* Viabilisé */}
          {specs.isLand && specs.isServiced && (
            <span
              style={{
                background: '#dcfce7',
                color: '#15803d',
                padding: '2px 8px',
                borderRadius: '8px',
                fontSize: '11px',
                fontWeight: 600,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
              }}
            >
              <Zap className="w-3 h-3" /> Viabilisé
            </span>
          )}
        </div>

        {/* Bouton Voir le bien */}
        <button
          onClick={onViewDetail}
          style={{
            width: '100%',
            padding: '8px 12px',
            background: '#0f172a',
            color: 'white',
            border: 'none',
            borderRadius: '10px',
            fontSize: '12px',
            fontWeight: 600,
            cursor: 'pointer',
            transition: 'opacity 0.15s ease',
          }}
          onMouseEnter={(e) => (e.target.style.opacity = '0.85')}
          onMouseLeave={(e) => (e.target.style.opacity = '1')}
        >
          {badgeConfig.btnText} →
        </button>
      </div>
    </div>
  );
}
