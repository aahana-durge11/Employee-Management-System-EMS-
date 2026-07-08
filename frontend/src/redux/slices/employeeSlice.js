import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  filters: {
    search: "",
    departmentId: null,
    status: null,
    sortBy: "employee_id",
    sortOrder: "asc",
  },
  pagination: {
    page: 1,
    pageSize: 10,
  },
  selectedEmployee: null,
  isFormOpen: false,
};

const employeeSlice = createSlice({
  name: "employee",
  initialState,
  reducers: {
    setSearch: (state, action) => {
      state.filters.search = action.payload;
      state.pagination.page = 1;
    },
    setDepartmentFilter: (state, action) => {
      state.filters.departmentId = action.payload;
      state.pagination.page = 1;
    },
    setStatusFilter: (state, action) => {
      state.filters.status = action.payload;
      state.pagination.page = 1;
    },
    setSort: (state, action) => {
      state.filters.sortBy = action.payload.sortBy;
      state.filters.sortOrder = action.payload.sortOrder;
    },
    setPage: (state, action) => {
      state.pagination.page = action.payload;
    },
    setPageSize: (state, action) => {
      state.pagination.pageSize = action.payload;
      state.pagination.page = 1;
    },
    resetFilters: (state) => {
      state.filters = initialState.filters;
      state.pagination = initialState.pagination;
    },
    openEmployeeForm: (state, action) => {
      state.selectedEmployee = action.payload || null;
      state.isFormOpen = true;
    },
    closeEmployeeForm: (state) => {
      state.selectedEmployee = null;
      state.isFormOpen = false;
    },
  },
});

export const {
  setSearch,
  setDepartmentFilter,
  setStatusFilter,
  setSort,
  setPage,
  setPageSize,
  resetFilters,
  openEmployeeForm,
  closeEmployeeForm,
} = employeeSlice.actions;
export default employeeSlice.reducer;
