import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

// AsyncThunk pour charger les favoris depuis la BDD à la connexion
export const FetchFavorites = createAsyncThunk(
  'favorites/fetchFavorites',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/favorites');
      return response.data.favorites;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message);
    }
  }
);

// AsyncThunk pour ajouter/retirer un favori en BDD
export const toggleFavorite = createAsyncThunk(
  'favorites/toggleFavorite',
  async (property, { rejectWithValue }) => {
    try {
      const isRental = Boolean(
        property.is_rental ||
        property.rental_property_id ||
        property.monthly_rent !== undefined ||
        property.financials?.monthly_rent !== undefined ||
        property.property_type !== undefined ||
        property.bedrooms !== undefined
      );

      const payload = isRental
        ? { rental_property_id: property.rental_property_id || property.id }
        : { property_id: property.property_id || property.id };
      
      const response = await api.post('/favorites/toggle', payload);
      return { 
        property: { ...property, is_rental: isRental }, 
        isFavorite: response.data.is_favorite 
      };
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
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
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch
      .addCase(FetchFavorites.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(FetchFavorites.fulfilled, (state, action) => {
        state.loading = false;
        state.favorites = Array.isArray(action.payload) ? action.payload : [];
      })
      .addCase(FetchFavorites.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Toggle
      .addCase(toggleFavorite.fulfilled, (state, action) => {
        const { property, isFavorite } = action.payload;
        if (isFavorite) {
          const exists = state.favorites.some((item) => String(item.id) === String(property.id));
          if (!exists) {
            state.favorites.push(property);
          }
        } else {
          state.favorites = state.favorites.filter((item) => String(item.id) !== String(property.id));
        }
      })
      // Logout
      .addCase('auth/logout', (state) => {
        state.favorites = [];
      });
  },
});

export const { clearFavorites } = favoriteSlice.actions;
export default favoriteSlice.reducer;

// import { createSlice } from '@reduxjs/toolkit';

// const favoriteSlice = createSlice({
//   name: 'favorites',

//   initialState: {
//     favorites: [],
//   },

//   reducers: {

//     toggleFavorite: (state, action) => {

//       const property = action.payload;
//       console.log(property)

//       const exists = state.favorites.find(
//         (item) => item.id === property.id
//       );

//       if (exists) {

//         state.favorites =
//           state.favorites.filter(
//             (item) => item.id !== property.id
//           );

//       } else {
//         state.favorites.push(property);
//       }
//     },
//   },
// });

// export const {
//   toggleFavorite,
// } = favoriteSlice.actions;

// export default favoriteSlice.reducer;