import { useDispatch } from 'react-redux'



import ProtectedRoute, { RoleBasedRoute } from './components/ProtectedRoute'
import { useEffect } from 'react'
import Login from './pages/Login'
import Register from './pages/Register'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'
import DashBoard from './pages/DashBoard'
import Home from './pages/Home'
import Profile from './pages/Profile'
import NavBar from './components/NavBar'
import Footer from './components/layout/Footer'
import MyProperties from './components/property/MyProperties'
import HostRegisterPropertyWizard from './components/property/HostRegisterPropertyWizard'
import AddMonthlyProperty from './components/rental_property/AddMonthlyProperty'
import { fetchMe, logout } from './features/auth/authSlice'
import { FetchFavorites } from './features/favorites/favoriteSlice'
import { Route, BrowserRouter, Routes, useLocation, Navigate } from 'react-router-dom'
import PullToRefresh from './components/common/PullToRefresh'
import BottomNav from './components/layout/BottomNav'
import ReelsPage from './pages/ReelsPage'
import PropertyDetailPage from './pages/PropertyDetailPage'
import RentalDetailPage from './pages/RentalDetailPage'
import HostPublicProfilePage from './pages/HostPublicProfilePage'
import HostVisitsView from './components/rental_property/HostVisitsView'
import ClientVisitsView from './components/rental_property/ClientVisitsView'
import MyRentalProperties from './components/rental_property/MyRentalProperties'
import RegisterOwner from './pages/RegisterOwner'
import VerifyEmail from './pages/VerifyEmail'
import VerifyOtpPage from './pages/VerifyOtpPage'
import VerificationPending from './pages/VerificationPending'
import MyBookings from './components/bookings/MyBookings'
import HostBookings from './components/bookings/BookingHost'
import PrivacyPolicy from './pages/PrivacyPolicy'
import TermsOfService from './pages/TermsOfService'
import LegalNotice from './pages/LegalNotice'
import HowItWorksPage from './pages/HowItWorksPage'
import SubscriptionsPage from './pages/SubscriptionsPage'
import AdminDashboard from './pages/AdminDashboard'
import AdminPlansPage from './pages/admin/AdminPlansPage'
import AboutFounderPage from './pages/AboutFounderPage'
import EditPropertyPage from './pages/EditPropertyPage'
import BookingDeepLinkPage from './pages/BookingDeepLinkPage'
import VisitDeepLinkPage from './pages/VisitDeepLinkPage'
import NotificationsPage from './pages/NotificationsPage'
import PaymentReturnPage from './pages/PaymentReturnPage'
import NotFound from './pages/NotFound'
import useAndroidBackHandler from './hooks/useAndroidBackHandler'
import useSafeArea from './hooks/useSafeArea'
import usePushNotifications from './hooks/usePushNotifications'
import { FeatureFlagsProvider, useFeatureFlags } from './hooks/useFeatureFlags'
import { ToastProvider } from './components/common/ToastProvider'
import CookieConsentBanner from './components/common/CookieConsentBanner'
import { trackPageView } from './utils/analytics'
import './App.css'

// Suivi d'audience SPA déclenché uniquement si l'utilisateur a accepté les cookies Analytics
function AnalyticsRouteTracker() {
  const location = useLocation();
  useEffect(() => {
    trackPageView(location.pathname + location.search);
  }, [location.pathname, location.search]);
  return null;
}

// Gestionnaire du bouton retour physique Android dans le contexte du BrowserRouter
function AndroidBackButtonListener() {
  useAndroidBackHandler();
  return null;
}

// Gestionnaire des notifications push FCM et du deep linking dans le BrowserRouter
function PushNotificationsBootstrap() {
  usePushNotifications();
  return null;
}

