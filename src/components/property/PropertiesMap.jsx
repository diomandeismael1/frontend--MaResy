// // src/components/PropertiesMap.jsx
// import { useEffect, useState } from 'react';
// import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
// import { useDispatch, useSelector } from 'react-redux';
// import { useNavigate } from 'react-router-dom';
// import L from 'leaflet';

// import { fetchProperties } from '../../features/properties/propertiesSlice';

// // ── Fix icônes Leaflet cassées avec Vite ───────────────────────
// import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
// import markerIcon   from 'leaflet/dist/images/marker-icon.png';
// import markerShadow from 'leaflet/dist/images/marker-shadow.png';

// delete L.Icon.Default.prototype._getIconUrl;
// L.Icon.Default.mergeOptions({
//   iconRetinaUrl: markerIcon2x,
//   iconUrl:       markerIcon,
//   shadowUrl:     markerShadow,
// });

// // ── Icône personnalisée rouge pour les marqueurs ───────────────
// const customIcon = L.divIcon({
//   className: '',
//   html: `
//     <div style="
//       background: #ef4444;
//       color: white;
//       border-radius: 50% 50% 50% 0;
//       transform: rotate(-45deg);
//       width: 36px;
//       height: 36px;
//       border: 3px solid white;
//       box-shadow: 0 2px 8px rgba(0,0,0,0.3);
//       display: flex;
//       align-items: center;
//       justify-content: center;
//     ">
//       <span style="transform: rotate(45deg); font-size: 14px;">⌂</span>
//     </div>
//   `,
//   iconSize:   [36, 36],
//   iconAnchor: [18, 36],  // pointe du marqueur
//   popupAnchor:[0, -40],  // popup au-dessus du marqueur
// });

// // ── Icône active (logement sélectionné) ───────────────────────
// const activeIcon = L.divIcon({
//   className: '',
//   html: `
//     <div style="
//       background: #f97316;
//       color: white;
//       border-radius: 50% 50% 50% 0;
//       transform: rotate(-45deg);
//       width: 44px;
//       height: 44px;
//       border: 3px solid white;
//       box-shadow: 0 4px 16px rgba(0,0,0,0.4);
//       display: flex;
//       align-items: center;
//       justify-content: center;
//     ">
//       <span style="transform: rotate(45deg); font-size: 18px;">⌂</span>
//     </div>
//   `,
//   iconSize:   [44, 44],
//   iconAnchor: [22, 44],
//   popupAnchor:[0, -48],
// });

// // ── Recentre la carte sur les logements au chargement ─────────
// function FitBounds({ properties }) {
//   const map = useMap();

//   useEffect(() => {
//     const valid = properties.filter(p => p.latitude && p.longitude);
//     if (valid.length === 0) return;

//     if (valid.length === 1) {
//       map.setView([valid[0].latitude, valid[0].longitude], 13);
//       return;
//     }
//     // Calcule les bornes pour englober tous les marqueurs
//     const bounds = L.latLngBounds(
//       valid.map(p => [p.latitude, p.longitude])
//     );
//     map.fitBounds(bounds, { padding: [50, 50] });
//   }, [properties, map]);

//   return null;
// }

// // ── Composant principal ────────────────────────────────────────
// export default function PropertiesMap({ height = '500px', filters = {} }) {
//   const dispatch   = useDispatch();
//   const navigate   = useNavigate();
//   const { items, loading } = useSelector((s) => s.properties);
//   const [activeId, setActiveId] = useState(null);

//   useEffect(() => {
//     dispatch(fetchProperties(filters));
//   }, [dispatch]);

//   // Logements avec coordonnées valides uniquement
//   const mapped = items.filter(p => p.latitude && p.longitude);

//   return (
//     <div className="relative rounded-2xl overflow-hidden shadow-lg border border-slate-200"
//       style={{ height }}>

//       {/* ── Compteur de logements ── */}
//       <div className="
//         absolute top-3 left-3 z-[1000]
//         bg-white/95 backdrop-blur-sm
//         px-3 py-1.5 rounded-xl
//         shadow text-sm font-medium text-slate-700
//         flex items-center gap-1.5
//       ">
//         🏠 {mapped.length} logement{mapped.length > 1 ? 's' : ''}
//       </div>

//       {/* ── Spinner pendant le chargement ── */}
//       {loading && (
//         <div className="
//           absolute inset-0 z-[999]
//           bg-white/70 backdrop-blur-sm
//           flex items-center justify-center
//         ">
//           <div className="w-8 h-8 border-2 border-rose-500 border-t-transparent rounded-full animate-spin" />
//         </div>
//       )}

//       {/* ── Carte ── */}
//       <MapContainer
//         center={[5.359952, -4.008256]} // Abidjan par défaut
//         zoom={12}
//         style={{ height: '100%', width: '100%' }}
//         scrollWheelZoom={true}
//         zoomControl={true}
//       >
//         <TileLayer
//           attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
//           url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
//         />

