import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./features/auth/authSlice";
import registerHostReducer from './features/auth/registerHostSlice';
export const store = configureStore({
  reducer: {
    auth: authReducer,
    registerHost:   registerHostReducer,
    


  },
});