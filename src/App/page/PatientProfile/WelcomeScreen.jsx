import React from "react";
import { Button, Typography } from "antd";
import { ArrowRightOutlined, YoutubeFilled } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/auth-context";
import { useData } from "../../../context/data-context";
import EqueueVector from "../../assest/images/queue_vector.png";

const WelcomeScreen = () => {
  const navigate = useNavigate();
  const authData = useAuth();
  const currUserData = authData?.currUser;
  const dataValue = useData();
  const storedData = dataValue?.dataState;
  const { selectedDoctorDetails } = storedData || {};

  const firstName = selectedDoctorDetails?.first_name 
    ?? currUserData?.first_name 
    ?? currUserData?.name?.split(' ')[0] 
    ?? "";

  const doctorName = [
    firstName,
    selectedDoctorDetails?.middle_name ?? currUserData?.middle_name,
    selectedDoctorDetails?.last_name ?? currUserData?.last_name,
  ].filter(Boolean).join(" ");

  return (
    <div className="w-100 d-flex flex-column align-items-center justify-content-center" style={{ minHeight: 'calc(100vh - 100px)', backgroundColor: '#ffffff' }}>
      <div className="w-100 d-flex justify-content-end pr-3 pt-3 position-absolute" style={{ top: 0 }}>
        <a
          href="https://www.youtube.com/watch?v=MYh30HDc8uc"
          target="__blank"
          className=""
        >
          <YoutubeFilled className="mx-1" style={{ color: "#FE0000" }} />
          Need Help?
        </a>
      </div>

      <div className="text-center mt-4">
        <Typography.Title level={3} style={{ color: "#00539A", fontWeight: 600 }}>
          Welcome to Welldone, Dr. {doctorName}
        </Typography.Title>
        <p className="th-16 text-muted mt-2" style={{ color: "#5A5D62" }}>
          Start by adding patients to the queue or searching for your patients on the left sidebar
        </p>
      </div>

      <div className="my-4">
        <img src={EqueueVector} height={350} alt="Welcome Illustration" />
      </div>

      <Button
        type="primary"
        size="large"
        style={{
          backgroundColor: "#00539A",
          borderRadius: "8px",
          padding: "0 30px",
          display: "flex",
          alignItems: "center",
          gap: "8px",
          fontSize: "16px",
          fontWeight: 500,
          marginTop: "10px"
        }}
        onClick={() => navigate("/patient-profile/patients")}
      >
        Get Started <ArrowRightOutlined />
      </Button>
    </div>
  );
};

export default WelcomeScreen;
