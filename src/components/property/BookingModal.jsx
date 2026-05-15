import { useState } from 'react';

import {
  useDispatch,
  useSelector,
} from 'react-redux';

import {createBooking} from '../../features/bookings/bookingSlice';

export default function BookingModal({property,onClose}) {

  const dispatch = useDispatch();

  const { loading } = useSelector(
    (state) => state.bookings
  );

  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');

  async function handleBooking() {

    await dispatch(

      createBooking({

        property_id: property.id,

        check_in: checkIn,

        check_out: checkOut,
      })
    );

    onClose();
  }

  return (

    <div className="
      fixed
      inset-0
      bg-black/50
      backdrop-blur-sm
      flex
      items-center
      justify-center
      z-50
      px-4
    ">

      <div className="
        bg-white
        rounded-3xl
        p-8
        w-full
        max-w-md
      ">

        <h2 className="
          text-2xl
          font-bold
          mb-6
        ">
          Réserver
        </h2>

        <div className="space-y-4">

          <input
            type="date"
            value={checkIn}
            onChange={(e) =>
              setCheckIn(e.target.value)
            }
            className="input"
          />

          <input
            type="date"
            value={checkOut}
            onChange={(e) =>
              setCheckOut(e.target.value)
            }
            className="input"
          />

        </div>

        <div className="
          flex
          gap-3
          mt-6
        ">

          <button
            onClick={onClose}
            className="
              flex-1
              border
              rounded-2xl
              py-3
            "
          >
            Annuler
          </button>

          <button
            onClick={handleBooking}
            disabled={loading}

            className="
              flex-1
              bg-rose-500
              text-white
              rounded-2xl
              py-3
            "
          >
            {
              loading
                ? 'Réservation...'
                : 'Confirmer'
            }
          </button>

        </div>

      </div>

    </div>
  );
}