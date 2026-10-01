import React, { useState } from "react";
import { Avatar, Button, Tag, Modal } from "antd";
import {
  LeftOutlined,
  PrinterOutlined,
  ReloadOutlined,
  UserOutlined,
  ExclamationCircleFilled,
} from "@ant-design/icons";

const DentalHeader = ({
  navigate,
  patientData,
  selectedTeethCount = 0,
  onResetChart,
}) => {
  const patientName =
    `${patientData?.first_name || "Navinkumar"} ${patientData?.last_name || "waghmare"}`.trim();
  const doctorName = patientData?.doctor_name || "Dr. Yash Chopra";
  const gender = patientData?.gender || "Male";
  const age = patientData?.age ? `${patientData.age} yrs` : "22 yrs";

  const handlePrint = () => {
    window.print();
  };

  const [showPopup, setShowPopup] = useState(false);

  const handleConfirmReset = () => {
    setShowPopup(false);
    if (typeof onResetChart === "function") {
      onResetChart();
    }
  };

  const cancelReset = () => {
    setShowPopup(false);
  };

  return (
    <div
      style={{
        background: "#FFFFFF",
        borderRadius: "18px",
        padding: "14px 22px",
        boxShadow: "0 2px 10px rgba(0,0,0,0.04)",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: "16px",
        flexWrap: "wrap",
        gap: "14px",
      }}
    >
      {/* Left: Back + Avatar + Details */}
      <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
        <div
          onClick={() => navigate(-1)}
          style={{
            width: "38px",
            height: "38px",
            borderRadius: "50%",
            border: "1.5px solid #003056",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            color: "#003056",
            transition: "all 0.15s ease",
          }}
        >
          <LeftOutlined style={{ fontSize: "14px", fontWeight: "bold" }} />
        </div>

        <Avatar
          size={44}
          style={{
            backgroundColor: "#4A90E2",
            color: "#FFFFFF",
            fontSize: "15px",
            fontWeight: "700",
          }}
        >
          {patientName.slice(0, 2).toUpperCase()}
        </Avatar>

        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <span
              style={{ fontSize: "16px", fontWeight: "700", color: "#003056" }}
            >
              {patientName}
            </span>
            <UserOutlined style={{ color: "#003056", fontSize: "13px" }} />
          </div>
          <div style={{ fontSize: "12px", color: "#64748B", marginTop: "1px" }}>
            {gender} | {age}
          </div>
          <div style={{ fontSize: "12px", color: "#94A3B8" }}>
            Consultation with {doctorName}
          </div>
        </div>
      </div>

      {/* Right: Selected teeth + Reset + Print */}
      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
        <Tag
          style={{
            backgroundColor: "#EBF3FA",
            color: "#003056",
            border: "none",
            borderRadius: "16px",
            padding: "5px 14px",
            fontSize: "13px",
            fontWeight: "600",
          }}
        >
          {selectedTeethCount > 0
            ? `${selectedTeethCount} teeth selected`
            : "No teeth selected"}
        </Tag>

        <Button
          onClick={() => setShowPopup(true)}
          icon={<ReloadOutlined style={{ fontSize: "12px" }} />}
          style={{
            borderRadius: "8px",
            height: "36px",
            borderColor: "#E2E8F0",
            color: "#64748B",
            fontWeight: "500",
          }}
        >
          Reset Chart
        </Button>

        <Button
          onClick={handlePrint}
          icon={<PrinterOutlined style={{ fontSize: "14px" }} />}
          style={{
            borderRadius: "8px",
            backgroundColor: "#003056",
            height: "36px",
            borderColor: "#003056",
            color: "white",
            fontWeight: "500",
          }}
        >
          Print
        </Button>

        {/* Reset Confirmation Modal */}
        <Modal
          open={showPopup}
          onCancel={cancelReset}
          footer={null}
          centered
          width={440}
          destroyOnClose
        >
          <div style={{ padding: "8px 4px 4px 4px" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                marginBottom: "12px",
              }}
            >
              <div
                style={{
                  width: "40px",
                  height: "40px",
                  borderRadius: "50%",
                  backgroundColor: "#FEE2E2",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <ExclamationCircleFilled
                  style={{ fontSize: "20px", color: "#DC2626" }}
                />
              </div>
              <div>
                <h3
                  style={{
                    margin: 0,
                    fontSize: "17px",
                    fontWeight: "700",
                    color: "#0F172A",
                  }}
                >
                  Reset Dental Chart?
                </h3>
                <p
                  style={{
                    margin: "2px 0 0 0",
                    fontSize: "12px",
                    color: "#64748B",
                  }}
                >
                  This action cannot be undone
                </p>
              </div>
            </div>

            <p
              style={{
                fontSize: "14px",
                color: "#475569",
                lineHeight: "1.5",
                marginBottom: "24px",
              }}
            >
              Are you sure you want to reset the dental chart? This will clear all
              recorded tooth conditions, oral findings, treatment plans, and
              procedures for this patient.
            </p>

            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                gap: "10px",
              }}
            >
              <Button
                onClick={cancelReset}
                style={{
                  borderRadius: "8px",
                  height: "38px",
                  padding: "0 18px",
                  fontWeight: "500",
                }}
              >
                Cancel
              </Button>

              <Button
                type="primary"
                danger
                icon={<ReloadOutlined style={{ fontSize: "13px" }} />}
                onClick={handleConfirmReset}
                style={{
                  borderRadius: "8px",
                  height: "38px",
                  padding: "0 18px",
                  fontWeight: "600",
                  backgroundColor: "#DC2626",
                }}
              >
                Reset Chart
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </div>
  );
};

export default DentalHeader;
