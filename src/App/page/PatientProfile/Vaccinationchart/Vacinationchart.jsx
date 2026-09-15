import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  Table,
  Typography,
  ConfigProvider,
  Avatar,
  Button,
  Modal,
  Drawer,
  Form,
  Input,
  Select,
  Radio,
  DatePicker,
  message,
  Popover,
  Spin,
  AutoComplete,
  Space,
  Empty,
  Tooltip,
} from "antd";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import html2pdf from "html2pdf.js";

import {
  CheckCircleFilled,
  ClockCircleFilled,
  SlidersOutlined,
  PrinterOutlined,
  PlusCircleOutlined,
  UserOutlined,
  CloseOutlined,
} from "@ant-design/icons";
import PrescriptionViewStep from "../../PrescriptionModel/PrescriptionViewStep";
import { useData } from "../../../../context/data-context";
import printPrescription from "../../../utils/printPrescription";
import AddVaccinationform from "./AddVaccinationform";
import dayjs from "dayjs";
import {
  getMilestoneLabel,
  defaultMilestoneForSeq,
  getMilestoneDays,
  sortMilestones,
  validateVaccinationInput,
} from "./vaccinationUtils";

const { Text } = Typography;

/** Mock QR Code SVG component for vaccination certificate */
const MockQRCode = () => (
  <svg width="80" height="80" viewBox="0 0 100 100" style={{ border: "1px solid #e2e8f0", padding: 4, borderRadius: 4, background: "#fff" }}>
    <rect width="100" height="100" fill="white" />
    <rect x="5" y="5" width="25" height="25" fill="#1d1378" />
    <rect x="10" y="10" width="15" height="15" fill="white" />
    <rect x="12" y="12" width="11" height="11" fill="#1d1378" />

    <rect x="70" y="5" width="25" height="25" fill="#1d1378" />
    <rect x="75" y="10" width="15" height="15" fill="white" />
    <rect x="77" y="12" width="11" height="11" fill="#1d1378" />

    <rect x="5" y="70" width="25" height="25" fill="#1d1378" />
    <rect x="10" y="75" width="15" height="15" fill="white" />
    <rect x="12" y="12" width="11" height="11" fill="#1d1378" />

    <rect x="35" y="10" width="8" height="20" fill="#1d1378" />
    <rect x="45" y="5" width="10" height="8" fill="#1d1378" />
    <rect x="58" y="15" width="8" height="15" fill="#1d1378" />
    <rect x="35" y="40" width="30" height="8" fill="#1d1378" />
    <rect x="10" y="45" width="15" height="10" fill="#1d1378" />
    <rect x="40" y="55" width="8" height="20" fill="#1d1378" />
    <rect x="52" y="52" width="15" height="15" fill="#1d1378" />
    <rect x="75" y="45" width="15" height="15" fill="#1d1378" />
    <rect x="70" y="70" width="12" height="12" fill="#1d1378" />
  </svg>
);

/** Dose dots progress row */
const DoseDots = ({ total = 4, done = 1 }) => (
  <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 6, marginTop: 8 }}>
    {Array.from({ length: Math.max(total, 1) }).map((_, i) => (
      <span
        key={i}
        style={{
          width: 9,
          height: 9,
          borderRadius: "50%",
          display: "inline-block",
          background: i < done ? "#003893" : "#FFFFFF",
          border: `1.5px solid ${i < done ? "#003893" : "#BFDBFE"}`,
        }}
      />
    ))}
  </div>
);

/** Custom Cell Renderer for a Vaccine Dose with Depth & Modern Status-Matched Hover Effect */
const DoseCell = ({ dose }) => {
  const [isHovered, setIsHovered] = useState(false);
  if (!dose) return <div style={{ minHeight: 64, height: "100%", width: "100%", background: "#F4F5F6" }} />;

  const { label, date, status } = dose;
  const isVaccinated = status === "vaccinated";
  const isDue = status === "due";
  const isOverdue = status === "overdue";
  const isMissed = status === "missed";

  // Status-matched color system: exactly matching the status badges (#C8F7DC, #FFE7CF, #FFD9D9, #EFF6FF, #F1F5F9)
  let bg = "#FFFFFF";
  let hoverBg = "#EFF6FF"; // Matches 'not_started' status color
  let hoverBorder = "#1D4ED8"; // Matches 'not_started' accent
  let textColor = "#0F172A";
  let hoverTextColor = "#1D4ED8";
  let subtextColor = "#64748B";
  let hoverShadow = "0 12px 28px -4px rgba(29, 78, 216, 0.25), 0 4px 10px -2px rgba(29, 78, 216, 0.15)";

  if (isVaccinated) {
    bg = "#C8F7DC"; // Exact 'vaccinated' status color
    hoverBg = "#A7F0C8"; // Status-matched deeper green hover
    hoverBorder = "#065F46"; // Exact 'vaccinated' badge text accent
    hoverShadow = "0 12px 28px -4px rgba(6, 95, 70, 0.35), 0 4px 10px -2px rgba(6, 95, 70, 0.2)";
    textColor = "#065F46";
    hoverTextColor = "#064E3B";
    subtextColor = "#047857";
  } else if (isDue) {
    bg = "#FFE7CF"; // Exact 'due' status color
    hoverBg = "#FED4AB"; // Status-matched deeper amber hover
    hoverBorder = "#C2650A"; // Exact 'due' badge text accent
    hoverShadow = "0 12px 28px -4px rgba(194, 101, 10, 0.35), 0 4px 10px -2px rgba(194, 101, 10, 0.2)";
    textColor = "#C2650A";
    hoverTextColor = "#9A3412";
    subtextColor = "#9A3412";
  } else if (isOverdue) {
    bg = "#FFD9D9"; // Exact 'overdue' status color
    hoverBg = "#FFBCBC"; // Status-matched deeper red hover
    hoverBorder = "#C22B2B"; // Exact 'overdue' badge text accent
    hoverShadow = "0 12px 28px -4px rgba(194, 43, 43, 0.35), 0 4px 10px -2px rgba(194, 43, 43, 0.2)";
    textColor = "#C22B2B";
    hoverTextColor = "#991B1B";
    subtextColor = "#991B1B";
  } else if (isMissed) {
    bg = "#F1F5F9"; // Subtle neutral slate for missed dose
    hoverBg = "#E2E8F0";
    hoverBorder = "#64748B";
    hoverShadow = "0 12px 28px -4px rgba(100, 116, 139, 0.3), 0 4px 10px -2px rgba(100, 116, 139, 0.15)";
    textColor = "#475569";
    hoverTextColor = "#1E293B";
    subtextColor = "#64748B";
  }

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        background: isHovered ? hoverBg : bg,
        padding: "12px 14px",
        minHeight: 64,
        height: "100%",
        width: "100%",
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        cursor: "pointer",
        transition: "all 0.22s cubic-bezier(0.34, 1.56, 0.64, 1)",
        transform: isHovered ? "translateY(-4px) scale(1.03)" : "translateY(0) scale(1)",
        boxShadow: isHovered ? `${hoverShadow}, inset 0 0 0 1.5px ${hoverBorder}` : "none",
        borderRadius: isHovered ? 8 : 0,
        zIndex: isHovered ? 12 : 1,
        position: "relative",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%" }}>
        <span
          style={{
            display: "block",
            fontSize: "13.5px",
            fontWeight: 600,
            color: isHovered ? hoverTextColor : textColor,
            lineHeight: 1.25,
            transition: "color 0.18s ease",
          }}
        >
          {label}
        </span>
        {isVaccinated && (
          <CheckCircleFilled
            style={{
              color: isHovered ? "#047857" : "#059669",
              fontSize: 16,
              transition: "transform 0.18s ease",
              transform: isHovered ? "scale(1.1)" : "scale(1)",
            }}
          />
        )}
        {isDue && (
          <ClockCircleFilled
            style={{
              color: isHovered ? "#B45309" : "#D97706",
              fontSize: 14,
              transition: "transform 0.18s ease",
              transform: isHovered ? "scale(1.1)" : "scale(1)",
            }}
          />
        )}
        {isOverdue && (
          <ClockCircleFilled
            style={{
              color: isHovered ? "#BE123C" : "#E11D48",
              fontSize: 14,
              transition: "transform 0.18s ease",
              transform: isHovered ? "scale(1.1)" : "scale(1)",
            }}
          />
        )}
        {isMissed && (
          <span
            style={{
              fontSize: "10.5px",
              fontWeight: 700,
              color: isHovered ? "#1E293B" : "#64748B",
              background: isHovered ? "#CBD5E1" : "#E2E8F0",
              padding: "1px 5px",
              borderRadius: 4,
              letterSpacing: "0.3px",
              textTransform: "uppercase",
            }}
          >
            Missed
          </span>
        )}
      </div>

      {date && (
        <span
          style={{
            fontSize: "11.5px",
            fontWeight: isVaccinated ? 500 : 400,
            color: subtextColor,
            display: "block",
            marginTop: 4,
            lineHeight: 1.2,
          }}
        >
          {date}
        </span>
      )}
    </div>
  );
};

/** Patient details layout header block (Exact Figma match) */
const PatientInfoHeader = ({
  patientName = "Navinkumar waghmare",
  gender = "Male",
  age = "22 yrs",
  doctorName = "Dr. Yash Chopra",
  onPrintPreview,
  onAddVaccination,
  filterContent,
  isFilterOpen,
  setIsFilterOpen,
  onExit
}) => {
  const initials = patientName
    ? patientName.split(" ").filter(Boolean).map(n => n[0]?.toUpperCase()).slice(0, 2).join("") || "NW"
    : "NW";

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        background: "#fff",
        borderRadius: 16,
        padding: "16px 24px",
        boxShadow: "0 2px 10px rgba(0,0,0,0.04)",
        marginBottom: 20,
        flexWrap: "wrap",
        gap: 16,
      }}
    >
      {/* Left Patient Info */}
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <Tooltip title="Exit to Patient Profile">
          <div
            onClick={onExit}
            onMouseEnter={e => {
              e.currentTarget.style.backgroundColor = '#eff6ff';
              e.currentTarget.style.borderColor = '#93c5fd';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.backgroundColor = '#fff';
              e.currentTarget.style.borderColor = '#bfdbfe';
            }}
            style={{
              marginRight: "4px",
              border: "1px solid #bfdbfe",
              backgroundColor: "#fff",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              borderRadius: "50%",
              width: "40px",
              height: "40px",
              cursor: "pointer",
              transition: "all 0.2s",
              flexShrink: 0
            }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#003893" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
              <polyline points="9 16 5 12 9 8" />
              <line x1="5" y1="12" x2="13" y2="12" />
            </svg>
          </div>
        </Tooltip>
        <Avatar
          size={52}
          style={{
            backgroundColor: "#3B82F6",
            color: "#fff",
            fontWeight: 700,
            fontSize: 18,
            letterSpacing: "0.5px"
          }}
        >
          {initials}
        </Avatar>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ color: "#003893", fontSize: "16px", fontWeight: 700, fontFamily: "Roboto, sans-serif" }}>
              {patientName || "Navinkumar waghmare"}
            </span>
            <UserOutlined style={{ color: "#003893", fontSize: 14 }} />
          </div>
          <div style={{ fontSize: "13px", color: "#64748B", marginTop: 2, fontWeight: 500 }}>
            {gender || "Male"} | {age || "22 yrs"}
          </div>
          <div style={{ fontSize: "12px", color: "#94A3B8", marginTop: 1 }}>
            Consultation with {doctorName || "Dr. Yash Chopra"}
          </div>
        </div>
      </div>

      {/* Right Action Buttons */}
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        {/* 1. Filter */}
        <Popover
          content={filterContent}
          title={<span style={{ fontSize: 14, fontWeight: 600, color: "#003893" }}>Filter Vaccination</span>}
          trigger="click"
          open={isFilterOpen}
          onOpenChange={(visible) => setIsFilterOpen(visible)}
          placement="bottomRight"
        >
          <Button
            icon={<SlidersOutlined style={{ fontSize: 14 }} />}
            style={{
              borderRadius: 8,
              height: 40,
              padding: "0 18px",
              fontWeight: 600,
              color: "#1E293B",
              borderColor: "#CBD5E1"
            }}
          >
            Filter
          </Button>
        </Popover>

        {/* 3. Add Vaccination (Near Header) */}
        <Button
          icon={<PlusCircleOutlined style={{ fontSize: 15, color: "#0052CC" }} />}
          onClick={onAddVaccination}
          style={{
            borderRadius: 8,
            height: 40,
            padding: "0 18px",
            fontWeight: 600,
            color: "#0052CC",
            borderColor: "#CBD5E1"
          }}
        >
          Add Vaccination
        </Button>

        {/* 4. Print & Preview */}
        <Button
          type="primary"
          className="prescription-figma-submit-print"
          icon={<PrinterOutlined style={{ fontSize: 16, color: "#FFFFFF" }} />}
          onClick={onPrintPreview}
          style={{
            height: 40,
            padding: "8px 20px",
            borderRadius: 10,
            background: "linear-gradient(202.72deg, #006CC7 14.76%, #004E90 103.57%, #006CC7 192.39%)",
            fontFamily: "Roboto, system-ui, sans-serif",
            fontWeight: 500,
            fontSize: 16,
            letterSpacing: "-0.02em",
            color: "#FFFFFF",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            border: "none",
            boxShadow: "none"
          }}
        >
          Print &amp; Preview
        </Button>
      </div>
    </div>
  );
};

