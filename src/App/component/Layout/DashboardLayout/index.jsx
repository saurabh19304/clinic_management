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

const PRESCRIPTION_PATH = "/prescription";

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
  const location = useLocation();
  const authData = useAuth();
  // const currUserData = authData?.currUser;
  const dataValue = useData();
  const storedData = dataValue?.dataState;
  const { openAppointmentModal, prescriptionPreviewActive } = storedData ?? {};
  const isPrescriptionPreview =
    visible &&
    location.pathname === PRESCRIPTION_PATH &&
    Boolean(prescriptionPreviewActive);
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

  useEffect(() => {
    if (!visible || !isPrescriptionPreview) {
      return;
    }
    const html = document.documentElement;
    const body = document.body;
    const prevHtmlOverflow = html.style.overflow;
    const prevBodyOverflow = body.style.overflow;
    html.style.overflow = "hidden";
    body.style.overflow = "hidden";
    return () => {
      html.style.overflow = prevHtmlOverflow;
      body.style.overflow = prevBodyOverflow;
    };
  }, [visible, isPrescriptionPreview]);

  const shellLayoutStyle = isPrescriptionPreview
    ? { height: "100vh", overflow: "hidden", display: "flex", flexDirection: "column" }
    : { height: "100vh" };

  const innerLayoutStyle = isPrescriptionPreview
    ? {
      flex: 1,
      minHeight: 0,
      display: "flex",
      flexDirection: "column",
      overflow: "hidden",
    }
    : {
      background: "#ffffff", // Ensures the corner cut-out shows white to match Topbar/Sidebar
    };

  const contentStyle = {
    paddingLeft: 0,
    paddingRight: isPrescriptionPreview ? 0 : undefined,
    background: isPrescriptionPreview ? colorBgContainer : "#f5f7fe", // Matches the layout's light blue
    borderTopLeftRadius: isPrescriptionPreview ? 0 : "24px", // Perfect structural curve
    borderTop: isPrescriptionPreview ? "none" : "1px solid #f0f0f0", // Follows the curve
    borderLeft: isPrescriptionPreview ? "none" : "1px solid #f0f0f0", // Matches sidebar border
    height: "100%",
    ...(isPrescriptionPreview
      ? {
        flex: 1,
        minHeight: 0,
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
      }
      : {
        overflowY: "scroll",
        overflow: "auto",
      }),
  };

  return visible ? (
    <Layout style={shellLayoutStyle}>
      {!isPrescriptionPreview && (
        <Sidebar
          collapsed={collapsed}
          setCollapsed={setCollapsed}
          colorBgContainer={colorBgContainer}
        />
      )}
      <Layout style={{ ...innerLayoutStyle, position: "relative" }}>
        <MyDesktop>
          <Topbar
            style={{ borderBottom: "none" }} // Remove Topbar's sharp border so it blends perfectly
            colorBgContainer={colorBgContainer}
            setCollapsed={setCollapsed}
            collapsed={collapsed}
            modalOpen={() => {
              syncAppointmentModalState(true);
            }}
          />
          <ChatwootScript />

          <Content
            style={contentStyle}
            className={
              isPrescriptionPreview
                ? "th-prescription-preview-layout-content"
                : "th-hidden-scrollbar"
            }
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
            style={contentStyle}
            className={
              isPrescriptionPreview
                ? "th-prescription-preview-layout-content"
                : "th-hidden-scrollbar"
            }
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
