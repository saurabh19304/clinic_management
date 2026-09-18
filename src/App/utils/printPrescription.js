import ReactDOMServer from "react-dom/server";
import PrescriptionPreview from "../page/PrescriptionModel/PrescriptionPreview";
import { resolvePatientBarcodeRaw } from "./prescriptionBarcode";
import JsBarcode from "jsbarcode";
import { loadRxSettingsLocally } from "./rxSettingsStorage";

function printPrescription({
  appointment_number,
  patient,
  prescriptionDetails,
  date,
  selectedDoctorDetails,
  selectedBranchDetails,
  settings,
  language = 'en',
  callbackFunction,
}) {
  const newWindow = window.open("", "_blank");
  if (!newWindow) {
    const { message } = require("antd");
    message.error("Popup blocked. Please allow popups for this site to print.");
    return;
  }
  
  const barcodeValue = resolvePatientBarcodeRaw(patient);
  let generatedBarcodeUrl = "";
  if (barcodeValue && typeof document !== "undefined") {
    try {
      const barcodeFn = typeof JsBarcode === "function" ? JsBarcode : (JsBarcode?.default || window?.JsBarcode);
      if (barcodeFn) {
        const canvas = document.createElement("canvas");
        barcodeFn(canvas, String(barcodeValue), {
          format: "CODE128",
          displayValue: false,
          width: 2.0,
          height: 60,
          margin: 0,
          lineColor: "#000000",
        });
        generatedBarcodeUrl = canvas.toDataURL("image/png");
      }
    } catch (e) {
      console.error("Barcode generation error in printPrescription", e);
    }
  }

  const effectiveSettings = {
    ...loadRxSettingsLocally(selectedDoctorDetails?.id),
    ...(settings || {}),
  };

  const pageSize = effectiveSettings?.pageSize || "A4";
  const isA5 = pageSize === "A5";
  const paperWidth = isA5 ? '148mm' : '210mm';

  const topMargin = effectiveSettings?.topMargin ?? 0;
  const bottomMargin = effectiveSettings?.bottomMargin ?? 0;
  const rightMargin = 0;
  const leftMargin = 0;
  // Extract all stylesheets and links from the parent head dynamically
  const headElements = Array.from(window.document.head.querySelectorAll("style, link"))
    .map(el => el.outerHTML)
    .join("\n");

  const sanitizedSettings = {
    ...effectiveSettings,
    signature: settings?.signature
      ? typeof settings?.signature === "object" && typeof window !== "undefined" && window.URL
        ? window.URL.createObjectURL(settings?.signature)
        : settings?.signature
      : null,
    backgroundGraphics: settings?.backgroundGraphics
      ? typeof settings?.backgroundGraphics === "object" && typeof window !== "undefined" && window.URL
        ? window.URL.createObjectURL(settings?.backgroundGraphics)
        : settings?.backgroundGraphics
      : null,
    headerImage: settings?.headerImage
      ? typeof settings?.headerImage === "object" && typeof window !== "undefined" && window.URL
        ? window.URL.createObjectURL(settings?.headerImage)
        : settings?.headerImage
      : null,
    footerImage: settings?.footerImage
      ? typeof settings?.footerImage === "object" && typeof window !== "undefined" && window.URL
        ? window.URL.createObjectURL(settings?.footerImage)
        : settings?.footerImage
      : null,
    analog_image: (settings?.analog_image || settings?.analogImage)
      ? typeof (settings?.analog_image || settings?.analogImage) === "object" && typeof window !== "undefined" && window.URL
        ? window.URL.createObjectURL(settings?.analog_image || settings?.analogImage)
        : (settings?.analog_image || settings?.analogImage)
      : null,
  };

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
        size: A4 portrait;
        margin: 0;
      }
      @page :first {
        margin: 0;
      }
      @page :left {
        margin: 0;
      }
      @page :right {
        margin: 0;
      }
      html, body {
        margin: 0 !important;
        padding: 0 !important;
        width: 100% !important;
        background: #fff !important;
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
      }
      body {
        margin: 0 !important;
        padding: 0 !important;
        display: block !important;
        width: 100% !important;
      }
      .prescription-container,
      .clinical-rx-container,
      .premium-rx-container,
      .minimal-rx-container,
