

import React, { useEffect, useState } from "react";
import { CalendarOutlined, FilterOutlined, LogoutOutlined, UserOutlined, QuestionCircleOutlined, MenuOutlined } from "@ant-design/icons";
import { Layout, Button, Avatar, Space, Drawer, Flex } from "antd";
import { useAuth } from "../../../../../context/auth-context";
import Branch from "./Branch";

import { useNavigate, useLocation } from "react-router-dom";
import timeProvider from "../../../../utils/timeProvider";
import { useSubscriptionData } from "../../../../../context/subscription-data-context";
import NotificationBell from "../../../UtilComponents/NotificationBell";
import ABHALogo from "../../../../assest/abhalogos/abha_logo.svg";

const { Header } = Layout;

const Topbar = ({ colorBgContainer, setCollapsed, collapsed, modalOpen, style }) => {
  const authValue = useAuth();
  const currUserData = authValue?.currUser;
  const {subscription, getSubscriptionRemainingDays, isSubscriptionActive} = useSubscriptionData();
  const [filterOpen, setFilterOpen] = useState(false);
  const [profileDrawerOpen, setProfileDrawerOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const pathStr = (location?.pathname || window.location.pathname || "").toLowerCase();
  const searchStr = (location?.search || window.location.search || "").toLowerCase();
  const isVaccinationOrCaseStudy =
    pathStr.includes('/vaccination') ||
    pathStr.includes('/prescription') ||
    pathStr.includes('/patient-profile/details') ||
    searchStr.includes('vaccination');

  const calculateSubscriptionRemainingTime= () => {
    const remainingTime = getSubscriptionRemainingDays();
    if (remainingTime === 0) {
      return "Data not available";
    }
    return remainingTime > 0 ? `${remainingTime} days reamining` : `Expired! ${-remainingTime} days ago`;
  };

  return (
    <React.Fragment>
      <style>{`
        .add-appointment-btn:hover {
          background: linear-gradient(202.72deg, #005BB0 14.76%, #003F7A 103.57%, #005BB0 192.39%) !important;
          color: #FFFFFF !important;
        }
        .abha-link:hover span {
          color: #003366 !important;
        }
        .abha-link:hover img {
          opacity: 1 !important;
        }
      `}</style>
      <Header
        className="d-flex justify-content-between align-items-center px-3"
        style={{
          padding: '0 20px',
          height: "80px",
          lineHeight: "80px",
          background: colorBgContainer,
          ...style,
        }}
      >
        {/* Mobile Sidebar Toggle Button */}
        <div className="d-flex align-items-center">
          <div className="d-block d-md-none">
            <Button
              type="text"
              aria-label="Toggle Sidebar"
              icon={<MenuOutlined style={{ fontSize: "20px", color: "#1E293B" }} />}
              onClick={() => setCollapsed(!collapsed)}
              style={{
                width: "40px",
                height: "40px",
                padding: 0,
                borderRadius: "8px",
                border: "1px solid #E2E8F0",
                background: "#FFFFFF",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                boxShadow: "0 1px 2px rgba(0,0,0,0.05)",
              }}
            />
          </div>
        </div>

        <div className="d-flex align-items-center ms-auto" style={{ gap: "14px" }}>
          <NotificationBell />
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

            {!isVaccinationOrCaseStudy && currUserData?.roles?.id !== 3 && (
              <>
                <div className="d-none d-md-block">
                  <Button
                    className="add-appointment-btn"
                    onClick={modalOpen}
                    type="default"
                    icon={<CalendarOutlined style={{ color: '#FFFFFF' }} />}
                    style={{
                      width: "195px",
                      height: "40px",
                      padding: "8px 20px",
                      gap: "10px",
                      borderRadius: "10px",
                      background: "linear-gradient(202.72deg, #006CC7 14.76%, #004E90 103.57%, #006CC7 192.39%)",
                      fontFamily: "Roboto, sans-serif",
                      fontWeight: 500,
                      fontSize: "16px",
                      lineHeight: "100%",
                      letterSpacing: "-0.02em",
                      color: "#FFFFFF",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      border: "none",
                    }}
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
            {!isVaccinationOrCaseStudy && (
              <a
                className="abha-link"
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
                    objectFit: "contain",
                  }}
                  alt="ABHA Logo"
                  src={ABHALogo}
                />
                <span style={{
                  fontFamily: "Roboto, sans-serif",
                  fontWeight: 700,
                  fontSize: "16px",
                  lineHeight: "100%",
                  letterSpacing: "-0.02em",
                  color: "#1E293B",
                  display: window.innerWidth < 840 ? "none" : "inline",
                }}>Create ABHA</span>
              </a>
            )}
            <div role="button" onClick={() => setProfileDrawerOpen(true)}>
              {(() => {
                // Fixed colors array - each doctor gets consistent color based on their ID/name
                const colors = [
                  'linear-gradient(135deg, #60A5FA 0%, #3B82F6 100%)',  // Blue
                  'linear-gradient(135deg, #F472B6 0%, #EC4899 100%)', // Pink
                  'linear-gradient(135deg, #4ADE80 0%, #10B981 100%)',  // Green
                  'linear-gradient(135deg, #FBBF24 0%, #F59E0B 100%)',  // Orange
                  'linear-gradient(135deg, #A78BFA 0%, #8B5CF6 100%)', // Purple
                  'linear-gradient(135deg, #F87171 0%, #EF4444 100%)',  // Red
                  'linear-gradient(135deg, #22D3EE 0%, #06B6D4 100%)',  // Cyan
                ];
                
                // Use doctor ID or name for consistent color selection
                const identifier = currUserData?.id || currUserData?.doctor_id || currUserData?.user_id ||
                                  currUserData?.first_name || currUserData?.name || 'User';
                const name = currUserData?.first_name || currUserData?.name || 'User';
                const initials = name?.split(' ')?.filter(n => n?.length > 0)?.map(n => n[0])?.join('')?.slice(0, 2)?.toUpperCase() || 'U';
                
                // Generate consistent index from identifier
                const hash = identifier.toString().split('').reduce((acc, char) => {
                  return acc + char.charCodeAt(0);
                }, 0);
                const colorIndex = hash % colors.length;
                const bgGradient = colors[colorIndex];
                
                return (
                  <div style={{ 
                    width: "48px", 
                    height: "48px", 
                    borderRadius: "500px", 
                    background: bgGradient, 
                    display: "flex", 
                    alignItems: "center", 
                    justifyContent: "center",
                    flexShrink: 0,
                    padding: "10px",
                    boxSizing: "border-box"
                  }}>
                    <span style={{ 
                      fontFamily: "Roboto, sans-serif", 
                      fontWeight: 700, 
                      fontSize: "16px", 
                      lineHeight: "100%", 
                      letterSpacing: "-0.02em", 
                      color: "#FFFFFF",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center"
                    }}>
                      {initials}
                    </span>
                  </div>
                );
              })()}
            </div>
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
                // FIX: Added optional chaining before .slice()
                icon={authValue?.currUser?.name?.slice(0,1) || <UserOutlined />}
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
