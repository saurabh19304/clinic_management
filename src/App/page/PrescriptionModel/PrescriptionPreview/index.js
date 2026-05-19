

import React from "react";
import "./index.css";
import QRCode, { QRCodeSVG } from "qrcode.react";
import JsBarcode from 'jsbarcode';
import { useRef, useEffect } from 'react';
import logo from "../../../assest/images/welldone.png";
import defaultWatermark from "../../../assest/images/default_watermark.svg";
import { mapPatientPrefix } from "../../../utils/constants";
import { getBMIClassification, calculateBMI } from "../../../utils/calculateBMI";
import { pageSizeMarginPresets } from "../../Config/PrescriptionNew/constants";

const formatFrequency = (freq) => {
  if (!freq) return "";
  const str = String(freq).trim();
  if (str.startsWith("(") && str.endsWith(")")) {
    return str;
  }
  return `(${str})`;
};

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
  leftMargin = 1.5,
  rightMargin = 1.5,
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
  headerHeight = 0,
  useHeaderHeight = false,
  footerHeight = 0,
  useFooterHeight = false,
  watermarkIntensity = 50,
  useCustomWatermark = true,
}) {

  const isModern = format === 'modern';
  const headerBg = isModern ? '#134E4A' : '#0F172A';
  const accentColor = isModern ? '#10B981' : '#E11D48';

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
    if (key === "bsa") {
      return `Bsa : ${vitalSigns[key]} cm`
    }
    if (key === "hip") {
      return `Hip : ${vitalSigns[key]} cm`
    }
    if (key === "waist") {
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

  const parsedBaseFontSize = Number(fontSize);
  const normalizedBaseFontSize =
    Number.isFinite(parsedBaseFontSize) && parsedBaseFontSize > 0
      ? Math.min(18, Math.max(8, parsedBaseFontSize))
      : 14;
  const fontScale = normalizedBaseFontSize / 14;
  const isA5 = String(pageSize).toUpperCase() === "A5";
  const paperWidth = isA5 ? "148mm" : "210mm";
  const bodyMargins = {
    paddingTop: topMargin ? `${topMargin}cm` : 0,
    paddingBottom: bottomMargin ? `${bottomMargin}cm` : 0,
  };


  // QR value to encode in the prescription (must be a valid URL starting with http/https)
  const qrValue = (patient?.public_url && String(patient.public_url).startsWith("http"))
    ? patient.public_url
    : (patient?.id ? `https://welldonehealth.in/patient/${patient?.id}` : null);
  // Barcode value (prefer real ABHA or UHID; do not fall back to appointment number)
  const barcodeValue = patient?.abha_number || patient?.abha || patient?.uhid || null;

  const barcodeSvgRef = useRef(null);

  useEffect(() => {
    if (barcodeSvgRef.current && barcodeValue) {
      try {
        JsBarcode(barcodeSvgRef.current, String(barcodeValue), {
          format: 'CODE128',
          displayValue: false,
          width: 2.0,
          height: 60,
          margin: 0,
          lineColor: '#000'
        });
      } catch (e) {
        console.error('JsBarcode error', e);
      }
    }
  }, [barcodeValue, isModern, pageSize, fontScale]);

  const formatAbhaForDisplay = (val) => {
    if (!val) return val;
    // If already contains dashes, leave as-is
    if (val.includes("-")) return val;
    
    const digits = val.replace(/\D/g, "");
    // If purely 14 digits (ABHA), format as 2-4-4-4
    if (digits.length === 14) {
      return `${digits.slice(0, 2)}-${digits.slice(2, 6)}-${digits.slice(6, 10)}-${digits.slice(10, 14)}`;
    }
    // If purely 10 digits (Standardized UHID), format as 4-3-3 (e.g. 0212030196 -> 0212-030-196)
    if (digits.length === 10) {
      return `${digits.slice(0, 4)}-${digits.slice(4, 7)}-${digits.slice(7, 10)}`;
    }
    return val;
  };

  if (format === 'clinical') return <div style={{ padding: '40px', textAlign: 'center', fontSize: '18px' }}>Clinical Template Coming Soon...</div>;
  if (format === 'premium') return <div style={{ padding: '40px', textAlign: 'center', fontSize: '18px' }}>Premium Template Coming Soon...</div>;
  if (format === 'minimal') return <div style={{ padding: '40px', textAlign: 'center', fontSize: '18px' }}>Minimal Template Coming Soon...</div>;

  const resolvedHeaderHeightCm = Math.max(0, Number(headerHeight) || 0);
  const resolvedFooterHeightCm = Math.max(0, Number(footerHeight) || 0);

  const hasUploadedHeader = Boolean(headerImage);
  const hasUploadedFooter = Boolean(footerImage);
  const hasUploadedWatermark = Boolean(backgroundGraphics && useCustomWatermark);

  // We always render a header/footer container now, choosing between Uploaded, Empty (for letterhead), or Default.
  const shouldRenderHeader = true;
  const shouldRenderFooter = true;

  // Resolve watermark source and opacity.
  const watermarkSrc = hasUploadedWatermark
    ? (typeof backgroundGraphics === 'object' ? URL.createObjectURL(backgroundGraphics) : backgroundGraphics)
    : defaultWatermark;
  const watermarkOpacity = (watermarkIntensity ?? 50) / 100;
  // Render Code128 barcode using JsBarcode (svg via ref  // Default Template (Redesigned based on Figma)
  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fragment+Mono&display=swap');
        @media print {
          @page { size: ${isA5 ? 'A5' : 'A4'} portrait; margin: 0; }
          .prescription-container { 
            width: 100% !important; 
            height: 100vh !important; 
            min-height: 100vh !important; 
            margin: 0 !important; 
            border: none !important; 
            box-shadow: none !important; 
          }
        }
      `}</style>
      <div
        className="prescription-container"
        id="prescription"
        style={{
          "--rx-font-scale": fontScale,
          width: isA5 ? "148mm" : "210mm",
          minHeight: isA5 ? "210mm" : "297mm",
          height: isA5 ? "210mm" : "297mm",
          backgroundColor: "#FFFFFF",
          marginLeft: "auto",
          marginRight: "auto",
          paddingTop: `${topMargin ?? 0}cm`,
          paddingBottom: `${bottomMargin ?? 0}cm`,
          paddingLeft: `${leftMargin ?? 0}cm`,
          paddingRight: `${rightMargin ?? 0}cm`,
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden'
        }}
      >
        {/* Watermark Support - Positioned exactly as in Figma */}

        {/* Header Section */}
        {shouldRenderHeader && (
          <div style={{ width: '100%', position: 'relative', zIndex: 1 }}>
            {hasUploadedHeader ? (
              <img
                src={headerImage}
                style={{
                  width: '100%',
                  height: useHeaderHeight && resolvedHeaderHeightCm > 0 ? `${resolvedHeaderHeightCm}cm` : '99.72px',
                  objectFit: 'fill',
                  display: 'block'
                }}
                alt="Header"
              />
            ) : useHeaderHeight ? (
              <div style={{ height: `${resolvedHeaderHeightCm}cm`, width: '100%' }}></div>
            ) : (
              <div style={{
                height: '110px',
                display: 'flex',
                justifyContent: 'space-between',
                padding: '15px 30px',
                background: headerBg,
                color: '#fff'
              }}>
                {/* Left Doctor Info */}
                <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 4 }}>
                  <div style={{ fontSize: 16, fontWeight: 700 }}>{primaryDoctorLine}</div>
                  <div style={{ color: '#94A3B8', fontSize: 10, lineHeight: 1.4 }}>
                    {doctor?.qualification && <>{doctor.qualification}<br /></>}
                    {doctor?.registration_no && `Reg. No. ${doctor.registration_no}`}
                  </div>
                  {(doctor?.designation || doctor?.specialty) && (
                    <div style={{
                      marginTop: 4,
                      background: accentColor,
                      color: '#fff',
                      padding: '2px 8px',
                      fontSize: 8,
                      fontWeight: 700,
                      borderRadius: isModern ? 12 : 2,
                      width: 'fit-content',
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em'
                    }}>
                      {doctor?.designation || doctor?.specialty}
                    </div>
                  )}
                </div>

                {/* Right Doctor Info */}
                {secondaryDoctorHeader && (
                  <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', textAlign: 'right', gap: 4 }}>
                    <div style={{ fontSize: 16, fontWeight: 700 }}>{secondaryDoctorHeader.displayName}</div>
                    <div style={{ color: '#94A3B8', fontSize: 10, lineHeight: 1.4 }}>
                      {secondaryDoctorHeader.qualification && <>{secondaryDoctorHeader.qualification}<br /></>}
                      {secondaryDoctorHeader.registration_no && `Reg. No. ${secondaryDoctorHeader.registration_no}`}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Patient Info Section */}
        {isModern ? (
          <div style={{ alignSelf: 'stretch', padding: '0 20px', marginTop: '15px', justifyContent: 'space-between', alignItems: 'center', display: 'flex', position: 'relative', zIndex: 1, minHeight: '68px', height: 'auto', paddingBottom: '5px' }}>
            {/* Left Column: Patient Details */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, flex: 1 }}>
              <div style={{ display: 'flex', gap: 4, fontSize: 10 * fontScale, fontFamily: 'Roboto, sans-serif' }}>
                <span style={{ color: '#6B7280', fontWeight: 500 }}>Patient Name : </span>
                <span style={{ fontWeight: 500, color: '#111827' }}>
                  {[
                    patient?.prefix ? mapPatientPrefix[patient?.prefix] : "",
                    patient?.first_name ?? "",
                    patient?.middle_name ?? "",
                    patient?.last_name ?? "",
                  ].join(" ").trim() || "—"}
                </span>
              </div>
              <div style={{ display: 'flex', gap: 4, fontSize: 10 * fontScale, fontFamily: 'Roboto, sans-serif' }}>
                <span style={{ color: '#6B7280', fontWeight: 500 }}>Age / Gender : </span>
                <span style={{ fontWeight: 500, color: '#111827' }}>{ageGenderLine()}</span>
              </div>
              <div style={{ display: 'flex', gap: 4, fontSize: 10 * fontScale, fontFamily: 'Roboto, sans-serif' }}>
                <span style={{ color: '#6B7280', fontWeight: 500 }}>Address :</span>
                <span style={{ fontWeight: 500, color: '#111827' }}> {patient?.address || "—"}</span>
              </div>
              <div style={{ display: 'flex', gap: 4, fontSize: 10 * fontScale, fontFamily: 'Roboto, sans-serif' }}>
                <span style={{ color: '#6B7280', fontWeight: 500 }}>Referred By :</span>
                <span style={{ fontWeight: 500, color: vitalSigns?.referred_by ? '#111827' : '#94A3B8' }}>
                  {vitalSigns?.referred_by || '—'}
                </span>
              </div>
            </div>

            {/* Right Column: Date and Barcode */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 10 }}>
              <div style={{ fontSize: 12 * fontScale, fontWeight: 500, color: '#111827', fontFamily: 'Roboto, sans-serif' }}>Date - {date || "—"}</div>
              <div style={{ display: 'flex', flexDirection: 'column', width: 181, alignItems: 'flex-start', gap: 3 }}>
                {barcodeValue ? (
                  <>
                    <svg ref={barcodeSvgRef} className="barcode-svg" style={{ width: '100%', height: 26 }} />
                    <div style={{
                      color: '#000000',
                      fontSize: 9 * fontScale,
                      fontFamily: "'Fragment Mono', monospace",
                      fontWeight: 400,
                      letterSpacing: '-0.18px'
                    }}>
                      ABHA/UHID - {formatAbhaForDisplay(String(barcodeValue))}
                    </div>
                  </>
                ) : (
                  <div style={{
                    width: '100%', height: 30,
                    border: '1.5px dashed #CBD5E1',
                    borderRadius: 4,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: '#94A3B8', fontSize: 8 * fontScale,
                    fontFamily: 'Roboto, sans-serif', letterSpacing: '0.05em'
                  }}>ABHA / UHID not linked</div>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div style={{ alignSelf: 'stretch', padding: '0 20px', marginTop: '15px', justifyContent: 'center', alignItems: 'flex-start', gap: 20, display: 'flex', position: 'relative', zIndex: 1 }}>
            <div style={{ flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', gap: 10, display: 'flex', flex: '0 0 181px' }}>
              <div className="info-value" style={{ fontSize: 12, fontWeight: 500 }}>Date - {date || "—"}</div>
              <div style={{ alignSelf: 'stretch', minHeight: 70, flexDirection: 'column', justifyContent: 'center', alignItems: 'flex-start', gap: 3, display: 'flex' }}>
                {barcodeValue ? (
                  <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 3 }}>
                    <svg ref={barcodeSvgRef} className="barcode-svg" style={{ width: '100%', height: 60 }} />
                    <div style={{
                      alignSelf: 'stretch',
                      color: '#000000',
                      fontSize: 11,
                      fontFamily: "'Fragment Mono', monospace",
                      fontWeight: 400,
                      lineHeight: '100%',
                      letterSpacing: '-0.02em'
                    }}>
                      ABHA/UHID - {formatAbhaForDisplay(String(barcodeValue))}
                    </div>
                  </div>
                ) : (
                  <div style={{
                    width: '100%', height: 64,
                    border: '1.5px dashed #CBD5E1',
                    borderRadius: 4,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: '#94A3B8', fontSize: 9,
                    fontFamily: 'Roboto, sans-serif', letterSpacing: '0.04em'
                  }}>ABHA / UHID not linked</div>
                )}
              </div>
            </div>
            <div style={{ flex: '1 1 0', justifyContent: 'flex-start', alignItems: 'center', display: 'flex' }}>
              {/* Left sub-column: Patient Name + Address */}
              <div style={{ flex: '1 1 0', flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', display: 'flex' }}>
                <div style={{ alignSelf: 'stretch', padding: 10, border: '1px solid var(--medicine-boder)', flexDirection: 'column', justifyContent: 'center', alignItems: 'flex-start', gap: 3, display: 'flex' }}>
                  <div className="info-label">PATIENT NAME</div>
                  <div className="info-value">
                    {[
                      patient?.prefix ? mapPatientPrefix[patient?.prefix] : "",
                      patient?.first_name ?? "",
                      patient?.middle_name ?? "",
                      patient?.last_name ?? "",
                    ].join(" ").trim() || "—"}
                  </div>
                </div>
                <div style={{ alignSelf: 'stretch', padding: 10, borderLeft: '1px solid var(--medicine-boder)', borderRight: '1px solid var(--medicine-boder)', borderBottom: '1px solid var(--medicine-boder)', flexDirection: 'column', justifyContent: 'center', alignItems: 'flex-start', gap: 3, display: 'flex' }}>
                  <div className="info-label">ADDRESS</div>
                  <div className="info-value" style={{ color: patient?.address ? undefined : '#94A3B8' }}>{patient?.address || '—'}</div>
                </div>
              </div>
              {/* Right sub-column: Age/Gender + Referred By */}
              <div style={{ flex: '1 1 0', flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', display: 'flex' }}>
                <div style={{ alignSelf: 'stretch', padding: 10, borderTop: '1px solid var(--medicine-boder)', borderRight: '1px solid var(--medicine-boder)', borderBottom: '1px solid var(--medicine-boder)', flexDirection: 'column', justifyContent: 'center', alignItems: 'flex-start', gap: 3, display: 'flex' }}>
                  <div className="info-label">AGE / GENDER</div>
                  <div className="info-value">{ageGenderLine()}</div>
                </div>
                <div style={{ alignSelf: 'stretch', padding: 10, borderRight: '1px solid var(--medicine-boder)', borderBottom: '1px solid var(--medicine-boder)', flexDirection: 'column', justifyContent: 'center', alignItems: 'flex-start', gap: 3, display: 'flex' }}>
                  <div className="info-label">REFERRED BY</div>
                  <div className="info-value" style={{ color: vitalSigns?.referred_by ? undefined : '#94A3B8' }}>{vitalSigns?.referred_by || '—'}</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Vitals Bar */}
        <div className="vitals-bar" style={{
          alignSelf: 'stretch',
          marginTop: isModern ? '15px' : '25px',
          background: isModern ? 'transparent' : 'rgba(241, 245, 249, 0.7)',
          borderTop: '1px solid #E2E8F0',
          borderBottom: '1px solid #E2E8F0',
          display: 'flex',
          padding: '8px 0',
          justifyContent: isModern ? 'flex-start' : 'space-around',
          flexWrap: 'wrap',
          gap: isModern ? '15px' : '0',
          paddingLeft: isModern ? '20px' : '0',
          paddingRight: isModern ? '20px' : '0'
        }}>
          {[
            { label: 'Temp', value: vitalSigns?.temperature ? `${vitalSigns.temperature}°F` : null },
            { label: 'Pulse', value: vitalSigns?.pulse ? `${vitalSigns.pulse} bpm` : null },
            { label: 'BP', value: vitalSigns?.low_bp && vitalSigns?.high_bp ? `${vitalSigns.low_bp}/${vitalSigns.high_bp}` : null },
            { label: 'SPO2', value: vitalSigns?.spo2 ? `${vitalSigns.spo2}%` : null },
            { label: 'Glucose', value: vitalSigns?.glucose ? `${vitalSigns.glucose} mg/dl` : null },
            { label: 'Blood Grp', value: vitalSigns?.blood_group ? vitalSigns.blood_group.toUpperCase() : null },
            { label: 'Weight', value: vitalSigns?.weight ? `${vitalSigns.weight} kg` : null },
            { label: 'Height', value: vitalSigns?.height ? `${vitalSigns.height} ft` : null },
            {
              label: 'BMI',
              value: (() => {
                const cw = vitalSigns?.weight || patient?.weight;
                const ch = vitalSigns?.height;
                const hu = vitalSigns?.height_unit || (isModern ? "feet" : "feet");
                return cw && ch ? calculateBMI(cw, ch, hu) : null;
              })()
            },
          ].filter(v => v.value !== null).map((v, i, arr) => (
            <React.Fragment key={v.label}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <span style={{ color: '#6B7280', fontSize: 10 * fontScale, fontWeight: 500, fontFamily: 'Roboto, sans-serif' }}>{v.label}</span>
                <span style={{ color: '#111827', fontSize: 11 * fontScale, fontWeight: 500, fontFamily: 'Roboto, sans-serif' }}>{v.value}</span>
              </div>
              {!isModern && i < arr.length - 1 && (
                <div style={{ width: 1, height: 24, background: '#CBD5E1', alignSelf: 'center' }}></div>
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Clinical Info Bar */}
        <div style={{
          alignSelf: 'stretch',
          minHeight: isModern ? 'auto' : '51px',
          padding: isModern ? '8px 20px' : '0 20px',
          borderBottom: isModern ? 'none' : '1px solid var(--medicine-boder)',
          display: 'flex',
          gap: isModern ? 20 : 10,
          flexWrap: 'wrap',
          alignItems: 'center',
          position: 'relative',
          zIndex: 1,
          marginTop: isModern ? '0' : '15px'
        }}>
          {[
            { label: 'SYMPTOMS', value: symptoms?.length ? symptoms.join(", ") : null },
            { label: 'DIAGNOSIS', value: diagnosis?.length ? diagnosis.join(", ") : null },
            { label: 'SUMMARY', value: summary?.length ? (Array.isArray(summary) ? summary.join(", ") : summary) : null },
          ].filter(v => v.value !== null).map((v) => (
            <div key={v.label} style={{ display: 'flex', flexDirection: 'row', gap: 6, alignItems: 'center' }}>
              <div className="info-label" style={{ fontSize: 10 * fontScale, color: '#6B7280', fontWeight: 500, fontFamily: 'Roboto, sans-serif' }}>{v.label}</div>
              <div className="info-value" style={{ fontWeight: 500, color: '#111827', fontSize: 11 * fontScale, fontFamily: 'Roboto, sans-serif' }}>{v.value}</div>
            </div>
          ))}
        </div>

        {/* Additional Clinical Info */}
        {(medicalHistory?.length > 0 || findings?.length > 0 || investigations?.length > 0 || observations?.length > 0) && (
          <div style={{ alignSelf: 'stretch', padding: '10px 20px', borderBottom: '1px solid var(--medicine-boder)', display: 'flex', flexDirection: 'column', gap: 10, position: 'relative', zIndex: 1 }}>
            {medicalHistory?.length > 0 && (
              <div style={{ display: 'flex', gap: 6 }}>
                <div className="info-label" style={{ minWidth: 100 }}>MEDICAL HISTORY:</div>
                <div className="info-value">{medicalHistory.join(", ")}</div>
              </div>
            )}
            {findings?.length > 0 && (
              <div style={{ display: 'flex', gap: 6 }}>
                <div className="info-label" style={{ minWidth: 100 }}>FINDINGS:</div>
                <div className="info-value">{findings.join(", ")}</div>
              </div>
            )}
            {Array.isArray(observations) && observations.length > 0 && (
              <div style={{ display: 'flex', gap: 6 }}>
                <div className="info-label" style={{ minWidth: 100 }}>OBSERVATIONS:</div>
                <div className="info-value">
                  {observations.map(obs => typeof obs === 'string' ? obs : (obs.text || obs.name || JSON.stringify(obs))).join(", ")}
                </div>
              </div>
            )}
            {investigations?.filter(inv => inv.parameter && inv.parameter.trim()).length > 0 && (
              <div style={{ display: 'flex', gap: 6 }}>
                <div className="info-label" style={{ minWidth: 100 }}>INVESTIGATIONS:</div>
                <div className="info-value">
                  {investigations
                    ?.filter(inv => inv.parameter && inv.parameter.trim())
                    ?.map(inv => {
                      let result = capitalizeFirstLetter(inv.parameter.trim());
                      if (inv.result && inv.result.trim()) result += ` - ${inv.result.trim()}`;
                      if (inv.unit && inv.unit.trim()) result += ` ${inv.unit.trim()}`;
                      return result;
                    })
                    ?.join(", ")}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Rx Symbol */}
        <div style={{ padding: '0 20px', position: 'relative', zIndex: 1 }}>
          <div className="rx-symbol">℞</div>
        </div>

        {/* Prescription Table */}
        <div style={{ flex: 1, padding: '0 20px', position: 'relative', zIndex: 1, overflow: 'hidden' }}>
          <table className="prescription-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: isModern ? '#F1F5F9' : 'rgba(238, 243, 250, 0.7)' }}>
                <th style={{ width: 40, padding: '10px', borderBottom: '1px solid #E2E8F0', textAlign: 'center' }} className="info-label">No.</th>
                <th style={{ padding: '10px', borderBottom: '1px solid #E2E8F0', textAlign: 'left' }} className="info-label">Drug Name</th>
                <th style={{ width: 220, padding: '10px', borderBottom: '1px solid #E2E8F0', textAlign: 'left' }} className="info-label">Instructions</th>
                <th style={{ padding: '10px', borderBottom: '1px solid #E2E8F0', textAlign: 'right' }} className="info-label">Duration</th>
              </tr>
            </thead>
            <tbody>
              {prescription?.map((each, index) => (
                <tr key={index} style={{ minHeight: 51 }}>
                  <td style={{ padding: '12px 10px', borderBottom: '1px solid #E2E8F0', verticalAlign: 'top', textAlign: 'center' }} className="info-value">{index + 1}</td>
                  <td style={{ padding: '12px 10px', borderBottom: '1px solid #E2E8F0', verticalAlign: 'top' }}>
                    <div className="med-name" style={{ fontSize: (isModern ? 11 : 12) * fontScale, fontWeight: isModern ? 700 : 600, color: '#111827' }}>
                      {each.type ? `${each.type.toUpperCase()}. ` : ""}{each.drug_name?.toUpperCase()}
                    </div>
                    {each.composition_name && (
                      <div className="med-composition" style={{ fontSize: 9 * fontScale, color: '#6B7280', marginTop: 2 }}>
                        {each.composition_name.toUpperCase()}
                      </div>
                    )}
                    {(each.unit || each.route_of_administration || each.quantity || each.date_range || each.internal_notes || each.dose_unit_mapping) && (
                      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: 4 }}>
                        {each.unit && (
                          <div style={{ fontSize: 8 * fontScale, background: '#F8FAFC', border: '1px solid #E2E8F0', padding: '1px 5px', borderRadius: 3, color: '#475569', fontWeight: 600 }}>
                            STRENGTH: {each.unit.toUpperCase()}
                          </div>
                        )}
                        {each.route_of_administration && (
                          <div style={{ fontSize: 8 * fontScale, background: '#F8FAFC', border: '1px solid #E2E8F0', padding: '1px 5px', borderRadius: 3, color: '#475569', fontWeight: 600 }}>
                            ROUTE: {each.route_of_administration.toUpperCase()}
                          </div>
                        )}
                        {each.quantity && (
                          <div style={{ fontSize: 8 * fontScale, background: '#F8FAFC', border: '1px solid #E2E8F0', padding: '1px 5px', borderRadius: 3, color: '#475569', fontWeight: 600 }}>
                            QTY: {String(each.quantity).toUpperCase()}
                          </div>
                        )}
                        {each.date_range && (
                          <div style={{ fontSize: 8 * fontScale, background: '#F8FAFC', border: '1px solid #E2E8F0', padding: '1px 5px', borderRadius: 3, color: '#475569', fontWeight: 600 }}>
                            DATES: {each.date_range.toUpperCase()}
                          </div>
                        )}
                        {each.dose_unit_mapping && (
                          <div style={{ fontSize: 8 * fontScale, background: '#F8FAFC', border: '1px solid #E2E8F0', padding: '1px 5px', borderRadius: 3, color: '#475569', fontWeight: 600 }}>
                            DOSE MAPPING: {each.dose_unit_mapping.toUpperCase()}
                          </div>
                        )}
                        {each.internal_notes && (
                          <div style={{ fontSize: 8 * fontScale, background: '#FDF2F8', border: '1px solid #FBCFE8', padding: '1px 5px', borderRadius: 3, color: '#DB2777', fontWeight: 600 }}>
                            NOTE: {each.internal_notes.toUpperCase()}
                          </div>
                        )}
                      </div>
                    )}
                  </td>
                  <td style={{ padding: '12px 10px', borderBottom: '1px solid #E2E8F0', verticalAlign: 'top' }}>
                    <div className="med-instructions" style={{ fontSize: 11 * fontScale, color: '#111827', fontWeight: 600 }}>
                      {each.frequency_obj?.title || each.frequency || "—"}
                    </div>
                    {(each.Intake_obj?.title || each.Intake || each.instructions) && (
                      <div className="med-timing" style={{ fontSize: 10 * fontScale, marginTop: 6 }}>
                        <span style={{ fontWeight: 700, color: '#111827' }}>Timing</span>
                        <span style={{ color: '#6B7280' }}>
                          {" - "}
                          {[
                            each.Intake_obj?.title || each.Intake || "",
                            each.instructions && each.instructions !== (each.Intake_obj?.title || each.Intake) ? each.instructions : ""
                          ].filter(Boolean).join(" (") + (each.instructions && each.instructions !== (each.Intake_obj?.title || each.Intake) ? ")" : "")}
                        </span>
                      </div>
                    )}
                  </td>
                  <td style={{ padding: '12px 10px', borderBottom: '1px solid #E2E8F0', textAlign: 'right', verticalAlign: 'top' }}>
                    <div className="med-name" style={{ fontWeight: 700, fontSize: 11 * fontScale, color: '#111827' }}>
                      {(() => {
                        const num = String(each.durationNumber || '').trim();
                        const dur = String(each.duration || '').trim();
                        if (!num && !dur) return '—';
                        if (!num) return dur;
                        if (!dur) return num;
                        
                        // If dur already contains num at the start (e.g., dur = "5 Days", num = "5")
                        if (dur === num || dur.startsWith(num + ' ') || dur.startsWith(num)) {
                          return dur;
                        }
                        
                        // If num somehow contains dur
                        if (num.endsWith(' ' + dur) || num === dur) {
                          return num;
                        }
                        
                        return `${num} ${dur}`;
                      })()}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Footer Details */}
        <div style={{ padding: '0 20px', position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, flex: 1 }}>
              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                <div className="info-label" style={{ fontWeight: 600 }}>NEXT VISIT</div>
                <div className="info-value">{formatDateWithDay(revisit)}</div>
              </div>
              {tests?.length > 0 && (
                <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                  <div className="info-label" style={{ fontWeight: 600 }}>LAB TESTS</div>
                  <div className="info-value">{tests.join(", ")}</div>
                </div>
              )}
              {advice?.length > 0 && (
                <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                  <div className="info-label" style={{ fontWeight: 600 }}>ADVICE</div>
                  <div className="info-value">{Array.isArray(advice) ? advice.join(", ") : advice}</div>
                </div>
              )}
              {instruction?.length > 0 && (
                <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                  <div className="info-label" style={{ fontWeight: 600 }}>INSTRUCTIONS</div>
                  <div className="info-value">{Array.isArray(instruction) ? instruction.join(", ") : instruction}</div>
                </div>
              )}
              {medicinalNote && (
                <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                  <div className="info-label" style={{ fontWeight: 600 }}>NOTE</div>
                  <div className="info-value">{medicinalNote}</div>
                </div>
              )}
            </div>

            <div style={{ display: 'flex', gap: 15, alignItems: 'center' }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'center', gap: 4 }}>
                <div style={{ fontSize: 15, fontWeight: 800, color: isModern ? '#000000' : '#E11D48' }}>
                  DR. {`${doctor?.first_name || ""} ${doctor?.last_name || ""}`.trim().toUpperCase()}
                </div>
                <div style={{ fontSize: 10, color: '#64748B', fontWeight: 500 }}>(Reg No : {doctor?.registration_no || "—"})</div>
              </div>

              {/* Signature */}
              {signature && (
                <img src={signature} style={{ width: 72, height: 72, objectFit: 'contain' }} alt="Signature" />
              )}

              {/* QR Code */}
              {qrValue && (
                <div style={{ padding: 4, background: '#fff', border: '1px solid #E2E8F0', borderRadius: 4 }}>
                  <QRCodeSVG
                    value={String(qrValue)}
                    size={64}
                    level="L"
                    includeMargin={false}
                  />
                </div>
              )}
            </div>
          </div>
        </div>

        <div style={{ margin: '0 20px', height: '1px', background: 'var(--medicine-boder)' }}></div>

        {/* Footer Section */}
        {shouldRenderFooter && (
          <div style={{ alignSelf: 'stretch', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '10px 0', marginTop: 'auto' }}>
            {hasUploadedFooter ? (
              <img
                src={footerImage}
                style={{
                  width: '540px',
                  height: useFooterHeight && resolvedFooterHeightCm > 0 ? `${resolvedFooterHeightCm}cm` : '86px',
                  objectFit: 'fill',
                  display: 'block'
                }}
                alt="Footer"
              />
            ) : useFooterHeight ? (
              <div style={{ height: `${resolvedFooterHeightCm}cm`, width: '100%' }}></div>
            ) : (
              <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
                {/* Reminder Text */}
                <div style={{ color: '#01549A', fontSize: 13, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span>★</span>
                  <span>परत येताना हा कागद सोबत आणावा.</span>
                  <span>★</span>
                </div>

                {/* Address Bar */}
                <div style={{
                  width: '100%',
                  padding: '10px 20px',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  gap: 30,
                  color: '#000',
                  fontSize: 12,
                  fontWeight: 600
                }}>
                  <div>{clinicDetails?.owner_details_address?.address || "अशोक नगर, पाण्याच्या टाकीसमोर, फाशीपूल, धुळे- 424001"}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                    <span style={{ fontSize: 16 }}>☎</span>
                    <span>: {clinicDetails?.owner_details_address?.public_contact || "(02562) 235007"}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Watermark Overlay - Placed at end with high z-index to avoid clipping */}
        {showBackground && (
          <div style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: isA5 ? '350px' : '450px',
            height: isA5 ? '350px' : '450px',
            zIndex: 10,
            pointerEvents: 'none',
            opacity: watermarkOpacity,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <img
              src={watermarkSrc}
              style={{
                width: '100%',
                height: 'auto',
                display: 'block'
              }}
              alt="Watermark"
            />
          </div>
        )}
      </div>
    </>
  );
}

export default PrescriptionPreview;