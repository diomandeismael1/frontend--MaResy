import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';
import { compressImages } from '../../utils/imageCompressor';

// Récupérer mes logements (supporte un filtre optionnel ?status=sold|archived|published)
export const fetchMyProperties = createAsyncThunk(
  'properties/myProperties',
  async (statusFilter, { rejectWithValue }) => {
    try {
      const url = statusFilter && statusFilter !== 'all' 
        ? `/properties/my?status=${statusFilter}` 
        : '/properties/my';
      const res = await api.get(url);
      return res.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.error || "Erreur lors du chargement des données de vos logements"
      );
    }
  }
);

// Modifier le statut d'une annonce (published, sold, archived, rented)
export const updatePropertyStatus = createAsyncThunk(
  'properties/updateStatus',
  async ({ id, status }, { rejectWithValue }) => {
    try {
      const res = await api.patch(`/properties/${id}/status`, { status });
      return res.data;
    } catch (err) {
      // Fallback avec POST si PATCH est restreint par un proxy/firewall
      try {
        const fallbackRes = await api.post(`/properties/${id}/status`, { status });
        return fallbackRes.data;
      } catch (fallbackErr) {
        return rejectWithValue(
          err.response?.data || fallbackErr.response?.data || { error: 'Erreur lors de la modification du statut' }
        );
      }
    }
  }
);

// Marquer une annonce comme vendue
export const markPropertySold = createAsyncThunk(
  'properties/markSold',
  async (id, { rejectWithValue }) => {
    try {
      const res = await api.patch(`/properties/${id}/sold`);
      return res.data;
    } catch (err) {
      try {
        const fallbackRes = await api.post(`/properties/${id}/sold`);
        return fallbackRes.data;
      } catch (fallbackErr) {
        return rejectWithValue(
          err.response?.data || fallbackErr.response?.data || { error: 'Erreur lors du marquage comme vendu' }
        );
      }
    }
  }
);

