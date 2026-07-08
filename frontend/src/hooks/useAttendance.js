import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { message } from "antd";
import { attendanceService } from "../services/attendanceService";

export const attendanceKeys = {
  all: ["attendance"],
  list: (params) => [...attendanceKeys.all, "list", params],
};

export function useAttendanceList(params) {
  return useQuery({
    queryKey: attendanceKeys.list(params),
    queryFn: () => attendanceService.list(params),
    keepPreviousData: true,
  });
}

export function useCreateAttendance() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: attendanceService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: attendanceKeys.all });
      message.success("Attendance recorded");
    },
    onError: (error) => {
      message.error(error.response?.data?.detail || "Failed to record attendance");
    },
  });
}

export function useUpdateAttendance() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ attendanceId, payload }) => attendanceService.update(attendanceId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: attendanceKeys.all });
      message.success("Attendance updated");
    },
    onError: (error) => {
      message.error(error.response?.data?.detail || "Failed to update attendance");
    },
  });
}

export function useDeleteAttendance() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: attendanceService.remove,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: attendanceKeys.all });
      message.success("Attendance record deleted");
    },
    onError: (error) => {
      message.error(error.response?.data?.detail || "Failed to delete attendance record");
    },
  });
}
