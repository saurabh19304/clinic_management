import React, { useMemo } from "react";
import defaultWatermark from "../../../assest/images/default_watermark.svg";
import logo from "../../../assest/images/welldone.png";

export default function GrowthChartPreview({
  settings = {},
  data = {},
  printRef = null,
}) {
  const {
    template = "template1",
    growthStandard = "who",
    percentileMode = "percentiles",
    pageSize = "A4",
    orientation = "portrait",
    fontSize = 14,
    topMargin = 0.5,
    bottomMargin = 0.5,
    leftMargin = 1.0,
    rightMargin = 1.0,
    primaryWeightUnit = "kg",
    primaryHeightUnit = "cm",
    showUnitConversions = true,
    showWeightForAge = true,
    showHeightForAge = true,
    showBmiForAge = true,
    showHeadCircumferenceForAge = true,
    showWeightForHeight = true,
    showMeasurementsTable = true,
    showGrowthVelocity = true,
    showNutritionalClassification = true,
    showDoctorAdviceBox = true,
    showPatientBarcode = true,
    showHeaderDetails = true,
    showFooterDetails = true,
    headerHeight = 0,
    useHeaderHeight = false,
    footerHeight = 0,
    useFooterHeight = false,
    headerImage = null,
    footerImage = null,
    useCustomWatermark = true,
    watermarkIntensity = 25,
    fontFamily = "Inter, sans-serif",
    lineHeight = 1.45,
    tableDensity = "normal",
    accentColor = "#0284C7",
    tableStriping = true,
    tableHeaderStyle = "filled",
    borderRadius = 8,
    watermarkType = "logo",
    watermarkText = "GROWTH RECORD",
    watermarkAngle = "diagonal",
    clinicalNotes = "Normal pediatric growth velocity observed. Continued balanced dietary intake recommended.",
    showNextVisitReminder = true,
    signature = null,
    showDoctorSignature = true,
    doctorDesignation = "Consultant Pediatrician",
  } = settings;

  const patient = data?.patient || {};
  const doctor = data?.doctor || {};
  const clinic = data?.clinic || {};
  const records = data?.records || [];
  const nutritional = data?.nutritionalStatus || {};
  const advice = data?.advice || [];

  const latestRecord = records[records.length - 1] || {};

  const isLandscape = orientation === "landscape";
  const isA4 = pageSize === "A4";
  const pageWidth = isLandscape ? (isA4 ? "297mm" : "279mm") : (isA4 ? "210mm" : "216mm");
  const minPageHeight = isLandscape ? (isA4 ? "210mm" : "216mm") : (isA4 ? "297mm" : "279mm");

  const standardTitle = useMemo(() => {
    switch (growthStandard) {
      case "iap":
        return "IAP Pediatric Growth Reference 2015";
      case "cdc":
        return "CDC Clinical Growth Reference";
      case "who":
      default:
        return "WHO Child Growth Standards (0-5 Years)";
    }
  }, [growthStandard]);

  const cellPadding =
    tableDensity === "compact"
      ? "4px 6px"
      : tableDensity === "spacious"
      ? "10px 14px"
      : "7px 10px";

  const themeColor = accentColor || "#0284C7";

  // Unit conversion helpers
  const displayWeight = (kg) => {
    if (!kg) return "—";
    if (primaryWeightUnit === "lbs") {
      const lbs = (kg * 2.20462).toFixed(1);
      return showUnitConversions ? `${lbs} lbs (${kg} kg)` : `${lbs} lbs`;
    }
    return showUnitConversions ? `${kg} kg (${(kg * 2.20462).toFixed(1)} lbs)` : `${kg} kg`;
  };

  const displayHeight = (cm) => {
    if (!cm) return "—";
    if (primaryHeightUnit === "in") {
      const inches = (cm / 2.54).toFixed(1);
      return showUnitConversions ? `${inches} in (${cm} cm)` : `${inches} in`;
    }
    return showUnitConversions ? `${cm} cm (${(cm / 2.54).toFixed(1)} in)` : `${cm} cm`;
  };

  const headerImageUrl = headerImage
    ? typeof headerImage === "string"
      ? headerImage
      : headerImage instanceof File
      ? URL.createObjectURL(headerImage)
      : null
    : null;

  const footerImageUrl = footerImage
    ? typeof footerImage === "string"
      ? footerImage
      : footerImage instanceof File
      ? URL.createObjectURL(footerImage)
      : null
    : null;

  const signatureUrl = signature
    ? typeof signature === "string"
      ? signature
      : signature instanceof File
      ? URL.createObjectURL(signature)
      : null
    : null;

  return (
    <div
      ref={printRef}
      className={`growth-chart-print-sheet template-${template} ${isLandscape ? "landscape" : "portrait"}`}
      style={{
        width: pageWidth,
        minHeight: minPageHeight,
        margin: "0 auto",
        backgroundColor: "#FFFFFF",
        color: "#1E293B",
        boxShadow: "0 10px 30px rgba(0, 0, 0, 0.08)",
        borderRadius: borderRadius ?? 8,
        position: "relative",
        boxSizing: "border-box",
        fontFamily: fontFamily || "'Inter', sans-serif",
        fontSize: `${fontSize}px`,
        lineHeight: lineHeight || 1.45,
        overflow: "hidden",
      }}
    >
      {/* Background Watermark */}
      {useCustomWatermark && (
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: watermarkAngle === "diagonal" ? "translate(-50%, -50%) rotate(-35deg)" : "translate(-50%, -50%)",
            opacity: (Number(watermarkIntensity) || 25) / 100,
            pointerEvents: "none",
            zIndex: 1,
            width: "80%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {watermarkType === "text" ? (
            <div
              style={{
                fontSize: isLandscape ? 48 : 40,
                fontWeight: 900,
                color: "#64748B",
                letterSpacing: "0.2em",
                textTransform: "uppercase",
                whiteSpace: "nowrap",
                userSelect: "none",
              }}
            >
              {watermarkText || "GROWTH RECORD"}
            </div>
          ) : (
            <img src={defaultWatermark} alt="Watermark" style={{ width: "50%", maxWidth: 340, height: "auto" }} />
          )}
        </div>
      )}

      {/* Main Container */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          padding: `${topMargin}cm ${rightMargin}cm ${bottomMargin}cm ${leftMargin}cm`,
          display: "flex",
          flexDirection: "column",
          minHeight: "100%",
          boxSizing: "border-box",
        }}
      >
        {/* Header Section */}
        {showHeaderDetails && (
          <header
            style={{
              borderBottom: "2px solid #0284C7",
              paddingBottom: 14,
              marginBottom: 14,
              height: useHeaderHeight && headerHeight > 0 ? `${headerHeight}px` : "auto",
            }}
          >
            {headerImageUrl ? (
              <img
                src={headerImageUrl}
                alt="Header"
                style={{ width: "100%", maxHeight: headerHeight || 100, objectFit: "contain" }}
              />
            ) : (
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <img src={logo} alt="Logo" style={{ height: 44, objectFit: "contain" }} />
                  <div>
                    <h2
                      style={{
                        margin: 0,
                        fontSize: fontSize + 5,
                        fontWeight: 800,
                        color: "#0369A1",
                        letterSpacing: "-0.01em",
                      }}
                    >
                      {clinic.name}
                    </h2>
                    <div style={{ fontSize: fontSize - 2, color: "#64748B", marginTop: 2 }}>
                      {clinic.address} • Tel: {clinic.phone}
                    </div>
                  </div>
                </div>

                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: fontSize + 1, fontWeight: 700, color: "#0F172A" }}>
                    {doctor.name}
                  </div>
                  <div style={{ fontSize: fontSize - 2, color: "#0284C7", fontWeight: 600 }}>
                    {doctorDesignation || doctor.department}
                  </div>
                  <div style={{ fontSize: fontSize - 3, color: "#64748B" }}>
                    {doctor.qualification} • Reg: {doctor.reg_no}
                  </div>
                </div>
              </div>
            )}
          </header>
        )}

        {/* Title Banner */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            background: "linear-gradient(90deg, #F0F9FF 0%, #E0F2FE 100%)",
            border: "1px solid #BAE6FD",
            borderRadius: 8,
            padding: "8px 16px",
            marginBottom: 14,
          }}
        >
          <div>
            <div style={{ fontSize: fontSize + 2, fontWeight: 800, color: "#0369A1", textTransform: "uppercase" }}>
              Pediatric Growth & Anthropometric Report
            </div>
            <div style={{ fontSize: fontSize - 2, color: "#0284C7", fontWeight: 600 }}>
              Reference Curve: {standardTitle} • Mode: {percentileMode.toUpperCase()}
            </div>
          </div>

          {showPatientBarcode && (
            <div style={{ textAlign: "right" }}>
              <div style={{ fontFamily: "monospace", fontSize: fontSize - 2, fontWeight: 700, color: "#0F172A" }}>
                {patient.uhid}
              </div>
              <div style={{ fontSize: fontSize - 4, color: "#64748B" }}>Hospital Unique ID</div>
            </div>
          )}
        </div>

        {/* Patient Demographics & Latest Anthropometrics */}
        <div
          style={{
            background: "#F8FAFC",
            border: "1px solid #E2E8F0",
            borderRadius: 8,
            padding: "10px 14px",
            marginBottom: 16,
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: "8px 16px",
            fontSize: fontSize - 1,
          }}
        >
          <div>
            <span style={{ color: "#64748B" }}>Child Name:</span>{" "}
            <strong style={{ color: "#0F172A" }}>{patient.name}</strong>
          </div>
          <div>
            <span style={{ color: "#64748B" }}>Gender & Age:</span>{" "}
            <strong>{patient.gender} • {patient.age}</strong>
          </div>
          <div>
            <span style={{ color: "#64748B" }}>Current Weight:</span>{" "}
            <strong style={{ color: "#0369A1" }}>{displayWeight(latestRecord.weight)}</strong>
          </div>
          <div>
            <span style={{ color: "#64748B" }}>Current Height:</span>{" "}
            <strong style={{ color: "#0369A1" }}>{displayHeight(latestRecord.height)}</strong>
          </div>
          <div>
            <span style={{ color: "#64748B" }}>Date of Birth:</span>{" "}
            <span>{patient.dob}</span>
          </div>
          <div>
            <span style={{ color: "#64748B" }}>Current BMI:</span>{" "}
            <strong>{latestRecord.bmi} kg/m²</strong> (50th %ile)
          </div>
          <div>
            <span style={{ color: "#64748B" }}>Head Circ. (OFC):</span>{" "}
            <strong>{latestRecord.ofc} cm</strong>
          </div>
          <div>
            <span style={{ color: "#64748B" }}>Guardian:</span>{" "}
            <span>{patient.father_name}</span>
          </div>
        </div>

        {/* Growth Velocity & Summary Gauges */}
        {showGrowthVelocity && (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: 12,
              marginBottom: 16,
            }}
          >
            <div
              style={{
                border: "1px solid #BAE6FD",
                borderRadius: 8,
                padding: "10px 14px",
                background: "#F0F9FF",
              }}
            >
              <div style={{ fontSize: fontSize - 2, color: "#0369A1", fontWeight: 700 }}>
                Weight-for-Age (WFA)
              </div>
              <div style={{ fontSize: fontSize + 4, fontWeight: 800, color: "#0284C7", marginTop: 2 }}>
                {latestRecord.weightPercentile || "52nd %ile"}
              </div>
              <div style={{ fontSize: fontSize - 3, color: "#0369A1", marginTop: 2 }}>
                ✓ Tracking healthy 50th median trajectory
              </div>
            </div>

            <div
              style={{
                border: "1px solid #BBF7D0",
                borderRadius: 8,
                padding: "10px 14px",
                background: "#F0FDF4",
              }}
            >
              <div style={{ fontSize: fontSize - 2, color: "#15803D", fontWeight: 700 }}>
                Height-for-Age (HFA)
              </div>
              <div style={{ fontSize: fontSize + 4, fontWeight: 800, color: "#16A34A", marginTop: 2 }}>
                {latestRecord.heightPercentile || "55th %ile"}
              </div>
              <div style={{ fontSize: fontSize - 3, color: "#15803D", marginTop: 2 }}>
                ✓ No stunting. Linear height gain optimal
              </div>
            </div>

            <div
              style={{
                border: "1px solid #E9D5FF",
                borderRadius: 8,
                padding: "10px 14px",
                background: "#FAF5FF",
              }}
            >
              <div style={{ fontSize: fontSize - 2, color: "#7E22CE", fontWeight: 700 }}>
                Weight Velocity
              </div>
              <div style={{ fontSize: fontSize + 4, fontWeight: 800, color: "#9333EA", marginTop: 2 }}>
                +400g / month
              </div>
              <div style={{ fontSize: fontSize - 3, color: "#7E22CE", marginTop: 2 }}>
                Steady physiological growth pace
              </div>
            </div>
          </div>
        )}

        {/* Growth Curves Visual Graphic (SVG Emulation of WHO curves with patient trajectory) */}
        {(showWeightForAge || showHeightForAge) && (
          <div
            style={{
              border: "1px solid #CBD5E1",
              borderRadius: 8,
              padding: 14,
              background: "#FFFFFF",
              marginBottom: 16,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
              <strong style={{ color: "#0369A1", fontSize: fontSize }}>
                WHO Percentile Growth Trajectory Curves (0 to 12 Months)
              </strong>
              <div style={{ display: "flex", gap: 14, fontSize: fontSize - 3 }}>
                <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                  <span style={{ width: 12, height: 2, background: "#EF4444", display: "inline-block" }} /> 97th / 3rd (Alert)
                </span>
                <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                  <span style={{ width: 12, height: 2, background: "#10B981", display: "inline-block" }} /> 50th Median
                </span>
                <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                  <span style={{ width: 8, height: 8, background: "#2563EB", borderRadius: "50%", display: "inline-block" }} /> Patient Plot
                </span>
              </div>
            </div>

            {/* SVG Interactive Chart Curve */}
            <svg viewBox="0 0 700 180" style={{ width: "100%", height: 160, overflow: "visible" }}>
              {/* Grid lines */}
              <line x1="50" y1="20" x2="680" y2="20" stroke="#F1F5F9" strokeWidth="1" />
              <line x1="50" y1="60" x2="680" y2="60" stroke="#F1F5F9" strokeWidth="1" />
              <line x1="50" y1="100" x2="680" y2="100" stroke="#F1F5F9" strokeWidth="1" />
              <line x1="50" y1="140" x2="680" y2="140" stroke="#CBD5E1" strokeWidth="1.5" />
              <line x1="50" y1="20" x2="50" y2="140" stroke="#CBD5E1" strokeWidth="1.5" />

              {/* Curve: 97th percentile */}
              <path
                d="M 50 95 Q 200 60 400 35 T 680 15"
                fill="none"
                stroke="#FCA5A5"
                strokeWidth="1.5"
                strokeDasharray="4 2"
              />
              {/* Curve: 50th median */}
              <path
                d="M 50 115 Q 200 85 400 60 T 680 40"
                fill="none"
                stroke="#10B981"
                strokeWidth="2.5"
              />
              {/* Curve: 3rd percentile */}
              <path
                d="M 50 135 Q 200 115 400 95 T 680 75"
                fill="none"
                stroke="#FCA5A5"
                strokeWidth="1.5"
                strokeDasharray="4 2"
              />

              {/* Patient points plotted */}
              {/* Birth: 3.2kg */}
              <circle cx="50" cy="115" r="5" fill="#2563EB" stroke="#FFFFFF" strokeWidth="1.5" />
              {/* 1.5 mo: 4.6kg */}
              <circle cx="130" cy="104" r="5" fill="#2563EB" stroke="#FFFFFF" strokeWidth="1.5" />
              {/* 3.5 mo: 6.3kg */}
              <circle cx="230" cy="90" r="5" fill="#2563EB" stroke="#FFFFFF" strokeWidth="1.5" />
              {/* 6.0 mo: 7.7kg */}
              <circle cx="360" cy="77" r="5" fill="#2563EB" stroke="#FFFFFF" strokeWidth="1.5" />
              {/* 9.0 mo: 8.9kg */}
              <circle cx="520" cy="67" r="6" fill="#1D4ED8" stroke="#FFFFFF" strokeWidth="2" />

              {/* Trajectory line connecting patient dots */}
              <path
                d="M 50 115 L 130 104 L 230 90 L 360 77 L 520 67"
                fill="none"
                stroke="#2563EB"
                strokeWidth="2"
              />

              {/* X Axis Month Labels */}
              <text x="50" y="160" fontSize="10" fill="#64748B" textAnchor="middle">Birth</text>
              <text x="130" y="160" fontSize="10" fill="#64748B" textAnchor="middle">1.5m</text>
              <text x="230" y="160" fontSize="10" fill="#64748B" textAnchor="middle">3.5m</text>
              <text x="360" y="160" fontSize="10" fill="#64748B" textAnchor="middle">6m</text>
              <text x="520" y="160" fontSize="10" fill="#1E40AF" fontWeight="bold" textAnchor="middle">9m (Current)</text>
              <text x="680" y="160" fontSize="10" fill="#64748B" textAnchor="middle">12m</text>

              {/* Y Axis Unit Label */}
              <text x="40" y="18" fontSize="10" fill="#64748B" textAnchor="end">Weight ({primaryWeightUnit})</text>
            </svg>
          </div>
        )}

        {/* Historical Measurements Table */}
        {showMeasurementsTable && (
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontWeight: 700, color: themeColor, marginBottom: 6, fontSize: fontSize }}>
              Anthropometric Measurements History
            </div>
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                fontSize: fontSize - 1,
              }}
            >
              <thead>
                <tr style={{ background: tableHeaderStyle === "filled" ? themeColor : "#F8FAFC", color: tableHeaderStyle === "filled" ? "#FFFFFF" : "#1E293B", borderBottom: `2px solid ${themeColor}` }}>
                  <th style={{ padding: cellPadding, textAlign: "left" }}>Visit Date</th>
                  <th style={{ padding: cellPadding, textAlign: "center" }}>Age (Months)</th>
                  <th style={{ padding: cellPadding, textAlign: "center" }}>Weight</th>
                  <th style={{ padding: cellPadding, textAlign: "center" }}>Height / Length</th>
                  <th style={{ padding: cellPadding, textAlign: "center" }}>BMI</th>
                  <th style={{ padding: cellPadding, textAlign: "center" }}>Head Circ. (OFC)</th>
                  <th style={{ padding: cellPadding, textAlign: "center" }}>Nutritional Status</th>
                  <th style={{ padding: cellPadding, textAlign: "left" }}>Clinical Remarks</th>
                </tr>
              </thead>
              <tbody>
                {records.map((r, idx) => (
                  <tr
                    key={idx}
                    style={{
                      background: tableStriping && idx % 2 === 1 ? "#F8FAFC" : "#FFFFFF",
                      borderBottom: "1px solid #E2E8F0",
                    }}
                  >
                    <td style={{ padding: cellPadding, fontWeight: 600, color: "#0F172A" }}>
                      {r.date}
                    </td>
                    <td style={{ padding: cellPadding, textAlign: "center", color: "#475569" }}>
                      {r.ageMonths} mo
                    </td>
                    <td style={{ padding: cellPadding, textAlign: "center", fontWeight: 700, color: themeColor }}>
                      {displayWeight(r.weight)}
                    </td>
                    <td style={{ padding: cellPadding, textAlign: "center", fontWeight: 600 }}>
                      {displayHeight(r.height)}
                    </td>
                    <td style={{ padding: cellPadding, textAlign: "center" }}>
                      {r.bmi} kg/m²
                    </td>
                    <td style={{ padding: cellPadding, textAlign: "center" }}>
                      {r.ofc} cm
                    </td>
                    <td style={{ padding: "7px 8px", textAlign: "center" }}>
                      <span
                        style={{
                          background: "#DCFCE7",
                          color: "#15803D",
                          padding: "2px 8px",
                          borderRadius: 12,
                          fontWeight: 700,
                          fontSize: fontSize - 3,
                        }}
                      >
                        {r.status}
                      </span>
                    </td>
                    <td style={{ padding: "7px 10px", color: "#64748B", fontSize: fontSize - 2 }}>
                      {r.notes}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Nutritional Classification & Pediatric Advice */}
        {showNutritionalClassification && (
          <div
            style={{
              background: "#F8FAFC",
              border: "1px solid #E2E8F0",
              borderRadius: 8,
              padding: 12,
              marginBottom: 14,
              fontSize: fontSize - 1,
            }}
          >
            <div style={{ fontWeight: 700, color: "#0369A1", marginBottom: 6 }}>
              Comprehensive Nutritional Assessment (WHO Guidelines)
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
              <div>
                <strong>Wasting (WFL):</strong>{" "}
                <span style={{ color: "#16A34A" }}>{nutritional.wasting}</span>
              </div>
              <div>
                <strong>Stunting (HFA):</strong>{" "}
                <span style={{ color: "#16A34A" }}>{nutritional.stunting}</span>
              </div>
              <div>
                <strong>Underweight (WFA):</strong>{" "}
                <span style={{ color: "#16A34A" }}>{nutritional.underweight}</span>
              </div>
            </div>
          </div>
        )}

        {showDoctorAdviceBox && (
          <div
            style={{
              background: "#FEFCE8",
              border: "1px solid #FEF08A",
              borderRadius: 8,
              padding: 12,
              marginBottom: 16,
              fontSize: fontSize - 1,
            }}
          >
            <div style={{ fontWeight: 700, color: "#854D0E", marginBottom: 4 }}>
              Pediatrician Advice & Developmental Guidance
            </div>
            {clinicalNotes && (
              <div style={{ marginBottom: 6, color: "#713F12", fontWeight: 500 }}>
                {clinicalNotes}
              </div>
            )}
            <ul style={{ margin: 0, paddingLeft: 18, color: "#713F12" }}>
              {advice.map((item, i) => (
                <li key={i} style={{ marginBottom: 2 }}>{item}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Next Growth Follow-Up Reminder */}
        {showNextVisitReminder && (
          <div
            style={{
              padding: "7px 12px",
              borderRadius: 6,
              backgroundColor: "#F0F9FF",
              border: "1px solid #BAE6FD",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              fontSize: fontSize - 2,
              color: "#0369A1",
              marginBottom: 10,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 6, fontWeight: 600 }}>
              <span>📏 Next Growth & Velocity Assessment:</span>
              <span style={{ textDecoration: "underline", fontWeight: 700 }}>20 Dec 2026 (At 12 Months Milestone)</span>
            </div>
            <span style={{ fontSize: fontSize - 3, fontWeight: 500 }}>Follow-up in 60 days</span>
          </div>
        )}

        {/* Doctor Verification & Sign-off Footer */}
        <div
          style={{
            marginTop: "auto",
            paddingTop: 12,
            borderTop: "1.5px solid #E2E8F0",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
          }}
        >
          <div style={{ fontSize: fontSize - 3, color: "#64748B", maxWidth: 300 }}>
            This growth report is plotted in compliance with {standardTitle}. Measurements reflect validated clinic stadiometer & infantometer scales.
          </div>

          {showDoctorSignature && (
            <div style={{ textAlign: "center", minWidth: 160 }}>
              {signatureUrl ? (
                <img
                  src={signatureUrl}
                  alt="Doctor Signature"
                  style={{ maxHeight: 42, marginBottom: 4 }}
                />
              ) : (
                <div
                  style={{
                    height: 36,
                    borderBottom: "1px dashed #94A3B8",
                    marginBottom: 4,
                  }}
                />
              )}
              <div style={{ fontSize: fontSize - 1, fontWeight: 700, color: "#0F172A" }}>
                {doctor.name}
              </div>
              <div style={{ fontSize: fontSize - 3, color: "#64748B" }}>
                {doctorDesignation}
              </div>
            </div>
          )}
        </div>

        {/* Footer Details */}
        {showFooterDetails && (
          <footer
            style={{
              marginTop: 10,
              paddingTop: 8,
              borderTop: "1px solid #CBD5E1",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              fontSize: fontSize - 3,
              color: "#64748B",
              height: useFooterHeight && footerHeight > 0 ? `${footerHeight}px` : "auto",
            }}
          >
            {footerImageUrl ? (
              <img
                src={footerImageUrl}
                alt="Footer"
                style={{ width: "100%", maxHeight: footerHeight || 60, objectFit: "contain" }}
              />
            ) : (
              <>
                <div>
                  <strong>{clinic.name}</strong> • {clinic.address}
                </div>
                <div>
                  Generated on {new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })} • Page 1 of 1
                </div>
              </>
            )}
          </footer>
        )}
      </div>
    </div>
  );
}
