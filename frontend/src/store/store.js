import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import pitchReducer from './slices/pitchSlice';
import reservationReducer from './slices/reservationSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    pitches: pitchReducer,
    reservations: reservationReducer,
  },
});
