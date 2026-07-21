import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import {store} from "./store.js"
import { Provider } from 'react-redux'
import 'leaflet/dist/leaflet.css';
import "./utils/leafletIcon";
// src/main.jsx — importer le fix au démarrage




createRoot(document.getElementById('root')).render(
  <Provider store={store} >
    <App/>
  </Provider>
    
  
)
