import { Menu } from "antd";
import { useNavigate, useLocation } from "react-router-dom";
import {
  DashboardOutlined,
  TeamOutlined,
  ApartmentOutlined,
  DollarOutlined,
  BarChartOutlined,
  UserOutlined,
} from "@ant-design/icons";

const items = [
  { key: "/dashboard", icon: <DashboardOutlined />, label: "Dashboard" },
  { key: "/employees", icon: <TeamOutlined />, label: "Employees" },
  { key: "/departments", icon: <ApartmentOutlined />, label: "Departments" },
  { key: "/payroll", icon: <DollarOutlined />, label: "Payroll" },
  { key: "/reports", icon: <BarChartOutlined />, label: "Reports" },
  { key: "/profile", icon: <UserOutlined />, label: "Profile" },
];

export default function Sidebar({ collapsed }) {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <div className="flex h-full flex-col border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <div className="flex h-16 items-center justify-center border-b border-slate-200 px-4 dark:border-slate-800">
        {collapsed ? (
          <span className="text-xl font-bold text-brand-600">IN</span>
        ) : (
          <span className="text-lg font-bold tracking-tight text-brand-600">IndusNext EMS</span>
        )}
      </div>
      <Menu
        mode="inline"
        selectedKeys={[location.pathname]}
        items={items}
        onClick={({ key }) => navigate(key)}
        className="flex-1 border-none pt-2"
      />
    </div>
  );
}
