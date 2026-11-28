import React from "react";
import { QRCodeSVG } from "qrcode.react";
import { translateDosageText, translateClinicalText } from "../../../../utils/rxDynamicTranslations";

export const formatDosageWithParentheses = (dosagePart, language = "en") => {
  if (!dosagePart || dosagePart === "—" || dosagePart === "-") return "";
  let str = String(dosagePart).trim();

  // If not already translated (no regional non-Latin chars), translate
  const hasNonLatin = /[\u0900-\u0D7F\u0980-\u09FF\u0A00-\u0A7F\u0A80-\u0AFF\u0B00-\u0B7F\u0B80-\u0BFF\u0C00-\u0C7F\u0C80-\u0CFF\u0D00-\u0D7F\u0600-\u06FF]/.test(str);
  if (language && language !== "en" && !hasNonLatin) {
    str = translateDosageText(str, language) || translateClinicalText(str, language) || str;
  }

  // Remove duplicate adjacent parenthetical patterns like "(सोते समय) (सोते समय)"
  str = str.replace(/\(([^)]+)\)\s*\(\1\)/g, "($1)");

  // Ensure large em-dash across dashes in dosage frequency, e.g. 1-1-2 -> 1 — 1 — 2
  str = str.replace(/(\d+)\s*[-–—]\s*(?=\d+)/g, "$1 \u2014 ");

  if (str.startsWith("(") && str.includes(")")) {
    return `${str} `;
  }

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

export const isTimingDuplicate = (instruction, dosagePart, timing) => {
  if (!timing || timing === "—" || timing === "-") return true;
  const t = String(timing).trim().toLowerCase();
  if (!t) return true;
  const inst = String(instruction || "").toLowerCase();
  const dose = String(dosagePart || "").toLowerCase();
  return (inst.length > 0 && inst.includes(t)) || (dose.length > 0 && dose.includes(t));
};

