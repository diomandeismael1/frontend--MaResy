import Login from './pages/Login'
import Register from './pages/Register'
import DashBoard from './pages/DashBoard'
import Home from './pages/Home'

import NavBar from './components/NavBar'
import { Route, BrowserRouter, Routes } from 'react-router-dom'
import './App.css'

function App() {

  return (
    <>
      <BrowserRouter>
      <NavBar />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/dashboard" element={<DashBoard />} />
          <Route path='/' element={<Home />} />

        </Routes>
    </BrowserRouter>
    </>
  )
}

export default App
