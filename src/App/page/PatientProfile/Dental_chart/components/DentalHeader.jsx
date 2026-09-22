import React from "react";
import { Avatar, Button, Tag } from "antd";
import {
  LeftOutlined,
  PrinterOutlined,
  ReloadOutlined,
  UserOutlined,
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

  const handlePrint = () => {
    window.print();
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
            Male | 22 yrs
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
          onClick={onResetChart}
          icon={<ReloadOutlined style={{ fontSize: "12px" }} />}
          style={{
            borderRadius: "8px",
            height: "36px",
            borderColor: "#E2E8F0",
            color: "#64748B",
            fontWeight: "500",
          }}
        >
          Reset
        </Button>

        <Button
          onClick={handlePrint}
          icon={<PrinterOutlined style={{ fontSize: "14px" }} />}
          style={{
            borderRadius: "8px",
            backgroundColor: "blue",
            height: "36px",
            borderColor: "#E2E8F0",
            color: "white",
          }}
        >
          Print
        </Button>
      </div>
    </div>
  );
};

export default DentalHeader;
