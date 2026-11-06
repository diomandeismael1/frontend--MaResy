import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  ArrowLeft,
  Save,
  Building,
  MapPin,
  Maximize2,
  Coins,
  Camera,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Eye,
  History,
  ShieldCheck,
  Home,
  FileText,
  Zap,
  Layers,
  ExternalLink,
  ChevronRight,
  Check,
  Loader2,
  Compass,
  DollarSign,
  BedDouble,
  ShowerHead,
  Users,
  Warehouse,
  Calendar,
  Image as ImageIcon,
  Video,
  Clapperboard,
  Trash2,
  UploadCloud,
  Play,
  X,
  AlertTriangle,
} from 'lucide-react';

import api from '../services/api';
import { updateProperty } from '../features/properties/myPropertiesSlice';
import LocationPicker from '../components/property/LocationPicker';
import ImageManagerModal from '../components/common/ImageManagerModal';
import VersionHistoryModal from '../components/common/VersionHistoryModal';
import {
  normalizeListingType,
  getListingBadge,
  getPropertyCoverImage,
  formatImageUrl,
} from '../utils/propertyHelpers';

// Liste des grandes villes de Côte d'Ivoire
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

// Types de titres fonciers fréquents en Côte d'Ivoire
const TITLE_DEEDS = [
  { id: 'ACD', label: 'ACD (Arrêté de Concession Définitive)' },
  { id: 'Titre Foncier', label: 'Titre Foncier (TF)' },
  { id: 'CMP', label: 'Certificat de Mutation Propriété' },
  { id: 'Extrait Topo', label: 'Extrait Topographique Visé' },
  { id: 'Approbation', label: 'Arrêté d’Approbation Ministérielle' },
  { id: 'Attestation Villageoise', label: 'Attestation Villageoise / Coutumière' },
];

