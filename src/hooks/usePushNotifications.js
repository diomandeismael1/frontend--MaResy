import { useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { PushNotifications } from '@capacitor/push-notifications';
import { LocalNotifications } from '@capacitor/local-notifications';
import { App as CapacitorApp } from '@capacitor/app';
import api from '../services/api';
import { sanitizeTargetUrl } from '../utils/deepLink';
import {
  isAndroidNative,
  registerDeviceTokenOnServer,
  unregisterDevice as unregisterDeviceService,
} from '../services/pushNotifications';
import {
  fetchUnreadCount,
  prependIncomingNotifications,
} from '../features/notifications/notificationSlice';
import { useToast } from '../components/common/ToastProvider';

export { unregisterDeviceService as unregisterDevice };

const POLL_INTERVAL_MS = 12000; // 12 secondes

function isFirebaseConfiguredOnDevice() {
  try {
    if (
      typeof window !== 'undefined' &&
      window.ImoyaNative &&
      typeof window.ImoyaNative.isFirebaseConfigured === 'function'
    ) {
      return Boolean(window.ImoyaNative.isFirebaseConfigured());
    }
  } catch {
    return false;
  }
  return false;
}

export function usePushNotifications() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { showToast } = useToast();
  const { user, isAuthenticated, isCheckingAuth } = useSelector((state) => state.auth);

  // Queue en mémoire pour le cold-start / ouverture depuis notification tant que l'auth charge
  const pendingTargetRef = useRef(null);
  const registeredForUserRef = useRef(null);
  const showToastRef = useRef(showToast);
  const isAppActiveRef = useRef(true);
  const localPermissionGrantedRef = useRef(false);

  useEffect(() => {
    showToastRef.current = showToast;
  }, [showToast]);

  // 1. Listeners PushNotifications + LocalNotifications + AppState montés dès le démarrage
  useEffect(() => {
    const listenerHandles = [];
    let isMounted = true;

    const enqueueAndDispatchNavigation = (rawUrl) => {
      if (!isMounted) return;
      const safeUrl = sanitizeTargetUrl(rawUrl || '/');
      pendingTargetRef.current = safeUrl;
      window.dispatchEvent(new CustomEvent('imoya:push-navigate', { detail: safeUrl }));
    };

    const setupNativeListeners = async () => {
      if (!isAndroidNative()) {
        return;
      }

      // Suivi de l'état premier plan / arrière-plan de l'app Android
      try {
        const appStateHandle = await CapacitorApp.addListener('appStateChange', ({ isActive }) => {
          isAppActiveRef.current = Boolean(isActive);
        });
        listenerHandles.push(appStateHandle);
      } catch (err) {
        console.warn('[Notifications] appStateChange warning:', err);
      }

      // Création du canal haute priorité Android 8+ pour LocalNotifications (Sans Firebase)
      try {
        await LocalNotifications.createChannel({
          id: 'imoya_default',
          name: 'Notifications IMOYA',
          description: 'Alertes commentaires, visites et réservations IMOYA',
          importance: 5,
          visibility: 1,
          vibration: true,
          lightColor: '#123C32',
        });
      } catch (err) {
        console.warn('[LocalNotifications] createChannel warning:', err);
      }

      // Clic sur une notification système Android locale (Mode Sans Firebase)
      try {
        const localActionHandle = await LocalNotifications.addListener(
          'localNotificationActionPerformed',
          (action) => {
            const extra = action?.notification?.extra || {};
            enqueueAndDispatchNavigation(extra.target_url || '/');
          }
        );
        listenerHandles.push(localActionHandle);
      } catch (err) {
        console.warn('[LocalNotifications] addListener warning:', err);
      }

      // Listeners FCM optionnels (actifs si google-services.json est présent)
      try {
        const regHandle = await PushNotifications.addListener('registration', (token) => {
          if (!isMounted) return;
          if (token?.value) {
            registerDeviceTokenOnServer(token.value);
          }
        });
        listenerHandles.push(regHandle);

        const errHandle = await PushNotifications.addListener('registrationError', (error) => {
          console.warn('[PushNotifications] Registration error:', error);
        });
        listenerHandles.push(errHandle);

        const recvHandle = await PushNotifications.addListener(
          'pushNotificationReceived',
          (notification) => {
            if (!isMounted) return;
            const data = notification?.data || {};
            const title = notification?.title || data.title || 'IMOYA';
            const body = notification?.body || data.body || '';
            const rawUrl = data.target_url || '';
            const targetUrl = rawUrl ? sanitizeTargetUrl(rawUrl) : null;

            if (showToastRef.current) {
              showToastRef.current({ title, body, targetUrl });
            }
          }
        );
        listenerHandles.push(recvHandle);

        const actionHandle = await PushNotifications.addListener(
          'pushNotificationActionPerformed',
          (action) => {
            const data = action?.notification?.data || {};
            enqueueAndDispatchNavigation(data.target_url || '/');
          }
        );
        listenerHandles.push(actionHandle);
      } catch (err) {
        console.warn('[PushNotifications] Listeners init warning:', err);
      }
    };

    setupNativeListeners();

    return () => {
      isMounted = false;
      listenerHandles.forEach((handle) => {
        if (handle && typeof handle.remove === 'function') {
          handle.remove();
        }
      });
    };
  }, []);

  // 2. Consommation de la navigation en attente dès que l'état d'auth est connu
  useEffect(() => {
    if (isCheckingAuth) return undefined;

    const consumePendingNavigation = () => {
      const target = pendingTargetRef.current;
      if (!target) return;
      pendingTargetRef.current = null;

      const safeUrl = sanitizeTargetUrl(target);
      if (isAuthenticated || user) {
        navigate(safeUrl);
      } else {
        navigate(`/login?redirect=${encodeURIComponent(safeUrl)}`);
      }
    };

    consumePendingNavigation();

    const handleCustomNavigate = () => {
      consumePendingNavigation();
    };
    window.addEventListener('imoya:push-navigate', handleCustomNavigate);
    return () => {
      window.removeEventListener('imoya:push-navigate', handleCustomNavigate);
    };
  }, [isCheckingAuth, isAuthenticated, user, navigate]);

  // 3. Demande de permission Android 13+ (LocalNotifications + FCM optionnel) à la connexion
  useEffect(() => {
    if (!isAndroidNative()) return;
    if (isCheckingAuth || !isAuthenticated || !user?.id) {
      if (!isAuthenticated) {
        registeredForUserRef.current = null;
      }
      return;
    }

    if (registeredForUserRef.current === user.id) {
      return;
    }
    registeredForUserRef.current = user.id;

    const requestAndRegister = async () => {
      try {
        // Permission pour les notifications locales Android (ne nécessite pas Firebase)
        let localPerm = await LocalNotifications.checkPermissions();
        if (localPerm.display === 'prompt' || localPerm.display === 'prompt-with-rationale') {
          localPerm = await LocalNotifications.requestPermissions();
        }
        localPermissionGrantedRef.current = localPerm.display === 'granted';

        // Si Firebase (google-services.json) est également présent, on enregistre aussi FCM
        if (isFirebaseConfiguredOnDevice() && localPermissionGrantedRef.current) {
          await PushNotifications.register();
        }
      } catch (err) {
        console.warn('[Notifications] Erreur lors de la demande de permission:', err);
      }
    };

    requestAndRegister();
  }, [isCheckingAuth, isAuthenticated, user?.id]);

  // 4. Polling autonome des notifications Flask (Fonctionne 100% SANS Firebase)
  const checkPendingServerNotifications = useCallback(async () => {
    if (isCheckingAuth || !isAuthenticated || !user?.id) return;

    try {
      const res = await api.get('/user/notifications/pending');
      const items = res.data?.notifications;
      if (!Array.isArray(items) || items.length === 0) return;

      // Met à jour immédiatement le store Redux (badge non lu + liste)
      dispatch(prependIncomingNotifications(items));

      for (const notif of items) {
        const title = notif.title || 'IMOYA';
        const body = notif.body || '';
        const targetUrl = sanitizeTargetUrl(notif.target_url || '/', notif);

        // Affiche une vraie notification système Android dans la barre de statut du téléphone
        if (isAndroidNative() && localPermissionGrantedRef.current) {
          try {
            const notifId = Number(notif.id) || Math.floor(Date.now() % 2147483000);
            await LocalNotifications.schedule({
              notifications: [
                {
                  id: notifId,
                  title,
                  body,
                  channelId: 'imoya_default',
                  smallIcon: 'ic_launcher',
                  iconColor: '#123C32',
                  extra: {
                    target_url: targetUrl,
                    type: notif.type || '',
                    entity_id: String(notif.entity_id || ''),
                  },
                },
              ],
            });
          } catch (scheduleErr) {
            console.warn('[LocalNotifications] schedule warning:', scheduleErr);
          }
        }

        // Si l'application est ouverte au premier plan, affiche aussi le toast interactif IMOYA
        if (isAppActiveRef.current && showToastRef.current) {
          showToastRef.current({
            title,
            body,
            targetUrl,
          });
        }
      }
    } catch {
      // Silencieux en cas de coupure réseau passagère
    }
  }, [isCheckingAuth, isAuthenticated, user?.id, dispatch]);

  useEffect(() => {
    if (isCheckingAuth || !isAuthenticated || !user?.id) return undefined;

    // Charge le compteur ultra-léger unread_count dès la connexion (sans transférer l'historique lourd)
    dispatch(fetchUnreadCount());

    // Vérification immédiate à l'ouverture / connexion
    const initialTimer = setTimeout(() => {
      checkPendingServerNotifications();
    }, 1500);

    // Vérification périodique toutes les 12 secondes
    const intervalId = setInterval(() => {
      checkPendingServerNotifications();
    }, POLL_INTERVAL_MS);

    return () => {
      clearTimeout(initialTimer);
      clearInterval(intervalId);
    };
  }, [isCheckingAuth, isAuthenticated, user?.id, dispatch, checkPendingServerNotifications]);
}

export default usePushNotifications;
