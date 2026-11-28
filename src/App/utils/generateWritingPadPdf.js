import jsPDF from "jspdf";
import calculateAge from "./calculateAge";
import timeProvider, { format } from "./timeProvider";

export const generateWritingPadPdf = (patientData, doctorQr) => {
  const doc = new jsPDF();


  // doc.setFont("helvetica", "bold");
  // doc.setFontSize(18);
  // doc.text("Vital Sign Chart", 190, 20, { align: "right" });


  const doctor = patientData?.doctor;
  // doc.setFont("helvetica", "normal");
  // doc.setFontSize(12);
  // doc.text(
  //   `Dr. ${doctor?.first_name ?? ""} ${doctor?.middle_name ?? ""} ${

  //   }`,



  // doc.text(
  //   `${doctor?.practice_specialty__specialty || "General Practitioner"}`,



  // doc.text(`Reg no: ${doctor?.registration_no || "N/A"}`, 10, 32);
  // doc.text(`${doctor?.qualification || "N/A"}`, 10, 38);


  // doc.line(10, 42, 200, 42);


  doc.roundedRect(10, 45, 190, 20, 2, 2);
  doc.setFontSize(10);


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


  // doc.setFont("helvetica", "bold");
  // doc.setFontSize(12);
  // doc.text("VITALS:", 10, 80);

  doc.line(10, 68, 200, 68);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);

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


  if (vitalSigns?.high_bp && vitalSigns?.low_bp) {
    const high = Math.max(Number(vitalSigns.high_bp), Number(vitalSigns.low_bp));
    const low = Math.min(Number(vitalSigns.high_bp), Number(vitalSigns.low_bp));
    vitals.push(
      `Blood Pressure: ${high}/${low} mm/Hg`
    );
  }


  if (vitalSigns?.height) {
    vitals.push(
      `Height: ${vitalSigns?.height} ${vitalSigns?.height_unit || "cm"}`
    );
  }


  vitals = vitals?.filter((vital) => vital);


  doc.setFont("helvetica", "bold");
  doc.text("VITALS: ", 10, 74, { maxWidth: 190 });


  doc.setFont("helvetica", "normal");


  doc.text(vitals.join(", "), 25, 74, { maxWidth: 170 });

  doc.line(10, 86, 200, 86);


  const clinic = patientData?.clinicDetails;
  const pageHeight = doc.internal.pageSize.height;
  const footerStartY = pageHeight - 50;

  doc.setFontSize(10);


  doc.addImage(doctorQr, "PNG", 8, footerStartY - 10, 30, 30);
  doc.text(
    "Scan the QR every time you visit your doctor.",
    40,
    footerStartY + 6
  );
  doc.text("welldonehealth.in", 40, footerStartY + 12);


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


  doc.line(10, footerStartY + 22, 200, footerStartY + 22);


  // doc.text(clinic?.establishment_name, 10, footerStartY + 28);
  // doc.text(
  //   `${clinic?.branch || ""}, ${clinic?.state_name || ""}`,



  // doc.text(`${clinic?.owner_details_address?.address}`, 10, footerStartY + 40);

  return doc.output("blob");
};
