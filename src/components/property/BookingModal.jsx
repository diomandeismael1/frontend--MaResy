// src/components/booking/BookingModal.jsx

import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import api from "../../services/api";
import { createBooking } from "../../features/bookings/bookingSlice";

export default function BookingModal({ property, onClose }) {
  const dispatch = useDispatch();

  const { loading, error } = useSelector((state) => state.bookings);

  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [periods, setPeriods] = useState([]);
  const [step, setStep] = useState("dates");
  const [receipt, setReceipt] = useState(null);
  const [availabilityError, setAvailabilityError] = useState("");
  useEffect(() => {
    api.get("/bookings/availability/" + property.id).then(({ data }) => setPeriods(data)).catch(() => setAvailabilityError("Disponibilite indisponible."));
  }, [property.id]);
  const overlaps = periods.some((p) => checkIn < p.check_out && checkOut > p.check_in);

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
      const booking = await dispatch(
        createBooking({
          property_id: property.id,
          check_in: checkIn,
          check_out: checkOut,
        })
      ).unwrap();

      setReceipt(booking);
      setStep("done");
    } catch (err) {
      console.error(err);
    }
  }

  function handleClose() {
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

        {step === "dates" && <div className="space-y-4">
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
        </div>}

        {step === "dates" && nights > 0 && (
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

        {step === "dates" && periods.length > 0 && <p className="mt-3 text-sm">Dates reservees : {periods.map((p) => p.check_in + " au " + p.check_out).join(", ")}</p>}
        {step === "dates" && overlaps && <p className="mt-3 text-red-600">Ces dates sont deja reservees.</p>}
        {step === "dates" && availabilityError && <p className="mt-3 text-red-600">{availabilityError}</p>}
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

        {step === "payment" && <div className="mt-6 rounded-xl bg-slate-100 p-4">
          <p>{checkIn} au {checkOut} : {nights} nuit(s)</p>
          <p className="font-bold">Total : {totalPrice.toLocaleString()} FCFA</p>
          <p className="mt-3 text-sm text-amber-700">Simulation uniquement : aucun compte ne sera debite.</p>
        </div>}
        {step === "done" && <div className="mt-6 text-emerald-700">Reservation confirmee. Paiement simule enregistre.<p>Reference : {receipt.payment_reference}</p></div>}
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
            onClick={step === "dates" ? () => setStep("payment") : handleBooking}
            disabled={step === "done" || !nights || checkIn < today || overlaps || !!availabilityError || loading}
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
            {loading ? "Enregistrement..." : step === "dates" ? "Continuer vers le paiement" : "Simuler et confirmer"}
          </button>
        </div>
      </div>
    </div>
  );
}