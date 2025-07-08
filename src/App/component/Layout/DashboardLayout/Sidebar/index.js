import React, { useEffect, useState, useMemo } from "react";
import { Layout, Menu, Drawer, Space, Modal, Button } from "antd";
import { useLocation, useNavigate } from "react-router-dom";
import MyDesktop from "../../../UtilComponents/MyDesktop";
import MyMobile from "../../../UtilComponents/MyMobile";
import "./index.css";
import Logo from "../../../../assest/images/favIcon.png";
import { menu, settingsMenu } from "../DashbordMenu";
import { useAuth } from "../../../../../context/auth-context";
import { SettingOutlined } from "@ant-design/icons";
const { Sider } = Layout;

const Sidebar = ({ collapsed, setCollapsed, colorBgContainer }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const authData = useAuth();
  const [warningModal, setWarningModal] = useState(false);
  const [nextRoute, setNextRoute] = useState();
  const [defaultSelectedMenu, setDefaultSelectedMenu] = useState(["/"]);
  
  const currUserData = authData?.currUser;
  const role = currUserData?.roles?.id;
  const isConfigPage = location.pathname?.includes("config");
  const menuToShow = isConfigPage ? settingsMenu : menu;

  // Handle navigation with prescription warning
  const handleNavigation = (route) => {
    if (location.pathname === "/prescription") {
      setWarningModal(true);
      setNextRoute(route);
    } else {
      navigate(route);
    }
  };

  // Handle logo click navigation
  const handleLogoClick = () => {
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
  }, [menuToShow, role, location.pathname]);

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
  return (
    <React.Fragment>
      <MyDesktop>
        <Sider
          collapsible
          collapsed={collapsed}
          onCollapse={() => setCollapsed(!collapsed)}
          style={{
            background: "#ffffff",
            maxHeight: "98vh",
            overflowY: "scroll",
            overflowX: "hidden",
            borderRight: "1px solid #f0f0f0",
          }}
          className="th-hidden-scrollbar"
          zeroWidthTriggerStyle={{
            width: "78px",
            background: "#ffffff",
            border: "1px solid #f0f0f0",
            color: "#000000",
          }}
        >
          <div className="d-flex flex-column justify-content-between h-100">
            {/* Logo Section */}
            <div>
              <Space
                className="demo-logo-vertical p-2 py-3 text-center d-flex justify-content-center"
                align="end"
                style={{ 
                  letterSpacing: "1px", 
                  fontSize: "16px", 
                  gap: 2.2,
                  color: "#000000",
                  borderBottom: "1px solid #f0f0f0",
                  marginBottom: "8px"
                }}
              >
                <img  
                  style={{ cursor: "pointer" }}  
                  onClick={handleLogoClick}   
                  src={Logo} 
                  height={30} 
                  alt="Logo"
                />
                <span 
                  style={{ cursor: "pointer", fontWeight: "600" }} 
                  onClick={() => handleNavigation('/')}
                > 
                  {!collapsed && "ellDone"}  
                </span>
              </Space>

              {/* Main Menu */}
              <Menu
                theme="light"
                mode="inline"
                selectedKeys={defaultSelectedMenu}
                items={transformedMenuItems}
                style={{ 
                  background: "#ffffff",
                  border: "none"
                }}
              />
            </div>

            {/* Settings Section */}
            <div>
              {!isConfigPage && [4, 6, 7, 8]?.includes(role) && (
                <div 
                  className="d-flex gap-3 px-4 py-3 th-pointer"
                  style={{ 
                    borderTop: "1px solid #f0f0f0",
                    marginTop: "8px"
                  }}
                >
                  <div
                    onClick={handleSettingsClick}
                    className="p-auto m-auto d-flex align-items-center"
                    style={{ 
                      color: "#666666",
                      fontSize: "14px",
                      cursor: "pointer",
                      transition: "color 0.3s"
                    }}
                    onMouseEnter={(e) => e.target.style.color = "#1890ff"}
                    onMouseLeave={(e) => e.target.style.color = "#666666"}
                  >
                    <SettingOutlined className="th-16" />
                    {!collapsed && <span className="px-2">Settings</span>}
                  </div>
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
            background: "#ffffff", 
            padding: 0 
          }}
          placement="left"
          open={!collapsed}
          className="th-mobile-sidebar"
          onClose={() => setCollapsed(!collapsed)}
          closeIcon={null}
          contentWrapperStyle={{ width: "256px" }}
          title={
            <Space
              className="demo-logo-vertical p-2 text-center d-flex justify-content-center"
              align="end"
              style={{ 
                letterSpacing: "1px", 
                fontSize: "16px", 
                gap: 1,
                color: "#000000",
                fontWeight: "600"
              }}
            >
              <img src={Logo} height={30} alt="Logo" />
              {"ellDone"}
            </Space>
          }
        >
          <Menu
            theme="light"
            mode="inline"
            style={{ 
              background: "#ffffff",
              border: "none"
            }}
            items={transformedMenuItems}
            selectedKeys={defaultSelectedMenu}
          />
        </Drawer>
      </MyMobile>

      {/* Warning Modal */}
      <Modal
        title="Warning"
        open={warningModal}
        closable={null}
        footer={[
          <Button
            key="cancel"
            onClick={() => setWarningModal(false)}
            type="primary"
          >
            Cancel
          </Button>,
          <Button
            key="confirm"
            onClick={() => {
              navigate(nextRoute);
              setWarningModal(false);
            }}
            danger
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
