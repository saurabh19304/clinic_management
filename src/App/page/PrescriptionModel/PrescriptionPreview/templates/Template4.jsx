import React from "react";
import { RxHeader, RxFooter, RxWatermark, RxBottomSection, formatDosageWithParentheses, renderMedicalHistory, isTimingDuplicate } from "./common";
import { translateClinicalText, NOTE_LABELS } from "../../../../utils/rxDynamicTranslations";

export const Template4 = ({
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
  patientAgeGenderYears,
  patientAddress,
  patientReferral,
  prescriptionDateOnly,
  barcodeDataUrl,
  uhidDisplay,
  qrValue,
  vitalsLineWithPipes,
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
      className="template4-rx-container rx-container"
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
        templateVariant="template4"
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
        {/* Template 4: Enclosed 3-Section Bordered Patient Box matching PDF 3 */}
        <div
          style={{
            border: "1px solid #CBD5E1",
            borderRadius: "4px",
            marginTop: "10px",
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
            <div style={{ fontSize: fs(11), fontWeight: 700, color: "#000000", marginBottom: "4px" }}>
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
              <div style={{ fontSize: fs(9.5), fontWeight: 700, color: "#334155", textTransform: "uppercase" }}>
                {getRxHeader("Name", "PATIENT NAME", language)}
              </div>
              <div style={{ fontSize: fs(12), fontWeight: 700, color: "#000000" }}>
                {patientFullName}
                {patientPhone ? (
                  <span style={{ fontSize: fs(10), fontWeight: 600, color: "#475569", marginLeft: "6px" }}>
                    | Mob: {patientPhone}
                  </span>
                ) : null}
              </div>
            </div>

            <div>
              <div style={{ fontSize: fs(9.5), fontWeight: 700, color: "#334155", textTransform: "uppercase" }}>
                {getRxHeader("Address", "ADRESS", language)}
              </div>
              <div style={{ fontSize: fs(10.5), color: "#000000", lineHeight: 1.25 }}>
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
              <div style={{ fontSize: fs(9.5), fontWeight: 700, color: "#334155", textTransform: "uppercase" }}>
                {getRxHeader("Age / Gender", "AGE / GENDER", language)}
              </div>
              <div style={{ fontSize: fs(11.5), fontWeight: 600, color: "#000000" }}>
                {patientAgeGenderYears || "—"}
              </div>
            </div>

            <div>
              <div style={{ fontSize: fs(9.5), fontWeight: 700, color: "#334155", textTransform: "uppercase" }}>
                {getRxHeader("Referred By", "REFERRED BY", language)}
              </div>
              <div style={{ fontSize: fs(10.5), color: "#000000" }}>
                {patientReferral || "—"}
              </div>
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

        {/* 2. Shaded Vitals Box with Vertical Dividers matching PDF 3 */}
        {vitalsGrid?.length > 0 ? (
          <div
            style={{
              backgroundColor: "#F0F4F8",
              border: "1px solid #CBD5E1",
              borderRadius: "3px",
              margin: "4px 0 6px",
              overflow: "hidden",
            }}
          >
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr>
                  {vitalsGrid.map((v, i) => (
                    <th
                      key={i}
                      style={{
                        padding: "3px 6px",
                        textAlign: "center",
                        fontSize: fs(8.5),
                        fontWeight: 700,
                        color: "#475569",
                        textTransform: "uppercase",
                        borderRight: i < vitalsGrid.length - 1 ? "1px solid #CBD5E1" : "none",
                        borderBottom: "1px solid #CBD5E1",
                      }}
                    >
                      {v.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  {vitalsGrid.map((v, i) => (
                    <td
                      key={i}
                      style={{
                        padding: "3px 6px",
                        textAlign: "center",
                        fontSize: fs(9.5),
                        fontWeight: 600,
                        color: "#000000",
                        borderRight: i < vitalsGrid.length - 1 ? "1px solid #CBD5E1" : "none",
                      }}
                    >
                      {v.value}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        ) : vitalsLineWithPipes ? (
          <div
            style={{
              backgroundColor: "#F0F4F8",
              border: "1px solid #CBD5E1",
              borderRadius: "3px",
              padding: "4px 8px",
              fontSize: fs(9.5),
              fontWeight: 600,
              color: "#000000",
              margin: "4px 0 6px",
            }}
          >
            {vitalsLineWithPipes}
          </div>
        ) : null}

        {/* 3. Stacked Clinical Info: SYMPTOMS, FINDINGS, DIAGNOSIS, SUMMARY */}
        {(symptomsText || findingsText || observationsText || diagnosisText || summaryText) && (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1.2fr 1fr",
              gap: "12px",
              padding: "4px 0 6px",
              borderBottom: "1px solid #E5E7EB",
              fontSize: fs(9.5),
            }}
          >
            {symptomsText && (
              <div>
                <div style={{ fontWeight: 700, color: "#000000", textTransform: "uppercase", marginBottom: "2px" }}>
                  {getRxHeader("COMPLAINTS", "COMPLAINTS", language)}
                </div>
                <div style={{ color: "#000000", lineHeight: 1.25 }}>{symptomsText}</div>
              </div>
            )}
            {(findingsText || observationsText) && (
              <div>
                <div style={{ fontWeight: 700, color: "#000000", textTransform: "uppercase", marginBottom: "2px" }}>
                  {getRxHeader("FINDINGS", "FINDINGS", language)}
                </div>
                <div style={{ color: "#000000", lineHeight: 1.25 }}>
                  {[findingsText, observationsText].filter(Boolean).join(", ")}
                </div>
              </div>
            )}
            {diagnosisText && (
              <div>
                <div style={{ fontWeight: 700, color: "#000000", textTransform: "uppercase", marginBottom: "2px" }}>
                  {getRxHeader("DIAGNOSIS", "DIAGNOSIS", language)}
                </div>
                <div style={{ color: "#000000", lineHeight: 1.25 }}>{diagnosisText}</div>
              </div>
            )}
            {summaryText && (
              <div>
                <div style={{ fontWeight: 700, color: "#000000", textTransform: "uppercase", marginBottom: "2px" }}>
                  {getRxHeader("SUMMARY", "SUMMARY", language)}
                </div>
                <div style={{ color: "#000000", lineHeight: 1.25 }}>{summaryText}</div>
              </div>
            )}
          </div>
        )}

        {/* Rx Symbol */}
        <div
          style={{
            fontSize: fs(22),
            fontWeight: 700,
            color: "#000000",
            fontFamily: "serif",
            margin: "3px 0 2px",
            lineHeight: 1,
          }}
        >
          ℞
        </div>

        {/* 4-Column Table: NO. | Drug name | Instructions / Dosage | Duration matching PDF 3 */}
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
                    {getRxHeader("No.", "NO.", language)}
                  </th>
                  <th
                    style={{
                      padding: "8px 8px",
                      textAlign: "left",
                      fontSize: fs(11),
                      fontWeight: 700,
                      color: "#000000",
                      width: "40%",
                    }}
                  >
                    {getRxHeader("Drug name", "Drug name", language)}
                  </th>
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
                    {getRxHeader("Instructions / Dosage", "Instructions / Dosage", language)}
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
                      {/* NO. */}
                      <td style={{ padding: "8px 8px", fontSize: fs(11), fontWeight: 600, color: "#000000" }}>
                        {idx + 1}
                      </td>

                      {/* Drug name */}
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

                      {/* Instructions / Dosage */}
                      <td style={{ padding: "8px 8px" }}>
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
                          <td style={{ padding: "4px 8px", textAlign: "center", color: "#006CC7", fontWeight: 700 }}>
                            ↳
                          </td>
                          <td style={{ padding: "4px 8px", fontWeight: 600, color: "#0369A1" }}>
                            {step.doseLabel || `Dose ${sIdx + 2}`}
                          </td>
                          <td style={{ padding: "6px 8px" }}>
                            <div style={{ fontSize: fs(11), fontWeight: 600, color: "#1E293B" }}>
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
