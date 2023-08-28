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
import { Spin } from "antd";
import DashboardLayout from "./component/Layout/DashboardLayout";
import axios from "axios";
import { BASE_URL } from "./utils/apiConfig";
import PrivateRoutes from "./utils/PrivateRoutes";
import LoginPage from "./page/LoginPage";

axios.defaults.baseURL = BASE_URL;
axios.defaults.headers.common["Authorization"] = localStorage["token"]
  ? `Bearer ${localStorage.getItem("token")}`
  : "";

const routes = [
  {
    path: "/",
    exact: true,
    Component: lazy(() => import("./page/Dashboard")),
  },
  {
    path: "/dashboard",
    exact: true,
    Component: lazy(() => import("./page/Dashboard")),
  },
  {
    path: "/doctors",
    exact: true,
    Component: lazy(() => import("./page/Doctors")),
  },
  {
    path: "/pause-equeue",
    exact: true,
    Component: lazy(() => import("./page/PauseEqueue")),
  },
  {
    path: "/web-scrape",
    exact: true,
    Component: lazy(() => import("./page/WebScrape")),
  },
];

function App() {
  const location = useLocation();

  const [displayLocation, setDisplayLocation] = useState(location);
  const [transitionStage, setTransistionStage] = useState("fadeIn");

  useEffect(() => {
    if (location !== displayLocation) setTransistionStage("fadeOut");
  }, [location, displayLocation]);
  let dashboardLinks = routes?.map((each) => each?.path);
  return (
    <React.Fragment>
      {/* <Router basename="/"> */}
      <DashboardLayout
        visible={dashboardLinks?.includes(window.location.pathname)}
      >
        <div
        // key={location.pathname}
        // className={`${transitionStage}`}
        // onAnimationEnd={() => {
        //   if (transitionStage === "fadeOut") {
        //     setTransistionStage("fadeIn");
        //     setDisplayLocation(location);
        //   }
        // }}
        // timeout={300}
        >
          <Routes
          //  location={displayLocation}
          >
            <Route element={<PublicRoutes />}>
              <Route exact path="login" element={<LoginPage />} />
              {/* <Route exact path="register" element={<RegisterPage />} /> */}
            </Route>
            <Route element={<PrivateRoutes />}>
              {routes.map(({ path, Component, exact }, index) => (
                <Route
                  path={path}
                  key={path}
                  exact={exact}
                  element={
                    <Suspense fallback={<Spin />}>
                      <Component />
                    </Suspense>
                  }
                />
              ))}
            </Route>
          </Routes>
        </div>
      </DashboardLayout>
    </React.Fragment>
  );
}

export default App;
