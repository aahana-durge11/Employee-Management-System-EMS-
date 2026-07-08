import { useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Button } from "antd";
import { PlusOutlined } from "@ant-design/icons";

import PayrollTable from "../components/payroll/PayrollTable";
import PayrollForm from "../components/payroll/PayrollForm";
import ConfirmationModal from "../components/common/ConfirmationModal";
import FilterDropdown from "../components/common/FilterDropdown";
import { setEmployeeFilter, setPage, setPageSize, openPayrollForm, closePayrollForm } from "../redux/slices/payrollSlice";
import { usePayrollList, useCreatePayroll, useUpdatePayroll, useDeletePayroll } from "../hooks/usePayroll";
import { useEmployees } from "../hooks/useEmployees";

export default function Payroll() {
  const dispatch = useDispatch();
  const { filters, pagination, selectedPayroll, isFormOpen } = useSelector((state) => state.payroll);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const queryParams = useMemo(
    () => ({
      page: pagination.page,
      page_size: pagination.pageSize,
      employee_id: filters.employeeId || undefined,
    }),
    [filters, pagination]
  );

  const { data, isLoading, isFetching } = usePayrollList(queryParams);
  const { data: employeesData } = useEmployees({ page: 1, page_size: 100 });
  const createMutation = useCreatePayroll();
  const updateMutation = useUpdatePayroll();
  const deleteMutation = useDeletePayroll();

  const employeeOptions =
    employeesData?.items?.map((e) => ({ label: `${e.first_name} ${e.last_name}`, value: e.employee_id })) || [];

  const handleTableChange = (paginationConfig) => {
    dispatch(setPage(paginationConfig.current));
    dispatch(setPageSize(paginationConfig.pageSize));
  };

  const handleSubmit = (payload) => {
    if (selectedPayroll) {
      updateMutation.mutate(
        { payrollId: selectedPayroll.payroll_id, payload },
        { onSuccess: () => dispatch(closePayrollForm()) }
      );
    } else {
      createMutation.mutate(payload, { onSuccess: () => dispatch(closePayrollForm()) });
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-slate-800 dark:text-slate-100">Payroll</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Track salary disbursements and deductions</p>
        </div>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => dispatch(openPayrollForm())}
          className="bg-brand-600"
        >
          Add Payroll Record
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-lg bg-white p-4 shadow-sm dark:bg-slate-900">
        <FilterDropdown
          placeholder="Filter by employee"
          value={filters.employeeId}
          options={employeeOptions}
          onChange={(value) => dispatch(setEmployeeFilter(value))}
        />
      </div>

      <div className="rounded-lg bg-white p-4 shadow-sm dark:bg-slate-900">
        <PayrollTable
          data={data?.items || []}
          loading={isLoading || isFetching}
          pagination={{
            current: pagination.page,
            pageSize: pagination.pageSize,
            total: data?.total || 0,
            showSizeChanger: true,
          }}
          onTableChange={handleTableChange}
          onEdit={(record) => dispatch(openPayrollForm(record))}
          onDelete={(record) => setDeleteTarget(record)}
        />
      </div>

      <PayrollForm
        open={isFormOpen}
        payroll={selectedPayroll}
        employees={employeesData?.items}
        onSubmit={handleSubmit}
        onCancel={() => dispatch(closePayrollForm())}
        loading={createMutation.isPending || updateMutation.isPending}
      />

      <ConfirmationModal
        open={Boolean(deleteTarget)}
        title="Delete Payroll Record"
        description={`Are you sure you want to delete payroll record #${deleteTarget?.payroll_id}?`}
        loading={deleteMutation.isPending}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() =>
          deleteMutation.mutate(deleteTarget.payroll_id, { onSuccess: () => setDeleteTarget(null) })
        }
      />
    </div>
  );
}
