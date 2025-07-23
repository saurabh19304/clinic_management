import React, { useEffect, useState } from "react";
import {
  CalendarOutlined,
  FilterOutlined,
  LogoutOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  UserOutlined,
  IdcardOutlined

} from "@ant-design/icons";
import { Layout, Button, Avatar, Dropdown, Space, Drawer } from "antd";
import { useAuth } from "../../../../../context/auth-context";
import { useData } from "../../../../../context/data-context";
import ABHALogo from "../../../../assest/abhalogos/ABHA_Logo.jpg"
import Branch from "./Branch";
import { Link, Navigate, useNavigate } from "react-router-dom";
import timeProvider from "../../../../utils/timeProvider";
const { Header } = Layout;

const Topbar = ({ colorBgContainer, setCollapsed, collapsed, modalOpen, style }) => {
  const authValue = useAuth();
  const currUserData = authValue?.currUser;
  const [filterOpen, setFilterOpen] = useState(false);
  const [profileDrawerOpen, setProfileDrawerOpen] = useState(false);
  const [currentTime, setCurrentTime] = useState(timeProvider.now().toDate());
  const navigate = useNavigate();
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(timeProvider.now().toDate());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const formatTime = (date) => {
    const hours = date.getHours() % 12 || 12;
    const minutes = date.getMinutes().toString().padStart(2, "0");
    const seconds = date.getSeconds().toString().padStart(2, "0");
    const ampm = date.getHours() >= 12 ? "PM" : "AM";

    const day = date.getDate();
    const monthNames = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];
    const month = monthNames[date.getMonth()];
    const year = date.getFullYear();

    const dayWithSuffix =
      day +
      (["th", "st", "nd", "rd"][
        day % 10 > 3 || Math.floor((day % 100) / 10) === 1 ? 0 : day % 10
      ] || "th");
    // Date: ${dayWithSuffix} ${month} ${year} - Time:
    return `${hours}:${minutes}:${seconds} ${ampm}`;
  };

  const menu = [
    {
      key: 1,
      label: (
        <div>
          <div className="th-fw-500">{authValue?.currUser?.name}</div>
          <div className="th-12">{authValue?.currUser?.email}</div>
        </div>
      ),
    },
    {
      key: 2,
      label: (
        <div className="d-flex justify-content-between th-12">
          <Link to={`/my-account`} className="th-primary">
            My Account
          </Link>
          <div onClick={authValue?.logoutHandler} className="text-danger">
            <LogoutOutlined /> Sign Out
          </div>
        </div>
      ),
    },
  ];

  return (
    <React.Fragment>
      <Header
        className="d-flex justify-content-between align-items-center px-3"
        style={{
          padding: 0,
          background: colorBgContainer,
          ...style,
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
        <div className="d-flex align-items-center">
          <div
            className="th-12"
            style={{ marginRight: "16px", fontWeight: 500 }}
          >
            <div>
              <b style={{ display: window.innerWidth < 400 ? "none" : "inline", }} >{formatTime(currentTime)}</b>
            </div>
          </div>
          <Space>
            {currUserData?.roles?.id !== 1 && (
              <>
                <div className="d-none d-md-block">
                  <Branch width={180} />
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

            <a
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                textDecoration: "none",
                color: "#003366",
                fontWeight: "bold",
                fontSize: "14px",
              }}
              onClick={(e) => {
                e.preventDefault();
                navigate("/abha");
              }}
              href="/abha"
            >
              <img
                style={{
                  width: "42px",
                  height: "42px",
                  cursor: "pointer",
                }}
                alt="ABHA Logo"
                src={ABHALogo}
              />
              <span style={{
                fontSize: "16px",
                color: "#003366",
                display: window.innerWidth < 840 ? "none" : "inline",
              }}>Create ABHA</span>
            </a>
            <div style={{ padding: "4px 15px" }} role="button" onClick={() => setProfileDrawerOpen(true)}>
              <Avatar
                size={35}
                style={{ backgroundColor: "#87d068" }}
                icon={<UserOutlined />}
              />
            </div>
          </Space>
        </div>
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
        </Space>
      </Drawer>
      <Drawer
        open={profileDrawerOpen}
        onClose={() => {
          setProfileDrawerOpen(false);
        }}
        placement="right"
        title="Profile"
        width={300}
      >
        <div style={{ padding: '16px 0' }}>
          <div style={{ marginBottom: '24px', textAlign: 'center' }}>
            <Avatar
              size={64}
              style={{ backgroundColor: "#87d068", marginBottom: '12px' }}
              icon={<UserOutlined />}
            />
            <div style={{ fontWeight: 500, fontSize: '16px' }}>{authValue?.currUser?.name}</div>
            <div style={{ color: '#666', fontSize: '14px' }}>{authValue?.currUser?.email}</div>
          </div>
          
          <div style={{ marginBottom: '16px' }}>
            <Button
              type="text"
              block
              style={{ textAlign: 'left', height: '48px', display: 'flex', alignItems: 'center' }}
              onClick={() => {
                setProfileDrawerOpen(false);
                navigate('/my-account');
              }}
            >
              <UserOutlined style={{ marginRight: '12px' }} />
              My Account
            </Button>
          </div>
          
          <div>
            <Button
              type="text"
              block
              danger
              style={{ textAlign: 'left', height: '48px', display: 'flex', alignItems: 'center' }}
              onClick={() => {
                setProfileDrawerOpen(false);
                authValue?.logoutHandler();
              }}
            >
              <LogoutOutlined style={{ marginRight: '12px' }} />
              Sign Out
            </Button>
          </div>
        </div>
      </Drawer>
    </React.Fragment>
  );
};

export default Topbar;
