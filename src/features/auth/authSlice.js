import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

// Connexion utilisateur (les tokens sont gérés exclusivement via cookies HTTP-Only)
export const loginUser = createAsyncThunk(
  'auth/login',
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const res = await api.post('/auth/login', {
        email,
        password,
      });
      return res.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.error || err.response?.data?.msg || 'Erreur de connexion'
      );
    }
  }
);

// Inscription utilisateur
export const registerUser = createAsyncThunk(
  'auth/register',
  async (userData, { rejectWithValue }) => {
    try {
      const res = await api.post('/auth/register', userData);
      return res.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.error || err.response?.data?.msg || 'Erreur inscription'
      );
    }
  }
);

// Vérification de la session en cours via cookie HTTP-Only
export const fetchMe = createAsyncThunk(
  'auth/fetchMe',
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get('/auth/me');
      return res.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.error || 'Session invalide ou expirée'
      );
    }
  }
);

// Déconnexion utilisateur (invalide les cookies côté serveur)
export const logoutUser = createAsyncThunk(
  'auth/logout',
  async () => {
    try {
      await api.post('/auth/logout');
    } catch (err) {
      console.warn('Erreur lors de la déconnexion backend:', err);
    } finally {
      // Nettoyage de résidus éventuels d'anciennes sessions
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
    return true;
  }
);

const initialState = {
  user: null,
  isAuthenticated: false,
  isCheckingAuth: true, // Vérification initiale de la session au démarrage de l'application
  loading: false,
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,

  reducers: {
    // Logout synchrone (fallback / nettoyage immédiat de sécurité)
    logout: (state) => {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      state.user = null;
      state.isAuthenticated = false;
      state.error = null;
    },
    clearAuthError: (state) => {
      state.error = null;
    },
  },

  extraReducers: (builder) => {
    builder
      // LOGIN
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.isAuthenticated = true;
        state.isCheckingAuth = false;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.isCheckingAuth = false;
      })

      // REGISTER
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.isAuthenticated = true;
        state.isCheckingAuth = false;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.isCheckingAuth = false;
      })

      // FETCH ME (Session verification)
      .addCase(fetchMe.pending, (state) => {
        state.isCheckingAuth = true;
      })
      .addCase(fetchMe.fulfilled, (state, action) => {
        state.isCheckingAuth = false;
        state.user = action.payload;
        state.isAuthenticated = true;
      })
      .addCase(fetchMe.rejected, (state) => {
        state.isCheckingAuth = false;
        state.user = null;
        state.isAuthenticated = false;
      })

      // LOGOUT USER
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.isAuthenticated = false;
        state.isCheckingAuth = false;
        state.error = null;
      })

      // REGISTER HOST
      .addCase('registerHost/submit/fulfilled', (state, action) => {
        state.user = action.payload.user;
        state.isAuthenticated = true;
        state.isCheckingAuth = false;
      });
  },
});

export const { logout, clearAuthError } = authSlice.actions;

export default authSlice.reducer;