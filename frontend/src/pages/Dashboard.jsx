import { Card, Row, Col } from "antd";
import { TeamOutlined, ApartmentOutlined, DollarOutlined, UserSwitchOutlined } from "@ant-design/icons";

import DashboardCard from "../components/dashboard/DashboardCard";
import BarChart from "../components/dashboard/BarChart";
import PieChart from "../components/dashboard/PieChart";
import RecentActivity from "../components/dashboard/RecentActivity";
import LoadingSpinner from "../components/common/LoadingSpinner";
import { useDashboardSummary } from "../hooks/useDashboard";
import { formatINR } from "../utils/constants";

export default function Dashboard() {
  const { data, isLoading, isError } = useDashboardSummary();

  if (isLoading) return <LoadingSpinner fullscreen tip="Loading dashboard..." />;
  if (isError) return <p className="text-red-500">Failed to load dashboard summary.</p>;

  const barData = data.employees_per_department.map((d) => ({
    department: d.department_name,
    employees: d.employee_count,
  }));
  const pieData = data.status_breakdown.map((s) => ({ name: s.status, value: s.count }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-sm lg:text-2xl font-semibold text-slate-800 dark:text-slate-100">Dashboard</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Overview of your organization's workforce
        </p>
      </div>

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <DashboardCard title="Total Employees" value={data.total_employees} icon={<TeamOutlined />} />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <DashboardCard title="Departments" value={data.total_departments} icon={<ApartmentOutlined />} />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <DashboardCard
            title="Average Salary"
            value={formatINR(data.average_salary)}
            icon={<DollarOutlined />}
          />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <DashboardCard title="Active Employees" value={data.active_employees} icon={<UserSwitchOutlined />} />
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={14}>
          <Card title="Employees per Department" className="shadow-sm">
            <BarChart data={barData} xKey="department" yKey="employees" />
          </Card>
        </Col>
        <Col xs={24} lg={10}>
          <Card title="Employee Status Breakdown" className="shadow-sm">
            <PieChart data={pieData} />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24}>
          <Card title="Recent Activity" className="shadow-sm">
            <RecentActivity items={data.recent_activity} />
          </Card>
        </Col>
      </Row>
    </div>
  );
}
