import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  pitches: [],
  selectedPitch: null,
  loading: false,
  error: null,
};

const pitchSlice = createSlice({
  name: 'pitches',
  initialState,
  reducers: {
    setPitches: (state, action) => {
      state.pitches = action.payload;
    },
    setSelectedPitch: (state, action) => {
      state.selectedPitch = action.payload;
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
    },
    addPitch: (state, action) => {
      state.pitches.push(action.payload);
    },
    updatePitch: (state, action) => {
      const index = state.pitches.findIndex(p => p.id === action.payload.id);
      if (index !== -1) {
        state.pitches[index] = action.payload;
      }
    },
    removePitch: (state, action) => {
      state.pitches = state.pitches.filter(p => p.id !== action.payload);
    },
  },
});

export const { setPitches, setSelectedPitch, setLoading, setError, addPitch, updatePitch, removePitch } = pitchSlice.actions;
export default pitchSlice.reducer;
