// import jsPDF from "jspdf";
// import calculateAge from "./calculateAge";
// import timeProvider, { format } from "./timeProvider";

// export const generateVitalsPdf = (patientData, doctorQr) => {
//   const doc = new jsPDF();

//   // Title
//   doc.setFont("helvetica", "bold");
//   doc.setFontSize(18);
//   doc.text("Vital Sign Chart", 190, 20, { align: "right" });

//   // Doctor Header Details
//   const doctor = patientData?.doctor;
//   doc.setFont("helvetica", "normal");
//   doc.setFontSize(12);
//   doc.text(
//     `Dr. ${doctor?.first_name ?? ""} ${doctor?.middle_name ?? ""} ${
//       doctor?.last_name ?? ""
//     }`,
//     10,
//     20
//   );
//   doc.text(
//     `${doctor?.practice_specialty__specialty || "General Practitioner"}`,
//     10,
//     26
//   );
//   doc.text(`Reg no: ${doctor?.registration_no || "N/A"}`, 10, 32);
//   doc.text(`${doctor?.qualification || "N/A"}`, 10, 38);

//   // Line After Header
//   doc.line(10, 42, 200, 42);

//   // Border Box
//   doc.roundedRect(10, 45, 190, 20, 2, 2);
//   doc.setFontSize(10);

//   // Box Content
//   const referredBy = patientData?.referred_by || "N/A";
//   doc.text(`Reg No.: 554`, 12, 50);
//   doc.text(`Date: ${format("DD/MM/YYYY")}`, 120, 50);
//   doc.text(`Name: ${patientData?.name}`, 12, 56);
//   doc.text(`Referred By: ${referredBy}`, 120, 56);
//   doc.text(
//     `Age / Gender: ${
//       patientData?.dob
//         ? calculateAge(patientData?.dob)
//         : patientData?.age + " Years" || "--"
//     } / ${patientData?.gender || "--"}`,
//     12,
//     62
//   );
//   doc.text(`Wt (kg): ${patientData?.weight ?? "--"}`, 120, 62);

//   // Primary Sign Section
//   doc.setFont("helvetica", "bold");
//   doc.setFontSize(12);
//   doc.text("Primary Sign", 10, 80);

//   doc.setFont("helvetica", "normal");
//   doc.setFontSize(10);

//   // Add logic for conditional display of values in Primary Sign Section
//   doc.text(`Pulse (Heart beat / min): ${patientData?.pulse || "--"}`, 12, 86);
//   doc.text(
//     `Blood Pressure (Systolic-Diastolic): ${
//       patientData?.low_bp && patientData?.high_bp
//         ? `${patientData?.low_bp}-${patientData?.high_bp} mm/Hg`
//         : "--"
//     }`,
//     12,
//     92
//   );
//   doc.text(
//     `Body Temperature (°F): ${patientData?.temperature || "--"}`,
//     12,
//     98
//   );
//   doc.text(
//     `Respiratory Rate (Breaths/min): ${patientData?.respiratory_rate || "--"}`,
//     12,
//     104
//   );
//   doc.text(
//     `Height: ${
//       patientData?.height
//         ? `${patientData?.height} ${patientData?.height_unit}`
//         : "--"
//     }`,
//     12,
//     110
//   );

//   // Other Signs Section
//   doc.setFont("helvetica", "bold");
//   doc.setFontSize(12);
//   doc.text("Other Signs", 10, 126);

//   doc.setFont("helvetica", "normal");
//   doc.setFontSize(10);

//   // Add logic for conditional display of values in Other Signs Section
//   doc.text(
//     `Menstrual Cycle (Days/MC): ${patientData?.menstrual || "--"}`,
//     12,
//     132
//   );
//   doc.text(
//     `Blood Glucose Level (mg/dL): ${patientData?.glucose_level || "--"}`,
//     12,
//     138
//   );
//   doc.text(
//     `Blood Group: ${patientData?.blood_group?.toUpperCase() || "--"}`,
//     12,
//     144
//   );
//   doc.text(`Allergy: ${patientData?.allergy || "--"}`, 12, 150);
//   doc.text(`Medical History: ${patientData?.medical_history || "--"}`, 12, 156);

//   // Footer Section
//   const clinic = patientData?.clinicDetails;
//   const pageHeight = doc.internal.pageSize.height;
//   const footerStartY = pageHeight - 50;

//   doc.setFontSize(10);

//   // QR Code Image
//   doc.addImage(doctorQr, "PNG", 8, footerStartY - 20, 40, 40);
//   doc.text(
//     "Scan the QR every time you visit your doctor.",
//     50,
//     footerStartY + 6
//   );
//   doc.text("welldonehealth.in", 50, footerStartY + 12);

//   // Record Info
//   doc.text("Record by", 190, footerStartY + 6, { align: "right" });
//   doc.text(
//     `${doctor?.first_name} ${doctor?.last_name}`,
//     190,
//     footerStartY + 12,
//     {
//       align: "right",
//     }
//   );
//   doc.text("(Receptionist)", 190, footerStartY + 18, { align: "right" });

//   // Horizontal Line Above Footer
//   doc.line(10, footerStartY + 22, 200, footerStartY + 22);

