// src/features/notifications/notificationSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

/**
 * Récupère les notifications paginées depuis le backend Flask (limit & offset).
 * @param {Object} [params]
 * @param {number} [params.limit=5] Nombre d'items par bloc
 * @param {number} [params.offset=0] Index de départ
 * @param {boolean} [params.unread_only=false] Filtrer uniquement les non lues
 * @param {boolean} [params.append=false] Concaténer à la liste existante
 */
export const fetchNotifications = createAsyncThunk(
  'notifications/fetchPaginated',
  async (params = {}, { rejectWithValue }) => {
    const limit = Number(params.limit ?? 5);
    const offset = Number(params.offset ?? 0);
    const unreadOnly = Boolean(params.unread_only);
    const append = Boolean(params.append || offset > 0);

    try {
      const res = await api.get('/notifications', {
        params: {
          limit,
          offset,
          unread_only: unreadOnly,
        },
      });

      const data = res.data || {};
      return {
        notifications: Array.isArray(data.notifications) ? data.notifications : [],
        has_more: Boolean(data.has_more),
        total_count: Number(data.total_count ?? 0),
        unread_count: Number(data.unread_count ?? 0),
        limit,
        offset,
        append,
      };
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.error ||
          err.response?.data?.message ||
          'Impossible de charger les notifications'
      );
    }
  }
);

/**
 * Route ultra-légère pour actualiser le compteur de badge Navbar/BottomNav
 * sans transférer l'historique complet.
 */
export const fetchUnreadCount = createAsyncThunk(
  'notifications/fetchUnreadCount',
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get('/notifications/unread-count');
      return {
        unread_count: Number(res.data?.unread_count ?? 0),
      };
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.error || 'Impossible de récupérer le compteur d’alertes'
      );
    }
  }
);

/**
 * Marque les notifications comme lues via PUT /api/notifications/mark-read.
 * @param {number[]|null} [ids=null] Liste d'IDs ou null pour toutes.
 */
export const markNotificationsAsRead = createAsyncThunk(
  'notifications/markRead',
  async (ids = null, { rejectWithValue }) => {
    try {
      const payload = Array.isArray(ids) && ids.length > 0 ? { ids } : {};
      const res = await api.put('/notifications/mark-read', payload);
      return {
        target: Array.isArray(ids) && ids.length > 0 ? ids : 'ALL',
        unread_count: res.data?.unread_count,
      };
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.error || 'Impossible de marquer les notifications comme lues'
      );
    }
  }
);

const initialState = {
  items: [],
  hasMore: false,
  totalCount: 0,
  unreadCount: 0,
  loading: false,
  loadingMore: false,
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
        state.items = [...newOnes, ...state.items];
        const unreadAdded = newOnes.filter((n) => !n.is_read).length;
        state.unreadCount += unreadAdded;
        state.totalCount += newOnes.length;
      }
    },
    resetNotifications: (state) => {
      state.items = [];
      state.hasMore = false;
      state.totalCount = 0;
      state.unreadCount = 0;
      state.loading = false;
      state.loadingMore = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // fetchNotifications
      .addCase(fetchNotifications.pending, (state, action) => {
        const isAppend = Boolean(action.meta.arg?.append || (action.meta.arg?.offset && action.meta.arg.offset > 0));
        if (isAppend) {
          state.loadingMore = true;
        } else {
          state.loading = true;
        }
        state.error = null;
      })
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.loading = false;
        state.loadingMore = false;
        state.hasMore = action.payload.has_more;
        state.totalCount = action.payload.total_count;
        state.unreadCount = action.payload.unread_count;

        if (action.payload.append || action.payload.offset > 0) {
          const existingIds = new Set(state.items.map((n) => n.id));
          const incomingUnique = (action.payload.notifications || []).filter(
            (n) => !existingIds.has(n.id)
          );
          state.items = [...state.items, ...incomingUnique];
        } else {
          state.items = action.payload.notifications || [];
        }
      })
      .addCase(fetchNotifications.rejected, (state, action) => {
        state.loading = false;
        state.loadingMore = false;
        state.error = action.payload;
      })

      // fetchUnreadCount
      .addCase(fetchUnreadCount.fulfilled, (state, action) => {
        state.unreadCount = action.payload.unread_count;
      })

      // markNotificationsAsRead
      .addCase(markNotificationsAsRead.fulfilled, (state, action) => {
        const { target, unread_count } = action.payload;
        if (target === 'ALL') {
          state.items = state.items.map((n) => ({ ...n, is_read: true }));
          state.unreadCount = 0;
        } else if (Array.isArray(target)) {
          const idSet = new Set(target.map((id) => Number(id)));
          state.items = state.items.map((n) =>
            idSet.has(Number(n.id)) ? { ...n, is_read: true } : n
          );
          if (typeof unread_count === 'number') {
            state.unreadCount = unread_count;
          } else {
            state.unreadCount = Math.max(0, state.unreadCount - target.length);
          }
        }
      })

      // auth/logout
      .addCase('auth/logout/fulfilled', (state) => {
        state.items = [];
        state.hasMore = false;
        state.totalCount = 0;
        state.unreadCount = 0;
        state.loading = false;
        state.loadingMore = false;
        state.error = null;
      });
  },
});

export const { prependIncomingNotifications, resetNotifications } =
  notificationSlice.actions;

export default notificationSlice.reducer;
