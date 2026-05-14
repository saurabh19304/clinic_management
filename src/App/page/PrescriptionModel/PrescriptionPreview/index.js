

import React from "react";
import "./index.css";
import QRCode from "react-qr-code";
import logo from "../../../assest/images/welldone.png";
import { mapPatientPrefix } from "../../../utils/constants";
import { getBMIClassification, calculateBMI } from "../../../utils/calculateBMI";

function PrescriptionPreview({
  patient,
  appointment_number,
  doctor,
  vitalSigns,
  diagnosis,
  summary,
  prescription,
  clinicDetails,
  format,
  revisit,
  tests,
  instruction,
  advice,
  customLayout,
  topMargin = 0,
  bottomMargin = 0,
  symptoms,
  observations, 
  findings, 
  date,
  pageSize,
  fontSize,
  headerImage,
  footerImage,
  showBackground,
  backgroundGraphics,
  signature = null,
  followupNote,
  isPrint = false,
  medicinalNote,
  investigations = [],
  medicalHistory = [],
}) {

  const capitalizeFirstLetter = (str) => {
    if (!str) return str;
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
  };


  const formatDateWithDay = (dateString, currentDate = new Date()) => {
    if (!dateString) return "";
    
    let revisitDate;
    

    if (dateString.includes("/")) {
      const parts = dateString.split("/");
      if (parts[2] && parts[2].length === 4) {
        revisitDate = new Date(`${parts[2]}-${parts[1]}-${parts[0]}`);
      } else {
        revisitDate = new Date(dateString);
      }
    } else {
      revisitDate = new Date(dateString);
    }
    

    if (isNaN(revisitDate.getTime())) {
      return dateString;
    }
    
    const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const dayName = days[revisitDate.getDay()];
    

    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const formattedDate = `${revisitDate.getDate().toString().padStart(2, '0')} ${months[revisitDate.getMonth()]} ${revisitDate.getFullYear()}`;
    

    const timeDiff = revisitDate.getTime() - currentDate.getTime();
    const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));
    
    if (daysDiff > 0) {
      return `After ${daysDiff} day${daysDiff !== 1 ? 's' : ''} - ${formattedDate} (${dayName})`;
    } else if (daysDiff === 0) {
      return `Today - ${formattedDate} (${dayName})`;
    } else {
      return `${formattedDate} (${dayName})`;
    }
  };

  let headingFont = pageSize == "A5" ? `${fontSize - 6}px ` : `${fontSize}px `;
  let paraFont = pageSize == "A5" ? `${fontSize - 4}px ` : `${fontSize}px `;
  let tableFont = pageSize == "A5" ? `${fontSize - 6}px ` : `${fontSize}px `;
  let margins =
    pageSize == "A5"
      ? `${fontSize > 14 ? 12 : fontSize - 4}px`
      : `${fontSize < 14 ? fontSize - 4 : 15}px`;

  let vitals = Object.keys(vitalSigns || {})?.map((key) => {
    if (
      key == "weight" ||
      key?.includes("bp") ||
      key?.includes("by") ||
      key?.includes("height") ||
      key?.includes("age") ||
      !vitalSigns[key]
    ) {
      return null;
    }
    

    if (key === "spo2") {
      return `SpO2 : ${vitalSigns[key]}%`;
    }
    if (key === "temperature") {
      return `Temperature : ${vitalSigns[key]}°F`;
    }
    if (key === "pulse") {
      return `Pulse : ${vitalSigns[key]} bpm`;
    }
    if (key === "respiratory_rate") {
      return `Respiratory Rate : ${vitalSigns[key]} breaths/min`;
    }
    if (key === "glucose_level") {
      return `Blood Glucose : ${vitalSigns[key]} mg/dL`;
    }
    if (key === "menstrual") {
      return `Menstrual Cycle : ${vitalSigns[key]}`;
    }
    if (key === "blood_group") {
      return `Blood Group : ${vitalSigns[key]?.toUpperCase()}`;
    }
    if(key === "bsa"){
      return `Bsa : ${vitalSigns[key]} cm`
    }
    if(key === "hip"){
      return `Hip : ${vitalSigns[key]} cm`
    }
    if(key === "waist"){
      return `Waist : ${vitalSigns[key]} cm`
    }
    
    return `${key?.split("_")?.join(" ")} : ${vitalSigns[key]}`;
  });

  if (vitalSigns?.high_bp && vitalSigns?.low_bp) {
    vitals.push(
      `Blood Pressure : ${vitalSigns?.low_bp}/${vitalSigns?.high_bp} mm/Hg`
    );
  }
  if (vitalSigns?.height) {
    vitals.push(`Height : ${vitalSigns?.height} ${vitalSigns?.height_unit}`);
  }
  

  const currentWeight = vitalSigns?.weight || patient?.weight;
  const currentHeight = vitalSigns?.height;
  const heightUnit = vitalSigns?.height_unit || 'cm';
  
  if (currentWeight && currentHeight) {
    const bmiValue = calculateBMI(currentWeight, currentHeight, heightUnit);
    if (bmiValue) {
      const classification = getBMIClassification(bmiValue);
      vitals.push(`BMI : ${bmiValue} kg/m² (${classification})`);
    }
  }
  
  vitals = vitals?.filter((vital) => vital);

  const watermarkStyle = {
    position: "absolute",
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    fontSize: "5rem",
    whiteSpace: "nowrap",
    pointerEvents: "none",
    zIndex: 2,
    opacity: 0.2,
  };
  const contentStyle = {
    position: "relative",
    zIndex: 1,
  };
  const blackLineStyle = {
    marginTop: "7px",
    marginBottom: "7px",
    backgroundColor: "#ABABAB",
    height: "1px",
  };


  const medicineHasBaseData = (medicine) => {
    return medicine?.frequency || medicine?.Intake || medicine?.durationNumber;
  };

  const pickSecondaryDoctorForHeader = () => {
    const c = clinicDetails;
    if (!c) return null;
    const raw =
      c.prescription_secondary_doctor || c.secondary_doctor || c.co_doctor;
    if (raw) {
      const nm =
        raw.full_name ||
        raw.name ||
        [raw.first_name, raw.middle_name, raw.last_name].filter(Boolean).join(" ");
      if (nm) {
        return {
          displayName: /^dr\.?\s/i.test(String(nm).trim())
            ? String(nm).trim()
            : `Dr. ${String(nm).trim()}`,
          qualification: raw.qualification,
          registration_no: raw.registration_no,
        };
      }
    }
    const list = c.doctors || c.branch_doctors || c.associated_doctors;
    if (Array.isArray(list) && doctor?.id != null) {
      const other = list.find((x) => x.id !== doctor.id);
      if (other) {
        const n = [other.first_name, other.middle_name, other.last_name]
          .filter(Boolean)
          .join(" ");
        if (n) {
          return {
            displayName: `Dr. ${n}`,
            qualification: other.qualification,
            registration_no: other.registration_no,
          };
        }
      }
    }
    return null;
  };

  const secondaryDoctorHeader = pickSecondaryDoctorForHeader();

  const ageGenderLine = () => {
    const parts = [];
    if (patient?.age != null && String(patient.age).trim() !== "") {
      parts.push(`${patient.age} Years`);
    }
    if (patient?.gender) {
      parts.push(patient.gender.toUpperCase());
    }
    return parts.join(" / ") || "—";
  };

  const uhidDisplay =
    patient?.appointment__appointment_number ?? appointment_number ?? "";

  const vitalsBar = (() => {
    const rows = [];
    const w = vitalSigns?.weight ?? patient?.weight;
    if (w != null && String(w).trim() !== "") {
      rows.push({
        label: "Weight",
        value: `${w} ${vitalSigns?.weight_unit || "kg"}`,
      });
    }
    const h = vitalSigns?.height;
    if (h != null && String(h).trim() !== "") {
      rows.push({
        label: "Height",
        value: `${h} ${vitalSigns?.height_unit || "cm"}`,
      });
    }
    if (vitalSigns?.temperature) {
      rows.push({ label: "Temp", value: `${vitalSigns.temperature}°F` });
    }
    if (vitalSigns?.pulse) {
      rows.push({ label: "Pulse", value: `${vitalSigns.pulse} bpm` });
    }
    if (vitalSigns?.high_bp && vitalSigns?.low_bp) {
      rows.push({
        label: "BP",
        value: `${vitalSigns.low_bp}/${vitalSigns.high_bp}`,
      });
    }
    if (vitalSigns?.spo2) {
      rows.push({ label: "SPO2", value: `${vitalSigns.spo2}%` });
    }
    if (vitalSigns?.blood_group) {
      rows.push({
        label: "Blood Group",
        value: String(vitalSigns.blood_group).toUpperCase(),
      });
    }
    const cw = vitalSigns?.weight || patient?.weight;
    const ch = vitalSigns?.height;
    const hu = vitalSigns?.height_unit || "cm";
    if (cw && ch) {
      const bmiValue = calculateBMI(cw, ch, hu);
      if (bmiValue) {
        rows.push({ label: "BMI", value: bmiValue });
      }
    }
    return rows;
  })();

  const primaryDoctorLine = `Dr. ${[
    doctor?.first_name || "",
    doctor?.middle_name || "",
    doctor?.last_name || "",
  ]
    .filter(Boolean)
    .join(" ")}`;

  const clinicLogoUrl =
    clinicDetails?.page_logo ||
    clinicDetails?.logo ||
    clinicDetails?.establishment_logo;

  const vitalsInlineClassic =
    vitalsBar.length > 0
      ? vitalsBar.map((v) => `${v.label}: ${v.value}`).join("    ")
      : vitals?.length
        ? vitals.join(", ")
        : "";

  return (
    <div className="container bg-white" id="prescription">
      {showBackground && (
        <img
          src={backgroundGraphics ?? logo}
          height={200}
          style={watermarkStyle}
        />
      )}
      <div style={contentStyle}>
        {customLayout ? (
          headerImage ? (
            <img
              src={headerImage}
              style={{
                height: `${topMargin}cm`,
                marginBottom: "10px",
                width: "100%",
              }}
            />
          ) : (
            <div
              className="w-100"
              style={{
                height: `${topMargin}cm`,
                marginBottom: "10px",
                background: isPrint ? "#FFFFFF" : "#F0F0F0",
              }}
            />
          )
        ) : null}
        {!customLayout && (
          <div className="rx-pv-card-shell">
            <div className="rx-pv-letterhead">
              <div className="rx-pv-dr-col">
                <div className="rx-pv-dr-name">{primaryDoctorLine}</div>
                {doctor?.qualification && (
                  <div className="rx-pv-dr-meta">{doctor.qualification}</div>
                )}
                {doctor?.registration_no && (
                  <div className="rx-pv-dr-meta">
                    <strong>Reg. No.</strong> {doctor.registration_no}
                  </div>
                )}
              </div>
              <div className="rx-pv-seal">
                {clinicLogoUrl ? (
                  <img
                    src={clinicLogoUrl}
                    alt=""
                    className="rx-pv-seal-img"
                  />
                ) : (
                  <div className="rx-pv-seal-fallback">
                    <span className="rx-pv-seal-fallback-top">
                      {(clinicDetails?.establishment_name || "Clinic")
                        .slice(0, 42)
                        .toUpperCase()}
                    </span>
                    {doctor?.practice_specialty__specialty && (
                      <span className="rx-pv-seal-fallback-sub">
                        {String(
                          doctor.practice_specialty__specialty
                        ).toUpperCase()}
                      </span>
                    )}
                  </div>
                )}
              </div>
              <div className="rx-pv-dr-col rx-pv-dr-col--right">
                {secondaryDoctorHeader ? (
                  <>
                    <div className="rx-pv-dr-name">
                      {secondaryDoctorHeader.displayName}
                    </div>
                    {secondaryDoctorHeader.qualification && (
                      <div className="rx-pv-dr-meta">
                        {secondaryDoctorHeader.qualification}
                      </div>
                    )}
                    {secondaryDoctorHeader.registration_no && (
                      <div className="rx-pv-dr-meta">
                        <strong>Reg. No.</strong>{" "}
                        {secondaryDoctorHeader.registration_no}
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    <div className="rx-pv-dr-name">
                      {clinicDetails?.establishment_name
                        ? String(clinicDetails.establishment_name).toUpperCase()
                        : "WELLDONE HEALTH"}
                    </div>
                    {clinicDetails?.owner_details_address?.public_contact && (
                      <div className="rx-pv-dr-meta">
                        {clinicDetails.owner_details_address.public_contact}
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>

            <div className="rx-pv-patient-panel">
              <div className="rx-pv-patient-grid2">
                <div className="rx-pv-pkv">
                  <span className="rx-pv-pkv-k">Reg No.</span>
                  <span className="rx-pv-pkv-v">{uhidDisplay || "—"}</span>
                </div>
                <div className="rx-pv-pkv">
                  <span className="rx-pv-pkv-k">Date</span>
                  <span className="rx-pv-pkv-v">{date || "—"}</span>
                </div>
                <div className="rx-pv-pkv">
                  <span className="rx-pv-pkv-k">Patient name</span>
                  <span className="rx-pv-pkv-v">
                    {[
                      patient?.prefix ? mapPatientPrefix[patient?.prefix] : "",
                      patient?.first_name ?? "",
                      patient?.middle_name ?? "",
                      patient?.last_name ?? "",
                    ]
                      .join(" ")
                      .trim()}
                  </span>
                </div>
                <div className="rx-pv-pkv">
                  <span className="rx-pv-pkv-k">Age / Gender</span>
                  <span className="rx-pv-pkv-v">{ageGenderLine()}</span>
                </div>
              </div>
              {vitalSigns?.referred_by && (
                <div className="rx-pv-vitals-line" style={{ marginTop: 8 }}>
                  <strong>Referred by:</strong> {vitalSigns.referred_by}
                </div>
              )}
              {vitalsInlineClassic ? (
                <div className="rx-pv-vitals-line">
                  <strong>Vitals —</strong> {vitalsInlineClassic}
                </div>
              ) : null}
            </div>

            <div className="rx-pv-clinical" style={{ margin: "10px 10px 0" }}>
              <div className="rx-pv-clinical-col">
                <div className="rx-pv-clinical-title">Symptoms</div>
                <div className="rx-pv-clinical-body">
                  {symptoms?.length ? symptoms.join(", ") : "—"}
                </div>
              </div>
              <div className="rx-pv-clinical-col">
                <div className="rx-pv-clinical-title">Diagnosis</div>
                <div className="rx-pv-clinical-body">
                  {diagnosis?.length ? diagnosis.join(", ") : "—"}
                </div>
              </div>
              <div className="rx-pv-clinical-col">
                <div className="rx-pv-clinical-title">Summary</div>
                <div className="rx-pv-clinical-body">
                  {summary?.length
                    ? Array.isArray(summary)
                      ? summary.join(", ")
                      : summary
                    : "—"}
                </div>
              </div>
            </div>
            {medicalHistory?.length > 0 && (
              <div className="rx-pv-extra-block" style={{ margin: "0 10px" }}>
                <strong>MEDICAL HISTORY:</strong> {medicalHistory.join(", ")}
              </div>
            )}
            {findings?.length > 0 && (
              <div className="rx-pv-extra-block" style={{ margin: "0 10px" }}>
                <strong>FINDINGS:</strong> {findings.join(", ")}
              </div>
            )}
            {Array.isArray(observations) && observations.length > 0 && (
              <div className="rx-pv-extra-block" style={{ margin: "0 10px" }}>
                <strong>OBSERVATIONS:</strong>{" "}
                {observations
                  .map((obs) =>
                    typeof obs === "string"
                      ? obs
                      : obs.text || obs.name || JSON.stringify(obs)
                  )
                  .join(", ")}
              </div>
            )}
            <div className="rx-pv-med-block">
              <div className="rx-pv-med-head">
                <span>No.</span>
                <span>Drug name</span>
                <span>Instruction</span>
                <span>Days</span>
              </div>
                {(() => {
                  let rowNumber = 0;
                  const rows = [];
                  prescription?.forEach((each, index) => {
                    const isTapering = each.isTapering || each.is_tapering;
                    const steps = isTapering
                      ? each.taperingSteps || each.taper_schedule
                      : null;
                    rows.push({
                      type: "medicine",
                      data: each,
                      originalIndex: index,
                      rowNumber: ++rowNumber,
                      isTapering,
                      steps,
                      hasBaseData: medicineHasBaseData(each),
                    });
                    if (
                      isTapering &&
                      steps &&
                      steps.length > 0 &&
                      medicineHasBaseData(each)
                    ) {
                      steps.forEach((step, stepIndex) => {
                        rows.push({
                          type: "taper-step",
                          data: step,
                          parentIndex: index,
                          stepIndex,
                          totalSteps: steps.length,
                          rowNumber,
                          isLastStep: stepIndex === steps.length - 1,
                        });
                      });
                    }
                  });
                  return rows.map((row) => {
                    if (row.type === "medicine") {
                      return (
                        <div
                          className="rx-pv-med-row"
                          key={`medicine-${row.originalIndex}`}
                        >
                          <div>{row.rowNumber}</div>
                          <div>
                            <div className="rx-pv-drug-brand">
                              {row.data.type && row.data.drug_name
                                ? `${row.data.type.toUpperCase()}.${row.data.drug_name
                                    .toUpperCase()
                                    .replace(row.data.type.toUpperCase(), "")}`
                                : row.data.drug_name?.toUpperCase()}
                            </div>
                            {row.data?.composition_name &&
                              row.data.composition_name.length <= 40 && (
                                <div className="rx-pv-drug-generic">
                                  {row.data.composition_name.toUpperCase()}
                                </div>
                              )}
                          </div>
                          <div>
                            {row.data?.frequency_obj?.title ||
                            row.data?.Intake_obj?.title ? (
                              <div>
                                {row.data?.frequency_obj?.title && (
                                  <span style={{ fontWeight: 600 }}>
                                    (
                                    {String(row.data.frequency_obj.title)
                                      .toUpperCase()
                                      .replace(/-/g, "—")}
                                    ){" "}
                                  </span>
                                )}
                                {row.data?.Intake_obj?.title?.toUpperCase()}
                              </div>
                            ) : (
                              "—"
                            )}
                          </div>
                          <div>
                            {row.data?.durationNumber} {row.data?.duration}
                          </div>
                        </div>
                      );
                    }
                    if (row.type === "taper-step") {
                      return (
                        <div
                          className="rx-pv-med-row"
                          key={`taper-${row.parentIndex}-${row.stepIndex}`}
                          style={{ color: "#666" }}
                        >
                          <div style={{ fontStyle: "italic" }}>↳</div>
                          <div>
                            <span
                              style={{
                                backgroundColor: "#fff2f0",
                                border: "1px solid #ffccc7",
                                color: "#ff4d4f",
                                padding: "2px 6px",
                                borderRadius: "4px",
                                fontSize: "10px",
                                fontWeight: "600",
                              }}
                            >
                              Step {row.stepIndex + 1}
                            </span>
                          </div>
                          <div>
                            {row.data?.frequency_obj?.title ||
                            row.data?.frequency ? (
                              <div>
                                <span style={{ fontWeight: 600 }}>
                                  (
                                  {String(
                                    row.data?.frequency_obj?.title ||
                                      row.data?.frequency ||
                                      ""
                                  ).replace(/-/g, "—")}
                                  ){" "}
                                </span>
                                {row.data?.Intake_obj?.title || row.data?.Intake}
                              </div>
                            ) : (
                              "—"
                            )}
                          </div>
                          <div>
                            {row.data?.durationNumber} {row.data?.duration}
                          </div>
                        </div>
                      );
                    }
                    return null;
                  });
                })()}
            </div>
          </div>
        )}
        {customLayout && (
        <>
        <div
          className=""
          style={{
            border: "1px solid #4d4d4d",
            borderRadius: "4px",
            padding: "5px 0px",
          }}
        >
          <table
            className="bill-to-table th-customLayout-margin"
            style={{
              width: "100%",
            }}
          >
            <tbody>
              <tr>
                <td
                  style={{
                    width: "50%",
                    paddingLeft: "2%",
                    verticalAlign: "baseline",
                  }}
                >
                  <table style={{ width: "100%", borderCollapse: "collapse" }}>
                    <tbody>
                      <tr>
                        <td
                          style={{
                            width: "20%",
                            textAlign: "start",
                            marginTop: "1rem",
                          }}
                        >
                          <div style={{ fontSize: tableFont }}>Reg No.</div>
                        </td>
                        <td style={{ width: "5%" }}>
                          <div style={{ fontSize: tableFont }}>:</div>
                        </td>
                        <td style={{ textAlign: "start" }}>
                          <div style={{ fontSize: tableFont }}>
                            {patient?.appointment__appointment_number ??
                              appointment_number}
                          </div>
                        </td>
                      </tr>
                      <tr>
                        <td
                          style={{
                            width: "30%",
                            textAlign: "start",
                            marginTop: "1rem",
                          }}
                        >
                          <div style={{ fontSize: tableFont }}>Name</div>
                      </td>
                      <td style={{ width: "5%" }}>
                          <div style={{ fontSize: tableFont }}>:</div>
                        </td>
                      <td style={{ textAlign: "start" }}>
                        <div style={{ fontSize: tableFont, textTransform: "capitalize" }}>
                          <span
                            style={{
                              fontWeight: "700", // Bold for name
                              color: "#000",
                              marginRight: "4px",
                            }}
                          >
                            {[
                              patient?.prefix ? mapPatientPrefix[patient?.prefix] : "",
                              patient?.first_name ?? "",
                              patient?.middle_name ?? "",
                              patient?.last_name ?? "",
                            ]
                              ?.join(" ")
                              ?.trim()}
                          </span>
                          {patient?.contact && (
                            <span style={{ fontWeight: "500", color: "#000" }}>
                              ({patient?.contact})
                            </span>
                          )}
                        </div>
                        </td>
                      </tr>
                      <tr>
                        <td
                          style={{
                            width: "20%",
                            textAlign: "start",
                            marginTop: "1rem",
                          }}
                        >
                          <div style={{ fontSize: tableFont }}>
                            {patient?.age && patient?.gender ? "Age / Gender": `${patient?.age ? "Age" : ""}${patient?.gender ? "Gender" : ""}`}
                          </div>
                        </td>
                        <td style={{ width: "5%" }}>
                          <div style={{ fontSize: tableFont }}>:</div>
                        </td>
                        <td style={{ textAlign: "start" }}>
                          <div style={{ fontSize: tableFont }}>
                            {patient?.age && patient?.gender ?
                            `${patient.age} / ${patient?.gender.toUpperCase()}`
                            :
                            `${patient?.age ? patient.age : ""}${patient?.gender ? patient?.gender.toUpperCase() : ""}`
                            }
                          </div>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </td>
                <td
                  style={{
                    width: "50%",
                    paddingLeft: "2%",
                    verticalAlign: "baseline",
                  }}
                >
                  <table style={{ width: "100%", borderCollapse: "collapse" }}>
                    <tbody>
                      <tr>
                        <td
                          style={{
                            width: "20%",
                            textAlign: "start",
                            marginTop: "1rem",
                          }}
                        >
                          <div style={{ fontSize: tableFont }}>Date</div>
                        </td>
                        <td style={{ width: "5%" }}>
                          <div style={{ fontSize: tableFont }}>:</div>
                        </td>
                        <td style={{ textAlign: "start" }}>
                          <div style={{ fontSize: tableFont }}>{date}</div>
                        </td>
                      </tr>
                      {vitalSigns?.referred_by && (
                        <tr>
                          <td
                            style={{
                              width: "20%",
                              textAlign: "start",
                              marginTop: "1rem",
                            }}
                          >
                            <div style={{ fontSize: tableFont }}>
                              Referred By
                            </div>
                          </td>
                          <td style={{ width: "5%" }}>
                            <div style={{ fontSize: tableFont }}>:</div>
                          </td>
                          <td style={{ textAlign: "start" }}>
                            <div style={{ fontSize: tableFont }}>
                              {vitalSigns?.referred_by}
                            </div>
                          </td>
                        </tr>
                      )}
                      {(patient?.weight || vitalSigns?.weight) && (
                        <tr>
                          <td
                            style={{
                              width: "30%",
                              textAlign: "start",
                              marginTop: "1rem",
                            }}
                          >
                            <div style={{ fontSize: tableFont }}>Weight</div>
                          </td>
                          <td style={{ width: "5%" }}>
                            <div style={{ fontSize: tableFont }}>:</div>
                          </td>
                          <td style={{ textAlign: "start" }}>
                            <div style={{ fontSize: tableFont }}>
                              {vitalSigns?.weight ?? patient?.weight} {vitalSigns?.weight_unit || "kg"}
                            </div>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        {vitals?.length > 0 && (
          <>
            <div style={{ paddingLeft: "5px", marginBottom: "-5px" }}>
              <span style={{ fontWeight: "600", fontSize: headingFont }}>
                VITALS :
              </span>{" "}
              <span
                style={{
                  marginLeft: "10px",
                  fontSize: paraFont,
                  textTransform: "capitalize",
                }}
              >
                {vitals?.join(", ")}
              </span>
            </div>
          </>
        )}
        {medicalHistory?.length > 0 && (
          <>
            {vitals?.length > 0 && <div style={blackLineStyle}></div>}
            <div
              style={{
                paddingLeft: "5px",
                marginTop: vitals?.length > 0 ? "-5px" : 0,
                marginBottom: "-5px",
              }}
            >
              <span style={{ fontWeight: "600", fontSize: headingFont }}>
                MEDICAL HISTORY :
              </span>{" "}
              <span
                style={{
                  marginLeft: "10px",
                  fontSize: paraFont,
                }}
              >
                {medicalHistory?.join(", ")}
              </span>
            </div>
          </>
        )}
        {symptoms?.length > 0 && (
          <>
            {(vitals?.length > 0 || medicalHistory?.length > 0) && <div style={blackLineStyle}></div>}
            <div
              style={{
                paddingLeft: "5px",
                marginTop: (vitals?.length > 0 || medicalHistory?.length > 0) ? "-5px" : 0,
                marginBottom: "-5px",
              }}
            >
              <span style={{ fontWeight: "600", fontSize: headingFont }}>
                SYMPTOMS :
              </span>{" "}
              <span
                style={{
                  marginLeft: "10px",
                  fontSize: paraFont,
                }}
              >
                {symptoms?.join(",")}
              </span>
            </div>
          </>
        )}
        
        {}
        {findings?.length > 0 && (
          <>
            <div style={blackLineStyle}></div>
            <div
              style={{
                paddingLeft: "5px",
                marginTop: "-5px",
                marginBottom: "-5px",
              }}
            >
              <span style={{ fontWeight: "600", fontSize: headingFont }}>
                FINDINGS :
              </span>{" "}
              <span style={{ fontSize: paraFont, marginLeft: "10px" }}>
                {findings?.join(",")}
              </span>
            </div>
          </>
        )}
        
        {}
{Array.isArray(observations) && observations.length > 0 && (
  <>
    <div style={blackLineStyle}></div>
    <div
      style={{
        paddingLeft: "5px",
        marginTop: "-5px",
        marginBottom: "-5px",
      }}
    >
      <span style={{ fontWeight: "600", fontSize: headingFont }}>
        OBSERVATIONS :
      </span>{" "}
      <span style={{ fontSize: paraFont, marginLeft: "10px" }}>
        {observations.map(obs => 
          typeof obs === 'string' ? obs : (obs.text || obs.name || JSON.stringify(obs))
        ).join(", ")}
      </span>
    </div>
  </>
)}
        
        {diagnosis?.length > 0 && (
          <>
            <div style={blackLineStyle}></div>
            <div
              style={{
                paddingLeft: "5px",
                marginTop: "-5px",
                marginBottom: "-5px",
              }}
            >
              <span style={{ fontWeight: "600", fontSize: headingFont }}>
                DIAGNOSIS :
              </span>{" "}
              <span style={{ fontSize: paraFont, marginLeft: "10px" }}>
                {diagnosis?.join(",")}
              </span>
            </div>
          </>
        )}
        {summary?.length > 0 && (
          <>
            {" "}
            <div style={blackLineStyle}></div>
            <div
              style={{
                paddingLeft: "5px",
                marginTop: "-5px",
                marginBottom: "-5px",
              }}
            >
              <span style={{ fontWeight: "600", fontSize: headingFont }}>
                SUMMARY :
              </span>{" "}
              <span style={{ fontSize: paraFont, marginLeft: "10px" }}>
                {Array.isArray(summary) ? summary?.join(", ") : summary}
              </span>
            </div>
          </>
        )}
        <div style={blackLineStyle}></div>
        <img
          src="https://cdn-icons-png.flaticon.com/128/100/100504.png"
          height={pageSize == "A5" ? 15 : 20}
          style={{ marginBottom: "5px" }}
        />
        <table
          className="bg-color"
          style={{
            width: "100%",
            paddingLeft: "5px",
            background: "#f4f4f4",
          }}
        >
          <tbody>
            <tr>
              <td
                style={{ width: "5%", fontSize: paraFont, fontWeight: "600" }}
              >
                No.
              </td>
              <td
                style={{ width: "30%", fontSize: paraFont, fontWeight: "600" }}
              >
                Drug name
              </td>

              <td
                style={{ width: "30%", fontSize: paraFont, fontWeight: "600" }}
              >
                Instruction
              </td>
              <td
                style={{ width: "15%", fontSize: paraFont, fontWeight: "600" }}
              >
                Days
              </td>
            </tr>
          </tbody>
        </table>

        <table
          style={{
            width: "100%",
            paddingLeft: "5px",
            borderSpacing: "0 7px",
            borderCollapse: "collapse",
          }}
          border={1}
        >
          <tbody>
            {(() => {
              let rowNumber = 0;
              const rows = [];
              
              prescription?.forEach((each, index) => {

                const isTapering = each.isTapering || each.is_tapering;
                const steps = isTapering ? (each.taperingSteps || each.taper_schedule) : null;
                

                rows.push({
                  type: 'medicine',
                  data: each,
                  originalIndex: index,
                  rowNumber: ++rowNumber,
                  isTapering: isTapering,
                  steps: steps,
                  hasBaseData: medicineHasBaseData(each)
                });
                

                if (isTapering && steps && steps.length > 0 && medicineHasBaseData(each)) {
                  steps.forEach((step, stepIndex) => {
                    rows.push({
                      type: 'taper-step',
                      data: step,
                      parentIndex: index,
                      stepIndex: stepIndex,
                      totalSteps: steps.length,
                      rowNumber: rowNumber,
                      isLastStep: stepIndex === steps.length - 1
                    });
                  });
                }
              });
              
              return rows.map((row, idx) => {
                if (row.type === 'medicine') {
                  return (
                    <tr key={`medicine-${row.originalIndex}`}>
                      <td style={{ width: "5%", fontSize: paraFont, paddingLeft: "5px" }}>
                        {row.rowNumber}
                      </td>
                      <td style={{ width: "30%", fontSize: paraFont, paddingLeft: "5px" }}>
                        <div style={{ fontWeight: 600 }}>
                          {row.data.type && row.data.drug_name ?
                            `${row.data.type.toUpperCase()}.${row.data.drug_name.toUpperCase().replace(row.data.type.toUpperCase(), "")}`
                            : row.data.drug_name?.toUpperCase()
                          }
                        </div>
                        <div style={{ fontSize: "8px", maxWidth: "200px" }}>
                          {row.data?.composition_name && row.data.composition_name.length <= 40
                            ? row.data.composition_name.toUpperCase()
                            : ""}
                        </div>
                      </td>
                      <td style={{ width: "30%", fontSize: paraFont, paddingLeft: "5px" }}>
                        {row.data?.frequency_obj?.title || row.data?.Intake_obj?.title ? (
                          <div style={{ fontSize: paraFont }}>
                            {row.data?.frequency_obj?.title && (
                              <span style={{ fontWeight: 600 }}>
                                ({String(row.data.frequency_obj.title).toUpperCase().replace(/-/g, '—')}){" "}
                              </span>
                            )}
                            {row.data?.Intake_obj?.title?.toUpperCase()}
                          </div>
                        ) : (
                          "--"
                        )}
                      </td>
                      <td style={{ width: "15%", fontSize: paraFont, paddingLeft: "5px" }}>
                        {row.data?.durationNumber} {row.data?.duration}
                      </td>
                    </tr>
                  );
                } else if (row.type === 'taper-step') {

                  return (
                    <tr key={`taper-${row.parentIndex}-${row.stepIndex}`}>
                      <td style={{ 
                        width: "5%", 
                        fontSize: paraFont, 
                        paddingLeft: "5px", 
                        color: '#666',
                        fontStyle: 'italic',
                        borderTop: 'none',
                        verticalAlign: 'top',
                        paddingTop: '4px'
                      }}>
                        ↳
                      </td>
                      <td style={{ 
                        width: "30%", 
                        fontSize: paraFont, 
                        paddingLeft: "5px",
                        color: '#666',
                        borderTop: 'none',
                        verticalAlign: 'top',
                        paddingTop: '4px'
                      }}>
                        <div style={{ fontSize: paraFont }}>
                          <span style={{
                            backgroundColor: "#fff2f0",
                            border: "1px solid #ffccc7",
                            color: "#ff4d4f",
                            padding: "2px 6px",
                            borderRadius: "4px",
                            fontSize: "10px",
                            fontWeight: "600",
                            display: "inline-block",
                            marginRight: "4px"
                          }}>
                            Step {row.stepIndex + 1}
                          </span>
                        </div>
                      </td>
                      <td style={{ 
                        width: "30%", 
                        fontSize: paraFont, 
                        paddingLeft: "5px",
                        color: '#666',
                        borderTop: 'none',
                        verticalAlign: 'top',
                        paddingTop: '4px'
                      }}>
                        {row.data?.frequency_obj?.title || row.data?.frequency ? (
                          <div style={{ fontSize: paraFont }}>
                            <span style={{ fontWeight: 600 }}>
                              ({String(row.data?.frequency_obj?.title || row.data?.frequency || "").replace(/-/g, '—')}){" "}
                            </span>
                            {row.data?.Intake_obj?.title || row.data?.Intake}
                          </div>
                        ) : (
                          "--"
                        )}
                      </td>
                      <td style={{ 
                        width: "15%", 
                        fontSize: paraFont, 
                        paddingLeft: "5px",
                        color: '#666',
                        borderTop: 'none',
                        verticalAlign: 'top',
                        paddingTop: '4px'
                      }}>
                        {row.data?.durationNumber} {row.data?.duration}
                      </td>
                    </tr>
                  );
                }
                return null;
              });
            })()}
          </tbody>
        </table>
        </>
        )}
        <div
          className={!customLayout ? "rx-pv-post" : undefined}
          style={customLayout ? { display: "contents" } : undefined}
        >
        {!customLayout && (
          <div className="rx-pv-reminder">
            <span className="rx-pv-reminder-star" aria-hidden>
              ★
            </span>
            <span>
              {clinicDetails?.prescription_bring_paper_mr ||
                "परत येताना हा कागद सोबत आणावा."}
            </span>
          </div>
        )}
        {medicinalNote && (
          <>
            <div style={blackLineStyle}></div>
            <div
              style={{
                paddingLeft: "5px",
                marginTop: "-5px",
                marginBottom: "-5px",
              }}
            >
              <span style={{ fontWeight: "600", fontSize: headingFont }}>
                MEDICINAL NOTE :
              </span>{" "}
              <span style={{ fontSize: paraFont, marginLeft: "10px" }}>
                {medicinalNote}
              </span>
            </div>
          </>
        )}
        {format !== "general" && (
          <>
            <div style={blackLineStyle}></div>
            <div
              style={{
                paddingLeft: "5px",
                marginTop: "-5px",
                marginBottom: "-5px",
              }}
            >
              <span style={{ fontWeight: "600", fontSize: headingFont }}>
                NEXT VISIT :
              </span>{" "}
              <span style={{ fontSize: paraFont, marginLeft: "10px" }}>
                {formatDateWithDay(revisit)} {}
                {followupNote && (
                  <span style={{ fontSize: paraFont, marginLeft: "10px" }}>
                    , {followupNote}
                  </span>
                )}
              </span>
            </div>
            {tests?.length > 0 && (
              <>
                <div style={blackLineStyle}></div>
                <div
                  style={{
                    paddingLeft: "5px",
                    marginTop: "-5px",
                    marginBottom: "-5px",
                  }}
                >
                  <span style={{ fontWeight: "600", fontSize: headingFont }}>
                    TESTS :
                  </span>{" "}
                  <span style={{ fontSize: paraFont, marginLeft: "10px" }}>
                    {tests?.join(", ")}
                  </span>
                </div>
              </>
            )}
            {}
            {investigations?.filter(inv => inv.parameter && inv.parameter.trim()).length > 0 && (
              <>
                <div style={blackLineStyle}></div>
                <div
                  style={{
                    paddingLeft: "5px",
                    marginTop: "-5px",
                    marginBottom: "-5px",
                  }}
                >
                  <span style={{ fontWeight: "600", fontSize: headingFont }}>
                    Investigation -
                  </span>{" "}
                  <span style={{ fontSize: paraFont, marginLeft: "10px" }}>
                    {investigations
                      ?.filter(inv => inv.parameter && inv.parameter.trim())
                      ?.map(inv => {
                        let result = '';
                        if (inv.parameter && inv.parameter.trim()) {
                          result = capitalizeFirstLetter(inv.parameter.trim());
                          

                          if (inv.result && inv.result.trim()) {
                            result += `-${inv.result.trim()}`;
                          }
                          

                          if (inv.unit && inv.unit.trim()) {
                            result += ` ${inv.unit.trim()}`;
                          }
                        }
                        return result;
                      })
                      ?.filter(item => item && item.length > 0)
                      ?.join(", ")}
                  </span>
                </div>
              </>
            )}
           {advice && advice.length > 0 && (
  <>
    <div style={blackLineStyle}></div>
    <div
      style={{
        paddingLeft: "5px",
        marginTop: "-5px",
        marginBottom: "-5px",
      }}
    >
      <span style={{ fontWeight: "600", fontSize: headingFont }}>
        ADVICE :
      </span>{" "}
      <span style={{ fontSize: paraFont, marginLeft: "10px" }}>
        {Array.isArray(advice) ? advice.join(", ") : advice}
      </span>
    </div>
  </>
)}

            {instruction?.length > 0 && (
              <>
                <div style={blackLineStyle}></div>
                <div
                  style={{
                    paddingLeft: "5px",
                    marginTop: "-5px",
                    marginBottom: "-5px",
                  }}
                >
                  <span style={{ fontWeight: "600", fontSize: headingFont }}>
                    SPECIAL INSTRUCTIONS :
                  </span>{" "}
                  <span style={{ fontSize: paraFont, marginLeft: "10px" }}>
                    {instruction?.join(", ")}
                  </span>
                </div>
              </>
            )}
          </>
        )}
        <table style={{ width: "100%", paddingLeft: "5px", marginTop: "30px" }}>
          <tbody>
            <tr style={{ verticalAlign: "bottom", width: "100%" }}>
              <td style={{ width: "50%" }}>
                <div className="text-left">
                  <table
                    style={{
                      borderCollapse: "collapse",
                    }}
                  >
                    <tbody>
                      <tr
                        style={{
                          verticalAlign: "baseline",
                        }}
                      >
                        <td
                          style={{
                            paddingRight: "10px",
                          }}
                        >
                          <QRCode
                            value={`https://welldonehealth.in/doctor-details/${doctor?.slug}/${clinicDetails?.slug}`}
                            size={50 + fontSize}
                          />
                        </td>
                        <td
                          style={{
                            verticalAlign: "bottom",
                            maxWidth: "150px",
                          }}
                        >
                          <div
                            style={{
                              fontSize: `${
                                pageSize === "A5" ? paraFont : fontSize + "px"
                              }`,
                            }}
                          >
                            Scan the QR every time you visit your doctor.
                          </div>
                          <a
                            href="https://welldonehealth.in"
                            style={{
                              color: "#007bff",
                              textDecoration: "none",
                              fontSize: `${
                                pageSize === "A5" ? paraFont : fontSize + "px"
                              }`,
                            }}
                          >
                            welldonehealth.in
                          </a>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </td>
              <td style={{ width: "50%" }}>
                <div
                  style={{
                    float: "right",
                    fontSize: `${
                      pageSize === "A5" ? paraFont : fontSize + "px"
                    }`,
                    textAlign: "right",
                  }}
                >
                  {signature && <img src={signature} height={40} />}
                  <div className="th-fw-600">
                    Dr.{" "}
                    {`${doctor?.first_name || ""} ${
                      doctor?.middle_name || ""
                    } ${doctor?.last_name || ""}`.trim()}
                  </div>
                  <div className="">(Reg No : {doctor?.registration_no})</div>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
        </div>
        {customLayout ? (
          footerImage ? (
            <img
              src={footerImage}
              style={{
                height: `${bottomMargin}cm`,
                marginTop: "10px",
                width: "100%",
              }}
            />
          ) : (
            <div
              className="w-100"
              style={{
                height: `${bottomMargin}cm`,
                marginTop: "10px",
                background: isPrint ? "#FFFFFF" : "#F0F0F0",
              }}
            />
          )
        ) : (
          <footer>
            <div className="" style={{ marginTop: "0px", width: " 100%" }}>
              <div className="th-blue-line" style={{ marginTop: "10px" }}></div>
              <div className="th-red-line"></div>
              <div
                className="th-blue-line"
                style={{ marginBottom: "20px" }}
              ></div>
              <div style={{ fontSize: headingFont, paddingLeft: "5px" }}>
                {clinicDetails?.establishment_name?.toUpperCase()}
              </div>
              <div
                style={{
                  fontSize: "10px !important",
                  paddingLeft: "5px",
                  color: "rgba(0, 0, 0, 0.40)",
                }}
              >
                <div style={{ fontSize: paraFont }}>
                  {clinicDetails?.owner_details_address?.address?.toUpperCase()}
                </div>
              </div>
              <div
                style={{
                  fontSize: "10px !important",
                  paddingLeft: "5px",
                  color: "rgba(0, 0, 0, 0.40)",
                }}
              >
                <div style={{ fontSize: paraFont }}>
                  {clinicDetails?.owner_details_address?.public_contact?.toUpperCase()}
                </div>
              </div>
            </div>
          </footer>
        )}
      </div>
    </div>
  );
}

export default PrescriptionPreview;