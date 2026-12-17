import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';
import storageService from '../../services/storageService';
import { unregisterDevice } from '../../services/pushNotifications';

// Connexion utilisateur (persistance hybride @capacitor/preferences + localStorage + cookies HTTP-Only)
export const loginUser = createAsyncThunk(
  'auth/login',
  async ({ identifier, email, password }, { rejectWithValue }) => {
    try {
      const loginId = (identifier ?? email ?? '').trim();
      const res = await api.post('/auth/login', {
        identifier: loginId,
        email: loginId,
        password,
      });

      const accessToken = res.data?.access_token || res.data?.token;
      const refreshToken = res.data?.refresh_token;
      await storageService.setTokens({ accessToken, refreshToken });
      if (res.data?.user) {
        await storageService.setUser(res.data.user);
      }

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

// Hydratation du stockage natif (@capacitor/preferences) et vérification de la session en cours
export const fetchMe = createAsyncThunk(
  'auth/fetchMe',
  async (_, { rejectWithValue }) => {
    // 1. Hydrater le cache depuis @capacitor/preferences (Mobile) ou localStorage (Web)
    const hydrated = await storageService.hydrate();

    try {
      const res = await api.get('/auth/me');
      if (res.data) {
        await storageService.setUser(res.data);
      }
      return res.data;
    } catch (err) {
      const status = err.response?.status;

      // Si erreur réseau / timeout / 5xx (ex: réveil Render ou perte 3G/4G momentanée)
      // et qu'une session locale valide existe, conserver la session active hors-ligne.
      if (
        (!status || status >= 500) &&
        hydrated.user &&
        (hydrated.accessToken || hydrated.refreshToken)
      ) {
        return hydrated.user;
      }

      // Si rejet d'authentification explicite (401/403/404 après tentative de refresh), purger la session
      await storageService.clearAuth();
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
      const updated = res.data?.user || res.data;
      if (updated) {
        await storageService.setUser(updated);
      }
      return res.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.error || 'Erreur lors de la mise à jour du profil'
      );
    }
  }
);

// Déconnexion utilisateur (invalide les cookies côté serveur, révoque le token FCM et purge storageService)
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
      await storageService.clearAuth();
    }
    return true;
  }
);

const savedUser = storageService.getUserSync();
const savedToken =
  storageService.getAccessTokenSync() || storageService.getRefreshTokenSync();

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
    // Logout synchrone (fallback / nettoyage immédiat sur événement auth:session_expired)
    logout: (state) => {
      storageService.clearAuth();
      state.user = null;
      state.isAuthenticated = false;
      state.isCheckingAuth = false;
      state.error = null;
    },
    clearAuthError: (state) => {
      state.error = null;
    },
    setCredentials: (state, action) => {
      const { user, token, access_token, refresh_token } = action.payload || {};
      const resolvedAccess = access_token || token;

      state.user = user || state.user;
      state.isAuthenticated = true;
      state.isCheckingAuth = false;
      state.error = null;

      if (user) {
        storageService.setUser(user);
      }
      if (resolvedAccess || refresh_token) {
        storageService.setTokens({
          accessToken: resolvedAccess,
          refreshToken: refresh_token,
        });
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
      .addCase(registerUser.fulfilled, (state) => {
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

      // FETCH ME (Session verification & native storage hydration)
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
      .addCase('registerHost/submit/fulfilled', (state) => {
        state.user = null;
        state.isAuthenticated = false;
        state.isCheckingAuth = false;
      });
  },
});

export const { logout, clearAuthError, setCredentials } = authSlice.actions;

export default authSlice.reducer;
