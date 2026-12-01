import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  selectedAgency: null,
};

const agencySlice = createSlice({
  name: 'agency',
  initialState,
  reducers: {
    setSelectedAgency: (state, action) => {
      state.selectedAgency = action.payload;
    },
  },
});

export const { setSelectedAgency } = agencySlice.actions;
export default agencySlice.reducer;
