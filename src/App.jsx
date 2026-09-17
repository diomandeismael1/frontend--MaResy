import {useDispatch, useSelector} from 'react-redux'



import ProtectedRoute from './components/ProtectedRoute'
import {useEffect} from 'react'
import Login from './pages/Login'
import Register from './pages/Register'
import DashBoard from './pages/DashBoard'
import Home from './pages/Home'
import Profile from './pages/Profile'
import NavBar from './components/NavBar'
import MyProperties from './components/property/MyProperties'
import AddProperty from './components/property/AddProperty'
import AddMonthlyProperty from './components/rental_property/AddMonthlyProperty'
import { fetchMe, logout } from './features/auth/authSlice'
import { FetchFavorites } from './features/favorites/favoriteSlice'
import { Route, BrowserRouter, Routes } from 'react-router-dom'
import PropertyDetailPage from './pages/PropertyDetailPage'
import RentalDetailPage from './pages/RentalDetailPage'
import HostVisitsView from './components/rental_property/HostVisitsView'
import ClientVisitsView from './components/rental_property/ClientVisitsView'
import MyRentalProperties from './components/rental_property/MyRentalProperties'
import './App.css'

function App() {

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
    <>
      <BrowserRouter>
      <NavBar />
        <Routes>

          {/* Routes publiques */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path='/' element={<Home />} />
          <Route path='/properties/:id' element={<PropertyDetailPage />} />
          <Route path='/rentals/:id' element={<RentalDetailPage />} />


          {/* Routes publiques */} 
              <Route path="/dashboard" element={
                <ProtectedRoute>
                  <DashBoard/>
                </ProtectedRoute>
                }
                />
              <Route path="/profile" element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
                } />
              <Route path="/myprops" element={
                <ProtectedRoute>
                  <MyProperties />
                </ProtectedRoute>
                } />

                <Route path="/meslogements" element={
                <ProtectedRoute>
                  <MyRentalProperties />
                </ProtectedRoute>
                } />

                <Route path="/my-visits" element={
                <ProtectedRoute>
                  <ClientVisitsView />
                </ProtectedRoute>
                } />

          {/* Routes protéger hote */}
          
              <Route path='/addproperty' element={
                <ProtectedRoute role='host'>
                  <AddProperty/>
                </ProtectedRoute>
                }/>
                <Route path="/add-monthly-property" element={
                  <ProtectedRoute role='host'>
                    <AddMonthlyProperty />
                  </ProtectedRoute>
                  
                  } />
                <Route path="/visits" element={
                  <ProtectedRoute role='host'>
                    <HostVisitsView />
                  </ProtectedRoute>
                  
                  } />

        </Routes>
    </BrowserRouter>
    </>
  )
}

export default App
