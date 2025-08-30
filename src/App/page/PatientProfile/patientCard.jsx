import React from "react";
import "./index.css";
import dayjs from "dayjs";
import { Tag } from "antd";
import { useNavigate } from "react-router-dom";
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
        if (isDraft) {
          const patientState = {
            appointment_id: details?.id,
            appointment_number: details?.appointment_number,
            id: details?.patient,
            first_name: details?.patient__first_name,
            last_name: details?.patient__last_name,
            middle_name: details?.patient__middle_name,
            gender: details?.patient__gender,
            age: details?.patient__age,
            dob: details?.dob,
            blood_group: details?.patient__blood_group,
            weight: details?.patient__weight,
            high_bp: details?.patient__high_bp,
            low_bp: details?.patient__low_bp,
            temperature: details?.patient__temperature,
            pulse: details?.patient__pulse,
            respiratory_rate: details?.patient__respiratory_rate,
            height: details?.patient__height,
            height_unit: details?.patient__height_unit,
            menstrual: details?.patient__menstrual,
            glucose_level: details?.patient__glucose_level,
            allergy: details?.patient__allergy,
            medical_history: details?.patient__medical_history,
            referred_by: details?.patient__referred_by,
          };
          navigate(`/prescription`, { state: { patient: patientState, fromQueue: true, hasDraft: true } });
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
            {details?.patient__age},{" "}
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
