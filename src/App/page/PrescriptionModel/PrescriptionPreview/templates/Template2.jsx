import React from "react";
import { RxHeader, RxFooter, RxWatermark, RxBarcode, RxBottomSection, formatDosageWithParentheses } from "./common";

export const Template2 = ({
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
        {/* Template 2: 5-Column Patient Grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1.4fr 0.9fr 1.3fr 1.1fr 0.9fr",
            gap: "10px",
            paddingTop: "12px",
            paddingBottom: "10px",
            borderBottom: "1px solid #E2E8F0",
            alignItems: "flex-start",
          }}
        >
          {/* Col 1: Name + Barcode + UHID */}
          <div>
            <div style={{ fontWeight: 700, fontSize: fs(12), color: "#0F2547" }}>
              {patientFullName}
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
            <div style={{ fontSize: fs(9.5), fontWeight: 700, color: "#64748B", textTransform: "uppercase" }}>
              {getRxHeader("Age / Gender", "AGE/GENDER", language)}
            </div>
            <div style={{ fontSize: fs(11), fontWeight: 600, color: "#1E293B", marginTop: "3px" }}>
              {patientAgeGenderSlash || "—"}
            </div>
          </div>

          {/* Col 3: Address */}
          <div>
            <div style={{ fontSize: fs(9.5), fontWeight: 700, color: "#64748B", textTransform: "uppercase" }}>
              {getRxHeader("Address", "ADDRESS", language)}
            </div>
            <div style={{ fontSize: fs(10.5), color: "#1E293B", marginTop: "3px", lineHeight: 1.3 }}>
              {patientAddress || "—"}
            </div>
          </div>

          {/* Col 4: Referral */}
          <div>
            <div style={{ fontSize: fs(9.5), fontWeight: 700, color: "#64748B", textTransform: "uppercase" }}>
              {getRxHeader("Referral", "Referral", language)}
            </div>
            <div style={{ fontSize: fs(10.5), color: "#1E293B", marginTop: "3px" }}>
              {patientReferral || "—"}
            </div>
          </div>

          {/* Col 5: Date / Time */}
          <div>
            <div style={{ fontSize: fs(9.5), fontWeight: 700, color: "#64748B", textTransform: "uppercase" }}>
              {getRxHeader("Date / Time", "Date / Time", language)}
            </div>
            <div style={{ fontSize: fs(10.5), color: "#1E293B", marginTop: "3px", lineHeight: 1.3 }}>
              <div>{prescriptionDateOnly}</div>
              {prescriptionTimeOnly && <div style={{ color: "#64748B" }}>{prescriptionTimeOnly}</div>}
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

        {/* 2. Template 2: Compact Inline Vitals Bar (Space-Optimized) */}
        {vitalsGrid.length > 0 && (
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: "4px 10px",
              padding: "4px 0",
              borderBottom: "1px solid #E2E8F0",
              fontSize: fs(10),
              lineHeight: 1.3,
            }}
          >
            {vitalsGrid.map((v, i) => (
              <div key={i} style={{ display: "inline-flex", alignItems: "baseline", gap: "4px" }}>
                <span style={{ fontSize: fs(9), fontWeight: 700, color: "#64748B", textTransform: "uppercase", letterSpacing: "0.2px" }}>
                  {v.label}:
                </span>
                <span style={{ fontSize: fs(10), fontWeight: 600, color: "#0F2547" }}>
                  {v.value}
                </span>
                {i < vitalsGrid.length - 1 && (
                  <span style={{ color: "#CBD5E1", marginLeft: "6px", fontWeight: 300 }}>|</span>
                )}
              </div>
            ))}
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

        {/* Rx Medicines Header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            margin: "3px 0 2px",
          }}
        >
          <span style={{ fontSize: fs(22), fontWeight: 700, color: "#0F2547", fontFamily: "serif", lineHeight: 1 }}>
            ℞
          </span>
          <span style={{ fontSize: fs(12), fontWeight: 700, color: "#0F2547" }}>
            Medicines
          </span>
        </div>

        {/* Medicines List with Circular Number Badges & Column Headers */}
        {parsedMedicines.length > 0 && (
          <div style={{ display: "flex", flexDirection: "column", gap: "2px", marginBottom: "8px" }}>
            {/* Column Headers Row */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "32px 1.8fr 1.6fr 70px",
                gap: "10px",
                padding: "6px 0",
                borderTop: "1px solid #E2E8F0",
                borderBottom: "1px solid #CBD5E1",
                backgroundColor: "#F8FAFC",
                alignItems: "center",
                fontWeight: 700,
                fontSize: fs(10),
                color: "#475569",
              }}
            >
              <div style={{ textAlign: "center" }}>{getRxHeader("No.", "No.", language)}</div>
              <div>{getRxHeader("Drug Name & Composition", "Drug Name & Composition", language)}</div>
              <div>{getRxHeader("Dosage & Instructions", "Dosage & Instructions", language)}</div>
              <div style={{ textAlign: "right" }}>{getRxHeader("Duration", "Duration", language)}</div>
            </div>
            {parsedMedicines.map((med, idx) => (
              <React.Fragment key={idx}>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "32px 1.8fr 1.6fr 70px",
                    gap: "10px",
                    padding: "6px 0",
                    borderBottom: "1px solid #F1F5F9",
                    alignItems: "flex-start",
                  }}
                >
                  {/* Circular number badge */}
                  <div
                    style={{
                      width: "22px",
                      height: "22px",
                      borderRadius: "50%",
                      border: "1px solid #CBD5E1",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: fs(10),
                      fontWeight: 700,
                      color: "#475569",
                      marginTop: "2px",
                    }}
                  >
                    {idx + 1}
                  </div>

                  {/* Drug Name & Composition */}
                  <div>
                    <div style={{ fontWeight: 700, fontSize: fs(11), color: "#0F2547", lineHeight: 1.25 }}>
                      {med.type}
                      {med.name}
                    </div>
                    {med.composition && (
                      <div style={{ fontSize: fs(9), color: "#64748B", marginTop: "2px", lineHeight: 1.2 }}>
                        {med.composition}
                      </div>
                    )}
                  </div>

                  {/* Dosage & Instructions */}
                  <div>
                    <div style={{ fontSize: fs(10.5), fontWeight: 600, color: "#1E293B" }}>
                      {formatDosageWithParentheses(med.dosagePart)}
                      {med.instruction && med.instruction !== "—" ? med.instruction : ""}
                    </div>
                    {med.timing && med.timing !== "—" && (
                      <div style={{ fontSize: fs(9), color: "#64748B", marginTop: "1px", lineHeight: 1.2 }}>
                        Timing - {med.timing}
                      </div>
                    )}
                    {med.notes && (
                      <div style={{ fontSize: fs(9), color: "#64748B" }}>
                        Note: {med.notes}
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
                    {med.duration}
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
                        <div style={{ fontWeight: 600, color: "#1E293B", fontSize: fs(10.5) }}>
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
                        {step.duration || "—"}
                      </div>
                    </div>
                  ))}
              </React.Fragment>
            ))}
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
