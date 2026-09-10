import React from "react";
import { QRCodeSVG } from "qrcode.react";

export const RxWatermark = ({ showBackground, watermarkSrc, watermarkOpacity, isA5 }) => {
  if (!showBackground || !watermarkSrc) return null;
  return (
    <div
      className="rx-watermark"
      style={{
        position: "absolute",
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
        width: isA5 ? "320px" : "550px",
        zIndex: 0,
        pointerEvents: "none",
        opacity: watermarkOpacity ?? 0.08,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <img
        src={watermarkSrc}
        style={{ width: "100%", height: "auto", display: "block" }}
        alt="Watermark"
      />
    </div>
  );
};

export const RxHeader = ({
  hasUploadedHeader,
  headerImage,
  useHeaderHeight,
  resolvedHeaderH,
  doctorDisplayName,
  doctor,
  secondaryDoctor,
  clinicDetails,
  fs,
}) => {
  if (hasUploadedHeader && headerImage) {
    return (
      <div style={{ position: "relative", zIndex: 1 }}>
        <img
          src={headerImage}
          alt="Header"
          style={{
            width: "100%",
            height:
              useHeaderHeight && resolvedHeaderH > 0
                ? `${resolvedHeaderH}cm`
                : "86px",
            objectFit: "fill",
            display: "block",
          }}
        />
      </div>
    );
  }

  const globalClinicName =
    clinicDetails?.establishment_name ||
    clinicDetails?.name ||
    clinicDetails?.clinic_name ||
    "";

  return (
    <div
      style={{
        background: "#0F2547",
        padding: "14px 20px",
        position: "relative",
        zIndex: 1,
        color: "#fff",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: "16px",
        }}
      >
        <div style={{ flex: 1 }}>
          <div
            style={{
              fontWeight: 700,
              fontSize: fs(15),
              lineHeight: 1.2,
              letterSpacing: "0.2px",
            }}
          >
            {doctorDisplayName}
          </div>
          <div
            style={{
              color: "#cbd5e1",
              fontSize: fs(10),
              marginTop: 3,
              lineHeight: 1.35,
            }}
          >
            {[
              doctor?.qualification,
              doctor?.registration_no ? `Reg. No. ${doctor.registration_no}` : null,
            ]
              .filter(Boolean)
              .join("  ·  ")}
          </div>
          {doctor?.speciality && (
            <span
              style={{
                display: "inline-block",
                marginTop: "4px",
                padding: "2px 6px",
                background: "#f97316",
                color: "#fff",
                fontSize: fs(8.5),
                fontWeight: 700,
                borderRadius: "3px",
                textTransform: "uppercase",
                letterSpacing: "0.5px",
              }}
            >
              {doctor.speciality}
            </span>
          )}
        </div>

        <div style={{ textAlign: "right", flex: 1 }}>
          {secondaryDoctor ? (
            <>
              <div
                style={{
                  fontWeight: 700,
                  fontSize: fs(14),
                  lineHeight: 1.2,
                }}
              >
                {secondaryDoctor.name}
              </div>
              <div
                style={{
                  color: "#cbd5e1",
                  fontSize: fs(9.5),
                  marginTop: 3,
                  lineHeight: 1.35,
                }}
              >
                {[
                  secondaryDoctor.qualification,
                  secondaryDoctor.registration_no
                    ? `Reg. No. ${secondaryDoctor.registration_no}`
                    : null,
                ]
                  .filter(Boolean)
                  .join("  ·  ")}
              </div>
            </>
          ) : globalClinicName ? (
            <div
              style={{
                fontWeight: 700,
                fontSize: fs(15),
                lineHeight: 1.2,
                color: "#93c5fd",
              }}
            >
              {globalClinicName}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};

export const RxBarcode = ({ barcodeDataUrl, uhidDisplay, fs }) => {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-end",
        justifyContent: "center",
      }}
    >
      {barcodeDataUrl ? (
        <img
          src={barcodeDataUrl}
          alt="Barcode"
          style={{
            height: "28px",
            maxWidth: "180px",
            objectFit: "contain",
            display: "block",
          }}
        />
      ) : (
        <div
          style={{
            height: "28px",
            width: "140px",
            backgroundColor: "#f1f5f9",
            borderRadius: "2px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: fs(9),
            color: "#64748b",
          }}
        >
          ||||||||||||||||||||||
        </div>
      )}
      <div
        style={{
          fontSize: fs(9.5),
          fontWeight: 600,
          color: "#334155",
          marginTop: "2px",
          letterSpacing: "0.5px",
          fontFamily: "monospace",
        }}
      >
        ABHA/UHID - {uhidDisplay || "—"}
      </div>
    </div>
  );
};

export const RxBottomSection = ({
  investigationsText,
  revisitText,
  followupNote,
  followupDisplay,
  adviceText,
  instructionText,
  diagnosticTestsText,
  testsText,
  signature,
  doctorNameUpper,
  doctorRegNo,
  qrValue,
  fs,
  getRxHeader,
  language,
}) => {
  const resolvedFollowup =
    followupDisplay ||
    (revisitText && followupNote
      ? `${revisitText} (Note: ${followupNote})`
      : revisitText || (followupNote ? `Note: ${followupNote}` : ""));

  const resolvedDiagTests =
    diagnosticTestsText ||
    (!investigationsText ? testsText : "");

  return (
    <div
      className="rx-bottom-section"
      style={{
        marginTop: "auto",
        paddingTop: "10px",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "flex-end",
        gap: "16px",
        pageBreakInside: "avoid",
      }}
    >
      {/* Left side in sequence: 8. Investigations -> 9. Follow-up / Next Visit & Notes -> 10. Advice -> 11. Instructions -> 12. Diagnostic test */}
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          gap: "5px",
          fontSize: fs(11),
          color: "#1e293b",
        }}
      >
        {/* 8. Investigations */}
        {investigationsText && (
          <div style={{ display: "flex", gap: "8px", alignItems: "baseline" }}>
            <span style={{ fontWeight: 700, color: "#0F2547", minWidth: "95px" }}>
              {getRxHeader("INVESTIGATIONS", "INVESTIGATIONS", language)}:
            </span>
            <span>{investigationsText}</span>
          </div>
        )}

        {/* 9. Follow-up / Next Visit & Notes */}
        {resolvedFollowup && (
          <div style={{ display: "flex", gap: "8px", alignItems: "baseline" }}>
            <span style={{ fontWeight: 700, color: "#0F2547", minWidth: "95px" }}>
              {getRxHeader("FOLLOW-UP / NEXT VISIT & NOTES", "FOLLOW-UP / NEXT VISIT & NOTES", language)}:
            </span>
            <span style={{ fontWeight: 600 }}>{resolvedFollowup}</span>
          </div>
        )}

        {/* 10. Advice */}
        {adviceText && (
          <div style={{ display: "flex", gap: "8px", alignItems: "baseline" }}>
            <span style={{ fontWeight: 700, color: "#0F2547", minWidth: "95px" }}>
              {getRxHeader("ADVICE", "ADVICE", language)}:
            </span>
            <span>{adviceText}</span>
          </div>
        )}

        {/* 11. Instructions */}
        {instructionText && (
          <div style={{ display: "flex", gap: "8px", alignItems: "baseline" }}>
            <span style={{ fontWeight: 700, color: "#0F2547", minWidth: "95px" }}>
              {getRxHeader("INSTRUCTIONS", "INSTRUCTIONS", language)}:
            </span>
            <span>{instructionText}</span>
          </div>
        )}

        {/* 12. Diagnostic test */}
        {resolvedDiagTests && (
          <div style={{ display: "flex", gap: "8px", alignItems: "baseline" }}>
            <span style={{ fontWeight: 700, color: "#0F2547", minWidth: "95px" }}>
              {getRxHeader("DIAGNOSTIC TEST", "DIAGNOSTIC TEST", language)}:
            </span>
            <span>{resolvedDiagTests}</span>
          </div>
        )}
      </div>

      {/* Right side: Signature + Doctor Name + QR Code */}
      <div
        style={{
          display: "flex",
          alignItems: "flex-end",
          gap: "16px",
          flexShrink: 0,
        }}
      >
        <div style={{ textAlign: "right", display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
          {signature && (
            <img
              src={signature}
              alt="Signature"
              style={{
                height: "36px",
                maxWidth: "90px",
                objectFit: "contain",
                marginBottom: "4px",
              }}
            />
          )}
          <div style={{ fontWeight: 700, fontSize: fs(12.5), color: "#0F2547" }}>
            {doctorNameUpper || "DR. ABC NANDRE"}
          </div>
          {doctorRegNo && (
            <div style={{ fontSize: fs(9.5), color: "#64748b", marginTop: "1px" }}>
              (Reg No : {doctorRegNo})
            </div>
          )}
        </div>

        {qrValue && (
          <div
            style={{
              padding: "4px",
              background: "#fff",
              border: "1px solid #e2e8f0",
              borderRadius: "4px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <QRCodeSVG value={qrValue} size={56} level="M" />
          </div>
        )}
      </div>
    </div>
  );
};

export const RxFooter = ({
  hasUploadedFooter,
  footerImage,
  useFooterHeight,
  resolvedFooterH,
  clinicAddress,
  clinicPhone,
  clinicNote,
  fs,
}) => {
  if (hasUploadedFooter && footerImage) {
    return (
      <div style={{ position: "relative", zIndex: 1, marginTop: "auto" }}>
        <img
          src={footerImage}
          alt="Footer"
          style={{
            width: "100%",
            height:
              useFooterHeight && resolvedFooterH > 0
                ? `${resolvedFooterH}cm`
                : "80px",
            objectFit: "fill",
            display: "block",
          }}
        />
      </div>
    );
  }

  return (
    <div
      className="rx-footer"
      style={{
        borderTop: "1px solid #e2e8f0",
        paddingTop: "6px",
        paddingBottom: "8px",
        textAlign: "center",
        backgroundColor: "#fff",
        marginTop: "auto",
        position: "relative",
        zIndex: 1,
      }}
    >
      <div
        style={{
          fontSize: fs(11),
          fontWeight: 700,
          color: "#0284c7",
          marginBottom: "3px",
        }}
      >
        {clinicNote || "★ परत येतांना हा कागद सोबत आणावा. ★"}
      </div>
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: "16px",
          fontSize: fs(10),
          fontWeight: 500,
          color: "#334155",
          flexWrap: "wrap",
        }}
      >
        <span>
          {clinicAddress ||
            "अशोक नगर, पाण्याच्या टाकीसमोर, फाशीपूल, धुळे- 424001"}
        </span>
        {clinicPhone && <span>☎ : {clinicPhone}</span>}
      </div>
    </div>
  );
};
