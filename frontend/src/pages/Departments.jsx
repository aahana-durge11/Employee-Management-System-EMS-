import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Button } from "antd";
import { PlusOutlined } from "@ant-design/icons";

import DepartmentTable from "../components/departments/DepartmentTable";
import DepartmentForm from "../components/departments/DepartmentForm";
import ConfirmationModal from "../components/common/ConfirmationModal";
import { openDepartmentForm, closeDepartmentForm } from "../redux/slices/departmentSlice";
import {
  useDepartments,
  useCreateDepartment,
  useUpdateDepartment,
  useDeleteDepartment,
} from "../hooks/useDepartments";

export default function Departments() {
  const dispatch = useDispatch();
  const { selectedDepartment, isFormOpen } = useSelector((state) => state.department);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const { data, isLoading } = useDepartments();
  const createMutation = useCreateDepartment();
  const updateMutation = useUpdateDepartment();
  const deleteMutation = useDeleteDepartment();

  const handleSubmit = (payload) => {
    if (selectedDepartment) {
      updateMutation.mutate(
        { departmentId: selectedDepartment.department_id, payload },
        { onSuccess: () => dispatch(closeDepartmentForm()) }
      );
    } else {
      createMutation.mutate(payload, { onSuccess: () => dispatch(closeDepartmentForm()) });
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-slate-800 dark:text-slate-100">Departments</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Organize teams and reporting structure</p>
        </div>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => dispatch(openDepartmentForm())}
          className="bg-brand-600"
        >
          Add Department
        </Button>
      </div>

      <div className="rounded-lg bg-white p-4 shadow-sm dark:bg-slate-900">
        <DepartmentTable
          data={data || []}
          loading={isLoading}
          onEdit={(record) => dispatch(openDepartmentForm(record))}
          onDelete={(record) => setDeleteTarget(record)}
        />
      </div>

      <DepartmentForm
        open={isFormOpen}
        department={selectedDepartment}
        onSubmit={handleSubmit}
        onCancel={() => dispatch(closeDepartmentForm())}
        loading={createMutation.isPending || updateMutation.isPending}
      />

      <ConfirmationModal
        open={Boolean(deleteTarget)}
        title="Delete Department"
        description={`Are you sure you want to delete "${deleteTarget?.department_name}"? Departments with assigned employees cannot be deleted.`}
        loading={deleteMutation.isPending}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() =>
          deleteMutation.mutate(deleteTarget.department_id, { onSuccess: () => setDeleteTarget(null) })
        }
      />
    </div>
  );
}
