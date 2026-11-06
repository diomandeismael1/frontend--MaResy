// src/components/property/LocationPicker.jsx
import { MapContainer, TileLayer, Marker, Popup, useMapEvents, useMap } from "react-leaflet";
import { useState, useEffect, useRef, useCallback } from "react";
import L from "leaflet";
import {
  Locate,
  Navigation,
  MapPin,
  RotateCcw,
  Loader2,
  AlertCircle,
  CheckCircle2,
  X,
  Lightbulb,
  MousePointerClick,
} from "lucide-react";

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

// ── Icône du bien sélectionné (Épingle Verte & Or IMOYA) ────
const propertyPinIcon = L.divIcon({
  className: "custom-property-pin-selected",
  html: `
    <div style="
      position: relative;
      width: 38px;
      height: 38px;
      background: linear-gradient(135deg, #123C32 0%, #28665A 100%);
      color: white;
      border-radius: 50% 50% 50% 0;
      transform: rotate(-45deg);
      border: 3px solid #E5C78B;
      box-shadow: 0 4px 14px rgba(18, 60, 50, 0.45);
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: grab;
    ">
      <span style="width: 10px; height: 10px; border-radius: 50%; background: #E5C78B;"></span>
    </div>
  `,
  iconSize: [38, 38],
  iconAnchor: [19, 38],
  popupAnchor: [0, -38],
});

// ── Enregistreur de référence et gestionnaire de redimensionnement de la carte ──
function MapRefRegistrar({ onMapReady }) {
  const map = useMap();
  useEffect(() => {
    if (map) {
      onMapReady(map);
      // Invalidation immédiate et différée pour les conteneurs dynamiques (tabs, modales)
      map.invalidateSize();
      const t1 = setTimeout(() => map.invalidateSize(), 150);
      const t2 = setTimeout(() => map.invalidateSize(), 400);

      const handleResize = () => {
        map.invalidateSize();
      };
      window.addEventListener("resize", handleResize);

      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
        window.removeEventListener("resize", handleResize);
      };
    }
  }, [map, onMapReady]);
  return null;
}

// ── Écouteur des clics sur la carte (uniquement sur le canevas de tuiles) ───────
function MapClickHandler({ onMapClick }) {
  useMapEvents({
    click(e) {
      onMapClick(e.latlng);
    },
  });
  return null;
}

// ── Bouton flottant de géolocalisation sur la carte AVEC encart sous le bouton ────────────
function FloatingLocateButton({
  onLocate,
  isLocating,
  activeCoords,
  locationName,
  showCard,
  onCloseCard,
}) {
  const containerRef = useRef(null);

  // Isolation totale des événements : empêche toute propagation vers la carte Leaflet
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    // API Leaflet officielle pour désactiver la propagation des clics et du zoom molette
    L.DomEvent.disableClickPropagation(el);
    L.DomEvent.disableScrollPropagation(el);

    const stopPropagationHandler = (e) => {
      e.stopPropagation();
    };

    el.addEventListener("mousedown", stopPropagationHandler);
    el.addEventListener("click", stopPropagationHandler);
    el.addEventListener("dblclick", stopPropagationHandler);
    el.addEventListener("pointerdown", stopPropagationHandler);
    el.addEventListener("touchstart", stopPropagationHandler);

    return () => {
      el.removeEventListener("mousedown", stopPropagationHandler);
      el.removeEventListener("click", stopPropagationHandler);
      el.removeEventListener("dblclick", stopPropagationHandler);
      el.removeEventListener("pointerdown", stopPropagationHandler);
      el.removeEventListener("touchstart", stopPropagationHandler);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="absolute top-3 right-3 z-[1000] flex flex-col items-end gap-2 pointer-events-auto select-none"
      onMouseDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
      onDoubleClick={(e) => e.stopPropagation()}
    >
      {/* Bouton de géolocalisation sur la carte */}
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onLocate();
        }}
        disabled={isLocating}
        title="Détecter ma position GPS et centrer la carte"
        className="flex items-center gap-2 px-3.5 py-2.5 bg-white/95 hover:bg-white text-slate-800 hover:text-blue-600 rounded-2xl shadow-xl border border-slate-200/90 backdrop-blur-md text-xs font-bold transition-all hover:scale-105 active:scale-95 disabled:opacity-50 cursor-pointer group"
      >
        {isLocating ? (
          <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
        ) : (
          <div className="w-5 h-5 rounded-lg bg-blue-50 group-hover:bg-blue-100 flex items-center justify-center transition-colors">
            <Locate className="w-3.5 h-3.5 text-blue-600" />
          </div>
        )}
        <span className="font-semibold text-slate-800 group-hover:text-blue-700">
          {isLocating ? "Recherche GPS…" : "Ma position"}
        </span>
      </button>

      {/* ── Position affichée directement sous le bouton sur la carte ── */}
      {showCard && activeCoords && (
        <div className="bg-white/95 backdrop-blur-md p-3.5 rounded-2xl shadow-2xl border border-blue-200/90 text-slate-800 text-xs animate-in fade-in slide-in-from-top-2 duration-200 min-w-[220px] max-w-[280px] text-left space-y-2 pointer-events-auto">
          {/* Entête */}
          <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2">
            <span className="flex items-center gap-1.5 text-blue-600 font-extrabold text-[11px]">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-blue-600"></span>
              </span>
              <span>Position sur la carte</span>
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onCloseCard();
              }}
              className="text-slate-400 hover:text-slate-700 text-xs p-1 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
              title="Fermer cet encadré"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Coordonnées GPS précises */}
          <div className="font-mono text-[11px] text-slate-700 bg-slate-50/90 p-2.5 rounded-xl border border-slate-200/80 font-semibold space-y-1">
            <div className="flex justify-between items-center">
              <span className="text-slate-400 font-normal">Latitude :</span>
              <span className="text-slate-900 bg-white px-1.5 py-0.5 rounded border border-slate-100">
                {Number(activeCoords.lat).toFixed(6)}°
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400 font-normal">Longitude :</span>
              <span className="text-slate-900 bg-white px-1.5 py-0.5 rounded border border-slate-100">
                {Number(activeCoords.lng).toFixed(6)}°
              </span>
            </div>
          </div>

          {/* Nom du lieu / Quartier si détecté */}
          {locationName && (
            <div className="text-[11px] text-slate-700 font-medium bg-emerald-50/70 border border-emerald-100 p-2 rounded-xl flex items-start gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0 mt-0.5" />
              <span className="leading-snug break-words">
                {locationName}
              </span>
            </div>
          )}

          {/* Marqueur confirmé */}
          <div className="text-[10px] text-emerald-700 font-bold flex items-center gap-1.5 pt-0.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span>Marqueur placé avec succès</span>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Composant Principal LocationPicker ─────────────────────────
