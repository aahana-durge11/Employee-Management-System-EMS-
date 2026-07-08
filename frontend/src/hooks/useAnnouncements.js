import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { message } from "antd";
import { announcementService } from "../services/announcementService";

export const announcementKeys = {
  all: ["announcements"],
};

export function useAnnouncements(limit = 20) {
  return useQuery({
    queryKey: [...announcementKeys.all, limit],
    queryFn: () => announcementService.list(limit),
  });
}

export function useCreateAnnouncement() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: announcementService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: announcementKeys.all });
      message.success("Announcement posted");
    },
    onError: (error) => {
      message.error(error.response?.data?.detail || "Failed to post announcement");
    },
  });
}

export function useDeleteAnnouncement() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: announcementService.remove,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: announcementKeys.all });
      message.success("Announcement removed");
    },
    onError: (error) => {
      message.error(error.response?.data?.detail || "Failed to remove announcement");
    },
  });
}
