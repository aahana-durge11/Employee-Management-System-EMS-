import api from "./api";

export const employeeService = {
  list: async (params) => {
    const { data } = await api.get("/employees", { params });
    return data;
  },
  get: async (employeeId) => {
    const { data } = await api.get(`/employees/${employeeId}`);
    return data;
  },
  create: async (payload) => {
    const { data } = await api.post("/employees", payload);
    return data;
  },
  update: async (employeeId, payload) => {
    const { data } = await api.put(`/employees/${employeeId}`, payload);
    return data;
  },
  remove: async (employeeId) => {
    const { data } = await api.delete(`/employees/${employeeId}`);
    return data;
  },
};
