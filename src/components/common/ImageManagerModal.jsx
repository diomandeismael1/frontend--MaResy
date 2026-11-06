import { useState, useEffect, useRef } from 'react';
import { useDispatch } from 'react-redux';
import {
  Upload,
  Trash2,
  Star,
  RefreshCw,
  Eye,
  X,
  Check,
  AlertCircle,
  Sparkles,
  ImageIcon,
  Zap,
  Camera,
  Plus,
} from 'lucide-react';
import api, { BACKEND_URL } from '../../services/api';
import { updatePropertyImagesInState } from '../../features/properties/myPropertiesSlice';
import { updateRentalImagesInState } from '../../features/properties/myRentalPropertiesSlice';
import { compressImageToWebP, compressImages } from '../../utils/imageCompressor';

/**
 * ImageManagerModal
 * Modale complète de gestion et modification des photos pour Résidences et Locations
 *
 * Props:
 * - isOpen: boolean
 * - onClose: () => void
 * - property: objet du logement (id, entity_id, title, images, ...)
 * - isRental: boolean (si location mensuelle ou non)
 * - onImagesUpdated: (images) => void
 */
export default function ImageManagerModal({
  isOpen,
  onClose,
  property,
  isRental = false,
  onImagesUpdated,
}) {
  const dispatch = useDispatch();

  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [actionLoadingId, setActionLoadingId] = useState(null); // ID de l'image en cours d'action
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const [lightboxUrl, setLightboxUrl] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  // Fichiers sélectionnés en attente d'upload
  const [pendingFiles, setPendingFiles] = useState([]);
  const [pendingPreviews, setPendingPreviews] = useState([]);

  // Références d'input file
  const multiFileInputRef = useRef(null);
  const replaceFileInputRef = useRef(null);
  const [replacingTargetId, setReplacingTargetId] = useState(null);

  const propId = property?.id || property?.entity_id;
  const basePath = isRental ? `/rentals/${propId}/images` : `/properties/${propId}/images`;

  // Synchronisation initiale et chargement frais depuis l'API
  useEffect(() => {
    if (!isOpen || !propId) return;

    setErrorMsg('');
    setSuccessMsg('');
    setPendingFiles([]);
    setPendingPreviews([]);
    setConfirmDeleteId(null);

    // Initialisation depuis la prop si existante
    if (Array.isArray(property?.images)) {
      setImages(property.images);
    }

    // Chargement de la liste la plus récente
    fetchFreshImages();
  }, [isOpen, propId]);

  const fetchFreshImages = async () => {
    setLoading(true);
    try {
      const res = await api.get(basePath);
      if (Array.isArray(res.data)) {
        setImages(res.data);
        syncWithStore(res.data);
      }
    } catch (err) {
      console.warn('Impossible de charger les images via GET, utilisation des images locales :', err);
      if (Array.isArray(property?.images)) {
        setImages(property.images);
      }
    } finally {
      setLoading(false);
    }
  };

  // Synchronisation avec Redux et rappel parent
  const syncWithStore = (updatedImages) => {
    if (isRental) {
      dispatch(updateRentalImagesInState({ propertyId: propId, images: updatedImages }));
    } else {
      dispatch(updatePropertyImagesInState({ propertyId: propId, images: updatedImages }));
    }
    if (onImagesUpdated) {
      onImagesUpdated(updatedImages);
    }
  };

  // Helpers notification
  const notifySuccess = (msg) => {
    setSuccessMsg(msg);
    setErrorMsg('');
    setTimeout(() => setSuccessMsg(''), 3500);
  };

  const notifyError = (msg) => {
    setErrorMsg(msg);
    setTimeout(() => setErrorMsg(''), 4500);
  };

  // Formatage de l'URL absolue d'une image
  const getFullImageUrl = (rawUrl) => {
    if (!rawUrl) return '';
    if (rawUrl.startsWith('http') || rawUrl.startsWith('blob:') || rawUrl.startsWith('data:')) return rawUrl;
    return `${BACKEND_URL}${rawUrl.startsWith('/') ? '' : '/'}${rawUrl}`;
  };

  // ── SELECTION FICHIERS POUR AJOUT ──────────────────────────────────────────
  const handleFilesChosen = (fileList) => {
    const validFiles = Array.from(fileList).filter((f) =>
      ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'].includes(f.type)
    );

    if (validFiles.length === 0) {
      notifyError('Veuillez sélectionner des images au format PNG, JPG ou WEBP.');
      return;
    }

    const newFiles = [...pendingFiles, ...validFiles];
    setPendingFiles(newFiles);

    const newPreviews = validFiles.map((file) => URL.createObjectURL(file));
    setPendingPreviews((prev) => [...prev, ...newPreviews]);
  };

  const removePendingFile = (index) => {
    const updatedFiles = pendingFiles.filter((_, i) => i !== index);
    const updatedPreviews = pendingPreviews.filter((_, i) => i !== index);
    setPendingFiles(updatedFiles);
    setPendingPreviews(updatedPreviews);
  };

  // ── UPLOAD DES NOUVELLES PHOTOS ──────────────────────────────────────────
  const handleUploadPendingFiles = async () => {
    if (pendingFiles.length === 0) return;
    setUploading(true);
    setErrorMsg('');

    try {
      const optimizedFiles = await compressImages(pendingFiles);
      const fd = new FormData();
      optimizedFiles.forEach((file) => {
        fd.append('images', file);
      });

      await api.post(basePath, fd);

      // Nettoyer les previews
      pendingPreviews.forEach((url) => URL.revokeObjectURL(url));
      setPendingFiles([]);
      setPendingPreviews([]);

      notifySuccess(`${pendingFiles.length} photo(s) convertie(s) en WebP et ajoutée(s) avec succès !`);
      await fetchFreshImages();
    } catch (err) {
      console.error('Erreur upload :', err);
      notifyError(err.response?.data?.error || "Erreur lors de l'envoi des photos.");
    } finally {
      setUploading(false);
    }
  };

  // ── DÉFINIR COMME PHOTO PRINCIPALE ─────────────────────────────────────────
  const handleSetPrimary = async (imageId) => {
    setActionLoadingId(imageId);
    try {
      const res = await api.patch(`${basePath}/${imageId}/primary`);
      const updated = res.data.images || images.map((img) => ({
        ...img,
        is_primary: img.id === imageId,
      }));
      setImages(updated);
      syncWithStore(updated);
      notifySuccess('Photo définie comme photo principale !');
    } catch (err) {
      console.error('Erreur set primary :', err);
      notifyError(err.response?.data?.error || "Impossible de définir l'image principale.");
    } finally {
      setActionLoadingId(null);
    }
  };

  // ── REMPLACER UNE PHOTO EXISTANTE ──────────────────────────────────────────
  const triggerReplacePhoto = (imageId) => {
    setReplacingTargetId(imageId);
    if (replaceFileInputRef.current) {
      replaceFileInputRef.current.value = '';
      replaceFileInputRef.current.click();
    }
  };

  const handleFileReplaced = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !replacingTargetId) return;

    if (!['image/png', 'image/jpeg', 'image/jpg', 'image/webp'].includes(file.type)) {
      notifyError('Format invalide. Choisissez une image PNG, JPG ou WEBP.');
      return;
    }

    setActionLoadingId(replacingTargetId);
    try {
      const optimizedFile = await compressImageToWebP(file);
      const fd = new FormData();
      fd.append('image', optimizedFile);

      const res = await api.put(`${basePath}/${replacingTargetId}`, fd);

      if (res.data.images) {
        setImages(res.data.images);
        syncWithStore(res.data.images);
      } else {
        await fetchFreshImages();
      }

      notifySuccess('Photo optimisée en WebP et remplacée avec succès !');
    } catch (err) {
      console.error('Erreur remplacement :', err);
      notifyError(err.response?.data?.error || 'Échec du remplacement de la photo.');
    } finally {
      setActionLoadingId(null);
      setReplacingTargetId(null);
    }
  };

  // ── SUPPRIMER UNE PHOTO ────────────────────────────────────────────────────
  const handleDeleteImage = async (imageId) => {
    setActionLoadingId(imageId);
    try {
      const res = await api.delete(`${basePath}/${imageId}`);
      const updated = res.data.images || images.filter((img) => img.id !== imageId);
      setImages(updated);
      syncWithStore(updated);
      setConfirmDeleteId(null);
      notifySuccess('Photo supprimée.');
    } catch (err) {
      console.error('Erreur suppression :', err);
      notifyError(err.response?.data?.error || 'Impossible de supprimer cette photo.');
    } finally {
      setActionLoadingId(null);
    }
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 backdrop-blur-md p-3 sm:p-5 animate-fadeIn">
        <div className="bg-white w-full max-w-4xl rounded-3xl shadow-2xl overflow-hidden border border-slate-100 flex flex-col max-h-[92vh]">
          {/* HEADER */}
          <div className={`px-6 py-5 ${isRental ? 'bg-gradient-to-r from-blue-600 via-indigo-600 to-indigo-700' : 'bg-gradient-to-r from-rose-500 via-rose-600 to-pink-600'} text-white flex items-center justify-between shadow-sm`}>
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-white/15 backdrop-blur-sm flex items-center justify-center shadow-inner">
                <Camera className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl font-bold flex items-center gap-2">
                  Gestion des photos
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-white/20 text-white border border-white/20">
                    {images.length} {images.length > 1 ? 'photos' : 'photo'}
                  </span>
                </h2>
                <p className="text-xs text-white/80 truncate max-w-sm sm:max-w-md mt-0.5">
                  {property?.title || 'Logement'}
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition active:scale-95"
              title="Fermer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* BANNERS FEEDBACK */}
          {errorMsg && (
            <div className="mx-6 mt-4 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center justify-between animate-fadeIn">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
                <span>{errorMsg}</span>
              </div>
              <button onClick={() => setErrorMsg('')} className="text-rose-400 hover:text-rose-600">
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {successMsg && (
            <div className="mx-6 mt-4 p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center justify-between animate-fadeIn">
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 shrink-0 text-emerald-600" />
                <span>{successMsg}</span>
              </div>
              <button onClick={() => setSuccessMsg('')} className="text-emerald-500 hover:text-emerald-700">
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* CONTENT SCROLLABLE */}
          <div className="p-6 overflow-y-auto space-y-6 flex-1">
            {/* ZONE 1 : PHOTOS EXISTANTES */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
                  <ImageIcon className="w-4 h-4 text-slate-500" />
                  <span>Photos actuelles du logement</span>
                </h3>
                <span className="text-xs text-slate-400 flex items-center gap-1">
                  {images.filter((i) => i.is_primary).length > 0 ? (
                    <>
                      <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                      <span>1 photo principale sélectionnée</span>
                    </>
                  ) : (
                    <>
                      <AlertCircle className="w-3.5 h-3.5 text-amber-500" />
                      <span>Aucune photo principale</span>
                    </>
                  )}
                </span>
              </div>

              {loading && images.length === 0 ? (
                <div className="py-12 text-center text-slate-400">
                  <div className={`w-9 h-9 border-4 ${isRental ? 'border-blue-500' : 'border-rose-500'} border-t-transparent rounded-full animate-spin mx-auto mb-2`}></div>
                  <p className="text-xs font-medium">Chargement des photos...</p>
                </div>
              ) : images.length === 0 ? (
                <div className="p-8 text-center bg-slate-50 border-2 border-dashed border-slate-200 rounded-2xl text-slate-400">
                  <ImageIcon className="w-12 h-12 mx-auto mb-2 text-slate-300" />
                  <p className="font-semibold text-slate-600 text-sm">Aucune photo enregistrée</p>
                  <p className="text-xs mt-1">Ajoutez vos plus belles photos ci-dessous pour attirer des locataires.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {images.map((img, index) => {
                    const isPrimary = Boolean(img.is_primary);
                    const isLoading = actionLoadingId === img.id;
                    const fullUrl = getFullImageUrl(img.url || img.image_url);

                    return (
                      <div
                        key={img.id || index}
                        className={`relative group rounded-2xl overflow-hidden border-2 bg-slate-900 shadow-sm transition-all duration-300 hover:shadow-lg ${
                          isPrimary
                            ? isRental
                              ? 'border-blue-500 ring-2 ring-blue-200'
                              : 'border-rose-500 ring-2 ring-rose-200'
                            : 'border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        {/* IMAGE THUMBNAIL */}
                        <div className="h-44 w-full relative overflow-hidden bg-slate-100">
                          <img
                            src={fullUrl}
                            alt={`Photo ${index + 1}`}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            onError={(e) => {
                              e.currentTarget.src =
                                'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=600&q=80';
                            }}
                          />

                          {/* BADGE PHOTO PRINCIPALE */}
                          {isPrimary && (
                            <div className="absolute top-2.5 left-2.5 z-10">
                              <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold text-white shadow-md ${
                                isRental ? 'bg-gradient-to-r from-blue-600 to-indigo-600' : 'bg-gradient-to-r from-rose-500 to-pink-600'
                              }`}>
                                <Star className="w-3.5 h-3.5 fill-current" />
                                Photo de couverture
                              </span>
                            </div>
                          )}

                          {/* LOADER SI ACTION EN COURS */}
                          {isLoading && (
                            <div className="absolute inset-0 bg-black/60 backdrop-blur-xs flex flex-col items-center justify-center text-white z-20">
                              <RefreshCw className="w-6 h-6 animate-spin mb-1 text-white" />
                              <span className="text-xs font-semibold">Traitement...</span>
                            </div>
                          )}

                          {/* OVERLAY ACTIONS AU HOVER */}
                          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/10 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex flex-col justify-between p-3 z-10">
                            {/* BOUTON APERÇU HAUT DROITE */}
                            <div className="flex justify-end">
                              <button
                                type="button"
                                onClick={() => setLightboxUrl(fullUrl)}
                                className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/40 text-white backdrop-blur-md flex items-center justify-center transition"
                                title="Agrandir la photo"
                              >
                                <Eye className="w-4 h-4" />
                              </button>
                            </div>

                            {/* BOUTONS D'ACTION EN BAS */}
                            <div className="space-y-1.5">
                              {!isPrimary && (
                                <button
                                  type="button"
                                  onClick={() => handleSetPrimary(img.id)}
                                  disabled={isLoading}
                                  className="w-full py-1.5 px-2.5 rounded-xl bg-white/90 hover:bg-white text-slate-800 text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm transition active:scale-95"
                                >
                                  <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                                  Définir comme principale
                                </button>
                              )}

                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => triggerReplacePhoto(img.id)}
                                  disabled={isLoading}
                                  className="flex-1 py-1.5 px-2 rounded-xl bg-slate-800/80 hover:bg-slate-800 text-white text-xs font-medium flex items-center justify-center gap-1 backdrop-blur-md border border-white/20 transition active:scale-95"
                                  title="Remplacer par un nouveau fichier"
                                >
                                  <RefreshCw className="w-3.5 h-3.5" />
                                  Remplacer
                                </button>

                                {confirmDeleteId === img.id ? (
                                  <div className="flex items-center gap-1">
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteImage(img.id)}
                                      disabled={isLoading}
                                      className="py-1.5 px-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition shadow-sm"
                                    >
                                      Oui
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteId(null)}
                                      className="py-1.5 px-2 rounded-xl bg-slate-700 hover:bg-slate-600 text-white text-xs font-medium transition"
                                    >
                                      Non
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteId(img.id)}
                                    disabled={isLoading}
                                    className="p-1.5 rounded-xl bg-rose-500/80 hover:bg-rose-600 text-white text-xs backdrop-blur-md transition active:scale-95"
                                    title="Supprimer la photo"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* ZONE 2 : AJOUTER DE NOUVELLES PHOTOS */}
            <div className="pt-2 border-t border-slate-100">
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-3 flex items-center gap-2">
                <Plus className="w-4 h-4 text-slate-500" />
                <span>Ajouter de nouvelles photos</span>
              </h3>

              {/* DROPZONE */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOver(true);
                }}
                onDragLeave={() => setDragOver(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragOver(false);
                  if (e.dataTransfer.files) {
                    handleFilesChosen(e.dataTransfer.files);
                  }
                }}
                onClick={() => multiFileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-3xl p-6 sm:p-8 text-center cursor-pointer transition-all duration-200 ${
                  dragOver
                    ? isRental
                      ? 'border-blue-500 bg-blue-50/60 scale-[1.01]'
                      : 'border-rose-500 bg-rose-50/60 scale-[1.01]'
                    : 'border-slate-300 hover:border-slate-400 bg-slate-50/50 hover:bg-slate-50'
                }`}
              >
                <input
                  ref={multiFileInputRef}
                  type="file"
                  multiple
                  accept="image/png, image/jpeg, image/jpg, image/webp"
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files) handleFilesChosen(e.target.files);
                  }}
                />

                <div className={`w-14 h-14 rounded-2xl mx-auto mb-3 flex items-center justify-center text-white shadow-md ${
                  isRental ? 'bg-gradient-to-br from-blue-500 to-indigo-600 shadow-blue-200' : 'bg-gradient-to-br from-rose-500 to-pink-600 shadow-rose-200'
                }`}>
                  <Upload className="w-6 h-6" />
                </div>
                <h4 className="font-bold text-slate-800 text-sm sm:text-base">
                  Glissez-déposez vos photos ici, ou <span className={isRental ? 'text-blue-600 underline' : 'text-rose-500 underline'}>parcourez</span>
                </h4>
                <p className="text-xs text-slate-400 mt-1">
                  Formats acceptés : PNG, JPG, JPEG, WEBP • Sélection multiple supportée
                </p>
                <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <Zap className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Compression WebP automatique active (économise vos données mobiles 3G/4G)</span>
                </div>
              </div>

              {/* PRÉVISUALISATION DES FICHIERS EN ATTENTE D'ENVOI */}
              {pendingFiles.length > 0 && (
                <div className="mt-4 p-4 rounded-2xl bg-slate-50 border border-slate-200 animate-fadeIn">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                      <Camera className="w-4 h-4 text-slate-500" />
                      <span>{pendingFiles.length} photo(s) prête(s) à être ajoutée(s)</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        pendingPreviews.forEach((url) => URL.revokeObjectURL(url));
                        setPendingFiles([]);
                        setPendingPreviews([]);
                      }}
                      className="text-xs font-semibold text-rose-500 hover:text-rose-700"
                    >
                      Tout annuler
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3 mb-4">
                    {pendingPreviews.map((previewUrl, idx) => (
                      <div key={idx} className="relative group rounded-xl overflow-hidden h-20 bg-slate-200 border border-slate-300">
                        <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            removePendingFile(idx);
                          }}
                          className="absolute top-1 right-1 w-6 h-6 rounded-full bg-rose-600 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition shadow"
                          title="Supprimer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={uploading}
                      onClick={handleUploadPendingFiles}
                      className={`px-5 py-2.5 rounded-xl text-white font-bold text-xs sm:text-sm flex items-center gap-2 shadow-md transition disabled:opacity-50 active:scale-95 ${
                        isRental
                          ? 'bg-blue-600 hover:bg-blue-700 shadow-blue-200'
                          : 'bg-rose-500 hover:bg-rose-600 shadow-rose-200'
                      }`}
                    >
                      {uploading ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          <span>Upload en cours...</span>
                        </>
                      ) : (
                        <>
                          <Upload className="w-4 h-4" />
                          <span>Enregistrer ces {pendingFiles.length} photo(s)</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* CONSEIL PROPRIÉTAIRE */}
            <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/80 flex items-start gap-3 text-xs text-amber-900">
              <Sparkles className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">Conseil pour booster vos réservations :</span>
                <p className="mt-0.5 text-amber-800/90 leading-relaxed">
                  Les annonces disposant d'au moins 5 photos lumineuses et bien cadrées reçoivent jusqu'à 3 fois plus de demandes.
                  La <strong>photo principale</strong> est celle mise en avant dans les résultats de recherche et sur la carte.
                </p>
              </div>
            </div>
          </div>

          {/* FOOTER */}
          <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
            <span className="text-xs text-slate-500 font-medium">
              Total : {images.length} photo(s) active(s)
            </span>

            <button
              type="button"
              onClick={onClose}
              className={`px-6 py-2.5 rounded-xl font-bold text-sm text-white shadow-md transition active:scale-95 ${
                isRental ? 'bg-slate-800 hover:bg-slate-900' : 'bg-slate-800 hover:bg-slate-900'
              }`}
            >
              Terminé
            </button>
          </div>
        </div>
      </div>

      {/* INPUT CACHÉ POUR LE REMPLACEMENT D'IMAGE */}
      <input
        ref={replaceFileInputRef}
        type="file"
        accept="image/png, image/jpeg, image/jpg, image/webp"
        className="hidden"
        onChange={handleFileReplaced}
      />

      {/* LIGHTBOX PLEIN ÉCRAN */}
      {lightboxUrl && (
        <div
          onClick={() => setLightboxUrl(null)}
          className="fixed inset-0 z-60 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn cursor-zoom-out"
        >
          <button
            onClick={() => setLightboxUrl(null)}
            className="absolute top-5 right-5 w-10 h-10 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center transition"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={lightboxUrl}
            alt="Aperçu plein écran"
            className="max-w-full max-h-[88vh] rounded-2xl object-contain shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </>
  );
}
