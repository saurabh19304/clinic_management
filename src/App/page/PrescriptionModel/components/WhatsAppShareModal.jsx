import React, { useState, useEffect } from "react";
import { Modal, Input, Button, Space, Typography, message, Divider } from "antd";
import {
  WhatsAppOutlined,
  CopyOutlined,
  LinkOutlined,
  CheckOutlined,
} from "@ant-design/icons";

const { Text, Paragraph } = Typography;

export const WhatsAppShareModal = ({
  open,
  onClose,
  visit,
  patient,
  doctor,
}) => {
  const [phoneNumber, setPhoneNumber] = useState("");
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedText, setCopiedText] = useState(false);

  // Initialize phone number when modal opens
  useEffect(() => {
    if (open) {
      const rawPhone =
        patient?.phone_number ||
        patient?.phone ||
        patient?.mobile_number ||
        patient?.mobile ||
        visit?.patient?.phone ||
        visit?.patient_phone ||
        "";
      // Clean up phone number (remove spaces, hyphens)
      const clean = String(rawPhone).replace(/[^\d+]/g, "");
      setPhoneNumber(clean);
      setCopiedLink(false);
      setCopiedText(false);
    }
  }, [open, patient, visit]);

  const patientName =
    (patient?.first_name
      ? `${patient.first_name} ${patient.last_name || ""}`.trim()
      : null) ||
    visit?.patient_name ||
    visit?.patient?.name ||
    "Patient";

  const docName =
    doctor?.name ||
    (doctor?.first_name
      ? `Dr. ${doctor.first_name} ${doctor.last_name || ""}`.trim()
      : null) ||
    visit?.doctor_name ||
    "Doctor";

  const dateStr =
    visit?.submitted_at ||
    visit?.created_at ||
    visit?.date ||
    new Date().toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

  const prescriptionUrl = "https://welldonehealth.in";

  // Build formatted text message
  const lines = [
    `*Medical Prescription Summary*`,
    `*Patient:* ${patientName}`,
    `*Doctor:* ${docName}`,
    `*Date:* ${dateStr}`,
  ];

  if (visit?.diagnosis) {
    let diagStr = "";
    if (Array.isArray(visit.diagnosis)) {
      diagStr = visit.diagnosis
        .map((d) => (typeof d === "object" ? d?.name || d?.label || d?.symptomes : d))
        .filter(Boolean)
        .join(", ");
    } else {
      diagStr = String(visit.diagnosis || "");
    }
    if (diagStr.trim()) {
      lines.push(`*Diagnosis:* ${diagStr.trim()}`);
    }
  }

  const followUpDate =
    visit?.follow_up_date ||
    visit?.next_follow_up_date ||
    visit?.next_follow_up ||
    "";
  if (followUpDate && followUpDate !== "—") {
    lines.push(`*Next Follow Up:* ${followUpDate}`);
  }

  lines.push(`\n*View Prescription:* ${prescriptionUrl}`);
  const fullMessage = lines.join("\n");

  const handleShareWhatsApp = () => {
    let targetPhone = phoneNumber.replace(/[^\d]/g, "");
    // If Indian 10-digit number without country code, add 91
    if (targetPhone.length === 10) {
      targetPhone = `91${targetPhone}`;
    }

    const encodedText = encodeURIComponent(fullMessage);
    const whatsappUrl = targetPhone
      ? `https://api.whatsapp.com/send?phone=${targetPhone}&text=${encodedText}`
      : `https://api.whatsapp.com/send?text=${encodedText}`;

    window.open(whatsappUrl, "_blank");
    message.success("Opening WhatsApp...");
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
          key="copyLink"
          icon={copiedLink ? <CheckOutlined /> : <LinkOutlined />}
          onClick={handleCopyLink}
          style={{ borderColor: "#bfdbfe" }}
        >
          {copiedLink ? "Link Copied!" : "Copy Link"}
        </Button>,
        <Button
          key="copyMsg"
          icon={copiedText ? <CheckOutlined /> : <CopyOutlined />}
          onClick={handleCopyMessage}
          style={{ borderColor: "#bfdbfe" }}
        >
          {copiedText ? "Message Copied!" : "Copy Message"}
        </Button>,
        <Button
          key="whatsapp"
          type="primary"
          icon={<WhatsAppOutlined />}
          onClick={handleShareWhatsApp}
          style={{
            backgroundColor: "#25D366",
            borderColor: "#25D366",
            fontWeight: 600,
          }}
        >
          Share on WhatsApp
        </Button>,
      ]}
      width={520}
      centered
      destroyOnHidden
    >
      <div style={{ marginTop: "16px" }}>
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
            You can leave this empty to select the contact directly inside WhatsApp.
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
              maxHeight: "160px",
              overflowY: "auto",
              fontFamily: "inherit",
            }}
          >
            {fullMessage}
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default WhatsAppShareModal;
