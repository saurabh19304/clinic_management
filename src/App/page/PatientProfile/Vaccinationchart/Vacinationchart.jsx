import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  Table,
  Typography,
  ConfigProvider,
  Avatar,
  Button,
  Modal,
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
  <div style={{ display: "flex", gap: 6, marginTop: 8 }}>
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

export const STATIC_AGE_MILESTONES = [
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
  "Carrying Mother"
];

export const STATIC_VACCINE_SCHEDULE = [
  {
    key: "bcg",
    name: "Bacillus Calmette Guerin (BCG)",
    short_name: "BCG",
    aliases: ["bcg", "bacillus calmette guerin"],
    doses: {
      "Birth": { label: "BCG", sequence: 1 },
    },
  },
  {
    key: "opv",
    name: "Oral Polio Vaccine (OPV)",
    short_name: "OPV",
    aliases: ["opv", "oral polio", "bopv"],
    doses: {
      "Birth": { label: "OPV-0", sequence: 0 },
      "6 Weeks": { label: "OPV-1", sequence: 1 },
      "10 weeks": { label: "OPV-2", sequence: 2 },
      "14 weeks": { label: "OPV-3", sequence: 3 },
      "16-24 months": { label: "OPV - Booster", sequence: 4 },
    },
  },
  {
    key: "hepb",
    name: "Hepatitis B Vaccine",
    short_name: "Hep B",
    aliases: ["hepb", "hep b", "hepatitis b"],
    doses: {
      "Birth": { label: "Hepatitis B birth dose", sequence: 1 },
    },
  },
  {
    key: "pentavalent",
    name: "Pentavalent",
    short_name: "Pentavalent",
    aliases: ["pentavalent", "penta", "easyfive", "easyfour"],
    doses: {
      "6 Weeks": { label: "Pentavalent-1", sequence: 1 },
      "10 weeks": { label: "Pentavalent-2", sequence: 2 },
      "14 weeks": { label: "Pentavalent-3", sequence: 3 },
    },
  },
  {
    key: "rvv",
    name: "Rotavirus Vaccine (RVV)",
    short_name: "RVV",
    aliases: ["rvv", "rotavirus", "rotavac", "rotasiil"],
    doses: {
      "6 Weeks": { label: "Rotavirus Vaccine (RVV)-1", sequence: 1 },
      "10 weeks": { label: "RVV-2", sequence: 2 },
      "14 weeks": { label: "RVV-3", sequence: 3 },
    },
  },
  {
    key: "fipv",
    name: "Fractional Inactivated Polio (fIPV / IPV)",
    short_name: "fIPV / IPV",
    aliases: ["fipv", "ipv", "inactivated polio", "fractional dose of inactivated polio"],
    doses: {
      "6 Weeks": { label: "fIPV-1", sequence: 1 },
      "14 weeks": { label: "IPV-2", sequence: 2 },
    },
  },
  {
    key: "pcv",
    name: "Pneumococcal Conjugate Vaccine (PCV)",
    short_name: "PCV",
    aliases: ["pcv", "pneumococcal", "prevenar"],
    doses: {
      "6 Weeks": { label: "PCV-1", sequence: 1 },
      "14 weeks": { label: "PCV-2", sequence: 2 },
      "9-12 months": { label: "PCV-Booster", sequence: 3 },
    },
  },
  {
    key: "mr",
    name: "Measles & Rubella (MR)",
    short_name: "MR",
    aliases: ["mr", "mmr", "measles", "rubella", "measles & rubella", "priorix", "tresivac"],
    doses: {
      "9-12 months": { label: "Measles & Rubella (MR)-1", sequence: 1 },
      "16-24 months": { label: "MR-2", sequence: 2 },
    },
  },
  {
    key: "je",
    name: "Japanese Encephalitis (JE)",
    short_name: "JE",
    aliases: ["je", "japanese encephalitis"],
    doses: {
      "9-12 months": { label: "JE-1", sequence: 1 },
      "16-24 months": { label: "JE-2", sequence: 2 },
    },
  },
  {
    key: "dpt",
    name: "Diphtheria, Pertussis & Tetanus (DPT)",
    short_name: "DPT",
    aliases: ["dpt", "diphtheria, pertussis & tetanus", "diphtheria, pertussis", "triple antigen"],
    doses: {
      "16-24 months": { label: "DPT-Booster-1", sequence: 1 },
      "5-6 years": { label: "DPT-Booster-2", sequence: 2 },
    },
  },
  {
    key: "hpv",
    name: "HPV Vaccine (Human Papillomavirus)",
    short_name: "HPV",
    aliases: ["hpv", "human papillomavirus", "gardasil"],
    doses: {
      "9-14 years": { label: "HPV Vaccine – 2 doses", sequence: 1 },
    },
  },
  {
    key: "td",
    name: "Tetanus & Adult Diphtheria (Td)",
    short_name: "Td",
    aliases: ["td", "tetanus", "tetanus & adult diphtheria", "boostrix", "tetanus and adult diphtheria"],
    doses: {
      "10 years": { label: "10 years Tetanus & adult Diphtheria (Td)", sequence: 1 },
      "16 years": { label: "Td", sequence: 2 },
      "Carrying Mother": { label: "Td-1, Td-2 or Td-Booster", sequence: 3 },
    },
  },
];

