import React from "react";
import { RxHeader, RxFooter, RxWatermark, RxBarcode, RxBottomSection, formatDosageWithParentheses } from "./common";

export const Template3 = ({
  fs,
  isA5,
  topMargin,
  bottomMargin,
  leftMargin,
  rightMargin,
  showBackground,
  watermarkSrc,
  watermarkOpacity,
  hasUploadedHeader,
  headerImage,
  useHeaderHeight,
  resolvedHeaderH,
  hasUploadedFooter,
  footerImage,
  useFooterHeight,
  resolvedFooterH,
  doctorDisplayName,
  doctorDisplayNameUpper,
  doctor,
  secondaryDoctor,
  clinicDetails,
  signature,
  patientFullName,
  patientAgeGenderYears,
  patientAddress,
  prescriptionDateOnly,
  barcodeDataUrl,
  uhidDisplay,
  qrValue,
  vitalsSpacedLine,
  symptomsText,
  diagnosisText,
  summaryText,
  findingsText,
  observationsText,
  medicalHistoryText,
  parsedMedicines = [],
  investigationsText,
  revisitText,
  followupNote,
  followupDisplay,
  diagnosticTestsText,
  testsText,
  adviceText,
  instructionText,
  clinicAddress,
  clinicPhone,
  clinicNote,
  language,
  getRxHeader,
}) => {
  return (
    <div
      className="template3-rx-container rx-container"
      style={{
        width: isA5 ? "148mm" : "210mm",
        minHeight: isA5 ? "210mm" : "297mm",
        maxWidth: "100%",
        backgroundColor: "#fff",
        margin: "0 auto",
        padding: 0,
        fontFamily: "'Roboto', 'Arial', sans-serif",
        color: "#000",
        position: "relative",
        display: "flex",
        flexDirection: "column",
        boxSizing: "border-box",
      }}
    >
      <RxWatermark
        showBackground={showBackground}
        watermarkSrc={watermarkSrc}
        watermarkOpacity={watermarkOpacity}
        isA5={isA5}
      />

      <RxHeader
        hasUploadedHeader={hasUploadedHeader}
        headerImage={headerImage}
        useHeaderHeight={useHeaderHeight}
        resolvedHeaderH={resolvedHeaderH}
        doctorDisplayName={doctorDisplayName}
        doctor={doctor}
        secondaryDoctor={secondaryDoctor}
        clinicDetails={clinicDetails}
        fs={fs}
      />

      <div
        className="rx-content"
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          paddingTop: `${topMargin ?? 0}cm`,
          paddingBottom: `${bottomMargin ?? 0}cm`,
          paddingLeft: `${leftMargin ?? 1.0}cm`,
          paddingRight: `${rightMargin ?? 1.0}cm`,
          boxSizing: "border-box",
          position: "relative",
          zIndex: 1,
        }}
      >
        {/* Template 3: Split Patient Info (Left: Details, Right: Date + Barcode) */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            paddingTop: "12px",
            paddingBottom: "8px",
            borderBottom: "1px solid #E2E8F0",
            gap: "16px",
          }}
        >
          {/* Left Details */}
          <div style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: fs(11), color: "#1E293B" }}>
            <div style={{ display: "flex", gap: "6px" }}>
              <span style={{ fontWeight: 600, color: "#334155" }}>
                {getRxHeader("Patient Name :", "Patient Name :", language)}
              </span>
              <span style={{ fontWeight: 700, color: "#0F2547" }}>{patientFullName}</span>
            </div>

            <div style={{ display: "flex", gap: "6px" }}>
              <span style={{ fontWeight: 600, color: "#334155" }}>
                {getRxHeader("Age / Gender :", "Age / Gender :", language)}
              </span>
              <span>{patientAgeGenderYears || "—"}</span>
            </div>

            {patientAddress && (
              <div style={{ display: "flex", gap: "6px" }}>
                <span style={{ fontWeight: 600, color: "#334155" }}>
                  {getRxHeader("Address :", "Address :", language)}
                </span>
                <span>{patientAddress}</span>
              </div>
            )}
          </div>

          {/* Right Date & Barcode */}
          <div style={{ textAlign: "right", display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
            <div style={{ fontSize: fs(11), fontWeight: 600, color: "#1E293B", marginBottom: "4px" }}>
              {getRxHeader("Date", "Date", language)} - {prescriptionDateOnly}
            </div>
            <RxBarcode barcodeDataUrl={barcodeDataUrl} uhidDisplay={uhidDisplay} fs={fs} />
          </div>
        </div>

        {/* 1. Medical History */}
        {medicalHistoryText && (
          <div
            style={{
              padding: "5px 0",
              display: "flex",
              gap: "6px",
              fontSize: fs(10.5),
              color: "#1E293B",
              borderBottom: "1px solid #F1F5F9",
            }}
          >
            <span style={{ fontWeight: 700, color: "#0F2547", textTransform: "uppercase" }}>
              {getRxHeader("MEDICAL HISTORY", "MEDICAL HISTORY", language)}:
            </span>
            <span>{medicalHistoryText}</span>
          </div>
        )}

        {/* 2. Template 3: Single Line Spaced Vitals */}
        {vitalsSpacedLine && (
          <div
            style={{
              padding: "6px 0",
              fontSize: fs(10),
              color: "#334155",
              fontWeight: 500,
              lineHeight: 1.4,
              borderBottom: "1px solid #F1F5F9",
            }}
          >
            {vitalsSpacedLine}
          </div>
        )}

        {/* 3. Complaints (Symptoms), 4. Findings & Observations, 5. Diagnosis, 6. Summary */}
        {(symptomsText || findingsText || observationsText || diagnosisText || summaryText) && (
          <div
            style={{
              padding: "3px 0",
              display: "flex",
              flexDirection: "column",
              gap: "3px",
              fontSize: fs(10.5),
              color: "#1E293B",
              borderBottom: "1px solid #E2E8F0",
            }}
          >
            {symptomsText && (
              <div style={{ display: "flex", width: "100%", gap: "6px", alignItems: "baseline" }}>
                <span style={{ fontWeight: 700, color: "#0F2547", textTransform: "uppercase", whiteSpace: "nowrap", flexShrink: 0 }}>
                  {getRxHeader("COMPLAINTS (SYMPTOMS)", "COMPLAINTS (SYMPTOMS)", language)}:
                </span>
                <span style={{ flex: 1 }}>{symptomsText}</span>
              </div>
            )}
            {(findingsText || observationsText) && (
              <div style={{ display: "flex", width: "100%", gap: "6px", alignItems: "baseline" }}>
                <span style={{ fontWeight: 700, color: "#0F2547", textTransform: "uppercase", whiteSpace: "nowrap", flexShrink: 0 }}>
                  {getRxHeader("FINDINGS & OBSERVATIONS", "FINDINGS & OBSERVATIONS", language)}:
                </span>
                <span style={{ flex: 1 }}>{[findingsText, observationsText].filter(Boolean).join(", ")}</span>
              </div>
            )}
            {diagnosisText && (
              <div style={{ display: "flex", width: "100%", gap: "6px", alignItems: "baseline" }}>
                <span style={{ fontWeight: 700, color: "#0F2547", textTransform: "uppercase", whiteSpace: "nowrap", flexShrink: 0 }}>
                  {getRxHeader("DIAGNOSIS", "DIAGNOSIS", language)}:
                </span>
                <span style={{ fontWeight: 400, flex: 1 }}>{diagnosisText}</span>
              </div>
            )}
            {summaryText && (
              <div style={{ display: "flex", width: "100%", gap: "6px", alignItems: "baseline" }}>
                <span style={{ fontWeight: 700, color: "#0F2547", textTransform: "uppercase", whiteSpace: "nowrap", flexShrink: 0 }}>
                  {getRxHeader("SUMMARY", "SUMMARY", language)}:
                </span>
                <span style={{ flex: 1 }}>{summaryText}</span>
              </div>
            )}
          </div>
        )}

        {/* Rx Symbol */}
        <div
          style={{
            fontSize: fs(22),
            fontWeight: 700,
            color: "#0F2547",
            fontFamily: "serif",
            margin: "3px 0 2px",
            lineHeight: 1,
          }}
        >
          ℞
        </div>

        {/* 4-Column Medicines Table: No. | Drug Name & Composition | Dosage & Instructions | Duration */}
        {parsedMedicines.length > 0 && (
          <div style={{ width: "100%", marginBottom: "8px" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr
                  style={{
                    borderBottom: "1px solid #CBD5E1",
                    backgroundColor: "#F8FAFC",
                  }}
                >
                  <th
                    style={{
                      padding: "6px 8px",
                      textAlign: "left",
                      fontSize: fs(10.5),
                      fontWeight: 700,
                      color: "#334155",
                      width: "40px",
                    }}
                  >
                    {getRxHeader("No.", "No.", language)}
                  </th>
                  <th
                    style={{
                      padding: "6px 8px",
                      textAlign: "left",
                      fontSize: fs(10.5),
                      fontWeight: 700,
                      color: "#334155",
                      width: "42%",
                    }}
                  >
                    {getRxHeader("Drug Name & Composition", "Drug Name & Composition", language)}
                  </th>
                  <th
                    style={{
                      padding: "6px 8px",
                      textAlign: "left",
                      fontSize: fs(10.5),
                      fontWeight: 700,
                      color: "#334155",
                      width: "36%",
                    }}
                  >
                    {getRxHeader("Dosage & Instructions", "Dosage & Instructions", language)}
                  </th>
                  <th
                    style={{
                      padding: "6px 8px",
                      textAlign: "right",
                      fontSize: fs(10.5),
                      fontWeight: 700,
                      color: "#334155",
                      width: "16%",
                    }}
                  >
                    {getRxHeader("Duration", "Duration", language)}
                  </th>
                </tr>
              </thead>
              <tbody>
                {parsedMedicines.map((med, idx) => (
                  <React.Fragment key={idx}>
                    <tr
                      style={{
                        borderBottom: "1px solid #F1F5F9",
                        verticalAlign: "top",
                      }}
                    >
                      {/* No. */}
                      <td style={{ padding: "3px 8px", fontSize: fs(10.5), fontWeight: 600, color: "#64748B" }}>
                        {idx + 1}
                      </td>

                      {/* Drug Name */}
                      <td style={{ padding: "6px 8px" }}>
                        <div
                          style={{
                            fontWeight: 700,
                            fontSize: fs(11),
                            color: "#0F2547",
                            lineHeight: 1.25,
                          }}
                        >
                          {med.type}
                          {med.name}
                        </div>
                        {med.composition && (
                          <div
                            style={{
                              fontSize: fs(9),
                              color: "#64748B",
                              marginTop: "2px",
                              lineHeight: 1.2,
                            }}
                          >
                            {med.composition}
                          </div>
                        )}
                      </td>

                      {/* Dosage & Timing */}
                      <td style={{ padding: "6px 8px" }}>
                        <div style={{ fontSize: fs(10.5), fontWeight: 600, color: "#1E293B" }}>
                          {formatDosageWithParentheses(med.dosagePart)}
                          {med.instruction && med.instruction !== "—" ? med.instruction : ""}
                        </div>
                        {med.timing && med.timing !== "—" && (
                          <div style={{ fontSize: fs(9.5), color: "#64748B", marginTop: "2px" }}>
                            Timing - {med.timing}
                          </div>
                        )}
                        {med.notes && (
                          <div style={{ fontSize: fs(9), color: "#64748B" }}>
                            Note: {med.notes}
                          </div>
                        )}
                      </td>

                      {/* Freq - Duration */}
                      <td
                        style={{
                          padding: "6px 8px",
                          textAlign: "right",
                          fontSize: fs(10.5),
                          fontWeight: 700,
                          color: "#0F2547",
                        }}
                      >
                        {med.duration}
                      </td>
                    </tr>

                    {/* Tapering steps */}
                    {med.isTapering &&
                      med.steps?.map((step, sIdx) => (
                        <tr
                          key={`step-${idx}-${sIdx}`}
                          style={{
                            backgroundColor: "#F8FAFC",
                            borderBottom: "1px solid #F1F5F9",
                            fontSize: fs(9.5),
                          }}
                        >
                          <td style={{ padding: "3px 8px", textAlign: "center", color: "#006CC7", fontWeight: 700 }}>
                            ↳
                          </td>
                          <td style={{ padding: "3px 8px", fontWeight: 600, color: "#0369A1" }}>
                            {step.doseLabel || `Dose ${sIdx + 2}`}
                          </td>
                          <td style={{ padding: "6px 8px" }}>
                            <div style={{ fontSize: fs(10.5), fontWeight: 600, color: "#1E293B" }}>
                              {formatDosageWithParentheses(step.dosagePart)}
                              {step.instruction && step.instruction !== "—" ? step.instruction : ""}
                            </div>
                            {step.timing && step.timing !== "—" && (
                              <div style={{ fontSize: fs(9.5), color: "#64748B", marginTop: "2px" }}>
                                Timing - {step.timing}
                              </div>
                            )}
                            {step.notes && (
                              <div style={{ fontSize: fs(9), color: "#64748B" }}>
                                Note: {step.notes}
                              </div>
                            )}
                            {step.route && (
                              <div style={{ fontSize: fs(9), color: "#64748B" }}>
                                Route: {step.route}
                              </div>
                            )}
                          </td>
                          <td style={{ padding: "3px 8px", textAlign: "right", fontWeight: 700, color: "#0F2547" }}>
                            {step.duration || "—"}
                          </td>
                        </tr>
                      ))}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Bottom Section */}
        <RxBottomSection
          investigationsText={investigationsText}
          revisitText={revisitText}
          followupNote={followupNote}
          followupDisplay={followupDisplay}
          adviceText={adviceText}
          instructionText={instructionText}
          diagnosticTestsText={diagnosticTestsText}
          testsText={testsText}
          signature={signature}
          doctorNameUpper={doctorDisplayNameUpper}
          doctorRegNo={doctor?.registration_no || "ABC123"}
          qrValue={qrValue}
          fs={fs}
          getRxHeader={getRxHeader}
          language={language}
        />
      </div>

      <RxFooter
        hasUploadedFooter={hasUploadedFooter}
        footerImage={footerImage}
        useFooterHeight={useFooterHeight}
        resolvedFooterH={resolvedFooterH}
        clinicAddress={clinicAddress}
        clinicPhone={clinicPhone}
        clinicNote={clinicNote}
        fs={fs}
      />
    </div>
  );
};
