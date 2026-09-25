
import {
  DollarCircleOutlined,
  EditOutlined,
  EyeOutlined,
  FilePdfOutlined,
  HistoryOutlined,
  InfoCircleOutlined,
  LoadingOutlined,
  PlusCircleOutlined,
  ReloadOutlined,
  RightOutlined,
  UploadOutlined,
  YoutubeFilled,
  AppstoreOutlined,
  LeftOutlined,
  ScanOutlined,
  PlusOutlined,
  CloseOutlined,
  FullscreenOutlined,
  DeleteOutlined,
} from "@ant-design/icons";
import {
  Avatar,
  Popover,
  Button,
  Empty,
  Form,
  Image,
  Input,
  Modal,
  Popconfirm,
  Space,
  Tag,
  Tooltip,
  Typography,
  message,
  notification,
  Radio,
  Row,
  Col,
  Table,
  Card,
  Spin,
} from "antd";
import React, { useEffect, useState, useCallback, useRef, useMemo } from "react";
import { useDynamicAbha } from "../../../hooks/useDynamicAbha";
import Highcharts, { wrap } from "highcharts";
import HighchartsReact from "highcharts-react-official";
import "./index.css";
import MyDesktop from "../../component/UtilComponents/MyDesktop";

import axios from "axios";
import { getPatientCached, getPrescriptionHistoryCached } from "../../services/patientCache";
import PrescriptionHistory from "./PrescriptionHistory";
import dayjs from "dayjs";
import { now, format, isSame } from "../../utils/timeProvider";
import isPdfLink from "../../utils/checkPdf";
import TemplateDrawer from "../../component/TemplateDrawer";
import AnatomyDrawer from "../../component/AnatomyDrawer";
import VitalModal from "../../component/VitalModal";
import { getPrescriptionDraft } from "../../services/prescriptionDraft";
import { Skeleton } from "antd";
import PaymentModal from "../../component/PaymentModal";
import VitalTrendsTable from "./vitalTrendsTable";
import InvestigationsTable from "./investigationsTable";
import { getPatientVaccinationRecords } from "../../services/vaccinationService";
import FileUploadModal from "./FileUploadModal";
import ReportReader from "../../component/ReportReader";
import EditPatientModal from "../../component/EditPatientModal";
import { mapPatientPrefix } from "../../utils/constants";
import { useData } from "../../../context/data-context";
import AbhaHealthRecordsPanel from "./AbhaHealthRecordsPanel";
import CreateConsentModal from "./CreateConsentModal";
import ABHALinkedLogo from "../../assest/abhalogos/abha_linked_logo.svg";
import AutoIcon from "./adjust_view_icons/auto.svg";
import TiledIcon from "./adjust_view_icons/tiled.svg";
import SpotlightIcon from "./adjust_view_icons/spotlight.svg";
import SidebarIcon from "./adjust_view_icons/sidebar.svg";
import calculateAge from "../../utils/calculateAge";
import Auto_view from "./adjust_view_icons/Responsive_view_ports/Autoview";
import Spotlight_view from "./adjust_view_icons/Responsive_view_ports/Spotlight";
import SidebarView from "./adjust_view_icons/Responsive_view_ports/Sidebar_view";
import Tiled_view from "./adjust_view_icons/Responsive_view_ports/Tiled";
import Vaccinationchart from "./Vaccinationchart/Vacinationchart";
import GrowthChartCard from "./GrowthChartCard";
import { useNavigate } from "react-router-dom";
import Sidebar from "../../component/Layout/DashboardLayout/Sidebar";


const SkeletonAvatar = Skeleton.Avatar;
const SkeletonInput = Skeleton.Input;

