import ReactDOMServer from "react-dom/server";
import PrescriptionPreview from "../PrescriptionModel/PrescriptionPreview";
import { resolvePatientBarcodeRaw } from "../../utils/prescriptionBarcode";

function printPrescription({
  appointment_number,
  patient,
  prescriptionDetails,
  date,
  prescriptionLayout,
  layoutMargin,
  selectedDoctorDetails,
  selectedBranchDetails,
  prescriptionFormat,
  layoutLogo,
  pageSize,
  submitFunction,
}) {
  const newWindow = window.open("", "_blank");
  if (!newWindow) {
    const { message } = require("antd");
    message.error("Popup blocked. Please allow popups for this site to print.");
    return;
  }

  // Extract the barcode value (consistently prioritizing UHID across the app)
  const barcodeValue = resolvePatientBarcodeRaw(patient) || patient?.uhid || "";

  // Extract all stylesheets and links from the parent head dynamically
  const headElements = Array.from(window.document.head.querySelectorAll("style, link"))
    .map(el => el.outerHTML)
    .join("\n");

  newWindow.document.write(`
<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8">
    <title>Print Prescription</title>
    <base href="${window.location.origin}/">
    ${headElements}
    <style>
      /* Apply print-specific styles here */
      @page {
        size: A4 portrait;
        margin: 0;
      }                      
      @media print {
        html, body {
          background-color: white !important;
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
          width: 100% !important;
          margin: 0 !important;
          padding: 0 !important;
        }
        .prescription-container,
        .classic-rx-container,
        .clinical-rx-container,
        .premium-rx-container,
        .minimal-rx-container,
        .modern-rx-container {
          width: 210mm !important;
          max-width: 210mm !important;
          min-height: 297mm !important;
          margin: 0 auto !important;
          border: none !important;
          box-shadow: none !important;
          box-sizing: border-box !important;
        }
        .container {
          width: 100%;
          font-family: 'Inter', sans-serif;
        }
        .th-layout-margin {
          margin-top: ${layoutMargin}cm;
        }
        p {
          margin-top: 0.5rem !important;
          margin: 0px;
          font-size: 14px !important;
        }
        .p-1 {
          padding: 0.3rem !important;
          padding-right: 1.5rem !important;
        }
        .bg-color {
          background: white !important;
        }
        .th-red-line {
          background-color: #FE0000 !important;
          height: 1.5px;
        }
        .th-blue-line {
          background-color: #01549A !important;
          height: 3px;
        }
        .th-black-line {
          margin-top: 15px;
          margin-bottom: 15px;
          background-color: #ABABAB !important;
          height: 2px;
        }
      }
    </style>
    <!-- JsBarcode library for generating the barcode dynamically in the print window -->
    <script src="https://cdnjs.cloudflare.com/ajax/libs/jsbarcode/3.11.5/JsBarcode.all.min.js"></script>
    <script>
      window.onload = function() {
        const barcodeVal = "${barcodeValue}";
        if (barcodeVal && barcodeVal !== "undefined" && barcodeVal !== "null" && barcodeVal.trim() !== "") {
          const svgs = document.querySelectorAll(".barcode-svg");
          svgs.forEach(function(svg) {
            try {
              JsBarcode(svg, barcodeVal, {
                format: "CODE128",
                displayValue: false,
                width: 1.2,
                height: 35,
                margin: 0,
                background: "transparent",
                lineColor: "#000000"
              });
            } catch (e) {
              console.error("Barcode generation failed in print window:", e);
            }
          });
        }
      };
    </script>
  </head>
  <body>
    ${ReactDOMServer.renderToString(
      <PrescriptionPreview
        appointment_number={appointment_number}
        layoutMargin={layoutMargin}
        patient={patient}
        doctor={selectedDoctorDetails}
        vitalSigns={prescriptionDetails?.vital_sign || prescriptionDetails?.vitalSigns}
        diagnosis={prescriptionDetails?.diagnosis}
        summary={prescriptionDetails?.summary}
        prescription={prescriptionDetails?.prescription ?? []}
        clinicDetails={selectedBranchDetails}
        format={prescriptionFormat || "premium"}
        instruction={prescriptionDetails?.instruction}
        tests={prescriptionDetails?.lab_test?.map((e) => typeof e === 'string' ? e : (e?.name || e?.label || '')).filter(Boolean) || prescriptionDetails?.tests}
        investigations={prescriptionDetails?.investigations || []}
        revisit={prescriptionDetails?.next_follow_up === "No Follow Up" ? "" : (prescriptionDetails?.next_follow_up || "")}
        advice={prescriptionDetails?.advice}
        findings={prescriptionDetails?.findings}
        observations={prescriptionDetails?.observations}
        symptoms={prescriptionDetails?.symptoms}
        medicalHistory={prescriptionDetails?.medical_history || prescriptionDetails?.medicalHistory}
        followupNote={prescriptionDetails?.followup_note || prescriptionDetails?.followupNote}
        medicinalNote={
          prescriptionDetails?.medicinalNote ||
          prescriptionDetails?.medicinal_note ||
          prescriptionDetails?.medical_note ||
          prescriptionDetails?.internal_notes ||
          prescriptionDetails?.medicine_note ||
          prescriptionDetails?.medicine_notes ||
          prescriptionDetails?.medicine_json?.notes ||
          ""
        }
        date={date}
        image={
          layoutLogo ??
          `https://dev-welldone.s3.ap-south-1.amazonaws.com/welldone/images/logo.png`
        }
        layout={prescriptionLayout}
        pageSize="A4"
      />
    )}
  </body>
</html>
`);

  newWindow.document.close();

  // Wait a short time for scripts and styles to completely parse, compile, and execute
  setTimeout(() => {
    newWindow.print();
    newWindow.close();
    if (submitFunction) {
      submitFunction();
    }
  }, 350);
}

export default printPrescription;
