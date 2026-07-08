import api from "./api";

export const dashboardService = {
  summary: async () => {
    const { data } = await api.get("/dashboard/summary");
    return data;
  },
};
