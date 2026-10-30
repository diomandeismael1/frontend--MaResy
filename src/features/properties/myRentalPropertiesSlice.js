import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';
import { compressImages } from '../../utils/imageCompressor';

/**
 * Récupérer la liste de tous les logements en location
 * GET /api/rentals
 */
export const fetchRentalProperties = createAsyncThunk(
  'myRentalProperties/fetchRentalProperties',
  async (params = {}, { rejectWithValue }) => {
    try {
      const res = await api.get('/rentals', { params });
      return res.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.error ||
        'Erreur lors de la récupération des logements en location'
      );
    }
  }
);

/**
 * Récupérer la liste des logements en location de l'hôte connecté
 * GET /api/rentals/my
 */
export const fetchMyRentalProperties = createAsyncThunk(
  'myRentalProperties/fetchMyRentalProperties',
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get('/rentals/my');
      return res.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.error ||
        'Erreur lors de la récupération de vos logements en location'
      );
    }
  }
);

/**
 * Créer un nouveau logement en location
 * POST /api/rentals
 */
export const createRentalProperty = createAsyncThunk(
  'myRentalProperties/createRentalProperty',
  async (propertyData, { rejectWithValue }) => {
    try {
      const res = await api.post('/rentals', propertyData);
      return res.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.error ||
        'Erreur lors de la création du logement'
      );
    }
  }
);

/**
 * Mettre à jour un logement en location existant
 * PUT /api/rentals/:id
 */
export const updateRentalProperty = createAsyncThunk(
  'myRentalProperties/updateRentalProperty',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const res = await api.put(`/rentals/${id}`, data);
      return res.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.error ||
        'Erreur lors de la modification du logement'
      );
    }
  }
);

/**
 * Modifier le statut d'un logement en location (rented, archived, published, sold)
 * PATCH /api/properties/:id/status
 */
export const updateRentalPropertyStatus = createAsyncThunk(
  'myRentalProperties/updateStatus',
  async ({ id, status }, { rejectWithValue }) => {
    try {
      const res = await api.patch(`/properties/${id}/status`, { status });
      return res.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data || { error: 'Erreur lors du changement de statut' }
      );
    }
  }
);

/**
 * Supprimer un logement en location
 * DELETE /api/rentals/:id
 */
export const deleteRentalProperty = createAsyncThunk(
  'myRentalProperties/deleteRentalProperty',
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`/rentals/${id}`);
      return id;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.error ||
        'Erreur lors de la suppression du logement'
      );
    }
  }
);

/**
 * Upload des photos après création (compressées et converties en WebP)
 * POST /api/rentals/:propertyId/images
 */
export const uploadPropertyImages = createAsyncThunk(
  'myRentalProperties/uploadImages',
  async ({ propertyId, files }, { rejectWithValue }) => {
    try {
      const results = [];
      const optimizedFiles = await compressImages(files);
      for (const file of optimizedFiles) {
        const fd = new FormData();
        fd.append('image', file);
        const res = await api.post(`/rentals/${propertyId}/images`, fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        results.push(res.data);
      }
      return results;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.error || "Erreur lors de l'upload des images"
      );
    }
  }
);

/**
 * Activer la propriété / Finaliser l'annonce
 */

export const activateProperty = createAsyncThunk(
  'myRentalProperties/activateProperty',
  async (propertyId, { rejectWithValue }) => {
    try {
      const res = await api.put(`/rentals/${propertyId}`, { is_available: true });
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || "Erreur d'activation");
    }
  }
);

// ==========================================
// SLICE REDUX
// ==========================================

const initialFormData = {
  country: 'Côte d\'Ivoire',
  city: '',
  locality: '',
  quarter: '',
  address: '',
  lat: null,
  lng: null,
  title: '',
  description: '',

  price_per_month: '',
  deposit: '',

  amenities: [],
  photoFiles: [],

  num_rooms: '',
  num_bedrooms: '',
  num_bathrooms: '',
  surface: '',
  furnished: false,
};

const initialState = {
  step: 1,
  rentalProperties: [],
  loading: false,
  error: null,
  success: false,
  createdProperty: null,
  formData: initialFormData,
  submitting: false,
  uploading: false,
  uploadedCount: 0,
  done: false,
};

