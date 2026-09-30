import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

// Récupérer mes logements
export const fetchMyProperties = createAsyncThunk(
  'properties/myProperties',
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get('/properties/my');
      return res.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.error || "Erreur lors du chargement des données de vos logements"
      );
    }
  }
);

// Créer un logement (avec formData contenant les amenities)
export const addMyProperties = createAsyncThunk(
  'properties/createProperties',
  async (propertyData, { rejectWithValue }) => {
    try {
      const res = await api.post('/properties', propertyData);
      return res.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.error || "Erreur lors de la création de la propriété"
      );
    }
  }
);

// Active le logement une fois les photos uploadées
export const activateProperty = createAsyncThunk(
  'properties/activate',
  async (propertyId, { rejectWithValue }) => {
    try {
      const res = await api.put(`/properties/${propertyId}`, { is_available: true });
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || "Erreur d'activation");
    }
  }
);

// Mettre à jour une propriété (versionnée)
export const updateProperty = createAsyncThunk(
  'properties/updateProperty',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const res = await api.put(`/properties/${id}`, data);
      return res.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.error || 'Erreur lors de la mise à jour du logement'
      );
    }
  }
);

// Supprimer une propriété
export const deleteProperty = createAsyncThunk(
  'properties/deleteProperty',
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`/properties/${id}`);
      return id;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.error || 'Erreur lors de la suppression du logement'
      );
    }
  }
);

// Upload des photos après création
export const uploadPropertyImages = createAsyncThunk(
  'registerProperties/uploadImages',
  async ({ propertyId, files }, { rejectWithValue }) => {
    try {
      const results = [];
      for (const file of files) {
        const fd = new FormData();
        fd.append('image', file);
        const res = await api.post(`/properties/${propertyId}/images`, fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        results.push(res.data);
      }
      return results;
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || 'Erreur upload images');
    }
  }
);

const initialFormData = {
  country: '',
  city: '',
  locality: '',
  quarter: '',
  address: '',
  lat: null,
  title: '',
  description: '',
  price_per_night: '',
  max_guests: '',
  num_rooms: '',
  amenities: [], // Contient les objets ou IDs des commodités
  photoFiles: [],
};

const myPropertiesSlice = createSlice({
  name: 'myProperties',
  initialState: {
    step: 1,
    properties: [],
    loading: false,
    error: null,
    formData: initialFormData,
    createdProperty: null,
    submitting: false,
    uploading: false,
    uploadedCount: 0,
    done: false,
  },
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
    clearError(state) {
      state.error = null;
    },
    updatePropertyImagesInState(state, action) {
      const { propertyId, images } = action.payload;
      const prop = state.properties.find(
        (p) => p.id === propertyId || p.entity_id === propertyId
      );
      if (prop) {
        prop.images = images;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch My Properties
      .addCase(fetchMyProperties.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMyProperties.fulfilled, (state, action) => {
        state.loading = false;
        // Vérification de sécurité pour s'assurer d'avoir un tableau
        state.properties = Array.isArray(action.payload)
          ? action.payload
          : action.payload?.properties || [];
      })
      .addCase(fetchMyProperties.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Add Property
      .addCase(addMyProperties.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.createdProperty = null;
        state.submitting = true;
      })
      .addCase(addMyProperties.fulfilled, (state, action) => {
        state.loading = false;
        state.submitting = false;
        state.createdProperty = action.payload;
      })
      .addCase(addMyProperties.rejected, (state, action) => {
        state.loading = false;
        state.submitting = false;
        state.error = action.payload;
      })

      // Upload Images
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

      // Update Property
      .addCase(updateProperty.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateProperty.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.properties.findIndex(
          (item) => item.id === action.payload.id || item.entity_id === action.payload.entity_id
        );
        if (index !== -1) {
          state.properties[index] = action.payload;
        }
      })
      .addCase(updateProperty.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Delete Property
      .addCase(deleteProperty.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteProperty.fulfilled, (state, action) => {
        state.loading = false;
        state.properties = state.properties.filter(
          (item) => item.id !== action.payload && item.entity_id !== action.payload
        );
      })
      .addCase(deleteProperty.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Activation
      .addCase(activateProperty.fulfilled, (state) => {
        state.done = true;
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
  clearError,
  updatePropertyImagesInState,
} = myPropertiesSlice.actions;

export default myPropertiesSlice.reducer;