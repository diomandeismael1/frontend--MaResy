// src/components/bookings/BookingHost.jsx (HostBookings)
import React, { useEffect, useState, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Coins, Calendar, Moon, Search, Home, Phone, ArrowRight, FileText } from 'lucide-react';
import { fetchHostBookings } from '../../features/bookings/bookingSlice';
import BookingReceiptModal from './BookingReceiptModal';

const formatFCFA = (val) => {
  if (val === null || val === undefined) return '0 FCFA';
  return `${Number(val).toLocaleString('fr-FR')} FCFA`;
};

const HostBookings = () => {
  const dispatch = useDispatch();
  const { hostBookings, loading, error } = useSelector((state) => state.bookings);
  const [selectedReceipt, setSelectedReceipt] = useState(null);
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    dispatch(fetchHostBookings());
  }, [dispatch]);

  // Statistiques financières et d'occupation pour l'hôte
  const stats = useMemo(() => {
    let totalRevenue = 0;
    let totalNights = 0;
    let activeCount = 0;

    hostBookings.forEach((b) => {
      if (b.status !== 'cancelled') {
        const earnings = Number(b.net_earnings || b.amount_paid || b.payment?.amount || b.total_price || 0);
        totalRevenue += earnings;
        totalNights += Number(b.nights || 0);
        activeCount += 1;
      }
    });

    return { totalRevenue, totalNights, activeCount, totalBookings: hostBookings.length };
  }, [hostBookings]);

  // Filtrage des réservations
  const filteredBookings = useMemo(() => {
    return hostBookings.filter((b) => {
      const matchesStatus = filterStatus === 'all' || b.status === filterStatus;
      const clientName = `${b.client?.first_name || ''} ${b.client?.last_name || ''}`.toLowerCase();
      const propTitle = (b.property?.title || '').toLowerCase();
      const q = searchQuery.toLowerCase();
      const matchesSearch = !q || clientName.includes(q) || propTitle.includes(q) || (b.id && b.id.includes(q));
      return matchesStatus && matchesSearch;
    });
  }, [hostBookings, filterStatus, searchQuery]);

  return (
    <div className="min-h-screen bg-slate-50/60 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Titre & Sous-titre */}
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Réservations Reçues (Espace Hôte)
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Suivez les séjours de vos voyageurs, vos gains nets perçus et les coordonnées de vos clients.
          </p>
        </div>

        {/* Cartes KPI / Statistiques Hôte */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Revenus Perçus</p>
              <p className="text-2xl font-black text-emerald-600 mt-1">{formatFCFA(stats.totalRevenue)}</p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Coins className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Séjours Confirmés</p>
              <p className="text-2xl font-black text-indigo-600 mt-1">{stats.activeCount}</p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Calendar className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Nuitées Louées</p>
              <p className="text-2xl font-black text-slate-800 mt-1">{stats.totalNights} nuits</p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-slate-50 text-slate-700 flex items-center justify-center">
              <Moon className="w-6 h-6" />
            </div>
          </div>
        </div>

        {/* Barre de recherche et filtres */}
        <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="relative w-full sm:w-80">
            <input
              type="text"
              placeholder="Rechercher par voyageur ou résidence..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-xs font-medium pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            {['all', 'confirmed', 'cancelled'].map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setFilterStatus(status)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition capitalize ${
                  filterStatus === status
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {status === 'all' ? 'Toutes' : status === 'confirmed' ? 'Confirmées' : 'Annulées'}
              </button>
            ))}
          </div>
        </div>

        {/* Message d'erreur */}
        {error && (
          <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-2xl text-sm">
            {error}
          </div>
        )}

        {/* Tableau ou état vide */}
        {loading.hostBookings ? (
          <div className="p-16 text-center">
            <div className="animate-spin rounded-full h-10 w-10 border-4 border-indigo-600 border-t-transparent mx-auto"></div>
            <p className="mt-4 text-sm text-slate-500 font-medium">Chargement des réservations reçues...</p>
          </div>
        ) : filteredBookings.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-100 shadow-sm">
            <Home className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-800">Aucune réservation trouvée</h3>
            <p className="text-xs text-slate-400 mt-1">
              Les réservations confirmées de vos résidences apparaîtront ici dès qu'un voyageur réserve.
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="px-6 py-4 font-bold">Réf / Logement</th>
                    <th className="px-6 py-4 font-bold">Client / Voyageur</th>
                    <th className="px-6 py-4 font-bold">Dates de Séjour</th>
                    <th className="px-6 py-4 font-bold">Montant Net Reçu</th>
                    <th className="px-6 py-4 font-bold">Statut</th>
                    <th className="px-6 py-4 font-bold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredBookings.map((b) => {
                    const client = b.client || {};
                    const clientFullName = `${client.first_name || ''} ${client.last_name || ''}`.trim() || 'Client';
                    const propTitle = b.property?.title || 'Résidence';
                    const earnings = b.net_earnings || b.amount_paid || b.payment?.amount || b.total_price;
                    const txnRef = b.payment?.transaction_ref || b.payment_reference || b.reference || `TXN-${b.id?.slice(0, 8).toUpperCase()}`;

                    return (
                      <tr key={b.id} className="hover:bg-slate-50/80 transition-colors">
                        {/* Logement & Réf */}
                        <td className="px-6 py-4">
                          <p className="font-bold text-slate-900">{propTitle}</p>
                          <p className="text-[11px] font-mono text-indigo-600 mt-0.5">
                            {txnRef}
                          </p>
                        </td>

                        {/* Client */}
                        <td className="px-6 py-4">
                          <p className="font-bold text-slate-800">{clientFullName}</p>
                          <p className="text-[11px] text-slate-400">{client.email || 'Email non fourni'}</p>
                          {client.phone && (
                            <p className="text-[11px] text-slate-500 font-mono mt-0.5 flex items-center gap-1">
                              <Phone className="w-3 h-3" />
                              <span>{client.phone}</span>
                            </p>
                          )}
                        </td>

                        {/* Dates */}
                        <td className="px-6 py-4">
                          <p className="font-semibold text-slate-800 inline-flex items-center gap-1">
                            <span>{b.check_in}</span>
                            <ArrowRight className="w-3 h-3 text-slate-400" />
                            <span>{b.check_out}</span>
                          </p>
                          <p className="text-[10px] text-slate-400 mt-0.5">
                            {b.nights || 1} nuit{(b.nights || 1) > 1 ? 's' : ''}
                          </p>
                        </td>

                        {/* Montant Net */}
                        <td className="px-6 py-4">
                          <p className="font-black text-emerald-600 text-sm">
                            {formatFCFA(earnings)}
                          </p>
                          {b.is_deposit && (
                            <span className="text-[10px] text-amber-600 font-semibold block">
                              (Acompte 25% encaissé)
                            </span>
                          )}
                        </td>

                        {/* Statut */}
                        <td className="px-6 py-4">
                          <span
                            className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                              b.status === 'confirmed'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-rose-50 text-rose-700 border border-rose-200'
                            }`}
                          >
                            {b.status === 'confirmed' ? 'Confirmée' : 'Annulée'}
                          </span>
                          {b.status === 'cancelled' && b.cancellation_reason && (
                            <p
                              className="text-[10px] text-rose-700 font-medium italic mt-1 max-w-[170px] truncate"
                              title={`Motif : ${b.cancellation_reason}`}
                            >
                              Motif : « {b.cancellation_reason} »
                            </p>
                          )}
                        </td>

                        {/* Actions */}
                        <td className="px-6 py-4 text-right">
                          <button
                            type="button"
                            onClick={() => setSelectedReceipt(b)}
                            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition inline-flex items-center gap-1"
                          >
                            <FileText className="w-3.5 h-3.5" /> Reçu
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* MODALE DE REÇU HÔTE */}
      {selectedReceipt && (
        <BookingReceiptModal
          booking={selectedReceipt}
          receipt={selectedReceipt.payment}
          onClose={() => setSelectedReceipt(null)}
        />
      )}
    </div>
  );
};

export default HostBookings;