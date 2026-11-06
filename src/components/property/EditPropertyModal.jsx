import { useState, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  X,
  Maximize2,
  Building,
  MapPin,
  Coins,
  Camera,
  History,
  CheckCircle2,
  AlertCircle,
  Save,
  Loader2,
  BedDouble,
  ShowerHead,
  Users,
  Warehouse,
  Zap,
  Check,
  ExternalLink,
  ShieldCheck,
  ImageIcon,
} from 'lucide-react';

import { updateProperty } from '../../features/properties/myPropertiesSlice';
import VersionHistoryModal from '../common/VersionHistoryModal';
import ImageManagerModal from '../common/ImageManagerModal';
import LocationPicker from './LocationPicker';
import {
  normalizeListingType,
  getListingBadge,
  getPropertyCoverImage,
  formatImageUrl,
} from '../../utils/propertyHelpers';

const CITIES_CI = [
  'Abidjan',
  'Yamoussoukro',
  'Bouaké',
  'San Pedro',
  'Grand-Bassam',
  'Assinie',
  'Korhogo',
  'Daloa',
  'Man',
  'Bingerville',
];

const TITLE_DEEDS = [
  { id: 'ACD', label: 'ACD (Arrêté de Concession Définitive)' },
  { id: 'Titre Foncier', label: 'Titre Foncier (TF)' },
  { id: 'CMP', label: 'Certificat de Mutation Propriété' },
  { id: 'Extrait Topo', label: 'Extrait Topographique Visé' },
  { id: 'Approbation', label: 'Arrêté d’Approbation Ministérielle' },
  { id: 'Attestation Villageoise', label: 'Attestation Villageoise / Coutumière' },
];

