import React, { useEffect, useRef, useState } from "react";
import { Layout, theme } from "antd";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
// import Footer from "./Footer";
// import { CalendarOutlined } from "@ant-design/icons";
import AppointmentModal from "../../AppointmentModal";
import { useAuth } from "../../../../context/auth-context";
import { Outlet, useLocation } from "react-router-dom";
import EqueueModal from "./EqueueModal";
import { useData } from "../../../../context/data-context";
import MyDesktop from "../../UtilComponents/MyDesktop";
import MyMobile from "../../UtilComponents/MyMobile";
// import NotificationBell from "../../../UtilComponents/NotificationBell";

const { Content } = Layout;
const APPOINTMENT_MODAL_HISTORY_KEY = "appointmentModalOpen";

function ChatwootScript() {
  const location = useLocation();

  useEffect(() => {
    if (location.pathname === "/config") {
      const existingScript = document.getElementById("chatwoot-script");
      if (existingScript) {
        return;
      }
      const existingDiv = document.querySelector(".woot--bubble-holder");
      if (existingDiv) {
        existingDiv.style.visibility = "visible";
      }
      const script = document.createElement("script");
      script.id = "chatwoot-script";
      script.src = "https://app.chatwoot.com/packs/js/sdk.js";
      script.defer = true;
      script.async = true;

      script.onload = function () {
        window.chatwootSDK.run({
          websiteToken: "W6j2iQri2XxTdJYC8AvrYbc7",
          baseUrl: "https://app.chatwoot.com",
        });
      };

      document.body.appendChild(script);
    } else {
      const existingScript = document.getElementById("chatwoot-script");
      const existingDiv = document.querySelector(".woot--bubble-holder");
      const existingDiv1 = document.querySelector(".woot-widget-holder");

      if (existingScript) {
        existingScript.parentNode.removeChild(existingScript);
      }
      if (existingDiv) {
        existingDiv.style.visibility = "hidden";
      }
      if (existingDiv1) {
        // existingDiv1.parentNode.removeChild(existingDiv1);
      }
    }
  }, [location.pathname]);

  return null; // This component doesn't render anything to the DOM
}

const DashboardLayout = ({ children, visible }) => {
  const authData = useAuth();
  // const currUserData = authData?.currUser;
  const dataValue = useData();
  const storedData = dataValue?.dataState;
  const { openAppointmentModal } = storedData;
  const [collapsed, setCollapsed] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const modalOpenRef = useRef(false);
  const {
    token: { colorBgContainer },
  } = theme.useToken();

  const syncAppointmentModalState = (isOpen) => {
    setModalOpen(isOpen);
    dataValue.dispatch({
      type: "SET_STATE",
      payload: {
        key: "openAppointmentModal",
        value: isOpen,
      },
    });
  };

  const clearAppointmentModalHistoryState = () => {
    if (!window.history.state?.[APPOINTMENT_MODAL_HISTORY_KEY]) {
      return;
    }

    const nextState = { ...(window.history.state || {}) };
    delete nextState[APPOINTMENT_MODAL_HISTORY_KEY];
    window.history.replaceState(nextState, "", window.location.href);
  };

  const closeAppointmentModal = ({ historyMode = "back" } = {}) => {
    if (historyMode === "replace") {
      clearAppointmentModalHistoryState();
      syncAppointmentModalState(false);
      return;
    }

    if (historyMode === "back" && window.history.state?.[APPOINTMENT_MODAL_HISTORY_KEY]) {
      syncAppointmentModalState(false);
      window.history.back();
      return;
    }

    syncAppointmentModalState(false);
  };

  useEffect(() => {
    if (openAppointmentModal) {
      setModalOpen(openAppointmentModal);
    }
  }, [openAppointmentModal]);

  useEffect(() => {
    modalOpenRef.current = modalOpen;
  }, [modalOpen]);

  useEffect(() => {
    if (!modalOpen) {
      return;
    }

    if (window.history.state?.[APPOINTMENT_MODAL_HISTORY_KEY]) {
      return;
    }

    window.history.pushState(
      {
        ...(window.history.state || {}),
        [APPOINTMENT_MODAL_HISTORY_KEY]: true,
      },
      "",
      window.location.href
    );
  }, [modalOpen]);

  useEffect(() => {
    const handlePopState = () => {
      if (!modalOpenRef.current) {
        return;
      }

      syncAppointmentModalState(false);
    };

    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, []);

  return visible ? (
    <Layout style={{ height: "100vh" }}>
      <Sidebar
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        colorBgContainer={colorBgContainer}
      />
      <Layout>
        <MyDesktop>
          <Topbar
            style={{
              borderRadius: "28px 0px 0px 0px",
              marginTop: "5px",
            }}
            colorBgContainer={colorBgContainer}
            setCollapsed={setCollapsed}
            collapsed={collapsed}
            modalOpen={() => {
              syncAppointmentModalState(true);
            }}
          />
          <ChatwootScript />
          <Content
            style={{
              marginBottom: "5px",
              paddingLeft: 10,
              overflowY: "scroll",
              background: colorBgContainer,
              borderRadius:"0px 0px 0px 28px",
              overflow: "auto",
              height: "100%",
            }}
            className="th-hidden-scrollbar"
          >
            <Outlet />
          </Content>
        </MyDesktop>
        <MyMobile>
          <Topbar
            colorBgContainer={colorBgContainer}
            setCollapsed={setCollapsed}
            collapsed={collapsed}
            modalOpen={() => {
              syncAppointmentModalState(true);
            }}
          />
          <ChatwootScript />
          <Content
            style={{
              paddingLeft: 10,
              overflowY: "scroll",
              background: colorBgContainer,
              overflow: "auto",
              height: "100%",
            }}
            className="th-hidden-scrollbar"
          >
            <Outlet />
          </Content>
        </MyMobile>
        {/* <Footer /> */}
      </Layout>

      {modalOpen && (
        <AppointmentModal
          modalVisible={modalOpen}
          closeModal={closeAppointmentModal}
        />
      )}
      <EqueueModal />
    </Layout>
  ) : (
    <Outlet />
  );
};

export default DashboardLayout;
