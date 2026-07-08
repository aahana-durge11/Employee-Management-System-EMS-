import { Layout } from "antd";
import { useSelector } from "react-redux";
import { Outlet } from "react-router-dom";

import Sidebar from "./Sidebar";
import Navbar from "./Navbar";

const { Sider, Content } = Layout;

export default function MainLayout() {
  const sidebarCollapsed = useSelector((state) => state.ui.sidebarCollapsed);

  return (
    <Layout className="h-screen">
      <Sider trigger={null} collapsible collapsed={sidebarCollapsed} width={230} theme="light">
        <Sidebar collapsed={sidebarCollapsed} />
      </Sider>
      <Layout>
        <Navbar />
        <Content className="overflow-y-auto bg-slate-50 p-6 dark:bg-slate-950">
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
}