export default function EditPropertyPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { user } = useSelector((state) => state.auth);

  // État du bien et chargement
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [fetchError, setFetchError] = useState('');
  const [saveError, setSaveError] = useState('');
  const [saveSuccess, setSaveSuccess] = useState('');

  // Onglet actif : 'general', 'location', 'specs', 'financials', 'photos'
  const [activeTab, setActiveTab] = useState('general');

  // Modales
  const [showHistory, setShowHistory] = useState(false);
  const [showPhotosManager, setShowPhotosManager] = useState(false);

  // Suivi des modifications
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // Formulaire d'édition
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    listing_type: 'residence',
    is_available: true,
    status: 'published',

    // Localisation
    country: "Côte d'Ivoire",
    city: 'Abidjan',
    locality: '',
    quarter: '',
    address: '',
    latitude: 5.359952,
    longitude: -4.008256,

    // Financier
    price: '',
    price_per_night: '',
    monthly_rent: '',
    rent_period: 'monthly',
    caution_months: '',
    advance_months: '',
    agency_fee: '',
    staggered_payment: false,

    // Caractéristiques physiques
    surface_area: '',
    land_surface_area: '',
    num_rooms: 1,
    bedrooms: 1,
    bathrooms: 1,
    max_guests: 1,
    has_garage: false,
    year_built: '',
    property_condition: '',

    // Terrains & Titres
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
  const [videoUrl, setVideoUrl] = useState('');
  const [videoThumbnail, setVideoThumbnail] = useState('');
  const [videoFile, setVideoFile] = useState(null);
  const [videoPreview, setVideoPreview] = useState('');
  const [videoUploading, setVideoUploading] = useState(false);
  const [videoProgress, setVideoProgress] = useState(0);
  const [videoError, setVideoError] = useState('');
  const [videoSuccess, setVideoSuccess] = useState('');

  // Chargement du bien depuis l'API
  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    setFetchError('');

    api.get(`/properties/${id}`)
      .then((res) => {
        if (!isMounted) return;
        const data = res.data;
        setProperty(data);

        const initialPrice = data.price ?? data.price_per_night ?? data.monthly_rent ?? '';
        const normType = normalizeListingType(data);

        setFormData({
          title: data.title || '',
          description: data.description || '',
          listing_type: normType,
          is_available: data.is_available !== undefined ? Boolean(data.is_available) : true,
          status: data.status || 'published',

          country: data.country || "Côte d'Ivoire",
          city: data.city || 'Abidjan',
          locality: data.locality || '',
          quarter: data.quarter || '',
          address: data.address || '',
          latitude: data.latitude !== null && data.latitude !== undefined ? Number(data.latitude) : 5.359952,
          longitude: data.longitude !== null && data.longitude !== undefined ? Number(data.longitude) : -4.008256,

          price: initialPrice,
          price_per_night: data.price_per_night || '',
          monthly_rent: data.monthly_rent || '',
          rent_period: data.rent_period || 'monthly',
          caution_months: data.caution_months ?? '',
          advance_months: data.advance_months ?? '',
          agency_fee: data.agency_fee ?? '',
          staggered_payment: Boolean(data.staggered_payment),

          surface_area: data.surface_area ?? data.land_surface_area ?? '',
          land_surface_area: data.land_surface_area ?? '',
          num_rooms: data.num_rooms || data.rooms || 1,
          bedrooms: data.bedrooms || data.num_rooms || 1,
          bathrooms: data.bathrooms || 1,
          max_guests: data.max_guests || 1,
          has_garage: Boolean(data.has_garage),
          year_built: data.year_built ?? '',
          property_condition: data.property_condition || '',

          title_deed_type: data.title_deed_type || '',
          topography: data.topography || 'plat',
          land_usage: data.land_usage || '',
          lease_duration: data.lease_duration || '',
          is_serviced: Boolean(data.is_serviced),
          serviced_water: Boolean(data.serviced_water),
          serviced_electricity: Boolean(data.serviced_electricity),
          serviced_access_road: Boolean(data.serviced_access_road),
        });

        setCurrentImages(Array.isArray(data.images) ? data.images : []);
        setVideoUrl(data.video_url || '');
        setVideoThumbnail(data.video_thumbnail || '');
      })
      .catch((err) => {
        if (!isMounted) return;
        setFetchError(err.response?.data?.error || "Impossible de charger les données du bien.");
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [id]);

  // Gestion de la sélection d'un fichier vidéo
  const handleVideoFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Limite 30 Mo
    if (file.size > 30 * 1024 * 1024) {
      setVideoError("La vidéo dépasse la taille maximale autorisée de 30 Mo.");
      return;
    }

    setVideoError('');
    setVideoSuccess('');
    setVideoFile(file);
    setVideoPreview(URL.createObjectURL(file));
  };

  // Téléversement vidéo vers Cloudinary / Backend
  const handleUploadVideo = async () => {
    if (!videoFile) return;
    setVideoUploading(true);
    setVideoProgress(0);
    setVideoError('');
    setVideoSuccess('');

    try {
      const uploadData = new FormData();
      uploadData.append('video', videoFile);

      const res = await api.post(`/properties/${id}/video`, uploadData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (progressEvent) => {
          if (progressEvent.total) {
            const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            setVideoProgress(percent);
          }
        },
      });

      const updatedUrl = res.data?.video_url || '';
      const updatedThumb = res.data?.video_thumbnail || '';
      setVideoUrl(updatedUrl);
      setVideoThumbnail(updatedThumb);
      setVideoFile(null);
      setVideoPreview('');
      setVideoSuccess("Visite vidéo enregistrée avec succès ! Elle est désormais visible dans le flux des Réels IMOYA.");
    } catch (err) {
      setVideoError(err.response?.data?.error || "Erreur lors du téléversement de la vidéo.");
    } finally {
      setVideoUploading(false);
    }
  };

  // Suppression de la vidéo existante
  const handleDeleteVideo = async () => {
    if (!window.confirm("Êtes-vous sûr de vouloir retirer la vidéo de visite de cette annonce ?")) return;
    setVideoUploading(true);
    setVideoError('');
    setVideoSuccess('');

    try {
      await api.delete(`/properties/${id}/video`);
      setVideoUrl('');
      setVideoThumbnail('');
      setVideoFile(null);
      setVideoPreview('');
      setVideoSuccess("La vidéo a été supprimée avec succès.");
    } catch (err) {
      setVideoError(err.response?.data?.error || "Erreur lors de la suppression de la vidéo.");
    } finally {
      setVideoUploading(false);
    }
  };

  const listingType = formData.listing_type || 'residence';
  const isLand = listingType === 'sale_land' || listingType === 'rent_land';
  const isRental = listingType === 'rental' || listingType === 'rent_land';
  const isSale = listingType === 'sale_house' || listingType === 'sale_land';
  const badge = getListingBadge(listingType);

  // Gestion des changements de champs
  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    setHasUnsavedChanges(true);
  };

  // Mise à jour de la position sur la carte
  const handleLocationChange = (coords) => {
    if (coords && coords.lat && coords.lng) {
      setFormData((prev) => ({
        ...prev,
        latitude: coords.lat,
        longitude: coords.lng,
      }));
      setHasUnsavedChanges(true);
    }
  };

  // Gestion du titre de propriété multiple / sélection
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
    setHasUnsavedChanges(true);
  };

  // Libellé de prix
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
        return 'Prix principal (FCFA) *';
    }
  };

  // Enregistrement
  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    setSaveError('');
    setSaveSuccess('');
    setSaving(true);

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
        setSaveSuccess('Annonce mise à jour avec succès ! Une nouvelle version est active.');
        setProperty(resultAction.payload);
        setHasUnsavedChanges(false);

        // Faire disparaître le message après 4s
        setTimeout(() => {
          setSaveSuccess('');
        }, 4000);
      } else {
        setSaveError(resultAction.payload || 'Une erreur est survenue lors de la mise à jour.');
      }
    } catch (err) {
      setSaveError(err.response?.data?.error || 'Erreur inattendue.');
    } finally {
      setSaving(false);
    }
  };

  // Écran de chargement
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-4 border-rose-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <h2 className="text-xl font-bold text-slate-800">Chargement de l'annonce...</h2>
          <p className="text-sm text-slate-500">Veuillez patienter pendant la récupération des détails.</p>
        </div>
      </div>
    );
  }

  // Écran d'erreur de récupération
  if (fetchError || !property) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xl max-w-md text-center space-y-5">
          <div className="w-16 h-16 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center mx-auto">
            <AlertTriangle className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-black text-slate-800">Bien introuvable</h2>
          <p className="text-slate-600 text-sm">{fetchError || "Le bien demandé n'existe pas ou vous n'avez pas l'autorisation d'y accéder."}</p>
          <div className="flex gap-3 justify-center pt-2">
            <Link
              to="/myprops"
              className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm transition"
            >
              Mes annonces
            </Link>
            <Link
              to="/"
              className="px-5 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-bold text-sm transition"
            >
              Accueil
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: 'general', label: 'Général', icon: Building, desc: 'Titre, description & statut' },
    { id: 'location', label: 'Localisation', icon: MapPin, desc: 'Adresse & Carte GPS' },
    { id: 'specs', label: 'Caractéristiques', icon: Maximize2, desc: isLand ? 'Topographie, surface & viabilisation' : 'Pièces, sanitaires & surface' },
    { id: 'financials', label: 'Tarifs & Conditions', icon: Coins, desc: isRental ? 'Loyer, caution & avance' : 'Prix de vente / par nuitée' },
    { id: 'photos', label: 'Photos', icon: Camera, desc: `${currentImages.length} photo(s) active(s)` },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-50 text-slate-800 pb-28">
      {/* HEADER DE NAVIGATION STICKY */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition active:scale-95"
              title="Retour"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <span className={`text-[11px] font-black uppercase px-2.5 py-0.5 rounded-md ${badge.badgeClass}`}>
                  {badge.label}
                </span>
                <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md font-semibold">
                  Version v{property.version || 1}
                </span>
                {hasUnsavedChanges && (
                  <span className="hidden sm:inline-flex items-center gap-1 text-[11px] text-amber-600 font-bold bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200 animate-pulse">
                    ● Non enregistré
                  </span>
                )}
              </div>
              <h1 className="text-base sm:text-lg font-extrabold text-slate-900 truncate max-w-xs sm:max-w-md md:max-w-xl">
                {formData.title || 'Modifier la propriété'}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowHistory(true)}
              className="hidden md:flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition"
              title="Voir l'historique des versions"
            >
              <History className="w-4 h-4" />
              <span>Historique</span>
            </button>

            <Link
              to={`/properties/${property.entity_id || property.id}`}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition"
              title="Aperçu public de l'annonce"
            >
              <Eye className="w-4 h-4" />
              <span className="hidden sm:inline">Aperçu public</span>
            </Link>

            <button
              type="button"
              onClick={handleSubmit}
              disabled={saving}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-600 active:scale-95 text-white font-bold text-xs sm:text-sm shadow-md shadow-rose-200 transition disabled:opacity-50"
            >
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Enregistrement...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Enregistrer</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* BANNIÈRE DE FEEDBACK (SUCCESS OU ERREUR) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
        {saveError && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm font-semibold flex items-center justify-between gap-3 shadow-xs animate-fadeIn">
            <div className="flex items-center gap-2.5">
              <AlertCircle className="w-5 h-5 text-rose-500 shrink-0" />
              <span>{saveError}</span>
            </div>
            <button
              type="button"
              onClick={() => setSaveError('')}
              className="text-rose-500 hover:text-rose-700 font-bold"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {saveSuccess && (
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-semibold flex items-center justify-between gap-3 shadow-xs animate-fadeIn">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>{saveSuccess}</span>
            </div>
            <button
              type="button"
              onClick={() => setSaveSuccess('')}
              className="text-emerald-600 hover:text-emerald-800 font-bold"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* CONTENU PRINCIPAL */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {/* BARRE D'ONGLETS STYLÉE */}
        <div className="bg-white p-2 rounded-2xl border border-slate-200 shadow-xs mb-8 flex overflow-x-auto scrollbar-none gap-2">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition text-left shrink-0 sm:flex-1 ${
                  isActive
                    ? 'bg-rose-50 text-rose-600 border border-rose-200 font-bold shadow-xs'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 font-semibold'
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                    isActive ? 'bg-rose-500 text-white shadow-xs' : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div className="hidden sm:block min-w-0">
                  <div className="text-xs uppercase tracking-wider font-extrabold">{tab.label}</div>
                  <div className="text-[11px] text-slate-400 font-normal truncate">{tab.desc}</div>
                </div>
                <span className="sm:hidden text-xs font-bold">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* FORMULAIRE DE MODIFICATION */}
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* ═══════════ ONGLET 1 : GÉNÉRAL ═══════════ */}
          {activeTab === 'general' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-6">
                <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-6">
                  <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <Building className="w-5 h-5 text-rose-500" />
                    <span>Détails principaux de l'annonce</span>
                  </h3>

                  {/* TITRE */}
                  <div>
                    <div className="flex justify-between items-center mb-1.5">
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                        Titre de l'annonce *
                      </label>
                      <span className="text-[11px] text-slate-400 font-medium">
                        {formData.title.length}/100 caractères
                      </span>
                    </div>
                    <input
                      type="text"
                      name="title"
                      value={formData.title}
                      onChange={handleInputChange}
                      required
                      maxLength={100}
                      placeholder="Ex: Villa contemporaine avec piscine et grand jardin - Cocody Riviera"
                      className="w-full px-4 py-3 rounded-2xl border border-slate-200 focus:border-rose-500 focus:ring-2 focus:ring-rose-200 outline-none text-sm font-semibold transition"
                    />
                  </div>

                  {/* DESCRIPTION */}
                  <div>
                    <div className="flex justify-between items-center mb-1.5">
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                        Description complète *
                      </label>
                      <span className="text-[11px] text-slate-400 font-medium">
                        {formData.description.length} caractères
                      </span>
                    </div>
                    <textarea
                      name="description"
                      rows={6}
                      value={formData.description}
                      onChange={handleInputChange}
                      required
                      placeholder="Décrivez en détail les atouts du bien, son environnement, les commodités à proximité (écoles, commerces, transports) et les modalités d'accès..."
                      className="w-full px-4 py-3 rounded-2xl border border-slate-200 focus:border-rose-500 focus:ring-2 focus:ring-rose-200 outline-none text-sm transition leading-relaxed resize-y"
                    />
                  </div>
                </div>

                {/* VISIBILITÉ & STATUT */}
                <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-6">
                  <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-rose-500" />
                    <span>Disponibilité & Statut sur le marché</span>
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {/* Switch Disponibilité */}
                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-4">
                      <div>
                        <div className="font-bold text-sm text-slate-800">Disponibilité immédiate</div>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {formData.is_available
                            ? 'Le bien accepte les réservations ou visites'
                            : 'Le bien est temporairement indisponible'}
                        </p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer shrink-0">
                        <input
                          type="checkbox"
                          name="is_available"
                          checked={formData.is_available}
                          onChange={handleInputChange}
                          className="sr-only peer"
                        />
                        <div className="w-12 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
                      </label>
                    </div>

                    {/* Sélecteur de statut */}
                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                        Statut de l'annonce
                      </label>
                      <select
                        name="status"
                        value={formData.status}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white font-bold text-sm text-slate-800 focus:border-rose-500 focus:ring-2 focus:ring-rose-200 outline-none transition"
                      >
                        <option value="published">Publiée (Active sur le marché)</option>
                        <option value="sold">Marquée comme Vendue</option>
                        <option value="rented">Marquée comme Louée</option>
                        <option value="archived">Archivée (Masquée du catalogue)</option>
                        <option value="draft">Brouillon</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              {/* COLONNE LATÉRALE D'INFOS / APERÇU */}
              <div className="space-y-6">
                <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Aperçu de la fiche
                  </h4>

                  <div className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 relative h-48">
                    <img
                      src={getPropertyCoverImage({ ...property, images: currentImages, listing_type: listingType })}
                      alt={formData.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-3 left-3">
                      <span className={`text-[11px] font-black uppercase px-2.5 py-1 rounded-lg ${badge.badgeClass} shadow-xs`}>
                        {badge.label}
                      </span>
                    </div>
                    <div className="absolute bottom-3 right-3 bg-slate-900/80 backdrop-blur-md text-white text-xs font-bold px-2.5 py-1 rounded-lg">
                      {currentImages.length} photo(s)
                    </div>
                  </div>

                  <div>
                    <h5 className="font-extrabold text-slate-900 text-sm line-clamp-2">
                      {formData.title || 'Sans titre'}
                    </h5>
                    <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-rose-500" />
                      <span>{formData.city}</span>
                      {formData.quarter && <span>• {formData.quarter}</span>}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-slate-500 font-medium">Prix affiché</span>
                    <span className="font-extrabold text-rose-600 text-sm">
                      {formData.price ? `${Number(formData.price).toLocaleString('fr-FR')} FCFA` : 'N/C'}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowPhotosManager(true)}
                    className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition flex items-center justify-center gap-1.5"
                  >
                    <Camera className="w-3.5 h-3.5" />
                    <span>Gérer les photos ({currentImages.length})</span>
                  </button>
                </div>

                <div className="bg-rose-50 p-5 rounded-3xl border border-rose-100 text-rose-900 text-xs space-y-2">
                  <div className="font-bold flex items-center gap-1.5 text-rose-700">
                    <ShieldCheck className="w-4 h-4" />
                    <span>Système de Versionnage Actif</span>
                  </div>
                  <p className="leading-relaxed text-rose-800">
                    Chaque mise à jour crée une nouvelle version sécurisée de l'annonce. Les 2 dernières versions sont conservées pour restauration ou audit.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* ═══════════ ONGLET 2 : LOCALISATION & CARTE ═══════════ */}
          {activeTab === 'location' && (
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-rose-500" />
                    <span>Emplacement & Positionnement GPS</span>
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Renseignez les informations géographiques et ajustez l'épingle sur la carte interactive.
                  </p>
                </div>
                <div className="text-xs bg-slate-100 text-slate-600 px-3 py-1.5 rounded-xl font-mono font-bold self-start sm:self-auto">
                  GPS : {Number(formData.latitude).toFixed(5)}, {Number(formData.longitude).toFixed(5)}
                </div>
              </div>

              {/* CHAMPS D'ADRESSE */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Ville *
                  </label>
                  <select
                    name="city"
                    value={formData.city}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white font-semibold text-sm focus:border-rose-500 focus:ring-2 focus:ring-rose-200 outline-none transition"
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
                    onChange={handleInputChange}
                    placeholder="Ex: Cocody, Riviera Palmeraie, Marcory..."
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-rose-500 focus:ring-2 focus:ring-rose-200 outline-none text-sm transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Zone / Localité / Sous-quartier
                  </label>
                  <input
                    type="text"
                    name="locality"
                    value={formData.locality}
                    onChange={handleInputChange}
                    placeholder="Ex: Zone 4, Nouveau Goudron, Cité Feh Kessé..."
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-rose-500 focus:ring-2 focus:ring-rose-200 outline-none text-sm transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Adresse précise ou point de repère
                </label>
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  placeholder="Ex: Près de la Pharmacie Sainte Thérèse, Rue B22"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-rose-500 focus:ring-2 focus:ring-rose-200 outline-none text-sm transition"
                />
              </div>

              {/* CARTE INTERACTIVE LEAFLET */}
              <div className="space-y-2 pt-2">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Positionner le bien sur la carte *
                  </label>
                  <span className="text-[11px] text-slate-400">
                    Cliquez sur la carte ou déplacez l'épingle pour affiner les coordonnées
                  </span>
                </div>
                <div className="w-full">
                  <LocationPicker
                    initialPosition={{ lat: formData.latitude, lng: formData.longitude }}
                    onChange={handleLocationChange}
                    mapHeight="420px"
                  />
                </div>
              </div>
            </div>
          )}

          {/* ═══════════ ONGLET 3 : CARACTÉRISTIQUES ═══════════ */}
          {activeTab === 'specs' && (
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-8">
              <div>
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <Maximize2 className="w-5 h-5 text-rose-500" />
                  <span>Caractéristiques architecturales & techniques</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Les critères varient dynamiquement selon la catégorie du bien ({badge.label}).
                </p>
              </div>

              {/* SI C'EST UN TERRAIN (VENTE OU LOCATION) */}
              {isLand ? (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                        Superficie du terrain (m²) *
                      </label>
                      <input
                        type="number"
                        name="surface_area"
                        value={formData.surface_area}
                        onChange={handleInputChange}
                        required
                        min="1"
                        placeholder="Ex: 500"
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-rose-500 focus:ring-2 focus:ring-rose-200 outline-none text-sm transition font-semibold"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                        Topographie du sol
                      </label>
                      <select
                        name="topography"
                        value={formData.topography}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white font-semibold text-sm focus:border-rose-500 focus:ring-2 focus:ring-rose-200 outline-none transition"
                      >
                        <option value="plat">Plat (Idéal construction)</option>
                        <option value="en pente">Légère pente</option>
                        <option value="vallonné">Vallonné</option>
                        <option value="bas-fond">Bas-fond / Marécageux</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                        Usage prévu du terrain
                      </label>
                      <input
                        type="text"
                        name="land_usage"
                        value={formData.land_usage}
                        onChange={handleInputChange}
                        placeholder="Ex: Résidentiel, Commercial, Agricole..."
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-rose-500 focus:ring-2 focus:ring-rose-200 outline-none text-sm transition"
                      />
                    </div>
                  </div>

                  {listingType === 'rent_land' && (
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                        Durée de bail envisagée
                      </label>
                      <input
                        type="text"
                        name="lease_duration"
                        value={formData.lease_duration}
                        onChange={handleInputChange}
                        placeholder="Ex: Bail emphytéotique 30 ans, Bail 1 an renouvelable..."
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-rose-500 focus:ring-2 focus:ring-rose-200 outline-none text-sm transition"
                      />
                    </div>
                  )}

                  {/* VIABILISATION */}
                  <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                    <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 flex items-center gap-2">
                      <Zap className="w-4 h-4 text-emerald-600" />
                      <span>Viabilisation & Raccordements du terrain</span>
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <label className="flex items-center gap-2.5 p-3 rounded-xl bg-white border border-slate-200 cursor-pointer hover:border-slate-300 transition">
                        <input
                          type="checkbox"
                          name="serviced_water"
                          checked={formData.serviced_water}
                          onChange={handleInputChange}
                          className="w-4 h-4 text-rose-600 rounded border-slate-300 focus:ring-rose-500"
                        />
                        <span className="text-xs font-bold text-slate-800">Eau courante disponible</span>
                      </label>

                      <label className="flex items-center gap-2.5 p-3 rounded-xl bg-white border border-slate-200 cursor-pointer hover:border-slate-300 transition">
                        <input
                          type="checkbox"
                          name="serviced_electricity"
                          checked={formData.serviced_electricity}
                          onChange={handleInputChange}
                          className="w-4 h-4 text-rose-600 rounded border-slate-300 focus:ring-rose-500"
                        />
                        <span className="text-xs font-bold text-slate-800">Électricité (CIE) accessible</span>
                      </label>

                      <label className="flex items-center gap-2.5 p-3 rounded-xl bg-white border border-slate-200 cursor-pointer hover:border-slate-300 transition">
                        <input
                          type="checkbox"
                          name="serviced_access_road"
                          checked={formData.serviced_access_road}
                          onChange={handleInputChange}
                          className="w-4 h-4 text-rose-600 rounded border-slate-300 focus:ring-rose-500"
                        />
                        <span className="text-xs font-bold text-slate-800">Voie d'accès bitumée / carrossable</span>
                      </label>
                    </div>
                  </div>

                  {/* TITRE FONCIER */}
                  <div className="space-y-3">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                      Documents juridiques & Titres de propriété *
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                      {TITLE_DEEDS.map((deed) => {
                        const isSelected = formData.title_deed_type && formData.title_deed_type.includes(deed.id);
                        return (
                          <button
                            key={deed.id}
                            type="button"
                            onClick={() => handleToggleDeed(deed.id)}
                            className={`p-3 rounded-xl border text-left text-xs font-bold transition flex items-center justify-between ${
                              isSelected
                                ? 'bg-rose-50 border-rose-300 text-rose-700 shadow-xs'
                                : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                            }`}
                          >
                            <span>{deed.label}</span>
                            {isSelected && <Check className="w-4 h-4 text-rose-600 shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              ) : (
                /* POUR LES LOGEMENTS BÂTIS (RÉSIDENCE, LOCATION, VENTE MAISON) */
                <div className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                        <Maximize2 className="w-3.5 h-3.5 text-slate-400" />
                        <span>Surface habitable (m²)</span>
                      </label>
                      <input
                        type="number"
                        name="surface_area"
                        value={formData.surface_area}
                        onChange={handleInputChange}
                        min="0"
                        placeholder="Ex: 120"
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-rose-500 focus:ring-2 focus:ring-rose-200 outline-none text-sm transition font-semibold"
                      />
                    </div>

                    {listingType === 'sale_house' && (
                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                          Superficie du terrain (m²)
                        </label>
                        <input
                          type="number"
                          name="land_surface_area"
                          value={formData.land_surface_area}
                          onChange={handleInputChange}
                          min="0"
                          placeholder="Ex: 350"
                          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-rose-500 focus:ring-2 focus:ring-rose-200 outline-none text-sm transition"
                        />
                      </div>
                    )}

                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                        <BedDouble className="w-3.5 h-3.5 text-slate-400" />
                        <span>Nombre de pièces *</span>
                      </label>
                      <input
                        type="number"
                        name="num_rooms"
                        value={formData.num_rooms}
                        onChange={handleInputChange}
                        required
                        min="1"
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-rose-500 focus:ring-2 focus:ring-rose-200 outline-none text-sm transition font-semibold"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                        <ShowerHead className="w-3.5 h-3.5 text-slate-400" />
                        <span>Salles d'eau / SdB *</span>
                      </label>
                      <input
                        type="number"
                        name="bathrooms"
                        value={formData.bathrooms}
                        onChange={handleInputChange}
                        required
                        min="1"
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-rose-500 focus:ring-2 focus:ring-rose-200 outline-none text-sm transition font-semibold"
                      />
                    </div>

                    {listingType === 'residence' && (
                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5 text-slate-400" />
                          <span>Capacité d'accueil (pers.) *</span>
                        </label>
                        <input
                          type="number"
                          name="max_guests"
                          value={formData.max_guests}
                          onChange={handleInputChange}
                          required
                          min="1"
                          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-rose-500 focus:ring-2 focus:ring-rose-200 outline-none text-sm transition font-semibold"
                        />
                      </div>
                    )}
                  </div>

                  {/* CARACTÉRISTIQUES SUPPLÉMENTAIRES (VENTE MAISON & STANDING) */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                        État général du bien
                      </label>
                      <select
                        name="property_condition"
                        value={formData.property_condition}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white font-semibold text-sm focus:border-rose-500 focus:ring-2 focus:ring-rose-200 outline-none transition"
                      >
                        <option value="">Non spécifié</option>
                        <option value="Neuf">Neuf / Jamais habité</option>
                        <option value="Très bon état">Très bon état</option>
                        <option value="Rénové">Entièrement rénové</option>
                        <option value="En construction">En cours de construction (VEFA)</option>
                        <option value="À rafraîchir">À rafraîchir</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                        Année de construction
                      </label>
                      <input
                        type="number"
                        name="year_built"
                        value={formData.year_built}
                        onChange={handleInputChange}
                        placeholder="Ex: 2022"
                        min="1900"
                        max="2030"
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-rose-500 focus:ring-2 focus:ring-rose-200 outline-none text-sm transition"
                      />
                    </div>

                    <div className="flex flex-col justify-end">
                      <label className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer hover:border-slate-300 transition h-[45px]">
                        <input
                          type="checkbox"
                          name="has_garage"
                          checked={formData.has_garage}
                          onChange={handleInputChange}
                          className="w-4 h-4 text-rose-600 rounded border-slate-300 focus:ring-rose-500"
                        />
                        <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                          <Warehouse className="w-3.5 h-3.5 text-slate-500" />
                          <span>Garage / Parking privatif</span>
                        </span>
                      </label>
                    </div>
                  </div>

                  {/* DOCUMENTS POUR VENTE MAISON */}
                  {listingType === 'sale_house' && (
                    <div className="space-y-3 pt-2">
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                        Documents de propriété / Titre foncier
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                        {TITLE_DEEDS.map((deed) => {
                          const isSelected = formData.title_deed_type && formData.title_deed_type.includes(deed.id);
                          return (
                            <button
                              key={deed.id}
                              type="button"
                              onClick={() => handleToggleDeed(deed.id)}
                              className={`p-3 rounded-xl border text-left text-xs font-bold transition flex items-center justify-between ${
                                isSelected
                                  ? 'bg-rose-50 border-rose-300 text-rose-700 shadow-xs'
                                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                              }`}
                            >
                              <span>{deed.label}</span>
                              {isSelected && <Check className="w-4 h-4 text-rose-600 shrink-0" />}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* ═══════════ ONGLET 4 : TARIFS & CONDITIONS ═══════════ */}
          {activeTab === 'financials' && (
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-6">
              <div>
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <Coins className="w-5 h-5 text-rose-500" />
                  <span>Tarifs & Conditions Financières</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Précisez le montant en Francs CFA (FCFA) et les éventuelles avances ou garanties requises.
                </p>
              </div>

              {/* PRIX PRINCIPAL */}
              <div className="p-5 rounded-2xl bg-gradient-to-r from-rose-50 via-pink-50 to-amber-50 border border-rose-100 space-y-3">
                <label className="block text-xs font-extrabold text-slate-800 uppercase tracking-wider">
                  {getPriceLabel()}
                </label>
                <div className="relative max-w-md">
                  <input
                    type="number"
                    name="price"
                    value={formData.price}
                    onChange={handleInputChange}
                    required
                    min="0"
                    placeholder="Ex: 50000"
                    className="w-full pl-4 pr-16 py-3.5 rounded-2xl border-2 border-rose-200 focus:border-rose-500 focus:ring-2 focus:ring-rose-200 outline-none text-lg font-black text-slate-900 bg-white transition"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-black text-rose-600 bg-rose-100 px-2 py-1 rounded-md">
                    FCFA
                  </span>
                </div>
                {formData.price && (
                  <p className="text-xs font-semibold text-rose-700">
                    Montant formaté : {Number(formData.price).toLocaleString('fr-FR')} FCFA
                  </p>
                )}
              </div>

              {/* MODALITÉS SPÉCIFIQUES LOCATIONS LONGUE DURÉE */}
              {isRental && (
                <div className="space-y-4 pt-2">
                  <h4 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
                    Conditions d'entrée dans les lieux
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                        Mois de caution
                      </label>
                      <input
                        type="number"
                        name="caution_months"
                        value={formData.caution_months}
                        onChange={handleInputChange}
                        placeholder="Ex: 2"
                        min="0"
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-rose-500 focus:ring-2 focus:ring-rose-200 outline-none text-sm transition font-semibold"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                        Mois d'avance de loyer
                      </label>
                      <input
                        type="number"
                        name="advance_months"
                        value={formData.advance_months}
                        onChange={handleInputChange}
                        placeholder="Ex: 2"
                        min="0"
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-rose-500 focus:ring-2 focus:ring-rose-200 outline-none text-sm transition font-semibold"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                        Honoraires d'agence (FCFA)
                      </label>
                      <input
                        type="number"
                        name="agency_fee"
                        value={formData.agency_fee}
                        onChange={handleInputChange}
                        placeholder="Ex: 50000"
                        min="0"
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-rose-500 focus:ring-2 focus:ring-rose-200 outline-none text-sm transition"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* PAIEMENT ÉCHELONNÉ (VENTE) */}
              {isSale && (
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-4">
                  <div>
                    <div className="font-bold text-sm text-slate-800">Facilité de paiement échelonné</div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Acceptez-vous un règlement en plusieurs tranches selon les jalons notariés ?
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer shrink-0">
                    <input
                      type="checkbox"
                      name="staggered_payment"
                      checked={formData.staggered_payment}
                      onChange={handleInputChange}
                      className="sr-only peer"
                    />
                    <div className="w-12 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
                  </label>
                </div>
              )}
            </div>
          )}

          {/* ═══════════ ONGLET 5 : PHOTOS & GALERIE ═══════════ */}
          {activeTab === 'photos' && (
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <Camera className="w-5 h-5 text-rose-500" />
                    <span>Galerie de photos du bien</span>
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {currentImages.length} photo(s) actuellement active(s) sur cette annonce.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setShowPhotosManager(true)}
                  className="px-5 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-bold text-xs sm:text-sm shadow-md shadow-rose-200 transition active:scale-95 flex items-center gap-2 self-start sm:self-auto"
                >
                  <Camera className="w-4 h-4" />
                  <span>Ouvrir l'Atelier Photos</span>
                </button>
              </div>

              {currentImages.length === 0 ? (
                <div className="text-center py-12 px-4 rounded-3xl border-2 border-dashed border-slate-200 bg-slate-50/50 space-y-3">
                  <div className="w-16 h-16 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center mx-auto">
                    <Camera className="w-8 h-8" />
                  </div>
                  <h4 className="text-base font-bold text-slate-800">Aucune photo pour l'instant</h4>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto">
                    Une annonce avec des photos de haute qualité reçoit jusqu'à 5 fois plus de contacts et de réservations.
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowPhotosManager(true)}
                    className="px-5 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-bold text-xs transition inline-flex items-center gap-1.5"
                  >
                    <span>Ajouter des photos maintenant</span>
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                  {currentImages.map((img, idx) => {
                    const rawUrl = typeof img === 'string' ? img : img?.url || img?.image_url || img?.path;
                    const url = formatImageUrl(rawUrl, listingType);
                    const isCover = idx === 0 || (typeof img === 'object' && Boolean(img?.is_primary));

                    return (
                      <div
                        key={idx}
                        className="group relative rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 aspect-4/3 shadow-xs"
                      >
                        <img
                          src={url}
                          alt={`Photo ${idx + 1}`}
                          className="w-full h-full object-cover transition duration-300 group-hover:scale-105"
                        />
                        {isCover && (
                          <div className="absolute top-2 left-2 bg-emerald-600 text-white text-[10px] font-black uppercase px-2 py-0.5 rounded-md shadow-xs">
                            Couverture
                          </div>
                        )}
                        <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-2">
                          <button
                            type="button"
                            onClick={() => setShowPhotosManager(true)}
                            className="bg-white/90 hover:bg-white text-slate-800 text-xs font-bold px-3 py-1.5 rounded-xl transition shadow-xs"
                          >
                            Modifier
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* ═══════════ SECTION VIDÉO & RÉELS IMOYA ═══════════ */}
              <div className="pt-8 border-t border-slate-200 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="p-2 rounded-xl bg-[#123C32] text-[#E5C78B]">
                        <Clapperboard className="w-5 h-5" />
                      </span>
                      <div>
                        <h4 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                          <span>Visite Vidéo & Réels IMOYA</span>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-[#E5C78B]/20 text-[#123C32] border border-[#E5C78B]/40">
                            Mobile First
                          </span>
                        </h4>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Offrez aux locataires une immersion totale en vidéo courte. Votre annonce sera automatiquement mise en avant dans le flux Réels de l'application !
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Messages de statut vidéo */}
                {videoError && (
                  <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-center justify-between gap-2">
                    <span>{videoError}</span>
                    <button type="button" onClick={() => setVideoError('')} className="font-bold"><X className="w-4 h-4" /></button>
                  </div>
                )}
                {videoSuccess && (
                  <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center justify-between gap-2">
                    <span>{videoSuccess}</span>
                    <button type="button" onClick={() => setVideoSuccess('')} className="font-bold"><X className="w-4 h-4" /></button>
                  </div>
                )}

                {/* Vidéo existante enregistrée */}
                {videoUrl && !videoFile && (
                  <div className="p-5 rounded-3xl bg-slate-900 text-white space-y-4">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div className="flex items-center gap-2 text-xs font-bold text-[#E5C78B]">
                        <span className="w-2 h-2 rounded-full bg-[#E5C78B] animate-ping" />
                        <span>Vidéo active sur l'annonce et les Réels</span>
                      </div>
                      <button
                        type="button"
                        onClick={handleDeleteVideo}
                        disabled={videoUploading}
                        className="px-3.5 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/40 text-rose-300 font-bold text-xs flex items-center gap-1.5 border border-rose-500/30 transition disabled:opacity-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Supprimer la vidéo</span>
                      </button>
                    </div>

                    <div className="relative max-w-sm mx-auto aspect-9/16 sm:aspect-16/9 rounded-2xl overflow-hidden bg-black border border-white/10 shadow-2xl">
                      <video
                        src={videoUrl}
                        poster={videoThumbnail || undefined}
                        controls
                        playsInline
                        className="w-full h-full object-contain"
                      />
                    </div>
                  </div>
                )}

                {/* Aperçu du fichier vidéo local sélectionné mais pas encore téléversé */}
                {videoFile && (
                  <div className="p-5 rounded-3xl bg-slate-50 border-2 border-emerald-300 space-y-4">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div>
                        <span className="text-xs font-bold text-emerald-800">
                          Fichier sélectionné : {videoFile.name}
                        </span>
                        <p className="text-[11px] text-slate-500">
                          Taille : {(videoFile.size / (1024 * 1024)).toFixed(1)} Mo / 30 Mo max
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setVideoFile(null);
                          setVideoPreview('');
                        }}
                        disabled={videoUploading}
                        className="text-xs font-bold text-slate-500 hover:text-slate-800"
                      >
                        Annuler
                      </button>
                    </div>

                    {videoPreview && (
                      <div className="max-w-xs mx-auto aspect-9/16 rounded-2xl overflow-hidden bg-black shadow-md">
                        <video
                          src={videoPreview}
                          controls
                          playsInline
                          className="w-full h-full object-contain"
                        />
                      </div>
                    )}

                    {/* Barre de progression d'upload */}
                    {videoUploading && (
                      <div className="space-y-2 pt-2">
                        <div className="flex justify-between text-xs font-bold text-emerald-700">
                          <span>Téléversement en cours sur Cloudinary…</span>
                          <span>{videoProgress}%</span>
                        </div>
                        <div className="w-full h-3 rounded-full bg-slate-200 overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-[#123C32] to-[#E5C78B] transition-all duration-300"
                            style={{ width: `${videoProgress}%` }}
                          />
                        </div>
                      </div>
                    )}

                    <div className="flex justify-end gap-3 pt-2">
                      <button
                        type="button"
                        onClick={handleUploadVideo}
                        disabled={videoUploading}
                        className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#123C32] to-[#28665A] hover:brightness-110 text-white font-bold text-xs sm:text-sm shadow-md flex items-center gap-2 disabled:opacity-50 transition cursor-pointer"
                      >
                        {videoUploading ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin text-[#E5C78B]" />
                            <span>Téléversement…</span>
                          </>
                        ) : (
                          <>
                            <UploadCloud className="w-4 h-4 text-[#E5C78B]" />
                            <span>Confirmer & Téléverser la vidéo</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {/* Formulaire de sélection / Drag and Drop si aucune vidéo en attente */}
                {!videoFile && (
                  <div className="relative border-2 border-dashed border-slate-300 hover:border-[#123C32] bg-slate-50/60 rounded-3xl p-6 sm:p-8 text-center transition group">
                    <input
                      type="file"
                      accept="video/mp4,video/webm,video/quicktime,video/x-m4v"
                      onChange={handleVideoFileSelect}
                      disabled={videoUploading}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    />
                    <div className="space-y-2 max-w-sm mx-auto">
                      <div className="w-12 h-12 rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-slate-700 mx-auto group-hover:scale-110 group-hover:bg-[#123C32] group-hover:text-[#E5C78B] transition shadow-xs">
                        <Video className="w-6 h-6" />
                      </div>
                      <h5 className="font-bold text-sm text-slate-800">
                        {videoUrl ? 'Remplacer la vidéo existante' : 'Ajouter une courte vidéo (Réel)'}
                      </h5>
                      <p className="text-xs text-slate-500 leading-relaxed">
                        Glissez-déposez un fichier vidéo ou cliquez pour parcourir. Format vertical recommandé (durée idéale 15 à 60s, max 30 Mo).
                      </p>
                      <div className="pt-2 flex items-center justify-center gap-2 text-[10px] text-slate-400 font-medium">
                        <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200">MP4</span>
                        <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200">WebM</span>
                        <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200">MOV</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* BARRE D'ACTIONS INFERIEURE FLOTTANTE AVEC ZONE DE SÉCURITÉ */}
          <div className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-slate-200 pt-4 pb-[calc(1rem+env(safe-area-inset-bottom,0px))] px-4 sm:px-6 z-20 shadow-lg">
            <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span className="font-bold text-slate-700">Propriété :</span>
                <span className="truncate max-w-[140px] sm:max-w-xs">{formData.title || property.title}</span>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => navigate(-1)}
                  className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs sm:text-sm transition"
                >
                  Annuler
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-600 active:scale-95 text-white font-bold text-xs sm:text-sm shadow-md shadow-rose-200 transition disabled:opacity-50"
                >
                  {saving ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Enregistrement...</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      <span>Enregistrer les modifications</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </form>
      </main>

      {/* MODALE HISTORIQUE DES VERSIONS */}
      <VersionHistoryModal
        isOpen={showHistory}
        onClose={() => setShowHistory(false)}
        title={`Historique : ${property.title}`}
        historyEndpoint={`/properties/${property.entity_id || property.id}/history`}
      />

      {/* MODALE GESTIONNAIRE DE PHOTOS */}
      <ImageManagerModal
        isOpen={showPhotosManager}
        onClose={() => setShowPhotosManager(false)}
        property={{ ...property, images: currentImages }}
        isRental={isRental}
        onImagesUpdated={(newImages) => {
          setCurrentImages(newImages);
          setProperty((prev) => ({ ...prev, images: newImages }));
        }}
      />
    </div>
  );
}
