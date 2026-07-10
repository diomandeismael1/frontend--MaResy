// src/components/booking/BookingModal.jsx

import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { createBooking, resetBooking } from "../../features/bookings/bookingSlice";

export default function BookingModal({ property, onClose }) {
  const dispatch = useDispatch();

  const { loading, error } = useSelector((state) => state.bookings);

  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");

  const today = new Date().toISOString().split("T")[0];

  const nights =
    checkIn && checkOut
      ? Math.max(
          0,
          (new Date(checkOut) - new Date(checkIn)) /
            (1000 * 60 * 60 * 24)
        )
      : 0;

  const totalPrice = nights * property.price_per_night;

  async function handleBooking() {
    if (!checkIn || !checkOut) {
      alert("Veuillez sélectionner les dates.");
      return;
    }

    try {
      await dispatch(
        createBooking({
          property_id: property.id,
          check_in: checkIn,
          check_out: checkOut,
        })
      ).unwrap();

      dispatch(resetBooking());
      onClose();
    } catch (err) {
      console.error(err);
    }
  }

  function handleClose() {
    dispatch(resetBooking());
    onClose();
  }

  return (
    <div
      className="
        fixed
        inset-0
        bg-black/50
        backdrop-blur-sm
        flex
        items-center
        justify-center
        z-50
        px-4
      "
    >
      <div
        className="
          bg-white
          rounded-3xl
          p-8
          w-full
          max-w-md
          shadow-xl
        "
      >
        <h2 className="text-2xl font-bold mb-2">
          Réserver ce logement
        </h2>

        <p className="text-gray-500 mb-6">
          {property.title}
        </p>

        <div className="space-y-4">
          <div>
            <label className="block mb-2 font-medium">
              Date d'arrivée
            </label>

            <input
              type="date"
              value={checkIn}
              min={today}
              disabled={loading}
              onChange={(e) => {
                setCheckIn(e.target.value);

                // Réinitialise la date de départ si elle devient invalide
                if (checkOut && e.target.value >= checkOut) {
                  setCheckOut("");
                }
              }}
              className="
                w-full
                border
                rounded-xl
                px-4
                py-3
                focus:outline-none
                focus:ring-2
                focus:ring-rose-500
              "
            />
          </div>

          <div>
            <label className="block mb-2 font-medium">
              Date de départ
            </label>

            <input
              type="date"
              value={checkOut}
              min={checkIn || today}
              disabled={loading || !checkIn}
              onChange={(e) => setCheckOut(e.target.value)}
              className="
                w-full
                border
                rounded-xl
                px-4
                py-3
                focus:outline-none
                focus:ring-2
                focus:ring-rose-500
              "
            />
          </div>
        </div>

        {nights > 0 && (
          <div className="mt-6 bg-gray-100 rounded-2xl p-4">
            <div className="flex justify-between">
              <span>Prix par nuit</span>
              <span>
                {property.price_per_night.toLocaleString()} FCFA
              </span>
            </div>

            <div className="flex justify-between mt-2">
              <span>Nombre de nuits</span>
              <span>{nights}</span>
            </div>

            <hr className="my-3" />

            <div className="flex justify-between text-lg font-bold">
              <span>Total</span>
              <span>{totalPrice.toLocaleString()} FCFA</span>
            </div>
          </div>
        )}

        {error && (
          <div
            className="
              mt-5
              bg-red-100
              text-red-700
              p-3
              rounded-xl
            "
          >
            {error}
          </div>
        )}

        <div className="flex gap-4 mt-8">
          <button
            onClick={handleClose}
            disabled={loading}
            className="
              flex-1
              border
              border-gray-300
              rounded-xl
              py-3
              hover:bg-gray-100
              transition
            "
          >
            Annuler
          </button>

          <button
            onClick={handleBooking}
            disabled={!checkIn || !checkOut || loading}
            className="
              flex-1
              bg-rose-500
              hover:bg-rose-600
              disabled:bg-gray-400
              disabled:cursor-not-allowed
              text-white
              rounded-xl
              py-3
              transition
            "
          >
            {loading ? "Réservation..." : "Confirmer"}
          </button>
        </div>
      </div>
    </div>
  );
}