export const AbhaCountPopoverContent = ({ patientId, vitals, abhaAddress, onAddMedicalRecords, onCreateConsent, onClose }) => {
  const [prescriptionCount, setPrescriptionCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (patientId) {
      setLoading(true);
      getPrescriptionHistoryCached(patientId)
        .then(res => {
          const data = res?.results || res || [];
          if (Array.isArray(data)) {
            setPrescriptionCount(data.length);
          } else if (res?.count !== undefined) {
            setPrescriptionCount(res.count);
          }
        })
        .catch(err => console.warn("Error fetching prescriptions:", err))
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
            onContextMenu={e => e.preventDefault()}
            style={{ width: "32px", height: "32px", flexShrink: 0, pointerEvents: "none", userSelect: "none", WebkitUserDrag: "none" }}
          />
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: "15px", fontWeight: 500, color: "#475569", textTransform: "capitalize" }}>
              {`${vitals?.first_name || ''} ${vitals?.last_name || ''}`.trim().toLowerCase()} | {vitals?.gender?.[0]?.toUpperCase()} | {vitals?.dob ? calculateAge(vitals.dob) : (vitals?.age ? `${vitals.age} yr` : 'N/A')}
            </span>
            <span style={{ fontSize: "14px", fontWeight: 400, color: "#64748B" }}>
              {abhaAddress || "No ABHA linked"}
            </span>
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
        <span style={{ color: "#0F75BC", fontSize: "16px", fontWeight: 700 }}>
          {loading ? <LoadingOutlined /> : prescriptionCount}
        </span>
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
          onClick={() => { onAddMedicalRecords(); onClose(); }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <UploadOutlined style={{ color: "#64748B", fontSize: "18px" }} />
            <span style={{ color: "#475569", fontSize: "14px", fontWeight: 500 }}>Add medical records</span>
          </div>
          <RightOutlined style={{ color: "#64748B" }} />
        </div>

        <div
          style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 16px", borderRadius: "8px", border: "1px solid #CBD5E1", cursor: "pointer" }}
          onClick={() => { onCreateConsent(); onClose(); }}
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

function PatientDetails({
  details,
  fetchQueue,
  prescriptionHistory: propPrescriptionHistory,
  loadingPrescriptions = false,
  vitalTrends,
  fileHistory,
  handleNewCase,
  handleSelectTemplate,
  extraFileList,
  extraFileId,
  fetchExtraFiles,
  handleCanvas,
}) {
  const patientId = details?.patient;
  const patientIdentifier = details?.patient || details?.id;
  const localSubmittedPrescriptions = useMemo(() => {
    if (!patientIdentifier) return [];
    try {
      const raw = localStorage.getItem(`patient_submitted_prescriptions_${patientIdentifier}`);
      return raw ? JSON.parse(raw) : [];
    } catch (_e) {
      return [];
    }
  }, [patientIdentifier]);

  const prescriptionHistory = useMemo(() => {
    let baseList = propPrescriptionHistory || [];
    // If prop is empty, check sessionStorage cache as immediate fallback
    if (baseList.length === 0 && patientIdentifier) {
      try {
        const cached = sessionStorage.getItem(`patient_prescriptions_cache_${patientIdentifier}`);
        if (cached) {
          const parsed = JSON.parse(cached);
          if (Array.isArray(parsed) && parsed.length > 0) {
            baseList = parsed;
          }
        }
      } catch (_e) {}
    }

    const combined = new Map();
    baseList.forEach(p => {
      if (p && p.id) combined.set(String(p.id), p);
    });

    (localSubmittedPrescriptions || []).forEach(loc => {
      if (!loc || !loc.id) return;
      const locId = String(loc.id);

      let matchingApiP = null;
      if (combined.has(locId)) {
        matchingApiP = combined.get(locId);
      } else {
        const locTime = dayjs(loc.submitted_at || loc.created_at || loc.date).valueOf();
        for (const apiP of (propPrescriptionHistory || [])) {
          const apiTime = dayjs(apiP.created_at || apiP.date).valueOf();
          if (locTime && apiTime && Math.abs(locTime - apiTime) < 120 * 1000) {
            matchingApiP = apiP;
            break;
          }
        }
      }

      if (matchingApiP) {
        if (!matchingApiP.prescription && loc.prescription) {
          matchingApiP.prescription = loc.prescription;
        }
        if (loc.language) {
          matchingApiP.language = loc.language;
        }
        if (loc.prescription?.language) {
          if (!matchingApiP.prescription) matchingApiP.prescription = {};
          matchingApiP.prescription.language = loc.prescription.language;
        }
        if (loc.submitted_at) {
          matchingApiP.submitted_at = loc.submitted_at;
        }
        if (!matchingApiP.created_at && (loc.created_at || loc.date)) {
          matchingApiP.created_at = loc.created_at || loc.date;
        }
      } else {
        combined.set(locId, loc);
      }
    });

    const allItems = Array.from(combined.values());
    const dedupedItems = [];
    allItems.forEach(item => {
      const itemTime = dayjs(item.submitted_at || item.created_at || item.date).valueOf();
      const existingIdx = dedupedItems.findIndex(d => {
        if (String(d.id) === String(item.id)) return true;
        const dTime = dayjs(d.submitted_at || d.created_at || d.date).valueOf();
        return itemTime && dTime && Math.abs(itemTime - dTime) < 60 * 1000;
      });
      if (existingIdx === -1) {
        dedupedItems.push(item);
      } else {
        if (!String(item.id).startsWith('visit_') && String(dedupedItems[existingIdx].id).startsWith('visit_')) {
          dedupedItems[existingIdx] = { ...dedupedItems[existingIdx], ...item, id: item.id };
        }
      }
    });

    return dedupedItems.sort(
      (a, b) => dayjs(b.submitted_at || b.created_at || b.date).valueOf() - dayjs(a.submitted_at || a.created_at || a.date).valueOf()
    );
  }, [propPrescriptionHistory, localSubmittedPrescriptions]);

  const dynamicAbha = useDynamicAbha(details?.patient, details?.patient__abha_number);
  let delayed = false;
  let delayedBy = 0;
  if (prescriptionHistory?.length > 0) {
    let followUpDate = prescriptionHistory[0]?.prescription?.next_follow_up;
    const diffBetweenAppointments = followUpDate ? dayjs(followUpDate).diff(now(), "days") : 0;
    if (diffBetweenAppointments < 0) {
      delayed = true;
      delayedBy = Math.abs(diffBetweenAppointments);
    }
  }

  const [vitalModal, setVitalModal] = useState();
  const navigate = useNavigate()
  const [image, setImage] = useState();
  const [visible, setVisible] = useState(false);
  const [templateDrawer, setTemplateDrawer] = useState(false);
  const [templateModal, setTemplateModal] = useState(false);
  const [showPrescriptionHistory, setShowPrescriptionHistory] = useState(false);
  const [vaccinationisopen, setVaccinationisopen] = useState(false);
  const [showVitalTrendsModal, setShowVitalTrendsModal] = useState(false);
  const [templateDetails, setTemplateDetails] = useState();
  const [templateLoading, setTemplateLoading] = useState(false);
  const [showAnatomyDrawer, setShowAnatomyDrawer] = useState(false);
  const [vitals, setVitals] = useState();
  const [vitalLoading, setVitalLoading] = useState(true);
  const [abhaPopoverVisible, setAbhaPopoverVisible] = useState(false);
  const [activeTrendTab, setActiveTrendTab] = useState("vitals");
  const [paymentModal, setPaymentModal] = useState(false);
  const [editPatientModal, setEditPatientModal] = useState(false);
  const [skipOption, setSkipOption] = useState({
    skip: false,
    skipCallback: null,
  });
  console.log(showPrescriptionHistory);

  const [fileUploadModal, setFileUploadModal] = useState(false);
  const [createConsentModalOpen, setCreateConsentModalOpen] = useState(false);
  const [shiftLoading, setShiftLoading] = useState(false);
  const [viewLayout, setViewLayout] = useState('tiled');
  const [adjustViewPopoverVisible, setAdjustViewPopoverVisible] = useState(false);
  const [exportLoading, setExportLoading] = useState(false);
  const [exportingFileId, setExportingFileId] = useState(null);
  const [deletingFileId, setDeletingFileId] = useState(null);
  const [viewedFiles, setViewedFiles] = useState(new Set());
  const [isCardDragActive, setIsCardDragActive] = useState(false);
  const [prescriptionCardHover, setPrescriptionCardHover] = useState(false);
  const [droppedFile, setDroppedFile] = useState(null);
  const [loadingLastCase, setLoadingLastCase] = useState(false);
  const [directUploadLoading, setDirectUploadLoading] = useState(false);
  const [screenWidth, setScreenWidth] = useState(window.innerWidth);
  const vacinationRef = useRef(null)

  const scrollToSection = (ref) => {
    ref.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };
  useEffect(() => {
    const handleResize = () => setScreenWidth(window.innerWidth);

    window.addEventListener("resize", handleResize);

    return () => window.removeEventListener("resize", handleResize);
  }, []);


  const dataValue = useData();
  const storedData = dataValue?.dataState;
  const { settings } = storedData;

  const doctorId = storedData?.selectedDoctor || localStorage.getItem('selectedDoctor');
  const appointmentId = details?.id || details?.appointment_id || details?.appointment;
  const draftStorageKey = doctorId && patientId
    ? `prescription-draft-${doctorId}-${patientId}-${appointmentId || 'no-appointment'}`
    : null;
  const localDraftRaw = draftStorageKey
    ? (localStorage.getItem(draftStorageKey) || (appointmentId ? localStorage.getItem(`prescription-draft-${doctorId}-${patientId}-no-appointment`) : null))
    : null;
  const hasLocalDraft = Boolean(localDraftRaw);

  const isPrescriptionGenerated = Boolean(details?.is_prescription_generated);
  const submittedAt = Math.max(
    Number(localStorage.getItem(`prescription_submitted_${patientId}`) || 0),
    Number(localStorage.getItem(`prescription_submitted_${patientId}_${appointmentId}`) || 0)
  );

  let draftSavedAt = 0;
  let hasDraftContent = false;
  if (localDraftRaw) {
    try {
      const parsed = JSON.parse(localDraftRaw);
      draftSavedAt = parsed?.savedAt || parsed?.timestamp || parsed?.updatedAt || 0;
      hasDraftContent = Boolean(
        (Array.isArray(parsed?.prescription) && parsed.prescription.length > 0) ||
        (Array.isArray(parsed?.medicines) && parsed.medicines.length > 0) ||
        (Array.isArray(parsed?.medicine_details) && parsed.medicine_details.length > 0) ||
        (Array.isArray(parsed?.medicine_json) && parsed.medicine_json.length > 0) ||
        (Array.isArray(parsed?.medicine_data) && parsed.medicine_data.length > 0) ||
        (Array.isArray(parsed?.medicine) && parsed.medicine.length > 0) ||
        (Array.isArray(parsed?.symptoms) && parsed.symptoms.length > 0) ||
        (Array.isArray(parsed?.selected_complaints) && parsed.selected_complaints.length > 0) ||
        (Array.isArray(parsed?.symptoms_data) && parsed.symptoms_data.length > 0) ||
        (Array.isArray(parsed?.symptom_with_severity) && parsed.symptom_with_severity.length > 0) ||
        (Array.isArray(parsed?.diagnosis) && parsed.diagnosis.length > 0) ||
        (Array.isArray(parsed?.diagnoses) && parsed.diagnoses.length > 0) ||
        (Array.isArray(parsed?.selected_diagnoses) && parsed.selected_diagnoses.length > 0) ||
        (Array.isArray(parsed?.diagnosis_data) && parsed.diagnosis_data.length > 0) ||
        (Array.isArray(parsed?.findings) && parsed.findings.length > 0) ||
        (Array.isArray(parsed?.findings_data) && parsed.findings_data.length > 0) ||
        (Array.isArray(parsed?.investigations) && parsed.investigations.length > 0) ||
        (Array.isArray(parsed?.lab_test) && parsed.lab_test.length > 0) ||
        (Array.isArray(parsed?.diagnostics) && parsed.diagnostics.length > 0) ||
        (Array.isArray(parsed?.advice) && parsed.advice.length > 0) ||
        (Array.isArray(parsed?.advice_list) && parsed.advice_list.length > 0) ||
        (Array.isArray(parsed?.instruction) && parsed.instruction.length > 0) ||
        (Array.isArray(parsed?.instruction_list) && parsed.instruction_list.length > 0) ||
        (parsed?.summary && String(parsed.summary).trim() !== '') ||
        (parsed?.followup_note && String(parsed.followup_note).trim() !== '')
      );
    } catch (e) {}
  }

  const [remoteDraftExists, setRemoteDraftExists] = useState(false);

  useEffect(() => {
    let isCancelled = false;
    if (!hasLocalDraft && doctorId && patientId && !isPrescriptionGenerated && !submittedAt) {
      getPrescriptionDraft(doctorId, patientId, appointmentId)
        .then((draft) => {
          if (!isCancelled && draft) {
            setRemoteDraftExists(true);
          }
        })
        .catch(() => {});
    }
    return () => {
      isCancelled = true;
    };
  }, [hasLocalDraft, doctorId, patientId, appointmentId, isPrescriptionGenerated, submittedAt]);

  // A draft is considered active only if:
  // 1. A local draft exists with actual content and was saved AFTER the last submission
  // 2. OR no submission has occurred for this appointment, and backend/local draft indicates draft
  const hasDraft = Boolean(
    (hasLocalDraft && hasDraftContent && (!submittedAt || draftSavedAt > submittedAt)) ||
    (!isPrescriptionGenerated && !submittedAt && hasLocalDraft && hasDraftContent) ||
    (!isPrescriptionGenerated && !submittedAt && !hasLocalDraft && (details?.has_prescription_draft || details?.has_draft || remoteDraftExists))
  );

  const [patientVaccinationSummary, setPatientVaccinationSummary] = useState(null);
  const [vaccinationLoading, setVaccinationLoading] = useState(false);

  const fetchVaccinationSummary = useCallback(async () => {
    if (!details?.patient) return;
    setVaccinationLoading(true);
    try {
      const res = await getPatientVaccinationRecords(details?.patient);
      const records = res?.data || [];
      let lastVaccinated = null;
      let nextDue = null;

      records.forEach((rec) => {
        (rec.doses || []).forEach((d) => {
          if (d.status === "vaccinated") {
            const date = d.record?.administered_on || d.due_date;
            if (
              !lastVaccinated ||
              (date && dayjs(date).isValid() && (!lastVaccinated.rawDate || dayjs(date).isAfter(dayjs(lastVaccinated.rawDate))))
            ) {
              lastVaccinated = {
                vaccineName: rec.vaccine_name || rec.short_name || "Vaccine",
                doseName: d.dose_name || `Dose ${d.sequence || 1}`,
                date: date && dayjs(date).isValid() ? dayjs(date).format("DD MMM YYYY") : "Completed",
                rawDate: date,
                brand: d.record?.brand_name || rec.brand_name || "",
              };
            }
          } else if (d.status === "due" || d.status === "overdue" || d.status === "not_started") {
            const dueDate = d.due_date;
            const isUrgent = d.status === "overdue" || d.status === "due";
            const currentNextIsUrgent = nextDue && (nextDue.status === "overdue" || nextDue.status === "due");

            // Prioritize overdue/due doses over not_started, then pick the earliest due date
            const shouldReplace =
              !nextDue ||
              (isUrgent && !currentNextIsUrgent) ||
              (isUrgent === currentNextIsUrgent &&
                dueDate &&
                dayjs(dueDate).isValid() &&
                (!nextDue.rawDate || dayjs(dueDate).isBefore(dayjs(nextDue.rawDate))));

            if (shouldReplace) {
              nextDue = {
                vaccineName: rec.vaccine_name || rec.short_name || "Vaccine",
                doseName: d.dose_name || `Dose ${d.sequence || 1}`,
                date: dueDate && dayjs(dueDate).isValid() ? dayjs(dueDate).format("DD MMM YYYY") : "Pending",
                rawDate: dueDate,
                status: d.status,
              };
            }
          }
        });
      });

      setPatientVaccinationSummary({
        lastVaccinated,
        nextDue,
        total: res?.stats?.total ?? records.length,
        vaccinated: res?.stats?.vaccinated ?? 0,
      });
    } catch (err) {
      setPatientVaccinationSummary({
        lastVaccinated: null,
        nextDue: null,
        total: 0,
        vaccinated: 0,
      });
    } finally {
      setVaccinationLoading(false);
    }
  }, [details?.patient]);

  useEffect(() => {
    fetchVaccinationSummary();
  }, [fetchVaccinationSummary]);

  const fetchVitals = useCallback(() => {
    if (!details?.patient) return;
    setVitalLoading(true);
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
        if (
          data?.vital_updated_date &&
          isSame(dayjs(data?.vital_updated_date), "day")
        ) {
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
        console.warn("Could not fetch patient vitals:", error);
      })
      .finally(() => {
        setVitalLoading(false);
      });
  }, [details?.patient]);

  useEffect(() => {
    if (details?.patient) {
      fetchVitals();
    }
  }, [details?.patient, fetchVitals]);

  const extractFileUrl = (file) => {
    if (file.file_url) {
      return file.file_url;
    }
    if (file.file && file.file.file_url) {
      return file.file.file_url;
    }
    if (typeof file?.file === 'string') {
      return file.file;
    }
    if (file?.file && typeof file.file === 'object') {
      return file.file.url || file.file.src || file.file.path || file.file.href;
    }

    return null;
  };

  const getFileIdentifier = (file, index) => {
    const fileUrl = extractFileUrl(file);
    if (fileUrl) {
      return `${fileUrl}_${file.date || index}`;
    }
    return `file_${index}`;
  };

  const MAX_VIEWED_FILES = 100; // Prevent unbounded memory growth

  const markFileAsViewed = (fileIdentifier) => {
    setViewedFiles(prev => {
      const newSet = new Set([...prev, fileIdentifier]);

      if (newSet.size > MAX_VIEWED_FILES) {
        const entries = Array.from(newSet);
        return new Set(entries.slice(entries.length - MAX_VIEWED_FILES));
      }
      return newSet;
    });
  };

  const isFileViewed = (fileIdentifier) => {
    return viewedFiles.has(fileIdentifier);
  };

  const formatSymptomDisplay = (symptom) => {
    if (!symptom) return '';
    if (typeof symptom === 'string') {
      return symptom;
    }
    if (symptom.label) {
      const label = symptom.label.trim();
      const value = symptom.value?.trim();
      if (value && value.length > 0) {
        return `${label} (${value})`;
      }
      return label; // No parentheses if no value
    }
    return String(symptom);
  };

  const handleMarkFileAsOpened = async (fileIndex, _fileIdentifier) => {
    try {
      let allFiles = [...fileHistory, ...extraFileList];
      const fileToUpdate = allFiles[fileIndex];

      if (!fileToUpdate) return;
      const fileHistoryCount = fileHistory.length;
      const isFromExtraFileList = fileIndex >= fileHistoryCount;
      let putData;
      if (isFromExtraFileList) {
        const extraFileIndex = fileIndex - fileHistoryCount;
        const updatedExtraFiles = extraFileList.map((file, index) => {
          if (index === extraFileIndex) {
            return {
              ...file,
              is_opened: true,
              highlight: true
            };
          }
          return file;
        });

        putData = {
          files: updatedExtraFiles
        };
        await axios.put(`/apiV1/electronics-health-record/${extraFileId}/`, putData);
      } else {
        const updatedFileHistory = fileHistory.map((file, index) => {
          if (index === fileIndex) {
            return {
              ...file,
              is_opened: true,
              highlight: true
            };
          }
          return file;
        });

        putData = {
          files: updatedFileHistory
        };
        await axios.put(`/apiV1/electronics-health-record/${extraFileId}/`, putData);
      }
      fetchExtraFiles({
        patient: details?.patient,
      });

    } catch (error) {
      console.error('Error marking file as opened:', error);
      message.error('Failed to update file status');
    }
  };

  const capitalizeFirstLetter = (str) => {
    if (!str) return str;
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
  };

  const formatInvestigationsData = (prescriptions) => {
    const formattedData = {};

    if (!Array.isArray(prescriptions)) return formattedData;

    prescriptions?.forEach(prescription => {
      const date = prescription.created_at || prescription.date;
      if (!date) return;

      if (prescription.prescription?.investigations?.length > 0) {
        formattedData[date] = prescription.prescription.investigations.map(inv => ({
          parameter: capitalizeFirstLetter(inv.parameter || 'Unknown'),
          result: inv.result || '',
          unit: inv.unit || '',
          ref_range: inv.ref_range || ''
        }));
      }
    });

    return formattedData;
  };

  const investigationsTrends = formatInvestigationsData(prescriptionHistory);

  const extractCleanNumericIds = (items) => {
    if (!items) return [];
    const list = Array.isArray(items) ? items : [items];
    const ids = [];
    for (const item of list) {
      if (item === null || item === undefined) continue;
      let candidate = null;
      if (typeof item === 'number') {
        candidate = item;
      } else if (typeof item === 'string' && /^\d+$/.test(item.trim())) {
        candidate = parseInt(item.trim(), 10);
      } else if (typeof item === 'object') {
        const val = item.id ?? item.pk ?? item.medicine_id ?? item.drug_id ?? item.backendId;
        if (typeof val === 'number') candidate = val;
        else if (typeof val === 'string' && /^\d+$/.test(val.trim())) candidate = parseInt(val.trim(), 10);
      }
      if (candidate !== null && Number.isInteger(candidate) && candidate > 0 && candidate < 1000000000) {
        ids.push(candidate);
      }
    }
    return ids;
  };

  function saveTemplate(value) {
    setTemplateLoading(true);

    let rawDoctor = templateDetails?.doctor || doctorId || details?.doctor;
    let resolvedDoctorId = null;
    if (typeof rawDoctor === 'object' && rawDoctor !== null) {
      resolvedDoctorId = rawDoctor.id ?? rawDoctor.pk ?? rawDoctor.doctor_id;
    } else if (rawDoctor) {
      resolvedDoctorId = rawDoctor;
    }
    if (!resolvedDoctorId) {
      resolvedDoctorId = localStorage.getItem('doctor_id') || localStorage.getItem('selectedDoctor');
    }
    const finalDoctor = parseInt(resolvedDoctorId, 10);

    let pObj = templateDetails?.prescription;
    if (typeof pObj === 'string') {
      try { pObj = JSON.parse(pObj); } catch (e) { pObj = {}; }
    }
    if (!pObj && templateDetails?.prescription_data) {
      pObj = typeof templateDetails.prescription_data === 'string' ? JSON.parse(templateDetails.prescription_data) : templateDetails.prescription_data;
    }

    const medIds = extractCleanNumericIds(
      pObj?.prescription || pObj?.medicines || templateDetails?.medicine || templateDetails?.medicines
    );
    const symptomIds = extractCleanNumericIds(
      pObj?.symptom_ids || pObj?.symptoms || templateDetails?.symptoms
    );
    const diagnosisIds = extractCleanNumericIds(
      pObj?.diagnosis_ids || pObj?.diagnosis || templateDetails?.diagnosis
    );
    const labTestIds = extractCleanNumericIds(
      pObj?.lab_test || templateDetails?.lab_test
    );

    const rawAdvice = pObj?.advice || templateDetails?.advice;
    const adviceStr = Array.isArray(rawAdvice) ? rawAdvice.join(', ') : (rawAdvice ? String(rawAdvice) : '');

    const rawInstruction = pObj?.instruction || templateDetails?.instruction;
    const instructionStr = Array.isArray(rawInstruction) ? rawInstruction.join(', ') : (rawInstruction ? String(rawInstruction) : '');

    let observationArr = [];
    const rawObs = pObj?.observation || pObj?.findings || pObj?.observations || templateDetails?.observation || templateDetails?.findings;
    if (Array.isArray(rawObs)) {
      observationArr = rawObs
        .map((f) => (typeof f === 'object' && f !== null ? (f.label || f.name || f.value || '') : String(f || '')))
        .filter(Boolean);
    } else if (rawObs && typeof rawObs === 'string' && rawObs.trim()) {
      observationArr = [rawObs.trim()];
    }

    const formData = {
      template_name: value?.title,
      doctor: !isNaN(finalDoctor) && finalDoctor > 0 ? finalDoctor : resolvedDoctorId,
      medicine: medIds,
      symptoms: symptomIds,
      diagnosis: diagnosisIds,
      lab_test: labTestIds,
      advice: adviceStr,
      instruction: instructionStr,
      observation_str: observationArr,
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
        const errData = err?.response?.data;
        let errMsg = "Failed to save template";
        if (typeof errData === 'string') {
          errMsg = errData;
        } else if (errData && typeof errData === 'object') {
          if (errData.message) errMsg = errData.message;
          else if (errData.detail) errMsg = errData.detail;
          else {
            const fieldErrors = Object.entries(errData)
              .map(([k, val]) => `${k}: ${Array.isArray(val) ? val.join(', ') : JSON.stringify(val)}`);
            if (fieldErrors.length > 0) errMsg = fieldErrors.join(' | ');
          }
        }
        message.error(errMsg);
      })
      .finally(() => {
        setTemplateLoading(false);
      });
  }

  function handleRepeatLastCase() {
    if (!prescriptionHistory || prescriptionHistory.length === 0) {
      message.error('No previous prescription history found');
      return;
    }
    const lastVisit = prescriptionHistory[0];
    try {
      sessionStorage.setItem("lastCaseData", JSON.stringify(lastVisit));
    } catch (e) {
      console.warn("Failed to store lastCaseData in sessionStorage:", e);
    }
    handleNewCase(null, { isNewCase: false, source: 'last-case', lastVisit });
  }
  const handleCardDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsCardDragActive(true);
  };

  const handleCardDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsCardDragActive(false);
  };

  const handleDirectUpload = async (file) => {
    const isAllowed = file.type === 'application/pdf' || file.type.includes('image/');
    if (!isAllowed) {
      message.error("You can only upload PDF, JPG, PNG, or JPEG files!");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      message.error("Enter file with size less than 5MB");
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

      if (typeof responseData === 'string') {
        normalizedFile = { file_url: responseData };
      } else if (responseData && typeof responseData === 'object' && responseData.file_url) {
        normalizedFile = responseData;
      }

      if (normalizedFile) {
        const fileId = `file_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        const fileEntry = {
          id: fileId,
          file: normalizedFile,
          date: dayjs().format("YYYY-MM-DD"),
          extracted_data: null,
          document_type: 'prescription'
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
        fetchExtraFiles();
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
      e.target.value = '';
    }
  };

  const handleCardDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsCardDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      handleDirectUpload(file);
    }
  };



  const handleExportFile = async (each) => {
    // 1. If each already has extracted_data, use it directly!
    if (each.extracted_data && each.extracted_data.investigations) {
      const pendingData = {
        patientId: details?.patient,
        timestamp: Date.now(),
        data: each.extracted_data.investigations.map(inv => ({
          parameter: inv.type || inv.parameter,
          result: inv.result,
          unit: inv.unit,
          reference_range: inv.reference || inv.reference_range,
        }))
      };
      localStorage.setItem('pendingInvestigations', JSON.stringify(pendingData));
      message.success("Investigations successfully prepared for autofill!");
      return;
    }

    // 2. If not, trigger extraction
    const fileId = each.id || each.file_id;
    if (!fileId) {
      message.error("File ID not found. Cannot export investigations.");
      return;
    }

    setExportLoading(true);
    setExportingFileId(fileId);
    message.loading({ content: "Extracting investigations from file...", key: "export-extract" });

    try {
      // First, get/generate the extracted text using Gemini on the backend
      const genRes = await axios.post(`/apiV1/electronics-health-record/${extraFileId}/files/${fileId}/generate-text/`);
      const generatedText = genRes.data?.generated_text;

      if (!generatedText) {
        throw new Error("No text could be extracted from this document.");
      }

      // Next, parse the generated text using the parser API
      const parseRes = await axios.post('/apiV1/parse-lab-report/', {
        text: generatedText
      });

      const parsedRows = parseRes.data;
      if (!parsedRows || parsedRows.length === 0) {
        throw new Error("No investigations found in the extracted text.");
      }

      // Map and save to localStorage
      const pendingData = {
        patientId: details?.patient,
        timestamp: Date.now(),
        data: parsedRows.map(row => ({
          parameter: row.parameter,
          result: row.result,
          unit: row.unit,
          reference_range: row.reference_range || row.ref_range,
        }))
      };
      localStorage.setItem('pendingInvestigations', JSON.stringify(pendingData));

      // Also save the extracted_data back to the file entry in the database so we don't have to extract again!
      const updatedInvestigations = parsedRows.map(row => ({
        type: row.parameter,
        result: row.result,
        unit: row.unit,
        reference: row.reference_range || row.ref_range,
      }));

      const newExtractedData = {
        medications: "",
        investigations: updatedInvestigations
      };

      const updatedExtraFiles = extraFileList.map(f => {
        const fid = f.id || f.file_id;
        if (fid && String(fid) === String(fileId)) {
          return {
            ...f,
            extracted_data: newExtractedData
          };
        }
        return f;
      });

      await axios.put(`/apiV1/electronics-health-record/${extraFileId}/`, { files: updatedExtraFiles });

      if (typeof fetchExtraFiles === 'function') {
        fetchExtraFiles(); // Refresh state
      }

      message.success({ content: "Investigations exported successfully! Start a new prescription to see them.", key: "export-extract", duration: 4 });
    } catch (err) {
      console.error("Export failed:", err);
      message.error({ content: err.message || "Failed to export investigations from file.", key: "export-extract", duration: 4 });
    } finally {
      setExportLoading(false);
      setExportingFileId(null);
    }
  };

  const handleDeleteFile = async (fileItem, fileIndex) => {
    const rawFileId = fileItem?.id || fileItem?.file_id;
    const isNumericId = rawFileId !== undefined && rawFileId !== null && /^\d+$/.test(String(rawFileId).trim());
    setDeletingFileId(rawFileId || fileIndex);
    const hideLoading = message.loading("Deleting document...", 0);

    const performPutFallback = async (targetEhrId) => {
      const fileHistoryCount = (fileHistory || []).length;
      const isFromExtra = fileIndex >= fileHistoryCount;

      if (isFromExtra) {
        const extraIdx = fileIndex - fileHistoryCount;
        const updatedExtra = (extraFileList || []).filter((_, idx) => idx !== extraIdx);
        if (targetEhrId) {
          await axios.put(`/apiV1/electronics-health-record/${targetEhrId}/`, {
            files: updatedExtra,
          });
        }
      } else {
        const updatedHistory = (fileHistory || []).filter((_, idx) => idx !== fileIndex);
        if (targetEhrId) {
          await axios.put(`/apiV1/electronics-health-record/${targetEhrId}/`, {
            files: updatedHistory,
          });
        }
      }
    };

    try {
      const ehrId = fileItem?.ehr_id || fileItem?.record_id || fileItem?.electronics_health_record || extraFileId;

      let deleteSuccess = false;
      if (ehrId && isNumericId) {
        try {
          const res = await axios.delete(`/apiV1/electronics-health-record/${ehrId}/files/${rawFileId}/`);
          deleteSuccess = true;
          message.success(res?.data?.message || "File deleted successfully");
        } catch (delErr) {
          console.warn("DELETE /files/ endpoint not allowed or failed (405/404), falling back to record update:", delErr);
          await performPutFallback(ehrId);
          deleteSuccess = true;
          message.success("File deleted successfully");
        }
      } else {
        // String client identifier or record without numeric file ID -> update EHR parent record directly
        await performPutFallback(ehrId || extraFileId);
        deleteSuccess = true;
        message.success("File deleted successfully");
      }

      if (deleteSuccess && typeof fetchExtraFiles === "function") {
        fetchExtraFiles({ patient: details?.patient });
      }
    } catch (err) {
      console.error("Error deleting document:", err);
      const errMsg = err?.response?.data?.message || "Failed to delete document";
      message.error(errMsg);
    } finally {
      hideLoading();
      setDeletingFileId(null);
    }
  };

  const handleSubmitFiles = (files) => {
    const fileList = files?.map((each) => {
      let obj = {
        file: each,
        date: format("YYYY-MM-DD"),
      };
      return obj;
    });
    const formData = { files: [...fileList, ...(extraFileList ?? [])] };
    if (extraFileList?.length > 0) {
      axios
        .put(`/apiV1/electronics-health-record/${extraFileId}/`, formData)
        .then(() => {
          message.success("Files added successfully!");
          setFileUploadModal(false);
          fetchExtraFiles();
        })
        .catch((err) => {
          message.error(
            err?.response?.data?.message ?? "Something went wrong!"
          );
        })
        .finally(() => { });
    } else {
      formData.patient = details?.patient;
      axios
        .post(`/apiV1/electronics-health-record/`, formData)
        .then(() => {
          message.success("Files added successfully!");
          setFileUploadModal(false);
          fetchExtraFiles();
        })
        .catch((err) => {
          message.error(
            err?.response?.data?.message ?? "Something went wrong!"
          );
        })
        .finally(() => { });
    }
  };

  const handleCloseAppointment = () => {
    setShiftLoading(true);
    const formValues = {
      is_prescription_generated: true,
      is_accepted: true,
    };
    axios
      .put(`/apiV1/appointment/${details?.id}/`, formValues)
      .then(() => {
        message.success("Appointment closed!");
        fetchQueue();
      })
      .catch((err) =>
        message.error(err?.response?.data?.message || "Something went wrong!")
      )
      .finally(() => {
        setShiftLoading(false);
      });
  };

  let scaleStep = 1;
  const [form] = Form.useForm();
  const isToday = dayjs(details?.appointment_date).isSame(now(), "day");
  const lastVisited = dayjs(prescriptionHistory[0]?.created_at);
  var lastVisitedText = "";
  if (lastVisited.isSame(now(), "day")) {
    lastVisitedText = "Today";
  } else {
    const lastVisit = new Date(prescriptionHistory[0]?.created_at);
    const today = new Date(details?.appointment_date);

    const msInDay = 1000 * 60 * 60 * 24;
    const diffDays = Math.floor((today - lastVisit) / msInDay) + 1;

    lastVisitedText = `${diffDays} day${diffDays > 1 ? "s" : ''}`;
  }

  const handleCaseStudyAction = (e) => {
    e.preventDefault();
    if (hasDraft) {
      handleNewCase(null, { isNewCase: false });
      return;
    }

    if (!details?.is_paid) {
      setPaymentModal(true);
      setSkipOption({
        skip: true,
        skipCallback: () => {
          handleNewCase(undefined, { isNewCase: true });
        },
      });
      return notification.error({
        message: "Please pay to proceed!",
      });
    } else {
      handleNewCase(undefined, { isNewCase: true });
    }
  };

  return (
    <div className=""
      style={{
        width: "100%",
        padding: "20px",
        height: "100%",
        backgroundColor: "#F4F7FE",
        overflowY: "auto",
      }}
    >
      <style>{`
        .gradient-btn {
          background: linear-gradient(202.72deg, #006CC7 14.76%, #004E90 103.57%, #006CC7 192.39%) !important;
          color: #FFFFFF !important;
          border: none !important;
          box-shadow: none !important;
          transition: all 0.2s ease !important;
        }
        .gradient-btn:hover, .gradient-btn:focus, .gradient-btn:active {
          background: linear-gradient(202.72deg, #006CC7 14.76%, #004E90 103.57%, #006CC7 192.39%) !important;
          opacity: 0.9 !important;
          color: #FFFFFF !important;
          box-shadow: none !important;
        }
        .open-draft-btn {
          background: linear-gradient(202.72deg, #10B981 14.76%, #059669 103.57%, #10B981 192.39%) !important;
          color: #FFFFFF !important;
          border: none !important;
          box-shadow: none !important;
          transition: all 0.2s ease !important;
        }
        .open-draft-btn:hover, .open-draft-btn:focus, .open-draft-btn:active {
          background: linear-gradient(202.72deg, #059669 14.76%, #047857 103.57%, #059669 192.39%) !important;
          opacity: 0.9 !important;
          color: #FFFFFF !important;
          box-shadow: none !important;
        }
        .view-more-trends-btn {
          background-color: #EFF6FF !important;
          color: #004E90 !important;
          transition: all 0.2s ease !important;
        }
        .view-more-trends-btn:hover {
          background-color: #DBEAFE !important;
        }
        .trends-plus-btn {
          width: 36px !important;
          height: 36px !important;
          display: inline-flex !important;
          align-items: center !important;
          justify-content: center !important;
          border: 1px solid #BFDBFE !important;
          background-color: transparent !important;
          box-shadow: none !important;
          transition: all 0.2s ease !important;
        }
        .trends-plus-btn:hover {
          background-color: #EFF6FF !important;
          border-color: #3B82F6 !important;
        }
        .secondary-outline-btn {
          border: 1px solid #01549A !important;
          color: #01549A !important;
          font-family: 'Roboto', sans-serif !important;
          font-weight: 500 !important;
          font-size: 16px !important;
          line-height: 100% !important;
          letter-spacing: -0.02em !important;
          text-align: center !important;
          background-color: #ffffff !important;
          box-shadow: none !important;
          transition: all 0.2s ease !important;
        }
        .secondary-outline-btn:hover, .secondary-outline-btn:focus, .secondary-outline-btn:active {
          background-color: #EFF6FF !important;
          color: #01549A !important;
          border-color: #01549A !important;
        }
      `}</style>
      {/* HEADER SECTION */}
      <div className="th-br-8 py-3 px-4 mb-4"
        style={{
          width: "100%",
          backgroundColor: "#fff",
          borderRadius: "12px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "12px",
          boxShadow: "0px 4px 20px 0px #0000000F"
        }}
      >
        <div className="d-flex align-items-center" style={{ flexWrap: "wrap", gap: "16px", minWidth: 0, flex: "1 1 auto" }}>
          <div
            onClick={() => {
              sessionStorage.removeItem("appointmentDetails");
              sessionStorage.setItem("selectedTab", "All");
              navigate("/patient-profile/patients", { state: { selectedTab: "All" } });
            }}
            onMouseEnter={e => {
              e.currentTarget.style.backgroundColor = '#eff6ff';
              e.currentTarget.style.borderColor = '#93c5fd';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.backgroundColor = '#fff';
              e.currentTarget.style.borderColor = '#bfdbfe';
            }}
            style={{
              marginRight: "12px",
              border: "1px solid #bfdbfe",
              backgroundColor: "#fff",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              borderRadius: "50%",
              width: "40px",
              height: "40px",
              cursor: "pointer",
              transition: "all 0.2s"
            }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#003893" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
              <polyline points="9 16 5 12 9 8" />
              <line x1="5" y1="12" x2="13" y2="12" />
            </svg>
          </div>
          <Space size={10} style={{ flexShrink: 0 }}>
            <div style={{ width: "50px", height: "50px", borderRadius: "500px", background: "linear-gradient(135deg, #60A5FA 0%, #3B82F6 100%)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, overflow: "hidden" }}>
              {details?.patient__avatar || details?.avatar || vitals?.avatar || vitals?.patient__avatar ? (
                <img
                  src={details?.patient__avatar || details?.avatar || vitals?.avatar || vitals?.patient__avatar}
                  alt="Profile"
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              ) : (
                <span style={{ fontFamily: "Roboto, sans-serif", fontWeight: 700, fontSize: "16px", lineHeight: "100%", letterSpacing: "-0.02em", color: "#FFFFFF", width: "25px", height: "19px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  {vitals?.first_name ? vitals?.first_name.charAt(0).toUpperCase() : ""}{vitals?.last_name ? vitals?.last_name.charAt(0).toUpperCase() : ""}
                </span>
              )}
            </div>
            <div>
              <h5 className="m-0 d-flex align-items-center" style={{
                color: "#003893",
                fontFamily: "Roboto, sans-serif",
                fontWeight: "600",
                fontSize: "16px",
                lineHeight: "100%",
                letterSpacing: "-0.02em",
                height: "20px",
                whiteSpace: "nowrap"
              }}>
                {[
                  vitals?.first_name ?? "",
                  vitals?.last_name ?? "",
                ]?.join(" ")}
                <EditOutlined
                  className="ml-2 th-pointer"
                  style={{ color: "#f59e0b", fontSize: "14px" }}
                  onClick={() => setEditPatientModal(true)}
                />
              </h5>
              <div className="d-flex align-items-center" style={{ gap: "12px", color: "#64748b", fontSize: "14px", marginTop: "2px", whiteSpace: "nowrap" }}>
                <span style={{ whiteSpace: "nowrap" }}>
                  {vitals?.gender?.[0]?.toUpperCase() ?? ''} | {vitals?.dob ? calculateAge(vitals.dob) : (vitals?.age ? calculateAge(vitals.age) : 'N/A')}
                </span>
                {dynamicAbha && (
                  <span style={{ color: "#0ea5e9", whiteSpace: "nowrap" }}>
                    ABHA: {dynamicAbha}
                  </span>
                )}
              </div>
            </div>
          </Space>
          <div className="d-flex align-items-center" style={{ marginLeft: "16px", gap: "12px", flexShrink: 0 }}>
            {details?.is_paid ? (
              /* PAID TAG — no click action */
              <div
                style={{
                  display: "flex", alignItems: "center", gap: "8px",
                  height: "30px",
                  background: "linear-gradient(90deg, #D1FAE5 0%, #A7F3D0 100%)",
                  borderRadius: "8px", padding: "4px 12px",
                  boxSizing: "border-box",
                  cursor: "default",
                }}
              >
                <span style={{ fontFamily: "Roboto, sans-serif", fontWeight: 500, fontSize: "14px", color: "#065F46", whiteSpace: "nowrap" }}>
                  Paid
                </span>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#065F46" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
              </div>
            ) : (
              /* UNPAID TAG — opens payment modal */
              <div
                style={{
                  display: "flex", alignItems: "center", gap: "8px",
                  height: "30px",
                  background: "linear-gradient(90deg, #FEE2E2 0%, #FECACA 100%)",
                  borderRadius: "8px", padding: "4px 12px",
                  boxSizing: "border-box",
                  cursor: "pointer",
                }}
                onClick={() => setPaymentModal(true)}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#991B1B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10"></circle>
                  <line x1="15" y1="9" x2="9" y2="15"></line>
                  <line x1="9" y1="9" x2="15" y2="15"></line>
                </svg>
                <span style={{ fontFamily: "Roboto, sans-serif", fontWeight: 500, fontSize: "14px", color: "#991B1B", whiteSpace: "nowrap" }}>
                  Unpaid
                </span>
                <svg width="6" height="8" viewBox="0 0 6 8" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M0.5 0.5L5.5 4L0.5 7.5V0.5Z" fill="#991B1B" stroke="#991B1B" strokeWidth="1" strokeLinejoin="round" />
                </svg>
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
                <div
                  style={{ display: "flex", alignItems: "center", gap: "10px", height: "30px", background: "linear-gradient(90deg, #9DF2C7 0%, #FDF4A6 100%)", borderRadius: "8px", padding: "4px 12px", boxSizing: "border-box", cursor: "pointer" }}
                  onClick={() => setAbhaPopoverVisible(true)}
                >
                  <img
                    src={ABHALinkedLogo}
                    alt="ABHA Linked Logo"
                    draggable="false"
                    onContextMenu={e => e.preventDefault()}
                    style={{ width: "20px", height: "20px", flexShrink: 0, pointerEvents: "none", userSelect: "none", WebkitUserDrag: "none" }}
                  />
                  <span style={{ fontFamily: "Roboto, sans-serif", fontWeight: 500, fontSize: "14px", color: "#0F172A", whiteSpace: "nowrap" }}>
                    {prescriptionHistory?.length || 0} Count
                  </span>
                  <svg width="6" height="8" viewBox="0 0 6 8" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ flexShrink: 0, transform: "rotate(90deg)" }}>
                    <path d="M0.5 0.5L5.5 4L0.5 7.5V0.5Z" fill="#0F172A" stroke="#0F172A" strokeWidth="1" strokeLinejoin="round" />
                  </svg>
                </div>
              </Popover>
            ) : (
              <div style={{ display: "flex", alignItems: "center", gap: "10px", height: "30px", background: "linear-gradient(90deg, #FEE2E2 0%, #FECACA 100%)", borderRadius: "8px", padding: "4px 12px", boxSizing: "border-box" }}>
                <img
                  src={ABHALinkedLogo}
                  alt="ABHA Logo"
                  draggable="false"
                  onContextMenu={e => e.preventDefault()}
                  style={{ width: "20px", height: "20px", flexShrink: 0, pointerEvents: "none", userSelect: "none", WebkitUserDrag: "none" }}
                />
                <span style={{ fontFamily: "Roboto, sans-serif", fontWeight: 500, fontSize: "14px", color: "#991B1B", whiteSpace: "nowrap" }}>
                  Not Linked
                </span>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#991B1B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                  <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path>
                  <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>
                  <line x1="2" y1="2" x2="22" y2="22"></line>
                </svg>
              </div>
            )}
          </div>
        </div>
        <div className="d-flex align-items-center">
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
            style={{ borderRadius: "16px" }}
            styles={{ body: { borderRadius: "16px", padding: "16px" } }}
          >
            <Button
              className="adjust-view-btn"
              icon={<AppstoreOutlined style={{ fontSize: "18px", color: "#0F172A" }} />}
              style={{
                width: "135px",
                height: "42px",
                gap: "10px",
                borderRadius: "10px",
                backgroundColor: "#ffffff",
                border: "1px solid #BFDBFE",
                color: "#0F172A",
                fontFamily: "Roboto, sans-serif",
                fontWeight: "400",
                fontSize: "16px",
                lineHeight: "100%",
                letterSpacing: "-0.02em",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "10px",
                boxSizing: "border-box"
              }}
            >
              Adjust View
            </Button>
          </Popover>
        </div>
      </div>
      {/* MAIN GRID LAYOUT */}
      <div style={(() => {
        if (viewLayout === 'spotlight')  {
          return Spotlight_view(screenWidth);
        };
        if (viewLayout === 'sidebar') {
          return SidebarView(screenWidth);
        }
        if (viewLayout === 'auto')  {
          return Auto_view(screenWidth);
        };
        if (viewLayout === 'tiled')  {
          return Tiled_view(screenWidth);
        };

      })()}>

        {/* COLUMN 1 */}
        <div style={(() => {
          if (viewLayout === 'spotlight') {
            return {

              display: "contents",
            }

          };
          // COLUMN 1 outer wrapper
          if (viewLayout === 'sidebar') {
            return {
              display: "flex",
              flexDirection: "column",
              gap: "20px",
              gridColumn: "1",
              gridRow: "1 / span 2",
            };
          }
          if (viewLayout === 'auto') {


            return {
              display: "flex",
              flexDirection: "column",
              gap: "20px",
              gridColumn: "1",
              gridRow: "1",

            }
          };
          if (viewLayout === 'tiled') {

            return {
              display: "flex",
              flexDirection: "column",
              gap: '30px'
            }
          };
        })()} >
          <div style={{
            gridColumn: viewLayout === "tiled" ? "1" : viewLayout === 'spotlight' ? "1" : viewLayout === 'sidebar' ? '1' : undefined,
            gridRow: viewLayout === "tiled" ? "1" : viewLayout === 'spotlight' ? "1" : viewLayout === 'sidebar' ? '1 / span 3' : undefined,


            width: "100%", backgroundColor: "#fff",
            borderRadius: "12px", padding: "24px", display: "flex",
            flexDirection: viewLayout === "sidebar" ? "column" : viewLayout === "tiled" ? "column" : "row",
            justifyContent: "space-evenly",
            gap: "20px", borderColor: "black", boxShadow: "0px 4px 20px 0px #0000000F"

          }}>



            {hasDraft ? (
              <Button
                className="open-draft-btn"
                block
                size="small"
                style={{ height: "48px", borderRadius: "8px", fontWeight: "600", fontSize: "15px", marginBottom: "12px" }}
                onClick={handleCaseStudyAction}
              >
                Open Draft
              </Button>
            ) : (
              <Button
                className="gradient-btn"
                block
                ssize="small"
                style={{ height: "48px", borderRadius: "8px", fontWeight: "600", fontSize: "15px", marginBottom: "12px" }}
                onClick={handleCaseStudyAction}
              >
                + New case study
              </Button>
            )}
            {loadingPrescriptions && (!prescriptionHistory || prescriptionHistory.length === 0) ? (
              <Skeleton.Button active style={{ height: "48px", width: "100%", borderRadius: "10px", marginBottom: "12px" }} />
            ) : prescriptionHistory?.length > 0 ? (
              <Button 
                block 
                size="small"
                className="secondary-outline-btn"
                style={{ height: "48px", borderRadius: "10px", marginBottom: "12px" }}
                onClick={handleRepeatLastCase}
                loading={loadingLastCase}
              >
                Last Case follow up
              </Button>
            ) : null}
            <Button 
              block 
              size="small"
              className="secondary-outline-btn"
              style={{ height: "48px", borderRadius: "10px" }}
              onClick={() => scrollToSection(vacinationRef)}
            >
              Vaccination Chart
            </Button>
          </div>

          {/* LAST PRESCRIPTION PREVIEW CARD */}
          <div style={{
            gridColumn: viewLayout === 'tiled' ? "1" :
              viewLayout === 'spotlight' ? "2" :
                viewLayout === 'sidebar' ? 'span 3' : undefined,
            gridRow: viewLayout === 'tiled' ? "2" : viewLayout === 'spotlight' ? "1"
              : viewLayout === 'sidebar' ? '2' : undefined,
            backgroundColor: "#fff", borderRadius: "12px", padding: "20px", paddingBottom: "20px", boxShadow: "0px 4px 20px 0px #0000000F", flex: 'fit-content',
            display: "flex", flexDirection: "column", height: "100%", width: "100%"
          }}>
            <div style={{ marginBottom: "16px", textAlign: "center" }}>
              <h6 style={{
                margin: 0,
                color: "#0F172A",
                fontSize: "18px",
                fontWeight: "500",
                fontFamily: "Roboto",
                lineHeight: "100%",
                letterSpacing: "-0.02em",
                textAlign: "center"
              }}>Check last record</h6>
              {loadingPrescriptions && (!prescriptionHistory || prescriptionHistory.length === 0) ? (
                <div style={{ marginTop: "8px", display: "flex", justifyContent: "center" }}>
                  <Skeleton.Input active size="small" style={{ width: "130px", height: "16px", borderRadius: "4px" }} />
                </div>
              ) : prescriptionHistory?.length > 0 && (() => {
                const latestRx = prescriptionHistory[0];
                const latestDateRaw =
                  latestRx?.submitted_at ||
                  latestRx?.created_at ||
                  latestRx?.date ||
                  latestRx?.created ||
                  latestRx?.prescription?.created_at ||
                  (submittedAt > 0 ? new Date(submittedAt).toISOString() : null);

                const hasValidDate = Boolean(latestDateRaw && dayjs(latestDateRaw).isValid());
                const hasTime = typeof latestDateRaw === 'string' && (latestDateRaw.includes(':') || latestDateRaw.includes('T'));

                return (
                  <div style={{ 
                    color: "#64748B", 
                    fontSize: "14px", 
                    fontWeight: "500", 
                    fontFamily: "Roboto",
                    lineHeight: "100%",
                    letterSpacing: "-0.02em",
                    marginTop: "8px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "6px",
                  }}>
                    <span>{hasValidDate ? dayjs(latestDateRaw).format("D/M/YYYY") : "--"}</span>
                    {hasValidDate && hasTime && (
                      <span style={{ color: "#2563EB", fontWeight: "600", fontSize: "12px" }}>
                        • {dayjs(latestDateRaw).format("h:mm A")}
                      </span>
                    )}
                  </div>
                );
              })()}
            </div>
            {loadingPrescriptions && (!prescriptionHistory || prescriptionHistory.length === 0) ? (
              <div 
                style={{ 
                  width: "100%", 
                  flex: 1,
                  borderRadius: "8px",
                  border: "1px solid #e2e8f0",
                  overflow: "hidden",
                  backgroundColor: "#fff",
                  minHeight: "220px",
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                {/* Rx Header Skeleton */}
                <div style={{ borderBottom: "2px solid #0ea5e9", padding: "12px", backgroundColor: "#fafafa" }}>
                  <div style={{ marginBottom: "6px" }}>
                    <Skeleton.Input active size="small" style={{ width: "140px", height: "15px", borderRadius: "4px" }} />
                  </div>
                  <div>
                    <Skeleton.Input active size="small" style={{ width: "80px", height: "11px", borderRadius: "4px" }} />
                  </div>
                </div>
                
                {/* Rx Content Skeleton */}
                <div style={{ padding: "14px 12px", flex: 1, display: "flex", flexDirection: "column", gap: "12px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <span style={{ color: "#94a3b8", fontSize: "11px", width: "70px" }}>Date & Time</span>
                    <Skeleton.Input active size="small" style={{ width: "130px", height: "13px", borderRadius: "4px" }} />
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <span style={{ color: "#94a3b8", fontSize: "11px", width: "70px" }}>Diagnosis</span>
                    <Skeleton.Input active size="small" style={{ width: "120px", height: "13px", borderRadius: "4px" }} />
                  </div>
                  <div style={{ display: "flex", alignItems: "flex-start", gap: "8px", marginTop: "2px" }}>
                    <span style={{ color: "#94a3b8", fontSize: "11px", width: "70px", paddingTop: "2px" }}>Medicines</span>
                    <div style={{ display: "flex", flexDirection: "column", gap: "6px", flex: 1 }}>
                      <Skeleton.Input active size="small" style={{ width: "160px", height: "12px", borderRadius: "4px" }} />
                      <Skeleton.Input active size="small" style={{ width: "110px", height: "12px", borderRadius: "4px" }} />
                      <Skeleton.Input active size="small" style={{ width: "140px", height: "12px", borderRadius: "4px" }} />
                    </div>
                  </div>
                </div>
              </div>
            ) : prescriptionHistory?.length > 0 ? (
              <div 
                style={{ 
                  width: "100%", 
                  flex: 1,
                  borderRadius: "8px",
                  border: "1px solid #e2e8f0",
                  overflow: "hidden",
                  cursor: "pointer",
                  position: "relative",
                  display: "flex",
                  flexDirection: "column",
                  backgroundColor: "#fff",
                  minHeight: "220px",
                  transition: "box-shadow 0.2s",
                }}
                onClick={() => setShowPrescriptionHistory(true)}
                onMouseEnter={() => setPrescriptionCardHover(true)}
                onMouseLeave={() => setPrescriptionCardHover(false)}
              >
                {/* Rx Header */}
                <div style={{ borderBottom: "2px solid #0ea5e9", padding: "12px", backgroundColor: "#fafafa" }}>
                  <div style={{ fontWeight: "700", fontSize: "13px", color: "#1e3a8a" }}>
                    Dr. {prescriptionHistory[0]?.prescription?.doctor_name || prescriptionHistory[0]?.doctor?.name || "Doctor"}
                  </div>
                  <div style={{ fontSize: "10px", color: "#64748b" }}>
                    REG NO: {prescriptionHistory[0]?.prescription?.doctor_reg_no || "N/A"}
                  </div>
                </div>

                {/* Rx Content */}
                <div style={{ padding: "12px", flex: 1, fontSize: "11px", display: "flex", flexDirection: "column", gap: "8px" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse" }}>
                    <tbody>
                      <tr>
                        <td style={{ color: "#64748b", width: "70px", padding: "2px 0" }}>Date & Time</td>
                        <td style={{ color: "#0f172a", fontWeight: "500" }}>: {(() => {
                          const latestRx = prescriptionHistory[0];
                          const latestDateRaw =
                            latestRx?.submitted_at ||
                            latestRx?.created_at ||
                            latestRx?.date ||
                            latestRx?.created ||
                            latestRx?.prescription?.created_at ||
                            (submittedAt > 0 ? new Date(submittedAt).toISOString() : null);
                          if (!latestDateRaw || !dayjs(latestDateRaw).isValid()) return "--";
                          const hasTime = typeof latestDateRaw === 'string' && (latestDateRaw.includes(':') || latestDateRaw.includes('T'));
                          return hasTime ? dayjs(latestDateRaw).format("DD MMM YYYY, h:mm A") : dayjs(latestDateRaw).format("DD MMM YYYY");
                        })()}</td>
                      </tr>
                      <tr>
                        <td style={{ color: "#64748b", padding: "2px 0" }}>Diagnosis</td>
                        <td style={{ color: "#0f172a", fontWeight: "600" }}>: {(() => {
                          const latestRx = prescriptionHistory[0];
                          const rawDx =
                            latestRx?.prescription?.diagnosis ||
                            latestRx?.diagnosis ||
                            latestRx?.prescription_data?.diagnosis ||
                            latestRx?.prescription?.diagnosis_data ||
                            latestRx?.diagnosis_data;
                          if (!rawDx) return "General Consultation";
                          if (typeof rawDx === "string") return rawDx.trim() || "General Consultation";
                          if (Array.isArray(rawDx) && rawDx.length > 0) {
                            const formatted = rawDx
                              .map(d => typeof d === "object" && d !== null ? (d.diagnosis || d.symptomes || d.name || d.label || d.value || d.diagnosis_name || "") : String(d || "").trim())
                              .filter(Boolean)
                              .join(", ");
                            return formatted || "General Consultation";
                          }
                          return "General Consultation";
                        })()}</td>
                      </tr>
                      {prescriptionHistory[0]?.prescription?.prescription?.length > 0 && (
                        <tr>
                          <td style={{ color: "#64748b", padding: "2px 0", verticalAlign: "top" }}>Medicines</td>
                          <td style={{ color: "#0f172a" }}>
                            : {prescriptionHistory[0].prescription.prescription.slice(0, 3).map((m, idx) => {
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
                                <div key={idx} style={{ fontSize: "10px", marginBottom: "3px" }}>
                                  <span style={{ fontWeight: 600 }}>• {m.drug_name || m.product_name || m.name}</span>
                                  {comp && (
                                    <div style={{ fontSize: "9.5px", color: "#475569", paddingLeft: "8px", fontWeight: 500 }}>
                                      {comp}
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                            {prescriptionHistory[0].prescription.prescription.length > 3 && (
                              <div style={{ fontSize: "9px", color: "#0ea5e9", fontStyle: "italic", marginLeft: "6px" }}>
                                + {prescriptionHistory[0].prescription.prescription.length - 3} more
                              </div>
                            )}
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                  {prescriptionHistory[0]?.prescription?.vital_sign && (() => {
                    const vs = prescriptionHistory[0].prescription.vital_sign;
                    const hasClinical = Object.keys(vs).some(k => k !== 'blood_group' && vs[k] !== undefined && vs[k] !== null && String(vs[k]).trim() !== '');
                    if (!hasClinical) return null;
                    return (
                      <div style={{ marginTop: "4px", borderTop: "1px dashed #e2e8f0", paddingTop: "8px" }}>
                        <span style={{ fontWeight: "700", color: "#475569", fontSize: "10px" }}>VITALS: </span>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "4px", color: "#64748b" }}>
                          {vs.weight && <span>Wt: {vs.weight}{vs.weight_unit || 'kg'}</span>}
                          {((vs.high_bp && vs.low_bp) || vs.bp) && <span>BP: {vs.high_bp && vs.low_bp ? `${vs.high_bp}/${vs.low_bp}` : vs.bp}</span>}
                          {vs.pulse && <span>Pulse: {vs.pulse} bpm</span>}
                          {vs.temperature && <span>Temp: {vs.temperature}{vs.temperature_unit || '°F'}</span>}
                          {vs.spo2 && <span>SpO2: {vs.spo2}%</span>}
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
                    background: "rgba(0,0,0,0.5)",
                    color: "#fff",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    opacity: prescriptionCardHover ? 1 : 0,
                    transition: "opacity 0.3s ease-in-out",
                    pointerEvents: "none"
                  }}
                >
                  <FullscreenOutlined style={{ fontSize: '24px', marginBottom: '8px' }} />
                  <span style={{ fontSize: '14px', fontWeight: 500 }}>View In Full Size</span>
                </div>

                {loadingLastCase && (
                  <div style={{ position: "absolute", inset: 0, backgroundColor: "rgba(255,255,255,0.7)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <LoadingOutlined style={{ fontSize: 24, color: "#0ea5e9" }} />
                  </div>
                )}
              </div>
            ) : (
              <div style={{ flex: 1, backgroundColor: "#f8fafc", border: "1px dashed #cbd5e1", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", color: "#94a3b8", minHeight: "200px", fontSize: "13px" }}>
                No previous records
              </div>
            )}
          </div>
        </div>

        {/* COLUMN 2 — ABHA Health Records */}
        <div style={{
          display: "flex", flexDirection: "column", minWidth: 0,
          gridColumn: viewLayout === 'auto' ? "2" : viewLayout === "tiled" ? "2" :
            viewLayout === 'spotlight' ? "1" : viewLayout === 'sidebar' ? '2' : undefined,
          gridRow: viewLayout === 'auto' ? "1" :
            viewLayout === "tiled" ? "1"
              : viewLayout === 'spotlight' ? "2"
                : viewLayout === 'sidebar' ? '1' : undefined,

        }}>
          <div style={{ backgroundColor: "#fff", borderRadius: "12px", boxShadow: "0px 4px 20px 0px #0000000F", overflow: "hidden", flex: 1 }}>
            <AbhaHealthRecordsPanel
              patientId={details?.patient}
              patientDetails={{ ...details, ...vitals }}
              abhaAddressOverride={dynamicAbha}
            />
          </div>
        </div>




        {/* row -2  COLUMN 2 — EHR Documents */}
        {true && (   // remove the (viewLayout !== 'spotlight') exclusion
          <div style={{
            gridColumn: viewLayout === "auto" ? "2" : viewLayout === "tiled" ? "3"
              : viewLayout === 'spotlight' ? "2"
                : viewLayout === 'sidebar' ? '3' : undefined,
            gridRow: viewLayout == "auto" ? "2" : viewLayout == "tiled" ? "1"
              : viewLayout === 'spotlight' ? "2 / span 2"
                : viewLayout === 'sidebar' ? '1 / span 3' : undefined,
            height: "100%",
            // width:"100%"
          }}>
            <div
              style={{
                backgroundColor: isCardDragActive ? "#eff6ff" : "#fff",
                borderRadius: "12px",
                padding: "20px",
                boxShadow: "0px 4px 20px 0px #0000000F",
                flex: 1,
                position: "relative",
                height: "100%",
                border: isCardDragActive ? "2px dashed #3b82f6" : "2px solid transparent",
                transition: "all 0.2s ease"
              }}
              onDragOver={handleCardDragOver}
              onDragLeave={handleCardDragLeave}
              onDrop={handleCardDrop}
            >
              {isCardDragActive && (
                <div
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundColor: "rgba(239, 246, 255, 0.95)",
                    border: "2px dashed #3b82f6",
                    borderRadius: "12px",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    zIndex: 10,
                    pointerEvents: "none"
                  }}
                >
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "8px", pointerEvents: "none" }}>
                    <UploadOutlined style={{ fontSize: "32px", color: "#3b82f6" }} />
                    <span style={{ fontSize: "14px", fontWeight: "600", color: "#1d4ed8" }}>Drop file here to upload</span>
                  </div>
                </div>
              )}
              <div className="d-flex justify-content-between align-items-center mb-1">
                <h6 style={{
                  margin: 0,
                  color: "#0F172A",
                  fontSize: "18px",
                  fontWeight: "500",
                  fontFamily: "Roboto",
                  lineHeight: "100%",
                  letterSpacing: "-0.02em",
                  textAlign: "center"
                }}>EHR Documents</h6>
                <div
                  onClick={() => setFileUploadModal(true)}
                  onMouseEnter={e => {
                    e.currentTarget.style.backgroundColor = '#dbeafe';
                    e.currentTarget.style.borderColor = '#93c5fd';
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.backgroundColor = '#eff6ff';
                    e.currentTarget.style.borderColor = '#bfdbfe';
                  }}
                  style={{
                    width: "34px",
                    height: "34px",
                    borderRadius: "50%",
                    border: "1px solid #bfdbfe",
                    backgroundColor: "#eff6ff",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                    flexShrink: 0,
                    transition: "background-color 0.2s, border-color 0.2s"
                  }}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#1d4ed8" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 16V4" />
                    <path d="M8 8l4-4 4 4" />
                    <path d="M20 21H4" />
                    <path d="M4 18v2a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-2" />
                  </svg>
                </div>
              </div>
              {/* Direct click-to-upload box */}
              <div
                onClick={() => !directUploadLoading && document.getElementById('ehr-card-file-input').click()}
                onMouseEnter={e => {
                  if (!directUploadLoading) {
                    e.currentTarget.style.backgroundColor = '#eff6ff';
                    e.currentTarget.style.borderColor = '#3b82f6';
                  }
                }}
                onMouseLeave={e => {
                  if (!directUploadLoading) {
                    e.currentTarget.style.backgroundColor = '#F8F9FA';
                    e.currentTarget.style.borderColor = '#BFDBFE';
                  }
                }}
                style={{
                  border: "1px dashed #BFDBFE",
                  borderRadius: "8px",
                  padding: "16px",
                  textAlign: "center",
                  backgroundColor: "#F8F9FA",
                  cursor: directUploadLoading ? "not-allowed" : "pointer",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "6px",
                  marginTop: "8px",
                  marginBottom: "16px",
                  transition: "all 0.2s ease",
                  position: "relative"
                }}
              >
                <input
                  type="file"
                  id="ehr-card-file-input"
                  style={{ display: "none" }}
                  accept="application/pdf,image/*"
                  onChange={handleFileInputChange}
                  disabled={directUploadLoading}
                />
                {directUploadLoading ? (
                  <>
                    <LoadingOutlined style={{ fontSize: "24px", color: "#3b82f6" }} spin />
                    <div style={{ color: "#3b82f6", fontSize: "13px", fontWeight: "500" }}>
                      Uploading document...
                    </div>
                  </>
                ) : (
                  <>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                      <polyline points="17 8 12 3 7 8" />
                      <line x1="12" y1="3" x2="12" y2="15" />
                    </svg>
                    <div style={{ color: "#0f172a", fontSize: "13px", fontWeight: "500" }}>
                      Drop files here or click to browse
                    </div>
                    <div style={{ color: "#94a3b8", fontSize: "11px" }}>
                      Supports PDF, JPG, PNG, JPEG (Max 5MB)
                    </div>
                  </>
                )}
              </div>

            <div style={{ 
              fontFamily: "Roboto, sans-serif",
              fontWeight: "500",
              fontSize: "14px",
              lineHeight: "100%",
              letterSpacing: "-0.02em",
              textAlign: "center",
              color: "#64748B",
              width: "106px",
              height: "16px",
              opacity: 1,
              marginBottom: "8px", 
              marginTop: "4px" 
            }}>
              Uploaded Files
            </div>
            <div className="d-flex flex-column" style={{ gap: "10px" }}>
              {[...(fileHistory || []), ...(extraFileList || [])]?.slice(0, 4).map((each, index) => {
                const getFileName = () => {
                  if (each.file_name) return each.file_name;
                  if (each.file && each.file.file_name) return each.file.file_name;
                  const fileUrl = each.file_url || (each.file && each.file.file_url) || (typeof each.file === 'string' ? each.file : null);
                  if (fileUrl && typeof fileUrl === 'string') {
                    const parts = fileUrl.split('/');
                    return parts[parts.length - 1] || 'Document';
                  }
                  return 'Document';
                };
                const isPdf = getFileName().toLowerCase().endsWith('.pdf');
                const getDocTypeLabel = () => {
                  const type = each.document_type;
                  if (type === 'prescription') return 'RX';
                  if (type === 'lab_report') return 'Lab Report';
                  if (type === 'dental_report') return 'Dental Report';
                  if (type === 'x_ray') return 'X-Ray';
                  return isPdf ? "Lab Report" : "RX";
                };
                const docType = each.document_type;
                const canExport = docType === 'prescription' || docType === 'lab_report' || !docType;

                return (
                  <div key={index} className="d-flex align-items-center justify-content-between p-2" style={{ border: "1px solid #f1f5f9", borderRadius: "8px", backgroundColor: "#fafafa" }}>
                    <div 
                      className="d-flex align-items-center" 
                      style={{ gap: "10px", flex: 1, minWidth: 0, cursor: "pointer" }}
                      onClick={() => {
                        const url = each.file_url || (each.file && each.file.file_url) || (typeof each.file === 'string' ? each.file : null) || (each.file && each.file.url);
                        if (url) window.open(url, "_blank");
                      }}
                    >
                      <div style={{ width: "34px", height: "34px", borderRadius: "8px", flexShrink: 0, backgroundColor: isPdf ? "#fee2e2" : "#e0f2fe", color: isPdf ? "#ef4444" : "#0ea5e9", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "15px" }}>
                        {isPdf ? <FilePdfOutlined /> : <i className="fas fa-image" />}
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ color: "#0f172a", fontSize: "12px", fontWeight: "600", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: "130px" }}>{getFileName()}</div>
                        <div style={{ color: "#94a3b8", fontSize: "10px" }}>{each.date || dayjs().format("DD/MM/YYYY")} · {getDocTypeLabel()}</div>
                      </div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "6px", flexShrink: 0 }}>
                      {canExport ? (
                        <Button
                          size="small"
                          loading={exportLoading && exportingFileId === (each.id || each.file_id)}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleExportFile(each);
                          }}
                          style={{ color: "#0ea5e9", fontWeight: "600", borderColor: "#bae6fd", backgroundColor: "#f0f9ff", fontSize: "10px", flexShrink: 0 }}
                        >
                          Export
                        </Button>
                      ) : (
                        <Button
                          size="small"
                          onClick={(e) => {
                            e.stopPropagation();
                            const url = each.file_url || (each.file && each.file.file_url) || (typeof each.file === 'string' ? each.file : null) || (each.file && each.file.url);
                            if (url) window.open(url, "_blank");
                          }}
                          style={{ color: "#64748B", fontWeight: "600", borderColor: "#CBD5E1", backgroundColor: "#F1F5F9", fontSize: "10px", flexShrink: 0 }}
                        >
                          View
                        </Button>
                      )}
                      <Popconfirm
                        title="Delete Document"
                        description="Are you sure you want to delete this document?"
                        onConfirm={(e) => {
                          e?.stopPropagation();
                          handleDeleteFile(each, index);
                        }}
                        onCancel={(e) => e?.stopPropagation()}
                        okText="Delete"
                        cancelText="Cancel"
                        okButtonProps={{ danger: true }}
                      >
                        <Button
                          size="small"
                          danger
                          type="text"
                          loading={deletingFileId === (each.id || each.file_id || index)}
                          onClick={(e) => e.stopPropagation()}
                          icon={<DeleteOutlined style={{ fontSize: "12px", color: "#EF4444" }} />}
                          style={{
                            color: "#EF4444",
                            backgroundColor: "#FEF2F2",
                            borderColor: "#FECACA",
                            borderWidth: "1px",
                            borderStyle: "solid",
                            fontSize: "11px",
                            padding: "0 6px",
                            height: "24px",
                            borderRadius: "4px",
                            display: "inline-flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                          title="Delete document"
                        />
                      </Popconfirm>
                    </div>
                  </div>
                );
              })}
              {([...(fileHistory || []), ...(extraFileList || [])]?.length === 0) && (
                <div className="text-center" style={{ color: "#94a3b8", padding: "20px 0", fontSize: "13px" }}>No files uploaded</div>
              )}
            </div>
          </div>
        </div>
      )}

        {/* BOTTOM LEFT (SPAN 2 COLUMNS) — Patient Health Trends */}
        <div style={{
          gridColumn: viewLayout === "auto" ? "1"
            : viewLayout === 'spotlight' ? "1"
              : viewLayout === 'sidebar' ? '1'
                : viewLayout === 'tiled' ? "1 / span 2"
                  : "1",
          gridRow: viewLayout == "auto" ? "2"
            : viewLayout === 'spotlight' ? "3"
              : viewLayout === 'sidebar' ? '3'
                : viewLayout === 'tiled' ? "2"
                  : undefined,
          // height: "100%",
          width: "100%"

        }}>
          <div style={{ backgroundColor: "#fff", borderRadius: "12px", padding: "20px", boxShadow: "0px 4px 20px 0px #0000000F", height: "100%", width: "100%" }}>
            <div className="d-flex justify-content-between align-items-center mb-4" style={{ width: "100%", gap: "12px", flexWrap: "wrap" }}>
              <h6 style={{
                margin: 0,
                color: "#0F172A",
                fontSize: "18px",
                fontWeight: "500",
                fontFamily: "Roboto",
                lineHeight: "100%",
                letterSpacing: "-0.02em",
                textAlign: "left",
                display: "flex",
                flex: "1 1 auto"
              }}>Patient Health Trends</h6>
              <div className="d-flex align-items-center" style={{ gap: "12px", marginLeft: "auto", flexWrap: "wrap" }}>
                <div
                  className="view-more-trends-btn"
                  style={{
                    fontWeight: "500",
                    fontFamily: "Roboto",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    padding: "8px 16px",
                    borderRadius: "8px"
                  }}
                  onClick={() => setShowVitalTrendsModal(true)}
                >
                  <EyeOutlined style={{ color: "#004E90", fontSize: "16px" }} /> View more
                </div>
                <Button
                  shape="circle"
                  icon={<PlusOutlined style={{ color: "#004E90", fontSize: "16px" }} />}
                  className="trends-plus-btn"
                  onClick={() => setVitalModal(true)}
                />
              </div>
            </div>

            <div className="d-flex align-items-start mb-4" style={{ gap: "10px 12px", flexWrap: "wrap", width: "100%", overflow: "hidden" }}>
              <div className="d-flex flex-wrap" style={{ gap: "8px", maxWidth: "100%" }}>
                <div
                  onClick={() => setActiveTrendTab("vitals")}
                  style={{
                    padding: "6px 16px", borderRadius: "20px", fontWeight: "600", cursor: "pointer",
                    background: activeTrendTab === "vitals" ? "linear-gradient(202.72deg, #006CC7 14.76%, #004E90 103.57%, #006CC7 192.39%)" : "transparent",
                    color: activeTrendTab === "vitals" ? "#fff" : "#64748b",
                    border: activeTrendTab === "vitals" ? "1px solid transparent" : "1px solid #e2e8f0",
                    whiteSpace: "nowrap",
                    display: "flex"
                  }}
                >
                  Vitals
                </div>
                <div
                  onClick={() => setActiveTrendTab("cbc")}
                  style={{
                    padding: "6px 16px", borderRadius: "20px", fontSize: "13px", fontWeight: "600", cursor: "pointer",
                    background: activeTrendTab === "cbc" ? "linear-gradient(202.72deg, #006CC7 14.76%, #004E90 103.57%, #006CC7 192.39%)" : "transparent",
                    color: activeTrendTab === "cbc" ? "#fff" : "#64748b",
                    border: activeTrendTab === "cbc" ? "1px solid transparent" : "1px solid #e2e8f0",
                    whiteSpace: "nowrap"
                  }}
                >
                  Investigations (CBC)
                </div>
                <div
                  onClick={() => setActiveTrendTab("sugar")}
                  style={{
                    padding: "6px 16px", borderRadius: "20px", fontSize: "13px", fontWeight: "600", cursor: "pointer",
                    background: activeTrendTab === "sugar" ? "linear-gradient(202.72deg, #006CC7 14.76%, #004E90 103.57%, #006CC7 192.39%)" : "transparent",
                    color: activeTrendTab === "sugar" ? "#fff" : "#64748b",
                    border: activeTrendTab === "sugar" ? "1px solid transparent" : "1px solid #e2e8f0",
                    whiteSpace: "nowrap"
                  }}
                >
                  Blood Sugar
                </div>
              </div>

              <div style={{ display: "flex", gap: "10px 12px", flexWrap: "wrap", alignItems: "center", flex: "1 1 100%", minWidth: 0, overflow: "hidden" }}>
                {activeTrendTab === "vitals" && (
                  <>
                    <div className="d-flex align-items-center"><div style={{ width: "10px", height: "10px", borderRadius: "50%", backgroundColor: "#3b82f6", marginRight: "6px" }}></div><span style={{ fontSize: "12px", color: "#64748b" }}>Systolic</span></div>
                    <div className="d-flex align-items-center"><div style={{ width: "10px", height: "10px", borderRadius: "50%", backgroundColor: "#06b6d4", marginRight: "6px" }}></div><span style={{ fontSize: "12px", color: "#64748b" }}>Diastolic</span></div>
                    <div className="d-flex align-items-center"><div style={{ width: "10px", height: "10px", borderRadius: "50%", backgroundColor: "#fca5a5", marginRight: "6px" }}></div><span style={{ fontSize: "12px", color: "#64748b" }}>Pulse</span></div>
                    <div className="d-flex align-items-center"><div style={{ width: "10px", height: "10px", borderRadius: "50%", backgroundColor: "#16a34a", marginRight: "6px" }}></div><span style={{ fontSize: "12px", color: "#64748b" }}>Weight (kg)</span></div>
                    <div className="d-flex align-items-center"><div style={{ width: "10px", height: "10px", borderRadius: "50%", backgroundColor: "#f59e0b", marginRight: "6px" }}></div><span style={{ fontSize: "12px", color: "#64748b" }}>Temp (°F)</span></div>
                    <div className="d-flex align-items-center"><div style={{ width: "10px", height: "10px", borderRadius: "50%", backgroundColor: "#8b5cf6", marginRight: "6px" }}></div><span style={{ fontSize: "12px", color: "#64748b" }}>SPO2 (%)</span></div>
                    <div className="d-flex align-items-center"><div style={{ width: "10px", height: "10px", borderRadius: "50%", backgroundColor: "#ec4899", marginRight: "6px" }}></div><span style={{ fontSize: "12px", color: "#64748b" }}>RR</span></div>
                  </>
                )}
                {activeTrendTab === "cbc" && (
                  <>
                    <div className="d-flex align-items-center"><div style={{ width: "10px", height: "10px", borderRadius: "50%", backgroundColor: "#8b5cf6", marginRight: "6px" }}></div><span style={{ fontSize: "12px", color: "#64748b" }}>Hemoglobin (g/dl)</span></div>
                    <div className="d-flex align-items-center"><div style={{ width: "10px", height: "10px", borderRadius: "50%", backgroundColor: "#f59e0b", marginRight: "6px" }}></div><span style={{ fontSize: "12px", color: "#64748b" }}>WBC (X10^9/l)</span></div>
                  </>
                )}
                {activeTrendTab === "sugar" && (
                  <>
                    <div className="d-flex align-items-center"><div style={{ width: "10px", height: "10px", borderRadius: "50%", backgroundColor: "#10b981", marginRight: "6px" }}></div><span style={{ fontSize: "12px", color: "#64748b" }}>Fasting (Lab)</span></div>
                    <div className="d-flex align-items-center"><div style={{ width: "10px", height: "10px", borderRadius: "50%", backgroundColor: "#059669", marginRight: "6px" }}></div><span style={{ fontSize: "12px", color: "#64748b" }}>Postprandial (Lab)</span></div>
                    <div className="d-flex align-items-center"><div style={{ width: "10px", height: "10px", borderRadius: "50%", backgroundColor: "#3b82f6", marginRight: "6px" }}></div><span style={{ fontSize: "12px", color: "#64748b" }}>Sugar (Vitals)</span></div>
                  </>
                )}
              </div>
            </div>

            <div style={{ width: "100%", height: "250px" }}>
              {(() => {
                const parseFloatOrNull = (val) => {
                  if (val === undefined || val === null || val === "" || val === "NA") return null;
                  const parsed = parseFloat(val);
                  return isNaN(parsed) ? null : parsed;
                };

                let filteredHistory = (prescriptionHistory || []);
                if (activeTrendTab === "vitals") {
                  filteredHistory = filteredHistory.filter(record => {
                    const v = record?.prescription?.vital_sign || {};
                    return (
                      (v.weight && v.weight !== "NA" && v.weight !== "") ||
                      (v.pulse && v.pulse !== "NA" && v.pulse !== "") ||
                      (v.high_bp && v.high_bp !== "NA" && v.high_bp !== "") ||
                      (v.low_bp && v.low_bp !== "NA" && v.low_bp !== "") ||
                      (v.temperature && v.temperature !== "NA" && v.temperature !== "") ||
                      (v.spo2 && v.spo2 !== "NA" && v.spo2 !== "") ||
                      (v.respiratory_rate && v.respiratory_rate !== "NA" && v.respiratory_rate !== "")
                    );
                  });
                } else if (activeTrendTab === "cbc") {
                  filteredHistory = filteredHistory.filter(record => {
                    const invs = record?.prescription?.investigations || [];
                    return invs.some(i => /hemoglobin|hb|wbc|white blood/i.test(i.parameter));
                  });
                } else if (activeTrendTab === "sugar") {
                  filteredHistory = filteredHistory.filter(record => {
                    const invs = record?.prescription?.investigations || [];
                    const hasSugarInv = invs.some(i => /fasting|fbs|postprandial|pp/i.test(i.parameter));
                    const v = record?.prescription?.vital_sign || {};
                    const hasSugarVital = v.glucose_level && v.glucose_level !== "NA" && v.glucose_level !== "";
                    return hasSugarInv || hasSugarVital;
                  });
                }

                const chartData = filteredHistory.slice(0, 10).reverse();
                if (chartData.length === 0) return <div className="w-100 h-100 d-flex align-items-center justify-content-center text-muted">No data available to trend</div>;

                const categories = chartData.map(record => dayjs(record.created_at || record.date).format("DD MMM"));
                let series = [];
                let yAxisMax = 180;

                if (activeTrendTab === "vitals") {
                  const sysData = chartData.map(record => parseFloatOrNull(record?.prescription?.vital_sign?.high_bp));
                  const diaData = chartData.map(record => parseFloatOrNull(record?.prescription?.vital_sign?.low_bp));
                  const pulseData = chartData.map(record => parseFloatOrNull(record?.prescription?.vital_sign?.pulse));
                  const weightData = chartData.map(record => parseFloatOrNull(record?.prescription?.vital_sign?.weight));
                  const tempData = chartData.map(record => parseFloatOrNull(record?.prescription?.vital_sign?.temperature));
                  const spo2Data = chartData.map(record => parseFloatOrNull(record?.prescription?.vital_sign?.spo2));
                  const rrData = chartData.map(record => parseFloatOrNull(record?.prescription?.vital_sign?.respiratory_rate));
                  yAxisMax = 180;
                  series = [
                    { name: 'Systolic', data: sysData, color: '#3b82f6', lineWidth: 2, marker: { fillColor: '#3b82f6', lineWidth: 2, lineColor: '#fff' } },
                    { name: 'Diastolic', data: diaData, color: '#06b6d4', lineWidth: 2, marker: { fillColor: '#06b6d4', lineWidth: 2, lineColor: '#fff' } },
                    { name: 'Pulse', data: pulseData, color: '#fca5a5', lineWidth: 2, dashStyle: 'ShortDash', marker: { fillColor: '#fca5a5', lineWidth: 2, lineColor: '#fff' } },
                    { name: 'Weight (kg)', data: weightData, color: '#16a34a', lineWidth: 2, marker: { fillColor: '#16a34a', lineWidth: 2, lineColor: '#fff' } },
                    { name: 'Temp (°F)', data: tempData, color: '#f59e0b', lineWidth: 2, marker: { fillColor: '#f59e0b', lineWidth: 2, lineColor: '#fff' } },
                    { name: 'SPO2 (%)', data: spo2Data, color: '#8b5cf6', lineWidth: 2, marker: { fillColor: '#8b5cf6', lineWidth: 2, lineColor: '#fff' } },
                    { name: 'RR', data: rrData, color: '#ec4899', lineWidth: 2, dashStyle: 'ShortDash', marker: { fillColor: '#ec4899', lineWidth: 2, lineColor: '#fff' } }
                  ];
                }
                else if (activeTrendTab === "cbc") {
                  const hbData = chartData.map(record => {
                    const invs = record?.prescription?.investigations || [];
                    const found = invs.find(i => /hemoglobin|hb/i.test(i.parameter));
                    return found ? parseFloat(found.result) : null;
                  });
                  const wbcData = chartData.map(record => {
                    const invs = record?.prescription?.investigations || [];
                    const found = invs.find(i => /wbc|white blood/i.test(i.parameter));
                    return found ? parseFloat(found.result) : null;
                  });
                  yAxisMax = 140;
                  series = [
                    { name: 'Hemoglobin (g/dl)', data: hbData, color: '#8b5cf6', lineWidth: 2, marker: { fillColor: '#8b5cf6', lineWidth: 2, lineColor: '#fff' } },
                    { name: 'WBC (X10^9/l)', data: wbcData, color: '#f59e0b', lineWidth: 2, dashStyle: 'ShortDash', marker: { fillColor: '#f59e0b', lineWidth: 2, lineColor: '#fff' } }
                  ];
                }
                else if (activeTrendTab === "sugar") {
                  const fastingData = chartData.map(record => {
                    const invs = record?.prescription?.investigations || [];
                    const found = invs.find(i => /fasting|fbs/i.test(i.parameter));
                    return found ? parseFloat(found.result) : null;
                  });
                  const ppData = chartData.map(record => {
                    const invs = record?.prescription?.investigations || [];
                    const found = invs.find(i => /postprandial|pp/i.test(i.parameter));
                    return found ? parseFloat(found.result) : null;
                  });
                  const vitalSugarData = chartData.map(record => parseFloatOrNull(record?.prescription?.vital_sign?.glucose_level));
                  yAxisMax = 200; // Sugar can be higher
                  series = [
                    {
                      name: 'Fasting (Lab)',
                      data: fastingData,
                      color: '#10b981',
                      lineWidth: 2,
                      marker: { fillColor: '#10b981', lineWidth: 2, lineColor: '#fff' }
                    },
                    {
                      name: 'Postprandial (Lab)',
                      data: ppData,
                      color: '#059669',
                      lineWidth: 2,
                      dashStyle: 'ShortDash',
                      marker: { fillColor: '#059669', lineWidth: 2, lineColor: '#fff' }
                    },
                    {
                      name: 'Sugar (Vitals)',
                      data: vitalSugarData,
                      color: '#3b82f6',
                      lineWidth: 2,
                      marker: { fillColor: '#3b82f6', lineWidth: 2, lineColor: '#fff' }
                    }
                  ];
                }

                const options = {
                  chart: { type: 'spline', height: 250, style: { fontFamily: 'inherit' } },
                  title: { text: '' },
                  xAxis: {
                    categories,
                    gridLineWidth: 1,
                    gridLineColor: '#f1f5f9',
                    lineColor: '#e2e8f0',
                    tickColor: '#e2e8f0',
                    labels: { style: { color: '#64748b' } }
                  },
                  yAxis: {
                    title: { text: '' },
                    min: 0,
                    max: yAxisMax,
                    tickInterval: 20,
                    gridLineColor: '#f1f5f9',
                    labels: { style: { color: '#94a3b8' } }
                  },
                  legend: { enabled: false },
                  credits: { enabled: false },
                  tooltip: { shared: true, crosshairs: true },
                  plotOptions: {
                    spline: { marker: { radius: 5, symbol: 'circle' }, connectNulls: true },
                    areaspline: { marker: { radius: 5, symbol: 'circle' }, connectNulls: true }
                  },
                  series: series
                };

                return <HighchartsReact highcharts={Highcharts} options={options} />;
              })()}
            </div>
          </div>
        </div>

        {/* BOTTOM RIGHT (COLUMN 3) - Vaccinations */}
        <div
          ref={vacinationRef}
          style={{
            gridColumn:
              viewLayout === "auto" ? "1/span 2"
                : viewLayout === "tiled" ? "3"
                  : viewLayout === 'spotlight' ? "1 / span 2"   // <-- add this
                    : viewLayout === 'sidebar' ? '2'
                      : viewLayout === 'sidebar' ? '2' : undefined,
            gridRow:
              viewLayout == "auto" ? "3"
                : viewLayout === "tiled" ? "2"
                  : viewLayout === 'spotlight' ? "4"            // <-- add this
                    : viewLayout === 'sidebar' ? '3' : undefined,
            width: "100%",
            alignSelf: "stretch",
          }}
        >
          <div style={{ backgroundColor: "#fff", borderRadius: "12px", padding: "20px", boxShadow: "0px 4px 20px 0px #0000000F", height: "100%", display: "flex", flexDirection: "column", width: "100%" }}>
            {/* Card Header */}
            <div className="d-flex align-items-center mb-3" style={{ gap: "8px", width: "100%" }}>
              <div style={{ width: "28px", height: "28px", borderRadius: "8px", backgroundColor: "#f0fdf4", display: "flex", gap: "1rem", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                {/* Syringe Icon */}
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m18 2 4 4" />
                  <path d="m17 7 3-3" />
                  <path d="M19 9 8.7 19.3c-.2.2-.5.3-.7.3H5v-3c0-.3.1-.5.3-.7L15.6 5" />
                  <path d="m9 11 4 4" />
                  <path d="m5 19-3 3" />
                  <path d="m14 4 6 6" />
                </svg>
              </div>

              <h6 style={{
                margin: 0,
                color: "#0F172A",
                fontSize: "18px",
                fontWeight: "500",
                fontFamily: "Roboto",
                lineHeight: "100%",
                letterSpacing: "-0.02em",
                textAlign: "center"
              }}>Vaccinations</h6>
            </div>

            {vaccinationLoading ? (
              <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", minHeight: "140px" }}>
                <Spin size="small" />
              </div>
            ) : patientVaccinationSummary?.lastVaccinated || patientVaccinationSummary?.nextDue ? (
              <div style={{ display: "flex", flexDirection: "column", flex: 1, gap: "1rem" }}>
                {/* Section label */}
                <div style={{ fontSize: "12px", fontWeight: "600", color: "#64748b", marginBottom: "4px" }}>
                  Last Vaccination
                </div>

                {/* Last Vaccinated Row */}
                <div style={{ marginBottom: "8px" }}>
                  {patientVaccinationSummary.lastVaccinated ? (
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "1rem" }}>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: "500", fontSize: "14px", color: "#0f172a", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {patientVaccinationSummary.lastVaccinated.vaccineName} ({patientVaccinationSummary.lastVaccinated.doseName})
                        </div>
                        <div style={{ fontSize: "12px", color: "#64748b", marginTop: "2px" }}>
                          {patientVaccinationSummary.lastVaccinated.date}
                        </div>
                      </div>
                      <span style={{ backgroundColor: "#dcfce7", color: "#16a34a", fontSize: "12px", fontWeight: "500", padding: "2px 8px", borderRadius: "4px", whiteSpace: "nowrap", flexShrink: 0 }}>
                        Completed
                      </span>
                    </div>
                  ) : (
                    <div style={{ fontSize: "13px", color: "#94a3b8" }}>No completed doses yet</div>
                  )}
                </div>

                <div style={{ borderTop: "1px solid #f1f5f9", margin: "8px 0" }} />

                {/* Next Due Row */}
                <div>
                  <div style={{ fontSize: "12px", fontWeight: "600", color: "#64748b", marginBottom: "8px" }}>
                    Next Due
                  </div>
                  {patientVaccinationSummary.nextDue ? (
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "8px" }}>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: "500", fontSize: "14px", color: "#0f172a" }}>
                          {patientVaccinationSummary.nextDue.vaccineName} ({patientVaccinationSummary.nextDue.doseName})
                        </div>
                        <div style={{ fontSize: "12px", color: "#64748b", marginTop: "2px" }}>
                          {patientVaccinationSummary.nextDue.date}
                        </div>
                      </div>
                      <span style={{
                        backgroundColor: patientVaccinationSummary.nextDue.status === "overdue" ? "#fee2e2" : "#fef9c3",
                        color: patientVaccinationSummary.nextDue.status === "overdue" ? "#dc2626" : "#ca8a04",
                        fontSize: "12px",
                        fontWeight: "500",
                        padding: "2px 8px",
                        borderRadius: "4px",
                        whiteSpace: "nowrap",
                        flexShrink: 0
                      }}>
                        {patientVaccinationSummary.nextDue.status === "overdue" ? "Overdue" : "Upcoming"}
                      </span>
                    </div>
                  ) : (
                    <div style={{ fontSize: "13px", color: "#64748b" }}>All scheduled doses completed</div>
                  )}
                </div>
              </div>
            ) : loadingPrescriptions ? (
              <div style={{ display: "flex", flexDirection: "column", flex: 1, gap: "14px", padding: "8px 0" }}>
                <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                  <Skeleton.Input active size="small" style={{ width: "90px", height: "13px", borderRadius: "4px" }} />
                  <Skeleton.Input active size="small" style={{ width: "160px", height: "14px", borderRadius: "4px" }} />
                </div>
                <div style={{ borderTop: "1px solid #f1f5f9", margin: "4px 0" }} />
                <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                  <Skeleton.Input active size="small" style={{ width: "80px", height: "13px", borderRadius: "4px" }} />
                  <Skeleton.Input active size="small" style={{ width: "130px", height: "14px", borderRadius: "4px" }} />
                </div>
              </div>
            ) : (
              <div style={{ textAlign: "center", padding: "24px 0", color: "#94a3b8", fontSize: "13px", flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
                No vaccination history found
              </div>
            )}
            <div style={{ marginTop: "1rem", marginBottom: "1rem" }}>

              {/* View Full History Button */}
              <Button
                className="gradient-btn"
                block
                icon={<HistoryOutlined />}
                onClick={() => {
                  const targetPatientId = details?.patient || patientId;
                  const targetAppointmentId = details?.id || details?.appointment_id || details?.appointment || appointmentId;
                  if (targetPatientId) {
                    navigate(
                      `/patient-profile/details/vaccination?patientId=${targetPatientId}${
                        targetAppointmentId ? `&appointmentId=${targetAppointmentId}` : ""
                      }`
                    );
                  }
                }}
                style={{ borderRadius: "8px", fontWeight: "600", fontSize: "13px", height: "38px", marginTop: "auto" }}
              >
                View Vaccination Chart
              </Button>

            </div>


          </div>
        </div>

        {/* Growth Chart Card */}
        <div
          style={{
            gridColumn:
              viewLayout === "auto" ? "1/span 2"
              : viewLayout === "tiled" ? "3"
              : viewLayout === "spotlight" ? "1 / span 2"
              : viewLayout === "sidebar" ? "2"
              : undefined,
            gridRow:
              viewLayout === "auto" ? "4"
              : viewLayout === "tiled" ? "3"
              : viewLayout === "spotlight" ? "5"
              : viewLayout === "sidebar" ? "4"
              : undefined,
            width: "100%",
            alignSelf: "stretch",
          }}
        >
          <GrowthChartCard patientId={patientId || details?.patient} patientDetails={{ ...details, ...vitals }} />
        </div>

      </div>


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
              <a
                href="https://www.youtube.com/watch?v=8h0RnWdvoeE"
                target="_blank"
                rel="noopener noreferrer"
                className=""
              >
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
          <Form.Item
            name={"title"}
            rules={[{ required: true, message: "Template name is required!" }]}
          >
            <Input className="w-100 mt-2" placeholder="Name of the Complaint, Symptoms, Disease, Disorder" />
          </Form.Item>
        </Form>
        <div className="details_card p-2 mt-3 th-br-8">
          <p className="th-fw-500 th-14 m-0">Template Summary</p>
          <hr className="m-0" />
          <div className="th-12">
            <p className="mt-2 th-12">
              <span className="th-fw-500">Complaint/ Symptoms-</span>{" "}
              {templateDetails?.prescription?.symptoms?.map(symptom =>
                formatSymptomDisplay(symptom)
              ).join(", ")}
            </p>
            <p className="mt-1 th-12">
              <span className="th-fw-500">Diagnosis-</span>{" "}
              {(() => {
                const dx = templateDetails?.prescription?.diagnosis;
                if (!dx) return "";
                if (typeof dx === "string") return dx;
                if (Array.isArray(dx)) {
                  return dx
                    .map((d) =>
                      typeof d === "object" && d !== null
                        ? d.diagnosis || d.symptomes || d.name || d.label || d.value || d.diagnosis_name || ""
                        : String(d || "").trim()
                    )
                    .filter(Boolean)
                    .join(", ");
                }
                return String(dx);
              })()}
            </p>
            <p className="mt-1 th-12">
              <span className="th-fw-500">Medicine-</span>{" "}
              {templateDetails?.prescription?.prescription
                ?.map((each) => each?.drug_name)
                ?.toString()}
            </p>
            <p className="mt-1 th-12">
              <span className="th-fw-500">Diagnostic-</span>{" "}
              {templateDetails?.prescription?.lab_test
                ?.map((e) => e?.name)
                ?.toString()}
            </p>
            <p className="mt-1 th-12">
              <span className="th-fw-500">Instruction-</span>{" "}
              {templateDetails?.prescription?.instruction?.toString()}
            </p>
          </div>
        </div>
      </Modal>

      <AnatomyDrawer
        showAnatomyDrawer={showAnatomyDrawer}
        setShowAnatomyDrawer={setShowAnatomyDrawer}
      />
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
          appointment={details}
          successCallBack={fetchQueue}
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
          patientName={[vitals?.first_name ?? "", vitals?.last_name ?? ""].join(" ")}
        />
      )}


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
            id: details?.patient,
            first_name: details?.patient__first_name,
            last_name: details?.patient__last_name,
            middle_name: details?.patient__middle_name,
            age: details?.patient__age,
            gender: details?.patient__gender,
            contact: details?.patient__contact,
            address: [
              details?.patient__address,
              details?.patient__city,
              details?.patient__state,
              details?.patient__pincode,
            ].filter(Boolean).join(', ') || details?.patient__address,
            blood_group: details?.patient__blood_group,
            referred_by: details?.patient__referred_by,
            uhid: details?.patient__uhid || details?.uhid || details?.patient?.uhid || details?.patient_uhid || '',
            abha_number: details?.patient__abha_number,
            avatar: details?.patient__avatar,
            prefix: details?.patient__prefix,
          }}
          setTemplateModal={setTemplateModal}
          setTemplateDetails={setTemplateDetails}
          onClose={() => setShowPrescriptionHistory(false)}
        />
      </Modal>

      <Modal
        title={
          <div style={{
            fontFamily: "Roboto, sans-serif",
            fontWeight: 500,
            fontSize: "20px",
            lineHeight: "100%",
            letterSpacing: "-0.02em",
            color: "#0F172A",
            marginBottom: "8px"
          }}>
            {`Past vital trend - ${[vitals?.first_name ?? "", vitals?.last_name ?? ""].join(" ").trim()}`}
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
        <style>{`
          .vital-trends-modal .ant-modal-content {
            border-radius: 12px !important;
            padding: 24px !important;
          }
          .vital-trends-modal .ant-modal-close {
            width: 36px !important;
            height: 36px !important;
            border: 1px solid #BFDBFE !important;
            border-radius: 50px !important;
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
            background: transparent !important;
            transition: all 0.2s ease !important;
            top: 20px !important;
            right: 24px !important;
            padding: 0 !important;
          }
          .vital-trends-modal .ant-modal-close:hover {
            background: #EFF6FF !important;
            border-color: #3B82F6 !important;
          }
          .vital-trends-modal .ant-modal-close .ant-modal-close-x {
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
            font-size: 14px !important;
            color: #004E90 !important;
          }
          .vital-trends-modal .ant-modal-close:hover .ant-modal-close-x {
            color: #006CC7 !important;
          }
          
          .vital-card {
            background: #F8FAFC !important;
            border: 1px solid #E2E8F0 !important;
            border-radius: 12px !important;
            padding: 16px !important;
            display: flex !important;
            flex-direction: column !important;
            justify-content: space-between !important;
            min-height: 120px !important;
            height: 100% !important;
          }
          .vital-card-title {
            font-family: 'Roboto', sans-serif !important;
            font-size: 11px !important;
            font-weight: 500 !important;
            color: #64748B !important;
            letter-spacing: 0.05em !important;
            text-transform: uppercase !important;
            margin-bottom: 8px !important;
          }
          .vital-card-value {
            font-family: 'Roboto', sans-serif !important;
            font-size: 24px !important;
            font-weight: 700 !important;
            color: #0F172A !important;
            line-height: 1.2 !important;
          }
          .vital-card-unit {
            font-family: 'Roboto', sans-serif !important;
            font-size: 11px !important;
            font-weight: 500 !important;
            color: #64748B !important;
            text-transform: uppercase !important;
            margin-top: 2px !important;
          }
          .vital-card-diff {
            font-family: 'Roboto', sans-serif !important;
            font-size: 12px !important;
            font-weight: 500 !important;
            color: #16A34A !important;
            margin-top: 8px !important;
            display: flex !important;
            align-items: center !important;
            gap: 4px !important;
          }

          .vital-trends-modal .ant-table-thead > tr > th {
            background: #F1F5F9 !important;
            font-family: 'Roboto', sans-serif !important;
            font-size: 13px !important;
            font-weight: 600 !important;
            color: #475569 !important;
            border-bottom: 1px solid #CBD5E1 !important;
            padding: 12px 8px !important;
          }
          .vital-trends-modal .ant-table-tbody > tr > td {
            font-family: 'Roboto', sans-serif !important;
            font-size: 13px !important;
            padding: 12px 8px !important;
            border-bottom: 1px solid #E2E8F0 !important;
          }
        `}</style>

        <div style={{ marginBottom: "20px" }}>
          <div style={{ fontSize: "14px", fontWeight: "600", color: "#1E293B", marginBottom: "16px" }}>Recent values</div>

          {(() => {
            const getVitalValues = (vitalKey) => {
              let currentVal = null;
              let prevVal = null;

              for (let i = 0; i < prescriptionHistory.length; i++) {
                const v = prescriptionHistory[i]?.prescription?.vital_sign || {};
                if (v[vitalKey] !== undefined && v[vitalKey] !== null && v[vitalKey] !== "NA" && v[vitalKey] !== "") {
                  currentVal = v[vitalKey];
                  for (let j = i + 1; j < prescriptionHistory.length; j++) {
                    const pv = prescriptionHistory[j]?.prescription?.vital_sign || {};
                    if (pv[vitalKey] !== undefined && pv[vitalKey] !== null && pv[vitalKey] !== "NA" && pv[vitalKey] !== "") {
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

            // Format BP
            const bpCurrent = (bpSystolic.currentVal && bpDiastolic.currentVal) ? `${bpSystolic.currentVal}/${bpDiastolic.currentVal}` : null;
            const bpPrev = (bpSystolic.prevVal && bpDiastolic.prevVal) ? `${bpSystolic.prevVal}/${bpDiastolic.prevVal}` : null;
            const bpDiff = (bpSystolic.currentVal && bpSystolic.prevVal) ? Math.abs(parseFloat(bpSystolic.currentVal) - parseFloat(bpSystolic.prevVal)) : null;

            const formatDiff = (curr, prev) => {
              if (curr === null || prev === null) return null;
              const val = parseFloat(curr) - parseFloat(prev);
              if (isNaN(val)) return null;
              const diffVal = Math.abs(val);
              const diffFormatted = Number(diffVal.toFixed(1)).toString();
              return `${diffFormatted} from last visit`;
            };

            const vitalsGridData = [
              { title: "BLOOD PRESSURE", val: bpCurrent, unit: "MMHG", diff: bpDiff ? `${bpDiff} from last visit` : null },
              { title: "PULSE RATE", val: pulse.currentVal, unit: "BPM", diff: formatDiff(pulse.currentVal, pulse.prevVal) },
              { title: "BODY TEMPERATURE", val: temp.currentVal, unit: "°F", diff: formatDiff(temp.currentVal, temp.prevVal) },
              { title: "WEIGHT", val: weight.currentVal, unit: "KG", diff: formatDiff(weight.currentVal, weight.prevVal) },
              { title: "SPO2", val: spo2.currentVal, unit: "%", diff: formatDiff(spo2.currentVal, spo2.prevVal) },
              { title: "BLOOD SUGAR", val: sugar.currentVal, unit: "MG/DL", diff: formatDiff(sugar.currentVal, sugar.prevVal) },
            ];

            return (
              <Row gutter={[16, 16]}>
                {vitalsGridData.map((item, idx) => (
                  <Col span={6} key={idx} style={{ marginBottom: "16px" }}>
                    <div className="vital-card">
                      <div>
                        <div className="vital-card-title">{item.title}</div>
                        <div className="vital-card-value">{item.val || "NA"}</div>
                        {item.val && <div className="vital-card-unit">{item.unit}</div>}
                      </div>
                      {item.val && item.diff && (
                        <div className="vital-card-diff">
                          {item.diff}
                        </div>
                      )}
                    </div>
                  </Col>
                ))}
              </Row>
            );
          })()}
        </div>

        <div style={{ borderTop: "1px solid #E2E8F0", paddingTop: "24px", marginTop: "16px" }}>
          {(() => {
            const isSystolicElevated = (val) => val && parseFloat(val) >= 130;
            const isDiastolicElevated = (val) => val && parseFloat(val) >= 86;
            const isPulseElevated = (val) => val && (parseFloat(val) > 100 || parseFloat(val) < 60);
            const isTempElevated = (val) => val && parseFloat(val) >= 99.0;
            const isSpo2Elevated = (val) => val && parseFloat(val) < 94;
            const isRrElevated = (val) => val && parseFloat(val) >= 18;
            const isSugarElevated = (val) => val && parseFloat(val) > 100;

            const getStatus = (row) => {
              if (
                isSystolicElevated(row.systolic) ||
                isDiastolicElevated(row.diastolic) ||
                isPulseElevated(row.pulse) ||
                isTempElevated(row.temp) ||
                isSpo2Elevated(row.spo2) ||
                isRrElevated(row.rr) ||
                isSugarElevated(row.sugar)
              ) {
                return "Elevate";
              }
              return "Normal";
            };

            const capitalizeFirstLetter = (string) => {
              if (!string) return "-";
              return string.charAt(0).toUpperCase() + string.slice(1);
            };

            const columns = [
              {
                title: "No of Visit's",
                dataIndex: "visitIndex",
                align: "center",
                render: (text) => <span style={{ fontWeight: 600, color: "#1E293B" }}>{text}</span>,
              },
              {
                title: "Date & Time",
                dataIndex: "dateTime",
                align: "center",
                render: (text) => <span style={{ color: "#334155" }}>{text}</span>,
              },
              {
                title: "Weight (kg)",
                dataIndex: "weight",
                align: "center",
                render: (val) => val && val !== "NA" ? <span style={{ color: "#16A34A", fontWeight: 600 }}>{val}</span> : "-",
              },
              {
                title: "Pulse (BPM)",
                dataIndex: "pulse",
                align: "center",
                render: (val) => {
                  if (!val || val === "NA") return "-";
                  const elevated = isPulseElevated(val);
                  return <span style={{ color: elevated ? "#EF4444" : "#16A34A", fontWeight: 600 }}>{val}</span>;
                },
              },
              {
                title: "Systolic (BP)",
                dataIndex: "systolic",
                align: "center",
                render: (val) => {
                  if (!val || val === "NA") return "-";
                  const elevated = isSystolicElevated(val);
                  return <span style={{ color: elevated ? "#EF4444" : "#16A34A", fontWeight: 600 }}>{val}</span>;
                },
              },
              {
                title: "Diastolic (BP)",
                dataIndex: "diastolic",
                align: "center",
                render: (val) => {
                  if (!val || val === "NA") return "-";
                  const elevated = isDiastolicElevated(val);
                  return <span style={{ color: elevated ? "#EF4444" : "#16A34A", fontWeight: 600 }}>{val}</span>;
                },
              },
              {
                title: "BP Position",
                dataIndex: "bpPosition",
                align: "center",
                render: (text) => <span style={{ color: "#1E293B", fontWeight: 500 }}>{capitalizeFirstLetter(text)}</span>,
              },
              {
                title: "Temp (°F)",
                dataIndex: "temp",
                align: "center",
                render: (val) => {
                  if (!val || val === "NA") return "-";
                  const elevated = isTempElevated(val);
                  return <span style={{ color: elevated ? "#EF4444" : "#16A34A", fontWeight: 600 }}>{val}</span>;
                },
              },
              {
                title: "SPO2(%)",
                dataIndex: "spo2",
                align: "center",
                render: (val) => {
                  if (!val || val === "NA") return "-";
                  const elevated = isSpo2Elevated(val);
                  return <span style={{ color: elevated ? "#EF4444" : "#16A34A", fontWeight: 600 }}>{val}</span>;
                },
              },
              {
                title: "RR",
                dataIndex: "rr",
                align: "center",
                render: (val) => {
                  if (!val || val === "NA") return "-";
                  const elevated = isRrElevated(val);
                  return <span style={{ color: elevated ? "#EF4444" : "#16A34A", fontWeight: 600 }}>{val}</span>;
                },
              },
              {
                title: "Sugar (MG/DL)",
                dataIndex: "sugar",
                align: "center",
                render: (val) => {
                  if (!val || val === "NA") return "-";
                  const elevated = isSugarElevated(val);
                  return <span style={{ color: elevated ? "#EF4444" : "#16A34A", fontWeight: 600 }}>{val}</span>;
                },
              },
              {
                title: "Status",
                align: "center",
                render: (_, record) => {
                  const status = getStatus(record);
                  if (status === "Elevate") {
                    return (
                      <span style={{
                        background: "#FEE2E2",
                        color: "#B91C1C",
                        borderRadius: "12px",
                        padding: "4px 12px",
                        fontSize: "12px",
                        fontWeight: 600,
                        display: "inline-block"
                      }}>
                        Elevate
                      </span>
                    );
                  }
                  return (
                    <span style={{
                      background: "#DCFCE7",
                      color: "#15803D",
                      borderRadius: "12px",
                      padding: "4px 12px",
                      fontSize: "12px",
                      fontWeight: 600,
                      display: "inline-block"
                    }}>
                      Normal
                    </span>
                  );
                },
              },
            ];

            const tableData = (prescriptionHistory || [])
              .map((record, index, arr) => {
                const vitals = record?.prescription?.vital_sign || {};
                const dateStr = record.created_at || record.date;
                const formattedDate = dateStr ? dayjs(dateStr).format("YYYY-MM-DD HH:mm") : "NA";

                return {
                  key: record.id || index,
                  visitIndex: arr.length - index,
                  dateTime: formattedDate,
                  weight: vitals.weight,
                  pulse: vitals.pulse,
                  systolic: vitals.high_bp,
                  diastolic: vitals.low_bp,
                  bpPosition: vitals.bp_position || "Sitting",
                  temp: vitals.temperature,
                  spo2: vitals.spo2,
                  rr: vitals.respiratory_rate,
                  sugar: vitals.glucose_level,
                };
              })
              .filter(row => {
                return (
                  (row.weight && row.weight !== "NA") ||
                  (row.pulse && row.pulse !== "NA") ||
                  (row.systolic && row.systolic !== "NA") ||
                  (row.diastolic && row.diastolic !== "NA") ||
                  (row.temp && row.temp !== "NA") ||
                  (row.spo2 && row.spo2 !== "NA") ||
                  (row.rr && row.rr !== "NA") ||
                  (row.sugar && row.sugar !== "NA")
                );
              });

            return (
              <Table
                size="small"
                columns={columns}
                dataSource={tableData}
                pagination={false}
                scroll={{ x: "max-content", y: 300 }}
              />
            );
          })()}
        </div>
      </Modal>
    </div>
  );
}

export default PatientDetails;
