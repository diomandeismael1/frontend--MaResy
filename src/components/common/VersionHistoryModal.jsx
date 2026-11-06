import { useEffect, useState } from 'react';
import { History, X, AlertTriangle, FileText, Archive } from 'lucide-react';
import api from '../../services/api';

export default function VersionHistoryModal({ isOpen, onClose, title = "Historique des versions", historyEndpoint }) {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!isOpen || !historyEndpoint) return;
    setLoading(true);
    setError(null);
    api.get(historyEndpoint)
      .then((res) => {
        setHistory(Array.isArray(res.data) ? res.data : []);
      })
      .catch((err) => {
        console.error("Erreur chargement historique :", err);
        setError(err.response?.data?.error || "Impossible de charger l'historique des versions.");
      })
      .finally(() => setLoading(false));
  }, [isOpen, historyEndpoint]);

  if (!isOpen) return null;

  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/C';
    const d = new Date(dateStr);
    return isNaN(d.getTime()) ? 'N/C' : d.toLocaleString('fr-FR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-fadeIn">
      <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden border border-slate-100 flex flex-col max-h-[90vh]">
        {/* HEADER */}
        <div className="px-6 py-5 bg-gradient-to-r from-slate-900 to-slate-800 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <History className="w-6 h-6 text-slate-300" />
            <div>
              <h2 className="text-xl font-bold">{title}</h2>
              <p className="text-xs text-slate-300">Rétention automatique : 2 dernières versions consécutives</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* CONTENT */}
        <div className="p-6 overflow-y-auto space-y-4 flex-1">
          {loading && (
            <div className="py-12 flex flex-col items-center justify-center text-slate-400">
              <div className="w-10 h-10 border-4 border-rose-500 border-t-transparent rounded-full animate-spin mb-3"></div>
              <p className="text-sm">Chargement des versions...</p>
            </div>
          )}

          {error && (
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {!loading && !error && history.length === 0 && (
            <div className="py-12 text-center text-slate-400">
              <FileText className="w-10 h-10 mx-auto mb-2 text-slate-300" />
              <p className="text-base font-semibold text-slate-700">Aucune version trouvée</p>
              <p className="text-sm">Les modifications futures seront archivées ici.</p>
            </div>
          )}

          {!loading && !error && history.map((item, idx) => {
            const isActive = Boolean(item.is_active);
            const isLatest = idx === 0;

            return (
              <div
                key={item.id || idx}
                className={`rounded-2xl border p-5 transition ${
                  isActive
                    ? 'border-emerald-200 bg-emerald-50/40 shadow-sm'
                    : 'border-slate-200 bg-slate-50 opacity-90'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-black px-2.5 py-1 rounded-xl bg-slate-800 text-white">
                      Version {item.version || 1}
                    </span>
                    {isActive ? (
                      <span className="text-xs font-semibold px-2.5 py-1 rounded-xl bg-emerald-100 text-emerald-800 border border-emerald-300">
                        ● Version Active (Courante)
                      </span>
                    ) : (
                      <span className="text-xs font-semibold px-2.5 py-1 rounded-xl bg-slate-200 text-slate-700 border border-slate-300 inline-flex items-center gap-1">
                        <Archive className="w-3.5 h-3.5" />
                        <span>Version Archivée</span>
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-slate-500 font-medium">
                    {formatDate(item.updated_at || item.created_at)}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-600 bg-white/80 p-3 rounded-xl border border-slate-100">
                  {item.first_name !== undefined && (
                    <div><span className="font-semibold text-slate-700">Nom :</span> {item.first_name} {item.last_name}</div>
                  )}
                  {item.email !== undefined && (
                    <div><span className="font-semibold text-slate-700">Email :</span> {item.email}</div>
                  )}
                  {item.phone !== undefined && (
                    <div><span className="font-semibold text-slate-700">Téléphone :</span> {item.phone || 'Non renseigné'}</div>
                  )}
                  {item.title !== undefined && (
                    <div className="col-span-full"><span className="font-semibold text-slate-700">Titre :</span> {item.title}</div>
                  )}
                  {item.price_per_night !== undefined && (
                    <div><span className="font-semibold text-slate-700">Prix / nuit :</span> {Number(item.price_per_night).toLocaleString('fr-FR')} FCFA</div>
                  )}
                  {item.price_per_month !== undefined && (
                    <div><span className="font-semibold text-slate-700">Loyer mensuel :</span> {Number(item.price_per_month).toLocaleString('fr-FR')} FCFA</div>
                  )}
                  {item.city !== undefined && (
                    <div><span className="font-semibold text-slate-700">Ville :</span> {item.city}</div>
                  )}
                  {item.num_rooms !== undefined && (
                    <div><span className="font-semibold text-slate-700">Pièces :</span> {item.num_rooms}</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* FOOTER */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold text-sm transition"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
}
