import { useEffect, useState } from 'react';
import api from '../../services/api';

export default function ClientVisitsView() {
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchMyVisits = async () => {
    try {
      setLoading(true);
      const res = await api.get('/visit-requests/my-requests');
      setVisits(res.data.visit_requests);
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
      pending: { label: "En attente", style: "bg-amber-100 text-amber-800" },
      confirmed: { label: "Confirmée", style: "bg-emerald-100 text-emerald-800" },
      rejected: { label: "Refusée", style: "bg-rose-100 text-rose-800" },
      cancelled: { label: "Annulée", style: "bg-slate-100 text-slate-600" },
      completed: { label: "Effectuée", style: "bg-blue-100 text-blue-800" },
    };

    const current = config[status] || { label: status, style: "bg-slate-100 text-slate-700" };
    return (
      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${current.style}`}>
        {current.label}
      </span>
    );
  };

  if (loading) return <div className="p-8 text-center text-slate-500">Chargement de vos demandes...</div>;
  if (error) return <div className="p-8 text-center text-red-500">{error}</div>;

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-2xl font-bold text-slate-800 mb-6">Mes demandes de visites Envoyées</h1>

      {visits.length === 0 ? (
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-8 text-center">
          <p className="text-slate-500">Vous n'avez soumis aucune demande de visite pour le moment.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {visits.map((visit) => {
            const property = visit.rental_property || visit.property;

            return (
              <div
                key={visit.id}
                className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex flex-col sm:flex-row justify-between sm:items-center gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-3">
                    <h3 className="font-bold text-slate-800">
                      {property?.title || 'Logement non spécifié'}
                    </h3>
                    {getStatusBadge(visit.status)}
                  </div>

                  <p className="text-sm text-slate-600">
                    🗓️ <strong>Date prévue :</strong> {visit.visit_date} {visit.visit_time && `(${visit.visit_time})`}
                  </p>

                  <p className="text-xs text-slate-400">
                    Demande faite le : {new Date(visit.created_at).toLocaleDateString('fr-FR')}
                  </p>

                  {visit.host_notes && (
                    <p className="text-xs text-amber-700 bg-amber-50 p-2 rounded-lg mt-2">
                      💬 <strong>Note de l'hôte :</strong> {visit.host_notes}
                    </p>
                  )}
                </div>

                {/* Option d'annulation si la demande est en attente ou confirmée */}
                {['En attente', 'Confirmée'].includes(visit.status) && (
                  <button
                    onClick={() => handleCancel(visit.id)}
                    className="self-start sm:self-center px-4 py-2 border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold rounded-xl transition-all"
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