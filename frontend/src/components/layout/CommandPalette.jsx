import { useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { Modal, Input, Empty, Tag } from "antd";
import {
  SearchOutlined,
  DashboardOutlined,
  TeamOutlined,
  ApartmentOutlined,
  DollarOutlined,
  BarChartOutlined,
  UserOutlined,
  CalendarOutlined,
  CheckSquareOutlined,
} from "@ant-design/icons";

import { closeCommandPalette, openCommandPalette } from "../../redux/slices/uiSlice";
import { useEmployees } from "../../hooks/useEmployees";
import { useDepartments } from "../../hooks/useDepartments";

const PAGES = [
  { label: "Dashboard", path: "/dashboard", icon: <DashboardOutlined /> },
  { label: "Employees", path: "/employees", icon: <TeamOutlined /> },
  { label: "Departments", path: "/departments", icon: <ApartmentOutlined /> },
  { label: "Attendance", path: "/attendance", icon: <CheckSquareOutlined /> },
  { label: "Payroll", path: "/payroll", icon: <DollarOutlined /> },
  { label: "Leaves", path: "/leaves", icon: <CalendarOutlined /> },
  { label: "Reports", path: "/reports", icon: <BarChartOutlined /> },
  { label: "Profile", path: "/profile", icon: <UserOutlined /> },
];

export default function CommandPalette() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const open = useSelector((state) => state.ui.commandPaletteOpen);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef(null);

  const { data: employeesData } = useEmployees({ page: 1, page_size: 100 });
  const { data: departments } = useDepartments();

  useEffect(() => {
    const handler = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        dispatch(openCommandPalette());
      }
      if (e.key === "Escape") {
        dispatch(closeCommandPalette());
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [dispatch]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const pages = PAGES.filter((p) => !q || p.label.toLowerCase().includes(q)).map((p) => ({
      type: "Page",
      key: `page-${p.path}`,
      label: p.label,
      icon: p.icon,
      onSelect: () => navigate(p.path),
    }));

    const employees = q
      ? (employeesData?.items || [])
          .filter((e) =>
            `${e.first_name} ${e.last_name} ${e.designation} ${e.email}`.toLowerCase().includes(q)
          )
          .slice(0, 6)
          .map((e) => ({
            type: "Employee",
            key: `emp-${e.employee_id}`,
            label: `${e.first_name} ${e.last_name}`,
            sublabel: `${e.designation} · ${e.department_name || "Unassigned"}`,
            icon: <UserOutlined />,
            onSelect: () => navigate("/employees"),
          }))
      : [];

    const depts = q
      ? (departments || [])
          .filter((d) => d.department_name.toLowerCase().includes(q))
          .slice(0, 4)
          .map((d) => ({
            type: "Department",
            key: `dept-${d.department_id}`,
            label: d.department_name,
            sublabel: `Head: ${d.department_head}`,
            icon: <ApartmentOutlined />,
            onSelect: () => navigate("/departments"),
          }))
      : [];

    return [...pages, ...employees, ...depts];
  }, [query, employeesData, departments, navigate]);

  const handleSelect = (item) => {
    item.onSelect();
    dispatch(closeCommandPalette());
  };

  const handleKeyDown = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter" && results[activeIndex]) {
      handleSelect(results[activeIndex]);
    }
  };

  return (
    <Modal
      open={open}
      onCancel={() => dispatch(closeCommandPalette())}
      footer={null}
      closable={false}
      width={560}
      styles={{ body: { padding: 0 } }}
      className="top-[10vh]"
    >
      <div className="border-b border-slate-200 p-3 dark:border-slate-700">
        <Input
          ref={inputRef}
          size="large"
          variant="borderless"
          prefix={<SearchOutlined className="text-slate-400" />}
          placeholder="Search pages, employees, departments... (Esc to close)"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActiveIndex(0);
          }}
          onKeyDown={handleKeyDown}
        />
      </div>

      <div className="max-h-96 overflow-y-auto scrollbar-thin p-2">
        {results.length === 0 ? (
          <Empty description="No matches" className="py-8" image={Empty.PRESENTED_IMAGE_SIMPLE} />
        ) : (
          results.map((item, index) => (
            <button
              key={item.key}
              onClick={() => handleSelect(item)}
              onMouseEnter={() => setActiveIndex(index)}
              className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left transition-colors ${
                index === activeIndex
                  ? "bg-brand-50 dark:bg-slate-800"
                  : "hover:bg-slate-50 dark:hover:bg-slate-800/50"
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="text-slate-500 dark:text-slate-400">{item.icon}</span>
                <div>
                  <p className="text-sm font-medium text-slate-800 dark:text-slate-100">{item.label}</p>
                  {item.sublabel && <p className="text-xs text-slate-400">{item.sublabel}</p>}
                </div>
              </div>
              <Tag className="text-xs">{item.type}</Tag>
            </button>
          ))
        )}
      </div>
    </Modal>
  );
}
