import {
    createSlice, createAsyncThunk,
} from '@reduxjs/toolkit';
import api from '../../services/api';


export const fetchMyProperties = createAsyncThunk(
    'properties/myProperties', 
async (_,{rejectWithValue})=>{
    try{
        const res = await api.get('/properties/my');
    return res.data ;
    }catch(err){
        return rejectWithValue(
            err.response?.data?.error || "erreur lors du chargement des données de vos logements"
        )
    }
}
)

export const addMyProperties = createAsyncThunk(
    'properties/createProperties', 
    async (propertyData,{rejectWithValue})=>{
        try{
            const res = await api.post('/properties', propertyData);
            return res.data
        }
        catch(err){
            return rejectWithValue(err.response?.data?.error || "Erreur lors de la création de la propriété" )
        }
    }
)

// Active le logement une fois les photos uploadées
export const activateProperty = createAsyncThunk(
  'properties/activate',
  async (propertyId) => {
    const res = await api.put(`/properties/${propertyId}`, { is_available: true });
    return res.data;
  }
);

// Upload des photos après création (étape 4)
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


const myPropertiesSlice = createSlice({
    name : 'myProperties', 

    initialState: {
        step: 1,
        properties: [],
        loading: false,
        error: null,
    formData: {
        // Étape 1 — Localisation
        country: '', city: '',locality:'',quarter:'' , address: '',lat: null,
        // Étape 2 — Détails logement
        title: '', description: '', price_per_night: '', max_guests: '', num_rooms: '',amenities : [],
        // Étape 3 — Photos (stockées localement avant upload)
        photoFiles: [],
    },
    // Résultat après soumission

        createdProperty : null,
        submitting: false,
        uploading: false,
        uploadedCount: 0,
        error: null ,
        done: false,
    }, 
            reducers: {
            // Avancer à l'étape suivante
            nextStep(state) {
            if (state.step < 4) state.step += 1;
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
            state.formData         = { country:'', city:'', address:'', locality:'',quarter:'', title:'', description:'', price_per_night:'', max_guests:'', num_rooms:'',amenities : [], photoFiles:[] };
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
    extraReducers:(builder)=>{
        builder

        .addCase(fetchMyProperties.pending, (state)=>{
            state.loading = true;
        })

        .addCase(fetchMyProperties.fulfilled, (state, action)=>{
            state.loading = false;
            state.properties = action.payload; 
        })

        .addCase(fetchMyProperties.rejected, (state, action)=>{
            state.loading = false ;
            state.error = action.payload;
        })

        // Add properties

        .addCase(addMyProperties.pending, (state)=>{
            state.loading = true;
            state.error = null;
            state.createdProperty = null;
            state.submitting = true;
        })

        // .addCase(addMyProperties.fulfilled, (state, action)=>{
        //     state.loading = false;
        //     state.createdProperty = action.payload.property;
        //     state.submitting = false;
        // })

        .addCase(addMyProperties.fulfilled, (state, action)=>{
        state.loading = false;
        state.createdProperty = action.payload;
        state.submitting = false;
})

        .addCase(addMyProperties.rejected, (state, action)=>{
            state.loading = false ;
            state.error = action.payload;
            state.uploading = false;

        })

        // Upload photos
        .addCase(uploadPropertyImages.pending, (state) => {
            state.uploading = true; state.error = null; state.uploadedCount = 0;
        })
        .addCase(uploadPropertyImages.fulfilled, (state, action) => {
            state.uploading     = false;
            state.uploadedCount = action.payload.length;
        })
        .addCase(uploadPropertyImages.rejected, (state, action) => {
            state.uploading = false; state.error = action.payload;
        })

        // Activation logement
        .addCase(activateProperty.fulfilled, (state) => {
            state.done = true; // tout est terminé !
        });
    }
    
})
export const { nextStep, prevStep, goToStep, updateFormData, setPhotoFiles, resetRegistration, clearError } = myPropertiesSlice.actions ;
export default myPropertiesSlice.reducer ;

