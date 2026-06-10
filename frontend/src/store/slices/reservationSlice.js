import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  reservations: [],
  loading: false,
  error: null,
};

const reservationSlice = createSlice({
  name: 'reservations',
  initialState,
  reducers: {
    setReservations: (state, action) => {
      state.reservations = action.payload;
    },
    addReservation: (state, action) => {
      state.reservations.push(action.payload);
    },
    updateReservationStatus: (state, action) => {
      const { id, statut } = action.payload;
      const reservation = state.reservations.find(r => r.id === id);
      if (reservation) {
        reservation.statut = statut;
      }
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
    },
  },
});

export const { setReservations, addReservation, updateReservationStatus, setLoading, setError } = reservationSlice.actions;
export default reservationSlice.reducer;
