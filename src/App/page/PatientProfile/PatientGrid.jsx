import React, { useEffect, useState, useMemo } from "react";
import { Badge, Input, Select, Spin, Dropdown, Menu, Table, Modal, Form, DatePicker, Button, message } from "antd";
import { SearchOutlined, AppstoreOutlined, DownOutlined, UnorderedListOutlined, CloseOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import axios from "axios";
import { getAppointmentsCached } from "../../services/patientCache";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/auth-context";
import { useData } from "../../../context/data-context";
import DoctorOnly from "../DoctorOnly";
import { now } from "../../utils/timeProvider";
import calculateAge from "../../utils/calculateAge";
import HighlightedText from "../PrescriptionModel/components/HighlightedText";
import { filterAndRankPatients } from "../../utils/patientSearchUtils";

const DynamicAbhaTableText = ({ initialAbha }) => {
  const hasAbha = initialAbha && initialAbha !== "Not Available" && initialAbha !== "not linked";
  return (
    <span style={{ color: "#374151" }}>
      {hasAbha ? initialAbha : "N/A"}
    </span>
  );
};

const DynamicAbhaTableBadge = ({ initialAbha }) => {
  const isLinked = Boolean(initialAbha && initialAbha !== "Not Available" && initialAbha !== "not linked");
  return (
    <div style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: '8px',
      background: isLinked ? "#ECFDF5" : "#FEF2F2",
      border: isLinked ? "1px solid #A7F3D0" : "1px solid #FCA5A5",
      color: isLinked ? "#047857" : "#B91C1C",
      padding: "6px 14px",
      borderRadius: "100px",
      fontSize: "13px",
      fontWeight: 600,
      boxSizing: 'border-box'
    }}>
      <span style={{ display: 'inline-flex', alignItems: 'center' }}>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
        </svg>
      </span>
      {isLinked ? "ABHA Linked" : "Not Linked"}
      <span style={{ display: 'inline-flex', alignItems: 'center', fontSize: '11px', marginLeft: '2px' }}>
        {isLinked ? (
          "✓"
        ) : (
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="1" y1="1" x2="23" y2="23"></line>
            <path d="M10.59 10.59L9 12M14 14l-1.59 1.59M16.83 12c.46-.46.75-1.1.75-1.8 0-1.41-1.14-2.55-2.55-2.55h-3.82c-.7 0-1.34.29-1.8.75m.18 5.76c-.46.46-.75 1.1-.75 1.8 0 1.41 1.14 2.55 2.55 2.55h3.82c.7 0 1.34-.29 1.8-.75"></path>
          </svg>
        )}
      </span>
    </div>
  );
};

export const isPatientUnderReview = (patient) => {
  if (!patient) return false;
  // Primary: Backend explicit field (§5)
  if (patient.is_under_review !== undefined && patient.is_under_review !== null) {
    if (Boolean(patient.is_under_review)) return true;
  }
  const pId = patient?.patient || patient?.id || patient?.patient_id;
  const apptId = patient?.id || patient?.appointment_id || patient?.appointment;
  if (typeof localStorage !== "undefined") {
    try {
      const stored = JSON.parse(localStorage.getItem("welldone_review_patient_ids") || "[]");
      if (pId && stored.includes(String(pId))) return true;
      if (apptId && stored.includes(String(apptId))) return true;
    } catch (_e) {}
  }
  const isGenerated = Boolean(
    patient?.is_prescription_generated ||
    (apptId && typeof localStorage !== "undefined" && localStorage.getItem(`prescription_submitted_appt_${apptId}`)) ||
    (pId && typeof localStorage !== "undefined" && localStorage.getItem(`prescription_submitted_${pId}`))
  );
  return Boolean(
    (!isGenerated && patient?.is_accepted) ||
    patient?.is_review ||
    patient?.review ||
    patient?.status === "Review" ||
    patient?.status === "review"
  );
};

export const hasPrescriptionDraft = (patient) => {
  if (!patient) return false;
  if (patient.is_prescription_generated) return false;
  const pId = patient?.patient || patient?.id || patient?.patient_id;
  const apptId = patient?.id || patient?.appointment_id || patient?.appointment;
  if (typeof localStorage !== "undefined") {
    if (apptId && localStorage.getItem(`prescription_submitted_appt_${apptId}`)) return false;
    if (pId && (localStorage.getItem(`prescription_submitted_${pId}`) || localStorage.getItem(`prescription_submitted_at_${pId}`))) return false;
  }
  if (typeof localStorage === "undefined") return false;

  // Check localStorage drafts scoped strictly to this appointment (or walk-in)
  try {
    const doctorId = localStorage.getItem("doctor_id") || localStorage.getItem("selectedDoctor");
    let localDraftRaw = null;
    if (apptId && doctorId && pId) {
      localDraftRaw = localStorage.getItem(`prescription-draft-${doctorId}-${pId}-${apptId}`);
    } else if (pId && doctorId) {
      localDraftRaw = localStorage.getItem(`prescription-draft-${doctorId}-${pId}-no-appointment`);
    }

    if (localDraftRaw && localDraftRaw !== "{}" && localDraftRaw !== "null") {
      try {
        const parsed = JSON.parse(localDraftRaw);
        const savedAt = parsed?.savedAt || parsed?.timestamp || parsed?.updatedAt;
        if (savedAt && dayjs(savedAt).isValid() && dayjs(savedAt).isSame(dayjs(), "day")) {
          // Check if it has actual draft content
          const hasContent = Boolean(
            (Array.isArray(parsed?.prescription) && parsed.prescription.length > 0) ||
            (Array.isArray(parsed?.medicines) && parsed.medicines.length > 0) ||
            (Array.isArray(parsed?.medicine_details) && parsed.medicine_details.length > 0) ||
            (Array.isArray(parsed?.symptoms) && parsed.symptoms.length > 0) ||
            (Array.isArray(parsed?.diagnosis) && parsed.diagnosis.length > 0)
          );
          if (hasContent) return true;
        }
      } catch (_) {}
    }
  } catch (_e) {}

  return false;
};

