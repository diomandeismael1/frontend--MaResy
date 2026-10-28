// src/features/notifications/notificationSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const fetchNotifications = createAsyncThunk(
  'notifications/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get('/user/notifications');
      return {
        notifications: Array.isArray(res.data?.notifications) ? res.data.notifications : [],
        unread_count: Number(res.data?.unread_count ?? 0),
      };
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.error || 'Impossible de charger les notifications'
      );
    }
  }
);

export const markNotificationsAsRead = createAsyncThunk(
  'notifications/markRead',
  async (ids = null, { rejectWithValue }) => {
    try {
      const payload = Array.isArray(ids) && ids.length > 0 ? { ids } : {};
      await api.post('/user/notifications/read', payload);
      return Array.isArray(ids) && ids.length > 0 ? ids : 'ALL';
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.error || 'Impossible de marquer les notifications comme lues'
      );
    }
  }
);

const initialState = {
  items: [],
  unreadCount: 0,
  loading: false,
  error: null,
};

const notificationSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    prependIncomingNotifications: (state, action) => {
      const incoming = Array.isArray(action.payload) ? action.payload : [];
      if (incoming.length === 0) return;

      const existingIds = new Set(state.items.map((n) => n.id));
      const newOnes = incoming.filter((n) => n && !existingIds.has(n.id));
      if (newOnes.length > 0) {
        state.items = [...newOnes, ...state.items].slice(0, 50);
        const unreadAdded = newOnes.filter((n) => !n.is_read).length;
        state.unreadCount += unreadAdded;
      }
    },
    resetNotifications: (state) => {
      state.items = [];
      state.unreadCount = 0;
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchNotifications.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.notifications;
        state.unreadCount = action.payload.unread_count;
      })
      .addCase(fetchNotifications.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(markNotificationsAsRead.fulfilled, (state, action) => {
        const target = action.payload;
        if (target === 'ALL') {
          state.items = state.items.map((n) => ({ ...n, is_read: true }));
          state.unreadCount = 0;
        } else if (Array.isArray(target)) {
          const idSet = new Set(target.map((id) => Number(id)));
          state.items = state.items.map((n) =>
            idSet.has(Number(n.id)) ? { ...n, is_read: true } : n
          );
          state.unreadCount = state.items.filter((n) => !n.is_read).length;
        }
      })
      .addCase('auth/logout/fulfilled', (state) => {
        state.items = [];
        state.unreadCount = 0;
      });
  },
});

export const { prependIncomingNotifications, resetNotifications } =
  notificationSlice.actions;

export default notificationSlice.reducer;

