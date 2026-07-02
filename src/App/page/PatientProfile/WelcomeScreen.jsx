import React, { useEffect, useState } from "react";
import { Button, Typography, Spin } from "antd";
import { ArrowRightOutlined, YoutubeFilled } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/auth-context";
import { useData } from "../../../context/data-context";
import axios from "axios";
import dayjs from "dayjs";
import { now } from "../../utils/timeProvider";
import WelcomeIllustration from "../../assest/images/image_1228.svg";
import "./index.css";

const WelcomeScreen = () => {
  const navigate = useNavigate();
  const authData = useAuth();
  const currUserData = authData?.currUser;
  const dataValue = useData();
  const storedData = dataValue?.dataState;
  const { selectedDoctor, selectedDoctorDetails } = storedData || {};

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 1. Check if there is an active patient in sessionStorage
    const appointmentDetailsStr = sessionStorage.getItem("appointmentDetails");
    if (appointmentDetailsStr) {
      try {
        const appointmentDetails = JSON.parse(appointmentDetailsStr);
        const activePatientId = appointmentDetails?.patient;
        if (activePatientId) {
          navigate(`/patient-profile/details?patientId=${activePatientId}`, { replace: true });
          return;
        }
      } catch (err) {
        console.error("Error parsing appointmentDetails from sessionStorage:", err);
      }
    }

    // 2. If no active patient, check today's queue
    if (selectedDoctor) {
      axios
        .get(`/apiV1/appointment-received/`, {
          params: {
            date_gte: dayjs(now()).format("YYYY-MM-DD"),
            date_lte: dayjs(now()).format("YYYY-MM-DD"),
            doctor: selectedDoctor,
          },
        })
        .then((res) => {
          const inQueue = [
            ...(res.data?.accepted || []).filter((e) => !e.is_prescription_generated),
            ...(res.data?.equeue || []),
          ];
          const recentList = (res.data?.accepted || []).filter(
            (e) => e.is_prescription_generated
          );
          const delayList = res.data?.delayed || [];

          const totalPatientsCount = inQueue.length + recentList.length + delayList.length;

          if (totalPatientsCount > 0) {
            // There are patients, redirect to patient grid/list
            navigate("/patient-profile/patients", { replace: true });
          } else {
            // No patients, stop loading and show welcome screen
            setLoading(false);
          }
        })
        .catch((err) => {
          console.error("Error checking queue in WelcomeScreen:", err);
          setLoading(false);
        });
    } else {
      setLoading(false);
    }
  }, [selectedDoctor, navigate]);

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

  if (loading) {
    return (
      <div
        className="d-flex align-items-center justify-content-center"
        style={{ height: "calc(100vh - 64px)" }}
      >
        <Spin size="large" />
      </div>
    );
  }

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
