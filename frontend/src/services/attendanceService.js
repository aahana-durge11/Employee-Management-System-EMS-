import api from "./api";

export const attendanceService = {
  list: async (params) => {
    const { data } = await api.get("/attendance", { params });
    return data;
  },
  create: async (payload) => {
    const { data } = await api.post("/attendance", payload);
    return data;
  },
  update: async (attendanceId, payload) => {
    const { data } = await api.put(`/attendance/${attendanceId}`, payload);
    return data;
  },
  remove: async (attendanceId) => {
    const { data } = await api.delete(`/attendance/${attendanceId}`);
    return data;
  },
};
