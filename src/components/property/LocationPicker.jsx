// src/components/property/LocationPicker.jsx
import { MapContainer, TileLayer, Marker, Popup, useMapEvents, useMap } from "react-leaflet";
import { useState, useEffect } from "react";
import L from "leaflet";
import { Locate, Navigation, MapPin, RotateCcw, Loader2, AlertCircle, CheckCircle2 } from "lucide-react";

// ── Fix icônes Leaflet par défaut ──────────────────────────────
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

// ── Icône animée de la position GPS de l'utilisateur (Point bleu pulsant) ──
const userLocationIcon = L.divIcon({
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

// ── Icône du bien sélectionné (Épingle Rose / Rouge MaResy) ────
const propertyPinIcon = L.divIcon({
  className: "custom-property-pin-selected",
  html: `
    <div style="
      position: relative;
      width: 38px;
      height: 38px;
      background: linear-gradient(135deg, #f43f5e 0%, #e11d48 100%);
      color: white;
      border-radius: 50% 50% 50% 0;
      transform: rotate(-45deg);
      border: 3px solid white;
      box-shadow: 0 4px 14px rgba(225, 29, 72, 0.45);
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: grab;
    ">
      <span style="transform: rotate(45deg); font-size: 16px; line-height: 1;">📍</span>
    </div>
  `,
  iconSize: [38, 38],
  iconAnchor: [19, 38],
  popupAnchor: [0, -38],
});

// ── Contrôleur de vue Leaflet (centrage & flyTo fluide) ─────────
function MapViewController({ targetCoords, zoom = 16 }) {
  const map = useMap();
  useEffect(() => {
    if (targetCoords && targetCoords.lat && targetCoords.lng) {
      map.flyTo([targetCoords.lat, targetCoords.lng], zoom, {
        duration: 1.2,
      });
    }
  }, [targetCoords, map, zoom]);
  return null;
}

// ── Écouteur des clics sur la carte ────────────────────────────
function MapClickHandler({ setPosition, onChange }) {
  useMapEvents({
    click(e) {
      const { lat, lng } = e.latlng;
      setPosition(e.latlng);
      if (onChange) {
        onChange({ lat, lng });
      }
    },
  });
  return null;
}

// ── Bouton flottant de géolocalisation sur la carte ────────────
function FloatingLocateButton({ onLocate, isLocating }) {
  return (
    <div className="leaflet-top leaflet-right" style={{ margin: "12px", zIndex: 1000 }}>
      <div className="leaflet-control">
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onLocate();
          }}
          disabled={isLocating}
          title="Afficher ma position et placer le marqueur"
          className="flex items-center gap-1.5 px-3 py-2 bg-white/95 hover:bg-white text-slate-700 hover:text-blue-600 rounded-xl shadow-md border border-slate-200/80 backdrop-blur-md text-xs font-semibold transition-all hover:scale-105 active:scale-95 disabled:opacity-50"
        >
          {isLocating ? (
            <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
          ) : (
            <Locate className="w-4 h-4 text-blue-600" />
          )}
          <span className="hidden sm:inline">Ma position</span>
        </button>
      </div>
    </div>
  );
}