export default function EditPropertyModal({ isOpen, onClose, property, onUpdated }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('general');
  const [loading, setLoading] = useState(false);
  const [localError, setLocalError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [showHistory, setShowHistory] = useState(false);
  const [showPhotosManager, setShowPhotosManager] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    listing_type: 'residence',
    is_available: true,
    status: 'published',

    country: "Côte d'Ivoire",
    city: 'Abidjan',
    locality: '',
    quarter: '',
    address: '',
    latitude: 5.359952,
    longitude: -4.008256,

    price: '',
    price_per_night: '',
    monthly_rent: '',
    rent_period: 'monthly',
    caution_months: '',
    advance_months: '',
    agency_fee: '',
    staggered_payment: false,

    surface_area: '',
    land_surface_area: '',
    num_rooms: 1,
    bedrooms: 1,
    bathrooms: 1,
    max_guests: 1,
    has_garage: false,
    year_built: '',
    property_condition: '',

    title_deed_type: '',
    topography: 'plat',
    land_usage: '',
    lease_duration: '',
    is_serviced: false,
    serviced_water: false,
    serviced_electricity: false,
    serviced_access_road: false,
  });

  const [currentImages, setCurrentImages] = useState([]);

  const listingType = normalizeListingType(property || formData.listing_type);
  const isLand = listingType === 'sale_land' || listingType === 'rent_land';
  const isRental = listingType === 'rental' || listingType === 'rent_land';
  const isSale = listingType === 'sale_house' || listingType === 'sale_land';
  const badge = getListingBadge(listingType);

  // Synchronisation des données à chaque changement de propriété ou ouverture
  useEffect(() => {
    if (property && isOpen) {
      const initialPrice = property?.price ?? property?.price_per_night ?? property?.monthly_rent ?? '';
      const normType = normalizeListingType(property);

      setFormData({
        title: property?.title || '',
        description: property?.description || '',
        listing_type: normType,
        is_available: property?.is_available !== undefined ? Boolean(property.is_available) : true,
        status: property?.status || 'published',

        country: property?.country || "Côte d'Ivoire",
        city: property?.city || 'Abidjan',
        locality: property?.locality || '',
        quarter: property?.quarter || '',
        address: property?.address || '',
        latitude: property?.latitude !== null && property?.latitude !== undefined ? Number(property.latitude) : 5.359952,
        longitude: property?.longitude !== null && property?.longitude !== undefined ? Number(property.longitude) : -4.008256,

        price: initialPrice !== undefined && initialPrice !== null ? initialPrice : '',
        price_per_night: property?.price_per_night || '',
        monthly_rent: property?.monthly_rent || '',
        rent_period: property?.rent_period || 'monthly',
        caution_months: property?.caution_months ?? '',
        advance_months: property?.advance_months ?? '',
        agency_fee: property?.agency_fee ?? '',
        staggered_payment: Boolean(property?.staggered_payment),

        surface_area: property?.surface_area ?? property?.land_surface_area ?? '',
        land_surface_area: property?.land_surface_area ?? '',
        num_rooms: property?.num_rooms || property?.rooms || 1,
        bedrooms: property?.bedrooms || property?.num_rooms || 1,
        bathrooms: property?.bathrooms || 1,
        max_guests: property?.max_guests || 1,
        has_garage: Boolean(property?.has_garage),
        year_built: property?.year_built ?? '',
        property_condition: property?.property_condition || '',

        title_deed_type: property?.title_deed_type || '',
        topography: property?.topography || 'plat',
        land_usage: property?.land_usage || '',
        lease_duration: property?.lease_duration || '',
        is_serviced: Boolean(property?.is_serviced),
        serviced_water: Boolean(property?.serviced_water),
        serviced_electricity: Boolean(property?.serviced_electricity),
        serviced_access_road: Boolean(property?.serviced_access_road),
      });

      setCurrentImages(Array.isArray(property?.images) ? property.images : []);
      setLocalError('');
      setSuccessMsg('');
      setActiveTab('general');
    }
  }, [property, isOpen]);

  if (!isOpen || !property) return null;

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleLocationChange = (coords) => {
    if (coords && coords.lat && coords.lng) {
      setFormData((prev) => ({
        ...prev,
        latitude: coords.lat,
        longitude: coords.lng,
      }));
    }
  };

  const handleToggleDeed = (deedId) => {
    const current = formData.title_deed_type ? formData.title_deed_type.split(',').map((s) => s.trim()) : [];
    let updated;
    if (current.includes(deedId)) {
      updated = current.filter((d) => d !== deedId);
    } else {
      updated = [...current, deedId];
    }
    setFormData((prev) => ({
      ...prev,
      title_deed_type: updated.join(', '),
    }));
  };

  const getPriceLabel = () => {
    switch (listingType) {
      case 'residence':
        return 'Tarif par nuitée (FCFA) *';
      case 'rental':
        return 'Loyer mensuel (FCFA) *';
      case 'rent_land':
        return 'Loyer du terrain (FCFA) *';
      case 'sale_land':
        return 'Prix de vente du terrain (FCFA) *';
      case 'sale_house':
        return 'Prix de vente total (FCFA) *';
      default:
        return 'Prix (FCFA) *';
    }
  };

  const handleOpenFullScreen = () => {
    onClose();
    navigate(`/properties/${property.entity_id || property.id}/edit`);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');
    setSuccessMsg('');
    setLoading(true);

    try {
      const numPrice = formData.price !== '' ? parseFloat(formData.price) : 0;
      const numSurface = formData.surface_area !== '' ? parseFloat(formData.surface_area) : null;
      const numLandSurface = formData.land_surface_area !== '' ? parseFloat(formData.land_surface_area) : null;

      const payload = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        listing_type: listingType,
        status: formData.status,
        is_available: Boolean(formData.is_available),

        country: formData.country.trim(),
        city: formData.city.trim(),
        locality: formData.locality?.trim() || '',
        quarter: formData.quarter?.trim() || '',
        address: formData.address?.trim() || '',
        latitude: parseFloat(formData.latitude),
        longitude: parseFloat(formData.longitude),

        price: numPrice,
        price_per_night: listingType === 'residence' ? numPrice : (formData.price_per_night !== '' ? parseFloat(formData.price_per_night) : numPrice),
        monthly_rent: (listingType === 'rental' || listingType === 'rent_land') ? numPrice : (formData.monthly_rent !== '' ? parseFloat(formData.monthly_rent) : null),
        rent_period: formData.rent_period,
        caution_months: formData.caution_months !== '' ? parseInt(formData.caution_months, 10) : null,
        advance_months: formData.advance_months !== '' ? parseInt(formData.advance_months, 10) : null,
        agency_fee: formData.agency_fee !== '' ? parseFloat(formData.agency_fee) : null,
        staggered_payment: Boolean(formData.staggered_payment),

        surface_area: numSurface,
        land_surface_area: numLandSurface,
        max_guests: !isLand ? (parseInt(formData.max_guests, 10) || 1) : null,
        num_rooms: !isLand ? (parseInt(formData.num_rooms, 10) || 1) : 0,
        bedrooms: !isLand ? (parseInt(formData.bedrooms || formData.num_rooms, 10) || 1) : 0,
        bathrooms: !isLand ? (parseInt(formData.bathrooms, 10) || 1) : 0,
        has_garage: Boolean(formData.has_garage),
        year_built: formData.year_built !== '' ? parseInt(formData.year_built, 10) : null,
        property_condition: formData.property_condition || null,

        title_deed_type: formData.title_deed_type?.trim() || null,
        topography: formData.topography || 'plat',
        land_usage: formData.land_usage?.trim() || null,
        lease_duration: formData.lease_duration?.trim() || null,
        is_serviced: Boolean(formData.is_serviced || (formData.serviced_water && formData.serviced_electricity)),
        serviced_water: Boolean(formData.serviced_water),
        serviced_electricity: Boolean(formData.serviced_electricity),
        serviced_access_road: Boolean(formData.serviced_access_road),
      };

      const resultAction = await dispatch(updateProperty({ id: property.id, data: payload }));
      if (updateProperty.fulfilled.match(resultAction)) {
        setSuccessMsg('Annonce mise à jour avec succès !');
        if (onUpdated) onUpdated(resultAction.payload);
        setTimeout(() => {
          setSuccessMsg('');
          onClose();
        }, 1200);
      } else {
        setLocalError(resultAction.payload || 'Erreur lors de la mise à jour.');
      }
    } catch (err) {
      setLocalError('Une erreur inattendue est survenue.');
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: 'general', label: 'Général', icon: Building },
    { id: 'location', label: 'Localisation', icon: MapPin },
    { id: 'specs', label: 'Caractéristiques', icon: Maximize2 },
    { id: 'financials', label: 'Tarifs', icon: Coins },
    { id: 'photos', label: `Photos (${currentImages.length})`, icon: Camera },
  ];

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/65 backdrop-blur-sm p-3 sm:p-4 animate-fadeIn">
        <div className="bg-white w-full max-w-3xl rounded-3xl shadow-2xl overflow-hidden border border-slate-200 flex flex-col max-h-[92vh]">
          {/* HEADER */}
          <div className="px-6 py-4.5 bg-gradient-to-r from-rose-500 via-rose-600 to-rose-700 text-white flex items-center justify-between shadow-xs">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
                <Building className="w-5 h-5 text-white" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-bold truncate">Modifier l'annonce</h2>
                  <span className="text-[11px] bg-white/20 px-2 py-0.5 rounded-md font-semibold shrink-0">
                    v{property.version || 1}
                  </span>
                </div>
                <p className="text-xs text-rose-100 truncate">
                  {property.title} • {badge.label}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleOpenFullScreen}
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold transition"
                title="Ouvrir la page dédiée en plein écran"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Plein écran</span>
              </button>

              <button
                type="button"
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white text-base transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* BARRE D'ONGLETS INTERNE */}
          <div className="bg-slate-50 border-b border-slate-200 px-4 py-2 flex gap-1.5 overflow-x-auto scrollbar-none">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                    isActive
                      ? 'bg-white text-rose-600 shadow-xs border border-slate-200'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* FORMULAIRE */}
          <form id="edit-property-modal-form" onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-5 flex-1">
            {localError && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
                <span>{localError}</span>
              </div>
            )}
            {successMsg && (
              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                <span>{successMsg}</span>
              </div>
            )}

            {/* ── ONGLET 1 : GÉNÉRAL ── */}
            {activeTab === 'general' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Titre de l'annonce *
                  </label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    required
                    maxLength={100}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-rose-500 focus:ring-2 focus:ring-rose-200 outline-none text-sm font-semibold transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Description complète *
                  </label>
                  <textarea
                    name="description"
                    rows={4}
                    value={formData.description}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-rose-500 focus:ring-2 focus:ring-rose-200 outline-none text-sm transition resize-none leading-relaxed"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
                    <div>
                      <div className="text-xs font-bold text-slate-800">Disponibilité immédiate</div>
                      <div className="text-[11px] text-slate-500">Accepte les visites / réservations</div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer shrink-0">
                      <input
                        type="checkbox"
                        name="is_available"
                        checked={formData.is_available}
                        onChange={handleChange}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
                    </label>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Statut d'affichage
                    </label>
                    <select
                      name="status"
                      value={formData.status}
                      onChange={handleChange}
                      className="w-full px-3 py-1.5 rounded-xl border border-slate-200 bg-white font-bold text-xs text-slate-800 focus:border-rose-500 outline-none transition"
                    >
                      <option value="published">Publiée (En ligne)</option>
                      <option value="sold">Marquée Vendue</option>
                      <option value="rented">Marquée Louée</option>
                      <option value="archived">Archivée</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* ── ONGLET 2 : LOCALISATION ── */}
            {activeTab === 'location' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      Ville *
                    </label>
                    <select
                      name="city"
                      value={formData.city}
                      onChange={handleChange}
                      required
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white font-semibold text-xs focus:border-rose-500 outline-none transition"
                    >
                      {CITIES_CI.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                      <option value="Autre">Autre ville</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      Commune / Quartier
                    </label>
                    <input
                      type="text"
                      name="quarter"
                      value={formData.quarter}
                      onChange={handleChange}
                      placeholder="Ex: Cocody, Plateau..."
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:border-rose-500 outline-none text-xs transition"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      Zone / Précision
                    </label>
                    <input
                      type="text"
                      name="locality"
                      value={formData.locality}
                      onChange={handleChange}
                      placeholder="Ex: Riviera Golf..."
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:border-rose-500 outline-none text-xs transition"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Adresse ou repère
                  </label>
                  <input
                    type="text"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="Ex: Près du supermarché..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:border-rose-500 outline-none text-xs transition"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-slate-700 uppercase">Position GPS sur la carte</span>
                    <span className="font-mono text-slate-500 text-[11px]">
                      {Number(formData.latitude).toFixed(4)}, {Number(formData.longitude).toFixed(4)}
                    </span>
                  </div>
                  <div className="w-full">
                    <LocationPicker
                      initialPosition={{ lat: formData.latitude, lng: formData.longitude }}
                      onChange={handleLocationChange}
                      mapHeight="300px"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* ── ONGLET 3 : CARACTÉRISTIQUES ── */}
            {activeTab === 'specs' && (
              <div className="space-y-4">
                {isLand ? (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                          Superficie (m²) *
                        </label>
                        <input
                          type="number"
                          name="surface_area"
                          value={formData.surface_area}
                          onChange={handleChange}
                          required
                          min="1"
                          placeholder="Ex: 600"
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:border-rose-500 outline-none text-xs font-bold transition"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                          Topographie
                        </label>
                        <select
                          name="topography"
                          value={formData.topography}
                          onChange={handleChange}
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold focus:border-rose-500 outline-none transition"
                        >
                          <option value="plat">Plat</option>
                          <option value="en pente">En pente</option>
                          <option value="vallonné">Vallonné</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                          Usage prévu
                        </label>
                        <input
                          type="text"
                          name="land_usage"
                          value={formData.land_usage}
                          onChange={handleChange}
                          placeholder="Ex: Résidentiel"
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:border-rose-500 outline-none text-xs transition"
                        />
                      </div>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                      <div className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                        Viabilisation du terrain
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                          <input
                            type="checkbox"
                            name="serviced_water"
                            checked={formData.serviced_water}
                            onChange={handleChange}
                            className="rounded text-rose-600 focus:ring-rose-500"
                          />
                          <span>Eau courante</span>
                        </label>
                        <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                          <input
                            type="checkbox"
                            name="serviced_electricity"
                            checked={formData.serviced_electricity}
                            onChange={handleChange}
                            className="rounded text-rose-600 focus:ring-rose-500"
                          />
                          <span>Électricité (CIE)</span>
                        </label>
                        <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                          <input
                            type="checkbox"
                            name="serviced_access_road"
                            checked={formData.serviced_access_road}
                            onChange={handleChange}
                            className="rounded text-rose-600 focus:ring-rose-500"
                          />
                          <span>Voie d'accès</span>
                        </label>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                        Documents de propriété / Titres fonciers
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {TITLE_DEEDS.map((deed) => {
                          const isSelected = formData.title_deed_type && formData.title_deed_type.includes(deed.id);
                          return (
                            <button
                              key={deed.id}
                              type="button"
                              onClick={() => handleToggleDeed(deed.id)}
                              className={`p-2 rounded-xl border text-left text-[11px] font-bold transition flex items-center justify-between ${
                                isSelected
                                  ? 'bg-rose-50 border-rose-300 text-rose-700'
                                  : 'bg-slate-50 border-slate-200 text-slate-600'
                              }`}
                            >
                              <span className="truncate">{deed.id}</span>
                              {isSelected && <Check className="w-3.5 h-3.5 text-rose-600 shrink-0" />}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                          Surface (m²)
                        </label>
                        <input
                          type="number"
                          name="surface_area"
                          value={formData.surface_area}
                          onChange={handleChange}
                          placeholder="Ex: 85"
                          min="0"
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:border-rose-500 outline-none text-xs font-bold transition"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                          Pièces *
                        </label>
                        <input
                          type="number"
                          name="num_rooms"
                          value={formData.num_rooms}
                          onChange={handleChange}
                          required
                          min="1"
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:border-rose-500 outline-none text-xs font-bold transition"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                          Sanitaires *
                        </label>
                        <input
                          type="number"
                          name="bathrooms"
                          value={formData.bathrooms}
                          onChange={handleChange}
                          required
                          min="1"
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:border-rose-500 outline-none text-xs font-bold transition"
                        />
                      </div>

                      {listingType === 'residence' && (
                        <div>
                          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                            Voyageurs max *
                          </label>
                          <input
                            type="number"
                            name="max_guests"
                            value={formData.max_guests}
                            onChange={handleChange}
                            required
                            min="1"
                            className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:border-rose-500 outline-none text-xs font-bold transition"
                          />
                        </div>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                          État du logement
                        </label>
                        <select
                          name="property_condition"
                          value={formData.property_condition}
                          onChange={handleChange}
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white font-semibold text-xs focus:border-rose-500 outline-none transition"
                        >
                          <option value="">Non spécifié</option>
                          <option value="Neuf">Neuf / Rénové</option>
                          <option value="Très bon état">Très bon état</option>
                          <option value="En construction">En construction (VEFA)</option>
                          <option value="À rafraîchir">À rafraîchir</option>
                        </select>
                      </div>

                      <div className="flex items-end">
                        <label className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer w-full">
                          <input
                            type="checkbox"
                            name="has_garage"
                            checked={formData.has_garage}
                            onChange={handleChange}
                            className="rounded text-rose-600 focus:ring-rose-500"
                          />
                          <span className="text-xs font-bold text-slate-800">Garage / Parking intérieur</span>
                        </label>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ── ONGLET 4 : TARIFS ── */}
            {activeTab === 'financials' && (
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-gradient-to-r from-rose-50 to-pink-50 border border-rose-100 space-y-2">
                  <label className="block text-xs font-extrabold text-slate-800 uppercase tracking-wider">
                    {getPriceLabel()}
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      name="price"
                      value={formData.price}
                      onChange={handleChange}
                      required
                      min="0"
                      className="w-full px-4 py-2.5 rounded-xl border border-rose-200 font-black text-slate-900 text-base outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-200 transition"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-black text-rose-600">
                      FCFA
                    </span>
                  </div>
                  {formData.price && (
                    <p className="text-xs font-semibold text-rose-700">
                      Montant : {Number(formData.price).toLocaleString('fr-FR')} FCFA
                    </p>
                  )}
                </div>

                {isRental && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                        Mois de caution
                      </label>
                      <input
                        type="number"
                        name="caution_months"
                        value={formData.caution_months}
                        onChange={handleChange}
                        min="0"
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:border-rose-500 outline-none text-xs font-semibold transition"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                        Mois d'avance
                      </label>
                      <input
                        type="number"
                        name="advance_months"
                        value={formData.advance_months}
                        onChange={handleChange}
                        min="0"
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:border-rose-500 outline-none text-xs font-semibold transition"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                        Frais d'agence (FCFA)
                      </label>
                      <input
                        type="number"
                        name="agency_fee"
                        value={formData.agency_fee}
                        onChange={handleChange}
                        min="0"
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:border-rose-500 outline-none text-xs transition"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ── ONGLET 5 : PHOTOS ── */}
            {activeTab === 'photos' && (
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-gradient-to-r from-pink-50 to-rose-50 border border-rose-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-rose-500 text-white flex items-center justify-center shadow-xs shrink-0">
                      <Camera className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-800">Gestion des photographies</h4>
                      <p className="text-xs text-slate-500">
                        {currentImages?.length || 0} photo(s) active(s) • Couverture, ajout et suppression
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowPhotosManager(true)}
                    className="px-4 py-2 rounded-xl bg-white hover:bg-rose-50 text-rose-600 border border-rose-200 text-xs font-bold shadow-xs transition active:scale-95 flex items-center gap-1.5 self-start sm:self-auto"
                  >
                    <ImageIcon className="w-4 h-4" /> Ouvrir l'Atelier Photos
                  </button>
                </div>

                {currentImages.length > 0 && (
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                    {currentImages.map((img, idx) => {
                      const rawUrl = typeof img === 'string' ? img : img?.url || img?.image_url || img?.path;
                      const url = formatImageUrl(rawUrl, listingType);
                      const isCover = idx === 0 || (typeof img === 'object' && Boolean(img?.is_primary));
                      return (
                        <div
                          key={idx}
                          className="relative rounded-xl overflow-hidden border border-slate-200 aspect-4/3 bg-slate-100 group"
                        >
                          <img src={url} alt="" className="w-full h-full object-cover" />
                          {isCover && (
                            <div className="absolute top-1 left-1 bg-emerald-600 text-white text-[9px] font-black uppercase px-1.5 py-0.5 rounded shadow-xs">
                              Couv.
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </form>

          {/* FOOTER */}
          <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setShowHistory(true)}
              className="text-xs font-bold text-slate-500 hover:text-slate-800 underline transition"
            >
              Historique des versions
            </button>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold text-xs transition"
              >
                Annuler
              </button>
              <button
                type="submit"
                form="edit-property-modal-form"
                disabled={loading}
                className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-bold text-xs shadow-md shadow-rose-200 transition disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Enregistrement...</span>
                  </>
                ) : (
                  <>
                    <Save className="w-3.5 h-3.5" />
                    <span>Enregistrer</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      <ImageManagerModal
        isOpen={showPhotosManager}
        onClose={() => setShowPhotosManager(false)}
        property={{ ...property, images: currentImages }}
        isRental={isRental}
        onImagesUpdated={(newImages) => {
          setCurrentImages(newImages);
          if (onUpdated) onUpdated({ ...property, images: newImages });
        }}
      />

      <VersionHistoryModal
        isOpen={showHistory}
        onClose={() => setShowHistory(false)}
        title={`Historique de : ${property.title}`}
        historyEndpoint={`/properties/${property.entity_id || property.id}/history`}
      />
    </>
  );
}