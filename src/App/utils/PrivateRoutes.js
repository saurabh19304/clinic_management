import React from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { Spin } from "antd";
import { useAuth } from "../../context/auth-context";

const PrivateRoutes = () => {
  const authValue = useAuth();
  const location = useLocation();
  if (!authValue?.authInitialized) {
    return (
      <div className="th-flex-center" style={{ minHeight: "100vh" }}>
        <Spin size="large" />
      </div>
    );
  }

  return authValue?.token && authValue?.currUser ? (
    <Outlet />
  ) : (
    <Navigate to="/login" state={{ from: location }} replace />
  );
};

export default PrivateRoutes;