// ── Composant Principal LocationPicker ─────────────────────────
export default function LocationPicker({ onChange, initialPosition = null }) {
  // ✅ Pas de position par défaut : initialisé à null sauf si initialPosition valide
  const [position, setPosition] = useState(
    initialPosition && initialPosition.lat && initialPosition.lng
      ? L.latLng(Number(initialPosition.lat), Number(initialPosition.lng))
      : null
  );

  const [userLocation, setUserLocation] = useState(null);
  const [targetCoords, setTargetCoords] = useState(null);
  const [isLocating, setIsLocating] = useState(false);
  const [geoStatus, setGeoStatus] = useState(null); // { type: 'success'|'error', message: string }

  // Synchronisation si initialPosition change depuis le parent
  useEffect(() => {
    if (initialPosition && initialPosition.lat && initialPosition.lng) {
      setPosition(L.latLng(Number(initialPosition.lat), Number(initialPosition.lng)));
    } else if (!initialPosition) {
      setPosition(null);
    }
  }, [initialPosition]);

  // Centre de la vue caméra : position existante ou Abidjan sans placer de marqueur
  const viewportCenter = position
    ? [position.lat, position.lng]
    : [5.359952, -4.008256];

  // ── Géolocalisation de l'utilisateur ─────────────────────────
  const handleLocateUser = () => {
    if (!navigator.geolocation) {
      setGeoStatus({
        type: "error",
        message: "La géolocalisation n'est pas supportée par votre navigateur.",
      });
      return;
    }

    setIsLocating(true);
    setGeoStatus(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        const coords = { lat: latitude, lng: longitude };
        setUserLocation(coords);
        setPosition(L.latLng(latitude, longitude));
        setTargetCoords(coords);
        setIsLocating(false);
        setGeoStatus({
          type: "success",
          message: "Position détectée ! Le marqueur a été placé à votre position.",
        });

        if (onChange) {
          onChange({ lat: latitude, lng: longitude });
        }
      },
      (err) => {
        setIsLocating(false);
        let errorMsg = "Impossible d'obtenir votre position actuelle.";
        if (err.code === 1) {
          errorMsg = "Autorisation GPS refusée. Veuillez autoriser la localisation dans les réglages de votre navigateur.";
        } else if (err.code === 2) {
          errorMsg = "Signal GPS indisponible. Veuillez vérifier votre réseau.";
        } else if (err.code === 3) {
          errorMsg = "Délai d'attente dépassé pour la géolocalisation.";
        }
        setGeoStatus({ type: "error", message: errorMsg });
      },
      {
        enableHighAccuracy: true,
        timeout: 12000,
        maximumAge: 0,
      }
    );
  };

  // ── Réinitialiser / Effacer le marqueur ──────────────────────
  const handleClearPosition = () => {
    setPosition(null);
    setGeoStatus(null);
    if (onChange) {
      onChange({ lat: null, lng: null });
    }
  };

  return (
    <div className="space-y-3">
      {/* ── Barre d'actions & Indications ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-1">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleLocateUser}
            disabled={isLocating}
            className="inline-flex items-center gap-2 px-3.5 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-xl text-xs font-semibold transition-all shadow-sm border border-blue-200/60 active:scale-95 disabled:opacity-50"
          >
            {isLocating ? (
              <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
            ) : (
              <Locate className="w-4 h-4 text-blue-600" />
            )}
            <span>{isLocating ? "Localisation en cours…" : "Me géolocaliser (Ma position)"}</span>
          </button>

          {position && (
            <button
              type="button"
              onClick={handleClearPosition}
              className="inline-flex items-center gap-1.5 px-2.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-xs font-medium transition-all"
              title="Effacer l'emplacement sélectionné"
            >
              <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
              <span>Effacer</span>
            </button>
          )}
        </div>

        {/* Badge d'état */}
        <div className="text-xs flex items-center gap-1.5">
          {position ? (
            <span className="inline-flex items-center gap-1 text-emerald-600 font-semibold bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200/60">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Position sélectionnée
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-amber-600 font-medium bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200/60">
              <AlertCircle className="w-3.5 h-3.5" />
              Aucun marqueur — Cliquez sur la carte ou utilisez « Me géolocaliser »
            </span>
          )}
        </div>
      </div>

      {/* Message d'état / Alerte géolocalisation */}
      {geoStatus && (
        <div
          className={`p-2.5 rounded-xl text-xs flex items-center justify-between gap-2 transition-all ${
            geoStatus.type === "success"
              ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
              : "bg-rose-50 text-rose-800 border border-rose-200"
          }`}
        >
          <div className="flex items-center gap-2">
            {geoStatus.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            )}
            <span>{geoStatus.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setGeoStatus(null)}
            className="text-xs underline hover:opacity-80"
          >
            Fermer
          </button>
        </div>
      )}

      {/* ── Conteneur Carte Leaflet ── */}
      <div
        className="relative rounded-2xl overflow-hidden shadow-inner border border-slate-200 bg-slate-100"
        style={{ height: "420px", width: "100%" }}
      >
        <MapContainer
          center={viewportCenter}
          zoom={position ? 15 : 12}
          style={{ height: "100%", width: "100%" }}
          scrollWheelZoom={true}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {/* Contrôleur de centrage de caméra */}
          <MapViewController targetCoords={targetCoords} zoom={16} />

          {/* Écouteur de clic utilisateur */}
          <MapClickHandler setPosition={setPosition} onChange={onChange} />

          {/* Bouton de localisation superposé */}
          <FloatingLocateButton onLocate={handleLocateUser} isLocating={isLocating} />

          {/* Marqueur de la position de l'utilisateur (Point bleu pulsant) */}
          {userLocation && (
            <Marker position={[userLocation.lat, userLocation.lng]} icon={userLocationIcon}>
              <Popup>
                <div className="text-xs space-y-1">
                  <p className="font-bold text-blue-600 flex items-center gap-1">
                    <Navigation className="w-3.5 h-3.5" /> Vous êtes ici
                  </p>
                  <p className="text-slate-500 font-mono">
                    {userLocation.lat.toFixed(5)}, {userLocation.lng.toFixed(5)}
                  </p>
                </div>
              </Popup>
            </Marker>
          )}

          {/* Marqueur du logement (Épingle Rose MaResy déplaçable) */}
          {position && (
            <Marker
              position={position}
              icon={propertyPinIcon}
              draggable={true}
              eventHandlers={{
                dragend: (e) => {
                  const marker = e.target;
                  const newPos = marker.getLatLng();
                  setPosition(newPos);
                  if (onChange) {
                    onChange({ lat: newPos.lat, lng: newPos.lng });
                  }
                },
              }}
            >
              <Popup>
                <div className="text-xs space-y-1">
                  <p className="font-bold text-rose-600 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" /> Emplacement du logement
                  </p>
                  <p className="text-slate-600">
                    Glissez ce marqueur pour affiner la position exacte.
                  </p>
                  <p className="text-slate-400 font-mono">
                    {position.lat.toFixed(5)}, {position.lng.toFixed(5)}
                  </p>
                </div>
              </Popup>
            </Marker>
          )}
        </MapContainer>
      </div>

      {/* ── Coordonnées & Info utilisateur ── */}
      <div className="flex flex-wrap items-center justify-between text-xs text-slate-500 bg-slate-50 border border-slate-200/80 rounded-xl px-3.5 py-2.5">
        {position ? (
          <>
            <div className="flex items-center gap-4">
              <span>
                Latitude : <strong className="font-mono text-slate-700">{position.lat.toFixed(6)}</strong>
              </span>
              <span>
                Longitude : <strong className="font-mono text-slate-700">{position.lng.toFixed(6)}</strong>
              </span>
            </div>
            <span className="text-slate-400 italic">
              💡 Vous pouvez déplacer le marqueur rouge en le glissant.
            </span>
          </>
        ) : (
          <span className="text-slate-400">
            🖱 Cliquez sur la carte ou utilisez <strong>« Me géolocaliser »</strong> pour positionner votre logement.
          </span>
        )}
      </div>
    </div>
  );
}