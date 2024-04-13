import React, { useEffect, useState } from "react";
import { Layout, Menu, Drawer, Space, Modal, Button, Progress } from "antd";
import { useLocation, useNavigate } from "react-router-dom";
import MyDesktop from "../../../UtilComponents/MyDesktop";
import MyMobile from "../../../UtilComponents/MyMobile";
import "./index.css";
import Logo from "../../../../assest/images/favIcon.png";
import { menu } from "../DashbordMenu";
import { useAuth } from "../../../../../context/auth-context";
import { SettingOutlined, DoubleRightOutlined, ProfileOutlined } from "@ant-design/icons";
const { Sider } = Layout;
const Sidebar = ({ collapsed, setCollapsed, colorBgContainer }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const authData = useAuth();
  const [warningModal, setWarningModal] = useState(false);
  const [nextRoute, setNextRoute] = useState();
  const currUserData = authData?.currUser;
  console.log("currUserData", currUserData);
  const [defaultSelectedMenu, setDefaultSelectedMenu] = useState("1");
  useEffect(() => {
    let pathname = window.location.pathname;
    let selectedMenu = menu?.filter((each) => each.route === pathname)[0];
    if (selectedMenu) {
      setDefaultSelectedMenu(selectedMenu?.key);
    } else {
      setDefaultSelectedMenu("-1");
    }
  }, [window.location.pathname]);

  let menus = [];

  let role = currUserData?.roles?.id;
  for (let i = 0; i < menu?.length; i++) {
    let obj = menu[i];
    let newChildren = [];
    if (menu[i]?.children && menu[i]?.children?.length > 0) {
      let children = menu[i]?.children;
      for (let j = 0; j < children?.length; j++) {
        children[j].onClick = () => {
          if (location.pathname === "/prescription") {
            setWarningModal(true);
            setNextRoute(children[j].route);
          } else {
            navigate(children[j].route);
          }
        };
        children[j].key = children[j].route;
        if (children[j].roles?.includes(role)) {
          newChildren.push(children[j]);
        }
      }
      obj.children = newChildren;
    } else if (menu[i]?.route) {
      menu[i].onClick = () => {
        if (location.pathname === "/prescription") {
          setWarningModal(true);
          setNextRoute(menu[i].route);
        } else {
          navigate(menu[i].route);
        }
      };
    }
    obj.key = menu[i]?.route;

    if (obj?.roles?.includes(role)) menus.push(obj);
  }
  return (
    <React.Fragment>
      <MyDesktop>
        <Sider
          collapsible
          collapsed={collapsed}
          onCollapse={() => {
            setCollapsed(!collapsed);
          }}
          style={{
            background: "#222C3C",
            maxHeight: "98vh",
            overflowY: "scroll",
            overflowX: "hidden",
          }}
          className="th-hidden-scrollbar"
          zeroWidthTriggerStyle={{
            width: "78px",
          }}
        >
          <div className="d-flex flex-column justify-content-between h-100">
            <div className="">
              <Space
                className="demo-logo-vertical p-2 py-3 text-center text-white d-flex justify-content-center"
                align="end"
                style={{ letterSpacing: "1px", fontSize: "16px", gap: 2.2 }}
              >
                <img src={Logo} height={30} />
                {!collapsed && "ellDone"}
              </Space>
              <Menu
                theme="dark"
                className=""
                style={{ background: "#222C3C" }}
                mode="inline"
                // selectedKeys={[defaultSelectedMenu]}
                items={menus}
              />
            </div>
            <div>
              <div>

              </div>
              <div className="d-flex bg-white gap-3 py-2 my-2 th-pointer border border-5 border-warning"
                onClick={() => {
                  navigate(`/profile`);
                }} >
                <div className="d-block text-center p-auto m-auto">
                  {!collapsed && <span className="px-2 text-black">Profile Completion Status</span>}
                  {!collapsed && <DoubleRightOutlined className="th-16" />}
                  {collapsed && <ProfileOutlined className="th-16" />}
                  <Progress percent={20} size="small" className="w-75 px-2" />
                </div>
              </div>

              <div className="d-flex gap-3 px-4 th-pointer">
                <div
                  onClick={() => {
                    if (location.pathname === "/prescription") {
                      setWarningModal(true);
                      setNextRoute(`/config`);
                    } else {
                      navigate(`/config`);
                    }
                  }}
                  className="p-auto m-auto"
                  style={{ color: "#C7CACE" }}
                >
                  <SettingOutlined className="th-16" />
                  {!collapsed && <span className="px-2">Settings</span>}
                </div>
              </div>
            </div>
          </div>
        </Sider>
      </MyDesktop>
      <MyMobile>
        <Drawer
          style={{ maxWidth: "256px", background: "#2a3649", padding: 0 }}
          placement="left"
          open={!collapsed}
          className="th-mobile-sidebar"
          onClose={() => {
            setCollapsed(!collapsed);
          }}
          closeIcon={null}
          contentWrapperStyle={{ width: "256px" }}
          title={
            <Space
              className="demo-logo-vertical p-2 text-center text-white d-flex justify-content-center"
              align="end"
              style={{ letterSpacing: "1px", fontSize: "16px", gap: 1 }}
            >
              <img src={Logo} height={30} />
              {"ellDone"}
            </Space>
          }
        >
          <Menu
            theme="dark"
            mode="inline"
            style={{ background: "#2a3649" }}
            items={menus}
          />
        </Drawer>
      </MyMobile>
      <Modal
        title="Warning"
        open={warningModal}
        closable={null}
        footer={[
          <Button
            onClick={() => {
              navigate(nextRoute);
              setWarningModal(false);
            }}
          >
            Sure
          </Button>,
          <Button
            onClick={() => {
              setWarningModal(false);
            }}
            type="primary"
          >
            Cancel
          </Button>,
        ]}
      >
        All changes will be lost! Are you sure?
      </Modal>
    </React.Fragment>
  );
};

export default Sidebar;