//         {/* Recentre automatiquement sur les logements */}
//         <FitBounds properties={mapped} />

//         {/* ── Marqueurs ── */}
//         {mapped.map((property) => (
//           <Marker
//             key={property.id}
//             position={[property.latitude, property.longitude]}
//             icon={activeId === property.id ? activeIcon : customIcon}
//             eventHandlers={{
//               click: () => setActiveId(property.id),
//             }}
//           >
//             {/* ── Popup de détail ── */}
//             <Popup
//               minWidth={260}
//               maxWidth={300}
//               onClose={() => setActiveId(null)}
//             >
//               <PropertyPopup
//                 property={property}
//                 onViewDetail={() => navigate(`/properties/${property.id}`)}
//               />
//             </Popup>
//           </Marker>
//         ))}
//       </MapContainer>

//       {/* ── Message si aucun logement avec coordonnées ── */}
//       {!loading && mapped.length === 0 && items.length > 0 && (
//         <div className="
//           absolute inset-0 z-[998]
//           flex items-center justify-center
//           pointer-events-none
//         ">
//           <div className="bg-white rounded-2xl shadow p-4 text-center text-sm text-slate-500">
//             ⚠️ Aucun logement n'a de position GPS enregistrée
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }

// // ── Popup de détail d'un logement ─────────────────────────────
// function PropertyPopup({ property, onViewDetail }) {
//   const primaryImg = property.images?.find(i => i.is_primary) || property.images?.[0];

//   return (
//     // ⚠️ Leaflet injecte ses propres styles dans la popup.
//     // On utilise des styles inline pour garantir l'affichage.
//     <div style={{ fontFamily: 'inherit', minWidth: '240px' }}>

//       {/* Image */}
//       <div style={{
//         height: '140px',
//         borderRadius: '10px',
//         overflow: 'hidden',
//         marginBottom: '10px',
//         background: '#f1f5f9',
//       }}>
//         {primaryImg ? (
//           <img
//             src={`http://localhost:5000${primaryImg.url}`}
//             alt={property.title}
//             style={{ width: '100%', height: '100%', objectFit: 'cover' }}
//           />
//         ) : (
//           <div style={{
//             width: '100%', height: '100%',
//             display: 'flex', alignItems: 'center', justifyContent: 'center',
//             fontSize: '40px', color: '#cbd5e1',
//           }}>
//             🏠
//           </div>
//         )}
//       </div>

//       {/* Infos */}
//       <div style={{ padding: '0 2px' }}>
//         <p style={{
//           fontWeight: 600, fontSize: '14px',
//           color: '#1e293b', margin: '0 0 4px',
//           whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
//         }}>
//           {property.title}
//         </p>

//         <p style={{ fontSize: '12px', color: '#64748b', margin: '0 0 6px' }}>
//           📍 {property.city}
//           {property.country ? `, ${property.country}` : ''}
//         </p>

//         {/* Badges */}
//         <div style={{ display: 'flex', gap: '6px', marginBottom: '10px', flexWrap: 'wrap' }}>
//           <span style={badgeStyle('#fef2f2', '#dc2626')}>
//             💰 {property.price_per_night}€/nuit
//           </span>
//           <span style={badgeStyle('#f0fdf4', '#16a34a')}>
//             👥 {property.max_guests} pers.
//           </span>
//           <span style={badgeStyle('#eff6ff', '#2563eb')}>
//             🛏 {property.num_rooms} ch.
//           </span>
//         </div>

//         {/* Disponibilité */}
//         <div style={{
//           display: 'flex', alignItems: 'center', gap: '5px',
//           marginBottom: '10px', fontSize: '12px',
//           color: property.is_available ? '#16a34a' : '#dc2626',
//         }}>
//           <span>{property.is_available ? '✅' : '❌'}</span>
//           <span>{property.is_available ? 'Disponible' : 'Indisponible'}</span>
//         </div>

//         {/* Bouton voir le détail */}
//         <button
//           onClick={onViewDetail}
//           style={{
//             width: '100%', padding: '8px',
//             background: '#ef4444', color: 'white',
//             border: 'none', borderRadius: '8px',
//             fontSize: '13px', fontWeight: 600,
//             cursor: 'pointer', transition: 'background 0.15s',
//           }}
//           onMouseEnter={e => e.target.style.background = '#dc2626'}
//           onMouseLeave={e => e.target.style.background = '#ef4444'}
//         >
//           Voir le logement →
//         </button>
//       </div>
//     </div>
//   );
// }

// // Style inline réutilisable pour les badges
// function badgeStyle(bg, color) {
//   return {
//     background: bg, color,
//     padding: '2px 7px', borderRadius: '20px',
//     fontSize: '11px', fontWeight: 500,
//   };
// }

// src/components/property/PropertiesMap.jsx
import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import L from 'leaflet';