export const extractMedicineComposition = (med) => {
  if (!med) return '';
  if (typeof med === 'string') {
    try {
      const clean = med.trim().toLowerCase();
      const map = JSON.parse(localStorage.getItem('emr_drug_compositions') || '{}');
      if (map[clean]) return map[clean];
      const stripped = clean
        .replace(/\b(tab|tabs|tablet|tablets|cap|caps|capsule|capsules|syp|syrup|inj|injection|drops|drop|cream|gel|susp|suspension|oint|ointment|solution|soln|infusion|spray|pdr|powder|liq|liquid)\b/gi, '')
        .replace(/[^a-z0-9]/g, '')
        .trim();
      if (map[stripped]) return map[stripped];
      if (/^(paracetamol|pcm|acetaminophen)/i.test(clean)) {
        const m = clean.match(/(\d+(\.\d+)?\s*(mg|g|ml)?)/i);
        return m ? `Paracetamol (${m[1].trim()})` : 'Paracetamol';
      }
      return '';
    } catch (_e) {
      return '';
    }
  }

  // 1. Direct string candidates
  const directCandidates = [
    med.composition_name,
    med.composition,
    med.generic_name,
    med.salt,
    med.drug_composition,
    med.salt_composition,
    med.generic,
    med.active_ingredient,
    med.formula,
    med.composition_title,
    med.data?.composition_name,
    med.data?.composition,
    med.data?.generic_name,
    med.data?.salt,
    med.data?.drug_composition,
    med.additional?.composition_name,
    med.additional?.composition,
    med.additional?.generic_name,
    med.additional?.salt,
    med.raw?.composition_name,
    med.raw?.composition,
    med.raw?.generic_name,
    med.raw?.salt,
    med.medicine?.composition_name,
    med.medicine?.composition,
    med.medicine?.generic_name,
    med.medicine_data?.composition_name,
    med.medicine_data?.composition,
    med.item?.composition,
    med.item?.composition_name,
    med.product?.composition,
    med.product?.composition_name,
  ];

  for (const c of directCandidates) {
    if (typeof c === 'string' && c.trim() && c.trim() !== 'null' && c.trim() !== 'undefined' && c.trim() !== '[object Object]') {
      return c.trim();
    }
  }

  // 2. Objects or arrays (e.g. composition_details, composition object)
  const complexCandidates = [
    med.composition_details,
    med.composition_name,
    med.composition,
    med.data?.composition_details,
    med.raw?.composition_details,
    med.medicine?.composition_details,
  ];

  for (const compObj of complexCandidates) {
    if (Array.isArray(compObj) && compObj.length > 0) {
      const parts = compObj.map(item => {
        if (typeof item === 'string') return item.trim();
        if (item && typeof item === 'object') {
          return item.name || item.composition_name || item.composition || item.salt || item.salt_name || item.generic_name || item.label || item.value || '';
        }
        return '';
      }).filter(Boolean);
      if (parts.length > 0) return parts.join(' + ');
    } else if (compObj && typeof compObj === 'object') {
      const name = compObj.name || compObj.composition_name || compObj.composition || compObj.title || compObj.generic_name || compObj.salt || compObj.salt_name || compObj.label || compObj.value;
      if (typeof name === 'string' && name.trim()) return name.trim();
    }
  }

  // 3. Fallback: Lookup by medicine name in persistent emr_drug_compositions
  const drugName = med.drug_name || med.name || med.product_name || '';
  if (drugName && typeof window !== 'undefined') {
    try {
      const clean = String(drugName).trim().toLowerCase();
      const map = JSON.parse(localStorage.getItem('emr_drug_compositions') || '{}');
      if (map[clean]) return map[clean];
      const stripped = clean
        .replace(/\b(tab|tabs|tablet|tablets|cap|caps|capsule|capsules|syp|syrup|inj|injection|drops|drop|cream|gel|susp|suspension|oint|ointment|solution|soln|infusion|spray|pdr|powder|liq|liquid)\b/gi, '')
        .replace(/[^a-z0-9]/g, '')
        .trim();
      if (map[stripped]) return map[stripped];
      if (/^(paracetamol|pcm|acetaminophen)/i.test(clean)) {
        const m = clean.match(/(\d+(\.\d+)?\s*(mg|g|ml)?)/i);
        const comp = m ? `Paracetamol (${m[1].trim()})` : 'Paracetamol';
        map[clean] = comp;
        try { localStorage.setItem('emr_drug_compositions', JSON.stringify(map)); } catch (_) {}
        return comp;
      }
    } catch (_e) {}
  }

  return '';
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

const HEADER_THEMES = {
  template1: {
    // Screenshot 5: Charcoal Black with bottom orange stripe and orange badge
    background: "#1E2022",
    bottomBorder: "4px solid #F97316",
    doctorNameColor: "#FFFFFF",
    subtextColor: "#9CA3AF",
    badgeBg: "#F97316",
    badgeTextColor: "#FFFFFF",
    padding: "14px 22px 12px",
    showSideStrips: false,
  },
  template2: {
    // Screenshot 4: Pure White with wide vertical red strips (30px) on left and right, red doctor names, red badge
    background: "#FFFFFF",
    bottomBorder: "1px solid #E5E7EB",
    doctorNameColor: "#B91C1C",
    subtextColor: "#6B7280",
    badgeBg: "#B91C1C",
    badgeTextColor: "#FFFFFF",
    padding: "14px 44px 14px",
    showSideStrips: true,
    stripColor: "#B91C1C",
    stripWidth: "30px",
  },
  template3: {
    // Screenshot 3: Forest Green with mint green badge
    background: "#163E2E",
    bottomBorder: "none",
    doctorNameColor: "#FFFFFF",
    subtextColor: "#84B89E",
    badgeBg: "#34D399",
    badgeTextColor: "#FFFFFF",
    padding: "14px 22px 14px",
    showSideStrips: false,
  },
  template4: {
    // Screenshot 2: Deep Navy Blue with bright red badge
    background: "#0B2545",
    bottomBorder: "none",
    doctorNameColor: "#FFFFFF",
    subtextColor: "#93C5FD",
    badgeBg: "#E11D48",
    badgeTextColor: "#FFFFFF",
    padding: "14px 22px 14px",
    showSideStrips: false,
  },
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
  templateVariant = "template1",
  leftMargin,
  rightMargin,
  topMargin,
  showHeaderDetails = true,
}) => {
  const hasImage = Boolean((hasUploadedHeader ?? Boolean(headerImage)) && headerImage);
  const theme = HEADER_THEMES[templateVariant] || HEADER_THEMES.template1;

  const leftDocName =
    doctorDisplayName ||
    (doctor
      ? `Dr. ${[doctor.first_name, doctor.middle_name, doctor.last_name].filter(Boolean).join(" ")}`.trim()
      : "");

  const leftDocQualLines = [
    doctor?.qualification,
    doctor?.registration_no ? `Reg. No. ${doctor.registration_no}` : null,
  ].filter(Boolean);

  const leftDocSpeciality = doctor?.speciality || doctor?.designation || "";

  const hasSecondaryDoctor = Boolean(
    secondaryDoctor && (secondaryDoctor.name || secondaryDoctor.displayName)
  );
  const rightDocName = hasSecondaryDoctor
    ? (secondaryDoctor.displayName || secondaryDoctor.name)
    : "";

  const rightDocQualLines = hasSecondaryDoctor
    ? [
        secondaryDoctor.qualification,
        secondaryDoctor.registration_no ? `Reg. No. ${secondaryDoctor.registration_no}` : null,
        secondaryDoctor.designation,
      ].filter(Boolean)
    : [];

  const clinicName = !hasSecondaryDoctor
    ? (clinicDetails?.name || clinicDetails?.clinic_name || clinicDetails?.establishment_name || "")
    : "";
  const clinicContact = !hasSecondaryDoctor
    ? (clinicDetails?.contact_number || clinicDetails?.phone || clinicDetails?.telephone || "")
    : "";

  const hasAnyHeaderData = Boolean(leftDocName || clinicName || hasSecondaryDoctor);

  // If toggle is OFF (showHeaderDetails === false) or no header text and no image -> show light gray box in the header
  if (showHeaderDetails === false || (!hasImage && !hasAnyHeaderData)) {
    const headerBoxH = useHeaderHeight && resolvedHeaderH > 0
      ? `${resolvedHeaderH}cm`
      : (topMargin && topMargin > 0 ? `${topMargin}cm` : "86px");

    return (
      <div
        className="rx-header-placeholder-box"
        style={{
          width: "100%",
          height: headerBoxH,
          minHeight: headerBoxH,
          backgroundColor: "#F1F5F9",
          border: "1px dashed #CBD5E1",
          borderRadius: "4px",
          boxSizing: "border-box",
          userSelect: "none",
        }}
      />
    );
  }

  const headerH = useHeaderHeight && resolvedHeaderH > 0
    ? `${resolvedHeaderH}cm`
    : (hasImage ? "86px" : "auto");

  return (
    <div
      className="rx-header-wrapper"
      style={{
        position: "relative",
        width: "100%",
        minHeight: hasImage ? headerH : "auto",
        height: hasImage ? headerH : "auto",
        overflow: "hidden",
        boxSizing: "border-box",
      }}
    >
      {/* Default Header Text Banner (comes by default) */}
      <div
        className="rx-header-text-banner"
        style={{
          background: theme.background,
          borderBottom: theme.bottomBorder !== "none" ? theme.bottomBorder : "none",
          padding: theme.padding,
          position: "relative",
          zIndex: 1,
          color: theme.doctorNameColor,
          width: "100%",
          height: hasImage ? "100%" : "auto",
          minHeight: hasImage ? headerH : "auto",
          boxSizing: "border-box",
        }}
      >
        {theme.showSideStrips && (
          <>
            <div
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                width: theme.stripWidth || "30px",
                height: "100%",
                backgroundColor: theme.stripColor || "#B91C1C",
                zIndex: 2,
              }}
            />
            <div
              style={{
                position: "absolute",
                top: 0,
                right: 0,
                width: theme.stripWidth || "30px",
                height: "100%",
                backgroundColor: theme.stripColor || "#B91C1C",
                zIndex: 2,
              }}
            />
          </>
        )}

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            gap: "16px",
          }}
        >
          {/* Left Doctor */}
          <div style={{ flex: 1 }}>
            {leftDocName && (
              <div
                style={{
                  fontWeight: 700,
                  fontSize: fs(15),
                  lineHeight: 1.2,
                  letterSpacing: "0.2px",
                  color: theme.doctorNameColor,
                }}
              >
                {leftDocName}
              </div>
            )}
            {leftDocQualLines.length > 0 && (
              <div
                style={{
                  color: theme.subtextColor,
                  fontSize: fs(9.5),
                  marginTop: 3,
                  lineHeight: 1.35,
                }}
              >
                {leftDocQualLines.map((line, idx) => (
                  <div key={idx}>{line}</div>
                ))}
              </div>
            )}
            {leftDocSpeciality && (
              <span
                style={{
                  display: "inline-block",
                  marginTop: "6px",
                  padding: "2px 8px",
                  background: theme.badgeBg,
                  color: theme.badgeTextColor,
                  fontSize: fs(8.5),
                  fontWeight: 700,
                  borderRadius: "3px",
                  textTransform: "uppercase",
                  letterSpacing: "0.5px",
                }}
              >
                {leftDocSpeciality}
              </span>
            )}
          </div>

          {/* Right Doctor or Clinic Header */}
          {(hasSecondaryDoctor || clinicName) && (
            <div style={{ textAlign: "right", flex: 1 }}>
              {hasSecondaryDoctor ? (
                <>
                  <div
                    style={{
                      fontWeight: 700,
                      fontSize: fs(14.5),
                      lineHeight: 1.2,
                      color: theme.doctorNameColor,
                    }}
                  >
                    {rightDocName}
                  </div>
                  {rightDocQualLines.length > 0 && (
                    <div
                      style={{
                        color: theme.subtextColor,
                        fontSize: fs(9.5),
                        marginTop: 3,
                        lineHeight: 1.35,
                      }}
                    >
                      {rightDocQualLines.map((line, idx) => (
                        <div key={idx}>{line}</div>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                clinicName && (
                  <>
                    <div
                      style={{
                        fontWeight: 700,
                        fontSize: fs(14.5),
                        lineHeight: 1.2,
                        color: theme.doctorNameColor,
                      }}
                    >
                      {clinicName}
                    </div>
                    {clinicContact && (
                      <div
                        style={{
                          color: theme.subtextColor,
                          fontSize: fs(9.5),
                          marginTop: 3,
                          lineHeight: 1.35,
                        }}
                      >
                        ☎ {clinicContact}
                      </div>
                    )}
                  </>
                )
              )}
            </div>
          )}
        </div>
      </div>

      {/* When Header Image is uploaded, it OVERLAPS the header text */}
      {hasImage && (
        <div
          className="rx-header-image-container"
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            zIndex: 10,
            backgroundColor: "#fff",
            boxSizing: "border-box",
          }}
        >
          <img
            src={headerImage}
            alt="Header"
            style={{
              width: "100%",
              height: "100%",
              objectFit: "fill",
              display: "block",
            }}
          />
        </div>
      )}
    </div>
  );
};

export const RxBarcode = ({ barcodeDataUrl, uhidDisplay, fs }) => {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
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
            margin: "0 auto",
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
            fontSize: fs(9.5),
            color: "#334155",
            margin: "0 auto",
          }}
        >
          ||||||||||||||||||||||
        </div>
      )}
      <div
        style={{
          fontSize: fs(10.5),
          fontWeight: 600,
          color: "#1E293B",
          marginTop: "2px",
          letterSpacing: "0.5px",
          fontFamily: "monospace",
          textAlign: "center",
          whiteSpace: "nowrap",
        }}
      >
        ABHA/UHID - {uhidDisplay || "—"}
      </div>
    </div>
  );
};

