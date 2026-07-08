import api from "./api";

export const payrollService = {
  list: async (params) => {
    const { data } = await api.get("/payroll", { params });
    return data;
  },
  get: async (payrollId) => {
    const { data } = await api.get(`/payroll/${payrollId}`);
    return data;
  },
  create: async (payload) => {
    const { data } = await api.post("/payroll", payload);
    return data;
  },
  update: async (payrollId, payload) => {
    const { data } = await api.put(`/payroll/${payrollId}`, payload);
    return data;
  },
  remove: async (payrollId) => {
    const { data } = await api.delete(`/payroll/${payrollId}`);
    return data;
  },
};
