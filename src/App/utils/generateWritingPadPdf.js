import jsPDF from "jspdf";
import calculateAge from "./calculateAge";
import timeProvider, { format } from "./timeProvider";

export const generateWritingPadPdf = (patientData, doctorQr) => {
  const doc = new jsPDF();

  // Title
  // doc.setFont("helvetica", "bold");
  // doc.setFontSize(18);
  // doc.text("Vital Sign Chart", 190, 20, { align: "right" });

  // // Doctor Header Details
  const doctor = patientData?.doctor;
  // doc.setFont("helvetica", "normal");
  // doc.setFontSize(12);
  // doc.text(
  //   `Dr. ${doctor?.first_name ?? ""} ${doctor?.middle_name ?? ""} ${
  //     doctor?.last_name ?? ""
  //   }`,
  //   10,
  //   20
  // );
  // doc.text(
  //   `${doctor?.practice_specialty__specialty || "General Practitioner"}`,
  //   10,
  //   26
  // );
  // doc.text(`Reg no: ${doctor?.registration_no || "N/A"}`, 10, 32);
  // doc.text(`${doctor?.qualification || "N/A"}`, 10, 38);

  // // Line After Header
  // doc.line(10, 42, 200, 42);

  // Border Box
  doc.roundedRect(10, 45, 190, 20, 2, 2);
  doc.setFontSize(10);

  // Box Content
  const referredBy = patientData?.referred_by || "---";
  doc.text(`Reg No.: 554`, 12, 50);
  doc.text(`Date: ${format("DD/MM/YYYY")}`, 120, 50);
  doc.text(`Name: ${patientData?.name}`, 12, 56);
  doc.text(`Referred By: ${referredBy}`, 120, 56);
  doc.text(
    `Age / Gender: ${
      patientData?.dob
        ? calculateAge(patientData?.dob)
        : patientData?.age + " Years" || "--"
    } / ${patientData?.gender || "--"}`,
    12,
    62
  );
  doc.text(`Wt (kg): ${patientData?.weight ?? "--"}`, 120, 62);

  // Vital Signs Section
  // doc.setFont("helvetica", "bold");
  // doc.setFontSize(12);
  // doc.text("VITALS:", 10, 80);
  // Line After Header
  doc.line(10, 68, 200, 68);
  // Vital Signs Content
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  // Prepare Vital Signs Content Dynamically
  let vitalSigns = {
    temperature: patientData?.temperature,
    pulse: patientData?.pulse,
    respiratory_rate: patientData?.respiratory_rate,
    blood_group: patientData?.blood_group
      ? patientData?.blood_group?.toUpperCase()
      : null,
    allergy: patientData?.allergy,
    high_bp: patientData?.high_bp,
    low_bp: patientData?.low_bp,
    height: patientData?.height,
    height_unit: patientData?.height_unit,
    menstrual: patientData?.menstrual,
    glucose_level: patientData?.glucose_level,
    allergy: patientData?.allergy,
    medical_history: patientData?.medical_history,
  };

  // Map through vital signs and filter out unwanted/missing data
  let vitals = Object.keys(vitalSigns)?.map((key) => {
    if (
      key === "height_unit" || // Skip height_unit (used later)
      !vitalSigns[key] || // Skip if value is null/undefined
      key === "high_bp" ||
      key === "low_bp" // Handled separately for Blood Pressure
    ) {
      return null;
    }
    return `${key
      .replace(/_/g, " ")
      .replace(/^\w/, (c) => c.toUpperCase())} - ${vitalSigns[key]}`;
  });

  // Add special handling for Blood Pressure
  if (vitalSigns?.high_bp && vitalSigns?.low_bp) {
    vitals.push(
      `Blood Pressure: ${vitalSigns?.low_bp}/${vitalSigns?.high_bp} mm/Hg`
    );
  }

  // Add special handling for Height
  if (vitalSigns?.height) {
    vitals.push(
      `Height: ${vitalSigns?.height} ${vitalSigns?.height_unit || "cm"}`
    );
  }

  // Filter out null/undefined values
  vitals = vitals?.filter((vital) => vital);

  // Bold VITALS label
  doc.setFont("helvetica", "bold");
  doc.text("VITALS: ", 10, 74, { maxWidth: 190 });

  // Reset font to normal for the rest of the content
  doc.setFont("helvetica", "normal");

  // Join the vitals for displaying in PDF
  doc.text(vitals.join(", "), 25, 74, { maxWidth: 170 });

  doc.line(10, 86, 200, 86);

  // Footer Section
  const clinic = patientData?.clinicDetails;
  const pageHeight = doc.internal.pageSize.height;
  const footerStartY = pageHeight - 50;

  doc.setFontSize(10);

  // QR Code Image
  doc.addImage(doctorQr, "PNG", 8, footerStartY - 10, 30, 30);
  doc.text(
    "Scan the QR every time you visit your doctor.",
    40,
    footerStartY + 6
  );
  doc.text("welldonehealth.in", 40, footerStartY + 12);

  // Record Info
  doc.text(
    `Dr. ${doctor?.first_name ?? ""} ${doctor?.middle_name ?? ""} ${
      doctor?.last_name ?? ""
    }`,
    190,
    footerStartY,
    {
      align: "right",
    }
  );

  doc.text(
    `${doctor?.qualification ? doctor?.qualification + ", " : ""}${
      doctor?.practice_specialty__specialty || "General Practitioner"
    }`,
    190,
    footerStartY + 6,
    { align: "right" }
  );
  doc.text(
    `Reg no: ${doctor?.registration_no || "N/A"}`,
    190,
    footerStartY + 12,
    {
      align: "right",
    }
  );
  //   doc.text(`Reg no: ${doctor?.registration_no || "N/A"}`, 10, 32);
  //   doc.text(`${doctor?.qualification || "N/A"}`, 10, 38);

  // Horizontal Line Above Footer
  doc.line(10, footerStartY + 22, 200, footerStartY + 22);

  // Clinic Info
  // doc.text(clinic?.establishment_name, 10, footerStartY + 28);
  // doc.text(
  //   `${clinic?.branch || ""}, ${clinic?.state_name || ""}`,
  //   10,
  //   footerStartY + 34
  // );
  // doc.text(`${clinic?.owner_details_address?.address}`, 10, footerStartY + 40);

  return doc.output("blob");
};
