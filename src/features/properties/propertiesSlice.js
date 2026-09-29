import {
  createSlice,
  createAsyncThunk,
} from '@reduxjs/toolkit';

import api from '../../services/api';

export const fetchProperties = createAsyncThunk(
  'properties/fetchProperties',

  async (params = {}, { rejectWithValue }) => {

    try {

      const res =
        await api.get('/properties', { params });

      return res.data;

    } catch (err) {

      return rejectWithValue(
        err.response?.data?.error ||
        'Erreur chargement logements'
      );
    }
  }
);

const propertySlice = createSlice({

  name: 'properties',

  initialState: {
    properties: [],
    loading: false,
    error: null,
  },

  reducers: {},

  extraReducers: (builder) => {

    builder

      .addCase(fetchProperties.pending, (state) => {
        state.loading = true;
      })

      .addCase(fetchProperties.fulfilled, (state, action) => {
        state.loading = false;
        state.properties = action.payload;
      })

      .addCase(fetchProperties.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default propertySlice.reducer;