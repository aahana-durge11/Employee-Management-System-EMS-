import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  activeTab: "mine",
  isFormOpen: false,
};

const leaveSlice = createSlice({
  name: "leave",
  initialState,
  reducers: {
    setActiveTab: (state, action) => {
      state.activeTab = action.payload;
    },
    openLeaveForm: (state) => {
      state.isFormOpen = true;
    },
    closeLeaveForm: (state) => {
      state.isFormOpen = false;
    },
  },
});

export const { setActiveTab, openLeaveForm, closeLeaveForm } = leaveSlice.actions;
export default leaveSlice.reducer;
