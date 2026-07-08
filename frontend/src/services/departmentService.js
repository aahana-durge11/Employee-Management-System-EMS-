import api from "./api";

export const departmentService = {
  list: async () => {
    const { data } = await api.get("/departments");
    return data;
  },
  get: async (departmentId) => {
    const { data } = await api.get(`/departments/${departmentId}`);
    return data;
  },
  create: async (payload) => {
    const { data } = await api.post("/departments", payload);
    return data;
  },
  update: async (departmentId, payload) => {
    const { data } = await api.put(`/departments/${departmentId}`, payload);
    return data;
  },
  remove: async (departmentId) => {
    const { data } = await api.delete(`/departments/${departmentId}`);
    return data;
  },
};
