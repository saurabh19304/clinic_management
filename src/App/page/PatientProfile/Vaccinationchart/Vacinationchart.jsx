import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  Table,
  Typography,
  Radio,
  Spin,
  Empty,
  message,
  Tour,
} from "antd";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import dayjs from "dayjs";

import { useAuth } from "../../../../context/auth-context";
import { useData } from "../../../../context/data-context";
import printPrescription from "../../../utils/printPrescription";
import PrescriptionViewStep from "../../PrescriptionModel/PrescriptionViewStep";
import { getPatientCached } from "../../../services/patientCache";
import calculateAge from "../../../utils/calculateAge";
import { resolvePatientBarcodeRaw, formatUhidStandard } from "../../../utils/prescriptionBarcode";
import {
  cleanDoctorId,
  extractMasterSettingsData,
  buildNormalizedSettingsObj,
  saveRxSettingsLocally,
  loadRxSettingsLocally,
} from "../../../utils/rxSettingsStorage";
import {
  loadVaccinationChartSettingsLocally,
  fetchVaccinationChartSettingsApi,
} from "../../../utils/vaccinationChartSettingsStorage";

import {
  DEFAULT_AGE_MILESTONES,
  resolveMilestoneForDose,
  VACCINATION_SITES,
  getCurrentAgeMilestone,
  getStandardNisScheduleRows,
} from "./vaccinationUtils";
import {
  getPatientVaccinationRecords,
  getVaccinationRecommendations,
  getDoses,
} from "../../../services/vaccinationService";

import DoseCell from "./components/DoseCell";
import DoseUpdateModal from "./components/DoseUpdateModal";
import PatientInfoHeader from "./components/PatientInfoHeader";
import AddVaccinationform from "./AddVaccinationform";

const { Text } = Typography;

/** Dose dots progress row with micro-pop animation */
const DoseDots = ({ total = 4, done = 1 }) => (
  <div
    style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 5, marginTop: 8 }}
    title={`${done} of ${total} doses completed`}
  >
    {Array.from({ length: Math.max(total, 1) }).map((_, i) => (
      <span
        key={i}
        style={{
          width: 8,
          height: 8,
          borderRadius: "50%",
          display: "inline-block",
          background: i < done ? "#059669" : "#FFFFFF",
          border: `1.5px solid ${i < done ? "#059669" : "#93C5FD"}`,
          animation: i < done ? `dotPopIn 0.3s cubic-bezier(0.34, 1.56, 0.64, 1) ${i * 60}ms both` : "none",
          transition: "transform 0.15s ease",
        }}
      />
    ))}
  </div>
);

export default function Vaccinationchart({ patientId, doctorName: propDoctorName }) {
  const navigate = useNavigate();
  const searchParams = new URLSearchParams(window.location.search);
  const effectivePatientId = patientId || searchParams.get("patientId") || undefined;
  const appointmentId = searchParams.get("appointmentId") || undefined;

  const authValue = useAuth();
  const currUserData = authValue?.currUser;
  const dataValue = useData();
  const storedData = dataValue?.dataState;

  // Dynamic doctor resolution prioritizing logged-in doctor
  const isDoctorUser =
    currUserData?.roles?.id == 8 ||
    currUserData?.roles?.name?.toLowerCase()?.includes("doctor") ||
    currUserData?.is_doctor ||
    currUserData?.user_type === "doctor";

  const resolvedDoctor = useMemo(() => {
    // 1. If logged-in user is a doctor, prioritize their profile
    if (isDoctorUser && currUserData) {
      return currUserData?.master_data || currUserData;
    }
    // 2. Global stored doctor selections (for staff/receptionist)
    if (storedData?.selectedDoctorDetails) return storedData.selectedDoctorDetails;
    if (storedData?.doctorDetails) return storedData.doctorDetails;
    try {
      const savedDoc = localStorage.getItem("selectedDoctorDetails");
      if (savedDoc) return JSON.parse(savedDoc);
      const savedUser = localStorage.getItem("user");
      if (savedUser) {
        const u = JSON.parse(savedUser);
        if (u?.master_data) return u.master_data;
        return u;
      }
    } catch (e) {}
    return currUserData || null;
  }, [isDoctorUser, currUserData, storedData?.selectedDoctorDetails, storedData?.doctorDetails]);

  const doctorName = useMemo(() => {
    // 1. If logged-in user is a doctor, use logged-in doctor's name
    if (isDoctorUser && currUserData) {
      const parts = [currUserData.prefix, currUserData.first_name, currUserData.middle_name, currUserData.last_name].filter(Boolean);
      const rawName = parts.length > 0 ? parts.join(" ") : (currUserData.name || "");
      if (rawName) return rawName.startsWith("Dr.") ? rawName : `Dr. ${rawName}`;
    }
    // 2. Prop doctor name if valid
    if (propDoctorName && !propDoctorName.toLowerCase().includes("yash chopra")) {
      return propDoctorName.startsWith("Dr.") ? propDoctorName : `Dr. ${propDoctorName}`;
    }
    // 3. Stored/selected doctor from clinic (from Topbar doctor selector)
    const activeDoc = storedData?.selectedDoctorDetails || storedData?.doctorDetails || resolvedDoctor;
    if (activeDoc) {
      if (activeDoc.name && !activeDoc.name.toLowerCase().includes("yash chopra")) {
        return activeDoc.name.startsWith("Dr.") ? activeDoc.name : `Dr. ${activeDoc.name}`;
      }
      const parts = [activeDoc.prefix, activeDoc.first_name, activeDoc.middle_name, activeDoc.last_name].filter(Boolean);
      if (parts.length > 0) {
        const n = parts.join(" ");
        return n.startsWith("Dr.") ? n : `Dr. ${n}`;
      }
    }
    if (storedData?.selectedDoctorName && !storedData.selectedDoctorName.toLowerCase().includes("yash chopra")) {
      return storedData.selectedDoctorName.startsWith("Dr.") ? storedData.selectedDoctorName : `Dr. ${storedData.selectedDoctorName}`;
    }
    // 4. Fallback to logged-in user
    if (currUserData) {
      const parts = [currUserData.prefix, currUserData.first_name, currUserData.middle_name, currUserData.last_name].filter(Boolean);
      const rawName = parts.length > 0 ? parts.join(" ") : (currUserData.name || "");
      if (rawName) return rawName.startsWith("Dr.") ? rawName : `Dr. ${rawName}`;
    }
    return "Doctor";
  }, [isDoctorUser, currUserData, propDoctorName, storedData, resolvedDoctor]);

  // Hide Add Appointment & Create ABHA buttons while on Vaccination Chart
  useEffect(() => {
    const styleEl = document.createElement("style");
    styleEl.id = "hide-topbar-actions-in-vaccination";
    styleEl.innerHTML = `
      .add-appointment-btn,
      .abha-link,
      [href="/abha"] {
        display: none !important;
      }
    `;
    document.head.appendChild(styleEl);
    return () => {
      const el = document.getElementById("hide-topbar-actions-in-vaccination");
      if (el) el.remove();
    };
  }, []);

  // Chart data state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [vaccineRows, setVaccineRows] = useState([]);
  const [ageColumns, setAgeColumns] = useState(DEFAULT_AGE_MILESTONES);
  const [chartStats, setChartStats] = useState(null);

  // Patient demographics state
  const [patientData, setPatientData] = useState({
    first_name: "",
    last_name: "",
    gender: "",
    age: "",
    dob: null,
  });

  // Filter, Search & Modals state
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isTourOpen, setIsTourOpen] = useState(false);

  // Dose Update Modal state
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [activeDoseInfo, setActiveDoseInfo] = useState(null);

  // Add Vaccine Drawer state
  const [isAddDrawerOpen, setIsAddDrawerOpen] = useState(false);

  // Recommendations state
  const [recommendations, setRecommendations] = useState([]);
  const [loadingRecs, setLoadingRecs] = useState(false);
  const [selectedRec, setSelectedRec] = useState(null);

  // Reference Doctor state for Vaccination Preview & Print
  const [referredDoctor, setReferredDoctor] = useState(null);

  // Prescription / Print Preview state synchronized with URL and session across refresh
  const [isPreviewOpen, setIsPreviewOpen] = useState(() => {
    const searchP = new URLSearchParams(window.location.search);
    const urlPreview = searchP.get("preview") === "true";
    const sessionPreview = sessionStorage.getItem(`vac_preview_open_${effectivePatientId}`) === "true";
    return urlPreview || sessionPreview;
  });

  const togglePreview = (open) => {
    setIsPreviewOpen(open);
    if (effectivePatientId) {
      if (open) {
        sessionStorage.setItem(`vac_preview_open_${effectivePatientId}`, "true");
        const currentUrl = new URL(window.location.href);
        currentUrl.searchParams.set("preview", "true");
        window.history.replaceState({}, "", currentUrl.toString());
      } else {
        sessionStorage.removeItem(`vac_preview_open_${effectivePatientId}`);
        const currentUrl = new URL(window.location.href);
        currentUrl.searchParams.delete("preview");
        window.history.replaceState({}, "", currentUrl.toString());
      }
    }
  };
  const selectedDoctorDetails = storedData?.selectedDoctorDetails;
  const selectedBranchDetails = storedData?.selectedBranchDetails;
  const settings = storedData?.settings;

  const rawDoctorId =
    (isDoctorUser ? (currUserData?.id || currUserData?.master_data?.id) : null) ||
    storedData?.selectedDoctor ||
    selectedDoctorDetails?.id ||
    resolvedDoctor?.id ||
    localStorage.getItem("selectedDoctor");
  const effectiveDoctorId = cleanDoctorId(rawDoctorId);

  const [rxSettings, setRxSettings] = useState(() => {
    const cached = loadRxSettingsLocally(effectiveDoctorId);
    return {
      ...cached,
      ...(storedData?.settings || {}),
      ...(settings || {}),
    };
  });

  useEffect(() => {
    const cached = loadRxSettingsLocally(effectiveDoctorId);
    setRxSettings((prev) => ({
      ...cached,
      ...(storedData?.settings || {}),
      ...(prev || {}),
    }));

    if (effectiveDoctorId) {
      axios
        .get("/apiV1/master-settings/", { params: { doctor: effectiveDoctorId } })
        .then((res) => {
          const data = extractMasterSettingsData(res?.data);
          if (data) {
            const normalized = buildNormalizedSettingsObj(data, cached);
            setRxSettings(normalized);
            saveRxSettingsLocally(normalized, effectiveDoctorId, dataValue?.dispatch);
          }
        })
        .catch((err) => console.log("Master settings fetch error in Vacinationchart:", err));
    }
  }, [effectiveDoctorId]);

  // Dedicated Vaccination Chart Settings
  const [vacSettings, setVacSettings] = useState(() => {
    try {
      if (typeof loadVaccinationChartSettingsLocally === "function") {
        return loadVaccinationChartSettingsLocally(effectiveDoctorId);
      }
    } catch (e) {}
    return {};
  });

  useEffect(() => {
    try {
      if (typeof fetchVaccinationChartSettingsApi === "function") {
        fetchVaccinationChartSettingsApi(effectiveDoctorId).then((loaded) => {
          if (loaded) setVacSettings(loaded);
        });
      }
    } catch (e) {}


    const handleSettingsUpdated = (e) => {
      if (e.detail?.settings) {
        setVacSettings(e.detail.settings);
      }
    };
    window.addEventListener("vaccinationChartSettingsUpdated", handleSettingsUpdated);
    return () => window.removeEventListener("vaccinationChartSettingsUpdated", handleSettingsUpdated);
  }, [effectiveDoctorId]);

  // Guided Tour auto-trigger for first-time doctor: only opens after chart data is loaded
  useEffect(() => {
    if (!effectiveDoctorId || loading || vaccineRows.length === 0) return;
    try {
      const tourKey = `has_seen_vac_tour_${effectiveDoctorId}`;
      const hasSeen = localStorage.getItem(tourKey);
      if (!hasSeen) {
        const timer = setTimeout(() => {
          setIsTourOpen(true);
        }, 800);
        return () => clearTimeout(timer);
      }
    } catch (e) {
      console.error("Error checking tour preference:", e);
    }
  }, [effectiveDoctorId, loading, vaccineRows.length]);

  const handleTourClose = () => {
    setIsTourOpen(false);
    if (effectiveDoctorId) {
      try {
        localStorage.setItem(`has_seen_vac_tour_${effectiveDoctorId}`, "true");
      } catch (e) {
        console.error("Error saving tour preference:", e);
      }
    }
  };

  const tourSteps = [
    {
      title: "Patient Stats & Quick Filters",
      description:
        "Click on any status badge (Vaccinated, Due, Overdue, Not Started) to filter the vaccination matrix table instantly.",
      target: () => document.getElementById("tour-stats-filter"),
    },
    {
      title: "Instant Vaccine Search",
      description:
        "Search pediatric or adult vaccines in real time by brand or generic name.",
      target: () => document.getElementById("tour-search-bar"),
    },
    {
      title: "Milestone Timeline & Current Age",
      description:
        "Vaccines are organized by age milestones. The column with the '● Current' badge highlights the child's exact age milestone.",
      target: () => document.getElementById("tour-milestone-header") || document.querySelector(".vaccination-matrix-table"),
    },
    {
      title: "Dose Status & Recording",
      description:
        "Green means given, orange is due, and red is overdue. Hover any cell for dose details, or click to record administration, batch, brand, and site.",
      target: () => document.querySelector(".tour-dose-cell") || document.getElementById("tour-milestone-header"),
    },
    {
      title: "Actions & Print Chart",
      description:
        "Add custom vaccines or print an official, parent-friendly Immunization Record PDF.",
      target: () => document.getElementById("tour-action-buttons"),
    },
  ];

  // Navigation exit
  const handleExit = () => {
    if (effectivePatientId) {
      navigate(
        `/patient-profile/details?patientId=${effectivePatientId}${
          appointmentId ? `&appointmentId=${appointmentId}` : ""
        }`
      );
    } else {
      navigate("/patient-profile/patients");
    }
  };

  // Fetch Patient Demographics & Vitals
  const fetchPatientDetails = async () => {
    if (!effectivePatientId) return null;
    try {
      let p = null;
      // 1. Check local session/store only if strictly matching this patient
      try {
        const storedPd = sessionStorage.getItem("patientData");
        if (storedPd) {
          const parsed = JSON.parse(storedPd);
          if (
            (parsed?.id && String(parsed.id) === String(effectivePatientId)) ||
            (parsed?.patient && String(parsed.patient) === String(effectivePatientId)) ||
            !effectivePatientId
          ) {
            p = parsed;
          }
        }
      } catch (_) {}

      try {
        const storedAppt = sessionStorage.getItem("appointmentDetails");
        if (storedAppt) {
          const parsed = JSON.parse(storedAppt);
          if (
            (parsed?.patient && String(parsed.patient) === String(effectivePatientId)) ||
            (parsed?.id && String(parsed.id) === String(effectivePatientId))
          ) {
            p = { ...(p || {}), ...parsed };
          }
        }
      } catch (_) {}
      if (!p) {
        const sDetails = storedData?.selectedPatientDetails || storedData?.patientDetails;
        if (sDetails && (String(sDetails.patient) === String(effectivePatientId) || String(sDetails.id) === String(effectivePatientId))) {
          p = sDetails;
        }
      }

      // 2. Fetch fresh details from cache and patient endpoint
      let apiData = null;
      try {
        apiData = await getPatientCached(effectivePatientId);
      } catch (e) {}

      try {
        const res = await axios.get(`/apiV1/patient/${effectivePatientId}/`);
        if (res?.data) {
          apiData = { ...(apiData || {}), ...res.data };
        }
      } catch (_) {}

      if (apiData) {
        p = { ...(p || {}), ...apiData };
      }

      if (p) {
        const firstName = p?.first_name || p?.patient__first_name || p?.patient_details?.first_name || "";
        const lastName = p?.last_name || p?.patient__last_name || p?.patient_details?.last_name || "";
        const rawGender = p?.gender || p?.patient__gender || p?.patient_details?.gender || "";
        const gender = rawGender ? (rawGender.charAt(0).toUpperCase() + rawGender.slice(1).toLowerCase()) : "";
        const rawDob = p?.dob || p?.patient__dob || p?.patient_details?.dob || null;
        const rawAge = p?.age ?? p?.patient__age ?? p?.patient_details?.age;
        const resolvedAge = rawDob
          ? calculateAge(rawDob)
          : (rawAge !== undefined && rawAge !== null && rawAge !== ""
            ? (String(rawAge).includes(".") ? Math.floor(parseFloat(rawAge)) : rawAge)
            : "");
        const fullAddress =
          p?.address ||
          p?.patient__address ||
          p?.patient_details?.address ||
          [
            p?.area || p?.patient__area,
            p?.city || p?.patient__city,
            p?.state || p?.patient__state,
            p?.pincode || p?.patient__pincode,
          ]
            .filter(Boolean)
            .join(", ") ||
          "";

        setPatientData({
          ...p,
          first_name: firstName,
          last_name: lastName,
          gender: gender,
          age: resolvedAge,
          dob: rawDob,
          contact: p?.contact || p?.phone || p?.mobile || p?.patient__contact || "",
          address: fullAddress,
          blood_group: p?.blood_group || p?.patient__blood_group || "",
          appointment_number: p?.appointment_number || p?.appointment_id || "",
          uhid: p?.uhid || p?.patient_uhid || p?.patient__uhid || p?.details?.uhid || "",
          patient_uhid: p?.patient_uhid || p?.uhid || p?.patient__uhid || "",
          abha_number: p?.abha_number || p?.patient__abha_number || p?.abha || "",
          abha: p?.abha || p?.patient__abha || p?.abha_number || "",
          height: p?.height || "",
          height_unit: p?.height_unit || "cm",
          weight: p?.weight || "",
          weight_unit: p?.weight_unit || "kg",
          temperature: p?.temperature || "",
          pulse: p?.pulse || "",
          respiratory_rate: p?.respiratory_rate || "",
          high_bp: p?.high_bp || "",
          low_bp: p?.low_bp || "",
          spo2: p?.spo2 || "",
        });
        return p;
      }
      return null;
    } catch (err) {
      console.warn("Could not fetch patient demographics:", err);
      return null;
    }
  };

  // Fetch ML Recommendations
  const fetchRecommendations = async () => {
    if (!effectivePatientId) return;
    setLoadingRecs(true);
    try {
      const data = await getVaccinationRecommendations(effectivePatientId);
      const recs = data?.data?.recommendations || [];
      setRecommendations(recs);
    } catch (err) {
      console.warn("Could not fetch recommendations:", err);
      setRecommendations([]);
    } finally {
      setLoadingRecs(false);
    }
  };

  const applyLocalVaccineOverrides = (rowsList, patientId) => {
    if (!patientId || !Array.isArray(rowsList)) return rowsList;
    try {
      const rawOverrides = localStorage.getItem(`local_vaccine_overrides_${patientId}`);
      if (!rawOverrides) return rowsList;
      const overrides = JSON.parse(rawOverrides);
      if (!overrides || typeof overrides !== "object") return rowsList;

      return rowsList.map((row) => {
        let updatedDoneCount = 0;
        const updatedDoses = {};

        Object.entries(row.doses || {}).forEach(([milestone, doses]) => {
          updatedDoses[milestone] = (doses || []).map((d) => {
            const doseIdKey = d.id;
            const vaccineSeqKey = `${row.vaccineId || row.name}_${d.sequence}`;
            const nameSeqKey = `${row.name}_${d.sequence}`;
            const ov = overrides[doseIdKey] || overrides[vaccineSeqKey] || overrides[nameSeqKey];

            if (!ov) {
              if (d.completed || d.status === "vaccinated") updatedDoneCount += 1;
              return d;
            }

            const isVaccinated = ov.status === "vaccinated";
            if (isVaccinated) updatedDoneCount += 1;

            const adminDate = ov.administered_on || d.record?.administered_on;
            const displayDate = isVaccinated
              ? (adminDate ? dayjs(adminDate).format("DD MMM YYYY") : dayjs().format("DD MMM YYYY"))
              : (ov.due_date ? dayjs(ov.due_date).format("DD MMM YYYY") : d.date);

            return {
              ...d,
              status: ov.status || d.status,
              completed: isVaccinated,
              date: displayDate,
              due_date: ov.due_date || d.due_date,
              batch_number: ov.batch_number !== undefined ? ov.batch_number : d.batch_number,
              brand_id: ov.brand_id !== undefined ? ov.brand_id : d.brand_id,
              brand_name: ov.brand_name || d.brand_name,
              manufacturer_id: ov.manufacturer_id !== undefined ? ov.manufacturer_id : d.manufacturer_id,
              route: ov.route || d.route,
              site: ov.site || d.site,
              notes: ov.notes || ov.remarks || d.notes,
              remarks: ov.remarks || ov.notes || d.remarks,
              record: {
                ...(d.record || {}),
                administered_on: adminDate,
                brand_name: ov.brand_name || d.brand_name,
                batch_number: ov.batch_number || d.batch_number,
                route: ov.route || d.route,
                site: ov.site || d.site,
                notes: ov.notes || d.notes,
              },
            };
          });
        });

        return {
          ...row,
          doneCount: updatedDoneCount,
          doses: updatedDoses,
        };
      });
    } catch (e) {
      console.warn("Could not apply local vaccine overrides:", e);
      return rowsList;
    }
  };

  const calculateChartStats = (rowsList) => {
    let total = 0;
    let vaccinated = 0;
    let due = 0;
    let overdue = 0;

    (rowsList || []).forEach((r) => {
      Object.values(r.doses || {}).forEach((dList) => {
        (dList || []).forEach((d) => {
          total += 1;
          if (d.status === "vaccinated" || d.completed) vaccinated += 1;
          else if (d.status === "overdue") overdue += 1;
          else if (d.status === "due") due += 1;
        });
      });
    });

    return { total, vaccinated, due, overdue };
  };

  // Fetch 100% Backend Primary Vaccination Chart Data
  const loadVaccinationRecords = async (explicitDob = null) => {
    if (!effectivePatientId) return;
    setLoading(true);
    setError("");

    try {
      const [res, masterDosesList] = await Promise.all([
        getPatientVaccinationRecords(effectivePatientId),
        getDoses().catch(() => []),
      ]);

      if (!res || !res.status) {
        throw new Error(res?.message || "Failed to load vaccination records");
      }

      const effectiveDob = explicitDob || res?.patient?.dob || patientData.dob;

      // Update patient info from API response if present
      if (res.patient) {
        setPatientData((prev) => ({
          ...prev,
          ...res.patient,
          first_name: res.patient.name ? res.patient.name.split(" ")[0] : prev.first_name,
          last_name: res.patient.name ? res.patient.name.split(" ").slice(1).join(" ") : prev.last_name,
          dob: effectiveDob || prev.dob,
          uhid: res.patient.uhid || prev.uhid,
          patient_uhid: res.patient.patient_uhid || res.patient.uhid || prev.patient_uhid,
          abha_number: res.patient.abha_number || prev.abha_number,
          abha: res.patient.abha || prev.abha,
        }));
      }

      // Stats from backend API
      if (res.stats) {
        setChartStats(res.stats);
      }

      const groups = res.data || [];
      const rows = [];

      groups.forEach((group) => {
        const vId = group.vaccine_id;
        const vName = group.vaccine_name || "Vaccine";
        const vShort = group.short_name || vName.substring(0, 8);
        const dosesMap = {};

        const dosesList = Array.isArray(group.doses) ? [...group.doses] : [];
        // Sort doses by sequence
        dosesList.sort((a, b) => (Number(a.sequence) || 0) - (Number(b.sequence) || 0));

        let doneCount = 0;

        dosesList.forEach((dose) => {
          const isDone = dose.status === "vaccinated";
          if (isDone) doneCount += 1;

          const masterDose = Array.isArray(masterDosesList)
            ? masterDosesList.find(
                (md) =>
                  (dose.dose_id && String(md.id) === String(dose.dose_id)) ||
                  (md.dose_name && dose.dose_name && md.dose_name.toLowerCase().trim() === dose.dose_name.toLowerCase().trim()) ||
                  (Number(md.vaccine) === Number(vId) && Number(md.sequence) === Number(dose.sequence))
              )
            : null;

          const milestone = resolveMilestoneForDose(dose, effectiveDob, masterDose);

          const adminDate = dose.record?.administered_on;
          const displayDate = isDone
            ? (adminDate ? dayjs(adminDate).format("DD MMM YYYY") : dayjs().format("DD MMM YYYY"))
            : (dose.due_date ? dayjs(dose.due_date).format("DD MMM YYYY") : "");

          const doseObj = {
            id: Number(dose.id) || dose.id, // GUARANTEED REAL DATABASE PK OR CUSTOM ID
            patientVaccineId: Number(dose.id) || null,
            dose_name: dose.dose_name || `${vName} Dose ${dose.sequence || 1}`,
            label: dose.dose_name || `${vName} Dose ${dose.sequence || 1}`,
            sequence: dose.sequence || 1,
            due_date: dose.due_date || null,
            date: displayDate,
            status: dose.status || "not_started",
            completed: isDone,
            is_custom: dose.is_custom || false,
            remarks: dose.remarks || "",
            vaccine_id: vId,
            vaccine_name: vName,
            brand_id: dose.record?.brand_id || group.brand_id || null,
            brand_name: dose.record?.brand_name || group.brand_name || "",
            manufacturer_id: dose.record?.manufacturer_id || group.manufacturer_id || null,
            manufacturer_name: dose.record?.manufacturer_name || group.manufacturer_name || "",
            batch_number: dose.record?.batch_number || group.batch_number || "",
            route: dose.record?.route || group.route || "IM",
            site: dose.record?.site || group.site || "left_arm",
            notes: dose.record?.notes || dose.remarks || "",
            record: dose.record || null,
          };

          if (!dosesMap[milestone]) {
            dosesMap[milestone] = [];
          }
          dosesMap[milestone].push(doseObj);
        });

        rows.push({
          key: String(vId || vName),
          vaccineId: vId,
          name: vName,
          short_name: vShort,
          totalDoses: Math.max(dosesList.length, 1),
          doneCount: doneCount,
          doses: dosesMap,
        });
      });

      setAgeColumns(DEFAULT_AGE_MILESTONES);
      let finalRows = rows;
      if (finalRows.length === 0) {
        // Fall back to standard National Immunization Schedule rows so chart is always available
        finalRows = getStandardNisScheduleRows(effectiveDob);
      }
      finalRows = applyLocalVaccineOverrides(finalRows, effectivePatientId);
      setVaccineRows(finalRows);
      setChartStats(calculateChartStats(finalRows));
    } catch (err) {
      console.error("Error loading vaccination records:", err);
      // Even on error, provide the standard NIS schedule rows so chart is always functional
      let standardRows = getStandardNisScheduleRows(patientData.dob);
      standardRows = applyLocalVaccineOverrides(standardRows, effectivePatientId);
      setVaccineRows(standardRows);
      setChartStats(calculateChartStats(standardRows));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let isMounted = true;
    const init = async () => {
      const p = await fetchPatientDetails();
      if (isMounted) {
        await loadVaccinationRecords(p?.dob || null);
      }
    };
    init();
    return () => {
      isMounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [effectivePatientId]);

  // Open Dose Update Modal
  const handleDoseClick = (row, ageCol, dose) => {
    if (!dose) return;
    setActiveDoseInfo({
      vaccineName: row.name,
      vaccineId: row.vaccineId,
      ageCol: ageCol,
      dose: dose,
      patientId: effectivePatientId,
    });
    setIsUpdateModalOpen(true);
  };

  // Filter selection
  const handleApplyFilter = (val) => {
    setStatusFilter(val);
    setIsFilterOpen(false);
  };

  // Popover filter list content
  const filterContent = (
    <div style={{ width: 250, padding: "4px 0" }}>
      <Text type="secondary" style={{ display: "block", marginBottom: 12, fontSize: 12 }}>
        Filter chart doses by status:
      </Text>
      <Radio.Group
        value={statusFilter}
        onChange={(e) => handleApplyFilter(e.target.value)}
        style={{ width: "100%" }}
      >
        {[
          { value: "all", label: "All Statuses", bg: "#F1F5F9", text: "#1E293B" },
          { value: "vaccinated", label: "Vaccinated", bg: "#C8F7DC", text: "#065F46" },
          { value: "due", label: "Due", bg: "#FFE7CF", text: "#C2650A" },
          { value: "overdue", label: "Overdue", bg: "#FFD9D9", text: "#C22B2B" },
          { value: "not_started", label: "Not Started", bg: "#F4F4F5", text: "#52525B" },
          { value: "missed", label: "Missed", bg: "#F1F5F9", text: "#475569" },
        ].map((opt) => (
          <div
            key={opt.value}
            style={{
              background: opt.bg,
              borderRadius: 6,
              padding: "7px 12px",
              marginBottom: 6,
              cursor: "pointer",
              border: statusFilter === opt.value ? `1px solid ${opt.text}` : "1px solid transparent",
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

  // Compute patient's current milestone based on DOB / Age
  const currentAgeMilestone = useMemo(() => {
    return getCurrentAgeMilestone(patientData?.dob, patientData?.age);
  }, [patientData?.dob, patientData?.age]);

  // Real-time search filter across vaccine rows
  const displayedRows = useMemo(() => {
    let rows = vaccineRows;
    if (vacSettings?.showOptionalVaccines === false) {
      rows = rows.filter((r) => !r.is_optional && !r.optional);
    }
    if (!searchQuery.trim()) return rows;
    const q = searchQuery.toLowerCase().trim();
    return rows.filter(
      (r) =>
        r.name?.toLowerCase().includes(q) ||
        r.short_name?.toLowerCase().includes(q)
    );
  }, [vaccineRows, searchQuery, vacSettings?.showOptionalVaccines]);

  // Build Table Columns matching design
  const columns = useMemo(() => {
    return [
      {
        title: "Dosage Names",
        dataIndex: "name",
        key: "name",
        fixed: "left",
        width: 180,
        align: "center",
        onCell: () => ({
          style: {
            background: "#F8FAFC",
            borderRight: "1px solid #E2E8F0",
            borderBottom: "1px solid #E2E8F0",
            padding: 0,
            cursor: "default",
            textAlign: "center",
            verticalAlign: "middle",
            width: 180,
            minWidth: 180,
            maxWidth: 180,
          },
        }),
        render: (name, record) => (
          <div
            style={{
              padding: "16px 14px",
              background: "#F8FAFC",
              minHeight: 64,
              width: "100%",
              height: "100%",
              boxSizing: "border-box",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              textAlign: "center",
              overflow: "hidden",
            }}
          >
            <span
              className="vaccine-title-text"
              style={{
                color: "#0F172A",
                fontSize: "14px",
                fontWeight: 700,
                fontFamily: "Roboto, sans-serif",
                textAlign: "center",
                display: "block",
                width: "100%",
                lineHeight: 1.3,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
                transition: "transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1), color 0.15s ease",
              }}
              title={name || record?.name || "Vaccine"}
            >
              {name || record?.name || "Vaccine"}
            </span>
            <DoseDots total={record.totalDoses || 4} done={record.doneCount || 0} />
          </div>
        ),
      },
      ...ageColumns.map((age) => {
        const isCurrentAge = Boolean(
          currentAgeMilestone && currentAgeMilestone.toLowerCase() === age.toLowerCase()
        );
        return {
          title: (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 3 }}>
              {isCurrentAge && (
                <span
                  style={{
                    background: "#F59E0B",
                    color: "#FFFFFF",
                    fontSize: "9px",
                    fontWeight: 700,
                    padding: "1px 6px",
                    borderRadius: 8,
                    letterSpacing: "0.3px",
                    textTransform: "uppercase",
                    lineHeight: 1.1,
                    boxShadow: "0 1px 3px rgba(0,0,0,0.2)",
                    animation: "currentAgeRadar 2.4s ease-in-out infinite",
                    display: "inline-block",
                  }}
                >
                  ● Current
                </span>
              )}
              <span>{age}</span>
            </div>
          ),
          dataIndex: age,
          key: age,
          width: 150,
          align: "center",
          onHeaderCell: () => ({
            style: isCurrentAge
              ? {
                  background: "#E2E8F0 !important",
                  boxShadow: "inset 0 -3px 0 #D97706",
                }
              : {},
          }),
          onCell: () => ({
            style: {
              background: isCurrentAge ? "#F1F5F9" : "#F8FAFC",
              padding: 0,
              borderRight: "1px solid #E2E8F0",
              borderBottom: "1px solid #CBD5E1",
              height: "100%",
              verticalAlign: "top",
              overflow: "hidden",
              width: 150,
              minWidth: 150,
              maxWidth: 150,
            },
          }),
          render: (_, record) => {
            const rawDose = record.doses?.[age];
            if (!rawDose) {
              return <div style={{ minHeight: 64, height: "100%", width: "100%", background: isCurrentAge ? "#F1F5F9" : "#F8FAFC" }} />;
            }
            const doseList = Array.isArray(rawDose) ? rawDose : [rawDose];
            const filteredDoses = statusFilter === "all" ? doseList : doseList.filter((d) => d.status === statusFilter);
            if (filteredDoses.length === 0) {
              return <div style={{ minHeight: 64, height: "100%", width: "100%", background: isCurrentAge ? "#F1F5F9" : "#F8FAFC" }} />;
            }
            return (
              <div style={{ display: "flex", flexDirection: "column", gap: 3, height: "100%", width: "100%", padding: "2px 0", boxSizing: "border-box" }}>
                {filteredDoses.map((d) => (
                  <div key={d.id} style={{ flex: 1, display: "flex", width: "100%" }} onClick={() => handleDoseClick(record, age, d)}>
                    <DoseCell dose={d} />
                  </div>
                ))}
              </div>
            );
          },
        };
      }),
    ];
  }, [ageColumns, statusFilter, currentAgeMilestone]);

  // Helper to format site label cleanly (e.g., left_deltoid -> Left Deltoid)
  const formatSiteLabel = (siteVal) => {
    if (!siteVal || siteVal === "-") return "Left deltoid";
    const found = VACCINATION_SITES?.find(
      (s) => s.value === siteVal || s.label?.toLowerCase() === String(siteVal).toLowerCase()
    );
    if (found) return found.label;
    return String(siteVal).replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  };

  // Extract administered doses list for PDF / Prescription Print
  const administeredDosesList = useMemo(() => {
    const list = [];
    vaccineRows.forEach((row) => {
      Object.values(row.doses || {}).forEach((item) => {
        const doseArr = Array.isArray(item) ? item : [item];
        doseArr.forEach((dose) => {
          const isDone = dose && (dose.completed || dose.status === "vaccinated" || !!dose.record);
          if (isDone) {
            const formattedSite = formatSiteLabel(dose.site || dose.record?.site);
            const doseLabel = dose.label || (dose.sequence ? `Dose ${dose.sequence}` : "1st Dose");
            const vPrefix = row.short_name || (row.name ? row.name.split(" ")[0] : "Vac");
            const formattedDosage = `${vPrefix}-${dose.sequence || 1} (${doseLabel})`;
            const brand = dose.brand_name || dose.record?.brand_name || "-";
            const batch = dose.batch_number || dose.record?.batch_number || "-";
            const adminDate = dose.record?.administered_on || dose.date || dayjs().format("DD/MM/YYYY");

            list.push({
              vaccineName: row.name,
              drug_name: row.name,
              doseName: `${formattedDosage} - Administered`,
              durationNumber: formattedDosage,
              durationUnit: `(${formattedDosage})`,
              brand: brand,
              manufacturer: dose.manufacturer_name || dose.record?.manufacturer_name || "-",
              batch: batch,
              frequency: batch !== "-" ? batch : (brand !== "-" ? brand : "Administered"),
              administeredOn: adminDate,
              route: dose.route || dose.record?.route || "IM",
              site: formattedSite,
              siteFormatted: formattedSite,
              Intake: formattedSite,
              notes: dose.notes || dose.record?.notes || "-",
              status: "vaccinated",
            });
          }
        });
      });
    });
    return list;
  }, [vaccineRows]);

  // State for prescription printing scope: "latest" (vaccinated dose from current/latest visit) vs "all" (all vaccinated doses)
  const [vaccinePrintScope, setVaccinePrintScope] = useState("latest");

  // Determine latest administration date among all administered doses
  const latestAdminDate = useMemo(() => {
    if (!administeredDosesList || administeredDosesList.length === 0) return null;
    let maxMoment = null;
    let maxDateStr = null;

    administeredDosesList.forEach((d) => {
      const dStr = d.rawAdminDate || d.administeredOn;
      if (!dStr) return;
      const parsed = dayjs(dStr, ["YYYY-MM-DD", "DD/MM/YYYY", "DD MMM YYYY", "YYYY/MM/DD", "DD-MM-YYYY"]);
      if (parsed.isValid()) {
        if (!maxMoment || parsed.isAfter(maxMoment)) {
          maxMoment = parsed;
          maxDateStr = d.administeredOn || dStr;
        }
      }
    });

    return maxDateStr || (administeredDosesList[administeredDosesList.length - 1]?.administeredOn);
  }, [administeredDosesList]);

  // Extract ONLY the next upcoming scheduled milestone / dose (strictly not dumping all future vaccines)
  const nextScheduledDoseList = useMemo(() => {
    for (const milestone of ageColumns) {
      const pendingInMilestone = [];
      for (const row of vaccineRows) {
        const item = row.doses?.[milestone];
        if (item) {
          const doseArr = Array.isArray(item) ? item : [item];
          for (const dose of doseArr) {
            const isDone = dose && (dose.completed || dose.status === "vaccinated" || !!dose.record);
            if (dose && !isDone && dose.status !== "missed") {
              const doseLabel = dose.label || (dose.sequence ? `Dose ${dose.sequence}` : "1st Dose");
              const vPrefix = row.short_name || (row.name ? row.name.split(" ")[0] : "Vac");
              const formattedDosage = `${vPrefix}-${dose.sequence || 1} (${doseLabel})`;
              const dueDateFormatted = dose.due_date
                ? dayjs(dose.due_date).format("DD/MM/YYYY")
                : milestone;

              pendingInMilestone.push({
                vaccineName: row.name,
                drug_name: row.name,
                doseName: `${formattedDosage} - Scheduled`,
                durationNumber: formattedDosage,
                durationUnit: `(${formattedDosage})`,
                brand: dose.brand_name || "-",
                manufacturer: dose.manufacturer_name || "-",
                batch: "Next Due",
                frequency: "Next Due",
                administeredOn: `Due: ${dueDateFormatted}`,
                dueDate: dueDateFormatted,
                route: dose.route || "IM",
                site: "-",
                siteFormatted: "-",
                Intake: "-",
                notes: `Next scheduled dose (Due: ${dueDateFormatted})`,
                status: "scheduled",
                isNextScheduled: true,
              });
            }
          }
        }
      }
      if (pendingInMilestone.length > 0) {
        // Return only the immediate next scheduled milestone doses
        return pendingInMilestone;
      }
    }
    return [];
  }, [ageColumns, vaccineRows]);

  // Extract vaccinated dose(s) and next scheduled dose only (not everything in the prescription)
  const chartPrescriptionList = useMemo(() => {
    // 1. Filter vaccinated doses based on scope (latest session by default, or all)
    let vaccinatedDoses = administeredDosesList;
    if (vaccinePrintScope === "latest" && administeredDosesList.length > 1 && latestAdminDate) {
      const latestMoment = dayjs(latestAdminDate, ["YYYY-MM-DD", "DD/MM/YYYY", "DD MMM YYYY", "YYYY/MM/DD", "DD-MM-YYYY"]);
      const filtered = administeredDosesList.filter((d) => {
        const dStr = d.rawAdminDate || d.administeredOn;
        if (!dStr) return false;
        if (d.administeredOn === latestAdminDate || dStr === latestAdminDate) return true;
        const dMoment = dayjs(dStr, ["YYYY-MM-DD", "DD/MM/YYYY", "DD MMM YYYY", "YYYY/MM/DD", "DD-MM-YYYY"]);
        return latestMoment.isValid() && dMoment.isValid() && dMoment.isSame(latestMoment, "day");
      });
      if (filtered.length > 0) {
        vaccinatedDoses = filtered;
      } else {
        vaccinatedDoses = [administeredDosesList[administeredDosesList.length - 1]];
      }
    }

    // 2. Combine the vaccinated dose(s) and ONLY the immediate next scheduled dose(s)
    const combined = [...vaccinatedDoses];
    const seenKeys = new Set(combined.map((d) => `${d.vaccineName}_${d.durationNumber}`));

    nextScheduledDoseList.forEach((nextDose) => {
      const key = `${nextDose.vaccineName}_${nextDose.durationNumber}`;
      if (!seenKeys.has(key)) {
        seenKeys.add(key);
        combined.push(nextDose);
      }
    });

    return combined;
  }, [administeredDosesList, vaccinePrintScope, latestAdminDate, nextScheduledDoseList]);

  // Find next upcoming dose info for header and prescription footer
  const getNextUpcomingDoseInfo = useCallback(() => {
    if (nextScheduledDoseList.length > 0) {
      const primaryNext = nextScheduledDoseList[0];
      const allNextNames = nextScheduledDoseList.map(d => `${d.vaccineName} (${d.durationNumber})`).join(", ");
      return {
        nextVaccine: nextScheduledDoseList.length > 1 ? allNextNames : `${primaryNext.vaccineName} (${primaryNext.durationNumber})`,
        dueDate: primaryNext.dueDate || primaryNext.administeredOn?.replace(/^Due:\s*/i, "") || "—",
        nextVisit: primaryNext.dueDate || primaryNext.administeredOn?.replace(/^Due:\s*/i, "") || "As advised",
      };
    }
    return {
      nextVaccine: "All scheduled vaccines complete",
      dueDate: "—",
      nextVisit: "As advised",
    };
  }, [nextScheduledDoseList]);

  const handlePrintSubmitAndPrint = async (_lang, _trans, currentRefDoc) => {
    try {
      const activeReferral = currentRefDoc !== undefined ? currentRefDoc : referredDoctor;
      const upcomingDose = getNextUpcomingDoseInfo();
      const branchDoctors = selectedBranchDetails?.doctors || selectedBranchDetails?.associated_doctors || null;
      const primaryDoctor = resolvedDoctor || selectedDoctorDetails || {
        first_name: doctorName ? doctorName.replace(/^Dr\.?\s*/i, "").split(" ")[0] : "",
        last_name: doctorName ? doctorName.replace(/^Dr\.?\s*/i, "").split(" ").slice(1).join(" ") : "",
        name: doctorName ? (doctorName.startsWith("Dr.") ? doctorName : `Dr. ${doctorName}`) : "Doctor",
      };

      const finalPrescriptionList = chartPrescriptionList;
      const rawBarcode = resolvePatientBarcodeRaw(patientData) || patientData?.uhid || patientData?.appointment_number;
      const formattedBarcode = formatUhidStandard(rawBarcode);

      printPrescription({
        appointment_number: patientData?.appointment_number,
        patient: {
          ...patientData,
          first_name: patientData?.first_name || "",
          last_name: patientData?.last_name || "",
          gender: patientData?.gender || "",
          age: patientData?.age || "",
          dob: patientData?.dob,
          id: effectivePatientId || undefined,
          contact: patientData?.contact,
          address: patientData?.address,
          blood_group: patientData?.blood_group,
          uhid: formattedBarcode || rawBarcode,
          patient_uhid: formattedBarcode || rawBarcode,
          abha_number: patientData?.abha_number || patientData?.abha || "",
          abha: patientData?.abha || patientData?.abha_number || "",
          referred_by: activeReferral?.name || patientData?.referred_by || "",
        },
        prescriptionDetails: {
          prescription: finalPrescriptionList,
          vital_sign: activeReferral?.name ? { referred_by: activeReferral.name } : null,
          revisit: upcomingDose.nextVisit,
          isVaccination: true,
          format: "figma",
          reasonForVisit: "Scheduled vaccination",
          diagnosis: "",
          summary: "",
          nextVaccine: upcomingDose.nextVaccine,
          dueDate: upcomingDose.dueDate,
          nextVisit: upcomingDose.nextVisit,
          doctorsList: branchDoctors,
          secondDoctor: branchDoctors?.[1] || null,
          referredDoctor: activeReferral || null,
        },
        date: dayjs().format("DD/MM/YYYY"),
        selectedDoctorDetails: primaryDoctor,
        selectedBranchDetails: selectedBranchDetails || {},
        settings: { ...rxSettings, ...vacSettings },
      });

      // If a reference doctor is selected, dispatch referral message via API
      if (activeReferral?.name) {
        try {
          const formValue = {
            patient_name: [patientData?.first_name, patientData?.last_name].filter(Boolean).join(" ") || patientData?.name || "Patient",
            patient_contact: patientData?.contact || "",
            referred_doctor_name: activeReferral.name,
            clinic_address: activeReferral?.clinic_address || activeReferral?.clinic_name || "",
            specialty: activeReferral?.specialty || activeReferral?.speciality || "",
            doctor_name: primaryDoctor?.name || (doctorName ? (doctorName.startsWith("Dr.") ? doctorName : `Dr. ${doctorName}`) : "Doctor"),
          };
          axios
            .post("/apiV1/doctor-referral-message/", formValue)
            .then(() => {
              message.success(`Doctor referred successfully!`);
            })
            .catch((error) => {
              console.warn("Could not dispatch referral message:", error?.response?.data || error?.message);
            });
        } catch (e) {
          console.warn("Error triggering doctor referral message:", e);
        }
      }

      message.success("Prescription / Vaccination certificate sent to print!");
      togglePreview(false);
    } catch (err) {
      console.error(err);
      window.print();
    }
  };

  // Full Screen Print Preview View
  if (isPreviewOpen) {
    const doctorObj = resolvedDoctor || selectedDoctorDetails || {
      first_name: doctorName ? doctorName.replace(/^Dr\.?\s*/i, "").split(" ")[0] : "",
      last_name: doctorName ? doctorName.replace(/^Dr\.?\s*/i, "").split(" ").slice(1).join(" ") : "",
      name: doctorName ? (doctorName.startsWith("Dr.") ? doctorName : `Dr. ${doctorName}`) : "Doctor",
    };
    const upcomingDose = getNextUpcomingDoseInfo();
    const branchDoctors = selectedBranchDetails?.doctors || selectedBranchDetails?.associated_doctors || null;

    const previewPrescriptionList = chartPrescriptionList;

    return (
      <div style={{ height: "100vh", overflow: "hidden", display: "flex", flexDirection: "column" }}>
        <PrescriptionViewStep
          appointment_number={patientData?.appointment_number}
          patient={{
            ...patientData,
            first_name: patientData?.first_name || "",
            last_name: patientData?.last_name || "",
            gender: patientData?.gender || "",
            age: patientData?.age || "",
            dob: patientData?.dob,
            id: effectivePatientId || undefined,
            contact: patientData?.contact || "",
            address: patientData?.address || "",
            blood_group: patientData?.blood_group || "",
            uhid: formatUhidStandard(resolvePatientBarcodeRaw(patientData) || patientData?.uhid || patientData?.appointment_number),
            patient_uhid: formatUhidStandard(resolvePatientBarcodeRaw(patientData) || patientData?.uhid || patientData?.appointment_number),
            abha_number: patientData?.abha_number || patientData?.abha || "",
            abha: patientData?.abha || patientData?.abha_number || "",
          }}
          doctor={doctorObj}
          vitalSigns={null}
          prescription={previewPrescriptionList}
          isVaccination={true}
          format="figma"
          reasonForVisit="Scheduled vaccination"
          diagnosis=""
          summary=""
          nextVaccine={upcomingDose.nextVaccine}
          dueDate={upcomingDose.dueDate}
          nextVisit={upcomingDose.nextVisit}
          revisit={upcomingDose.nextVisit}
          doctorsList={branchDoctors}
          secondDoctor={branchDoctors?.[1] || null}
          clinicDetails={selectedBranchDetails || {}}
          settings={{ ...rxSettings, ...vacSettings }}
          hideSaveTemplate={true}
          currentStep={3}
          setCurrentStep={() => {}}
          editAgain={() => togglePreview(false)}
          onClose={() => togglePreview(false)}
          onSubmit={handlePrintSubmitAndPrint}
          handlePrintAndSave={handlePrintSubmitAndPrint}
          onPrint={handlePrintSubmitAndPrint}
          vaccinePrintScope={vaccinePrintScope}
          onVaccinePrintScopeChange={setVaccinePrintScope}
          referredDoctor={referredDoctor}
          setReferredDoctor={setReferredDoctor}
        />
      </div>
    );
  }

  const patientFullName = `${patientData.first_name} ${patientData.last_name}`.trim() || "Patient";

  return (
    <div style={{ padding: "16px 24px", minHeight: "100%", background: "#F8FAFC" }}>
      {/* 1. Header UI Component (Exact Figma Preserved) */}
      <PatientInfoHeader
        patientName={patientFullName}
        gender={patientData.gender}
        age={patientData.age}
        doctorName={doctorName}
        stats={chartStats}
        statusFilter={statusFilter}
        onSelectStatusFilter={handleApplyFilter}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onPrintPreview={() => togglePreview(true)}
        onAddVaccination={() => setIsAddDrawerOpen(true)}
        filterContent={filterContent}
        isFilterOpen={isFilterOpen}
        setIsFilterOpen={setIsFilterOpen}
        onExit={handleExit}
        onStartTour={() => setIsTourOpen(true)}
      />

      {/* 2. Main Vaccination Matrix Table */}
      <Spin spinning={loading} tip="Loading vaccination Chart Please Wait...">
        {displayedRows.length === 0 && !loading ? (
          <Empty
            description={
              searchQuery
                ? `No vaccines matching "${searchQuery}"`
                : (error || "No vaccination schedule records found for this patient.")
            }
            style={{ margin: "60px 0" }}
          />
        ) : (
          <div
            id="tour-milestone-header"
            style={{
              background: "#FFFFFF",
              borderRadius: 8,
              boxShadow: "0 2px 10px rgba(0,0,0,0.04)",
              overflow: "hidden",
              border: "1px solid #E2E8F0",
            }}
          >
            <style>{`
              .vaccination-matrix-table .ant-table {
                table-layout: fixed !important;
              }
              .vaccination-matrix-table .ant-table-thead > tr > th {
                background: #F1F5F9 !important;
                color: #0F172A !important;
                font-weight: 700 !important;
                font-size: 13px !important;
                text-align: center !important;
                white-space: nowrap !important;
                height: 48px !important;
                padding: 8px 6px !important;
                border-right: 1px solid #CBD5E1 !important;
                border-bottom: 2px solid #CBD5E1 !important;
                width: 150px !important;
                min-width: 150px !important;
                max-width: 150px !important;
              }
              .vaccination-matrix-table .ant-table-thead > tr > th.ant-table-cell-fix-left {
                background: #F1F5F9 !important;
                color: #0F172A !important;
                z-index: 10 !important;
                width: 180px !important;
                min-width: 180px !important;
                max-width: 180px !important;
                border-right: 1px solid #CBD5E1 !important;
                border-bottom: 2px solid #CBD5E1 !important;
                box-shadow: 2px 0 8px rgba(0, 0, 0, 0.04) !important;
              }
              .vaccination-matrix-table .ant-table-tbody > tr > td {
                overflow: hidden !important;
                width: 150px !important;
                min-width: 150px !important;
                max-width: 150px !important;
                border-bottom: 1px solid #E2E8F0 !important;
                border-right: 1px solid #E2E8F0 !important;
              }
              .vaccination-matrix-table .ant-table-tbody > tr > td.ant-table-cell-fix-left {
                width: 180px !important;
                min-width: 180px !important;
                max-width: 180px !important;
                border-bottom: 1px solid #E2E8F0 !important;
                border-right: 1px solid #E2E8F0 !important;
                box-shadow: 2px 0 8px rgba(0, 0, 0, 0.04) !important;
              }
              .vaccination-matrix-table .ant-table-tbody > tr.vaccination-chart-row > td {
                border-bottom: 1px solid #E2E8F0 !important;
                transition: background 0.15s ease;
              }
              .vaccination-matrix-table .ant-table-tbody > tr.vaccination-chart-row > td.ant-table-cell-fix-left {
                border-bottom: 1px solid #E2E8F0 !important;
                transition: background 0.2s cubic-bezier(0.34, 1.56, 0.64, 1), border-left 0.2s ease;
              }
              .vaccination-matrix-table .ant-table-tbody > tr.vaccination-chart-row:hover > td {
                background: #F8FAFC !important;
              }
              .vaccination-matrix-table .ant-table-tbody > tr.vaccination-chart-row:hover > td.ant-table-cell-fix-left {
                background: #F8FAFC !important;
                border-left: 4px solid #0EA5E9 !important;
              }
              .vaccination-matrix-table .ant-table-tbody > tr.vaccination-chart-row:hover > td.ant-table-cell-fix-left .vaccine-title-text {
                transform: translateX(4px);
                color: #0F172A !important;
              }
              .vaccination-matrix-table .ant-table-thead > tr > th:not(.ant-table-cell-fix-left) {
                transition: background 0.2s ease;
              }
              .vaccination-matrix-table .ant-table-thead > tr > th:not(.ant-table-cell-fix-left):hover {
                background: #E2E8F0 !important;
                cursor: pointer;
              }

              /* Microanimation Keyframes */
              @keyframes alertTilt {
                0% { transform: rotate(0deg) scale(1.15); }
                25% { transform: rotate(-8deg) scale(1.15); }
                75% { transform: rotate(8deg) scale(1.15); }
                100% { transform: rotate(0deg) scale(1.15); }
              }
              @keyframes currentAgeRadar {
                0%, 100% {
                  opacity: 1;
                  transform: scale(1);
                  box-shadow: 0 1px 3px rgba(0,0,0,0.2);
                }
                50% {
                  opacity: 0.55;
                  transform: scale(0.96);
                  box-shadow: 0 0 8px rgba(245, 158, 11, 0.65);
                }
              }
              @keyframes dotPopIn {
                0% { transform: scale(0.4); opacity: 0; }
                70% { transform: scale(1.25); }
                100% { transform: scale(1); opacity: 1; }
              }
            `}</style>
            <Table
              className="vaccination-matrix-table"
              tableLayout="fixed"
              columns={columns}
              dataSource={displayedRows}
              pagination={false}
              bordered
              scroll={{ x: 180 + ageColumns.length * 150, y: "calc(100vh - 290px)" }}
              rowClassName={() => "vaccination-chart-row"}
            />
          </div>
        )}
      </Spin>

      {/* 4. Dose Status Update Modal */}
      <DoseUpdateModal
        open={isUpdateModalOpen}
        onClose={() => setIsUpdateModalOpen(false)}
        activeDoseInfo={activeDoseInfo}
        patientId={effectivePatientId}
        onSuccess={loadVaccinationRecords}
      />

      {/* 5. Add Vaccination Drawer */}
      <AddVaccinationform
        open={isAddDrawerOpen}
        setOpen={(isOpen) => {
          setIsAddDrawerOpen(isOpen);
          if (!isOpen) setSelectedRec(null);
        }}
        patientId={effectivePatientId}
        patientDob={patientData?.dob}
        initialRecommendation={selectedRec}
        existingVaccineRows={vaccineRows}
        onSaveSuccess={loadVaccinationRecords}
      />

      {/* 6. First-Time Doctor Guided Tour */}
      <Tour
        open={isTourOpen}
        onClose={handleTourClose}
        steps={tourSteps}
      />
    </div>
  );
}