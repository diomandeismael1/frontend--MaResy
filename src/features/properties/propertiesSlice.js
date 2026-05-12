// src/features/properties/propertiesSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const fetchProperties = createAsyncThunk(
  'properties/fetchAll',
  async (filters = {}) => {
    const res = await api.get('/properties', { params: filters });
    return res.data;
  }
);

export const createProperty = createAsyncThunk(
  'properties/create',
  async (formData, { rejectWithValue }) => {
    try {
      // formData est un FormData (pour gérer les images)
      const res = await api.post('/properties', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response.data.error);
    }
  }
);

const propertiesSlice = createSlice({
  name: 'properties',
  initialState: { items: [], current: null, loading: false, error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchProperties.pending,   (state) => { state.loading = true; })
      .addCase(fetchProperties.fulfilled, (state, action) => {
        state.loading = false;
        state.items   = action.payload;
      })
      .addCase(createProperty.fulfilled, (state, action) => {
        state.items.push(action.payload);
      });
  },
});

export default propertiesSlice.reducer;