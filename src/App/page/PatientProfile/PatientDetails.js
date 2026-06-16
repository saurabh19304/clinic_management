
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
} from "antd";
import React, { useEffect, useState, useCallback } from "react";
import { useDynamicAbha } from "../../../hooks/useDynamicAbha";
import Highcharts from "highcharts";
import HighchartsReact from "highcharts-react-official";
import "./index.css";
import MyDesktop from "../../component/UtilComponents/MyDesktop";

import axios from "axios";
import PrescriptionHistory from "./PrescriptionHistory";
import dayjs from "dayjs";
import { now, format, isSame } from "../../utils/timeProvider";
import isPdfLink from "../../utils/checkPdf";
import TemplateDrawer from "../../component/TemplateDrawer";
import CreateConsentModal from "./CreateConsentModal";
import ConsentHistoryDrawer from "./ConsentHistoryDrawer";
import { useForm } from "antd/es/form/Form";
import AnatomyDrawer from "../../component/AnatomyDrawer";
import VitalModal from "../../component/VitalModal";
import SkeletonAvatar from "antd/es/skeleton/Avatar";
import SkeletonInput from "antd/es/skeleton/Input";
import PaymentModal from "../../component/PaymentModal";
import VitalTrendsTable from "./vitalTrendsTable";
import InvestigationsTable from "./investigationsTable";
import FileUploadModal from "./FileUploadModal";
import ReportReader from "../../component/ReportReader";
import EditPatientModal from "../../component/EditPatientModal";
import { mapPatientPrefix } from "../../utils/constants";
import { useData } from "../../../context/data-context";
import AbhaHealthRecordsPanel from "./AbhaHealthRecordsPanel";
import ABHALinkedLogo from "../../assest/abhalogos/abha_linked_logo.svg";

const calculateAge = (dob) => {
  if (!dob) return null;
  
  try {
    const birthDate = new Date(dob);
    const today = new Date();
    
    let years = today.getFullYear() - birthDate.getFullYear();
    let months = today.getMonth() - birthDate.getMonth();
    
    if (months < 0 || (months === 0 && today.getDate() < birthDate.getDate())) {
      years--;
      months += 12;
    }
    if (today.getDate() < birthDate.getDate()) {
      months--;
      if (months < 0) {
        years--;
        months += 12;
      }
    }
    
    return { years, months };
  } catch (error) {
    console.error("Error calculating age:", error);
    return null;
  }
};

const formatAgeDisplay = (age) => {
  if (!age || (age.years === undefined && age.months === undefined)) return "N/A";
  
  const parts = [];
  if (age.years > 0) parts.push(`${age.years} year${age.years > 1 ? 's' : ''}`);
  if (age.months > 0) parts.push(`${age.months} month${age.months > 1 ? 's' : ''}`);
  
  return parts.length > 0 ? parts.join(', ') : "0 months";
};


