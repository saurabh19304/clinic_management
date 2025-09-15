import React from "react";
import "./index.css";
import dayjs from "dayjs";
import { Tag } from "antd";
import { useNavigate } from "react-router-dom";

// Add the calculateAge function (or import it if it's in a separate file)
function calculateAge(dob) {
  if (!dob) return null;
  
  const birthDate = new Date(dob);
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  
  return age;
}

function PatientCard({ details, onClick, selected, collapsed }) {
  const navigate = useNavigate();
  let name = [
    details?.patient__first_name ?? "",
    details?.patient__middle_name ?? "",
    details?.patient__last_name ?? "",
  ]?.join(" ");
  let time = dayjs(details?.doctor_expected_visiting_time, "HH:mm:ss").format(
    "hh:mm A"
  );
  let cancelled = details?.is_cancelled;
  const isDraft = !!(details?.has_prescription_draft || details?.has_draft);
  
  // Calculate age from patient__dob or fallback to patient__age
  const patientAge = details?.patient__dob 
    ? calculateAge(details.patient__dob) 
    : details?.patient__age;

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
          <h6>{name}</h6>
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