//   // Clinic Info
//   doc.text(clinic?.establishment_name, 10, footerStartY + 28);
//   doc.text(
//     `${clinic?.branch || ""}, ${clinic?.state_name || ""}`,
//     10,
//     footerStartY + 34
//   );
//   doc.text(`${clinic?.owner_details_address?.address}`, 10, footerStartY + 40);

//   return doc.output("blob");
// };


import jsPDF from "jspdf";
import calculateAge from "./calculateAge";
import timeProvider, { format } from "./timeProvider";

export const generateVitalsPdf = (patientData, doctorQr) => {
  const doc = new jsPDF();

  // Title
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text("Vital Sign Chart", 190, 20, { align: "right" });

  // Doctor Header Details
  const doctor = patientData?.doctor;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(12);
  doc.text(
    `Dr. ${doctor?.first_name ?? ""} ${doctor?.middle_name ?? ""} ${
      doctor?.last_name ?? ""
    }`,
    10,
    20
  );
  doc.text(
    `${doctor?.practice_specialty__specialty || "General Practitioner"}`,
    10,
    26
  );
  doc.text(`Reg no: ${doctor?.registration_no || "N/A"}`, 10, 32);
  doc.text(`${doctor?.qualification || "N/A"}`, 10, 38);

  // Line After Header
  doc.line(10, 42, 200, 42);

  // Border Box
  doc.roundedRect(10, 45, 190, 20, 2, 2);
  doc.setFontSize(10);

  // Box Content
  const referredBy = patientData?.referred_by || "N/A";
  doc.text(`Reg No.: 554`, 12, 50);
  doc.text(`Date: ${format("DD/MM/YYYY")}`, 120, 50);
  doc.text(`Name: ${patientData?.name}`, 12, 56);
  doc.text(`Referred By: ${referredBy}`, 120, 56);
  
  // Fixed Age/Gender display to match EditPatientModal format
  const ageDisplay = patientData?.dob 
    ? calculateAge(patientData.dob)
    : patientData?.age || "--";
    
  doc.text(
    `Age / Gender: ${ageDisplay} / ${patientData?.gender || "--"}`,
    12,
    62
  );
  doc.text(`Wt (kg): ${patientData?.weight ?? "--"}`, 120, 62);

  // Primary Sign Section
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("Primary Sign", 10, 80);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);

  // Add logic for conditional display of values in Primary Sign Section
  doc.text(`Pulse (Heart beat / min): ${patientData?.pulse || "--"}`, 12, 86);
  doc.text(
    `Blood Pressure (Systolic-Diastolic): ${
      patientData?.low_bp && patientData?.high_bp
        ? `${patientData?.low_bp}-${patientData?.high_bp} mm/Hg`
        : "--"
    }`,
    12,
    92
  );
  doc.text(
    `Body Temperature (°F): ${patientData?.temperature || "--"}`,
    12,
    98
  );
  doc.text(
    `Respiratory Rate (Breaths/min): ${patientData?.respiratory_rate || "--"}`,
    12,
    104
  );
  doc.text(
    `Height: ${
      patientData?.height
        ? `${patientData?.height} ${patientData?.height_unit}`
        : "--"
    }`,
    12,
    110
  );

  // Other Signs Section
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("Other Signs", 10, 126);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);

  // Add logic for conditional display of values in Other Signs Section
  doc.text(
    `Menstrual Cycle (Days/MC): ${patientData?.menstrual || "--"}`,
    12,
    132
  );
  doc.text(
    `Blood Glucose Level (mg/dL): ${patientData?.glucose_level || "--"}`,
    12,
    138
  );
  doc.text(
    `Blood Group: ${patientData?.blood_group?.toUpperCase() || "--"}`,
    12,
    144
  );
  doc.text(`Allergy: ${patientData?.allergy || "--"}`, 12, 150);
  doc.text(`Medical History: ${patientData?.medical_history || "--"}`, 12, 156);

  // Footer Section
  const clinic = patientData?.clinicDetails;
  const pageHeight = doc.internal.pageSize.height;
  const footerStartY = pageHeight - 50;

  doc.setFontSize(10);

  // QR Code Image
  doc.addImage(doctorQr, "PNG", 8, footerStartY - 20, 40, 40);
  doc.text(
    "Scan the QR every time you visit your doctor.",
    50,
    footerStartY + 6
  );
  doc.text("welldonehealth.in", 50, footerStartY + 12);

  // Record Info
  doc.text("Record by", 190, footerStartY + 6, { align: "right" });
  doc.text(
    `${doctor?.first_name} ${doctor?.last_name}`,
    190,
    footerStartY + 12,
    {
      align: "right",
    }
  );
  doc.text("(Receptionist)", 190, footerStartY + 18, { align: "right" });

  // Horizontal Line Above Footer
  doc.line(10, footerStartY + 22, 200, footerStartY + 22);

  // Clinic Info
  doc.text(clinic?.establishment_name, 10, footerStartY + 28);
  doc.text(
    `${clinic?.branch || ""}, ${clinic?.state_name || ""}`,
    10,
    footerStartY + 34
  );
  doc.text(`${clinic?.owner_details_address?.address}`, 10, footerStartY + 40);

  return doc.output("blob");
};