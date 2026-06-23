import React from "react";
import { Button, Typography } from "antd";
import { ArrowRightOutlined, YoutubeFilled } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/auth-context";
import { useData } from "../../../context/data-context";
import WelcomeIllustration from "../../assest/images/image_1228.svg";
import "./index.css";

const WelcomeScreen = () => {
  const navigate = useNavigate();
  const authData = useAuth();
  const currUserData = authData?.currUser;
  const dataValue = useData();
  const storedData = dataValue?.dataState;
  const { selectedDoctorDetails } = storedData || {};

  const firstName =
    selectedDoctorDetails?.first_name ??
    currUserData?.first_name ??
    currUserData?.name?.split(" ")[0] ??
    "";

  const doctorName = [
    firstName,
    selectedDoctorDetails?.middle_name ?? currUserData?.middle_name,
    selectedDoctorDetails?.last_name ?? currUserData?.last_name,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="welcome-page-container">
      <div className="welcome-card">
        {/* Help link top-right of the card */}
        <div className="welcome-card-help">
          <a
            href="https://www.youtube.com/watch?v=MYh30HDc8uc"
            target="__blank"
          >
            <YoutubeFilled className="mx-1" style={{ color: "#FE0000" }} />
            Need Help?
          </a>
        </div>

        {/* Heading */}
        <div className="text-center mt-4">
          <h1 className="welcome-title">
            Welcome to Welldone, Dr {doctorName}
          </h1>
          <p className="welcome-subtext">
            Start by adding patients to the queue or searching for your patients
            on the left sidebar.
          </p>
        </div>

        {/* Illustration */}
        <div className="welcome-illustration-container">
          <img
            src={WelcomeIllustration}
            className="welcome-illustration"
            alt="Welcome Illustration"
            draggable={false}
            onContextMenu={(e) => e.preventDefault()}
          />
        </div>

        {/* CTA */}
        <Button
          type="primary"
          size="large"
          className="welcome-start-btn"
          onClick={() => navigate("/patient-profile/patients")}
        >
          Get Started <ArrowRightOutlined />
        </Button>
      </div>
    </div>
  );
};

export default WelcomeScreen;
