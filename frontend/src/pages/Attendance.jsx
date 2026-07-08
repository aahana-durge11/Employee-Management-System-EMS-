import { useMemo, useState } from "react";
import { Button } from "antd";
import { PlusOutlined } from "@ant-design/icons";
import dayjs from "dayjs";

import AttendanceTable from "../components/attendance/AttendanceTable";
import AttendanceForm from "../components/attendance/AttendanceForm";
import ConfirmationModal from "../components/common/ConfirmationModal";
import FilterDropdown from "../components/common/FilterDropdown";
import DashboardCard from "../components/dashboard/DashboardCard";
import {
  useAttendanceList,
  useCreateAttendance,
  useUpdateAttendance,
  useDeleteAttendance,
} from "../hooks/useAttendance";
import { useEmployees } from "../hooks/useEmployees";
import { ATTENDANCE_STATUS_OPTIONS } from "../utils/constants";

export default function Attendance() {
  const [employeeFilter, setEmployeeFilter] = useState(null);
  const [statusFilter, setStatusFilter] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, pageSize: 10 });
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const queryParams = useMemo(
    () => ({
      page: pagination.page,
      page_size: pagination.pageSize,
      employee_id: employeeFilter || undefined,
      status: statusFilter || undefined,
    }),
    [employeeFilter, statusFilter, pagination]
  );

  const { data, isLoading, isFetching } = useAttendanceList(queryParams);
  const { data: todayData } = useAttendanceList({ page: 1, page_size: 200, date_from: dayjs().format("YYYY-MM-DD"), date_to: dayjs().format("YYYY-MM-DD") });
  const { data: employeesData } = useEmployees({ page: 1, page_size: 100 });
  const createMutation = useCreateAttendance();
  const updateMutation = useUpdateAttendance();
  const deleteMutation = useDeleteAttendance();

  const employeeOptions =
    employeesData?.items?.map((e) => ({ label: `${e.first_name} ${e.last_name}`, value: e.employee_id })) || [];

  const todayCounts = useMemo(() => {
    const counts = { Present: 0, Absent: 0, "On Leave": 0, Late: 0, "Half Day": 0 };
    (todayData?.items || []).forEach((r) => {
      counts[r.status] = (counts[r.status] || 0) + 1;
    });
    return counts;
  }, [todayData]);

  const handleTableChange = (paginationConfig) => {
    setPagination({ page: paginationConfig.current, pageSize: paginationConfig.pageSize });
  };

  const handleSubmit = (payload) => {
    if (selectedRecord) {
      updateMutation.mutate(
        { attendanceId: selectedRecord.attendance_id, payload },
        { onSuccess: () => setIsFormOpen(false) }
      );
    } else {
      createMutation.mutate(payload, { onSuccess: () => setIsFormOpen(false) });
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold text-slate-800 dark:text-slate-100">Attendance</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Track daily presence and working hours</p>
        </div>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => {
            setSelectedRecord(null);
            setIsFormOpen(true);
          }}
          className="bg-brand-600"
        >
          Mark Attendance
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        <DashboardCard title="Present Today" value={todayCounts.Present} />
        <DashboardCard title="Absent Today" value={todayCounts.Absent} />
        <DashboardCard title="On Leave Today" value={todayCounts["On Leave"]} />
        <DashboardCard title="Late Today" value={todayCounts.Late} />
        <DashboardCard title="Half Day Today" value={todayCounts["Half Day"]} />
      </div>

      <div className="grid grid-cols-2 gap-2 rounded-lg bg-white p-3 shadow-sm sm:flex sm:flex-wrap sm:items-center sm:gap-3 sm:p-4 dark:bg-slate-900">
        <FilterDropdown
          placeholder="Filter by employee"
          value={employeeFilter}
          options={employeeOptions}
          onChange={setEmployeeFilter}
        />
        <FilterDropdown
          placeholder="Filter by status"
          value={statusFilter}
          options={ATTENDANCE_STATUS_OPTIONS}
          onChange={setStatusFilter}
        />
      </div>

      <div className="rounded-lg bg-white p-4 shadow-sm dark:bg-slate-900">
        <AttendanceTable
          data={data?.items || []}
          loading={isLoading || isFetching}
          pagination={{
            current: pagination.page,
            pageSize: pagination.pageSize,
            total: data?.total || 0,
            showSizeChanger: true,
          }}
          onTableChange={handleTableChange}
          onEdit={(record) => {
            setSelectedRecord(record);
            setIsFormOpen(true);
          }}
          onDelete={(record) => setDeleteTarget(record)}
        />
      </div>

      <AttendanceForm
        open={isFormOpen}
        record={selectedRecord}
        employees={employeesData?.items}
        onSubmit={handleSubmit}
        onCancel={() => setIsFormOpen(false)}
        loading={createMutation.isPending || updateMutation.isPending}
      />

      <ConfirmationModal
        open={Boolean(deleteTarget)}
        title="Delete Attendance Record"
        description={`Are you sure you want to delete this attendance record for ${deleteTarget?.employee_name}?`}
        loading={deleteMutation.isPending}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() =>
          deleteMutation.mutate(deleteTarget.attendance_id, { onSuccess: () => setDeleteTarget(null) })
        }
      />
    </div>
  );
}
