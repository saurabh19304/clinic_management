import ReactDOMServer from "react-dom/server";
import PrescriptionPreview from "../page/PrescriptionModel/PrescriptionPreview";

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
  
  // Extract the barcode value
  const barcodeValue = patient?.abha_number || patient?.abha || patient?.uhid || "";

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
        size: ${settings?.pageSize || "A4"};
        margin: 0;
      }                      
      @media print {
        body {
          background-color: white;
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
        }
        .prescription-container {
          width: 100% !important;
          height: 100vh !important;
          min-height: 100vh !important;
          margin: 0 !important;
          border: none !important;
          box-shadow: none !important;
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
  
  // Wait a short time for scripts and styles to completely parse, compile, and execute
  setTimeout(() => {
    newWindow.print();
    newWindow.close();
    if (callbackFunction) {
      callbackFunction();
    }
  }, 350);
}

export default printPrescription;
