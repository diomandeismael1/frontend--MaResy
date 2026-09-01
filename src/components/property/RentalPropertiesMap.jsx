import {useState, useEffect} from "react"; 
import {MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import {useDispatch, useSelector} from 'react-redux';

import { FetchMyRentalProperties } from "../../features/properties/myRentalPropertiesSlice";


//Fix icônes Leaflet avec Vite
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon   from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: markerIcon2x,
    iconUrl:       markerIcon,
    shadowUrl:     markerShadow,
});


// ── Icône personnalisée rouge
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






