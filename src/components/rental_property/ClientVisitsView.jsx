import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Clock, MapPin, Building, AlertCircle } from 'lucide-react';
import api from '../../services/api';
import { formatPropertyPrice, getListingBadge, getPropertyCoverImage } from '../../utils/propertyHelpers';

export default function ClientVisitsView() {
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchMyVisits = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.get('/visit-requests/my-requests');
      setVisits(res.data?.visit_requests || []);
    } catch (err) {
      setError("Impossible de charger vos demandes de visite.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyVisits();
  }, []);

  const handleCancel = async (visitId) => {
    if (!window.confirm("Souhaitez-vous vraiment annuler cette demande de visite ?")) return;

    try {
      await api.put(`/visit-requests/${visitId}/cancel`);
      setVisits((prev) =>
        prev.map((v) => (v.id === visitId ? { ...v, status: 'cancelled' } : v))
      );
    } catch (err) {
      alert("Erreur lors de l'annulation de la demande.");
    }
  };

  const getStatusBadge = (status) => {
    const config = {
      pending: { label: "En attente", style: "bg-amber-100 text-amber-800 border-amber-200" },
      confirmed: { label: "Confirmée", style: "bg-emerald-100 text-emerald-800 border-emerald-200" },
      rejected: { label: "Refusée", style: "bg-rose-100 text-rose-800 border-rose-200" },
      cancelled: { label: "Annulée", style: "bg-slate-100 text-slate-600 border-slate-200" },
      completed: { label: "Effectuée", style: "bg-blue-100 text-blue-800 border-blue-200" },
    };

    const current = config[status] || { label: status, style: "bg-slate-100 text-slate-700 border-slate-200" };
    return (
      <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${current.style}`}>
        {current.label}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto p-8 text-center text-slate-500">
        <div className="w-9 h-9 border-3 border-slate-700 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-sm font-medium">Chargement de vos demandes de visite...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="bg-rose-50 border border-rose-200 text-rose-700 rounded-2xl p-4 flex items-center gap-3">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <p className="text-sm">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 lg:p-8">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Mes demandes de visites envoyées
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Suivez le statut de vos demandes de visite sur les logements et terrains
        </p>
      </div>

      {visits.length === 0 ? (
        <div className="bg-slate-50 border border-dashed border-slate-200 rounded-3xl p-12 text-center">
          <div className="w-14 h-14 mx-auto mb-4 bg-white rounded-2xl shadow-sm flex items-center justify-center text-slate-400">
            <Building className="w-7 h-7 text-slate-300" />
          </div>
          <h3 className="text-base font-bold text-slate-700 mb-1">
            Aucune demande de visite enregistrée
          </h3>
          <p className="text-sm text-slate-500 max-w-sm mx-auto mb-6">
            Vous n'avez soumis aucune demande de visite pour le moment.
          </p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition"
          >
            Explorer les logements
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {visits.map((visit) => {
            // Extraction robuste de l'annonce liée (Property unifiée ou ancienne RentalProperty)
            const property = visit.property || visit.rental_property;

            const propertyTitle =
              property?.title ||
              visit.property_title ||
              'Logement en location';

            const propertyId = property?.id || visit.property_id || visit.rental_property_id;

            const locationText =
              [property?.locality || property?.quarter, property?.city]
                .filter(Boolean)
                .join(', ') || property?.city || 'Abidjan';

            const badgeConfig = getListingBadge(property || 'rental');
            const priceInfo = property ? formatPropertyPrice(property) : null;

            // Image miniature
            const imageUrl = getPropertyCoverImage(property);

            return (
              <div
                key={visit.id}
                className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm hover:shadow-md transition-shadow flex flex-col sm:flex-row justify-between sm:items-center gap-5"
              >
                {/* BLOC INFOS VISITE & LOGEMENT */}
                <div className="flex items-start gap-4 min-w-0">
                  {/* Miniature du logement */}
                  <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden bg-slate-100 shrink-0 border border-slate-100 relative">
                    {imageUrl ? (
                      <img
                        src={imageUrl}
                        alt={propertyTitle}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-3xl">
                        {badgeConfig.emoji}
                      </div>
                    )}
                  </div>

                  <div className="space-y-1.5 min-w-0 flex-1">
                    {/* Titre & Statut */}
                    <div className="flex flex-wrap items-center gap-2.5">
                      {propertyId ? (
                        <Link
                          to={`/properties/${propertyId}`}
                          className="font-bold text-slate-900 text-base hover:text-rose-600 transition-colors line-clamp-1"
                          title={propertyTitle}
                        >
                          {propertyTitle}
                        </Link>
                      ) : (
                        <h3 className="font-bold text-slate-900 text-base line-clamp-1">
                          {propertyTitle}
                        </h3>
                      )}
                      {getStatusBadge(visit.status)}
                    </div>

                    {/* Localisation & Prix */}
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 font-medium">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        {locationText}
                      </span>
                      {priceInfo && (
                        <span className="text-slate-800 font-bold bg-slate-100 px-2 py-0.5 rounded-md">
                          💰 {priceInfo.full}
                        </span>
                      )}
                    </div>

                    {/* Rendez-vous prévu */}
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600 pt-1">
                      <span className="flex items-center gap-1 font-semibold text-slate-700">
                        <Calendar className="w-3.5 h-3.5 text-rose-500" />
                        {visit.visit_date}
                      </span>
                      {visit.visit_time && (
                        <span className="flex items-center gap-1 text-slate-500">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          {visit.visit_time}
                        </span>
                      )}
                      <span className="text-slate-400 text-[11px]">
                        (Demandée le {new Date(visit.created_at).toLocaleDateString('fr-FR')})
                      </span>
                    </div>

                    {/* Message / Notes de l'hôte */}
                    {visit.host_notes && (
                      <p className="text-xs text-amber-800 bg-amber-50/80 border border-amber-200/60 p-2.5 rounded-xl mt-2">
                        💬 <strong>Note de l'hôte :</strong> {visit.host_notes}
                      </p>
                    )}
                  </div>
                </div>

                {/* BOUTON D'ANNULATION */}
                {['pending', 'confirmed'].includes(visit.status) && (
                  <button
                    onClick={() => handleCancel(visit.id)}
                    className="self-start sm:self-center px-4 py-2 border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold rounded-xl transition-all shrink-0 active:scale-95"
                  >
                    Annuler la demande
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