function AppLayout() {
  const location = useLocation();
  const isReelsPage = location.pathname.startsWith('/reels');
  const { monetizationEnabled } = useFeatureFlags();

  return (
    <PullToRefresh>
      {!isReelsPage && <NavBar />}
      <div className={!isReelsPage ? 'pb-24 md:pb-0' : ''}>
        <Routes>
        {/* Routes publiques */}
        <Route path="/comment-fonctionne" element={<HowItWorksPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/register/client" element={<Register />} />
        <Route path="/register/owner" element={<RegisterOwner />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/verify-otp" element={<VerifyOtpPage />} />
        <Route path="/verify-email" element={<Navigate to="/verify-otp" replace />} />
        <Route path="/verify-email-sent" element={<VerificationPending />} />
        <Route path="/" element={<Home />} />
        <Route path="/reels" element={<ReelsPage />} />
        <Route path="/properties/:id" element={<PropertyDetailPage />} />
        <Route path="/rentals/:id" element={<RentalDetailPage />} />
        <Route path="/hosts/:id" element={<HostPublicProfilePage />} />
        <Route path="/terms" element={<TermsOfService />} />
        <Route path="/cgu" element={<TermsOfService />} />
        <Route path="/privacy" element={<PrivacyPolicy />} />
        <Route path="/confidentialite" element={<PrivacyPolicy />} />
        <Route path="/mentions-legales" element={<LegalNotice />} />
        <Route path="/legal" element={<LegalNotice />} />
        <Route
          path="/subscriptions"
          element={monetizationEnabled ? <SubscriptionsPage /> : <Navigate to="/dashboard" replace />}
        />
        <Route
          path="/subscription"
          element={monetizationEnabled ? <SubscriptionsPage /> : <Navigate to="/dashboard" replace />}
        />
        <Route
          path="/pricing"
          element={monetizationEnabled ? <SubscriptionsPage /> : <Navigate to="/dashboard" replace />}
        />
        <Route
          path="/checkout"
          element={monetizationEnabled ? <SubscriptionsPage /> : <Navigate to="/dashboard" replace />}
        />
        <Route path="/a-propos" element={<AboutFounderPage />} />
        <Route path="/parcours-fondateur" element={<AboutFounderPage />} />
        <Route path="/about" element={<AboutFounderPage />} />

        {/* Routes protégées générales */}
        <Route path="/dashboard" element={
          <ProtectedRoute>
            <DashBoard />
          </ProtectedRoute>
        } />
        <Route path="/profile" element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        } />
        <Route path="/profil" element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        } />
        <Route path="/notifications" element={
          <ProtectedRoute>
            <NotificationsPage />
          </ProtectedRoute>
        } />
        <Route path="/payment/return" element={
          <ProtectedRoute>
            <PaymentReturnPage />
          </ProtectedRoute>
        } />

        {/* Espace Visites Client */}
        <Route path="/my-visits" element={
          <ProtectedRoute>
            <ClientVisitsView />
          </ProtectedRoute>
        } />

        {/* Détail direct d'une demande de visite (Deep Link Push Notification) */}
        <Route path="/dashboard/visits/:id" element={
          <ProtectedRoute>
            <VisitDeepLinkPage />
          </ProtectedRoute>
        } />

        {/* Espace Réservations Client */}
        <Route path="/my-bookings" element={
          <ProtectedRoute>
            <MyBookings />
          </ProtectedRoute>
        } />

        {/* Détail direct d'une réservation (Deep Link Push Notification) */}
        <Route path="/bookings/:id" element={
          <ProtectedRoute>
            <BookingDeepLinkPage />
          </ProtectedRoute>
        } />

        {/* Espace Réservations Hôte */}
        <Route path="/host-bookings" element={
          <RoleBasedRoute allowedRoles={['residence_owner', 'host']}>
            <HostBookings />
          </RoleBasedRoute>
        } />

        {/* Routes protégées Propriétaires & Hôtes */}
        <Route path="/myprops" element={
          <RoleBasedRoute allowedRoles={['residence_owner', 'host', 'rental_owner', 'agency', 'real_estate_company', 'seller', 'individual_host']}>
            <MyProperties />
          </RoleBasedRoute>
        } />
        {/* Routes de création unifiée d'annonces */}
        <Route path="/addproperty" element={
          <RoleBasedRoute allowedRoles={['residence_owner', 'rental_owner', 'agency', 'real_estate_company', 'seller', 'host', 'individual_host']}>
            <HostRegisterPropertyWizard />
          </RoleBasedRoute>
        } />
        <Route path="/properties/new" element={
          <RoleBasedRoute allowedRoles={['residence_owner', 'rental_owner', 'agency', 'real_estate_company', 'seller', 'host', 'individual_host']}>
            <HostRegisterPropertyWizard />
          </RoleBasedRoute>
        } />
        <Route path="/host/register-property" element={
          <RoleBasedRoute allowedRoles={['residence_owner', 'rental_owner', 'agency', 'real_estate_company', 'seller', 'host', 'individual_host']}>
            <HostRegisterPropertyWizard />
          </RoleBasedRoute>
        } />
        <Route path="/properties/:id/edit" element={
          <RoleBasedRoute allowedRoles={['residence_owner', 'rental_owner', 'agency', 'real_estate_company', 'seller', 'host', 'individual_host']}>
            <EditPropertyPage />
          </RoleBasedRoute>
        } />

        {/* Routes protégées Bailleur / Propriétaire de Location (rental_owner) */}
        <Route path="/meslogements" element={
          <RoleBasedRoute allowedRoles={['rental_owner', 'host', 'agency']}>
            <MyRentalProperties />
          </RoleBasedRoute>
        } />
        <Route path="/add-monthly-property" element={
          <RoleBasedRoute allowedRoles={['rental_owner', 'host']}>
            <AddMonthlyProperty />
          </RoleBasedRoute>
        } />
        <Route path="/rentals/new" element={
          <RoleBasedRoute allowedRoles={['rental_owner', 'host']}>
            <AddMonthlyProperty />
          </RoleBasedRoute>
        } />

        {/* Gestion des visites pour propriétaires */}
        <Route path="/visits" element={
          <RoleBasedRoute allowedRoles={['rental_owner', 'residence_owner', 'host', 'agency', 'real_estate_company', 'individual_host', 'seller']}>
            <HostVisitsView />
          </RoleBasedRoute>
        } />

        {/* Back-office Super Administration */}
        <Route path="/admin" element={
          <RoleBasedRoute allowedRoles={['admin']}>
            <AdminDashboard />
          </RoleBasedRoute>
        } />
        <Route path="/admin/plans" element={
          <RoleBasedRoute allowedRoles={['admin']}>
            <AdminPlansPage />
          </RoleBasedRoute>
        } />

        {/* Page 404 introuvable */}
        <Route path="*" element={<NotFound />} />
      </Routes>
      </div>
      {!isReelsPage && <Footer />}
      <BottomNav />
    </PullToRefresh>
  );
}

function App() {
  // Configuration et gestion de la zone de sécurité Android (Status Bar & Safe Area)
  useSafeArea();

  const dispatch = useDispatch();

  useEffect(() => {
    // Vérification de la session active (via cookie ou token) au démarrage
    dispatch(fetchMe()).then((action) => {
      if (fetchMe.fulfilled.match(action)) {
        dispatch(FetchFavorites());
      }
    });

    // Écoute de l'événement global de session expirée (déclenché par Axios)
    const handleSessionExpired = () => {
      dispatch(logout());
    };
    window.addEventListener('auth:session_expired', handleSessionExpired);
    return () => {
      window.removeEventListener('auth:session_expired', handleSessionExpired);
    };
  }, [dispatch]);

  return (
    <BrowserRouter>
      <FeatureFlagsProvider>
        <ToastProvider>
          <AndroidBackButtonListener />
          <PushNotificationsBootstrap />
          <AnalyticsRouteTracker />
          <AppLayout />
          <CookieConsentBanner />
        </ToastProvider>
      </FeatureFlagsProvider>
    </BrowserRouter>
  );
}

export default App;
