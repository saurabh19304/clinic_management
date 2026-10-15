import {
  AppstoreOutlined,
  CheckOutlined,
  ClockCircleOutlined,
  CloseOutlined,
  DeleteOutlined,
  EditOutlined,
  EyeOutlined,
  FileImageOutlined,
  FilePdfOutlined,
  FileTextOutlined,
  FullscreenOutlined,
  HeartOutlined,
  HistoryOutlined,
  HolderOutlined,
  LoadingOutlined,
  PlusOutlined,
  RightOutlined,
  RiseOutlined,
  ThunderboltOutlined,
  UploadOutlined,
  YoutubeFilled,
  ExperimentOutlined,
  PrinterOutlined,
} from "@ant-design/icons";
import {
  Popover,
  Button,
  Form,
  Input,
  Modal,
  message,
  notification,
  Radio,
  Row,
  Col,
  Table,
  Popconfirm,
  Tooltip,
  Skeleton,
} from "antd";
import React, { useEffect, useState, useCallback, useMemo } from "react";
import { useDynamicAbha } from "../../../hooks/useDynamicAbha";
import Highcharts from "highcharts";
import HighchartsReact from "highcharts-react-official";
import "./index.css";

import axios from "axios";
import PrescriptionHistory from "./PrescriptionHistory";
import dayjs from "dayjs";
import { calculateLmpEdoDiff } from "../../utils/calculateEDO";
import { now, format, isSame } from "../../utils/timeProvider";
import TemplateDrawer from "../../component/TemplateDrawer";
import AnatomyDrawer from "../../component/AnatomyDrawer";
import VitalModal from "../../component/VitalModal";
import PaymentModal from "../../component/PaymentModal";
import FileUploadModal from "./FileUploadModal";
import EditPatientModal from "../../component/EditPatientModal";
import { useData } from "../../../context/data-context";
import AbhaHealthRecordsPanel from "./AbhaHealthRecordsPanel";
import CreateConsentModal from "./CreateConsentModal";
import ABHALinkedLogo from "../../assest/abhalogos/abha_linked_logo.svg";
import AutoIcon from "./adjust_view_icons/auto.svg";
import TiledIcon from "./adjust_view_icons/tiled.svg";
import SpotlightIcon from "./adjust_view_icons/spotlight.svg";
import SidebarIcon from "./adjust_view_icons/sidebar.svg";
import calculateAge from "../../utils/calculateAge";
import { useNavigate } from "react-router-dom";
import { getPatientCached, getPrescriptionHistoryCached } from "../../services/patientCache";
import { getPrescriptionDraft, resolveNumericId, getAuthDoctorId } from "../../services/prescriptionDraft";
import { getPatientVaccinationRecords } from "../../services/vaccinationService";

/* -------------------------------------------------------------------------- */
/*  CONFIG                                                                    */
/* -------------------------------------------------------------------------- */

const GROWTH_CHART_ROUTE = (id) => `/patient-profile/details/growth-chart?patientId=${id}`;
const DENTAL_CHART_ROUTE = (id) => `/patient-profile/details/dental-chart?patientId=${id}`;

const CARD_ORDER_KEY = "patientDetails:cardOrder";
const VIEW_LAYOUT_KEY = "patientDetails:viewLayout";
const VIEW_LAYOUTS = ["auto", "tiled", "spotlight", "sidebar"];
const DEFAULT_CARD_ORDER = [
  "quick",
  "abha",
  "ehr",
  "trends",
  "investigations",
  "vaccination",
  "growth",
  "visits",
  "dental",
];

const VITALS_SERIES = [
  { name: "Systolic", color: "#3B82F6", vital: "high_bp" },
  { name: "Diastolic", color: "#06B6D4", vital: "low_bp" },
  { name: "Pulse", color: "#FB7185", vital: "pulse", dash: "ShortDash" },
  { name: "Weight (kg)", color: "#16A34A", vital: "weight" },
  { name: "Temp (°F)", color: "#F59E0B", vital: "temperature" },
  { name: "SPO2 (%)", color: "#8B5CF6", vital: "spo2" },
  { name: "RR", color: "#EC4899", vital: "respiratory_rate", dash: "ShortDash" },
];

const INVESTIGATION_TABS = {
  cbc: {
    label: "CBC",
    yMax: 140,
    series: [
      { name: "Hemoglobin (g/dl)", color: "#8B5CF6", lab: /hemoglobin|hb/i },
      { name: "WBC (X10^9/l)", color: "#F59E0B", lab: /wbc|white blood/i, dash: "ShortDash" },
    ],
  },
  sugar: {
    label: "Blood Sugar",
    yMax: 200,
    series: [
      { name: "Fasting (Lab)", color: "#10B981", lab: /fasting|fbs/i },
      { name: "Postprandial (Lab)", color: "#059669", lab: /postprandial|pp/i, dash: "ShortDash" },
    ],
  },
};

const TREND_TABS = {
  vitals: {
    label: "Vitals (BP & Pulse)",
    yMax: 180,
    series: VITALS_SERIES,
  },
  cbc: INVESTIGATION_TABS.cbc,
  sugar: INVESTIGATION_TABS.sugar,
};

// Vitals that are plotted but hidden until the legend chip is clicked
const DEFAULT_HIDDEN_SERIES = {
  "Weight (kg)": true,
  "Temp (°F)": true,
  "SPO2 (%)": true,
  RR: true,
};

/* -------------------------------------------------------------------------- */
/*  SMALL HELPERS                                                             */
/* -------------------------------------------------------------------------- */

const parseFloatOrNull = (val) => {
  if (val === undefined || val === null || val === "" || val === "NA") return null;
  const parsed = parseFloat(val);
  return isNaN(parsed) ? null : parsed;
};

const getTrendValue = (record, s) => {
  if (s.vital) return parseFloatOrNull(record?.prescription?.vital_sign?.[s.vital]);
  const invs = record?.prescription?.investigations || [];
  const found = invs.find((i) => s.lab.test(i.parameter || ""));
  return found ? parseFloatOrNull(found.result) : null;
};

const isFileDrag = (e) => Array.from(e.dataTransfer?.types || []).includes("Files");

const isValidOrder = (o) =>
  Array.isArray(o) &&
  o.length === DEFAULT_CARD_ORDER.length &&
  DEFAULT_CARD_ORDER.every((id) => o.includes(id));

const readSavedOrder = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(CARD_ORDER_KEY));
    if (Array.isArray(saved)) {
      let order = [...saved];
      if (!order.includes("investigations")) {
        const trendsIdx = order.indexOf("trends");
        if (trendsIdx > -1) {
          order.splice(trendsIdx + 1, 0, "investigations");
        } else {
          order.push("investigations");
        }
      }
      if (!order.includes("dental")) {
        order.push("dental");
      }
      return order;
    }
  } catch (e) {
    /* ignore */
  }
  return DEFAULT_CARD_ORDER;
};

const readSavedLayout = () => {
  try {
    const saved = localStorage.getItem(VIEW_LAYOUT_KEY);
    if (VIEW_LAYOUTS.includes(saved)) return saved;
  } catch (e) {
    /* ignore */
  }
  return "tiled";
};

const getFileName = (each) => {
  if (each.file_name) return each.file_name;
  if (each.file && each.file.file_name) return each.file.file_name;
  const fileUrl =
    each.file_url ||
    (each.file && each.file.file_url) ||
    (typeof each.file === "string" ? each.file : null);
  if (fileUrl && typeof fileUrl === "string") {
    const parts = fileUrl.split("/");
    return parts[parts.length - 1] || "Document";
  }
  return "Document";
};

const getFileUrl = (each) =>
  each.file_url ||
  (each.file && each.file.file_url) ||
  (typeof each.file === "string" ? each.file : null) ||
  (each.file && each.file.url);

const getDocTypeLabel = (each, isPdf) => {
  const type = each.document_type;
  if (type === "prescription") return "RX";
  if (type === "lab_report") return "Lab Report";
  if (type === "dental_report") return "Dental Report";
  if (type === "x_ray") return "X-Ray";
  return isPdf ? "Lab Report" : "RX";
};

const extractCleanNumericIds = (items) => {
  if (!items) return [];
  const list = Array.isArray(items) ? items : [items];
  const ids = [];
  for (const item of list) {
    if (item === null || item === undefined) continue;
    let candidate = null;
    if (typeof item === "number") {
      candidate = item;
    } else if (typeof item === "string" && /^\d+$/.test(item.trim())) {
      candidate = parseInt(item.trim(), 10);
    } else if (typeof item === "object") {
      const val = item.id ?? item.pk ?? item.medicine_id ?? item.drug_id ?? item.backendId;
      if (typeof val === "number") candidate = val;
      else if (typeof val === "string" && /^\d+$/.test(val.trim())) candidate = parseInt(val.trim(), 10);
    }
    if (candidate !== null && Number.isInteger(candidate) && candidate > 0 && candidate < 1000000000) {
      ids.push(candidate);
    }
  }
  return ids;
};

const ChipArrow = ({ color }) => (
  <svg width="6" height="8" viewBox="0 0 6 8" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ flexShrink: 0 }}>
    <path d="M0.5 0.5L5.5 4L0.5 7.5V0.5Z" fill={color} stroke={color} strokeWidth="1" strokeLinejoin="round" />
  </svg>
);

const ProgressRing = ({ percent }) => {
  const r = 20;
  const c = 2 * Math.PI * r;
  return (
    <div className="pd-ring">
      <svg width="52" height="52" viewBox="0 0 52 52">
        <circle cx="26" cy="26" r={r} fill="none" stroke="#CFF5DC" strokeWidth="5" />
        <circle
          cx="26"
          cy="26"
          r={r}
          fill="none"
          stroke="#22C55E"
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - percent / 100)}
          transform="rotate(-90 26 26)"
        />
      </svg>
      <span>{percent}%</span>
    </div>
  );
};

const SyringeIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="m18 2 4 4" />
    <path d="m17 7 3-3" />
    <path d="M19 9 8.7 19.3c-.2.2-.5.3-.7.3H5v-3c0-.3.1-.5.3-.7L15.6 5" />
    <path d="m9 11 4 4" />
    <path d="m5 19-3 3" />
    <path d="m14 4 6 6" />
  </svg>
);

const DentalIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
    <path d="M7.2 4.2C8.5 2.9 10.1 3 12 4.1c1.9-1.1 3.5-1.2 4.8.1 1.7 1.7 1.5 4.7 1 6.9-.4 1.8-1 3.2-1.3 5.2-.3 1.8-.8 3.5-2.1 3.5-1.1 0-1.5-1.1-1.7-2.4-.2-1.2-.3-2.4-1.7-2.4s-1.5 1.2-1.7 2.4c-.2 1.3-.6 2.4-1.7 2.4-1.3 0-1.8-1.7-2.1-3.5-.3-2-.9-3.4-1.3-5.2-.5-2.2-.7-5.2 1-6.9Z" />
    <path d="M8.3 7.2c.9-.8 1.9-.9 2.9-.4" />
  </svg>
);

/* -------------------------------------------------------------------------- */
/*  CARD SHELL (header + drag handle shared by every dashboard card)          */
/* -------------------------------------------------------------------------- */

const CardShell = ({
  id,
  order,
  title,
  subtitle,
  icon,
  iconBg,
  iconColor,
  actions,
  flush,
  rearrangeMode,
  isDragging,
  isDragOver,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
  children,
}) => {
  const cls = [
    "pd-card",
    `pd-card--${id}`,
    flush && "pd-card--flush",
    rearrangeMode && "is-rearranging",
    isDragging && "is-dragging",
    isDragOver && "is-drag-over",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <section
      className={cls}
      style={{ order }}
      draggable={rearrangeMode}
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDrop={onDrop}
      onDragEnd={onDragEnd}
    >
      {flush ? (
        <>
          <span className="pd-drag-handle pd-drag-handle--floating">
            <HolderOutlined />
          </span>
          {children}
        </>
      ) : (
        <>
          <div className="pd-card-head">
            <span className="pd-card-icon" style={{ background: iconBg, color: iconColor }}>
              {icon}
            </span>
            <div className="pd-card-titles">
              <h6 className="pd-card-title">{title}</h6>
              {subtitle && <p className="pd-card-sub">{subtitle}</p>}
            </div>
            <div className="pd-card-actions">
              {actions}
              <span className="pd-drag-handle">
                <HolderOutlined />
              </span>
            </div>
          </div>
          <div className="pd-card-body">{children}</div>
        </>
      )}
    </section>
  );
};

/* -------------------------------------------------------------------------- */
/*  POPOVERS                                                                  */
/* -------------------------------------------------------------------------- */