const PatientCard = ({ patient, onClick, index, searchQuery = "" }) => {
  // Extract data with fallbacks
  const initials = [
    patient?.patient__first_name?.charAt(0) || "",
    patient?.patient__last_name?.charAt(0) || ""
  ].join("").toUpperCase() || "UN";

  const fullName = [
    patient?.patient__first_name,
    patient?.patient__middle_name,
    patient?.patient__last_name
  ].filter(Boolean).join(" ");

  const rawAbha = patient?.patient__abha_number || patient?.abha_number || patient?.abha_address;
  const abhaNumber = (rawAbha && rawAbha !== "Not Available" && rawAbha !== "not linked") ? rawAbha : "Not Available";
  const isAbhaLinked = Boolean(rawAbha && rawAbha !== "Not Available" && rawAbha !== "not linked");
  const token = patient?.equeue_no || patient?.waiting_no || patient?.token_no || "—";
  const visitType = patient?.is_first_visit === false ? "FOLLOW UP" : "GENERAL CONSULTATION";

  const age = patient?.patient__age ? calculateAge(patient.patient__age) : "";
  const gender = patient?.patient__gender || "";
  const ageGenderStr = [age, gender].filter(Boolean).join(", ");

  let timeDisplay = "";
  if (patient?.doctor_expected_visiting_time) {
    timeDisplay = dayjs(`2000-01-01T${patient.doctor_expected_visiting_time}`).format("hh:mm A");
    if (timeDisplay === "Invalid Date") timeDisplay = patient.doctor_expected_visiting_time;
  }

  // Determine colors based on initials
  const colorHash = fullName.length % 4;
  const colors = ["#F472B6", "#FBBF24", "#A78BFA", "#60A5FA"];
  const bgColor = colors[colorHash];

  return (
    <div
      onClick={() => onClick(patient)}
      style={{
        background: "#ffffff",
        borderRadius: "12px 0 12px 12px", // Sharp top-right corner to align with the tab
        border: "1px solid #E5E7EB",
        padding: "20px",
        marginTop: "30px", // Space for the top tab
        cursor: "pointer",
        position: "relative",
        minHeight: "140px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        boxShadow: "0 2px 4px rgba(0,0,0,0.02)",
        transition: "box-shadow 0.2s ease, transform 0.2s ease",
        overflow: "visible",
        boxSizing: "border-box"
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.boxShadow = "0 8px 16px rgba(0,0,0,0.08)";
        e.currentTarget.style.transform = "translateY(-2px)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.boxShadow = "0 2px 4px rgba(0,0,0,0.02)";
        e.currentTarget.style.transform = "none";
      }}
    >
      {/* Top right ABHA Tag (Upper Folder tab style attached to right) */}
      <div
        style={{
          position: "absolute",
          top: "-30px", // Align to sit exactly on top of the card's top edge
          right: "-1px", // Overlap the card's right border seamlessly
          height: "30px",
          background: isAbhaLinked ? "linear-gradient(to bottom, #d1fae5, #ffffff)" : "linear-gradient(to bottom, #fee2e2, #ffffff)",
          color: isAbhaLinked ? "#059669" : "#DC2626",
          padding: "0 16px",
          borderTopLeftRadius: "12px",
          borderTopRightRadius: "12px",
          border: "1px solid #E5E7EB",
          borderBottom: "none", // Let the background mask the card's top border smoothly
          fontSize: "12px",
          fontWeight: 700,
          display: "flex",
          alignItems: "center",
          gap: "6px",
          zIndex: 2,
          boxSizing: "border-box"
        }}
      >
        <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
          {/* Simple ABHA-like icon placeholder */}
          <svg width="12" height="12" viewBox="0 0 24 24" fill={isAbhaLinked ? "#059669" : "#DC2626"}>
            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
          </svg>
        </span>
        {isAbhaLinked ? "ABHA Linked" : "Not Linked"}
      </div>

      <div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "16px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
            <div style={{ color: "#3B82F6", fontWeight: 700, fontSize: "11px", textTransform: "uppercase" }}>
              TOKEN #{token}
            </div>
            {patient?._category && (
              <span style={{
                padding: "2px 8px",
                borderRadius: "100px",
                fontSize: "10px",
                fontWeight: 700,
                letterSpacing: "0.4px",
                textTransform: "uppercase",
                backgroundColor: patient._category === "Recent" ? "#DCFCE7" : patient._category === "Delay" ? "#FFEDD5" : "#E0F2FE",
                color: patient._category === "Recent" ? "#15803D" : patient._category === "Delay" ? "#C2410C" : "#0369A1",
                border: `1px solid ${patient._category === "Recent" ? "#86EFAC" : patient._category === "Delay" ? "#FDBA74" : "#7DD3FC"}`
              }}>
                {patient._category === "Delay" ? "Dealy" : patient._category}
              </span>
            )}
            {isPatientUnderReview(patient) && (
              <span style={{
                padding: "2px 8px",
                borderRadius: "100px",
                fontSize: "10px",
                fontWeight: 700,
                letterSpacing: "0.4px",
                textTransform: "uppercase",
                backgroundColor: "#FEF3C7",
                color: "#B45309",
                border: "1px solid #FCD34D"
              }}>
                REVIEW
              </span>
            )}
            {hasPrescriptionDraft(patient) && (
              <span style={{
                padding: "2px 8px",
                borderRadius: "100px",
                fontSize: "10px",
                fontWeight: 700,
                letterSpacing: "0.4px",
                textTransform: "uppercase",
                backgroundColor: "#EFF6FF",
                color: "#1D4ED8",
                border: "1px solid #93C5FD"
              }}>
                DRAFT SAVED
              </span>
            )}
          </div>
          {timeDisplay && (
            <div style={{ fontSize: "11px", color: "#6B7280", fontWeight: 600 }}>
              {timeDisplay}
            </div>
          )}
        </div>

        <div style={{ display: "flex", gap: "16px", alignItems: "flex-start" }}>
          {/* Avatar Circle */}
          <div
            style={{
              width: "48px",
              height: "48px",
              borderRadius: "50%",
              backgroundColor: bgColor,
              color: "#ffffff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "16px",
              fontWeight: 600,
              flexShrink: 0
            }}
          >
            {initials}
          </div>

          {/* Details */}
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: "15px", fontWeight: 600, color: "#1F2937", marginBottom: "2px" }}>
              {searchQuery ? <HighlightedText text={fullName} highlight={searchQuery} /> : fullName}
            </div>
            {ageGenderStr && (
              <div style={{ fontSize: "13px", color: "#4B5563", marginBottom: "8px" }}>
                {ageGenderStr}
              </div>
            )}
            <div style={{ fontSize: "12px", color: "#6B7280", marginBottom: "12px", lineHeight: "1.4" }}>
              Abha number : <br />
              {abhaNumber}
            </div>
            <div style={{ fontSize: "11px", fontWeight: 700, color: "#10B981", textTransform: "uppercase", letterSpacing: "0.5px" }}>
              {visitType}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};


const PatientGrid = () => {
  const authData = useAuth();
  const currUserData = authData?.currUser;
  const dataValue = useData();
  const storedData = dataValue?.dataState;
  const location = useLocation();
  const navigate = useNavigate();

  const { selectedDoctor, selectedDoctorDetails, appointmentCounter } = storedData;

  const [selectedDate, setSelectedDate] = useState(now());
  const [selectedTab, setSelectedTab] = useState(() => {
    return location?.state?.selectedTab || "All";
  });

  useEffect(() => {
    if (location?.state?.selectedTab) {
      setSelectedTab(location.state.selectedTab);
    } else {
      setSelectedTab("All");
    }
    sessionStorage.setItem("selectedTab", location?.state?.selectedTab || "All");
  }, [location?.state?.selectedTab]);

  const [viewMode, setViewMode] = useState("tiles");
  const [queueData, setQueueData] = useState([]);
  const [inQueue, setInQueue] = useState([]);
  const [recent, setRecent] = useState([]);
  const [delay, setDelay] = useState([]);
  const [queueLoading, setQueueLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchInput, setSearchInput] = useState("");

  const fetchQueue = (params = {}, forceRefresh = false) => {
    setQueueLoading(true);
    getAppointmentsCached(params, forceRefresh)
      .then((data) => {
        setQueueData(data);
        const isGenerated = (e) => {
          if (e.is_prescription_generated) return true;
          if (e.id && localStorage.getItem(`prescription_submitted_appt_${e.id}`)) return true;
          if (e.patient && (localStorage.getItem(`prescription_submitted_${e.patient}`) || localStorage.getItem(`prescription_submitted_at_${e.patient}`))) return true;
          return false;
        };

        let in_queue = [
          ...(data?.accepted || [])?.filter((e) => !isGenerated(e)),
          ...(data?.equeue || [])?.filter((e) => !isGenerated(e)),
        ].map(p => ({ ...p, _category: 'Queue' }));
        // Sort review patients to the top of Queue tab
        in_queue.sort((a, b) => (isPatientUnderReview(b) ? 1 : 0) - (isPatientUnderReview(a) ? 1 : 0));
        setInQueue([...in_queue]);

        const recentList = [
          ...((data?.accepted || [])?.filter((e) => isGenerated(e)) || []),
          ...((data?.equeue || [])?.filter((e) => isGenerated(e)) || []),
        ].map(p => ({ ...p, _category: 'Recent' }));
        setRecent(recentList);
        
        const delayList = ((data?.delayed || []) || [])
          .map(p => ({ ...p, _category: 'Delay' }));
        setDelay([...delayList]);
      })
      .catch((error) => {
        console.log(error, error?.response?.data?.message);
      })
      .finally(() => setQueueLoading(false));
  };

  useEffect(() => {
    const handleReviewUpdated = () => {
      setInQueue((prev) => [...prev].sort((a, b) => (isPatientUnderReview(b) ? 1 : 0) - (isPatientUnderReview(a) ? 1 : 0)));
    };
    const handleQueueRefresh = () => {
      if (selectedDate) {
        fetchQueue({
          date_gte: dayjs(selectedDate).format("YYYY-MM-DD"),
          date_lte: dayjs(selectedDate).format("YYYY-MM-DD"),
          doctor: selectedDoctor,
        }, true);
      }
    };
    window.addEventListener("review_patients_updated", handleReviewUpdated);
    window.addEventListener("appointment_created", handleQueueRefresh);
    window.addEventListener("patient_created", handleQueueRefresh);
    window.addEventListener("prescription_submitted", handleQueueRefresh);
    return () => {
      window.removeEventListener("review_patients_updated", handleReviewUpdated);
      window.removeEventListener("appointment_created", handleQueueRefresh);
      window.removeEventListener("patient_created", handleQueueRefresh);
      window.removeEventListener("prescription_submitted", handleQueueRefresh);
    };
  }, [selectedDate, selectedDoctor]);

  useEffect(() => {
    if (selectedDate) {
      fetchQueue({
        date_gte: dayjs(selectedDate).format("YYYY-MM-DD"),
        date_lte: dayjs(selectedDate).format("YYYY-MM-DD"),
        doctor: selectedDoctor,
      });
    }
  }, [selectedDate, appointmentCounter, selectedDoctor]);

  const reviewPatientsCount = useMemo(() => {
    return [...inQueue, ...recent, ...delay].filter(isPatientUnderReview).length;
  }, [inQueue, recent, delay]);

  const getFilteredPatientList = useMemo(() => {
    let currentList = [];
    if (selectedTab === "All") {
      // First queue, then recent, then delay
      currentList = [...inQueue, ...recent, ...delay];
    } else if (selectedTab === "Queue") {
      currentList = inQueue;
    } else if (selectedTab === "Review") {
      currentList = [...inQueue, ...recent, ...delay].filter(isPatientUnderReview);
    } else if (selectedTab === "Recent") {
      currentList = recent;
    } else {
      currentList = delay;
    }

    if (!searchQuery.trim()) return currentList;

    // Use elastic fuzzy ranking across the list (closest match first, tolerates typos)
    let filtered = filterAndRankPatients(currentList, searchQuery);

    // If no matches found in current filtered tab and not in 'All', check across all patients for this date
    if (filtered.length === 0 && selectedTab !== "All") {
      filtered = filterAndRankPatients([...inQueue, ...recent, ...delay], searchQuery);
    }

    return filtered;
  }, [inQueue, recent, delay, selectedTab, searchQuery]);

  const [authModalVisible, setAuthModalVisible] = useState(false);
  const [selectedPatientForAuth, setSelectedPatientForAuth] = useState(null);
  const [authForm] = Form.useForm();

  // Click handler to open patient details
  const handleSelectPatient = (details) => {
    const isAbhaLinked = Boolean(details?.patient__abha_number);

    if (isAbhaLinked) {
      // Show Demographic Auth modal only if ABHA is linked
      setSelectedPatientForAuth(details);
      const fullName = [
        details?.patient__first_name,
        details?.patient__middle_name,
        details?.patient__last_name
      ].filter(Boolean).join(" ");

      authForm.setFieldsValue({
        name: fullName || details?.name || details?.patient_name || "",
        abhaAddress: details?.patient__abha_number || details?.abha_number || "",
        gender: details?.patient__gender || details?.gender || "",
        dob: (details?.patient__dob || details?.dob) ? dayjs(details?.patient__dob || details?.dob) : null
      });
      setAuthModalVisible(true);
    } else {
      // If not linked, navigate directly to details
      const searchParams = new URLSearchParams();
      searchParams.set("patientId", details.patient);
      searchParams.set("selectedTab", selectedTab);
      navigate(`/patient-profile/details?${searchParams.toString()}`);
    }
  };

  const handleAuthSubmit = () => {
    setAuthModalVisible(false);

    // Show the custom styled success message globally
    message.open({
      content: (
        <span style={{ color: "#0284c7", fontWeight: 500 }}>
          Linking Token Generated
        </span>
      ),
      icon: (
        <span style={{ display: 'flex', alignItems: 'center', marginRight: '8px' }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 2C11.5 2 11 2.2 10.6 2.5L8.2 4.4L5.2 4.7C4.6 4.8 4.2 5.2 4.1 5.8L3.6 8.8L1.5 11C1.1 11.4 1.1 12.1 1.5 12.5L3.6 14.7L4.1 17.7C4.2 18.3 4.6 18.7 5.2 18.8L8.2 19.1L10.6 21C11 21.3 11.5 21.5 12 21.5C12.5 21.5 13 21.3 13.4 21L15.8 19.1L18.8 18.8C19.4 18.7 19.8 18.3 19.9 17.7L20.4 14.7L22.5 12.5C22.9 12.1 22.9 11.4 22.5 11L20.4 8.8L19.9 5.8C19.8 5.2 19.4 4.8 18.8 4.7L15.8 4.4L13.4 2.5C13 2.2 12.5 2 12 2ZM10.5 15.5L7.5 12.5L8.9 11.1L10.5 12.7L15.1 8.1L16.5 9.5L10.5 15.5Z" fill="#0ea5e9" />
          </svg>
        </span>
      ),
      style: {
        marginTop: "10vh",
      },
      duration: 3,
    });

    if (selectedPatientForAuth) {
      const searchParams = new URLSearchParams();
      searchParams.set("patientId", selectedPatientForAuth.patient);
      searchParams.set("selectedTab", selectedTab);
      navigate(`/patient-profile/details?${searchParams.toString()}`);
    }
  };

  const handleAuthCancel = () => {
    setAuthModalVisible(false);
  };

  if (currUserData?.roles?.id == 8) {
    return <DoctorOnly />;
  }

  const doctorName = [
    selectedDoctorDetails?.first_name ?? currUserData?.first_name ?? "",
    selectedDoctorDetails?.middle_name ?? currUserData?.middle_name ?? "",
    selectedDoctorDetails?.last_name ?? currUserData?.last_name ?? "",
  ].filter(Boolean).join(" ");

  // Custom Segmented Control Item
  const SegmentItem = ({ label, count, value, isActive, activeColor, inactiveColor }) => {
    const isDelay = value === "Delay";
    const badgeColor = isActive
      ? activeColor
      : (isDelay ? "#EA580C" : "#94A3B8");
    const textColor = isActive
      ? "#0F172A"
      : (isDelay ? "#EA580C" : "#64748B");

    return (
      <div
        onClick={() => setSelectedTab(value)}
        style={{
          display: "flex",
          alignItems: "center",
          gap: "8px",
          padding: "8px 24px",
          borderRadius: "100px",
          cursor: "pointer",
          backgroundColor: isActive ? "#ffffff" : "transparent",
          boxShadow: isActive ? "0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)" : "none",
          transition: "all 0.2s ease"
        }}
      >
        <span style={{
          fontSize: "14px",
          fontWeight: isActive ? 600 : 500,
          color: textColor
        }}>
          {label}
        </span>
        {count !== undefined && count > 0 && (
          <div style={{
            backgroundColor: badgeColor,
            color: "#ffffff",
            fontSize: "11px",
            fontWeight: 700,
            width: "20px",
            height: "20px",
            borderRadius: "50%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center"
          }}>
            {count || 0}
          </div>
        )}
      </div>
    );
  };

  const viewMenuItems = [
    {
      key: "1",
      icon: <UnorderedListOutlined style={{ fontSize: "16px", color: viewMode === "details" ? "#3B82F6" : "#6B7280" }} />,
      label: "Details",
      style: { fontSize: "14px", color: viewMode === "details" ? "#3B82F6" : "#4B5563", padding: "8px 12px", borderRadius: "6px", backgroundColor: viewMode === "details" ? "#EFF6FF" : "transparent" }
    },
    {
      key: "2",
      icon: <AppstoreOutlined style={{ fontSize: "16px", color: viewMode === "tiles" ? "#3B82F6" : "#6B7280" }} />,
      label: "Tiles",
      style: { fontSize: "14px", color: viewMode === "tiles" ? "#3B82F6" : "#4B5563", padding: "8px 12px", borderRadius: "6px", backgroundColor: viewMode === "tiles" ? "#EFF6FF" : "transparent" }
    }
  ];

  const viewMenuProps = {
    items: viewMenuItems,
    onClick: (e) => {
      if (e.key === "1") setViewMode("details");
      if (e.key === "2") setViewMode("tiles");
    },
    style: {
      padding: "8px",
      borderRadius: "8px",
      boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
      minWidth: "120px"
    }
  };

  const tableColumns = [
    {
      title: 'Status',
      key: 'category',
      render: (_, record) => {
        const cat = record._category || 'Queue';
        const isRecent = cat === 'Recent';
        const isDelay = cat === 'Delay' || cat === 'Dealy';
        const bg = isRecent ? '#DCFCE7' : isDelay ? '#FFEDD5' : '#E0F2FE';
        const color = isRecent ? '#15803D' : isDelay ? '#C2410C' : '#0369A1';
        const border = isRecent ? '#86EFAC' : isDelay ? '#FDBA74' : '#7DD3FC';
        const isReview = isPatientUnderReview(record);
        const hasDraft = hasPrescriptionDraft(record);
        return (
          <div style={{ display: 'flex', gap: '6px', alignItems: 'center', flexWrap: 'wrap' }}>
            <span style={{
              display: 'inline-flex',
              alignItems: 'center',
              padding: '3px 10px',
              borderRadius: '100px',
              fontSize: '11px',
              fontWeight: 700,
              backgroundColor: bg,
              color: color,
              border: `1px solid ${border}`,
              textTransform: 'uppercase'
            }}>
              {isDelay ? 'Dealy' : cat}
            </span>
            {isReview && (
              <span style={{
                display: 'inline-flex',
                alignItems: 'center',
                padding: '2px 8px',
                borderRadius: '100px',
                fontSize: '10px',
                fontWeight: 700,
                backgroundColor: '#FEF3C7',
                color: '#B45309',
                border: '1px solid #FCD34D',
                textTransform: 'uppercase'
              }}>
                REVIEW
              </span>
            )}
            {hasDraft && (
              <span style={{
                display: 'inline-flex',
                alignItems: 'center',
                padding: '2px 8px',
                borderRadius: '100px',
                fontSize: '10px',
                fontWeight: 700,
                backgroundColor: '#EFF6FF',
                color: '#1D4ED8',
                border: '1px solid #BFDBFE',
                textTransform: 'uppercase'
              }}>
                DRAFT SAVED
              </span>
            )}
          </div>
        );
      },
      width: '14%'
    },
    {
      title: 'Token NO',
      key: 'token',
      render: (_, record) => (
        <span style={{ color: "#006cc7", fontWeight: 700, fontSize: "14px" }}>
          {record.equeue_no || record.waiting_no || record.token_no || "—"}
        </span>
      ),
      width: '10%'
    },
    {
      title: 'Patient Name',
      key: 'name',
      render: (_, record) => {
        const fullName = [
          record.patient__first_name,
          record.patient__middle_name,
          record.patient__last_name
        ].filter(Boolean).join(" ");
        const age = record.patient__age ? calculateAge(record.patient__age) : "";
        let ageFormatted = "";
        if (age && age !== "N/A" && age !== "Invalid date") {
          ageFormatted = age.replace(/yrs?/i, "Yrs").replace(/months?/i, "Months").replace(/days?/i, "Days");
        }
        return (
          <div>
            <span style={{ color: "#006cc7", fontWeight: 700, fontSize: "14px" }}>{searchQuery ? <HighlightedText text={fullName} highlight={searchQuery} /> : fullName}</span>
            {ageFormatted && <span style={{ color: "#64748B", fontSize: "13px", marginLeft: "8px", fontWeight: 500 }}>{ageFormatted}</span>}
          </div>
        );
      },
      width: '20%'
    },
    {
      title: 'Visit Type',
      key: 'visitType',
      render: (_, record) => (
        <span style={{ color: "#334155", fontWeight: 500, fontSize: "14px" }}>
          {record.is_first_visit === false ? "Follow Up" : "General Consultation"}
        </span>
      ),
      width: '15%'
    },
    {
      title: 'Contact number',
      key: 'contact',
      render: (_, record) => {
        const num = record.patient__contact;
        let formatted = "N/A";
        if (num) {
          const clean = num.replace(/\D/g, '');
          if (clean.length === 10) {
            formatted = `+91 ${clean}`;
          } else if (clean.length === 12 && clean.startsWith('91')) {
            formatted = `+91 ${clean.slice(2)}`;
          } else {
            formatted = num;
          }
        }
        return (
          <span style={{ color: "#334155", fontWeight: 500, fontSize: "14px" }}>
            {formatted}
          </span>
        );
      },
      width: '15%'
    },
    {
      title: 'ABHA ID',
      key: 'abhaId',
      render: (_, record) => (
        <span style={{ color: "#334155", fontWeight: 500, fontSize: "14px" }}>
          <DynamicAbhaTableText patientId={record.patient} initialAbha={record.patient__abha_number} />
        </span>
      ),
      width: '15%'
    },
    {
      title: 'ABHA Status',
      key: 'abhaStatus',
      render: (_, record) => <DynamicAbhaTableBadge patientId={record.patient} initialAbha={record.patient__abha_number} />,
      width: '15%'
    },
    {
      title: 'Payment Status',
      key: 'paymentStatus',
      render: (_, record) => {
        const isPaid = record.payment_status?.toLowerCase() === 'paid' || record.payment_status === 1 || record.payment_status === true;
        return (
          <div style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            padding: "6px 14px",
            borderRadius: "8px",
            backgroundColor: isPaid ? "#ECFDF5" : "#FEF2F2",
            border: isPaid ? "1px solid #A7F3D0" : "1px solid #FCA5A5",
            color: isPaid ? "#047857" : "#B91C1C",
            fontSize: "13px",
            fontWeight: 600,
            boxSizing: 'border-box'
          }}>
            {!isPaid && (
              <span style={{ display: 'inline-flex', alignItems: 'center' }}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <circle cx="12" cy="12" r="10"></circle>
                  <line x1="4.93" y1="4.93" x2="19.07" y2="19.07"></line>
                </svg>
              </span>
            )}
            {isPaid ? "Paid" : "Unpaid"}
            <span style={{ display: 'inline-flex', alignItems: 'center', fontSize: '11px' }}>
              {isPaid ? (
                "✓"
              ) : (
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="9 18 15 12 9 6"></polyline>
                </svg>
              )}
            </span>
          </div>
        );
      },
      width: '10%'
    }
  ];

  return (
    <div style={{ backgroundColor: "#f5f7fe", minHeight: "calc(100vh - 80px)", padding: "24px" }}>
      <style>{`
        /* Remove vertical header lines and style headers to match mock UI */
        .patients-table.ant-table-wrapper .ant-table-thead > tr > th {
          background-color: #F8FAFC !important;
          color: #475569 !important;
          font-weight: 600 !important;
          font-size: 13px !important;
          border-bottom: 1px solid #E2E8F0 !important;
          border-top: none !important;
          border-left: none !important;
          border-right: none !important;
          font-family: 'Inter', 'Roboto', sans-serif !important;
          padding: 12px 16px !important;
        }
        .patients-table.ant-table-wrapper .ant-table-thead > tr > th::before {
          display: none !important;
        }
        .patients-table.ant-table-wrapper .ant-table {
          background: #ffffff !important;
        }
        .patients-table.ant-table-wrapper .ant-table-container {
          border: none !important;
        }
        .patients-table.ant-table-wrapper .ant-table-tbody > tr > td {
          border-bottom: 1px solid #F1F5F9 !important;
          padding: 16px !important;
          background: #ffffff !important;
        }
        .patients-table.ant-table-wrapper .ant-table-tbody > tr:hover > td {
          background: #F8FAFC !important;
        }
        /* Custom scrollbar */
        .patients-table.ant-table-wrapper .ant-table-body {
          scrollbar-width: thin;
        }
      `}</style>

      {/* Top Header Card */}
      <div
        style={{
          backgroundColor: "#ffffff",
          borderRadius: "12px",
          padding: "16px 24px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
          marginBottom: "24px",
          flexWrap: "wrap",
          gap: "16px"
        }}
      >
        <div style={{ minWidth: "240px" }}>
          <div style={{ fontSize: "16px", fontWeight: 600, color: "#111827", marginBottom: "4px" }}>
            Dr. {doctorName}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap", fontSize: "12px", color: "#6B7280" }}>
            <span>{selectedDate.format("DD MMMM YYYY")}</span>
            <DatePicker
              value={selectedDate}
              onChange={(date) => {
                if (date) setSelectedDate(date);
              }}
              allowClear={false}
              size="small"
              style={{ width: "125px" }}
              format="DD/MM/YYYY"
            />
            <span>({selectedTab === "All" ? "All Patients" : selectedTab === "Delay" ? "Dealy" : selectedTab})</span>
          </div>
        </div>

        {/* Custom Pill Segmented Control */}
        <div style={{
          flex: 1,
          display: "flex",
          justifyContent: "center",
          minWidth: "320px"
        }}>
          <div style={{
            display: "inline-flex",
            backgroundColor: "#F1F5F9",
            padding: "4px",
            borderRadius: "100px",
          }}>
            <SegmentItem 
              label="All" 
              value="All" 
              count={(inQueue?.length || 0) + (recent?.length || 0) + (delay?.length || 0)} 
              isActive={selectedTab === "All"} 
              activeColor="#006CC7" 
              inactiveColor="#9CA3AF"
            />
            <SegmentItem 
              label="Queue" 
              value="Queue" 
              count={inQueue?.length} 
              isActive={selectedTab === "Queue"} 
              activeColor="#006CC7" 
              inactiveColor="#9CA3AF"
            />
            <SegmentItem 
              label="Review" 
              value="Review" 
              count={reviewPatientsCount} 
              isActive={selectedTab === "Review"} 
              activeColor="#D97706" 
              inactiveColor="#9CA3AF"
            />
            <SegmentItem
              label="Recent"
              value="Recent"
              count={recent?.length}
              isActive={selectedTab === "Recent"}
              activeColor="#006CC7"
              inactiveColor="#9CA3AF"
            />
            <SegmentItem
              label="Dealy"
              value="Delay"
              count={delay?.length}
              isActive={selectedTab === "Delay"}
              activeColor="#F97316"
              inactiveColor="#F97316"
            />
          </div>
        </div>
        <div style={{ display: "flex", gap: "10px", alignItems: "center", minWidth: "280px", flexWrap: "wrap", justifyContent: "flex-end" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <Input
              placeholder="Search patient (name, mobile, token, UHID)..."
              prefix={<SearchOutlined style={{ color: "#006CC7", fontSize: "16px" }} />}
              value={searchInput}
              onChange={(e) => {
                setSearchInput(e.target.value);
                setSearchQuery(e.target.value);
              }}
              onPressEnter={() => setSearchQuery(searchInput)}
              allowClear
              onClear={() => {
                setSearchInput("");
                setSearchQuery("");
              }}
              style={{
                width: "320px",
                borderRadius: "10px",
                border: "1.5px solid #006CC7",
                backgroundColor: "#FFFFFF",
                boxShadow: "0 2px 8px rgba(0, 108, 199, 0.12)",
                height: "40px",
                fontSize: "14px",
                transition: "all 0.2s ease"
              }}
            />
            {searchQuery && (
              <Button
                onClick={() => {
                  setSearchInput("");
                  setSearchQuery("");
                }}
                style={{
                  borderRadius: "10px",
                  height: "38px",
                  color: "#64748B",
                  borderColor: "#E2E8F0",
                  backgroundColor: "#ffffff"
                }}
              >
                Clear
              </Button>
            )}
          </div>
          
          <Dropdown menu={viewMenuProps} trigger={['click']}>
            <div style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              padding: "8px 16px",
              border: "1px solid #E2E8F0",
              borderRadius: "10px",
              cursor: "pointer",
              fontSize: "14px",
              fontWeight: 500,
              color: "#334155",
              backgroundColor: "#F8FAFC",
              height: "38px",
              boxSizing: "border-box"
            }}>
              <AppstoreOutlined style={{ fontSize: "16px" }} /> View <DownOutlined style={{ fontSize: "10px" }} />
            </div>
          </Dropdown>
        </div>
      </div>

      {/* Grid/Table Content */}
      <Spin spinning={queueLoading}>
        {searchQuery && (
          <div style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "8px 16px",
            background: "#EFF6FF",
            borderRadius: "8px",
            border: "1px solid #BFDBFE",
            marginBottom: "16px",
            fontSize: "13px",
            color: "#1E40AF"
          }}>
            <span>
              Found <strong>{getFilteredPatientList.length}</strong> patient{getFilteredPatientList.length === 1 ? "" : "s"} matching "<strong>{searchQuery}</strong>" in <strong>{selectedTab === "All" ? "All Patients" : selectedTab === "Delay" ? "Dealy" : selectedTab}</strong>
            </span>
            <Button
              type="link"
              size="small"
              onClick={() => {
                setSearchInput("");
                setSearchQuery("");
              }}
              style={{ color: "#1D4ED8", fontWeight: 600, padding: 0 }}
            >
              Reset Search
            </Button>
          </div>
        )}
        {getFilteredPatientList.length === 0 ? (
          <div style={{ textAlign: "center", padding: "60px 0", color: "#6B7280" }}>
            <div style={{ fontSize: "16px", fontWeight: 500, marginBottom: searchQuery ? "12px" : 0 }}>
              {searchQuery
                ? `No patients found matching "${searchQuery}" in ${selectedTab === "All" ? "All Patients" : selectedTab === "Delay" ? "Dealy" : selectedTab}.`
                : `No patients found${selectedTab === "All" ? "." : ` in ${selectedTab === "Delay" ? "Dealy" : selectedTab}.`}`}
            </div>
            {searchQuery && (
              <Button
                type="primary"
                onClick={() => {
                  setSearchInput("");
                  setSearchQuery("");
                }}
                style={{ borderRadius: "8px", backgroundColor: "#006CC7" }}
              >
                Clear Search
              </Button>
            )}
          </div>
        ) : (
          viewMode === "details" ? (
            <div style={{ backgroundColor: "#ffffff", borderRadius: "12px", padding: "16px", boxShadow: "0 1px 3px rgba(0,0,0,0.1)" }}>
              <Table
                className="patients-table"
                columns={tableColumns}
                dataSource={getFilteredPatientList}
                rowKey={(record, index) => record?.id || index}
                pagination={false}
                onRow={(record) => {
                  return {
                    onClick: () => handleSelectPatient(record), // click row
                    style: { cursor: 'pointer' }
                  };
                }}
              />
            </div>
          ) : selectedTab === "All" ? (
            <div style={{ display: "flex", flexDirection: "column", gap: "28px" }}>
              {/* Queue Section */}
              {getFilteredPatientList.filter(p => p._category === "Queue").length > 0 && (
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "8px" }}>
                    <div style={{ width: "8px", height: "8px", borderRadius: "50%", backgroundColor: "#006CC7" }} />
                    <span style={{ fontSize: "15px", fontWeight: 700, color: "#1E293B" }}>Queue Patients</span>
                    <span style={{ fontSize: "12px", fontWeight: 700, color: "#0284C7", backgroundColor: "#E0F2FE", padding: "2px 8px", borderRadius: "100px" }}>
                      {getFilteredPatientList.filter(p => p._category === "Queue").length}
                    </span>
                    <div style={{ flex: 1, height: "1px", backgroundColor: "#E2E8F0" }} />
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "20px" }}>
                    {getFilteredPatientList.filter(p => p._category === "Queue").map((patient, index) => (
                      <PatientCard key={patient.id || `q-${index}`} index={index} patient={patient} onClick={handleSelectPatient} searchQuery={searchQuery} />
                    ))}
                  </div>
                </div>
              )}

              {/* Recent Section */}
              {getFilteredPatientList.filter(p => p._category === "Recent").length > 0 && (
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "8px" }}>
                    <div style={{ width: "8px", height: "8px", borderRadius: "50%", backgroundColor: "#16A34A" }} />
                    <span style={{ fontSize: "15px", fontWeight: 700, color: "#1E293B" }}>Recent Patients</span>
                    <span style={{ fontSize: "12px", fontWeight: 700, color: "#15803D", backgroundColor: "#DCFCE7", padding: "2px 8px", borderRadius: "100px" }}>
                      {getFilteredPatientList.filter(p => p._category === "Recent").length}
                    </span>
                    <div style={{ flex: 1, height: "1px", backgroundColor: "#E2E8F0" }} />
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "20px" }}>
                    {getFilteredPatientList.filter(p => p._category === "Recent").map((patient, index) => (
                      <PatientCard key={patient.id || `r-${index}`} index={index} patient={patient} onClick={handleSelectPatient} searchQuery={searchQuery} />
                    ))}
                  </div>
                </div>
              )}

              {/* Dealy Section */}
              {getFilteredPatientList.filter(p => p._category === "Delay").length > 0 && (
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "8px" }}>
                    <div style={{ width: "8px", height: "8px", borderRadius: "50%", backgroundColor: "#EA580C" }} />
                    <span style={{ fontSize: "15px", fontWeight: 700, color: "#1E293B" }}>Dealy Patients</span>
                    <span style={{ fontSize: "12px", fontWeight: 700, color: "#C2410C", backgroundColor: "#FFEDD5", padding: "2px 8px", borderRadius: "100px" }}>
                      {getFilteredPatientList.filter(p => p._category === "Delay").length}
                    </span>
                    <div style={{ flex: 1, height: "1px", backgroundColor: "#E2E8F0" }} />
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "20px" }}>
                    {getFilteredPatientList.filter(p => p._category === "Delay").map((patient, index) => (
                      <PatientCard key={patient.id || `d-${index}`} index={index} patient={patient} onClick={handleSelectPatient} searchQuery={searchQuery} />
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
                gap: "20px"
              }}
            >
              {getFilteredPatientList.map((patient, index) => (
                <PatientCard key={patient.id || index} index={index} patient={patient} onClick={handleSelectPatient} searchQuery={searchQuery} />
              ))}
            </div>
          )
        )}
      </Spin>

      <Modal
        open={authModalVisible}
        onCancel={handleAuthCancel}
        footer={null}
        closable={true}
        closeIcon={<div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "24px", height: "24px", borderRadius: "50%", border: "1px solid #1890ff", color: "#1890ff" }}><CloseOutlined style={{ fontSize: "12px" }} /></div>}
        title={
          <div style={{ fontSize: "16px", fontWeight: "bold", color: "#1e293b", marginBottom: "20px" }}>
            Demographic Auth
          </div>
        }
        styles={{ body: { padding: "0 10px" } }}
        width={380}
      >
        <Form
          form={authForm}
          layout="vertical"
          onFinish={handleAuthSubmit}
          requiredMark={(label, { required }) => (
            <>
              {label} {required && <span style={{ color: "#dc2626" }}>*</span>}
            </>
          )}
        >
          <Form.Item
            label={<span style={{ fontWeight: 500 }}>ABHA Address</span>}
            name="abhaAddress"
            rules={[{ required: true, message: "Please enter ABHA Address" }]}
            style={{ marginBottom: "16px" }}
          >
            <Input placeholder="abc@abdm" style={{ borderRadius: "8px", padding: "8px 12px", border: "1px solid #e2e8f0", backgroundColor: "#f8fafc" }} />
          </Form.Item>

          <Form.Item
            label={<span style={{ fontWeight: 500 }}>Name</span>}
            name="name"
            rules={[{ required: true, message: "Please enter Name" }]}
            style={{ marginBottom: "16px" }}
          >
            <Input placeholder="Navin waghmare" style={{ borderRadius: "8px", padding: "8px 12px", border: "1px solid #e2e8f0", backgroundColor: "#f8fafc" }} />
          </Form.Item>

          <Form.Item
            label={<span style={{ fontWeight: 500 }}>Gender</span>}
            name="gender"
            rules={[{ required: true, message: "Please select Gender" }]}
            style={{ marginBottom: "16px" }}
          >
            <Select placeholder="Male" style={{ borderRadius: "8px", height: "40px" }} >
              <Select.Option value="Male">Male</Select.Option>
              <Select.Option value="Female">Female</Select.Option>
              <Select.Option value="Other">Other</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item
            label={<span style={{ fontWeight: 500 }}>Date of Birth</span>}
            name="dob"
            style={{ marginBottom: "32px" }}
          >
            <DatePicker
              format="DD/MM/YYYY"
              style={{ width: "100%", borderRadius: "8px", padding: "8px 12px", border: "1px solid #e2e8f0", backgroundColor: "#f8fafc" }}
              placeholder="22/05/2002"
            />
          </Form.Item>

          <div style={{ display: "flex", justifyContent: "center", gap: "12px", marginTop: "16px" }}>
            <Button
              onClick={handleAuthCancel}
              style={{
                borderRadius: "8px",
                padding: "0 24px",
                height: "40px",
                fontWeight: 600,
                color: "#1e293b",
                border: "1px solid #cbd5e1"
              }}
            >
              Cancel
            </Button>
            <Button
              type="primary"
              htmlType="submit"
              style={{
                borderRadius: "8px",
                padding: "0 24px",
                height: "40px",
                fontWeight: 600,
                backgroundColor: "#026ac4",
                border: "none"
              }}
            >
              Generate Token
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
};

export default PatientGrid;
