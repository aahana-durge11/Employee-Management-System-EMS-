import api from "./api";

export const announcementService = {
  list: async (limit = 20) => {
    const { data } = await api.get("/announcements", { params: { limit } });
    return data;
  },
  create: async (payload) => {
    const { data } = await api.post("/announcements", payload);
    return data;
  },
  remove: async (announcementId) => {
    const { data } = await api.delete(`/announcements/${announcementId}`);
    return data;
  },
};
