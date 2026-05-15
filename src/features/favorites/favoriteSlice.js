import { createSlice } from '@reduxjs/toolkit';

const favoriteSlice = createSlice({

  name: 'favorites',

  initialState: {
    favorites: [],
  },

  reducers: {

    toggleFavorite: (state, action) => {

      const property = action.payload;

      const exists = state.favorites.find(
        (item) => item.id === property.id
      );

      if (exists) {

        state.favorites =
          state.favorites.filter(
            (item) => item.id !== property.id
          );

      } else {

        state.favorites.push(property);
      }
    },
  },
});

export const {
  toggleFavorite,
} = favoriteSlice.actions;

export default favoriteSlice.reducer;