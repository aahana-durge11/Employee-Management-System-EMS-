import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { message } from "antd";
import { leaveService } from "../services/leaveService";

export const leaveKeys = {
  all: ["leaves"],
  list: (params) => [...leaveKeys.all, "list", params],
};

export function useLeaves(params, options = {}) {
  return useQuery({
    queryKey: leaveKeys.list(params),
    queryFn: () => leaveService.list(params),
    ...options,
  });
}

export function useApplyLeave() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: leaveService.apply,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: leaveKeys.all });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      message.success("Leave request submitted");
    },
    onError: (error) => {
      message.error(error.response?.data?.detail || "Failed to submit leave request");
    },
  });
}

export function useDecideLeave() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ leaveId, status }) => leaveService.decide(leaveId, status),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: leaveKeys.all });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      message.success(`Leave request ${variables.status.toLowerCase()}`);
    },
    onError: (error) => {
      message.error(error.response?.data?.detail || "Failed to update leave request");
    },
  });
}

export function useCancelLeave() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: leaveService.cancel,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: leaveKeys.all });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      message.success("Leave request cancelled");
    },
    onError: (error) => {
      message.error(error.response?.data?.detail || "Failed to cancel leave request");
    },
  });
}
