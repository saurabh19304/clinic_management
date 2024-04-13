/** @format */

// eslint-disable-next-line
import React, { lazy, Suspense, useEffect, useState } from "react";
import "./assest/css/general.css";
import "./assest/css/style.scss";
import "./assest/css/antd/buttons.scss";
import "./assest/css/antd/inputs.scss";
import "./assest/css/antd/tables.scss";
import { Route, Routes, useLocation } from "react-router-dom";
import { CSSTransition, SwitchTransition } from "react-transition-group";
import PublicRoutes from "./utils/PublicRoutes";
import { Modal, Spin } from "antd";
import DashboardLayout from "./component/Layout/DashboardLayout";
import axios from "axios";
import { BASE_URL } from "./utils/apiConfig";
import PrivateRoutes from "./utils/PrivateRoutes";
import LoginPage from "./page/LoginPage";
import { useAuth } from "../context/auth-context";
import { useData } from "../context/data-context";
import ChangePasswordModal from "./component/Dashboard/ResetPassword";
import GlobalLoading from "./utils/GlobalLoading";

axios.defaults.baseURL = BASE_URL;
axios.defaults.headers.common["Authorization"] = localStorage["token"]
  ? `Bearer ${localStorage.getItem("token")}`
  : "";

const routes = [
  {
    path: "/",
    exact: true,
    Component: lazy(() => import("./page/Dashboard/newDashboard")),
    roles: [4],
  },
  {
    path: "/select-office",
    exact: true,
    Component: lazy(() => import("./page/SelectOffice")),
    roles: [4],
  },
  {
    path: "/my-account",
    exact: true,
    Component: lazy(() => import("./page/MyAccount")),
    roles: [4],
  },
  {
    path: "/dashboard",
    exact: true,
    Component: lazy(() => import("./page/Dashboard/newDashboard")),
    roles: [4],
  },
  {
    path: "/doctors",
    exact: true,
    Component: lazy(() => import("./page/Doctors")),
    roles: [4],
  },
  {
    path: "/equeue",
    exact: true,
    Component: lazy(() => import("./page/Equeue")),
    roles: [4],
  },
  {
    path: "/pause-equeue",
    exact: true,
    Component: lazy(() => import("./page/PauseEqueue")),
    roles: [4],
  },
  {
    path: "/patient-profile",
    exact: true,
    Component: lazy(() => import("./page/PatientProfile/newPatientProfile")),
    roles: [4],
  },
  {
    path: "/prescription",
    exact: true,
    Component: lazy(() => import("./page/PrescriptionModel")),
    roles: [4],
  },
  {
    path: "/prescription-history",
    exact: true,
    Component: lazy(() => import("./page/PrescriptionHistory")),
    roles: [4],
  },
  {
    path: "/billing",
    exact: true,
    Component: lazy(() => import("./page/Billing")),
    roles: [4],
  },
  {
    path: "/payment-status",
    exact: true,
    Component: lazy(() => import("./page/PaymentStatus")),
    roles: [4],
  },
  {
    path: "/drug-list",
    exact: true,
    Component: lazy(() => import("./page/DrugList")),
    roles: [1],
  },
  {
    path: "/requested-drug",
    exact: true,
    Component: lazy(() => import("./page/RequestedDrug")),
    roles: [1],
  },
  {
    path: "/admin-dashboard",
    exact: true,
    Component: lazy(() => import("./page/AdminDashboard")),
    roles: [1],
  },
  {
    path: "/config",
    exact: true,
    Component: lazy(() => import("./page/Config")),
    roles: [1, 4],
  },
  {
    path: "/pay-out",
    exact: true,
    Component: lazy(() => import("./page/PayOut")),
    roles: [1, 4],
  },
  {
    path: "/tv",
    exact: true,
    Component: lazy(() => import("./page/EqueueOnTv")),
    roles: [1, 4],
  },
  {
    path: "/accomplishment",
    exact: true,
    Component: lazy(() => import("./page/Profile/Accomplishment")),
    roles: [1, 4],
  },
  {
    path: "/achievement",
    exact: true,
    Component: lazy(() => import("./page/Profile/Achievements")),
    roles: [1, 4],
  },
  {
    path: "/biography",
    exact: true,
    Component: lazy(() => import("./page/Profile/Biography")),
    roles: [1, 4],
  },
  {
    path: "/display_profile",
    exact: true,
    Component: lazy(() => import("./page/Profile/DisplayProfile")),
    roles: [1, 4],
  },
  {
    path: "/experience",
    exact: true,
    Component: lazy(() => import("./page/Profile/Experience")),
    roles: [1, 4],
  },
  {
    path: "/membership",
    exact: true,
    Component: lazy(() => import("./page/Profile/Membership")),
    roles: [1, 4],
  },
  {
    path: "/profile_documents",
    exact: true,
    Component: lazy(() => import("./page/Profile/ProfileDocuments")),
    roles: [1, 4],
  },
  {
    path: "/qualification",
    exact: true,
    Component: lazy(() => import("./page/Profile/Qualification")),
    roles: [1, 4],
  },
  {
    path: "/rmp_authorization",
    exact: true,
    Component: lazy(() => import("./page/Profile/RMPAuthorization")),
    roles: [1, 4],
  },
  {
    path: "/profile",
    exact: true,
    Component: lazy(() => import("./page/Profile")),
    roles: [1, 4],
  },
];

