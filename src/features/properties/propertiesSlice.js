import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

/**
 * Thunk unique centralisé pour charger les annonces du catalogue public
 * Supporte tous les filtres génériques : listing_type, search, min_price, max_price,
 * rooms, min_surface, max_surface, locality, sort_by, page, limit, etc.
 * GET /api/properties
 */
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
          err.response?.data?.message ||
          'Erreur lors du chargement des annonces'
      );
    }
  }
);

/**
 * Thunk pour charger le détail complet d'une annonce spécifique
 * GET /api/properties/:id
 */
export const fetchPropertyById = createAsyncThunk(
  'properties/fetchPropertyById',
  async (propertyId, { rejectWithValue }) => {
    try {
      const res = await api.get(`/properties/${propertyId}`);
      return res.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.error ||
          err.response?.data?.message ||
          "Impossible de charger les détails de l'annonce"
      );
    }
  }
);

const initialState = {
  items: [],
  properties: [], // Alias rétrocompatible
  currentItem: null,
  loading: false,
  error: null,
  total: 0,
  selectedListingType: 'all',
};

const propertiesSlice = createSlice({
  name: 'properties',
  initialState,

  reducers: {
    setSelectedListingType: (state, action) => {
      state.selectedListingType = action.payload;
    },
    clearPropertiesError: (state) => {
      state.error = null;
    },
    setCurrentItem: (state, action) => {
      state.currentItem = action.payload;
    },
    clearCurrentItem: (state) => {
      state.currentItem = null;
    },
  },

  extraReducers: (builder) => {
    builder
      // ── fetchProperties ──
      .addCase(fetchProperties.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProperties.fulfilled, (state, action) => {
        state.loading = false;
        const payloadData = action.payload?.data;

        // Supporte à la fois les réponses paginées { items, total } et tableaux directs [ ... ]
        if (Array.isArray(payloadData)) {
          state.items = payloadData;
          state.properties = payloadData;
          state.total = payloadData.length;
        } else if (payloadData && typeof payloadData === 'object') {
          const list = payloadData.items || payloadData.data || payloadData.properties || [];
          state.items = list;
          state.properties = list;
          state.total = payloadData.total ?? list.length;
        } else {
          state.items = [];
          state.properties = [];
          state.total = 0;
        }

        if (action.payload?.listingType && action.payload.listingType !== 'all') {
          state.selectedListingType = action.payload.listingType;
        }
      })
      .addCase(fetchProperties.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // ── fetchPropertyById ──
      .addCase(fetchPropertyById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPropertyById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentItem = action.payload;
      })
      .addCase(fetchPropertyById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const {
  setSelectedListingType,
  clearPropertiesError,
  setCurrentItem,
  clearCurrentItem,
} = propertiesSlice.actions;

export default propertiesSlice.reducer;