import { fetchProperties } from '../../features/properties/propertiesSlice';

// ── Fix icônes Leaflet avec Vite ──────────────────────────────
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon   from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl:       markerIcon,
  shadowUrl:     markerShadow,
});

// ── Icône personnalisée rouge ─────────────────────────────────
const customIcon = L.divIcon({
  className: '',
  html: `
    <div style="
      background: #ef4444;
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

// ── Recentre la carte automatiquement ─────────────────────────
function FitBounds({ properties }) {
  const map = useMap();

  useEffect(() => {
    const valid = properties.filter(p => p.latitude && p.longitude);
    if (valid.length === 0) return;

    if (valid.length === 1) {
      map.setView([valid[0].latitude, valid[0].longitude], 13);
      return;
    }

    const bounds = L.latLngBounds(
      valid.map(p => [p.latitude, p.longitude])
    );
    map.fitBounds(bounds, { padding: [50, 50] });
  }, [properties, map]);

  return null;
}

// ── Composant principal ────────────────────────────────────────
export default function PropertiesMap({ height = '500px', properties: propsProperties, filters = {} }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // ✅ Correction : lecture de "properties" au lieu de "items"
  const { properties: reduxProperties, loading } = useSelector((s) => s.properties);
  const [activeId, setActiveId] = useState(null);

  // Si des properties sont passées par le composant parent (ex: résultats filtrés dans Home), on les utilise.
  // Sinon, on prend celles du store Redux.
  const allProperties = propsProperties || reduxProperties || [];

  useEffect(() => {
    // Ne relance le fetch que si aucune donnée n'est passée via les props
    if (!propsProperties) {
      dispatch(fetchProperties(filters));
    }
  }, [dispatch, propsProperties]);

  // Extraction des logements ayant des coordonnées GPS valides
  const mapped = allProperties.filter(
    (p) => p && p.latitude !== null && p.longitude !== null && !isNaN(p.latitude) && !isNaN(p.longitude)
  );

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

        {/* Adjust boundary center */}
        <FitBounds properties={mapped} />

        {/* ── Marqueurs ── */}
        {mapped.map((property) => (
          <Marker
            key={property.id}
            position={[Number(property.latitude), Number(property.longitude)]}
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
                onViewDetail={() => navigate(`/properties/${property.id}`)}
              />
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {/* ── Message si aucune position GPS valide ── */}
      {!loading && mapped.length === 0 && allProperties.length > 0 && (
        <div className="
          absolute inset-0 z-[998]
          flex items-center justify-center
          pointer-events-none
        ">
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow p-4 text-center text-sm text-slate-600 border border-slate-200">
            ⚠️ Aucun logement avec des coordonnées GPS valide
          </div>
        </div>
      )}
    </div>
  );
}

// ── Popup de détail d'un logement ─────────────────────────────
function PropertyPopup({ property, onViewDetail }) {
  const primaryImg = property.images?.find((i) => i.is_primary) || property.images?.[0];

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
        {primaryImg ? (
          <img
            src={primaryImg.url.startsWith('http') ? primaryImg.url : `http://localhost:5000${primaryImg.url}`}
            alt={property.title}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        ) : (
          <div style={{
            width: '100%', height: '100%',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '40px', color: '#cbd5e1',
          }}>
            🏠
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
          {property.title}
        </p>

        <p style={{ fontSize: '12px', color: '#64748b', margin: '0 0 6px' }}>
          📍 {property.city}
          {property.country ? `, ${property.country}` : ''}
        </p>

        {/* Badges */}
        <div style={{ display: 'flex', gap: '6px', marginBottom: '10px', flexWrap: 'wrap' }}>
          <span style={badgeStyle('#fef2f2', '#dc2626')}>
            💰 {property.price_per_night}€/nuit
          </span>
          <span style={badgeStyle('#f0fdf4', '#16a34a')}>
            👥 {property.max_guests} pers.
          </span>
          <span style={badgeStyle('#eff6ff', '#2563eb')}>
            🛏 {property.num_rooms} ch.
          </span>
        </div>

        {/* Disponibilité */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: '5px',
          marginBottom: '10px', fontSize: '12px',
          color: property.is_available ? '#16a34a' : '#dc2626',
        }}>
          <span>{property.is_available ? '✅' : '❌'}</span>
          <span>{property.is_available ? 'Disponible' : 'Indisponible'}</span>
        </div>

        {/* Bouton voir le détail */}
        <button
          onClick={onViewDetail}
          style={{
            width: '100%', padding: '8px',
            background: '#ef4444', color: 'white',
            border: 'none', borderRadius: '8px',
            fontSize: '13px', fontWeight: 600,
            cursor: 'pointer', transition: 'background 0.15s',
          }}
          onMouseEnter={(e) => (e.target.style.background = '#dc2626')}
          onMouseLeave={(e) => (e.target.style.background = '#ef4444')}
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