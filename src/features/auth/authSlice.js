import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const loginUser = createAsyncThunk(
'auth/login',
async ({ email, password }, { rejectWithValue }) => {
    try {
    const res = await api.post('/auth/login', {
        email,
        password,
    });
    localStorage.setItem('token', res.data.token);
    localStorage.setItem('user', JSON.stringify(res.data.user));
    return res.data;
    } catch (err) {
    return rejectWithValue(
        err.response?.data?.error || 'Erreur de connexion'
    );
    }
}
);

export const registerUser = createAsyncThunk(
'auth/register',
async (userData, { rejectWithValue }) => {
    try {

    const res = await api.post('/auth/register', userData);
    localStorage.setItem('token', res.data.token);
    localStorage.setItem('user', JSON.stringify(res.data.user));
    return res.data;
    } catch (err) {
    return rejectWithValue(
        err.response?.data?.error || 'Erreur inscription'
    );
    }
}
);

export const fetchMe = createAsyncThunk(
'auth/fetchMe',
async (_, { rejectWithValue }) => {
    try {
        const res = await api.get('/auth/me');
        return res.data;
    } catch (err) {
        return rejectWithValue(
            err.response?.data?.error || 'Erreur lors de la récupération des informations de l\'utilisateur'
        );
    }
}
);

const initialState = {
user: localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')) : null,
token: localStorage.getItem('token') || null,
isAuthenticated: !!localStorage.getItem('token'),
loading: false,
error: null,

};

const authSlice = createSlice({
name: 'auth',
initialState,

reducers: {

    // LOGOUT
    logout: (state) => {

    localStorage.removeItem('token');
    localStorage.removeItem('user');

    state.user = null;
    state.token = null;
    state.isAuthenticated = false;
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
        state.token = action.payload.token;
        state.isAuthenticated = true;
    })

    .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
    })

    // REGISTER

    .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
    })

    .addCase(registerUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.isAuthenticated = true;
    })

    .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
    });
},
});

export const { logout } = authSlice.actions;

export default authSlice.reducer;