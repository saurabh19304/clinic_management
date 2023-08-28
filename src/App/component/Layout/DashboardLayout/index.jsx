import React, { useState } from "react";
import { Breadcrumb, Layout, theme } from "antd";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import Footer from "./Footer";

const { Content } = Layout;
const DashboardLayout = ({ children, visible }) => {
  const [collapsed, setCollapsed] = useState(false);
  const {
    token: { colorBgContainer },
  } = theme.useToken();
  return visible ? (
    <Layout style={{ minHeight: "100vh" }}>
      <Sidebar
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        colorBgContainer={colorBgContainer}
      />
      <Layout>
        <Topbar
          colorBgContainer={colorBgContainer}
          setCollapsed={setCollapsed}
          collapsed={collapsed}
        />
        <Content
          style={{
            margin: "24px 16px",
            padding: 24,
            maxHeight: "76vh",
            overflowY: "scroll",
            background: colorBgContainer,
          }}
        >
          {children}
        </Content>
        <Footer />
      </Layout>
    </Layout>
  ) : (
    children
  );
};

export default DashboardLayout;
