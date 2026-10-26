// src/features/bookings/bookingsSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';


// ── POST /api/bookings ─────────────────────────────────────────
// Crée une réservation (rôle : client) avec métadonnées de paiement
export const createBooking = createAsyncThunk(
  'bookings/create',
  async ({ propertyId, checkIn, checkOut, paymentMethod, amount, paymentOption, paymentDetails }, { rejectWithValue }) => {
    try {
      const res = await api.post('/bookings', {
        property_id: propertyId,
        payment_method: paymentMethod,
        payment_option: paymentOption || (amount ? undefined : 'full'),
        amount,
        check_in: checkIn, // format "YYYY-MM-DD"
        check_out: checkOut,
        payment_details: paymentDetails,
      });
      return res.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.error || 'Erreur lors de la réservation'
      );
    }
  }
);

// ── GET /api/bookings/my ───────────────────────────────────────
// Réservations du client connecté
export const fetchMyBookings = createAsyncThunk(
  'bookings/fetchMy',
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get('/bookings/my');
      return res.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.error || 'Erreur lors du chargement des réservations'
      );
    }
  }
);

// ── GET /api/bookings/:id ──────────────────────────────────────
// Détail d'une réservation (client ou hôte concerné)
export const fetchBookingById = createAsyncThunk(
  'bookings/fetchOne',
  async (bookingId, { rejectWithValue }) => {
    try {
      const res = await api.get(`/bookings/${bookingId}`);
      return res.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.error || 'Réservation introuvable'
      );
    }
  }
);

// ── POST /api/bookings/:id/check-in ─────────────────────────────
// Confirme l'entrée dans les lieux et lance le compte à rebours 3h
export const checkInBooking = createAsyncThunk(
  'bookings/checkIn',
  async (bookingId, { rejectWithValue }) => {
    try {
      const res = await api.post(`/bookings/${bookingId}/check-in`);
      return { bookingId, booking: res.data?.booking || res.data };
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.error || "Impossible de confirmer l'entrée dans le logement"
      );
    }
  }
);

// ── POST /api/bookings/:id/cancel ───────────────────────────────
// Annuler une réservation (client propriétaire)
export const cancelBooking = createAsyncThunk(
  'bookings/cancel',
  async (arg, { rejectWithValue }) => {
    try {
      const bookingId = typeof arg === 'object' && arg !== null ? arg.bookingId : arg;
      const reason = typeof arg === 'object' && arg !== null ? arg.reason : undefined;
      const res = await api.post(`/bookings/${bookingId}/cancel`, { reason });
      return { bookingId, booking: res.data?.booking || res.data };
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.error || err.response?.data?.message || "Impossible d'annuler cette réservation"
      );
    }
  }
);

// ── GET /api/bookings/property/:id ────────────────────────────
// Toutes les réservations d'un logement (rôle : residence_owner)
export const fetchPropertyBookings = createAsyncThunk(
  'bookings/fetchByProperty',
  async (propertyId, { rejectWithValue }) => {
    try {
      const res = await api.get(`/bookings/property/${propertyId}`);
      return res.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.error || 'Erreur lors du chargement'
      );
    }
  }
);

// ── GET /api/bookings/availability/:id ────────────────────────
// Dates déjà réservées pour un logement (public — pour bloquer le calendrier)
export const fetchAvailability = createAsyncThunk(
  'bookings/fetchAvailability',
  async (propertyId, { rejectWithValue }) => {
    try {
      const res = await api.get(`/bookings/availability/${propertyId}`);
      // Retourne [{ check_in, check_out }, ...]
      return { propertyId, dates: res.data };
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.error || 'Erreur lors du chargement des disponibilités'
      );
    }
  }
);

// ── GET /api/bookings/host ─────────────────────────────────────
// Toutes les réservations reçues par l'hôte connecté (rôle : residence_owner)
export const fetchHostBookings = createAsyncThunk(
  'bookings/fetchHost',
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get('/bookings/host');
      return res.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.error || 'Erreur lors du chargement'
      );
    }
  }
);

// ═══════════════════════════════════════════════════════════════
//  SLICE
// ═══════════════════════════════════════════════════════════════

