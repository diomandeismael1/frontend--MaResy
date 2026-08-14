import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api'



;

// ==========================================
// THUNKS ASYNCHRONES (ACTIONS API)
// ==========================================

/**
 * Récupérer la liste de tous les logements en location
 * GET /api/rentals/
 */


export const fetchRentalProperties = createAsyncThunk(
  'myRentalProperties/fetchRentalProperties',
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get(`rentals/`, );
      return res.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.error || 'Erreur lors de la récupération des logements en location'
      );
    }
  }
);


/**
 * Récupérer la liste des logements en location de l'hôte connecté
 * GET /api/rentals/my
 */
export const FetchMyRentalProperties = createAsyncThunk(
  'myRentalProperties/fetchMyRentalProperties',
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get(`rental_properties/my`, );
      return res.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.error || 'Erreur lors de la récupération de vos logements en location'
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
      const res = await api.post(`/rentals`, propertyData);
      return res.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.error || 'Erreur lors de la création du logement'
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
      const response = await axios.put(`${API_URL}/${id}`, data, getAuthHeader());
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.error || 'Erreur lors de la modification du logement'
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
      await axios.delete(`${API_URL}/${id}`, getAuthHeader());
      return id; // On retourne l'ID pour le filtrer dans le state local
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.error || 'Erreur lors de la suppression du logement'
      );
    }
  }
);

// ==========================================
// SLICE REDUX
// ==========================================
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
}


const initialState = {
  step: 1,
  properties: [],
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
    nextStep(state){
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


    // Réinitialiser les états d'erreur et de succès (ex: après fermeture d'un modal/formulaire)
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
  },
  extraReducers: (builder) => {
    builder
      // --- Fetch My Rental Properties ---
      .addCase(FetchMyRentalProperties.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(FetchMyRentalProperties.fulfilled, (state, action) => {
        state.loading = false;
        state.properties = action.payload;
      })
      .addCase(FetchMyRentalProperties.rejected, (state, action) => {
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
        state.properties.unshift(action.payload); // Ajouter le nouveau logement en tête de liste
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
        const index = state.properties.findIndex(
          (item) => item.id === action.payload.id
        );
        if (index !== -1) {
          state.properties[index] = action.payload;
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
        state.properties = state.properties.filter(
          (item) => item.id !== action.payload
        );
      })
      .addCase(deleteRentalProperty.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { resetRentalState, nextStep, prevStep, goToStep, updateFormData, setPhotoFiles     } = myRentalPropertiesSlice.actions;
export default myRentalPropertiesSlice.reducer;