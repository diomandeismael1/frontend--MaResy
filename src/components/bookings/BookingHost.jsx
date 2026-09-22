// src/components/bookings/HostBookings.jsx
import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchHostBookings } from '../../features/bookings/bookingsSlice';

const HostBookings = () => {
  const dispatch = useDispatch();
  const { hostBookings, loading, error } = useSelector((state) => state.bookings);

  useEffect(() => {
    dispatch(fetchHostBookings());
  }, [dispatch]);

  if (loading.hostBookings) {
    return <div className="p-4 text-gray-500">Chargement des réservations...</div>;
  }

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">
        Réservations Reçues (Hôte)
      </h2>

      {error && (
        <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg">{error}</div>
      )}

      {hostBookings.length === 0 ? (
        <p className="text-gray-500">Aucune réservation reçue pour le moment.</p>
      ) : (
        <div className="overflow-x-auto bg-white rounded-xl shadow border border-gray-200">
          <table className="w-full text-left text-sm text-gray-600">
            <thead className="bg-gray-50 text-gray-700 uppercase text-xs">
              <tr>
                <th className="px-6 py-3">Réf</th>
                <th className="px-6 py-3">Client</th>
                <th className="px-6 py-3">Arrivée</th>
                <th className="px-6 py-3">Départ</th>
                <th className="px-6 py-3">Statut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {hostBookings.map((b) => (
                <tr key={b.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 font-medium text-gray-900">#{b.id}</td>
                  <td className="px-6 py-4">
                    {b.client_name || b.user_id || 'Client'}
                  </td>
                  <td className="px-6 py-4">{b.check_in}</td>
                  <td className="px-6 py-4">{b.check_out}</td>
                  <td className="px-6 py-4">
                    <span
                      className={`px-2.5 py-1 text-xs rounded-full font-medium ${
                        b.status === 'cancelled'
                          ? 'bg-red-100 text-red-700'
                          : 'bg-green-100 text-green-700'
                      }`}
                    >
                      {b.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default HostBookings;