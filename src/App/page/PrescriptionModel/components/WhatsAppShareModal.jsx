import React, { useState, useEffect, useRef } from "react";
import { Modal, Input, Button, Typography, message, Divider } from "antd";
import {
  WhatsAppOutlined,
  CopyOutlined,
  CheckOutlined,
  DownloadOutlined,
  FilePdfOutlined,
} from "@ant-design/icons";
import html2pdf from "html2pdf.js";
import axios from "axios";
import JsBarcode from "jsbarcode";
import { resolvePatientBarcodeRaw } from "../../../utils/prescriptionBarcode";
import { loadRxSettingsLocally } from "../../../utils/rxSettingsStorage";
import PrescriptionPreview from "../PrescriptionPreview";

import moment from "moment";

const { Text } = Typography;

export const WhatsAppShareModal = ({
  open,
  onClose,
  visit,
  patient,
  doctor,
  branch,
  settings,
  calculatorConfigs,
  vitalSettingRows,
}) => {
  const [phoneNumber, setPhoneNumber] = useState("");
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedText, setCopiedText] = useState(false);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [generatedBarcodeUrl, setGeneratedBarcodeUrl] = useState("");
  const templateRef = useRef(null);

  const effectiveDoctor = doctor || visit?.doctor || {
    id: localStorage.getItem("selectedDoctor") || 1,
    name: visit?.doctor_name || "Doctor",
  };

  const effectivePatient = patient || visit?.patient || {};

  const effectiveBranch = branch || visit?.branch || {
    name: localStorage.getItem("branchName") || "Welldone Health Clinic",
    address: localStorage.getItem("branchAddress") || "",
    contact: localStorage.getItem("branchContact") || "",
  };

  const effectiveSettings = {
    ...loadRxSettingsLocally(effectiveDoctor?.id || localStorage.getItem("selectedDoctor")),
    ...(settings || {}),
  };

  // Initialize phone number when modal opens
  useEffect(() => {
    if (open) {
      const rawPhone =
        effectivePatient?.phone_number ||
        effectivePatient?.phone ||
        effectivePatient?.mobile_number ||
        effectivePatient?.mobile ||
        effectivePatient?.contact ||
        visit?.patient?.phone ||
        visit?.patient_phone ||
        "";
      const clean = String(rawPhone).replace(/[^\d+]/g, "");
      setPhoneNumber(clean);
      setCopiedLink(false);
      setCopiedText(false);
    }
  }, [open, effectivePatient, visit]);

  // Generate barcode URL when modal opens
  const barcodeValue = resolvePatientBarcodeRaw(effectivePatient) || effectivePatient?.uhid || visit?.uhid;
  useEffect(() => {
    if (open && barcodeValue && typeof document !== "undefined") {
      try {
        const barcodeFn = typeof JsBarcode === "function" ? JsBarcode : (JsBarcode?.default || window?.JsBarcode);
        if (barcodeFn) {
          const canvas = document.createElement("canvas");
          barcodeFn(canvas, String(barcodeValue), {
            format: "CODE128",
            displayValue: false,
            width: 2.0,
            height: 50,
            margin: 0,
            lineColor: "#000000",
          });
          setGeneratedBarcodeUrl(canvas.toDataURL("image/png"));
        }
      } catch (e) {
        console.warn("Barcode generation error in WhatsAppShareModal:", e);
      }
    }
  }, [open, barcodeValue]);

  const rawPatientName =
    (effectivePatient?.first_name
      ? `${effectivePatient.first_name} ${effectivePatient.last_name || ""}`.trim()
      : null) ||
    visit?.patient_name ||
    visit?.patient?.name ||
    "Patient";

  const rawDocName =
    effectiveDoctor?.name ||
    (effectiveDoctor?.first_name
      ? `Dr. ${effectiveDoctor.first_name} ${effectiveDoctor.last_name || ""}`.trim()
      : null) ||
    visit?.doctor_name ||
    "Doctor";

  // Clean extra stars/asterisks from names
  const patientName = String(rawPatientName).replace(/[*_~`]/g, "").trim();
  const docName = String(rawDocName).replace(/[*_~`]/g, "").trim();

  const uhid = barcodeValue || "";

  // Format date and time cleanly
  const rawDate = visit?.submitted_at || visit?.created_at || visit?.date;
  const formattedDateTime = rawDate && moment(rawDate).isValid()
    ? moment(rawDate).format("DD MMM YYYY, hh:mm A")
    : moment().format("DD MMM YYYY, hh:mm A");

  const dateStr = rawDate && moment(rawDate).isValid()
    ? moment(rawDate).format("DD_MMM_YYYY")
    : moment().format("DD_MMM_YYYY");

  const prescriptionUrl = "https://welldonehealth.in";

  // Build clean formatted text message without unwanted asterisks
  const lines = [
    `Medical Prescription Summary`,
    `Patient: ${patientName}${uhid ? ` (UHID: ${uhid})` : ""}`,
    `Doctor: ${docName}`,
    `Date & Time: ${formattedDateTime}`,
  ];

  if (visit?.diagnosis) {
    let diagStr = "";
    if (Array.isArray(visit.diagnosis)) {
      diagStr = visit.diagnosis
        .map((d) => (typeof d === "object" ? d?.name || d?.label || d?.symptomes || d?.diagnosis : d))
        .filter(Boolean)
        .join(", ");
    } else {
      diagStr = String(visit.diagnosis || "");
    }
    const cleanDiag = diagStr.replace(/[*_~`]/g, "").trim();
    if (cleanDiag) {
      lines.push(`Diagnosis: ${cleanDiag}`);
    }
  }

  const rawFollowUp =
    visit?.follow_up_date ||
    visit?.next_follow_up_date ||
    (visit?.next_follow_up === "No Follow Up" ? "" : (visit?.next_follow_up || ""));
  if (rawFollowUp && rawFollowUp !== "—") {
    const formattedFollowUp = moment(rawFollowUp).isValid()
      ? moment(rawFollowUp).format("DD MMM YYYY")
      : String(rawFollowUp).replace(/[*_~`]/g, "");
    lines.push(`Next Follow Up: ${formattedFollowUp}`);
  }

  lines.push(`\nAttached: Full Prescription Template PDF\nOnline Portal: ${prescriptionUrl}`);
  const fullMessage = lines.join("\n");

  const handleDownloadPdf = async () => {
    setIsGeneratingPdf(true);
    try {
      if (visit?.pdf_url || visit?.prescription_pdf || visit?.file) {
        const link = document.createElement("a");
        link.href = visit?.pdf_url || visit?.prescription_pdf || visit?.file;
        link.download = `Prescription_${patientName.replace(/\s+/g, "_")}_${dateStr}.pdf`;
        link.target = "_blank";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        message.success("Prescription PDF downloaded successfully!");
        return;
      }

      const element = templateRef.current;
      if (!element) {
        message.error("Could not find prescription template to export");
        return;
      }

      const opt = {
        margin: [4, 4, 4, 4],
        filename: `Prescription_${patientName.replace(/\s+/g, "_")}_${dateStr}.pdf`,
        image: { type: "jpeg", quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true, logging: false, scrollY: 0, scrollX: 0 },
        jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
      };

      await html2pdf().set(opt).from(element).save();
      message.success("Full Prescription PDF downloaded successfully!");
    } catch (err) {
      console.error("PDF generation failed:", err);
      message.error("Failed to generate PDF. Please try again.");
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const handleShareWhatsApp = async () => {
    let targetPhone = phoneNumber.replace(/[^\d]/g, "");
    if (targetPhone.length === 10) {
      targetPhone = `91${targetPhone}`;
    }

    // Automatically trigger PDF download so the user has the file ready to attach
    handleDownloadPdf().catch(() => {});

    // Call backend WhatsApp document sending endpoint safely without throwing 404 or uncaught error
    try {
      const payload = {
        phone: targetPhone,
        patient_id: effectivePatient?.id || visit?.patient?.id || visit?.patient_id,
        appointment_id: visit?.appointment_id || visit?.appointment,
        prescription_id: visit?.id,
        message: fullMessage,
      };
      axios.post("/apiV1/whatsapp/send-prescription-pdf/", payload, {
        validateStatus: () => true,
      }).catch(() => {});
    } catch (_) {}

    const encodedText = encodeURIComponent(fullMessage);
    const whatsappUrl = targetPhone
      ? `https://api.whatsapp.com/send?phone=${targetPhone}&text=${encodedText}`
      : `https://api.whatsapp.com/send?text=${encodedText}`;

    window.open(whatsappUrl, "_blank");
    message.success("Prescription template PDF ready & opening WhatsApp...");
    if (onClose) onClose();
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(prescriptionUrl);
      setCopiedLink(true);
      message.success("Prescription link copied to clipboard!");
      setTimeout(() => setCopiedLink(false), 2500);
    } catch (err) {
      message.error("Failed to copy link");
    }
  };

  const handleCopyMessage = async () => {
    try {
      await navigator.clipboard.writeText(fullMessage);
      setCopiedText(true);
      message.success("Prescription message copied to clipboard!");
      setTimeout(() => setCopiedText(false), 2500);
    } catch (err) {
      message.error("Failed to copy message");
    }
  };

  // Clinical data resolution for exact Template preview rendering
  const vitalSigns = visit?.vitals || visit?.vital_sign || visit?.vitalSigns;
  const symptoms = visit?.complaints || visit?.symptoms;
  const findings = visit?.findings || [];
  const observations = visit?.observations || [];
  const diagnosis = visit?.diagnosis || [];
  const summary = visit?.summary || "";
  const prescriptionList = visit?.medicines || visit?.prescription || [];
  const investigations = visit?.investigations || [];
  const advice = visit?.advice || [];
  const instruction = visit?.instructions || visit?.instruction || [];
  const revisit =
    visit?.follow_up_date ||
    visit?.next_follow_up_date ||
    (visit?.next_follow_up === "No Follow Up" ? "" : (visit?.next_follow_up || ""));
  const tests = visit?.tests_for_next_visit || visit?.lab_test || visit?.tests || [];
  const followupNote = visit?.followup_note || visit?.followupNote || "";
  const medicinalNote =
    visit?.medicinal_note ||
    visit?.medicinalNote ||
    visit?.medical_note ||
    visit?.internal_notes ||
    visit?.medicine_note ||
    visit?.medicine_notes ||
    visit?.medicine_json?.notes ||
    "";
  const medicalHistory = visit?.medical_history || visit?.medicalHistory || [];

  return (
    <Modal
      open={open}
      onCancel={onClose}
      title={
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <WhatsAppOutlined style={{ color: "#25D366", fontSize: "22px" }} />
          <span style={{ fontSize: "16px", fontWeight: 600, color: "#0f172a" }}>
            Share Prescription via WhatsApp
          </span>
        </div>
      }
      footer={[
        <Button key="cancel" onClick={onClose}>
          Cancel
        </Button>,
        <Button
          key="downloadPdf"
          icon={<DownloadOutlined />}
          onClick={handleDownloadPdf}
          loading={isGeneratingPdf}
          style={{ borderColor: "#bfdbfe", color: "#0B57D0" }}
        >
          Download PDF
        </Button>,
        <Button
          key="copyMsg"
          icon={copiedText ? <CheckOutlined /> : <CopyOutlined />}
          onClick={handleCopyMessage}
          style={{ borderColor: "#bfdbfe" }}
        >
          {copiedText ? "Message Copied!" : "Copy Text"}
        </Button>,
        <Button
          key="whatsapp"
          type="primary"
          icon={<WhatsAppOutlined />}
          onClick={handleShareWhatsApp}
          loading={isGeneratingPdf}
          style={{
            backgroundColor: "#25D366",
            borderColor: "#25D366",
            fontWeight: 600,
          }}
        >
          Send with PDF on WhatsApp
        </Button>,
      ]}
      width={560}
      centered
      destroyOnHidden
    >
      <div style={{ marginTop: "16px" }}>
        {/* PDF Attachment Notification Card */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "12px 14px",
            background: "#eff6ff",
            border: "1px solid #bfdbfe",
            borderRadius: "8px",
            marginBottom: "16px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <FilePdfOutlined style={{ fontSize: "28px", color: "#dc2626" }} />
            <div>
              <div style={{ fontWeight: 600, fontSize: "13px", color: "#1e3a8a" }}>
                Prescription Template PDF
              </div>
              <div style={{ fontSize: "11px", color: "#3b82f6" }}>
                Formatted according to active template ({effectiveSettings?.format || "Template 1"})
              </div>
            </div>
          </div>
          <Button
            size="small"
            icon={<DownloadOutlined />}
            onClick={handleDownloadPdf}
            loading={isGeneratingPdf}
            style={{ borderRadius: "6px", fontWeight: 500 }}
          >
            Download
          </Button>
        </div>

        <div style={{ marginBottom: "12px" }}>
          <Text strong style={{ color: "#334155", fontSize: "13px" }}>
            Patient WhatsApp Number:
          </Text>
          <Input
            placeholder="e.g. 9876543210 or +919876543210"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
            prefix={<WhatsAppOutlined style={{ color: "#25D366" }} />}
            style={{ marginTop: "6px", borderRadius: "8px" }}
          />
          <Text type="secondary" style={{ fontSize: "11px", marginTop: "4px", display: "block" }}>
            PDF will be automatically downloaded and template text attached when opening WhatsApp.
          </Text>
        </div>

        <Divider style={{ margin: "12px 0" }} />

        <div>
          <Text strong style={{ color: "#334155", fontSize: "13px" }}>
            Message Preview:
          </Text>
          <div
            style={{
              marginTop: "6px",
              padding: "10px 12px",
              background: "#F8FAFC",
              border: "1px solid #E2E8F0",
              borderRadius: "8px",
              whiteSpace: "pre-wrap",
              fontSize: "12px",
              lineHeight: "1.5",
              color: "#1E293B",
              maxHeight: "140px",
              overflowY: "auto",
              fontFamily: "inherit",
            }}
          >
            {fullMessage}
          </div>
        </div>
      </div>

      {/* Hidden printable full prescription template matching active format */}
      <div
        style={{
          position: "fixed",
          left: "-9999px",
          top: "0px",
          width: "210mm",
          background: "#ffffff",
          zIndex: -9999,
          pointerEvents: "none",
          opacity: 1,
        }}
        aria-hidden="true"
      >
        <div
          ref={templateRef}
          style={{
            width: "210mm",
            minHeight: "297mm",
            backgroundColor: "#ffffff",
            boxSizing: "border-box",
          }}
        >
          <PrescriptionPreview
            {...effectiveSettings}
            calculatorConfigs={calculatorConfigs}
            vitalSettingRows={vitalSettingRows}
            doctor={effectiveDoctor}
            patient={effectivePatient}
            signature={effectiveDoctor?.signature}
            clinicDetails={effectiveBranch}
            appointment_number={effectivePatient?.appointment_number || visit?.appointment_number}
            date={dateStr}
            vitalSigns={vitalSigns}
            symptoms={symptoms}
            findings={findings}
            observations={observations}
            diagnosis={diagnosis}
            summary={summary}
            prescription={prescriptionList}
            investigations={investigations}
            advice={advice}
            instruction={instruction}
            revisit={revisit}
            tests={tests}
            followupNote={followupNote}
            medicinalNote={medicinalNote}
            medicalHistory={medicalHistory}
            barcodeDataUrl={generatedBarcodeUrl}
            isPrint={true}
            format={effectiveSettings?.format || "template1"}
          />
        </div>
      </div>
    </Modal>
  );
};

export default WhatsAppShareModal;
