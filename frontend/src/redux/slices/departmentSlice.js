import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  selectedDepartment: null,
  isFormOpen: false,
};

const departmentSlice = createSlice({
  name: "department",
  initialState,
  reducers: {
    openDepartmentForm: (state, action) => {
      state.selectedDepartment = action.payload || null;
      state.isFormOpen = true;
    },
    closeDepartmentForm: (state) => {
      state.selectedDepartment = null;
      state.isFormOpen = false;
    },
  },
});

export const { openDepartmentForm, closeDepartmentForm } = departmentSlice.actions;
export default departmentSlice.reducer;
