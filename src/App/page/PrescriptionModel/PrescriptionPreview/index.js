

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
  
  // Redesigned Default Template
  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;600;700&display=swap');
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
        .info-label-inline { font-weight: 600; color: #333; }
        .info-value-inline { color: #555; }
      `}</style>
      <div
        className="prescription-container"
        id="prescription"
        style={{
          "--rx-font-scale": fontScale,
          fontFamily: "'Roboto', sans-serif",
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
          overflow: 'hidden',
          color: '#111827'
        }}
      >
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
                display: 'flex',
                flexDirection: 'column',
                padding: '30px 40px 10px 40px',
                color: '#1F2937'
              }}>
                <div style={{ fontSize: 18, fontWeight: 700, color: '#111827' }}>
                  {doctor ? `DR. ${[doctor?.first_name, doctor?.middle_name, doctor?.last_name].filter(Boolean).join(" ").toUpperCase()}` : "DR. ABC Nandre"}
                </div>
                <div style={{ color: '#6B7280', fontSize: 14 }}>
                  (Reg No : {doctor?.registration_no || "ABC123"})
                </div>
              </div>
            )}
          </div>
        )}

        {/* Patient Details & Barcode */}
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'flex-start',
          padding: '20px 40px',
          zIndex: 1
        }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 13 }}>
            <div><span style={{ fontWeight: 600 }}>Patient Name :</span> {[patient?.prefix ? mapPatientPrefix[patient?.prefix] : "", patient?.first_name, patient?.middle_name, patient?.last_name].filter(Boolean).join(" ").trim() || "Mr. Navinkumar Sudhir Waghmare"}</div>
            <div style={{ color: '#4B5563' }}>{patient?.gender ? capitalizeFirstLetter(patient?.gender) : "Male"}, {patient?.age || "22"} years</div>
            <div style={{ color: '#4B5563' }}>Date : {date || "01-05-2026"}</div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            {barcodeValue ? (
              <>
                <svg ref={barcodeSvgRef} style={{ height: 40, width: 220 }} />
                <div style={{ fontSize: 10, marginTop: 4, letterSpacing: '1px' }}>
                  ABHA/UHID - {formatAbhaForDisplay(String(barcodeValue))}
                </div>
              </>
            ) : (
              <div style={{
                width: 220, height: 40,
                border: '1.5px dashed #CBD5E1',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: '#94A3B8', fontSize: 10
              }}>ABHA / UHID not linked</div>
            )}
          </div>
        </div>

        {/* Vitals Inline */}
        {vitalsBar.length > 0 && (
          <div style={{
            padding: '0 40px',
            fontSize: 12,
            marginBottom: '20px',
            zIndex: 1,
            lineHeight: '1.5'
          }}>
            <span style={{ fontWeight: 700 }}>Vitals:- </span>
            {vitalsBar.map((v, i) => (
              <span key={i}>
                <span style={{ fontWeight: 600, color: '#374151' }}>{v.label}</span> {v.value}
                {i < vitalsBar.length - 1 && <span style={{ margin: '0 8px', color: '#9CA3AF' }}>|</span>}
              </span>
            ))}
          </div>
        )}

        {/* Symptoms, Diagnosis, Summary */}
        <div style={{ padding: '0 40px', display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13, marginBottom: '20px', zIndex: 1 }}>
          {symptoms?.length > 0 && (
            <div><span style={{ fontWeight: 600 }}>Symptoms :</span> <span style={{ color: '#4B5563' }}>{symptoms.join(", ")}</span></div>
          )}
          {diagnosis?.length > 0 && (
            <div><span style={{ fontWeight: 600 }}>Diagnosis :</span> <span style={{ color: '#4B5563' }}>{diagnosis.join(", ")}</span></div>
          )}
          {summary?.length > 0 && (
            <div><span style={{ fontWeight: 600 }}>Summary :</span> <span style={{ color: '#4B5563' }}>{Array.isArray(summary) ? summary.join(", ") : summary}</span></div>
          )}
        </div>

        {/* Prescription Table */}
        <div style={{ flex: 1, padding: '0 40px', position: 'relative', zIndex: 1, overflow: 'hidden', display: 'flex' }}>
          {/* Rx Symbol */}
          <div style={{ fontSize: 32, fontWeight: 'normal', fontFamily: 'serif', marginRight: '20px', marginTop: '30px' }}>
            &#8471;
          </div>
          <div style={{ flex: 1 }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '10px' }}>
              <thead>
                <tr style={{ borderBottom: 'none' }}>
                  <th style={{ padding: '10px 0', textAlign: 'left', fontWeight: 600, fontSize: 13, color: '#111827' }}>Drug name</th>
                  <th style={{ padding: '10px 0', textAlign: 'center', fontWeight: 600, fontSize: 13, color: '#111827' }}>Dosage</th>
                  <th style={{ padding: '10px 0', textAlign: 'center', fontWeight: 600, fontSize: 13, color: '#111827' }}>Duration</th>
                  <th style={{ padding: '10px 0', textAlign: 'right', fontWeight: 600, fontSize: 13, color: '#111827' }}>Timing</th>
                </tr>
              </thead>
              <tbody>
                {prescription?.map((each, index) => (
                  <tr key={index}>
                    <td style={{ padding: '15px 0', verticalAlign: 'middle', fontSize: 12 }}>
                      <div style={{ fontWeight: 600, color: '#1F2937' }}>
                        {each.type ? `${each.type.toUpperCase()}. ` : ""}{each.drug_name?.toUpperCase()}
                      </div>
                    </td>
                    <td style={{ padding: '15px 0', verticalAlign: 'middle', textAlign: 'center', fontSize: 12 }}>
                      <div style={{ fontWeight: 600, color: '#374151' }}>{each.frequency_obj?.title || each.frequency || "—"}</div>
                      <div style={{ color: '#6B7280', fontSize: 10, marginTop: 4 }}>{(each.Intake_obj?.title || each.Intake || "").toUpperCase()}</div>
                    </td>
                    <td style={{ padding: '15px 0', verticalAlign: 'middle', textAlign: 'center', fontSize: 12, color: '#4B5563' }}>
                      {(() => {
                        const num = String(each.durationNumber || '').trim();
                        const dur = String(each.duration || '').trim();
                        if (!num && !dur) return '—';
                        if (!num) return dur;
                        if (!dur) return num;
                        if (dur === num || dur.startsWith(num + ' ') || dur.startsWith(num)) return dur;
                        if (num.endsWith(' ' + dur) || num === dur) return num;
                        return `${num} ${dur}`;
                      })()}
                    </td>
                    <td style={{ padding: '15px 0', verticalAlign: 'middle', textAlign: 'right', fontSize: 12, color: '#4B5563' }}>
                      {each.instructions || "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Bottom Section (Next Visit, Tests, Advice) */}
        <div style={{ padding: '0 40px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', zIndex: 1, marginBottom: '20px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 12 }}>
            {revisit && (
              <div style={{ display: 'flex', gap: 15 }}>
                <span style={{ color: '#6B7280', width: '80px' }}>NEXT VISIT</span>
                <span style={{ fontWeight: 600, color: '#111827' }}>{formatDateWithDay(revisit)}</span>
              </div>
            )}
            {tests?.length > 0 && (
              <div style={{ display: 'flex', gap: 15 }}>
                <span style={{ color: '#6B7280', width: '80px' }}>LAB TESTS</span>
                <span style={{ fontWeight: 600, color: '#111827' }}>{tests.join(", ")}</span>
              </div>
            )}
            {advice?.length > 0 && (
              <div style={{ display: 'flex', gap: 15 }}>
                <span style={{ color: '#6B7280', width: '80px' }}>ADVICE</span>
                <span style={{ fontWeight: 600, color: '#111827' }}>{Array.isArray(advice) ? advice.join(", ") : advice}</span>
              </div>
            )}
          </div>
          
          <div style={{ display: 'flex', gap: 15, alignItems: 'center' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
              <div style={{ fontSize: 16, fontWeight: 700, color: '#111827' }}>
                {doctor ? `DR. ${[doctor?.first_name, doctor?.middle_name, doctor?.last_name].filter(Boolean).join(" ").toUpperCase()}` : "DR. ABC Nandre"}
              </div>
              <div style={{ color: '#6B7280', fontSize: 12 }}>
                (Reg No : {doctor?.registration_no || "ABC123"})
              </div>
            </div>
            {qrValue && (
              <div style={{ padding: 0 }}>
                <QRCodeSVG value={String(qrValue)} size={70} level="L" includeMargin={false} />
              </div>
            )}
          </div>
        </div>

        {/* Footer Section */}
        {shouldRenderFooter && (
          <div style={{ alignSelf: 'stretch', display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: 'auto', zIndex: 1 }}>
            {hasUploadedFooter ? (
              <img
                src={footerImage}
                style={{ width: '100%', height: useFooterHeight && resolvedFooterHeightCm > 0 ? `${resolvedFooterHeightCm}cm` : '100px', objectFit: 'fill', display: 'block' }}
                alt="Footer"
              />
            ) : useFooterHeight ? (
              <div style={{ height: `${resolvedFooterHeightCm}cm`, width: '100%' }}></div>
            ) : (
              <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 40px', borderTop: '1px solid #E5E7EB' }}>
                {/* Left Mini QR */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 60, height: 60, border: '2px solid #93C5FD', padding: 4 }}>
                  {qrValue ? <QRCodeSVG value={String(qrValue)} size={50} level="L" /> : <div style={{width: 50, height: 50, background: '#EFF6FF'}}></div>}
                </div>
                
                {/* Center Clinic Details */}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, textAlign: 'center', fontSize: 11, fontWeight: 600, color: '#1F2937' }}>
                  <div style={{ fontSize: 14 }}>{clinicDetails?.establishment_name || "KRISHANA CLINIC"}</div>
                  <div>{clinicDetails?.owner_details_address?.address || "BHADANE 1, SAKRI, DHULE, MAHARASHTRA - 713212"}</div>
                  <div>{clinicDetails?.owner_details_address?.public_contact || "8823828323"}</div>
                </div>

                {/* Right Text */}
                <div style={{ color: '#9CA3AF', fontSize: 11, maxWidth: 120, textAlign: 'right' }}>
                  Scan the QR every time you visit your doctor.
                </div>
              </div>
            )}
          </div>
        )}

        {/* Large Central Watermark */}
        {showBackground && (
          <div style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: isA5 ? '350px' : '650px',
            zIndex: 0,
            pointerEvents: 'none',
            opacity: watermarkOpacity,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <img src={watermarkSrc} style={{ width: '100%', height: 'auto', display: 'block' }} alt="Watermark" />
          </div>
        )}
      </div>
    </>
  );
}

export default PrescriptionPreview;
