import React from "react";
import "./index.css";
import dayjs from "dayjs";
function PatientCard({ details, onClick, selected, collapsed }) {
  let name = [
    details?.patient__first_name ?? "",
    details?.patient__middle_name ?? "",
    details?.patient__last_name ?? "",
  ]?.join(" ");
  let time = dayjs(details?.doctor_expected_visiting_time, "HH:mm:ss").format(
    "hh:mm A"
  );
  return (
    <div
      className={
        "patient-card shadow-sm th-pointer" +
        (selected
          ? " selected"
          : details?.is_accepted && !details?.is_prescription_generated
          ? " accepted"
          : "")
      }
      onClick={(e) => {
        e.preventDefault();
        onClick();
      }}
    >
      <div className="patient-card__serial-no text-center">
        <h2 className="th-fw-400 m-0">{details?.equeue_no}</h2>
        <p className="m-0 th-10">{time}</p>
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
