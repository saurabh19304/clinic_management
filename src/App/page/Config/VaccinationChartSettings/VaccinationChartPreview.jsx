import React, { useMemo } from "react";
import { QRCodeSVG } from "qrcode.react";
import defaultWatermark from "../../../assest/images/default_watermark.svg";
import logo from "../../../assest/images/welldone.png";
import { resolvePatientBarcodeRaw, formatUhidStandard } from "../../../utils/prescriptionBarcode";

export default function VaccinationChartPreview({
  settings = {},
  data = {},
  printRef = null,
}) {
  const {
    template = "template1",
    scheduleStandard = "iap",
    pageSize = "A4",
    orientation = "landscape",
    fontSize = 13,
    topMargin = 0.8,
    bottomMargin = 0.8,
    leftMargin = 1.0,
    rightMargin = 1.0,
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
    lineHeight = 1.4,
    tableDensity = "normal",
    accentColor = "#0F172A",
    tableStriping = true,
    tableHeaderStyle = "filled",
    borderRadius = 8,
    watermarkType = "logo",
    watermarkText = "WELLDONE CLINIC",
    watermarkAngle = "diagonal",
    doctorDesignation = "Consultant Pediatrician",
    qrCodeLabel = "Scan to verify digital record",
    parentInstructions = "Please bring this card on every immunization visit. Report any adverse reactions promptly.",
    showNextVisitReminder = true,
    showDoctorSignature = true,
    showQrCode = true,
    signature = null,
    showBrandName = true,
    showBatchNumber = true,
    showGivenBy = true,
    showSiteAndRoute = true,
    showAdverseReactionNotes = true,
    showUpcomingAlerts = true,
    showOptionalVaccines = true,
    highlightCurrentAgeGroup = true,
    showCompletedDoseProgress = true,
  } = settings;

  const patient = data?.patient || {};
  const doctor = data?.doctor || {};
  const clinic = data?.clinic || {};
  const rawDoses = data?.vaccineDoses || [];

  const filteredDoses = useMemo(() => {
    if (!showOptionalVaccines) {
      return rawDoses.filter((d) => !d.optional);
    }
    return rawDoses;
  }, [rawDoses, showOptionalVaccines]);

  const totalDoses = filteredDoses.length;
  const completedDoses = filteredDoses.filter((d) => d.status === "done").length;
  const progressPercent = totalDoses > 0 ? Math.round((completedDoses / totalDoses) * 100) : 0;

  const isLandscape = orientation === "landscape";
  const isA4 = pageSize === "A4";

  // Dimension styling in mm for standard print emulation
  const pageWidth = isLandscape ? (isA4 ? "297mm" : "279mm") : (isA4 ? "210mm" : "216mm");
  const minPageHeight = isLandscape ? (isA4 ? "210mm" : "216mm") : (isA4 ? "297mm" : "279mm");

  const standardBadge = useMemo(() => {
    switch (scheduleStandard) {
      case "nis":
        return "National Immunization Schedule (UIP India)";
      case "who":
        return "WHO Global Immunization Standard";
      case "cdc":
        return "CDC Advisory Committee Schedule";
      case "iap":
      default:
        return "IAP Pediatric Immunization Standard 2025-26";
    }
  }, [scheduleStandard]);

  const cellPadding =
    tableDensity === "compact"
      ? "3px 6px"
      : tableDensity === "spacious"
      ? "9px 12px"
      : "6px 8px";

  const themeColor = accentColor || "#18181B";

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
      className={`vaccination-chart-print-sheet template-${template} ${isLandscape ? "landscape" : "portrait"}`}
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
        lineHeight: lineHeight || 1.4,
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
              {watermarkText || "WELLDONE CLINIC"}
            </div>
          ) : (
            <img src={defaultWatermark} alt="Watermark" style={{ width: "55%", maxWidth: 360, height: "auto" }} />
          )}
        </div>
      )}

      {/* Main Content Area */}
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
              borderBottom: "2px solid #CBD5E1",
              paddingBottom: 14,
              marginBottom: 16,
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
                        color: "#0F172A",
                        letterSpacing: "-0.01em",
                      }}
                    >
                      {clinic.name}
                    </h2>
                    <div style={{ fontSize: fontSize - 2, color: "#64748B", marginTop: 2 }}>
                      {clinic.address} • Phone: {clinic.phone}
                    </div>
                  </div>
                </div>

                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: fontSize + 1, fontWeight: 700, color: "#0F172A" }}>
                    {doctor.name}
                  </div>
                  <div style={{ fontSize: fontSize - 2, color: "#475569" }}>{doctor.qualification}</div>
                  <div style={{ fontSize: fontSize - 3, color: "#64748B" }}>
                    Reg No: <span style={{ fontWeight: 600 }}>{doctor.reg_no}</span> • {doctor.department}
                  </div>
                </div>
              </div>
            )}
          </header>
        )}

        {/* Chart Title & Standards Banner */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            background: "#F8FAFC",
            border: "1px solid #E4E4E7",
            borderRadius: 8,
            padding: "8px 16px",
            marginBottom: 14,
          }}
        >
          <div>
            <div style={{ fontSize: fontSize + 3, fontWeight: 800, color: "#0F172A", textTransform: "uppercase", letterSpacing: "0.04em" }}>
              Official Pediatric Immunization Record
            </div>
            <div style={{ fontSize: fontSize - 2, color: "#52525B", fontWeight: 600 }}>
              Standards: {standardBadge}
            </div>
          </div>

          {showCompletedDoseProgress && (
            <div style={{ textAlign: "right", display: "flex", alignItems: "center", gap: 12 }}>
              <div>
                <div style={{ fontSize: fontSize - 2, color: "#475569", fontWeight: 500 }}>
                  Completion Status: <strong>{completedDoses} / {totalDoses}</strong> doses ({progressPercent}%)
                </div>
                <div
                  style={{
                    width: 140,
                    height: 8,
                    background: "#E2E8F0",
                    borderRadius: 99,
                    overflow: "hidden",
                    marginTop: 3,
                  }}
                >
                  <div
                    style={{
                      width: `${progressPercent}%`,
                      height: "100%",
                      background: "#059669",
                      borderRadius: 99,
                    }}
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Patient Demographic Card */}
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
            <span style={{ color: "#64748B", fontWeight: 500 }}>Child Name:</span>{" "}
            <strong style={{ color: "#0F172A" }}>{patient.name}</strong>
          </div>
          <div>
            <span style={{ color: "#64748B", fontWeight: 500 }}>ABHA / UHID:</span>{" "}
            <strong style={{ color: "#0F172A" }}>
              {formatUhidStandard(
                resolvePatientBarcodeRaw(patient) ||
                  patient.uhid ||
                  patient.patient_uhid ||
                  patient.abha_number ||
                  patient.abha
              ) || patient.uhid || "—"}
            </strong>
          </div>
          <div>
            <span style={{ color: "#64748B", fontWeight: 500 }}>Date of Birth:</span>{" "}
            <strong>{patient.dob}</strong> (Age: {patient.age})
          </div>
          <div>
            <span style={{ color: "#64748B", fontWeight: 500 }}>Gender & Blood:</span>{" "}
            <strong>{patient.gender} • {patient.blood_group}</strong>
          </div>
          <div>
            <span style={{ color: "#64748B", fontWeight: 500 }}>Parent / Guardian:</span>{" "}
            <span>{patient.father_name} / {patient.mother_name}</span>
          </div>
          <div>
            <span style={{ color: "#64748B", fontWeight: 500 }}>Contact:</span>{" "}
            <span>{patient.phone}</span>
          </div>
          <div style={{ gridColumn: "span 2" }}>
            <span style={{ color: "#64748B", fontWeight: 500 }}>Address:</span>{" "}
            <span style={{ color: "#334155" }}>{patient.address}</span>
          </div>
        </div>

        {/* =========================================================================
            TEMPLATE RENDERING LOGIC
           ========================================================================= */}
        {template === "template2" ? (
          /* TEMPLATE 2: Modern Milestone Cards */
          <div style={{ display: "grid", gridTemplateColumns: isLandscape ? "repeat(4, 1fr)" : "repeat(2, 1fr)", gap: 12, marginBottom: 16 }}>
            {filteredDoses.map((d, idx) => {
              const isDone = d.status === "done";
              return (
                <div
                  key={idx}
                  style={{
                    border: `1px solid ${isDone ? "#86EFAC" : "#E4E4E7"}`,
                    background: isDone ? "#F0FDF4" : "#FFFFFF",
                    borderRadius: 8,
                    padding: 10,
                    boxShadow: "0 1px 3px rgba(0,0,0,0.03)",
                    position: "relative",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 6 }}>
                    <div>
                      <div style={{ fontWeight: 800, color: isDone ? "#065F46" : "#18181B", fontSize: fontSize }}>
                        {d.vaccine}
                      </div>
                      <div style={{ fontSize: fontSize - 3, color: "#64748B" }}>
                        {d.doseName} • <strong>{d.ageMilestone.toUpperCase()}</strong>
                      </div>
                    </div>
                    <span
                      style={{
                        fontSize: fontSize - 4,
                        padding: "2px 7px",
                        borderRadius: 6,
                        fontWeight: 700,
                        background: isDone ? "#059669" : "#52525B",
                        color: "#FFFFFF",
                      }}
                    >
                      {isDone ? "VACCINATED" : "SCHEDULED"}
                    </span>
                  </div>

                  <div style={{ fontSize: fontSize - 2, color: "#334155" }}>
                    <div>
                      <strong>Date:</strong> {isDone ? d.givenDate : `Due: ${d.dueDate}`}
                    </div>
                    {showBrandName && d.brand && (
                      <div style={{ marginTop: 2, color: "#475569" }}>
                        <strong>Brand:</strong> {d.brand}
                      </div>
                    )}
                    {showBatchNumber && isDone && d.batch && (
                      <div style={{ fontSize: fontSize - 3, color: "#64748B" }}>
                        Lot/Batch: <code>{d.batch}</code>
                      </div>
                    )}
                    {showGivenBy && isDone && d.givenBy && (
                      <div style={{ fontSize: fontSize - 3, color: "#047857" }}>
                        By: {d.givenBy}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : template === "template3" ? (
          /* TEMPLATE 3: Official Immunization Certificate Layout */
          <div
            style={{
              border: "2px solid #18181B",
              borderRadius: 8,
              padding: 16,
              background: "#FFFFFF",
              marginBottom: 16,
            }}
          >
            <div style={{ textAlign: "center", marginBottom: 14 }}>
              <div style={{ fontSize: fontSize + 4, fontWeight: 800, color: "#18181B", textTransform: "uppercase" }}>
                Pediatric Certificate of Vaccination
              </div>
              <div style={{ fontSize: fontSize - 2, color: "#64748B" }}>
                Certified under the Indian Academy of Pediatrics Immunization Regulations
              </div>
            </div>

            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: fontSize - 1 }}>
              <thead>
                <tr style={{ background: "#18181B", color: "#FFFFFF" }}>
                  <th style={{ padding: "8px 10px", textAlign: "left", border: "1px solid #27272A" }}>Vaccine Name</th>
                  <th style={{ padding: "8px 10px", textAlign: "center", border: "1px solid #27272A" }}>Dose / Stage</th>
                  <th style={{ padding: "8px 10px", textAlign: "center", border: "1px solid #27272A" }}>Date Given</th>
                  {showBrandName && <th style={{ padding: "8px 10px", textAlign: "left", border: "1px solid #27272A" }}>Brand Name</th>}
                  {showBatchNumber && <th style={{ padding: "8px 10px", textAlign: "left", border: "1px solid #27272A" }}>Batch Number</th>}
                  {showGivenBy && <th style={{ padding: "8px 10px", textAlign: "left", border: "1px solid #27272A" }}>Administered By</th>}
                  <th style={{ padding: "8px 10px", textAlign: "center", border: "1px solid #27272A" }}>Verified Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredDoses.map((d, idx) => {
                  const isDone = d.status === "done";
                  return (
                    <tr key={idx} style={{ background: idx % 2 === 0 ? "#F8FAFC" : "#FFFFFF" }}>
                      <td style={{ padding: "7px 10px", border: "1px solid #CBD5E1", fontWeight: 700, color: "#0F172A" }}>
                        {d.vaccine}
                      </td>
                      <td style={{ padding: "7px 10px", border: "1px solid #CBD5E1", textAlign: "center", color: "#475569" }}>
                        {d.doseName}
                      </td>
                      <td style={{ padding: "7px 10px", border: "1px solid #CBD5E1", textAlign: "center", fontWeight: isDone ? 700 : 400 }}>
                        {isDone ? d.givenDate : <span style={{ color: "#94A3B8" }}>Pending ({d.dueDate})</span>}
                      </td>
                      {showBrandName && (
                        <td style={{ padding: "7px 10px", border: "1px solid #CBD5E1", color: "#334155" }}>
                          {d.brand || "—"}
                        </td>
                      )}
                      {showBatchNumber && (
                        <td style={{ padding: "7px 10px", border: "1px solid #CBD5E1", fontFamily: "monospace", fontSize: fontSize - 2 }}>
                          {d.batch || "—"}
                        </td>
                      )}
                      {showGivenBy && (
                        <td style={{ padding: "7px 10px", border: "1px solid #CBD5E1", color: "#047857" }}>
                          {d.givenBy || "—"}
                        </td>
                      )}
                      <td style={{ padding: "7px 10px", border: "1px solid #CBD5E1", textAlign: "center" }}>
                        <span
                          style={{
                            display: "inline-block",
                            padding: "2px 8px",
                            borderRadius: 4,
                            fontWeight: 700,
                            fontSize: fontSize - 3,
                            color: isDone ? "#065F46" : "#854D0E",
                            background: isDone ? "#D1FAE5" : "#FEF9C3",
                          }}
                        >
                          {isDone ? "✓ COMPLETED" : "SCHEDULED"}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          /* TEMPLATE 1 (Default Clinical Matrix) & TEMPLATE 4 (Compact Table) */
          <div style={{ marginBottom: 16 }}>
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                fontSize: template === "template4" ? fontSize - 2 : fontSize - 1,
              }}
            >
              <thead>
                <tr style={{
                  background: tableHeaderStyle === "outline" ? "#FFFFFF" : (themeColor || "#18181B"),
                  color: tableHeaderStyle === "outline" ? "#18181B" : "#FFFFFF",
                  borderBottom: tableHeaderStyle === "outline" ? "2px solid #18181B" : undefined,
                }}>
                  <th style={{ padding: "8px 10px", textAlign: "left", width: "16%" }}>Vaccine</th>
                  <th style={{ padding: "8px 8px", textAlign: "center", width: "11%" }}>Milestone</th>
                  <th style={{ padding: "8px 8px", textAlign: "center", width: "10%" }}>Status</th>
                  <th style={{ padding: "8px 8px", textAlign: "center", width: "13%" }}>Given / Due</th>
                  {showBrandName && <th style={{ padding: "8px 8px", textAlign: "left", width: "16%" }}>Brand / Manufacturer</th>}
                  {showBatchNumber && <th style={{ padding: "8px 8px", textAlign: "left", width: "12%" }}>Batch / Lot</th>}
                  {showSiteAndRoute && <th style={{ padding: "8px 8px", textAlign: "left", width: "14%" }}>Route & Site</th>}
                  {showGivenBy && <th style={{ padding: "8px 8px", textAlign: "left", width: "12%" }}>Given By</th>}
                  {showAdverseReactionNotes && <th style={{ padding: "8px 8px", textAlign: "left", width: "16%" }}>Clinical Notes</th>}
                </tr>
              </thead>
              <tbody>
                {filteredDoses.map((d, idx) => {
                  const isDone = d.status === "done";
                  return (
                    <tr
                      key={idx}
                      style={{
                        background: idx % 2 === 0 ? "#FFFFFF" : "#F8FAFC",
                        borderBottom: "1px solid #E2E8F0",
                      }}
                    >
                      <td style={{ padding: "7px 10px", fontWeight: 700, color: "#18181B" }}>
                        {d.vaccine}
                        <div style={{ fontSize: fontSize - 4, color: "#64748B", fontWeight: 400 }}>
                          {d.doseName}
                        </div>
                      </td>
                      <td style={{ padding: "7px 8px", textAlign: "center" }}>
                        <span
                          style={{
                            background: "#F4F4F5",
                            color: "#27272A",
                            padding: "2px 6px",
                            borderRadius: 6,
                            fontWeight: 600,
                            fontSize: fontSize - 3,
                          }}
                        >
                          {d.ageMilestone.toUpperCase()}
                        </span>
                      </td>
                      <td style={{ padding: "7px 8px", textAlign: "center" }}>
                        <span
                          style={{
                            display: "inline-block",
                            padding: "2px 8px",
                            borderRadius: 12,
                            fontSize: fontSize - 3,
                            fontWeight: 700,
                            background: isDone ? "#DEF7EC" : "#FEF3C7",
                            color: isDone ? "#03543F" : "#92400E",
                          }}
                        >
                          {isDone ? "GIVEN" : "DUE"}
                        </span>
                      </td>
                      <td style={{ padding: "7px 8px", textAlign: "center", fontWeight: isDone ? 700 : 500, color: isDone ? "#0F172A" : "#D97706" }}>
                        {isDone ? d.givenDate : d.dueDate}
                      </td>
                      {showBrandName && (
                        <td style={{ padding: "7px 8px", color: "#334155" }}>
                          {d.brand || "—"}
                        </td>
                      )}
                      {showBatchNumber && (
                        <td style={{ padding: "7px 8px", fontFamily: "monospace", fontSize: fontSize - 3 }}>
                          {d.batch || "—"}
                        </td>
                      )}
                      {showSiteAndRoute && (
                        <td style={{ padding: "7px 8px", color: "#475569", fontSize: fontSize - 2 }}>
                          {d.route || "—"}
                        </td>
                      )}
                      {showGivenBy && (
                        <td style={{ padding: "7px 8px", color: "#047857", fontSize: fontSize - 2 }}>
                          {d.givenBy || "—"}
                        </td>
                      )}
                      {showAdverseReactionNotes && (
                        <td style={{ padding: "7px 8px", color: "#64748B", fontSize: fontSize - 3 }}>
                          {d.notes || "No adverse events reported"}
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Next Scheduled Visit Reminder Banner */}
        {showNextVisitReminder && (
          <div
            style={{
              marginTop: 10,
              padding: "7px 12px",
              borderRadius: 6,
              backgroundColor: "#FEF3C7",
              border: "1px solid #FDE68A",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              fontSize: fontSize - 2,
              color: "#92400E",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 6, fontWeight: 600 }}>
              <span>📅 Next Scheduled Vaccination:</span>
              <span style={{ textDecoration: "underline", fontWeight: 700 }}>15 Nov 2026 (At 9 Months - Measles & MMR-1)</span>
            </div>
            <span style={{ fontSize: fontSize - 3, fontWeight: 500 }}>Due in 24 days</span>
          </div>
        )}

        {/* Parent Advisory / Clinical Instructions */}
        {parentInstructions && (
          <div
            style={{
              marginTop: 8,
              padding: "6px 10px",
              borderRadius: 6,
              backgroundColor: "#F8FAFC",
              border: "1px dashed #CBD5E1",
              fontSize: fontSize - 3,
              color: "#475569",
              lineHeight: 1.4,
            }}
          >
            <strong style={{ color: "#1E293B" }}>Parent Advisory:</strong> {parentInstructions}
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
          {showQrCode ? (
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <QRCodeSVG
                value={`https://welldonehealth.com/verify/vaccine?patient=${patient.uhid}&doctor=${doctor.reg_no}`}
                size={54}
                level="M"
              />
              <div style={{ fontSize: fontSize - 4, color: "#64748B", maxWidth: 170 }}>
                {qrCodeLabel || "Scan to verify digital vaccination certificate and authentic clinic batch records."}
              </div>
            </div>
          ) : (
            <div />
          )}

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
                {doctorDesignation || "Pediatrician / Authorized Signatory"}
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
                  <strong>{clinic.name}</strong> • {clinic.address} • Email: {clinic.email}
                </div>
                <div>
                  Printed on {new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })} • Page 1 of 1
                </div>
              </>
            )}
          </footer>
        )}
      </div>
    </div>
  );
}
