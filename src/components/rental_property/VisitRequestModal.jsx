import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';

export default function VisitRequestModal({ isOpen, onClose, property, isRental = false }) {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useSelector((state) => state.auth);

  const [formData, setFormData] = useState({
    visit_date: '',
    visit_time: '10:00',
    message: '',
    client_name: '',
    client_phone: '',
    client_email: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  // Synchronisation du formulaire à l'ouverture ou au changement d'utilisateur
  useEffect(() => {
    if (isOpen && user) {
      setFormData((prev) => ({
        ...prev,
        client_name: `${user.first_name || ''} ${user.last_name || ''}`.trim(),
        client_phone: user.phone || prev.client_phone,
        client_email: user.email || prev.client_email,
      }));
    }
  }, [isOpen, user]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    // 1. Redirection vers le login si non authentifié
    if (!isAuthenticated) {
      onClose();
      navigate('/login', { state: { from: window.location.pathname } });
      return;
    }

    // 2. Validation
    if (!formData.visit_date || !formData.visit_time || !formData.client_phone) {
      setError('La date, l’heure de visite et le numéro de téléphone sont obligatoires.');
      return;
    }

    setLoading(true);

    // 3. Identification de la propriété (Location mensuelle vs Propriété Vente/Résidence)
    const isRentalProperty =
      isRental ||
      Boolean(property?.price_per_month) ||
      property?.listing_type === 'rental';

    // Les locations historiques viennent de RentalProperty (financials imbriqués).
    // Les annonces unifiées, y compris listing_type="rental", viennent de Property.
    const isLegacyRental = isRentalProperty && Boolean(property?.financials);
    const payload = {
      ...formData,
      rental_property_id: isLegacyRental ? property?.id : null,
      property_id: !isLegacyRental ? property?.id : null,
    };

    try {
      await api.post('/visit-requests', payload);
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        onClose();
      }, 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Une erreur est survenue lors de l’enregistrement de la visite.');
    } finally {
      setLoading(false);
    }
  };

  const propertyTypeLabel = property?.listing_type === 'sale_land'
    ? 'Terrain'
    : property?.listing_type === 'sale_house'
    ? 'Maison en vente'
    : 'Logement en location';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl relative border border-slate-100">
        {/* Bouton Fermer */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-slate-400 hover:text-slate-600 text-xl w-8 h-8 rounded-full flex items-center justify-center hover:bg-slate-100 transition-all"
        >
          ✕
        </button>

        {/* En-tête */}
        <div className="mb-6">
          <div className="flex items-center gap-2 text-xs font-bold text-rose-600 uppercase tracking-wider mb-1">
            <span>📅 Demande de rendez-vous</span>
          </div>
          <h2 className="text-2xl font-black text-slate-800">Planifier une visite</h2>
          <p className="text-sm text-slate-500 mt-1 line-clamp-1 font-medium">
            {propertyTypeLabel} : <span className="text-slate-700 font-semibold">{property?.title || 'Bien sélectionné'}</span>
          </p>
        </div>

        {/* Message de succès */}
        {success ? (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-2xl p-6 text-center my-4 animate-scale-up">
            <span className="text-4xl block mb-2">🎉</span>
            <p className="font-bold text-lg">Demande de visite enregistrée !</p>
            <p className="text-sm mt-1 text-emerald-600">
              Le propriétaire a bien reçu votre demande pour le{' '}
              <strong>{formData.visit_date}</strong> à <strong>{formData.visit_time}</strong>.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl p-3 font-medium">
                ⚠️ {error}
              </div>
            )}

            {/* Date et Heure de visite */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Date de la visite *
                </label>
                <input
                  type="date"
                  name="visit_date"
                  min={new Date().toISOString().split('T')[0]}
                  value={formData.visit_date}
                  onChange={handleChange}
                  required
                  className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-rose-400 bg-slate-50/50"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Heure de visite *
                </label>
                <input
                  type="time"
                  name="visit_time"
                  value={formData.visit_time}
                  onChange={handleChange}
                  required
                  className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-rose-400 bg-slate-50/50"
                />
              </div>
            </div>

            {/* Coordonnées */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Téléphone *
                </label>
                <input
                  type="tel"
                  name="client_phone"
                  placeholder="+225 0700000000"
                  value={formData.client_phone}
                  onChange={handleChange}
                  required
                  className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-rose-400 bg-slate-50/50"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Nom complet
                </label>
                <input
                  type="text"
                  name="client_name"
                  placeholder="Votre nom"
                  value={formData.client_name}
                  onChange={handleChange}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-rose-400 bg-slate-50/50"
                />
              </div>
            </div>

            {/* Message au propriétaire */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                Note ou précision pour la visite (Optionnel)
              </label>
              <textarea
                name="message"
                rows="3"
                placeholder="Ex: Bonjour, je souhaite visiter la maison/terrain en vue d'un achat ou d'une location."
                value={formData.message}
                onChange={handleChange}
                className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-rose-400 resize-none bg-slate-50/50"
              ></textarea>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100 transition-all"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2.5 rounded-xl text-sm font-extrabold bg-rose-500 text-white hover:bg-rose-600 disabled:opacity-50 transition-all shadow-md shadow-rose-200 flex items-center gap-2"
              >
                {loading ? (
                  <>
                    <span className="animate-spin">⏳</span> Envoi...
                  </>
                ) : (
                  '📅 Enregistrer la visite'
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
