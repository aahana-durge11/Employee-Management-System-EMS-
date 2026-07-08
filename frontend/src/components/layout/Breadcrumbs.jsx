import { Breadcrumb } from "antd";
import { HomeOutlined } from "@ant-design/icons";
import { useLocation, Link } from "react-router-dom";

const LABELS = {
  dashboard: "Dashboard",
  employees: "Employees",
  departments: "Departments",
  payroll: "Payroll",
  attendance: "Attendance",
  leaves: "Leaves",
  reports: "Reports",
  profile: "Profile",
};

export default function Breadcrumbs() {
  const location = useLocation();
  const segments = location.pathname.split("/").filter(Boolean);

  const items = [
    { title: <HomeOutlined /> },
    ...segments.map((segment, index) => {
      const path = `/${segments.slice(0, index + 1).join("/")}`;
      const isLast = index === segments.length - 1;
      const label = LABELS[segment] || segment;
      return {
        title: isLast ? label : <Link to={path}>{label}</Link>,
      };
    }),
  ];

  return <Breadcrumb items={items} className="hidden sm:block" />;
}
