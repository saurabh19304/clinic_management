import React, { useState, useEffect, useRef } from "react";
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
  Tooltip,
  Empty
} from "antd";
import axios from "axios";
import html2pdf from "html2pdf.js";

import {
  CheckCircleFilled,
  ClockCircleFilled,
  SlidersOutlined,
  ExportOutlined,
  PrinterOutlined,
  PlusCircleOutlined,
  DownloadOutlined,
  UserOutlined,
  LeftOutlined,
  SaveOutlined,
  GlobalOutlined,
  DownOutlined,
} from "@ant-design/icons";
import { QRCodeSVG } from "qrcode.react";
import DoctorReferral from "../../PrescriptionModel/DoctorReferral";
import PrescriptionPreview from "../../PrescriptionModel/PrescriptionPreview";
import defaultWatermark from "../../../assest/images/default_watermark.svg";
import logo from "../../../assest/images/welldone.png";
import AddVaccinationform from "./AddVaccinationform";
import dayjs from "dayjs";
import {
  getMilestoneLabel,
  defaultMilestoneForSeq,
  getMilestoneDays,
  validateVaccinationInput,
  resolveIdFromList,
} from "./vaccinationUtils";

const { Text } = Typography;

const DEFAULT_MANUFACTURERS = [
  { value: "Serum Institute of India", label: "Serum Institute of India (SII)" },
  { value: "Bharat Biotech", label: "Bharat Biotech" },
  { value: "GlaxoSmithKline", label: "GlaxoSmithKline (GSK)" },
  { value: "Sanofi Pasteur", label: "Sanofi Pasteur" },
  { value: "Biological E. Limited", label: "Biological E. Limited" },
  { value: "Panacea Biotec", label: "Panacea Biotec" },
  { value: "Pfizer", label: "Pfizer" },
  { value: "Zydus Lifesciences", label: "Zydus Lifesciences" },
  { value: "Merck & Co. (MSD)", label: "Merck & Co. (MSD)" },
  { value: "Indian Immunologicals Limited", label: "Indian Immunologicals Limited" },
];

const DEFAULT_BRANDS = [
  { value: "Tubervac", label: "Tubervac (BCG)" },
  { value: "GeneVac-B", label: "GeneVac-B (Hep B)" },
  { value: "BOPV", label: "BOPV (Polio)" },
  { value: "Triple Antigen", label: "Triple Antigen (DTP)" },
  { value: "HibPRO", label: "HibPRO (Hib)" },
  { value: "Prevenar 13", label: "Prevenar 13 (PCV)" },
  { value: "Easyfour", label: "Easyfour / Easyfive" },
  { value: "Rotavac", label: "Rotavac" },
  { value: "Rotasiil", label: "Rotasiil" },
  { value: "Tresivac", label: "Tresivac (MMR)" },
  { value: "Priorix", label: "Priorix (MMR)" },
  { value: "Typbar TCV", label: "Typbar TCV" },
  { value: "Havrix", label: "Havrix (Hep A)" },
  { value: "Variped", label: "Variped (Varicella)" },
  { value: "Gardasil", label: "Gardasil (HPV)" },
  { value: "Fluarix", label: "Fluarix (Flu)" },
  { value: "Boostrix", label: "Boostrix (Tdap)" },
];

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

