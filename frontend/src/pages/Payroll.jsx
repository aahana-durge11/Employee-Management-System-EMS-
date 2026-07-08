import { useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Button, Row, Col } from "antd";
import { PlusOutlined, FilePdfOutlined, DollarOutlined, RiseOutlined, FallOutlined, WalletOutlined } from "@ant-design/icons";

import PayrollTable from "../components/payroll/PayrollTable";
import PayrollForm from "../components/payroll/PayrollForm";
import DashboardCard from "../components/dashboard/DashboardCard";
import ConfirmationModal from "../components/common/ConfirmationModal";
import FilterDropdown from "../components/common/FilterDropdown";
import { setEmployeeFilter, setPage, setPageSize, openPayrollForm, closePayrollForm } from "../redux/slices/payrollSlice";
import { usePayrollList, useCreatePayroll, useUpdatePayroll, useDeletePayroll } from "../hooks/usePayroll";
import { useEmployees } from "../hooks/useEmployees";
import { formatINR } from "../utils/constants";
import { exportPayrollTableToPDF } from "../utils/pdfExport";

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
  // A wider, unpaginated slice (same filters) powers the summary cards and PDF export
  // so they reflect the whole filtered set, not just the current table page.
  const { data: fullData } = usePayrollList({ page: 1, page_size: 100, employee_id: filters.employeeId || undefined });
  const { data: employeesData } = useEmployees({ page: 1, page_size: 100 });
  const createMutation = useCreatePayroll();
  const updateMutation = useUpdatePayroll();
  const deleteMutation = useDeletePayroll();

  const employeeOptions =
    employeesData?.items?.map((e) => ({ label: `${e.first_name} ${e.last_name}`, value: e.employee_id })) || [];

  const summary = useMemo(() => {
    const rows = fullData?.items || [];
    const totalNet = rows.reduce((sum, r) => sum + Number(r.net_salary), 0);
    const totalBonus = rows.reduce((sum, r) => sum + Number(r.bonus), 0);
    const totalTax = rows.reduce((sum, r) => sum + Number(r.tax), 0);
    const avgNet = rows.length ? totalNet / rows.length : 0;
    return { totalNet, totalBonus, totalTax, avgNet };
  }, [fullData]);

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

  const handleExportPDF = () => {
    if (fullData?.items?.length) {
      exportPayrollTableToPDF(fullData.items);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold text-slate-800 dark:text-slate-100">Payroll</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Track salary disbursements and deductions</p>
        </div>
        <div className="flex gap-2">
          <Button icon={<FilePdfOutlined />} onClick={handleExportPDF}>
            Export PDF
          </Button>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => dispatch(openPayrollForm())}
            className="bg-brand-600"
          >
            Add Payroll Record
          </Button>
        </div>
      </div>

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <DashboardCard title="Total Net Payroll" value={formatINR(summary.totalNet)} icon={<WalletOutlined />} />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <DashboardCard title="Total Bonus Paid" value={formatINR(summary.totalBonus)} icon={<RiseOutlined />} />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <DashboardCard title="Total Tax Deducted" value={formatINR(summary.totalTax)} icon={<FallOutlined />} />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <DashboardCard title="Average Net Salary" value={formatINR(summary.avgNet)} icon={<DollarOutlined />} />
        </Col>
      </Row>

      <div className="grid grid-cols-1 gap-2 rounded-lg bg-white p-3 shadow-sm sm:flex sm:flex-wrap sm:items-center sm:gap-3 sm:p-4 dark:bg-slate-900">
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
