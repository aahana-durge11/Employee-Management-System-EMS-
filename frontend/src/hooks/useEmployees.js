import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { message } from "antd";
import { employeeService } from "../services/employeeService";

export const employeeKeys = {
  all: ["employees"],
  list: (params) => [...employeeKeys.all, "list", params],
  detail: (id) => [...employeeKeys.all, "detail", id],
};

export function useEmployees(params) {
  return useQuery({
    queryKey: employeeKeys.list(params),
    queryFn: () => employeeService.list(params),
    keepPreviousData: true,
  });
}

export function useEmployee(employeeId) {
  return useQuery({
    queryKey: employeeKeys.detail(employeeId),
    queryFn: () => employeeService.get(employeeId),
    enabled: Boolean(employeeId),
  });
}

export function useCreateEmployee() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: employeeService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: employeeKeys.all });
      message.success("Employee created successfully");
    },
    onError: (error) => {
      message.error(error.response?.data?.detail || "Failed to create employee");
    },
  });
}

export function useUpdateEmployee() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ employeeId, payload }) => employeeService.update(employeeId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: employeeKeys.all });
      message.success("Employee updated successfully");
    },
    onError: (error) => {
      message.error(error.response?.data?.detail || "Failed to update employee");
    },
  });
}

export function useDeleteEmployee() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: employeeService.remove,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: employeeKeys.all });
      message.success("Employee deleted successfully");
    },
    onError: (error) => {
      message.error(error.response?.data?.detail || "Failed to delete employee");
    },
  });
}