/** Custom Cell Renderer for a Vaccine Dose (Completely Filled with Color, No Hover Effect) */
const DoseCell = ({ dose }) => {
  if (!dose) return <div style={{ minHeight: 64, width: "100%", height: "100%", background: "#fff" }} />;

  const { label, date, status } = dose;
  const isVaccinated = status === "vaccinated";
  const isDue = status === "due";
  const isOverdue = status === "overdue";

  let bg = "#FFFFFF";
  let textColor = "#0F172A";
  let subtextColor = "#64748B";

  if (isVaccinated) {
    bg = "#C8F7DC";
    textColor = "#065F46";
    subtextColor = "#047857";
  } else if (isDue) {
    bg = "#FFE7CF";
    textColor = "#C2650A";
    subtextColor = "#9A3412";
  } else if (isOverdue) {
    bg = "#FFD9D9";
    textColor = "#C22B2B";
    subtextColor = "#991B1B";
  }

  return (
    <div
      style={{
        background: bg,
        padding: "12px 16px",
        minHeight: 64,
        width: "100%",
        height: "100%",
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%" }}>
        <span
          style={{
            display: "block",
            fontSize: "14px",
            fontWeight: 600,
            color: textColor,
            lineHeight: 1.2
          }}
        >
          {label}
        </span>
        {isVaccinated && (
          <CheckCircleFilled
            style={{
              color: "#059669",
              fontSize: 16,
            }}
          />
        )}
        {isDue && (
          <ClockCircleFilled
            style={{
              color: "#C2650A",
              fontSize: 14,
            }}
          />
        )}
        {isOverdue && (
          <ClockCircleFilled
            style={{
              color: "#C22B2B",
              fontSize: 14,
            }}
          />
        )}
      </div>

      {date && (
        <span
          style={{
            fontSize: "12px",
            fontWeight: isVaccinated ? 500 : 400,
            color: subtextColor,
            display: "block",
            marginTop: 4,
            lineHeight: 1.2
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
  onSaveDraft,
  onPrintPreview,
  onAddVaccination,
  filterContent,
  isFilterOpen,
  setIsFilterOpen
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
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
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
        {/* 1. Save Draft (First with hover tooltip message) */}
        <Tooltip
          title="Your changes are being saved to drafts. Feel free to exit."
          placement="top"
          color="#FFF7ED"
          overlayInnerStyle={{
            color: "#9A3412",
            borderRadius: 8,
            fontSize: 12,
            fontWeight: 500,
            border: "1px solid #FED7AA",
            boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
            padding: "6px 12px",
          }}
        >
          <Button
            className="save-draft-btn"
            icon={<ExportOutlined style={{ fontSize: 14 }} />}
            onClick={onSaveDraft}
            style={{
              borderRadius: 8,
              height: 40,
              padding: "0 18px",
              fontWeight: 600,
              color: "#1E293B",
              borderColor: "#CBD5E1",
              transition: "all 0.2s ease",
            }}
          >
            Save Draft
          </Button>
        </Tooltip>

        {/* 2. Filter */}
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
          icon={<PrinterOutlined style={{ fontSize: 15 }} />}
          onClick={onPrintPreview}
          style={{
            background: "#0052CC",
            borderRadius: 8,
            height: 40,
            padding: "0 22px",
            fontWeight: 600,
            fontSize: "14px"
          }}
        >
          Print &amp; Preview
        </Button>
      </div>
    </div>
  );
};

const DEFAULT_AGE_MILESTONES = [
  "At Birth",
  "6 weeks",
  "10 weeks",
  "14 weeks",
  "18 weeks"
];

export default function Vaccinationchart({ patientId, doctorName = "Dr. Yash Chopra" }) {
  const effectivePatientId =
    patientId ||
    new URLSearchParams(window.location.search).get("patientId") ||
    undefined;

  const [ageColumns, setAgeColumns] = useState(DEFAULT_AGE_MILESTONES);
  const [vaccineData, setVaccineData] = useState([]);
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

  // Load Patient demographics + vitals details
  const fetchVitals = async () => {
    if (!effectivePatientId) return;
    setVitalLoading(true);
    try {
      const res = await axios.get(`apiV1/patient/${effectivePatientId}/`);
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
      // 3. Build milestone mapping + a lookup from patient records by (vaccine_id, dose/sequence)
      // Record lookup keyed by (vaccineId)_(sequence) for overlaying status.
      // The master dose and the patent's scheduled dose are matched by the
      // (vaccine, sequence) pair (which the backend enforces as unique).
      const recordBySeq = new Map();
      recordsData.forEach((group) => {
        (group.doses || []).forEach((dose) => {
          recordBySeq.set(`${group.vaccine_id}_${dose.sequence}`, {
            dose,
            group,
          });
        });
      });

      // 4. Group master doses by vaccine to build the matrix rows
      const rowsByVaccine = new Map();
      masterDoses.forEach((d) => {
        if (!rowsByVaccine.has(d.vaccine)) {
          rowsByVaccine.set(d.vaccine, {
            key: d.vaccine,
            name: d.vaccine_name,
            short_name: (d.vaccine_name || "").substring(0, 8),
            totalDoses: 0,
            doses: {},
          });
        }
        rowsByVaccine.get(d.vaccine).totalDoses += 1;
      });

      // 5. For each master dose, determine its milestone column and overlay patient status
      const uniqueMilestones = new Set();

      masterDoses.forEach((d) => {
        const row = rowsByVaccine.get(d.vaccine);
        const milestone =
          getMilestoneLabel(d.age_type, d.age_value) || defaultMilestoneForSeq(d.sequence);
        uniqueMilestones.add(milestone);

        // Overlay from patient records if this vaccine/dose is scheduled for the patient
        const record = recordBySeq.get(`${d.vaccine}_${d.sequence}`) || null;

        row.doses[milestone] = {
          id: d.id,
          doseId: d.id,
          label: d.dose_name,
          dueDate: record?.dose.due_date || null,
          date: record
            ? (record.dose.status === "vaccinated"
                ? (record.dose.record?.administered_on
                    ? dayjs(record.dose.record.administered_on).format("DD MMM YYYY")
                    : dayjs().format("DD MMM YYYY"))
                : (record.dose.due_date ? dayjs(record.dose.due_date).format("DD MMM YYYY") : ""))
            : "",
          completed: !!record && record.dose.status === "vaccinated",
          status: record ? record.dose.status : "not_started",
          brand: record?.dose.record?.brand_name || record?.group.brand_name || "",
          brand_id: record?.dose.record?.brand_id || record?.group.brand_id || null,
          batch: record?.dose.record?.batch_number || record?.group.batch_number || "",
          manufacturer: record?.dose.record?.manufacturer_name || record?.group.manufacturer_name || "",
          manufacturer_id: record?.dose.record?.manufacturer_id || record?.group.manufacturer_id || null,
          route: record?.dose.record?.route || record?.group.route || "IM",
          site: record?.dose.record?.site || record?.group.site || "left_arm",
          notes: record?.dose.record?.notes || "",
          vaccineId: d.vaccine,
          patientVaccineId: record?.dose.id || null,
        };
      });

      // 6. Also include patient-scheduled vaccines that may not be in the master catalog
      recordsData.forEach((group) => {
        if (!rowsByVaccine.has(group.vaccine_id)) {
          const row = {
            key: group.vaccine_id,
            name: group.vaccine_name,
            short_name: group.short_name || (group.vaccine_name || "").substring(0, 8),
            totalDoses: group.total_doses || group.doses.length,
            doses: {},
          };
          rowsByVaccine.set(group.vaccine_id, row);
        }
        const row = rowsByVaccine.get(group.vaccine_id);
        (group.doses || []).forEach((dose) => {
          const milestone = defaultMilestoneForSeq(dose.sequence);
          if (row.doses[milestone]) return;
          uniqueMilestones.add(milestone);
          row.doses[milestone] = {
            id: dose.id,
            doseId: dose.id,
            label: dose.dose_name,
            dueDate: dose.due_date || null,
            date: dose.status === "vaccinated"
              ? (dose.record?.administered_on ? dayjs(dose.record.administered_on).format("DD MMM YYYY") : dayjs().format("DD MMM YYYY"))
              : (dose.due_date ? dayjs(dose.due_date).format("DD MMM YYYY") : ""),
            completed: dose.status === "vaccinated",
            status: dose.status || "not_started",
            brand: dose.record?.brand_name || group.brand_name || "",
            brand_id: dose.record?.brand_id || group.brand_id || null,
            batch: dose.record?.batch_number || group.batch_number || "",
            manufacturer: dose.record?.manufacturer_name || group.manufacturer_name || "",
            manufacturer_id: dose.record?.manufacturer_id || group.manufacturer_id || null,
            route: dose.record?.route || group.route || "IM",
            site: dose.record?.site || group.site || "left_arm",
            notes: dose.record?.notes || "",
            vaccineId: group.vaccine_id,
            patientVaccineId: dose.id,
          };
        });
      });

      // 7. Sort milestones chronologically and build the final data source (real data only)
      const sortedMilestones = Array.from(uniqueMilestones).sort((a, b) => getMilestoneDays(a) - getMilestoneDays(b));

      if (sortedMilestones.length > 0) {
        setAgeColumns(sortedMilestones);
      }

      const finalRows = Array.from(rowsByVaccine.values());
      setVaccineData(finalRows);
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

  useEffect(() => {
    fetchVitals();
    fetchVaccinationData();
    fetchManufacturers();
    fetchBrands();
  }, [effectivePatientId]);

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

    updateForm.setFieldsValue({
      vaccineLabel: formattedLabel,
      status: dose.status || "not_started",
      doseDate: dose.date ? dayjs(dose.date, ["DD MMM YYYY", "YYYY-MM-DD", "At birth, DD MMM YYYY"]) : dayjs(),
      brand: dose.brand || undefined,
      manufacturer: dose.manufacturer || undefined,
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
        let resolvedBrandId = resolveIdFromList(brand, brandsList);
        let resolvedManufacturerId = resolveIdFromList(manufacturer, manufacturersList);

        // Auto-infer manufacturer ID from selected brand if not explicitly resolved
        if (!resolvedManufacturerId && resolvedBrandId) {
          const matchedBrand = brandsList.find((b) => b.id === resolvedBrandId);
          if (matchedBrand && matchedBrand.manufacturer) {
            resolvedManufacturerId = matchedBrand.manufacturer;
          }
        }

        if (status === "vaccinated") {
          const patientVaccinePk = dose?.patientVaccineId || dose?.id;
          if (!patientVaccinePk) {
            message.error("Cannot find scheduled patient vaccine record. Please ensure patient schedule is loaded.");
            return;
          }

          // --- Client-side validation mirroring the backend rules ---
          const validation = validateVaccinationInput({
            administeredDay,
            dueDate: dose?.dueDate,
            batch,
            brand,
            resolvedManufacturerId,
            resolvedBrandId,
            brandsList,
          });
          if (!validation.valid) {
            message.error(validation.message);
            return;
          }

          // --- Persist to backend first, then reflect success in the UI ---
          try {
            const payload = {
              patient_vaccine: patientVaccinePk,
              brand: resolvedBrandId ?? dose.brand_id,
              batch_number: batch ? String(batch).trim() : dose.batch,
              route: route || dose.route || "IM",
              site: site || dose.site || "left_arm",
              administered_on: administeredDay.format("YYYY-MM-DD"),
              notes: notes || dose.notes || "",
            };
            if (resolvedManufacturerId || dose.manufacturer_id) {
              payload.manufacturer = resolvedManufacturerId ?? dose.manufacturer_id;
            }

            const res = await axios.post(`/apiV1/vaccination/update/`, payload);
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
        } else {
          // Non-administered status updates only affect how the dose is displayed locally
          setVaccineData((prev) =>
            prev.map((row) => {
              if (row.key === vaccineKey) {
                return {
                  ...row,
                  doses: {
                    ...row.doses,
                    [ageColumn]: {
                      ...dose,
                      status,
                      completed: status === "vaccinated",
                      date:
                        doseDate
                          ? dayjs(doseDate).format("DD MMM YYYY")
                          : dose.status === "vaccinated"
                          ? dose.date
                          : "",
                    },
                  },
                };
              }
              return row;
            })
          );
          message.info("Display status updated locally. Note: Pending statuses are scheduled based on patient DOB.");
          setIsUpdateOpen(false);
          setActiveDose(null);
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

  const onSaveDraft = () => {
    message.success("Your changes are being saved to drafts. Feel free to exit.");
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
          padding: "16px 20px",
        }
      }),
      render: (name, record) => {
        const doneCount = Object.values(record.doses).filter((d) => d.completed).length;
        return (
          <div>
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
        if (!dose) {
          return {
            style: {
              background: "#FFFFFF",
              padding: 0,
              borderRight: "1px solid #E2E8F0",
              borderBottom: "1px solid #E2E8F0"
            }
          };
        }
        if (statusFilter !== "all" && dose.status !== statusFilter) {
          return {
            style: {
              background: "#FFFFFF",
              padding: 0,
              borderRight: "1px solid #E2E8F0",
              borderBottom: "1px solid #E2E8F0"
            }
          };
        }

        let bg = "#FFFFFF";
        if (dose.status === "vaccinated") bg = "#C8F7DC";
        else if (dose.status === "due") bg = "#FFE7CF";
        else if (dose.status === "overdue") bg = "#FFD9D9";
        else if (dose.status === "not_started") bg = "#FFFFFF";

        return {
          style: {
            background: bg,
            padding: 0,
            cursor: "pointer",
            borderRight: "1px solid #E2E8F0",
            borderBottom: "1px solid #E2E8F0"
          },
          onClick: () => openUpdateModal(record.key, age, dose)
        };
      },
      render: (_, record) => {
        const dose = record.doses[age];
        if (!dose) return <div style={{ minHeight: 64, width: "100%", height: "100%" }} />;
        if (statusFilter !== "all" && dose.status !== statusFilter) {
          return <div style={{ minHeight: 64, width: "100%", height: "100%" }} />;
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
    return (
      <ConfigProvider
        theme={{
          token: {
            colorPrimary: "#0052CC",
            borderRadius: 8,
          },
        }}
      >
        <div style={{ background: "#F1F5F9", minHeight: "100vh", paddingBottom: 24 }}>
          {/* Top Action Bar (Exact Match with Image 1) */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              margin: "16px 24px",
              padding: "12px 20px",
              background: "#FFFFFF",
              borderRadius: 12,
              border: "1px solid #E2E8F0",
              boxShadow: "0 2px 8px rgba(0,0,0,0.02)"
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <Button
                icon={<LeftOutlined />}
                onClick={closePrintPreview}
                style={{ borderRadius: 8, height: 38, fontWeight: 500, color: "#1E293B" }}
              >
                Edit again
              </Button>
              <Button
                icon={<SaveOutlined />}
                onClick={() => message.success("Saved as template successfully!")}
                style={{ borderRadius: 8, height: 38, fontWeight: 500, color: "#1E293B" }}
              >
                Save as template
              </Button>
              <Button
                icon={<GlobalOutlined />}
                style={{ borderRadius: 8, height: 38, fontWeight: 500, color: "#1E293B" }}
              >
                GB English <DownOutlined style={{ fontSize: 10, marginLeft: 4 }} />
              </Button>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <Button
                onClick={() => {
                  message.success("Prescription submitted & draft saved.");
                  closePrintPreview();
                }}
                style={{ borderRadius: 8, height: 38, padding: "0 24px", fontWeight: 500, color: "#1E293B" }}
              >
                Submit
              </Button>
              <Button
                type="primary"
                icon={<PrinterOutlined />}
                loading={downloading}
                onClick={handlePrintNow}
                style={{
                  borderRadius: 8,
                  height: 38,
                  padding: "0 24px",
                  fontWeight: 600,
                  background: "#0052CC"
                }}
              >
                Submit &amp; Print
              </Button>
            </div>
          </div>

          {/* Two-Column Body: Left Preview Card, Right Doctor Referral */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 320px",
              gap: 16,
              padding: "0 24px 20px 24px",
              height: "calc(100vh - 110px)",
              overflow: "hidden"
            }}
          >
            {/* Left: Preview Heading and Centered Prescription Sheet with Scroll */}
            <div
              style={{
                background: "#FFFFFF",
                borderRadius: 12,
                padding: "16px 20px",
                border: "1px solid #E2E8F0",
                boxShadow: "0 2px 8px rgba(0,0,0,0.02)",
                display: "flex",
                flexDirection: "column",
                height: "100%",
                overflow: "hidden"
              }}
            >
              <h3 style={{ fontSize: 18, fontWeight: 700, color: "#003893", marginBottom: 12, fontFamily: "Roboto, sans-serif" }}>
                Preview
              </h3>
              <div
                className="pdf-preview-scroll-container"
                style={{
                  flex: 1,
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "flex-start",
                  overflowY: "auto",
                  overflowX: "hidden",
                  padding: "16px 12px",
                  background: "#F8FAFC",
                  borderRadius: 8
                }}
              >
                <div
                  ref={printRef}
                  style={{
                    background: "#FFFFFF",
                    display: "flex",
                    justifyContent: "center",
                    boxShadow: "0 4px 16px rgba(0,0,0,0.06)",
                    borderRadius: 4,
                    maxWidth: "100%"
                  }}
                >
                  <PrescriptionPreview
                    patient={{
                      first_name: patientdata?.first_name || "",
                      last_name: patientdata?.last_name || "",
                      gender: patientdata?.gender || "",
                      age: patientdata?.age || "",
                      id: effectivePatientId || undefined,
                    }}
                    doctor={{
                      first_name: doctorName ? doctorName.replace(/^Dr\.?\s*/i, "").split(" ")[0] : "",
                      last_name: doctorName ? doctorName.replace(/^Dr\.?\s*/i, "").split(" ").slice(1).join(" ") : "",
                    }}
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
                      spo2: "",
                      head_circumference: "",
                      lmp: "",
                      edo: "",
                    }}
                    clinicDetails={{}}
                    prescription={
                      administeredDoses.length > 0
                        ? administeredDoses.map((d) => ({
                            drug_name: d.vaccineName,
                            durationNumber: d.doseName,
                            durationUnit: `(${d.doseName})`,
                            Intake: d.site || "",
                            frequency: d.batch || "",
                          }))
                        : []
                    }
                    revisit="No Follow Up"
                    advice={[]}
                    instruction={[]}
                    format="classic"
                    pageSize="A4"
                    fontSize={14}
                    showBackground={true}
                    date={dayjs().format("D MMMM, YYYY")}
                  />
                </div>
              </div>
            </div>

            {/* Right Sidebar: Doctor Referral (Contained in Viewport) */}
            <div
              className="doctor-referral-scroll-container"
              style={{
                background: "#FFFFFF",
                borderRadius: 12,
                padding: "12px 14px",
                border: "1px solid #E2E8F0",
                boxShadow: "0 2px 8px rgba(0,0,0,0.02)",
                height: "100%",
                overflowY: "auto",
                overflowX: "hidden"
              }}
            >
              <DoctorReferral
                doctorName={doctorName || "Dr. Yash Chopra"}
                patientName={`${patientdata?.first_name ?? "Navinkumar"} ${patientdata?.last_name ?? "waghmare"}`}
              />
            </div>
          </div>
        </div>

        {/* Custom Scrollbar Styles */}
        <style>{`
          .pdf-preview-scroll-container::-webkit-scrollbar,
          .doctor-referral-scroll-container::-webkit-scrollbar {
            width: 6px;
            height: 6px;
          }
          .pdf-preview-scroll-container::-webkit-scrollbar-track,
          .doctor-referral-scroll-container::-webkit-scrollbar-track {
            background: #F1F5F9;
            border-radius: 4px;
          }
          .pdf-preview-scroll-container::-webkit-scrollbar-thumb,
          .doctor-referral-scroll-container::-webkit-scrollbar-thumb {
            background: #CBD5E1;
            border-radius: 4px;
          }
          .pdf-preview-scroll-container::-webkit-scrollbar-thumb:hover,
          .doctor-referral-scroll-container::-webkit-scrollbar-thumb:hover {
            background: #94A3B8;
          }
        `}</style>
      </ConfigProvider>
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
        {vitalLoading ? (
          <div style={{ padding: 100, textAlign: "center" }}><Spin size="large" /></div>
        ) : (
          <PatientInfoHeader
            patientName={`${patientdata?.first_name ?? "Navinkumar"} ${patientdata?.last_name ?? "waghmare"}`.trim()}
            gender={patientdata.gender || "Male"}
            age={`${patientdata.age ? Math.trunc(patientdata.age) : 22} yrs`}
            doctorName={doctorName}
            onSaveDraft={onSaveDraft}
            onPrintPreview={openPrintPreview}
            onAddVaccination={() => setOpen(true)}
            filterContent={filterContent}
            isFilterOpen={isFilterOpen}
            setIsFilterOpen={setIsFilterOpen}
          />
        )}

        {/* Matrix Card Container */}
        <div
          style={{
            background: "#fff",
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

      {/* Global CSS Overrides: Full Solid Cell Fill, Zero Margin Gap, No Row/Cell Hover Effect, Sticky Dosage Names Column */}
      <style>{`
        .vaccination-matrix-table .ant-table-tbody > tr:hover > td,
        .vaccination-matrix-table .ant-table-tbody > tr.ant-table-row:hover > td,
        .vaccination-matrix-table .ant-table-tbody > tr > td.ant-table-cell-row-hover,
        .vaccination-matrix-table .ant-table-cell-row-hover {
          background-color: transparent !important;
        }
        .vaccination-matrix-table .ant-table-cell-fix-left,
        .vaccination-matrix-table .ant-table-cell-fix-left-last,
        .vaccination-matrix-table .ant-table-tbody > tr > td:first-child {
          position: sticky !important;
          left: 0 !important;
          z-index: 3 !important;
          background-color: #E0EEFE !important;
          border-right: 1px solid #C7DDFD !important;
          padding: 16px 20px !important;
        }
        .vaccination-matrix-table .ant-table-tbody > tr:hover > td:first-child,
        .vaccination-matrix-table .ant-table-tbody > tr:hover > td.ant-table-cell-fix-left {
          background-color: #E0EEFE !important;
        }
        .vaccination-matrix-table .ant-table-thead > tr > th:first-child,
        .vaccination-matrix-table .ant-table-thead > tr > th.ant-table-cell-fix-left,
        .vaccination-matrix-table .ant-table-thead > tr > th.ant-table-cell-fix-left-last {
          position: sticky !important;
          left: 0 !important;
          z-index: 4 !important;
          background-color: #D8E9FE !important;
          text-align: left !important;
          border-right: 1px solid #C7DDFD !important;
        }
        .vaccination-matrix-table .ant-table-tbody > tr > td {
          padding: 0 !important;
        }
        .vaccination-matrix-table .ant-table-bordered .ant-table-container {
          border: 1px solid #E2E8F0 !important;
        }
        .save-draft-btn:hover,
        .save-draft-btn:focus {
          background-color: #FFF7ED !important;
          border-color: #F97316 !important;
          color: #C2650A !important;
        }
        .save-draft-btn:hover .anticon,
        .save-draft-btn:focus .anticon {
          color: #C2650A !important;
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
              gridTemplateColumns: "1.4fr 1.1fr 1fr 1fr 1fr",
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
            <span style={{ color: "#0052CC", fontWeight: 700, fontSize: 12, letterSpacing: "0.5px" }}>BATCH</span>
          </div>

          {/* Form Controls Horizontal Row */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1.4fr 1.1fr 1fr 1fr 1fr",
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
                    value: "due",
                    label: <span style={{ color: "#C2650A", fontWeight: 600 }}>Due soon</span>,
                  },
                  {
                    value: "overdue",
                    label: <span style={{ color: "#C22B2B", fontWeight: 600 }}>Overdue</span>,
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

            {/* BRAND */}
            <Form.Item
              name="brand"
              style={{ marginBottom: 0 }}
              rules={[
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    if (getFieldValue("status") === "vaccinated" && (!value || !String(value).trim())) {
                      return Promise.reject(new Error("Brand is required"));
                    }
                    return Promise.resolve();
                  },
                }),
              ]}
            >
              <AutoComplete
                placeholder="Brand"
                allowClear
                style={{ height: 40, width: "100%" }}
                options={
                  brandsList.length > 0
                    ? brandsList.map((b) => ({ value: b.name, label: b.name }))
                    : DEFAULT_BRANDS
                }
                onSelect={(val) => {
                  const matched = brandsList.find(
                    (b) => (b.name || "").toLowerCase() === (val || "").toLowerCase()
                  );
                  if (matched && matched.manufacturer_name) {
                    updateForm.setFieldsValue({ manufacturer: matched.manufacturer_name });
                  }
                }}
                filterOption={(inputValue, option) =>
                  (option?.label || option?.value || '')
                    .toLowerCase()
                    .includes(inputValue.toLowerCase())
                }
              />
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