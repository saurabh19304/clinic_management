import React, { useState } from "react";
import { Breadcrumb, FloatButton, Layout, Modal, theme } from "antd";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import Footer from "./Footer";
import { CalendarOutlined } from "@ant-design/icons";
import AppointmentModal from "../../AppointmentModal";
import { useAuth } from "../../../../context/auth-context";

const { Content } = Layout;
const DashboardLayout = ({ children, visible }) => {
  const authData = useAuth();
  const currUserData = authData?.currUser;

  const [collapsed, setCollapsed] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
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
            marginBottom: "0px",
            padding: 10,
            overflowY: "scroll",
            background: colorBgContainer,
          }}
        >
          {children}
        </Content>
        {/* <Footer /> */}
      </Layout>
      {currUserData?.roles?.id !== 1 && (
        <FloatButton
          style={{
            height: "60px",
            width: "60px",
          }}
          onClick={() => setModalOpen(true)}
          type="primary"
          icon={<CalendarOutlined />}
        />
      )}
      <AppointmentModal
        modalVisible={modalOpen}
        closeModal={() => {
          setModalOpen(false);
        }}
      />
    </Layout>
  ) : (
    children
  );
};

export default DashboardLayout;
