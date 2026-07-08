import { Dropdown, Button } from "antd";
import { PlusOutlined, UserAddOutlined, ApartmentOutlined, DollarOutlined, CalendarOutlined } from "@ant-design/icons";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";

import { openEmployeeForm } from "../../redux/slices/employeeSlice";
import { openDepartmentForm } from "../../redux/slices/departmentSlice";
import { openPayrollForm } from "../../redux/slices/payrollSlice";
import { openLeaveForm } from "../../redux/slices/leaveSlice";

export default function QuickAddMenu() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const items = [
    {
      key: "employee",
      icon: <UserAddOutlined />,
      label: "Add Employee",
      onClick: () => {
        navigate("/employees");
        dispatch(openEmployeeForm());
      },
    },
    {
      key: "department",
      icon: <ApartmentOutlined />,
      label: "Add Department",
      onClick: () => {
        navigate("/departments");
        dispatch(openDepartmentForm());
      },
    },
    {
      key: "payroll",
      icon: <DollarOutlined />,
      label: "Add Payroll Record",
      onClick: () => {
        navigate("/payroll");
        dispatch(openPayrollForm());
      },
    },
    {
      key: "leave",
      icon: <CalendarOutlined />,
      label: "Apply for Leave",
      onClick: () => {
        navigate("/leaves");
        dispatch(openLeaveForm());
      },
    },
  ];

  return (
    <Dropdown menu={{ items }} placement="bottomRight" trigger={["click"]}>
      <Button type="primary" icon={<PlusOutlined />} className="hidden bg-brand-600 sm:inline-flex">
        Quick Add
      </Button>
    </Dropdown>
  );
}