// Archiver une annonce
export const archiveProperty = createAsyncThunk(
  'properties/archive',
  async (id, { rejectWithValue }) => {
    try {
      const res = await api.patch(`/properties/${id}/archive`);
      return res.data;
    } catch (err) {
      try {
        const fallbackRes = await api.post(`/properties/${id}/archive`);
        return fallbackRes.data;
      } catch (fallbackErr) {
        return rejectWithValue(
          err.response?.data || fallbackErr.response?.data || { error: "Erreur lors de l'archivage" }
        );
      }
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
        err.response?.data || { error: "Erreur lors de la création de la propriété" }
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

// Upload des photos après création (compressées et converties en WebP)
export const uploadPropertyImages = createAsyncThunk(
  'registerProperties/uploadImages',
  async ({ propertyId, files }, { rejectWithValue }) => {
    try {
      const results = [];
      const optimizedFiles = await compressImages(files);
      for (const file of optimizedFiles) {
        const fd = new FormData();
        fd.append('image', file);
        const res = await api.post(`/properties/${propertyId}/images`, fd);
        results.push(res.data);
      }
      return results;
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || 'Erreur upload images');
    }
  }
);

export const initialPropertyFormData = {
  // Classification
  listing_type: 'residence', // 'residence', 'rental', 'sale_house', 'sale_land', 'rent_land'

  // Informations générales & Localisation
  title: '',
  description: '',
  country: "Côte d'Ivoire",
  city: 'Abidjan',
  locality: '',
  quarter: '',
  address: '',
  lat: null,
  lng: null,

  // Tarification
  price: '',
  price_per_night: '',
  monthly_rent: '',
  rent_period: 'monthly', // 'monthly' ou 'yearly'

  // Spécifique Location Longue Durée (rental)
  caution_months: 2,
  advance_months: 2,
  agency_fee: '',
  agency_fees: '',

  // Spécifique Maison / Villa & Résidence
  surface_area: '',
  land_surface_area: '',
  num_rooms: 3,
  rooms: 3,
  bedrooms: 2,
  bathrooms: 2,
  has_garage: false,
  year_built: '',
  max_guests: 2,
  property_condition: 'Neuf', // 'Neuf', 'En construction', 'Seconde main'
  staggered_payment: false,

  // Spécifique Terrains & Titres fonciers (sale_land, rent_land, sale_house)
  title_deed_type: [], // Aucun document par défaut pour les terrains et maisons en vente (tableau de documents)
  is_serviced: false,
  serviced_water: false,
  serviced_electricity: false,
  serviced_access_road: false,
  topography: 'Plat', // 'Plat', 'En pente', 'Bas-fond'
  land_usage: 'Commercial', // 'Agricole', 'Commercial', 'Industriel', 'Événementiel', 'Parking'
  lease_duration: 'Bail commercial', // 'Bail commercial', 'Bail emphytéotique', 'Courte durée'

  // Équipements & Photos
  amenities: [],
  photoFiles: [],
};

const myPropertiesSlice = createSlice({
  name: 'myProperties',
  initialState: {
    step: 1,
    properties: [],
    loading: false,
    error: null,
    formData: initialPropertyFormData,
    createdProperty: null,
    submitting: false,
    uploading: false,
    uploadedCount: 0,
    done: false,
  },
  reducers: {
    nextStep(state) {
      if (state.step < 5) state.step += 1;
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
      state.formData = initialPropertyFormData;
      state.createdProperty = null;
      state.submitting = false;
      state.uploading = false;
      state.uploadedCount = 0;
      state.error = null;
      state.done = false;
    },
    completeRegistration(state) {
      state.submitting = false;
      state.uploading = false;
      state.loading = false;
      state.done = true;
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
        state.submitting = true;
      })
      .addCase(addMyProperties.fulfilled, (state, action) => {
        state.loading = false;
        state.submitting = false;
        state.createdProperty = action.payload;
        if (action.payload?.id) {
          const exists = state.properties.some(
            (p) => p.id === action.payload.id || p.entity_id === action.payload.entity_id
          );
          if (!exists) {
            state.properties.unshift(action.payload);
          }
        }
      })
      .addCase(addMyProperties.rejected, (state, action) => {
        state.loading = false;
        state.submitting = false;
        state.error = typeof action.payload === 'string'
          ? action.payload
          : (action.payload?.message || action.payload?.error || 'Erreur lors de la création');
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
      .addCase(activateProperty.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(activateProperty.fulfilled, (state, action) => {
        state.submitting = false;
        state.done = true;
        if (action.payload?.id) {
          state.createdProperty = action.payload;
        }
      })
      .addCase(activateProperty.rejected, (state) => {
        state.submitting = false;
        if (state.createdProperty?.id) {
          state.done = true;
        }
      })

      // Update Status (sold, archived, published...)
      .addCase(updatePropertyStatus.fulfilled, (state, action) => {
        const updated = action.payload?.property;
        if (updated) {
          const index = state.properties.findIndex(
            (item) => item.id === updated.id || item.entity_id === updated.entity_id
          );
          if (index !== -1) {
            state.properties[index] = { ...state.properties[index], ...updated };
          }
        }
      })

      // Mark as Sold
      .addCase(markPropertySold.fulfilled, (state, action) => {
        const updated = action.payload?.property;
        if (updated) {
          const index = state.properties.findIndex(
            (item) => item.id === updated.id || item.entity_id === updated.entity_id
          );
          if (index !== -1) {
            state.properties[index] = { ...state.properties[index], ...updated };
          }
        }
      })

      // Archive Property
      .addCase(archiveProperty.fulfilled, (state, action) => {
        const updated = action.payload?.property;
        if (updated) {
          const index = state.properties.findIndex(
            (item) => item.id === updated.id || item.entity_id === updated.entity_id
          );
          if (index !== -1) {
            state.properties[index] = { ...state.properties[index], ...updated };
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
  completeRegistration,
  clearError,
  updatePropertyImagesInState,
} = myPropertiesSlice.actions;

export default myPropertiesSlice.reducer;