const AbhaCountPopoverContent = ({ patientId, vitals, abhaAddress, onAddMedicalRecords, onClose, onCreateConsent, onViewHistory }) => {
  const [prescriptionCount, setPrescriptionCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (patientId) {
      setLoading(true);
      axios.get('/apiV1/prescription/', { params: { patient: patientId } })
        .then(res => {
          if (Array.isArray(res.data)) {
            setPrescriptionCount(res.data.length);
          } else if (res.data?.count !== undefined) {
            setPrescriptionCount(res.data.count);
          } else if (res.data?.results) {
            setPrescriptionCount(res.data.results.length);
          }
        })
        .catch(err => console.error("Error fetching prescriptions:", err))
        .finally(() => setLoading(false));
    }
  }, [patientId]);

  return (
    <div style={{ width: "320px", padding: "4px", fontFamily: "Roboto, sans-serif" }}>
      {/* HEADER */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "20px" }}>
        <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
          <img src={ABHALinkedLogo} alt="ABHA Logo" style={{ width: "32px", height: "32px", flexShrink: 0 }} />
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: "15px", fontWeight: 500, color: "#475569", textTransform: "capitalize" }}>
              {`${vitals?.first_name || ''} ${vitals?.last_name || ''}`.trim().toLowerCase()} | {vitals?.gender?.[0]?.toUpperCase()} | {(() => {
                const ageObj = vitals?.dob ? calculateAge(vitals?.dob) : null;
                const formattedAge = ageObj && ageObj.years !== undefined ? `${ageObj.years}y` : (vitals?.age ? `${vitals.age}y` : 'N/A');
                return formattedAge;
              })()}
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
            <AppstoreOutlined style={{ color: "#64748B", fontSize: "18px" }} />
            <span style={{ color: "#475569", fontSize: "14px", fontWeight: 500 }}>Create Consent Form</span>
          </div>
          <RightOutlined style={{ color: "#64748B" }} />
        </div>


      </div>
    </div>
  );
};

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
  const [image, setImage] = useState();
  const [visible, setVisible] = useState(false);
  const [templateDrawer, setTemplateDrawer] = useState(false);
  const [templateModal, setTemplateModal] = useState(false);
  const [showPrescriptionHistory, setShowPrescriptionHistory] = useState(false);
  const [templateDetails, setTemplateDetails] = useState();
  const [templateLoading, setTemplateLoading] = useState(false);
  const [showAnatomyDrawer, setShowAnatomyDrawer] = useState(false);
  const [vitals, setVitals] = useState();
  const [vitalLoading, setVitalLoading] = useState(true);
  const [abhaPopoverVisible, setAbhaPopoverVisible] = useState(false);
  const [consentModalVisible, setConsentModalVisible] = useState(false);
  const [historyDrawerVisible, setHistoryDrawerVisible] = useState(false);
  const [activeTrendTab, setActiveTrendTab] = useState("vitals");
  const [consentSummary, setConsentSummary] = useState(0); // To drive the outer count button
  const [paymentModal, setPaymentModal] = useState(false);
  const [editPatientModal, setEditPatientModal] = useState(false);
  const [skipOption, setSkipOption] = useState({
    skip: false,
    skipCallback: null,
  });

  const [fileUploadModal, setFileUploadModal] = useState(false);
  const [shiftLoading, setShiftLoading] = useState(false);
  
  const [viewedFiles, setViewedFiles] = useState(new Set());
  const [loadingLastCase, setLoadingLastCase] = useState(false);
  
  const dataValue = useData();
  const storedData = dataValue?.dataState;
  const { settings } = storedData;

  const hasDraft = (details?.has_prescription_draft) || (details?.has_draft);

  const fetchVitals = useCallback(() => {
    setVitalLoading(true);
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
        if (
          res.data?.vital_updated_date &&
          isSame(dayjs(res.data?.vital_updated_date), "day")
        ) {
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
      .catch((error) => {
        message.error(error.response?.data?.message ?? "Something went wrong!");
      })
      .finally(() => {
        setVitalLoading(false);
      });
  }, [details?.patient]);

  useEffect(() => {
    fetchVitals();
    return () => {
      setVitals();
    };
  }, [details, fetchVitals]);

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

  function saveTemplate(value) {
    setTemplateLoading(true);
    const formData = {
      template_name: value?.title,
      doctor: templateDetails?.doctor,
      medicine: templateDetails?.prescription?.prescription?.map(
        (each) => each?.id
      ),
      symptoms: templateDetails?.prescription?.symptom_ids,
      diagnosis: templateDetails?.prescription?.diagnosis_ids,
      summary: templateDetails?.prescription?.summary?.toString(),
      lab_test: templateDetails?.prescription?.lab_test?.map(
        (each) => each?.id
      ),
      advice: templateDetails?.prescription?.advice?.toString(),
      instruction: templateDetails?.prescription?.instruction?.toString(),
      observation_str:
        templateDetails?.prescription?.observation?.length > 0
          ? [templateDetails?.prescription?.observation]
          : [],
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
        message.error(err?.response?.data?.message ?? "Something went wrong!");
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

  setLoadingLastCase(true);

  try {
    let lastPrescription = prescriptionHistory[0]?.prescription?.prescription || prescriptionHistory[0]?.prescription;
    
    if (!lastPrescription) {
      message.error('No prescription data found in last case');
      setLoadingLastCase(false);
      return;
    }

    console.log('Last prescription data:', lastPrescription);
    let medicineList = [];
    if (Array.isArray(lastPrescription?.prescription)) {
      medicineList = lastPrescription.prescription.map((each) => {
        const isTapering = each?.isTapering || each?.is_tapering;
        const taperingSteps = each?.taperingSteps || each?.taper_schedule;
        
        return {
          id: each?.id,
          product_name: each?.drug_name || each?.product_name,
          composition_name: each?.composition_name,
          drug_form: each?.type || each?.drug_form,
          additional: {
            Intake: each?.Intake,
            Intake_obj: each?.Intake_obj,
            frequency: each?.frequency,
            frequency_obj: each?.frequency_obj,
            durationNumber: each?.durationNumber,
            duration: each?.duration ?? "Days",
          },

          isTapering: isTapering || false,
          taperingSteps: isTapering && taperingSteps ? taperingSteps.map(step => ({
            frequency: step.frequency,
            frequency_obj: step.frequency_obj,
            Intake: step.Intake,
            Intake_obj: step.Intake_obj,
            durationNumber: step.durationNumber,
            duration: step.duration || "Days"
          })) : []
        };
      });
    } else if (Array.isArray(lastPrescription?.medicine_details)) {
      medicineList = lastPrescription.medicine_details.map((each) => {
        const isTapering = each?.isTapering || each?.is_tapering;
        const taperingSteps = each?.taperingSteps || each?.taper_schedule;
        
        return {
          id: each?.id,
          product_name: each?.drug_name || each?.product_name,
          composition_name: each?.composition_name,
          drug_form: each?.type || each?.drug_form,
          additional: {
            Intake: each?.Intake,
            Intake_obj: each?.Intake_obj,
            frequency: each?.frequency,
            frequency_obj: each?.frequency_obj,
            durationNumber: each?.durationNumber,
            duration: each?.duration ?? "Days",
          },

          isTapering: isTapering || false,
          taperingSteps: isTapering && taperingSteps ? taperingSteps.map(step => ({
            frequency: step.frequency,
            frequency_obj: step.frequency_obj,
            Intake: step.Intake,
            Intake_obj: step.Intake_obj,
            durationNumber: step.durationNumber,
            duration: step.duration || "Days"
          })) : []
        };
      });
    }

    let symptom_data = [];
    if (Array.isArray(lastPrescription?.symptoms_data)) {
      symptom_data = lastPrescription.symptoms_data.map(symptom => ({
        id: symptom?.id,
        symptoms: symptom?.symptoms || symptom?.symptomes || symptom?.label,
        formattedDisplay: formatSymptomDisplay(symptom?.symptoms || symptom?.symptomes || symptom?.label)
      }));
    } else if (Array.isArray(lastPrescription?.symptom_ids)) {
      for (let i = 0; i < lastPrescription.symptom_ids?.length; i++) {
        const symptomText = lastPrescription.symptoms?.[i] || 'Unknown Symptom';
        symptom_data.push({
          id: lastPrescription.symptom_ids[i],
          symptoms: symptomText,
          formattedDisplay: formatSymptomDisplay(symptomText)
        });
      }
    }

    let diagnosis_data = [];
    if (Array.isArray(lastPrescription?.diagnosis_data)) {
      diagnosis_data = lastPrescription.diagnosis_data;
    } else if (Array.isArray(lastPrescription?.diagnosis_ids)) {
      for (let i = 0; i < lastPrescription.diagnosis_ids?.length; i++) {
        diagnosis_data.push({
          id: lastPrescription.diagnosis_ids[i],
          symptoms: lastPrescription.diagnosis?.[i],
        });
      }
    }

    let lab_test_data = [];
    if (Array.isArray(lastPrescription?.lab_test_data)) {
      lab_test_data = lastPrescription.lab_test_data;
    } else if (Array.isArray(lastPrescription?.lab_test)) {
      lab_test_data = lastPrescription.lab_test.map((each) => {
        return {
          id: each?.id,
          name: each?.name,
          synonyms: each?.synonyms,
        };
      });
    }

    let findings_data = [];
    let observations_data = [];
    if (Array.isArray(lastPrescription?.findings)) {
      findings_data = lastPrescription.findings;
    } else if (Array.isArray(lastPrescription?.observation_str)) {
      findings_data = lastPrescription.observation_str.flat().filter(Boolean);
    } else if (lastPrescription?.observation) {
      findings_data = Array.isArray(lastPrescription.observation) 
        ? lastPrescription.observation 
        : [lastPrescription.observation];
    }
    if (Array.isArray(lastPrescription?.observations)) {
      observations_data = lastPrescription.observations;
    }

    let summary_data = '';
    if (lastPrescription?.summary) {
      summary_data = Array.isArray(lastPrescription.summary) 
        ? lastPrescription.summary.join(",") 
        : lastPrescription.summary;
    }

    let advice_data = '';
    let instruction_data = '';
    
    if (lastPrescription?.advice) {
      advice_data = Array.isArray(lastPrescription.advice) 
        ? lastPrescription.advice.join(",") 
        : lastPrescription.advice;
    }
    
    if (lastPrescription?.instruction) {
      instruction_data = Array.isArray(lastPrescription.instruction) 
        ? lastPrescription.instruction.join(",") 
        : lastPrescription.instruction;
    }

    let investigations_data = [];
    if (Array.isArray(lastPrescription?.investigations)) {
      investigations_data = lastPrescription.investigations;
    }

    const template = {
      id: 'last-case-' + Date.now(), // Unique ID for last case
      medicine_data: medicineList,
      symptoms_data: symptom_data,
      lab_test_data: lab_test_data,
      diagnosis_data: diagnosis_data,
      findings_data: findings_data, // Use findings instead of observation_str
      observations_data: observations_data, // Separate observations
      summary: summary_data,
      advice: advice_data,
      instruction: instruction_data,
      symptom_severity_data: lastPrescription?.symptom_severity_data || {},
      investigations_data: investigations_data,
      vital_sign: lastPrescription?.vital_sign || {},
      followup_note: lastPrescription?.followup_note || '',
      medicinalNote: lastPrescription?.medicinalNote || '',
    };

    console.log('Processed template for last case:', template);
    message.success('Last case data loaded successfully!');
    
    handleSelectTemplate(template);
    
  } catch (error) {
    console.error('Error loading last case:', error);
    message.error('Failed to load last case data. Please check console for details.');
  } finally {
    setLoadingLastCase(false);
  }
}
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
        .finally(() => {});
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
        .finally(() => {});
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
  const [form] = useForm();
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
          } else handleNewCase();
        },
      });
      return notification.error({
        message: "Please pay to proceed!",
      });
    } else {
      if (settings?.prescription_type === "analog") {
        handleCanvas({
          analogImage: settings?.analogImage,
          analogDetails: settings?.analogDetails,
        });
      } else handleNewCase();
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
      {/* HEADER SECTION */}
      <div className="th-br-8 py-3 px-4 mb-4"
        style={{ 
          width: "100%", 
          backgroundColor: "#fff", 
          borderRadius: "12px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          boxShadow: "0 2px 8px rgba(0,0,0,0.05)"
        }}
      >
        <div className="d-flex align-items-center">
          <Button
            shape="circle"
            icon={<LeftOutlined style={{ color: "#0ea5e9" }} />}
            style={{ 
              marginRight: "20px", 
              border: "1px solid #0ea5e9",
              display: "flex",
              justifyContent: "center",
              alignItems: "center"
            }}
            onClick={() => {
              window.history.back();
            }}
          />
          <Space size={16}>
            {vitals?.avatar ? (
              <Avatar size={50} src={vitals?.avatar} />
            ) : (
              <Avatar size={50} className="text-capitalize" style={{ backgroundColor: "#3b82f6", fontWeight: "bold" }}>
                {[
                  vitals?.first_name?.substring(0, 1) ?? "",
                  vitals?.last_name?.substring(0, 1) ?? "",
                ]?.join("")}
              </Avatar>
            )}
            <div>
              <h5 className="m-0 text-capitalize d-flex align-items-center" style={{ color: "#0f172a", fontWeight: "700", fontSize: "18px" }}>
                {[
                  vitals?.prefix
                    ? mapPatientPrefix[vitals?.prefix?.toString()]
                    : "",
                  vitals?.first_name ?? "",
                  vitals?.last_name ?? "",
                ]?.join(" ")}
                <EditOutlined
                  className="ml-2 th-pointer"
                  style={{ color: "#f59e0b", fontSize: "16px" }}
                  onClick={() => setEditPatientModal(true)}
                />
              </h5>
              <div className="d-flex align-items-center" style={{ gap: "12px", color: "#64748b", fontSize: "14px", marginTop: "4px" }}>
                <span>
                  {vitals?.gender} | {(() => {
                    const age = vitals?.dob ? calculateAge(vitals?.dob) : null;
                    if (age && age.years !== undefined && age.months !== undefined) {
                      return formatAgeDisplay(age);
                    }
                    return vitals?.age ? `${vitals?.age} yrs` : 'N/A';
                  })()}
                </span>
                <span>
                  abha address: {dynamicAbha || "not linked"}
                </span>
              </div>
            </div>
          </Space>
        </div>
        <div className="d-flex align-items-center">
          <Space className="mr-4" size={12}>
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
                    onClose={() => setAbhaPopoverVisible(false)}
                    onCreateConsent={() => setConsentModalVisible(true)}
                    onViewHistory={() => {}}
                  />
                }
                title={null}
                trigger="click"
                open={abhaPopoverVisible}
                onOpenChange={setAbhaPopoverVisible}
                placement="bottomRight"
                overlayStyle={{ borderRadius: "16px" }}
                overlayInnerStyle={{ borderRadius: "16px", padding: "16px" }}
              >
                <div
                  style={{ display: "flex", alignItems: "center", gap: "10px", height: "30px", background: "linear-gradient(90deg, #9DF2C7 0%, #FDF4A6 100%)", borderRadius: "8px", padding: "4px 12px", boxSizing: "border-box", cursor: "pointer" }}
                  onClick={() => setAbhaPopoverVisible(true)}
                >
                  <img src={ABHALinkedLogo} alt="ABHA Linked Logo" style={{ width: "20px", height: "20px", flexShrink: 0 }} />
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
                <img src={ABHALinkedLogo} alt="ABHA Logo" style={{ width: "20px", height: "20px", flexShrink: 0 }} />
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
          </Space>
          <Button 
            icon={<AppstoreOutlined />} 
            style={{ 
              borderRadius: "8px", 
              backgroundColor: "#f1f5f9", 
              border: "1px solid #cbd5e1",
              color: "#475569",
              fontWeight: "600"
            }}
          >
            Adjust View
          </Button>
        </div>
      </div>

      {/* MAIN 3-COLUMN GRID */}
      <div className="row m-0" style={{ gap: "20px", flexWrap: "nowrap" }}>
        
        {/* COLUMN 1 */}
        <div className="d-flex flex-column" style={{ flex: 1, minWidth: "300px" }}>
          {hasDraft ? (
            <Button 
              block 
              size="large"
              style={{ height: "48px", borderRadius: "8px", fontWeight: "600", fontSize: "16px", color: "#52c41a", borderColor: "#52c41a", marginBottom: "12px" }}
              onClick={handleCaseStudyAction}
            >
              Open Draft
            </Button>
          ) : (
            <Button 
              type="primary" 
              block 
              size="large"
              style={{ height: "48px", borderRadius: "8px", fontWeight: "600", fontSize: "16px", backgroundColor: "#0ea5e9", borderColor: "#0ea5e9", marginBottom: "12px" }}
              onClick={handleCaseStudyAction}
            >
              New case study
            </Button>
          )}
          
          {prescriptionHistory?.length > 0 && (
            <Button 
              block 
              size="large"
              style={{ height: "48px", borderRadius: "8px", fontWeight: "600", fontSize: "16px", color: "#1677ff", borderColor: "#1677ff", marginBottom: "12px" }}
              onClick={handleRepeatLastCase}
              loading={loadingLastCase}
            >
              Last Case Follow-up / Repeat
            </Button>
          )}
          <Button 
            block 
            size="large"
            style={{ height: "48px", borderRadius: "8px", fontWeight: "600", fontSize: "16px", color: "#0ea5e9", borderColor: "#0ea5e9", marginBottom: "20px" }}
          >
            Vaccination Chart
          </Button>
          
          {/* CHECK LAST RECORD WIDGET */}
          <div style={{ backgroundColor: "#fff", borderRadius: "12px", padding: "16px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)", flex: 1, display: "flex", flexDirection: "column" }}>
            <h6 style={{ color: "#334155", fontWeight: "700", marginBottom: "16px" }}>Check last record<br/><span style={{fontSize:"12px", color:"#94a3b8", fontWeight:"400"}}>{prescriptionHistory?.length > 0 ? dayjs(prescriptionHistory[0]?.created_at).format("DD/M/YYYY") : ""}</span></h6>
            
            {prescriptionHistory?.length > 0 ? (
              <div 
                style={{ 
                  width: "100%", 
                  flex: 1,
                  borderRadius: "8px",
                  border: "1px solid #e2e8f0",
                  overflow: "hidden",
                  cursor: "pointer",
                  position: "relative",
                  boxShadow: "0 4px 6px rgba(0,0,0,0.05)"
                }}
                onClick={() => setShowPrescriptionHistory(true)}
              >
                <div style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, display: "flex", flexDirection: "column" }}>
                  {/* Prescription Header Mock */}
                  <div style={{ borderBottom: "2px solid #0ea5e9", padding: "12px" }}>
                    <div style={{ fontWeight: "700", fontSize: "14px", color: "#0f172a" }}>Dr. {prescriptionHistory[0]?.prescription?.doctor_name || "ABC"}</div>
                    <div style={{ fontSize: "11px", color: "#64748b" }}>REG NO : {prescriptionHistory[0]?.prescription?.doctor_reg_no || "ABC123"}</div>
                  </div>
                  <div style={{ padding: "12px", flex: 1, backgroundColor: "#f8fafc", fontSize: "11px" }}>
                    <table style={{ width: "100%" }}>
                      <tbody>
                        <tr><td style={{ width: "70px", color: "#64748b" }}>Reg No.</td><td>: {prescriptionHistory[0]?.appointment_number || "WELL1950420-2"}</td></tr>
                        <tr><td style={{ color: "#64748b" }}>Name</td><td style={{ fontWeight: "700" }}>: {[vitals?.first_name, vitals?.last_name].join(" ")}</td></tr>
                        <tr><td style={{ color: "#64748b" }}>Age / Gender</td><td>: {vitals?.age} / {vitals?.gender?.toUpperCase()}</td></tr>
                      </tbody>
                    </table>
                    <div style={{ marginTop: "8px", borderTop: "1px solid #e2e8f0", paddingTop: "8px" }}>
                      <span style={{ fontWeight: "700" }}>VITALS :</span> Weight Unit : Kg
                    </div>
                  </div>
                </div>
                {loadingLastCase && (
                  <div style={{ position: "absolute", inset: 0, backgroundColor: "rgba(255,255,255,0.7)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <LoadingOutlined style={{ fontSize: 24, color: "#0ea5e9" }} />
                  </div>
                )}
              </div>
            ) : (
              <div style={{ width: "100%", flex: 1, backgroundColor: "#f8fafc", border: "1px dashed #cbd5e1", borderRadius: "8px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: "#64748b" }}>
                <span>No previous records</span>
              </div>
            )}
          </div>
        </div>

        {/* COLUMN 2 */}
        <div className="d-flex flex-column" style={{ flex: 1.5, minWidth: "400px" }}>
          <div style={{ backgroundColor: "#fff", borderRadius: "12px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)", overflow: "hidden", marginBottom: "20px" }}>
            <AbhaHealthRecordsPanel
              patientId={details?.patient}
              patientDetails={{
                ...details,
                ...vitals,
              }}
            />
          </div>
          
          {/* CARE CONTEXT WIDGET */}
          <div style={{ backgroundColor: "#fff", borderRadius: "12px", padding: "16px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)", flex: 1 }}>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h6 style={{ color: "#334155", fontWeight: "700", margin: 0 }}>CARE CONTEXT (VISITS)</h6>
              <div style={{ color: "#0ea5e9", fontSize: "14px", fontWeight: "600", cursor: "pointer" }}>View <RightOutlined style={{ fontSize: "10px" }} /></div>
            </div>
            {prescriptionHistory?.length > 0 ? (
              <div className="d-flex align-items-center justify-content-between p-3" style={{ border: "1px solid #e2e8f0", borderRadius: "8px", backgroundColor: "#f8fafc" }}>
                <div>
                  <div style={{ color: "#64748b", fontSize: "12px", fontWeight: "600", marginBottom: "4px" }}>
                    OPD Visit - {dayjs(prescriptionHistory[0]?.created_at).format("DD MMM YYYY")}
                  </div>
                  <div style={{ color: "#0f172a", fontSize: "14px", fontWeight: "600" }}>
                    {prescriptionHistory[0]?.prescription?.diagnosis?.length > 0 ? prescriptionHistory[0].prescription.diagnosis.join(", ") : "General Consultation"}
                  </div>
                </div>
                {dynamicAbha && (
                  <div style={{ backgroundColor: "#e0f2fe", color: "#0369a1", padding: "4px 12px", borderRadius: "20px", fontSize: "12px", fontWeight: "600" }}>
                    Linked
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center p-3" style={{ color: "#94a3b8" }}>No visits recorded yet</div>
            )}
          </div>
        </div>

        {/* COLUMN 3 */}
        <div className="d-flex flex-column" style={{ flex: 1.5, minWidth: "400px" }}>
          <div style={{ backgroundColor: "#fff", borderRadius: "12px", padding: "16px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)", height: "100%" }}>
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h6 style={{ color: "#334155", fontWeight: "700", margin: 0 }}>EHR Document</h6>
              <div className="d-flex align-items-center" style={{ gap: "12px" }}>
                <span style={{ color: "#64748b", fontSize: "14px", fontWeight: "600", cursor: "pointer" }}><ScanOutlined className="mr-1" /> Scan Document</span>
                <span style={{ color: "#0ea5e9", fontSize: "14px", fontWeight: "600", cursor: "pointer" }} onClick={() => setFileUploadModal(true)}><UploadOutlined className="mr-1" /> Upload Files</span>
              </div>
            </div>
            
            <div className="d-flex mb-3" style={{ gap: "20px", borderBottom: "1px solid #e2e8f0", paddingBottom: "8px" }}>
              <span style={{ color: "#0ea5e9", fontWeight: "600", fontSize: "14px", borderBottom: "2px solid #0ea5e9", paddingBottom: "8px", marginBottom: "-9px", cursor: "pointer" }}>Upload Files</span>
              <span style={{ color: "#94a3b8", fontWeight: "600", fontSize: "14px", cursor: "pointer" }}>Generated Text</span>
            </div>

            {/* Drag and Drop Area */}
            <div 
              className="d-flex flex-column align-items-center justify-content-center"
              style={{ 
                height: "120px", 
                backgroundColor: "#f8fafc", 
                border: "2px dashed #cbd5e1", 
                borderRadius: "8px",
                marginBottom: "20px",
                cursor: "pointer"
              }}
              onClick={() => setFileUploadModal(true)}
            >
              <UploadOutlined style={{ fontSize: "24px", color: "#94a3b8", marginBottom: "8px" }} />
              <div style={{ color: "#64748b", fontSize: "14px" }}>Drop files here or click to upload</div>
            </div>

            <h6 style={{ color: "#64748b", fontSize: "12px", fontWeight: "700", marginBottom: "12px", textTransform: "uppercase" }}>Last 3 Records</h6>
            
            <div className="d-flex flex-column" style={{ gap: "12px" }}>
              {[...(fileHistory || []), ...(extraFileList || [])]?.slice(0, 3).map((each, index) => {
                const getFileName = () => {
                  if (each.file_name) return each.file_name;
                  if (each.file && each.file.file_name) return each.file.file_name;
                  const fileUrl = each.file_url || (each.file && each.file.file_url) || (typeof each.file === 'string' ? each.file : null);
                  if (fileUrl && typeof fileUrl === 'string') {
                    const urlParts = fileUrl.split('/');
                    const fileName = urlParts[urlParts.length - 1];
                    return fileName || 'Document';
                  }
                  return 'Document';
                };
                
                const isPdf = getFileName().toLowerCase().endsWith('.pdf');
                
                return (
                  <div key={index} className="d-flex align-items-center justify-content-between p-3" style={{ border: "1px solid #e2e8f0", borderRadius: "8px" }}>
                    <div className="d-flex align-items-center">
                      <div style={{ width: "40px", height: "40px", borderRadius: "8px", backgroundColor: isPdf ? "#fee2e2" : "#e0f2fe", color: isPdf ? "#ef4444" : "#0ea5e9", display: "flex", alignItems: "center", justifyContent: "center", marginRight: "12px", fontSize: "18px" }}>
                        {isPdf ? <FilePdfOutlined /> : <i className="fas fa-image"></i>}
                      </div>
                      <div>
                        <div style={{ color: "#0f172a", fontSize: "14px", fontWeight: "600", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: "160px" }}>{getFileName()}</div>
                        <div style={{ color: "#94a3b8", fontSize: "12px" }}>{each.date || dayjs().format("DD/MM/YYYY")} • {isPdf ? 'Lab Report' : 'RX'}</div>
                      </div>
                    </div>
                    <Button 
                      size="small"
                      onClick={() => {
                        const url = each.file_url || (each.file && each.file.file_url) || (typeof each.file === 'string' ? each.file : null) || (each.file && each.file.url);
                        if(url) window.open(url, "_blank");
                      }}
                      style={{ color: "#0ea5e9", fontWeight: "600", borderColor: "#bae6fd", backgroundColor: "#f0f9ff", fontSize: "11px" }}
                    >
                      EXPORT
                    </Button>
                  </div>
                );
              })}
              {([...(fileHistory || []), ...(extraFileList || [])]?.length === 0) && (
                 <div className="text-center" style={{ color: "#94a3b8", padding: "10px" }}>No files uploaded</div>
              )}
            </div>
</div>
        </div>
      </div>

      {/* PATIENT HEALTH TRENDS CHART SECTION */}
      <div className="mt-4" style={{ backgroundColor: "#fff", borderRadius: "12px", padding: "20px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)", margin: "0 2px 20px 2px" }}>
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h6 style={{ color: "#334155", fontWeight: "700", margin: 0 }}>Patient Health Trends</h6>
          <div className="d-flex align-items-center" style={{ gap: "12px" }}>
            <div style={{ color: "#0ea5e9", fontSize: "14px", fontWeight: "600", cursor: "pointer", display: "flex", alignItems: "center" }}>
              <EyeOutlined className="mr-1" /> View more
            </div>
            <Button shape="circle" icon={<PlusOutlined />} style={{ color: "#0ea5e9", borderColor: "#bae6fd" }} />
          </div>
        </div>
        
        <div className="d-flex align-items-center justify-content-between mb-4">
          <div className="d-flex" style={{ padding: "4px" }}>
            <div 
              onClick={() => setActiveTrendTab("vitals")}
              style={{ 
                padding: "6px 16px", borderRadius: "20px", fontSize: "13px", fontWeight: "600", cursor: "pointer", marginRight: "8px",
                backgroundColor: activeTrendTab === "vitals" ? "#0ea5e9" : "transparent",
                color: activeTrendTab === "vitals" ? "#fff" : "#64748b",
                border: activeTrendTab === "vitals" ? "1px solid #0ea5e9" : "1px solid #e2e8f0"
              }}
            >
              Vitals (BP & Pulse)
            </div>
            <div 
              onClick={() => setActiveTrendTab("cbc")}
              style={{ 
                padding: "6px 16px", borderRadius: "20px", fontSize: "13px", fontWeight: "600", cursor: "pointer", marginRight: "8px",
                backgroundColor: activeTrendTab === "cbc" ? "#0b5cba" : "transparent",
                color: activeTrendTab === "cbc" ? "#fff" : "#64748b",
                border: activeTrendTab === "cbc" ? "1px solid #0b5cba" : "1px solid #e2e8f0"
              }}
            >
              Investigations (CBC)
            </div>
            <div 
              onClick={() => setActiveTrendTab("sugar")}
              style={{ 
                padding: "6px 16px", borderRadius: "20px", fontSize: "13px", fontWeight: "600", cursor: "pointer",
                backgroundColor: activeTrendTab === "sugar" ? "#0b5cba" : "transparent",
                color: activeTrendTab === "sugar" ? "#fff" : "#64748b",
                border: activeTrendTab === "sugar" ? "1px solid #0b5cba" : "1px solid #e2e8f0"
              }}
            >
              Blood Sugar
            </div>
          </div>
          
          <div style={{ display: "flex", gap: "16px" }}>
            {activeTrendTab === "vitals" && (
              <>
                <div className="d-flex align-items-center"><div style={{ width: "10px", height: "10px", borderRadius: "50%", backgroundColor: "#3b82f6", marginRight: "6px" }}></div><span style={{ fontSize: "12px", color: "#64748b" }}>Systolic</span></div>
                <div className="d-flex align-items-center"><div style={{ width: "10px", height: "10px", borderRadius: "50%", backgroundColor: "#06b6d4", marginRight: "6px" }}></div><span style={{ fontSize: "12px", color: "#64748b" }}>Diastolic</span></div>
                <div className="d-flex align-items-center"><div style={{ width: "10px", height: "10px", borderRadius: "50%", backgroundColor: "#fca5a5", marginRight: "6px" }}></div><span style={{ fontSize: "12px", color: "#64748b" }}>Pulse</span></div>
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
                <div className="d-flex align-items-center"><div style={{ width: "10px", height: "10px", borderRadius: "50%", backgroundColor: "#10b981", marginRight: "6px" }}></div><span style={{ fontSize: "12px", color: "#64748b" }}>Fasting</span></div>
                <div className="d-flex align-items-center"><div style={{ width: "10px", height: "10px", borderRadius: "50%", backgroundColor: "transparent", border: "2px dashed #10b981", marginRight: "6px" }}></div><span style={{ fontSize: "12px", color: "#64748b" }}>Postprandial</span></div>
              </>
            )}
          </div>
        </div>
        
        <div style={{ width: "100%", height: "250px" }}>
          {(() => {
            const chartData = (prescriptionHistory || []).slice(0, 10).reverse();
            if (chartData.length === 0) return <div className="w-100 h-100 d-flex align-items-center justify-content-center text-muted">No data available to trend</div>;

            const categories = chartData.map(record => dayjs(record.created_at || record.date).format("DD MMM"));
            let series = [];
            let yAxisMax = 140;

            if (activeTrendTab === "vitals") {
              const sysData = chartData.map(record => parseFloat(record?.prescription?.vital_sign?.high_bp || 0));
              const diaData = chartData.map(record => parseFloat(record?.prescription?.vital_sign?.low_bp || 0));
              const pulseData = chartData.map(record => parseFloat(record?.prescription?.vital_sign?.pulse || 0));
              yAxisMax = 140;
              series = [
                { name: 'Systolic', data: sysData, color: '#3b82f6', lineWidth: 2, marker: { fillColor: '#3b82f6', lineWidth: 2, lineColor: '#fff' } },
                { name: 'Diastolic', data: diaData, color: '#06b6d4', lineWidth: 2, marker: { fillColor: '#06b6d4', lineWidth: 2, lineColor: '#fff' } },
                { name: 'Pulse', data: pulseData, color: '#fca5a5', lineWidth: 2, dashStyle: 'ShortDash', marker: { fillColor: '#fca5a5', lineWidth: 2, lineColor: '#fff' } }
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
              yAxisMax = 200; // Sugar can be higher
              series = [
                { 
                  name: 'Fasting', 
                  data: fastingData, 
                  color: '#10b981', 
                  type: 'areaspline',
                  fillColor: {
                    linearGradient: { x1: 0, y1: 0, x2: 0, y2: 1 },
                    stops: [
                        [0, 'rgba(16, 185, 129, 0.3)'],
                        [1, 'rgba(16, 185, 129, 0)']
                    ]
                  },
                  lineWidth: 2, 
                  marker: { fillColor: '#10b981', lineWidth: 2, lineColor: '#fff' } 
                },
                { 
                  name: 'Postprandial', 
                  data: ppData, 
                  color: '#10b981', 
                  lineWidth: 2, 
                  dashStyle: 'ShortDash', 
                  marker: { fillColor: '#10b981', lineWidth: 2, lineColor: '#fff' } 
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
              {templateDetails?.prescription?.diagnosis?.toString()}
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
          onClose={() => setFileUploadModal(false)}
          handleSubmit={handleSubmitFiles}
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
      {consentModalVisible && (
        <CreateConsentModal
          open={consentModalVisible}
          onClose={() => setConsentModalVisible(false)}
          patientId={details?.patient}
          patientName={[
            vitals?.first_name ?? "",
            vitals?.middle_name ?? "",
            vitals?.last_name ?? ""
          ].join(" ").replace(/\s+/g, " ").trim()}
          onSuccess={() => {
            fetchExtraFiles();
            setConsentModalVisible(false);
          }}
        />
      )}
      {historyDrawerVisible && (
        <ConsentHistoryDrawer
          open={historyDrawerVisible}
          onClose={() => setHistoryDrawerVisible(false)}
          patientId={details?.patient}
        />
      )}

      <Modal
        open={showPrescriptionHistory}
        onCancel={() => setShowPrescriptionHistory(false)}
        footer={null}
        width={900}
        closable={false}
        bodyStyle={{ padding: 0, borderRadius: "12px", overflow: "hidden" }}
        destroyOnClose
      >
        <PrescriptionHistory
          history={prescriptionHistory}
          patient={details}
          setTemplateModal={setTemplateModal}
          setTemplateDetails={setTemplateDetails}
          onClose={() => setShowPrescriptionHistory(false)}
        />
      </Modal>
    </div>
  );
}

export default PatientDetails;