export default function LocationPicker({
  onChange,
  initialPosition = null,
  mapHeight = "400px",
}) {
  const [map, setMap] = useState(null);
  const [position, setPosition] = useState(
    initialPosition && initialPosition.lat && initialPosition.lng
      ? L.latLng(Number(initialPosition.lat), Number(initialPosition.lng))
      : null
  );

  const [userLocation, setUserLocation] = useState(null);
  const [isLocating, setIsLocating] = useState(false);
  const [geoStatus, setGeoStatus] = useState(null);
  const [locationName, setLocationName] = useState("");
  const [showCardUnderButton, setShowCardUnderButton] = useState(false);

  // Synchronisation si initialPosition change depuis le parent
  useEffect(() => {
    if (initialPosition && initialPosition.lat && initialPosition.lng) {
      const newPos = L.latLng(Number(initialPosition.lat), Number(initialPosition.lng));
      setPosition(newPos);
      if (map) {
        map.invalidateSize();
        map.setView([newPos.lat, newPos.lng], map.getZoom() || 15);
      }
    } else if (!initialPosition) {
      setPosition(null);
    }
  }, [initialPosition, map]);

  // Centre initial par défaut (Abidjan si non défini)
  const initialCenter = position
    ? [position.lat, position.lng]
    : [5.359952, -4.008256];

  // ── Géocodage inverse automatique (Nominatim) ────────────────
  const reverseGeocode = useCallback((lat, lng) => {
    fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`,
      { headers: { "Accept-Language": "fr" } }
    )
      .then((res) => res.json())
      .then((data) => {
        const addr = data.address || {};
        const place =
          addr.suburb ||
          addr.neighbourhood ||
          addr.quarter ||
          addr.road ||
          addr.city ||
          data.display_name?.split(",")[0] ||
          "";
        const city = addr.city || addr.town || addr.village || "";
        const fullLabel = [place, city].filter(Boolean).join(", ");
        if (fullLabel) setLocationName(fullLabel);
      })
      .catch(() => {});
  }, []);

  // ── Géolocalisation robuste du navigateur ─────────────────────
  const handleLocateUser = useCallback(() => {
    if (!navigator.geolocation) {
      setGeoStatus({
        type: "error",
        message:
          "La géolocalisation n'est pas supportée par votre navigateur. Veuillez cliquer directement sur la carte.",
      });
      return;
    }

    setIsLocating(true);
    setGeoStatus(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        const latLng = L.latLng(latitude, longitude);

        // Mise à jour des états
        setUserLocation({ lat: latitude, lng: longitude });
        setPosition(latLng);
        setShowCardUnderButton(true);
        setIsLocating(false);

        // Recentrage dynamique et fluide de la carte
        if (map) {
          map.invalidateSize();
          map.flyTo([latitude, longitude], 16, {
            animate: true,
            duration: 1.2,
          });
        }

        setGeoStatus({
          type: "success",
          message: "Position détectée ! Le marqueur a été placé à votre emplacement.",
        });

        // Notification au composant parent
        if (onChange) {
          onChange({ lat: latitude, lng: longitude });
        }

        // Récupération de l'adresse / quartier
        reverseGeocode(latitude, longitude);
      },
      (err) => {
        setIsLocating(false);
        let errorMsg =
          "Veuillez autoriser l'accès à votre position ou cliquer directement sur la carte.";
        if (err.code === 1) {
          errorMsg =
            "Accès GPS refusé. Veuillez autoriser l'accès à votre position dans les réglages de votre appareil/navigateur, ou cliquer directement sur la carte.";
        } else if (err.code === 2) {
          errorMsg =
            "Signal GPS indisponible. Veuillez vérifier votre réseau ou cliquer directement sur la carte.";
        } else if (err.code === 3) {
          errorMsg =
            "Délai d'attente dépassé pour la localisation. Veuillez réessayer ou cliquer directement sur la carte.";
        }
        setGeoStatus({ type: "error", message: errorMsg });
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  }, [map, onChange, reverseGeocode]);

  // ── Clic légitime sur la carte ───────────────────────────────
  const handleMapClick = useCallback(
    (latlng) => {
      setPosition(latlng);
      setShowCardUnderButton(true);
      if (onChange) {
        onChange({ lat: latlng.lat, lng: latlng.lng });
      }
      reverseGeocode(latlng.lat, latlng.lng);
    },
    [onChange, reverseGeocode]
  );

  // ── Réinitialiser / Effacer le marqueur ──────────────────────
  const handleClearPosition = () => {
    setPosition(null);
    setUserLocation(null);
    setLocationName("");
    setShowCardUnderButton(false);
    setGeoStatus(null);
    if (onChange) {
      onChange({ lat: null, lng: null });
    }
  };

  const activeCoordinates = position
    ? { lat: position.lat, lng: position.lng }
    : userLocation;

  return (
    <div className="space-y-3">
      {/* ── Barre d'actions & Indications ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-1">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleLocateUser}
            disabled={isLocating}
            className="inline-flex items-center gap-2 px-3.5 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-xl text-xs font-semibold transition-all shadow-sm border border-blue-200/60 active:scale-95 disabled:opacity-50 cursor-pointer"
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
              className="inline-flex items-center gap-1.5 px-2.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-xs font-medium transition-all cursor-pointer"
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
              Aucun marqueur — Cliquez sur la carte ou utilisez « Ma position »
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
            className="text-xs underline hover:opacity-80 cursor-pointer"
          >
            Fermer
          </button>
        </div>
      )}

      {/* ── Conteneur Carte Leaflet ── */}
      <div
        className="relative rounded-2xl overflow-hidden shadow-inner border border-slate-200 bg-slate-100"
        style={{ height: mapHeight, width: "100%" }}
      >
        <MapContainer
          center={initialCenter}
          zoom={position ? 15 : 12}
          style={{ height: "100%", width: "100%" }}
          scrollWheelZoom={true}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {/* Enregistreur d'instance Map et gestionnaire de taille */}
          <MapRefRegistrar onMapReady={setMap} />

          {/* Écouteur de clic utilisateur sur la carte uniquement */}
          <MapClickHandler onMapClick={handleMapClick} />

          {/* Bouton de localisation superposé AVEC position sous le bouton */}
          <FloatingLocateButton
            onLocate={handleLocateUser}
            isLocating={isLocating}
            activeCoords={activeCoordinates}
            locationName={locationName}
            showCard={showCardUnderButton}
            onCloseCard={() => setShowCardUnderButton(false)}
          />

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

          {/* Marqueur du logement (Épingle IMOYA déplaçable) */}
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
                  setShowCardUnderButton(true);
                  if (onChange) {
                    onChange({ lat: newPos.lat, lng: newPos.lng });
                  }
                  reverseGeocode(newPos.lat, newPos.lng);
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
            <span className="text-slate-400 italic inline-flex items-center gap-1">
              <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
              <span>Vous pouvez déplacer le marqueur en le glissant directement sur la carte.</span>
            </span>
          </>
        ) : (
          <span className="text-slate-400 inline-flex items-center gap-1.5">
            <MousePointerClick className="w-3.5 h-3.5 text-slate-400" />
            <span>Cliquez sur la carte ou utilisez <strong>« Ma position »</strong> pour positionner votre logement.</span>
          </span>
        )}
      </div>
    </div>
  );
}