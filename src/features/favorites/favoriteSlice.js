import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

// Helper pour extraire l'ID cible de manière fiable
const getTargetId = (item) => {
  if (!item) return null;
  return String(item.id || item.property_id || item.rental_property_id || item.favorite_id || '');
};

// AsyncThunk pour charger les favoris depuis le backend
export const FetchFavorites = createAsyncThunk(
  'favorites/fetchFavorites',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/favorites');
      return Array.isArray(response.data?.favorites) ? response.data.favorites : [];
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Erreur lors du chargement des favoris');
    }
  }
);

// AsyncThunk pour basculer un favori (ajouter / retirer)
export const toggleFavorite = createAsyncThunk(
  'favorites/toggleFavorite',
  async (property, { rejectWithValue }) => {
    try {
      const propId = property.id || property.property_id || property.rental_property_id;
      if (!propId) {
        throw new Error('Identifiant du bien manquant');
      }

      // Détection fiable : un logement de type RentalProperty possède explicitement is_rental ou rental_property_id
      // Ne PAS tester "bedrooms" ou "property_type" car les résidences et maisons en ont aussi
      const isRental = Boolean(
        property.is_rental === true ||
        property.rental_property_id ||
        property.financials?.total_upfront !== undefined
      );

      const payload = {
        id: propId,
        is_rental: isRental,
        ...(isRental ? { rental_property_id: propId } : { property_id: propId }),
      };

      const response = await api.post('/favorites/toggle', payload);
      return {
        property: {
          ...property,
          id: propId,
          is_rental: isRental,
        },
        targetId: String(propId),
        isFavorite: Boolean(response.data?.is_favorite),
        message: response.data?.message,
      };
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message || 'Erreur mise à jour favoris');
    }
  }
);

// AsyncThunk pour supprimer explicitement un favori
export const removeFavorite = createAsyncThunk(
  'favorites/removeFavorite',
  async (favoriteOrPropertyId, { rejectWithValue }) => {
    try {
      const idStr = String(favoriteOrPropertyId);
      await api.delete(`/favorites/${idStr}`);
      return idStr;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message || 'Erreur suppression favori');
    }
  }
);

const favoriteSlice = createSlice({
  name: 'favorites',
  initialState: {
    favorites: [],
    loading: false,
    error: null,
  },
  reducers: {
    clearFavorites: (state) => {
      state.favorites = [];
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // ── FETCH FAVORITES ──────────────────────────────────────────
      .addCase(FetchFavorites.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(FetchFavorites.fulfilled, (state, action) => {
        state.loading = false;
        state.favorites = action.payload;
      })
      .addCase(FetchFavorites.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // ── TOGGLE FAVORITE (AVEC MISE À JOUR OPTIMISTE) ─────────────
      .addCase(toggleFavorite.pending, (state, action) => {
        state.error = null;
        const prop = action.meta.arg;
        const targetId = getTargetId(prop);
        if (!targetId) return;

        const existsIndex = state.favorites.findIndex((item) => getTargetId(item) === targetId);
        if (existsIndex >= 0) {
          // Retrait optimiste immédiat
          state.favorites.splice(existsIndex, 1);
        } else {
          // Ajout optimiste immédiat
          state.favorites.unshift({
            ...prop,
            id: targetId,
          });
        }
      })
      .addCase(toggleFavorite.fulfilled, (state, action) => {
        const { property, isFavorite, targetId } = action.payload;
        const existsIndex = state.favorites.findIndex((item) => getTargetId(item) === targetId);

        if (isFavorite && existsIndex === -1) {
          state.favorites.unshift(property);
        } else if (!isFavorite && existsIndex >= 0) {
          state.favorites.splice(existsIndex, 1);
        }
      })
      .addCase(toggleFavorite.rejected, (state, action) => {
        state.error = action.payload;
        // Rollback en cas d'échec serveur
        const prop = action.meta.arg;
        const targetId = getTargetId(prop);
        if (!targetId) return;

        const existsIndex = state.favorites.findIndex((item) => getTargetId(item) === targetId);
        if (existsIndex >= 0) {
          // Il avait été ajouté par pending -> on l'annule en le retirant
          state.favorites.splice(existsIndex, 1);
        } else {
          // Il avait été retiré par pending -> on le réinsère
          state.favorites.unshift(prop);
        }
      })

      // ── REMOVE FAVORITE ──────────────────────────────────────────
      .addCase(removeFavorite.pending, (state, action) => {
        const targetId = String(action.meta.arg);
        state.favorites = state.favorites.filter((item) => getTargetId(item) !== targetId);
      })
      .addCase(removeFavorite.fulfilled, (state, action) => {
        const targetId = String(action.payload);
        state.favorites = state.favorites.filter((item) => getTargetId(item) !== targetId);
      })
      .addCase(removeFavorite.rejected, (state, action) => {
        state.error = action.payload;
      })

      // ── LOGOUT / RESET ───────────────────────────────────────────
      .addCase('auth/logout', (state) => {
        state.favorites = [];
        state.error = null;
      });
  },
});

export const { clearFavorites } = favoriteSlice.actions;
export default favoriteSlice.reducer;