const bookingsSlice = createSlice({
  name: 'bookings',

  initialState: {
    // Réservations du client connecté
    myBookings:       [],

    // Réservations reçues par l'hôte (avec infos client)
    hostBookings:     [],

    // Réservations d'un logement précis (vue hôte)
    propertyBookings: [],

    // Détail d'une réservation affichée
    current:          null,
    receipt:          null,

    // Dates indisponibles par logement : { [propertyId]: [{check_in, check_out}] }
    availability:     {},

    // États de chargement séparés par action
    loading: {
      create:           false,
      myBookings:       false,
      hostBookings:     false,
      propertyBookings: false,
      current:          false,
      availability:     false,
      cancel:           false,
      checkIn:          false,
    },

    // Erreur globale (dernière erreur survenue)
    error:   null,

    // true après une réservation réussie (pour afficher une confirmation)
    success: false,
  },

  reducers: {
    // Remet le statut success/error à zéro
    // (à appeler au démontage du composant BookingForm)
    clearStatus(state) {
      state.error   = null;
      state.success = false;
      state.receipt = null;
    },

    // Vide le détail courant
    clearCurrent(state) {
      state.current = null;
    },

    // Vide les réservations du logement courant
    clearPropertyBookings(state) {
      state.propertyBookings = [];
    },
  },

  extraReducers: (builder) => {
    builder

      // ── createBooking ────────────────────────────────────────
      .addCase(createBooking.pending, (state) => {
        state.loading.create = true;
        state.error          = null;
        state.success        = false;
      })
      .addCase(createBooking.fulfilled, (state, action) => {
        state.loading.create = false;
        state.success        = true;
        const { booking, payment } = action.payload || {};
        if (booking) {
          state.myBookings.unshift(booking);
          state.current = booking;
          state.hostBookings.unshift({
            ...booking,
            payment,
            net_earnings: payment?.amount || booking.amount_paid || booking.total_price,
            client: booking.client || null,
          });
          const dates = state.availability[booking.property_id] || [];
          state.availability[booking.property_id] = [...dates, {
            check_in: booking.check_in, check_out: booking.check_out,
          }];
        }
        state.receipt = payment || null;
      })

      .addCase(createBooking.rejected, (state, action) => {
        state.loading.create = false;
        state.error          = action.payload;
      })

      // ── fetchMyBookings ──────────────────────────────────────
      .addCase(fetchMyBookings.pending, (state) => {
        state.loading.myBookings = true;
        state.error              = null;
      })
      .addCase(fetchMyBookings.fulfilled, (state, action) => {
        state.loading.myBookings = false;
        state.myBookings         = action.payload;
      })
      .addCase(fetchMyBookings.rejected, (state, action) => {
        state.loading.myBookings = false;
        state.error              = action.payload;
      })

      // ── fetchBookingById ─────────────────────────────────────
      .addCase(fetchBookingById.pending, (state) => {
        state.loading.current = true;
        state.current         = null;
        state.error           = null;
      })
      .addCase(fetchBookingById.fulfilled, (state, action) => {
        state.loading.current = false;
        state.current         = action.payload;
      })
      .addCase(fetchBookingById.rejected, (state, action) => {
        state.loading.current = false;
        state.error           = action.payload;
      })

      // ── checkInBooking ───────────────────────────────────────
      .addCase(checkInBooking.pending, (state) => {
        state.loading.checkIn = true;
        state.error           = null;
      })
      .addCase(checkInBooking.fulfilled, (state, action) => {
        state.loading.checkIn = false;
        const { bookingId, booking } = action.payload;

        const inMy = state.myBookings.find(b => b.id === bookingId);
        if (inMy && booking) {
          Object.assign(inMy, booking);
        }

        const inHost = state.hostBookings.find(b => b.id === bookingId);
        if (inHost && booking) {
          Object.assign(inHost, booking);
        }

        if (state.current?.id === bookingId && booking) {
          state.current = { ...state.current, ...booking };
        }
      })
      .addCase(checkInBooking.rejected, (state, action) => {
        state.loading.checkIn = false;
        state.error           = action.payload;
      })

      // ── cancelBooking ────────────────────────────────────────
      .addCase(cancelBooking.pending, (state) => {
        state.loading.cancel = true;
        state.error          = null;
      })
      .addCase(cancelBooking.fulfilled, (state, action) => {
        state.loading.cancel = false;
        const { bookingId, booking } = action.payload;

        // Met à jour le statut dans myBookings sans refetch
        const inMy = state.myBookings.find(b => b.id === bookingId);
        if (inMy) {
          inMy.status              = 'cancelled';
          inMy.payment_status      = 'cancelled';
          inMy.cancellation_reason = booking?.cancellation_reason || inMy.cancellation_reason;
        }

        // Met à jour dans hostBookings aussi si présent
        const inHost = state.hostBookings.find(b => b.id === bookingId);
        if (inHost) {
          inHost.status              = 'cancelled';
          inHost.payment_status      = 'cancelled';
          inHost.cancellation_reason = booking?.cancellation_reason || inHost.cancellation_reason;
        }

        // Met à jour le détail courant si c'est la même réservation
        if (state.current?.id === bookingId) {
          state.current = booking;
        }
      })
      .addCase(cancelBooking.rejected, (state, action) => {
        state.loading.cancel = false;
        state.error          = action.payload;
      })

      // ── fetchPropertyBookings ────────────────────────────────
      .addCase(fetchPropertyBookings.pending, (state) => {
        state.loading.propertyBookings = true;
        state.error                    = null;
      })
      .addCase(fetchPropertyBookings.fulfilled, (state, action) => {
        state.loading.propertyBookings = false;
        state.propertyBookings         = action.payload;
      })
      .addCase(fetchPropertyBookings.rejected, (state, action) => {
        state.loading.propertyBookings = false;
        state.error                    = action.payload;
      })

      // ── fetchAvailability ────────────────────────────────────
      .addCase(fetchAvailability.pending, (state) => {
        state.loading.availability = true;
        state.error                = null;
      })
      .addCase(fetchAvailability.fulfilled, (state, action) => {
        state.loading.availability = false;
        // Stocke par propertyId pour pouvoir cacher plusieurs logements
        state.availability[action.payload.propertyId] = action.payload.dates;
      })
      .addCase(fetchAvailability.rejected, (state, action) => {
        state.loading.availability = false;
        state.error                = action.payload;
      })

      // ── fetchHostBookings ────────────────────────────────────
      .addCase(fetchHostBookings.pending, (state) => {
        state.loading.hostBookings = true;
        state.error                = null;
      })
      .addCase(fetchHostBookings.fulfilled, (state, action) => {
        state.loading.hostBookings = false;
        state.hostBookings         = action.payload;
      })
      .addCase(fetchHostBookings.rejected, (state, action) => {
        state.loading.hostBookings = false;
        state.error                = action.payload;
      });
  },
});

export const { clearStatus, clearCurrent, clearPropertyBookings } = bookingsSlice.actions;
export default bookingsSlice.reducer;