export const DEFAULT_AGE_MILESTONES = [
  "Birth",
  "6 Weeks",
  "10 weeks",
  "14 weeks",
  "9-12 months",
  "16-24 months",
  "5-6 years",
  "9-14 years",
  "10 years",
  "16 years",
  "Carrying Mother",
];

/**
 * Resolves the milestone column label for a dose using its age rule or sequence.
 */
export const resolveMilestoneColumn = (dose, masterDose) => {
  if (dose.milestone) return dose.milestone;
  if (dose.schedule) return dose.schedule;

  const ageType = dose.age_type || masterDose?.age_type;
  const ageValue = dose.age_value !== undefined ? dose.age_value : masterDose?.age_value;

  if (ageType) {
    const at = String(ageType).toLowerCase();
    const val = Number(ageValue);
    if (at === "birth" || val === 0) return "Birth";
    if (at === "week") {
      if (val === 6) return "6 Weeks";
      if (val === 10) return "10 weeks";
      if (val === 14) return "14 weeks";
      return `${val} weeks`;
    }
    if (at === "month") {
      if (val >= 9 && val <= 12) return "9-12 months";
      if (val >= 16 && val <= 24) return "16-24 months";
      return `${val} months`;
    }
    if (at === "year") {
      if (val === 5 || val === 6) return "5-6 years";
      if (val >= 9 && val <= 14) return "9-14 years";
      if (val === 10) return "10 years";
      if (val === 16) return "16 years";
      if (val >= 18) return "Carrying Mother";
      return `${val} years`;
    }
  }

  // Derive from dose_name
  const dName = (dose.dose_name || "").toLowerCase();
  if (dName.includes("birth") || dName.includes("-0") || dName.includes(" 0")) return "Birth";
  if (dName.includes("6 week") || dName.includes("6-week")) return "6 Weeks";
  if (dName.includes("10 week")) return "10 weeks";
  if (dName.includes("14 week")) return "14 weeks";
  if (dName.includes("9-12") || dName.includes("9 month") || dName.includes("12 month")) return "9-12 months";
  if (dName.includes("16-24") || dName.includes("16 month") || dName.includes("24 month")) return "16-24 months";
  if (dName.includes("5-6") || dName.includes("5 year") || dName.includes("6 year")) return "5-6 years";
  if (dName.includes("9-14")) return "9-14 years";
  if (dName.includes("10 year")) return "10 years";
  if (dName.includes("16 year")) return "16 years";
  if (dName.includes("carrying") || dName.includes("mother")) return "Carrying Mother";

  // Fallback by sequence
  const seq = Number(dose.sequence);
  if (seq === 0 || seq === 1) return "Birth";
  if (seq === 2) return "6 Weeks";
  if (seq === 3) return "10 weeks";
  if (seq === 4) return "14 weeks";
  return defaultMilestoneForSeq(seq) || "Birth";
};

/** Human-readable label for a dose status value. */
const statusLabel = (status) => {
  switch (status) {
    case "vaccinated":
      return "Vaccinated";
    case "due":
      return "Due";
    case "overdue":
      return "Overdue";
    case "missed":
      return "Missed";
    case "not_started":
    default:
      return "Not started";
  }
};

/**
 * Standard National Immunization Schedule (NIS) baseline catalog.
 * Guarantees that all standard pediatric vaccines and their full schedules
 * are always present in the matrix table even if not yet recorded in the DB.
 */
export const NIS_STANDARD_VACCINES = [
  {
    name: "BCG",
    short_name: "BCG",
    aliases: ["bcg"],
    doses: [
      { dose_name: "BCG Dose 1", sequence: 1, age_value: 0, age_type: "birth", route: "ID", site: "left_arm" }
    ]
  },
  {
    name: "Hepatitis B Vaccine",
    short_name: "HepB",
    aliases: ["hepb", "hepatitis b", "hepatitis b vaccine"],
    doses: [
      { dose_name: "HepB Birth Dose", sequence: 1, age_value: 0, age_type: "birth", route: "IM", site: "left_thigh" },
      { dose_name: "HepB Dose 1", sequence: 2, age_value: 6, age_type: "week", route: "IM", site: "left_thigh" },
      { dose_name: "HepB Dose 2", sequence: 3, age_value: 10, age_type: "week", route: "IM", site: "left_thigh" },
      { dose_name: "HepB Dose 3", sequence: 4, age_value: 14, age_type: "week", route: "IM", site: "left_thigh" },
    ]
  },
  {
    name: "Oral Polio Vaccine",
    short_name: "OPV",
    aliases: ["opv", "oral polio", "oral polio vaccine"],
    doses: [
      { dose_name: "OPV 0 Dose", sequence: 1, age_value: 0, age_type: "birth", route: "ORAL", site: "mouth" },
      { dose_name: "OPV Dose 1", sequence: 2, age_value: 6, age_type: "week", route: "ORAL", site: "mouth" },
      { dose_name: "OPV Dose 2", sequence: 3, age_value: 10, age_type: "week", route: "ORAL", site: "mouth" },
      { dose_name: "OPV Dose 3", sequence: 4, age_value: 14, age_type: "week", route: "ORAL", site: "mouth" },
      { dose_name: "OPV Booster", sequence: 5, age_value: 16, age_type: "month", route: "ORAL", site: "mouth" },
    ]
  },
  {
    name: "Pentavalent Vaccine",
    short_name: "Penta",
    aliases: ["penta", "pentavalent", "pentavalent vaccine"],
    doses: [
      { dose_name: "Pentavalent Dose 1", sequence: 1, age_value: 6, age_type: "week", route: "IM", site: "left_thigh" },
      { dose_name: "Pentavalent Dose 2", sequence: 2, age_value: 10, age_type: "week", route: "IM", site: "left_thigh" },
      { dose_name: "Pentavalent Dose 3", sequence: 3, age_value: 14, age_type: "week", route: "IM", site: "left_thigh" },
    ]
  },
  {
    name: "Rotavirus Vaccine",
    short_name: "RV",
    aliases: ["rv", "rotavirus", "rotavirus vaccine", "rotavac"],
    doses: [
      { dose_name: "Rotavirus Dose 1", sequence: 1, age_value: 6, age_type: "week", route: "ORAL", site: "mouth" },
      { dose_name: "Rotavirus Dose 2", sequence: 2, age_value: 10, age_type: "week", route: "ORAL", site: "mouth" },
      { dose_name: "Rotavirus Dose 3", sequence: 3, age_value: 14, age_type: "week", route: "ORAL", site: "mouth" },
    ]
  },
  {
    name: "Inactivated Polio Vaccine",
    short_name: "IPV",
    aliases: ["ipv", "inactivated polio", "inactivated polio vaccine"],
    doses: [
      { dose_name: "IPV Dose 1", sequence: 1, age_value: 6, age_type: "week", route: "ID", site: "right_arm" },
      { dose_name: "IPV Dose 2", sequence: 2, age_value: 14, age_type: "week", route: "ID", site: "right_arm" },
    ]
  },
  {
    name: "Pneumococcal Conjugate Vaccine",
    short_name: "PCV",
    aliases: ["pcv", "pneumococcal", "pneumococcal conjugate vaccine"],
    doses: [
      { dose_name: "PCV Dose 1", sequence: 1, age_value: 6, age_type: "week", route: "IM", site: "right_thigh" },
      { dose_name: "PCV Dose 2", sequence: 2, age_value: 14, age_type: "week", route: "IM", site: "right_thigh" },
      { dose_name: "PCV Booster", sequence: 3, age_value: 9, age_type: "month", route: "IM", site: "right_thigh" },
    ]
  },
  {
    name: "Measles & Rubella Vaccine",
    short_name: "MR",
    aliases: ["mr", "measles", "rubella", "measles & rubella"],
    doses: [
      { dose_name: "MR Dose 1", sequence: 1, age_value: 9, age_type: "month", route: "SC", site: "right_arm" },
      { dose_name: "MR Dose 2", sequence: 2, age_value: 16, age_type: "month", route: "SC", site: "right_arm" },
    ]
  },
  {
    name: "Japanese Encephalitis Vaccine",
    short_name: "JE",
    aliases: ["je", "japanese encephalitis", "japanese encephalitis vaccine"],
    doses: [
      { dose_name: "JE Dose 1", sequence: 1, age_value: 9, age_type: "month", route: "SC", site: "left_arm" },
      { dose_name: "JE Dose 2", sequence: 2, age_value: 16, age_type: "month", route: "SC", site: "left_arm" },
    ]
  },
  {
    name: "DPT Vaccine",
    short_name: "DPT",
    aliases: ["dpt", "dpt booster", "dpt vaccine"],
    doses: [
      { dose_name: "DPT Booster 1", sequence: 1, age_value: 16, age_type: "month", route: "IM", site: "left_thigh" },
      { dose_name: "DPT Booster 2", sequence: 2, age_value: 5, age_type: "year", route: "IM", site: "left_arm" },
    ]
  },
  {
    name: "Tetanus & adult Diphtheria",
    short_name: "TD",
    aliases: ["td", "tetanus", "tetanus toxoid"],
    doses: [
      { dose_name: "TD Dose 1", sequence: 1, age_value: 10, age_type: "year", route: "IM", site: "left_arm" },
      { dose_name: "TD Dose 2", sequence: 2, age_value: 16, age_type: "year", route: "IM", site: "left_arm" },
    ]
  },
  {
    name: "Vitamin A",
    short_name: "VitA",
    aliases: ["vita", "vitamin a", "vit a"],
    doses: [
      { dose_name: "Vitamin A Dose 1", sequence: 1, age_value: 9, age_type: "month", route: "ORAL", site: "mouth" },
      { dose_name: "Vitamin A Dose 2", sequence: 2, age_value: 16, age_type: "month", route: "ORAL", site: "mouth" },
    ]
  },
];

/**
 * Computes scheduled due date from patient date of birth and dose age rule
 */
export const computeDueDateFromDob = (dob, ageType, ageValue) => {
  if (!dob) return null;
  const birthDate = dayjs(dob);
  if (!birthDate.isValid()) return null;

  const at = String(ageType || "").toLowerCase();
  const val = Number(ageValue) || 0;

  if (at === "birth" || val === 0) {
    return birthDate.format("YYYY-MM-DD");
  }
  if (at === "day" || at === "days") {
    return birthDate.add(val, "day").format("YYYY-MM-DD");
  }
  if (at === "week" || at === "weeks") {
    return birthDate.add(val, "week").format("YYYY-MM-DD");
  }
  if (at === "month" || at === "months") {
    return birthDate.add(val, "month").format("YYYY-MM-DD");
  }
  if (at === "year" || at === "years") {
    return birthDate.add(val, "year").format("YYYY-MM-DD");
  }
  return birthDate.format("YYYY-MM-DD");
};

/**
 * Computes status (overdue, due, not_started) from calculated due date
 */
export const computeStatusFromDueDate = (dueDateStr) => {
  if (!dueDateStr) return "not_started";
  const due = dayjs(dueDateStr);
  if (!due.isValid()) return "not_started";
  const today = dayjs().startOf("day");
  const diffDays = due.diff(today, "day");

  if (diffDays < -14) {
    return "overdue";
  } else if (diffDays <= 30) {
    return "due";
  } else {
    return "not_started";
  }
};

