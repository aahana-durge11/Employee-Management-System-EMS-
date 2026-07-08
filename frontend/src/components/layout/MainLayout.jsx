import { Layout, Drawer } from "antd";
import { useDispatch, useSelector } from "react-redux";
import { Outlet } from "react-router-dom";

import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import CommandPalette from "./CommandPalette";
import { closeMobileDrawer } from "../../redux/slices/uiSlice";
import { useIsMobile } from "../../hooks/useMediaQuery";

const { Sider, Content } = Layout;

export default function MainLayout() {
  const dispatch = useDispatch();
  const { sidebarCollapsed, mobileDrawerOpen } = useSelector((state) => state.ui);
  const isMobile = useIsMobile();

  return (
    <Layout className="h-screen">
      {!isMobile && (
        <Sider trigger={null} collapsible collapsed={sidebarCollapsed} width={230} theme="light">
          <Sidebar collapsed={sidebarCollapsed} />
        </Sider>
      )}

      {isMobile && (
        <Drawer
          placement="left"
          open={mobileDrawerOpen}
          onClose={() => dispatch(closeMobileDrawer())}
          closable={false}
          width={240}
          styles={{ body: { padding: 0 } }}
        >
          <Sidebar collapsed={false} onNavigate={() => dispatch(closeMobileDrawer())} />
        </Drawer>
      )}

      <Layout>
        <Navbar />
        <Content className="overflow-y-auto bg-slate-50 p-3 sm:p-6 dark:bg-slate-950">
          <Outlet />
        </Content>
      </Layout>

      <CommandPalette />
    </Layout>
  );
}