<<<<<<< HEAD
      .figma-rx-container {
        width: ${paperWidth} !important;
        max-width: ${paperWidth} !important;
        margin: 0 auto !important;
=======
      .modern-rx-container,
      .template1-rx-container,
      .template2-rx-container,
      .template3-rx-container,
      .template4-rx-container,
      .rx-container {
        width: 100% !important;
        max-width: 100% !important;
        min-width: 100% !important;
        min-height: 297mm !important;
        margin: 0 !important;
>>>>>>> daa702d79dfb9155643aded59ce46309c6e1f7c5
        box-shadow: none !important;
        border: none !important;
        box-sizing: border-box !important;
      }
      .classic-rx-container {
        width: 100% !important;
        max-width: 100% !important;
        min-width: 100% !important;
        height: 297mm !important;
        min-height: 297mm !important;
        margin: 0 !important;
        box-shadow: none !important;
        border: none !important;
        position: relative !important;
        box-sizing: border-box !important;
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
        body {
          display: block !important;
          width: 100% !important;
        }
        .prescription-container,
        .template1-rx-container,
        .template2-rx-container,
        .template3-rx-container,
        .template4-rx-container,
        .rx-container,
        .classic-rx-container,
        .clinical-rx-container,
        .premium-rx-container,
        .minimal-rx-container,
<<<<<<< HEAD
        .figma-rx-container {
          width: ${paperWidth} !important;
          max-width: ${paperWidth} !important;
=======
        .modern-rx-container {
          width: 100% !important;
          max-width: 100% !important;
          min-width: 100% !important;
          min-height: 297mm !important;
>>>>>>> daa702d79dfb9155643aded59ce46309c6e1f7c5
          margin: 0 !important;
          border: none !important;
          box-shadow: none !important;
          page-break-inside: auto !important;
<<<<<<< HEAD
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
=======
          box-sizing: border-box !important;
>>>>>>> daa702d79dfb9155643aded59ce46309c6e1f7c5
        }
        .classic-rx-container {
          width: 100% !important;
          max-width: 100% !important;
          min-width: 100% !important;
          height: 297mm !important;
          min-height: 297mm !important;
          margin: 0 !important;
          border: none !important;
          box-shadow: none !important;
          page-break-inside: avoid !important;
          position: relative !important;
          box-sizing: border-box !important;
        }
        .classic-rx-container:not(:last-child) {
          page-break-after: always !important;
        }
        .container {
          width: 100%;
          font-family: 'Inter', sans-serif;
        }
        p:not(.rx-container p):not(.rx-content p) {
          margin-top: 0.5rem !important;
          margin: 0px;
          font-size: 14px !important;
        }
        .rx-container,
        .rx-container * {
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
          -webkit-font-smoothing: antialiased;
          text-rendering: optimizeLegibility;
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
        .classic-rx-footer {
          position: absolute !important;
          bottom: ${bottomMargin}cm !important;
          left: ${leftMargin}cm !important;
          right: ${rightMargin}cm !important;
        }
        .med-composition {
          font-size: 9.5px !important;
          font-weight: 500 !important;
          color: #475569 !important;
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
        }
        .barcode-img {
          image-rendering: -webkit-optimize-contrast !important;
          image-rendering: crisp-edges !important;
          image-rendering: pixelated !important;
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
        }
      }
    </style>
    <!-- JsBarcode library for generating the barcode dynamically in the print window if needed -->
    <script src="https://cdnjs.cloudflare.com/ajax/libs/jsbarcode/3.11.5/JsBarcode.all.min.js"></script>
    <script>
      window.onload = function() {
        const barcodeVal = "${barcodeValue}";
        const pregeneratedUrl = "${generatedBarcodeUrl}";
        const imgs = document.querySelectorAll(".barcode-img");
        if (pregeneratedUrl) {
          imgs.forEach(function(img) {
            if (!img.src || img.src === window.location.href || img.src.indexOf("data:") !== 0) {
              img.src = pregeneratedUrl;
            }
          });
        } else if (barcodeVal && barcodeVal !== "undefined" && barcodeVal !== "null" && barcodeVal.trim() !== "") {
          try {
            const canvas = document.createElement("canvas");
            JsBarcode(canvas, barcodeVal, {
              format: "CODE128",
              displayValue: false,
              width: 2.0,
              height: 60,
              margin: 0,
              lineColor: "#000000"
            });
            const dataUrl = canvas.toDataURL("image/png");
            imgs.forEach(function(img) {
              img.src = dataUrl;
            });
          } catch (e) {
            console.error("Barcode generation failed in print window:", e);
          }
        }
        setTimeout(function() {
          window.print();
        }, 100);
      };
      window.onafterprint = function() {
        try { window.close(); } catch(e) {}
      };
    </script>
  </head>
  <body >
    ${ReactDOMServer.renderToString(
      <PrescriptionPreview
        appointment_number={appointment_number}
        patient={patient}
        doctor={selectedDoctorDetails}
        vitalSigns={prescriptionDetails?.vital_sign || prescriptionDetails?.vitalSigns}
        diagnosis={prescriptionDetails?.diagnosis}
        summary={prescriptionDetails?.summary}
        prescription={prescriptionDetails?.prescription ?? []}
        clinicDetails={selectedBranchDetails}
        instruction={prescriptionDetails?.instruction}
        tests={prescriptionDetails?.lab_test?.map((e) => typeof e === 'string' ? e : (e?.name || e?.label || '')).filter(Boolean) || prescriptionDetails?.tests}
        investigations={prescriptionDetails?.investigations || []}
        revisit={prescriptionDetails?.next_follow_up === "No Follow Up" ? "" : (prescriptionDetails?.next_follow_up || "")}
        advice={prescriptionDetails?.advice}
        findings={prescriptionDetails?.findings}
        observations={prescriptionDetails?.observations}
        symptoms={prescriptionDetails?.symptoms}
<<<<<<< HEAD
        medicalHistory={prescriptionDetails?.medical_history}
        followupNote={prescriptionDetails?.followup_note}
        medicinalNote={prescriptionDetails?.medicinalNote}
        isPrint={true}
        pageSize="A4"
        isVaccination={prescriptionDetails?.isVaccination ?? false}
        secondDoctor={prescriptionDetails?.secondDoctor ?? null}
        doctorsList={prescriptionDetails?.doctorsList ?? null}
        reasonForVisit={prescriptionDetails?.reasonForVisit ?? ""}
        nextVaccine={prescriptionDetails?.nextVaccine ?? ""}
        dueDate={prescriptionDetails?.dueDate ?? ""}
        nextVisit={prescriptionDetails?.nextVisit ?? ""}
        format={prescriptionDetails?.format || settings?.format}
        {...settings}
=======
        medicalHistory={prescriptionDetails?.medical_history || prescriptionDetails?.medicalHistory}
        followupNote={prescriptionDetails?.followup_note || prescriptionDetails?.followupNote}
        medicinalNote={prescriptionDetails?.medicinalNote || prescriptionDetails?.medicinal_note}
        date={date}
        format={settings?.format || settings?.selectedFormat || settings?.prescriptionFormat || "classic"}
        barcodeDataUrl={generatedBarcodeUrl}
        {...sanitizedSettings}
        pageSize="A4"
        isPrint={true}
        language={language || settings?.language || 'en'}
>>>>>>> daa702d79dfb9155643aded59ce46309c6e1f7c5
      />
    )}
  </body>
</html>
`);

  newWindow.document.close();
  
  if (callbackFunction) {
    setTimeout(() => {
      callbackFunction();
    }, 500);
  }
}

export default printPrescription;
