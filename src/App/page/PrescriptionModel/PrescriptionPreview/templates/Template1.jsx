import React from "react";
import { RxHeader, RxFooter, RxWatermark, RxBarcode, RxBottomSection, formatDosageWithParentheses, renderMedicalHistory } from "./common";

export const Template1 = ({
  isPrint,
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
  patientAgeGender,
  patientAddress,
  prescriptionDateTime,
  barcodeDataUrl,
  uhidDisplay,
  qrValue,
  vitalsLine,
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
      className="template1-rx-container rx-container"
      style={{
        width: isPrint ? "100%" : isA5 ? "148mm" : "210mm",
        minHeight: isA5 ? "210mm" : "297mm",
        maxWidth: "100%",
        backgroundColor: "#fff",
        margin: isPrint ? "0" : "0 auto",
        paddingTop: `${topMargin ?? 0}cm`,
        paddingBottom: `${bottomMargin ?? 0}cm`,
        paddingLeft: 0,
        paddingRight: 0,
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
        templateVariant="template1"
      />

      {/* Main Content respecting margins */}
      <div
        className="rx-content"
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          paddingLeft: `${leftMargin ?? 1.0}cm`,
          paddingRight: `${rightMargin ?? 1.0}cm`,
          boxSizing: "border-box",
          position: "relative",
          zIndex: 1,
        }}
      >
        {/* Patient Details & Barcode */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            paddingTop: "10px",
            paddingBottom: "8px",
            borderBottom: "1px solid #E5E7EB",
            gap: "16px",
          }}
        >
          {/* Left: Patient Name, Date & Time, Address */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "4px",
              fontSize: fs(11),
              color: "#000000",
              flex: 1,
            }}
          >
            <div style={{ display: "flex", gap: "8px" }}>
              <span style={{ fontWeight: 600, minWidth: "95px", color: "#000000" }}>
                {getRxHeader("Patient Name :", "Patient Name :", language)}
              </span>
              <span style={{ fontWeight: 700, color: "#000000" }}>
                {patientFullName} {patientAgeGender ? `(${patientAgeGender})` : ""}
              </span>
            </div>

            <div style={{ display: "flex", gap: "8px" }}>
              <span style={{ fontWeight: 600, minWidth: "95px", color: "#000000" }}>
                {getRxHeader("Date & Time:", "Date & Time:", language)}
              </span>
              <span style={{ color: "#000000" }}>{prescriptionDateTime}</span>
            </div>

            {patientAddress && (
              <div style={{ display: "flex", gap: "8px" }}>
                <span style={{ fontWeight: 600, minWidth: "95px", color: "#000000" }}>
                  {getRxHeader("Address:", "Address:", language)}
                </span>
                <span style={{ color: "#000000" }}>{patientAddress}</span>
              </div>
            )}
          </div>

          {/* Right: Barcode + ABHA/UHID */}
          <RxBarcode
            barcodeDataUrl={barcodeDataUrl}
            uhidDisplay={uhidDisplay}
            fs={fs}
          />
        </div>

        {/* 1. Medical History */}
        {medicalHistoryText && (
          <div
            style={{
              padding: "4px 0",
              borderBottom: "1px solid #F3F4F6",
            }}
          >
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                border: "none",
                fontSize: fs(10.5),
                lineHeight: 1.35,
              }}
            >
              <tbody>
                <tr style={{ verticalAlign: "top" }}>
                  <td
                    style={{
                      padding: "2px 8px 2px 0",
                      fontWeight: 800,
                      color: "#000000",
                      whiteSpace: "nowrap",
                      width: "1%",
                      textTransform: "uppercase",
                      border: "none",
                    }}
                  >
                    {getRxHeader("MEDICAL HISTORY", "MEDICAL HISTORY", language)}:
                  </td>
                  <td style={{ padding: "2px 0", color: "#000000", border: "none" }}>
                    {renderMedicalHistory(medicalHistoryText)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        )}

        {/* 2. Vital Signs Bar */}
        {vitalsLine && (
          <div
            style={{
              padding: "4px 0",
              fontSize: fs(10),
              color: "#000000",
              fontWeight: 500,
              borderBottom: "1px solid #F3F4F6",
              lineHeight: 1.4,
            }}
          >
            {vitalsLine}
          </div>
        )}

        {/* 3. Clinical details: Symptoms, Summary */}
        {(symptomsText || findingsText || observationsText || diagnosisText || summaryText) && (
          <div
            style={{
              padding: "4px 0",
              display: "flex",
              flexDirection: "column",
              gap: "3px",
              fontSize: fs(10.5),
              color: "#000000",
              borderBottom: "1px solid #E5E7EB",
            }}
          >
            {symptomsText && (
              <div style={{ display: "flex", width: "100%", gap: "8px", alignItems: "baseline" }}>
                <span style={{ fontWeight: 700, whiteSpace: "nowrap", flexShrink: 0, minWidth: "95px", color: "#000000", textTransform: "uppercase" }}>
                  {getRxHeader("SYMPTOMS", "SYMPTOMS", language)}
                </span>
                <span style={{ flex: 1 }}>{symptomsText}</span>
              </div>
            )}
            {(findingsText || observationsText) && (
              <div style={{ display: "flex", width: "100%", gap: "8px", alignItems: "baseline" }}>
                <span style={{ fontWeight: 700, whiteSpace: "nowrap", flexShrink: 0, minWidth: "95px", color: "#000000", textTransform: "uppercase" }}>
                  {getRxHeader("FINDINGS & OBSERVATIONS", "FINDINGS & OBSERVATIONS", language)}
                </span>
                <span style={{ flex: 1 }}>{[findingsText, observationsText].filter(Boolean).join(", ")}</span>
              </div>
            )}
            {diagnosisText && (
              <div style={{ display: "flex", width: "100%", gap: "8px", alignItems: "baseline" }}>
                <span style={{ fontWeight: 700, whiteSpace: "nowrap", flexShrink: 0, minWidth: "95px", color: "#000000", textTransform: "uppercase" }}>
                  {getRxHeader("DIAGNOSIS", "DIAGNOSIS", language)}
                </span>
                <span style={{ flex: 1 }}>{diagnosisText}</span>
              </div>
            )}
            {summaryText && (
              <div style={{ display: "flex", width: "100%", gap: "8px", alignItems: "baseline" }}>
                <span style={{ fontWeight: 700, whiteSpace: "nowrap", flexShrink: 0, minWidth: "95px", color: "#000000", textTransform: "uppercase" }}>
                  {getRxHeader("SUMMARY", "SUMMARY", language)}
                </span>
                <span style={{ flex: 1 }}>{summaryText}</span>
              </div>
            )}
          </div>
        )}

        {/* Rx symbol */}
        <div
          style={{
            fontSize: fs(22),
            fontWeight: 700,
            color: "#000000",
            fontFamily: "serif",
            margin: "4px 0 2px",
            lineHeight: 1,
          }}
        >
          ℞
        </div>

        {/* 4-Column Medicines Table */}
        {parsedMedicines.length > 0 && (
          <div style={{ width: "100%", marginBottom: "8px" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr
                  style={{
                    borderBottom: "1px solid #E5E7EB",
                  }}
                >
                  <th
                    style={{
                      padding: "8px 8px",
                      textAlign: "left",
                      fontSize: fs(11),
                      fontWeight: 700,
                      color: "#000000",
                      width: "36px",
                    }}
                  >
                    {getRxHeader("No.", "No.", language)}
                  </th>
                  <th
                    style={{
                      padding: "6px 8px",
                      textAlign: "left",
                      fontSize: fs(10.5),
                      fontWeight: 600,
                      color: "#000000",
                      width: "42%",
                    }}
                  >
                    {getRxHeader("Drug name", "Drug name", language)}
                  </th>
                  <th
                    style={{
<<<<<<< HEAD
                      padding: "8px 8px",
                      textAlign: "center",
                      fontSize: fs(11),
                      fontWeight: 700,
                      color: "#000000",
                      width: "16%",
                    }}
                  >
                    {getRxHeader("Dosage", "Dosage", language)}
                  </th>
                  <th
                    style={{
                      padding: "8px 8px",
=======
                      padding: "6px 8px",
>>>>>>> a4053361d87ce6678f73694b01f4c7534a19335f
                      textAlign: "left",
                      fontSize: fs(11),
                      fontWeight: 700,
                      color: "#000000",
                      width: "40%",
                    }}
                  >
<<<<<<< HEAD
                    {getRxHeader("Instructions", "Instructions", language)}
                  </th>
                  <th
                    style={{
                      padding: "8px 8px",
                      textAlign: "left",
                      fontSize: fs(11),
                      fontWeight: 700,
                      color: "#000000",
                      width: "14%",
                    }}
                  >
                    {getRxHeader("Timing", "Timing", language)}
=======
                    {getRxHeader("Instructions / Dosage", "Instructions / Dosage", language)}
>>>>>>> a4053361d87ce6678f73694b01f4c7534a19335f
                  </th>
                  <th
                    style={{
                      padding: "8px 8px",
                      textAlign: "right",
                      fontSize: fs(11),
                      fontWeight: 700,
                      color: "#000000",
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
                        borderBottom: "1px solid #F3F4F6",
                        verticalAlign: "top",
                      }}
                    >
                      {/* No. */}
                      <td style={{ padding: "6px 8px", fontSize: fs(10), fontWeight: 600, color: "#000000" }}>
                        {idx + 1}
                      </td>

                      {/* Drug Name */}
                      <td style={{ padding: "8px 8px" }}>
                        <div
                          style={{
                            fontWeight: 700,
                            fontSize: fs(12.5),
                            color: "#000000",
                            lineHeight: 1.25,
                          }}
                        >
                          {med.type}
                          {med.name}
                        </div>
                        {med.composition && med.composition.trim().length <= 120 && (
                          <div
                            className="med-composition"
                            style={{
<<<<<<< HEAD
                              fontSize: fs(10.5),
                              fontWeight: 600,
                              color: "#1E293B",
                              marginTop: "3px",
                              lineHeight: 1.3,
=======
                              fontSize: fs(9.75),
                              fontWeight: 700,
                              color: "#0F2547",
                              marginTop: "2px",
                              lineHeight: 1.25,
>>>>>>> a4053361d87ce6678f73694b01f4c7534a19335f
                            }}
                          >
                            {med.composition}
                          </div>
                        )}
                      </td>

                      {/* Instructions / Dosage */}
                      <td
                        style={{
<<<<<<< HEAD
                          padding: "8px 8px",
                          textAlign: "center",
                          fontSize: fs(11.5),
                          fontWeight: 600,
                          color: "#000000",
=======
                          padding: "6px 8px",
                          fontSize: fs(10.5),
                          color: "#0F172A",
                          lineHeight: 1.35,
>>>>>>> a4053361d87ce6678f73694b01f4c7534a19335f
                        }}
                      >
                        <div style={{ fontSize: fs(11), fontWeight: 600, color: "#0F172A" }}>
                          {formatDosageWithParentheses(med.dosagePart)}
                          {med.instruction && med.instruction !== "—" ? ` ${med.instruction}` : ""}
                        </div>

<<<<<<< HEAD
                      {/* Instructions */}
                      <td
                        style={{
                          padding: "8px 8px",
                          fontSize: fs(11),
                          color: "#000000",
                          lineHeight: 1.3,
                        }}
                      >
                        <div style={{ fontWeight: 600 }}>{med.instruction}</div>
                        {med.notes && (
                          <div style={{ color: "#1E293B", fontSize: fs(10), fontWeight: 500, marginTop: "2px" }}>
=======
                        {med.notes && (
                          <div style={{ color: "#334155", fontSize: fs(9.75), fontWeight: 500, marginTop: "1px" }}>
>>>>>>> a4053361d87ce6678f73694b01f4c7534a19335f
                            Note: {med.notes}
                          </div>
                        )}
                        {med.route && (
<<<<<<< HEAD
                          <div style={{ color: "#1E293B", fontSize: fs(10), fontWeight: 500, marginTop: "2px" }}>
=======
                          <div style={{ color: "#334155", fontSize: fs(9.75), fontWeight: 500, marginTop: "1px" }}>
>>>>>>> a4053361d87ce6678f73694b01f4c7534a19335f
                            Route: {med.route}
                          </div>
                        )}
                      </td>

<<<<<<< HEAD
                      {/* Timing */}
                      <td
                        style={{
                          padding: "8px 8px",
                          fontSize: fs(10.5),
                          color: "#1E293B",
                          fontWeight: 500,
                        }}
                      >
                        {med.timing}
                      </td>

=======
>>>>>>> a4053361d87ce6678f73694b01f4c7534a19335f
                      {/* Duration */}
                      <td
                        style={{
                          padding: "8px 8px",
                          textAlign: "right",
                          fontSize: fs(11.5),
                          fontWeight: 700,
                          color: "#000000",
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
                            fontSize: fs(10.5),
                          }}
                        >
<<<<<<< HEAD
                          <td style={{ padding: "4px 8px 4px 24px", color: "#0369A1", fontWeight: 600 }}>
                            ↳ {step.doseLabel || `Dose ${sIdx + 2}`}
                          </td>
                          <td style={{ padding: "4px 8px", textAlign: "center", fontWeight: 600, color: "#1E293B" }}>
                            {step.dosagePart || step.dosage || step.frequency || "—"}
                          </td>
                          <td style={{ padding: "4px 8px", color: "#1E293B", lineHeight: 1.3 }}>
                            <div style={{ fontWeight: 600 }}>{step.instruction || "—"}</div>
                            {step.notes && (
                              <div style={{ color: "#1E293B", fontSize: fs(10), fontWeight: 500 }}>
=======
                          <td style={{ padding: "3px 8px", textAlign: "center", color: "#006CC7", fontWeight: 700 }}>
                            ↳
                          </td>
                          <td style={{ padding: "3px 8px", fontWeight: 600, color: "#0369A1" }}>
                            {step.doseLabel || `Dose ${sIdx + 2}`}
                          </td>
                          <td style={{ padding: "3px 8px", color: "#0F172A", lineHeight: 1.35 }}>
                            <div style={{ fontSize: fs(10.5), fontWeight: 600, color: "#0F172A" }}>
                              {formatDosageWithParentheses(step.dosagePart || step.dosage || step.frequency || "")}
                              {step.instruction && step.instruction !== "—" ? ` ${step.instruction}` : ""}
                            </div>

                            {step.notes && (
                              <div style={{ color: "#334155", fontSize: fs(9.5), fontWeight: 500, marginTop: "1px" }}>
>>>>>>> a4053361d87ce6678f73694b01f4c7534a19335f
                                Note: {step.notes}
                              </div>
                            )}
                            {step.route && (
<<<<<<< HEAD
                              <div style={{ color: "#1E293B", fontSize: fs(10), fontWeight: 500 }}>
=======
                              <div style={{ color: "#334155", fontSize: fs(9.5), fontWeight: 500, marginTop: "1px" }}>
>>>>>>> a4053361d87ce6678f73694b01f4c7534a19335f
                                Route: {step.route}
                              </div>
                            )}
                          </td>
<<<<<<< HEAD
                          <td style={{ padding: "4px 8px", color: "#1E293B", fontWeight: 500 }}>
                            {step.timing || "—"}
                          </td>
                          <td style={{ padding: "4px 8px", textAlign: "right", fontWeight: 700, color: "#0F2547" }}>
=======
                          <td style={{ padding: "3px 8px", textAlign: "right", fontWeight: 600, color: "#0F2547" }}>
>>>>>>> a4053361d87ce6678f73694b01f4c7534a19335f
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
          diagnosisText={diagnosisText}
          signature={signature}
          doctorNameUpper={doctorDisplayNameUpper}
          doctorRegNo={doctor?.registration_no || doctor?.registration_number || doctor?.reg_no || doctor?.regNo || ""}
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
