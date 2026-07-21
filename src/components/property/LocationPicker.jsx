// src/components/property/LocationPicker.jsx
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from "react-leaflet";
import { useState, useEffect } from "react";
import L from "leaflet";

// ── Fix Bug #1 : icônes Leaflet cassées avec Vite/Webpack ──────
// Leaflet cherche ses icônes via des chemins relatifs qui ne fonctionnent
// pas avec les bundlers modernes. On les redéfinit manuellement.
import markerIcon2x   from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon     from "leaflet/dist/images/marker-icon.png";
import markerShadow   from "leaflet/dist/images/marker-shadow.png";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl:       markerIcon,
  shadowUrl:     markerShadow,
});

// ── Composant interne : écoute les clics sur la carte ──────────
function LocationMarker({ position, setPosition, onChange }) {
  useMapEvents({
    click(e) {
      const { lat, lng } = e.latlng;
      setPosition(e.latlng);
      // Remonte lat et lng séparément — plus facile à stocker dans Redux
      onChange({ lat, lng });
    },
  });

  return position ? (
    <Marker position={position}>
      <Popup>
        📍 {position.lat.toFixed(6)}, {position.lng.toFixed(6)}
      </Popup>
    </Marker>
  ) : null;
}

// ── Composant principal ────────────────────────────────────────
export default function LocationPicker({ onChange, initialPosition = null }) {
  const [position, setPosition] = useState(
    initialPosition
      ? L.latLng(initialPosition.lat, initialPosition.lng)
      : null
  );

  // Centre par défaut : Abidjan
  const defaultCenter = initialPosition
    ? [initialPosition.lat, initialPosition.lng]
    : [5.359952, -4.008256];

  return (
    <div>
      {/* Indication utilisateur */}
      <p className="text-sm text-slate-500 mb-2 flex items-center gap-1">
        🖱 Cliquez sur la carte pour placer le marqueur
        {position && (
          <span className="ml-2 text-rose-500 font-medium">
            ✓ Position sélectionnée
          </span>
        )}
      </p>

      {/* ── Fix Bug #2 : import CSS Leaflet ── */}
      {/* À mettre dans main.jsx ou index.css plutôt qu'ici,
          mais fonctionne aussi en import dynamique */}

      {/* ── Fix Bug #3 : wrapper avec hauteur explicite ── */}
      <div style={{ height: "400px", width: "100%" }}>
        <MapContainer
          center={defaultCenter}
          zoom={13}
          style={{ height: "100%", width: "100%", borderRadius: "15px" }}
          // ✅ scrollWheelZoom évite le scroll accidentel sur la page
          scrollWheelZoom={false}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <LocationMarker
            position={position}
            setPosition={setPosition}
            onChange={onChange}
          />
        </MapContainer>
      </div>

      {/* Affichage des coordonnées sélectionnées */}
      {position && (
        <div className="mt-2 text-xs text-slate-400 flex gap-4">
          <span>Latitude : <strong className="text-slate-600">{position.lat.toFixed(6)}</strong></span>
          <span>Longitude : <strong className="text-slate-600">{position.lng.toFixed(6)}</strong></span>
        </div>
      )}
    </div>
  );
}