import React from "react";
import { RxHeader, RxFooter, RxWatermark, RxBarcode, RxBottomSection } from "./common";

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
  revisitText,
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

        {/* Template 2: Shaded 8-Column Vitals Bar */}
        {vitalsGrid.length > 0 && (
          <div
            style={{
              backgroundColor: "#F8FAFC",
              border: "1px solid #E2E8F0",
              borderRadius: "4px",
              margin: "8px 0",
              padding: "6px 8px",
              display: "grid",
              gridTemplateColumns: `repeat(${Math.min(vitalsGrid.length, 8)}, 1fr)`,
              gap: "6px",
              textAlign: "center",
            }}
          >
            {vitalsGrid.slice(0, 8).map((v, i) => (
              <div key={i}>
                <div style={{ fontSize: fs(8.5), fontWeight: 700, color: "#64748B", textTransform: "uppercase" }}>
                  {v.label}
                </div>
                <div style={{ fontSize: fs(10), fontWeight: 700, color: "#0F2547", marginTop: "2px" }}>
                  {v.value}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Clinical notes row */}
        {(symptomsText || diagnosisText || summaryText || medicalHistoryText) && (
          <div
            style={{
              padding: "6px 0",
              display: "flex",
              flexWrap: "wrap",
              gap: "18px",
              fontSize: fs(10.5),
              color: "#1E293B",
              borderBottom: "1px solid #E2E8F0",
            }}
          >
            {symptomsText && (
              <div style={{ display: "flex", gap: "6px" }}>
                <span style={{ fontWeight: 700, color: "#0F2547", textTransform: "uppercase" }}>
                  {getRxHeader("SYMPTOMS", "SYMPTOMS", language)}
                </span>
                <span>{symptomsText}</span>
              </div>
            )}
            {diagnosisText && (
              <div style={{ display: "flex", gap: "6px" }}>
                <span style={{ fontWeight: 700, color: "#0F2547", textTransform: "uppercase" }}>
                  {getRxHeader("DIAGNOSIS", "DIAGNOSIS", language)}
                </span>
                <span style={{ fontWeight: 600 }}>{diagnosisText}</span>
              </div>
            )}
            {summaryText && (
              <div style={{ display: "flex", gap: "6px" }}>
                <span style={{ fontWeight: 700, color: "#0F2547", textTransform: "uppercase" }}>
                  {getRxHeader("SUMMARY", "SUMMARY", language)}
                </span>
                <span>{summaryText}</span>
              </div>
            )}
            {medicalHistoryText && (
              <div style={{ display: "flex", gap: "6px" }}>
                <span style={{ fontWeight: 700, color: "#0F2547", textTransform: "uppercase" }}>
                  {getRxHeader("MEDICAL HISTORY", "MEDICAL HISTORY", language)}
                </span>
                <span>{medicalHistoryText}</span>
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
            margin: "10px 0 6px",
          }}
        >
          <span style={{ fontSize: fs(24), fontWeight: 700, color: "#0F2547", fontFamily: "serif", lineHeight: 1 }}>
            ℞
          </span>
          <span style={{ fontSize: fs(12), fontWeight: 700, color: "#0F2547" }}>
            Medicines
          </span>
        </div>

        {/* Medicines List with Circular Number Badges */}
        {parsedMedicines.length > 0 && (
          <div style={{ display: "flex", flexDirection: "column", gap: "2px", marginBottom: "8px" }}>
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
                      {med.dosagePart && med.dosagePart !== "—" ? `(${med.dosagePart}) ` : ""}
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
                        padding: "3px 0 3px 20px",
                        backgroundColor: "#F8FAFC",
                        fontSize: fs(9.5),
                        borderBottom: "1px solid #F1F5F9",
                      }}
                    >
                      <span style={{ color: "#0284c7" }}>↳</span>
                      <div>Dose {sIdx + 2}</div>
                      <div>
                        {step.dosage || step.frequency} {step.instruction ? `· ${step.instruction}` : ""}
                      </div>
                      <div style={{ textAlign: "right" }}>{step.duration || "—"}</div>
                    </div>
                  ))}
              </React.Fragment>
            ))}
          </div>
        )}

        {/* Bottom Section */}
        <RxBottomSection
          revisitText={revisitText}
          testsText={testsText}
          adviceText={adviceText}
          instructionText={instructionText}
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
