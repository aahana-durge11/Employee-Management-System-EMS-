import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { message } from "antd";
import { departmentService } from "../services/departmentService";

export const departmentKeys = {
  all: ["departments"],
};

export function useDepartments() {
  return useQuery({
    queryKey: departmentKeys.all,
    queryFn: departmentService.list,
  });
}

export function useCreateDepartment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: departmentService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: departmentKeys.all });
      message.success("Department created successfully");
    },
    onError: (error) => {
      message.error(error.response?.data?.detail || "Failed to create department");
    },
  });
}

export function useUpdateDepartment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ departmentId, payload }) => departmentService.update(departmentId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: departmentKeys.all });
      message.success("Department updated successfully");
    },
    onError: (error) => {
      message.error(error.response?.data?.detail || "Failed to update department");
    },
  });
}

export function useDeleteDepartment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: departmentService.remove,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: departmentKeys.all });
      message.success("Department deleted successfully");
    },
    onError: (error) => {
      message.error(error.response?.data?.detail || "Failed to delete department");
    },
  });
}
