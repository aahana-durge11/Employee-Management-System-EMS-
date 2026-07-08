import { Avatar, Dropdown, Switch, Tooltip } from "antd";
import {
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  UserOutlined,
  LogoutOutlined,
  BulbOutlined,
  MoonOutlined,
} from "@ant-design/icons";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";

import { toggleSidebar, toggleDarkMode } from "../../redux/slices/uiSlice";
import { useLogout } from "../../hooks/useAuth";

export default function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const logout = useLogout();
  const { sidebarCollapsed, darkMode } = useSelector((state) => state.ui);
  const user = useSelector((state) => state.auth.user);

  const menuItems = [
    { key: "profile", icon: <UserOutlined />, label: "My Profile", onClick: () => navigate("/profile") },
    { type: "divider" },
    { key: "logout", icon: <LogoutOutlined />, label: "Logout", onClick: logout, danger: true },
  ];

  return (
    <div className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 dark:border-slate-800 dark:bg-slate-900">
      <button
        onClick={() => dispatch(toggleSidebar())}
        className="rounded p-2 text-lg text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
      >
        {sidebarCollapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
      </button>

      <div className="flex items-center gap-4">
        <Tooltip title="Toggle dark mode">
          <Switch
            checked={darkMode}
            onChange={() => dispatch(toggleDarkMode())}
            checkedChildren={<MoonOutlined />}
            unCheckedChildren={<BulbOutlined />}
          />
        </Tooltip>

        <Dropdown menu={{ items: menuItems }} placement="bottomRight" trigger={["click"]}>
          <div className="flex cursor-pointer items-center gap-2 rounded px-2 py-1 hover:bg-slate-100 dark:hover:bg-slate-800">
            <Avatar icon={<UserOutlined />} className="bg-brand-500" />
            <div className="hidden text-left sm:block">
              <p className="text-sm font-medium leading-tight text-slate-800 dark:text-slate-100">
                {user?.username}
              </p>
              <p className="text-xs capitalize leading-tight text-slate-500 dark:text-slate-400">{user?.role}</p>
            </div>
          </div>
        </Dropdown>
      </div>
    </div>
  );
}
