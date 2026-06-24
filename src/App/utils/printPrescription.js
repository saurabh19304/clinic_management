import ReactDOMServer from "react-dom/server";
import PrescriptionPreview from "../page/PrescriptionModel/PrescriptionPreview";
import { resolvePatientBarcodeRaw } from "./prescriptionBarcode";

function printPrescription({
  appointment_number,
  patient,
  prescriptionDetails,
  date,
  selectedDoctorDetails,
  selectedBranchDetails,
  settings,
  callbackFunction,
}) {
  const newWindow = window.open("", "_blank");
  
  const barcodeValue = resolvePatientBarcodeRaw(patient);
  const pageSize = settings?.pageSize || "A4";
  const isA5 = String(pageSize).toUpperCase() === "A5";
  const paperWidth = isA5 ? "148mm" : "210mm";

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
      @page {
        size: ${pageSize} portrait;
        margin: 6mm;
      }
      html, body {
        margin: 0;
        padding: 0;
        background: #fff;
      }
      body {
        display: flex;
        justify-content: center;
      }
      .prescription-container,
      .classic-rx-container,
      .clinical-rx-container,
      .premium-rx-container,
      .minimal-rx-container {
        width: ${paperWidth} !important;
        max-width: ${paperWidth} !important;
        min-height: auto !important;
        height: auto !important;
        margin: 0 auto !important;
        box-shadow: none !important;
        border: none !important;
      }
      @media print {
        body {
          background-color: white;
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
        }
        .prescription-container,
        .classic-rx-container,
        .clinical-rx-container,
        .premium-rx-container,
        .minimal-rx-container {
          width: ${paperWidth} !important;
          max-width: ${paperWidth} !important;
          min-height: auto !important;
          height: auto !important;
          margin: 0 !important;
          border: none !important;
          box-shadow: none !important;
          page-break-inside: avoid;
        }
        .container {
          width: 100%;
          font-family: 'Inter', sans-serif;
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
                width: 1.5,
                height: 38,
                margin: 2,
                background: "transparent",
                lineColor: "#000000"
              });
            } catch (e) {
              console.error("Barcode generation failed in print window:", e);
            }
          });
          window.print();
        } else {
          window.print();
        }
      };
    </script>
  </head>
  <body>
    ${ReactDOMServer.renderToString(
      <PrescriptionPreview
        appointment_number={appointment_number}
        patient={patient}
        doctor={selectedDoctorDetails}
        vitalSigns={prescriptionDetails?.vital_sign}
        diagnosis={prescriptionDetails?.diagnosis}
        summary={prescriptionDetails?.summary}
        prescription={prescriptionDetails?.prescription ?? []}
        clinicDetails={selectedBranchDetails}
        instruction={prescriptionDetails?.instruction?.filter(
          (each) => each?.length > 0
        )}
        tests={prescriptionDetails?.lab_test?.map((e) => e.name)}
        investigations={prescriptionDetails?.investigations || []}
        revisit={prescriptionDetails?.next_follow_up || "No Follow Up"}
        advice={prescriptionDetails?.advice?.filter((each) => each?.length > 0)}
        findings={prescriptionDetails?.findings}
        observations={prescriptionDetails?.observations}
        symptoms={prescriptionDetails?.symptoms}
        followupNote={prescriptionDetails?.followup_note}
        medicinalNote={prescriptionDetails?.medicinalNote}
        date={date}
        isPrint={true}
        {...settings}
      />
    )}
  </body>
</html>
`);

  newWindow.document.close();
  
  // Print is triggered from the print window onload (after barcode render).
  setTimeout(() => {
    if (!newWindow.closed) {
      newWindow.close();
    }
    if (callbackFunction) {
      callbackFunction();
    }
  }, 1200);
}

export default printPrescription;
