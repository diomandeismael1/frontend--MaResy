import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { PushNotifications } from '@capacitor/push-notifications';
import { sanitizeTargetUrl } from '../utils/deepLink';
import {
  isAndroidNative,
  registerDeviceTokenOnServer,
  unregisterDevice as unregisterDeviceService,
} from '../services/pushNotifications';
import { useToast } from '../components/common/ToastProvider';

export { unregisterDeviceService as unregisterDevice };

export function usePushNotifications() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { user, isAuthenticated, isCheckingAuth } = useSelector((state) => state.auth);

  // Queue en mémoire pour le cold-start / ouverture depuis notification tant que l'auth charge
  const pendingTargetRef = useRef(null);
  const registeredForUserRef = useRef(null);
  const showToastRef = useRef(showToast);
  const listenersReadyRef = useRef(Promise.resolve());

  useEffect(() => {
    showToastRef.current = showToast;
  }, [showToast]);

  // 1. Listeners PushNotifications montés dès le démarrage (capture le cold-start immédiatement)
  useEffect(() => {
    if (!isAndroidNative()) {
      return undefined;
    }

    const listenerHandles = [];
    let isMounted = true;

    const setupListeners = async () => {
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

      // Foreground : affichage d'un toast in-app cliquable sans quitter l'écran courant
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
            showToastRef.current({
              title,
              body,
              targetUrl,
            });
          }
        }
      );
      listenerHandles.push(recvHandle);

      // Background & Cold-start : clic de l'utilisateur sur la notification système
      const actionHandle = await PushNotifications.addListener(
        'pushNotificationActionPerformed',
        (action) => {
          if (!isMounted) return;
          const data = action?.notification?.data || {};
          const rawUrl = data.target_url || '/';
          const safeUrl = sanitizeTargetUrl(rawUrl);
          pendingTargetRef.current = safeUrl;
          // Déclenche la consommation via un événement personnalisé au cas où l'auth est déjà résolue
          window.dispatchEvent(new CustomEvent('imoya:push-navigate', { detail: safeUrl }));
        }
      );
      listenerHandles.push(actionHandle);

      try {
        // Création du canal après les écouteurs pour ne pas retarder la capture du jeton FCM.
        await PushNotifications.createChannel({
          id: 'imoya_default',
          name: 'Notifications IMOYA',
          description: 'Alertes commentaires, visites et réservations IMOYA',
          importance: 5,
          visibility: 1,
          vibration: true,
          lightColor: '#123C32',
        });
      } catch (err) {
        console.warn('[PushNotifications] createChannel warning:', err);
      }
    };

    listenersReadyRef.current = setupListeners();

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

    // Consomme immédiatement si un cold-start a déjà poussé une URL pendant isCheckingAuth
    consumePendingNavigation();

    // Écoute les prochains clics quand l'app est déjà hydratée (background -> foreground)
    const handleCustomNavigate = () => {
      consumePendingNavigation();
    };
    window.addEventListener('imoya:push-navigate', handleCustomNavigate);
    return () => {
      window.removeEventListener('imoya:push-navigate', handleCustomNavigate);
    };
  }, [isCheckingAuth, isAuthenticated, user, navigate]);

  // 3. Demande de permission et enregistrement FCM à la connexion d'un utilisateur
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
        // L'événement registration contient le jeton nécessaire à l'enregistrement serveur.
        // Attendre l'installation de son écouteur évite de perdre cet événement au démarrage.
        await listenersReadyRef.current;
        let permStatus = await PushNotifications.checkPermissions();
        if (permStatus.receive === 'prompt' || permStatus.receive === 'prompt-with-rationale') {
          permStatus = await PushNotifications.requestPermissions();
        }
        if (permStatus.receive !== 'granted') {
          console.info('[PushNotifications] Permission non accordée:', permStatus.receive);
          return;
        }
        // Protection anti-crash Android si google-services.json n'est pas encore présent dans l'APK
        if (
          typeof window !== 'undefined' &&
          window.ImoyaNative &&
          typeof window.ImoyaNative.isFirebaseConfigured === 'function' &&
          !window.ImoyaNative.isFirebaseConfigured()
        ) {
          console.warn(
            '[PushNotifications] google-services.json non détecté dans le build Android : PushNotifications.register() ignoré pour éviter le crash FirebaseApp.'
          );
          return;
        }
        await PushNotifications.register();
      } catch (err) {
        console.warn('[PushNotifications] Erreur lors de requestPermissions/register:', err);
      }
    };

    requestAndRegister();
  }, [isCheckingAuth, isAuthenticated, user?.id]);
}

export default usePushNotifications;

