import {
  createSlice,
  createAsyncThunk,
} from '@reduxjs/toolkit';

import api from '../../services/api';

export const createBooking = createAsyncThunk(

  'bookings/createBooking',

  async (bookingData, { rejectWithValue }) => {

    try {

      const res = await api.post(
        '/bookings',
        bookingData
      );

      return res.data;

    } catch (err) {

      return rejectWithValue(
        err.response?.data?.error ||
        'Erreur réservation'
      );
    }
  }
);

const bookingSlice = createSlice({

  name: 'bookings',

  initialState: {
    loading: false,
    success: false,
    error: null,
  },

  reducers: {},

  extraReducers: (builder) => {

    builder

      .addCase(createBooking.pending, (state) => {
        state.loading = true;
      })

      .addCase(createBooking.fulfilled, (state) => {
        state.loading = false;
        state.success = true;
      })

      .addCase(createBooking.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default bookingSlice.reducer;