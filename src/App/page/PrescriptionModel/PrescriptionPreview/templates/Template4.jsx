import React from "react";
import { RxHeader, RxFooter, RxWatermark, RxBarcode, RxBottomSection, formatDosageWithParentheses } from "./common";

export const Template4 = ({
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
  patientReferral,
  prescriptionDateOnly,
  barcodeDataUrl,
  uhidDisplay,
  qrValue,
  vitalsLineWithPipes,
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
      className="template4-rx-container rx-container"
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
        {/* Template 4: Enclosed 3-Section Bordered Patient Box */}
        <div
          style={{
            border: "1px solid #CBD5E1",
            borderRadius: "4px",
            marginTop: "12px",
            marginBottom: "8px",
            display: "grid",
            gridTemplateColumns: "1.3fr 1.6fr 1.3fr",
            overflow: "hidden",
          }}
        >
          {/* Section 1: Date & Barcode */}
          <div
            style={{
              padding: "8px 10px",
              borderRight: "1px solid #CBD5E1",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
            }}
          >
            <div style={{ fontSize: fs(11), fontWeight: 700, color: "#0F2547", marginBottom: "4px" }}>
              {getRxHeader("Date", "Date", language)} - {prescriptionDateOnly}
            </div>
            {barcodeDataUrl ? (
              <img
                src={barcodeDataUrl}
                alt="Barcode"
                style={{ height: "26px", maxWidth: "150px", objectFit: "contain" }}
              />
            ) : null}
            <div
              style={{
                fontSize: fs(9),
                fontWeight: 600,
                color: "#475569",
                fontFamily: "monospace",
                marginTop: "2px",
              }}
            >
              ABHA/UHID - {uhidDisplay || "—"}
            </div>
          </div>

          {/* Section 2: Patient Name & Address */}
          <div
            style={{
              padding: "8px 10px",
              borderRight: "1px solid #CBD5E1",
              display: "flex",
              flexDirection: "column",
              gap: "4px",
            }}
          >
            <div>
              <div style={{ fontSize: fs(8.5), fontWeight: 700, color: "#64748B", textTransform: "uppercase" }}>
                {getRxHeader("Name", "PATIENT NAME", language)}
              </div>
              <div style={{ fontSize: fs(11.5), fontWeight: 700, color: "#0F2547" }}>
                {patientFullName}
              </div>
            </div>

            <div>
              <div style={{ fontSize: fs(8.5), fontWeight: 700, color: "#64748B", textTransform: "uppercase" }}>
                {getRxHeader("Address", "ADDRESS", language)}
              </div>
              <div style={{ fontSize: fs(10), color: "#334155", lineHeight: 1.25 }}>
                {patientAddress || "—"}
              </div>
            </div>
          </div>

          {/* Section 3: Age/Gender & Referred By */}
          <div
            style={{
              padding: "8px 10px",
              display: "flex",
              flexDirection: "column",
              gap: "4px",
            }}
          >
            <div>
              <div style={{ fontSize: fs(8.5), fontWeight: 700, color: "#64748B", textTransform: "uppercase" }}>
                {getRxHeader("Age / Gender", "AGE / GENDER", language)}
              </div>
              <div style={{ fontSize: fs(11), fontWeight: 600, color: "#0F2547" }}>
                {patientAgeGenderYears || "—"}
              </div>
            </div>

            <div>
              <div style={{ fontSize: fs(8.5), fontWeight: 700, color: "#64748B", textTransform: "uppercase" }}>
                {getRxHeader("Referred By", "REFERRED BY", language)}
              </div>
              <div style={{ fontSize: fs(10), color: "#334155" }}>
                {patientReferral || "—"}
              </div>
            </div>
          </div>
        </div>

        {/* 1. Medical History */}
        {medicalHistoryText && (
          <div
            style={{
              padding: "5px 0",
              display: "flex",
              gap: "6px",
              fontSize: fs(10),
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

        {/* 2. Template 4: Shaded Horizontal Vitals Bar with Vertical Dividers */}
        {vitalsLineWithPipes && (
          <div
            style={{
              backgroundColor: "#F1F5F9",
              border: "1px solid #E2E8F0",
              borderRadius: "4px",
              padding: "6px 10px",
              fontSize: fs(9.5),
              fontWeight: 600,
              color: "#334155",
              margin: "4px 0 6px",
              lineHeight: 1.35,
            }}
          >
            {vitalsLineWithPipes}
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
              fontSize: fs(10),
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

        {/* 4-Column Table: NO. | Drug Name & Composition | Dosage & Instructions | Duration */}
        {parsedMedicines.length > 0 && (
          <div style={{ width: "100%", marginBottom: "8px" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr
                  style={{
                    backgroundColor: "#F8FAFC",
                    borderTop: "1px solid #E2E8F0",
                    borderBottom: "1px solid #CBD5E1",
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
                    {getRxHeader("No.", "NO.", language)}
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
                      {/* NO. */}
                      <td style={{ padding: "3px 8px", fontSize: fs(10.5), fontWeight: 600, color: "#64748B" }}>
                        {idx + 1}
                      </td>

                      {/* Drug name */}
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

                      {/* Instructions / Dosage */}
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

                      {/* Duration */}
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