const myRentalPropertiesSlice = createSlice({
  name: 'myRentalProperties',
  initialState,
  reducers: {
    nextStep(state) {
      if (state.step < 4) state.step += 1;
    },
    prevStep(state) {
      if (state.step > 1) state.step -= 1;
    },
    goToStep(state, action) {
      state.step = action.payload;
    },
    updateFormData(state, action) {
      state.formData = { ...state.formData, ...action.payload };
    },
    setPhotoFiles(state, action) {
      state.formData.photoFiles = action.payload;
    },
    resetRegistration(state) {
      state.step = 1;
      state.formData = initialFormData;
      state.createdProperty = null;
      state.submitting = false;
      state.uploading = false;
      state.uploadedCount = 0;
      state.error = null;
      state.done = false;
    },
    updateRentalImagesInState(state, action) {
      const { propertyId, images } = action.payload;
      const prop = state.rentalProperties.find(
        (p) => p.id === propertyId || p.entity_id === propertyId
      );
      if (prop) {
        prop.images = images;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // --- Fetch All Rental Properties ---
      .addCase(fetchRentalProperties.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchRentalProperties.fulfilled, (state, action) => {
        state.loading = false;
        state.rentalProperties = action.payload;
      })
      .addCase(fetchRentalProperties.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // --- Fetch My Rental Properties ---
      .addCase(fetchMyRentalProperties.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMyRentalProperties.fulfilled, (state, action) => {
        state.loading = false;
        state.rentalProperties = action.payload;
      })
      .addCase(fetchMyRentalProperties.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // --- Create Rental Property ---
      .addCase(createRentalProperty.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(createRentalProperty.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.createdProperty = action.payload;
        if (action.payload?.id) {
          const exists = state.rentalProperties.some(
            (p) => p.id === action.payload.id || p.entity_id === action.payload.entity_id
          );
          if (!exists) {
            state.rentalProperties.unshift(action.payload);
          }
        }
      })
      .addCase(createRentalProperty.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.success = false;
      })

      // --- Update Rental Property ---
      .addCase(updateRentalProperty.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(updateRentalProperty.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.createdProperty = action.payload;
        const index = state.rentalProperties.findIndex(
          (item) => item.id === action.payload.id || item.entity_id === action.payload.entity_id
        );
        if (index !== -1) {
          state.rentalProperties[index] = action.payload;
        }
      })
      .addCase(updateRentalProperty.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.success = false;
      })

      // --- Delete Rental Property ---
      .addCase(deleteRentalProperty.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteRentalProperty.fulfilled, (state, action) => {
        state.loading = false;
        state.rentalProperties = state.rentalProperties.filter(
          (item) => item.id !== action.payload && item.entity_id !== action.payload
        );
      })
      .addCase(deleteRentalProperty.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // --- Upload Property Images ---
      .addCase(uploadPropertyImages.pending, (state) => {
        state.uploading = true;
        state.error = null;
        state.uploadedCount = 0;
      })
      .addCase(uploadPropertyImages.fulfilled, (state, action) => {
        state.uploading = false;
        state.uploadedCount = action.payload.length;
      })
      .addCase(uploadPropertyImages.rejected, (state, action) => {
        state.uploading = false;
        state.error = action.payload;
      })

      // --- Activate Property ---
      .addCase(activateProperty.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(activateProperty.fulfilled, (state, action) => {
        state.loading = false;
        state.done = true;

        // Mettre à jour l'annonce dans la liste
        if (action.payload?.id) {
          const index = state.rentalProperties.findIndex(
            (item) => item.id === action.payload.id || item.entity_id === action.payload.entity_id
          );
          if (index !== -1) {
            state.rentalProperties[index] = action.payload;
          }
          state.createdProperty = action.payload;
        }
      })
      .addCase(activateProperty.rejected, (state, action) => {
        state.loading = false;
        if (state.createdProperty?.id) {
          state.done = true;
        } else {
          state.error = action.payload;
        }
      })

      // --- Update Rental Property Status ---
      .addCase(updateRentalPropertyStatus.fulfilled, (state, action) => {
        const updated = action.payload?.property;
        if (updated) {
          const index = state.rentalProperties.findIndex(
            (item) => item.id === updated.id || item.entity_id === updated.entity_id
          );
          if (index !== -1) {
            state.rentalProperties[index] = { ...state.rentalProperties[index], ...updated };
          }
        }
      });
  },
});

export const {
  nextStep,
  prevStep,
  goToStep,
  updateFormData,
  setPhotoFiles,
  resetRegistration,
  updateRentalImagesInState,
} = myRentalPropertiesSlice.actions;

export default myRentalPropertiesSlice.reducer;
