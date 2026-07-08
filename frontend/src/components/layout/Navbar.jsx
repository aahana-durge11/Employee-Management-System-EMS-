import { Dropdown, Switch, Tooltip } from "antd";
import {
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  UserOutlined,
  LogoutOutlined,
  BulbOutlined,
  MoonOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";

import { toggleSidebar, toggleDarkMode, openMobileDrawer, openCommandPalette } from "../../redux/slices/uiSlice";
import { useLogout } from "../../hooks/useAuth";
import { useIsMobile } from "../../hooks/useMediaQuery";
import Breadcrumbs from "./Breadcrumbs";
import NotificationBell from "./NotificationBell";
import QuickAddMenu from "./QuickAddMenu";
import UserAvatar from "../common/UserAvatar";

export default function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const logout = useLogout();
  const isMobile = useIsMobile();
  const { sidebarCollapsed, darkMode } = useSelector((state) => state.ui);
  const user = useSelector((state) => state.auth.user);

  const menuItems = [
    { key: "profile", icon: <UserOutlined />, label: "My Profile", onClick: () => navigate("/profile") },
    { type: "divider" },
    { key: "logout", icon: <LogoutOutlined />, label: "Logout New", onClick: logout, danger: true },
  ];

  return (
    <div className="flex h-16 shrink-0 items-center justify-between gap-2 border-b border-slate-200 bg-white px-3 sm:px-4 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex min-w-0 items-center gap-2 sm:gap-3">
        <button
          onClick={() => dispatch(isMobile ? openMobileDrawer() : toggleSidebar())}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded p-2 text-lg text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          {sidebarCollapsed && !isMobile ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
        </button>
        <Breadcrumbs />
      </div>

      <div className="flex items-center gap-1.5 sm:gap-3">
        <Tooltip title="Search (Ctrl+K)">
          <button
            onClick={() => dispatch(openCommandPalette())}
            className="flex h-9 items-center gap-2 rounded-full border border-slate-200 px-3 text-sm text-slate-400 hover:border-slate-300 hover:text-slate-500 dark:border-slate-700 dark:hover:border-slate-600"
          >
            <SearchOutlined />
            <span className="hidden md:inline">Search...</span>
            <kbd className="hidden rounded border border-slate-300 px-1 text-[10px] md:inline dark:border-slate-600">
              Ctrl K
            </kbd>
          </button>
        </Tooltip>

        <div className="hidden lg:block">
          <QuickAddMenu />
        </div>

        <NotificationBell />

        <Tooltip title="Toggle dark mode">
          <Switch
            checked={darkMode}
            onChange={() => dispatch(toggleDarkMode())}
            checkedChildren={<MoonOutlined />}
            unCheckedChildren={<BulbOutlined />}
            className="hidden sm:inline-flex"
          />
        </Tooltip>

        <Dropdown menu={{ items: menuItems }} placement="bottomRight" trigger={["click"]}>
          <div className="flex cursor-pointer items-center gap-2 rounded px-1.5 py-1 hover:bg-slate-100 sm:px-2 dark:hover:bg-slate-800">
            <UserAvatar name={user?.username} size={36} />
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
