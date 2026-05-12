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

    return res.data;

    } catch (err) {

    return rejectWithValue(
        err.response?.data?.error || 'Erreur inscription'
    );
    }
}
);

const initialState = {
user: null,
token: localStorage.getItem('token') || null,
isAuthenticated: false,
loading: false,
error: null,
};

const authSlice = createSlice({
name: 'auth',
initialState,

reducers: {
    logout: (state) => {

    localStorage.removeItem('token');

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