// src/features/auth/authSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

// ─── Actions asynchrones ───────────────────────────────────────

    export const loginUser = createAsyncThunk(
    'auth/login',
    async ({ email, password }, { rejectWithValue }) => {
        try {
        const res = await api.post('/auth/login', { email, password });
        // On stocke le token dans localStorage pour les prochaines sessions
        localStorage.setItem('token', res.data.token);
        return res.data; // { user, token }
        } catch (err) {
        return rejectWithValue(err.response.data.error);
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
        return rejectWithValue(err.response.data.error);
        }
    }
    );
    // ─── Slice ────────────────────────────────────────────────────

    const authSlice = createSlice({
    name: 'auth',
    initialState: {
        user: null,
        token: localStorage.getItem('token') || null,
        loading: false,
        error: null,
    },
    reducers: {
        logout(state) {
        state.user  = null;
        state.token = null;
        localStorage.removeItem('token');
        },
    },
    extraReducers: (builder) => {
        // Login
        builder
        .addCase(loginUser.pending, (state) => {
            state.loading = true;
            state.error   = null;
        })
        .addCase(loginUser.fulfilled, (state, action) => {
            state.loading = false;
            state.user    = action.payload.user;
            state.token   = action.payload.token;
        })
        .addCase(loginUser.rejected, (state, action) => {
            state.loading = false;
            state.error   = action.payload;
        })
        // Register (même structure)
        .addCase(registerUser.fulfilled, (state, action) => {
            state.user  = action.payload.user;
            state.token = action.payload.token;
        });
    },
    });


export const { logout } = authSlice.actions;
export default authSlice.reducer;