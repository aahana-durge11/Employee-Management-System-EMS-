import { Drawer, Descriptions, Tag, Avatar, Tabs, Table, Empty } from "antd";
import { UserOutlined } from "@ant-design/icons";
import dayjs from "dayjs";

import LoadingSpinner from "../common/LoadingSpinner";
import { useEmployee } from "../../hooks/useEmployees";
import { usePayrollList } from "../../hooks/usePayroll";
import { useLeaves } from "../../hooks/useLeaves";
import { STATUS_COLORS, LEAVE_STATUS_COLORS, formatINR } from "../../utils/constants";

export default function EmployeeDetailDrawer({ employeeId, open, onClose, onEdit }) {
  const { data: employee, isLoading } = useEmployee(open ? employeeId : null);
  const { data: payrollData, isLoading: payrollLoading } = usePayrollList(
    open ? { employee_id: employeeId, page: 1, page_size: 50 } : undefined
  );
  const { data: leaves, isLoading: leavesLoading } = useLeaves(
    open ? { employee_id: employeeId } : undefined,
    { enabled: open }
  );

  const payrollColumns = [
    { title: "Payment Date", dataIndex: "payment_date", key: "payment_date", render: (v) => dayjs(v).format("DD MMM YYYY") },
    { title: "Basic", dataIndex: "basic_salary", key: "basic_salary", render: formatINR },
    { title: "Bonus", dataIndex: "bonus", key: "bonus", render: formatINR },
    { title: "Net Salary", dataIndex: "net_salary", key: "net_salary", render: (v) => <b>{formatINR(v)}</b> },
  ];

  const leaveColumns = [
    { title: "Type", dataIndex: "leave_type", key: "leave_type" },
    {
      title: "Duration",
      key: "duration",
      render: (_, r) => `${dayjs(r.start_date).format("DD MMM")} — ${dayjs(r.end_date).format("DD MMM YYYY")}`,
    },
    { title: "Status", dataIndex: "status", key: "status", render: (s) => <Tag color={LEAVE_STATUS_COLORS[s]}>{s}</Tag> },
  ];

  return (
    <Drawer
      open={open}
      onClose={onClose}
      width={window.innerWidth < 640 ? "100%" : 520}
      title="Employee Profile"
      extra={
        employee && (
          <a onClick={() => onEdit(employee)} className="text-brand-600">
            Edit
          </a>
        )
      }
    >
      {isLoading || !employee ? (
        <LoadingSpinner fullscreen tip="Loading employee..." />
      ) : (
        <div className="space-y-5">
          <div className="flex items-center gap-4">
            <Avatar size={64} icon={<UserOutlined />} className="bg-brand-500" />
            <div>
              <p className="text-lg font-semibold text-slate-800 dark:text-slate-100">
                {employee.first_name} {employee.last_name}
              </p>
              <p className="text-sm text-slate-500 dark:text-slate-400">{employee.designation}</p>
              <Tag color={STATUS_COLORS[employee.status]} className="mt-1">
                {employee.status}
              </Tag>
            </div>
          </div>

          <Tabs
            items={[
              {
                key: "overview",
                label: "Overview",
                children: (
                  <Descriptions column={1} bordered size="small">
                    <Descriptions.Item label="Employee ID">{employee.employee_id}</Descriptions.Item>
                    <Descriptions.Item label="Email">{employee.email}</Descriptions.Item>
                    <Descriptions.Item label="Phone">{employee.phone}</Descriptions.Item>
                    <Descriptions.Item label="Department">{employee.department_name}</Descriptions.Item>
                    <Descriptions.Item label="Manager">{employee.manager_name || "—"}</Descriptions.Item>
                    <Descriptions.Item label="Employment Type">{employee.employment_type}</Descriptions.Item>
                    <Descriptions.Item label="Joining Date">
                      {dayjs(employee.joining_date).format("DD MMM YYYY")}
                    </Descriptions.Item>
                    <Descriptions.Item label="Salary">{formatINR(employee.salary)}</Descriptions.Item>
                  </Descriptions>
                ),
              },
              {
                key: "payroll",
                label: "Payroll History",
                children: payrollData?.items?.length ? (
                  <Table
                    rowKey="payroll_id"
                    columns={payrollColumns}
                    dataSource={payrollData.items}
                    loading={payrollLoading}
                    pagination={false}
                    size="small"
                  />
                ) : (
                  <Empty description="No payroll records" image={Empty.PRESENTED_IMAGE_SIMPLE} />
                ),
              },
              {
                key: "leaves",
                label: "Leave History",
                children: leaves?.length ? (
                  <Table
                    rowKey="leave_id"
                    columns={leaveColumns}
                    dataSource={leaves}
                    loading={leavesLoading}
                    pagination={false}
                    size="small"
                  />
                ) : (
                  <Empty description="No leave records" image={Empty.PRESENTED_IMAGE_SIMPLE} />
                ),
              },
            ]}
          />
        </div>
      )}
    </Drawer>
  );
}
