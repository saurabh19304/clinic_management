import React, { useEffect, useState } from "react";
import {
  CalendarOutlined,
  FilterOutlined,
  LogoutOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  UserOutlined,
  IdcardOutlined,
  QuestionCircleOutlined

} from "@ant-design/icons";
import { Layout, Button, Avatar, Space, Drawer, Flex } from "antd";
import { useAuth } from "../../../../../context/auth-context";
import ABHALogo from "../../../../assest/abhalogos/ABHA_Logo.jpg"
import Branch from "./Branch";
import { Link, Navigate, useNavigate } from "react-router-dom";
import timeProvider from "../../../../utils/timeProvider";
import { useSubscriptionData } from "../../../../../context/subscription-data-context";
const { Header } = Layout;

const Topbar = ({ colorBgContainer, setCollapsed, collapsed, modalOpen, style }) => {
  const authValue = useAuth();
  const currUserData = authValue?.currUser;
  const {subscription, getSubscriptionRemainingDays, isSubscriptionActive} = useSubscriptionData();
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

  const calculateSubscriptionRemainingTime= () => {
    const remainingTime = getSubscriptionRemainingDays();
    if (remainingTime === 0) {
      return "Data not available";
    }
    return remainingTime > 0 ? `${remainingTime} days reamining` : `Expired! ${-remainingTime} days ago`;
  };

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
            {/* <a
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
            </a> */}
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
        width="350px"
        styles={{
          body:{
            backgroundColor: "white",
            padding: "0",
            height: "100%",
          },
          footer: {
            backgroundColor: "#F6FBFF",
            padding: "0",
          },
        }}
        footer={
          <div
            style={{
              width: "100%",
              padding: "8px 16px",
            }}
          >
            <div style={{ marginBottom: "16px" }}>
              <p style={{fontWeight: "bold", margin: 0}}>Our support hours:</p>
              <p style={{marginBottom: "8px"}}>09:30 AM - 06:30 PM IST, Monday - Friday</p>
            </div>
            <p style={{fontWeight: "bold", marginBottom: "8px"}}>Your connecting person</p>
            <div className="d-flex flex-column align-items-start justify-content-center" style={{ width: '100%', marginBottom: '16px' }}>
              <Flex
              justify="evenly"
              >
                <Avatar
                  size={64}
                  style={{ backgroundColor: "#B4DDFF", marginBottom: '12px' }}
                  icon={"R"}
                />
                <Flex className="flex-column" align="start" style={{ marginLeft: '12px' }}>
                  <div style={{ fontWeight: 500, fontSize: '16px' }}>Rakesh Nandre</div>
                  <div style={{ color: '#666', fontSize: '14px' }}>rakeshnandre433@gmail.com</div>
                  <div style={{ color: '#666', fontSize: '14px' }}>+91- 8806010415</div>
                </Flex>
              </Flex>
            </div>
            <div className="d-flex justify-content-between align-items-center">
              <Button
                variant="primary"
                type="primary"
                onClick={() => {}}
                style={{ width: "100%", borderRadius: "150px" }}
                icon={<QuestionCircleOutlined />}
              >
                Support
              </Button>
            </div>
          </div>
        }
      >
        <div 
          style={{
            width:"100%",
            background: "#F6FBFF", 
            marginBottom: "4px",
          }}
        >
          <div className="d-flex flex-column align-items-start justify-content-center" style={{ padding: '16px', width: '100%' }}>
            <Flex
            justify="evenly"
            >
              <Avatar
                size={48}
                style={{ backgroundColor: "#87d068", marginBottom: '12px' }}
                icon={authValue?.currUser?.name.slice(0,1) || <UserOutlined />}
              />
              <Flex className="flex-column" align="start" style={{ marginLeft: '12px' }}>
                <div style={{ fontWeight: 500, fontSize: '16px' }}>{authValue?.currUser?.name}</div>
                <div style={{ color: '#666', fontSize: '14px' }}>{authValue?.currUser?.email}</div>
              </Flex>
            </Flex>
            <ul
              style={{ 
                marginTop: '8px', 
                width: '100%', 
                display: 'flex', 
                justifyContent: 'space-between', 
                flexWrap: 'wrap',
                padding: '0 16px',
              }}
            >
              <li style={{ margin: 0, fontSize: '12px'}}>User ID: {currUserData?.id} </li>
              <li style={{ margin: 0, fontSize: '12px'}}>Clinic/Hospital ID: {currUserData?.current_branch?.id}</li>
              <li style={{ margin: 0, fontSize: '12px'}}>Clinic/Hospital Name: {currUserData?.current_branch?.establishment_name}</li>
            </ul>
          </div>
        </div>
        <div 
          style={{
            width:"100%",
            background: "#F6FBFF", 
            marginBottom: "4px",
          }}
        >
          <div 
            className="d-flex align-items-center justify-space-between"
            style={{ padding: '4px 0 4px 0', width: '100%'}}
          >
            <Button
              type="text"
              variant="text"
              block
              style={{ textAlign: 'left', display: 'flex', alignItems: 'center', color: '#01549A' }}
              onClick={() => {
                setProfileDrawerOpen(false);
                navigate('/my-account');
              }}
            >
              My Account
            </Button>
            <Button
              type="text"
              variant="text"
              block
              danger
              style={{ textAlign: 'left', display: 'flex', alignItems: 'center' }}
              onClick={() => {
                setProfileDrawerOpen(false);
                authValue?.logoutHandler();
              }}
              icon={<LogoutOutlined />}
            >
              
              Sign Out
            </Button>
          </div>
        </div>
        <div 
          style={{
            width:"100%",
            background: "#F6FBFF", 
            padding: "8px 16px",
            marginBottom: "4px",
          }}
        >
          <p className="m-0">You are currently in the <b>{(isSubscriptionActive()) ? subscription[subscription.length-1]?.plan_name : "Free Plan"}</b></p>
          {<p className="m-0">Remaining Time: <b>{calculateSubscriptionRemainingTime()}</b></p>}
          <p className="m-0">Server Timezone: <b>{timeProvider?.timezone}</b></p>
        </div>
        
      </Drawer>
    </React.Fragment>
  );
};

export default Topbar;
