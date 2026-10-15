import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  Calendar,
  Clock,
  Phone,
  User,
  Mail,
  MessageSquare,
  CheckCircle2,
  AlertCircle,
  X,
  Loader2,
  MapPin,
  ShieldCheck,
} from 'lucide-react';
import api from '../../services/api';
import { getPropertyCoverImage, formatPropertyPrice } from '../../utils/propertyHelpers';

const QUICK_HOURS = ['09:30', '11:00', '14:30', '16:00', '17:30'];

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

  // Synchronisation des données utilisateur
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

  // Fermeture par touche Échap & gestion scroll
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (error) setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!isAuthenticated) {
      onClose();
      navigate('/login', { state: { from: window.location.pathname } });
      return;
    }

    if (!formData.visit_date || !formData.visit_time || !formData.client_phone) {
      setError('Veuillez renseigner la date, l’heure et un contact téléphonique.');
      return;
    }

    setLoading(true);

    const isRentalProperty =
      isRental ||
      Boolean(property?.price_per_month) ||
      property?.listing_type === 'rental';

    const payload = {
      ...formData,
      rental_property_id: isRentalProperty ? property?.id : null,
      property_id: !isRentalProperty ? property?.id : null,
    };

    try {
      await api.post('/visit-requests', payload);
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        onClose();
      }, 2200);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Une erreur est survenue lors de l’enregistrement de votre demande.'
      );
    } finally {
      setLoading(false);
    }
  };

  const coverImage = getPropertyCoverImage ? getPropertyCoverImage(property) : null;
  const priceInfo = formatPropertyPrice ? formatPropertyPrice(property) : null;
  const locationLabel = [property?.quarter || property?.locality, property?.city || 'Abidjan']
    .filter(Boolean)
    .join(', ');

  const minDate = new Date().toISOString().split('T')[0];

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm transition-opacity"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-3xl max-w-lg w-full max-h-[92vh] flex flex-col shadow-2xl relative border border-slate-100 overflow-hidden"
      >
        {/* EN-TÊTE FIXE */}
        <div className="px-6 pt-6 pb-4 border-b border-slate-100 flex items-start justify-between bg-slate-50/50">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-semibold mb-1.5">
              <Calendar className="w-3.5 h-3.5" />
              <span>Visite sur site</span>
            </div>
            <h2 className="text-xl font-bold text-slate-900">Planifier un rendez-vous</h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="text-slate-400 hover:text-slate-600 w-8 h-8 rounded-full flex items-center justify-center hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* CONTENU DÉROULANT */}
        <div className="p-6 overflow-y-auto space-y-5">
          {/* CARTE RÉCAPITULATIF DU BIEN */}
          {property && (
            <div className="flex items-center gap-3.5 p-3 rounded-2xl bg-slate-50 border border-slate-200/70">
              {coverImage ? (
                <img
                  src={coverImage}
                  alt=""
                  className="w-16 h-16 rounded-xl object-cover shrink-0 border border-slate-200"
                />
              ) : (
                <div className="w-16 h-16 rounded-xl bg-slate-200 shrink-0 flex items-center justify-center text-slate-400">
                  <MapPin className="w-6 h-6" />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
                  {property?.listing_type === 'sale_land' ? 'Terrain' : 'Bien immobilier'}
                </p>
                <h3 className="font-bold text-slate-800 text-sm truncate">
                  {property.title || 'Propriété sélectionnée'}
                </h3>
                <div className="flex items-center gap-2 mt-0.5 text-xs text-slate-500">
                  <span className="truncate">{locationLabel}</span>
                  {priceInfo?.formattedAmount && (
                    <>
                      <span>•</span>
                      <span className="font-bold text-slate-900">{priceInfo.formattedAmount} FCFA</span>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* RETOUR SUCCÈS */}
          {success ? (
            <div className="py-8 text-center space-y-3">
              <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Demande confirmée</h3>
              <p className="text-sm text-slate-500 max-w-xs mx-auto">
                Votre créneau pour le <strong className="text-slate-800">{formData.visit_date}</strong> à{' '}
                <strong className="text-slate-800">{formData.visit_time}</strong> a été transmis à l'hôte.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="flex items-center gap-2.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs sm:text-sm rounded-xl p-3">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* DATE & HEURE */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Date souhaitée <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type="date"
                      name="visit_date"
                      min={minDate}
                      value={formData.visit_date}
                      onChange={handleChange}
                      required
                      className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-semibold text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                    />
                    <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Heure du passage <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type="time"
                      name="visit_time"
                      value={formData.visit_time}
                      onChange={handleChange}
                      required
                      className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-semibold text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                    />
                    <Clock className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                  </div>
                </div>
              </div>

              {/* CRÉNEAUX RAPIDES */}
              <div>
                <p className="text-[11px] font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">
                  Suggestions d'horaires
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_HOURS.map((hour) => (
                    <button
                      key={hour}
                      type="button"
                      onClick={() => setFormData((prev) => ({ ...prev, visit_time: hour }))}
                      className={`text-xs px-2.5 py-1 rounded-lg border font-medium transition ${
                        formData.visit_time === hour
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {hour}
                    </button>
                  ))}
                </div>
              </div>

              {/* COORDONNÉES */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Téléphone joignable <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type="tel"
                      name="client_phone"
                      placeholder="+225 0700000000"
                      value={formData.client_phone}
                      onChange={handleChange}
                      required
                      className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                    />
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Nom complet
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      name="client_name"
                      placeholder="Votre nom"
                      value={formData.client_name}
                      onChange={handleChange}
                      className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                    />
                    <User className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                  </div>
                </div>
              </div>

              {/* NOTE OPTIONNELLE */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Précisions pour le propriétaire (Optionnel)
                </label>
                <div className="relative">
                  <textarea
                    name="message"
                    rows="3"
                    placeholder="Disponibilité particulière, accompagnement..."
                    value={formData.message}
                    onChange={handleChange}
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none transition-all"
                  />
                  <MessageSquare className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                </div>
              </div>

              {/* GARANTIE SÉCURITÉ */}
              <div className="flex items-center gap-2 text-[11px] text-slate-400">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Vos coordonnées ne sont partagées qu'avec l'hôte vérifié du bien.</span>
              </div>

              {/* BOUTONS D'ACTION */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-5 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50 transition shadow-sm flex items-center gap-2 active:scale-95"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Transmission...</span>
                    </>
                  ) : (
                    <>
                      <Calendar className="w-4 h-4" />
                      <span>Confirmer le créneau</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}