import React from "react";
import { QRCodeSVG } from "qrcode.react";

export const formatDosageWithParentheses = (dosagePart) => {
  if (!dosagePart || dosagePart === "—" || dosagePart === "-") return "";
  let str = String(dosagePart).trim();
  let open = (str.match(/\(/g) || []).length;
  let close = (str.match(/\)/g) || []).length;
  while (open > close) { str += ')'; close++; }
  while (close > open) { str = '(' + str; open++; }

  if (str.startsWith("(") && str.endsWith(")")) {
    let depth = 0;
    let isEnclosed = true;
    for (let i = 0; i < str.length - 1; i++) {
      if (str[i] === "(") depth++;
      else if (str[i] === ")") depth--;
      if (depth === 0) {
        isEnclosed = false;
        break;
      }
    }
    if (isEnclosed) return `${str} `;
  }
  return `(${str}) `;
};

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
        paddingTop: "6px",
        display: "flex",
        flexDirection: "column",
        gap: "4px",
        pageBreakInside: "avoid",
      }}
    >
      {/* Clinical Notes (Investigations, Follow-up, Diagnostic Test, Advice, Instructions) - Aligned horizontally in lines, utilizing the full width across both sides */}
      {(investigationsText || resolvedFollowup || adviceText || instructionText || resolvedDiagTests) && (
        <div
          style={{
            width: "100%",
            display: "flex",
            flexWrap: "wrap",
            gap: "2px 20px",
            fontSize: fs(10.5),
            color: "#1e293b",
          }}
        >
          {investigationsText && (
            <div style={{ display: "inline-flex", gap: "6px", alignItems: "baseline", lineHeight: 1.35, minWidth: "260px", flex: "1 1 calc(50% - 20px)" }}>
              <span style={{ fontWeight: 700, color: "#0F2547", whiteSpace: "nowrap", flexShrink: 0, textTransform: "uppercase" }}>
                {getRxHeader("INVESTIGATIONS", "INVESTIGATIONS", language)}:
              </span>
              <span style={{ color: "#1E293B", fontWeight: 400 }}>{investigationsText}</span>
            </div>
          )}

          {resolvedFollowup && (
            <div style={{ display: "inline-flex", gap: "6px", alignItems: "baseline", lineHeight: 1.35, minWidth: "260px", flex: "1 1 calc(50% - 20px)" }}>
              <span style={{ fontWeight: 700, color: "#0F2547", whiteSpace: "nowrap", flexShrink: 0, textTransform: "uppercase" }}>
                {getRxHeader("FOLLOW-UP / NEXT VISIT & NOTES", "FOLLOW-UP / NEXT VISIT & NOTES", language)}:
              </span>
              <span style={{ fontWeight: 600, color: "#0F2547" }}>{resolvedFollowup}</span>
            </div>
          )}

          {resolvedDiagTests && (
            <div style={{ display: "inline-flex", gap: "6px", alignItems: "baseline", lineHeight: 1.35, minWidth: "260px", flex: "1 1 calc(50% - 20px)" }}>
              <span style={{ fontWeight: 700, color: "#0F2547", whiteSpace: "nowrap", flexShrink: 0, textTransform: "uppercase" }}>
                {getRxHeader("DIAGNOSTIC TEST", "DIAGNOSTIC TEST", language)}:
              </span>
              <span style={{ color: "#1E293B", fontWeight: 400 }}>{resolvedDiagTests}</span>
            </div>
          )}

          {adviceText && (
            <div style={{ display: "inline-flex", gap: "6px", alignItems: "baseline", lineHeight: 1.35, minWidth: "260px", flex: "1 1 calc(50% - 20px)" }}>
              <span style={{ fontWeight: 700, color: "#0F2547", whiteSpace: "nowrap", flexShrink: 0, textTransform: "uppercase" }}>
                {getRxHeader("ADVICE", "ADVICE", language)}:
              </span>
              <span style={{ color: "#1E293B", fontWeight: 400 }}>{adviceText}</span>
            </div>
          )}

          {instructionText && (
            <div style={{ display: "inline-flex", gap: "6px", alignItems: "baseline", lineHeight: 1.35, minWidth: "260px", flex: "1 1 calc(50% - 20px)" }}>
              <span style={{ fontWeight: 700, color: "#0F2547", whiteSpace: "nowrap", flexShrink: 0, textTransform: "uppercase" }}>
                {getRxHeader("INSTRUCTIONS", "INSTRUCTIONS", language)}:
              </span>
              <span style={{ color: "#1E293B", fontWeight: 400 }}>{instructionText}</span>
            </div>
          )}
        </div>
      )}

      {/* Right side: Signature + Doctor Name + QR Code */}
      <div
        style={{
          display: "flex",
          justifyContent: "flex-end",
          alignItems: "flex-end",
          gap: "14px",
          width: "100%",
          marginTop: "2px",
        }}
      >
        <div style={{ textAlign: "right", display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
          {signature && (
            <img
              src={signature}
              alt="Signature"
              style={{
                height: "32px",
                maxWidth: "90px",
                objectFit: "contain",
                marginBottom: "2px",
              }}
            />
          )}
          <div style={{ fontWeight: 700, fontSize: fs(12), color: "#0F2547", lineHeight: 1.2 }}>
            {doctorNameUpper || "DR. ABC NANDRE"}
          </div>
          {doctorRegNo && (
            <div style={{ fontSize: fs(9), color: "#64748b", marginTop: "1px", lineHeight: 1.2 }}>
              (Reg No : {doctorRegNo})
            </div>
          )}
        </div>

        {qrValue && (
          <div
            style={{
              padding: "3px",
              background: "#fff",
              border: "1px solid #e2e8f0",
              borderRadius: "4px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <QRCodeSVG value={qrValue} size={50} level="M" />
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
