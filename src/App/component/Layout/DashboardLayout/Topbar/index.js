import React, { useEffect, useState } from "react";
import {
  CalendarOutlined,
  FilterOutlined,
  LogoutOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  UserOutlined,
} from "@ant-design/icons";
import {
  Layout,
  Button,
  Avatar,
  Dropdown,
  Space,
  Select,
  message,
  Drawer,
} from "antd";
import { useAuth } from "../../../../../context/auth-context";
import axios from "axios";
import { useData } from "../../../../../context/data-context";
import Doctor from "./Doctor";
import Branch from "./Branch";
const { Header } = Layout;
const Topbar = ({ colorBgContainer, setCollapsed, collapsed, modalOpen }) => {
  const authValue = useAuth();
  const dataValue = useData();
  const storedData = dataValue?.dataState;
  const currUserData = authValue?.currUser;
  const [filterOpen, setFilterOpen] = useState(false);

  const menu = [
    {
      label: (
        <Button
          type="text"
          icon={<LogoutOutlined />}
          onClick={authValue?.logoutHandler}
        >
          Logout
        </Button>
      ),
      key: "1",
    },
    {
      label: (
        <Button
          type="text"
          icon={<LogoutOutlined />}
          onClick={authValue?.changePasswordHandler}
        >
          Change Password
        </Button>
      ),
      key: "2",
    },
  ];
  return (
    <React.Fragment>
      <Header
        className="d-flex justify-content-between align-items-center px-3"
        style={{
          padding: 0,
          background: colorBgContainer,
        }}
      >
        <Button
          type="text"
          icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
          onClick={() => setCollapsed(!collapsed)}
          style={{
            fontSize: "16px",
            width: 64,
            height: 64,
          }}
        />
        <Space>
          {currUserData?.roles?.id !== 1 && (
            <>
              <div className="d-none d-md-block">
                <Branch width={150} />
                <Doctor width={150} />
              </div>
              <div className="d-block d-md-none">
                <Avatar
                  onClick={() => {
                    setFilterOpen(true);
                  }}
                  style={{ backgroundColor: "tomato" }}
                  size={35}
                  icon={<FilterOutlined />}
                />
              </div>
            </>
          )}
          {currUserData?.roles?.id !== 3 && (
            <>
              <div className="d-none d-md-block">
                <Button
                  onClick={modalOpen}
                  type="primary"
                  icon={<CalendarOutlined />}
                >
                  Add Appointment
                </Button>
              </div>
              <div className="d-block d-md-none">
                <Avatar
                  onClick={modalOpen}
                  type="primary"
                  style={{ backgroundColor: "#293648" }}
                  icon={<CalendarOutlined />}
                />
              </div>
            </>
          )}
          <Dropdown
            menu={{
              items: menu,
            }}
            trigger={["click"]}
            placement="bottomLeft"
          >
            <div style={{ padding: "4px 15px" }} role="button">
              <Avatar
                size={35}
                style={{ backgroundColor: "#87d068" }}
                icon={<UserOutlined />}
              />
            </div>
          </Dropdown>
        </Space>
      </Header>
      <Drawer
        open={filterOpen}
        onClose={() => {
          setFilterOpen(false);
        }}
        placement="top"
        title="Filters"
        closeIcon={null}
      >
        <Space direction="vertical" className="w-100">
          <Branch width={"100%"} />
          <Doctor width={"100%"} />
        </Space>
      </Drawer>
    </React.Fragment>
  );
};

export default Topbar;
