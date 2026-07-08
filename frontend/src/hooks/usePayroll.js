import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { message } from "antd";
import { payrollService } from "../services/payrollService";

export const payrollKeys = {
  all: ["payroll"],
  list: (params) => [...payrollKeys.all, "list", params],
};

export function usePayrollList(params) {
  return useQuery({
    queryKey: payrollKeys.list(params),
    queryFn: () => payrollService.list(params),
    keepPreviousData: true,
  });
}

export function useCreatePayroll() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: payrollService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: payrollKeys.all });
      message.success("Payroll record created successfully");
    },
    onError: (error) => {
      message.error(error.response?.data?.detail || "Failed to create payroll record");
    },
  });
}

export function useUpdatePayroll() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ payrollId, payload }) => payrollService.update(payrollId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: payrollKeys.all });
      message.success("Payroll record updated successfully");
    },
    onError: (error) => {
      message.error(error.response?.data?.detail || "Failed to update payroll record");
    },
  });
}

export function useDeletePayroll() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: payrollService.remove,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: payrollKeys.all });
      message.success("Payroll record deleted successfully");
    },
    onError: (error) => {
      message.error(error.response?.data?.detail || "Failed to delete payroll record");
    },
  });
}
