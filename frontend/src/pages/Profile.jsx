import { useSelector } from "react-redux";
import { Card, Descriptions, Avatar, Tag } from "antd";
import { UserOutlined } from "@ant-design/icons";
import dayjs from "dayjs";

import { useEmployee } from "../hooks/useEmployees";
import LoadingSpinner from "../components/common/LoadingSpinner";
import { STATUS_COLORS, formatINR } from "../utils/constants";

export default function Profile() {
  const user = useSelector((state) => state.auth.user);
  const { data: employee, isLoading } = useEmployee(user?.employee_id);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-800 dark:text-slate-100">My Profile</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">Account and employment details</p>
      </div>

      <Card className="shadow-sm">
        <div className="mb-6 flex items-center gap-4">
          <Avatar size={64} icon={<UserOutlined />} className="bg-brand-500" />
          <div>
            <p className="text-lg font-semibold text-slate-800 dark:text-slate-100">{user?.username}</p>
            <Tag color="blue" className="capitalize">
              {user?.role}
            </Tag>
          </div>
        </div>

        <Descriptions column={1} bordered size="small">
          <Descriptions.Item label="Username">{user?.username}</Descriptions.Item>
          <Descriptions.Item label="Email">{user?.email}</Descriptions.Item>
          <Descriptions.Item label="Role">
            <span className="capitalize">{user?.role}</span>
          </Descriptions.Item>
          <Descriptions.Item label="Account Created">
            {user?.created_at ? dayjs(user.created_at).format("DD MMM YYYY") : "-"}
          </Descriptions.Item>
        </Descriptions>
      </Card>

      {user?.employee_id && (
        <Card title="Employment Details" className="shadow-sm">
          {isLoading ? (
            <LoadingSpinner tip="Loading employment details..." />
          ) : employee ? (
            <Descriptions column={2} bordered size="small">
              <Descriptions.Item label="Employee ID">{employee.employee_id}</Descriptions.Item>
              <Descriptions.Item label="Department">{employee.department_name}</Descriptions.Item>
              <Descriptions.Item label="Designation">{employee.designation}</Descriptions.Item>
              <Descriptions.Item label="Manager">{employee.manager_name}</Descriptions.Item>
              <Descriptions.Item label="Joining Date">
                {dayjs(employee.joining_date).format("DD MMM YYYY")}
              </Descriptions.Item>
              <Descriptions.Item label="Employment Type">{employee.employment_type}</Descriptions.Item>
              <Descriptions.Item label="Salary">{formatINR(employee.salary)}</Descriptions.Item>
              <Descriptions.Item label="Status">
                <Tag color={STATUS_COLORS[employee.status]}>{employee.status}</Tag>
              </Descriptions.Item>
            </Descriptions>
          ) : null}
        </Card>
      )}
    </div>
  );
}
