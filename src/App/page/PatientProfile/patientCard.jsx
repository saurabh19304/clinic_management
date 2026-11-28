import React from "react";
import "./index.css";
import dayjs from "dayjs";
import { Tag } from "antd";
import { useNavigate } from "react-router-dom";
import calculateAge from "../../utils/calculateAge";


function isABHAVerified(details) {
  const flagCandidates = [
    details?.patient__is_abha_verified,
    details?.patient__abha_verified,
    details?.is_abha_verified,
    details?.abha_verified,
    details?.patient__isAbhaVerified,
    details?.patient__abhaIsVerified,
    details?.isAbhaVerified,
    details?.abhaIsVerified,
  ];

  const statusCandidates = [
    details?.patient__abha_verification_status,
    details?.abha_verification_status,
    details?.patient__abhaVerificationStatus,
    details?.abhaVerificationStatus,
  ];

  const explicitFlag = flagCandidates.find(
    (value) => value !== undefined && value !== null
  );

  if (explicitFlag !== undefined) {
    return Boolean(explicitFlag);
  }

  return statusCandidates.some(
    (status) =>
      typeof status === "string" && status.toLowerCase() === "verified"
  );
}

function PatientCard({ details, onClick, selected, collapsed }) {
  const navigate = useNavigate();
  let name = [
    details?.patient__first_name ?? "",
    details?.patient__middle_name ?? "",
    details?.patient__last_name ?? "",
  ]?.join(" ");
  
  
  let time;
  try {
  
    if (details?.doctor_expected_visiting_time) {
     
      if (details.doctor_expected_visiting_time.includes('AM') || 
          details.doctor_expected_visiting_time.includes('PM')) {
        time = details.doctor_expected_visiting_time;
      } else {
       
        time = dayjs(details?.doctor_expected_visiting_time, "HH:mm:ss").format("hh:mm A");
      }
    }
  } catch (error) {
    console.error("Error formatting time:", error);
    time = "Invalid Time";
  }
  
  let cancelled = details?.is_cancelled;
  const isDraft = !!(details?.has_prescription_draft || details?.has_draft);
  

  const patientAge = details?.patient__dob 
    ? calculateAge(details.patient__dob) 
    : (details?.patient__age ? calculateAge(details.patient__age) : "");

  return (
    <div
      className={
        "patient-card shadow-sm th-pointer" +
        (selected
          ? " selected"
          : isDraft
          ? " drafted"
          : details?.is_accepted && !details?.is_prescription_generated
          ? " accepted"
          : "")
      }
      style={{
        cursor: cancelled ? "not-allowed" : "pointer",
        background: cancelled && "#fff0f0",
      }}
      onClick={(e) => {
        e.preventDefault();
        if (cancelled) return;
        // Drafted: just select and stay on Patient Profile
        if (isDraft) {
          onClick();
          return;
        }
        onClick();
      }}
    >
      <div className="patient-card__serial-no text-center">
        <h2 className="th-fw-400 m-0">{details?.equeue_no}</h2>
        <p className="m-0 th-10">{time}</p>
        {isDraft && (
          <Tag className="draft-badge" color="default">
            Draft
          </Tag>
        )}
        {cancelled && (
          <Tag
            style={{
              padding: " 0px 4px",
            }}
            className="th-9 m-0"
            color="error"
          >
            Cancelled
          </Tag>
        )}
      </div>
      {!collapsed && (
        <div className="patient-card__details">
          <h6 className="d-flex align-items-center gap-2 flex-wrap">
            <span>{name}</span>
            {isABHAVerified(details) && <Tag color="blue">ABHA</Tag>}
          </h6>
          <p className="m-0">
            {patientAge && `${patientAge}, `}
            <span className="text-capitalize">{details?.patient__gender}</span>
          </p>
          <p className="m-0 text-capitalize text-info">
            {details?.reason?.split("_")?.join(" ")}
          </p>
        </div>
      )}
    </div>
  );
}

export default PatientCard;
