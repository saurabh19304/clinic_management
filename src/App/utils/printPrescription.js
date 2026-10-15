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
  const rightMargin = effectiveSettings?.rightMargin ?? 1;
  const leftMargin = effectiveSettings?.leftMargin ?? 1;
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

  const printHtml = `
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
      .figma-rx-container,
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
        .figma-rx-container,
        .modern-rx-container {
          width: 100% !important;
          max-width: 100% !important;
          min-width: 100% !important;
          min-height: auto !important;
          margin: 0 !important;
          border: none !important;
          box-shadow: none !important;
          page-break-inside: auto !important;
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
          box-sizing: border-box !important;
        }
        .rx-footer-placeholder-box {
          display: none !important;
          height: 0 !important;
          min-height: 0 !important;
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
        tr,
        .template2-rx-container div[style*="grid"],
        .emr-rx-med-row {
          page-break-inside: avoid !important;
          break-inside: avoid !important;
        }
        .rx-bottom-section {
          page-break-inside: auto !important;
          break-inside: auto !important;
        }
        .rx-bottom-signature {
          page-break-inside: avoid !important;
          break-inside: avoid !important;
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
    <script>
      (function() {
        var hasPrinted = false;
        function doPrint() {
          if (hasPrinted) return;
          hasPrinted = true;
          try {
            window.focus();
            window.print();
          } catch (e) {
            console.error("Print trigger failed:", e);
          }
        }

        var pregeneratedUrl = "${generatedBarcodeUrl}";
        if (pregeneratedUrl) {
          var imgs = document.querySelectorAll(".barcode-img");
          for (var i = 0; i < imgs.length; i++) {
            if (!imgs[i].src || imgs[i].src === window.location.href || imgs[i].src.indexOf("data:") !== 0) {
              imgs[i].src = pregeneratedUrl;
            }
          }
        }

        if (document.readyState === "complete" || document.readyState === "interactive") {
          setTimeout(doPrint, 150);
        } else {
          window.addEventListener("DOMContentLoaded", function() { setTimeout(doPrint, 150); });
          window.addEventListener("load", function() { setTimeout(doPrint, 150); });
        }
        setTimeout(doPrint, 600);

        window.onafterprint = function() {
          try {
            if (window.opener && window.name !== "prescription-print-frame") {
              window.close();
            }
          } catch(e) {}
        };
      })();
    </script>
  </head>
  <body >
    ${ReactDOMServer.renderToString(
      <PrescriptionPreview
        appointment_number={appointment_number}
        patient={patient}
        doctor={selectedDoctorDetails}
        vitalSigns={
          (prescriptionDetails?.vital_sign || prescriptionDetails?.vitalSigns)
            ? {
                ...(prescriptionDetails?.vital_sign || prescriptionDetails?.vitalSigns),
                ...(prescriptionDetails?.referredDoctor?.name && !(prescriptionDetails?.vital_sign || prescriptionDetails?.vitalSigns)?.referred_by
                  ? { referred_by: prescriptionDetails.referredDoctor.name }
                  : {}),
              }
            : (prescriptionDetails?.referredDoctor?.name ? { referred_by: prescriptionDetails.referredDoctor.name } : null)
        }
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
        barcodeDataUrl={generatedBarcodeUrl}
        emrSettings={settings?.emrSettings}
        {...sanitizedSettings}
        settings={sanitizedSettings}
        leftMargin={leftMargin}
        rightMargin={rightMargin}
        topMargin={topMargin}
        bottomMargin={bottomMargin}
        pageSize={effectiveSettings?.pageSize || "A4"}
        isPrint={true}
        language={language || settings?.language || 'en'}
        isVaccination={prescriptionDetails?.isVaccination ?? false}
        secondDoctor={prescriptionDetails?.secondDoctor ?? null}
        doctorsList={prescriptionDetails?.doctorsList ?? null}
        reasonForVisit={prescriptionDetails?.reasonForVisit ?? ""}
        nextVaccine={prescriptionDetails?.nextVaccine ?? ""}
        dueDate={prescriptionDetails?.dueDate ?? ""}
        nextVisit={prescriptionDetails?.nextVisit ?? ""}
        format={prescriptionDetails?.format || settings?.format || settings?.selectedFormat || settings?.prescriptionFormat || effectiveSettings?.format || "template1"}
      />
    )}
  </body>
</html>
`;

  function openPrintPopup(html, callback) {
    try {
      const pop = window.open("", "_blank");
      if (pop && pop.document) {
        pop.document.open();
        pop.document.write(html);
        pop.document.close();
        setTimeout(() => {
          try {
            pop.focus();
            pop.print();
          } catch (_) {}
          if (callback) callback();
        }, 350);
        return;
      }
    } catch (_) {}
    try {
      window.print();
    } catch (_) {}
    if (callback) callback();
  }

  // Primary mechanism: Print directly using hidden iframe (immune to popup blocking)
  try {
    let iframe = document.getElementById("prescription-print-iframe");
    if (!iframe) {
      iframe = document.createElement("iframe");
      iframe.id = "prescription-print-iframe";
      iframe.name = "prescription-print-frame";
      iframe.setAttribute(
        "style",
        "position: fixed; top: 0; left: 0; width: 1000px; height: 1000px; opacity: 0.001; pointer-events: none; z-index: -9999; border: none;"
      );
      document.body.appendChild(iframe);
    }
    const doc = iframe.contentWindow?.document || iframe.contentDocument;
    if (doc) {
      doc.open();
      doc.write(printHtml);
      doc.close();
      setTimeout(() => {
        try {
          iframe.contentWindow?.focus();
          iframe.contentWindow?.print();
        } catch (e) {
          console.warn("Iframe print error, falling back to popup:", e);
          openPrintPopup(printHtml, callbackFunction);
          return;
        }
        if (callbackFunction) callbackFunction();
      }, 350);
      return;
    }
  } catch (err) {
    console.warn("Hidden iframe setup failed, using popup window:", err);
  }

  openPrintPopup(printHtml, callbackFunction);
}

export default printPrescription;