function App() {
  const location = useLocation();

  const authData = useAuth();
  const dataValue = useData();

  const currUserData = authData?.currUser;

  const [displayLocation, setDisplayLocation] = useState(location);
  const [transitionStage, setTransistionStage] = useState("fadeIn");
  const { globalLoading } = dataValue?.dataState;
  useEffect(() => {
    if (dataValue?.dataState?.selectedDoctor) {
      fetchMasterSetting({ doctor: dataValue?.dataState?.selectedDoctor });
    }
  }, [dataValue?.dataState?.selectedDoctor]);

  const fetchMasterSetting = (params = {}) => {
    axios
      .get("/apiV1/master-settings/", { params: { ...params } })
      .then((response) => {
        console.log(response?.data[0], "doc setting");
        if (response?.data?.length > 0) {
          dataValue.dispatch({
            type: "SET_STATE",
            payload: {
              key: "prescriptionLayout",
              value: response?.data[0]?.hide_header_footer,
            },
          });
          dataValue.dispatch({
            type: "SET_STATE",
            payload: {
              key: "pageSize",
              value: response?.data[0]?.page_size_type,
            },
          });
          dataValue.dispatch({
            type: "SET_STATE",
            payload: {
              key: "prescriptionFormat",
              value: response?.data[0]?.presciption_formate,
            },
          });
          dataValue.dispatch({
            type: "SET_STATE",
            payload: {
              key: "layoutTopMargin",
              value: response?.data[0]?.top_margin,
            },
          });
          dataValue.dispatch({
            type: "SET_STATE",
            payload: {
              key: "layoutlogo",
              value: response?.data[0]?.logo,
            },
          });
        }
      })
      .catch((err) => console.log(err, "err of master setting"));
  };

  useEffect(() => {
    if (location !== displayLocation) setTransistionStage("fadeOut");
  }, [location, displayLocation]);
  let dashboardLinks = routes
    ?.filter(
      (each) =>
        !each?.path.includes(["/tv"]) && !each.path.includes("/select-office")
    )
    ?.map((each) => each?.path);
  return (
    <React.Fragment>
      <DashboardLayout
        visible={dashboardLinks?.includes(window.location.pathname)}
      >
        <div>
          <Routes>
            <Route element={<PublicRoutes />}>
              <Route exact path="login" element={<LoginPage />} />
              {/* <Route exact path="register" element={<RegisterPage />} /> */}
            </Route>
            <Route element={<PrivateRoutes />}>
              {routes?.map(({ path, Component, exact, roles }, index) => {
                return (
                  <Route
                    path={path}
                    key={path}
                    exact={exact}
                    element={
                      <Suspense fallback={<Spin />}>
                        {roles?.includes(Number(currUserData?.roles?.id)) && (
                          <Component />
                        )}
                      </Suspense>
                    }
                  />
                );
              })}
            </Route>
          </Routes>
        </div>
      </DashboardLayout>
      {/* ...........Cange Password Modal................ */}

      <ChangePasswordModal
        openchangePasswordModal={authData?.changePassword}
        setOpenChangePasswordModal={authData?.changePasswordHandler}
      />
      <GlobalLoading loading={globalLoading} />
    </React.Fragment>
  );
}

export default App;
