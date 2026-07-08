import { useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Button } from "antd";
import { PlusOutlined, DownloadOutlined } from "@ant-design/icons";

import EmployeeTable from "../components/employees/EmployeeTable";
import EmployeeForm from "../components/employees/EmployeeForm";
import EmployeeDetailDrawer from "../components/employees/EmployeeDetailDrawer";
import ConfirmationModal from "../components/common/ConfirmationModal";
import SearchBar from "../components/common/SearchBar";
import FilterDropdown from "../components/common/FilterDropdown";
import {
  setSearch,
  setDepartmentFilter,
  setStatusFilter,
  setSort,
  setPage,
  setPageSize,
  openEmployeeForm,
  closeEmployeeForm,
} from "../redux/slices/employeeSlice";
import { useEmployees, useCreateEmployee, useUpdateEmployee, useDeleteEmployee } from "../hooks/useEmployees";
import { useDepartments } from "../hooks/useDepartments";
import { EMPLOYEE_STATUS_OPTIONS } from "../utils/constants";
import { exportToCSV } from "../utils/csvExport";

export default function Employees() {
  const dispatch = useDispatch();
  const { filters, pagination, selectedEmployee, isFormOpen } = useSelector((state) => state.employee);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [viewingEmployeeId, setViewingEmployeeId] = useState(null);

  const queryParams = useMemo(
    () => ({
      page: pagination.page,
      page_size: pagination.pageSize,
      search: filters.search || undefined,
      department_id: filters.departmentId || undefined,
      status: filters.status || undefined,
      sort_by: filters.sortBy,
      sort_order: filters.sortOrder,
    }),
    [filters, pagination]
  );

  const { data, isLoading, isFetching } = useEmployees(queryParams);
  const { data: departments } = useDepartments();
  const createMutation = useCreateEmployee();
  const updateMutation = useUpdateEmployee();
  const deleteMutation = useDeleteEmployee();

  const departmentOptions = departments?.map((d) => ({ label: d.department_name, value: d.department_id })) || [];

  const handleTableChange = (paginationConfig, _filters, sorter) => {
    dispatch(setPage(paginationConfig.current));
    dispatch(setPageSize(paginationConfig.pageSize));
    if (sorter?.field) {
      dispatch(setSort({ sortBy: sorter.field, sortOrder: sorter.order === "descend" ? "desc" : "asc" }));
    }
  };

  const handleSubmit = (payload) => {
    if (selectedEmployee) {
      updateMutation.mutate(
        { employeeId: selectedEmployee.employee_id, payload },
        { onSuccess: () => dispatch(closeEmployeeForm()) }
      );
    } else {
      createMutation.mutate(payload, { onSuccess: () => dispatch(closeEmployeeForm()) });
    }
  };

  const handleExport = () => {
    if (!data?.items?.length) return;
    exportToCSV(
      data.items,
      [
        { label: "Employee ID", accessor: (r) => r.employee_id },
        { label: "Name", accessor: (r) => `${r.first_name} ${r.last_name}` },
        { label: "Department", accessor: (r) => r.department_name },
        { label: "Designation", accessor: (r) => r.designation },
        { label: "Salary", accessor: (r) => r.salary },
        { label: "Status", accessor: (r) => r.status },
        { label: "Joining Date", accessor: (r) => r.joining_date },
      ],
      "employees.csv"
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-slate-800 dark:text-slate-100">Employee Management</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Manage your organization's workforce</p>
        </div>
        <div className="flex gap-2">
          <Button icon={<DownloadOutlined />} onClick={handleExport}>
            Export CSV
          </Button>
          <Button type="primary" icon={<PlusOutlined />} onClick={() => dispatch(openEmployeeForm())} className="bg-brand-600">
            Add Employee
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 rounded-lg bg-white p-3 shadow-sm sm:flex sm:flex-wrap sm:items-center sm:gap-3 sm:p-4 dark:bg-slate-900">
        <SearchBar
          placeholder="Search by name or email"
          value={filters.search}
          onChange={(value) => dispatch(setSearch(value))}
        />
        <FilterDropdown
          placeholder="Filter by department"
          value={filters.departmentId}
          options={departmentOptions}
          onChange={(value) => dispatch(setDepartmentFilter(value))}
        />
        <FilterDropdown
          placeholder="Filter by status"
          value={filters.status}
          options={EMPLOYEE_STATUS_OPTIONS}
          onChange={(value) => dispatch(setStatusFilter(value))}
        />
      </div>

      <div className="rounded-lg bg-white p-4 shadow-sm dark:bg-slate-900">
        <EmployeeTable
          data={data?.items || []}
          loading={isLoading || isFetching}
          pagination={{
            current: pagination.page,
            pageSize: pagination.pageSize,
            total: data?.total || 0,
            showSizeChanger: true,
          }}
          onTableChange={handleTableChange}
          onEdit={(record) => dispatch(openEmployeeForm(record))}
          onView={(record) => setViewingEmployeeId(record.employee_id)}
          onDelete={(record) => setDeleteTarget(record)}
        />
      </div>

      <EmployeeForm
        open={isFormOpen}
        employee={selectedEmployee}
        departments={departments}
        onSubmit={handleSubmit}
        onCancel={() => dispatch(closeEmployeeForm())}
        loading={createMutation.isPending || updateMutation.isPending}
      />

      <EmployeeDetailDrawer
        employeeId={viewingEmployeeId}
        open={Boolean(viewingEmployeeId)}
        onClose={() => setViewingEmployeeId(null)}
        onEdit={(employee) => {
          setViewingEmployeeId(null);
          dispatch(openEmployeeForm(employee));
        }}
      />

      <ConfirmationModal
        open={Boolean(deleteTarget)}
        title="Delete Employee"
        description={`Are you sure you want to delete ${deleteTarget?.first_name} ${deleteTarget?.last_name}? This action cannot be undone.`}
        loading={deleteMutation.isPending}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() =>
          deleteMutation.mutate(deleteTarget.employee_id, { onSuccess: () => setDeleteTarget(null) })
        }
      />
    </div>
  );
}
