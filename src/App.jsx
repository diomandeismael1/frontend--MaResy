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
import { Route, BrowserRouter, Routes } from 'react-router-dom'
import PropertyDetailPage from './pages/PropertyDetailPage'
import RentalDetailPage from './pages/RentalDetailPage'
import HostVisitsView from './components/rental_property/HostVisitsView'
import ClientVisitsView from './components/rental_property/ClientVisitsView'
import './App.css'

function App() {

  const dispatch = useDispatch();
  const {token , user, loading} = useSelector((s)=> s.auth);

  useEffect(() => {
    if (token && !user) dispatch(fetchMe());
  }, []);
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
