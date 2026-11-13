import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./features/auth/authSlice";
import registerHostReducer from './features/auth/registerHostSlice';
import favoriteReducer from './features/favorites/favoriteSlice';
import propertiesReducer from './features/properties/propertiesSlice';
import bookingsReducer from './features/bookings/bookingSlice';
import myPropertiesReducer from './features/properties/myPropertiesSlice';
import myRentalPropertiesReducer from '../src/features/properties/myRentalPropertiesSlice';
import notificationsReducer from './features/notifications/notificationSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    registerHost: registerHostReducer,
    favorites: favoriteReducer,
    properties: propertiesReducer,
    bookings: bookingsReducer,
    myProperties: myPropertiesReducer,
    myRentalProperties: myRentalPropertiesReducer,
    notifications: notificationsReducer,
  },
});
