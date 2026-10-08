// src/features/auth/registerHostSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';
import { compressImages } from '../../utils/imageCompressor';


// Soumission finale : crée compte + logement en une requête
export const submitHostRegistration = createAsyncThunk(
  'registerHost/submit',
  async (allData, { rejectWithValue }) => {
    try {
      const res = await api.post('/auth/register/host', allData);
      return res.data; // { user, token, property }
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || 'Erreur lors de l\'inscription');
    }
  }
);

// Upload des photos après création (étape 4, compressées et converties en WebP)
export const uploadPropertyImages = createAsyncThunk(
  'registerHost/uploadImages',
  async ({ propertyId, files }, { rejectWithValue }) => {
    try {
      const results = [];
      const optimizedFiles = await compressImages(files);
      for (const file of optimizedFiles) {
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

// Active le logement une fois les photos uploadées
export const activateProperty = createAsyncThunk(
  'registerHost/activate',
  async (propertyId) => {
    const res = await api.put(`/properties/${propertyId}`, { is_available: true });
    return res.data;
  }
);

const registerHostSlice = createSlice({
  name: 'registerHost',
  initialState: {
    // Données collectées étape par étape
    step: 1,          // étape courante (1 à 5)
    formData: {
      // Étape 1 — Type d'entité & Infos personnelles / légales
      account_type: 'individual',
      first_name: '', last_name: '', email: '', password: '', phone: '',
      company_name: '', rccm_number: '', id_fiscale: '', company_address: '', company_phone: '',
      manager_full_name: '', manager_email: '', manager_phone: '', manager_id_card_number: '',
      // Étape 2 — Localisation
      country: '', city: '', address: '', locality: '', quarter: '', lat: null, lng: null,
      // Étape 3 — Détails logement
      title: '', description: '', price_per_night: '', max_guests: '', num_rooms: '', amenities: [],
      // Étape 4 — Photos (stockées localement avant upload)
      photoFiles: [],
    },
    // Résultat après soumission
    createdUser:     null,
    createdProperty: null,
    token:           null,
    // États de chargement
    submitting:    false,
    uploading:     false,
    uploadedCount: 0,
    error:         null,
    done:          false, // true quand tout est fini (compte + logement + photos)
  },
  reducers: {
    // Avancer à l'étape suivante
    nextStep(state) {
      if (state.step < 5) state.step += 1;
    },
    // Reculer à l'étape précédente
    prevStep(state) {
      if (state.step > 1) state.step -= 1;
    },
    // Aller directement à une étape
    goToStep(state, action) {
      state.step = action.payload;
    },
    // Mettre à jour les données du formulaire (fonctionne pour n'importe quel champ)
    updateFormData(state, action) {
      state.formData = { ...state.formData, ...action.payload };
    },
    // Stocker les fichiers photos sélectionnés
    setPhotoFiles(state, action) {
      state.formData.photoFiles = action.payload;
    },
    // Réinitialiser tout (utile si l'utilisateur abandonne)
    resetRegistration(state) {
      state.step             = 1;
      state.formData         = {
        account_type: 'individual',
        first_name:'', last_name:'', email:'', password:'', phone:'',
        company_name: '', rccm_number: '', id_fiscale: '', company_address: '', company_phone: '',
        manager_full_name: '', manager_email: '', manager_phone: '', manager_id_card_number: '',
        country:'', city:'', address:'', locality:'', quarter:'', lat: null, lng: null,
        title:'', description:'', price_per_night:'', max_guests:'', num_rooms:'', photoFiles:[], amenities: [],
      };
      state.createdUser      = null;
      state.createdProperty  = null;
      state.token            = null;
      state.submitting       = false;
      state.uploading        = false;
      state.uploadedCount    = 0;
      state.error            = null;
      state.done             = false;
    },
    clearError(state) { state.error = null; },
  },
  extraReducers: (builder) => {
    // Soumission compte + logement
    builder
      .addCase(submitHostRegistration.pending, (s) => {
        s.submitting = true; s.error = null;
      })
      .addCase(submitHostRegistration.fulfilled, (s, a) => {
        s.submitting       = false;
        s.createdUser      = a.payload.user;
        s.createdProperty  = a.payload.property;
        s.token            = a.payload.token;
        s.step             = 4; // passe automatiquement à l'étape photos
      })
      .addCase(submitHostRegistration.rejected, (s, a) => {
        s.submitting = false; s.error = a.payload;
      })

    // Upload photos
      .addCase(uploadPropertyImages.pending, (s) => {
        s.uploading = true; s.error = null; s.uploadedCount = 0;
      })
      .addCase(uploadPropertyImages.fulfilled, (s, a) => {
        s.uploading     = false;
        s.uploadedCount = a.payload.length;
      })
      .addCase(uploadPropertyImages.rejected, (s, a) => {
        s.uploading = false; s.error = a.payload;
      })

    // Activation logement
      .addCase(activateProperty.fulfilled, (s) => {
        s.done = true; // tout est terminé !
      });
  },
});

export const {
  nextStep, prevStep, goToStep,
  updateFormData, setPhotoFiles,
  resetRegistration, clearError,
} = registerHostSlice.actions; 

export default registerHostSlice.reducer;