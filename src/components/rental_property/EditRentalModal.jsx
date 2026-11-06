import { useState, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { Home, X, RefreshCw, AlertTriangle, CheckCircle2, Camera, Image as ImageIcon, History } from 'lucide-react';
import { updateRentalProperty } from '../../features/properties/myRentalPropertiesSlice';
import VersionHistoryModal from '../common/VersionHistoryModal';
import ImageManagerModal from '../common/ImageManagerModal';

export default function EditRentalModal({ isOpen, onClose, property, onUpdated }) {
  const dispatch = useDispatch();

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price_per_month: '',
    deposit: '',
    city: '',
    locality: '',
    quarter: '',
    address: '',
    surface: '',
    num_rooms: 1,
    num_bedrooms: 1,
    num_bathrooms: 1,
    furnished: false,
    is_available: true,
  });

  const [loading, setLoading] = useState(false);
  const [localError, setLocalError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [showHistory, setShowHistory] = useState(false);
  const [showPhotosManager, setShowPhotosManager] = useState(false);
  const [currentImages, setCurrentImages] = useState([]);

  // Mettre à jour l'état du formulaire dès que la propriété (property) change ou que la modale s'ouvre
  useEffect(() => {
    if (property && isOpen) {
      const price = property?.financials?.monthly_rent ?? property?.monthly_rent ?? property?.price_per_month ?? '';
      const depositVal = property?.financials?.deposit ?? property?.deposit ?? '';

      setFormData({
        title: property?.title || '',
        description: property?.description || '',
        price_per_month: price,
        deposit: depositVal,
        city: property?.city || '',
        locality: property?.locality || '',
        quarter: property?.quarter || '',
        address: property?.address || '',
        surface: property?.surface || property?.total_area || '',
        num_rooms: property?.num_rooms || 1,
        num_bedrooms: property?.num_bedrooms || property?.bedrooms || 1,
        num_bathrooms: property?.num_bathrooms || property?.bathrooms || 1,
        furnished: Boolean(property?.furnished),
        is_available: property?.is_available !== undefined ? Boolean(property.is_available) : true,
      });
      setCurrentImages(Array.isArray(property?.images) ? property.images : (property?.rental_property_images || []));
      setLocalError('');
      setSuccessMsg('');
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');
    setSuccessMsg('');
    setLoading(true);

    try {
      const monthlyRent = formData.price_per_month !== '' ? parseFloat(formData.price_per_month) : 0;
      const surfaceVal = formData.surface !== '' ? parseFloat(formData.surface) : null;
      const bedroomsVal = parseInt(formData.num_bedrooms, 10) || 1;
      const bathroomsVal = parseInt(formData.num_bathrooms, 10) || 1;

      const payload = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        monthly_rent: monthlyRent,
        price_per_month: monthlyRent,
        deposit: formData.deposit !== '' ? parseFloat(formData.deposit) : 0,
        city: formData.city.trim(),
        locality: formData.locality?.trim() || '',
        quarter: formData.quarter?.trim() || '',
        address: formData.address?.trim() || '',
        total_area: surfaceVal,
        surface: surfaceVal,
        num_rooms: parseInt(formData.num_rooms, 10) || 1,
        bedrooms: bedroomsVal,
        num_bedrooms: bedroomsVal,
        bathrooms: bathroomsVal,
        num_bathrooms: bathroomsVal,
        furnished: Boolean(formData.furnished),
        is_available: Boolean(formData.is_available),
      };

      const resultAction = await dispatch(updateRentalProperty({ id: property.id, data: payload }));
      
      if (updateRentalProperty.fulfilled.match(resultAction)) {
        setSuccessMsg('Logement mensuel mis à jour (nouvelle version active) !');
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

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-fadeIn">
        <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden border border-slate-100 flex flex-col max-h-[92vh]">
          {/* HEADER */}
          <div className="px-6 py-5 bg-gradient-to-r from-blue-600 to-indigo-700 text-white flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Home className="w-6 h-6 text-white" />
              <div>
                <h2 className="text-xl font-bold">Modifier la location mensuelle</h2>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-xs bg-white/20 px-2 py-0.5 rounded-md font-semibold">
                    Version active : v{property.version || 1}
                  </span>
                  <span className="text-xs text-blue-100">
                    ID: {property.entity_id || property.id}
                  </span>
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* BANNER VERSIONING */}
          <div className="bg-blue-50 border-b border-blue-100 px-6 py-2.5 flex items-center justify-between text-xs text-blue-800">
            <div className="flex items-center gap-2">
              <RefreshCw className="w-3.5 h-3.5 text-blue-600" />
              <span>Versionnage : Conservation des 2 dernières versions consécutives en BDD.</span>
            </div>
            <button
              type="button"
              onClick={() => setShowHistory(true)}
              className="ml-2 whitespace-nowrap font-bold text-blue-900 underline hover:text-blue-700"
            >
              Voir versions
            </button>
          </div>

          {/* FORM */}
          <form id="edit-rental-form" onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4 flex-1">
            {localError && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{localError}</span>
              </div>
            )}
            {successMsg && (
              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            {/* GESTION DES PHOTOS */}
            <div className="p-4 rounded-2xl bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-sm shrink-0">
                  <Camera className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-800">Photos de la location</h4>
                  <p className="text-xs text-slate-500">
                    {currentImages?.length || 0} photo(s) active(s) • Modifier couverture, remplacer, ajouter
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowPhotosManager(true)}
                className="self-start sm:self-auto px-4 py-2 rounded-xl bg-white hover:bg-blue-50 text-blue-600 border border-blue-200 text-xs font-bold shadow-sm transition active:scale-95 flex items-center gap-1.5"
              >
                <ImageIcon className="w-4 h-4" /> Gérer les photos
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Titre du logement *
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none text-sm transition"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Description *
              </label>
              <textarea
                name="description"
                rows={3}
                value={formData.description}
                onChange={handleChange}
                required
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none text-sm transition resize-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Loyer mensuel (FCFA) *
                </label>
                <input
                  type="number"
                  name="price_per_month"
                  value={formData.price_per_month}
                  onChange={handleChange}
                  required
                  min="0"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none text-sm transition"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Caution / Dépôt (FCFA)
                </label>
                <input
                  type="number"
                  name="deposit"
                  value={formData.deposit}
                  onChange={handleChange}
                  min="0"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none text-sm transition"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Surface (m²)
                </label>
                <input
                  type="number"
                  name="surface"
                  value={formData.surface}
                  onChange={handleChange}
                  placeholder="Ex: 85"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none text-sm transition"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Chambres
                </label>
                <input
                  type="number"
                  name="num_bedrooms"
                  value={formData.num_bedrooms}
                  onChange={handleChange}
                  min="0"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none text-sm transition"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Salles d'eau
                </label>
                <input
                  type="number"
                  name="num_bathrooms"
                  value={formData.num_bathrooms}
                  onChange={handleChange}
                  min="0"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none text-sm transition"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Ville *
                </label>
                <input
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none text-sm transition"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Quartier / Commune
                </label>
                <input
                  type="text"
                  name="quarter"
                  value={formData.quarter}
                  onChange={handleChange}
                  placeholder="Ex: Cocody, Marcory..."
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none text-sm transition"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-6 pt-2">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  name="furnished"
                  checked={formData.furnished}
                  onChange={handleChange}
                  className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500"
                />
                <span className="text-sm font-semibold text-slate-700">Logement meublé</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  name="is_available"
                  checked={formData.is_available}
                  onChange={handleChange}
                  className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500"
                />
                <span className="text-sm font-semibold text-slate-700">Disponible à la visite / location</span>
              </label>
            </div>
          </form>

          {/* FOOTER */}
          <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setShowHistory(true)}
              className="text-xs font-semibold text-slate-500 hover:text-slate-800 flex items-center gap-1.5"
            >
              <History className="w-4 h-4" /> Historique des versions
            </button>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold text-sm transition"
              >
                Annuler
              </button>
              <button
                type="submit"
                form="edit-rental-form"
                disabled={loading}
                className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-md shadow-blue-200 transition disabled:opacity-50"
              >
                {loading ? 'Enregistrement...' : `Enregistrer (V${(property.version || 1) + 1})`}
              </button>
            </div>
          </div>
        </div>
      </div>

      <VersionHistoryModal
        isOpen={showHistory}
        onClose={() => setShowHistory(false)}
        title={`Historique de : ${property.title}`}
        historyEndpoint={`/rentals/${property.entity_id || property.id}/history`}
      />

      <ImageManagerModal
        isOpen={showPhotosManager}
        onClose={() => setShowPhotosManager(false)}
        property={{ ...property, images: currentImages }}
        isRental={true}
        onImagesUpdated={(newImages) => {
          setCurrentImages(newImages);
          if (onUpdated) onUpdated({ ...property, images: newImages });
        }}
      />
    </>
  );
}