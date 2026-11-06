import React, { useState, useCallback, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Camera,
  UploadCloud,
  Trash2,
  Star,
  CheckCircle2,
  MapPin,
  Maximize2,
  Coins,
  ShieldCheck,
  Edit3,
  Loader2,
  AlertCircle,
  ArrowLeft,
  FileText,
  Video,
  Clapperboard,
  Check,
  Trees,
  DoorOpen,
  Hammer,
  Mountain,
  Building,
  Clock,
  Zap,
} from 'lucide-react';
import api from '../../../services/api';
import {
  addMyProperties,
  uploadPropertyImages,
  completeRegistration,
  goToStep,
  prevStep,
  updateFormData,
} from '../../../features/properties/myPropertiesSlice';
import UpgradeModal from '../../subscription/UpgradeModal';

export default function WizardStepPhotosReview() {
  const dispatch = useDispatch();
  const { formData, createdProperty, submitting, uploading, error } = useSelector(
    (state) => state.myProperties
  );

  const [files, setFiles] = useState(formData.photoFiles || []);
  const [previews, setPreviews] = useState([]);
  const [dragOver, setDragOver] = useState(false);
  const [localError, setLocalError] = useState(null);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [upgradeInfo, setUpgradeInfo] = useState({});
  const [isPublishing, setIsPublishing] = useState(false);
  const submittingRef = useRef(false);

  // Gestion vidéo pour le flux Réels
  const [videoFile, setVideoFile] = useState(formData.videoFile || null);
  const [videoPreview, setVideoPreview] = useState('');
  const [videoUploading, setVideoUploading] = useState(false);
  const [videoProgress, setVideoProgress] = useState(0);

  // Synchronisation aperçu vidéo
  React.useEffect(() => {
    if (videoFile instanceof File) {
      const url = URL.createObjectURL(videoFile);
      setVideoPreview(url);
      return () => URL.revokeObjectURL(url);
    } else {
      setVideoPreview('');
    }
  }, [videoFile]);

  // Synchronisation des aperçus photos
  React.useEffect(() => {
    if (files.length > 0) {
      const urls = files.map((file) =>
        file instanceof File ? URL.createObjectURL(file) : file
      );
      setPreviews(urls);
      return () => {
        urls.forEach((url) => {
          if (typeof url === 'string' && url.startsWith('blob:')) {
            URL.revokeObjectURL(url);
          }
        });
      };
    } else {
      setPreviews([]);
    }
  }, [files]);

  const handleDrop = useCallback(
    (e) => {
      e.preventDefault();
      setDragOver(false);

      const dropped = Array.from(e.dataTransfer.files).filter((file) =>
        file.type.startsWith('image/')
      );
      addFiles(dropped);
    },
    [files]
  );

  const handleFileInput = (e) => {
    if (!e.target.files) return;
    const selected = Array.from(e.target.files).filter((file) =>
      file.type.startsWith('image/')
    );
    addFiles(selected);
  };

  const addFiles = (newFiles) => {
    const combined = [...files, ...newFiles].slice(0, 8);
    setFiles(combined);
    dispatch(updateFormData({ photoFiles: combined }));
  };

  const removeFile = (index) => {
    const filtered = files.filter((_, i) => i !== index);
    setFiles(filtered);
    dispatch(updateFormData({ photoFiles: filtered }));
  };

  const setAsCover = (index) => {
    if (index === 0) return;
    const target = files[index];
    const rest = files.filter((_, i) => i !== index);
    const reordered = [target, ...rest];
    setFiles(reordered);
    dispatch(updateFormData({ photoFiles: reordered }));
  };

  // Formatage FCFA
  const formatFCFA = (val) => {
    if (!val || isNaN(val)) return '0 FCFA';
    return Number(val).toLocaleString('fr-FR') + ' FCFA';
  };

  // Libellés selon le type
  const getListingTypeLabel = (type) => {
    switch (type) {
      case 'rental':
        return 'Location Longue Durée';
      case 'sale_house':
        return 'Vente Maison / Villa';
      case 'sale_land':
        return 'Terrain en Vente';
      case 'rent_land':
        return 'Terrain en Location';
      case 'residence':
      default:
        return 'Résidence Meublée';
    }
  };

  // Soumission finale (idempotente et verrouillée contre les doubles clics)
  const handleFinalSubmit = async () => {
    if (submittingRef.current || isPublishing || submitting || uploading || videoUploading) {
      return;
    }

    submittingRef.current = true;
    setIsPublishing(true);
    setLocalError(null);

    try {
      // Préparation du payload conforme au modèle Property du backend
      const effectivePrice =
        formData.listing_type === 'residence'
          ? parseFloat(formData.price_per_night || formData.price || 0)
          : parseFloat(formData.price || 0);

      const payload = {
        listing_type: formData.listing_type || 'residence',
        title: formData.title,
        description: formData.description,
        country: formData.country || "Côte d'Ivoire",
        city: formData.city,
        locality: formData.locality,
        quarter: formData.quarter,
        address: formData.address,
        latitude: parseFloat(formData.lat),
        longitude: parseFloat(formData.lng),
        price: effectivePrice,
        price_per_night:
          formData.listing_type === 'residence' ? effectivePrice : 0,
        monthly_rent:
          formData.listing_type === 'rental' || formData.listing_type === 'rent_land'
            ? (formData.rent_period === 'yearly' ? Math.round(effectivePrice / 12) : effectivePrice)
            : (formData.monthly_rent ? parseFloat(formData.monthly_rent) : null),
        rent_period: formData.rent_period || 'monthly',
        caution_months: formData.caution_months
          ? parseInt(formData.caution_months, 10)
          : null,
        advance_months: formData.advance_months
          ? parseInt(formData.advance_months, 10)
          : null,
        agency_fee: formData.agency_fee ? parseFloat(formData.agency_fee) : null,
        agency_fees: formData.agency_fee ? parseFloat(formData.agency_fee) : null,
        surface_area: formData.surface_area
          ? parseFloat(formData.surface_area)
          : null,
        land_surface_area: formData.land_surface_area
          ? parseFloat(formData.land_surface_area)
          : null,
        num_rooms: formData.num_rooms ? parseInt(formData.num_rooms, 10) : 0,
        rooms: formData.num_rooms ? parseInt(formData.num_rooms, 10) : 0,
        bedrooms: formData.bedrooms ? parseInt(formData.bedrooms, 10) : 0,
        bathrooms: formData.bathrooms ? parseInt(formData.bathrooms, 10) : 0,
        max_guests: formData.max_guests ? parseInt(formData.max_guests, 10) : 0,
        has_garage: Boolean(formData.has_garage),
        year_built: formData.year_built ? parseInt(formData.year_built, 10) : null,
        property_condition: formData.property_condition,
        staggered_payment: Boolean(formData.staggered_payment),
        title_deed_type: Array.isArray(formData.title_deed_type)
          ? (formData.title_deed_type.length > 0 ? formData.title_deed_type.join(', ') : null)
          : (formData.title_deed_type ? String(formData.title_deed_type).trim() : null),
        topography: formData.topography,
        land_usage: formData.land_usage,
        lease_duration: formData.lease_duration,
        is_serviced: Boolean(
          formData.is_serviced ||
            formData.serviced_water ||
            formData.serviced_electricity
        ),
        serviced_water: Boolean(formData.serviced_water),
        serviced_electricity: Boolean(formData.serviced_electricity),
        serviced_access_road: Boolean(formData.serviced_access_road),
        amenities: formData.amenities || [],
      };

      // 1. Création de la propriété (ou réutilisation si déjà créée lors d'un essai précédent)
      let targetProp = createdProperty?.id ? createdProperty : null;

      if (!targetProp) {
        const createResult = await dispatch(addMyProperties(payload));

        if (!addMyProperties.fulfilled.match(createResult)) {
          const errPayload = createResult.payload;
          if (errPayload?.code === 'LIMIT_REACHED') {
            setUpgradeInfo({
              currentPlanName: errPayload.plan?.name || 'Gratuit (Free)',
              currentMaxListings: errPayload.max_active_listings || 1,
              currentActiveListings: errPayload.current_active_listings || 1,
              message: errPayload.message,
            });
            setShowUpgradeModal(true);
            return;
          }

          setLocalError(
            typeof errPayload === 'string'
              ? errPayload
              : (errPayload?.message || errPayload?.error || 'Une erreur est survenue lors de la création de la propriété.')
          );
          return;
        }

        targetProp = createResult.payload;
      }

      // 2. Téléversement des photos si présentes
      const validFiles = files.filter((f) => f instanceof File);
      if (validFiles.length > 0 && targetProp?.id) {
        const uploadRes = await dispatch(
          uploadPropertyImages({
            propertyId: targetProp.id,
            files: validFiles,
          })
        );
        if (uploadPropertyImages.rejected.match(uploadRes)) {
          console.warn('[WizardStepPhotosReview] Avertissement upload photos:', uploadRes.payload);
        }
      }

      // 2.bis Téléversement de la vidéo si présente
      if (videoFile instanceof File && targetProp?.id) {
        try {
          setVideoUploading(true);
          const videoFormData = new FormData();
          videoFormData.append('video', videoFile);
          await api.post(`/properties/${targetProp.id}/video`, videoFormData, {
            headers: { 'Content-Type': 'multipart/form-data' },
            onUploadProgress: (progressEvent) => {
              if (progressEvent.total) {
                const pct = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                setVideoProgress(pct);
              }
            },
          });
        } catch (vidErr) {
          console.warn('[WizardStepPhotosReview] Échec du téléversement vidéo:', vidErr);
        } finally {
          setVideoUploading(false);
        }
      }

      // 3. Finalisation immédiate de l'enregistrement (la propriété est déjà publiée et active en base)
      if (targetProp?.id) {
        dispatch(completeRegistration());
      }
    } finally {
      submittingRef.current = false;
      setIsPublishing(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* En-tête */}
      <div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-600 border border-rose-100 mb-3">
          Étape 5 sur 5
        </span>
        <h2 className="text-2xl sm:text-3xl font-bold text-slate-800 tracking-tight">
          Photos & Récapitulatif de validation
        </h2>
        <p className="text-slate-500 text-sm sm:text-base mt-1.5">
          Ajoutez des photos de haute qualité pour sublimer votre bien, puis vérifiez les informations avant la publication finale.
        </p>
      </div>

      {/* Erreur globale éventuelle */}
      {(error || localError) && (
        <div className="bg-rose-50 border border-rose-200 rounded-3xl p-5 text-rose-800 flex items-start gap-3.5 shadow-sm">
          <AlertCircle className="w-5 h-5 text-rose-600 mt-0.5 shrink-0" />
          <div>
            <p className="font-bold text-sm">Erreur de publication</p>
            <p className="text-xs sm:text-sm mt-0.5 text-rose-700 leading-relaxed">
              {localError || error}
            </p>
          </div>
        </div>
      )}

      {/* 1. SECTION PHOTOS */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <Camera className="w-5 h-5 text-rose-500" />
              Photos du bien ({files.length}/8)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Glissez et déposez jusqu'à 8 photos. La première photo servira de couverture principale.
            </p>
          </div>

          <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-rose-50 text-rose-600 hover:bg-rose-100 font-bold text-xs transition-colors">
            <UploadCloud className="w-4 h-4" />
            <span>Parcourir mes fichiers</span>
            <input
              type="file"
              multiple
              accept="image/png, image/jpeg, image/jpg, image/webp"
              onChange={handleFileInput}
              className="hidden"
            />
          </label>
        </div>

        {/* Zone de drop */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-3xl p-8 text-center transition-all ${
            dragOver
              ? 'border-rose-500 bg-rose-50/50 scale-[1.01]'
              : 'border-slate-300 hover:border-slate-400 bg-slate-50/50'
          }`}
        >
          <div className="w-14 h-14 rounded-2xl bg-white shadow-sm border border-slate-200 text-rose-500 flex items-center justify-center mx-auto mb-3">
            <UploadCloud className="w-7 h-7" />
          </div>
          <p className="text-sm font-bold text-slate-800">
            Déposez vos photos ici ou cliquez sur Parcourir
          </p>
          <p className="text-xs text-slate-400 mt-1">
            Formats acceptés : JPG, PNG, WEBP (Max 10 Mo par photo)
          </p>
          <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
            <Check className="w-3.5 h-3.5 text-emerald-600" />
            <span>vos photos sont allégées pour un chargement rapide</span>
          </div>
        </div>

        {/* Grille des photos sélectionnées */}
        {previews.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 pt-2">
            {previews.map((previewUrl, index) => (
              <div
                key={index}
                className="group relative rounded-2xl overflow-hidden border border-slate-200 aspect-[4/3] bg-slate-100 shadow-sm"
              >
                <img
                  src={previewUrl}
                  alt={`Photo ${index + 1}`}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />

                {/* Badge Couverture */}
                {index === 0 && (
                  <span className="absolute top-2 left-2 px-2 py-1 rounded-lg bg-rose-500 text-white text-[10px] font-bold shadow-md flex items-center gap-1">
                    <Star className="w-3 h-3 fill-white" />
                    Couverture
                  </span>
                )}

                {/* Actions overlay */}
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  {index !== 0 && (
                    <button
                      type="button"
                      onClick={() => setAsCover(index)}
                      title="Définir comme photo de couverture"
                      className="p-2 rounded-xl bg-white/90 text-slate-800 hover:bg-white text-xs font-bold transition-transform hover:scale-110"
                    >
                      <Star className="w-4 h-4 text-amber-500" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => removeFile(index)}
                    title="Supprimer cette photo"
                    className="p-2 rounded-xl bg-rose-600/90 text-white hover:bg-rose-600 text-xs font-bold transition-transform hover:scale-110"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 1.bis SECTION VISITE VIDÉO & RÉELS IMOYA */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-2xl bg-[#123C32] text-[#E5C78B]">
              <Clapperboard className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <span>Visite Vidéo & Réels IMOYA</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#E5C78B]/20 text-[#123C32] border border-[#E5C78B]/40">
                  Optionnel
                </span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Une vidéo courte (15s à 60s) propulse votre annonce dans l'onglet « Réels » de l'application mobile.
              </p>
            </div>
          </div>

          {!videoFile && (
            <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-[#123C32]/10 text-[#123C32] hover:bg-[#123C32]/20 font-bold text-xs transition-colors">
              <UploadCloud className="w-4 h-4 text-[#123C32]" />
              <span>Choisir une vidéo</span>
              <input
                type="file"
                accept="video/mp4,video/webm,video/quicktime,video/x-m4v"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  if (file.size > 30 * 1024 * 1024) {
                    setLocalError("La vidéo dépasse la taille maximale autorisée de 30 Mo.");
                    return;
                  }
                  setVideoFile(file);
                  dispatch(updateFormData({ videoFile: file }));
                }}
                className="hidden"
              />
            </label>
          )}
        </div>

        {videoFile ? (
          <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-slate-800 truncate max-w-xs">{videoFile.name}</p>
                <p className="text-[11px] text-slate-500">{(videoFile.size / (1024 * 1024)).toFixed(1)} Mo / 30 Mo</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setVideoFile(null);
                  dispatch(updateFormData({ videoFile: null }));
                }}
                className="text-xs font-bold text-rose-600 hover:text-rose-700 p-1.5 rounded-lg hover:bg-rose-50 cursor-pointer"
              >
                Supprimer
              </button>
            </div>

            {videoPreview && (
              <div className="max-w-[220px] mx-auto aspect-9/16 rounded-xl overflow-hidden bg-black shadow-md">
                <video src={videoPreview} controls playsInline className="w-full h-full object-contain" />
              </div>
            )}
          </div>
        ) : (
          <div className="border-2 border-dashed border-slate-200 rounded-2xl p-6 text-center bg-slate-50/50">
            <Video className="w-8 h-8 text-slate-400 mx-auto mb-2" />
            <p className="text-xs text-slate-600 font-medium">
              Aucune vidéo sélectionnée. Vous pourrez également en ajouter une ultérieurement depuis l'édition de votre annonce.
            </p>
            <p className="text-[10px] text-slate-400 mt-1">MP4, WebM ou MOV (max 30 Mo)</p>
          </div>
        )}
      </div>

      {/* 2. SECTION RÉCAPITULATIF COMPLET */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-6">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-xl font-bold text-slate-800">
              Récapitulatif de l’annonce
            </h3>
            <p className="text-xs text-slate-500">
              Vérifiez soigneusement les détails avant publication.
            </p>
          </div>
          <span className="px-3.5 py-1.5 rounded-full text-xs font-extrabold uppercase tracking-wider bg-rose-100 text-rose-700 border border-rose-200">
            {getListingTypeLabel(formData.listing_type)}
          </span>
        </div>

        {/* Détails Carte Résumé */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
          {/* Bloc 1 : Général & Lieu */}
          <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Informations & Lieu
              </span>
              <button
                type="button"
                onClick={() => dispatch(goToStep(2))}
                className="text-xs text-rose-600 hover:text-rose-700 font-bold flex items-center gap-1"
              >
                <Edit3 className="w-3 h-3" /> Modifier
              </button>
            </div>

            <p className="font-bold text-base text-slate-800">{formData.title}</p>
            <p className="text-xs text-slate-600 line-clamp-3">
              {formData.description}
            </p>

            <div className="pt-2 border-t border-slate-200 flex items-center gap-2 text-xs text-slate-600 font-medium">
              <MapPin className="w-4 h-4 text-rose-500 shrink-0" />
              <span>
                {formData.city}
                {formData.locality ? `, ${formData.locality}` : ''}
                {formData.quarter ? ` (${formData.quarter})` : ''}
              </span>
            </div>
          </div>

          {/* Bloc 2 : Prix & Modalités */}
          <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Tarification & Conditions
              </span>
              <button
                type="button"
                onClick={() => dispatch(goToStep(4))}
                className="text-xs text-rose-600 hover:text-rose-700 font-bold flex items-center gap-1"
              >
                <Edit3 className="w-3 h-3" /> Modifier
              </button>
            </div>

            <div>
              <p className="text-xs text-slate-400">Montant principal</p>
              <p className="text-2xl font-black text-rose-600 mt-0.5">
                {formData.listing_type === 'residence'
                  ? `${formatFCFA(formData.price_per_night || formData.price)} / nuit`
                  : formData.listing_type === 'rental'
                  ? `${formatFCFA(formData.price || formData.monthly_rent)} / mois`
                  : formData.listing_type === 'rent_land'
                  ? `${formatFCFA(formData.price || formData.monthly_rent)} / ${formData.rent_period === 'yearly' ? 'an' : 'mois'}`
                  : formatFCFA(formData.price)}
              </p>
            </div>

            {/* Conditions location */}
            {formData.listing_type === 'rental' && (
              <div className="pt-2 border-t border-slate-200 grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-slate-400">Caution :</span>{' '}
                  <strong className="text-slate-700">
                    {formData.caution_months || 2} mois
                  </strong>
                </div>
                <div>
                  <span className="text-slate-400">Avance :</span>{' '}
                  <strong className="text-slate-700">
                    {formData.advance_months || 2} mois
                  </strong>
                </div>
                {formData.agency_fee && (
                  <div className="col-span-2 pt-1 border-t border-slate-100">
                    <span className="text-slate-400">Frais d'agence :</span>{' '}
                    <strong className="text-slate-700">
                      {formatFCFA(formData.agency_fee)}
                    </strong>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Bloc 3 : Caractéristiques spécifiques */}
        <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Caractéristiques & Spécificités
            </span>
            <button
              type="button"
              onClick={() => dispatch(goToStep(3))}
              className="text-xs text-rose-600 hover:text-rose-700 font-bold flex items-center gap-1"
            >
              <Edit3 className="w-3 h-3" /> Modifier
            </button>
          </div>

          <div className="flex flex-wrap gap-2 text-xs">
            {formData.surface_area && (
              <span className="px-3 py-1 rounded-xl bg-white border border-slate-200 font-bold text-slate-700 inline-flex items-center gap-1">
                <Maximize2 className="w-3.5 h-3.5 text-slate-500" />
                <span>{formData.surface_area} m² {formData.listing_type === 'sale_house' ? 'habitable' : ''}</span>
              </span>
            )}

            {formData.land_surface_area && (
              <span className="px-3 py-1 rounded-xl bg-white border border-slate-200 font-bold text-slate-700 inline-flex items-center gap-1">
                <Trees className="w-3.5 h-3.5 text-emerald-600" />
                <span>Terrain : {formData.land_surface_area} m²</span>
              </span>
            )}

            {formData.num_rooms > 0 && (
              <span className="px-3 py-1 rounded-xl bg-white border border-slate-200 font-bold text-slate-700 inline-flex items-center gap-1">
                <DoorOpen className="w-3.5 h-3.5 text-slate-500" />
                <span>{formData.num_rooms} pièces ({formData.bedrooms || 0} chb, {formData.bathrooms || 0} sdb)</span>
              </span>
            )}

            {formData.property_condition && (
              <span className="px-3 py-1 rounded-xl bg-white border border-slate-200 font-bold text-slate-700 inline-flex items-center gap-1">
                <Hammer className="w-3.5 h-3.5 text-slate-500" />
                <span>État : {formData.property_condition}</span>
              </span>
            )}

            {formData.topography && formData.listing_type === 'sale_land' && (
              <span className="px-3 py-1 rounded-xl bg-white border border-slate-200 font-bold text-slate-700 inline-flex items-center gap-1">
                <Mountain className="w-3.5 h-3.5 text-slate-500" />
                <span>Relief : {formData.topography}</span>
              </span>
            )}

            {formData.land_usage && formData.listing_type === 'rent_land' && (
              <span className="px-3 py-1 rounded-xl bg-white border border-slate-200 font-bold text-slate-700 inline-flex items-center gap-1">
                <Building className="w-3.5 h-3.5 text-slate-500" />
                <span>Usage : {formData.land_usage}</span>
              </span>
            )}

            {formData.lease_duration && formData.listing_type === 'rent_land' && (
              <span className="px-3 py-1 rounded-xl bg-white border border-slate-200 font-bold text-slate-700 inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-slate-500" />
                <span>Bail : {formData.lease_duration}</span>
              </span>
            )}

            {formData.staggered_payment && (
              <span className="px-3 py-1 rounded-xl bg-emerald-50 border border-emerald-200 font-bold text-emerald-700 inline-flex items-center gap-1">
                <Check className="w-3.5 h-3.5" />
                <span>Paiement échelonné accepté</span>
              </span>
            )}

            {formData.is_serviced && (
              <span className="px-3 py-1 rounded-xl bg-blue-50 border border-blue-200 font-bold text-blue-700 inline-flex items-center gap-1">
                <Zap className="w-3.5 h-3.5" />
                <span>Viabilisé</span>
              </span>
            )}
          </div>

          {/* Section dédiée des documents & titres légaux dans la revue */}
          {(() => {
            const reviewDocs = Array.isArray(formData.title_deed_type)
              ? formData.title_deed_type.filter(Boolean)
              : (formData.title_deed_type
                  ? String(formData.title_deed_type).split(',').map((d) => d.trim()).filter(Boolean)
                  : []);
            if (reviewDocs.length === 0) return null;
            return (
              <div className="pt-3 border-t border-slate-200">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs text-slate-500 font-bold flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-blue-600" />
                    <span>Documents & Titres légaux déclarés ({reviewDocs.length}) :</span>
                  </p>
                  <button
                    type="button"
                    onClick={() => dispatch(goToStep(3))}
                    className="text-[11px] text-blue-600 hover:text-blue-700 font-bold hover:underline"
                  >
                    Modifier →
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {reviewDocs.map((doc, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 border border-blue-200 text-xs font-bold text-blue-900 shadow-2xs"
                    >
                      <FileText className="w-3.5 h-3.5 text-blue-600" />
                      <span>{doc}</span>
                    </span>
                  ))}
                </div>
              </div>
            );
          })()}

          {/* Équipements */}
          {formData.amenities && formData.amenities.length > 0 && (
            <div className="pt-2 border-t border-slate-200">
              <p className="text-xs text-slate-400 mb-1.5 font-medium">Équipements inclus :</p>
              <div className="flex flex-wrap gap-1.5">
                {formData.amenities.map((a, i) => (
                  <span
                    key={i}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-600"
                  >
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{a.label || a}</span>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 3. ACTIONS DE VALIDATION */}
      <div className="pt-4 flex items-center justify-between border-t border-slate-100 flex-wrap gap-3">
        <button
          type="button"
          disabled={isPublishing || submitting || uploading || videoUploading}
          onClick={() => dispatch(prevStep())}
          className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl border border-slate-300 text-slate-700 font-bold hover:bg-slate-50 transition-all cursor-pointer disabled:opacity-50"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Précédent</span>
        </button>

        <button
          type="button"
          disabled={isPublishing || submitting || uploading || videoUploading}
          onClick={handleFinalSubmit}
          className="inline-flex items-center gap-3 bg-gradient-to-r from-rose-500 via-rose-600 to-orange-500 hover:from-rose-600 hover:to-orange-600 text-white font-extrabold px-9 py-4 rounded-2xl shadow-xl shadow-rose-200 transition-all hover:scale-[1.02] active:scale-95 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {isPublishing || submitting || uploading || videoUploading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>
                {submitting
                  ? 'Création de l’annonce...'
                  : uploading
                  ? 'Téléversement des photos...'
                  : videoUploading
                  ? `Téléversement vidéo (${videoProgress}%)...`
                  : 'Finalisation de la publication...'}
              </span>
            </>
          ) : (
            <>
              <CheckCircle2 className="w-5 h-5" />
              <span>Publier mon annonce maintenant</span>
            </>
          )}
        </button>
      </div>

      {/* Modal d'alerte de dépassement de quota QuotaGuard */}
      <UpgradeModal
        isOpen={showUpgradeModal}
        onClose={() => setShowUpgradeModal(false)}
        {...upgradeInfo}
      />
    </div>
  );
}

