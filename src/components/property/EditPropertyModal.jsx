import { useState, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { updateProperty } from '../../features/properties/myPropertiesSlice';
import VersionHistoryModal from '../common/VersionHistoryModal';
import ImageManagerModal from '../common/ImageManagerModal';

export default function EditPropertyModal({ isOpen, onClose, property, onUpdated }) {
  const dispatch = useDispatch();

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price_per_night: '',
    max_guests: 1,
    num_rooms: 1,
    city: '',
    locality: '',
    quarter: '',
    address: '',
    is_available: true,
  });

  const [loading, setLoading] = useState(false);
  const [localError, setLocalError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [showHistory, setShowHistory] = useState(false);
  const [showPhotosManager, setShowPhotosManager] = useState(false);

  // Mettre à jour l'état du formulaire à l'ouverture de la modale ou lors du changement de propriété
  useEffect(() => {
    if (property && isOpen) {
      setFormData({
        title: property?.title || '',
        description: property?.description || '',
        price_per_night: property?.price_per_night || '',
        max_guests: property?.max_guests || 1,
        num_rooms: property?.num_rooms || 1,
        city: property?.city || '',
        locality: property?.locality || '',
        quarter: property?.quarter || '',
        address: property?.address || '',
        is_available: property?.is_available !== undefined ? Boolean(property.is_available) : true,
      });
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
      const payload = {
        title: formData.title,
        description: formData.description,
        price_per_night: formData.price_per_night !== '' ? parseFloat(formData.price_per_night) : 0,
        max_guests: parseInt(formData.max_guests, 10) || 1,
        num_rooms: parseInt(formData.num_rooms, 10) || 1,
        city: formData.city,
        locality: formData.locality,
        quarter: formData.quarter,
        address: formData.address,
        is_available: Boolean(formData.is_available),
      };

      const resultAction = await dispatch(updateProperty({ id: property.id, data: payload }));
      if (updateProperty.fulfilled.match(resultAction)) {
        setSuccessMsg('Résidence mise à jour avec succès (nouvelle version active) !');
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
          <div className="px-6 py-5 bg-gradient-to-r from-rose-500 to-rose-600 text-white flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-2xl">🏢</span>
              <div>
                <h2 className="text-xl font-bold">Modifier la résidence</h2>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-xs bg-white/20 px-2 py-0.5 rounded-md font-semibold">
                    Version active : v{property.version || 1}
                  </span>
                  <span className="text-xs text-rose-100">
                    ID permanent: {property.entity_id || property.id}
                  </span>
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white text-lg transition"
            >
              ✕
            </button>
          </div>

          {/* BANNER VERSIONING */}
          <div className="bg-rose-50 border-b border-rose-100 px-6 py-2.5 flex items-center justify-between text-xs text-rose-800">
            <div className="flex items-center gap-2">
              <span>🔄</span>
              <span>Versionnage activé : La V{property.version || 1} sera archivée et la V{(property.version || 1) + 1} sera créée.</span>
            </div>
            <button
              type="button"
              onClick={() => setShowHistory(true)}
              className="ml-2 whitespace-nowrap font-bold text-rose-900 underline hover:text-rose-700"
            >
              Voir versions
            </button>
          </div>

          {/* FORM */}
          <form id="edit-property-form" onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4 flex-1">
            {localError && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                ⚠️ {localError}
              </div>
            )}
            {successMsg && (
              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium">
                ✅ {successMsg}
              </div>
            )}

            {/* GESTION DES PHOTOS */}
            <div className="p-4 rounded-2xl bg-gradient-to-r from-pink-50 to-rose-50 border border-rose-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-rose-500 text-white flex items-center justify-center text-lg shadow-sm shrink-0">
                  📸
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-800">Photos de la résidence</h4>
                  <p className="text-xs text-slate-500">
                    {property.images?.length || 0} photo(s) active(s) • Modifier couverture, remplacer, ajouter
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowPhotosManager(true)}
                className="self-start sm:self-auto px-4 py-2 rounded-xl bg-white hover:bg-rose-50 text-rose-600 border border-rose-200 text-xs font-bold shadow-sm transition active:scale-95 flex items-center gap-1.5"
              >
                <span>🖼️</span> Gérer les photos
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Titre de la résidence *
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-rose-500 focus:ring-2 focus:ring-rose-200 outline-none text-sm transition"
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
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-rose-500 focus:ring-2 focus:ring-rose-200 outline-none text-sm transition resize-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Prix par nuit (FCFA) *
                </label>
                <input
                  type="number"
                  name="price_per_night"
                  value={formData.price_per_night}
                  onChange={handleChange}
                  required
                  min="0"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-rose-500 focus:ring-2 focus:ring-rose-200 outline-none text-sm transition"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Capacité (voyageurs) *
                </label>
                <input
                  type="number"
                  name="max_guests"
                  value={formData.max_guests}
                  onChange={handleChange}
                  required
                  min="1"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-rose-500 focus:ring-2 focus:ring-rose-200 outline-none text-sm transition"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Nombre de chambres *
                </label>
                <input
                  type="number"
                  name="num_rooms"
                  value={formData.num_rooms}
                  onChange={handleChange}
                  required
                  min="1"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-rose-500 focus:ring-2 focus:ring-rose-200 outline-none text-sm transition"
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
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-rose-500 focus:ring-2 focus:ring-rose-200 outline-none text-sm transition"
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
                  placeholder="Ex: Cocody, Zone 4..."
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-rose-500 focus:ring-2 focus:ring-rose-200 outline-none text-sm transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Adresse précise
              </label>
              <input
                type="text"
                name="address"
                value={formData.address}
                onChange={handleChange}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-rose-500 focus:ring-2 focus:ring-rose-200 outline-none text-sm transition"
              />
            </div>

            <div className="pt-2 flex items-center gap-3">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  name="is_available"
                  checked={formData.is_available}
                  onChange={handleChange}
                  className="w-4 h-4 text-rose-600 rounded border-slate-300 focus:ring-rose-500"
                />
                <span className="text-sm font-semibold text-slate-700">Disponible aux réservations</span>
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
              <span>📜</span> Historique des versions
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
                form="edit-property-form"
                disabled={loading}
                className="px-6 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-semibold text-sm shadow-md shadow-rose-200 transition disabled:opacity-50"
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
        historyEndpoint={`/properties/${property.entity_id || property.id}/history`}
      />

      <ImageManagerModal
        isOpen={showPhotosManager}
        onClose={() => setShowPhotosManager(false)}
        property={property}
        isRental={false}
        onImagesUpdated={(newImages) => {
          if (onUpdated) onUpdated({ ...property, images: newImages });
        }}
      />
    </>
  );
}