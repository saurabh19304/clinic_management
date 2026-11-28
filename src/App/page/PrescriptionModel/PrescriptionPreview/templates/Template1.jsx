import React from "react";
import { RxHeader, RxFooter, RxWatermark, RxBarcode, RxBottomSection, renderMedicalHistory } from "./common";
import { translateDosageText, translateClinicalText, NOTE_LABELS } from "../../../../utils/rxDynamicTranslations";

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
  showHeaderDetails = true,
  hasUploadedFooter,
  footerImage,
  useFooterHeight,
  resolvedFooterH,
  showFooterDetails = true,
  doctorDisplayName,
  doctorDisplayNameUpper,
  doctor,
  secondaryDoctor,
  clinicDetails,
  signature,
  patientFullName,
  patientPhone,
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
  medicinalNote = "",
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
        minHeight: isPrint ? "auto" : isA5 ? "210mm" : "297mm",
        maxWidth: "100%",
        backgroundColor: "#fff",
        margin: isPrint ? "0" : "0 auto",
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
        templateVariant="template1"
        leftMargin={leftMargin}
        rightMargin={rightMargin}
        topMargin={topMargin}
        showHeaderDetails={showHeaderDetails}
      />

      {/* Main Content respecting margins */}
      <div
        className="rx-content"
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          paddingTop: (hasUploadedHeader && headerImage) || showHeaderDetails === false ? 0 : `${topMargin ?? 0}cm`,
          paddingBottom: (hasUploadedFooter && footerImage) || showFooterDetails === false ? 0 : `${bottomMargin ?? 0}cm`,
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
                {patientPhone ? ` | Mob: ${patientPhone}` : ""}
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

        {/* 3. Clinical details: Symptoms, Findings, Diagnosis, Summary */}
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
                  {getRxHeader("COMPLAINTS", "COMPLAINTS", language)}
                </span>
                <span style={{ flex: 1 }}>{symptomsText}</span>
              </div>
            )}
            {(findingsText || observationsText) && (
              <div style={{ display: "flex", width: "100%", gap: "8px", alignItems: "baseline" }}>
                <span style={{ fontWeight: 700, whiteSpace: "nowrap", flexShrink: 0, minWidth: "95px", color: "#000000", textTransform: "uppercase" }}>
                  {getRxHeader("FINDINGS", "FINDINGS", language)}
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

        {/* 5-Column Medicines Table */}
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
                      width: "38%",
                    }}
                  >
                    {getRxHeader("Drug name", "Drug name", language)}
                  </th>
                  <th
                    style={{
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
                      textAlign: "left",
                      fontSize: fs(11),
                      fontWeight: 700,
                      color: "#000000",
                      width: "32%",
                    }}
                  >
                    {getRxHeader("Instructions", "Instructions", language)}
                  </th>
                  <th
                    style={{
                      padding: "8px 8px",
                      textAlign: "right",
                      fontSize: fs(11),
                      fontWeight: 700,
                      color: "#000000",
                      width: "14%",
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
                        {med.composition && (
                          <div
                            style={{
                              fontSize: fs(10.5),
                              fontWeight: 600,
                              color: "#1E293B",
                              marginTop: "3px",
                              lineHeight: 1.3,
                            }}
                          >
                            {med.composition.length > 70 ? med.composition.slice(0, 70) + '....' : med.composition}
                          </div>
                        )}
                      </td>

                      {/* Dosage */}
                      <td
                        style={{
                          padding: "8px 8px",
                          textAlign: "center",
                          fontSize: fs(11.5),
                          fontWeight: 600,
                          color: "#000000",
                        }}
                      >
                        {med.dosagePart && med.dosagePart !== "—" ? (language && language !== "en" ? (translateDosageText(med.dosagePart, language) || translateClinicalText(med.dosagePart, language) || med.dosagePart) : med.dosagePart) : ""}
                      </td>

                      {/* Instructions */}
                      <td
                        style={{
                          padding: "8px 8px",
                          fontSize: fs(11),
                          color: "#000000",
                          lineHeight: 1.3,
                        }}
                      >
                        {med.instruction && med.instruction !== "—" && med.instruction.trim() !== "" && (
                          <div style={{ fontWeight: 600 }}>{language && language !== "en" ? (translateClinicalText(med.instruction, language) || med.instruction) : med.instruction}</div>
                        )}
                        {(med.quantity || med.unit || med.date_range) && (
                          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '2px', fontSize: fs(10), color: '#334155', fontWeight: 500 }}>
                            {med.quantity && <span>Qty: {med.quantity}</span>}
                            {med.unit && <span>Strength: {med.unit}</span>}
                            {med.date_range && <span>({med.date_range})</span>}
                          </div>
                        )}
                        {med.notes && med.notes !== "—" && med.notes.trim() !== "" && (
                          <div style={{ color: "#1E293B", fontSize: fs(10), fontWeight: 500, marginTop: "2px" }}>
                            {NOTE_LABELS[language] || "Note"}: {med.notes}
                          </div>
                        )}
                        {med.route && med.route !== "—" && med.route.trim() !== "" && (
                          <div style={{ color: "#1E293B", fontSize: fs(10), fontWeight: 500, marginTop: "2px" }}>
                            Route: {med.route}
                          </div>
                        )}
                      </td>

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
                        {med.duration && med.duration !== "—" ? med.duration : ""}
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
                          <td style={{ padding: "4px 8px 4px 24px", color: "#0369A1", fontWeight: 600 }}>
                            ↳ {step.doseLabel || `Dose ${sIdx + 2}`}
                          </td>
                          <td style={{ padding: "4px 8px", textAlign: "center", fontWeight: 600, color: "#1E293B" }}>
                            {(() => {
                              const raw = step.dosagePart && step.dosagePart !== "—" ? step.dosagePart : (step.dosage || step.frequency || "");
                              return language && language !== "en" ? (translateDosageText(raw, language) || translateClinicalText(raw, language) || raw) : raw;
                            })()}
                          </td>
                          <td style={{ padding: "4px 8px", color: "#1E293B", lineHeight: 1.3 }}>
                            {step.instruction && step.instruction !== "—" && step.instruction.trim() !== "" && (
                              <div style={{ fontWeight: 600 }}>{language && language !== "en" ? (translateClinicalText(step.instruction, language) || step.instruction) : step.instruction}</div>
                            )}
                            {(step.quantity || step.unit || step.date_range) && (
                              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '2px', fontSize: fs(9.5), color: '#475569', fontWeight: 500 }}>
                                {step.quantity && <span>Qty: {step.quantity}</span>}
                                {(step.unit || med.unit) && <span>Strength: {step.unit || med.unit}</span>}
                                {step.date_range && <span>({step.date_range})</span>}
                              </div>
                            )}
                            {step.notes && step.notes !== "—" && step.notes.trim() !== "" && (
                              <div style={{ color: "#1E293B", fontSize: fs(10), fontWeight: 500 }}>
                                Note: {step.notes}
                              </div>
                            )}
                            {step.route && step.route !== "—" && step.route.trim() !== "" && (
                              <div style={{ color: "#1E293B", fontSize: fs(10), fontWeight: 500 }}>
                                Route: {step.route}
                              </div>
                            )}
                          </td>
                          <td style={{ padding: "4px 8px", textAlign: "right", fontWeight: 700, color: "#0F2547" }}>
                            {step.duration && step.duration !== "—" ? step.duration : ""}
                          </td>
                        </tr>
                      ))}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* General Medicine Note (from Add Notes button) */}
        {medicinalNote && (
          <div
            style={{
              marginTop: "6px",
              marginBottom: "10px",
              padding: "8px 12px",
              backgroundColor: "#F8FAFC",
              border: "1px solid #E2E8F0",
              borderRadius: "6px",
              fontSize: fs(11.5),
              color: "#334155",
              display: "flex",
              alignItems: "baseline",
              gap: "6px",
            }}
          >
            <span style={{ fontWeight: 700, color: "#0F2547", flexShrink: 0 }}>
              {getRxHeader ? getRxHeader("Medicine Note:", "Medicine Note:", language) : "Medicine Note:"}
            </span>
            <span style={{ fontWeight: 500, color: "#334155", wordBreak: "break-word" }}>
              {medicinalNote}
            </span>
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
        isPrint={isPrint}
        hasUploadedFooter={hasUploadedFooter}
        footerImage={footerImage}
        useFooterHeight={useFooterHeight}
        resolvedFooterH={resolvedFooterH}
        clinicAddress={clinicAddress}
        clinicPhone={clinicPhone}
        clinicNote={clinicNote}
        fs={fs}
        leftMargin={leftMargin}
        rightMargin={rightMargin}
        bottomMargin={bottomMargin}
        showFooterDetails={showFooterDetails}
      />
    </div>
  );
};