export const stripTimeFromFollowup = (text) => {
  if (!text || typeof text !== "string") return text;
  return text
    .replace(/(?:\s+at)?\s+\d{1,2}:\d{2}(?::\d{2})?(?:\s*[ap]m)?(?=[,\s\)]|$)/gi, "")
    .replace(/T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})?/gi, "")
    .replace(/\s{2,}/g, " ")
    .trim();
};

export const renderMedicalHistory = (text) => {
  if (!text || typeof text !== "string") return text;

  const groups = text.split(/;\s*/);

  return groups.map((group, gIdx) => {
    const trimmed = group.trim();
    if (!trimmed) return null;

    const colonIdx = trimmed.indexOf(":");
    if (colonIdx !== -1) {
      const label = trimmed.slice(0, colonIdx + 1);
      const value = trimmed.slice(colonIdx + 1);

      return (
        <span key={gIdx}>
          <strong style={{ fontWeight: 700, color: "#000000" }}>{label}</strong>
          <span>{value}</span>
          {gIdx < groups.length - 1 ? "; " : ""}
        </span>
      );
    }

    return (
      <span key={gIdx}>
        <span>{trimmed}</span>
        {gIdx < groups.length - 1 ? "; " : ""}
      </span>
    );
  });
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
  diagnosisText,
  signature,
  doctorNameUpper,
  doctorRegNo,
  qrValue,
  fs,
  getRxHeader,
  language,
}) => {
  const rawFollowup =
    followupDisplay ||
    (revisitText && followupNote
      ? `${revisitText} (Note: ${followupNote})`
      : revisitText || (followupNote ? `Note: ${followupNote}` : ""));

  const resolvedFollowup = stripTimeFromFollowup(rawFollowup);

  const resolvedDiagTests = diagnosticTestsText || "";

  const hasNotes = Boolean(
    investigationsText ||
    resolvedFollowup ||
    adviceText ||
    instructionText ||
    resolvedDiagTests
  );

  return (
    <div
      className="rx-bottom-section"
      style={{
        marginTop: "10px",
        marginBottom: "8px",
        paddingTop: "2px",
        display: "flex",
        flexDirection: "column",
        gap: "8px",
        pageBreakInside: "auto",
        breakInside: "auto",
        width: "100%",
      }}
    >
      {/* Top: All Clinical Notes / Sections across full width */}
      {hasNotes && (
        <div
          style={{
            width: "100%",
            display: "flex",
            flexDirection: "column",
            gap: "2px",
            fontSize: fs(10.5),
            color: "#1e293b",
          }}
        >
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              border: "none",
              fontSize: fs(10.5),
              lineHeight: 1.4,
            }}
          >
            <tbody>
              {/* 1. Investigation */}
              {investigationsText && (
                <tr style={{ verticalAlign: "top", pageBreakInside: "avoid", breakInside: "avoid" }}>
                  <td
                    style={{
                      padding: "2px 14px 2px 0",
                      fontWeight: 700,
                      color: "#374151",
                      whiteSpace: "nowrap",
                      width: "1%",
                      textTransform: "uppercase",
                      border: "none",
                    }}
                  >
                    {getRxHeader("INVESTIGATION", getRxHeader("INVESTIGATIONS", "INVESTIGATION", language), language)}:
                  </td>
                  <td style={{ padding: "2px 0", color: "#000000", fontWeight: 500, border: "none" }}>
                    {investigationsText}
                  </td>
                </tr>
              )}

              {/* 2. Next Visit (Follow Up) */}
              {resolvedFollowup && (
                <tr style={{ verticalAlign: "top", pageBreakInside: "avoid", breakInside: "avoid" }}>
                  <td
                    style={{
                      padding: "2px 14px 2px 0",
                      fontWeight: 700,
                      color: "#374151",
                      whiteSpace: "nowrap",
                      width: "1%",
                      textTransform: "uppercase",
                      border: "none",
                    }}
                  >
                    {getRxHeader("NEXT VISIT", "NEXT VISIT", language)}:
                  </td>
                  <td style={{ padding: "2px 0", fontWeight: 600, color: "#000000", border: "none" }}>
                    {resolvedFollowup}
                  </td>
                </tr>
              )}

              {/* 3. Advice */}
              {adviceText && (
                <tr style={{ verticalAlign: "top", pageBreakInside: "avoid", breakInside: "avoid" }}>
                  <td
                    style={{
                      padding: "2px 14px 2px 0",
                      fontWeight: 700,
                      color: "#374151",
                      whiteSpace: "nowrap",
                      width: "1%",
                      textTransform: "uppercase",
                      border: "none",
                    }}
                  >
                    {getRxHeader("ADVICE", "ADVICE", language)}:
                  </td>
                  <td style={{ padding: "2px 0", color: "#000000", fontWeight: 400, border: "none" }}>
                    {adviceText}
                  </td>
                </tr>
              )}

              {/* 4. Instructions */}
              {instructionText && (
                <tr style={{ verticalAlign: "top", pageBreakInside: "avoid", breakInside: "avoid" }}>
                  <td
                    style={{
                      padding: "2px 14px 2px 0",
                      fontWeight: 700,
                      color: "#374151",
                      whiteSpace: "nowrap",
                      width: "1%",
                      textTransform: "uppercase",
                      border: "none",
                    }}
                  >
                    {getRxHeader("INSTRUCTIONS", "INSTRUCTIONS", language)}:
                  </td>
                  <td style={{ padding: "2px 0", color: "#000000", fontWeight: 400, border: "none" }}>
                    {instructionText}
                  </td>
                </tr>
              )}

              {/* 5. Diagnostic Tests */}
              {resolvedDiagTests && (
                <tr style={{ verticalAlign: "top", pageBreakInside: "avoid", breakInside: "avoid" }}>
                  <td
                    style={{
                      padding: "2px 14px 2px 0",
                      fontWeight: 700,
                      color: "#374151",
                      whiteSpace: "nowrap",
                      width: "1%",
                      textTransform: "uppercase",
                      border: "none",
                    }}
                  >
                    {getRxHeader("DIAGNOSTIC TEST", getRxHeader("DIAGNOSTIC TESTS", "DIAGNOSTIC TEST", language), language)}:
                  </td>
                  <td style={{ padding: "2px 0", color: "#000000", fontWeight: 400, border: "none" }}>
                    {resolvedDiagTests}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Bottom: QR Code on Left and Signature on Right below all content */}
      <div
        className="rx-bottom-signature"
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
          width: "100%",
          marginTop: hasNotes ? "12px" : "8px",
          paddingTop: "4px",
          pageBreakInside: "avoid",
          breakInside: "avoid",
        }}
      >
        {/* Left side: QR Code */}
        <div
          style={{
            padding: "2px",
            background: "#fff",
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-start",
            justifyContent: "flex-end",
            flexShrink: 0,
          }}
        >
          <QRCodeSVG value={qrValue || "https://welldonehealth.in"} size={54} level="M" />
        </div>

        {/* Right side: Signature + Doctor Name + Reg No */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-end",
            flexShrink: 0,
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
            {doctorNameUpper ? (
              <div style={{ fontWeight: 700, fontSize: fs(12.5), color: "#000000", lineHeight: 1.2 }}>
                {doctorNameUpper}
              </div>
            ) : null}
            {doctorRegNo && (
              <div style={{ fontSize: fs(10.5), fontWeight: 600, color: "#1E293B", marginTop: "2px", lineHeight: 1.2 }}>
                (Reg No : {doctorRegNo})
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export const RxFooter = ({
  isPrint,
  hasUploadedFooter,
  footerImage,
  useFooterHeight,
  resolvedFooterH,
  clinicAddress,
  clinicPhone,
  clinicNote,
  fs,
  leftMargin,
  rightMargin,
  bottomMargin,
  showFooterDetails = true,
}) => {
  const footerBoxH = useFooterHeight && resolvedFooterH > 0
    ? `${resolvedFooterH}cm`
    : (bottomMargin && bottomMargin > 0 ? `${bottomMargin}cm` : "48px");

  // If toggle is OFF (showFooterDetails === false) -> show light gray box in the footer (skip in print if no bottom margin)
  if (showFooterDetails === false) {
    if (isPrint && !useFooterHeight && !(bottomMargin > 0)) {
      return null;
    }
    return (
      <div
        className="rx-footer-placeholder-box"
        style={{
          width: "100%",
          height: isPrint && !useFooterHeight && !(bottomMargin > 0) ? 0 : footerBoxH,
          minHeight: isPrint && !useFooterHeight && !(bottomMargin > 0) ? 0 : footerBoxH,
          backgroundColor: isPrint ? "transparent" : "#F1F5F9",
          border: isPrint ? "none" : "1px dashed #CBD5E1",
          borderRadius: "4px",
          boxSizing: "border-box",
          marginTop: "auto",
          userSelect: "none",
        }}
      />
    );
  }

  const hasImage = Boolean(hasUploadedFooter && footerImage);
  const hasAnyFooterData = Boolean(clinicNote || clinicAddress || clinicPhone);

  if (!hasImage && !hasAnyFooterData) {
    if (isPrint && !useFooterHeight && !(bottomMargin > 0)) {
      return null;
    }
    return (
      <div
        className="rx-footer-placeholder-box"
        style={{
          width: "100%",
          height: isPrint && !useFooterHeight && !(bottomMargin > 0) ? 0 : footerBoxH,
          minHeight: isPrint && !useFooterHeight && !(bottomMargin > 0) ? 0 : footerBoxH,
          backgroundColor: isPrint ? "transparent" : "#F1F5F9",
          border: isPrint ? "none" : "1px dashed #CBD5E1",
          borderRadius: "4px",
          boxSizing: "border-box",
          marginTop: "auto",
          userSelect: "none",
        }}
      />
    );
  }

  return (
    <div
      className="rx-footer-wrapper"
      style={{
        position: "relative",
        width: "100%",
        marginTop: "auto",
        minHeight: hasImage ? footerBoxH : "auto",
        height: hasImage && useFooterHeight && resolvedFooterH > 0 ? footerBoxH : "auto",
        boxSizing: "border-box",
        overflow: "hidden",
      }}
    >
      {/* Default Footer Text */}
      {hasAnyFooterData && (
        <div
          className="rx-footer"
          style={{
            borderTop: "1px solid #e2e8f0",
            paddingTop: "6px",
            paddingBottom: "8px",
            textAlign: "center",
            backgroundColor: "#fff",
            width: "100%",
            height: hasImage ? "100%" : "auto",
            position: "relative",
            zIndex: 1,
            boxSizing: "border-box",
          }}
        >
          {clinicNote && (
            <div
              style={{
                fontSize: fs(11),
                fontWeight: 700,
                color: "#0F2547",
                marginBottom: "3px",
              }}
            >
              {clinicNote}
            </div>
          )}
          {(clinicAddress || clinicPhone) && (
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                gap: "16px",
                fontSize: fs(10),
                fontWeight: 500,
                color: "#000000",
                flexWrap: "wrap",
              }}
            >
              {clinicAddress && <span>{clinicAddress}</span>}
              {clinicPhone && <span>☎ : {clinicPhone}</span>}
            </div>
          )}
        </div>
      )}

      {/* When Footer Image is uploaded, it OVERLAPS the footer text */}
      {hasImage && (
        <div
          className="rx-footer-image-container"
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            zIndex: 10,
            backgroundColor: "#fff",
            boxSizing: "border-box",
          }}
        >
          <img
            src={footerImage}
            alt="Footer"
            style={{
              width: "100%",
              height: "100%",
              objectFit: "fill",
              display: "block",
            }}
          />
        </div>
      )}
    </div>
  );
};
