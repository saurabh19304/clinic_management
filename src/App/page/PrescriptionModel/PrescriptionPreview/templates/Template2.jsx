import React from "react";
import { RxHeader, RxFooter, RxWatermark, RxBottomSection, formatDosageWithParentheses, renderMedicalHistory, isTimingDuplicate } from "./common";
import { translateClinicalText, NOTE_LABELS } from "../../../../utils/rxDynamicTranslations";

export const Template2 = ({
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
  patientAgeGenderSlash,
  patientAddress,
  patientReferral,
  prescriptionDateOnly,
  prescriptionTimeOnly,
  barcodeDataUrl,
  uhidDisplay,
  qrValue,
  vitalsGrid = [],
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
      className="template2-rx-container rx-container"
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
        templateVariant="template2"
        leftMargin={leftMargin}
        rightMargin={rightMargin}
        topMargin={topMargin}
        showHeaderDetails={showHeaderDetails}
      />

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
        {/* Template 2: 5-Column Patient Grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1.4fr 0.9fr 1.3fr 1.1fr 0.9fr",
            gap: "10px",
            paddingTop: "10px",
            paddingBottom: "8px",
            borderBottom: "1px solid #E5E7EB",
            alignItems: "flex-start",
          }}
        >
          {/* Col 1: Name + Barcode + UHID */}
          <div>
            <div style={{ fontWeight: 700, fontSize: fs(12.5), color: "#000000" }}>
              {patientFullName}
              {patientPhone ? (
                <span style={{ fontWeight: 600, fontSize: fs(10.5), color: "#334155", marginLeft: "6px" }}>
                  | Mob: {patientPhone}
                </span>
              ) : null}
            </div>
            <div style={{ marginTop: "4px" }}>
              {barcodeDataUrl ? (
                <img
                  src={barcodeDataUrl}
                  alt="Barcode"
                  style={{ height: "24px", maxWidth: "140px", objectFit: "contain" }}
                />
              ) : null}
              <div
                style={{
                  fontSize: fs(9),
                  fontWeight: 600,
                  color: "#475569",
                  fontFamily: "monospace",
                  marginTop: "1px",
                }}
              >
                ABHA/UHID - {uhidDisplay || "—"}
              </div>
            </div>
          </div>

          {/* Col 2: Age / Gender */}
          <div>
            <div style={{ fontSize: fs(9.5), fontWeight: 700, color: "#4B5563", textTransform: "uppercase" }}>
              {getRxHeader("Age / Gender", "AGE/GENDER", language)}
            </div>
            <div style={{ fontSize: fs(11), fontWeight: 600, color: "#000000", marginTop: "3px" }}>
              {patientAgeGenderSlash || "—"}
            </div>
          </div>

          {/* Col 3: Address */}
          <div>
            <div style={{ fontSize: fs(9.5), fontWeight: 700, color: "#4B5563", textTransform: "uppercase" }}>
              {getRxHeader("Address", "ADDRESS", language)}
            </div>
            <div style={{ fontSize: fs(10.5), color: "#000000", marginTop: "3px", lineHeight: 1.3 }}>
              {patientAddress || "—"}
            </div>
          </div>

          {/* Col 4: Referral */}
          <div>
            <div style={{ fontSize: fs(9.5), fontWeight: 700, color: "#4B5563", textTransform: "uppercase" }}>
              {getRxHeader("Referral", "Referral", language)}
            </div>
            <div style={{ fontSize: fs(10.5), color: "#000000", marginTop: "3px" }}>
              {patientReferral || "—"}
            </div>
          </div>

          {/* Col 5: Date / Time */}
          <div>
            <div style={{ fontSize: fs(9.5), fontWeight: 700, color: "#4B5563", textTransform: "uppercase" }}>
              {getRxHeader("Date / Time", "Date / Time", language)}
            </div>
            <div style={{ fontSize: fs(10.5), color: "#000000", marginTop: "3px", lineHeight: 1.3 }}>
              <div>{prescriptionDateOnly}</div>
              {prescriptionTimeOnly && <div style={{ color: "#4B5563" }}>{prescriptionTimeOnly}</div>}
            </div>
          </div>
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
                fontSize: fs(10),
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

        {/* 2. Template 2: Vitals Stat Row (Label Top, Value Bottom) */}
        {vitalsGrid.length > 0 && (
          <div
            style={{
              display: "flex",
              justifyContent: "flex-start",
              alignItems: "flex-start",
              flexWrap: "wrap",
              padding: "3px 0 4px",
              borderBottom: "1px solid #E5E7EB",
              gap: "3px 14px",
            }}
          >
            {vitalsGrid.map((v, i) => (
              <div key={i} style={{ display: "flex", flexDirection: "column", gap: "0px" }}>
                <span style={{ fontSize: fs(8), fontWeight: 700, color: "#4B5563", textTransform: "uppercase", letterSpacing: "0.2px", lineHeight: 1.15 }}>
                  {v.label}
                </span>
                <span style={{ fontSize: fs(9.5), fontWeight: 600, color: "#000000", lineHeight: 1.2 }}>
                  {v.value}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* 3. Horizontal Clinical Row: SYMPTOMS, FINDINGS, DIAGNOSIS, SUMMARY */}
        {(symptomsText || findingsText || observationsText || diagnosisText || summaryText) && (
          <div
            style={{
              padding: "4px 0",
              display: "flex",
              alignItems: "baseline",
              gap: "18px",
              flexWrap: "wrap",
              fontSize: fs(10),
              color: "#000000",
              borderBottom: "1px solid #E5E7EB",
            }}
          >
            {symptomsText && (
              <div style={{ display: "inline-flex", gap: "6px", alignItems: "baseline" }}>
                <span style={{ fontWeight: 700, color: "#000000", textTransform: "uppercase" }}>
                  {getRxHeader("COMPLAINTS", "COMPLAINTS", language)}
                </span>
                <span style={{ color: "#000000" }}>{symptomsText}</span>
              </div>
            )}
            {(findingsText || observationsText) && (
              <div style={{ display: "inline-flex", gap: "6px", alignItems: "baseline" }}>
                <span style={{ fontWeight: 700, color: "#000000", textTransform: "uppercase" }}>
                  {getRxHeader("FINDINGS", "FINDINGS", language)}
                </span>
                <span style={{ color: "#000000" }}>{[findingsText, observationsText].filter(Boolean).join(", ")}</span>
              </div>
            )}
            {diagnosisText && (
              <div style={{ display: "inline-flex", gap: "6px", alignItems: "baseline" }}>
                <span style={{ fontWeight: 700, color: "#000000", textTransform: "uppercase" }}>
                  {getRxHeader("DIAGNOSIS", "DIAGNOSIS", language)}
                </span>
                <span style={{ color: "#000000" }}>{diagnosisText}</span>
              </div>
            )}
            {summaryText && (
              <div style={{ display: "inline-flex", gap: "6px", alignItems: "baseline" }}>
                <span style={{ fontWeight: 700, color: "#000000", textTransform: "uppercase" }}>
                  {getRxHeader("SUMMARY", "SUMMARY", language)}
                </span>
                <span style={{ color: "#000000" }}>{summaryText}</span>
              </div>
            )}
          </div>
        )}

        {/* Rx Medicines Header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            margin: "4px 0 2px",
          }}
        >
          <span style={{ fontSize: fs(22), fontWeight: 700, color: "#000000", fontFamily: "serif", lineHeight: 1 }}>
            ℞
          </span>
          <span style={{ fontSize: fs(12), fontWeight: 700, color: "#000000" }}>
            Medicines
          </span>
        </div>

        {/* Medicines List with Circular Number Badges (No Table Header Row) */}
        {parsedMedicines.length > 0 && (
          <div style={{ display: "flex", flexDirection: "column", gap: "2px", marginBottom: "8px" }}>
            {parsedMedicines.map((med, idx) => (
              <React.Fragment key={idx}>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "28px 1.8fr 1.6fr 70px",
                    gap: "10px",
                    padding: "8px 0",
                    borderBottom: "1px solid #F3F4F6",
                    alignItems: "flex-start",
                  }}
                >
                  {/* Circular number badge */}
                  <div
                    style={{
                      width: "20px",
                      height: "20px",
                      borderRadius: "50%",
                      border: "1px solid #CBD5E1",
                      backgroundColor: "#FFFFFF",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: fs(9.5),
                      fontWeight: 600,
                      color: "#000000",
                      marginTop: "2px",
                    }}
                  >
                    {idx + 1}
                  </div>

                  {/* Drug Name & Composition */}
                  <div>
                    <div style={{ fontWeight: 700, fontSize: fs(12.5), color: "#000000", lineHeight: 1.25 }}>
                      {med.type}
                      {med.name}
                    </div>
                    {med.composition && (
                      <div style={{ fontSize: fs(10.5), fontWeight: 600, color: "#1E293B", marginTop: "3px", lineHeight: 1.3 }}>
                        {med.composition.length > 70 ? med.composition.slice(0, 70) + '....' : med.composition}
                      </div>
                    )}
                  </div>

                  {/* Dosage & Instructions */}
                  <div>
                    <div style={{ fontSize: fs(11.5), fontWeight: 600, color: "#000000", lineHeight: 1.3 }}>
                      {formatDosageWithParentheses(med.dosagePart, language)}
                      {med.instruction && med.instruction !== "—" && med.instruction.trim() !== "" ? (language && language !== "en" ? (translateClinicalText(med.instruction, language) || med.instruction) : med.instruction) : ""}
                    </div>
                    {(med.quantity || med.unit || med.date_range) && (
                      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '2px', fontSize: fs(10), color: '#334155', fontWeight: 500 }}>
                        {med.quantity && <span>Qty: {med.quantity}</span>}
                        {med.unit && <span>Strength: {med.unit}</span>}
                        {med.date_range && <span>({med.date_range})</span>}
                      </div>
                    )}
                    {med.notes && med.notes !== "—" && med.notes.trim() !== "" && (
                      <div style={{ fontSize: fs(10), fontWeight: 500, color: "#1E293B", marginTop: "2px" }}>
                        {NOTE_LABELS[language] || "Note"}: {med.notes}
                      </div>
                    )}
                    {med.route && med.route !== "—" && med.route.trim() !== "" && (
                      <div style={{ fontSize: fs(10), fontWeight: 500, color: "#1E293B", marginTop: "2px" }}>
                        Route: {med.route}
                      </div>
                    )}
                  </div>

                  {/* Duration */}
                  <div
                    style={{
                      textAlign: "right",
                      fontSize: fs(11.5),
                      fontWeight: 700,
                      color: "#000000",
                    }}
                  >
                    {med.duration && med.duration !== "—" ? med.duration : ""}
                  </div>
                </div>

                {/* Tapering steps */}
                {med.isTapering &&
                  med.steps?.map((step, sIdx) => (
                    <div
                      key={`step-${idx}-${sIdx}`}
                      style={{
                        display: "grid",
                        gridTemplateColumns: "32px 1.8fr 1.6fr 70px",
                        gap: "10px",
                        padding: "2px 0",
                        backgroundColor: "#F8FAFC",
                        fontSize: fs(9.5),
                        lineHeight: 1.2,
                        borderBottom: "1px solid #F1F5F9",
                      }}
                    >
                      {/* Arrow */}
                      <div style={{ textAlign: "center", color: "#0284c7", fontWeight: 700, fontSize: fs(11) }}>
                        ↳
                      </div>

                      {/* Dose Label */}
                      <div style={{ fontWeight: 600, color: "#0369A1", fontSize: fs(10.5) }}>
                        {step.doseLabel || `Dose ${sIdx + 2}`}
                      </div>

                      {/* Dosage & Instructions */}
                      <div>
                        <div style={{ fontWeight: 600, color: "#1E293B", fontSize: fs(11) }}>
                          {formatDosageWithParentheses(step.dosagePart, language)}
                          {step.instruction && step.instruction !== "—" && step.instruction.trim() !== "" ? (language && language !== "en" ? (translateClinicalText(step.instruction, language) || step.instruction) : step.instruction) : ""}
                        </div>
                        {(step.quantity || step.unit || step.date_range) && (
                          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '2px', fontSize: fs(9.5), color: '#475569', fontWeight: 500 }}>
                            {step.quantity && <span>Qty: {step.quantity}</span>}
                            {(step.unit || med.unit) && <span>Strength: {step.unit || med.unit}</span>}
                            {step.date_range && <span>({step.date_range})</span>}
                          </div>
                        )}
                        {step.notes && step.notes !== "—" && step.notes.trim() !== "" && (
                          <div style={{ fontSize: fs(10), fontWeight: 500, color: "#1E293B", marginTop: "2px" }}>
                            Note: {step.notes}
                          </div>
                        )}
                        {step.route && step.route !== "—" && step.route.trim() !== "" && (
                          <div style={{ fontSize: fs(10), fontWeight: 500, color: "#1E293B", marginTop: "2px" }}>
                            Route: {step.route}
                          </div>
                        )}
                      </div>

                      {/* Duration */}
                      <div
                        style={{
                          textAlign: "right",
                          fontWeight: 700,
                          fontSize: fs(11),
                          color: "#0F2547",
                          marginTop: "2px",
                        }}
                      >
                        {step.duration && step.duration !== "—" ? step.duration : ""}
                      </div>
                    </div>
                  ))}
              </React.Fragment>
            ))}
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
