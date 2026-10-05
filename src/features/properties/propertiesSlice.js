import {
  createSlice,
  createAsyncThunk,
} from '@reduxjs/toolkit';

import api from '../../services/api';

export const fetchProperties = createAsyncThunk(
  'properties/fetchProperties',
  async (params = {}, { rejectWithValue }) => {
    try {
      const res = await api.get('/properties', { params });
      return {
        data: res.data,
        listingType: params.listing_type || 'all',
      };
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.error ||
        'Erreur chargement des annonces'
      );
    }
  }
);

const propertySlice = createSlice({
  name: 'properties',

  initialState: {
    properties: [],
    selectedListingType: 'residences',
    loading: false,
    error: null,
  },

  reducers: {
    setSelectedListingType: (state, action) => {
      state.selectedListingType = action.payload;
    },
    clearPropertiesError: (state) => {
      state.error = null;
    },
  },

  extraReducers: (builder) => {
    builder
      .addCase(fetchProperties.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProperties.fulfilled, (state, action) => {
        state.loading = false;
        // Supporte à la fois action.payload.data (nouvel objet) ou action.payload (tableau direct)
        state.properties = Array.isArray(action.payload)
          ? action.payload
          : action.payload?.data || [];
        if (action.payload?.listingType && action.payload.listingType !== 'all') {
          state.selectedListingType = action.payload.listingType;
        }
      })
      .addCase(fetchProperties.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { setSelectedListingType, clearPropertiesError } = propertySlice.actions;
export default propertySlice.reducer;