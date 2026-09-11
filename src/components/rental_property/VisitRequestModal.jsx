import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';

export default function VisitRequestModal({ isOpen, onClose, property, isRental = false }) {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useSelector((state) => state.auth);

  const [formData, setFormData] = useState({
    visit_date: '',
    visit_time: '',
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
    if (!formData.visit_date || !formData.client_phone) {
      setError('La date de visite et le numéro de téléphone sont obligatoires.');
      return;
    }

    setLoading(true);

    // 3. Payload conforme au modèle VisitRequest
    const payload = {
      ...formData,
      rental_property_id: isRental ? property?.id : null,
      property_id: !isRental ? property?.id : null,
    };

    try {
      // Ajustement de l'endpoint d'API vers /visit-requests
      await api.post('/visit-requests', payload);
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        onClose();
      }, 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Une erreur est survenue lors de la demande.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl relative">
        {/* Bouton Fermer */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-slate-400 hover:text-slate-600 text-xl w-8 h-8 rounded-full flex items-center justify-center hover:bg-slate-100 transition-all"
        >
          ✕
        </button>

        {/* En-tête */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-slate-800">Planifier une visite</h2>
          <p className="text-sm text-slate-500 mt-1">
            {property?.title || 'Logement sélectionné'}
          </p>
        </div>

        {/* Message de succès */}
        {success ? (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-2xl p-6 text-center my-4">
            <span className="text-4xl block mb-2">🎉</span>
            <p className="font-semibold text-lg">Demande envoyée !</p>
            <p className="text-sm mt-1">L'hôte examinera votre demande de visite sous peu.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl p-3">
                {error}
              </div>
            )}

            {/* Date et Heure */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                  Date de visite *
                </label>
                <input
                  type="date"
                  name="visit_date"
                  min={new Date().toISOString().split('T')[0]}
                  value={formData.visit_date}
                  onChange={handleChange}
                  required
                  className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-400"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                  Créneau horaire
                </label>
                <select
                  name="visit_time"
                  value={formData.visit_time}
                  onChange={handleChange}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-400 bg-white"
                >
                  <option value="">Sélectionner...</option>
                  <option value="Matin (09h - 12h)">Matin (09h - 12h)</option>
                  <option value="Après-midi (14h - 17h)">Après-midi (14h - 17h)</option>
                  <option value="Fin de journée (17h - 19h)">Fin de journée (17h - 19h)</option>
                </select>
              </div>
            </div>

            {/* Coordonnées */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                  Téléphone *
                </label>
                <input
                  type="tel"
                  name="client_phone"
                  placeholder="+225 0700000000"
                  value={formData.client_phone}
                  onChange={handleChange}
                  required
                  className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-400"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                  Nom complet
                </label>
                <input
                  type="text"
                  name="client_name"
                  placeholder="Votre nom"
                  value={formData.client_name}
                  onChange={handleChange}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-400"
                />
              </div>
            </div>

            {/* Message au propriétaire */}
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                Message à l'hôte (Optionnel)
              </label>
              <textarea
                name="message"
                rows="3"
                placeholder="Ex: Bonjour, je souhaite visiter ce logement pour une installation le mois prochain."
                value={formData.message}
                onChange={handleChange}
                className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-400 resize-none"
              ></textarea>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 transition-all"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2.5 rounded-xl text-sm font-medium bg-rose-500 text-white hover:bg-rose-600 disabled:opacity-50 transition-all shadow-md shadow-rose-200 flex items-center gap-2"
              >
                {loading ? (
                  <>
                    <span className="animate-spin">⏳</span> Envoi...
                  </>
                ) : (
                  'Confirmer la demande'
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}