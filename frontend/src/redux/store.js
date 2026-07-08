import { configureStore } from "@reduxjs/toolkit";

import authReducer from "./slices/authSlice";
import employeeReducer from "./slices/employeeSlice";
import departmentReducer from "./slices/departmentSlice";
import payrollReducer from "./slices/payrollSlice";
import leaveReducer from "./slices/leaveSlice";
import uiReducer from "./slices/uiSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    employee: employeeReducer,
    department: departmentReducer,
    payroll: payrollReducer,
    leave: leaveReducer,
    ui: uiReducer,
  },
});
