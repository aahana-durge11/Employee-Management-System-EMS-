import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  filters: {
    employeeId: null,
  },
  pagination: {
    page: 1,
    pageSize: 10,
  },
  selectedPayroll: null,
  isFormOpen: false,
};

const payrollSlice = createSlice({
  name: "payroll",
  initialState,
  reducers: {
    setEmployeeFilter: (state, action) => {
      state.filters.employeeId = action.payload;
      state.pagination.page = 1;
    },
    setPage: (state, action) => {
      state.pagination.page = action.payload;
    },
    setPageSize: (state, action) => {
      state.pagination.pageSize = action.payload;
      state.pagination.page = 1;
    },
    openPayrollForm: (state, action) => {
      state.selectedPayroll = action.payload || null;
      state.isFormOpen = true;
    },
    closePayrollForm: (state) => {
      state.selectedPayroll = null;
      state.isFormOpen = false;
    },
  },
});

export const {
  setEmployeeFilter,
  setPage,
  setPageSize,
  openPayrollForm,
  closePayrollForm,
} = payrollSlice.actions;
export default payrollSlice.reducer;