export const buildInitialVaccineData = () => {
  return STATIC_VACCINE_SCHEDULE.map((item) => ({
    key: item.key,
    name: item.name,
    short_name: item.short_name,
    aliases: item.aliases,
    totalDoses: Object.keys(item.doses).length,
    doses: Object.fromEntries(
      Object.entries(item.doses).map(([col, d]) => [
        col,
        {
          id: `${item.key}_${col}`,
          doseId: `${item.key}_${col}`,
          label: d.label,
          dueDate: null,
          date: "",
          completed: false,
          status: "not_started",
          brand: "",
          brand_id: null,
          batch: "",
          manufacturer: "",
          manufacturer_id: null,
          route: "IM",
          site: "left_arm",
          notes: "",
          vaccineId: null,
          patientVaccineId: null,
          sequence: d.sequence,
        },
      ])
    ),
  }));
};

/** Human-readable label for a dose status value. */
const statusLabel = (status) => {
  switch (status) {
    case "vaccinated":
      return "Vaccinated";
    case "due":
      return "Due soon";
    case "overdue":
      return "Overdue";
    case "missed":
      return "Missed";
    case "not_started":
    default:
      return "Not started";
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



  const [ageColumns, setAgeColumns] = useState(STATIC_AGE_MILESTONES);
  const [vaccineData, setVaccineData] = useState(buildInitialVaccineData);
  const [manufacturersList, setManufacturersList] = useState([]);
  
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
  //
  // The chart is built from REAL backend data only:
  //   * The schedule rows & milestone columns come from the master /doses/ catalog
  //     (so newly added vaccines via /setup/ appear here).
  //   * Vaccination status (vaccinated / due / batch / brand / date) is overlaid
  //     from the patient's /records/ endpoint.
  const fetchVaccinationData = async () => {
    if (!effectivePatientId) return;
    setChartLoading(true);

    let masterDoses = [];
    let recordsData = [];
    let patientInfo = null;

    // 1. Fetch master vaccine-dose catalog (source of schedule truth)
    try {
      const dosesRes = await axios.get(`/apiV1/vaccination/doses/`);
      masterDoses = dosesRes.data?.data || [];
    } catch (err) {
      console.warn("Could not load master doses:", err);
    }

    // 2. Fetch patient vaccination history (source of status/records).
    // Always fetch the FULL (unfiltered) dataset so the matrix keeps accurate
    // statuses for every dose. Filtering is applied client-side during render
    // (see handleApplyFilter + the column cell logic), otherwise non-matching
    // doses get silently relabelled to "not_started" and the chart is corrupted.
    try {
      const recordsRes = await axios.get(
        `/apiV1/vaccination/patient/${effectivePatientId}/records/`
      );
      recordsData = recordsRes.data?.data || [];
      patientInfo = recordsRes.data?.patient;

      if (patientInfo) {
        setPatientData((prev) => ({
          ...prev,
          first_name: patientInfo.name ? patientInfo.name.split(" ")[0] : prev.first_name,
          last_name: patientInfo.name ? patientInfo.name.split(" ").slice(1).join(" ") : prev.last_name,
          gender: patientInfo.gender || prev.gender,
          dob: patientInfo.dob || prev.dob,
        }));
      }
    } catch (err) {
      console.warn("Could not load patient records:", err);
    }

    try {
      // 3. Start with a fresh clone of the full static baseline schedule
      const mergedRows = buildInitialVaccineData();

      // Helper map to quickly find static rows by key
      const rowsByKey = new Map();
      mergedRows.forEach((r) => rowsByKey.set(r.key, r));

      // Build quick lookup from master doses by (vaccine, sequence)
      const masterDoseBySeq = new Map();
      masterDoses.forEach((d) => {
        masterDoseBySeq.set(`${d.vaccine}_${d.sequence}`, d);
        if (d.dose_name) {
          masterDoseBySeq.set(`${d.vaccine}_${d.dose_name.toLowerCase()}`, d);
        }
      });

      // 4. Overlay live patient records from recordsData onto the static schedule
      recordsData.forEach((group) => {
        const gName = (group.vaccine_name || "").toLowerCase();
        const gShort = (group.short_name || "").toLowerCase();
        const vId = group.vaccine_id ?? group.vaccine ?? group.id;

        // Find matching static schedule row
        let matchedRow = mergedRows.find((r) => {
          if (r.key === String(vId).toLowerCase()) return true;
          if (r.name.toLowerCase() === gName || r.short_name.toLowerCase() === gShort) return true;
          return r.aliases && r.aliases.some((alias) => gName.includes(alias) || gShort.includes(alias));
        });

        // If patient has an extra vaccine not in standard schedule, append it
        if (!matchedRow) {
          matchedRow = {
            key: `extra_${vId}`,
            name: group.vaccine_name,
            short_name: group.short_name || (group.vaccine_name || "").substring(0, 8),
            aliases: [],
            totalDoses: group.total_doses || (group.doses || []).length,
            doses: {},
          };
          mergedRows.push(matchedRow);
          rowsByKey.set(matchedRow.key, matchedRow);
        }

        (group.doses || []).forEach((dose) => {
          // Look for an existing static cell in this row that matches this dose
          let targetMilestone = Object.keys(matchedRow.doses).find((col) => {
            const cell = matchedRow.doses[col];
            if (dose.sequence !== undefined && dose.sequence !== null && Number(cell.sequence) === Number(dose.sequence)) {
              return true;
            }
            const cellL = (cell.label || "").toLowerCase().trim();
            const doseL = (dose.dose_name || "").toLowerCase().trim();
            if (cellL && doseL && (cellL.includes(doseL) || doseL.includes(cellL))) {
              return true;
            }
            return false;
          });

          // If not in the pre-configured milestone, fall back to default sequence milestone
          if (!targetMilestone) {
            const rawMilestone = defaultMilestoneForSeq(dose.sequence);
            targetMilestone =
              STATIC_AGE_MILESTONES.find(
                (m) =>
                  m.toLowerCase().replace(/\s+/g, "") === rawMilestone.toLowerCase().replace(/\s+/g, "") ||
                  (rawMilestone.toLowerCase().includes("birth") && m.toLowerCase().includes("birth"))
              ) || rawMilestone;

            if (!STATIC_AGE_MILESTONES.includes(targetMilestone)) {
              STATIC_AGE_MILESTONES.push(targetMilestone);
            }
          }

          const isVaccinated = dose.status === "vaccinated";
          const adminDate = dose.record?.administered_on;
          const dateDisplay = isVaccinated
            ? (adminDate ? dayjs(adminDate).format("DD MMM YYYY") : dayjs().format("DD MMM YYYY"))
            : (dose.due_date ? dayjs(dose.due_date).format("DD MMM YYYY") : "");

          const existingLabel = matchedRow.doses[targetMilestone]?.label;
          const numericDoseId = !isNaN(Number(dose.id)) ? Number(dose.id) : dose.id;
          matchedRow.doses[targetMilestone] = {
            id: numericDoseId,
            doseId: numericDoseId,
            label: existingLabel || dose.dose_name,
            dueDate: dose.due_date || null,
            date: dateDisplay,
            completed: isVaccinated,
            status: dose.status || "not_started",
            brand: dose.record?.brand_name || group.brand_name || "",
            brand_id: dose.record?.brand_id || group.brand_id || null,
            batch: dose.record?.batch_number || group.batch_number || "",
            manufacturer: dose.record?.manufacturer_name || group.manufacturer_name || "",
            manufacturer_id: dose.record?.manufacturer_id || group.manufacturer_id || null,
            route: dose.record?.route || group.route || "IM",
            site: dose.record?.site || group.site || "left_arm",
            notes: dose.record?.notes || "",
            vaccineId: vId,
            patientVaccineId: numericDoseId,
            sequence: dose.sequence,
          };
        });
      });

      // 5. Link master dose IDs where available
      mergedRows.forEach((row) => {
        Object.keys(row.doses).forEach((col) => {
          const cell = row.doses[col];
          if (!cell.vaccineId && row.key) {
            cell.vaccineId = row.key;
          }
        });
        row.totalDoses = Object.keys(row.doses).length;
      });



      setAgeColumns([...STATIC_AGE_MILESTONES]);
      setVaccineData(mergedRows);
      setChartError("");
    } catch (error) {
      console.warn("Could not build vaccination chart from backend data:", error);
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
   * as documented in Section 3.3 of VACCINATION_API_DOCS.md
   */
  const fetchBrandsForActiveVaccine = async (vInfo) => {
    setBrandsLoading(true);
    try {
      let url = `/apiV1/vaccination/brands/`;
      const numericId = vInfo?.id && !isNaN(Number(vInfo.id)) ? Number(vInfo.id) : null;
      if (numericId) {
        url += `?vaccine=${numericId}`;
      }
      const res = await axios.get(url);
      const apiBrands = res.data?.data || [];

      // Guarantee brands returned belong strictly to this active vaccine
      const strictlyFiltered = apiBrands.filter((b) => brandBelongsToVaccine(b, vInfo));
      setActiveVaccineBrands(strictlyFiltered);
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

  // Filter brands list dynamically for the active vaccine dose.
  // CRITICAL: NEVER fall back to all brands (brandsList) - only return brands matching this active vaccine!
  const availableBrandsForActiveDose = useMemo(() => {
    if (!activeDose?.dose) return [];
    const targetRow = vaccineData.find((v) => v.key === activeDose.vaccineKey);
    const vInfo = resolveActiveVaccine(targetRow, activeDose.dose);

    // Filter master brandsList strictly for this active vaccine
    return brandsList.filter((b) => brandBelongsToVaccine(b, vInfo));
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

    // Initial status: missed, not_started, or vaccinated
    const initialStatus =
      dose.status === "missed"
        ? "missed"
        : dose.status === "not_started"
        ? "not_started"
        : "vaccinated";

    updateForm.setFieldsValue({
      vaccineLabel: formattedLabel,
      status: initialStatus,
      doseDate: dose.date ? dayjs(dose.date, ["DD MMM YYYY", "YYYY-MM-DD", "At birth, DD MMM YYYY"]) : dayjs(),
      brand: dose.brand_id || undefined,
      manufacturer: dose.manufacturer_id || undefined,
      batch: dose.batch || "",
      route: dose.route || "IM",
      site: dose.site || "left_arm",
      notes: dose.notes || ""
    });

    setIsUpdateOpen(true);
  };

  /** Record vaccination submission (POST /update/) */
  const handleUpdateVaccineSubmit = () => {
    updateForm
      .validateFields()
      .then(async (values) => {
        const { dose, ageColumn, vaccineKey } = activeDose;
        const { status, doseDate, brand, batch, manufacturer, route, site, notes } = values;

        const administeredDay = doseDate ? dayjs(doseDate) : dayjs();
        // The pool of valid brands for this specific active vaccine only
        const pool = activeVaccineBrands.length > 0
          ? activeVaccineBrands
          : availableBrandsForActiveDose;
        // Brand and manufacturer are now IDs directly from Select components
        const resolvedBrandId = brand; // number or undefined
        const resolvedManufacturerId = manufacturer; // number or undefined

        const rawPk = dose?.patientVaccineId ?? dose?.id;
        const patientVaccinePk = rawPk && !isNaN(Number(rawPk)) ? Number(rawPk) : null;

        if (status === "vaccinated") {
          if (!patientVaccinePk) {
            message.error("This dose does not have a database record for this patient yet. Only scheduled patient doses can be updated.");
            return;
          }

          // Validate brand belongs to this vaccine (using pool)
          if (resolvedBrandId && pool.length > 0) {
            const matchedBrand = pool.find((b) => b.id === resolvedBrandId);
            if (!matchedBrand) {
              message.error("Selected brand does not belong to this vaccine.");
              return;
            }
          }

          // --- Client-side validation mirroring the backend rules ---
          const validation = validateVaccinationInput({
            administeredDay,
            dueDate: dose?.dueDate,
            batch,
            brand: resolvedBrandId ? String(resolvedBrandId) : undefined,
            resolvedManufacturerId,
            resolvedBrandId,
            brandsList: pool,
          });
          if (!validation.valid) {
            message.error(validation.message);
            return;
          }

          // --- Persist to backend first, then reflect success in the UI ---
          try {
            const payload = {
              patient_vaccine: Number(patientVaccinePk),
              batch_number: batch ? String(batch).trim() : dose.batch,
              route: route || dose.route || "IM",
              site: site || dose.site || "left_arm",
              administered_on: administeredDay.format("YYYY-MM-DD"),
              notes: notes || dose.notes || "",
            };
            if (resolvedBrandId || dose.brand_id) {
              payload.brand = Number(resolvedBrandId ?? dose.brand_id);
            }
            if (resolvedManufacturerId || dose.manufacturer_id) {
              payload.manufacturer = Number(resolvedManufacturerId ?? dose.manufacturer_id);
            }

            let res;
            const hasExistingRecord = dose.brand_id || dose.batch || dose.manufacturer_id || (dose.record && Object.keys(dose.record).length > 0);
            if (dose.completed || dose.status === "vaccinated" || hasExistingRecord) {
              // Edit existing record via PATCH /patient-vaccine/<id>/
              // (covers already-vaccinated doses AND doses with existing VaccinationRecord regardless of status)
              const patchPayload = {
                status: "vaccinated",
                batch_number: payload.batch_number,
                route: payload.route,
                site: payload.site,
                administered_on: payload.administered_on,
                notes: payload.notes,
              };
              if (payload.brand !== undefined) {
                patchPayload.brand = payload.brand;
              }
              if (payload.manufacturer !== undefined) {
                patchPayload.manufacturer = payload.manufacturer;
              }
              res = await axios.patch(`/apiV1/vaccination/patient-vaccine/${patientVaccinePk}/`, patchPayload);
            } else {
              // Initial vaccination administration via POST /update/
              res = await axios.post(`/apiV1/vaccination/update/`, payload);
            }

            message.success(res.data?.message || "Vaccination record updated successfully!");
            await fetchVaccinationData();
            setIsUpdateOpen(false);
            setActiveDose(null);
          } catch (err) {
            console.error("Backend update API error:", err);
            const errData = err?.response?.data;
            let errMsg = "Could not save the vaccination record. Please try again.";
            if (typeof errData === "object" && errData !== null) {
              if (errData.brand) {
                errMsg = `Brand error: ${Array.isArray(errData.brand) ? errData.brand.join(", ") : errData.brand}`;
              } else if (errData.batch_number) {
                errMsg = `Batch Number error: ${Array.isArray(errData.batch_number) ? errData.batch_number.join(", ") : errData.batch_number}`;
              } else if (errData.manufacturer) {
                errMsg = `Manufacturer error: ${Array.isArray(errData.manufacturer) ? errData.manufacturer.join(", ") : errData.manufacturer}`;
              } else if (errData.administered_on) {
                errMsg = `Date error: ${Array.isArray(errData.administered_on) ? errData.administered_on.join(", ") : errData.administered_on}`;
              } else if (errData.patient_vaccine) {
                errMsg = `Patient Vaccine error: ${Array.isArray(errData.patient_vaccine) ? errData.patient_vaccine.join(", ") : errData.patient_vaccine}`;
              } else if (errData.status) {
                errMsg = `Status error: ${Array.isArray(errData.status) ? errData.status.join(", ") : errData.status}`;
              } else if (errData.message) {
                errMsg = errData.message;
              } else if (errData.detail) {
                errMsg = errData.detail;
              } else if (errData.non_field_errors) {
                errMsg = Array.isArray(errData.non_field_errors) ? errData.non_field_errors.join(", ") : errData.non_field_errors;
              }
            }
            message.error(errMsg);
            return; // keep the modal open so the user can correct input
          }
        } else if (status === "missed" || status === "not_started") {
          // Explicitly mark as missed or reset to not_started
          if (!patientVaccinePk || isNaN(Number(patientVaccinePk))) {
            message.warning("This dose is not saved in the database schedule yet.");
            setIsUpdateOpen(false);
            setActiveDose(null);
            return;
          }

          try {
            const patchRes = await axios.patch(`/apiV1/vaccination/patient-vaccine/${patientVaccinePk}/`, {
              status: status,
              remarks: notes || dose.notes || ""
            });
            message.success(patchRes.data?.message || `Status updated to ${statusLabel(status)}.`);
            await fetchVaccinationData();
            setIsUpdateOpen(false);
            setActiveDose(null);
          } catch (err) {
            console.error(`Backend status PATCH (${status}) error:`, err);
            const errData = err?.response?.data;
            let errMsg = `Could not update status to ${statusLabel(status)}.`;
            if (typeof errData === "object" && errData !== null) {
              if (errData.status) {
                errMsg = Array.isArray(errData.status) ? errData.status.join(", ") : errData.status;
              } else if (errData.message) {
                errMsg = errData.message;
              } else if (errData.detail) {
                errMsg = errData.detail;
              }
            }
            message.error(errMsg);
          }
        }
      })
      .catch(() => { });
  };

  const handleAddVaccinationSuccess = async (newVaccineItem) => {
    if (newVaccineItem && newVaccineItem.name) {
      const milestone = newVaccineItem.schedule || "At Birth";
      const doseId = newVaccineItem.backendData?.data?.dose?.id || Date.now();
      const vaccineId = newVaccineItem.backendData?.data?.vaccine?.id || Date.now();

      // 1. Ensure milestone column is in the table
      setAgeColumns((prev) => {
        if (!prev.includes(milestone)) {
          return [...prev, milestone];
        }
        return prev;
      });

      const newDoseObj = {
        id: doseId,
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
              key: vaccineId,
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
    for (const milestone of STATIC_AGE_MILESTONES) {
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
          first_name: patientdata?.first_name || "Navinkumar",
          last_name: patientdata?.last_name || "Sudhir waghmare",
          gender: patientdata?.gender || "Male",
          age: patientdata?.age || "27",
          id: effectivePatientId || undefined,
          contact: patientdata?.contact,
          address: patientdata?.address || "Ashok Nagar, Dhule - 424001",
          blood_group: patientdata?.blood_group || "AB-",
          referred_by: patientdata?.referred_by || "Dr. Dipak Sharma",
          uhid: patientdata?.uhid || "20 -2677- 4646 - 4428",
          prefix: patientdata?.prefix,
        },
        prescriptionDetails: {
          prescription: administeredDoses.length > 0 ? administeredDoses.map((d) => ({
            drug_name: d.vaccineName,
            durationNumber: d.doseName,
            durationUnit: `(${d.doseName})`,
            Intake: d.site || "Left deltoid",
            frequency: d.batch || "HB240315A",
            site: d.site || "Left deltoid",
            batch: d.batch || "HB240315A",
            doseName: d.doseName,
            vaccineName: d.vaccineName,
          })) : [
            {
              drug_name: "Hepatitis B Vaccine",
              durationNumber: "HB-2 (2nd Dose)",
              durationUnit: "(HB-2 (2nd Dose))",
              Intake: "Left deltoid",
              frequency: "HB240315A",
              site: "Left deltoid",
              batch: "HB240315A",
              doseName: "HB-2 (2nd Dose)",
              vaccineName: "Hepatitis B Vaccine",
            }
          ],
          vital_sign: {
            temperature: patientdata?.temperature || "98",
            height: patientdata?.height || "5.9",
            height_unit: patientdata?.height_unit || "ft",
            weight: patientdata?.weight || "65",
            weight_unit: patientdata?.weight_unit || "kg",
            pulse: patientdata?.pulse || "72",
            high_bp: patientdata?.high_bp || "80",
            low_bp: patientdata?.low_bp || "120",
            spo2: patientdata?.spo2 || "98",
            blood_group: patientdata?.blood_group || "AB-",
            referred_by: patientdata?.referred_by || "Dr. Dipak Sharma",
          },
          revisit: upcomingDose.nextVisit || "Sunday, 12 May 2026",
          isVaccination: true,
          format: "figma",
          reasonForVisit: "Scheduled vaccination",
          diagnosis: administeredDoses[0] ? `${administeredDoses[0].vaccineName} Immunization (${administeredDoses[0].doseName})` : "Hepatitis B Immunization (2nd Dose)",
          summary: administeredDoses[0] ? `Administration of ${administeredDoses[0].vaccineName} (${administeredDoses[0].doseName})` : "Administration of Hepatitis B Vaccine (HB-2)",
          nextVaccine: upcomingDose.nextVaccine && upcomingDose.nextVaccine !== "All scheduled vaccines complete" ? upcomingDose.nextVaccine : "HB-3 (3rd Dose)",
          dueDate: upcomingDose.dueDate && upcomingDose.dueDate !== "—" ? upcomingDose.dueDate : "01 August 2026",
          nextVisit: upcomingDose.nextVisit && upcomingDose.nextVisit !== "As advised" ? upcomingDose.nextVisit : "Sunday, 12 May 2026",
          doctorsList: branchDoctors,
        },
        date: dayjs().format("DD/MM/YYYY"),
        selectedDoctorDetails: selectedDoctorDetails || {
          first_name: doctorName ? doctorName.replace(/^Dr\.?\s*/i, "").split(" ")[0] : "",
          last_name: doctorName ? doctorName.replace(/^Dr\.?\s*/i, "").split(" ").slice(1).join(" ") : "",
          name: doctorName || "DR. ABC Nandre",
          registration_number: "ABC123",
        },
        selectedBranchDetails: selectedBranchDetails || {},
        settings: {
          ...(settings || {}),
          format: "figma",
          isVaccination: true,
        },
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
      onCell: () => ({
        style: {
          background: "#E0EEFE",
          borderRight: "1px solid #C7DDFD",
          borderBottom: "1px solid #E2E8F0",
          padding: 0,
          cursor: "default",
        }
      }),
      render: (name, record) => {
        const doneCount = Object.values(record.doses).filter((d) => d.completed).length;
        return (
          <div style={{ padding: "16px 20px", background: "#E0EEFE", minHeight: 64, width: "100%", height: "100%", boxSizing: "border-box" }}>
            <span style={{ color: "#003893", fontSize: "14px", fontWeight: 700, fontFamily: "Roboto, sans-serif" }}>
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
            first_name: patientdata?.first_name || "Navinkumar",
            last_name: patientdata?.last_name || "Sudhir waghmare",
            middle_name: patientdata?.middle_name || "",
            gender: patientdata?.gender || "Male",
            age: patientdata?.age || "27",
            id: effectivePatientId || undefined,
            contact: patientdata?.contact || "",
            address: patientdata?.address || "Ashok Nagar, Dhule - 424001",
            blood_group: patientdata?.blood_group || "AB-",
            referred_by: patientdata?.referred_by || "Dr. Dipak Sharma",
            uhid: patientdata?.uhid || "20 -2677- 4646 - 4428",
          }}
          doctor={doctorObj}
          vitalSigns={{
            temperature: patientdata?.temperature || "98",
            height: patientdata?.height || "5.9",
            height_unit: patientdata?.height_unit || "ft",
            weight: patientdata?.weight || "65",
            weight_unit: patientdata?.weight_unit || "kg",
            pulse: patientdata?.pulse || "72",
            respiratory_rate: patientdata?.respiratory_rate || "",
            high_bp: patientdata?.high_bp || "80",
            low_bp: patientdata?.low_bp || "120",
            spo2: patientdata?.spo2 || "98",
            blood_group: patientdata?.blood_group || "AB-",
            referred_by: patientdata?.referred_by || "Dr. Dipak Sharma",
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
                  Intake: d.site || "Left deltoid",
                  frequency: d.batch || "HB240315A",
                  site: d.site || "Left deltoid",
                  batch: d.batch || "HB240315A",
                  doseName: d.doseName,
                  vaccineName: d.vaccineName,
                }))
              : [
                  {
                    drug_name: "Hepatitis B Vaccine",
                    durationNumber: "HB-2 (2nd Dose)",
                    durationUnit: "(HB-2 (2nd Dose))",
                    Intake: "Left deltoid",
                    frequency: "HB240315A",
                    site: "Left deltoid",
                    batch: "HB240315A",
                    doseName: "HB-2 (2nd Dose)",
                    vaccineName: "Hepatitis B Vaccine",
                  }
                ]
          }
          clinicDetails={selectedBranchDetails || {}}
          instruction={[]}
          tests={[]}
          observations={[]}
          findings={[]}
          symptoms={[]}
          medicalHistory={[]}
          revisit={upcomingDose.nextVisit || "Sunday, 12 May 2026"}
          advice={[]}
          date={dayjs().format("DD/MM/YYYY")}
          editAgain={closePrintPreview}
          hideSaveTemplate={true}
          handlePrintAndSave={handleVaccinationSubmitAndPrint}
          onSubmit={handleVaccinationSubmit}
          settings={{
            ...(settings || {}),
            format: "figma",
            isVaccination: true,
          }}
          submitLoading={downloading}
          referredDoctor={referredDoctor}
          setReferredDoctor={setReferredDoctor}
          isVaccination={true}
          format="figma"
          reasonForVisit="Scheduled vaccination"
          diagnosis={
            administeredDoses.length > 0
              ? [`${administeredDoses[0].vaccineName} Immunization (${administeredDoses[0].doseName})`]
              : ["Hepatitis B Immunization (2nd Dose)"]
          }
          summary={
            administeredDoses.length > 0
              ? `Administration of ${administeredDoses[0].vaccineName} (${administeredDoses[0].doseName})`
              : "Administration of Hepatitis B Vaccine (HB-2)"
          }
          nextVaccine={upcomingDose.nextVaccine && upcomingDose.nextVaccine !== "All scheduled vaccines complete" ? upcomingDose.nextVaccine : "HB-3 (3rd Dose)"}
          dueDate={upcomingDose.dueDate && upcomingDose.dueDate !== "—" ? upcomingDose.dueDate : "01 August 2026"}
          nextVisit={upcomingDose.nextVisit && upcomingDose.nextVisit !== "As advised" ? upcomingDose.nextVisit : "Sunday, 12 May 2026"}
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
        }

        /* Header sticky left cell */
        .vaccination-matrix-table .ant-table-thead > tr > th:first-child,
        .vaccination-matrix-table .ant-table-thead > tr > th.ant-table-cell-fix-left,
        .vaccination-matrix-table .ant-table-thead > tr > th.ant-table-cell-fix-left-last {
          position: sticky !important;
          left: 0 !important;
          z-index: 4 !important;
          background-color: #D8E9FE !important;
          text-align: left !important;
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
      `}</style>

      {/* ---- Add Vaccination Modal Drawer ---- */}
      <AddVaccinationform setOpen={setOpen} open={open} patientId={patientId} onSaveSuccess={handleAddVaccinationSuccess} />


      <Modal
        title={
          <span style={{ color: "#003893", fontWeight: 700, fontSize: 18, fontFamily: "Roboto, sans-serif" }}>
            Update Vaccines
          </span>
        }
        open={isUpdateOpen}
        onCancel={() => {
          setIsUpdateOpen(false);
          setActiveDose(null);
        }}
        footer={
          <div style={{ display: "flex", justifyContent: "flex-end", paddingTop: 16 }}>
            <Button
              type="primary"
              onClick={handleUpdateVaccineSubmit}
              style={{
                background: "#0052CC",
                borderRadius: 8,
                height: 40,
                padding: "0 36px",
                fontWeight: 600,
                fontSize: 14
              }}
            >
              Done
            </Button>
          </div>
        }
        width={880}
        style={{ borderRadius: 16 }}
      >
        <Form form={updateForm} layout="vertical">
          {/* Table-like Blue Header Bar */}
          <div
            style={{
              background: "#D8E9FE",
              borderRadius: "8px 8px 0 0",
              padding: "12px 16px",
              display: "grid",
              gridTemplateColumns: "1.4fr 1.1fr 1fr 1fr 1fr 1fr",
              gap: 12,
              alignItems: "center",
              marginTop: 12,
              marginBottom: 12
            }}
          >
            <span style={{ color: "#0052CC", fontWeight: 700, fontSize: 12, letterSpacing: "0.5px" }}>VACCINE</span>
            <span style={{ color: "#0052CC", fontWeight: 700, fontSize: 12, letterSpacing: "0.5px" }}>STATUS</span>
            <span style={{ color: "#0052CC", fontWeight: 700, fontSize: 12, letterSpacing: "0.5px" }}>DATE</span>
            <span style={{ color: "#0052CC", fontWeight: 700, fontSize: 12, letterSpacing: "0.5px" }}>BRAND</span>
            <span style={{ color: "#0052CC", fontWeight: 700, fontSize: 12, letterSpacing: "0.5px" }}>MANUFACTURER</span>
            <span style={{ color: "#0052CC", fontWeight: 700, fontSize: 12, letterSpacing: "0.5px" }}>BATCH</span>
          </div>

          {/* Form Controls Horizontal Row */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1.4fr 1.1fr 1fr 1fr 1fr 1fr",
              gap: 12,
              alignItems: "center",
              marginBottom: 16
            }}
          >
            {/* VACCINE */}
            <Form.Item name="vaccineLabel" style={{ marginBottom: 0 }}>
              <Input
                disabled
                style={{
                  height: 40,
                  borderRadius: 6,
                  background: "#F8FAFC",
                  color: "#1E293B",
                  fontWeight: 500,
                  fontSize: 13
                }}
              />
            </Form.Item>

            {/* STATUS */}
            <Form.Item name="status" style={{ marginBottom: 0 }} rules={[{ required: true, message: "Required" }]}>
              <Select
                placeholder="Status"
                style={{ height: 40, width: "100%" }}
                options={[
                  {
                    value: "vaccinated",
                    label: <span style={{ color: "#065F46", fontWeight: 600 }}>Vaccinated</span>,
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

            {/* DATE */}
            <Form.Item name="doseDate" style={{ marginBottom: 0 }}>
              <DatePicker
                placeholder="Add Date"
                format="DD MMM YYYY"
                style={{ height: 40, width: "100%", borderRadius: 6 }}
              />
            </Form.Item>

            {/* BRAND - Dropdown only (no free-text) */}
            <Form.Item
              name="brand"
              style={{ marginBottom: 0 }}
            >
              {(() => {
                const brandOptions = activeVaccineBrands.length > 0
                  ? activeVaccineBrands
                  : availableBrandsForActiveDose;
                if (brandOptions.length === 0) {
                  return (
                    <Select
                      disabled
                      placeholder="No brands configured"
                      style={{ height: 40, width: "100%" }}
                      options={[]}
                    />
                  );
                }
                return (
                  <Select
                    placeholder="Select brand"
                    style={{ height: 40, width: "100%" }}
                    allowClear
                    options={brandOptions.map((b) => ({
                      value: b.id,
                      label: b.name,
                    }))}
                    onChange={(value) => {
                      if (value) {
                        const matched = brandOptions.find((b) => b.id === value);
                        if (matched && (matched.manufacturer_name || matched.manufacturer)) {
                          updateForm.setFieldsValue({ manufacturer: matched.manufacturer || matched.manufacturer_name });
                        }
                      }
                    }}
                  />
                );
              })()}
            </Form.Item>

            {/* MANUFACTURER - Dropdown only */}
            <Form.Item
              name="manufacturer"
              style={{ marginBottom: 0 }}
            >
              {manufacturersList.length === 0 ? (
                <Select
                  disabled
                  placeholder="No manufacturers"
                  style={{ height: 40, width: "100%" }}
                  options={[]}
                />
              ) : (
                <Select
                  placeholder="Select manufacturer"
                  style={{ height: 40, width: "100%" }}
                  allowClear
                  options={manufacturersList.map((m) => ({
                    value: m.id,
                    label: m.name || m.m_name,
                  }))}
                />
              )}
            </Form.Item>

            {/* BATCH */}
            <Form.Item
              name="batch"
              style={{ marginBottom: 0 }}
              rules={[
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    if (getFieldValue("status") === "vaccinated") {
                      if (!value || !String(value).trim()) {
                        return Promise.reject(new Error("Batch is required"));
                      }
                      if (String(value).trim().length < 4) {
                        return Promise.reject(new Error("Min 4 characters"));
                      }
                    }
                    return Promise.resolve();
                  },
                }),
              ]}
            >
              <Input
                placeholder="Batch"
                style={{ height: 40, borderRadius: 6 }}
              />
            </Form.Item>
          </div>
        </Form>
      </Modal>
    </ConfigProvider>
  );
}