import React, { useEffect, useState, useMemo, useRef, useCallback } from "react";
import { Layout, Menu, Drawer, Space, Modal, Button } from "antd";
import { useLocation, useNavigate } from "react-router-dom";
import MyDesktop from "../../../UtilComponents/MyDesktop";
import MyMobile from "../../../UtilComponents/MyMobile";
import "./index.css";
import Logo from "../../../../assest/images/favIcon.png";
import { menu, settingsMenu } from "../DashbordMenu";
import { useAuth } from "../../../../../context/auth-context";
import { MenuFoldOutlined, MenuUnfoldOutlined, CloseOutlined } from "@ant-design/icons";
import { Icon } from "@iconify/react";
import { useData } from "../../../../../context/data-context";
const { Sider } = Layout;

const Sidebar = ({ collapsed, setCollapsed, colorBgContainer }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const authData = useAuth();
  const [warningModal, setWarningModal] = useState(false);
  const [nextRoute, setNextRoute] = useState();
  const nextRouteRef = useRef(null);
  const [defaultSelectedMenu, setDefaultSelectedMenu] = useState(["/"]);

  const currUserData = authData?.currUser;
  const role = currUserData?.roles?.id;
  // BasicDetails sub-pages are routed at top-level (not under /config/) but
  // should still show the settings sidebar nav.
  const BASIC_DETAIL_ROUTES = [
    '/location', '/timings', '/pricing', '/clinic-premises',
    '/linked-ids-hmis', '/e-sign-submission-certificate',
    '/pan-gst-details', '/bank-details',
  ];
  const isConfigPage = location.pathname?.includes("config")
    || BASIC_DETAIL_ROUTES.some(r => location.pathname === r || location.pathname?.startsWith(r + '/'));
  const menuToShow = isConfigPage ? settingsMenu : menu;

  const dataValue = useData();
  const { prescriptionHasUnsavedChanges } = dataValue?.dataState ?? {};
  const hasPushedDummyRef = useRef(false);
  const isNavigatingRef = useRef(false);

  // Block back navigation for prescription page
  useEffect(() => {
    if (location.pathname !== "/prescription") {
      hasPushedDummyRef.current = false;
      return;
    }

    if (!prescriptionHasUnsavedChanges) {
      if (hasPushedDummyRef.current) {
        hasPushedDummyRef.current = false;
        window.history.back();
      }
      return;
    }

    const handlePopState = (e) => {
      if (isNavigatingRef.current) return;
      e.preventDefault();
      setWarningModal(true);
      nextRouteRef.current = "BACK";
      
      // Push state again so we stay on this page while showing the modal
      window.history.pushState(null, "", window.location.href);
      hasPushedDummyRef.current = true;
    };

    if (!hasPushedDummyRef.current) {
      window.history.pushState(null, "", window.location.href);
      hasPushedDummyRef.current = true;
    }
    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, [location.pathname, prescriptionHasUnsavedChanges]);

  // Handle navigation with prescription warning
  // Memoize handleNavigation so useMemo closures always reference the latest version
  const handleNavigation = useCallback((route) => {
    if (window.innerWidth <= 768) {
      setCollapsed(true);
    }
    if (location.pathname === "/prescription" && prescriptionHasUnsavedChanges) {
      setWarningModal(true);
      setNextRoute(route);
      nextRouteRef.current = route;
    } else {
      navigate(route);
    }
  }, [location.pathname, navigate, prescriptionHasUnsavedChanges, setCollapsed]);

  // Handle logo click navigation
  const handleLogoClick = () => {
    if (window.innerWidth <= 768) {
      setCollapsed(true);
    }
    if (role === 6) {
      handleNavigation('/pause-equeue');
    } else {
      handleNavigation('/');
    }
  };

  // Transform menu items for Ant Design Menu component
  const transformedMenuItems = useMemo(() => {
    const transformMenuItem = (item) => {
      // Check if user has permission for this menu item
      if (!item.roles?.includes(role)) {
        return null;
      }

      const menuItem = {
        key: item.key.toString(),
        icon: item.icon,
        label: item.label,
        className: item.className,
      };

      // Handle menu items with children (submenus)
      if (item.children && item.children.length > 0) {
        const validChildren = item.children
          .filter(child => child.roles?.includes(role))
          .map(child => ({
            key: child.key.toString(),
            icon: child.icon,
            label: child.label,
            onClick: () => handleNavigation(child.route),
          }));

        if (validChildren.length > 0) {
          menuItem.children = validChildren;
        }
      } else if (item.route) {
        // Handle menu items with direct routes
        menuItem.onClick = () => handleNavigation(item.route);
      }

      return menuItem;
    };

    return menuToShow
      .map(transformMenuItem)
      .filter(Boolean); // Remove null items
  }, [menuToShow, role, location.pathname, handleNavigation]);

  // Find selected menu keys based on current pathname
  const findSelectedMenuKeys = (pathname) => {
    for (const item of menuToShow) {
      if (item.children && item.children.length > 0) {
        const selectedChild = item.children.find(child => child.route === pathname);
        if (selectedChild) {
          return {
            selectedKeys: [selectedChild.key.toString()],
            openKeys: [item.key.toString()]
          };
        }
      } else if (item.route === pathname) {
        return {
          selectedKeys: [item.key.toString()],
          openKeys: []
        };
      }
    }
    return {
      selectedKeys: [],
      openKeys: []
    };
  };

  useEffect(() => {
    const { selectedKeys } = findSelectedMenuKeys(location.pathname);
    setDefaultSelectedMenu(selectedKeys);
  }, [location.pathname, menuToShow]);

  // Handle settings navigation
  const handleSettingsClick = () => {
    const settingsRoute = role === 8 ? '/config/office-profile' : '/config/doctor-profile';
    handleNavigation(settingsRoute);
  };

  const brandLabel = "Well-done Health";

  return (
    <React.Fragment>
      <MyDesktop>
        <Sider
          collapsible
          collapsed={collapsed}
          onCollapse={() => setCollapsed(!collapsed)}
          style={{
            background: "rgb(255, 255, 255)",
            height: "100vh",
            overflowY: "scroll",
            overflowX: "hidden",
            borderRadius: 0,
          }}
          className="th-hidden-scrollbar"
          zeroWidthTriggerStyle={{
            width: "78px",
            background: "rgb(255, 255, 255)",
            color: "#000000",
          }}
          trigger={null}
        >
          <div className="d-flex flex-column justify-content-between h-100">
            {/* Logo + Toggle + Menu Section */}
            <div>
              {/* Logo Row */}
              <div
                className="d-flex align-items-center"
                style={{
                  padding: collapsed ? '16px 8px' : '16px 16px',
                  justifyContent: 'center',
                  gap: '8px',
                }}
              >
                <img
                  style={{ display: 'block', flexShrink: 0, cursor: 'pointer' }}
                  onClick={handleLogoClick}
                  src={Logo}
                  height={32}
                  alt="Logo"
                />
                {!collapsed && (
                  <span
                    style={{ fontWeight: '600', fontSize: '16px', lineHeight: 1.2, whiteSpace: 'nowrap', letterSpacing: '1px', cursor: 'pointer' }}
                    onClick={() => handleNavigation('/')}
                  >
                    {brandLabel}
                  </span>
                )}
              </div>

              {/* Collapse/Expand Toggle Button - between logo and menu */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'center',
                  padding: '4px 8px 8px',
                  marginBottom: '4px',
                }}
              >
                <Button
                  type="text"
                  icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
                  onClick={() => setCollapsed(!collapsed)}
                  style={{
                    fontSize: '16px',
                    width: collapsed ? 40 : '100%',
                    height: 36,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: '8px',
                    color: '#64748B',
                    transition: 'all 0.2s',
                  }}
                />
              </div>

              {/* Main Menu */}
              <Menu
                theme="light"
                mode="inline"
                selectedKeys={defaultSelectedMenu}
                items={transformedMenuItems}
                style={{
                  background: "rgb(255, 255, 255)",
                  border: "none"
                }}
              />
            </div>

            {/* Settings Section */}
            <div style={{ padding: "8px 12px", borderTop: "1px solid #f0f0f0" }}>
              {!isConfigPage && [4, 6, 7, 8]?.includes(role) && (
                <div
                  onClick={handleSettingsClick}
                  className="sidebar-settings-btn"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    padding: collapsed ? "10px 0" : "10px 16px",
                    justifyContent: collapsed ? "center" : "flex-start",
                    borderRadius: "8px",
                    cursor: "pointer",
                    transition: "all 0.2s ease-in-out",
                    color: "#64748B",
                    fontSize: "14px",
                    fontWeight: "500",
                    fontFamily: "Roboto, sans-serif"
                  }}
                >
                  <Icon 
                    icon="ph:gear" 
                    width={20} 
                    height={20} 
                    style={{ 
                      color: "inherit",
                      transition: "color 0.2s ease" 
                    }} 
                  />
                  {!collapsed && <span style={{ marginLeft: "12px" }}>Settings</span>}
                </div>
              )}
            </div>
          </div>
        </Sider>
      </MyDesktop>
      <MyMobile>
        <Drawer
          style={{
            maxWidth: "256px",
            background: "rgb(255, 255, 255)",
            padding: 0
          }}
          placement="left"
          open={!collapsed}
          className="th-mobile-sidebar"
          onClose={() => setCollapsed(true)}
          closeIcon={<CloseOutlined style={{ fontSize: "16px", color: "#64748B" }} />}
          styles={{ wrapper: { width: "256px" } }}
          title={
            <Space
              className="demo-logo-vertical p-2 text-center d-flex justify-content-center"
              align="center"
              style={{
                letterSpacing: "1px",
                fontSize: "16px",
                gap: 8,
                color: "#000000",
                fontWeight: "600",
                minHeight: "48px",
                cursor: "pointer",
              }}
              onClick={handleLogoClick}
            >
              <img src={Logo} height={32} alt="Logo" style={{ display: "block" }} />
              {brandLabel}
            </Space>
          }
        >
          <div className="d-flex flex-column justify-content-between h-100">
            <Menu
              theme="light"
              mode="inline"
              style={{
                background: "rgb(255, 255, 255)",
                border: "none"
              }}
              items={transformedMenuItems}
              selectedKeys={defaultSelectedMenu}
            />
            {!isConfigPage && [4, 6, 7, 8]?.includes(role) && (
              <div style={{ padding: "8px 12px", borderTop: "1px solid #f0f0f0" }}>
                <div
                  onClick={handleSettingsClick}
                  className="sidebar-settings-btn"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    padding: "10px 16px",
                    borderRadius: "8px",
                    cursor: "pointer",
                    transition: "all 0.2s ease-in-out",
                    color: "#64748B",
                    fontSize: "14px",
                    fontWeight: "500",
                    fontFamily: "Roboto, sans-serif"
                  }}
                >
                  <Icon 
                    icon="ph:gear" 
                    width={20} 
                    height={20} 
                    style={{ 
                      color: "inherit",
                      transition: "color 0.2s ease" 
                    }} 
                  />
                  <span style={{ marginLeft: "12px" }}>Settings</span>
                </div>
              </div>
            )}
          </div>
        </Drawer>
      </MyMobile>

      {/* Warning Modal */}
      <Modal
        title="Warning"
        open={warningModal}
        onCancel={() => setWarningModal(false)}
        footer={[
          <Button
            key="cancel"
            onClick={() => setWarningModal(false)}
            onMouseDown={(e) => e.preventDefault()}
          >
            Cancel
          </Button>,
          <Button
            key="confirm"
            type="primary"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              const targetRoute = nextRouteRef.current;
              setWarningModal(false);
              // Set flag to bypass beforeunload warnings when the user explicitly confirms
              window.__bypassBeforeUnload = true;
              isNavigatingRef.current = true;
              
              if (targetRoute === "BACK") {
                // If they clicked the browser back button, we go back 2 steps 
                // because we pushed a dummy state to trap them.
                hasPushedDummyRef.current = false;
                window.history.go(-2);
              } else {
                // Use React Router's navigate for a smooth SPA transition.
                // We use replace: true to overwrite the dummy state so history is clean.
                hasPushedDummyRef.current = false;
                navigate(targetRoute, { replace: true });
              }
            }}
          >
            Sure
          </Button>,
        ]}
      >
        All changes will be lost! Are you sure?
      </Modal>
    </React.Fragment>
  );
};

export default Sidebar;
