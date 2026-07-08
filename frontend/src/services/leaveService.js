import api from "./api";

export const leaveService = {
  list: async (params) => {
    const { data } = await api.get("/leaves", { params });
    return data;
  },
  apply: async (payload) => {
    const { data } = await api.post("/leaves", payload);
    return data;
  },
  decide: async (leaveId, status) => {
    const { data } = await api.put(`/leaves/${leaveId}/decision`, { status });
    return data;
  },
  cancel: async (leaveId) => {
    const { data } = await api.delete(`/leaves/${leaveId}`);
    return data;
  },
};
