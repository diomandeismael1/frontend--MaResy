import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';
import { unregisterDevice } from '../../services/pushNotifications';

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

// Mise à jour du profil utilisateur (avec versionnage automatique)
export const updateUserProfile = createAsyncThunk(
  'auth/updateProfile',
  async (profileData, { rejectWithValue }) => {
    try {
      const res = await api.put('/auth/me', profileData);
      return res.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.error || 'Erreur lors de la mise à jour du profil'
      );
    }
  }
);

// Déconnexion utilisateur (invalide les cookies côté serveur et révoque le token FCM)
export const logoutUser = createAsyncThunk(
  'auth/logout',
  async () => {
    try {
      await unregisterDevice();
    } catch (err) {
      console.warn('Erreur lors de la révocation du token push:', err);
    }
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

const savedUser = (() => {
  try {
    const raw = localStorage.getItem('user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
})();
const savedToken = localStorage.getItem('token');

const initialState = {
  user: savedUser,
  isAuthenticated: Boolean(savedUser || savedToken),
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
    setCredentials: (state, action) => {
      state.user = action.payload.user;
      state.isAuthenticated = true;
      state.isCheckingAuth = false;
      state.error = null;
      if (action.payload.user) {
        localStorage.setItem('user', JSON.stringify(action.payload.user));
      }
      if (action.payload.token) {
        localStorage.setItem('token', action.payload.token);
      }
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
        if (action.payload.user) {
          localStorage.setItem('user', JSON.stringify(action.payload.user));
        }
        if (action.payload.token) {
          localStorage.setItem('token', action.payload.token);
        }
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
        state.user = null;
        state.isAuthenticated = false;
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
        if (action.payload) {
          localStorage.setItem('user', JSON.stringify(action.payload));
        }
      })
      .addCase(fetchMe.rejected, (state) => {
        state.isCheckingAuth = false;
        state.user = null;
        state.isAuthenticated = false;
        localStorage.removeItem('user');
        localStorage.removeItem('token');
      })

      // UPDATE USER PROFILE
      .addCase(updateUserProfile.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateUserProfile.fulfilled, (state, action) => {
        state.loading = false;
        const updated = action.payload?.user || action.payload;
        state.user = updated;
        state.error = null;
        if (updated) {
          localStorage.setItem('user', JSON.stringify(updated));
        }
      })
      .addCase(updateUserProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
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
        state.user = null;
        state.isAuthenticated = false;
        state.isCheckingAuth = false;
      });
  },
});

export const { logout, clearAuthError, setCredentials } = authSlice.actions;

export default authSlice.reducer;
