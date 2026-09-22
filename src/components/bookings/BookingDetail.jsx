// src/components/bookings/BookingDetail.jsx
import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchBookingById,
  clearCurrent,
} from '../../features/bookings/bookingsSlice';

const BookingDetail = ({ bookingId }) => {
  const dispatch = useDispatch();
  const { current, loading, error } = useSelector((state) => state.bookings);

  useEffect(() => {
    if (bookingId) {
      dispatch(fetchBookingById(bookingId));
    }
    return () => {
      dispatch(clearCurrent());
    };
  }, [dispatch, bookingId]);

  if (loading.current) {
    return <div className="p-4 text-gray-500">Chargement des détails...</div>;
  }

  if (error) {
    return <div className="p-4 bg-red-100 text-red-700 rounded-lg">{error}</div>;
  }

  if (!current) return null;

  return (
    <div className="p-6 max-w-lg bg-white rounded-xl shadow-md border border-gray-100 space-y-4">
      <h3 className="text-xl font-bold text-gray-800">
        Réservation #{current.id}
      </h3>

      <div className="border-t border-b py-3 space-y-2 text-sm text-gray-600">
        <p className="flex justify-between">
          <span>Date d'arrivée:</span>
          <span className="font-semibold text-gray-800">{current.check_in}</span>
        </p>
        <p className="flex justify-between">
          <span>Date de départ:</span>
          <span className="font-semibold text-gray-800">{current.check_out}</span>
        </p>
        <p className="flex justify-between">
          <span>Statut:</span>
          <span className="font-semibold capitalize text-gray-800">
            {current.status}
          </span>
        </p>
      </div>
    </div>
  );
};

export default BookingDetail;