import { useState, useEffect, useCallback } from 'react';
import {
  Flag,
  ExternalLink,
  Ban,
  Trash2,
  XCircle,
  CheckCircle2,
  Clock,
  AlertTriangle,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  X,
  User,
  Filter,
  ShieldAlert,
} from 'lucide-react';
import api from '../../services/api';

const STATUS_FILTERS = [
  { id: 'pending', label: 'En attente' },
  { id: 'resolved', label: 'Traités' },
  { id: 'dismissed', label: 'Ignorés' },
  { id: 'all', label: 'Tous' },
];

const REASON_OPTIONS = [
  { value: 'all', label: 'Tous les motifs' },
  { value: 'scam_fraud', label: 'Arnaque / Fraude' },
  { value: 'inappropriate_content', label: 'Contenu inapproprié' },
  { value: 'false_or_expired', label: 'Infos fausses ou expirée' },
  { value: 'duplicate', label: 'Annonce en double' },
  { value: 'spam', label: 'Spam' },
  { value: 'other', label: 'Autre' },
];

const STATUS_BADGES = {
  pending: {
    label: 'En attente',
    cls: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
    icon: Clock,
  },
  reviewed: {
    label: 'Examiné',
    cls: 'bg-sky-500/20 text-sky-300 border-sky-500/30',
    icon: ShieldAlert,
  },
  resolved: {
    label: 'Traité',
    cls: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
    icon: CheckCircle2,
  },
  dismissed: {
    label: 'Ignoré',
    cls: 'bg-slate-700/80 text-slate-300 border-slate-600',
    icon: XCircle,
  },
};

const formatDate = (iso) => {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
};

export default function AdminReportsTab({ onNotify, onStatsChange, refreshKey = 0 }) {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('pending');
  const [reasonFilter, setReasonFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, pages: 1, pending_count: 0 });
  const [busyReportId, setBusyReportId] = useState(null);

  // Modale de confirmation pour désactivation / suppression
  const [confirmModal, setConfirmModal] = useState(null); // { report, action: 'deactivate_offer' | 'delete_offer' }
  const [adminNotes, setAdminNotes] = useState('');
  const [isConfirming, setIsConfirming] = useState(false);

  const fetchReports = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/reports', {
        params: {
          status: statusFilter,
          reason: reasonFilter,
          page,
          per_page: 20,
        },
      });
      setReports(res.data?.reports || []);
      setPagination({
        total: res.data?.total || 0,
        pages: res.data?.pages || 1,
        pending_count: res.data?.pending_count || 0,
      });
    } catch {
      onNotify?.('Erreur lors du chargement des signalements.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, reasonFilter, page, onNotify]);

  useEffect(() => {
    fetchReports();
  }, [fetchReports, refreshKey]);

  const handleStatusFilterChange = (nextStatus) => {
    setStatusFilter(nextStatus);
    setPage(1);
  };

  const handleReasonFilterChange = (nextReason) => {
    setReasonFilter(nextReason);
    setPage(1);
  };

  const handleDismiss = async (report) => {
    setBusyReportId(report.id);
    try {
      await api.patch(`/admin/reports/${report.id}`, { status: 'dismissed' });
      onNotify?.('Signalement ignoré.');
      await fetchReports();
      onStatsChange?.();
    } catch (err) {
      onNotify?.(err.response?.data?.error || 'Impossible de mettre à jour le signalement.');
    } finally {
      setBusyReportId(null);
    }
  };

  const openConfirmModal = (report, action) => {
    setConfirmModal({ report, action });
    setAdminNotes(report.admin_notes || '');
  };

  const handleConfirmModeration = async () => {
    if (!confirmModal) return;
    setIsConfirming(true);
    try {
      const res = await api.patch(`/admin/reports/${confirmModal.report.id}`, {
        action: confirmModal.action,
        admin_notes: adminNotes.trim() || undefined,
      });
      const actionLabel =
        confirmModal.action === 'delete_offer'
          ? 'Offre supprimée et signalements résolus.'
          : 'Offre désactivée et signalements résolus.';
      onNotify?.(res.data?.message || actionLabel);
      setConfirmModal(null);
      setAdminNotes('');
      await fetchReports();
      onStatsChange?.();
    } catch (err) {
      onNotify?.(err.response?.data?.error || 'Erreur lors de la modération.');
    } finally {
      setIsConfirming(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* En-tête & Filtres */}
      <div className="bg-slate-800/80 rounded-3xl p-5 border border-slate-700/80 shadow-lg space-y-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-rose-500/20 text-rose-400 flex items-center justify-center border border-rose-500/30">
              <Flag className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-black text-white flex items-center gap-2">
                Signalements d'offres
                {pagination.pending_count > 0 && (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                    {pagination.pending_count} en attente
                  </span>
                )}
              </h2>
              <p className="text-xs text-slate-400">
                Consultez les alertes utilisateurs et modérez les annonces problématiques.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={fetchReports}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-700 text-slate-300 text-xs font-semibold border border-slate-700 transition cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Rafraîchir
          </button>
        </div>

        {/* Barre de filtres */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-700/70">
          {/* Pilules de statut */}
          <div className="flex flex-wrap items-center gap-2">
            {STATUS_FILTERS.map((sf) => {
              const active = statusFilter === sf.id;
              return (
                <button
                  key={sf.id}
                  type="button"
                  onClick={() => handleStatusFilterChange(sf.id)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                    active
                      ? 'bg-rose-600 text-white shadow-sm shadow-rose-600/30'
                      : 'bg-slate-900/70 text-slate-400 hover:text-white hover:bg-slate-700/70 border border-slate-700/60'
                  }`}
                >
                  {sf.label}
                </button>
              );
            })}
          </div>

          {/* Filtre par motif */}
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-400 shrink-0" />
            <select
              value={reasonFilter}
              onChange={(e) => handleReasonFilterChange(e.target.value)}
              aria-label="Filtrer par motif"
              className="bg-slate-900 border border-slate-700 text-slate-200 text-xs font-semibold rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-rose-500/40"
            >
              {REASON_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Tableau responsive */}
      <div className="bg-slate-800/80 rounded-3xl border border-slate-700/80 shadow-lg overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-400 text-sm">
            Chargement des signalements…
          </div>
        ) : reports.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
            <p className="text-sm font-bold text-white">Aucun signalement trouvé</p>
            <p className="text-xs text-slate-400">
              Aucun signalement ne correspond aux filtres sélectionnés.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-700/80 bg-slate-900/60 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  <th className="px-5 py-3.5">Offre signalée</th>
                  <th className="px-5 py-3.5">Motif & Détails</th>
                  <th className="px-4 py-3.5 text-center">Total</th>
                  <th className="px-4 py-3.5">Date</th>
                  <th className="px-4 py-3.5">Statut</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/60 text-sm">
                {reports.map((report) => {
                  const statusCfg = STATUS_BADGES[report.status] || STATUS_BADGES.pending;
                  const StatusIcon = statusCfg.icon;
                  const offer = report.offer;
                  const offerTitle = offer?.title || report.offer_title_snapshot || 'Offre sans titre';
                  const offerExists = Boolean(offer);
                  const offerIsActive = Boolean(offer?.is_active);
                  const isBusy = busyReportId === report.id;
                  const totalCount = report.total_reports_for_offer || 1;

                  return (
                    <tr
                      key={report.id}
                      className="hover:bg-slate-700/30 transition align-top"
                    >
                      {/* Offre signalée */}
                      <td className="px-5 py-4 max-w-[260px]">
                        <div className="space-y-1">
                          {offerExists && offer.detail_url ? (
                            <a
                              href={offer.detail_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-bold text-white hover:text-rose-400 transition inline-flex items-start gap-1.5 group"
                            >
                              <span className="line-clamp-2">{offerTitle}</span>
                              <ExternalLink className="w-3.5 h-3.5 shrink-0 mt-0.5 text-slate-400 group-hover:text-rose-400" />
                            </a>
                          ) : (
                            <span className="font-bold text-slate-400 line-through">
                              {offerTitle}
                            </span>
                          )}

                          <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-400">
                            {offer?.author?.name && (
                              <span className="inline-flex items-center gap-1">
                                <User className="w-3 h-3" />
                                {offer.author.name}
                              </span>
                            )}
                            {!offerExists ? (
                              <span className="px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 font-semibold">
                                Offre supprimée
                              </span>
                            ) : !offerIsActive ? (
                              <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-semibold">
                                Désactivée
                              </span>
                            ) : (
                              <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 font-semibold">
                                Active
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Motif & Détails */}
                      <td className="px-5 py-4 max-w-[320px]">
                        <div className="space-y-1.5">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg text-xs font-bold bg-rose-500/15 text-rose-300 border border-rose-500/25">
                            <Flag className="w-3 h-3" />
                            {report.reason_label || report.reason}
                          </span>
                          {report.details ? (
                            <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-wrap break-words bg-slate-900/60 px-2.5 py-1.5 rounded-lg border border-slate-700/60">
                              {report.details}
                            </p>
                          ) : (
                            <p className="text-[11px] text-slate-500 italic">
                              Aucun détail supplémentaire.
                            </p>
                          )}
                          <p className="text-[11px] text-slate-400">
                            Signalé par :{' '}
                            <span className="text-slate-300 font-medium">
                              {report.reporter?.name || report.reporter?.email || 'Visiteur anonyme'}
                            </span>
                          </p>
                        </div>
                      </td>

                      {/* Nombre total de signalements */}
                      <td className="px-4 py-4 text-center">
                        <span
                          title={`${totalCount} signalement(s) au total pour cette offre`}
                          className={`inline-flex items-center justify-center min-w-[2rem] px-2 py-1 rounded-xl text-xs font-black border ${
                            totalCount >= 3
                              ? 'bg-rose-500/25 text-rose-300 border-rose-500/40'
                              : totalCount === 2
                              ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                              : 'bg-slate-900/70 text-slate-300 border-slate-700'
                          }`}
                        >
                          {totalCount}
                        </span>
                      </td>

                      {/* Date */}
                      <td className="px-4 py-4 text-xs text-slate-400 whitespace-nowrap">
                        {formatDate(report.created_at)}
                      </td>

                      {/* Statut */}
                      <td className="px-4 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-bold border ${statusCfg.cls}`}
                        >
                          <StatusIcon className="w-3.5 h-3.5" />
                          {statusCfg.label}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-4 text-right whitespace-nowrap">
                        <div className="inline-flex flex-wrap justify-end items-center gap-1.5">
                          {offerExists && offer.detail_url && (
                            <a
                              href={offer.detail_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="Voir l'offre"
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                              <span className="hidden xl:inline">Voir</span>
                            </a>
                          )}

                          {report.status !== 'dismissed' && report.status !== 'resolved' && (
                            <button
                              type="button"
                              onClick={() => handleDismiss(report)}
                              disabled={isBusy}
                              title="Ignorer ce signalement"
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-700/80 hover:bg-slate-600 text-slate-200 text-xs font-semibold transition cursor-pointer disabled:opacity-50"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                              <span>Ignorer</span>
                            </button>
                          )}

                          {offerExists && offerIsActive && (
                            <button
                              type="button"
                              onClick={() => openConfirmModal(report, 'deactivate_offer')}
                              disabled={isBusy}
                              title="Désactiver / masquer l'offre"
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30 text-xs font-semibold transition cursor-pointer disabled:opacity-50"
                            >
                              <Ban className="w-3.5 h-3.5" />
                              <span>Désactiver</span>
                            </button>
                          )}

                          {offerExists && (
                            <button
                              type="button"
                              onClick={() => openConfirmModal(report, 'delete_offer')}
                              disabled={isBusy}
                              title="Supprimer définitivement l'offre"
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-600/20 hover:bg-rose-600/35 text-rose-300 border border-rose-500/30 text-xs font-semibold transition cursor-pointer disabled:opacity-50"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Supprimer</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div className="flex items-center justify-between px-5 py-3.5 border-t border-slate-700/80 bg-slate-900/50 text-xs text-slate-400">
            <span>
              Page <strong className="text-white">{page}</strong> sur{' '}
              <strong className="text-white">{pagination.pages}</strong> ({pagination.total}{' '}
              résultat{pagination.total > 1 ? 's' : ''})
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1 || loading}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold border border-slate-700 disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                Précédent
              </button>
              <button
                type="button"
                onClick={() => setPage((p) => Math.min(pagination.pages, p + 1))}
                disabled={page >= pagination.pages || loading}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold border border-slate-700 disabled:opacity-40 cursor-pointer"
              >
                Suivant
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modale de confirmation de modération (Désactiver / Supprimer l'offre) */}
      {confirmModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-slate-800 rounded-3xl max-w-md w-full p-6 border border-slate-700 shadow-2xl relative space-y-4">
            <button
              type="button"
              onClick={() => !isConfirming && setConfirmModal(null)}
              className="absolute top-5 right-5 text-slate-400 hover:text-white cursor-pointer"
              aria-label="Fermer"
            >
              <X className="w-5 h-5" />
            </button>

            <div
              className={`w-11 h-11 rounded-2xl flex items-center justify-center ${
                confirmModal.action === 'delete_offer'
                  ? 'bg-rose-500/20 text-rose-400'
                  : 'bg-amber-500/20 text-amber-400'
              }`}
            >
              <AlertTriangle className="w-6 h-6" />
            </div>

            <div>
              <h3 className="text-lg font-black text-white">
                {confirmModal.action === 'delete_offer'
                  ? 'Supprimer définitivement cette offre ?'
                  : 'Désactiver cette offre ?'}
              </h3>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Offre concernée :{' '}
                <strong className="text-slate-200">
                  {confirmModal.report.offer?.title || confirmModal.report.offer_title_snapshot}
                </strong>
                .{' '}
                {confirmModal.action === 'delete_offer'
                  ? "Cette action est irréversible et retirera l'annonce de la plateforme."
                  : "L'annonce ne sera plus visible publiquement par les utilisateurs."}{' '}
                Tous les signalements ouverts liés à cette offre passeront automatiquement au
                statut <strong className="text-emerald-300">Traité</strong>.
              </p>
            </div>

            <div>
              <label
                htmlFor="admin-moderation-notes"
                className="block text-xs font-semibold text-slate-300 mb-1.5"
              >
                Note interne de modération (optionnel)
              </label>
              <textarea
                id="admin-moderation-notes"
                rows={3}
                maxLength={500}
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                placeholder="Ex: Photos frauduleuses confirmées, annonce masquée…"
                className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-rose-500/40 resize-none"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConfirmModal(null)}
                disabled={isConfirming}
                className="px-4 py-2 rounded-xl bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs font-bold transition cursor-pointer disabled:opacity-50"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={handleConfirmModeration}
                disabled={isConfirming}
                className={`px-4 py-2 rounded-xl text-white text-xs font-bold transition cursor-pointer disabled:opacity-50 ${
                  confirmModal.action === 'delete_offer'
                    ? 'bg-rose-600 hover:bg-rose-700'
                    : 'bg-amber-600 hover:bg-amber-700'
                }`}
              >
                {isConfirming
                  ? 'Traitement…'
                  : confirmModal.action === 'delete_offer'
                  ? "Confirmer la suppression"
                  : "Confirmer la désactivation"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