export const AbhaCountPopoverContent = ({ patientId, vitals, abhaAddress, onAddMedicalRecords, onCreateConsent, onClose }) => {
  const [prescriptionCount, setPrescriptionCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (patientId) {
      setLoading(true);
      getPrescriptionHistoryCached(patientId)
        .then((items) => {
          setPrescriptionCount(Array.isArray(items) ? items.length : 0);
        })
        .catch((err) => console.error("Error fetching prescriptions:", err))
        .finally(() => setLoading(false));
    }
  }, [patientId]);

  return (
    <div style={{ width: "320px", padding: "4px", fontFamily: "Roboto, sans-serif" }}>
      {/* HEADER */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "20px" }}>
        <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
          <img
            src={ABHALinkedLogo}
            alt="ABHA Logo"
            draggable="false"
            onContextMenu={(e) => e.preventDefault()}
            style={{ width: "32px", height: "32px", flexShrink: 0, pointerEvents: "none", userSelect: "none", WebkitUserDrag: "none" }}
          />
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: "15px", fontWeight: 500, color: "#475569", textTransform: "capitalize" }}>
              {`${vitals?.first_name || ""} ${vitals?.last_name || ""}`.trim().toLowerCase()} | {vitals?.gender?.[0]?.toUpperCase()} | {vitals?.dob ? calculateAge(vitals.dob) : vitals?.age ? `${vitals.age} yr` : "N/A"}
            </span>
            <span style={{ fontSize: "14px", fontWeight: 400, color: "#64748B" }}>{abhaAddress || "No ABHA linked"}</span>
          </div>
        </div>
        <Button
          shape="circle"
          icon={<CloseOutlined style={{ fontSize: "12px", color: "#0F75BC" }} />}
          size="small"
          onClick={onClose}
          style={{ border: "1px solid #BFDBFE", color: "#0F75BC", display: "flex", alignItems: "center", justifyContent: "center" }}
        />
      </div>

      {/* VIEW COUNT */}
      <div style={{ background: "#EFF6FF", borderRadius: "8px", padding: "12px 16px", display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
        <span style={{ color: "#0F75BC", fontSize: "14px", fontWeight: 500 }}>View Count</span>
        <span style={{ color: "#0F75BC", fontSize: "16px", fontWeight: 700 }}>{loading ? <LoadingOutlined /> : prescriptionCount}</span>
      </div>

      <div style={{ fontSize: "14px", color: "#1E293B", marginBottom: "12px" }}>Records you can link :</div>

      {/* ACTION LIST */}
      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px", background: "#E2E8F0", padding: "12px 16px", borderRadius: "8px", opacity: 0.8 }}>
          <span style={{ color: "#94A3B8", fontSize: "18px" }}>✓</span>
          <span style={{ color: "#94A3B8", fontSize: "14px", fontWeight: 500 }}>Patient Visit / RX</span>
        </div>

        <div
          style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 16px", borderRadius: "8px", border: "1px solid #CBD5E1", cursor: "pointer" }}
          onClick={() => {
            onAddMedicalRecords();
            onClose();
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <UploadOutlined style={{ color: "#64748B", fontSize: "18px" }} />
            <span style={{ color: "#475569", fontSize: "14px", fontWeight: 500 }}>Add medical records</span>
          </div>
          <RightOutlined style={{ color: "#64748B" }} />
        </div>

        <div
          style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 16px", borderRadius: "8px", border: "1px solid #CBD5E1", cursor: "pointer" }}
          onClick={() => {
            onCreateConsent();
            onClose();
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <EditOutlined style={{ color: "#64748B", fontSize: "18px" }} />
            <span style={{ color: "#475569", fontSize: "14px", fontWeight: 500 }}>Create Consent Form</span>
          </div>
          <RightOutlined style={{ color: "#64748B" }} />
        </div>
      </div>
    </div>
  );
};

const AdjustViewPopoverContent = ({ viewLayout, setViewLayout, onClose }) => {
  return (
    <div className="adjust-view-popover">
      <div className="adjust-view-header">
        <div>
          <h4>Adjust View</h4>
          <p>Selection is saved for future patients</p>
        </div>
        <Button
          shape="circle"
          icon={<CloseOutlined style={{ fontSize: "12px", color: "#0F75BC" }} />}
          size="small"
          onClick={onClose}
          style={{ border: "1px solid #BFDBFE", color: "#0F75BC", display: "flex", alignItems: "center", justifyContent: "center" }}
        />
      </div>
      <Radio.Group onChange={(e) => setViewLayout(e.target.value)} value={viewLayout} className="adjust-view-radio-group">
        <Radio value="auto" className="adjust-view-radio-item">
          <span>Auto (Dynamic)</span>
          <img src={AutoIcon} alt="Auto" draggable="false" style={{ width: "50px", height: "41px", opacity: 1, userSelect: "none" }} />
        </Radio>
        <Radio value="tiled" className="adjust-view-radio-item">
          <span>Tiled</span>
          <img src={TiledIcon} alt="Tiled" draggable="false" style={{ width: "50px", height: "41px", opacity: 1, userSelect: "none" }} />
        </Radio>
        <Radio value="spotlight" className="adjust-view-radio-item">
          <span>Spotlight</span>
          <img src={SpotlightIcon} alt="Spotlight" draggable="false" style={{ width: "50px", height: "41px", opacity: 1, userSelect: "none" }} />
        </Radio>
        <Radio value="sidebar" className="adjust-view-radio-item">
          <span>Side Bar</span>
          <img src={SidebarIcon} alt="Side Bar" draggable="false" style={{ width: "50px", height: "41px", opacity: 1, userSelect: "none" }} />
        </Radio>
      </Radio.Group>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*  VITAL TRENDS MODAL BODY ("View more" – eye icon)                          */
/* -------------------------------------------------------------------------- */

const VITAL_TRENDS_MODAL_STYLES = `
  .vital-trends-modal .ant-modal-content { border-radius: 12px !important; padding: 24px !important; }
  .vital-trends-modal .ant-modal-close {
    width: 36px !important; height: 36px !important; border: 1px solid #BFDBFE !important; border-radius: 50px !important;
    display: flex !important; align-items: center !important; justify-content: center !important; background: transparent !important;
    transition: all 0.2s ease !important; top: 20px !important; right: 24px !important; padding: 0 !important;
  }
  .vital-trends-modal .ant-modal-close:hover { background: #EFF6FF !important; border-color: #3B82F6 !important; }
  .vital-trends-modal .ant-modal-close .ant-modal-close-x {
    display: flex !important; align-items: center !important; justify-content: center !important; font-size: 14px !important; color: #004E90 !important;
  }
  .vital-trends-modal .ant-modal-close:hover .ant-modal-close-x { color: #006CC7 !important; }
  .vital-card {
    background: #F8FAFC !important; border: 1px solid #E2E8F0 !important; border-radius: 12px !important; padding: 16px !important;
    display: flex !important; flex-direction: column !important; justify-content: space-between !important; min-height: 120px !important; height: 100% !important;
  }
  .vital-card-title { font-family: 'Roboto', sans-serif !important; font-size: 11px !important; font-weight: 500 !important; color: #64748B !important; letter-spacing: 0.05em !important; text-transform: uppercase !important; margin-bottom: 8px !important; }
  .vital-card-value { font-family: 'Roboto', sans-serif !important; font-size: 24px !important; font-weight: 700 !important; color: #0F172A !important; line-height: 1.2 !important; }
  .vital-card-unit { font-family: 'Roboto', sans-serif !important; font-size: 11px !important; font-weight: 500 !important; color: #64748B !important; text-transform: uppercase !important; margin-top: 2px !important; }
  .vital-card-diff { font-family: 'Roboto', sans-serif !important; font-size: 12px !important; font-weight: 500 !important; color: #16A34A !important; margin-top: 8px !important; display: flex !important; align-items: center !important; gap: 4px !important; }
  .vital-trends-modal .ant-table-thead > tr > th { background: #F1F5F9 !important; font-family: 'Roboto', sans-serif !important; font-size: 13px !important; font-weight: 600 !important; color: #475569 !important; border-bottom: 1px solid #CBD5E1 !important; padding: 12px 8px !important; }
  .vital-trends-modal .ant-table-tbody > tr > td { font-family: 'Roboto', sans-serif !important; font-size: 13px !important; padding: 12px 8px !important; border-bottom: 1px solid #E2E8F0 !important; }
`;

const VitalTrendsModalBody = ({ prescriptionHistory }) => {
  const history = prescriptionHistory || [];

  const getVitalValues = (vitalKey) => {
    let currentVal = null;
    let prevVal = null;
    const ok = (x) => x !== undefined && x !== null && x !== "NA" && x !== "";

    for (let i = 0; i < history.length; i++) {
      const v = history[i]?.prescription?.vital_sign || {};
      if (ok(v[vitalKey])) {
        currentVal = v[vitalKey];
        for (let j = i + 1; j < history.length; j++) {
          const pv = history[j]?.prescription?.vital_sign || {};
          if (ok(pv[vitalKey])) {
            prevVal = pv[vitalKey];
            break;
          }
        }
        break;
      }
    }
    return { currentVal, prevVal };
  };

  const bpSystolic = getVitalValues("high_bp");
  const bpDiastolic = getVitalValues("low_bp");
  const pulse = getVitalValues("pulse");
  const temp = getVitalValues("temperature");
  const weight = getVitalValues("weight");
  const spo2 = getVitalValues("spo2");
  const sugar = getVitalValues("glucose_level");

  const bpCurrent = bpSystolic.currentVal && bpDiastolic.currentVal ? `${bpSystolic.currentVal}/${bpDiastolic.currentVal}` : null;
  const bpDiff =
    bpSystolic.currentVal && bpSystolic.prevVal
      ? Math.abs(parseFloat(bpSystolic.currentVal) - parseFloat(bpSystolic.prevVal))
      : null;

  const formatDiff = (curr, prev) => {
    if (curr === null || prev === null) return null;
    const val = parseFloat(curr) - parseFloat(prev);
    if (isNaN(val)) return null;
    return `${Number(Math.abs(val).toFixed(1)).toString()} from last visit`;
  };

  const vitalsGridData = [
    { title: "BLOOD PRESSURE", val: bpCurrent, unit: "MMHG", diff: bpDiff ? `${bpDiff} from last visit` : null },
    { title: "PULSE RATE", val: pulse.currentVal, unit: "BPM", diff: formatDiff(pulse.currentVal, pulse.prevVal) },
    { title: "BODY TEMPERATURE", val: temp.currentVal, unit: "°F", diff: formatDiff(temp.currentVal, temp.prevVal) },
    { title: "WEIGHT", val: weight.currentVal, unit: "KG", diff: formatDiff(weight.currentVal, weight.prevVal) },
    { title: "SPO2", val: spo2.currentVal, unit: "%", diff: formatDiff(spo2.currentVal, spo2.prevVal) },
    { title: "BLOOD SUGAR", val: sugar.currentVal, unit: "MG/DL", diff: formatDiff(sugar.currentVal, sugar.prevVal) },
  ];

  const isSystolicElevated = (val) => val && parseFloat(val) >= 130;
  const isDiastolicElevated = (val) => val && parseFloat(val) >= 86;
  const isPulseElevated = (val) => val && (parseFloat(val) > 100 || parseFloat(val) < 60);
  const isTempElevated = (val) => val && parseFloat(val) >= 99.0;
  const isSpo2Elevated = (val) => val && parseFloat(val) < 94;
  const isRrElevated = (val) => val && parseFloat(val) >= 18;
  const isSugarElevated = (val) => val && parseFloat(val) > 100;

  const getStatus = (row) =>
    isSystolicElevated(row.systolic) ||
    isDiastolicElevated(row.diastolic) ||
    isPulseElevated(row.pulse) ||
    isTempElevated(row.temp) ||
    isSpo2Elevated(row.spo2) ||
    isRrElevated(row.rr) ||
    isSugarElevated(row.sugar)
      ? "Elevate"
      : "Normal";

  const capitalizeFirstLetter = (string) => (!string ? "-" : string.charAt(0).toUpperCase() + string.slice(1));

  const valueColumn = (title, dataIndex, isElevated) => ({
    title,
    dataIndex,
    align: "center",
    render: (val) => {
      if (!val || val === "NA") return "-";
      return <span style={{ color: isElevated(val) ? "#EF4444" : "#16A34A", fontWeight: 600 }}>{val}</span>;
    },
  });

  const columns = [
    { title: "No of Visit's", dataIndex: "visitIndex", align: "center", render: (text) => <span style={{ fontWeight: 600, color: "#1E293B" }}>{text}</span> },
    { title: "Date & Time", dataIndex: "dateTime", align: "center", render: (text) => <span style={{ color: "#334155" }}>{text}</span> },
    valueColumn("Weight (kg)", "weight", () => false),
    valueColumn("Pulse (BPM)", "pulse", isPulseElevated),
    valueColumn("Systolic (BP)", "systolic", isSystolicElevated),
    valueColumn("Diastolic (BP)", "diastolic", isDiastolicElevated),
    { title: "BP Position", dataIndex: "bpPosition", align: "center", render: (text) => <span style={{ color: "#1E293B", fontWeight: 500 }}>{capitalizeFirstLetter(text)}</span> },
    valueColumn("Temp (°F)", "temp", isTempElevated),
    valueColumn("SPO2(%)", "spo2", isSpo2Elevated),
    valueColumn("RR", "rr", isRrElevated),
    valueColumn("Sugar (MG/DL)", "sugar", isSugarElevated),
    {
      title: "Status",
      align: "center",
      render: (_, record) => {
        const elevated = getStatus(record) === "Elevate";
        return (
          <span
            style={{
              background: elevated ? "#FEE2E2" : "#DCFCE7",
              color: elevated ? "#B91C1C" : "#15803D",
              borderRadius: "12px",
              padding: "4px 12px",
              fontSize: "12px",
              fontWeight: 600,
              display: "inline-block",
            }}
          >
            {elevated ? "Elevate" : "Normal"}
          </span>
        );
      },
    },
  ];

  const tableData = history
    .map((record, index, arr) => {
      const v = record?.prescription?.vital_sign || {};
      const dateStr = record.created_at || record.date;
      return {
        key: record.id || index,
        visitIndex: arr.length - index,
        dateTime: dateStr ? dayjs(dateStr).format("YYYY-MM-DD HH:mm") : "NA",
        weight: v.weight,
        pulse: v.pulse,
        systolic: v.high_bp,
        diastolic: v.low_bp,
        bpPosition: v.bp_position || "Sitting",
        temp: v.temperature,
        spo2: v.spo2,
        rr: v.respiratory_rate,
        sugar: v.glucose_level,
      };
    })
    .filter((row) =>
      [row.weight, row.pulse, row.systolic, row.diastolic, row.temp, row.spo2, row.rr, row.sugar].some((x) => x && x !== "NA")
    );

  return (
    <>
      <div style={{ marginBottom: "20px" }}>
        <div style={{ fontSize: "14px", fontWeight: "600", color: "#1E293B", marginBottom: "16px" }}>Recent values</div>
        <Row gutter={[16, 16]}>
          {vitalsGridData.map((item, idx) => (
            <Col span={6} key={idx} style={{ marginBottom: "16px" }}>
              <div className="vital-card">
                <div>
                  <div className="vital-card-title">{item.title}</div>
                  <div className="vital-card-value">{item.val || "NA"}</div>
                  {item.val && <div className="vital-card-unit">{item.unit}</div>}
                </div>
                {item.val && item.diff && <div className="vital-card-diff">{item.diff}</div>}
              </div>
            </Col>
          ))}
        </Row>
      </div>

      <div style={{ borderTop: "1px solid #E2E8F0", paddingTop: "24px", marginTop: "16px" }}>
        <Table size="small" columns={columns} dataSource={tableData} pagination={false} scroll={{ x: "max-content", y: 300 }} />
      </div>
    </>
  );
};

/* -------------------------------------------------------------------------- */
/*  PAGE STYLES                                                               */
/* -------------------------------------------------------------------------- */

const PAGE_STYLES = `
  .pd-page {
    width: 100%;
    height: 100%;
    padding: 0;
    background: transparent;
    overflow-y: auto;
    box-sizing: border-box;
    font-family: Roboto, sans-serif;
  }
  .pd-panel { background: #EAF2FE; border: 1px solid #DCE9FB; border-radius: 20px; padding: 16px; display: flex; flex-direction: column; gap: 16px; }

  /* ---------- header ---------- */
  .pd-header { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px; background: #fff; border-radius: 14px; padding: 14px 20px; box-shadow: 0 2px 10px rgba(15,76,158,.06); }
  .pd-header-left { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; min-width: 0; }
  .pd-back-btn { width: 34px; height: 34px; padding: 0; border-radius: 50%; border: 1px solid #BFDBFE; background: #fff; display: flex; align-items: center; justify-content: center; cursor: pointer; transition: all .2s; flex-shrink: 0; }
  .pd-back-btn:hover { background: #EFF6FF; border-color: #93C5FD; }
  .pd-avatar { width: 40px; height: 40px; border-radius: 50%; background: linear-gradient(135deg,#60A5FA 0%,#3B82F6 100%); display: flex; align-items: center; justify-content: center; flex-shrink: 0; overflow: hidden; color: #fff; font-weight: 700; font-size: 14px; letter-spacing: -0.02em; }
  .pd-avatar img { width: 100%; height: 100%; object-fit: cover; }
  .pd-name { display: flex; align-items: center; gap: 6px; color: #0A3D91; font-size: 15px; font-weight: 600; line-height: 1.2; letter-spacing: -0.02em; }
  .pd-name-edit { color: #F59E0B; font-size: 13px; cursor: pointer; }
  .pd-meta { display: flex; align-items: center; gap: 14px; flex-wrap: wrap; color: #64748B; font-size: 12px; margin-top: 3px; }
  .pd-chips { display: flex; align-items: center; gap: 8px; margin-left: 10px; flex-wrap: wrap; }
  .pd-chip { display: inline-flex; align-items: center; gap: 8px; height: 26px; padding: 0 10px; border-radius: 7px; font-size: 12px; font-weight: 500; white-space: nowrap; box-sizing: border-box; }
  .pd-chip--paid { background: linear-gradient(90deg,#D1FAE5 0%,#A7F3D0 100%); color: #065F46; cursor: pointer; }
  .pd-chip--unpaid { background: linear-gradient(90deg,#FEE2E2 0%,#FECACA 100%); color: #991B1B; cursor: pointer; }
  .pd-chip--notlinked { background: linear-gradient(90deg,#FEE2E2 0%,#FECACA 100%); color: #991B1B; }
  .pd-chip--abha { background: linear-gradient(90deg,#9DF2C7 0%,#FDF4A6 100%); color: #0F172A; cursor: pointer; }
  .pd-chip img { width: 16px; height: 16px; flex-shrink: 0; pointer-events: none; user-select: none; }
  .pd-header-actions { display: flex; align-items: center; gap: 10px; }
  .pd-ghost-btn { display: inline-flex; align-items: center; gap: 8px; height: 34px; padding: 0 14px; border-radius: 8px; border: 1px solid #D5E3F7; background: #fff; color: #0F172A; font-size: 12px; font-family: inherit; cursor: pointer; transition: all .2s; white-space: nowrap; }
  .pd-ghost-btn:hover { background: #F3F8FF; border-color: #93C5FD; }
  .pd-ghost-btn.is-active { background: #EAF2FF; border-color: #3B82F6; color: #004E90; }

  /* ---------- grid ---------- */
  .pd-grid { display: grid; gap: 16px; grid-auto-flow: dense; align-items: stretch; }
  .pd-layout-tiled { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .pd-layout-tiled .pd-card--trends { grid-column: span 2; }
  .pd-layout-tiled .pd-card--investigations { grid-column: span 2; }
  .pd-layout-tiled .pd-card--vaccination { grid-row: span 2; }

  .pd-layout-auto { grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); }

  .pd-layout-spotlight { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .pd-layout-spotlight .pd-card--trends { grid-column: 1 / -1; order: -1 !important; }
  .pd-layout-spotlight .pd-card--investigations { grid-column: 1 / -1; }

  .pd-layout-sidebar { grid-template-columns: 300px repeat(2, minmax(0, 1fr)); }
  .pd-layout-sidebar .pd-card--quick { grid-column: 1; grid-row: 1 / span 4; order: -1 !important; }
  .pd-layout-sidebar .pd-card--trends,
  .pd-layout-sidebar .pd-card--investigations,
  .pd-layout-sidebar .pd-card--vaccination { grid-column: span 2; }

  .pd-hero-row {
    grid-column: 1 / -1 !important;
    order: -2 !important;
    display: flex;
    gap: 16px;
    align-items: stretch;
    width: 100%;
    box-sizing: border-box;
  }
  .pd-card--quick-hero {
    flex: 0 0 calc(58% - 8px) !important;
    width: calc(58% - 8px) !important;
    min-width: 0 !important;
    box-sizing: border-box;
  }
  .pd-card--ehr-hero {
    flex: 1 1 calc(42% - 8px) !important;
    width: calc(42% - 8px) !important;
    min-width: 0 !important;
    box-sizing: border-box;
  }
  @media (max-width: 1100px) {
    .pd-hero-row { flex-direction: column !important; }
    .pd-card--quick-hero, .pd-card--ehr-hero { flex: 1 1 auto !important; width: 100% !important; }
    .pd-grid { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; }
    .pd-grid .pd-card { grid-column: auto !important; grid-row: auto !important; }
    .pd-grid .pd-card--trends { grid-column: 1 / -1 !important; }
  }
  @media (max-width: 800px) {
    .pd-card--quick-hero { flex-direction: column !important; }
    .pd-hero-buttons-col { flex: 1 1 auto !important; width: 100% !important; min-width: 0 !important; }
    .pd-hero-record-col { border-left: none !important; padding-left: 0 !important; border-top: 1px solid #e2e8f0 !important; padding-top: 16px !important; }
  }
  @media (max-width: 720px) {
    .pd-grid { grid-template-columns: minmax(0, 1fr) !important; }
    .pd-grid .pd-card--trends { grid-column: auto !important; }
    .pd-page { padding: 12px; }
  }

  /* ---------- card ---------- */
  .pd-card { position: relative; display: flex; flex-direction: column; background: #fff; border-radius: 16px; padding: 18px; box-shadow: 0 2px 10px rgba(15,76,158,.06); min-width: 0; outline: 2px dashed transparent; outline-offset: -2px; transition: outline-color .2s, background .2s, opacity .2s; }
  .pd-card--flush { padding: 0; overflow: hidden; }
  .pd-card--quick, .pd-card--abha, .pd-card--ehr { min-height: 330px; }
  .pd-card.is-rearranging { outline-color: #93C5FD; cursor: grab; }
  .pd-card.is-dragging { opacity: .45; }
  .pd-card.is-drag-over { outline-color: #2563EB; background: #F5F9FF; }
  .pd-card-head { display: flex; align-items: center; gap: 10px; margin-bottom: 16px; }
  .pd-card-icon { width: 34px; height: 34px; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 16px; flex-shrink: 0; }
  .pd-card-titles { flex: 1; min-width: 0; }
  .pd-card-title { margin: 0; font-size: 14px; font-weight: 600; color: #0F172A; line-height: 1.25; letter-spacing: -0.01em; }
  .pd-card-sub { margin: 2px 0 0; font-size: 11px; color: #64748B; line-height: 1.3; }
  .pd-card-actions { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }
  .pd-card-body { flex: 1; min-height: 0; display: flex; flex-direction: column; }
  .pd-card-footer { margin-top: auto; padding-top: 14px; }
  .pd-drag-handle { display: flex; align-items: center; color: #94A3B8; font-size: 16px; padding: 2px; }
  .pd-drag-handle--floating { position: absolute; top: 18px; right: 18px; z-index: 2; }
  .is-rearranging .pd-drag-handle { color: #2563EB; cursor: grab; }
  .pd-icon-btn { width: 30px; height: 30px; padding: 0; border-radius: 50%; border: 1px solid #BFDBFE; background: #fff; color: #004E90; display: inline-flex; align-items: center; justify-content: center; font-size: 14px; cursor: pointer; transition: all .2s; }
  .pd-icon-btn:hover { background: #EFF6FF; border-color: #3B82F6; }
  .pd-empty { flex: 1; display: flex; align-items: center; justify-content: center; text-align: center; color: #94A3B8; font-size: 13px; padding: 20px 0; min-height: 120px; }

  /* ---------- buttons ---------- */
  .pd-stack { display: flex; flex-direction: column; gap: 12px; }
  .pd-btn.ant-btn { height: 40px; border-radius: 8px; font-size: 13px; font-weight: 600; font-family: inherit; box-shadow: none; display: inline-flex; align-items: center; justify-content: center; gap: 6px; }
  .pd-btn--primary.ant-btn, .pd-btn--primary.ant-btn:hover, .pd-btn--primary.ant-btn:focus { background: linear-gradient(202.72deg,#006CC7 14.76%,#004E90 103.57%,#006CC7 192.39%) !important; color: #fff !important; border: none !important; }
  .pd-btn--draft.ant-btn, .pd-btn--draft.ant-btn:hover, .pd-btn--draft.ant-btn:focus { background: linear-gradient(202.72deg,#10B981 14.76%,#059669 103.57%,#10B981 192.39%) !important; color: #fff !important; border: none !important; }
  .pd-btn--primary.ant-btn:hover, .pd-btn--draft.ant-btn:hover { opacity: .9; }
  .pd-btn--outline.ant-btn { background: #fff !important; border: 1px solid #01549A !important; color: #01549A !important; }
  .pd-btn--outline.ant-btn:hover, .pd-btn--outline.ant-btn:focus { background: #EFF6FF !important; color: #01549A !important; border-color: #01549A !important; }
  .pd-link-btn.ant-btn { height: 36px; border-radius: 8px; border: none; background: #EAF2FF; color: #004E90; font-size: 12px; font-weight: 500; font-family: inherit; box-shadow: none; display: inline-flex; align-items: center; justify-content: center; gap: 6px; }
  .pd-link-btn.ant-btn:hover:not(:disabled) { background: #DBEAFE !important; color: #004E90 !important; }
  .pd-link-btn.ant-btn:disabled { background: #EAF2FF; color: #7FA6CF; opacity: .8; }

  /* ---------- EHR documents ---------- */
  .pd-ehr-body { position: relative; flex: 1; display: flex; flex-direction: column; }
  .pd-file-list { display: flex; flex-direction: column; gap: 10px; }
  .pd-file-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 10px 12px; border: 1px solid #E9EFF7; border-radius: 10px; background: #fff; }
  .pd-file-main { display: flex; align-items: center; gap: 10px; flex: 1; min-width: 0; cursor: pointer; }
  .pd-file-icon { width: 34px; height: 34px; border-radius: 8px; flex-shrink: 0; display: flex; align-items: center; justify-content: center; font-size: 15px; }
  .pd-file-icon--pdf { background: #FEE2E2; color: #EF4444; }
  .pd-file-icon--img { background: #E0F2FE; color: #0EA5E9; }
  .pd-file-text { min-width: 0; }
  .pd-file-name { color: #0F172A; font-size: 12px; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 140px; }
  .pd-file-meta { color: #94A3B8; font-size: 10px; margin-top: 2px; }
  .pd-file-actions { display: flex; align-items: center; gap: 6px; flex-shrink: 0; }
  .pd-file-action.ant-btn { height: 24px; padding: 0 10px; border-radius: 6px; font-size: 10px; font-weight: 600; letter-spacing: .04em; text-transform: uppercase; color: #0EA5E9; border-color: #BAE6FD; background: #F0F9FF; flex-shrink: 0; }
  .pd-file-action--view.ant-btn { color: #64748B; border-color: #CBD5E1; background: #F1F5F9; }
  .pd-file-del-btn { border: none; background: transparent; color: #EF4444; cursor: pointer; padding: 4px; border-radius: 4px; display: inline-flex; align-items: center; justify-content: center; font-size: 12px; }
  .pd-file-del-btn:hover { background: #FEE2E2; }
  .pd-add-file { margin-top: 14px; display: flex; align-items: center; justify-content: center; gap: 8px; width: 100%; height: 38px; border: none; border-radius: 8px; background: #EAF2FF; color: #004E90; font-size: 13px; font-weight: 500; font-family: inherit; cursor: pointer; transition: background .2s; }
  .pd-add-file:hover { background: #DBEAFE; }
  .pd-dropzone { border: 1px dashed #BFDBFE; border-radius: 10px; padding: 18px 12px; background: #F8FAFC; text-align: center; cursor: pointer; display: flex; flex-direction: column; align-items: center; gap: 4px; color: #0F172A; font-size: 12px; font-weight: 500; transition: all .2s; }
  .pd-dropzone:hover { background: #EFF6FF; border-color: #3B82F6; }
  .pd-dropzone small { color: #94A3B8; font-size: 10px; font-weight: 400; }
  .pd-uploading { display: flex; align-items: center; justify-content: center; gap: 8px; color: #3B82F6; font-size: 12px; font-weight: 500; margin-bottom: 10px; }
  .pd-drop-overlay { position: absolute; inset: -6px; z-index: 5; border: 2px dashed #3B82F6; border-radius: 12px; background: rgba(239,246,255,.95); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; color: #1D4ED8; font-size: 13px; font-weight: 600; pointer-events: none; }
  .pd-drop-overlay .anticon { font-size: 28px; }

  /* ---------- trends ---------- */
  .pd-trend-toolbar { display: flex; align-items: center; flex-wrap: wrap; gap: 10px 16px; margin-bottom: 12px; }
  .pd-tabs { display: flex; gap: 8px; flex-wrap: wrap; }
  .pd-tab { padding: 5px 14px; border-radius: 999px; border: 1px solid #DCE6F3; background: #fff; color: #475569; font-size: 11px; font-weight: 500; font-family: inherit; cursor: pointer; white-space: nowrap; transition: all .2s; }
  .pd-tab:hover { border-color: #93C5FD; }
  .pd-tab.is-active { background: linear-gradient(202.72deg,#006CC7 14.76%,#004E90 103.57%,#006CC7 192.39%); color: #fff; border-color: transparent; font-weight: 600; }
  .pd-legend { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 14px; margin-left: auto; }
  .pd-legend-chip { display: inline-flex; align-items: center; gap: 6px; padding: 0; border: none; background: none; color: #64748B; font-size: 11px; font-family: inherit; cursor: pointer; }
  .pd-legend-chip i { width: 8px; height: 8px; border-radius: 50%; display: inline-block; }
  .pd-legend-chip.is-off { opacity: .4; text-decoration: line-through; }
  .pd-chart { width: 100%; min-height: 200px; }

  /* ---------- visit history ---------- */
  .pd-visit-list { display: flex; flex-direction: column; gap: 10px; }
  .pd-visit-row { display: flex; align-items: center; gap: 12px; width: 100%; padding: 10px 12px; border: 1px solid #E9EFF7; border-radius: 10px; background: #fff; font-family: inherit; text-align: left; cursor: pointer; transition: all .2s; }
  .pd-visit-row:hover { background: #F8FBFF; border-color: #BFDBFE; }
  .pd-visit-date { font-size: 13px; font-weight: 500; color: #0F172A; }
  .pd-visit-type { font-size: 10px; color: #94A3B8; margin-left: 6px; }
  .pd-chevron { margin-left: auto; width: 22px; height: 22px; border-radius: 50%; background: #EAF2FF; color: #004E90; display: flex; align-items: center; justify-content: center; font-size: 9px; flex-shrink: 0; }

  /* ---------- dental chart ---------- */
  .pd-card--dental { min-height: 310px; }
  .pd-dental-summary { display: flex; align-items: center; gap: 14px; background: #F3F8FD; border-radius: 12px; padding: 12px 14px; margin-bottom: 18px; }
  .pd-dental-progress { position: relative; width: 52px; height: 52px; flex-shrink: 0; }
  .pd-dental-progress svg { width: 52px; height: 52px; display: block; }
  .pd-dental-progress span { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 700; color: #16A34A; }
  .pd-dental-title { font-size: 12px; font-weight: 600; color: #0F172A; }
  .pd-dental-sub { font-size: 10px; color: #64748B; margin-top: 3px; }
  .pd-dental-list { display: flex; flex-direction: column; gap: 14px; flex: 1; }
  .pd-dental-item { position: relative; display: flex; align-items: flex-start; gap: 10px; min-width: 0; }
  .pd-dental-dot { width: 9px; height: 9px; margin-top: 4px; border-radius: 50%; background: #10B981; flex-shrink: 0; }
  .pd-dental-item--upcoming .pd-dental-dot { background: #F59E0B; }
  .pd-dental-item-content { min-width: 0; flex: 1; }
  .pd-dental-item-title { font-size: 11px; font-weight: 600; color: #334155; line-height: 1.35; }
  .pd-dental-item-meta { font-size: 9px; color: #64748B; margin-top: 3px; line-height: 1.35; }
  .pd-dental-status { padding: 3px 10px; border-radius: 999px; font-size: 10px; font-weight: 600; white-space: nowrap; flex-shrink: 0; }
  .pd-dental-status--completed { background: #DCFCE7; color: #16A34A; }
  .pd-dental-status--upcoming { background: #FEF3C7; color: #D97706; }

  /* ---------- vaccination ---------- */
  .pd-vax-summary { display: flex; align-items: center; gap: 14px; background: #EFF6FF; border-radius: 12px; padding: 12px 14px; margin-bottom: 18px; }
  .pd-ring { position: relative; width: 52px; height: 52px; flex-shrink: 0; }
  .pd-ring span { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 700; color: #16A34A; }
  .pd-vax-title { font-size: 12px; font-weight: 600; color: #0F172A; }
  .pd-vax-sub { font-size: 11px; color: #64748B; margin-top: 2px; }
  .pd-timeline { position: relative; display: flex; flex-direction: column; gap: 18px; padding-left: 22px; flex: 1; min-height: 120px; }
  .pd-timeline::before { content: ""; position: absolute; left: 4px; top: 6px; bottom: 6px; width: 1px; background: #E2E8F0; }
  .pd-timeline-item { position: relative; display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; }
  .pd-timeline-item::before { content: ""; position: absolute; left: -22px; top: 3px; width: 9px; height: 9px; border-radius: 50%; background: var(--dot, #16A34A); }
  .pd-timeline-item--upcoming { --dot: #F59E0B; }
  .pd-timeline-name { font-size: 12px; font-weight: 500; color: #0F172A; }
  .pd-timeline-date { font-size: 10px; color: #64748B; margin-top: 2px; }
  .pd-pill { padding: 3px 12px; border-radius: 999px; font-size: 11px; font-weight: 500; white-space: nowrap; flex-shrink: 0; }
  .pd-pill--done { background: #DCFCE7; color: #16A34A; }
  .pd-pill--upcoming { background: #FEF3C7; color: #D97706; }
`;

/* -------------------------------------------------------------------------- */
/*  MAIN COMPONENT                                                            */
/* -------------------------------------------------------------------------- */

function PatientDetails({
  details,
  fetchQueue,
  prescriptionHistory,
  vitalTrends,
  fileHistory,
  handleNewCase,
  handleSelectTemplate,
  extraFileList,
  extraFileId,
  fetchExtraFiles,
  handleCanvas,
}) {
  const dynamicAbha = useDynamicAbha(details?.patient, details?.patient__abha_number);
  const navigate = useNavigate();
  const [form] = Form.useForm();

  const [vitalModal, setVitalModal] = useState(false);
  const [templateDrawer, setTemplateDrawer] = useState(false);
  const [templateModal, setTemplateModal] = useState(false);
  const [showPrescriptionHistory, setShowPrescriptionHistory] = useState(false);
  const [showVitalTrendsModal, setShowVitalTrendsModal] = useState(false);
  const [templateDetails, setTemplateDetails] = useState();
  const [templateLoading, setTemplateLoading] = useState(false);
  const [showAnatomyDrawer, setShowAnatomyDrawer] = useState(false);
  const [vitals, setVitals] = useState();
  const [abhaPopoverVisible, setAbhaPopoverVisible] = useState(false);
  const [activeTrendTab, setActiveTrendTab] = useState("vitals");
  const [hiddenSeries, setHiddenSeries] = useState(DEFAULT_HIDDEN_SERIES);
  const [activeInvestigationTab, setActiveInvestigationTab] = useState("cbc");
  const [hiddenInvestigationSeries, setHiddenInvestigationSeries] = useState({});
  const [paymentModal, setPaymentModal] = useState(false);
  const [editPatientModal, setEditPatientModal] = useState(false);
  const [skipOption, setSkipOption] = useState({ skip: false, skipCallback: null });
  const [fileUploadModal, setFileUploadModal] = useState(false);
  const [createConsentModalOpen, setCreateConsentModalOpen] = useState(false);
  const [viewLayout, setViewLayout] = useState(readSavedLayout);
  const [adjustViewPopoverVisible, setAdjustViewPopoverVisible] = useState(false);
  const [exportLoading, setExportLoading] = useState(false);
  const [exportingFileId, setExportingFileId] = useState(null);
  const [isCardDragActive, setIsCardDragActive] = useState(false);
  const [droppedFile, setDroppedFile] = useState(null);
  const [loadingLastCase, setLoadingLastCase] = useState(false);
  const [directUploadLoading, setDirectUploadLoading] = useState(false);
  const [deletingFileId, setDeletingFileId] = useState(null);
  const [prescriptionCardHover, setPrescriptionCardHover] = useState(false);
  const [heroRightTab, setHeroRightTab] = useState("ehr");

  // Real backend vaccination summary
  const [patientVaccinationSummary, setPatientVaccinationSummary] = useState(null);

  // card rearranging
  const [cardOrder, setCardOrder] = useState(readSavedOrder);
  const [rearrangeMode, setRearrangeMode] = useState(false);
  const [dragId, setDragId] = useState(null);
  const [overId, setOverId] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(CARD_ORDER_KEY, JSON.stringify(cardOrder));
    } catch (e) {
      /* ignore */
    }
  }, [cardOrder]);

  useEffect(() => {
    try {
      localStorage.setItem(VIEW_LAYOUT_KEY, viewLayout);
    } catch (e) {
      /* ignore */
    }
  }, [viewLayout]);

  const dataValue = useData();
  const storedData = dataValue?.dataState;
  const { settings } = storedData;

  const doctorId =
    resolveNumericId(storedData?.selectedDoctor) ||
    resolveNumericId(localStorage.getItem("selectedDoctor")) ||
    resolveNumericId(localStorage.getItem("doctor_id")) ||
    resolveNumericId(details?.doctor) ||
    resolveNumericId(details?.doctor_id) ||
    getAuthDoctorId();
  const patientId = resolveNumericId(details?.patient || details?.patient_id || details?.id);
  const appointmentId = resolveNumericId(details?.id || details?.appointment_id || details?.appointment);

  // Multi-tier local draft resolution for instant offline-first rendering
  let localDraftRaw = null;
  if (patientId) {
    if (doctorId && appointmentId) {
      // Scoped strictly to this specific appointment
      localDraftRaw = localStorage.getItem(`prescription-draft-${doctorId}-${patientId}-${appointmentId}`);
    } else if (doctorId) {
      // Walk-in consultation without appointment
      localDraftRaw = localStorage.getItem(`prescription-draft-${doctorId}-${patientId}-no-appointment`);
    }
  }

  const rawSubVal = typeof localStorage !== 'undefined'
    ? (localStorage.getItem(`prescription_submitted_${patientId}`) ||
       (appointmentId && localStorage.getItem(`prescription_submitted_${patientId}_${appointmentId}`)) ||
       (appointmentId && localStorage.getItem(`prescription_submitted_appt_${appointmentId}`)) ||
       localStorage.getItem(`prescription_submitted_at_${patientId}`) ||
       localStorage.getItem(`patient_last_case_reset_${patientId}`))
    : null;
  const submittedTs = (rawSubVal === 'true' || rawSubVal === true)
    ? Date.now()
    : (Number(rawSubVal) || 0);

  const historyList = prescriptionHistory || [];
  const latestRxTime = historyList.length > 0
    ? new Date(historyList[0]?.created_at || historyList[0]?.prescription_date || historyList[0]?.date || 0).getTime()
    : 0;

  let draftSavedAt = 0;
  let hasDraftContent = false;
  if (localDraftRaw) {
    try {
      const parsed = JSON.parse(localDraftRaw);
      draftSavedAt = parsed?.savedAt || parsed?.timestamp || parsed?.updatedAt || 0;

      // Draft must be from TODAY: on a new day or first prescription of day, old drafts are stale
      const isDraftToday = Boolean(
        draftSavedAt &&
        dayjs(draftSavedAt).isValid() &&
        dayjs(draftSavedAt).isSame(dayjs(), 'day')
      );

      // If draft was saved before or at submission timestamp (or latest prescription in history), it's already submitted
      const isLocallySubmitted = (submittedTs && draftSavedAt && Number(draftSavedAt) <= (submittedTs + 10000)) ||
                                 (latestRxTime && draftSavedAt && Number(draftSavedAt) <= (latestRxTime + 120000));
      if (isLocallySubmitted || !isDraftToday) {
        hasDraftContent = false;
        // Clean up stale or submitted local draft
        try {
          if (appointmentId && doctorId) {
            localStorage.removeItem(`prescription-draft-${doctorId}-${patientId}-${appointmentId}`);
          }
          if (doctorId) {
            localStorage.removeItem(`prescription-draft-${doctorId}-${patientId}-no-appointment`);
          }
        } catch (_) {}
      } else {
        hasDraftContent = Boolean(
          (Array.isArray(parsed?.prescription) && parsed.prescription.length > 0) ||
          (Array.isArray(parsed?.medicines) && parsed.medicines.length > 0) ||
          (Array.isArray(parsed?.medicine_details) && parsed.medicine_details.length > 0) ||
          (Array.isArray(parsed?.medicine_json) && parsed.medicine_json.length > 0) ||
          (parsed?.medicine_json && typeof parsed.medicine_json === 'object' && Array.isArray(parsed.medicine_json.details) && parsed.medicine_json.details.length > 0) ||
          (Array.isArray(parsed?.medicine_data) && parsed.medicine_data.length > 0) ||
          (Array.isArray(parsed?.symptoms) && parsed.symptoms.length > 0) ||
          (Array.isArray(parsed?.symptoms_json) && parsed.symptoms_json.length > 0) ||
          (Array.isArray(parsed?.complaints) && parsed.complaints.length > 0) ||
          (Array.isArray(parsed?.selected_complaints) && parsed.selected_complaints.length > 0) ||
          (Array.isArray(parsed?.diagnosis) && parsed.diagnosis.length > 0) ||
          (Array.isArray(parsed?.diagnoses) && parsed.diagnoses.length > 0) ||
          (Array.isArray(parsed?.selected_diagnoses) && parsed.selected_diagnoses.length > 0) ||
          (Array.isArray(parsed?.investigations) && parsed.investigations.length > 0) ||
          (Array.isArray(parsed?.investigation_json) && parsed.investigation_json.length > 0) ||
          (parsed?.vital_sign && Object.values(parsed.vital_sign).some(v => v !== "" && v !== null && v !== undefined)) ||
          (parsed?.summary && String(parsed.summary).trim() !== "") ||
          (parsed?.medical_note && String(parsed.medical_note).trim() !== "") ||
          (parsed?.advice && String(parsed.advice).trim() !== "") ||
          (parsed?.instruction && String(parsed.instruction).trim() !== "")
        );
      }
    } catch (e) {
      /* ignore */
    }
  }

  const isDraftToday = Boolean(
    draftSavedAt &&
    dayjs(draftSavedAt).isValid() &&
    dayjs(draftSavedAt).isSame(dayjs(), 'day')
  );
  const hasLocalDraft = Boolean(localDraftRaw && hasDraftContent && isDraftToday);

  const [remoteDraftExists, setRemoteDraftExists] = useState(false);
  useEffect(() => {
    let isCancelled = false;
    if (doctorId && patientId) {
      getPrescriptionDraft(doctorId, patientId, appointmentId)
        .then((draft) => {
          if (!isCancelled && draft) {
            // Validate appointment match if an appointment is active
            const draftApptId = resolveNumericId(draft?.appointment || draft?.appointment_id || draft?.appointment_number);
            if (appointmentId && draftApptId && draftApptId !== appointmentId) {
              setRemoteDraftExists(false);
              return;
            }
            if (appointmentId && !draftApptId) {
              setRemoteDraftExists(false);
              return;
            }

            const draftTs = draft?.updated_at ? new Date(draft.updated_at).getTime() : (draft?.savedAt || draft?.timestamp || 0);
            const isRemoteToday = Boolean(
              draftTs &&
              dayjs(draftTs).isValid() &&
              dayjs(draftTs).isSame(dayjs(), 'day')
            );
            if (!isRemoteToday) {
              setRemoteDraftExists(false);
              return;
            }

            const isSubmitted = (submittedTs && draftTs && draftTs <= (submittedTs + 10000)) ||
                                (latestRxTime && draftTs && draftTs <= (latestRxTime + 120000)) ||
                                (submittedTs > 0 && draftTs === 0);
            if (isSubmitted) {
              setRemoteDraftExists(false);
              try {
                if (appointmentId) {
                  localStorage.removeItem(`prescription-draft-${doctorId}-${patientId}-${appointmentId}`);
                }
                localStorage.removeItem(`prescription-draft-${doctorId}-${patientId}-no-appointment`);
                localStorage.removeItem(`prescription-draft-patient-${patientId}`);
              } catch (_) {}
              return;
            }

            // Check for actual prescription content
            const rawMeds = draft?.medicine_details || draft?.medicine_json || draft?.prescription || draft?.medicines || draft?.medicine_data;
            const hasMeds = Array.isArray(rawMeds) && rawMeds.length > 0;
            const hasSymptoms = (Array.isArray(draft?.symptoms) && draft.symptoms.length > 0) ||
                                (Array.isArray(draft?.symptoms_json) && draft.symptoms_json.length > 0);
            const hasDiagnosis = (Array.isArray(draft?.diagnosis) && draft.diagnosis.length > 0) ||
                                 (Array.isArray(draft?.diagnoses) && draft.diagnoses.length > 0);
            const hasInv = (Array.isArray(draft?.investigations) && draft.investigations.length > 0) ||
                           (Array.isArray(draft?.investigation_json) && draft.investigation_json.length > 0);
            const hasNotes = Boolean(draft?.summary || draft?.advice || draft?.instruction || draft?.medical_note);

            if (!hasMeds && !hasSymptoms && !hasDiagnosis && !hasInv && !hasNotes) {
              setRemoteDraftExists(false);
              return;
            }

            setRemoteDraftExists(true);
            try {
              const draftStr = JSON.stringify(draft);
              if (appointmentId) {
                localStorage.setItem(`prescription-draft-${doctorId}-${patientId}-${appointmentId}`, draftStr);
              } else {
                localStorage.setItem(`prescription-draft-${doctorId}-${patientId}-no-appointment`, draftStr);
              }
            } catch (_) {}
          } else if (!isCancelled) {
            setRemoteDraftExists(false);
          }
        })
        .catch(() => {
          if (!isCancelled) setRemoteDraftExists(false);
        });
    } else {
      setRemoteDraftExists(false);
    }
    return () => {
      isCancelled = true;
    };
  }, [doctorId, patientId, appointmentId, submittedTs, latestRxTime]);

  const isPostSubmitClean = Boolean(
    (submittedTs && (!draftSavedAt || Number(draftSavedAt) <= (submittedTs + 10000))) ||
    (latestRxTime && (!draftSavedAt || Number(draftSavedAt) <= (latestRxTime + 120000)))
  );
  const hasDraft = !isPostSubmitClean && Boolean(
    hasLocalDraft ||
    remoteDraftExists
  );

  const allFiles = [...(fileHistory || []), ...(extraFileList || [])];
  const fullName = [vitals?.first_name ?? "", vitals?.last_name ?? ""].join(" ");

  /* ------------------------------ data fetching ----------------------------- */

  const fetchVitals = useCallback(() => {
    if (!details?.patient) return;
    getPatientCached(details?.patient)
      .then((data) => {
        if (!data) return;
        let patientVitals = {
          avatar: data?.avatar,
          first_name: data?.first_name ?? null,
          last_name: data?.last_name ?? null,
          middle_name: data?.middle_name ?? null,
          age: data?.age ?? null,
          gender: data?.gender ?? null,
          dob: data?.dob ?? null,
          prefix: data?.prefix ?? null,
        };
        if (data?.vital_updated_date && isSame(dayjs(data?.vital_updated_date), "day")) {
          patientVitals = {
            ...patientVitals,
            weight: data?.weight,
            high_bp: data?.high_bp,
            low_bp: data?.low_bp,
            temperature: data?.temperature,
            pulse: data?.pulse,
            respiratory_rate: data?.respiratory_rate,
            height: data?.height,
            height_unit: data?.height_unit,
            menstrual: data?.menstrual,
            glucose_level: data?.glucose_level,
            blood_group: data?.blood_group,
            referred_by: data?.referred_by ?? null,
            medical_history: data?.medical_history ?? null,
            allergy: data?.allergy ?? null,
          };
        }
        setVitals(patientVitals);
      })
      .catch((error) => {
        axios
          .get(`apiV1/patient/${details?.patient}/`)
          .then((res) => {
            let patientVitals = {
              avatar: res?.data?.avatar,
              first_name: res.data?.first_name ?? null,
              last_name: res.data?.last_name ?? null,
              middle_name: res.data?.middle_name ?? null,
              age: res.data?.age ?? null,
              gender: res.data?.gender ?? null,
              dob: res.data?.dob ?? null,
              prefix: res.data?.prefix ?? null,
            };
            if (res.data?.vital_updated_date && isSame(dayjs(res.data?.vital_updated_date), "day")) {
              patientVitals = {
                ...patientVitals,
                weight: res.data?.weight,
                high_bp: res.data?.high_bp,
                low_bp: res.data?.low_bp,
                temperature: res.data?.temperature,
                pulse: res.data?.pulse,
                respiratory_rate: res.data?.respiratory_rate,
                height: res.data?.height,
                height_unit: res.data?.height_unit,
                menstrual: res.data?.menstrual,
                glucose_level: res.data?.glucose_level,
                blood_group: res.data?.blood_group,
                referred_by: res.data?.referred_by ?? null,
                medical_history: res.data?.medical_history ?? null,
                allergy: res.data?.allergy ?? null,
              };
            }
            setVitals(patientVitals);
          })
          .catch((err) => {
            console.warn("Could not fetch patient vitals:", err);
          });
      });
  }, [details?.patient]);

  useEffect(() => {
    if (details) {
      const data = details;
      const firstName = data?.first_name ?? data?.patient__first_name ?? null;
      if (firstName !== null) {
        const isVitalToday =
          (data?.vital_updated_date && isSame(dayjs(data.vital_updated_date), "day")) ||
          (data?.patient__vital_updated_date && isSame(dayjs(data.patient__vital_updated_date), "day"));
        setVitals({
          avatar: data?.avatar ?? data?.patient__avatar,
          first_name: firstName,
          last_name: data?.last_name ?? data?.patient__last_name ?? null,
          middle_name: data?.middle_name ?? data?.patient__middle_name ?? null,
          age: data?.age ?? data?.patient__age ?? null,
          gender: data?.gender ?? data?.patient__gender ?? null,
          dob: data?.dob ?? data?.patient__dob ?? null,
          prefix: data?.prefix ?? data?.patient__prefix ?? null,
          ...(isVitalToday
            ? {
                weight: data?.weight ?? data?.patient__weight,
                high_bp: data?.high_bp ?? data?.patient__high_bp,
                low_bp: data?.low_bp ?? data?.patient__low_bp,
                temperature: data?.temperature ?? data?.patient__temperature,
                pulse: data?.pulse ?? data?.patient__pulse,
                respiratory_rate: data?.respiratory_rate ?? data?.patient__respiratory_rate,
                height: data?.height ?? data?.patient__height,
                height_unit: data?.height_unit ?? data?.patient__height_unit,
                menstrual: data?.menstrual ?? data?.patient__menstrual,
                glucose_level: data?.glucose_level ?? data?.patient__glucose_level,
                blood_group: data?.blood_group ?? data?.patient__blood_group,
                referred_by: data?.referred_by ?? data?.patient__referred_by ?? null,
                medical_history: data?.medical_history ?? data?.patient__medical_history ?? null,
                allergy: data?.allergy ?? data?.patient__allergy ?? null,
              }
            : {}),
        });
        return;
      }
    }
    fetchVitals();
    return () => {
      setVitals();
    };
  }, [details?.patient, details?.id, fetchVitals]);

  // Fetch real vaccination summary from service
  const fetchVaccinationSummary = useCallback(async () => {
    const targetPid = details?.patient || patientId;
    if (!targetPid) return;
    try {
      const res = await getPatientVaccinationRecords(targetPid);
      const records = res?.data || [];
      let lastVaccinated = null;
      let nextDue = null;

      records.forEach((rec) => {
        (rec.doses || []).forEach((d) => {
          if (d.status === "vaccinated") {
            const date = d.record?.administered_on || d.due_date;
            if (!lastVaccinated || (date && dayjs(date).isValid() && (!lastVaccinated.rawDate || dayjs(date).isAfter(dayjs(lastVaccinated.rawDate))))) {
              lastVaccinated = {
                name: rec.vaccine_name || rec.short_name || "Vaccine",
                date: date && dayjs(date).isValid() ? dayjs(date).format("YYYY-MM-DD") : "Completed",
                rawDate: date,
                status: "completed",
              };
            }
          } else if (d.status === "due" || d.status === "overdue" || d.status === "not_started") {
            const dueDate = d.due_date;
            const isUrgent = d.status === "overdue" || d.status === "due";
            const currentNextIsUrgent = nextDue && (nextDue.status === "overdue" || nextDue.status === "due");
            const shouldReplace =
              !nextDue ||
              (isUrgent && !currentNextIsUrgent) ||
              (isUrgent === currentNextIsUrgent && dueDate && dayjs(dueDate).isValid() && (!nextDue.rawDate || dayjs(dueDate).isBefore(dayjs(nextDue.rawDate))));
            if (shouldReplace) {
              nextDue = {
                name: rec.vaccine_name || rec.short_name || "Vaccine",
                date: dueDate && dayjs(dueDate).isValid() ? dayjs(dueDate).format("YYYY-MM-DD") : "Pending",
                rawDate: dueDate,
                status: "upcoming",
              };
            }
          }
        });
      });

      const vaccinatedCount = res?.stats?.vaccinated ?? records.filter((r) => (r.doses || []).some((d) => d.status === "vaccinated")).length;
      const totalCount = res?.stats?.total ?? (records.length > 0 ? records.length : 11);

      setPatientVaccinationSummary({
        lastVaccinated,
        nextDue,
        total: totalCount,
        vaccinated: vaccinatedCount,
      });
    } catch (e) {
      /* fallback to prescription history */
    }
  }, [details?.patient, patientId]);

  useEffect(() => {
    fetchVaccinationSummary();
  }, [fetchVaccinationSummary]);

  /* ------------------------------ templates ------------------------------- */

  const formatSymptomDisplay = (symptom) => {
    if (!symptom) return "";
    if (typeof symptom === "string") return symptom;
    if (symptom.label) {
      const label = symptom.label.trim();
      const value = symptom.value?.trim();
      if (value && value.length > 0) return `${label} (${value})`;
      return label;
    }
    return String(symptom);
  };

  function saveTemplate(value) {
    setTemplateLoading(true);
    let rawDoctor = templateDetails?.doctor || doctorId || details?.doctor;
    let resolvedDoctorId = null;
    if (typeof rawDoctor === "object" && rawDoctor !== null) {
      resolvedDoctorId = rawDoctor.id ?? rawDoctor.pk ?? rawDoctor.doctor_id;
    } else if (rawDoctor) {
      resolvedDoctorId = rawDoctor;
    }
    if (!resolvedDoctorId) {
      resolvedDoctorId = localStorage.getItem("doctor_id") || localStorage.getItem("selectedDoctor");
    }
    const finalDoctor = parseInt(resolvedDoctorId, 10);

    let pObj = templateDetails?.prescription;
    if (typeof pObj === "string") {
      try {
        pObj = JSON.parse(pObj);
      } catch (e) {
        pObj = {};
      }
    }
    if (!pObj && templateDetails?.prescription_data) {
      pObj = typeof templateDetails.prescription_data === "string" ? JSON.parse(templateDetails.prescription_data) : templateDetails.prescription_data;
    }

    const medIds = extractCleanNumericIds(pObj?.prescription || pObj?.medicines || templateDetails?.medicine || templateDetails?.medicines);
    const symptomIds = extractCleanNumericIds(pObj?.symptom_ids || pObj?.symptoms || templateDetails?.symptoms);
    const diagnosisIds = extractCleanNumericIds(pObj?.diagnosis_ids || pObj?.diagnosis || templateDetails?.diagnosis);
    const labTestIds = extractCleanNumericIds(pObj?.lab_test || templateDetails?.lab_test);

    const rawAdvice = pObj?.advice || templateDetails?.advice;
    const adviceStr = Array.isArray(rawAdvice) ? rawAdvice.join(", ") : (rawAdvice ? String(rawAdvice) : "");

    const rawInstruction = pObj?.instruction || templateDetails?.instruction;
    const instructionStr = Array.isArray(rawInstruction) ? rawInstruction.join(", ") : (rawInstruction ? String(rawInstruction) : "");

    const formData = {
      template_name: value?.title?.trim(),
      doctor: !isNaN(finalDoctor) && finalDoctor > 0 ? finalDoctor : resolvedDoctorId,
      medicine: medIds,
      symptoms: symptomIds,
      diagnosis: diagnosisIds,
      lab_test: labTestIds,
      observation: [],
      summary: "",
      advice: adviceStr || "",
      instruction: instructionStr || "",
      is_medicine_template: false,
      is_active: true,
    };

    axios
      .post(`/apiV1/prescription-template/`, formData)
      .then(() => {
        message.success("Template saved successfully!");
        setTemplateModal(false);
        setTemplateDetails(null);
        form.resetFields();
      })
      .catch((err) => {
        console.error("Error saving template from PatientDetails:", err);
        message.error(err?.response?.data?.message ?? "Something went wrong saving template!");
      })
      .finally(() => {
        setTemplateLoading(false);
      });
  }

  /* -------------------------------- cases --------------------------------- */

  function handleRepeatLastCase() {
    if (!prescriptionHistory || prescriptionHistory.length === 0) {
      message.error("No previous prescription history found");
      return;
    }
    setLoadingLastCase(true);
    const lastVisit = { ...prescriptionHistory[0] };
    const rxDate = lastVisit.date || lastVisit.created_at || lastVisit.submitted_at || lastVisit.prescription?.date || lastVisit.prescription?.created_at;
    const isToday = rxDate && dayjs(rxDate).isValid() && dayjs(rxDate).isSame(dayjs(), "day");
    if (!isToday) {
      delete lastVisit.vital_sign;
      delete lastVisit.vitals;
      if (lastVisit.prescription && typeof lastVisit.prescription === "object") {
        lastVisit.prescription = { ...lastVisit.prescription, vital_sign: null, vitals: null };
      }
      if (lastVisit.rawPrescriptionBlob && typeof lastVisit.rawPrescriptionBlob === "object") {
        lastVisit.rawPrescriptionBlob = { ...lastVisit.rawPrescriptionBlob, vital_sign: null, vitals: null };
      }
    }
    try {
      sessionStorage.setItem("lastCaseData", JSON.stringify(lastVisit));
    } catch (e) {
      console.warn("Failed to store lastCaseData in sessionStorage:", e);
    }
    handleNewCase(null, { isNewCase: false, source: "last-case", lastVisit });
    setLoadingLastCase(false);
  }

  const handleCaseStudyAction = (e) => {
    e.preventDefault();

    if (hasDraft) {
      if (settings?.prescription_type === "analog") {
        handleCanvas({
          analogImage: settings?.analogImage,
          analogDetails: settings?.analogDetails,
        });
      } else {
        handleNewCase(null, { isNewCase: false });
      }
      return;
    }

    if (!details?.is_paid) {
      setPaymentModal(true);
      setSkipOption({
        skip: true,
        skipCallback: () => {
          if (settings?.prescription_type === "analog") {
            handleCanvas({
              analogImage: settings?.analogImage,
              analogDetails: settings?.analogDetails,
            });
          } else {
            handleNewCase(undefined, { isNewCase: true, lastVisit: prescriptionHistory?.[0] || null });
          }
        },
      });
      return notification.error({
        message: "Please pay to proceed!",
      });
    }

    if (settings?.prescription_type === "analog") {
      handleCanvas({
        analogImage: settings?.analogImage,
        analogDetails: settings?.analogDetails,
      });
    } else {
      handleNewCase(undefined, { isNewCase: true, lastVisit: prescriptionHistory?.[0] || null });
    }
  };

  /* ------------------------------- EHR files ------------------------------- */

  const handleFileDragOver = (e) => {
    if (!isFileDrag(e)) return;
    e.preventDefault();
    e.stopPropagation();
    setIsCardDragActive(true);
  };

  const handleFileDragLeave = (e) => {
    if (!isFileDrag(e)) return;
    e.preventDefault();
    e.stopPropagation();
    setIsCardDragActive(false);
  };

  const handleDirectUpload = async (file) => {
    const isAllowed = file.type === "application/pdf" || file.type.includes("image/");
    if (!isAllowed) {
      message.error("You can only upload PDF, JPG, PNG, or JPEG files!");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      message.error("Enter file with size less than 10MB");
      return;
    }

    setDirectUploadLoading(true);
    const hideLoading = message.loading(`Uploading "${file.name}"...`, 0);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("folder", "prescription");

    try {
      const response = await axios.post("apiV1/upload-to-aws/", formData);
      const responseData = response.data;
      let normalizedFile = null;

      if (typeof responseData === "string") {
        normalizedFile = { file_url: responseData };
      } else if (responseData && typeof responseData === "object" && responseData.file_url) {
        normalizedFile = responseData;
      }

      if (normalizedFile) {
        const fileId = `file_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        const fileEntry = {
          id: fileId,
          file: normalizedFile,
          date: dayjs().format("YYYY-MM-DD"),
          extracted_data: null,
          document_type: "prescription",
        };

        const updatedFileList = [fileEntry, ...(extraFileList || [])];
        const savePayload = { files: updatedFileList };

        let savePromise;
        if (extraFileList && extraFileList.length > 0) {
          savePromise = axios.put(`/apiV1/electronics-health-record/${extraFileId}/`, savePayload);
        } else {
          savePayload.patient = details?.patient;
          savePromise = axios.post(`/apiV1/electronics-health-record/`, savePayload);
        }

        await savePromise;
        message.success(`"${file.name}" uploaded successfully.`);
        if (typeof fetchExtraFiles === "function") {
          fetchExtraFiles({ patient: details?.patient });
        }
      } else {
        message.error("Invalid response from server during upload");
      }
    } catch (err) {
      console.error(err);
      message.error(`Failed to upload "${file.name}"`);
    } finally {
      hideLoading();
      setDirectUploadLoading(false);
    }
  };

  const handleFileInputChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      handleDirectUpload(file);
      e.target.value = "";
    }
  };

  const handleFileDrop = (e) => {
    if (!isFileDrag(e)) return;
    e.preventDefault();
    e.stopPropagation();
    setIsCardDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleDirectUpload(e.dataTransfer.files[0]);
    }
  };

  const handleDeleteFile = async (rawFileId) => {
    setDeletingFileId(rawFileId);
    const hideLoading = message.loading("Deleting document...", 0);
    try {
      const updatedFiles = (extraFileList || []).filter((f) => {
        const fid = f.id || f.file_id;
        return String(fid) !== String(rawFileId);
      });
      if (extraFileId) {
        await axios.put(`/apiV1/electronics-health-record/${extraFileId}/`, { files: updatedFiles });
      }
      message.success("File deleted successfully");
      if (typeof fetchExtraFiles === "function") {
        fetchExtraFiles({ patient: details?.patient });
      }
    } catch (err) {
      console.error("Error deleting file:", err);
      message.error("Failed to delete file");
    } finally {
      hideLoading();
      setDeletingFileId(null);
    }
  };

  const handleExportFile = async (each) => {
    // 1. If each already has extracted_data, use it directly
    if (each.extracted_data && each.extracted_data.investigations) {
      const pendingData = {
        patientId: details?.patient,
        timestamp: Date.now(),
        data: each.extracted_data.investigations.map((inv) => ({
          parameter: inv.type || inv.parameter,
          result: inv.result,
          unit: inv.unit,
          reference_range: inv.reference || inv.reference_range,
        })),
      };
      localStorage.setItem("pendingInvestigations", JSON.stringify(pendingData));
      message.success("Investigations successfully prepared for autofill!");
      return;
    }

    const fileId = each.id || each.file_id;
    const fileUrl = getFileUrl(each);
    const targetPatientId = details?.patient || patientId;

    setExportLoading(true);
    setExportingFileId(fileId || "current");
    message.loading({ content: "Extracting investigations from file...", key: "export-extract" });

    try {
      let extractedRows = [];

      // Strategy A: URL-based extraction
      if (fileUrl && targetPatientId) {
        try {
          const res = await axios.post(`/apiV1/patient/${targetPatientId}/ehr-documents/extract-investigations/`, {
            file_url: fileUrl,
            ehr_id: extraFileId || undefined,
            file_id: fileId || undefined,
            document_type: each.document_type || "lab_report",
          });
          if (res?.data?.success && Array.isArray(res?.data?.extracted_data?.investigations)) {
            extractedRows = res.data.extracted_data.investigations;
          }
        } catch (eA) {
          /* fallback to Strategy B */
        }
      }

      // Strategy B: Generate-text + parse-lab-report
      if (extractedRows.length === 0 && extraFileId && fileId) {
        try {
          const genRes = await axios.post(`/apiV1/electronics-health-record/${extraFileId}/files/${fileId}/generate-text/`);
          const generatedText = genRes.data?.generated_text;
          if (generatedText) {
            const parseRes = await axios.post("/apiV1/parse-lab-report/", { text: generatedText });
            if (Array.isArray(parseRes.data)) {
              extractedRows = parseRes.data;
            }
          }
        } catch (eB) {
          /* fallback to Strategy C */
        }
      }

      const formattedData = (extractedRows || []).map((row) => ({
        parameter: row.parameter || row.type || row.test_name || row.name || "",
        result: row.result || row.value || "",
        unit: row.unit || "",
        reference_range: row.reference_range || row.ref_range || row.reference || "",
      })).filter((row) => row.parameter || row.result);

      if (formattedData.length === 0) {
        throw new Error("No investigations found in the extracted document.");
      }

      const pendingData = {
        patientId: details?.patient,
        timestamp: Date.now(),
        data: formattedData,
      };
      localStorage.setItem("pendingInvestigations", JSON.stringify(pendingData));

      const updatedInvestigations = formattedData.map((row) => ({
        type: row.parameter,
        result: row.result,
        unit: row.unit,
        reference: row.reference_range,
      }));

      const newExtractedData = {
        medications: "",
        investigations: updatedInvestigations,
      };

      if (extraFileId && Array.isArray(extraFileList) && fileId) {
        const updatedExtraFiles = extraFileList.map((f) => {
          const fid = f.id || f.file_id;
          if (fid && String(fid) === String(fileId)) {
            return { ...f, extracted_data: newExtractedData };
          }
          return f;
        });
        await axios.put(`/apiV1/electronics-health-record/${extraFileId}/`, { files: updatedExtraFiles });
        if (typeof fetchExtraFiles === "function") {
          fetchExtraFiles({ patient: details?.patient });
        }
      }

      message.success({
        content: "Investigations exported successfully! Start a new prescription to see them.",
        key: "export-extract",
        duration: 4,
      });
    } catch (err) {
      console.error("Export failed:", err);
      message.error({ content: err.message || "Failed to export investigations from file.", key: "export-extract", duration: 4 });
    } finally {
      setExportLoading(false);
      setExportingFileId(null);
    }
  };

  const handleSubmitFiles = (files) => {
    const fileList = files?.map((each) => ({
      file: each,
      date: format("YYYY-MM-DD"),
    }));
    const formData = { files: [...fileList, ...(extraFileList ?? [])] };
    if (extraFileList?.length > 0) {
      axios
        .put(`/apiV1/electronics-health-record/${extraFileId}/`, formData)
        .then(() => {
          message.success("Files added successfully!");
          setFileUploadModal(false);
          if (typeof fetchExtraFiles === "function") fetchExtraFiles();
        })
        .catch((err) => {
          message.error(err?.response?.data?.message ?? "Something went wrong!");
        });
    } else {
      formData.patient = details?.patient;
      axios
        .post(`/apiV1/electronics-health-record/`, formData)
        .then(() => {
          message.success("Files added successfully!");
          setFileUploadModal(false);
          if (typeof fetchExtraFiles === "function") fetchExtraFiles();
        })
        .catch((err) => {
          message.error(err?.response?.data?.message ?? "Something went wrong!");
        });
    }
  };

  /* --------------------------- card rearranging ---------------------------- */

  const handleCardDragStart = (e, id) => {
    if (!rearrangeMode) return;
    setDragId(id);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", id);
  };

  const handleCardDragOver = (e, id) => {
    if (!dragId || isFileDrag(e)) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (overId !== id) setOverId(id);
  };

  const handleCardDrop = (e, id) => {
    if (!dragId) return;
    e.preventDefault();
    const next = [...cardOrder];
    const from = next.indexOf(dragId);
    const to = next.indexOf(id);
    if (from > -1 && to > -1 && from !== to) {
      next.splice(from, 1);
      next.splice(to, 0, dragId);
      setCardOrder(next);
    }
    setDragId(null);
    setOverId(null);
  };

  const handleCardDragEnd = () => {
    setDragId(null);
    setOverId(null);
  };

  const cardProps = (id) => ({
    id,
    order: cardOrder.indexOf(id),
    rearrangeMode,
    isDragging: dragId === id,
    isDragOver: !!dragId && dragId !== id && overId === id,
    onDragStart: (e) => handleCardDragStart(e, id),
    onDragOver: (e) => handleCardDragOver(e, id),
    onDrop: (e) => handleCardDrop(e, id),
    onDragEnd: handleCardDragEnd,
  });

  /* -------------------------------- charts --------------------------------- */

  const chartKey = `${viewLayout}-${cardOrder.join("-")}`;

  const vitalsChart = useMemo(() => {
    const rows = (prescriptionHistory || [])
      .filter((record) => VITALS_SERIES.some((s) => getTrendValue(record, s) !== null))
      .slice(0, 10)
      .reverse();
    if (rows.length === 0) return null;

    return {
      chart: { type: "spline", height: 220, backgroundColor: "transparent", plotBackgroundColor: "#F5F9FF", style: { fontFamily: "inherit" } },
      title: { text: "" },
      credits: { enabled: false },
      legend: { enabled: false },
      xAxis: {
        categories: rows.map((record) => dayjs(record.created_at || record.date).format("DD MMM")),
        gridLineWidth: 1,
        gridLineColor: "#E6EEF9",
        lineColor: "#E2E8F0",
        tickColor: "#E2E8F0",
        labels: { style: { color: "#64748B", fontSize: "10px" } },
      },
      yAxis: {
        title: { text: "" },
        min: 0,
        max: 180,
        tickInterval: 20,
        gridLineColor: "#E6EEF9",
        labels: { style: { color: "#94A3B8", fontSize: "10px" } },
      },
      tooltip: { shared: true, crosshairs: true },
      plotOptions: { spline: { marker: { radius: 4, symbol: "circle" }, connectNulls: true } },
      series: VITALS_SERIES.map((s) => ({
        name: s.name,
        data: rows.map((r) => getTrendValue(r, s)),
        color: s.color,
        lineWidth: 2,
        dashStyle: s.dash || "Solid",
        visible: !hiddenSeries[s.name],
        marker: { fillColor: s.color, lineWidth: 2, lineColor: "#fff" },
      })),
    };
  }, [prescriptionHistory, hiddenSeries]);

  const investigationChart = useMemo(() => {
    const tab = INVESTIGATION_TABS[activeInvestigationTab] || INVESTIGATION_TABS.cbc;
    const rows = (prescriptionHistory || [])
      .filter((record) => tab.series.some((s) => getTrendValue(record, s) !== null))
      .slice(0, 10)
      .reverse();
    if (rows.length === 0) return null;

    return {
      chart: { type: "spline", height: 220, backgroundColor: "transparent", plotBackgroundColor: "#F5F9FF", style: { fontFamily: "inherit" } },
      title: { text: "" },
      credits: { enabled: false },
      legend: { enabled: false },
      xAxis: {
        categories: rows.map((record) => dayjs(record.created_at || record.date).format("DD MMM")),
        gridLineWidth: 1,
        gridLineColor: "#E6EEF9",
        lineColor: "#E2E8F0",
        tickColor: "#E2E8F0",
        labels: { style: { color: "#64748B", fontSize: "10px" } },
      },
      yAxis: {
        title: { text: "" },
        min: 0,
        max: tab.yMax,
        tickInterval: 20,
        gridLineColor: "#E6EEF9",
        labels: { style: { color: "#94A3B8", fontSize: "10px" } },
      },
      tooltip: { shared: true, crosshairs: true },
      plotOptions: { spline: { marker: { radius: 4, symbol: "circle" }, connectNulls: true } },
      series: tab.series.map((s) => ({
        name: s.name,
        data: rows.map((r) => getTrendValue(r, s)),
        color: s.color,
        lineWidth: 2,
        dashStyle: s.dash || "Solid",
        visible: !hiddenInvestigationSeries[s.name],
        marker: { fillColor: s.color, lineWidth: 2, lineColor: "#fff" },
      })),
    };
  }, [prescriptionHistory, activeInvestigationTab, hiddenInvestigationSeries]);

  const growthChart = useMemo(() => {
    const rows = (prescriptionHistory || [])
      .map((r) => ({
        date: r.created_at || r.date,
        height: parseFloatOrNull(r?.prescription?.vital_sign?.height),
      }))
      .filter((r) => r.date && r.height !== null)
      .slice(0, 10)
      .reverse();
    if (rows.length === 0) return null;

    return {
      chart: { type: "areaspline", height: 200, backgroundColor: "transparent", style: { fontFamily: "inherit" } },
      title: { text: "" },
      credits: { enabled: false },
      legend: { enabled: false },
      xAxis: {
        categories: rows.map((r) => dayjs(r.date).format("DD MMM")),
        lineColor: "#E2E8F0",
        tickColor: "#E2E8F0",
        labels: { style: { color: "#64748B", fontSize: "10px" } },
      },
      yAxis: {
        title: { text: "" },
        gridLineColor: "#E6EEF9",
        labels: { style: { color: "#94A3B8", fontSize: "10px" } },
      },
      tooltip: { valueSuffix: " cm" },
      plotOptions: {
        areaspline: {
          lineWidth: 2,
          color: "#22C55E",
          fillColor: {
            linearGradient: { x1: 0, y1: 0, x2: 0, y2: 1 },
            stops: [
              [0, "rgba(34,197,94,0.28)"],
              [1, "rgba(34,197,94,0.03)"],
            ],
          },
          marker: { radius: 4, symbol: "circle", fillColor: "#22C55E", lineWidth: 2, lineColor: "#fff" },
        },
      },
      series: [{ name: "Height", data: rows.map((r) => r.height) }],
    };
  }, [prescriptionHistory]);

  /* --------------------------- vaccination summary -------------------------- */

  const vaccinationItems = useMemo(() => {
    const resolveItemName = (raw) => {
      if (!raw) return "Vaccine";
      if (typeof raw === "string") return raw.trim() || "Vaccine";
      if (typeof raw === "object" && raw !== null) {
        const str = raw.name || raw.vaccine_name || raw.diagnosis || raw.label || raw.title || raw.symptomes;
        if (typeof str === "string") return str.trim() || "Vaccine";
        if (typeof str === "object" && str !== null) {
          return resolveItemName(str);
        }
      }
      return String(raw || "Vaccine");
    };

    if (patientVaccinationSummary?.lastVaccinated || patientVaccinationSummary?.nextDue) {
      const items = [];
      if (patientVaccinationSummary.lastVaccinated) {
        const lv = patientVaccinationSummary.lastVaccinated;
        items.push({
          ...lv,
          name: resolveItemName(lv?.name || lv?.vaccine_name || lv),
        });
      }
      if (patientVaccinationSummary.nextDue) {
        const nd = patientVaccinationSummary.nextDue;
        items.push({
          ...nd,
          name: resolveItemName(nd?.name || nd?.vaccine_name || nd),
        });
      }
      return items;
    }

    const latest = prescriptionHistory?.[0];
    if (!latest) return [];

    const rawDx =
      latest?.prescription?.diagnosis?.[0] ||
      latest?.prescription?.diagnosis_data?.[0] ||
      latest?.diagnosis?.[0] ||
      latest?.diagnosis_data?.[0];

    const visitName = resolveItemName(rawDx) === "Vaccine" ? "General Visit" : resolveItemName(rawDx);

    const items = [
      {
        name: visitName,
        date: latest.created_at,
        status: "completed",
      },
    ];
    if (latest?.prescription?.next_follow_up) {
      items.push({ name: "Follow-up Visit", date: latest.prescription.next_follow_up, status: "upcoming" });
    }
    return items;
  }, [patientVaccinationSummary, prescriptionHistory]);

  const vaccinesDone = patientVaccinationSummary?.vaccinated ?? vaccinationItems.filter((i) => i.status === "completed").length;
  const vaccinesTotal = patientVaccinationSummary?.total ?? (vaccinationItems.length || 1);
  const vaccinePercent = Math.min(100, Math.round((vaccinesDone / (vaccinesTotal || 1)) * 100));
  const nextDue = patientVaccinationSummary?.nextDue || vaccinationItems.find((i) => i.status === "upcoming");

  /* ----------------------------- dental summary ---------------------------- */
  const dentalData = useMemo(() => {
    const source =
      details?.dental_chart ||
      details?.dentalChart ||
      details?.dental_chart_data ||
      details?.dentalChartData ||
      details?.dental ||
      {};

    const rawProcedures =
      source?.procedures ||
      source?.treatments ||
      source?.items ||
      source?.records ||
      [];

    const procedures = Array.isArray(rawProcedures)
      ? rawProcedures.map((item) => {
          const rawStatus = String(item?.status || item?.state || "completed").toLowerCase();
          const status = ["upcoming", "pending", "scheduled", "due"].includes(rawStatus)
            ? "upcoming"
            : "completed";

          return {
            name:
              item?.name ||
              item?.procedure ||
              item?.treatment ||
              item?.title ||
              (item?.tooth_number || item?.toothNumber ? `Dental Procedure - Tooth ${item?.tooth_number || item?.toothNumber}` : "Dental Procedure"),
            tooth: item?.tooth_number || item?.toothNumber || item?.tooth || "",
            status,
            date: item?.date || item?.started_at || item?.completed_at || item?.created_at,
            dueDate: item?.due_date || item?.dueDate || item?.next_visit || item?.nextVisit,
            visit: item?.visit || item?.visit_name || item?.visit_number || "",
          };
        })
      : [];

    const completedCount =
      Number(source?.completed_count ?? source?.completedCount) ||
      procedures.filter((item) => item.status === "completed").length;

    const totalCount =
      Number(source?.total_count ?? source?.totalCount) ||
      procedures.length;

    const percent = totalCount > 0
      ? Math.min(100, Math.round((completedCount / totalCount) * 100))
      : 0;

    const nextVisit =
      source?.next_visit ||
      source?.nextVisit ||
      procedures.find((item) => item.status === "upcoming")?.dueDate ||
      null;

    return {
      procedures,
      completedCount,
      totalCount,
      percent,
      nextVisit,
    };
  }, [details]);

  /* --------------------------------- render -------------------------------- */

  return (
    <div className="pd-page">
      <style>{PAGE_STYLES}</style>

      <div className="pd-panel">
        {/* ============================ HEADER ============================ */}
        <header className="pd-header">
          <div className="pd-header-left">
            <button
              type="button"
              className="pd-back-btn"
              aria-label="Back to patients"
              onClick={() => {
                sessionStorage.removeItem("appointmentDetails");
                navigate("/patient-profile/patients", {
                  state: { selectedTab: sessionStorage.getItem("selectedTab") || "All" },
                });
              }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#003893" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
                <polyline points="9 16 5 12 9 8" />
                <line x1="5" y1="12" x2="13" y2="12" />
              </svg>
            </button>

            <div className="pd-avatar">
              {details?.patient__avatar || details?.avatar || vitals?.avatar || vitals?.patient__avatar ? (
                <img src={details?.patient__avatar || details?.avatar || vitals?.avatar || vitals?.patient__avatar} alt="Profile" />
              ) : (
                <>
                  {vitals?.first_name ? vitals.first_name.charAt(0).toUpperCase() : ""}
                  {vitals?.last_name ? vitals.last_name.charAt(0).toUpperCase() : ""}
                </>
              )}
            </div>

            <div>
              <div className="pd-name">
                {fullName}
                <EditOutlined className="pd-name-edit" onClick={() => setEditPatientModal(true)} />
              </div>
              <div className="pd-meta">
                <span>
                  {vitals?.gender?.[0]?.toUpperCase() ?? ""} | {vitals?.dob ? calculateAge(vitals.dob) : vitals?.age ? calculateAge(vitals.age) : "N/A"}
                </span>
                {dynamicAbha && <span>abha address: {dynamicAbha}</span>}
              </div>
            </div>

            <div className="pd-chips">
              {details?.is_paid ? (
                <div className="pd-chip pd-chip--paid" onClick={() => setPaymentModal(true)}>
                  <span>
                    Paid
                    {(() => {
                      const amt = details?.paid_amount ?? details?.amount ?? details?.fees ?? details?.fee ?? details?.total_amount;
                      if (amt !== undefined && amt !== null && amt !== "") {
                        return ` ₹${amt}`;
                      }
                      return "";
                    })()}
                  </span>
                  <ChipArrow color="#065F46" />
                </div>
              ) : (
                <div className="pd-chip pd-chip--unpaid" onClick={() => setPaymentModal(true)}>
                  <span>Unpaid</span>
                  <ChipArrow color="#991B1B" />
                </div>
              )}

              {dynamicAbha ? (
                <Popover
                  content={
                    <AbhaCountPopoverContent
                      patientId={details?.patient}
                      vitals={vitals}
                      abhaAddress={dynamicAbha}
                      onAddMedicalRecords={() => setFileUploadModal(true)}
                      onCreateConsent={() => setCreateConsentModalOpen(true)}
                      onClose={() => setAbhaPopoverVisible(false)}
                    />
                  }
                  title={null}
                  trigger="click"
                  open={abhaPopoverVisible}
                  onOpenChange={setAbhaPopoverVisible}
                  placement="bottomRight"
                  overlayStyle={{ borderRadius: "16px" }}
                  styles={{ body: { borderRadius: "16px", padding: "16px" } }}
                >
                  <div className="pd-chip pd-chip--abha" onClick={() => setAbhaPopoverVisible(true)}>
                    <img src={ABHALinkedLogo} alt="ABHA Linked Logo" draggable="false" onContextMenu={(e) => e.preventDefault()} />
                    <span>{historyList.length} Count</span>
                    <ChipArrow color="#0F172A" />
                  </div>
                </Popover>
              ) : (
                <div className="pd-chip pd-chip--notlinked">
                  <img src={ABHALinkedLogo} alt="ABHA Logo" draggable="false" onContextMenu={(e) => e.preventDefault()} />
                  <span>Not Linked</span>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#991B1B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path>
                    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>
                    <line x1="2" y1="2" x2="22" y2="22"></line>
                  </svg>
                </div>
              )}
            </div>
          </div>

          <div className="pd-header-actions">
            {rearrangeMode && (
              <button
                type="button"
                className="pd-ghost-btn"
                onClick={() => setCardOrder(DEFAULT_CARD_ORDER)}
              >
                Reset order
              </button>
            )}
            <button
              type="button"
              className={`pd-ghost-btn ${rearrangeMode ? "is-active" : ""}`}
              onClick={() => setRearrangeMode((v) => !v)}
            >
              {rearrangeMode ? <CheckOutlined /> : <AppstoreOutlined />}
              {rearrangeMode ? "Done" : "Rearrange cards"}
            </button>
            <Popover
              content={
                <AdjustViewPopoverContent
                  viewLayout={viewLayout}
                  setViewLayout={setViewLayout}
                  onClose={() => setAdjustViewPopoverVisible(false)}
                />
              }
              title={null}
              trigger="click"
              open={adjustViewPopoverVisible}
              onOpenChange={setAdjustViewPopoverVisible}
              placement="bottomRight"
              overlayStyle={{ borderRadius: "16px" }}
              styles={{ body: { borderRadius: "16px", padding: "16px" } }}
            >
              <button type="button" className="pd-ghost-btn">
                <AppstoreOutlined />
                Adjust View
              </button>
            </Popover>
          </div>
        </header>

        {/* ============================= GRID ============================= */}
        <div className={`pd-grid pd-layout-${viewLayout}`}>
          {/* ---------------- Hero Section: (Left: Buttons & Last Record ~58%) + (Right: EHR Documents / ABHA ~42%) ---------------- */}
          <div className="pd-hero-row">
            {/* LEFT HERO CARD: Quick Buttons + Check Last Record (Takes ~58% of total width) */}
            <div
              className="pd-card pd-card--quick-hero"
              style={{
                backgroundColor: "#fff",
                borderRadius: "16px",
                padding: "18px 20px",
                boxShadow: "0 2px 10px rgba(15, 76, 158, 0.06)",
                display: "flex",
                flexDirection: "row",
                alignItems: "stretch",
                gap: "18px",
              }}
            >
              {/* LEFT SUB-COLUMN: Buttons (Open Draft, Last Case follow up, Dental Chart) */}
              <div
                className="pd-hero-buttons-col"
                style={{
                  flex: "0 0 185px",
                  minWidth: "165px",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  gap: "10px",
                }}
              >
                {hasDraft ? (
                  <Button
                    className="pd-btn pd-btn--draft"
                    style={{
                      height: "44px",
                      borderRadius: "8px",
                      fontWeight: 600,
                      fontSize: "14px",
                      backgroundColor: "#10B981",
                      borderColor: "#10B981",
                      color: "#fff",
                    }}
                    block
                    onClick={handleCaseStudyAction}
                  >
                    Open Draft
                  </Button>
                ) : (
                  <Button
                    className="pd-btn pd-btn--primary"
                    style={{
                      height: "44px",
                      borderRadius: "8px",
                      fontWeight: 600,
                      fontSize: "14px",
                      backgroundColor: "#0ea5e9",
                      borderColor: "#0ea5e9",
                      color: "#fff",
                    }}
                    block
                    icon={<PlusOutlined />}
                    onClick={handleCaseStudyAction}
                  >
                    New Case Study
                  </Button>
                )}

                {historyList.length > 0 && (
                  <Button
                    className="pd-btn pd-btn--outline"
                    style={{
                      height: "44px",
                      borderRadius: "10px",
                      fontWeight: 600,
                      fontSize: "13.5px",
                      color: "#0284c7",
                      borderColor: "#0284c7",
                      backgroundColor: "#fff",
                    }}
                    block
                    icon={<ClockCircleOutlined />}
                    onClick={handleRepeatLastCase}
                    loading={loadingLastCase}
                  >
                    Last Case follow up
                  </Button>
                )}


                <Button
                  className="pd-btn pd-btn--outline"
                  style={{
                    height: "44px",
                    borderRadius: "10px",
                    fontWeight: 600,
                    fontSize: "13.5px",
                    color: "#0F9D78",
                    borderColor: "#0F9D78",
                    backgroundColor: "#fff",
                  }}
                  block
                  onClick={() => navigate(DENTAL_CHART_ROUTE(patientId || details?.patient || details?.id))}
                >
                  Dental Chart
                </Button>
              </div>

              {/* RIGHT SUB-COLUMN: Check last record */}
              <div
                className="pd-hero-record-col"
                style={{
                  flex: "1 1 auto",
                  minWidth: 0,
                  display: "flex",
                  flexDirection: "column",
                  borderLeft: "1px solid #e2e8f0",
                  paddingLeft: "18px",
                }}
              >
                <div style={{ marginBottom: "10px", textAlign: "left", display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "8px" }}>
                  <div>
                    <h6
                      style={{
                        margin: 0,
                        color: "#0F172A",
                        fontSize: "15px",
                        fontWeight: 600,
                        fontFamily: "Roboto",
                        lineHeight: "1.2",
                        letterSpacing: "-0.01em",
                      }}
                    >
                      Check last record
                    </h6>
                  {historyList.length > 0 && (() => {
                    const latestRx = historyList[0];
                    const latestDateRaw =
                      latestRx?.submitted_at ||
                      latestRx?.created_at ||
                      latestRx?.date ||
                      latestRx?.created ||
                      latestRx?.prescription?.created_at ||
                      latestRx?.prescription?.submitted_at ||
                      (latestRx?.submittedAt > 0 ? new Date(latestRx.submittedAt).toISOString() : null);

                    const hasValidDate = Boolean(latestDateRaw && dayjs(latestDateRaw).isValid());
                    const hasTime = typeof latestDateRaw === 'string' && (latestDateRaw.includes(':') || latestDateRaw.includes('T'));

                    return (
                      <div
                        style={{
                          color: "#64748B",
                          fontSize: "12px",
                          fontWeight: 500,
                          fontFamily: "Roboto",
                          marginTop: "3px",
                          display: "flex",
                          alignItems: "center",
                          gap: "6px",
                        }}
                      >
                        <span>{hasValidDate ? dayjs(latestDateRaw).format("D/M/YYYY") : "--"}</span>
                        {hasValidDate && hasTime && (
                          <span style={{ color: "#2563EB", fontWeight: 600, fontSize: "11px" }}>
                            • {dayjs(latestDateRaw).format("h:mm A")}
                          </span>
                        )}
                      </div>
                    );
                  })()}
                  </div>
                  {historyList.length > 0 && (
                    <Button
                      type="primary"
                      icon={<PrinterOutlined style={{ fontSize: "14px", color: "#FFFFFF" }} />}
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowPrescriptionHistory(true);
                      }}
                      style={{
                        height: "32px",
                        borderRadius: "8px",
                        backgroundColor: "#0284c7",
                        borderColor: "#0284c7",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "6px",
                        fontWeight: 600,
                        fontSize: "12.5px",
                        padding: "0 12px",
                        boxShadow: "0 2px 6px rgba(2, 132, 199, 0.25)",
                        color: "#FFFFFF",
                        cursor: "pointer"
                      }}
                    >
                      Print
                    </Button>
                  )}
                </div>

                {historyList.length > 0 ? (
                  <div
                    style={{
                      width: "100%",
                      flex: 1,
                      borderRadius: "8px",
                      border: "1px solid #bae6fd",
                      overflow: "hidden",
                      cursor: "pointer",
                      position: "relative",
                      display: "flex",
                      flexDirection: "column",
                      backgroundColor: "#fff",
                      minHeight: "175px",
                      boxShadow: prescriptionCardHover ? "0 4px 12px rgba(14, 165, 233, 0.15)" : "none",
                      transition: "all 0.2s ease-in-out",
                    }}
                    onClick={() => setShowPrescriptionHistory(true)}
                    onMouseEnter={() => setPrescriptionCardHover(true)}
                    onMouseLeave={() => setPrescriptionCardHover(false)}
                  >
                    {/* Rx Header */}
                    <div style={{ borderBottom: "2px solid #0ea5e9", padding: "8px 12px", backgroundColor: "#f8fafc" }}>
                      <div style={{ fontWeight: 700, fontSize: "12.5px", color: "#1e3a8a" }}>
                        Dr. {historyList[0]?.prescription?.doctor_name || historyList[0]?.doctor?.name || "Doctor"}
                      </div>
                      <div style={{ fontSize: "10px", color: "#64748b" }}>
                        REG NO: {historyList[0]?.prescription?.doctor_reg_no || "N/A"}
                      </div>
                    </div>

                    {/* Rx Content */}
                    <div style={{ padding: "8px 12px", flex: 1, fontSize: "11px", display: "flex", flexDirection: "column", gap: "5px" }}>
                      <table style={{ width: "100%", borderCollapse: "collapse" }}>
                        <tbody>
                          <tr>
                            <td style={{ color: "#64748b", width: "75px", padding: "2px 0" }}>Date & Time</td>
                            <td style={{ color: "#0f172a", fontWeight: 500 }}>: {(() => {
                              const latestRx = historyList[0];
                              const latestDateRaw =
                                latestRx?.submitted_at ||
                                latestRx?.created_at ||
                                latestRx?.date ||
                                latestRx?.created ||
                                latestRx?.prescription?.created_at ||
                                latestRx?.prescription?.submitted_at ||
                                (latestRx?.submittedAt > 0 ? new Date(latestRx.submittedAt).toISOString() : null);
                              if (!latestDateRaw || !dayjs(latestDateRaw).isValid()) return "--";
                              const hasTime = typeof latestDateRaw === 'string' && (latestDateRaw.includes(':') || latestDateRaw.includes('T'));
                              return hasTime ? dayjs(latestDateRaw).format("DD MMM YYYY, h:mm A") : dayjs(latestDateRaw).format("DD MMM YYYY");
                            })()}</td>
                          </tr>
                          <tr>
                            <td style={{ color: "#64748b", padding: "2px 0" }}>Diagnosis</td>
                            <td style={{ color: "#0f172a", fontWeight: 600 }}>: {(() => {
                              const latestRx = historyList[0];
                              const rawDx =
                                latestRx?.diagnosis_data ||
                                latestRx?.prescription?.diagnosis_data ||
                                latestRx?.prescription?.diagnosis ||
                                latestRx?.diagnosis ||
                                latestRx?.prescription_data?.diagnosis;
                              if (!rawDx) return "General Consultation";
                              if (typeof rawDx === "string") return rawDx.trim() || "General Consultation";
                              if (Array.isArray(rawDx) && rawDx.length > 0) {
                                const formatted = rawDx
                                  .map(d => {
                                    if (!d) return "";
                                    if (typeof d === "string") return d.trim();
                                    if (typeof d === "object" && d !== null) {
                                      const v = d.diagnosis || d.symptomes || d.name || d.label || d.value || d.diagnosis_name || "";
                                      if (typeof v === "string") return v.trim();
                                      if (typeof v === "object" && v !== null) {
                                        return String(v.diagnosis || v.name || v.label || "").trim();
                                      }
                                      return String(v || "").trim();
                                    }
                                    return String(d || "").trim();
                                  })
                                  .filter(Boolean)
                                  .join(", ");
                                return formatted || "General Consultation";
                              }
                              return "General Consultation";
                            })()}</td>
                          </tr>
                          {historyList[0]?.prescription?.prescription?.length > 0 && (
                            <tr>
                              <td style={{ color: "#64748b", padding: "2px 0", verticalAlign: "top" }}>Medicines</td>
                              <td style={{ color: "#0f172a" }}>
                                : {historyList[0].prescription.prescription.slice(0, 3).map((m, idx) => {
                                  const comp = String(
                                    m.composition_name ||
                                    m.composition ||
                                    m.generic_name ||
                                    m.salt ||
                                    m.drug_composition ||
                                    m.data?.composition_name ||
                                    m.data?.composition ||
                                    m.additional?.composition_name ||
                                    m.additional?.composition ||
                                    ""
                                  ).trim();
                                  return (
                                    <div key={idx} style={{ fontSize: "10px", marginBottom: "2px" }}>
                                      <span style={{ fontWeight: 600 }}>• {m.drug_name || m.product_name || m.name}</span>
                                      {comp && (
                                        <div style={{ fontSize: "9.5px", color: "#475569", paddingLeft: "8px", fontWeight: 500 }}>
                                          {comp}
                                        </div>
                                      )}
                                    </div>
                                  );
                                })}
                                {historyList[0].prescription.prescription.length > 3 && (
                                  <div style={{ fontSize: "9px", color: "#0ea5e9", fontStyle: "italic", marginLeft: "6px" }}>
                                    + {historyList[0].prescription.prescription.length - 3} more
                                  </div>
                                )}
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>

                      {historyList[0]?.prescription?.vital_sign && (() => {
                        const vs = historyList[0].prescription.vital_sign;
                        const hasClinical = Object.keys(vs).some(k => k !== 'blood_group' && vs[k] !== undefined && vs[k] !== null && String(vs[k]).trim() !== '');
                        if (!hasClinical) return null;
                        return (
                          <div style={{ marginTop: "3px", borderTop: "1px dashed #e2e8f0", paddingTop: "5px" }}>
                            <span style={{ fontWeight: "700", color: "#475569", fontSize: "10px" }}>VITALS: </span>
                            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "2px", color: "#64748b" }}>
                              {vs.weight && <span>Wt: {vs.weight}{vs.weight_unit || 'kg'}</span>}
                              {((vs.high_bp && vs.low_bp) || vs.bp) && <span>BP: {vs.high_bp && vs.low_bp ? `${vs.high_bp}/${vs.low_bp}` : vs.bp}</span>}
                              {vs.pulse && <span>Pulse: {vs.pulse} bpm</span>}
                              {vs.temperature && <span>Temp: {vs.temperature}{vs.temperature_unit || '°F'}</span>}
                              {vs.spo2 && <span>SpO2: {vs.spo2}%</span>}
                              {vs.lmp && dayjs(vs.lmp).isValid() && <span>LMP: {dayjs(vs.lmp).format('DD/MM/YYYY')}</span>}
                              {vs.edo && dayjs(vs.edo).isValid() && <span>EDO: {dayjs(vs.edo).format('DD/MM/YYYY')}{calculateLmpEdoDiff(vs.lmp, vs.edo) ? ` ${calculateLmpEdoDiff(vs.lmp, vs.edo)}` : ''}</span>}
                            </div>
                          </div>
                        );
                      })()}
                    </div>

                    {/* Hover overlay mask */}
                    <div
                      style={{
                        position: "absolute",
                        inset: 0,
                        background: "rgba(15, 23, 42, 0.45)",
                        color: "#fff",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        opacity: prescriptionCardHover ? 1 : 0,
                        transition: "opacity 0.2s ease-in-out",
                        pointerEvents: "none",
                      }}
                    >
                      <FullscreenOutlined style={{ fontSize: "18px", marginBottom: "4px" }} />
                      <span style={{ fontSize: "12px", fontWeight: 500 }}>View In Full Size</span>
                    </div>

                    {loadingLastCase && (
                      <div style={{ position: "absolute", inset: 0, backgroundColor: "rgba(255,255,255,0.7)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <LoadingOutlined style={{ fontSize: 24, color: "#0ea5e9" }} />
                      </div>
                    )}
                  </div>
                ) : (
                  <div
                    style={{
                      flex: 1,
                      backgroundColor: "#f8fafc",
                      border: "1px dashed #cbd5e1",
                      borderRadius: "8px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#94a3b8",
                      minHeight: "150px",
                      fontSize: "13px",
                    }}
                  >
                    No previous records
                  </div>
                )}
              </div>
            </div>

            {/* RIGHT HERO CARD: EHR Documents / ABHA Records Switcher (Takes ~42% of total width) */}
            <div
              className="pd-card pd-card--ehr-hero"
              style={{
                backgroundColor: "#fff",
                borderRadius: "16px",
                padding: "18px 20px",
                boxShadow: "0 2px 10px rgba(15, 76, 158, 0.06)",
                display: "flex",
                flexDirection: "column",
              }}
            >
              {/* Header with Title, Count & Switcher */}
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "12px", gap: "8px", flexWrap: "wrap" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <div
                    style={{
                      width: "32px",
                      height: "32px",
                      borderRadius: "8px",
                      backgroundColor: heroRightTab === "ehr" ? "#E3F6EA" : "#EFF6FF",
                      color: heroRightTab === "ehr" ? "#16A34A" : "#2563EB",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "15px",
                      flexShrink: 0,
                    }}
                  >
                    {heroRightTab === "ehr" ? <FileTextOutlined /> : <AppstoreOutlined />}
                  </div>
                  <div>
                    <h6 style={{ margin: 0, color: "#0F172A", fontSize: "14px", fontWeight: 600, lineHeight: 1.2 }}>
                      {heroRightTab === "ehr" ? "EHR Documents" : "ABHA Health Records"}
                    </h6>
                    <p style={{ margin: "2px 0 0", color: "#64748B", fontSize: "10.5px" }}>
                      {heroRightTab === "ehr" ? "Uploaded patient files & investigations" : "Consent-based ABDM records"}
                    </p>
                  </div>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  {/* Segment toggle buttons */}
                  <div style={{ display: "inline-flex", background: "#F1F5F9", borderRadius: "8px", padding: "2px" }}>
                    <button
                      type="button"
                      onClick={() => setHeroRightTab("ehr")}
                      style={{
                        border: "none",
                        background: heroRightTab === "ehr" ? "#fff" : "transparent",
                        color: heroRightTab === "ehr" ? "#0F172A" : "#64748B",
                        fontWeight: heroRightTab === "ehr" ? 600 : 500,
                        fontSize: "11px",
                        padding: "4px 10px",
                        borderRadius: "6px",
                        cursor: "pointer",
                        boxShadow: heroRightTab === "ehr" ? "0 1px 3px rgba(0,0,0,0.08)" : "none",
                        transition: "all 0.15s ease",
                      }}
                    >
                      EHR ({allFiles.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setHeroRightTab("abha")}
                      style={{
                        border: "none",
                        background: heroRightTab === "abha" ? "#fff" : "transparent",
                        color: heroRightTab === "abha" ? "#0F172A" : "#64748B",
                        fontWeight: heroRightTab === "abha" ? 600 : 500,
                        fontSize: "11px",
                        padding: "4px 10px",
                        borderRadius: "6px",
                        cursor: "pointer",
                        boxShadow: heroRightTab === "abha" ? "0 1px 3px rgba(0,0,0,0.08)" : "none",
                        transition: "all 0.15s ease",
                      }}
                    >
                      ABHA
                    </button>
                  </div>

                  {heroRightTab === "ehr" && (
                    <Button
                      size="small"
                      type="primary"
                      icon={<PlusOutlined />}
                      style={{
                        fontSize: "11px",
                        height: "26px",
                        borderRadius: "6px",
                        backgroundColor: "#0ea5e9",
                        borderColor: "#0ea5e9",
                      }}
                      onClick={() => setFileUploadModal(true)}
                    >
                      Add
                    </Button>
                  )}
                </div>
              </div>

              {/* Body */}
              {heroRightTab === "ehr" ? (
                <div
                  className="pd-ehr-body"
                  style={{ flex: 1, display: "flex", flexDirection: "column" }}
                  onDragOver={handleFileDragOver}
                  onDragLeave={handleFileDragLeave}
                  onDrop={handleFileDrop}
                >
                  {isCardDragActive && (
                    <div className="pd-drop-overlay">
                      <UploadOutlined />
                      <span>Drop file here to upload</span>
                    </div>
                  )}

                  <input
                    type="file"
                    id="ehr-card-file-input"
                    style={{ display: "none" }}
                    accept="application/pdf,image/*"
                    onChange={handleFileInputChange}
                    disabled={directUploadLoading}
                  />

                  {directUploadLoading && (
                    <div className="pd-uploading">
                      <LoadingOutlined spin /> Uploading document...
                    </div>
                  )}

                  {allFiles.length > 0 ? (
                    <div
                      className="pd-file-list"
                      style={{
                        flex: 1,
                        maxHeight: "185px",
                        overflowY: "auto",
                        paddingRight: "4px",
                        display: "flex",
                        flexDirection: "column",
                        gap: "8px",
                      }}
                    >
                      {allFiles.slice(0, 6).map((each, index) => {
                        const fileName = getFileName(each);
                        const isPdf = fileName.toLowerCase().endsWith(".pdf");
                        const docType = each.document_type;
                        const canExport = docType === "prescription" || docType === "lab_report" || !docType;
                        const rawFileId = each.id || each.file_id;
                        const openFile = () => {
                          const url = getFileUrl(each);
                          if (url) window.open(url, "_blank");
                        };

                        return (
                          <div key={index} className="pd-file-row" style={{ padding: "6px 10px" }}>
                            <div className="pd-file-main" onClick={openFile}>
                              <div className={`pd-file-icon ${isPdf ? "pd-file-icon--pdf" : "pd-file-icon--img"}`} style={{ width: "30px", height: "30px" }}>
                                {isPdf ? <FilePdfOutlined /> : <FileImageOutlined />}
                              </div>
                              <div className="pd-file-text" style={{ minWidth: 0, flex: 1 }}>
                                <div className="pd-file-name" style={{ maxWidth: "160px", fontSize: "11.5px" }}>{fileName}</div>
                                <div className="pd-file-meta" style={{ fontSize: "9.5px" }}>
                                  {each.date ? dayjs(each.date).format("DD/MM/YYYY") : dayjs().format("DD/MM/YYYY")} · {getDocTypeLabel(each, isPdf)}
                                </div>
                              </div>
                            </div>
                            <div className="pd-file-actions">
                              {canExport ? (
                                <Button
                                  size="small"
                                  className="pd-file-action"
                                  loading={exportLoading && exportingFileId === rawFileId}
                                  onClick={() => handleExportFile(each)}
                                >
                                  Export
                                </Button>
                              ) : (
                                <Button size="small" className="pd-file-action pd-file-action--view" onClick={openFile}>
                                  View
                                </Button>
                              )}
                              {rawFileId && (
                                <Popconfirm
                                  title="Delete file?"
                                  onConfirm={() => handleDeleteFile(rawFileId)}
                                  okText="Yes"
                                  cancelText="No"
                                >
                                  <button
                                    type="button"
                                    className="pd-file-del-btn"
                                    title="Delete file"
                                    disabled={deletingFileId === rawFileId}
                                  >
                                    <DeleteOutlined />
                                  </button>
                                </Popconfirm>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div
                      className="pd-dropzone"
                      style={{
                        flex: 1,
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        minHeight: "150px",
                        padding: "16px",
                      }}
                      onClick={() => !directUploadLoading && document.getElementById("ehr-card-file-input").click()}
                    >
                      <UploadOutlined style={{ fontSize: 24, color: "#94A3B8", marginBottom: "4px" }} />
                      <span style={{ fontSize: "12px", color: "#334155", fontWeight: 600 }}>Drop files here or click to browse</span>
                      <small style={{ color: "#94a3b8", fontSize: "10px" }}>Supports PDF, JPG, PNG, JPEG (Max 10MB)</small>
                    </div>
                  )}
                </div>
              ) : (
                <div style={{ flex: 1, maxHeight: "195px", overflowY: "auto", borderRadius: "8px" }}>
                  <AbhaHealthRecordsPanel
                    patientId={details?.patient}
                    patientDetails={{ ...details, ...vitals }}
                    abhaAddressOverride={dynamicAbha}
                  />
                </div>
              )}
            </div>
          </div>

          {/* ---------------- ABHA Health Records ---------------- */}
          {heroRightTab !== "abha" && (
            <CardShell {...cardProps("abha")} flush>
              <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
                <AbhaHealthRecordsPanel
                  patientId={details?.patient}
                  patientDetails={{ ...details, ...vitals }}
                  abhaAddressOverride={dynamicAbha}
                />
              </div>
            </CardShell>
          )}

          {/* ---------------- Vitals Trends ---------------- */}
          <CardShell
            {...cardProps("trends")}
            title="Vitals Trends"
            icon={<HeartOutlined />}
            iconBg="#E4F0FF"
            iconColor="#0F6BC7"
            actions={
              <>
                <button type="button" className="pd-icon-btn" aria-label="View more trends" onClick={() => setShowVitalTrendsModal(true)}>
                  <EyeOutlined />
                </button>
                <button type="button" className="pd-icon-btn" aria-label="Add vitals" onClick={() => setVitalModal(true)}>
                  <PlusOutlined />
                </button>
              </>
            }
          >
            <div className="pd-trend-toolbar">
              <div className="pd-legend" style={{ marginLeft: 0 }}>
                {VITALS_SERIES.map((s) => (
                  <button
                    key={s.name}
                    type="button"
                    className={`pd-legend-chip ${hiddenSeries[s.name] ? "is-off" : ""}`}
                    onClick={() => setHiddenSeries((prev) => ({ ...prev, [s.name]: !prev[s.name] }))}
                  >
                    <i style={{ background: s.color }} />
                    {s.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="pd-chart">
              {vitalsChart ? (
                <HighchartsReact key={`vitals-${chartKey}`} highcharts={Highcharts} options={vitalsChart} />
              ) : (
                <div className="pd-empty">No vitals data available to trend</div>
              )}
            </div>
          </CardShell>

          {/* ---------------- Investigation Trends ---------------- */}
          <CardShell
            {...cardProps("investigations")}
            title="Investigation Trends"
            icon={<ExperimentOutlined />}
            iconBg="#F3E8FF"
            iconColor="#7E22CE"
          >
            <div className="pd-trend-toolbar">
              <div className="pd-tabs">
                {Object.entries(INVESTIGATION_TABS).map(([key, tab]) => (
                  <button
                    key={key}
                    type="button"
                    className={`pd-tab ${activeInvestigationTab === key ? "is-active" : ""}`}
                    onClick={() => setActiveInvestigationTab(key)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <div className="pd-legend">
                {(INVESTIGATION_TABS[activeInvestigationTab] || INVESTIGATION_TABS.cbc).series.map((s) => (
                  <button
                    key={s.name}
                    type="button"
                    className={`pd-legend-chip ${hiddenInvestigationSeries[s.name] ? "is-off" : ""}`}
                    onClick={() => setHiddenInvestigationSeries((prev) => ({ ...prev, [s.name]: !prev[s.name] }))}
                  >
                    <i style={{ background: s.color }} />
                    {s.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="pd-chart">
              {investigationChart ? (
                <HighchartsReact key={`investigation-${chartKey}`} highcharts={Highcharts} options={investigationChart} />
              ) : (
                <div className="pd-empty">No investigation trends available</div>
              )}
            </div>
          </CardShell>

          {/* ---------------- Vaccination Chart ---------------- */}
          <CardShell
            {...cardProps("vaccination")}
            title="Vaccination Chart"
            icon={<SyringeIcon />}
            iconBg="#E4F0FF"
            iconColor="#0F6BC7"
          >
            {vaccinationItems.length > 0 ? (
              <>
                <div className="pd-vax-summary">
                  <ProgressRing percent={vaccinePercent} />
                  <div>
                    <div className="pd-vax-title">
                      {vaccinesDone} of {vaccinesTotal} doses complete
                    </div>
                    <div className="pd-vax-sub">
                      {nextDue ? `Next due: ${typeof nextDue?.name === "object" && nextDue?.name !== null ? (nextDue.name.name || nextDue.name.diagnosis || "Vaccine") : (nextDue?.name || "Vaccine")} (${dayjs(nextDue?.date).isValid() ? dayjs(nextDue?.date).format("DD MMM YYYY") : (nextDue?.date || "")})` : "No upcoming visit scheduled"}
                    </div>
                  </div>
                </div>

                <div className="pd-timeline">
                  {vaccinationItems.map((item, idx) => (
                    <div key={idx} className={`pd-timeline-item ${item.status === "upcoming" ? "pd-timeline-item--upcoming" : ""}`}>
                      <div style={{ minWidth: 0 }}>
                        <div className="pd-timeline-name">
                          {typeof item?.name === "object" && item?.name !== null
                            ? (item.name.diagnosis || item.name.name || item.name.label || "General Visit")
                            : String(item?.name || "General Visit")}
                        </div>
                        <div className="pd-timeline-date">{dayjs(item.date).isValid() ? dayjs(item.date).format("DD MMM YYYY") : item.date}</div>
                      </div>
                      <span className={`pd-pill ${item.status === "upcoming" ? "pd-pill--upcoming" : "pd-pill--done"}`}>
                        {item.status === "upcoming" ? "Upcoming" : "Completed"}
                      </span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="pd-empty">No vaccination history found</div>
            )}

            <div className="pd-card-footer">
              <Button
                className="pd-link-btn"
                block
                onClick={() => {
                  const targetPid = patientId || details?.patient || details?.id;
                  const apptParam = appointmentId ? `&appointmentId=${appointmentId}` : "";
                  navigate(`/patient-profile/details/vaccination?patientId=${targetPid}${apptParam}`);
                }}
              >
                Go to Vaccination Chart <RightOutlined style={{ fontSize: 10 }} />
              </Button>
            </div>
          </CardShell>

          {/* ---------------- Growth Chart ---------------- */}
          <CardShell
            {...cardProps("growth")}
            title="Growth Chart"
            icon={<RiseOutlined />}
            iconBg="#E3F6EA"
            iconColor="#16A34A"
          >
            <div className="pd-chart" style={{ minHeight: 200 }}>
              {growthChart ? (
                <HighchartsReact key={chartKey} highcharts={Highcharts} options={growthChart} />
              ) : (
                <div className="pd-empty">No growth data available</div>
              )}
            </div>
            <div className="pd-card-footer">
              <Button
                className="pd-link-btn"
                block
                onClick={() => navigate(GROWTH_CHART_ROUTE(patientId))}
              >
                Go to Growth Chart <RightOutlined style={{ fontSize: 10 }} />
              </Button>
            </div>
          </CardShell>

          {/* ---------------- Dental Chart ---------------- */}
          <CardShell
            {...cardProps("dental")}
            title="Dental Chart"
            icon={<DentalIcon />}
            iconBg="#E8F7F3"
            iconColor="#0F9D78"
          >
            {dentalData.procedures.length > 0 ? (
              <>
                <div className="pd-dental-summary">
                  <div className="pd-dental-progress">
                    <svg viewBox="0 0 52 52">
                      <circle cx="26" cy="26" r="20" fill="none" stroke="#D1FAE5" strokeWidth="5" />
                      <circle
                        cx="26"
                        cy="26"
                        r="20"
                        fill="none"
                        stroke="#10B981"
                        strokeWidth="5"
                        strokeLinecap="round"
                        strokeDasharray={2 * Math.PI * 20}
                        strokeDashoffset={(2 * Math.PI * 20) * (1 - dentalData.percent / 100)}
                        transform="rotate(-90 26 26)"
                      />
                    </svg>
                    <span>{dentalData.percent}%</span>
                  </div>

                  <div>
                    <div className="pd-dental-title">
                      {dentalData.completedCount} of {dentalData.totalCount} Planned Procedures Complete
                    </div>
                    <div className="pd-dental-sub">
                      {dentalData.nextVisit && dayjs(dentalData.nextVisit).isValid()
                        ? `Next visit in ${Math.max(0, dayjs(dentalData.nextVisit).diff(dayjs(), "days"))} days`
                        : dentalData.nextVisit
                          ? `Next visit: ${dentalData.nextVisit}`
                          : "No upcoming visit scheduled"}
                    </div>
                  </div>
                </div>

                <div className="pd-dental-list">
                  {dentalData.procedures.slice(0, 3).map((item, index) => (
                    <div
                      key={`${item.name}-${index}`}
                      className={`pd-dental-item ${item.status === "upcoming" ? "pd-dental-item--upcoming" : ""}`}
                    >
                      <span className="pd-dental-dot" />

                      <div className="pd-dental-item-content">
                        <div className="pd-dental-item-title">
                          {item.name}{item.tooth ? ` - Tooth ${item.tooth}` : ""}
                        </div>
                        <div className="pd-dental-item-meta">
                          {item.status === "upcoming"
                            ? item.dueDate && dayjs(item.dueDate).isValid()
                              ? `Due ${dayjs(item.dueDate).format("DD MMM YYYY")}`
                              : item.visit || "Upcoming procedure"
                            : item.date && dayjs(item.date).isValid()
                              ? `Started ${dayjs(item.date).format("DD MMM YYYY")}`
                              : item.visit || "Completed procedure"}
                        </div>
                      </div>

                      <span
                        className={`pd-dental-status ${
                          item.status === "upcoming"
                            ? "pd-dental-status--upcoming"
                            : "pd-dental-status--completed"
                        }`}
                      >
                        {item.status === "upcoming" ? "Upcoming" : "Completed"}
                      </span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="pd-empty">No dental treatment data available</div>
            )}

            <div className="pd-card-footer">
              <Button
                className="pd-link-btn"
                block
                onClick={() => navigate(DENTAL_CHART_ROUTE(patientId))}
              >
                Go to Dental Chart <RightOutlined style={{ fontSize: 10 }} />
              </Button>
            </div>
          </CardShell>

          {/* ---------------- Visit History ---------------- */}
          <CardShell
            {...cardProps("visits")}
            title="Visit History"
            subtitle="Past Records for this patient"
            icon={<HistoryOutlined />}
            iconBg="#F0E8FF"
            iconColor="#7C3AED"
          >
            {historyList.length > 0 ? (
              <div className="pd-visit-list">
                {historyList.slice(0, 3).map((record, idx) => (
                  <button
                    key={record.id || idx}
                    type="button"
                    className="pd-visit-row"
                    onClick={() => setShowPrescriptionHistory(true)}
                  >
                    <span className="pd-file-icon pd-file-icon--pdf">
                      <FilePdfOutlined />
                    </span>
                    <span>
                      <span className="pd-visit-date">{dayjs(record.created_at || record.date).format("DD/MM/YYYY")}</span>
                      <span className="pd-visit-type">· RX</span>
                    </span>
                    <span className="pd-chevron">
                      <RightOutlined />
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <div className="pd-empty">No previous records</div>
            )}
          </CardShell>
        </div>
      </div>

      {/* ============================ MODALS ============================ */}
      <VitalModal
        open={vitalModal}
        onClose={() => {
          setVitalModal(false);
        }}
        patient={details?.patient}
        afterSubmitCallback={fetchVitals}
        extraFileList={extraFileList}
        extraFileId={extraFileId}
        fetchExtraFiles={fetchExtraFiles}
        fileHistory={fileHistory}
      />
      <TemplateDrawer
        onClose={() => {
          setTemplateDrawer(false);
        }}
        open={templateDrawer}
        handleSelectTemplate={handleSelectTemplate}
      />

      <Modal
        open={templateModal}
        onCancel={() => {
          setTemplateModal(false);
        }}
        okText={"Submit"}
        title={
          <div className="w-100 d-flex justify-content-between ">
            <div> Create Template </div>
            <div style={{ fontSize: "14px" }} className=" pr-4">
              <a href="https://www.youtube.com/watch?v=8h0RnWdvoeE" target="_blank" rel="noopener noreferrer" className="">
                <YoutubeFilled className="mx-1" style={{ color: "#FE0000" }} />
                Need Help?
              </a>
            </div>
          </div>
        }
        okButtonProps={{
          type: "primary",
          form: "templateForm",
          htmlType: "submit",
          loading: templateLoading,
        }}
      >
        <Form form={form} id="templateForm" onFinish={saveTemplate}>
          <Form.Item name={"title"} rules={[{ required: true, message: "Template name is required!" }]}>
            <Input className="w-100 mt-2" placeholder="Name of the Complaint, Symptoms, Disease, Disorder" />
          </Form.Item>
        </Form>
        <div className="details_card p-2 mt-3 th-br-8">
          <p className="th-fw-500 th-14 m-0">Template Summary</p>
          <hr className="m-0" />
          <div className="th-12">
            <p className="mt-2 th-12">
              <span className="th-fw-500">Complaint/ Symptoms-</span>{" "}
              {templateDetails?.prescription?.symptoms?.map((symptom) => formatSymptomDisplay(symptom)).join(", ")}
            </p>
            <p className="mt-1 th-12">
              <span className="th-fw-500">Diagnosis-</span> {templateDetails?.prescription?.diagnosis?.toString()}
            </p>
            <p className="mt-1 th-12">
              <span className="th-fw-500">Medicine-</span>{" "}
              {templateDetails?.prescription?.prescription?.map((each) => each?.drug_name)?.toString()}
            </p>
            <p className="mt-1 th-12">
              <span className="th-fw-500">Diagnostic-</span> {templateDetails?.prescription?.lab_test?.map((e) => e?.name)?.toString()}
            </p>
            <p className="mt-1 th-12">
              <span className="th-fw-500">Instruction-</span> {templateDetails?.prescription?.instruction?.toString()}
            </p>
          </div>
        </div>
      </Modal>

      <AnatomyDrawer showAnatomyDrawer={showAnatomyDrawer} setShowAnatomyDrawer={setShowAnatomyDrawer} />

      {paymentModal && (
        <PaymentModal
          open={paymentModal}
          onClose={() => {
            setPaymentModal(false);
            setSkipOption({
              skip: false,
              skipCallback: null,
            });
          }}
          appointment={{
            ...details,
            patient__first_name: details?.patient__first_name || details?.first_name || vitals?.first_name,
            patient__last_name: details?.patient__last_name || details?.last_name || vitals?.last_name,
            patient__contact: details?.patient__contact || details?.contact || vitals?.contact,
            is_clinic_booking: details?.is_clinic_booking ?? true,
          }}
          showAppointmentType={true}
          successCallBack={() => {
            if (typeof fetchQueue === "function") fetchQueue();
          }}
          skip={skipOption.skip}
          skipCallback={skipOption.skipCallback}
        />
      )}
      {fileUploadModal && (
        <FileUploadModal
          open={fileUploadModal}
          onClose={() => {
            setFileUploadModal(false);
            setDroppedFile(null);
          }}
          handleSubmit={handleSubmitFiles}
          patientId={details?.patient}
          extraFileId={extraFileId}
          extraFileList={extraFileList}
          fetchExtraFiles={fetchExtraFiles}
          initialFile={droppedFile}
        />
      )}
      {editPatientModal && (
        <EditPatientModal
          successCallBack={fetchQueue}
          patient={details?.patient}
          onClose={() => setEditPatientModal(false)}
          open={editPatientModal}
          isClinicBooking={details?.is_clinic_booking}
        />
      )}
      {createConsentModalOpen && (
        <CreateConsentModal
          open={createConsentModalOpen}
          onClose={() => setCreateConsentModalOpen(false)}
          patientId={details?.patient}
          patientName={fullName}
        />
      )}

      {/* Visit history / last prescriptions */}
      <Modal
        open={showPrescriptionHistory}
        onCancel={() => setShowPrescriptionHistory(false)}
        footer={null}
        width="90vw"
        closable={false}
        styles={{
          body: { padding: 0, borderRadius: "12px", overflow: "hidden", height: "85vh" },
          content: { padding: 0 },
        }}
        destroyOnHidden
      >
        <PrescriptionHistory
          history={prescriptionHistory}
          patient={{
            id: details?.patient || details?.id || vitals?.id,
            first_name: vitals?.first_name || details?.first_name || details?.patient__first_name || (details?.patient_name ? details.patient_name.split(' ')[0] : '') || '',
            last_name: vitals?.last_name || details?.last_name || details?.patient__last_name || (details?.patient_name ? details.patient_name.split(' ').slice(1).join(' ') : '') || '',
            middle_name: vitals?.middle_name || details?.middle_name || details?.patient__middle_name || '',
            name: fullName.trim() || details?.name || details?.patient_name || [details?.first_name || details?.patient__first_name, details?.last_name || details?.patient__last_name].filter(Boolean).join(' ').trim(),
            age: vitals?.age ?? details?.age ?? details?.patient__age,
            gender: vitals?.gender || details?.gender || details?.patient__gender,
            contact: details?.contact || details?.patient__contact || details?.phone,
            address:
              [details?.patient__address || details?.address, details?.patient__city || details?.city, details?.patient__state || details?.state, details?.patient__pincode || details?.pincode]
                .filter(Boolean)
                .join(", ") || details?.patient__address || details?.address || '',
            blood_group: vitals?.blood_group || details?.blood_group || details?.patient__blood_group,
            referred_by: vitals?.referred_by || details?.referred_by || details?.patient__referred_by,
            uhid: details?.uhid || details?.patient__uhid,
            abha_number: dynamicAbha || details?.abha_number || details?.patient__abha_number,
            avatar: vitals?.avatar || details?.avatar || details?.patient__avatar,
            prefix: vitals?.prefix || details?.prefix || details?.patient__prefix,
          }}
          setTemplateModal={setTemplateModal}
          setTemplateDetails={setTemplateDetails}
          onClose={() => setShowPrescriptionHistory(false)}
        />
      </Modal>

      {/* Past vital trend (eye icon) */}
      <Modal
        title={
          <div
            style={{
              fontFamily: "Roboto, sans-serif",
              fontWeight: 500,
              fontSize: "20px",
              lineHeight: "100%",
              letterSpacing: "-0.02em",
              color: "#0F172A",
              marginBottom: "8px",
            }}
          >
            {`Past vital trend - ${fullName.trim()}`}
          </div>
        }
        open={showVitalTrendsModal}
        onCancel={() => setShowVitalTrendsModal(false)}
        footer={null}
        width={1100}
        centered
        destroyOnHidden
        className="vital-trends-modal"
      >
        <style>{VITAL_TRENDS_MODAL_STYLES}</style>
        <VitalTrendsModalBody prescriptionHistory={prescriptionHistory} />
      </Modal>
    </div>
  );
}

export default PatientDetails;
