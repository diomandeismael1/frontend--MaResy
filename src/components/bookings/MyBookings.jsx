// src/components/bookings/MyBookings.jsx
import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchMyBookings,
  cancelBooking,
} from '../../features/bookings/bookingsSlice';

const MyBookings = () => {
  const dispatch = useDispatch();
  const { myBookings, loading, error } = useSelector((state) => state.bookings);

  useEffect(() => {
    dispatch(fetchMyBookings());
  }, [dispatch]);

  const handleCancel = (bookingId) => {
    if (window.confirm('Voulez-vous vraiment annuler cette réservation ?')) {
      dispatch(cancelBooking(bookingId));
    }
  };

  if (loading.myBookings) {
    return <div className="p-4 text-gray-500">Chargement de vos réservations...</div>;
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">Mes Réservations</h2>

      {error && (
        <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg">{error}</div>
      )}

      {myBookings.length === 0 ? (
        <p className="text-gray-500">Vous n'avez aucune réservation en cours.</p>
      ) : (
        <div className="space-y-4">
          {myBookings.map((booking) => (
            <div
              key={booking.id}
              className="flex flex-col md:flex-row justify-between items-start md:items-center p-4 bg-white rounded-xl shadow-sm border border-gray-200"
            >
              <div>
                <h4 className="font-semibold text-lg text-gray-800">
                  Réservation #{booking.id}
                </h4>
                <p className="text-sm text-gray-600">
                  Du <span className="font-medium">{booking.check_in}</span> au{' '}
                  <span className="font-medium">{booking.check_out}</span>
                </p>
                <div className="mt-2 flex gap-2">
                  <span
                    className={`px-2 py-1 text-xs rounded-full font-medium ${
                      booking.status === 'cancelled'
                        ? 'bg-red-100 text-red-700'
                        : 'bg-green-100 text-green-700'
                    }`}
                  >
                    {booking.status === 'cancelled' ? 'Annulée' : 'Confirmée'}
                  </span>
                </div>
              </div>

              {booking.status !== 'cancelled' && (
                <button
                  onClick={() => handleCancel(booking.id)}
                  disabled={loading.cancel}
                  className="mt-4 md:mt-0 px-4 py-2 text-sm bg-red-50 text-red-600 hover:bg-red-100 rounded-lg transition"
                >
                  {loading.cancel ? 'Annulation...' : 'Annuler'}
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyBookings;