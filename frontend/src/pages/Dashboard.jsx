import { Card, Row, Col, Button } from "antd";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  TeamOutlined,
  ApartmentOutlined,
  DollarOutlined,
  UserSwitchOutlined,
  CalendarOutlined,
  ArrowRightOutlined,
} from "@ant-design/icons";

import DashboardCard from "../components/dashboard/DashboardCard";
import BarChart from "../components/dashboard/BarChart";
import PieChart from "../components/dashboard/PieChart";
import RecentActivity from "../components/dashboard/RecentActivity";
import UpcomingAnniversaries from "../components/dashboard/UpcomingAnniversaries";
import AnnouncementsFeed from "../components/dashboard/AnnouncementsFeed";
import LoadingSpinner from "../components/common/LoadingSpinner";
import { useDashboardSummary } from "../hooks/useDashboard";
import { formatINR } from "../utils/constants";

export default function Dashboard() {
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);
  const isPrivileged = ["admin", "hr", "manager"].includes(user?.role);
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

      {isPrivileged && data.pending_leave_requests > 0 && (
        <Card className="border-amber-200 bg-amber-50 shadow-sm dark:border-amber-900/40 dark:bg-amber-900/10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <CalendarOutlined className="text-xl text-amber-500" />
              <div>
                <p className="font-medium text-slate-800 dark:text-slate-100">
                  {data.pending_leave_requests} leave request{data.pending_leave_requests > 1 ? "s" : ""} awaiting
                  your approval
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Review and respond to keep the queue moving</p>
              </div>
            </div>
            <Button type="primary" className="bg-brand-600" onClick={() => navigate("/leaves")} icon={<ArrowRightOutlined />} iconPosition="end">
              Review Requests
            </Button>
          </div>
        </Card>
      )}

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
          <Card title="Employees per Department" className="h-full shadow-sm">
            <BarChart data={barData} xKey="department" yKey="employees" />
          </Card>
        </Col>
        <Col xs={24} lg={10}>
          <Card title="Employee Status Breakdown" className="h-full shadow-sm">
            <PieChart data={pieData} />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={12}>
          <Card
            title="Upcoming Work Anniversaries"
            className="h-full shadow-sm"
            extra={<span className="text-xs text-slate-400">Next 30 days</span>}
          >
            <UpcomingAnniversaries items={data.upcoming_anniversaries} />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="Announcements" className="h-full shadow-sm">
            <AnnouncementsFeed canManage={isPrivileged} />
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