export default function Vaccinationchart({ patientId, doctorName = "Dr. Yash Chopra" }) {
  const navigate = useNavigate();
  const effectivePatientId =
    patientId ||
    new URLSearchParams(window.location.search).get("patientId") ||
    undefined;

  const handleExit = () => {
    if (effectivePatientId) {
      navigate(`/patient-profile/details?patientId=${effectivePatientId}`);
    } else {
      navigate("/patient-profile/patients");
    }
  };



  const [ageColumns, setAgeColumns] = useState(DEFAULT_AGE_MILESTONES);
  const [vaccineData, setVaccineData] = useState([]);
  const [manufacturersList, setManufacturersList] = useState([]);
  const [masterDosesList, setMasterDosesList] = useState([]);

  const [chartLoading, setChartLoading] = useState(false);
  const [vitalLoading, setVitalLoading] = useState(false);
  const [chartError, setChartError] = useState("");

  const [patientdata, setPatientData] = useState({
    first_name: "",
    last_name: "",
    gender: "",
    age: "",
    dob: null,
  });
  const [open, setOpen] = useState(false);

  // Filters & Modal States
  const [statusFilter, setStatusFilter] = useState("all");
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const [isUpdateOpen, setIsUpdateOpen] = useState(false);
  const [updateForm] = Form.useForm();
  const [activeDose, setActiveDose] = useState(null);
  const [updateLoading, setUpdateLoading] = useState(false);

  // PDF Preview State
  const [downloading, setDownloading] = useState(false);
  const printRef = useRef(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(null);
  const previewIframeRef = useRef(null);

  // EMR Preview & Template state (matches PrescriptionViewStep)
  const dataValue = useData();
  const storedData = dataValue?.dataState;
  const selectedDoctorDetails = storedData?.selectedDoctorDetails;
  const selectedBranchDetails = storedData?.selectedBranchDetails;
  const settings = storedData?.settings;

  const [referredDoctor, setReferredDoctor] = useState(null);

  // Load Patient demographics + vitals details
  const fetchVitals = async () => {
    if (!effectivePatientId) return;
    setVitalLoading(true);
    try {
      const res = await axios.get(`/apiV1/patient/${effectivePatientId}/`);
      setPatientData({
        first_name: res.data?.first_name || "",
        last_name: res.data?.last_name || "",
        gender: res.data?.gender || "",
        age: res.data?.age || "",
        dob: res.data?.dob || null,
        height: res.data?.height || "",
        height_unit: res.data?.height_unit || "cm",
        weight: res.data?.weight || "",
        weight_unit: res.data?.weight_unit || "kg",
        temperature: res.data?.temperature || "",
        pulse: res.data?.pulse || "",
        respiratory_rate: res.data?.respiratory_rate || "",
        high_bp: res.data?.high_bp || "",
        low_bp: res.data?.low_bp || "",
      });
    } catch (error) {
      console.warn("Could not load patient demographics:", error);
    } finally {
      setVitalLoading(false);
    }
  };

  // Load Manufacturers list
  const fetchManufacturers = async () => {
    try {
      const res = await axios.get(`/apiV1/vaccination/manufacturers/`);
      setManufacturersList(res.data?.data || []);
    } catch (error) {
      console.warn("Could not load manufacturers:", error);
    }
  };

  // Load Vaccination Schedule & Matrix dynamically from true API endpoints
  // Comprehensive Unified Schedule Architecture:
  //   * All master catalog & standard NIS vaccines always present in the matrix table
  //   * Every scheduled dose rendered across standard milestones
  //   * Patient's live database records (/records/) seamlessly overlaid with true statuses and dates
  //   * Doctors can update any scheduled dose (vaccinated, due, overdue, missed)
  const fetchVaccinationData = async () => {
    if (!effectivePatientId) return;
    setChartLoading(true);

    let masterDoses = [];
    let masterVaccines = [];
    let recordsData = [];
    let patientDob = patientdata.dob;

    // 1. Fetch master catalog and patient history in parallel
    try {
      const [dosesRes, vaccinesRes, recordsRes] = await Promise.allSettled([
        axios.get(`/apiV1/vaccination/doses/?limit=1000`).catch(() => axios.get(`/apiV1/vaccination/doses/`)),
        axios.get(`/apiV1/vaccination/vaccines/`),
        axios.get(`/apiV1/vaccination/patient/${effectivePatientId}/records/`),
      ]);

      if (dosesRes.status === "fulfilled") {
        masterDoses = dosesRes.value?.data?.data || dosesRes.value?.data?.results || dosesRes.value?.data || [];
        if (!Array.isArray(masterDoses) && masterDoses.results) masterDoses = masterDoses.results;
        setMasterDosesList(masterDoses);
      }
      if (vaccinesRes.status === "fulfilled") {
        masterVaccines = vaccinesRes.value?.data?.data || vaccinesRes.value?.data?.results || vaccinesRes.value?.data || [];
        if (!Array.isArray(masterVaccines) && masterVaccines.results) masterVaccines = masterVaccines.results;
        setVaccinesList(masterVaccines);
      }
      if (recordsRes.status === "fulfilled") {
        recordsData = recordsRes.value?.data?.data || recordsRes.value?.data?.results || recordsRes.value?.data || [];
        if (!Array.isArray(recordsData) && recordsData.results) recordsData = recordsData.results;
        const patientInfo = recordsRes.value?.data?.patient;
        if (patientInfo) {
          patientDob = patientInfo.dob || patientDob;
          setPatientData((prev) => ({
            ...prev,
            first_name: patientInfo.name ? patientInfo.name.split(" ")[0] : prev.first_name,
            last_name: patientInfo.name ? patientInfo.name.split(" ").slice(1).join(" ") : prev.last_name,
            gender: patientInfo.gender || prev.gender,
            dob: patientInfo.dob || prev.dob,
          }));
        }
      }
    } catch (err) {
      console.warn("Could not load vaccination data:", err);
    }

    try {
      const allMilestones = new Set(DEFAULT_AGE_MILESTONES);
      const unifiedVaccineMap = new Map();

      // Normalizer helper for robust string matching
      const norm = (str) => String(str || "").toLowerCase().replace(/[^a-z0-9]/g, "");

      // Step 1: Initialize all master vaccines from backend /vaccines/ with their doses
      masterVaccines.forEach((mVac) => {
        const key = norm(mVac.name) || String(mVac.id);
        const vacDoses = masterDoses
          .filter((d) => {
            const dVacId = typeof d.vaccine === "object" && d.vaccine !== null ? d.vaccine.id : (d.vaccine ?? d.vaccine_id);
            return dVacId && String(dVacId) === String(mVac.id);
          })
          .sort((a, b) => (Number(a.sequence) || 0) - (Number(b.sequence) || 0));

        unifiedVaccineMap.set(key, {
          key: String(mVac.id),
          vaccineId: mVac.id,
          name: mVac.name,
          short_name: mVac.short_name || (mVac.name || "").substring(0, 8),
          brand_name: "",
          brand_id: null,
          manufacturer_name: "",
          manufacturer_id: null,
          doses: vacDoses.map((d) => ({
            id: Number(d.id),
            doseId: Number(d.id),
            patientVaccineId: null,
            dose_name: d.dose_name,
            sequence: Number(d.sequence) || 1,
            age_value: d.age_value,
            age_type: d.age_type,
            route: d.route || "IM",
            site: d.site || "left_arm",
            status: "not_started",
            due_date: patientDob ? computeDueDateFromDob(patientDob, d.age_type, d.age_value) : null,
            is_custom: false,
            record: null,
          })),
        });
      });

      // Step 2: Ensure every standard NIS vaccine and all of its scheduled doses are populated
      NIS_STANDARD_VACCINES.forEach((stdVac) => {
        const stdKey = norm(stdVac.name);
        let matchedEntry = null;
        for (const [k, v] of unifiedVaccineMap.entries()) {
          const vNorm = norm(v.name);
          const vShort = norm(v.short_name);
          if (k === stdKey || vNorm === stdKey || (vShort && stdKey.includes(vShort)) || (stdKey && vNorm.includes(stdKey)) || (vNorm && stdKey.includes(vNorm))) {
            matchedEntry = v;
            break;
          }
          if (stdVac.aliases && stdVac.aliases.some((a) => norm(a) === vNorm || vNorm.includes(norm(a)) || norm(a).includes(vNorm))) {
            matchedEntry = v;
            break;
          }
        }

        if (!matchedEntry) {
          matchedEntry = {
            key: stdKey,
            vaccineId: null,
            name: stdVac.name,
            short_name: stdVac.short_name,
            brand_name: "",
            brand_id: null,
            manufacturer_name: "",
            manufacturer_id: null,
            doses: [],
          };
          unifiedVaccineMap.set(stdKey, matchedEntry);
        }

        // Merge missing standard doses into matchedEntry
        stdVac.doses.forEach((sDose) => {
          const alreadyHasDose = matchedEntry.doses.some(
            (d) => Number(d.sequence) === Number(sDose.sequence) || norm(d.dose_name) === norm(sDose.dose_name)
          );
          if (!alreadyHasDose) {
            // Find corresponding master dose PK from backend masterDoses if available
            const foundMasterDose = masterDoses.find((md) => {
              const mdVacId = typeof md.vaccine === "object" && md.vaccine !== null ? md.vaccine.id : (md.vaccine ?? md.vaccine_id);
              const vacMatch = matchedEntry.vaccineId && mdVacId && String(mdVacId) === String(matchedEntry.vaccineId);
              const seqMatch = Number(md.sequence) === Number(sDose.sequence);
              const nameMatch = norm(md.dose_name) === norm(sDose.dose_name);
              return (vacMatch && (seqMatch || nameMatch)) || nameMatch;
            });
            const resolvedMasterDoseId = foundMasterDose?.id && !isNaN(Number(foundMasterDose.id)) && Number(foundMasterDose.id) < 1000000000
              ? Number(foundMasterDose.id)
              : null;

            matchedEntry.doses.push({
              id: resolvedMasterDoseId,
              doseId: resolvedMasterDoseId,
              patientVaccineId: null,
              vaccineId: matchedEntry.vaccineId,
              dose_name: sDose.dose_name,
              sequence: Number(sDose.sequence) || matchedEntry.doses.length + 1,
              age_value: sDose.age_value,
              age_type: sDose.age_type,
              route: sDose.route || "IM",
              site: sDose.site || "left_arm",
              status: "not_started",
              due_date: patientDob ? computeDueDateFromDob(patientDob, sDose.age_type, sDose.age_value) : null,
              is_custom: false,
              record: null,
            });
          }
        });
      });

      // Step 3: Overlay patient live records from GET /records/
      recordsData.forEach((recGroup) => {
        const rName = recGroup.vaccine_name || "";
        const rNorm = norm(rName);
        const rShort = norm(recGroup.short_name);
        const rId = recGroup.vaccine_id;

        let matchedEntry = null;
        for (const [k, v] of unifiedVaccineMap.entries()) {
          if (rId && v.vaccineId && String(v.vaccineId) === String(rId)) {
            matchedEntry = v;
            break;
          }
          const vNorm = norm(v.name);
          const vShort = norm(v.short_name);
          if (vNorm === rNorm || (rShort && vShort === rShort) || (vNorm && rNorm && (vNorm.includes(rNorm) || rNorm.includes(vNorm)))) {
            matchedEntry = v;
            break;
          }
          if (rNorm.includes("tuberculosis") && (vNorm.includes("bcg") || vNorm.includes("tuberculosis"))) {
            matchedEntry = v;
            break;
          }
        }

        if (!matchedEntry) {
          // Patient has a custom or extra vaccine
          matchedEntry = {
            key: String(rId || rNorm),
            vaccineId: rId || null,
            name: recGroup.vaccine_name,
            short_name: recGroup.short_name || (recGroup.vaccine_name || "").substring(0, 8),
            brand_name: recGroup.brand_name || "",
            brand_id: recGroup.brand_id || null,
            manufacturer_name: recGroup.manufacturer_name || "",
            manufacturer_id: recGroup.manufacturer_id || null,
            doses: [],
          };
          unifiedVaccineMap.set(matchedEntry.key, matchedEntry);
        } else {
          if (rId) matchedEntry.vaccineId = rId;
          if (recGroup.brand_name) matchedEntry.brand_name = recGroup.brand_name;
          if (recGroup.brand_id) matchedEntry.brand_id = recGroup.brand_id;
          if (recGroup.manufacturer_name) matchedEntry.manufacturer_name = recGroup.manufacturer_name;
          if (recGroup.manufacturer_id) matchedEntry.manufacturer_id = recGroup.manufacturer_id;
        }

        // Overlay doses from recGroup
        (recGroup.doses || []).forEach((rDose) => {
          const rDoseName = norm(rDose.dose_name);
          const rSeq = Number(rDose.sequence);

          let targetDose = matchedEntry.doses.find((d) => {
            if (rDose.id && d.id && String(d.id) === String(rDose.id)) return true;
            if (rSeq && Number(d.sequence) === rSeq) return true;
            if (rDoseName && norm(d.dose_name) === rDoseName) return true;
            return false;
          });

          if (targetDose) {
            targetDose.patientVaccineId = Number(rDose.id);
            targetDose.status = rDose.status || "not_started";
            if (rDose.due_date) targetDose.due_date = rDose.due_date;
            targetDose.record = rDose.record || null;
            targetDose.remarks = rDose.remarks || "";
            targetDose.is_custom = rDose.is_custom || false;
            if (rDose.dose_name) targetDose.dose_name = rDose.dose_name;
          } else {
            matchedEntry.doses.push({
              id: Number(rDose.id),
              doseId: null,
              patientVaccineId: Number(rDose.id),
              dose_name: rDose.dose_name,
              sequence: rSeq || matchedEntry.doses.length + 1,
              age_value: undefined,
              age_type: undefined,
              route: "IM",
              site: "left_arm",
              status: rDose.status || "not_started",
              due_date: rDose.due_date || null,
              is_custom: rDose.is_custom || false,
              record: rDose.record || null,
              remarks: rDose.remarks || "",
            });
          }
        });
      });

      // Step 4: Transform into Table rows
      const transformedRows = Array.from(unifiedVaccineMap.values()).map((vEntry) => {
        const vId = vEntry.vaccineId ?? vEntry.key;
        const dosesMap = {};

        const sortedDoses = [...vEntry.doses].sort(
          (a, b) => (Number(a.sequence) || 0) - (Number(b.sequence) || 0)
        );

        sortedDoses.forEach((dose) => {
          let milestone = resolveMilestoneColumn(dose, dose);
          if (dosesMap[milestone]) {
            milestone = `${milestone} (Dose ${dose.sequence || Object.keys(dosesMap).length + 1})`;
          }
          allMilestones.add(milestone);

          const isVaccinated = dose.status === "vaccinated";
          const adminDate = dose.record?.administered_on;
          const dateDisplay = isVaccinated
            ? (adminDate ? dayjs(adminDate).format("DD MMM YYYY") : dayjs().format("DD MMM YYYY"))
            : (dose.due_date ? dayjs(dose.due_date).format("DD MMM YYYY") : "");

          const numericPatientVaccineId = (dose.patientVaccineId && !isNaN(Number(dose.patientVaccineId)) && Number(dose.patientVaccineId) < 1000000000)
            ? Number(dose.patientVaccineId)
            : null;

          const numericDoseId = (dose.doseId && !isNaN(Number(dose.doseId)) && Number(dose.doseId) < 1000000000)
            ? Number(dose.doseId)
            : (dose.id && !isNaN(Number(dose.id)) && Number(dose.id) < 1000000000 ? Number(dose.id) : null);

          const cellUniqueKey = `${vId}_${milestone}_${dose.sequence || 1}`;

          dosesMap[milestone] = {
            id: numericPatientVaccineId || numericDoseId || cellUniqueKey,
            doseId: numericDoseId,
            patientVaccineId: numericPatientVaccineId,
            label: dose.dose_name || `${vEntry.name} Dose ${dose.sequence || 1}`,
            dueDate: dose.due_date || null,
            date: dateDisplay,
            completed: isVaccinated,
            status: dose.status || "not_started",
            brand: dose.record?.brand_name || vEntry.brand_name || "",
            brand_id: dose.record?.brand_id || vEntry.brand_id || null,
            batch: dose.record?.batch_number || "",
            manufacturer: dose.record?.manufacturer_name || vEntry.manufacturer_name || "",
            manufacturer_id: dose.record?.manufacturer_id || vEntry.manufacturer_id || null,
            route: dose.record?.route || dose.route || "IM",
            site: dose.record?.site || dose.site || "left_arm",
            notes: dose.record?.notes || dose.remarks || "",
            vaccineId: (vId && !isNaN(Number(vId)) && Number(vId) < 1000000000) ? Number(vId) : null,
            vaccineName: vEntry.name,
            sequence: Number(dose.sequence) || 1,
            age_value: dose.age_value,
            age_type: dose.age_type,
            is_custom: dose.is_custom || false,
            record: dose.record || null,
          };
        });

        return {
          key: String(vId),
          vaccineId: vId,
          name: vEntry.name,
          short_name: vEntry.short_name,
          totalDoses: Math.max(sortedDoses.length, Object.keys(dosesMap).length, 1),
          doses: dosesMap,
          brand_name: vEntry.brand_name,
          brand_id: vEntry.brand_id,
          manufacturer_name: vEntry.manufacturer_name,
          manufacturer_id: vEntry.manufacturer_id,
        };
      });

      const sortedColumns = sortMilestones([...allMilestones]);
      setAgeColumns(sortedColumns);
      setVaccineData(transformedRows);
      setChartError("");
    } catch (error) {
      console.warn("Could not build unified vaccination chart:", error);
      setChartError(
        "Something went wrong while loading the vaccination chart. Please try again."
      );
    } finally {
      setChartLoading(false);
    }
  };

  const [brandsList, setBrandsList] = useState([]);
  const [vaccinesList, setVaccinesList] = useState([]);
  const [activeVaccineBrands, setActiveVaccineBrands] = useState([]);
  const [brandsLoading, setBrandsLoading] = useState(false);

  const fetchVaccines = async () => {
    try {
      const res = await axios.get(`/apiV1/vaccination/vaccines/`);
      if (res.data?.data) {
        setVaccinesList(res.data.data);
      }
    } catch (error) {
      console.warn("Could not load master vaccines list:", error);
    }
  };

  const fetchBrands = async () => {
    try {
      const res = await axios.get(`/apiV1/vaccination/brands/`);
      if (res.data?.data) {
        setBrandsList(res.data.data);
      }
    } catch (error) {
      console.warn("Could not load brands list from backend:", error);
    }
  };

  /**
   * Helper to resolve the master vaccine object or ID for the active dose/row
   */
  const resolveActiveVaccine = (targetRow, dose) => {
    let resolvedVId = dose?.vaccineId && !isNaN(Number(dose.vaccineId)) ? Number(dose.vaccineId) : null;
    let matchedVac = null;

    if (resolvedVId) {
      matchedVac = vaccinesList.find((v) => Number(v.id) === resolvedVId);
    }

    if (!matchedVac && targetRow) {
      const rName = (targetRow.name || "").toLowerCase().trim();
      const rShort = (targetRow.short_name || "").toLowerCase().trim();
      const rKey = (targetRow.key || "").toLowerCase().trim();

      matchedVac = vaccinesList.find((v) => {
        const vName = (v.name || "").toLowerCase().trim();
        const vShort = (v.short_name || "").toLowerCase().trim();
        if (vName && rName && (vName === rName || rName.includes(vName) || vName.includes(rName))) return true;
        if (vShort && rShort && (vShort === rShort || rShort.includes(vShort) || vShort.includes(rShort))) return true;
        if (rKey && (vName.includes(rKey) || vShort.includes(rKey))) return true;
        if (targetRow.aliases && Array.isArray(targetRow.aliases)) {
          return targetRow.aliases.some((alias) => vName.includes(alias) || vShort.includes(alias));
        }
        return false;
      });
    }

    const finalId = matchedVac ? matchedVac.id : resolvedVId;
    return { id: finalId, masterVaccine: matchedVac, targetRow };
  };

  /**
   * Check if a brand strictly belongs to the specified active vaccine
   */
  const brandBelongsToVaccine = (b, vInfo) => {
    if (!b || !vInfo) return false;
    const vId = vInfo.id;
    const masterVac = vInfo.masterVaccine;
    const targetRow = vInfo.targetRow;

    // 1. Direct vaccine foreign key matching
    const bVaccineId = b.vaccine !== undefined && b.vaccine !== null
      ? (typeof b.vaccine === "object" ? b.vaccine.id : b.vaccine)
      : (b.vaccine_id !== undefined ? b.vaccine_id : null);

    if (vId && bVaccineId !== null && bVaccineId !== undefined) {
      return Number(bVaccineId) === Number(vId);
    }

    // 2. Name-based matching only when brand explicitly has vaccine_name
    if (b.vaccine_name) {
      const bVacName = b.vaccine_name.toLowerCase().trim();
      if (masterVac) {
        const mName = (masterVac.name || "").toLowerCase().trim();
        const mShort = (masterVac.short_name || "").toLowerCase().trim();
        if (mName && (bVacName === mName || mName.includes(bVacName) || bVacName.includes(mName))) return true;
        if (mShort && (bVacName === mShort || mShort.includes(bVacName) || bVacName.includes(mShort))) return true;
      }
      if (targetRow) {
        const rName = (targetRow.name || "").toLowerCase().trim();
        const rShort = (targetRow.short_name || "").toLowerCase().trim();
        if (rName && (bVacName === rName || rName.includes(bVacName) || bVacName.includes(rName))) return true;
        if (rShort && (bVacName === rShort || rShort.includes(bVacName) || bVacName.includes(rShort))) return true;
        if (targetRow.aliases && targetRow.aliases.some((a) => bVacName.includes(a))) return true;
      }
    }

    return false;
  };

  /**
   * Fetch brands specifically for the active vaccine using GET /brands/?vaccine=<id>
   * or fallback to autofill from the master schedule
   */
  const fetchBrandsForActiveVaccine = async (vInfo) => {
    setBrandsLoading(true);
    try {
      let apiBrands = [];
      const numericId = vInfo?.id && !isNaN(Number(vInfo.id)) ? Number(vInfo.id) : null;
      if (numericId) {
        try {
          const res = await axios.get(`/apiV1/vaccination/brands/?vaccine=${numericId}`);
          apiBrands = res.data?.data || [];
        } catch (e) {
          console.warn("Could not fetch brands with ?vaccine:", e);
        }
      }

      // If none found with ?vaccine in DB, query autofill using clean vaccine name
      const rawVacName = vInfo?.masterVaccine?.name || vInfo?.targetRow?.name || "";
      const cleanVacName = rawVacName.replace(/\s+vaccine\b/gi, "").trim();

      if (apiBrands.length === 0 && cleanVacName) {
        try {
          const autoRes = await axios.get(`/apiV1/vaccination/vaccines/autofill/?search=${encodeURIComponent(cleanVacName)}`);
          const autoData = autoRes.data?.data || autoRes.data || {};
          const brandsFromAuto = autoData.brands || [];
          if (Array.isArray(brandsFromAuto) && brandsFromAuto.length > 0) {
            apiBrands = brandsFromAuto.map((b) => {
              if (typeof b === "string") {
                return { id: b, name: b, brand_name: b };
              }
              return {
                id: b.id || b.name,
                name: b.name || b.brand_name || (typeof b === "string" ? b : ""),
                manufacturer_id: b.manufacturer_id || b.manufacturer?.id || null,
              };
            });
          }
        } catch (e) {
          console.warn("Autofill lookup error for brands:", e);
        }
      }

      // Never fall back to global brandsList (which injects Hepatitis B brands into other vaccines)
      setActiveVaccineBrands(apiBrands);
    } catch (error) {
      console.warn("Could not fetch brands for active vaccine:", error);
      setActiveVaccineBrands([]);
    } finally {
      setBrandsLoading(false);
    }
  };

  useEffect(() => {
    fetchVitals();
    fetchVaccinationData();
    fetchManufacturers();
    fetchBrands();
    fetchVaccines();
  }, [effectivePatientId]);

  // Filter brands list dynamically for the active vaccine dose. Strictly isolate to this vaccine.
  const availableBrandsForActiveDose = useMemo(() => {
    if (!activeDose?.dose) return [];
    const targetRow = vaccineData.find((v) => v.key === activeDose.vaccineKey);
    const vInfo = resolveActiveVaccine(targetRow, activeDose.dose);

    const filtered = brandsList.filter((b) => brandBelongsToVaccine(b, vInfo));
    // Strictly return only brands that belong to this vaccine; never bleed other vaccines' brands
    return filtered;
  }, [activeDose, brandsList, vaccineData, vaccinesList]);

  /** Apply Filter selection (client-side only - the full matrix is already loaded) */
  const handleApplyFilter = (value) => {
    setStatusFilter(value);
    setIsFilterOpen(false);
  };

  /** Update Doses Modal trigger */
  const openUpdateModal = (vaccineKey, ageColumn, dose) => {
    if (!dose) return;
    setActiveDose({ vaccineKey, ageColumn, dose });

    const targetRow = vaccineData.find((v) => v.key === vaccineKey);
    const rowName = targetRow?.name || "";
    const formattedLabel = rowName ? `${rowName} (${dose.label})` : `${dose.label} (${ageColumn})`;

    // Resolve active vaccine and fetch brands exclusively for it
    const vInfo = resolveActiveVaccine(targetRow, dose);
    fetchBrandsForActiveVaccine(vInfo);

    // Initial status: reflect current dose status directly
    const initialStatus = dose.status || "not_started";

    updateForm.setFieldsValue({
      product_name: rowName || targetRow?.name || dose.vaccineName || dose.label || "",
      dose_number: dose.label || dose.dose_name || (dose.sequence ? `Dose ${dose.sequence}` : "Dose 1"),
      schedule: ageColumn || "",
      vaccineLabel: formattedLabel,
      status: initialStatus,
      doseDate: dose.date ? dayjs(dose.date, ["DD MMM YYYY", "YYYY-MM-DD", "At birth, DD MMM YYYY"]) : (dose.dueDate ? dayjs(dose.dueDate) : dayjs()),
      brand: dose.brand_id ? (!isNaN(Number(dose.brand_id)) ? Number(dose.brand_id) : dose.brand_id) : undefined,
      manufacturer: dose.manufacturer_id ? (!isNaN(Number(dose.manufacturer_id)) ? Number(dose.manufacturer_id) : dose.manufacturer_id) : undefined,
      batch: dose.batch || "",
      route: dose.route || "IM",
      site: dose.site || "left_arm",
      notes: dose.notes || ""
    });

    setIsUpdateOpen(true);
  };

  /** Record vaccination submission (POST /update/ or PATCH /patient-vaccine/) */
  const handleUpdateVaccineSubmit = () => {
    updateForm
      .validateFields()
      .then(async (values) => {
        if (!activeDose) return;
        setUpdateLoading(true);
        try {
          const { dose, ageColumn, vaccineKey } = activeDose;
          const { status, doseDate, brand, batch, manufacturer, route, site, notes } = values;

          const administeredDay = doseDate ? dayjs(doseDate) : dayjs();
          const pool = activeVaccineBrands.length > 0
            ? activeVaccineBrands
            : (availableBrandsForActiveDose.length > 0 ? availableBrandsForActiveDose : brandsList);

          const patientVaccinePk = (dose?.patientVaccineId && !isNaN(Number(dose.patientVaccineId)) && Number(dose.patientVaccineId) < 1000000000)
            ? Number(dose.patientVaccineId)
            : null;

          // Resolve a valid integer database PK for the master dose (< 1,000,000,000)
          let resolvedDosePk = (dose?.doseId && !isNaN(Number(dose.doseId)) && Number(dose.doseId) < 1000000000)
            ? Number(dose.doseId)
            : (dose?.id && !isNaN(Number(dose.id)) && Number(dose.id) < 1000000000
              ? Number(dose.id)
              : null);

          if (!resolvedDosePk && masterDosesList.length > 0) {
            const targetRow = vaccineData.find((v) => v.key === vaccineKey);
            const vacId = dose?.vaccineId || targetRow?.vaccineId;
            const seq = Number(dose?.sequence || 1);
            const dLabel = String(dose?.label || dose?.dose_name || "").toLowerCase();
            const matchedDose = masterDosesList.find((md) => {
              const mdVacId = typeof md.vaccine === "object" && md.vaccine !== null ? md.vaccine.id : (md.vaccine ?? md.vaccine_id);
              const vacMatch = vacId && mdVacId && String(mdVacId) === String(vacId);
              const seqMatch = Number(md.sequence) === seq;
              const nameMatch = md.dose_name && dLabel.includes(String(md.dose_name).toLowerCase());
              return (vacMatch && (seqMatch || nameMatch)) || nameMatch;
            });
            if (matchedDose?.id && !isNaN(Number(matchedDose.id)) && Number(matchedDose.id) < 1000000000) {
              resolvedDosePk = Number(matchedDose.id);
            }
          }

          // Resolve brand (integer PK if from DB, or string name if from autofill)
          let resolvedBrandPk = null;
          let brandNameStr = "";

          if (brand !== undefined && brand !== null) {
            if (!isNaN(Number(brand)) && Number(brand) > 0) {
              resolvedBrandPk = Number(brand);
            } else if (typeof brand === "string" && brand.trim().length > 0) {
              brandNameStr = brand.trim();
            }
          } else if (dose.brand_id && !isNaN(Number(dose.brand_id))) {
            resolvedBrandPk = Number(dose.brand_id);
          }

          // If brand has no DB PK, check pool for matching name/id
          if (!resolvedBrandPk && pool.length > 0) {
            const matched = pool.find((b) => b.name === brand || b.id === brand || (typeof b === "string" && b === brand));
            if (matched) {
              if (matched.id && !isNaN(Number(matched.id))) {
                resolvedBrandPk = Number(matched.id);
              }
              if (matched.name) {
                brandNameStr = matched.name;
              } else if (typeof matched === "string") {
                brandNameStr = matched;
              }
            }
          }

          // Resolve manufacturer ID (integer PK)
          let resolvedMfrPk = (manufacturer && !isNaN(Number(manufacturer)))
            ? Number(manufacturer)
            : (dose.manufacturer_id && !isNaN(Number(dose.manufacturer_id)) ? Number(dose.manufacturer_id) : null);

          if (!resolvedMfrPk && resolvedBrandPk) {
            const matchedBrand = pool.find((b) => Number(b.id) === Number(resolvedBrandPk));
            if (matchedBrand) {
              const mId = matchedBrand.manufacturer_id || matchedBrand.manufacturer?.id || (typeof matchedBrand.manufacturer === "number" ? matchedBrand.manufacturer : null);
              if (mId && !isNaN(Number(mId))) resolvedMfrPk = Number(mId);
            }
          }

          if (status === "vaccinated") {
            // --- Client-side validation mirroring the backend rules ---
            const validation = validateVaccinationInput({
              administeredDay,
              dueDate: dose?.dueDate,
              batch: batch ? String(batch).trim() : "",
              brand,
              resolvedManufacturerId: resolvedMfrPk,
              resolvedBrandId: resolvedBrandPk,
              brandsList: pool,
            });
            if (!validation.valid) {
              message.error(validation.message);
              return;
            }

            const administeredDateStr = administeredDay.format("YYYY-MM-DD");
            const batchStr = String(batch || "BAT-001").trim();
            const routeStr = route || dose.route || "IM";
            const siteStr = site || dose.site || "left_arm";
            const notesStr = notes || dose.notes || "";

            try {
              let res;
              const hasExistingRecord = dose.completed || dose.status === "vaccinated" || (dose.record && Object.keys(dose.record).length > 0);

              if (patientVaccinePk && hasExistingRecord) {
                // Edit existing administered record via PATCH /apiV1/vaccination/patient-vaccine/<id>/
                const patchPayload = {
                  status: "vaccinated",
                  batch_number: batchStr,
                  route: routeStr,
                  site: siteStr,
                  administered_on: administeredDateStr,
                  notes: notesStr,
                };
                if (resolvedBrandPk) patchPayload.brand = resolvedBrandPk;
                if (resolvedMfrPk) patchPayload.manufacturer = resolvedMfrPk;

                res = await axios.patch(`/apiV1/vaccination/patient-vaccine/${patientVaccinePk}/`, patchPayload);
              } else if (patientVaccinePk) {
                // Scheduled patient vaccine (due or overdue) -> administer via POST /apiV1/vaccination/update/
                const postPayload = {
                  patient_vaccine: patientVaccinePk,
                  batch_number: batchStr,
                  route: routeStr,
                  site: siteStr,
                  administered_on: administeredDateStr,
                  notes: notesStr,
                };
                if (resolvedBrandPk) postPayload.brand = resolvedBrandPk;
                if (resolvedMfrPk) postPayload.manufacturer = resolvedMfrPk;

                try {
                  res = await axios.post(`/apiV1/vaccination/update/`, postPayload);
                } catch (updateErr) {
                  // If update API returns that it's already administered or expects PATCH, fallback to PATCH
                  console.warn("POST /update/ fallback to PATCH:", updateErr?.response?.data);
                  const patchPayload = {
                    status: "vaccinated",
                    batch_number: batchStr,
                    route: routeStr,
                    site: siteStr,
                    administered_on: administeredDateStr,
                    notes: notesStr,
                  };
                  if (resolvedBrandPk) patchPayload.brand = resolvedBrandPk;
                  if (resolvedMfrPk) patchPayload.manufacturer = resolvedMfrPk;
                  res = await axios.patch(`/apiV1/vaccination/patient-vaccine/${patientVaccinePk}/`, patchPayload);
                }
              } else {
                // Not Started dose (not in PatientVaccine yet)
                let updatedSuccessfully = false;

                // Step 1: If master dose PK exists, attempt direct POST /update/
                if (resolvedDosePk) {
                  try {
                    const postPayload = {
                      patient: Number(effectivePatientId),
                      dose: resolvedDosePk,
                      batch_number: batchStr,
                      route: routeStr,
                      site: siteStr,
                      administered_on: administeredDateStr,
                      notes: notesStr,
                    };
                    if (resolvedBrandPk) postPayload.brand = resolvedBrandPk;
                    if (resolvedMfrPk) postPayload.manufacturer = resolvedMfrPk;

                    res = await axios.post(`/apiV1/vaccination/update/`, postPayload);
                    updatedSuccessfully = true;
                  } catch (directErr) {
                    console.warn("Direct POST /update/ with dose failed, falling back to setup initialization:", directErr?.response?.data);
                  }
                }

                // Step 2: If dose has no DB PK or direct update failed, initialize via POST /apiV1/vaccination/setup/
                if (!updatedSuccessfully) {
                  const targetRow = vaccineData.find((v) => v.key === vaccineKey);
                  const vacId = dose?.vaccineId || targetRow?.vaccineId;
                  const seq = Number(dose?.sequence || 1);

                  const setupPayload = {
                    patient: Number(effectivePatientId),
                    vaccine: (vacId && !isNaN(Number(vacId)) && Number(vacId) < 1000000000)
                      ? { id: Number(vacId) }
                      : {
                        name: targetRow?.name || dose?.label || "Vaccine",
                        short_name: targetRow?.short_name || (targetRow?.name || "").substring(0, 8) || "VAC",
                        description: "Standard vaccination",
                        gender: "all",
                        is_mandatory: true
                      },
                    dose: {
                      dose_name: dose?.dose_name || dose?.label || `Dose ${seq}`,
                      sequence: seq,
                      age_value: dose?.age_value ?? 0,
                      age_type: dose?.age_type || "week"
                    },
                    route: routeStr,
                    site: siteStr,
                    notes: notesStr
                  };
                  if (resolvedMfrPk) setupPayload.manufacturer = { id: resolvedMfrPk };
                  if (resolvedBrandPk) setupPayload.brand = { id: resolvedBrandPk };
                  else if (brandNameStr) setupPayload.brand = { name: brandNameStr };

                  const setupRes = await axios.post(`/apiV1/vaccination/setup/`, setupPayload);
                  const createdPvId = setupRes.data?.data?.patient_vaccine?.id || setupRes.data?.patient_vaccine?.id || setupRes.data?.data?.patient_vaccine;

                  if (createdPvId && !isNaN(Number(createdPvId))) {
                    // Administer the newly created PatientVaccine instance
                    const postAdminPayload = {
                      patient_vaccine: Number(createdPvId),
                      batch_number: batchStr,
                      route: routeStr,
                      site: siteStr,
                      administered_on: administeredDateStr,
                      notes: notesStr,
                    };
                    if (resolvedBrandPk) postAdminPayload.brand = resolvedBrandPk;
                    if (resolvedMfrPk) postAdminPayload.manufacturer = resolvedMfrPk;

                    try {
                      res = await axios.post(`/apiV1/vaccination/update/`, postAdminPayload);
                    } catch (adminErr) {
                      const patchAdminPayload = {
                        status: "vaccinated",
                        batch_number: batchStr,
                        route: routeStr,
                        site: siteStr,
                        administered_on: administeredDateStr,
                        notes: notesStr,
                      };
                      if (resolvedBrandPk) patchAdminPayload.brand = resolvedBrandPk;
                      if (resolvedMfrPk) patchAdminPayload.manufacturer = resolvedMfrPk;
                      res = await axios.patch(`/apiV1/vaccination/patient-vaccine/${Number(createdPvId)}/`, patchAdminPayload);
                    }
                  } else {
                    res = setupRes;
                  }
                }
              }

              message.success(res?.data?.message || "Vaccination recorded successfully!");
              setIsUpdateOpen(false);
              setActiveDose(null);
              await fetchVaccinationData();
            } catch (err) {
              console.error("Backend update API error:", err);
              const errData = err?.response?.data;
              let errMsg = "Could not save the vaccination record. Please try again.";
              if (typeof errData === "object" && errData !== null) {
                if (errData.errors) {
                  const errKey = Object.keys(errData.errors)[0];
                  const errVal = errData.errors[errKey];
                  errMsg = `${errKey}: ${Array.isArray(errVal) ? errVal.join(", ") : errVal}`;
                } else if (errData.brand) {
                  errMsg = `Brand error: ${Array.isArray(errData.brand) ? errData.brand.join(", ") : errData.brand}`;
                } else if (errData.batch_number) {
                  errMsg = `Batch error: ${Array.isArray(errData.batch_number) ? errData.batch_number.join(", ") : errData.batch_number}`;
                } else if (errData.dose) {
                  errMsg = `Dose error: ${Array.isArray(errData.dose) ? errData.dose.join(", ") : errData.dose}`;
                } else if (errData.message) {
                  errMsg = errData.message;
                } else if (errData.detail) {
                  errMsg = errData.detail;
                }
              }
              message.error(errMsg);
            }
          } else {
            // Status is NOT vaccinated: "missed", "due", "overdue", "not_started"
            try {
              if (patientVaccinePk) {
                // Direct PATCH to update status on this specific PatientVaccine
                const patchPayload = {
                  status: status,
                  remarks: notes || dose.notes || `Marked as ${status}`
                };
                const res = await axios.patch(`/apiV1/vaccination/patient-vaccine/${patientVaccinePk}/`, patchPayload);
                message.success(res.data?.message || `Status updated to ${statusLabel(status)}.`);
              } else {
                // Not Started dose without PatientVaccine PK in DB yet -> initialize via /setup/ then patch status
                const targetRow = vaccineData.find((v) => v.key === vaccineKey);
                const vacId = dose?.vaccineId || targetRow?.vaccineId;
                const seq = Number(dose?.sequence || 1);

                const setupPayload = {
                  patient: Number(effectivePatientId),
                  vaccine: (vacId && !isNaN(Number(vacId)) && Number(vacId) < 1000000000)
                    ? { id: Number(vacId) }
                    : {
                      name: targetRow?.name || dose?.label || "Vaccine",
                      short_name: targetRow?.short_name || (targetRow?.name || "").substring(0, 8) || "VAC",
                      description: "Standard vaccination",
                      gender: "all",
                      is_mandatory: true
                    },
                  dose: {
                    dose_name: dose?.dose_name || dose?.label || `Dose ${seq}`,
                    sequence: seq,
                    age_value: dose?.age_value ?? 0,
                    age_type: dose?.age_type || "week"
                  },
                  route: dose.route || "IM",
                  site: dose.site || "left_arm",
                  notes: notes || `Marked as ${status}`
                };
                if (resolvedMfrPk) setupPayload.manufacturer = { id: resolvedMfrPk };
                if (resolvedBrandPk) setupPayload.brand = { id: resolvedBrandPk };
                else if (brandNameStr) setupPayload.brand = { name: brandNameStr };

                const setupRes = await axios.post(`/apiV1/vaccination/setup/`, setupPayload);
                const createdPvId = setupRes.data?.data?.patient_vaccine?.id || setupRes.data?.patient_vaccine?.id || setupRes.data?.data?.patient_vaccine;

                if (createdPvId && !isNaN(Number(createdPvId))) {
                  await axios.patch(`/apiV1/vaccination/patient-vaccine/${Number(createdPvId)}/`, {
                    status: status,
                    remarks: notes || `Marked as ${status}`,
                  });
                }
                message.success(`Status updated to ${statusLabel(status)}.`);
              }

              setIsUpdateOpen(false);
              setActiveDose(null);
              await fetchVaccinationData();
            } catch (err) {
              console.error(`Backend status update error (${status}):`, err);
              const errData = err?.response?.data;
              let errMsg = `Could not update status to ${statusLabel(status)}.`;
              if (typeof errData === "object" && errData !== null) {
                if (errData.errors) {
                  const errKey = Object.keys(errData.errors)[0];
                  const errVal = errData.errors[errKey];
                  errMsg = `${errKey}: ${Array.isArray(errVal) ? errVal.join(", ") : errVal}`;
                } else if (errData.dose) {
                  errMsg = `Dose error: ${Array.isArray(errData.dose) ? errData.dose.join(", ") : errData.dose}`;
                } else if (errData.message) {
                  errMsg = errData.message;
                } else if (errData.detail) {
                  errMsg = errData.detail;
                }
              }
              message.error(errMsg);
            }
          }
        } finally {
          setUpdateLoading(false);
        }
      })
      .catch((err) => {
        console.warn("Validation error:", err);
      });
  };

  const handleAddVaccinationSuccess = async (newVaccineItem) => {
    if (newVaccineItem && newVaccineItem.name) {
      const milestone = newVaccineItem.schedule || "At Birth";
      const doseId = (newVaccineItem.backendData?.data?.dose?.id && Number(newVaccineItem.backendData?.data?.dose?.id) < 1000000000)
        ? Number(newVaccineItem.backendData?.data?.dose?.id)
        : null;
      const vaccineId = (newVaccineItem.backendData?.data?.vaccine?.id && Number(newVaccineItem.backendData?.data?.vaccine?.id) < 1000000000)
        ? Number(newVaccineItem.backendData?.data?.vaccine?.id)
        : null;

      // 1. Ensure milestone column is in the table (sorted chronologically)
      setAgeColumns((prev) => {
        if (!prev.includes(milestone)) {
          return sortMilestones([...prev, milestone]);
        }
        return prev;
      });

      const newDoseObj = {
        id: doseId,
        doseId: doseId,
        patientVaccineId: newVaccineItem.backendData?.data?.patient_vaccine?.id || null,
        label: `${newVaccineItem.name} Dose ${newVaccineItem.doseNumber || 1}`,
        // Newly added doses are not yet administered - leave the date empty
        // rather than showing today's date on a "not_started" cell.
        date: "",
        completed: false,
        status: "not_started",
        brand: newVaccineItem.brand || "",
        brand_id: newVaccineItem.backendData?.data?.brand?.id || null,
        manufacturer: newVaccineItem.manufacturer || "",
        manufacturer_id: newVaccineItem.backendData?.data?.manufacturer?.id || null,
        route: newVaccineItem.route && newVaccineItem.route !== "Oral" ? newVaccineItem.route : "IM",
        site: "left_arm",
        notes: newVaccineItem.notes || "",
        vaccineId: vaccineId,
      };

      // 2. Immediately inject new vaccine row into UI state
      setVaccineData((prev) => {
        const existingIdx = prev.findIndex(
          (v) => (v.name || '').toLowerCase() === (newVaccineItem.name || '').toLowerCase()
        );
        if (existingIdx >= 0) {
          const updated = [...prev];
          updated[existingIdx] = {
            ...updated[existingIdx],
            totalDoses: (updated[existingIdx].totalDoses || 1) + 1,
            doses: {
              ...updated[existingIdx].doses,
              [milestone]: newDoseObj,
            },
          };
          return updated;
        } else {
          return [
            ...prev,
            {
              key: String(vaccineId || newVaccineItem.name || `new_vac_${prev.length}`),
              vaccineId: vaccineId,
              name: newVaccineItem.name,
              short_name: (newVaccineItem.name || '').substring(0, 8),
              totalDoses: 1,
              doses: {
                [milestone]: newDoseObj,
              },
            },
          ];
        }
      });

      // 3. Re-fetch from backend to merge live patient schedule
      try {
        await fetchVaccinationData();
      } catch (err) {
        console.warn("Re-fetch schedule notice:", err);
      }
    }
  };



  /** Flatten administered list for PDF layouts */
  const getAdministeredDosesList = () => {
    const list = [];
    vaccineData.forEach((row) => {
      Object.values(row.doses).forEach((dose) => {
        if (dose.completed) {
          list.push({
            vaccineName: row.name,
            doseName: dose.label,
            brand: dose.brand || "-",
            manufacturer: dose.manufacturer || "-",
            batch: dose.batch || "-",
            administeredOn: dose.date || "-",
            route: dose.route || "-",
            site: dose.site || "-",
            notes: dose.notes || "-"
          });
        }
      });
    });
    return list;
  };

  /** PDF download */
  const handleDownload = async () => {
    if (!printRef.current) return;
    setDownloading(true);
    try {
      const fileName = `${patientdata?.first_name || "patient"}-vaccination-certificate.pdf`;
      await html2pdf()
        .set({
          margin: 10,
          filename: fileName,
          image: { type: "jpeg", quality: 0.98 },
          html2canvas: { scale: 2, useCORS: true },
          jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
        })
        .from(printRef.current)
        .save();
      message.success("Vaccination certificate downloaded");
    } catch (error) {
      console.error(error);
      message.error("Could not generate the PDF certificate");
    } finally {
      setDownloading(false);
    }
  };

  /** PDF Print & Preview */
  const openPrintPreview = () => {
    setIsPreviewOpen(true);
  };

  const closePrintPreview = () => {
    setIsPreviewOpen(false);
  };



  const handleVaccinationSubmit = (print = false, addTranslation = false, lang = "en") => {
    message.success("Prescription / Vaccination record submitted successfully.");
    setIsPreviewOpen(false);
  };

  /** Compute next pending upcoming vaccine from schedule */
  const getNextUpcomingDoseInfo = () => {
    for (const milestone of ageColumns) {
      for (const row of vaccineData) {
        const dose = row.doses[milestone];
        if (dose && !dose.completed && dose.status !== "missed") {
          const dueDateFormatted = dose.dueDate
            ? dayjs(dose.dueDate).format("DD/MM/YYYY")
            : (dose.date ? dayjs(dose.date).format("DD/MM/YYYY") : milestone);
          return {
            nextVaccine: `${row.name} (${dose.label})`,
            dueDate: dueDateFormatted,
            nextVisit: dueDateFormatted,
          };
        }
      }
    }
    return {
      nextVaccine: "All scheduled vaccines complete",
      dueDate: "—",
      nextVisit: "As advised",
    };
  };

  const handleVaccinationSubmitAndPrint = async (lang = "en") => {
    setDownloading(true);
    try {
      const upcomingDose = getNextUpcomingDoseInfo();
      const branchDoctors = selectedBranchDetails?.doctors || selectedBranchDetails?.associated_doctors || null;

      printPrescription({
        appointment_number: patientdata?.appointment_number,
        patient: {
          first_name: patientdata?.first_name || "",
          last_name: patientdata?.last_name || "",
          gender: patientdata?.gender || "",
          age: patientdata?.age || "",
          id: effectivePatientId || undefined,
          contact: patientdata?.contact,
          address: patientdata?.address,
          blood_group: patientdata?.blood_group,
          uhid: patientdata?.uhid,
          prefix: patientdata?.prefix,
        },
        prescriptionDetails: {
          prescription: administeredDoses.map((d) => ({
            drug_name: d.vaccineName,
            durationNumber: d.doseName,
            durationUnit: `(${d.doseName})`,
            Intake: d.site || "Left Arm",
            frequency: d.batch || "-",
            site: d.site || "Left Arm",
            batch: d.batch || "-",
            doseName: d.doseName,
            vaccineName: d.vaccineName,
          })),
          vital_sign: {
            temperature: patientdata?.temperature || "",
            height: patientdata?.height || "",
            weight: patientdata?.weight || "",
            pulse: patientdata?.pulse || "",
            high_bp: patientdata?.high_bp || "",
            low_bp: patientdata?.low_bp || "",
            spo2: patientdata?.spo2 || "",
            blood_group: patientdata?.blood_group || "",
          },
          revisit: upcomingDose.nextVisit,
          isVaccination: true,
          format: "figma",
          reasonForVisit: "Scheduled vaccination",
          diagnosis: "Routine Immunization & Growth Check",
          summary: "Vaccines administered as per National Immunization Schedule.",
          nextVaccine: upcomingDose.nextVaccine,
          dueDate: upcomingDose.dueDate,
          nextVisit: upcomingDose.nextVisit,
          doctorsList: branchDoctors,
        },
        date: dayjs().format("DD/MM/YYYY"),
        selectedDoctorDetails: selectedDoctorDetails || {
          first_name: doctorName ? doctorName.replace(/^Dr\.?\s*/i, "").split(" ")[0] : "",
          last_name: doctorName ? doctorName.replace(/^Dr\.?\s*/i, "").split(" ").slice(1).join(" ") : "",
          name: doctorName || "Dr. Yash Chopra",
        },
        selectedBranchDetails: selectedBranchDetails || {},
        settings: settings || {},
      });
      message.success("Prescription / Vaccination certificate sent to print!");
      setIsPreviewOpen(false);
    } catch (err) {
      console.error(err);
      window.print();
    } finally {
      setDownloading(false);
    }
  };

  const handlePrintNow = async () => {
    if (!printRef.current) return;
    setDownloading(true);
    try {
      const fileName = `${patientdata?.first_name || "patient"}-vaccination-prescription.pdf`;
      await html2pdf()
        .set({
          margin: 8,
          filename: fileName,
          image: { type: "jpeg", quality: 0.98 },
          html2canvas: { scale: 2, useCORS: true },
          jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
        })
        .from(printRef.current)
        .save();
      message.success("Prescription / Vaccination certificate downloaded successfully!");
    } catch (error) {
      console.error(error);
      window.print();
    } finally {
      setDownloading(false);
    }
  };

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  // Build Columns matching Figma Layout
  const columns = [
    {
      title: "Dosage Names",
      dataIndex: "name",
      key: "name",
      fixed: "left",
      width: 170,
      align: "center",
      onCell: () => ({
        style: {
          background: "#E0EEFE",
          borderRight: "1px solid #C7DDFD",
          borderBottom: "1px solid #E2E8F0",
          padding: 0,
          cursor: "default",
          textAlign: "center",
          verticalAlign: "middle",
        }
      }),
      render: (name, record) => {
        const doneCount = Object.values(record.doses).filter((d) => d.completed).length;
        return (
          <div
            style={{
              padding: "16px 14px",
              background: "#E0EEFE",
              minHeight: 64,
              width: "100%",
              height: "100%",
              boxSizing: "border-box",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              textAlign: "center",
            }}
          >
            <span
              style={{
                color: "#003893",
                fontSize: "14px",
                fontWeight: 700,
                fontFamily: "Roboto, sans-serif",
                textAlign: "center",
                display: "block",
                width: "100%",
                lineHeight: 1.3,
              }}
            >
              {name}
            </span>
            <DoseDots
              total={record.totalDoses || 4}
              done={doneCount}
            />
          </div>
        );
      },
    },
    ...ageColumns.map((age) => ({
      title: age,
      dataIndex: age,
      key: age,
      width: 155,
      onCell: (record) => {
        const dose = record.doses[age];
        const isClickable = !!dose && !(statusFilter !== "all" && dose.status !== statusFilter);
        let cellBg = "#F4F5F6";
        if (dose && (statusFilter === "all" || dose.status === statusFilter)) {
          if (dose.status === "vaccinated") cellBg = "#C8F7DC";
          else if (dose.status === "due") cellBg = "#FFE7CF";
          else if (dose.status === "overdue") cellBg = "#FFD9D9";
          else if (dose.status === "missed") cellBg = "#F1F5F9";
          else cellBg = "#FFFFFF";
        }

        return {
          style: {
            background: cellBg,
            padding: 0,
            cursor: isClickable ? "pointer" : "default",
            borderRight: "1px solid #E2E8F0",
            borderBottom: "1px solid #E2E8F0",
            height: "100%",
            verticalAlign: "top",
            overflow: "visible",
          },
          onClick: isClickable ? () => openUpdateModal(record.key, age, dose) : undefined
        };
      },
      render: (_, record) => {
        const dose = record.doses[age];
        if (!dose || (statusFilter !== "all" && dose.status !== statusFilter)) {
          return <div style={{ minHeight: 64, height: "100%", width: "100%", background: "#F4F5F6" }} />;
        }
        return <DoseCell dose={dose} />;
      },
    })),
  ];

  // Popover filter list content UI matching Figma designs
  const filterContent = (
    <div style={{ width: 260, padding: "4px 0" }}>
      <Text type="secondary" style={{ display: "block", marginBottom: 12, fontSize: 12 }}>
        View the chart as per the selection
      </Text>
      <Radio.Group
        value={statusFilter}
        onChange={(e) => handleApplyFilter(e.target.value)}
        style={{ width: "100%" }}
      >
        {[
          { value: "all", label: "All", bg: "#DBEAFE", text: "#1D4ED8" },
          {
            value: "vaccinated",
            label: "Vaccinated",
            bg: "#C8F7DC",
            text: "#065F46",
          },
          {
            value: "due",
            label: "Due for next dose",
            bg: "#FFE7CF",
            text: "#C2650A",
          },
          {
            value: "overdue",
            label: "Overdue",
            bg: "#FFD9D9",
            text: "#C22B2B",
          },
          {
            value: "not_started",
            label: "Not started",
            bg: "#EFF6FF",
            text: "#1D4ED8",
          },
          {
            value: "missed",
            label: "Missed",
            bg: "#F1F5F9",
            text: "#475569",
          },
        ].map((opt) => (
          <div
            key={opt.value}
            style={{
              background: opt.bg,
              borderRadius: 8,
              padding: "8px 12px",
              marginBottom: 8,
              cursor: "pointer",
              border: statusFilter === opt.value ? `1px solid ${opt.text}` : "1px solid transparent"
            }}
            onClick={() => handleApplyFilter(opt.value)}
          >
            <Radio value={opt.value}>
              <Text strong style={{ color: opt.text, fontSize: 13 }}>
                {opt.label}
              </Text>
            </Radio>
          </div>
        ))}
      </Radio.Group>
    </div>
  );

  const administeredDoses = getAdministeredDosesList();

  if (isPreviewOpen) {
    const doctorObj = selectedDoctorDetails || {
      first_name: doctorName ? doctorName.replace(/^Dr\.?\s*/i, "").split(" ")[0] : "",
      last_name: doctorName ? doctorName.replace(/^Dr\.?\s*/i, "").split(" ").slice(1).join(" ") : "",
      name: doctorName || "Dr. Yash Chopra",
    };
    const upcomingDose = getNextUpcomingDoseInfo();
    const branchDoctors = selectedBranchDetails?.doctors || selectedBranchDetails?.associated_doctors || null;

    return (
      <div style={{ height: "100vh", overflow: "hidden", display: "flex", flexDirection: "column" }}>
        <PrescriptionViewStep
          appointment_number={patientdata?.appointment_number}
          patient={{
            first_name: patientdata?.first_name || "",
            last_name: patientdata?.last_name || "",
            middle_name: patientdata?.middle_name || "",
            gender: patientdata?.gender || "",
            age: patientdata?.age || "",
            id: effectivePatientId || undefined,
            contact: patientdata?.contact || "",
            address: patientdata?.address || "",
            blood_group: patientdata?.blood_group || "",
          }}
          doctor={doctorObj}
          vitalSigns={{
            temperature: patientdata?.temperature || "",
            height: patientdata?.height || "",
            height_unit: patientdata?.height_unit || "cm",
            weight: patientdata?.weight || "",
            weight_unit: patientdata?.weight_unit || "kg",
            pulse: patientdata?.pulse || "",
            respiratory_rate: patientdata?.respiratory_rate || "",
            high_bp: patientdata?.high_bp || "",
            low_bp: patientdata?.low_bp || "",
            spo2: patientdata?.spo2 || "",
            blood_group: patientdata?.blood_group || "",
            head_circumference: "",
            lmp: "",
            edo: "",
          }}
          prescription={
            administeredDoses.length > 0
              ? administeredDoses.map((d) => ({
                drug_name: d.vaccineName,
                durationNumber: d.doseName,
                durationUnit: `(${d.doseName})`,
                Intake: d.site || "Left Arm",
                frequency: d.batch || "-",
                site: d.site || "Left Arm",
                batch: d.batch || "-",
                doseName: d.doseName,
                vaccineName: d.vaccineName,
              }))
              : []
          }
          clinicDetails={selectedBranchDetails || {}}
          instruction={[]}
          tests={[]}
          observations={[]}
          findings={[]}
          symptoms={[]}
          medicalHistory={[]}
          revisit={upcomingDose.nextVisit}
          advice={[]}
          date={dayjs().format("DD/MM/YYYY")}
          editAgain={closePrintPreview}
          hideSaveTemplate={true}
          handlePrintAndSave={handleVaccinationSubmitAndPrint}
          onSubmit={handleVaccinationSubmit}
          settings={settings}
          submitLoading={downloading}
          referredDoctor={referredDoctor}
          setReferredDoctor={setReferredDoctor}
          isVaccination={true}
          format="figma"
          reasonForVisit="Scheduled vaccination"
          diagnosis={["Routine Immunization & Growth Check"]}
          summary="Vaccines administered as per National Immunization Schedule."
          nextVaccine={upcomingDose.nextVaccine}
          dueDate={upcomingDose.dueDate}
          nextVisit={upcomingDose.nextVisit}
          doctorsList={branchDoctors}
        />
      </div>
    );
  }

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: "#0052CC",
          borderRadius: 8,
        },
      }}
    >
      <div style={{ padding: 24, background: "#F1F5F9", minHeight: "100vh" }}>
        <PatientInfoHeader
          patientName={`${patientdata?.first_name ?? "Navinkumar"} ${patientdata?.last_name ?? "waghmare"}`.trim()}
          gender={patientdata.gender || "Male"}
          age={`${patientdata.age ? Math.trunc(patientdata.age) : 22} yrs`}
          doctorName={doctorName}
          onPrintPreview={openPrintPreview}
          onAddVaccination={() => setOpen(true)}
          filterContent={filterContent}
          isFilterOpen={isFilterOpen}
          setIsFilterOpen={setIsFilterOpen}
          onExit={handleExit}
        />

        {/* Matrix Card Container */}
        <div
          style={{
            background: "#F4F5F6",
            borderRadius: 16,
            padding: 0,
            boxShadow: "0 2px 10px rgba(0,0,0,0.04)",
            overflow: "hidden"
          }}
        >
          {chartLoading ? (
            <div style={{ padding: 100, textAlign: "center" }}><Spin tip="Loading Vaccination Chart..." size="large" /></div>
          ) : vaccineData.length === 0 ? (
            <div style={{ padding: 60, textAlign: "center" }}>
              <Empty
                description={
                  chartError || "No vaccination data available for this patient yet."
                }
              />
            </div>
          ) : (
            <Table
              className="vaccination-matrix-table"
              columns={columns}
              dataSource={vaccineData}
              pagination={false}
              bordered
              scroll={{ x: 1000, y: "calc(100vh - 280px)" }}
              rowKey="key"
              components={{
                header: {
                  cell: (props) => (
                    <th
                      {...props}
                      style={{
                        ...props.style,
                        background: "#D8E9FE",
                        color: "#003893",
                        fontWeight: 700,
                        fontSize: "14px",
                        textAlign: "center",
                        borderRight: "1px solid #C7DDFD",
                        borderBottom: "1px solid #C7DDFD",
                        padding: "14px 16px"
                      }}
                    />
                  ),
                },
              }}
            />
          )}
        </div>
      </div>

      {/* Global CSS Overrides: Full Solid Cell Fill, Zero Margin Gap, No Row Hover Effect, Sticky Dosage Names Column */}
      <style>{`
        /* Matrix Table container & base background: always #F4F5F6 so NO white ever leaks */
        .vaccination-matrix-table,
        .vaccination-matrix-table .ant-table,
        .vaccination-matrix-table .ant-table-container,
        .vaccination-matrix-table .ant-table-content,
        .vaccination-matrix-table .ant-table-tbody,
        .vaccination-matrix-table .ant-table-tbody > tr {
          background: #F4F5F6 !important;
          background-color: #F4F5F6 !important;
        }

        /* Completely suppress any row-hover highlight from Ant Design */
        .vaccination-matrix-table .ant-table-tbody > tr:hover,
        .vaccination-matrix-table .ant-table-tbody > tr.ant-table-row:hover,
        .vaccination-matrix-table .ant-table-tbody > tr:hover > td,
        .vaccination-matrix-table .ant-table-tbody > tr.ant-table-row:hover > td,
        .vaccination-matrix-table .ant-table-tbody > tr > td.ant-table-cell-row-hover,
        .vaccination-matrix-table .ant-table-cell-row-hover {
          background: transparent !important;
          background-color: transparent !important;
          box-shadow: none !important;
        }

        .vaccination-matrix-table .ant-table-tbody > tr > td {
          padding: 0 !important;
          transition: none !important;
          border-bottom: 1px solid #E2E8F0 !important;
          border-right: 1px solid #E2E8F0 !important;
          height: 1px !important;
          overflow: visible !important;
        }

        /* Dosage Names sticky left column: always solid #E0EEFE */
        .vaccination-matrix-table .ant-table-cell-fix-left,
        .vaccination-matrix-table .ant-table-cell-fix-left-last,
        .vaccination-matrix-table .ant-table-tbody > tr > td:first-child,
        .vaccination-matrix-table .ant-table-tbody > tr:hover > td:first-child,
        .vaccination-matrix-table .ant-table-tbody > tr:hover > td.ant-table-cell-fix-left,
        .vaccination-matrix-table .ant-table-tbody > tr > td:first-child.ant-table-cell-row-hover {
          position: sticky !important;
          left: 0 !important;
          z-index: 3 !important;
          background-color: #E0EEFE !important;
          background: #E0EEFE !important;
          border-right: 1px solid #C7DDFD !important;
          border-bottom: 1px solid #E2E8F0 !important;
          padding: 0 !important;
          cursor: default !important;
          text-align: center !important;
          vertical-align: middle !important;
        }

        /* Header sticky left cell */
        .vaccination-matrix-table .ant-table-thead > tr > th:first-child,
        .vaccination-matrix-table .ant-table-thead > tr > th.ant-table-cell-fix-left,
        .vaccination-matrix-table .ant-table-thead > tr > th.ant-table-cell-fix-left-last {
          position: sticky !important;
          left: 0 !important;
          z-index: 4 !important;
          background-color: #D8E9FE !important;
          text-align: center !important;
          border-right: 1px solid #C7DDFD !important;
          border-bottom: 1px solid #C7DDFD !important;
        }
        .vaccination-matrix-table .ant-table-tbody > tr > td {
          padding: 0 !important;
        }
        .vaccination-matrix-table .ant-table-bordered .ant-table-container {
          border: 1px solid #E2E8F0 !important;
        }
        .prescription-figma-submit-print:hover,
        .prescription-figma-submit-print:focus {
          background: linear-gradient(202.72deg, #005BB0 14.76%, #003F7A 103.57%, #005BB0 192.39%) !important;
          color: #ffffff !important;
        }

        .custom-vaccine-input .ant-select-selector,
        .custom-vaccine-input.ant-input {
          border-radius: 8px !important;
          border-color: #CBD5E1 !important;
          height: 40px !important;
          display: flex !important;
          align-items: center !important;
          font-size: 13.5px !important;
        }
        .custom-vaccine-input .ant-select-selector:hover,
        .custom-vaccine-input.ant-input:hover {
          border-color: #94A3B8 !important;
        }
        .custom-vaccine-input.ant-select-focused .ant-select-selector,
        .custom-vaccine-input.ant-input:focus {
          border-color: #3B82F6 !important;
          box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.15) !important;
        }
        .custom-vaccine-input .ant-select-selection-placeholder {
          color: #94A3B8 !important;
          font-size: 13px !important;
        }
      `}</style>

      {/* ---- Add Vaccination Modal Drawer ---- */}
      <AddVaccinationform setOpen={setOpen} open={open} patientId={effectivePatientId} onSaveSuccess={handleAddVaccinationSuccess} />


      {/* ---- Update Vaccination Drawer (Matching Add Vaccination Drawer Design) ---- */}
      <Drawer
        placement="right"
        open={isUpdateOpen}
        onClose={() => {
          setIsUpdateOpen(false);
          setActiveDose(null);
        }}
        width={460}
        closable={false}
        destroyOnClose
        styles={{
          body: {
            padding: 0,
            backgroundColor: "#FFFFFF",
            display: "flex",
            flexDirection: "column",
            height: "100%",
          },
        }}
      >
        <div
          style={{
            padding: "24px 28px",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            boxSizing: "border-box",
            overflowY: "auto",
          }}
        >
          {/* Header with Circular Close Icon and Title */}
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <button
              type="button"
              onClick={() => {
                setIsUpdateOpen(false);
                setActiveDose(null);
              }}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 34,
                height: 34,
                borderRadius: "50%",
                border: "1px solid #CBD5E1",
                background: "#FFFFFF",
                cursor: "pointer",
                boxShadow: "0 1px 2px rgba(0,0,0,0.05)",
                padding: 0,
                transition: "all 0.2s ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = "#94A3B8";
                e.currentTarget.style.backgroundColor = "#F8FAFC";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "#CBD5E1";
                e.currentTarget.style.backgroundColor = "#FFFFFF";
              }}
            >
              <CloseOutlined style={{ fontSize: 13, color: "#0F172A" }} />
            </button>
            <span
              style={{
                fontSize: 18,
                fontWeight: 700,
                color: "#0F172A",
                fontFamily: "Inter, system-ui, -apple-system, sans-serif",
                letterSpacing: "-0.2px",
              }}
            >
              Update Vaccination
            </span>
          </div>

          {/* Subtle Horizontal Divider */}
          <div style={{ height: 1, backgroundColor: "#E2E8F0", marginTop: 16, marginBottom: 16 }} />

          {/* Form Fields matching Add Vaccination styling & backend update requirements */}
          <Form
            name="updateVaccinationDrawerForm"
            form={updateForm}
            onFinish={handleUpdateVaccineSubmit}
            layout="vertical"
            requiredMark={false}
            style={{ width: "100%", flex: 1, display: "flex", flexDirection: "column" }}
          >
            {/* 1. Vaccine Name */}
            <Form.Item
              name="product_name"
              label={
                <span style={{ fontSize: 13, fontWeight: 600, color: "#0F172A" }}>
                  Vaccine Name <span style={{ color: "#EF4444" }}>*</span>
                </span>
              }
              rules={[{ required: true, message: "Please enter vaccine name" }]}
              style={{ marginBottom: 16 }}
            >
              <Input
                disabled
                className="custom-vaccine-input"
                style={{
                  height: 40,
                  borderRadius: 8,
                  backgroundColor: "#F8FAFC",
                  color: "#1E293B",
                  fontWeight: 600,
                  fontSize: 13.5,
                  borderColor: "#CBD5E1",
                }}
              />
            </Form.Item>

            {/* 2. Dose Number & Schedule (2 Columns) */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
              <Form.Item
                name="dose_number"
                label={
                  <span style={{ fontSize: 13, fontWeight: 600, color: "#0F172A" }}>
                    Dose Number
                  </span>
                }
                style={{ marginBottom: 0 }}
              >
                <Input
                  disabled
                  className="custom-vaccine-input"
                  style={{
                    height: 40,
                    borderRadius: 8,
                    backgroundColor: "#F8FAFC",
                    color: "#334155",
                    fontSize: 13.5,
                    borderColor: "#CBD5E1",
                  }}
                />
              </Form.Item>

              <Form.Item
                name="schedule"
                label={
                  <span style={{ fontSize: 13, fontWeight: 600, color: "#0F172A" }}>
                    Schedule (Age)
                  </span>
                }
                style={{ marginBottom: 0 }}
              >
                <Input
                  disabled
                  className="custom-vaccine-input"
                  style={{
                    height: 40,
                    borderRadius: 8,
                    backgroundColor: "#F8FAFC",
                    color: "#334155",
                    fontSize: 13.5,
                    borderColor: "#CBD5E1",
                  }}
                />
              </Form.Item>
            </div>

            {/* 3. Status & Administration Date (2 Columns) */}
            <div style={{ display: "grid", gridTemplateColumns: "1.1fr 1fr", gap: 12, marginBottom: 16 }}>
              <Form.Item
                name="status"
                label={
                  <span style={{ fontSize: 13, fontWeight: 600, color: "#0F172A" }}>
                    Status <span style={{ color: "#EF4444" }}>*</span>
                  </span>
                }
                rules={[{ required: true, message: "Please select status" }]}
                style={{ marginBottom: 0 }}
              >
                <Select
                  placeholder="Select status"
                  style={{ height: 40, width: "100%" }}
                  className="custom-vaccine-input"
                  options={[
                    {
                      value: "vaccinated",
                      label: <span style={{ color: "#065F46", fontWeight: 600 }}>Vaccinated</span>,
                    },
                    {
                      value: "due",
                      label: <span style={{ color: "#C2650A", fontWeight: 600 }}>Due</span>,
                    },
                    {
                      value: "overdue",
                      label: <span style={{ color: "#C22B2B", fontWeight: 600 }}>Overdue</span>,
                    },
                    {
                      value: "missed",
                      label: <span style={{ color: "#475569", fontWeight: 600 }}>Missed</span>,
                    },
                    {
                      value: "not_started",
                      label: <span style={{ color: "#1D4ED8", fontWeight: 600 }}>Not started</span>,
                    },
                  ]}
                />
              </Form.Item>

              <Form.Item
                name="doseDate"
                label={
                  <span style={{ fontSize: 13, fontWeight: 600, color: "#0F172A" }}>
                    Date <span style={{ color: "#EF4444" }}>*</span>
                  </span>
                }
                rules={[{ required: true, message: "Please pick date" }]}
                style={{ marginBottom: 0 }}
              >
                <DatePicker
                  placeholder="Select Date"
                  format="DD MMM YYYY"
                  style={{ height: 40, width: "100%", borderRadius: 8 }}
                />
              </Form.Item>
            </div>

            {/* 4. Vaccine Brand (Strictly Isolated to Active Vaccine) */}
            <Form.Item
              name="brand"
              label={
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%" }}>
                  <span style={{ fontSize: 13, fontWeight: 600, color: "#0F172A" }}>
                    Vaccine Brand
                  </span>
                  {brandsLoading && (
                    <span style={{ fontSize: 11, color: "#0052CC", display: "inline-flex", alignItems: "center", gap: 4 }}>
                      <Spin size="small" /> Fetching brands...
                    </span>
                  )}
                </div>
              }
              style={{ marginBottom: 16 }}
            >
              {(() => {
                const brandOptions = activeVaccineBrands.length > 0
                  ? activeVaccineBrands
                  : availableBrandsForActiveDose;
                return (
                  <Select
                    placeholder={brandOptions.length > 0 ? "Select brand..." : "No registered brand (optional)"}
                    style={{ height: 40, width: "100%" }}
                    allowClear
                    showSearch
                    optionFilterProp="label"
                    className="custom-vaccine-input"
                    options={brandOptions.map((b) => {
                      const bVal = b.id !== undefined && b.id !== null ? (!isNaN(Number(b.id)) ? Number(b.id) : b.id) : (b.name || b);
                      const bLabel = b.name || (typeof b === "string" ? b : (b.id ? `Brand #${b.id}` : "Brand"));
                      return {
                        value: bVal,
                        label: bLabel,
                      };
                    })}
                    onChange={(value) => {
                      if (value) {
                        const matched = brandOptions.find((b) => Number(b.id) === Number(value) || b.id === value || b.name === value || b === value);
                        if (matched) {
                          const mfrVal = matched.manufacturer_id || matched.manufacturer?.id || (typeof matched.manufacturer === "number" ? matched.manufacturer : null);
                          if (mfrVal) {
                            updateForm.setFieldsValue({ manufacturer: mfrVal });
                          }
                        }
                      }
                    }}
                  />
                );
              })()}
            </Form.Item>

            {/* 5. Manufacturer */}
            <Form.Item
              name="manufacturer"
              label={
                <span style={{ fontSize: 13, fontWeight: 600, color: "#0F172A" }}>
                  Manufacturer
                </span>
              }
              style={{ marginBottom: 16 }}
            >
              <Select
                placeholder="Select manufacturer..."
                style={{ height: 40, width: "100%" }}
                allowClear
                showSearch
                optionFilterProp="label"
                className="custom-vaccine-input"
                options={manufacturersList.map((m) => ({
                  value: !isNaN(Number(m.id)) ? Number(m.id) : m.id,
                  label: m.name || m.m_name || `Mfr #${m.id}`,
                }))}
              />
            </Form.Item>

            {/* 6. Batch Number */}
            <Form.Item
              name="batch"
              label={
                <span style={{ fontSize: 13, fontWeight: 600, color: "#0F172A" }}>
                  Batch Number
                </span>
              }
              style={{ marginBottom: 16 }}
              rules={[
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    if (getFieldValue("status") === "vaccinated") {
                      if (!value || !String(value).trim()) {
                        return Promise.reject(new Error("Batch number is required for vaccinated status"));
                      }
                      if (String(value).trim().length < 4) {
                        return Promise.reject(new Error("Batch must be at least 4 characters"));
                      }
                    }
                    return Promise.resolve();
                  },
                }),
              ]}
            >
              <Input
                placeholder="Enter batch number (e.g. BAT-2024-01)..."
                style={{ height: 40, borderRadius: 8, fontSize: 13.5 }}
                className="custom-vaccine-input"
              />
            </Form.Item>

            {/* 7. Route & Site (2 Columns) */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
              <Form.Item
                name="route"
                label={
                  <span style={{ fontSize: 13, fontWeight: 600, color: "#0F172A" }}>
                    Route
                  </span>
                }
                style={{ marginBottom: 0 }}
              >
                <Select
                  placeholder="Select route..."
                  style={{ height: 40, width: "100%" }}
                  className="custom-vaccine-input"
                  options={[
                    { value: "IM", label: "IM (Intramuscular)" },
                    { value: "ORAL", label: "Oral" },
                    { value: "SC", label: "SC (Subcutaneous)" },
                    { value: "ID", label: "ID (Intradermal)" },
                    { value: "IV", label: "IV (Intravenous)" },
                  ]}
                />
              </Form.Item>

              <Form.Item
                name="site"
                label={
                  <span style={{ fontSize: 13, fontWeight: 600, color: "#0F172A" }}>
                    Site
                  </span>
                }
                style={{ marginBottom: 0 }}
              >
                <Select
                  placeholder="Select site..."
                  style={{ height: 40, width: "100%" }}
                  className="custom-vaccine-input"
                  options={[
                    { value: "left_arm", label: "Left Arm" },
                    { value: "right_arm", label: "Right Arm" },
                    { value: "left_thigh", label: "Left Thigh" },
                    { value: "right_thigh", label: "Right Thigh" },
                    { value: "mouth", label: "Mouth (Oral)" },
                    { value: "anterolateral_thigh", label: "Anterolateral Thigh" },
                  ]}
                />
              </Form.Item>
            </div>

            {/* 8. Notes / Remarks */}
            <Form.Item
              name="notes"
              label={
                <span style={{ fontSize: 13, fontWeight: 600, color: "#0F172A" }}>
                  Notes / Remarks
                </span>
              }
              style={{ marginBottom: 24 }}
            >
              <Input.TextArea
                rows={2}
                placeholder="Prescription details, adverse reaction observations, or remarks..."
                style={{ borderRadius: 8, fontSize: 13 }}
              />
            </Form.Item>

            {/* Action Footer Buttons Aligned at Bottom */}
            <div style={{ marginTop: "auto", paddingTop: 20, borderTop: "1px solid #E2E8F0", display: "flex", gap: 12 }}>
              <Button
                onClick={() => {
                  setIsUpdateOpen(false);
                  setActiveDose(null);
                }}
                style={{
                  flex: 1,
                  borderRadius: 8,
                  height: 40,
                  fontWeight: 600,
                  color: "#475569",
                  borderColor: "#CBD5E1",
                  fontSize: 13,
                  backgroundColor: "#FFFFFF",
                }}
              >
                Cancel
              </Button>
              <Button
                type="primary"
                onClick={handleUpdateVaccineSubmit}
                loading={updateLoading}
                style={{
                  flex: 1,
                  backgroundColor: "#0052CC",
                  borderRadius: 8,
                  height: 40,
                  fontWeight: 600,
                  fontSize: 13,
                  border: "none",
                  boxShadow: "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
                }}
              >
                Save
              </Button>
            </div>
          </Form>
        </div>
      </Drawer>
    </ConfigProvider>
  );
}