import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';

export default function HostVisitsView() {
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchVisits = async () => {
    try {
      setLoading(true);
      const res = await api.get('/visit-requests/host');
      setVisits(res.data.visit_requests || []);
    } catch (err) {
      setError("Impossible de charger les demandes de visite.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVisits();
  }, []);

  const handleStatusChange = async (visitId, newStatus) => {
    try {
      await api.put(`/visit-requests/${visitId}/status`, { status: newStatus });
      setVisits((prev) =>
        prev.map((v) => (v.id === visitId ? { ...v, status: newStatus } : v))
      );
    } catch (err) {
      alert("Erreur lors de la mise à jour du statut");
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
      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${current.style}`}>
        {current.label}
      </span>
    );
  };

  if (loading) return <div className="p-8 text-center text-slate-500">Chargement des visites...</div>;
  if (error) return <div className="p-8 text-center text-red-500">{error}</div>;

  return (
    <div className="max-w-6xl mx-auto p-6">
      <h1 className="text-2xl font-bold text-slate-800 mb-6">Demandes de visites reçues</h1>

      {visits.length === 0 ? (
        <p className="text-slate-500">Aucune demande de visite enregistrée pour le moment.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visits.map((visit) => {
            const property = visit.property || visit.rental_property;
            const propertyTitle = property?.title || visit.property_title || 'Logement';
            const propertyId = property?.id || visit.property_id || visit.rental_property_id;

            return (
              <div key={visit.id} className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start mb-3 gap-2">
                    {propertyId ? (
                      <Link
                        to={`/properties/${propertyId}`}
                        className="font-bold text-slate-800 hover:text-rose-600 transition-colors line-clamp-2"
                        title={propertyTitle}
                      >
                        {propertyTitle}
                      </Link>
                    ) : (
                      <h3 className="font-bold text-slate-800 line-clamp-2">
                        {propertyTitle}
                      </h3>
                    )}
                    <div className="shrink-0">{getStatusBadge(visit.status)}</div>
                  </div>

                  <div className="space-y-1.5 text-sm text-slate-600 mb-4">
                    <p>🗓️ <strong>Date :</strong> {visit.visit_date} {visit.visit_time && `(${visit.visit_time})`}</p>
                    <p>👤 <strong>Client :</strong> {visit.client_name || 'Non spécifié'}</p>
                    <p>📞 <strong>Téléphone :</strong> {visit.client_phone}</p>
                    {visit.client_email && <p>✉️ <strong>Email :</strong> {visit.client_email}</p>}
                    {visit.message && (
                      <p className="italic text-slate-500 bg-slate-50 p-2.5 rounded-xl mt-2 text-xs">
                        "{visit.message}"
                      </p>
                    )}
                  </div>
                </div>

                {/* Actions rapide si en attente */}
                {visit.status === 'pending' && (
                  <div className="flex gap-2 pt-3 border-t border-slate-100">
                    <button
                      onClick={() => handleStatusChange(visit.id, 'confirmed')}
                      className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white py-2 rounded-xl text-xs font-semibold transition-all"
                    >
                      Accepter
                    </button>
                    <button
                      onClick={() => handleStatusChange(visit.id, 'rejected')}
                      className="flex-1 bg-rose-500 hover:bg-rose-600 text-white py-2 rounded-xl text-xs font-semibold transition-all"
                    >
                      Refuser
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}