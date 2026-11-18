// src/hooks/useNotificationBadge.js
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchUnreadCount } from '../features/notifications/notificationSlice';

/**
 * Hook dédié pour la barre de navigation (Navbar Web & BottomNav Android) :
 * Interroge uniquement la route ultra-légère GET /api/notifications/unread-count
 * pour alimenter le badge sans charger l'historique volumineux de notifications.
 */
export function useNotificationBadge() {
  const dispatch = useDispatch();
  const { isAuthenticated } = useSelector((state) => state.auth || {});
  const unreadCount = useSelector((state) => Number(state.notifications?.unreadCount ?? 0));

  useEffect(() => {
    if (isAuthenticated) {
      dispatch(fetchUnreadCount());
    }
  }, [dispatch, isAuthenticated]);

  return {
    unreadCount,
    formattedCount: unreadCount > 99 ? '99+' : unreadCount,
    hasUnread: unreadCount > 0,
    refreshBadge: () => dispatch(fetchUnreadCount()),
  };
}

export default useNotificationBadge;
