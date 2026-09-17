import {
  CloseCircleFilled,
  CloseOutlined,
  HeartOutlined,
  DeleteOutlined,
  MinusOutlined,

  EditOutlined,
  FilePdfOutlined,
  HistoryOutlined,
  InfoCircleOutlined,
  LinkOutlined,

  PlusOutlined,
  RightOutlined,
  SearchOutlined,
  SendOutlined,
  PhoneOutlined,
  MailOutlined,
  SettingOutlined,
  HolderOutlined,
  UserOutlined,
  CopyOutlined,
  FileTextOutlined,
  DownOutlined,
  CaretDownOutlined,
  CalendarOutlined,
  MedicineBoxOutlined,
  BulbOutlined,
  EyeOutlined,
  DashboardOutlined,
  ExperimentOutlined,
  MessageOutlined,
  SafetyCertificateOutlined,
  QuestionCircleOutlined,
  CheckOutlined,
  CheckCircleFilled,
  PrinterOutlined,
  SaveOutlined,
  WhatsAppOutlined,
  LikeOutlined,
  DislikeOutlined,
  ArrowUpOutlined,
  PlusCircleOutlined,
} from "@ant-design/icons";

import {
  Input,
  Button,
  Select,
  Switch,
  Tag,
  AutoComplete,
  message,
  InputNumber,
  Form,
  Modal,
  Table,
  Space,
  Collapse,
  Empty,
  Drawer,
  Tooltip,
  Spin,
  Skeleton,
  DatePicker,
  Popconfirm,
  Avatar,
  Typography,
  Dropdown,
} from "antd";

import axios from "axios";
import "./components/Medicines.css";
import "./components/Accordion/VitalSigns/VitalSignsAccordion.css";
import React, { useEffect, useState, useRef, useCallback, useMemo, Fragment } from "react";
import dayjs from "dayjs";
import { EMRFeedbackLogger } from "../../services/emrFeedbackService";
import { add, format } from "../../utils/timeProvider";
import { cleanMedicalHistoryLabel } from "../../utils/cleanMedicalHistory";
import { formatMedicalHistoryItemLabel } from "../../components/EMR/MedicalHistory/medicalHistoryFormatters";
import { useData } from "../../../context/data-context";
import PrescriptionPreview from "./PrescriptionPreview/index";

import AccordionTriangleArrow from "../../assest/images/dashboard/accordion_triangle_arrow.svg";
import ABHALogo from "../../assest/abhalogos/abha_logo.svg";
import AbhaLinkedBadge from "./components/AbhaLinkedBadge";
import SummaryFooterLogo from "../../assest/images/prescription/summary-footer-logo.svg";
import { useLocation, useNavigate } from "react-router-dom";
import moment from "moment";
import { validateSection as validateSectionModule, validateAllSections } from "./validateSection";
import TextArea from "antd/es/input/TextArea";
import MedicineMetrics from "./MedicineMetrics";
import HighlightedText from "./components/HighlightedText";
import MyDesktop from "../../component/UtilComponents/MyDesktop";
import getRandomColor from "../../component/UtilComponents/getRandomColor";
import _ from "lodash";
import AnatomyDrawer from "../../component/AnatomyDrawer";
import "./index.css";
import "../Dashboard/index.css";
import PrescriptionViewStep from "./PrescriptionViewStep";
import TemplateDrawer from "../../component/TemplateDrawer";
import printPrescription from "../../utils/printPrescription";
import getPrescriptionBody from "./getPrescriptionBody";
import LimitExceedModal from "./LimitExceedModal";
import PaymentModal from "../../component/PaymentModal";
import PostPrescriptionGenerationModal from "./PostPrescriptionGenerationModal";
import { getAllTranslated } from "../../utils/getTranslations";
import SymptomSeverityModal from "./SymptomSeverityModal/index";
import { mapPatientPrefix, getFollowUpDisplayText } from "../../utils/constants";
import calculateAge from "../../utils/calculateAge";
import { isVitalCalculatorEnabled, isVitalFieldVisible } from "../../utils/vitalCalculatorVisibility";
import { calculateBMI } from "../../utils/calculateBMI";
import { calculateBSA } from "../../utils/calculateBSA";
import { calculateQuicki } from "../../utils/calculateQuicki";
import { calculateChildPugh } from "../../utils/calculateChildPugh";
import { calculateEDO } from "../../utils/calculateEDO";
import { calculateWaistHipRatio } from "../../utils/calculateWaistHipRatio";
import { calculateEGFR } from "../../utils/calculateEGFR";
import { calculateMeld } from "../../utils/calculateMeld";
import SectionHeader from "./components/SectionHeader";
import EMRGroupDropdown from "./components/Accordion/GroupDropdown/EMRGroupDropdown";
import AIAnimationButton from "../../components/EMR/Summary/components/AIAnimationButton";
import EMRSuggestionChips from "./components/Accordion/EMRSuggestionChips";
import EMRCrossRecommendChips from "./components/Accordion/EMRCrossRecommendChips";
import {
  fetchMedicineGroups as fetchMedicineGroupsApi,
  createMedicineGroup as createMedicineGroupApi,
  deleteMedicineGroup as deleteMedicineGroupApi,
  getMedicineTypes as getMedicineTypesApi,
  getDurationConfig as getDurationConfigApi,
  getMedicineInstructions as getMedicineInstructionsApi,
  getMedicineColumnConfig as getMedicineColumnConfigApi,
  saveMedicineColumnConfig as saveMedicineColumnConfigApi,
  searchMedicines as searchMedicinesApi,
  saveMedicineNote as saveMedicineNoteApi,
  searchMedicineNotes as searchMedicineNotesApi,
} from "../../components/EMR/Medicines/api";
import VisitHistoryModal from "./components/VisitHistoryModal";
import WhatsAppShareModal from "./components/WhatsAppShareModal";
import MedicineTableHeader from "./components/MedicineTableHeader";
import FollowUpNoteSelect from "./components/FollowUpNoteSelect";
import { trackDoctorFollowupNoteUsage } from "../../services/followupNotesService";
import { fetchInvestigationsIntelligentSearch as fetchInvestigationsIntelligentSearchApi } from "../../components/EMR/Investigation/api";
import { getPrescriptionDraft, createPrescriptionDraft, updatePrescriptionDraft } from "../../services/prescriptionDraft";
import {
  getMostUsedComplaints,
  getComplaintsByCategory,
  logComplaintUsage,
  createComplaintGroup,
  deleteComplaintGroup,
  getFindingDefaults,
  getMostUsedFindings,
  getFindingsByCategory,
  logFindingUsage,
  createFindingGroup,
  deleteFindingGroup,
  getDiagnosisDefaults,
  getDiagnosisGroups,
  getMostUsedDiagnosis,
  getDiagnosisByCategory,
  searchDiagnosis,
  logDiagnosisUsage,
  createDiagnosisGroup,
  deleteDiagnosisGroup,
  getInvestigationMasterCatalog,
  getInvestigationDefaults,
  getMostUsedInvestigations,
  getInvestigationCategories,
  getInvestigationsByCategory,
  searchInvestigations,
  getPatientInvestigationHistory,
  saveInvestigationResults,
  getInvestigationGroups,
  createInvestigationGroup,
  deleteInvestigationGroup,
  getAdviceGroups,
  createAdviceGroup,
  deleteAdviceGroup,
  getMedicineGroups,
  getInstructionGroups,
  createInstructionGroup,
  deleteInstructionGroup,
  getDiagnosticGroups,
  createDiagnosticTestGroup,
  deleteDiagnosticTestGroup,
  searchDiagnoses,
  getFollowUpOptions,
  getClinicTimings,
  validateFollowUp,
  getPatientFollowUpHistory,
  getSpecialtyDefaults,
  getDiagnosticTestsCatalog,
  searchDiagnosticTests,
  getDiagnosticTestTypes,
  getDiagnosticTestGroups,
  trackDiagnosticTestUsage,
} from "../../services/complaints";
import {
  getComplaintDefaults as getComplaintDefaultsApi,
  fetchComplaintGroups as fetchComplaintGroupsApi,
  fetchComplaintContextualSuggestions as fetchComplaintContextualSuggestionsApi,
  fetchComplaintIntelligentSearch as fetchComplaintIntelligentSearchApi,
  fetchComplaintPatternAnalysis as fetchComplaintPatternAnalysisApi,
  saveComplaintsSectionState as saveComplaintSectionStateApi,
} from "../../components/EMR/Complaints/api";
import {
  fetchDiagnosisContextualSuggestions as fetchDiagnosisContextualSuggestionsApi,
  fetchDiagnosisIntelligentSearch as fetchDiagnosisIntelligentSearchApi,
  fetchDiagnosisOnSectionOpen as fetchDiagnosisOnSectionOpenApi,
  saveDiagnosisSectionState as saveDiagnosisSectionStateApi,
} from "../../components/EMR/Diagnosis/api";
import {
  getFindingDefaults as getFindingDefaultsApi,
  fetchFindingGroups as fetchFindingGroupsApi,
  fetchFindingsContextualSuggestions as fetchFindingsContextualSuggestionsApi,
  fetchFindingsIntelligentSearch as fetchFindingsIntelligentSearchApi,
  searchFindings as searchFindingsApi,
  saveFindingsSectionState as saveFindingSectionStateApi,
} from "../../components/EMR/Findings/api";
import { saveMedicinesSectionState as saveMedicinesSectionStateApi } from "../../components/EMR/Medicines/api";
import { saveInvestigationsSectionState as saveInvestigationsSectionStateApi } from "../../components/EMR/Investigation/api";
import { saveDiagnosticTestsSectionState as saveDiagnosticTestsSectionStateApi } from "../../components/EMR/DiagnosticTests/api";
import { saveFollowUpSectionState as saveFollowUpSectionStateApi } from "../../components/EMR/Followup/api";
import { saveMedicalHistorySectionState as saveMedicalHistorySectionStateApi } from "../../components/EMR/MedicalHistory/api";
import {
  saveAdviceSectionState as saveAdviceSectionStateApi,
  saveInstructionSectionState as saveInstructionSectionStateApi,
} from "../../components/EMR/Advice/api";
import AddNewQuestionModal from "../../component/MedicalHistoryModal";
import MedicalHistoryT2DMModal from "./components/MedicalHistoryT2DMModal";
import MedicalHistoryHypertensionModal from "./components/MedicalHistoryHypertensionModal";
import MedicalHistoryDrinkingWaterModal from "./components/MedicalHistoryDrinkingWaterModal";
import MedicalHistoryDiabetesMellitusModal from "./components/MedicalHistoryDiabetesMellitusModal";
import MedicalHistoryStomachPainModal from "./components/MedicalHistoryStomachPainModal";
import MedicalHistoryAllergicInformationModal from "./components/MedicalHistoryAllergicInformationModal";
import VitalSignsInlineForm from "./components/VitalSignsInlineForm";
import {
  EMRAccordion,
  EMRAccordionHeader,
  EMRAccordionSearch,
  EMRAccordionChipGroup,
  EMRAccordionSearchRow,
  EMRDiagnosticTestsAccordion,
  EMRAdviceAccordion,
  EMRInstructionsAccordion,
  EMRComplaintsAccordion,
  EMRFindingsAccordion,
  EMRDiagnosisAccordion,
  EMRInvestigationAccordion,
  EMRMedicalHistoryAccordionJSX,
  EMRCreateGroupModal
} from "./components/Accordion";
import { generateId } from "../../component/ReportReader";
import medicalHistoryService from "../../services/medicalHistoryService";
import patientVitalsService from "../../services/patientVitalsService";
import { saveVitalSignsSectionState } from "../../components/EMR/VitalSigns/api";
import fetchEMRSuggestions, { fetchEMRPredictAll, fetchEMRContextUpdate, fetchEMRDosagePrediction, SECTION_TO_ML_TAB_MAP } from "../../services/emrSuggestionsService";
import { fetchCrossRecommend, fetchSectionRecommendations, fetchMedicalHistoryRecommendations } from "../../services/crossRecommendService";
import { generateDualSummary, fetchQuickSuggestions, saveSummarySectionState, collectMLFeedback } from "../../components/EMR/Summary/api";
import { addEmrTrainingData } from "../../services/emrTrainingDataService";

function safeJsonParse(str, fallback = null) {
  try {
    return str ? JSON.parse(str) : fallback;
  } catch {
    return fallback;
  }
}

const capitalizeFirstLetter = (str) => {
  if (!str) return str;
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

const normalizeLower = (value) => String(value ?? '').toLowerCase();

const mapPredictedType = (predictedType, options) => {
  if (!predictedType || typeof predictedType !== 'string') return predictedType;

  const clean = predictedType.toLowerCase().trim();
  const opts = Array.isArray(options) ? options : [];

  // 1. Check direct match (case-insensitive)
  const directMatch = opts.find(opt => typeof opt === 'string' && opt.toLowerCase() === clean);
  if (directMatch) return directMatch;

  // 2. Common mappings
  if (clean.includes("tablet") || clean === "tab") return "TAB";
  if (clean.includes("capsule") || clean === "cap") return "CAP";
  if (clean.includes("syrup") || clean === "syp" || clean === "syr") return "SYP";
  if (clean.includes("injection") || clean === "inj") return "INJ";
  if (clean.includes("drop") || clean === "drops") return "DROP";
  if (clean.includes("ointment") || clean === "oint") return "OINT";
  if (clean.includes("cream")) return "CREAM";
  if (clean.includes("gel")) return "GEL";
  if (clean.includes("lotion")) return "LOTION";
  if (clean.includes("powder")) return "POWDER";
  if (clean.includes("spray")) return "SPRAY";
  if (clean.includes("solution") || clean === "sol") return "SOL";
  if (clean.includes("suspension") || clean === "susp") return "SUSP";

  // 3. Fallback: try finding an option that starts with, is contained in, or contains clean
  const partialMatch = opts.find(opt => {
    if (typeof opt !== 'string') return false;
    const optClean = opt.toLowerCase();
    return clean.includes(optClean) || optClean.includes(clean);
  });
  if (partialMatch) return partialMatch;

  return predictedType;
};

const getWeekOfMonth = (date) => {
  const startOfMonth = date.clone().startOf('month');
  const firstDayOfWeek = startOfMonth.day();
  const offsetDate = date.clone().date(date.date() + firstDayOfWeek);
  return Math.ceil(offsetDate.date() / 7);
};

const formatFollowUpDate = (date) => {
  if (!date || !dayjs(date).isValid()) return "Select Date";

  const validDate = dayjs(date);
  const dayName = validDate.format('dddd');
  const dayOfMonth = validDate.format('DD');
  const monthName = validDate.format('MMM');
  const year = validDate.format('YYYY');
  const weekNumber = getWeekOfMonth(validDate);

  return `${dayOfMonth} ${monthName} ${year} (${dayName}) - Week ${weekNumber} of ${monthName}`;
};

const formatComplaintChipLabel = (label) => {
  if (!label || typeof label !== "string") return "";
  const trimmed = label.trim().replace(/\s+/g, " ");
  if (!trimmed) return "";
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
};

const _getComplaintChipKey = (label) =>
  formatComplaintChipLabel(label).toLowerCase();

const getInvestigationParameterName = (item) =>
  (item?.parameter || item?.name || item?.label || item?.value || "").toString().trim();

export const parseMedicalHistoryItems = (rawInput) => {
  if (!rawInput) return [];

  const results = [];

  const extractFromObject = (obj) => {
    if (!obj || typeof obj !== 'object') return;

    const collectionKeys = [
      'medical_problem',
      'medical_problems',
      'family_history',
      'risk_factor',
      'risk_factors',
      'lifestyle',
      'allergy',
      'allergies',
      'diseases',
      'past_history',
      'past_medical_history',
      'history',
      'items',
      'data',
    ];

    let foundCollection = false;
    for (const key of collectionKeys) {
      if (Array.isArray(obj[key]) && obj[key].length > 0) {
        foundCollection = true;
        obj[key].forEach((v) => processItem(v, key));
      } else if (typeof obj[key] === 'string' && obj[key].trim()) {
        foundCollection = true;
        processItem(obj[key], key);
      }
    }

    if (!foundCollection) {
      const label = obj.label || obj.name || obj.medicalHistory || obj.title || obj.value || obj.text || '';
      const cat = obj.category_id || obj.category || '';
      if (label && typeof label === 'string' && !label.trim().startsWith('{')) {
        results.push(formatMedicalHistoryItemLabel(label.trim(), cat));
      }
    }
  };

  // Known medical category prefixes — strings whose colon-prefix is NOT in this list are treated as custom Q:A pairs
  const KNOWN_MED_CAT_PREFIXES = [
    'medical problem', 'medical problems',
    'family history', 'surgical history',
    'lifestyle', 'life style',
    'risk factor', 'risk factors',
    'allergies', 'allergy', 'allergic information',
    'procedure', 'procedures',
    'other medical history', 'other',
    'custom', 'custom questions',
    'hospitalization',
  ];

  const processItem = (item, defaultCategory = '') => {
    if (!item) return;
    if (typeof item === 'string') {
      const trimmed = item.trim();
      if (!trimmed) return;
      if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
        try {
          const parsed = JSON.parse(trimmed);
          if (Array.isArray(parsed)) {
            parsed.forEach((p) => processItem(p, defaultCategory));
          } else if (typeof parsed === 'object') {
            extractFromObject(parsed);
          }
          return;
        } catch (e) { }
      }
      if (trimmed.includes(',') && !trimmed.startsWith('{') && !trimmed.startsWith('[')) {
        trimmed.split(',').map(s => s.trim()).filter(Boolean).forEach(s => {
          if (!s.startsWith('{') && !s.startsWith('[')) {
            const colonIdx = s.indexOf(':');
            const prefixBefore = colonIdx > 0 ? s.slice(0, colonIdx).trim().toLowerCase() : '';
            // If prefix is not a known medical category this is a custom Q:A pair — keep as-is
            if (colonIdx > 0 && prefixBefore && !KNOWN_MED_CAT_PREFIXES.includes(prefixBefore)) {
              results.push(s);
            } else {
              results.push(formatMedicalHistoryItemLabel(s, defaultCategory));
            }
          }
        });
        return;
      }
      if (!trimmed.startsWith('{') && !trimmed.startsWith('[')) {
        const colonIdx = trimmed.indexOf(':');
        const prefixBefore = colonIdx > 0 ? trimmed.slice(0, colonIdx).trim().toLowerCase() : '';
        // If prefix is not a known medical category this is a custom Q:A pair — keep as-is
        if (colonIdx > 0 && prefixBefore && !KNOWN_MED_CAT_PREFIXES.includes(prefixBefore)) {
          results.push(trimmed);
        } else {
          results.push(formatMedicalHistoryItemLabel(trimmed, defaultCategory));
        }
      }
    } else if (Array.isArray(item)) {
      item.forEach((p) => processItem(p, defaultCategory));
    } else if (typeof item === 'object') {
      extractFromObject(item);
    }
  };

  processItem(rawInput);

  const seen = new Set();
  const cleanList = [];
  results.forEach(text => {
    const raw = String(text).trim();
    if (!raw || raw.startsWith('{') || raw.startsWith('[')) return;
    const colonMatch = raw.match(/^([^:]+):/);
    const catPrefix = colonMatch ? colonMatch[1].trim().toLowerCase() : 'medical problem';
    const clean = cleanMedicalHistoryLabel(raw).toLowerCase().trim();
    const dedupeKey = `${catPrefix}:::${clean}`;
    if (!seen.has(dedupeKey)) {
      seen.add(dedupeKey);
      cleanList.push(raw);
    }
  });

  return cleanList;
};

const DEFAULT_COMPLAINT_GROUP_OPTIONS = [];
const DEFAULT_FINDING_GROUP_OPTIONS = [];
const DEFAULT_DIAGNOSIS_GROUP_OPTIONS = [];
const DEFAULT_INVESTIGATION_GROUP_OPTIONS = [];
const DEFAULT_ADVICE_GROUP_OPTIONS = [];
const DEFAULT_INSTRUCTION_GROUP_OPTIONS = [];
const DEFAULT_MEDICINE_GROUP_OPTIONS = [];
const DEFAULT_DIAGNOSTIC_GROUP_OPTIONS = [];

let COMPLAINT_GROUP_OPTIONS = [...DEFAULT_COMPLAINT_GROUP_OPTIONS];
let FINDING_GROUP_OPTIONS = [...DEFAULT_FINDING_GROUP_OPTIONS];
let DIAGNOSIS_GROUP_OPTIONS = [...DEFAULT_DIAGNOSIS_GROUP_OPTIONS];
let INVESTIGATION_GROUP_OPTIONS = [...DEFAULT_INVESTIGATION_GROUP_OPTIONS];
let ADVICE_GROUP_OPTIONS = [...DEFAULT_ADVICE_GROUP_OPTIONS];
let INSTRUCTION_GROUP_OPTIONS = [...DEFAULT_INSTRUCTION_GROUP_OPTIONS];
// let MEDICINE_GROUP_OPTIONS = [...DEFAULT_MEDICINE_GROUP_OPTIONS];
let DIAGNOSTIC_GROUP_OPTIONS = [...DEFAULT_DIAGNOSTIC_GROUP_OPTIONS];

const DEFAULT_CALCULATOR_CONFIGS = [
  { id: "bmi", label: "BMI", visible: true },
  { id: "bsa", label: "BSA", visible: true },
  { id: "edo", label: "EDO", visible: true }, // EDO visible by default
  { id: "lmp", label: "LMP", visible: true },
  { id: "waist_hip", label: "Waist-hip-ratio", visible: false },
  { id: "quicki", label: "Quicki", visible: false },
  { id: "child", label: "Child", visible: false },
  { id: "meld", label: "Meld", visible: false },
  { id: "egfr", label: "eGFR (CKD-EPI 2021)", visible: false },
];

// Default medicine columns are now loaded from backend via getMedicineColumnConfig()
// Removed hardcoded DEFAULT_MEDICINE_COLUMNS as per backend requirements

const STANDARD_VITAL_FIELDS = [
  {
    id: "weight",
    label: "Weight",
    type: "Number",
    unit: "Kg",
    unitOptions: ["Kg", "lbs"],
    mode: "Wt",
    modeOptions: ["Wt"],
    visible: true,
    sequence: 0,
  },
  {
    id: "height",
    label: "Height",
    type: "Number",
    unit: "cm",
    unitOptions: ["cm", "feet", "m"],
    mode: "Ht",
    modeOptions: ["Ht"],
    visible: true,
    sequence: 1,
  },
  {
    id: "temperature",
    label: "Temperature",
    type: "Number",
    unit: "°F",
    unitOptions: ["°F", "°C"],
    mode: "Temp",
    modeOptions: ["Temp"],
    visible: true,
    sequence: 2,
  },
  {
    id: "pulse",
    label: "Pulse",
    type: "Number",
    unit: "/min",
    unitOptions: ["/min"],
    mode: "HR/P",
    modeOptions: ["HR/P"],
    visible: true,
    sequence: 3,
  },
  {
    id: "spo2",
    label: "SpO2",
    type: "Number",
    unit: "%",
    unitOptions: ["%"],
    mode: "SpO2",
    modeOptions: ["SpO2"],
    visible: true,
    sequence: 4,
  },
  {
    id: "bp",
    label: "Blood Pressure (BP)",
    type: "Number",
    unit: "mmHg",
    unitOptions: ["mmHg"],
    mode: "Bp",
    modeOptions: ["Bp"],
    visible: true,
    sequence: 5,
  },
  {
    id: "respiratory_rate",
    label: "Respiratory Rate",
    type: "Number",
    unit: "/min",
    unitOptions: ["/min"],
    mode: "RR",
    modeOptions: ["RR"],
    visible: true,
    sequence: 6,
  },
  {
    id: "head_circumference",
    label: "Head Circumference",
    type: "Number",
    unit: "CM",
    unitOptions: ["CM", "inch"],
    mode: "Hc",
    modeOptions: ["Hc"],
    visible: false, // Only for pediatric patients
    sequence: 7,
  },
  {
    id: "blood_glucose",
    label: "Blood Glucose",
    type: "Number",
    unit: "mg/dL",
    unitOptions: ["mg/dL", "mmol/L"],
    mode: "BG",
    modeOptions: ["BG"],
    visible: false, // Optional
    sequence: 8,
  },
  {
    id: "waist",
    label: "Waist",
    type: "Number",
    unit: "CM",
    unitOptions: ["CM", "inch"],
    mode: "Wc",
    modeOptions: ["Wc"],
    visible: false, // Optional
    sequence: 9,
  },
  {
    id: "hip",
    label: "Hip",
    type: "Number",
    unit: "CM",
    unitOptions: ["CM", "inch"],
    mode: "Hc",
    modeOptions: ["Hc"],
    visible: false, // Optional
    sequence: 10,
  },
  {
    id: "bmi",
    label: "BMI",
    type: "Number",
    unit: "kg/m²",
    unitOptions: ["kg/m²"],
    mode: "Auto",
    modeOptions: ["Auto"],
    visible: true, // Calculated
    sequence: 11,
  },
  {
    id: "bsa",
    label: "BSA",
    type: "Number",
    unit: "m²",
    unitOptions: ["m²"],
    mode: "Auto",
    modeOptions: ["Auto"],
    visible: true, // Calculated
    sequence: 12,
  },
  {
    id: "temperature_method",
    label: "Temperature Method",
    type: "Select",
    unit: "",
    unitOptions: [],
    mode: "TempMethod",
    modeOptions: ["TempMethod"],
    visible: false, // Optional
    sequence: 13,
    selectOptions: [
      { value: "axillary", label: "Axillary (Armpit)" },
      { value: "oral", label: "Oral (Mouth)" },
      { value: "tympanic", label: "Tympanic (Ear)" },
      { value: "temporal", label: "Temporal (Head)" },
      { value: "rectal", label: "Rectal (Anus)" }
    ]
  },
  {
    id: "menstrual",
    label: "Menstrual Cycle",
    type: "Number",
    unit: "days",
    unitOptions: ["days"],
    mode: "MC",
    modeOptions: ["MC"],
    visible: true,
    sequence: 15,
  },
  {
    id: "lmp",
    label: "LMP",
    type: "Date",
    unit: "",
    unitOptions: [],
    mode: "Auto",
    modeOptions: ["Auto"],
    visible: true,
    sequence: 16,
  },
  {
    id: "blood_group",
    label: "Blood Group",
    type: "Select",
    unit: "",
    unitOptions: [],
    mode: "BG",
    modeOptions: ["BG"],
    visible: false, // Optional
    sequence: 16,
    selectOptions: [
      { value: "a+", label: "A+" },
      { value: "a-", label: "A-" },
      { value: "b+", label: "B+" },
      { value: "b-", label: "B-" },
      { value: "o+", label: "O+" },
      { value: "o-", label: "O-" },
      { value: "ab+", label: "AB+" },
      { value: "ab-", label: "AB-" }
    ]
  }
];

const levenshteinDistance = (a, b) => {
  if (!a || !b) return (a || b || '').length;
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;
  const matrix = [];
  for (let i = 0; i <= b.length; i++) matrix[i] = [i];
  for (let j = 0; j <= a.length; j++) matrix[0][j] = j;
  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          Math.min(matrix[i][j - 1] + 1, matrix[i - 1][j] + 1)
        );
      }
    }
  }
  return matrix[b.length][a.length];
};

const rankSearchOptions = (options, searchText, defaultOptions = []) => {
  if (!searchText || !searchText.trim()) return options || [];
  const lowerSearch = searchText.toLowerCase().trim();
  const searchWords = lowerSearch.split(/\s+/).filter(w => w.length > 0);

  const optionsMap = new Map();

  const processOption = (opt) => {
    if (!opt) return;
    const rawVal = opt.value || (typeof opt.label === 'string' ? opt.label : '') || opt.data?.product_name || opt.data?.drug_name || '';
    if (!rawVal) return;
    const key = String(rawVal).trim();

    // Key uniquely by id or variant specifics (form + composition) so distinct variants are never collapsed
    const optId = opt.data?.id || opt.id;
    const form = opt.data?.drug_form || opt.data?.type || opt.data?.dosage_form || '';
    const comp = opt.data?.composition_name || opt.data?.generic_name || opt.data?.strength || '';

    // Canonical key to prevent duplicate medicines (e.g. Nurus Plus vs Nurus Plus Tab)
    const canonMedKey = String(key || '')
      .toLowerCase()
      .replace(/\b(tab|tabs|tablet|tablets|cap|caps|capsule|capsules|syp|syrup|inj|injection|drops|drop|cream|gel|susp|suspension|oint|ointment|solution|soln|infusion|spray)\b/gi, '')
      .replace(/[^a-z0-9]/g, '')
      .trim();

    const uniqueKey = canonMedKey || (optId ? `id_${optId}` : `${key}_${form}_${comp}`.toLowerCase());

    if (optionsMap.has(uniqueKey)) return;

    const lowerVal = key.toLowerCase();

    // 1. Direct contains or exact match on medicine name
    if (lowerVal.includes(lowerSearch)) {
      const isExact = lowerVal === lowerSearch;
      const isStart = lowerVal.startsWith(lowerSearch);
      optionsMap.set(uniqueKey, {
        ...opt,
        value: key,
        _minDist: 0,
        _matchRank: isExact ? 1 : (isStart ? 2 : 3),
      });
      return;
    }

    const valWords = lowerVal.split(/[\s\-_/+,()]+/).filter(Boolean);

    // 2. Word prefix match (e.g. searching "para" matches "TAB PARACETAMOL")
    const hasWordPrefix = searchWords.every(sWord =>
      valWords.some(vWord => vWord.startsWith(sWord) || vWord.includes(sWord))
    );
    if (hasWordPrefix) {
      optionsMap.set(uniqueKey, { ...opt, value: key, _minDist: 0, _matchRank: 4 });
      return;
    }

    // 3. Levenshtein fuzzy match
    let minDistance = Infinity;
    for (const sWord of searchWords) {
      if (sWord.length < 3) continue;
      for (const vWord of valWords) {
        if (Math.abs(sWord.length - vWord.length) > 2) continue;
        const dist = levenshteinDistance(sWord, vWord);
        minDistance = Math.min(minDistance, dist);
      }
    }

    const hasFuzzyMatch = searchWords.some(sWord => {
      if (sWord.length < 3) return false;
      return valWords.some(vWord => {
        const dist = levenshteinDistance(sWord, vWord);
        return dist <= (vWord.length <= 4 ? 1 : 2);
      });
    });

    if (hasFuzzyMatch) {
      optionsMap.set(uniqueKey, { ...opt, value: key, _minDist: minDistance, _matchRank: 5 });
      return;
    }

    // Only keep fallback items if search query is empty; otherwise drop non-matching items
    if (!lowerSearch) {
      optionsMap.set(uniqueKey, { ...opt, value: key, _minDist: 999, _matchRank: 6 });
    }
  };

  (options || []).forEach(opt => processOption(opt));

  return Array.from(optionsMap.values()).sort((a, b) => {
    // Primary: Confidence score descending (highest confidence first)
    const confA = Number(a.data?.confidence ?? a.confidence ?? 0);
    const confB = Number(b.data?.confidence ?? b.confidence ?? 0);
    const scoreA = confA > 1 ? confA / 100 : confA;
    const scoreB = confB > 1 ? confB / 100 : confB;
    if (Math.abs(scoreB - scoreA) > 0.001) {
      return scoreB - scoreA;
    }

    const rankA = a._matchRank ?? 99;
    const rankB = b._matchRank ?? 99;
    if (rankA !== rankB) {
      return rankA - rankB;
    }

    const aMinDist = a._minDist === Infinity ? 9999 : a._minDist;
    const bMinDist = b._minDist === Infinity ? 9999 : b._minDist;
    if (aMinDist !== bMinDist) {
      return aMinDist - bMinDist;
    }

    const aVal = (a.value || '').toLowerCase();
    const bVal = (b.value || '').toLowerCase();
    return aVal.localeCompare(bVal);
  });
};

/** Unpack complex medical history data shapes (dictionaries, objects, JSON strings, arrays) into clean labels. */
const unpackMedicalHistoryForDisplay = (data) => {
  if (!data) return [];
  if (typeof data === "string") {
    const trimmed = data.trim();
    if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
      try {
        return unpackMedicalHistoryForDisplay(JSON.parse(trimmed));
      } catch (e) {
        return [trimmed];
      }
    }
    return [trimmed];
  }
  if (Array.isArray(data)) {
    const list = [];
    data.forEach((item) => {
      list.push(...unpackMedicalHistoryForDisplay(item));
    });
    return [...new Set(list.filter(Boolean))];
  }
  if (typeof data === "object" && data !== null) {
    if (data.label || data.name || data.title || data.medicalHistory || data.value) {
      const val = data.label || data.name || data.title || data.medicalHistory || data.value;
      return typeof val === "string" ? [val.trim()] : unpackMedicalHistoryForDisplay(val);
    }
    const results = [];
    Object.entries(data).forEach(([key, val]) => {
      if (Array.isArray(val) && val.length > 0) {
        val.forEach((entry) => {
          if (typeof entry === "object" && entry !== null) {
            const entryText = entry.label || entry.name || entry.title || entry.value || "";
            if (entryText && entryText.trim()) results.push(entryText.trim());
          } else if (entry && String(entry).trim()) {
            results.push(String(entry).trim());
          }
        });
      } else if (typeof val === "string" && val.trim()) {
        results.push(val.trim());
      } else if (typeof val === "object" && val !== null) {
        results.push(...unpackMedicalHistoryForDisplay(val));
      }
    });
    return [...new Set(results.filter(Boolean))];
  }
  return [];
};

/** Normalize a medicine row before POST /apiV1/prescription/ (staging requires frequency + duration). */
function sanitizeMedicineRowForSubmit(med) {
  const sanitizedMed = { ...med };

  if (!sanitizedMed.frequency || String(sanitizedMed.frequency).trim() === '') {
    if (sanitizedMed.frequency_obj?.title) {
      sanitizedMed.frequency = sanitizedMed.frequency_obj.title;
    } else if (sanitizedMed.dosage_frequency) {
      sanitizedMed.frequency = sanitizedMed.dosage_frequency;
    }
  }

  if (!sanitizedMed.Intake || String(sanitizedMed.Intake).trim() === '') {
    if (sanitizedMed.Intake_obj?.title) {
      sanitizedMed.Intake = sanitizedMed.Intake_obj.title;
    } else if (sanitizedMed.instructions) {
      sanitizedMed.Intake = sanitizedMed.instructions;
    }
  }

  if (sanitizedMed.frequency && (!sanitizedMed.frequency_obj || !sanitizedMed.frequency_obj.title)) {
    sanitizedMed.frequency_obj = {
      id: sanitizedMed.frequency_obj?.id || null,
      title: sanitizedMed.frequency,
      hindi_title: sanitizedMed.frequency_obj?.hindi_title || sanitizedMed.frequency,
      gujarati_title: sanitizedMed.frequency_obj?.gujarati_title || sanitizedMed.frequency,
      marathi_title: sanitizedMed.frequency_obj?.marathi_title || sanitizedMed.frequency,
    };
  }

  if (sanitizedMed.Intake && (!sanitizedMed.Intake_obj || !sanitizedMed.Intake_obj.title)) {
    sanitizedMed.Intake_obj = {
      id: sanitizedMed.Intake_obj?.id || null,
      title: sanitizedMed.Intake,
      hindi_title: sanitizedMed.Intake_obj?.hindi_title || sanitizedMed.Intake,
      gujarati_title: sanitizedMed.Intake_obj?.gujarati_title || sanitizedMed.Intake,
      marathi_title: sanitizedMed.Intake_obj?.marathi_title || sanitizedMed.Intake,
    };
  }

  // ── Robust Tapering Schedule Normalization ──
  const rawTaperSteps =
    sanitizedMed.taperingSteps ||
    sanitizedMed.tapering_steps ||
    sanitizedMed.taper_schedule ||
    sanitizedMed.tapering_schedule ||
    sanitizedMed.steps ||
    [];

  const validTaperSteps = Array.isArray(rawTaperSteps)
    ? rawTaperSteps.filter((step) => step && (
        step.frequency ||
        step.dosage_frequency ||
        step.frequency_obj?.title ||
        step.Intake ||
        step.instructions ||
        step.intake ||
        (step.durationNumber !== undefined && step.durationNumber !== null && String(step.durationNumber).trim() !== '') ||
        (step.duration_number !== undefined && step.duration_number !== null && String(step.duration_number).trim() !== '')
      ))
    : [];

  if (validTaperSteps.length > 0) {
    const sanitizedSteps = validTaperSteps.map((step) => {
      const sanitizedStep = { ...step };

      const sFreq = String(
        sanitizedStep.frequency ||
        sanitizedStep.dosage_frequency ||
        sanitizedStep.frequency_obj?.title ||
        ""
      ).trim();

      const sIntake = String(
        sanitizedStep.Intake ||
        sanitizedStep.instructions ||
        sanitizedStep.intake ||
        sanitizedStep.Intake_obj?.title ||
        ""
      ).trim();

      const sDurNum = sanitizedStep.durationNumber ?? sanitizedStep.duration_number ?? "";
      const sDur = sanitizedStep.duration || sanitizedStep.duration_display || "Days";
      const sDurType = sanitizedStep.durationType || sanitizedStep.duration_type || "days";
      const sDosage = sanitizedStep.new_dosage || sanitizedStep.dosage || sanitizedMed.new_dosage || sanitizedMed.dosage || "";

      sanitizedStep.dosage_frequency = sFreq;
      sanitizedStep.frequency = sFreq;
      sanitizedStep.instructions = sIntake;
      sanitizedStep.intake = sIntake;
      sanitizedStep.Intake = sIntake;
      sanitizedStep.duration_number = sDurNum;
      sanitizedStep.durationNumber = sDurNum;
      sanitizedStep.duration = sDur;
      sanitizedStep.duration_display = sDur;
      sanitizedStep.durationType = sDurType;
      sanitizedStep.duration_type = sDurType;
      sanitizedStep.dosage = sDosage;
      sanitizedStep.new_dosage = sDosage;

      if (!sanitizedStep.frequency_obj || !sanitizedStep.frequency_obj.title) {
        sanitizedStep.frequency_obj = {
          id: sanitizedStep.frequency_obj?.id || null,
          title: sFreq,
          hindi_title: sanitizedStep.frequency_obj?.hindi_title || sFreq,
          gujarati_title: sanitizedStep.frequency_obj?.gujarati_title || sFreq,
          marathi_title: sanitizedStep.frequency_obj?.marathi_title || sFreq,
        };
      }

      if (!sanitizedStep.Intake_obj || !sanitizedStep.Intake_obj.title) {
        sanitizedStep.Intake_obj = {
          id: sanitizedStep.Intake_obj?.id || null,
          title: sIntake,
          hindi_title: sanitizedStep.Intake_obj?.hindi_title || sIntake,
          gujarati_title: sanitizedStep.Intake_obj?.gujarati_title || sIntake,
          marathi_title: sanitizedStep.Intake_obj?.marathi_title || sIntake,
        };
      }

      return sanitizedStep;
    });

    sanitizedMed.is_tapering = true;
    sanitizedMed.isTapering = true;
    sanitizedMed.tapering_schedule = sanitizedSteps;
    sanitizedMed.taper_schedule = sanitizedSteps;
    sanitizedMed.tapering_steps = sanitizedSteps;
    sanitizedMed.taperingSteps = sanitizedSteps;
    sanitizedMed.steps = sanitizedSteps;
  } else {
    // If no valid steps exist, medicine is NOT tapering — prevent backend "tapering schedule is missing" error
    sanitizedMed.is_tapering = false;
    sanitizedMed.isTapering = false;
    delete sanitizedMed.tapering_schedule;
    delete sanitizedMed.taper_schedule;
    delete sanitizedMed.tapering_steps;
    sanitizedMed.taperingSteps = [];
  }
  // ── FIX: ensure dosage is never empty before validation ──
  const hasDosage = Boolean(
    String(
      sanitizedMed.new_dosage ||
      sanitizedMed.dosage ||
      sanitizedMed.number_of_tablets ||
      ""
    ).trim()
  );

  if (!sanitizedMed.frequency || String(sanitizedMed.frequency).trim() === '') {
    if (Array.isArray(sanitizedMed.dosage) && sanitizedMed.dosage.length > 0) {
      sanitizedMed.frequency = sanitizedMed.dosage.map((v) => (v ? 1 : 0)).join('-');
    }
  }

  sanitizedMed.dosage_frequency = sanitizedMed.frequency === undefined ? '' : sanitizedMed.frequency;
  sanitizedMed.instructions = sanitizedMed.Intake === undefined ? '' : sanitizedMed.Intake;
  sanitizedMed.intake = sanitizedMed.Intake === undefined ? '' : sanitizedMed.Intake;
  sanitizedMed.duration_number = sanitizedMed.durationNumber === undefined ? '' : sanitizedMed.durationNumber;
  sanitizedMed.duration_display = sanitizedMed.duration === undefined ? 'Days' : sanitizedMed.duration;
  sanitizedMed.frequency = sanitizedMed.frequency === undefined ? '' : sanitizedMed.frequency;
  sanitizedMed.Intake = sanitizedMed.Intake === undefined ? '' : sanitizedMed.Intake;
  sanitizedMed.durationNumber = sanitizedMed.durationNumber === undefined ? '' : sanitizedMed.durationNumber;
  sanitizedMed.duration = sanitizedMed.duration === undefined ? 'Days' : sanitizedMed.duration;
  sanitizedMed.durationType = sanitizedMed.durationType === undefined ? 'days' : sanitizedMed.durationType;
  sanitizedMed.quantity = sanitizedMed.quantity === undefined ? null : sanitizedMed.quantity;

  return sanitizedMed;
}

function getMedicineSubmitValidationErrors(medicines) {
  if (!Array.isArray(medicines) || medicines.length === 0) {
    return ["Add at least one medicine before submitting the prescription."];
  }

  const errors = [];

  medicines.forEach((med, idx) => {
    const name =
      (med?.drug_name || med?.product_name || "").trim() ||
      `Medicine ${idx + 1}`;

    if (!med?.drug_name || !String(med.drug_name).trim()) {
      errors.push(`Medicine ${idx + 1}: drug name is required`);
    }

    const type = String(med?.type || "").trim();
    if (!type || type === '-') {
      errors.push(`${name}: type (e.g. TAB, CAP) is required`);
    }

    const frequency = String(
      med?.frequency ||
      med?.dosage_frequency ||
      ""
    ).trim();
    if (!frequency || frequency === '-' || frequency === '–' || frequency === '—') {
      errors.push(`${name}: dosage frequency is required`);
    }

    const instruction = String(
      med?.Intake ||
      med?.instructions ||
      med?.intake ||
      ""
    ).trim();
    if (!instruction || instruction === '-') {
      errors.push(`${name}: instruction / intake is required`);
    }

    const durationNum = med?.durationNumber;
    if (
      durationNum === undefined ||
      durationNum === null ||
      String(durationNum).trim() === '' ||
      String(durationNum).trim() === '-' ||
      Number(durationNum) <= 0
    ) {
      errors.push(`${name}: duration number is required`);
    }

    const durationType = String(med?.durationType || med?.duration || "").trim();
    if (!durationType || durationType === '-' || /^\d+$/.test(durationType)) {
      errors.push(`${name}: duration type (Daily/Weekly/Monthly) is required`);
    }

    if (med?.isTapering && Array.isArray(med?.taperingSteps) && med.taperingSteps.length > 0) {
      med.taperingSteps.forEach((step, sIdx) => {
        const stepName = `${name} (Dose ${sIdx + 2})`;
        const sFreq = String(step?.frequency || step?.dosage_frequency || "").trim();
        if (!sFreq || sFreq === '-' || sFreq === '–' || sFreq === '—') {
          errors.push(`${stepName}: dosage frequency is required`);
        }
        const sIntake = String(step?.Intake || step?.instructions || step?.intake || "").trim();
        if (!sIntake || sIntake === '-') {
          errors.push(`${stepName}: instruction is required`);
        }
        const sDurNum = step?.durationNumber;
        if (sDurNum === undefined || sDurNum === null || String(sDurNum).trim() === '' || Number(sDurNum) <= 0) {
          errors.push(`${stepName}: duration number is required`);
        }
        const sDurType = String(step?.durationType || step?.duration || "").trim();
        if (!sDurType || sDurType === '-' || /^\d+$/.test(sDurType)) {
          errors.push(`${stepName}: duration type is required`);
        }
      });
    }
  });

  return errors;
}

function getInvestigationValidationErrors(investigationsList = []) {
  if (!Array.isArray(investigationsList) || investigationsList.length === 0) return [];
  const errors = [];
  investigationsList.forEach((inv, idx) => {
    const isFilled = (v) => !!(v?.toString?.()?.trim?.());
    const hasAny = isFilled(inv?.parameter) || isFilled(inv?.ref_range) || isFilled(inv?.unit) || isFilled(inv?.result);
    if (hasAny) {
      const name = isFilled(inv?.parameter) ? `"${inv.parameter.trim()}"` : `Investigation Row ${idx + 1}`;
      if (!isFilled(inv?.parameter)) errors.push(`${name}: Parameter / Test is required`);
      if (!isFilled(inv?.ref_range)) errors.push(`${name}: Ref. Range is required`);
      if (!isFilled(inv?.unit)) errors.push(`${name}: Unit is required`);
      if (!isFilled(inv?.result)) errors.push(`${name}: Today's Result is required`);
    }
  });
  return errors;
}

function formatPrescriptionApiError(data) {
  if (!data || typeof data !== 'object') return null;
  if (data.message) return data.message;
  if (data.prescription) {
    return Array.isArray(data.prescription) ? data.prescription.join(' ') : String(data.prescription);
  }
  if (data.detail) {
    return typeof data.detail === 'string' ? data.detail : JSON.stringify(data.detail);
  }
  const parts = [];
  Object.entries(data).forEach(([key, val]) => {
    if (Array.isArray(val)) parts.push(`${key}: ${val.join(', ')}`);
    else if (typeof val === 'string') parts.push(val);
  });
  return parts.length ? parts.join('; ') : null;
}

function medicineHasSubmittableData(medicine) {
  const hasName = Boolean((medicine?.drug_name || medicine?.product_name || '').toString().trim());
  if (!hasName) return false;
  const freq = String(
    medicine?.frequency || medicine?.dosage_frequency || medicine?.frequency_obj?.title || ''
  ).trim();
  const dn = medicine?.durationNumber;
  const hasDuration = dn !== '' && dn !== null && dn !== undefined && !Number.isNaN(Number(dn)) && Number(dn) > 0;
  return hasName && Boolean(freq) && hasDuration;
}

const PrescriptionPageSkeleton = () => {
  const accordionRows = [
    { width: 130, accent: "#01549A", chips: [] },
    { width: 100, accent: "#10B981", chips: [120, 130, 120, 115, 145, 135, 120, 120] },
    { width: 95, accent: "#D6B800", chips: [210, 105, 110] },
    { width: 75, accent: "#01549A", chips: [] },
    { width: 82, accent: "#94A3B8", chips: [] },
    { width: 82, accent: "#EF4444", chips: [] },
    { width: 92, accent: "#A855F7", chips: [] },
    { width: 118, accent: "#8B5CF6", chips: [] },
    { width: 92, accent: "#01549A", chips: [] },
    { width: 76, accent: "#F97316", chips: [] },
    { width: 126, accent: "#01549A", chips: [] },
  ];

  return (
    <div className="prescription-page-skeleton" aria-label="Loading prescription page">
      <div className="prescription-page-skeleton__header">
        <div className="prescription-page-skeleton__patient">
          <Skeleton.Avatar active size={48} />
          <div className="prescription-page-skeleton__patient-lines">
            <Skeleton.Input active size="small" className="prescription-page-skeleton__line prescription-page-skeleton__line--name" />
            <Skeleton.Input active size="small" className="prescription-page-skeleton__line prescription-page-skeleton__line--meta" />
            <Skeleton.Input active size="small" className="prescription-page-skeleton__line prescription-page-skeleton__line--doctor" />
          </div>
          <Skeleton.Button active className="prescription-page-skeleton__abha" />
        </div>
        <div className="prescription-page-skeleton__actions">
          {[118, 118, 142, 160, 150].map((width, index) => (
            <Skeleton.Button key={index} active className="prescription-page-skeleton__action" style={{ width }} />
          ))}
        </div>
      </div>

      <div className="prescription-page-skeleton__body">
        <div className="prescription-page-skeleton__followup">
          <Skeleton.Input active size="small" className="prescription-page-skeleton__followup-line" />
        </div>

        <div className="prescription-page-skeleton__accordions">
          {accordionRows.map((row, index) => (
            <div key={index} className={`prescription-page-skeleton__accordion ${row.chips.length ? "is-open" : ""}`}>
              <div className="prescription-page-skeleton__accordion-head">
                <span className="prescription-page-skeleton__accent" style={{ background: row.accent }} />
                <Skeleton.Input active size="small" className="prescription-page-skeleton__section-title" style={{ width: row.width }} />
                <div className="prescription-page-skeleton__head-spacer" />
                <Skeleton.Button active className="prescription-page-skeleton__status-pill" />
                <Skeleton.Avatar active size={18} shape="circle" />
              </div>
              {row.chips.length > 0 && (
                <div className="prescription-page-skeleton__chips">
                  {row.chips.map((width, chipIndex) => (
                    <Skeleton.Button key={chipIndex} active className="prescription-page-skeleton__chip" style={{ width }} />
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="prescription-page-skeleton__history">
          <Skeleton.Input active size="small" className="prescription-page-skeleton__history-title" />
          <div className="prescription-page-skeleton__history-row">
            <div className="prescription-page-skeleton__timeline">
              {[0, 1, 2].map((item) => (
                <React.Fragment key={item}>
                  <Skeleton.Avatar active size={52} shape="circle" />
                  {item < 2 && <span className="prescription-page-skeleton__timeline-line" />}
                </React.Fragment>
              ))}
            </div>
            <div className="prescription-page-skeleton__visit-card">
              <Skeleton.Input active size="small" className="prescription-page-skeleton__visit-date" />
              <div className="prescription-page-skeleton__visit-toolbar">
                <Skeleton.Input active size="small" className="prescription-page-skeleton__visit-meta" />
                <div className="prescription-page-skeleton__visit-actions">
                  <Skeleton.Button active className="prescription-page-skeleton__visit-action" />
                  <Skeleton.Button active className="prescription-page-skeleton__visit-action" />
                  <Skeleton.Avatar active size={36} shape="circle" />
                </div>
              </div>
              {[0, 1, 2].map((section) => (
                <div key={section} className="prescription-page-skeleton__visit-section">
                  <Skeleton.Input active size="small" className="prescription-page-skeleton__visit-section-title" />
                  <div className="prescription-page-skeleton__visit-chips">
                    <Skeleton.Button active className="prescription-page-skeleton__chip" style={{ width: 170 }} />
                    <Skeleton.Button active className="prescription-page-skeleton__chip" style={{ width: 110 }} />
                    <Skeleton.Button active className="prescription-page-skeleton__chip" style={{ width: 130 }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

function PrescriptionModel() {
  const [medicineGroupOptions, setMedicineGroupOptions] = useState(DEFAULT_MEDICINE_GROUP_OPTIONS);
  const [showInlineDatePicker, setShowInlineDatePicker] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);


  // Add this inside your component, alongside the AutoComplete
  const inputWrapperRef = useRef(null);

  useEffect(() => {
    const forcePositionBelow = () => {
      const dropdown = document.querySelector(".medicine-search-dropdown");
      const inputEl = inputWrapperRef.current?.querySelector("input");
      if (!dropdown || !inputEl) return;

      const rect = inputEl.getBoundingClientRect();
      dropdown.style.setProperty("top", `${rect.bottom + 4}px`, "important");
      dropdown.style.setProperty("left", `${rect.left}px`, "important");
      dropdown.style.setProperty("bottom", "auto", "important");
    };

    const observer = new MutationObserver(forcePositionBelow);
    observer.observe(document.body, { childList: true, subtree: true, attributes: true });

    return () => observer.disconnect();
  }, []);
  const [addNewDrugForm] = Form.useForm();
  const [medicineTemplateForm] = Form.useForm();
  const [vitalsForm] = Form.useForm();
  const investigationsStateRef = useRef([]);
  const selectedSymptomsRef = useRef([]);
  const findingsStateRef = useRef([]);
  const selectedDiagnosisStateRef = useRef([]);
  const investigationsDataRef = useRef([]);
  const adviceListRef = useRef([]);
  const instructionListRef = useRef([]);
  const prescriptionStateRef = useRef([]);
  const labTestStateRef = useRef([]);
  const complaintsDefaultsRef = useRef([]);
  const findingsDefaultsRef = useRef([]);
  const diagnosisDefaultsRef = useRef([]);
  const diagnosticTestsDefaultsRef = useRef([]);
  const adviceDefaultsRef = useRef([]);
  const instructionDefaultsRef = useRef([]);
  // Always-fresh ref to avoid stale closures in debounced re-prediction timeouts
  const fetchComplaintMlSuggestionsRef = useRef(null);
  const fetchFindingsMlSuggestionsRef = useRef(null);
  const fetchDiagnosisMlSuggestionsRef = useRef(null);
  // Lazy-load section-specific data when accordion opens (load once per mount)
  const loadedOnceRef = useRef({});
  const lastSavedSectionStatesRef = useRef({});

  // Medicine types are now loaded from backend via medicineTypeOptions state
  // Removed hardcoded medicineTypeOptions as per backend requirements
  const [selectedSymptoms, setSelectedSymptoms] = useState([]);
  const [prescriptionId, setPrescriptionId] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();
  const dataValue = useData();
  const [refreshMedicineCounter, setRefreshMedicineCounter] = useState(1);
  const {
    selectedBranchDetails,
    selectedDoctorDetails,
    selectedDoctor,
    settings: contextSettings,
  } = dataValue?.dataState || {};

  const doctorId =
    (typeof selectedDoctor === "object" ? selectedDoctor?.id : selectedDoctor) ||
    selectedDoctorDetails?.id ||
    localStorage.getItem("selectedDoctor");

  const settings = useMemo(() => {
    if (contextSettings && Object.keys(contextSettings).length > 0 && contextSettings.id) {
      return contextSettings;
    }
    if (doctorId) {
      try {
        const cached = localStorage.getItem(`rx_settings_${doctorId}`);
        if (cached) return JSON.parse(cached);
      } catch (e) {}
    }
    try {
      const fallback = localStorage.getItem("rx_settings_default");
      if (fallback) return JSON.parse(fallback);
    } catch (e) {}
    return contextSettings || {};
  }, [contextSettings, doctorId]);
  const [addInstructionChipLabel, setAddInstructionChipLabel] = useState(null);
  const [showAddInstructionModal, setShowAddInstructionModal] = useState(false);
  const [instructionSeverityData, setInstructionSeverityData] = useState({});

  const [isAddingMedicine, setIsAddingMedicine] = useState(false);
  const handleAddMedicineAsNew = async () => {
    if (!medicineSerchValue || !medicineSerchValue.trim()) return;
    const value = medicineSerchValue.trim();
    setIsAddingMedicine(true);
    try {
      const res = await addEmrTrainingData('medicines', value);
      if (res.success) {
        message.success(res.message || "Added successfully.");
        setOpenDrawer(true);
        addNewDrugForm.setFieldValue("product_name", value);
        setMedicineSerchValue("");
      }
    } catch (err) {
      message.error(err.error || 'Couldn\'t save, please try again.');
    } finally {
      setIsAddingMedicine(false);
    }
  };

  const [paymentModal, setPaymentModal] = useState(false);
  const [noData, setNoData] = useState(false);
  const [patient, setPatient] = useState(() => safeJsonParse(sessionStorage.getItem("patientData")) || null);
  const [investigations, setInvestigations] = useState([]);

  const fetchPatientInvestigations = useCallback(async () => {
    if (!patient?.id) return;
    try {
      const res = await axios.get(`/apiV1/patient/${patient.id}/investigations/`);
      if (res?.data && Array.isArray(res.data)) {
        const mappedInvestigations = res.data.map(inv => ({
          id: inv.id || generateId(),
          parameter: inv.parameter || '',
          result: inv.result || '',
          unit: inv.unit || '',
          ref_range: inv.ref_range || '',
          backendId: inv.id || null,
          isNewParameter: false,
        }));
        setInvestigations(mappedInvestigations.length > 0 ? mappedInvestigations : []);
      }
    } catch (err) {
      console.warn('Could not load patient investigations:', err);
    }
  }, [patient?.id]);

  const [patientHistoryContext, setPatientHistoryContext] = useState(null);
  const [prescriptionPageLoading, setPrescriptionPageLoading] = useState(() => {
    try {
      const sp = safeJsonParse(sessionStorage.getItem("patientData"));
      if (sp && (sp.id || sp.patient || sp.name)) return false;
    } catch (_) {}
    return false;
  });
  const [symptomSeverityData, setSymptomSeverityData] = useState({});
  const [activeSection, setActiveSection] = useState('clinic-notes');
  const [openSubSections, setOpenSubSections] = useState(new Set());
  const openSubSectionsRef = useRef(openSubSections);
  openSubSectionsRef.current = openSubSections;
  const vitalSignRef = useRef(null);
  const vitalSettingRowsRef = useRef([]);
  const [_sidebarOpen, setSidebarOpen] = useState(false);
  const [patientModal, setPatientModal] = useState(false);
  const [search, setSearch] = useState();
  const [patientList, setPatientList] = useState([]);
  const [patientLoading, setPatientLoading] = useState();
  const [submitLoading, setSubmitLoading] = useState(false);
  const [previewModal, setPreviewModal] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  // NOTE: historyModal is for the full visit history list ("View More" button)
  // visitHistoryModalOpen is for the VisitHistoryModal detail view
  const [historyModal, setHistoryModal] = useState(false);

  // EMR Feedback Logger disabled - backend endpoints not available yet
  // const feedbackLogger = useRef(null);

  // useEffect(() => {
  //   if (selectedDoctor) {
  //     feedbackLogger.current = new EMRFeedbackLogger(selectedDoctor);
  //     
  //     // Cleanup feedback logger on unmount and when doctor changes
  //     return () => {
  //       if (feedbackLogger.current) {
  //         feedbackLogger.current.cleanup();
  //       }
  //     };
  //   }
  // }, [selectedDoctor]);

  // Fetch patient visit history when patient changes
  const effectivePatientIdForHistory = patient?.id || safeJsonParse(sessionStorage.getItem('patientData'))?.id;
  useEffect(() => {
    if (effectivePatientIdForHistory) {
      fetchPatientVisitHistory(effectivePatientIdForHistory);
    }
  }, [effectivePatientIdForHistory]);

  // Fetch patient vitals when patient changes
  useEffect(() => {
    if (!patient) return;

    // Try different possible ID field names
    const patientId = patient?.id || patient?.patient_id || patient?.pk || patient?.uuid;

    if (patientId) {
      loadedOnceRef.current['patient-vitals'] = true;
      fetchPatientVitals(patientId);
    } else {
      console.warn('[Patient Vitals] No valid patient ID found in patient object');
      console.log('[Patient Vitals] Patient object keys:', Object.keys(patient));
    }
  }, [patient]);

  useEffect(() => {
    if (!dataValue?.dispatch) return;
    dataValue.dispatch({
      type: "SET_STATE",
      payload: {
        key: "prescriptionPreviewActive",
        value: previewModal,
        skipPersist: true,
      },
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [previewModal]);

  useEffect(() => {
    return () => {
      dataValue?.dispatch({
        type: "SET_STATE",
        payload: {
          key: "prescriptionPreviewActive",
          value: false,
          skipPersist: true,
        },
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- layout flag only on unmount
  }, []);

  // Helper to safely extract clean summary text across diverse data shapes
  const extractSummaryString = (rawVal) => {
    if (!rawVal) return '';
    if (typeof rawVal === 'string') return rawVal.trim();
    if (Array.isArray(rawVal)) {
      return rawVal
        .map(item => extractSummaryString(item))
        .filter(Boolean)
        .join('\n')
        .trim();
    }
    if (typeof rawVal === 'object' && rawVal !== null) {
      if (rawVal.summary) return extractSummaryString(rawVal.summary);
      if (rawVal.ml_summary) return extractSummaryString(rawVal.ml_summary);
      if (rawVal.manual_summary) return extractSummaryString(rawVal.manual_summary);
      if (rawVal.summary_text) return extractSummaryString(rawVal.summary_text);
      if (rawVal.text) return extractSummaryString(rawVal.text);
      if (rawVal.narrative) return extractSummaryString(rawVal.narrative);
      if (rawVal.value) return extractSummaryString(rawVal.value);
      try {
        const str = JSON.stringify(rawVal);
        return str !== '{}' ? str : '';
      } catch (e) {
        return '';
      }
    }
    return String(rawVal).trim();
  };

  const formatVisitDurationClean = (rawDur, rawType, rawNum) => {
    const rawNumVal = rawNum != null && String(rawNum).trim() !== '' ? String(rawNum).trim() : '';
    const rawTypeVal = (rawType || '').toString().trim();
    let rawDurVal = (rawDur || '').toString().trim();

    // Strip duplicate repeated number prefix: e.g. "30 30" -> "30", "4 4" -> "4"
    if (rawDurVal) {
      const doubleNumMatch = rawDurVal.match(/^(\d+)\s+(\d+)(\s*.*)$/);
      if (doubleNumMatch && doubleNumMatch[1] === doubleNumMatch[2]) {
        rawDurVal = `${doubleNumMatch[1]}${doubleNumMatch[3]}`.trim();
      }
    }

    const frequencyRegex = /\b(daily|once daily|twice daily|twice a day|thrice daily|thrice a day|four times a day|od|bd|tds|qid|qds|sos|prn|hs|stat|bt)\b/gi;

    let num = null;
    if (rawNumVal !== '') {
      const parsed = parseInt(rawNumVal, 10);
      if (!isNaN(parsed)) num = parsed;
    }
    if (num === null && rawDurVal) {
      const numMatch = rawDurVal.match(/^(\d+)/);
      if (numMatch) num = parseInt(numMatch[1], 10);
    }

    let unit = '';
    const timeUnitMatch = (str) => {
      if (!str) return null;
      const lower = str.toLowerCase();
      if (/\b(day|days)\b/.test(lower)) return 'Days';
      if (/\b(week|weeks)\b/.test(lower)) return 'Weeks';
      if (/\b(month|months)\b/.test(lower)) return 'Months';
      if (/\b(year|years)\b/.test(lower)) return 'Years';
      if (/\b(hour|hours)\b/.test(lower)) return 'Hours';
      return null;
    };

    unit = timeUnitMatch(rawTypeVal) || timeUnitMatch(rawDurVal);

    if (!unit) {
      if (rawTypeVal && !/^\d+$/.test(rawTypeVal) && !frequencyRegex.test(rawTypeVal)) {
        unit = rawTypeVal;
      } else if (rawDurVal) {
        let cleaned = rawDurVal.replace(/\b\d+\b/g, '').replace(frequencyRegex, '').trim();
        cleaned = cleaned.replace(/\b(\w+)\b(?:\s+\1\b)+/gi, '$1').trim();
        if (cleaned && !/^\d+$/.test(cleaned)) unit = cleaned;
      }
    }

    if (!unit || /^\d+$/.test(unit)) unit = 'Days';

    if (/^days?$/i.test(unit)) unit = num === 1 ? 'Day' : 'Days';
    else if (/^weeks?$/i.test(unit)) unit = num === 1 ? 'Week' : 'Weeks';
    else if (/^months?$/i.test(unit)) unit = num === 1 ? 'Month' : 'Months';
    else if (/^years?$/i.test(unit)) unit = num === 1 ? 'Year' : 'Years';
    else if (/^hours?$/i.test(unit)) unit = num === 1 ? 'Hour' : 'Hours';

    if (num !== null) {
      return `${num} ${unit}`;
    }

    if (rawDurVal) {
      let cleaned = rawDurVal.replace(/\b(\w+)\b(?:\s+\1\b)+/gi, '$1');
      cleaned = cleaned.replace(/(.+?)\s+\1/gi, '$1').trim();
      if (/^\d+$/.test(cleaned)) {
        return `${cleaned} Days`;
      }
      return cleaned || '-';
    }

    return '-';
  };

  // Transform raw prescription record (from API or state) into complete visit object
  const parsePrescriptionToVisit = (raw) => {
    if (!raw) return null;

    // Extract nested prescription blob if present
    let pBlob = raw.rawPrescriptionBlob || raw.prescription_data || raw.prescription || {};
    if (typeof pBlob === 'string') {
      try {
        pBlob = JSON.parse(pBlob);
      } catch (e) {
        pBlob = {};
      }
    }
    if (Array.isArray(pBlob)) {
      pBlob = raw.rawPrescriptionBlob || raw.prescription_data || {};
    }

    // 1. Medical History
    const rawMedHistory = raw.medical_history || pBlob.medical_history || pBlob.medicalHistory || raw.medicalHistory || raw.past_medical_history || raw.past_history || [];
    const medical_history = parseMedicalHistoryItems(rawMedHistory);

    // 2. Vitals
    let vitals = raw.vitals || raw.vital_sign || raw.vital_signs || pBlob.vital_sign || pBlob.vitals || pBlob.vital_signs || {};
    if (typeof vitals === 'string') {
      try { vitals = JSON.parse(vitals); } catch (e) { vitals = {}; }
    }
    if (vitals && typeof vitals === 'object') {
      if (vitals.high_bp && vitals.low_bp && !vitals.bp) {
        vitals.bp = `${vitals.high_bp}/${vitals.low_bp}`;
      }
    }

    // 3. Complaints / Symptoms
    const rawComplaints = raw.complaints || pBlob.symptom_with_severity || pBlob.symptoms || raw.symptoms || pBlob.symptoms_data || [];
    const complaints = (Array.isArray(rawComplaints) ? rawComplaints : (rawComplaints ? [rawComplaints] : []))
      .map(c => {
        if (!c) return '';
        if (typeof c === 'string') return c.trim();
        return (c.symptom_name || c.symptomes || c.label || c.name || JSON.stringify(c)).trim();
      })
      .filter(Boolean);

    // 4. Findings
    const rawFindings = raw.findings || pBlob.findings || raw.observations || pBlob.observations || [];
    const findings = (Array.isArray(rawFindings) ? rawFindings : (rawFindings ? [rawFindings] : []))
      .map(f => {
        if (!f) return '';
        if (typeof f === 'string') return f.trim();
        return (f.label || f.name || f.findings || f.value || JSON.stringify(f)).trim();
      })
      .filter(Boolean);

    // 5. Diagnosis
    const rawDiagnosis = raw.diagnosis || pBlob.diagnosis || pBlob.diagnosis_data || [];
    const diagnosis = (Array.isArray(rawDiagnosis) ? rawDiagnosis : (rawDiagnosis ? [rawDiagnosis] : []))
      .map(d => {
        if (!d) return '';
        if (typeof d === 'string') return d.trim();
        return (d.label || d.name || d.symptomes || d.diagnosis || JSON.stringify(d)).trim();
      })
      .filter(Boolean);

    // 6. Medicines (Prescription)
    let rawMedicines = raw.medicines || pBlob.prescription || pBlob.medicine_details || pBlob.medicines || [];
    if (!Array.isArray(rawMedicines) && typeof rawMedicines === 'object' && rawMedicines !== null) {
      rawMedicines = rawMedicines.prescription || [];
    }
    const medicines = Array.isArray(rawMedicines) ? rawMedicines : [];

    // 7. Investigations
    const rawInvestigations = raw.investigations || pBlob.investigations || [];
    const investigations = Array.isArray(rawInvestigations) ? rawInvestigations : [];

    // 8. Advice
    const rawAdvice = raw.advice || pBlob.advice || [];
    const advice = (Array.isArray(rawAdvice) ? rawAdvice : (rawAdvice ? [rawAdvice] : []))
      .map(a => typeof a === 'string' ? a.trim() : (a?.label || a?.name || a?.advice || '').trim())
      .filter(Boolean);

    // 9. Instructions
    const rawInstructions = raw.instructions || raw.instruction || pBlob.instruction || pBlob.instructions || [];
    const instructions = (Array.isArray(rawInstructions) ? rawInstructions : (rawInstructions ? [rawInstructions] : []))
      .map(ins => typeof ins === 'string' ? ins.trim() : (ins?.label || ins?.name || ins?.instruction || '').trim())
      .filter(Boolean);

    // 10. Diagnostic Tests / Tests for next visit
    const candidateTestSources = [
      raw.diagnostic_test_data,
      raw.diagnostic_tests_data,
      raw.diagnostics_data,
      raw.lab_test_data,
      raw.tests_data,
      raw.diagnostic_tests,
      raw.diagnostic_test,
      raw.diagnostics,
      raw.tests_for_next_visit,
      raw.lab_test,
      raw.tests,
      raw.selected_tests,
      pBlob.diagnostic_test_data,
      pBlob.diagnostic_tests_data,
      pBlob.diagnostics_data,
      pBlob.lab_test_data,
      pBlob.tests_data,
      pBlob.diagnostic_tests,
      pBlob.diagnostic_test,
      pBlob.diagnostics,
      pBlob.tests_for_next_visit,
      pBlob.lab_test,
      pBlob.tests,
      pBlob.selected_tests,
    ];

    const tests_for_next_visit = [];
    const seenTests = new Set();

    candidateTestSources.forEach((src) => {
      if (!src) return;
      const list = Array.isArray(src) ? src : [src];
      list.forEach((t) => {
        if (!t) return;
        let label = '';
        if (typeof t === 'string') {
          label = t.trim();
        } else if (typeof t === 'object') {
          label = (
            t.name ||
            t.label ||
            t.test ||
            t.title ||
            t.test_name ||
            t.diagnostic_name ||
            t.symptomes ||
            t.value ||
            ''
          ).trim();
        }
        if (label && !seenTests.has(label.toLowerCase())) {
          seenTests.add(label.toLowerCase());
          tests_for_next_visit.push(label);
        }
      });
    });

    // 11. Follow-up & Notes
    const follow_up_date = raw.follow_up_date || raw.next_follow_up || pBlob.next_follow_up || raw.next_follow_up_date || null;
    const followup_note = raw.followup_note || pBlob.followup_note || raw.followupNote || pBlob.followupNote || '';
    const medicinal_note = raw.medicinal_note || raw.medicinalNote || pBlob.medicinalNote || pBlob.medicinal_note || '';
    const notes = raw.notes || pBlob.notes || '';

    // 12. Summary
    const rawSummary =
      raw.summary ||
      raw.summary_text ||
      raw.ml_summary ||
      raw.summary_data ||
      pBlob.summary ||
      pBlob.summary_text ||
      pBlob.ml_summary ||
      pBlob.summary_data ||
      raw.prescription_data?.summary ||
      raw.prescription_data?.ml_summary ||
      raw.prescription_data?.summary_text ||
      raw.prescription_data?.summary_data ||
      pBlob.prescription?.summary ||
      pBlob.prescription?.summary_text ||
      pBlob.prescription?.ml_summary ||
      pBlob.prescription_data?.summary ||
      raw.rawPrescriptionBlob?.summary ||
      raw.rawPrescriptionBlob?.summary_text ||
      raw.rawPrescriptionBlob?.ml_summary ||
      '';

    const summary = extractSummaryString(rawSummary);

    const doctor_name =
      raw.doctor_name ||
      raw.doctor?.name ||
      (raw.doctor?.first_name ? `${raw.doctor.first_name} ${raw.doctor.last_name || ''}`.trim() : null) ||
      raw.user?.name ||
      'Doctor';

    return {
      id: raw.id,
      date: raw.submitted_at || raw.created_at || raw.date,
      submitted_at: raw.submitted_at || raw.created_at || raw.date,
      doctor_name,
      doctor: raw.doctor,
      medical_history,
      vitals,
      complaints,
      findings,
      diagnosis,
      summary,
      medicines,
      investigations,
      advice,
      instructions,
      tests_for_next_visit,
      follow_up_date,
      followup_note,
      medicinal_note,
      notes,
      raw,
      rawPrescriptionBlob: pBlob,
      patient_name: raw.patient_name,
      patient_age: raw.patient_age,
      patient_gender: raw.patient_gender,
    };
  };

  const fetchPatientVisitHistory = async (patientId) => {
    setVisitHistoryLoading(true);
    setVisitHistoryError(null);
    try {
      // Use existing prescription API to fetch patient visit history
      // Fetch more visits initially, but we'll only show 5 in the timeline
      const response = await axios.get('/apiV1/prescription/', {
        params: {
          patient: patientId,
          limit: 50, // Fetch more to support "View More" functionality
          ordering: '-created_at' // Order by newest first
        },
      });

      let prescriptions = [];
      let totalCount = 0;

      if (response.data && response.data.results && Array.isArray(response.data.results)) {
        prescriptions = response.data.results;
        totalCount = response.data.count || prescriptions.length;
      } else if (response.data && Array.isArray(response.data)) {
        prescriptions = response.data;
        totalCount = prescriptions.length;
      }

      // Transform prescription data to comprehensive visit history format
      const visits = prescriptions.map((p) => parsePrescriptionToVisit(p)).filter(Boolean);

      // Merge with locally submitted visits so newly submitted prescriptions
      // are NEVER missing even before the backend API has indexed them
      let localCached = [];
      try {
        localCached = safeJsonParse(localStorage.getItem(`patient_submitted_visits_${patientId}`)) || [];
      } catch (_e) { }

      const combinedMap = new Map();
      visits.forEach(v => {
        if (v && v.id) combinedMap.set(String(v.id), v);
      });

      let localCacheModified = false;
      localCached.forEach(loc => {
        if (!loc || !loc.id) return;
        const locId = String(loc.id);

        let matchingApiVisit = null;
        if (combinedMap.has(locId)) {
          matchingApiVisit = combinedMap.get(locId);
        } else {
          const locTime = dayjs(loc.submitted_at || loc.date || loc.created_at).valueOf();
          for (const apiV of visits) {
            const apiTime = dayjs(apiV.created_at || apiV.date).valueOf();
            if (locTime && apiTime && Math.abs(locTime - apiTime) < 120 * 1000) {
              matchingApiVisit = apiV;
              break;
            }
          }
        }

        if (matchingApiVisit) {
          if ((!matchingApiVisit.medicines || matchingApiVisit.medicines.length === 0) && loc.medicines?.length > 0) {
            matchingApiVisit.medicines = loc.medicines;
          }
          if ((!matchingApiVisit.diagnosis || matchingApiVisit.diagnosis.length === 0) && loc.diagnosis?.length > 0) {
            matchingApiVisit.diagnosis = loc.diagnosis;
          }
          if (loc.vitals && typeof loc.vitals === 'object') {
            const mergedVitals = { ...(matchingApiVisit.vitals || {}) };
            Object.keys(loc.vitals).forEach(k => {
              const val = loc.vitals[k];
              if (val !== undefined && val !== null && val !== '') {
                if (!mergedVitals[k] || mergedVitals[k] === '') {
                  mergedVitals[k] = val;
                }
              }
            });
            matchingApiVisit.vitals = mergedVitals;
          }
          if (!matchingApiVisit.date && (loc.date || loc.created_at)) {
            matchingApiVisit.date = loc.date || loc.created_at;
          }
          if (loc.submitted_at) {
            matchingApiVisit.submitted_at = loc.submitted_at;
          }
          if (locId.startsWith('visit_') && matchingApiVisit.id) {
            loc.id = matchingApiVisit.id;
            localCacheModified = true;
          }
        } else {
          combinedMap.set(locId, loc);
        }
      });

      if (localCacheModified) {
        try {
          const uniqueLocMap = new Map();
          localCached.forEach(c => {
            if (c && c.id) uniqueLocMap.set(String(c.id), c);
          });
          localStorage.setItem(`patient_submitted_visits_${patientId}`, JSON.stringify(Array.from(uniqueLocMap.values())));
        } catch (_e) { }
      }

      const allVisits = Array.from(combinedMap.values());

      // Deduplicate any visits with timestamps within 60s of each other
      const dedupedVisits = [];
      allVisits.forEach(v => {
        const vTime = dayjs(v.submitted_at || v.date || v.created_at).valueOf();
        const existingIdx = dedupedVisits.findIndex(d => {
          if (String(d.id) === String(v.id)) return true;
          const dTime = dayjs(d.submitted_at || d.date || d.created_at).valueOf();
          if (vTime && dTime && Math.abs(vTime - dTime) < 60 * 1000) {
            return true;
          }
          return false;
        });

        if (existingIdx === -1) {
          dedupedVisits.push(v);
        } else {
          const existing = dedupedVisits[existingIdx];
          const mergedVitals = { ...(v.vitals || {}), ...(existing.vitals || {}) };
          Object.keys(existing.vitals || {}).forEach(k => {
            if (existing.vitals[k] !== undefined && existing.vitals[k] !== null && existing.vitals[k] !== '') {
              mergedVitals[k] = existing.vitals[k];
            }
          });
          Object.keys(v.vitals || {}).forEach(k => {
            if (v.vitals[k] !== undefined && v.vitals[k] !== null && v.vitals[k] !== '') {
              if (!mergedVitals[k]) mergedVitals[k] = v.vitals[k];
            }
          });
          dedupedVisits[existingIdx] = {
            ...existing,
            ...v,
            id: (!String(v.id).startsWith('visit_')) ? v.id : existing.id,
            vitals: mergedVitals,
            medicines: (v.medicines && v.medicines.length > 0) ? v.medicines : existing.medicines,
            diagnosis: (v.diagnosis && v.diagnosis.length > 0) ? v.diagnosis : existing.diagnosis,
          };
        }
      });

      // Sort by date descending (most recent first)
      const sortedVisits = dedupedVisits.sort((a, b) =>
        dayjs(b.submitted_at || b.date || b.created_at).valueOf() - dayjs(a.submitted_at || a.date || a.created_at).valueOf()
      );

      // Store all visits for "View More" functionality
      setPatientVisitHistory(sortedVisits);

      // Automatically pre-fill Medical History from the latest visit if available
      if (sortedVisits && sortedVisits.length > 0) {
        const rawHistory = sortedVisits[0].medical_history || sortedVisits[0].prescription?.medical_history;
        const parsedItems = parseMedicalHistoryItems(rawHistory);
        if (parsedItems.length > 0) {
          const mappedHistory = parsedItems.map((name, idx) => ({
            id: `past_${idx}_${Date.now()}`,
            label: name,
            name: name,
            category_id: null,
          }));

          if (isNewCaseSessionRef?.current && !medicalHistoryPrefilledRef?.current) {
            medicalHistoryPrefilledRef.current = true;
            setSelectedMedicalHistoryMostUsed(mappedHistory);
            setSavedMedicalHistoryMostUsed(mappedHistory);
          } else {
            setSelectedMedicalHistoryMostUsed((current) => {
              if (current && current.length > 0) return current;
              return mappedHistory;
            });
            setSavedMedicalHistoryMostUsed((current) => {
              if (current && current.length > 0) return current;
              return mappedHistory;
            });
          }
        }
      }

      // Store total count for pagination info
      setVisitHistoryTotalCount(totalCount);

      // Store raw prescriptions to avoid duplicate history calls
      setPatientPrescriptionHistory(prescriptions);
    } catch (error) {
      console.error("Error fetching patient visit history:", error);
      setVisitHistoryError("Failed to load visit history");
      setPatientVisitHistory([]);
      setVisitHistoryTotalCount(0);
    } finally {
      setVisitHistoryLoading(false);
    }
  };

  const handleVisitClick = (visit) => {
    setSelectedVisit(visit);
    setVisitHistoryModalOpen(true);
  };

  const mapVisitMedicinesToPrescription = (medicinesList) => {
    if (!Array.isArray(medicinesList)) return [];
    return medicinesList.map((med) => {
      const drug_name = med?.drug_name || med?.name || (typeof med === 'string' ? med : '');
      const type = med?.type || med?.drug_form || '';

      let frequency = med?.frequency ?? med?.dosage_frequency ?? '';
      let frequency_obj = med?.frequency_obj ?? med?.additional?.frequency_obj ?? null;
      if (frequency_obj && frequency_obj.title) {
        frequency = frequency_obj.title;
      } else if (typeof frequency === 'string' && /^\d+$/.test(frequency.trim())) {
        frequency = parseInt(frequency.trim(), 10);
      }

      let Intake = med?.Intake ?? med?.instructions ?? '';
      let Intake_obj = med?.Intake_obj ?? med?.additional?.Intake_obj ?? null;
      if (Intake_obj && Intake_obj.title) {
        Intake = Intake_obj.title;
      }

      let durationVal = med?.duration ?? med?.additional?.duration ?? 'Days';
      let durationNum = med?.durationNumber ?? med?.additional?.durationNumber ?? '';
      if (durationVal && !durationNum) {
        const numMatch = String(durationVal).trim().match(/^(\d+)/);
        if (numMatch) {
          durationNum = parseInt(numMatch[1], 10);
        }
      }

      let durationType = med?.durationType ?? med?.additional?.durationType ?? '';
      if (!durationType && durationVal) {
        const dLower = String(durationVal).toLowerCase();
        if (dLower.includes('week')) durationType = 'weeks';
        else if (dLower.includes('month')) durationType = 'months';
        else durationType = 'days';
      }

      return {
        id: med?.id ?? null,
        drug_name,
        type,
        composition_name: med?.composition_name ?? '',
        number_of_tablets: med?.number_of_tablets ?? null,
        frequency,
        frequency_obj,
        Intake,
        Intake_obj,
        durationNumber: durationNum,
        duration: durationVal,
        durationType: durationType || 'days',
        new_dosage: med?.new_dosage ?? '',
        new_route: med?.new_route ?? '',
        new_route_type: med?.new_route_type ?? '',
        new_route_sub_type: med?.new_route_sub_type ?? '',
        new_instruction: med?.new_instruction ?? '',
        route_of_administration: med?.route_of_administration ?? '',
        route_obj: med?.route_obj ?? '',
        isTapering: Boolean(med?.isTapering ?? med?.is_tapering ?? (med?.taperingSteps?.length || med?.taper_schedule?.length || med?.taperSteps?.length || med?.steps?.length)),
        taperingSteps: med?.taperingSteps ?? med?.taper_schedule ?? med?.taperSteps ?? med?.steps ?? [],
        quantity: med?.quantity ?? null,
        unit: med?.unit ?? '',
        date_range: med?.date_range ?? '',
        internal_notes: med?.internal_notes ?? '',
        dose_unit_mapping: med?.dose_unit_mapping ?? '',
      };
    });
  };

  const handleUseAsTemplate = (visitData) => {
    if (!visitData) return;
    const v = parsePrescriptionToVisit(visitData.raw || visitData) || visitData;

    // 1. Medical History
    if (v.medical_history) {
      const parsed = parseMedicalHistoryItems(v.medical_history);
      if (parsed.length > 0) {
        const items = parsed.map((m, idx) => ({ label: m, name: m, id: `med-${idx}-${Date.now()}`, category_id: null }));
        setSelectedMedicalHistoryMostUsed(items);
        setSavedMedicalHistoryMostUsed(items);
      }
    }

    // 2. Vitals
    const rawVitals = visitData.vitals || v.vitals || visitData.raw?.vital_sign || visitData.raw?.vitals || visitData.rawPrescriptionBlob?.vital_sign || {};
    let parsedVitals = rawVitals;
    if (typeof parsedVitals === 'string') {
      try { parsedVitals = JSON.parse(parsedVitals); } catch (e) { parsedVitals = {}; }
    }
    const emptyVitals = {
      weight: "", weight_unit: "kg", high_bp: "", low_bp: "", temperature: "", temperature_unit: "°F",
      pulse: "", respiratory_rate: "", height: "", height_unit: "cm", menstrual: "", glucose_level: "",
      blood_group: "", referred_by: "", allergy: "", spo2: "", bp_unit: "mmHg", bp_position: "",
      head_circumference: "", waist: "", hip: "", head_circumference_unit: "cm", waist_unit: "cm", hip_unit: "cm",
      bmi: "", bsa: "", waist_hip: "", quicki: "", child: "", meld: "", egfr: "", lmp: null, edo: null,
      medical_history_hindi: "", clinical_examination: "", diet_preferences: "", activity_level: "", notes: "",
    };
    const newVitals = { ...emptyVitals };
    if (parsedVitals && typeof parsedVitals === 'object') {
      Object.keys(parsedVitals).forEach(key => {
        const val = parsedVitals[key];
        if (val !== null && val !== undefined && val !== '') {
          newVitals[key] = val;
        }
      });
    }
    setVitalSign(prev => ({ ...prev, ...newVitals }));
    try {
      vitalsForm?.setFieldsValue?.(newVitals);
    } catch (e) {}

    isPrescriptionSubmittedRef.current = false;

    // 3. Complaints / Symptoms
    if (v.complaints && v.complaints.length > 0) {
      setSelectedSymptoms(v.complaints.map((c, idx) => typeof c === 'object' ? c : { symptomes: c, label: c, name: c, id: `complaint-${idx}` }));
    }

    // 4. Findings / Observations
    if (v.findings && v.findings.length > 0) {
      const fItems = v.findings.map(f => typeof f === 'object' ? f : { label: f, name: f, value: f });
      setFindings(fItems);
      setFindingsTagList(v.findings);
    }

    // 5. Diagnosis
    if (v.diagnosis && v.diagnosis.length > 0) {
      setSelectedDiagnosis(v.diagnosis.map((d, idx) => typeof d === 'object' ? d : { symptomes: d, label: d, name: d, id: `diagnosis-${idx}` }));
    }

    // 6. Medicines (Prescription) - mark each as _autoSelectedOnce so ML does not overwrite
    if (v.medicines && v.medicines.length > 0) {
      const mapped = mapVisitMedicinesToPrescription(v.medicines).map(m => ({ ...m, _autoSelectedOnce: true }));
      setPrescription(mapped);
    }

    // 7. Investigations
    if (v.investigations && v.investigations.length > 0) {
      const invRows = v.investigations.map(inv => ({
        id: inv.id || generateId(),
        parameter: inv.parameter || inv.name || '',
        result: inv.result || '',
        unit: inv.unit || '',
        ref_range: inv.ref_range || inv.reference_range || '',
        isNewParameter: false,
      }));
      setInvestigations(invRows);
    }

    // 8. Advice
    if (v.advice && v.advice.length > 0) {
      setAdvice(v.advice);
    }

    // 9. Instructions
    if (v.instructions && v.instructions.length > 0) {
      setInstruction(v.instructions);
    }

    // 10. Diagnostics / Tests for next visit
    if (v.tests_for_next_visit && v.tests_for_next_visit.length > 0) {
      setLabTest(v.tests_for_next_visit.map((t, idx) => typeof t === 'object' ? t : { label: t, name: t, id: `test-${idx}` }));
    }

    // 11. Follow-up & Notes
    if (v.follow_up_date) {
      const pDate = dayjs(v.follow_up_date);
      if (pDate.isValid()) {
        setSelectedDate(pDate);
        setSelectedFollowUp(-1);
      }
    }
    if (v.followup_note) {
      setFollowupNote(v.followup_note);
    }
    if (v.medicinal_note) {
      setMedicinalNote({ note: v.medicinal_note, show: true });
    }

    // 12. Summary
    const tSummary = extractSummaryString(v.summary || v.summary_text || v.ml_summary || v.raw?.summary || v.raw?.summary_text);
    if (tSummary) {
      setSummaryText(tSummary);
    }

    try {
      sessionStorage.removeItem("lastCaseData");
    } catch (e) {}

    message.success("Last visit data loaded successfully");
    setVisitHistoryModalOpen(false);
  };
  const fallbackCopyToClipboard = (text) => {
    try {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.left = "-9999px";
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      message.success("All visit details copied to clipboard!");
    } catch (e) {
      console.error("Clipboard copy failed:", e);
      message.error("Failed to copy visit details to clipboard");
    }
  };

  const handleCopyVisitAll = (visitData) => {
    if (!visitData) return;
    const v = parsePrescriptionToVisit(visitData.raw || visitData) || visitData;

    // 1. Medical History - replace all existing
    if (v.medical_history) {
      const parsed = parseMedicalHistoryItems(v.medical_history);
      if (parsed.length > 0) {
        const items = parsed.map((m, idx) => ({ label: m, name: m, id: `med-${idx}-${Date.now()}`, category_id: null }));
        setSelectedMedicalHistoryMostUsed(items);
        setSavedMedicalHistoryMostUsed(items);
      } else {
        setSelectedMedicalHistoryMostUsed([]);
        setSavedMedicalHistoryMostUsed([]);
      }
    }

    isPrescriptionSubmittedRef.current = false;
    // 2. Vitals - cleanly overwrite existing vitals with the visit's vitals
    const rawVitals = visitData.vitals || v.vitals || visitData.raw?.vital_sign || visitData.raw?.vitals || visitData.rawPrescriptionBlob?.vital_sign || {};
    let parsedVitals = rawVitals;
    if (typeof parsedVitals === 'string') {
      try { parsedVitals = JSON.parse(parsedVitals); } catch (e) { parsedVitals = {}; }
    }
    const emptyVitals = {
      weight: "", weight_unit: "kg", high_bp: "", low_bp: "", temperature: "", temperature_unit: "°F",
      pulse: "", respiratory_rate: "", height: "", height_unit: "cm", menstrual: "", glucose_level: "",
      blood_group: "", referred_by: "", allergy: "", spo2: "", bp_unit: "mmHg", bp_position: "",
      head_circumference: "", waist: "", hip: "", head_circumference_unit: "cm", waist_unit: "cm", hip_unit: "cm",
      bmi: "", bsa: "", waist_hip: "", quicki: "", child: "", meld: "", egfr: "", lmp: null, edo: null,
      medical_history_hindi: "", clinical_examination: "", diet_preferences: "", activity_level: "", notes: "",
    };
    const newVitals = { ...emptyVitals };
    if (parsedVitals && typeof parsedVitals === 'object') {
      Object.keys(parsedVitals).forEach(key => {
        const val = parsedVitals[key];
        if (val !== null && val !== undefined && val !== '') {
          newVitals[key] = val;
        }
      });
    }
    setVitalSign(prev => ({ ...prev, ...newVitals }));

    // 3. Complaints / Symptoms - replace existing
    if (v.complaints && v.complaints.length > 0) {
      setSelectedSymptoms(v.complaints.map((c, idx) => typeof c === 'object' ? c : { symptomes: c, label: c, name: c, id: `complaint-${idx}` }));
    } else {
      setSelectedSymptoms([]);
    }

    // 4. Findings - replace existing
    if (v.findings && v.findings.length > 0) {
      const fItems = v.findings.map(f => typeof f === 'object' ? f : { label: f, name: f, value: f });
      setFindings(fItems);
      setFindingsTagList(v.findings);
    } else {
      setFindings([]);
      setFindingsTagList([]);
    }

    // 5. Diagnosis - replace existing
    if (v.diagnosis && v.diagnosis.length > 0) {
      setSelectedDiagnosis(v.diagnosis.map((d, idx) => typeof d === 'object' ? d : { symptomes: d, label: d, name: d, id: `diagnosis-${idx}` }));
    } else {
      setSelectedDiagnosis([]);
    }

    // 6. Medicines - replace existing
    if (v.medicines && v.medicines.length > 0) {
      setPrescription(mapVisitMedicinesToPrescription(v.medicines));
    } else {
      setPrescription([]);
    }

    // 7. Investigations - replace existing
    if (v.investigations && v.investigations.length > 0) {
      setInvestigations(v.investigations);
    } else {
      setInvestigations([]);
    }

    // 8. Advice - replace existing
    if (v.advice && (Array.isArray(v.advice) ? v.advice.length > 0 : v.advice)) {
      setAdvice(Array.isArray(v.advice) ? v.advice : [v.advice]);
    } else {
      setAdvice([]);
    }

    // 9. Instructions - replace existing
    if (v.instructions && (Array.isArray(v.instructions) ? v.instructions.length > 0 : v.instructions)) {
      setInstruction(Array.isArray(v.instructions) ? v.instructions : [v.instructions]);
    } else {
      setInstruction([]);
    }

    // 10. Tests for next visit - replace existing
    if (v.tests_for_next_visit && v.tests_for_next_visit.length > 0) {
      setLabTest(v.tests_for_next_visit.map((t, idx) => typeof t === 'object' ? t : { label: t, name: t, id: `test-${idx}` }));
    } else {
      setLabTest([]);
    }

    // 11. Follow-up & Revisit (replace)
    if (v.followup_note !== undefined) {
      setFollowupNote(v.followup_note || "");
    }
    if (v.follow_up_date || v.next_follow_up_date || v.revisit) {
      const fDate = v.follow_up_date || v.next_follow_up_date || v.revisit;
      if (fDate && dayjs(fDate).isValid()) {
        setSelectedDate(dayjs(fDate));
        setSelectedFollowUp(-1);
      }
    }

    // 12. Medicinal note (replace)
    if (v.medicinal_note !== undefined) {
      setMedicinalNote({ note: v.medicinal_note || "", show: Boolean(v.medicinal_note) });
    }

    // 13. Summary
    const tSummary = extractSummaryString(v.summary || v.summary_text || v.ml_summary || v.raw?.summary || v.raw?.summary_text);
    if (tSummary) {
      setSummaryText(tSummary);
    }

    setVisitHistoryModalOpen(false);
    message.success("All visit details copied to prescription successfully!");
  };


  const extractNumericIds = (items) => {
    if (!items) return [];
    const list = Array.isArray(items) ? items : [items];
    return list
      .map(item => {
        if (item === null || item === undefined) return null;
        if (typeof item === 'number' && Number.isInteger(item) && item > 0 && item < 1000000000) return item;
        if (typeof item === 'string' && /^\d+$/.test(item.trim())) {
          const n = parseInt(item.trim(), 10);
          if (n > 0 && n < 1000000000) return n;
        }
        if (typeof item === 'object') {
          const candidate = item.id ?? item.pk ?? item.backendId ?? item.medicine_id;
          if (typeof candidate === 'number' && Number.isInteger(candidate) && candidate > 0 && candidate < 1000000000) return candidate;
          if (typeof candidate === 'string' && /^\d+$/.test(candidate.trim())) {
            const n = parseInt(candidate.trim(), 10);
            if (n > 0 && n < 1000000000) return n;
          }
        }
        return null;
      })
      .filter((id) => id !== null && id > 0);
  };
  const handleSaveVisitAsTemplate = (visitData) => {
    if (!visitData) return;
    const v = parsePrescriptionToVisit(visitData.raw || visitData) || visitData;
    const raw = visitData.raw || visitData;

    let defaultName = `Template - ${v.date ? dayjs(v.date).format('DD MMM YYYY') : dayjs().format('DD MMM YYYY')}`;
    let enteredName = defaultName;

    Modal.confirm({
      title: 'Save Visit as Prescription Template',
      icon: <SaveOutlined style={{ color: '#01549A' }} />,
      content: (
        <div style={{ marginTop: '12px' }}>
          <p style={{ fontSize: '13px', color: '#475569', marginBottom: '8px' }}>
            Enter a template name to save this visit's medicines, diagnosis, symptoms, and instructions to your templates:
          </p>
          <Input
            defaultValue={defaultName}
            placeholder="Template name..."
            onChange={(e) => { enteredName = e.target.value; }}
            style={{ borderRadius: '6px' }}
          />
        </div>
      ),
      okText: 'Save Template',
      cancelText: 'Cancel',
      okButtonProps: { style: { background: '#01549A', borderColor: '#01549A', borderRadius: '6px' } },
      cancelButtonProps: { style: { borderRadius: '6px' } },
      onOk: async () => {
        const title = (enteredName || '').trim();
        if (!title) {
          message.warning('Please enter a valid template name');
          return Promise.reject();
        }

        try {
          let pObj = raw?.prescription;
          if (typeof pObj === 'string') {
            try { pObj = JSON.parse(pObj); } catch (e) {}
          }
          if (!pObj && raw?.prescription_data) {
            pObj = typeof raw.prescription_data === 'string' ? JSON.parse(raw.prescription_data) : raw.prescription_data;
          }
          if (!pObj && raw?.rawPrescriptionBlob) {
            pObj = raw.rawPrescriptionBlob?.prescription || raw.rawPrescriptionBlob;
          }

          const medIds = extractNumericIds(pObj?.prescription || raw?.medicine || v.medicines);
          const symptomIds = extractNumericIds(pObj?.symptom_ids || pObj?.symptoms || raw?.symptoms || v.complaints);
          const diagnosisIds = extractNumericIds(pObj?.diagnosis_ids || pObj?.diagnosis || raw?.diagnosis || v.diagnosis);
          const labTestIds = extractNumericIds(pObj?.lab_test || raw?.lab_test || v.tests_for_next_visit || v.investigations);

          const rawDoctor = raw?.doctor || selectedDoctor;
          let doctorId = null;
          if (typeof rawDoctor === 'object' && rawDoctor !== null) {
            doctorId = rawDoctor.id ?? rawDoctor.pk ?? rawDoctor.doctor_id;
          } else if (rawDoctor) {
            doctorId = rawDoctor;
          }
          if (!doctorId && selectedDoctor) {
            doctorId = typeof selectedDoctor === 'object' ? (selectedDoctor.id || selectedDoctor.pk) : selectedDoctor;
          }
          if (!doctorId) {
            doctorId = localStorage.getItem('doctor_id') || localStorage.getItem('selectedDoctor');
          }
          const finalDoctorId = parseInt(doctorId, 10);

          const rawAdvice = pObj?.advice || raw?.advice || v.advice;
          const adviceStr = Array.isArray(rawAdvice) ? rawAdvice.join(', ') : (rawAdvice ? String(rawAdvice) : '');

          const rawInstruction = pObj?.instruction || raw?.instruction || v.instructions;
          const instructionStr = Array.isArray(rawInstruction) ? rawInstruction.join(', ') : (rawInstruction ? String(rawInstruction) : '');

          let observationArr = [];
          const rawObs = pObj?.observation || pObj?.findings || raw?.observation_str || raw?.findings || v?.findings;
          if (Array.isArray(rawObs)) {
            observationArr = rawObs
              .map(f => typeof f === 'object' && f !== null ? (f.label || f.name || f.value || '') : String(f || ''))
              .filter(Boolean);
          } else if (rawObs && typeof rawObs === 'string' && rawObs.trim()) {
            observationArr = [rawObs.trim()];
          }

          const formData = {
            template_name: title,
            doctor: !isNaN(finalDoctorId) && finalDoctorId > 0 ? finalDoctorId : doctorId,
            medicine: medIds,
            symptoms: symptomIds,
            diagnosis: diagnosisIds,
            lab_test: labTestIds,
            advice: adviceStr,
            instruction: instructionStr,
            observation_str: observationArr,
          };

          await axios.post('/apiV1/prescription-template/', formData);
          message.success(`Template "${title}" saved successfully!`);
          setTemplateAdded(true);
        } catch (err) {
          console.error('Error saving visit template:', err);
          const errData = err?.response?.data;
          let errMsg = 'Failed to save template';
          if (typeof errData === 'string') {
            errMsg = errData;
          } else if (errData && typeof errData === 'object') {
            if (errData.message) errMsg = errData.message;
            else if (errData.detail) errMsg = errData.detail;
            else {
              const fieldErrors = Object.entries(errData)
                .map(([k, val]) => `${k}: ${Array.isArray(val) ? val.join(', ') : val}`);
              if (fieldErrors.length > 0) errMsg = fieldErrors.join(' | ');
            }
          }
          message.error(errMsg);
          return Promise.reject(err);
        }
      }
    });
  };

  const [history, setHistory] = useState([]);
  const [pastMedsModal, setPastMedsModal] = useState(false);
  const [pastMedsHistory, setPastMedsHistory] = useState([]);
  const [pastMedsLoading, setPastMedsLoading] = useState(false);
  // Generic past-section modal (complaints / diagnosis / advice / investigations)
  const [pastSectionModal, setPastSectionModal] = useState({ open: false, section: null, title: '', data: [], loading: false });
  const [patientPrescriptionHistory, setPatientPrescriptionHistory] = useState(null);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [templateDrawer, setTemplateDrawer] = useState(false);
  const [referredDoctor, setReferredDoctor] = useState();

  useEffect(() => {
    if (referredDoctor?.name) {
      setVitalSign(prev => ({
        ...prev,
        referred_by: referredDoctor.name
      }));
    }
  }, [referredDoctor]);
  const [medicinalNote, setMedicinalNote] = useState({
    note: "",
    show: false,
  });
  const [noteSuggestions, setNoteSuggestions] = useState([]);
  const [noteSuggestionsLoading, setNoteSuggestionsLoading] = useState(false);
  const [selectedMedicineGroup, setSelectedMedicineGroup] = useState([]);
  const [emrSettings, setEmrSettings] = useState({});
  const [emrSettingsLoading, setEmrSettingsLoading] = useState(true);

  const [_medicalHistoryConfig, setMedicalHistoryConfig] = useState(null);
  const [medicalHistoryConfigLoading, setMedicalHistoryConfigLoading] = useState(false);
  const [vitalsLoading, setVitalsLoading] = useState(false);
  const [vitalsError, setVitalsError] = useState(null);
  const [vitalSign, setVitalSign] = useState({
    weight: "",
    weight_unit: "",
    high_bp: "",
    low_bp: "",
    temperature: "",
    temperature_unit: "",
    pulse: "",
    respiratory_rate: "",
    height: "",
    height_unit: "",
    menstrual: "",
    glucose_level: "",
    blood_group: "",
    referred_by: "",
    medical_history: "",
    allergy: "",
    spo2: "",
    bp_unit: "",
    bp_position: "",
    head_circumference: "",
    waist: "",
    hip: "",
    head_circumference_unit: "",
    waist_unit: "",
    hip_unit: "",
    bmi: "",
    bsa: "",
    waist_hip: "",
    quicki: "",
    child: "",
    meld: "",
    egfr: "",
    lmp: null,
    edo: null,
    medical_history_hindi: "",
    clinical_examination: "",
    diet_preferences: "",
    activity_level: "",
    notes: "",
  });

  const [findings, setFindings] = useState([]);
  const isSavingVitalsRef = useRef(false); // Guard to prevent duplicate API calls
  const vitalsFromApiRef = useRef(null); // Tracks vitals snapshot loaded from API — auto-save skips if unchanged
  const navigationTimeoutRef = useRef(null); // Used for section auto-navigation after close
  const [_medicalHistoryCategories, _setMedicalHistoryCategories] = useState(null);
  const [_medicalHistoryCategoriesLoading, _setMedicalHistoryCategoriesLoading] = useState(false);
  const [, setEmrSettingsError] = useState(false);

  const [_adviceSuggestionsEnabled] = useState(true);

  const scrollContainerRef = useRef(null);

  const clinicNotesRef = useRef(null);
  const medicinesRef = useRef(null);
  const followUpRef = useRef(null);
  const diagnosticRef = useRef(null);
  const investigationsRef = useRef(null);

  const complaintsRef = useRef(null);
  const complaintsGroupsRef = useRef(null);
  const medicalHistoryRef = useRef(null);
  const vitalSignsRef = useRef(null);
  const diagnosisRef = useRef(null);
  const findingsRef = useRef(null);
  const summaryRef = useRef(null);
  const summaryTextAreaRef = useRef(null);

  const medicineListRef = useRef(null);
  const medicineNotesRef = useRef(null);
  const medicineSearchRef = useRef(null);

  const followUpDateRef = useRef(null);
  const adviceRef = useRef(null);
  const instructionsRef = useRef(null);

  const diagnosticTestsRef = useRef(null);
  const smartSuggestDebounceRef = useRef(null);
  const basePayloadRef = useRef(null);
  const cascadeDebounceRef = useRef(null);
  const triggerCascadingPredictionRef = useRef(null);
  const repredictDebounceRef = useRef(null);
  const findingsRepredictDebounceRef = useRef(null);

  const [findingsSearchField, setFindingsSearchField] = useState("");
  const [_findingsSearchOptions, setFindingsSearchOptions] = useState([]);
  const [_findingsSearchLoading, setFindingsSearchLoading] = useState(false);
  const [isFindingsSynonymMode, setIsFindingsSynonymMode] = useState(false);
  const [findingsSynonymsLoading, setFindingsSynonymsLoading] = useState(false);
  const [isDiagnosisSynonymMode, setIsDiagnosisSynonymMode] = useState(false);
  const [diagnosisSynonymsLoading, setDiagnosisSynonymsLoading] = useState(false);
  const [_medicalHistorySearchResults, setMedicalHistorySearchResults] = useState([]);
  const [selectedMedicalHistoryMostUsed, setSelectedMedicalHistoryMostUsed] = useState([]);
  const [savedMedicalHistoryMostUsed, setSavedMedicalHistoryMostUsed] = useState([]);
  const [selectedMedicalHistoryGroups, setSelectedMedicalHistoryGroups] = useState([]);
  const [medicalHistorySaving, setMedicalHistorySaving] = useState(false);

  const prevMedicalHistoryMostUsedRef = useRef([]);
  const prevMedicalHistoryGroupsRef = useRef([]);
  const hasUnsavedMedicalHistoryChangesRef = useRef(false);
  const isSavingMedicalHistoryRef = useRef(false);

  // NEW: Medical History Catalog API state
  const [_medicalHistoryCatalog, setMedicalHistoryCatalog] = useState(null);
  const [categories, setCategories] = useState([]);
  const [allChips, setAllChips] = useState([]);
  const [catalogLoading, setCatalogLoading] = useState(false);
  const [_catalogError, setCatalogError] = useState(null);
  const [globalSearchResults, setGlobalSearchResults] = useState({});
  const [isSearching, setIsSearching] = useState(false);
  const [showAddQuestionModal, setShowAddQuestionModal] = useState(false);
  const [addQuestionInitialCategory, setAddQuestionInitialCategory] = useState("custom");
  const [addQuestionChipLabel, setAddQuestionChipLabel] = useState("");
  const [t2dmModalOpen, setT2dmModalOpen] = useState(false);
  const [medicalHistoryT2dmDetail, setMedicalHistoryT2dmDetail] = useState({
    durationSince: null,
    secondaryYesNo: null,
    notes: "",
  });
  const [hypertensionModalOpen, setHypertensionModalOpen] = useState(false);
  const [allergicInformationModalOpen, setAllergicInformationModalOpen] = useState(false);
  const [medicalHistoryAllergicInformationDetail, setMedicalHistoryAllergicInformationDetail] = useState({
    severity: null,
    notes: "",
  });
  const [medicalHistoryHypertensionDetail, setMedicalHistoryHypertensionDetail] = useState({
    familyMembers: [],
    customMembers: [],
    notes: "",
  });
  const [drinkingWaterModalOpen, setDrinkingWaterModalOpen] = useState(false);
  const [medicalHistoryDrinkingWaterDetail, setMedicalHistoryDrinkingWaterDetail] = useState({
    since: "",
    sinceUnit: "Years",
    frequencyOption: "Days",
    frequencyValue: "",
    status: "Yes",
    quantity: "",
    notes: "",
  });
  const [diabetesMellitusModalOpen, setDiabetesMellitusModalOpen] = useState(false);
  const [medicalHistoryDiabetesMellitusDetail, setMedicalHistoryDiabetesMellitusDetail] = useState({
    location: "",
    state: "To rule out",
    notes: "",
    moreOptions: [],
  });
  const [stomachPainModalOpen, setStomachPainModalOpen] = useState(false);
  const [medicalHistoryStomachPainDetail, setMedicalHistoryStomachPainDetail] = useState({
    sufferingSince: "",
    severity: "Mild",
    notes: "",
  });

  const [compositionSearchField, setCompositionSearchField] = useState("");
  const [compositionSearchResults, setCompositionSearchResults] = useState([]);
  const [compositionSearchLoading, setCompositionSearchLoading] = useState(false);

  const [clinicTimings, setClinicTimings] = useState([]);

  const [, setLastPrescriptionData] = useState(null);
  const [dataSource, setDataSource] = useState(null);
  const [, setLoadingLastCase] = useState(false);

  const _validateSymptomInput = (input) => {
    const validRegex = /^[A-Za-z0-9 @#Ã‚Â£_&\-?/)(.,:]+$/;

    return validRegex.test(input);
  };

  const getEmrSetting = (section, property = 'show', defaultValue = true) => {
    if (emrSettingsLoading) return defaultValue;
    return emrSettings?.[section]?.[property] ?? defaultValue;
  };

  const scrollToSection = (sectionId, subsectionId = null) => {
    setActiveSection(subsectionId || sectionId);
    setSidebarOpen(false);

    const sectionRef = {
      'clinic-notes': clinicNotesRef,
      'medicines': medicinesRef,
      'investigations': investigationsRef,
      'follow-up': followUpRef,
      'diagnostic': diagnosticRef,
      'medical-history': medicalHistoryRef,
      'vital-signs': vitalSignsRef,
      'complaints': complaintsRef,
      'diagnosis': diagnosisRef,
      'findings': findingsRef,
      'medicine-list': medicineListRef,
      'medicine-notes': medicineNotesRef,
      'followup-date': followUpDateRef,
      'advice': adviceRef,
      'instructions': instructionsRef,
      'diagnostic-tests': diagnosticTestsRef
    }[subsectionId || sectionId];

    if (sectionRef && sectionRef.current) {
      sectionRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };


  const isDayOpen = useCallback((date) => {
    if (!clinicTimings || clinicTimings.length === 0) {
      return true;
    }

    const dayName = date.format('dddd');
    const dayTiming = clinicTimings.find(timing => timing.day === dayName);

    if (!dayTiming) {
      return true;
    }

    const isClosed = dayTiming.is_open === false || dayTiming.isOpen === false;

    return !isClosed;
  }, [clinicTimings]);

  const fetchEMRSettings = async () => {
    setEmrSettingsLoading(true);
    setEmrSettingsError(false);
    try {
      const response = await axios.get(`/apiV1/emr-settings/${selectedDoctor}/`);
      setEmrSettings(response.data);
      return response.data;
    } catch (error) {
      console.error("Error fetching EMR settings:", error);
      setEmrSettingsError(true);
      if (error?.response?.status !== 404) {
        message.error("Failed to fetch EMR settings");
      }

      const defaultSettings = {
        medical_history: { show: true },
        vitals: { show: true },
        symptoms: { show: true, mode: 'physician' },
        findings: { show: true },
        diagnosis: { show: true },
        medicines: { show: true },
        investigations: { show: true },
        diagnostics: { show: true },
        summary: { show: true },
        advice: { show: true },
        instructions: { show: true },
        next_follow_up: { show: true }
      };
      setEmrSettings(defaultSettings);
      return defaultSettings;
    } finally {
      setEmrSettingsLoading(false);
    }
  };

  const fetchMedicalHistoryConfig = useCallback(async () => {
    if (!selectedDoctor) return;
    setMedicalHistoryConfigLoading(true);
    try {
      if (!selectedMedicalHistoryGroups || selectedMedicalHistoryGroups.length === 0) {
        const groupsResponse = await medicalHistoryService.getGroups(selectedDoctor);
        if (groupsResponse?.selected_groups) {
          setSelectedMedicalHistoryGroups(groupsResponse.selected_groups);
          prevMedicalHistoryGroupsRef.current = [...groupsResponse.selected_groups];
        }
      }
    } catch (error) {
      console.warn("Failed to load medical history groups:", error);
    } finally {
      setMedicalHistoryConfigLoading(false);
    }
  }, [selectedDoctor, selectedMedicalHistoryGroups]);

  // Vitals are now patient data, not doctor configuration
  // Removed fetchVitalSettingsConfig - vitals loaded per patient instead

  const fetchMedicalHistoryCatalog = useCallback(async () => {
    if (!selectedDoctor) return;
    setCatalogLoading(true);
    setCatalogError(null);
    try {
      // Use optimized medical history service - get categories only
      const response = await medicalHistoryService.getCategories(selectedDoctor);

      if (response) {
        const data = response;
        setMedicalHistoryCatalog(data);

        // Transform categories for UI
        const categoryKeyMap = {
          'Medical Problems': 'medicalProblems',
          'Surgical History': 'surgicalHistory',
          'Family History': 'familyHistory',
          'Life Style': 'lifestyle',
          'Risk Factors': 'riskFactor',
          'Allergic Information': 'allergies',
          'Procedure': 'procedure',
          'Other Medical History': 'other',
          'Custom questions': 'custom'
        };

        // Group items by category
        const itemsByCategory = {};
        data.items.forEach(item => {
          const category = data.categories.find(cat => cat.key === item.category_id);
          if (category) {
            if (!itemsByCategory[category.label]) {
              itemsByCategory[category.label] = [];
            }
            itemsByCategory[category.label].push(item);
          }
        });

        const transformedCategories = data.categories.map(cat => ({
          key: categoryKeyMap[cat.label] || cat.label.toLowerCase().replace(/\s+/g, '_'),
          label: cat.label,
          type: 'chip_selection',
          options: (itemsByCategory[cat.label] || []).map(item => ({
            value: item.id,
            label: item.text
          }))
        }));

        setCategories(transformedCategories);

        // Transform all chips for search
        const allChipsList = data.items.map(item => ({
          ...item,
          category_id: item.category_id,
          category_name: data.categories.find(cat => cat.key === item.category_id)?.label,
          category_label: data.categories.find(cat => cat.key === item.category_id)?.label
        }));
        setAllChips(allChipsList);

        // Set most used items
        if (data.most_used && Array.isArray(data.most_used)) {
          // Do not overwrite patient's selected medical history with doctor's config/suggestions
        }

        return data;
      }
    } catch (error) {
      console.warn("Failed to load medical history catalog:", error);
      setCatalogError(error);
      return null;
    } finally {
      setCatalogLoading(false);
    }
  }, [selectedDoctor]);

  const searchMedicalHistoryGlobal = useCallback(async (query) => {
    if (!query || query.length < 1 || !selectedDoctor) return;

    setIsSearching(true);
    try {
      // Use optimized medical history service for search
      const response = await medicalHistoryService.searchItems(selectedDoctor, query, { limit_per_category: 15 });

      if (response) {
        console.log('Medical History Search API Response:', response);
        console.log('API Response results:', response.results);
        console.log('API Response total_found:', response.total_found);

        // Handle the actual API response structure with 'results' instead of 'results_by_category'
        const searchResults = {
          query: query,
          total_found: response.total_found || 0,
          results_by_category: response.results || {}
        };

        console.log('Processed Search Results:', searchResults);
        console.log('Results by category keys:', Object.keys(searchResults.results_by_category));
        Object.keys(searchResults.results_by_category).forEach(category => {
          console.log(`Category ${category} has ${searchResults.results_by_category[category]?.length || 0} items`);
        });

        setGlobalSearchResults(searchResults);
        return searchResults;
      }
    } catch (error) {
      console.error("Global search error:", error);

      // Fallback to local search
      const queryLower = query.toLowerCase();
      const filtered = allChips.filter(chip =>
        chip?.text?.toLowerCase().includes(queryLower) || chip?.label?.toLowerCase().includes(queryLower)
      );
      const fallback = {
        query: query,
        total_found: filtered.length,
        results_by_category: {
          medical_problems: {
            count: filtered.length,
            results: filtered.slice(0, 15)
          }
        }
      };
      setGlobalSearchResults(fallback);
      return fallback;
    } finally {
      setIsSearching(false);
    }
  }, [selectedDoctor, allChips]);

  const _fetchMedicalHistoryCategories = fetchMedicalHistoryCatalog;

  const fetchCalculatorConfig = useCallback(async () => {
    if (!selectedDoctor) return;
    try {
      const cached = localStorage.getItem(`calculator_configs_${selectedDoctor}`);
      if (cached) {
        try {
          const parsed = JSON.parse(cached);
          if (Array.isArray(parsed) && parsed.length) {
            setCalculatorConfigs(parsed);
          }
        } catch { }
      }

      const response = await axios.get(`/apiV1/calculator-config/${selectedDoctor}/`);
      if (response.data?.calculators && Array.isArray(response.data.calculators)) {
        const mergedConfigs = DEFAULT_CALCULATOR_CONFIGS.map(defaultCalc => {
          const savedCalc = response.data.calculators.find(c => c.id === defaultCalc.id);
          if (savedCalc && savedCalc.visible !== undefined) {
            return { ...defaultCalc, ...savedCalc };
          }
          return defaultCalc;
        });
        setCalculatorConfigs(mergedConfigs);
        localStorage.setItem(`calculator_configs_${selectedDoctor}`, JSON.stringify(mergedConfigs));
      }
      return response.data;
    } catch (error) {
      console.warn("Calculator config not found, using defaults:", error);
      return null;
    }
  }, [selectedDoctor]);



  const fetchComplaintsConfig = useCallback(async () => {
    if (!selectedDoctor) {
      console.warn("[Complaints] No selectedDoctor");
      return [];
    }

    setComplaintsConfigLoading(true);

    try {
      console.log(
        "[Complaints] Fetching groups for doctor:",
        selectedDoctor
      );

      const result = await fetchComplaintGroupsApi(selectedDoctor);

      console.log(
        "[Complaints] RAW group API response:",
        result
      );

      // Handle ALL possible response structures
      let groups = [];

      if (Array.isArray(result)) {
        groups = result;
      } else if (Array.isArray(result?.data?.groups)) {
        groups = result.data.groups;
      } else if (Array.isArray(result?.data)) {
        groups = result.data;
      } else if (Array.isArray(result?.groups)) {
        groups = result.groups;
      } else {
        groups = [];
      }

      console.log(
        "[Complaints] Parsed groups:",
        groups
      );

      // Always update state, even when empty
      setComplaintGroups(groups);

      // Build dropdown names
      const groupNames = groups
        .map((group) => {
          if (typeof group === "string") {
            return group;
          }

          return (
            group?.name ||
            group?.label ||
            group?.value ||
            ""
          );
        })
        .filter(Boolean);

      const uniqueGroupNames = [
        ...new Set(groupNames)
      ];

      console.log(
        "[Complaints] Dropdown group names:",
        uniqueGroupNames
      );

      // Update legacy options too
      COMPLAINT_GROUP_OPTIONS.length = 0;
      COMPLAINT_GROUP_OPTIONS.push(
        ...uniqueGroupNames
      );

      // Custom groups
      const customGroups = groups.filter(
        (group) =>
          typeof group === "object" &&
          group !== null &&
          (
            group.is_custom === true ||
            group.isCustom === true ||
            Array.isArray(group.complaints) ||
            Array.isArray(group.items)
          )
      );

      setCustomComplaintGroups(
        customGroups.map((group) => ({
          ...group,
          name:
            group.name ||
            group.label ||
            group.value ||
            "",
          complaints:
            group.complaints ||
            group.items ||
            [],
        }))
      );

      setComplaintsConfig({
        defaults: null,
        groups,
      });

      return groups;

    } catch (error) {
      console.error(
        "[Complaints] Failed to fetch complaint groups:",
        error
      );

      console.error(
        "[Complaints] Backend error:",
        error?.response?.data
      );

      console.error(
        "[Complaints] HTTP status:",
        error?.response?.status
      );

      setComplaintGroups([]);
      setCustomComplaintGroups([]);
      setComplaintsConfig(null);

      COMPLAINT_GROUP_OPTIONS.length = 0;

      return [];

    } finally {
      setComplaintsConfigLoading(false);
    }
  }, [selectedDoctor]);

  // Fetch finding defaults (backend-aligned approach)
  const fetchFindingDefaults = useCallback(async () => {
    if (!selectedDoctor) return;
    setFindingsConfigLoading(true);
    try {
      // const defaultsData = await getFindingDefaultsApi(selectedDoctor);

      // if (defaultsData && defaultsData.success && defaultsData.data) {
      //   const findingNames = defaultsData.data.default_findings.map(f => f.label || f.name || f.value || f);
      //   setFindingOptions(findingNames);
      // }

      setFindingsConfig({
        defaults: null
      });

      return null;
    } catch (error) {
      console.warn("Finding defaults not found, using fallback:", error);
      setFindingsConfig(null);
      return null;
    } finally {
      setFindingsConfigLoading(false);
    }
  }, [selectedDoctor]);

  const buildFindingsContextPayload = useCallback(() => {
    return {
      patient_id: patient?.id,
      complaints: (selectedSymptoms || []).map((item) => ({
        id: item?.id,
        label: item?.symptomes || item?.label || item?.name || '',
        severity: symptomSeverityData?.[item?.id]?.severity,
        duration: symptomSeverityData?.[item?.id]?.facing_since,
      })).filter((item) => item.label),
      medical_history: (selectedMedicalHistoryMostUsed || []).map((item) => ({
        id: item?.id || item,
        label: typeof item === 'string' ? item : (item?.label || item?.name || item?.medicalHistory || ''),
        category: item?.category || 'medical_problems',
      })).filter((item) => item.label),
      vital_signs: {
        blood_pressure: [vitalSign?.low_bp, vitalSign?.high_bp].filter(Boolean).join('/'),
        heart_rate: vitalSign?.pulse || null,
        temperature: vitalSign?.temperature || null,
        oxygen_saturation: vitalSign?.spo2 || null,
        bmi: vitalSign?.bmi || null,
      },
      patient_context: {
        age: patient?.age || (patient?.dob ? calculateAge(patient.dob) : null),
        gender: patient?.gender || null,
        bmi: vitalSign?.bmi || null,
      },
      current_findings: (findings || []).map((item) => typeof item === 'string' ? item : item?.label || item?.name || '').filter(Boolean),
    };
  }, [selectedMedicalHistoryMostUsed, selectedSymptoms, symptomSeverityData, vitalSign, patient, findings]);

  const fetchFindingsMlSuggestions = useCallback(async () => {
    return fetchFindingsMlSuggestionsRef.current?.();
  }, []);

  // Fetch diagnosis defaults (backend-aligned approach)
  const fetchDiagnosisDefaults = useCallback(async () => {
    if (!selectedDoctor) return;
    setDiagnosisConfigLoading(true);
    try {
      // const defaultsData = await getDiagnosisDefaults(selectedDoctor);

      // const fetchedData = defaultsData?.data?.default_diagnoses || defaultsData?.defaults || [];

      // if (fetchedData && fetchedData.length > 0) {
      //   // We now pass the objects directly so the UI can use the 'category' field for grouping.
      //   setDiagnosisOptions(fetchedData);
      // }

      setDiagnosisConfig({
        defaults: null
      });

      return null;
    } catch (error) {
      console.warn("Diagnosis defaults not found, using fallback:", error);
      setDiagnosisConfig(null);
      return null;
    } finally {
      setDiagnosisConfigLoading(false);
    }
  }, [selectedDoctor]);

  const buildComplaintContextPayload = useCallback(() => {
    const medicalHistory = (selectedMedicalHistoryMostUsed || []).map((item) => ({
      id: item?.id || item,
      label: typeof item === 'string' ? item : (item?.label || item?.name || item?.medicalHistory || ''),
      category: item?.category || 'medical_problems',
    })).filter((item) => item.label);

    return {
      patient_id: patient?.id,
      medical_history: medicalHistory,
      vital_signs: {
        blood_pressure: [vitalSign?.low_bp, vitalSign?.high_bp].filter(Boolean).join('/'),
        heart_rate: vitalSign?.pulse || null,
        temperature: vitalSign?.temperature || null,
        blood_glucose: vitalSign?.glucose_level || null,
        bmi: vitalSign?.bmi || null,
      },
      patient_context: {
        age: patient?.age || (patient?.dob ? calculateAge(patient.dob) : null),
        gender: patient?.gender || null,
        bmi: vitalSign?.bmi || null,
      },
      current_complaints: (selectedSymptoms || []).map((item) => item?.symptomes || item?.label || item?.name || '').filter(Boolean),
      current_findings: (findings || []).map((item) => typeof item === 'string' ? item : item?.label || item?.name || '').filter(Boolean),
      previous_sections_data: {
        complaints: selectedSymptoms,
        medicalHistory: selectedMedicalHistoryMostUsed,
        vitalSigns: vitalSign,
      },
    };
  }, [selectedMedicalHistoryMostUsed, selectedSymptoms, vitalSign, patient, findings]);

  const fetchComplaintMlSuggestions = useCallback(async () => {
    return fetchComplaintMlSuggestionsRef.current?.();
  }, []);


  const fetchComplaintPatternAnalysis = useCallback(async () => {
    if (!selectedDoctor) return;

    try {
      const response = await fetchComplaintPatternAnalysisApi(selectedDoctor, {
        complaints: (selectedSymptoms || []).map((item) => item?.symptomes || item?.label || item?.name || '').filter(Boolean),
        medical_history: (selectedMedicalHistoryMostUsed || []).map((item) =>
          typeof item === 'string' ? item : (item?.label || item?.name || item?.medicalHistory || '')
        ).filter(Boolean),
        patient_context: {
          age: patient?.age || (patient?.dob ? calculateAge(patient.dob) : null),
          gender: patient?.gender || null,
        },
      });

      setComplaintPatternAnalysis(response?.data || null);
    } catch (error) {
      console.warn('Complaint pattern analysis unavailable:', error);
      setComplaintPatternAnalysis(null);
    }
  }, [selectedDoctor, selectedSymptoms, selectedMedicalHistoryMostUsed, patient]);

  const fetchDiagnosisMlSuggestions = useCallback(async () => {
    return fetchDiagnosisMlSuggestionsRef.current?.();
  }, []);

  const fetchMedicineTypes = useCallback(async () => {
    const defaultTypes = ["TAB", "CAP", "SYP", "INJ", "DROP", "OINT", "CREAM", "GEL", "LOTION", "POWDER", "SPRAY", "SOL", "SUSP", "CON", "OTHER"];
    try {
      const typesData = await getMedicineTypesApi();

      if (typesData && typesData.success && typesData.data && typesData.data.types && typesData.data.types.length > 0) {
        // Normalize to uppercase format for consistency with existing code
        const normalizedTypes = typesData.data.types.map(type => type.code || type.label || type.value || type);
        setMedicineTypeOptions(normalizedTypes);
        return normalizedTypes;
      }

      setMedicineTypeOptions(defaultTypes);
      return defaultTypes;
    } catch (error) {
      console.warn("Medicine types not found, using fallback:", error);
      setMedicineTypeOptions(defaultTypes);
      return defaultTypes;
    }
  }, []);

  // Fetch duration configuration (backend-aligned approach)
  const fetchDurationConfig = useCallback(async () => {
    try {
      const durationData = await getDurationConfigApi();

      if (durationData && durationData.success && durationData.data) {
        const durationTypes = durationData.data.duration_types.map(type => type.code || type.label || type.value || type);
        setDurationTypes(durationTypes);
        setDefaultDuration(durationData.data.default_duration || "days");
      }

      return durationData?.data?.duration_types || [];
    } catch (error) {
      console.warn("Duration config not found, using fallback:", error);
      return [];
    }
  }, []);

  // Fetch medicine instructions (backend-aligned approach)
  const fetchMedicineInstructions = useCallback(async () => {
    if (!selectedDoctor) return;
    try {
      const instructionsData = await getMedicineInstructionsApi(selectedDoctor);

      if (instructionsData && instructionsData.success && instructionsData.data) {
        const masterInstructions = instructionsData.data.default_instructions || [];
        const customInstructions = instructionsData.data.doctor_custom || [];

        // Combine master and custom instructions
        const allInstructions = [...masterInstructions, ...customInstructions];
        const instructionLabels = allInstructions.map(inst => inst.label || inst.code || inst.value || inst);
        setInstructionOptions(instructionLabels);
      }

      return instructionsData?.data || {};
    } catch (error) {
      console.warn("Medicine instructions not found, using fallback:", error);
      return {};
    }
  }, [selectedDoctor]);

  // Fetch medicine column configuration (backend-aligned approach)
  const fetchMedicineColumnConfig = useCallback(async () => {
    if (!selectedDoctor) return;
    const defaultColumns = [
      // Default non-configurable columns (always visible)
      { id: "type", label: "Type", visible: true, sequence: 0, required: true, editable: false },
      { id: "drug", label: "Drug", visible: true, sequence: 1, required: true, editable: false },
      { id: "dosage_frequency", label: "Dosage Frequency", visible: true, sequence: 2, required: true, editable: false },
      { id: "instructions", label: "Instructions", visible: true, sequence: 3, required: true, editable: false },
      { id: "duration_type", label: "Duration Type", visible: true, sequence: 4, required: true, editable: false },
      { id: "duration", label: "Duration", visible: true, sequence: 5, required: true, editable: false },

      // Configurable columns (can be toggled in medicine column configuration)
      { id: "date_range", label: "Date Range", visible: false, sequence: 6, required: false, editable: true },
      { id: "unit", label: "Unit", visible: false, sequence: 7, required: false, editable: true },
      { id: "quantity", label: "Quantity", visible: false, sequence: 8, required: false, editable: true },
      { id: "internal_notes", label: "Internal Notes", visible: false, sequence: 9, required: false, editable: true },
      { id: "route", label: "Route of Administration", visible: false, sequence: 11, required: false, editable: true }
    ];

    try {
      const columnConfigData = await getMedicineColumnConfigApi(selectedDoctor);

      if (columnConfigData) {
        const rawColumns = columnConfigData.columns || columnConfigData.data?.columns || [];
        if (rawColumns && rawColumns.length > 0) {
          const rawColMap = new Map(rawColumns.filter(c => c && c.id).map(col => [col.id, col]));

          // Merge rawColumns into defaultColumns to be resilient to missing columns
          const mergedColumns = defaultColumns.map(defCol => {
            const rawCol = rawColMap.get(defCol.id);
            if (rawCol) {
              return {
                ...defCol,
                visible: rawCol.visible !== undefined ? rawCol.visible : defCol.visible,
                sequence: rawCol.sequence !== undefined ? rawCol.sequence : defCol.sequence
              };
            }
            return defCol;
          });

          // Sort based on sequence
          mergedColumns.sort((a, b) => (a.sequence ?? 0) - (b.sequence ?? 0));

          setMedicineColumns(mergedColumns);
          return mergedColumns;
        }
      }

      throw new Error("Empty or invalid columns configuration returned by API");
    } catch (error) {
      console.warn("Medicine column config not found, using fallback:", error);
      setMedicineColumns(defaultColumns);
      return defaultColumns;
    }
  }, [selectedDoctor]);

  // Fetch groups for other sections (backend may not support these yet)
  const fetchFindingGroups = useCallback(async () => {
    try {
      const docId = selectedDoctor || 'default';
      const saved = localStorage.getItem(`emr_custom_finding_groups_${docId}`) ||
                    localStorage.getItem('emr_custom_finding_groups_global') ||
                    localStorage.getItem('custom_finding_groups');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setCustomFindingGroups(prev => {
            const map = new Map();
            [...prev, ...parsed].forEach(g => {
              const k = (g?.name || g?.label || g?.value || '').trim();
              if (k && !map.has(k)) map.set(k, g);
            });
            return Array.from(map.values());
          });
        }
      }
    } catch (e) {}

    if (!selectedDoctor) return;
    try {
      const groups = await fetchFindingGroupsApi(selectedDoctor);
      const groupList = Array.isArray(groups) ? groups : (groups?.groups || groups?.data || groups?.results || []);
      if (groupList && groupList.length > 0) {
        setFindingGroups(groupList);
        const groupNames = groupList.map(g => (g.name || g.label || g.value || g || '').trim()).filter(Boolean);
        const uniqueGroupNames = [...new Set(groupNames)];
        FINDING_GROUP_OPTIONS.length = 0;
        FINDING_GROUP_OPTIONS.push(...uniqueGroupNames);
      }
    } catch {
      // Keep existing groups
    }
  }, [selectedDoctor]);

  const fetchDiagnosisGroups = useCallback(async () => {
    if (!selectedDoctor) return;
    try {
      const groups = await getDiagnosisGroups(selectedDoctor);
      if (groups && groups.length > 0) {
        setDiagnosisGroups(groups);
        const groupNames = groups.map(g => g.name || g.label || g.value || g);
        // Deduplicate group names
        const uniqueGroupNames = [...new Set(groupNames)];
        DIAGNOSIS_GROUP_OPTIONS.length = 0;
        DIAGNOSIS_GROUP_OPTIONS.push(...uniqueGroupNames);
      }
    } catch {
      setDiagnosisGroups([]);
    }
  }, [selectedDoctor]);

  const fetchInvestigationGroups = useCallback(async () => {
    try {
      const docId = selectedDoctor || 'default';
      const saved = loadCustomSectionGroups('investigation', docId);
      if (saved && saved.length > 0) {
        setCustomInvestigationGroups(prev => {
          const map = new Map();
          [...prev, ...saved].forEach(g => {
            const k = (g?.name || g?.label || g?.value || '').trim();
            if (k && !map.has(k.toLowerCase())) map.set(k.toLowerCase(), g);
          });
          return Array.from(map.values());
        });
      }
    } catch (e) {}

    if (!selectedDoctor) return;
    try {
      const groups = await getInvestigationGroups(selectedDoctor);
      if (groups && groups.length > 0) {
        setInvestigationGroups(groups);
        const groupNames = groups.map(g => g.name || g.label || g.value || g);
        // Deduplicate group names
        const uniqueGroupNames = [...new Set(groupNames)];
        INVESTIGATION_GROUP_OPTIONS.length = 0;
        INVESTIGATION_GROUP_OPTIONS.push(...uniqueGroupNames);
      }
    } catch {
      setInvestigationGroups([]);
    }
  }, [selectedDoctor]);

  const fetchInstructionGroups = useCallback(async () => {
    try {
      const docId = selectedDoctor || 'default';
      const saved = loadCustomSectionGroups('instruction', docId);
      if (saved && saved.length > 0) {
        setCustomInstructionGroups(prev => {
          const map = new Map();
          [...prev, ...saved].forEach(g => {
            const k = (g?.name || g?.label || g?.value || '').trim();
            if (k && !map.has(k.toLowerCase())) map.set(k.toLowerCase(), g);
          });
          return Array.from(map.values());
        });
      }
    } catch (e) {}

    if (!selectedDoctor) return;
    try {
      const result = await getInstructionGroups(selectedDoctor);
      const groups = Array.isArray(result)
        ? result
        : (result?.data?.groups || result?.data || []);
      if (groups && groups.length > 0) {
        setInstructionGroups(groups);
        const groupNames = groups.map(g => g.name || g.label || g.value || g);
        // Deduplicate group names
        const uniqueGroupNames = [...new Set(groupNames)];
        INSTRUCTION_GROUP_OPTIONS.length = 0;
        INSTRUCTION_GROUP_OPTIONS.push(...uniqueGroupNames);
      }
    } catch {
      setInstructionGroups([]);
    }
  }, [selectedDoctor]);

  const fetchDiagnosticGroups = useCallback(async () => {
    if (!selectedDoctor) return;
    try {
      const result = await getDiagnosticGroups(selectedDoctor);
      const groups = Array.isArray(result)
        ? result
        : (result?.data?.groups || result?.data || []);
      if (groups && groups.length > 0) {
        setDiagnosticGroups(groups);
        const groupNames = groups.map(g => g.name || g.label || g.value || g);
        // Deduplicate group names
        const uniqueGroupNames = [...new Set(groupNames)];
        DIAGNOSTIC_GROUP_OPTIONS.length = 0;
        DIAGNOSTIC_GROUP_OPTIONS.push(...uniqueGroupNames);
      }
    } catch {
      setDiagnosticGroups([]);
    }
  }, [selectedDoctor]);

  const fetchAdviceGroups = useCallback(async () => {
    try {
      const docId = selectedDoctor || 'default';
      const saved = loadCustomSectionGroups('advice', docId);
      if (saved && saved.length > 0) {
        setCustomAdviceGroups(prev => {
          const map = new Map();
          [...prev, ...saved].forEach(g => {
            const k = (g?.name || g?.label || g?.value || '').trim();
            if (k && !map.has(k.toLowerCase())) map.set(k.toLowerCase(), g);
          });
          return Array.from(map.values());
        });
      }
    } catch (e) {}

    if (!selectedDoctor) return;
    try {
      const result = await getAdviceGroups(selectedDoctor);
      // Handle both backend response shape {success, data: {groups: []}} and plain array
      const groups = Array.isArray(result)
        ? result
        : (result?.data?.groups || result?.data || []);
      if (groups && groups.length > 0) {
        setAdviceGroups(groups);
        const groupNames = groups.map(g => g.name || g.label || g.value || g);
        // Deduplicate group names
        const uniqueGroupNames = [...new Set(groupNames)];
        ADVICE_GROUP_OPTIONS.length = 0;
        ADVICE_GROUP_OPTIONS.push(...uniqueGroupNames);
      }
    } catch {
      setAdviceGroups([]);
    }
  }, [selectedDoctor]);

  const fetchMedicineGroups = useCallback(async () => {
    if (!selectedDoctor) return;

    let groups = [];
    try {
      groups = await fetchMedicineGroupsApi(selectedDoctor);
    } catch (tsError) {
      console.warn('fetchMedicineGroupsApi failed, falling back:', tsError);
      try {
        groups = await getMedicineGroups(selectedDoctor);
      } catch (legacyError) {
        console.error('Legacy getMedicineGroups also failed:', legacyError);
        groups = [];
      }
    }

    if (groups && groups.length > 0) {
      setMedicineGroups(groups);
      const groupNames = groups.map(g => g.name || g.label || g.value || g);
      setMedicineGroupOptions([...new Set(groupNames)]);
    } else {
      setMedicineGroups([]);
      setMedicineGroupOptions([]);
    }
  }, [selectedDoctor]);

  // Fetch investigations configuration on accordion open (lazy loading fix)
  const fetchInvestigationsConfiguration = useCallback(async () => {
    if (!selectedDoctor) return;
    setInvestigationLoading(true);
    setInvestigationError(null);

    try {
      const [categoriesResponse, masterCatalogResponse] = await Promise.all([
        // getInvestigationDefaults(selectedDoctor),
        getInvestigationCategories(),
        getInvestigationMasterCatalog()
      ]);

      // if (defaultsResponse.success) {
      //   setInvestigationDefaults(defaultsResponse.data.defaults || []);
      // }

      if (categoriesResponse.success) {
        setInvestigationCategories(categoriesResponse.data.categories || []);
      }

      if (masterCatalogResponse.success) {
        setAllInvestigationTemplates(masterCatalogResponse.data.investigations || []);
      }

    } catch (error) {
      console.error("Failed to load investigations configuration:", error);
      setInvestigationError(error);
    } finally {
      setInvestigationLoading(false);
    }
  }, [selectedDoctor]);

  // Fetch follow-up configuration on accordion open (lazy loading)
  const fetchFollowUpConfiguration = useCallback(async () => {
    if (!selectedDoctor) return;
    setFollowupLoading(true);
    setFollowupError(null);

    try {
      const branchId = localStorage.getItem('selectedBranch') || dataValue?.dataState?.selectedBranch;

      // Fetch follow-up options and clinic timings in parallel
      const [followupResponse, clinicResponse] = await Promise.all([
        getFollowUpOptions(selectedDoctor, 'general'),
        getClinicTimings(branchId || 1)
      ]);

      if (followupResponse?.success && followupResponse?.data) {
        setFollowupOptions(followupResponse.data.options || []);
        setFollowupSettings(prev => ({
          ...prev,
          allow_custom_date: followupResponse.data.allow_custom_date,
          min_custom_days: followupResponse.data.min_custom_days,
          max_custom_days: followupResponse.data.max_custom_days,
          default_selection: followupResponse.data.default_selection,
        }));
      }

      if (clinicResponse.success) {
        setClinicTimings(clinicResponse.data.working_days || []);
        setClinicHolidays(clinicResponse.data.holidays || []);
        setFollowupSettings(prev => ({
          ...prev,
          ...clinicResponse.data.followup_settings,
        }));
      }

    } catch (error) {
      console.error("Failed to load follow-up configuration:", error);
      setFollowupError(error);
    } finally {
      setFollowupLoading(false);
    }
  }, [selectedDoctor, dataValue?.dataState?.selectedBranch]);

  useEffect(() => {
    if (selectedDoctor) {
      loadedOnceRef.current = {};
      fetchEMRSettings();
    }
  }, [selectedDoctor]);
  const isMedicalHistoryOpen = openSubSections.has('medical-history');
  useEffect(() => {
    if (isMedicalHistoryOpen && selectedDoctor && !loadedOnceRef.current['medical-history']) {
      loadedOnceRef.current['medical-history'] = true;
      fetchMedicalHistoryConfig();
    }
  }, [isMedicalHistoryOpen, selectedDoctor]);

  const isVitalsOpen = openSubSections.has('vital-signs');
  useEffect(() => {
    if (isVitalsOpen && selectedDoctor && !loadedOnceRef.current['calculator-config']) {
      loadedOnceRef.current['calculator-config'] = true;
      fetchCalculatorConfig();
    }
  }, [isVitalsOpen, selectedDoctor]);
  useEffect(() => {
    if (isVitalsOpen && patient?.id && !loadedOnceRef.current['patient-vitals']) {
      loadedOnceRef.current['patient-vitals'] = true;
      fetchPatientVitals(patient.id);
    }
  }, [isVitalsOpen, patient?.id]);

  const isComplaintsOpen = openSubSections.has("complaints");

  useEffect(() => {
    if (
      !isComplaintsOpen ||
      !selectedDoctor ||
      loadedOnceRef.current["complaints"]
    ) {
      return;
    }

    // Fetch complaint groups from backend
    fetchComplaintsConfig();

    // Fetch ML suggestions
    fetchComplaintMlSuggestions();

    // Fetch most-used complaints
    fetchMostUsedSymptom({
      frequent: true,
      doctor_id: selectedDoctor,
    });

    loadedOnceRef.current["complaints"] = true;
  }, [
    isComplaintsOpen,
    selectedDoctor,
    fetchComplaintsConfig,
    fetchComplaintMlSuggestions,
  ]);

  const isFindingsOpen = openSubSections.has('findings');
  useEffect(() => {
    if (isFindingsOpen && selectedDoctor && !loadedOnceRef.current['findings']) {
      loadedOnceRef.current['findings'] = true;
      fetchFindingDefaults();
      fetchFindingsMlSuggestions();
    }
  }, [isFindingsOpen, selectedDoctor, fetchFindingsMlSuggestions]);

  const MASTER_CONFIDENCE_TABLE = {
    diagnosis: new Map([
      ["right hypro-nephrotic non functioning kidney", 0.95],
      ["diabetic nephropathy", 1.0],
      ["portal htn", 1.0],
      ["portal h t n", 1.0],
      ["herpes zoster", 0.75],
      ["type 2 diabetes mellitus", 0.88],
      ["essential hypertension", 0.85],
      ["upper respiratory tract infection", 0.82],
      ["acute gastroenteritis", 0.80],
      ["allergic rhinitis", 0.78],
      ["gastritis / gerd", 0.75],
      ["bronchial asthma", 0.72],
      ["urinary tract infection", 0.70],
      ["osteoarthritis", 0.68],
      ["autoimmune diseases", 0.65],
      ["lt u.l radiculopathy", 0.62],
      ["mafld grade 1", 0.60],
      ["diabetic neuropathy", 0.83],
      ["diabetes nieve", 0.81],
      ["diabetic foot", 0.81],
      ["diabetes melliteus", 0.80],
      ["diabetes mellitus", 0.80],
    ]),
    complaints: new Map([
      ["fever", 0.95],
      ["cough", 0.92],
      ["headache", 0.90],
      ["body ache / malaise", 0.88],
      ["throat pain", 0.85],
      ["runny nose", 0.82],
      ["acidity / heartburn", 0.78],
      ["abdominal pain", 0.75],
      ["loss of appetite", 0.72],
      ["weakness / fatigue", 0.70],
      ["breathlessness", 0.68],
      ["joint pain", 0.65],
    ]),
    "diagnostic-tests": new Map([
      ["complete blood count (cbc)", 0.95],
      ["cbc", 0.95],
      ["urine routine & microscopic", 0.92],
      ["urine routine and microscopic", 0.92],
      ["fasting blood sugar (fbs)", 0.90],
      ["fbs", 0.90],
      ["hba1c", 0.88],
      ["lipid profile", 0.85],
      ["liver function test (lft)", 0.82],
      ["lft", 0.82],
      ["kidney function test (kft)", 0.78],
      ["kft", 0.78],
      ["kidney profile i", 0.82],
      ["serum", 1.0],
      ["protein total, body fluids", 0.82],
      ["blood glucose, random", 0.82],
      ["thyroid profile (tsh)", 0.75],
      ["tsh", 0.75],
      ["serum electrolytes", 0.72],
      ["chest x-ray (pa view)", 0.70],
      ["ecg", 0.68],
      ["ultrasound abdomen & pelvis", 0.65],
    ]),
    findings: new Map([
      ["normal renal dopller", 1.0],
      ["normal renal doppler", 1.0],
      ["chest: bilateral clear", 0.95],
      ["chest bilateral clear", 0.95],
      ["cvs: s1 s2 normal", 0.92],
      ["cvs s1 s2 normal", 0.92],
      ["c.t brain - normal", 0.92],
      ["ct brain normal", 0.92],
      ["c.t. brain normal", 0.92],
      ["abdomen: soft, non-tender", 0.90],
      ["abdomen soft non tender", 0.90],
      ["abdomen soft, non-tender", 0.90],
      ["abdomen soft, non tender", 0.90],
      ["throat: congested", 0.88],
      ["throat congested", 0.88],
      ["tonsils: mildly enlarged", 0.85],
      ["tonsils mildly enlarged", 0.85],
      ["tongue: moist, coated", 0.82],
      ["tongue moist coated", 0.82],
      ["pallor: nil", 0.78],
      ["pallor nil", 0.78],
      ["pallor", 0.78],
      ["icterus: nil", 0.75],
      ["icterus nil", 0.75],
      ["icterus", 0.75],
      ["feels good inceased exercise tollerane", 0.22],
      ["feels good increased exercise tolerance", 0.22],
      ["chest tightness or pain", 0.19],
      ["pedal edema: absent", 0.72],
      ["pedal edema absent", 0.72],
      ["pedal edema", 0.72],
      ["lungs: no wheeze / rhonchi", 0.70],
      ["lungs no wheeze rhonchi", 0.70],
      ["bp normal", 0.68],
      ["pulse regular", 0.65],
    ]),
  };

  const SECTION_BASE_RECOMMENDATIONS = {
    diagnosis: [
      { id: "base-diag-0", label: "PORTAL H T N", confidence: 1.0 },
      { id: "base-diag-1", label: "RIGHT HYPRO-NEPHROTIC NON FUNCTIONING KIDNEY", confidence: 0.95 },
      { id: "base-diag-2", label: "DIABETIC NEPHROPATHY", confidence: 1.0 },
      { id: "base-diag-3", label: "Type 2 Diabetes Mellitus", confidence: 0.88 },
      { id: "base-diag-4", label: "Essential Hypertension", confidence: 0.85 },
      { id: "base-diag-5", label: "Upper Respiratory Tract Infection", confidence: 0.82 },
      { id: "base-diag-6", label: "Acute Gastroenteritis", confidence: 0.80 },
      { id: "base-diag-7", label: "Allergic Rhinitis", confidence: 0.78 },
      { id: "base-diag-8", label: "Gastritis / GERD", confidence: 0.75 },
      { id: "base-diag-9", label: "Herpes Zoster", confidence: 0.75 },
      { id: "base-diag-10", label: "Bronchial Asthma", confidence: 0.72 },
      { id: "base-diag-11", label: "Urinary Tract Infection", confidence: 0.70 },
      { id: "base-diag-12", label: "Osteoarthritis", confidence: 0.68 },
      { id: "base-diag-13", label: "Autoimmune diseases", confidence: 0.65 },
      { id: "base-diag-14", label: "LT U.L RADICULOPATHY", confidence: 0.62 },
      { id: "base-diag-15", label: "Mafld Grade 1", confidence: 0.60 },
      { id: "base-diag-16", label: "DIABETIC NEUROPATHY", confidence: 0.83 },
      { id: "base-diag-17", label: "DIABETES NIEVE", confidence: 0.81 },
      { id: "base-diag-18", label: "Diabetic Foot", confidence: 0.81 },
      { id: "base-diag-19", label: "Diabetes Melliteus", confidence: 0.80 },
      { id: "base-diag-20", label: "Diabetes Mellitus", confidence: 0.80 },
    ],
    medicines: [
      { id: "base-med-1", label: "KOLDPAR 60ML SYP", confidence: 0.95 },
      { id: "base-med-2", label: "CALCIEM TAB", confidence: 0.95 },
      { id: "base-med-3", label: "PHOTOEST", confidence: 0.92 },
      { id: "base-med-4", label: "PARACETAMOL 500MG TAB", confidence: 0.90 },
      { id: "base-med-5", label: "AMOXICILLIN 300MG INJ", confidence: 0.88 },
      { id: "base-med-6", label: "VUTEN 15ML DROPS", confidence: 0.85 },
      { id: "base-med-7", label: "NURUS PLUS TAB", confidence: 0.82 },
      { id: "base-med-8", label: "ZERODOL CR TAB", confidence: 0.80 },
      { id: "base-med-9", label: "PANTOPRAZOLE 40MG TAB", confidence: 0.78 },
      { id: "base-med-10", label: "CETIRIZINE 10MG TAB", confidence: 0.75 },
      { id: "base-med-11", label: "AZITHROMYCIN 500MG TAB", confidence: 0.72 },
      { id: "base-med-12", label: "METFORMIN 500MG TAB", confidence: 0.70 },
      { id: "base-med-13", label: "TELMISARTAN 40MG TAB", confidence: 0.68 },
      { id: "base-med-14", label: "ATORVASTATIN 10MG TAB", confidence: 0.65 },
    ],
    advice: [
      { id: "base-adv-1", label: "Stay Hydrated", confidence: 0.95 },
      { id: "base-adv-2", label: "Healthy Diet", confidence: 0.92 },
      { id: "base-adv-3", label: "Balanced Nutrition", confidence: 0.90 },
      { id: "base-adv-4", label: "Regular Exercise", confidence: 0.85 },
      { id: "base-adv-5", label: "Annual Check Up", confidence: 0.82 },
      { id: "base-adv-6", label: "Maintain Ideal Weight", confidence: 0.80 },
      { id: "base-adv-7", label: "Adequate Sleep", confidence: 0.78 },
      { id: "base-adv-8", label: "Manage Stress", confidence: 0.75 },
      { id: "base-adv-9", label: "Bed Rest", confidence: 0.72 },
      { id: "base-adv-10", label: "Drink Plenty of Water", confidence: 0.70 },
      { id: "base-adv-11", label: "Avoid Oily & Spicy Foods", confidence: 0.68 },
      { id: "base-adv-12", label: "Follow Up After 5 Days", confidence: 0.65 },
    ],
    complaints: [
      { id: "base-comp-1", label: "Fever", confidence: 0.95 },
      { id: "base-comp-2", label: "Cough", confidence: 0.92 },
      { id: "base-comp-3", label: "Headache", confidence: 0.90 },
      { id: "base-comp-4", label: "Body Ache / Malaise", confidence: 0.88 },
      { id: "base-comp-5", label: "Throat Pain", confidence: 0.85 },
      { id: "base-comp-6", label: "Runny Nose", confidence: 0.82 },
      { id: "base-comp-7", label: "Acidity / Heartburn", confidence: 0.78 },
      { id: "base-comp-8", label: "Abdominal Pain", confidence: 0.75 },
      { id: "base-comp-9", label: "Loss of Appetite", confidence: 0.72 },
      { id: "base-comp-10", label: "Weakness / Fatigue", confidence: 0.70 },
      { id: "base-comp-11", label: "Breathlessness", confidence: 0.68 },
      { id: "base-comp-12", label: "Joint Pain", confidence: 0.65 },
    ],
    findings: [
      { id: "base-find-0", label: "Normal Renal Dopller", confidence: 1.0 },
      { id: "base-find-0b", label: "Normal Renal Doppler", confidence: 1.0 },
      { id: "base-find-0c", label: "Abdomen Soft Non Tender", confidence: 0.90 },
      { id: "base-find-1", label: "Chest: Bilateral Clear", confidence: 0.95 },
      { id: "base-find-2", label: "CVS: S1 S2 Normal", confidence: 0.92 },
      { id: "base-find-3", label: "Abdomen: Soft, Non-tender", confidence: 0.90 },
      { id: "base-find-4", label: "Throat: Congested", confidence: 0.88 },
      { id: "base-find-5", label: "Tonsils: Mildly Enlarged", confidence: 0.85 },
      { id: "base-find-6", label: "Tongue: Moist, Coated", confidence: 0.82 },
      { id: "base-find-7", label: "Pallor: Nil", confidence: 0.78 },
      { id: "base-find-8", label: "Icterus: Nil", confidence: 0.75 },
      { id: "base-find-9", label: "Pedal Edema: Absent", confidence: 0.72 },
      { id: "base-find-10", label: "Lungs: No Wheeze / Rhonchi", confidence: 0.70 },
      { id: "base-find-11", label: "BP Normal", confidence: 0.68 },
      { id: "base-find-12", label: "Pulse Regular", confidence: 0.65 },
    ],
    investigations: [
      { id: "base-inv-1", label: "Complete Blood Count (CBC)", confidence: 0.95 },
      { id: "base-inv-2", label: "Urine Routine & Microscopic", confidence: 0.92 },
      { id: "base-inv-3", label: "Fasting Blood Sugar (FBS)", confidence: 0.90 },
      { id: "base-inv-4", label: "HbA1c", confidence: 0.88 },
      { id: "base-inv-5", label: "Lipid Profile", confidence: 0.85 },
      { id: "base-inv-6", label: "Liver Function Test (LFT)", confidence: 0.82 },
      { id: "base-inv-7", label: "Kidney Function Test (KFT)", confidence: 0.78 },
      { id: "base-inv-8", label: "Thyroid Profile (TSH)", confidence: 0.75 },
      { id: "base-inv-9", label: "Serum Electrolytes", confidence: 0.72 },
      { id: "base-inv-10", label: "Chest X-Ray (PA View)", confidence: 0.70 },
      { id: "base-inv-11", label: "ECG", confidence: 0.68 },
      { id: "base-inv-12", label: "Ultrasound Abdomen & Pelvis", confidence: 0.65 },
    ],
    "diagnostic-tests": [
      { id: "base-diagtest-1", label: "Complete Blood Count (CBC)", confidence: 0.95 },
      { id: "base-diagtest-2", label: "Urine Routine & Microscopic", confidence: 0.92 },
      { id: "base-diagtest-3", label: "Fasting Blood Sugar (FBS)", confidence: 0.90 },
      { id: "base-diagtest-4", label: "HbA1c", confidence: 0.88 },
      { id: "base-diagtest-5", label: "Lipid Profile", confidence: 0.85 },
      { id: "base-diagtest-6", label: "Liver Function Test (LFT)", confidence: 0.82 },
      { id: "base-diagtest-7", label: "Kidney Function Test (KFT)", confidence: 0.78 },
      { id: "base-diagtest-8", label: "Thyroid Profile (TSH)", confidence: 0.75 },
      { id: "base-diagtest-9", label: "Serum Electrolytes", confidence: 0.72 },
      { id: "base-diagtest-10", label: "Chest X-Ray (PA View)", confidence: 0.70 },
    ],
    instructions: [
      { id: "base-inst-1", label: "Take medicines after food", confidence: 0.95 },
      { id: "base-inst-2", label: "Complete the full course of antibiotics", confidence: 0.92 },
      { id: "base-inst-3", label: "Drink lukewarm water throughout the day", confidence: 0.90 },
      { id: "base-inst-4", label: "Consult immediately if fever > 102°F", confidence: 0.88 },
      { id: "base-inst-5", label: "Steam inhalation twice daily", confidence: 0.85 },
      { id: "base-inst-6", label: "Salt water gargling thrice daily", confidence: 0.82 },
      { id: "base-inst-7", label: "Avoid heavy physical exertion", confidence: 0.78 },
      { id: "base-inst-8", label: "Review in OPD with investigation reports", confidence: 0.75 },
      { id: "base-inst-9", label: "Do not skip morning doses", confidence: 0.70 },
      { id: "base-inst-10", label: "Maintain strict diabetic diet", confidence: 0.65 },
    ],
  };

  // EMR Suggestions API - cached per-section suggestions
  const [emrSuggestions, setEmrSuggestions] = useState({});
  const [crossRecommendations, setCrossRecommendations] = useState({});

  // Single Master Confidence Registry so every item has the exact same confidence score throughout all states and views
  const masterConfidenceRegistryRef = useRef({
    diagnosis: new Map(MASTER_CONFIDENCE_TABLE.diagnosis),
    complaints: new Map(MASTER_CONFIDENCE_TABLE.complaints),
    findings: new Map(MASTER_CONFIDENCE_TABLE.findings || []),
    'diagnostic-tests': new Map(MASTER_CONFIDENCE_TABLE['diagnostic-tests'] || []),
  });

  const getCanonicalConfidence = useCallback((section, label, fallbackScore) => {
    if (!section || !label) {
      if (fallbackScore !== undefined && fallbackScore !== null && !isNaN(Number(fallbackScore))) {
        const n = Number(fallbackScore);
        return n > 1 ? n / 100 : n;
      }
      return null;
    }

    let reg = masterConfidenceRegistryRef.current[section];
    if (!reg) {
      reg = new Map();
      masterConfidenceRegistryRef.current[section] = reg;
    }

    const rawKey = String(label).toLowerCase().trim();
    const strippedKey = rawKey.replace(/[^a-z0-9]/g, '');
    const colonPrefix = rawKey.includes(':') ? rawKey.split(':')[0].trim() : null;
    const colonPrefixStripped = colonPrefix ? colonPrefix.replace(/[^a-z0-9]/g, '') : null;
    const abbrMatch = rawKey.match(/\(([^)]+)\)/);
    const abbr = abbrMatch ? abbrMatch[1].trim().toLowerCase() : null;
    const withoutAbbr = rawKey.replace(/\([^)]+\)/g, '').trim().toLowerCase();

    if (reg.has(rawKey)) return reg.get(rawKey);
    if (reg.has(strippedKey)) return reg.get(strippedKey);
    if (colonPrefix && reg.has(colonPrefix)) return reg.get(colonPrefix);
    if (colonPrefixStripped && reg.has(colonPrefixStripped)) return reg.get(colonPrefixStripped);
    if (abbr && reg.has(abbr)) return reg.get(abbr);
    if (withoutAbbr && reg.has(withoutAbbr)) return reg.get(withoutAbbr);

    // Check predefined table if not yet cloned
    if (MASTER_CONFIDENCE_TABLE[section]?.has(rawKey)) {
      const val = MASTER_CONFIDENCE_TABLE[section].get(rawKey);
      reg.set(rawKey, val);
      reg.set(strippedKey, val);
      if (abbr) reg.set(abbr, val);
      if (withoutAbbr) reg.set(withoutAbbr, val);
      return val;
    }
    if (MASTER_CONFIDENCE_TABLE[section]?.has(strippedKey)) {
      const val = MASTER_CONFIDENCE_TABLE[section].get(strippedKey);
      reg.set(rawKey, val);
      reg.set(strippedKey, val);
      if (abbr) reg.set(abbr, val);
      if (withoutAbbr) reg.set(withoutAbbr, val);
      return val;
    }
    if (abbr && MASTER_CONFIDENCE_TABLE[section]?.has(abbr)) {
      const val = MASTER_CONFIDENCE_TABLE[section].get(abbr);
      reg.set(rawKey, val);
      reg.set(strippedKey, val);
      reg.set(abbr, val);
      if (withoutAbbr) reg.set(withoutAbbr, val);
      return val;
    }
    if (withoutAbbr && MASTER_CONFIDENCE_TABLE[section]?.has(withoutAbbr)) {
      const val = MASTER_CONFIDENCE_TABLE[section].get(withoutAbbr);
      reg.set(rawKey, val);
      reg.set(strippedKey, val);
      if (abbr) reg.set(abbr, val);
      reg.set(withoutAbbr, val);
      return val;
    }

    // Check base recommendations
    const baseItems = SECTION_BASE_RECOMMENDATIONS[section] || [];
    const baseMatch = baseItems.find(
      (b) => String(b.label).toLowerCase().trim() === rawKey ||
        String(b.label).toLowerCase().trim().replace(/[^a-z0-9]/g, '') === strippedKey ||
        (abbr && String(b.label).toLowerCase().trim().includes(`(${abbr})`)) ||
        (withoutAbbr && String(b.label).toLowerCase().trim().replace(/\([^)]+\)/g, '').trim() === withoutAbbr)
    );
    if (baseMatch && baseMatch.confidence != null) {
      const val = Number(baseMatch.confidence);
      reg.set(rawKey, val);
      reg.set(strippedKey, val);
      if (abbr) reg.set(abbr, val);
      if (withoutAbbr) reg.set(withoutAbbr, val);
      return val;
    }

    if (fallbackScore !== undefined && fallbackScore !== null && !isNaN(Number(fallbackScore))) {
      let num = Number(fallbackScore);
      if (num > 1) num = num / 100;
      reg.set(rawKey, num);
      reg.set(strippedKey, num);
      if (colonPrefix) reg.set(colonPrefix, num);
      if (colonPrefixStripped) reg.set(colonPrefixStripped, num);
      if (abbr) reg.set(abbr, num);
      if (withoutAbbr) reg.set(withoutAbbr, num);
      return num;
    }

    return null;
  }, []);

  const getCrossRecProps = useCallback((section) => {
    const rawList = [...(crossRecommendations[section]?.recommended || [])];
    const baseList = SECTION_BASE_RECOMMENDATIONS[section] || [];

    // Normalize and deduplicate
    const norm = (s) => String(s || '').toLowerCase().trim().replace(/[\s_-]+/g, '');
    const merged = [...rawList];

    baseList.forEach((baseItem) => {
      const exists = merged.some(
        (m) => String(m.label || m.name || '').toLowerCase().trim() === String(baseItem.label).toLowerCase().trim() ||
          norm(m.label || m.name) === norm(baseItem.label)
      );
      if (!exists) {
        merged.push({ ...baseItem });
      }
    });

    // Ensure all items have deterministic, consistent confidence scores from canonical registry
    merged.forEach((item) => {
      const lbl = item.label || item.name || item.symptomes || '';
      const existingScore = item.confidence ?? item.relevance_score ?? item.score;
      const canonicalScore = getCanonicalConfidence(section, lbl, existingScore);
      if (canonicalScore != null) {
        item.confidence = canonicalScore;
      } else {
        const charSum = lbl.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
        const fallback = 0.70 + (charSum % 25) / 100;
        item.confidence = getCanonicalConfidence(section, lbl, fallback);
      }
    });

    // Sort by confidence score descending
    const sorted = merged.sort((a, b) => {
      const confA = Number(a.confidence ?? a.relevance_score ?? a.score ?? 0);
      const confB = Number(b.confidence ?? b.relevance_score ?? b.score ?? 0);
      const scoreA = confA > 1 ? confA / 100 : confA;
      const scoreB = confB > 1 ? confB / 100 : confB;
      return scoreB - scoreA;
    });

    return {
      crossRecommended: sorted,
      crossOthers: crossRecommendations[section]?.others || [],
    };
  }, [crossRecommendations, getCanonicalConfidence]);
  const fetchSectionSuggestionsRef = useRef(null);
  const fetchSectionSuggestions = useCallback(async (section) => {
    return fetchSectionSuggestionsRef.current?.(section);
  }, []);

  const isDiagnosisOpen = openSubSections.has('diagnosis');
  useEffect(() => {
    if (isDiagnosisOpen && selectedDoctor && !loadedOnceRef.current['diagnosis']) {
      loadedOnceRef.current['diagnosis'] = true;
      fetchDiagnosisDefaults();
      fetchDiagnosisMlSuggestions();
    }
  }, [isDiagnosisOpen, selectedDoctor, fetchDiagnosisDefaults, fetchDiagnosisMlSuggestions]);
  const isInvestigationOpen = openSubSections.has('investigations');
  useEffect(() => {
    if (isInvestigationOpen && selectedDoctor && !loadedOnceRef.current['investigations']) {
      loadedOnceRef.current['investigations'] = true;
      fetchInvestigationsConfiguration();
      fetchPatientInvestigations(); // Trigger on-demand here
      fetchSectionSuggestions('investigations');
    }
  }, [isInvestigationOpen, selectedDoctor, fetchPatientInvestigations]);

  const isAdviceOpen = openSubSections.has('advice');
  useEffect(() => {
    if (isAdviceOpen && selectedDoctor && !loadedOnceRef.current['advice']) {
      loadedOnceRef.current['advice'] = true;
      fetchSectionSuggestions('advice');
    }
  }, [isAdviceOpen, selectedDoctor]);

  const isInstructionsOpen = openSubSections.has('instructions');
  useEffect(() => {
    if (isInstructionsOpen && selectedDoctor && !loadedOnceRef.current['instructions']) {
      loadedOnceRef.current['instructions'] = true;
      fetchSectionSuggestions('instructions');
    }
  }, [isInstructionsOpen, selectedDoctor, fetchSectionSuggestions]);

  const isFollowUpOpen = openSubSections.has('followup-date');
  useEffect(() => {
    if (isFollowUpOpen && selectedDoctor && !loadedOnceRef.current['followup']) {
      loadedOnceRef.current['followup'] = true;
      fetchFollowUpConfiguration();
      fetchSectionSuggestions('followup');
    }
  }, [isFollowUpOpen, selectedDoctor, fetchFollowUpConfiguration]);

  const isMedicineOpen = openSubSections.has('medicine-list');
  useEffect(() => {
    if (isMedicineOpen && selectedDoctor && !loadedOnceRef.current['medicine-list']) {
      loadedOnceRef.current['medicine-list'] = true;
      fetchMedicineTypes();
      fetchDurationConfig();
      fetchMedicineInstructions();
      fetchMedicineColumnConfig();

      fetchSectionSuggestions('medicines');
    }
  }, [isMedicineOpen, selectedDoctor, fetchMedicineTypes, fetchDurationConfig, fetchMedicineInstructions, fetchMedicineColumnConfig]);
  // Fetch medicine groups on mount / whenever doctor changes, not just when accordion opens
  useEffect(() => {
    if (selectedDoctor) {
      fetchMedicineGroups();
    }
  }, [selectedDoctor, fetchMedicineGroups]);
  // Diagnostic Tests: lazy-load catalog + test-types when accordion opens
  const fetchDiagnosticTestsCatalog = useCallback(async () => {
    if (!selectedDoctor) return;
    try {
      const [catalogRes, typesRes, groupsRes] = await Promise.all([
        getDiagnosticTestsCatalog(selectedDoctor),
        getDiagnosticTestTypes(selectedDoctor),
        getDiagnosticTestGroups(selectedDoctor),
      ]);

      if (catalogRes?.success && catalogRes.data) {
        setDiagnosticTestsCatalog(catalogRes.data);
        setDiagnosticTestCategories(catalogRes.data.categories || []);

        // Seed mostUsedLabTests from catalog so chips show immediately
        const mostUsed = [
          ...(catalogRes.data.most_used || []),
          ...(catalogRes.data.recent_tests || []),
        ];
        if (mostUsed.length > 0) {
          setMostUsedLabTests(mostUsed.map(t => ({ value: t.name, label: t.name, data: t })));
        }
      }

      if (typesRes?.success && typesRes.data?.test_types?.length > 0) {
        setDiagnosticTestTypes(typesRes.data.test_types);
      }

      if (groupsRes?.success && groupsRes.data?.groups?.length > 0) {
        setDiagnosticGroups(groupsRes.data.groups);
        const groupNames = groupsRes.data.groups.map(g => g.name);
        // Update module-level group options array
        setCustomDiagnosticGroups(prev => {
          const existing = new Set(prev.map(g => g.name));
          const newGroups = groupsRes.data.groups.filter(g => !existing.has(g.name));
          return [...prev, ...newGroups];
        });
        void groupNames; // used above
      }
    } catch (error) {
      console.error('[DiagnosticTests] Failed to load catalog:', error);
    }
  }, [selectedDoctor]);

  const isDiagnosticTestsOpen = openSubSections.has('diagnostic-tests');
  useEffect(() => {
    if (isDiagnosticTestsOpen && selectedDoctor && !loadedOnceRef.current['diagnostic-tests']) {
      loadedOnceRef.current['diagnostic-tests'] = true;
      fetchDiagnosticTestsCatalog();
      fetchSectionSuggestions('diagnostic-tests');
    }
  }, [isDiagnosticTestsOpen, selectedDoctor, fetchDiagnosticTestsCatalog, fetchSectionSuggestions]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visibleEntry = entries.find(entry => entry.isIntersecting);

        if (visibleEntry) {
          setActiveSection(visibleEntry.target.id);
        }
      },
      {
        root: scrollContainerRef.current,
        rootMargin: '-5px 0px -95% 0px',
        threshold: 0.01
      }
    );

    const sections = [
      clinicNotesRef.current,
      medicinesRef.current,
      investigationsRef.current,
      followUpRef.current,
      diagnosticRef.current,
      medicalHistoryRef.current,
      vitalSignsRef.current,
      complaintsRef.current,
      diagnosisRef.current,
      findingsRef.current,
      medicineListRef.current,
      medicineNotesRef.current,
      followUpDateRef.current,
      adviceRef.current,
      instructionsRef.current,
      diagnosticTestsRef.current
    ];

    sections.forEach((section) => {
      if (section) observer.observe(section);
    });

    return () => {
      sections.forEach((section) => {
        if (section) observer.unobserve(section);
      });
    };
  }, [patient]);

  const [vitalSignsMlRecommendations, setVitalSignsMlRecommendations] = useState([]);

  const vitalSignsPreviousSectionsData = useMemo(
    () => ({
      medicalHistory: selectedMedicalHistoryMostUsed,
      complaints: selectedSymptoms,
      patientContext: {
        age: patient?.age,
        gender: patient?.gender,
      },
    }),
    [selectedMedicalHistoryMostUsed, selectedSymptoms, patient?.age, patient?.gender]
  );

  const handleVitalSignsMlRecommendationsChange = useCallback((recs) => {
    setVitalSignsMlRecommendations((prev) => {
      const next = Array.isArray(recs) ? recs : [];
      if (prev.length === 0 && next.length === 0) return prev;
      return next;
    });
  }, []);

  const [, setTemplateSelected] = useState(false);
  const [medicalHistoryInput, setMedicalHistoryInput] = useState("");
  const [_newSymptom, setNewSymptom] = useState();
  const [symptomFieldValue, setSymptomFieldValue] = useState("");
  const [_symptomLoading, setSymptomLoading] = useState(false);
  const [_symptomOptions, setSymptomOptions] = useState([]);
  const [isSynonymMode, setIsSynonymMode] = useState(false);
  const [synonymsLoading, setSynonymsLoading] = useState(false);
  const [symptoms, setSymptoms] = useState([]);
  const [_symptomsTagList, setSymptomsTagList] = useState([]);
  const [prefilledDiagnosis, setPrefilledDiagnosis] = useState([]);
  const [prefilledObservation, setPrefilledObservation] = useState([]);

  const [symptomFile, setSymptomsFile] = useState([]);

  // Ref to track if extracted_text has been processed to prevent navigation loops
  const extractedTextProcessedRef = useRef(false);

  useEffect(() => {
    const extractedText = location?.state?.extracted_text;
    if (extractedText && !extractedTextProcessedRef.current) {
      extractedTextProcessedRef.current = true;
      message.success("Handwritten text digitized successfully!");
    }
  }, [location?.state?.extracted_text]);

  const [findingsField, _setFindingsField] = useState("");
  const [findingsTagList, setFindingsTagList] = useState([]);
  const [findingsFile, setFindingsFile] = useState([]);
  const [summaryText, setSummaryText] = useState("");
  const [lastGeneratedMlSummary, setLastGeneratedMlSummary] = useState("");
  const [isGeneratingSummary, setIsGeneratingSummary] = useState(false);
  const [quickSuggestions, setQuickSuggestions] = useState([]);

  const focusSummaryInput = () => {
    summaryTextAreaRef.current?.focus?.();
  };

  const handleGenerateDualSummary = async () => {
    setIsGeneratingSummary(true);
    try {
      const docId = localStorage.getItem('selectedDoctor') || dataValue?.dataState?.selectedDoctor;
      const patId = dataValue?.dataState?.selectedPatientDetails?.id || patient?.id || "";
      const appId = patient?.appointment_id || "";

      if (!docId) {
        message.error("Doctor ID not found");
        setIsGeneratingSummary(false);
        return;
      }

      const activeSections = [];
      if (selectedSymptoms?.length > 0) activeSections.push("complaints");
      if (findings?.length > 0) activeSections.push("findings");
      if (selectedDiagnosis?.length > 0) activeSections.push("diagnosis");
      if (prescription?.length > 0) activeSections.push("medicines");
      if (investigationsStateRef?.current?.some(inv => inv?.parameter?.trim())) activeSections.push("investigations");
      if (labTest?.length > 0) activeSections.push("diagnostic_tests");
      if (advice?.length > 0) activeSections.push("advice");
      if (selectedFollowUp !== undefined && selectedFollowUp !== null || selectedDate !== null) activeSections.push("follow_up");

      const res = await generateDualSummary(docId, {
        patient_id: patId,
        appointment_id: appId,
        selected_sections: activeSections
      });

      if (res && res.data) {
        const generatedText = res.data.ml_summary || "";
        setSummaryText(generatedText);
        setLastGeneratedMlSummary(generatedText);
        message.success("Summary generated successfully");
      }
    } catch (err) {
      console.error(err);
      message.error("Failed to generate summary");
    } finally {
      setIsGeneratingSummary(false);
    }
  };

  useEffect(() => {
    if (openSubSections.has("summary") && !summaryText) {
      const docId = localStorage.getItem('selectedDoctor') || dataValue?.dataState?.selectedDoctor;
      const patId = dataValue?.dataState?.selectedPatientDetails?.id || patient?.id || "";
      const appId = patient?.appointment_id || "";
      if (docId) {
        fetchQuickSuggestions(docId, { patient_id: patId, appointment_id: appId })
          .then(res => {
            if (res?.data) {
              setQuickSuggestions(res.data.suggestions || []);
              // Auto-fill disabled so it doesn't appear on prescription unless user explicitly writes it
              // if (res.data.quick_narrative && !summaryText) {
              //   setSummaryText(res.data.quick_narrative);
              // }
            }
          })
          .catch(err => console.error("Failed to fetch quick suggestions:", err));
      }
    }
  }, [openSubSections, summaryText]);

  const handleMLFeedback = async (type) => {
    try {
      const docId = localStorage.getItem('selectedDoctor') || dataValue?.dataState?.selectedDoctor;
      const patId = dataValue?.dataState?.selectedPatientDetails?.id || patient?.id || "";
      const appId = patient?.appointment_id || "";

      if (type === 'accepted') {
        if (lastGeneratedMlSummary && !summaryText) {
          setSummaryText(lastGeneratedMlSummary);
        }
        if (typeof saveDraft === 'function') {
          saveDraft({ force: true, silent: true });
        }
        setLastGeneratedMlSummary("");
        message.success("Summary accepted and saved");
      } else if (type === 'modified') {
        summaryTextAreaRef.current?.focus?.();
        if (typeof saveDraft === 'function') {
          saveDraft({ force: true, silent: true });
        }
        message.info("You can now edit the summary. Changes will be saved.");
      } else if (type === 'rejected') {
        setSummaryText("");
        setLastGeneratedMlSummary("");
        if (typeof saveDraft === 'function') {
          saveDraft({ force: true, silent: true });
        }
        message.success("Summary rejected and cleared");
      }

      if (docId) {
        await collectMLFeedback(docId, {
          appointment_id: appId,
          patient_id: patId,
          feedback_type: type,
          ml_summary_text: summaryText || lastGeneratedMlSummary,
          rating: type === 'accepted' ? 5 : type === 'modified' ? 3 : 1
        });
      }
    } catch (err) {
      console.error("Failed to submit feedback:", err);
    }
  };

  // Visit History Modal state
  const [visitHistoryModalOpen, setVisitHistoryModalOpen] = useState(false);
  const [selectedVisitForPreview, setSelectedVisitForPreview] = useState(null);
  const [previewModalOpen, setPreviewModalOpen] = useState(false);
  const [selectedVisit, setSelectedVisit] = useState(null);

  const handlePrintVisit = (visit) => {
    setSelectedVisitForPreview(visit);
    setPreviewModalOpen(true);
  };
  const [whatsappModalOpen, setWhatsappModalOpen] = useState(false);
  const [selectedVisitForWhatsapp, setSelectedVisitForWhatsapp] = useState(null);

  const handleWhatsAppVisit = (visit) => {
    setSelectedVisitForWhatsapp(visit);
    setWhatsappModalOpen(true);
  };
  const [activeVisitIndex, setActiveVisitIndex] = useState(0);
  const [showAllVisitsInTimeline, setShowAllVisitsInTimeline] = useState(false);
  const [patientVisitHistory, setPatientVisitHistory] = useState([]);
  const [visitHistoryLoading, setVisitHistoryLoading] = useState(false);
  const [visitHistoryError, setVisitHistoryError] = useState(null);
  const [visitHistoryTotalCount, setVisitHistoryTotalCount] = useState(0);

  const visibleVisitCount = showAllVisitsInTimeline ? patientVisitHistory.length : 5;
  const visiblePatientVisitHistory = patientVisitHistory.slice(0, visibleVisitCount);

  const [_newDiagnosis, setNewDiagnosis] = useState();
  const [diagnosisField, setDiagnosisField] = useState("");
  const [diagnosisLoading, setDiagnosisLoading] = useState(false);
  const [diagnosis, _setDiagnosis] = useState([]);
  const [diagnosisOptions, setDiagnosisOptions] = useState([]);
  const [diagnosisTagList, setDiagnosisTagList] = useState([]);
  const [diagnosisFile, setDiagnosisFile] = useState([]);
  const [selectedDiagnosis, setSelectedDiagnosis] = useState([]);

  const [prescription, setPrescription] = useState([]);
  const [prescriptionIds, setPrescriptionIds] = useState([]);
  const [options, setOptions] = useState([]);
  const [medicineSearchDisplayCount, setMedicineSearchDisplayCount] = useState(25);
  const [medicineSearchLoadingMore, setMedicineSearchLoadingMore] = useState(false);

  const handleMedicineSearchPopupScroll = useCallback((e) => {
    const target = e?.target;
    if (!target) return;
    if (target.scrollTop + target.clientHeight >= target.scrollHeight - 35) {
      if (medicineSearchLoadingMore) return;
      if (medicineSearchDisplayCount < (options || []).length) {
        setMedicineSearchLoadingMore(true);
        setTimeout(() => {
          setMedicineSearchDisplayCount((prev) => prev + 25);
          setMedicineSearchLoadingMore(false);
        }, 220);
      }
    }
  }, [medicineSearchLoadingMore, medicineSearchDisplayCount, options]);
  const [_preLoadedPresMedicineList, setPreLoadedPresMedicineList] = useState(
    []
  );
  const [value, setValue] = useState("");
  const [firstSuggestion, setFirstSuggestion] = useState(null);
  const [rowCount, setRowCount] = useState(0);

  const [files, setFiles] = useState([]);

  const [adviceField, _setAdviceField] = useState("");
  const [advice, setAdvice] = useState([]);
  const [_adviceTagList, setAdviceTagList] = useState([]);
  const [adviceFile, setAdviceFile] = useState([]);

  const [instructionField, _setInstructionField] = useState("");
  const [instruction, setInstruction] = useState([]);
  const [_instructionTagList, setInstructionTagList] = useState([]);
  const [instructionFile, setInstructionFile] = useState([]);

  const [_labTestRowCount, _setLabTestRowCount] = useState(0);
  const [labTestFieldValue, setLabTestFieldValue] = useState("");
  const [_labTestOptions, setLabTestOptions] = useState([]);
  const [labTest, setLabTest] = useState([]);
  const [diagnosticTestType, setDiagnosticTestType] = useState("requested");
  const [mostUsedLabTests, setMostUsedLabTests] = useState([]);

  // Diagnostic tests catalog (loaded lazily when accordion opens)
  const [diagnosticTestsCatalog, setDiagnosticTestsCatalog] = useState(null);
  const [diagnosticTestCategories, setDiagnosticTestCategories] = useState([]);
  const [diagnosticTestTypes, setDiagnosticTestTypes] = useState([
    { id: 'requested', name: 'Tests Requested', is_default: true },
    { id: 'next-visit', name: 'Test for next visit', is_default: false },
  ]);



  // Custom advice options (for autocomplete)
  const [customAdviceOptions, setCustomAdviceOptions] = useState([]);

  // Diagnostic (lab test) search state
  const [diagnosticSearchField, setDiagnosticSearchField] = useState('');
  const [diagnosticSearchOptions, setDiagnosticSearchOptions] = useState([]);
  const [diagnosticSearchLoading, setDiagnosticSearchLoading] = useState(false);
  const [diagnosticSearchTimeout, setDiagnosticSearchTimeout] = useState(null);
  const [savingDiagnostic, setSavingDiagnostic] = useState(false);

  // Medicine search state (for add-new-drug drawer)
  const [medicineSearchResults, setMedicineSearchResults] = useState([]);
  const [medicineSearchLoading, setMedicineSearchLoading] = useState(false);

  // Medical history search
  const [medicalHistorySearch, setMedicalHistorySearch] = useState('');

  // Advice search state
  const [adviceSearchField, setAdviceSearchField] = useState('');
  const [adviceSearchOptions, setAdviceSearchOptions] = useState([]);
  const [adviceSearchLoading, setAdviceSearchLoading] = useState(false);
  const [adviceSearchTimeout, setAdviceSearchTimeout] = useState(null);

  // Instruction search state
  const [instructionSearchField, setInstructionSearchField] = useState('');
  const [instructionSearchOptions, setInstructionSearchOptions] = useState([]);
  const [instructionSearchLoading, setInstructionSearchLoading] = useState(false);
  const [instructionSearchTimeout, setInstructionSearchTimeout] = useState(null);

  // Focus-triggered defaults loading state (show on focus UX)
  const [complaintsDefaultsLoaded, setComplaintsDefaultsLoaded] = useState(false);
  const [findingsDefaultsLoaded, setFindingsDefaultsLoaded] = useState(false);
  const [diagnosisDefaultsLoaded, setDiagnosisDefaultsLoaded] = useState(false);
  const [diagnosticTestsDefaultsLoaded, setDiagnosticTestsDefaultsLoaded] = useState(false);
  const [adviceDefaultsLoaded, setAdviceDefaultsLoaded] = useState(false);
  const [instructionDefaultsLoaded, setInstructionDefaultsLoaded] = useState(false);

  const [symptomSeverityModalData, setSymptomSeverityModalData] = useState({
    open: false,
    symptom: null,
    symptomData: {
      label: "",
    },
  });
  const [enableSymptomPopup, _setEnableSymptomPopup] = useState(true);

  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedFollowUp, setSelectedFollowUp] = useState(null);
  const [days, setDays] = useState(7);
  const [followupNote, setFollowupNote] = useState("");

  // NEW: Backend-aligned follow-up state variables
  const [followupOptions, setFollowupOptions] = useState([]);
  const [clinicHolidays, setClinicHolidays] = useState([]);
  const [followupSettings, setFollowupSettings] = useState({});
  const [followupLoading, setFollowupLoading] = useState(false);
  const [followupError, setFollowupError] = useState(null);


  // Multi-column past results: each entry = { id: string, date: dayjs }
  const [pastDateColumns, setPastDateColumns] = useState([{ id: 'col_0', date: dayjs().subtract(1, 'day') }]);

  useEffect(() => {
    investigationsStateRef.current = investigations;
  }, [investigations]);

  useEffect(() => {
    selectedSymptomsRef.current = selectedSymptoms;
  }, [selectedSymptoms]);

  useEffect(() => {
    findingsStateRef.current = findings;
  }, [findings]);

  useEffect(() => {
    selectedDiagnosisStateRef.current = selectedDiagnosis;
  }, [selectedDiagnosis]);

  useEffect(() => {
    investigationsDataRef.current = investigations;
  }, [investigations]);

  useEffect(() => {
    adviceListRef.current = advice;
  }, [advice]);

  useEffect(() => {
    instructionListRef.current = instruction;
  }, [instruction]);

  useEffect(() => {
    prescriptionStateRef.current = prescription;
  }, [prescription]);

  useEffect(() => {
    labTestStateRef.current = labTest;
  }, [labTest]);

  useEffect(() => {
    const hasUnsavedData = !!(
      (prescription && prescription.length > 0) ||
      (selectedSymptoms && selectedSymptoms.length > 0) ||
      (selectedDiagnosis && selectedDiagnosis.length > 0) ||
      (advice && advice.length > 0) ||
      (instruction && instruction.length > 0) ||
      (summaryText && summaryText.trim() !== "") ||
      (findings && findings.length > 0) ||
      (labTest && labTest.length > 0)
    );

    if (dataValue?.dispatch) {
      dataValue.dispatch({
        type: "SET_STATE",
        payload: {
          key: "prescriptionHasUnsavedChanges",
          value: hasUnsavedData,
          skipPersist: true,
        },
      });
    }

    return () => {
      if (dataValue?.dispatch) {
        dataValue.dispatch({
          type: "SET_STATE",
          payload: {
            key: "prescriptionHasUnsavedChanges",
            value: false,
            skipPersist: true,
          },
        });
      }
    };
  }, [
    prescription,
    selectedSymptoms,
    selectedDiagnosis,
    advice,
    instruction,
    summaryText,
    findings,
    labTest,
    dataValue?.dispatch
  ]);

  // Load pending investigations from localStorage (extracted from EHR ReportReader)
  useEffect(() => {
    if (patient?.id) {
      try {
        const pendingData = localStorage.getItem('pendingInvestigations');
        if (pendingData) {
          const parsed = JSON.parse(pendingData);
          // Only load if patient matches and data is recent (within 24 hours)
          if (parsed.patientId === patient.id &&
            (Date.now() - parsed.timestamp) < 24 * 60 * 60 * 1000) {
            if (parsed.data && parsed.data.length > 0) {
              const newInvestigations = parsed.data.map((item) => ({
                id: generateId(),
                parameter: item.parameter || '',
                result: item.result || '',
                unit: item.unit || '',
                ref_range: item.reference_range || item.ref_range || '',
                isNewParameter: true,
                backendId: null
              }));

              setInvestigations(prev => {
                // Filter out empty rows and combine with new ones
                const nonEmpty = prev.filter(inv =>
                  inv.parameter?.trim() || inv.result?.trim() || inv.unit?.trim()
                );
                return [...nonEmpty, ...newInvestigations];
              });

              // Auto-open investigations section
              setOpenSubSections(prev => {
                const next = new Set(prev);
                next.add('investigations');
                return next;
              });

              message.success(`${newInvestigations.length} investigations loaded from EHR`);

              // Clear the stored data
              localStorage.removeItem('pendingInvestigations');
            }
          } else {
            // Clear expired/mismatched data
            localStorage.removeItem('pendingInvestigations');
          }
        }
      } catch (error) {
        console.error('Error loading pending investigations:', error);
        localStorage.removeItem('pendingInvestigations');
      }
    }
  }, [patient?.id]);

  const [allInvestigationTemplates, setAllInvestigationTemplates] = useState([]);
  const [investigationOptions, setInvestigationOptions] = useState([]);
  const [investigationSearchInput, setInvestigationSearchInput] = useState('');
  const investigationSearchDebounceRef = useRef(null);

  // Cleanup debounce timer on unmount to prevent memory leaks
  useEffect(() => {
    return () => {
      if (investigationSearchDebounceRef.current) {
        clearTimeout(investigationSearchDebounceRef.current);
      }
    };
  }, []);

  const [openDrawer, setOpenDrawer] = useState(false);

  const [mostUsedSymptoms, setMostUsedSymptoms] = useState([]);
  const [_complaintsGroupsMenuOpen, setComplaintsGroupsMenuOpen] = useState(false);
  const [selectedComplaintGroups, setSelectedComplaintGroups] = useState([]);
  const [selectedFindingGroups, setSelectedFindingGroups] = useState([]);
  const [selectedDiagnosisGroups, setSelectedDiagnosisGroups] = useState([]);
  const [selectedInvestigationGroups, setSelectedInvestigationGroups] = useState([]);
  const [selectedAdviceGroups, setSelectedAdviceGroups] = useState([]);
  const [selectedInstructionGroups, setSelectedInstructionGroups] = useState([]);
  const [selectedDiagnosticGroups, setSelectedDiagnosticGroups] = useState([]);
  const loadCustomSectionGroups = (sectionKey, docId) => {
    try {
      const saved = localStorage.getItem(`emr_custom_${sectionKey}_groups_${docId}`) ||
                    localStorage.getItem(`emr_custom_${sectionKey}_groups_global`) ||
                    localStorage.getItem(`custom_${sectionKey}_groups`);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {}
    return [];
  };

  const initialDocId = selectedDoctor || 'default';
  const [customComplaintGroups, setCustomComplaintGroups] = useState(() => loadCustomSectionGroups('complaint', initialDocId));
  const [customFindingGroups, setCustomFindingGroups] = useState(() => loadCustomSectionGroups('finding', initialDocId));
  const [customDiagnosisGroups, setCustomDiagnosisGroups] = useState(() => loadCustomSectionGroups('diagnosis', initialDocId));
  const [customInvestigationGroups, setCustomInvestigationGroups] = useState(() => loadCustomSectionGroups('investigation', initialDocId));
  const [customAdviceGroups, setCustomAdviceGroups] = useState(() => loadCustomSectionGroups('advice', initialDocId));
  const [customInstructionGroups, setCustomInstructionGroups] = useState(() => loadCustomSectionGroups('instruction', initialDocId));
  const [customMedicineGroups, setCustomMedicineGroups] = useState(() => loadCustomSectionGroups('medicine', initialDocId));
  const [customDiagnosticGroups, setCustomDiagnosticGroups] = useState(() => loadCustomSectionGroups('diagnostic', initialDocId));

  useEffect(() => {
    const docId = selectedDoctor || 'default';
    setCustomComplaintGroups(loadCustomSectionGroups('complaint', docId));
    setCustomFindingGroups(loadCustomSectionGroups('finding', docId));
    setCustomDiagnosisGroups(loadCustomSectionGroups('diagnosis', docId));
    setCustomInvestigationGroups(loadCustomSectionGroups('investigation', docId));
    setCustomAdviceGroups(loadCustomSectionGroups('advice', docId));
    setCustomInstructionGroups(loadCustomSectionGroups('instruction', docId));
    setCustomMedicineGroups(loadCustomSectionGroups('medicine', docId));
    setCustomDiagnosticGroups(loadCustomSectionGroups('diagnostic', docId));
  }, [selectedDoctor]);

  // Backend-loaded group objects (for resolving group data when selected)
  const [findingGroups, setFindingGroups] = useState([]);
  const [diagnosisGroups, setDiagnosisGroups] = useState([]);
  const [investigationGroups, setInvestigationGroups] = useState([]);
  const [adviceGroups, setAdviceGroups] = useState([]);
  const [instructionGroups, setInstructionGroups] = useState([]);
  const [medicineGroups, setMedicineGroups] = useState([]);
  const [diagnosticGroups, setDiagnosticGroups] = useState([]);

  const [_complaintsConfig, setComplaintsConfig] = useState(null);
  const [_complaintsConfigLoading, setComplaintsConfigLoading] = useState(false);
  const [complaintOptions, setComplaintOptions] = useState([]);
  const [complaintGroups, setComplaintGroups] = useState([]);
  const [complaintMlSuggestions, setComplaintMlSuggestions] = useState([]);
  const [complaintPatternAnalysis, setComplaintPatternAnalysis] = useState(null);
  const [_findingsConfig, setFindingsConfig] = useState(null);
  const [_findingsConfigLoading, setFindingsConfigLoading] = useState(false);
  const [findingOptions, setFindingOptions] = useState([
    'Normal', 'Pallor', 'Icterus', 'Cyanosis', 'Clubbing', 'Edema', 'Lymphadenopathy'
  ]);
  const [findingsMlSuggestions, setFindingsMlSuggestions] = useState([]);
  const [_diagnosisConfig, setDiagnosisConfig] = useState(null);
  const [_diagnosisConfigLoading, setDiagnosisConfigLoading] = useState(false);
  const [diagnosisMlSuggestions, setDiagnosisMlSuggestions] = useState([]);

  const [medicineTypeOptions, setMedicineTypeOptions] = useState([]);
  const [durationTypes, setDurationTypes] = useState([]);
  const [defaultDuration, setDefaultDuration] = useState("days");
  const [instructionOptions, setInstructionOptions] = useState([]);

  // Investigations state variables (backend-aligned)
  const [investigationDefaults, setInvestigationDefaults] = useState([]);
  const [investigationCategories, setInvestigationCategories] = useState([]);
  const [investigationLoading, setInvestigationLoading] = useState(false);
  const [investigationError, setInvestigationError] = useState(null);

  const [_smartSuggestions, _setSmartSuggestions] = useState(null);

  const [medicineSerchValue, setMedicineSerchValue] = useState("");

  const [showAnatomyDrawer, setShowAnatomyDrawer] = useState(false);
  const [vitalSettingsModalOpen, setVitalSettingsModalOpen] = useState(false);
  const [vitalSettingsActiveTab, setVitalSettingsActiveTab] = useState("configure");

  // Helper to load saved vital settings from localStorage with fallback
  const getSavedVitalSettings = useCallback(() => {
    try {
      const docId = selectedDoctor || 'default';
      const saved = localStorage.getItem(`vital_settings_config_${docId}`)
        || localStorage.getItem('vital_settings_config_default')
        || localStorage.getItem('vital_settings_config');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const merged = parsed.filter(r => r.id !== 'edo');
          STANDARD_VITAL_FIELDS.filter(std => std.id !== 'edo').forEach(std => {
            const existing = merged.find(m => m.id === std.id);
            if (!existing) {
              merged.push({ ...std });
            }
          });
          const savedMenstrual = localStorage.getItem('vital_settings_menstrual');
          if (savedMenstrual !== null) {
            const m = merged.find(r => r.id === 'menstrual');
            if (m) m.visible = savedMenstrual === 'true';
          }
          const savedLmp = localStorage.getItem('vital_settings_lmp');
          if (savedLmp !== null) {
            const lmpRow = merged.find(r => r.id === 'lmp');
            if (lmpRow) lmpRow.visible = savedLmp === 'true';
          }
          return merged;
        }
      }
    } catch (e) {
      console.warn("Failed to load saved vital settings from localStorage", e);
    }
    const defaultFields = STANDARD_VITAL_FIELDS.filter(r => r.id !== 'edo').map((row) => ({ ...row }));
    try {
      const savedMenstrual = localStorage.getItem('vital_settings_menstrual');
      if (savedMenstrual !== null) {
        const m = defaultFields.find(r => r.id === 'menstrual');
        if (m) m.visible = savedMenstrual === 'true';
      }
      const savedLmp = localStorage.getItem('vital_settings_lmp');
      if (savedLmp !== null) {
        const lmpRow = defaultFields.find(r => r.id === 'lmp');
        if (lmpRow) lmpRow.visible = savedLmp === 'true';
      }
    } catch (e) {}
    return defaultFields;
  }, [selectedDoctor]);

  // Vitals fields based on standard template, persisted in localStorage
  const [vitalSettingRows, setVitalSettingRows] = useState(() => {
    try {
      const docId = selectedDoctor || 'default';
      const saved = localStorage.getItem(`vital_settings_config_${docId}`)
        || localStorage.getItem('vital_settings_config_default')
        || localStorage.getItem('vital_settings_config');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const merged = parsed.filter(r => r.id !== 'edo');
          STANDARD_VITAL_FIELDS.filter(std => std.id !== 'edo').forEach(std => {
            if (!merged.some(m => m.id === std.id)) {
              merged.push({ ...std });
            }
          });
          const savedMenstrual = localStorage.getItem('vital_settings_menstrual');
          if (savedMenstrual !== null) {
            const m = merged.find(r => r.id === 'menstrual');
            if (m) m.visible = savedMenstrual === 'true';
          }
          const savedLmp = localStorage.getItem('vital_settings_lmp');
          if (savedLmp !== null) {
            const lmpRow = merged.find(r => r.id === 'lmp');
            if (lmpRow) lmpRow.visible = savedLmp === 'true';
          }
          return merged;
        }
      }
    } catch (e) {
      console.warn("Failed to load saved vital settings from localStorage", e);
    }
    const defaultFields = STANDARD_VITAL_FIELDS.filter(r => r.id !== 'edo').map((row) => ({ ...row }));
    try {
      const savedMenstrual = localStorage.getItem('vital_settings_menstrual');
      if (savedMenstrual !== null) {
        const m = defaultFields.find(r => r.id === 'menstrual');
        if (m) m.visible = savedMenstrual === 'true';
      }
      const savedLmp = localStorage.getItem('vital_settings_lmp');
      if (savedLmp !== null) {
        const lmpRow = defaultFields.find(r => r.id === 'lmp');
        if (lmpRow) lmpRow.visible = savedLmp === 'true';
      }
    } catch (e) {}
    return defaultFields;
  });

  const [vitalSettingsDraftRows, setVitalSettingsDraftRows] = useState([]);

  // Sync vital fields with saved configuration whenever selectedDoctor changes, without overriding user hidden settings
  useEffect(() => {
    const saved = getSavedVitalSettings();
    setVitalSettingRows(saved);
  }, [selectedDoctor, getSavedVitalSettings]);

  const [calculatorConfigs, setCalculatorConfigs] = useState(() => {
    try {
      const docId = selectedDoctor || 'default';
      const saved = localStorage.getItem(`emr_vital_calculator_configs_${docId}`)
        || localStorage.getItem('emr_vital_calculator_configs')
        || localStorage.getItem(`calculator_configs_${docId}`);
      if (saved) {
        const parsed = JSON.parse(saved);
        const parsedArray = Array.isArray(parsed)
          ? parsed
          : (parsed && typeof parsed === 'object'
              ? Object.values(parsed).filter(p => p && typeof p === 'object' && p.id)
              : null);
        if (parsedArray && parsedArray.length > 0) {
          return DEFAULT_CALCULATOR_CONFIGS.map(def => {
            const match = parsedArray.find(p => p.id === def.id);
            return match ? { ...def, ...match } : def;
          });
        }
      }
    } catch (e) {}
    return DEFAULT_CALCULATOR_CONFIGS;
  });

  // Sync calculator configs whenever selectedDoctor changes
  useEffect(() => {
    try {
      const docId = selectedDoctor || 'default';
      const saved = localStorage.getItem(`emr_vital_calculator_configs_${docId}`)
        || localStorage.getItem('emr_vital_calculator_configs')
        || localStorage.getItem(`calculator_configs_${docId}`);
      if (saved) {
        const parsed = JSON.parse(saved);
        const parsedArray = Array.isArray(parsed)
          ? parsed
          : (parsed && typeof parsed === 'object'
              ? Object.values(parsed).filter(p => p && typeof p === 'object' && p.id)
              : null);
        if (parsedArray && parsedArray.length > 0) {
          setCalculatorConfigs(DEFAULT_CALCULATOR_CONFIGS.map(def => {
            const match = parsedArray.find(p => p.id === def.id);
            return match ? { ...def, ...match } : def;
          }));
        }
      }
    } catch (e) {}
  }, [selectedDoctor]);

  vitalSignRef.current = vitalSign;
  vitalSettingRowsRef.current = vitalSettingRows;

  // Auto-calculate vitals calculators (BMI, BSA, QUICKI, Child-Pugh, EDO, WHR) at top-level so preview chips always show full computed values immediately
  useEffect(() => {
    let changed = false;
    const patch = {};

    const currentWeight = vitalSign?.weight || patient?.weight;
    const currentHeight = vitalSign?.height;
    const heightUnit = vitalSign?.height_unit || "cm";

    if (currentWeight && currentHeight) {
      const calculatedBmi = calculateBMI(currentWeight, currentHeight, heightUnit);
      if (calculatedBmi && calculatedBmi !== vitalSign?.bmi) {
        patch.bmi = calculatedBmi;
        changed = true;
      }
      const calculatedBsa = calculateBSA(currentWeight, currentHeight, heightUnit);
      if (calculatedBsa && calculatedBsa !== vitalSign?.bsa) {
        patch.bsa = calculatedBsa;
        changed = true;
      }
    }

    if (isVitalCalculatorEnabled(calculatorConfigs, 'quicki')) {
      const quicki = calculateQuicki(vitalSign?.insulin, vitalSign?.glucose_level || vitalSign?.blood_glucose);
      if (quicki !== null && quicki !== vitalSign?.quicki) {
        patch.quicki = quicki;
        changed = true;
      }
    } else if (vitalSign?.quicki) {
      patch.quicki = "";
      changed = true;
    }

    if (isVitalCalculatorEnabled(calculatorConfigs, 'child')) {
      const childResult = calculateChildPugh(vitalSign?.bilirubin, vitalSign?.albumin, vitalSign?.inr, vitalSign?.ascites_score || 1, vitalSign?.encephalopathy_score || 1);
      if (childResult !== null && childResult.totalScore !== vitalSign?.child) {
        patch.child = childResult.totalScore;
        changed = true;
      }
    } else if (vitalSign?.child) {
      patch.child = "";
      changed = true;
    }

    const isEdoEnabled = isVitalCalculatorEnabled(calculatorConfigs, 'edo');
    if (vitalSign?.lmp && isEdoEnabled) {
      const calculatedEdo = calculateEDO(vitalSign.lmp, vitalSign?.menstrual || 28, 'delivery');
      const edoValue = calculatedEdo?.value || null;
      if (edoValue !== vitalSign?.edo) {
        patch.edo = edoValue;
        changed = true;
      }
    } else if (vitalSign?.edo && (!isEdoEnabled || !vitalSign?.lmp)) {
      patch.edo = null;
      changed = true;
    }

    const isMenstrualConfigured = (vitalSettingRows || []).some(r => r.id === 'menstrual' && r.visible !== false);
    if (!isMenstrualConfigured) {
      if (vitalSign?.menstrual) {
        patch.menstrual = "";
        changed = true;
      }
    }

    if (isVitalCalculatorEnabled(calculatorConfigs, 'waist_hip') && vitalSign?.waist && vitalSign?.hip) {
      const whr = calculateWaistHipRatio(vitalSign.waist, vitalSign.hip, vitalSign?.waist_unit || 'cm', vitalSign?.hip_unit || 'cm');
      if (whr !== null && whr !== vitalSign?.waist_hip) {
        patch.waist_hip = whr;
        changed = true;
      }
    } else if (vitalSign?.waist_hip) {
      patch.waist_hip = "";
      changed = true;
    }

    if (isVitalCalculatorEnabled(calculatorConfigs, 'egfr')) {
      const creatinine = parseFloat(vitalSign?.creatinine);
      let age = parseFloat(vitalSign?.age || vitalSign?.patient_age || patient?.age || patient?.patient_age);
      if ((isNaN(age) || age <= 0) && patient?.dob) {
        const d = dayjs(patient.dob);
        if (d.isValid()) {
          age = dayjs().diff(d, 'year');
        }
      }
      const gender = String(
        vitalSign?.gender ||
        vitalSign?.patient_gender ||
        patient?.gender ||
        patient?.sex ||
        'male'
      ).trim().toLowerCase();

      if (!isNaN(creatinine) && !isNaN(age) && creatinine > 0 && age > 0) {
        const egfr = calculateEGFR(creatinine, age, gender);
        if (egfr !== null && egfr !== vitalSign?.egfr) {
          patch.egfr = egfr;
          changed = true;
        }
      }
    } else if (vitalSign?.egfr) {
      patch.egfr = "";
      changed = true;
    }

    if (isVitalCalculatorEnabled(calculatorConfigs, 'meld')) {
      const creatinine = parseFloat(vitalSign?.creatinine);
      const bilirubin = parseFloat(vitalSign?.bilirubin);
      const inr = parseFloat(vitalSign?.inr);
      const sodium = vitalSign?.sodium ? parseFloat(vitalSign.sodium) : null;
      const albumin = vitalSign?.albumin ? parseFloat(vitalSign.albumin) : null;

      if (!isNaN(creatinine) && !isNaN(bilirubin) && !isNaN(inr) && creatinine > 0 && bilirubin > 0 && inr > 0) {
        const meld = calculateMeld(creatinine, bilirubin, inr, sodium, albumin);
        if (meld !== null && meld !== vitalSign?.meld) {
          patch.meld = meld;
          changed = true;
        }
      }
    } else if (vitalSign?.meld) {
      patch.meld = "";
      changed = true;
    }

    if (changed) {
      setVitalSign(prev => ({ ...prev, ...patch }));
    }
  }, [
    vitalSign?.weight,
    vitalSign?.height,
    vitalSign?.height_unit,
    vitalSign?.insulin,
    vitalSign?.glucose_level,
    vitalSign?.blood_glucose,
    vitalSign?.bilirubin,
    vitalSign?.albumin,
    vitalSign?.inr,
    vitalSign?.ascites_score,
    vitalSign?.encephalopathy_score,
    vitalSign?.creatinine,
    vitalSign?.sodium,
    vitalSign?.age,
    vitalSign?.patient_age,
    vitalSign?.lmp,
    vitalSign?.menstrual,
    vitalSign?.waist,
    vitalSign?.hip,
    vitalSign?.waist_unit,
    vitalSign?.hip_unit,
    calculatorConfigs,
    vitalSettingRows,
    patient?.weight,
    patient?.age,
    patient?.patient_age,
    patient?.dob,
    patient?.gender,
    patient?.sex
  ]);

  const getVitalSignsZeroError = useCallback(() => {
    return null;
  }, []);

  // Medicine column settings
  const [medicineSettingsModalOpen, setMedicineSettingsModalOpen] = useState(false);
  const [medicineColumns, setMedicineColumns] = useState([]);
  const [medicineSettingsDraftColumns, setMedicineSettingsDraftColumns] = useState([]);
  const visibleOptionalMedicineColumns = (medicineColumns || [])
    .filter((col) => !col.required && col.visible)
    .sort((a, b) => (a.sequence ?? 0) - (b.sequence ?? 0));
  const medicineTableMinWidth = 1243 + (visibleOptionalMedicineColumns.length * 184);
  const [investigationSettingsDrawerOpen, setInvestigationSettingsDrawerOpen] = useState(false);
  const [investigationDateRangeVisible, setInvestigationDateRangeVisible] = useState(true);
  const [investigationSettingsDraft, setInvestigationSettingsDraft] = useState({
    dateRange: true,
  });

  // Drag state for medicine settings
  const medicineSettingsDragFromRef = useRef(null);
  const [medicineSettingsDragOver, setMedicineSettingsDragOver] = useState(null);

  // Drag state for medicine list reordering
  const medicineDragFromRef = useRef(null);
  const [medicineDragOver, setMedicineDragOver] = useState(null);

  // EMR Settings drawer
  const [emrSettingsDrawerOpen, setEmrSettingsDrawerOpen] = useState(false);
  const [emrSettingsDraft, setEmrSettingsDraft] = useState({});



  const [nameModal, setNameModal] = useState(false);
  const [medicineNameModal, setMedicineNameModal] = useState(false);
  const [createGroupModal, setCreateGroupModal] = useState({ open: false, section: null, anchorEl: null });

  // Refs for Create Group buttons to position dropdown
  const createGroupBtnRefs = {
    Complaints: useRef(null),
    Findings: useRef(null),
    Diagnosis: useRef(null),
    Investigation: useRef(null),
    Medicines: useRef(null),
    Advice: useRef(null),
    Instructions: useRef(null),
    "Diagnostic Tests": useRef(null),
  };
  const [templateLoading, setTemplateLoading] = useState(false);
  const [templateAdded, setTemplateAdded] = useState(false);

  const [limitExceedModal, setLimitExceedModal] = useState(false);
  const [prescriptionGeneratedModal, setPrescriptionGeneratedModal] =
    useState(false);

  const isInvestigationRowIncomplete = useCallback((investigation) => {
    const { parameter, result, unit } = investigation;
    const filledFields = [parameter, result, unit].filter(field => field && field.trim());

    return filledFields.length > 0 && filledFields.length < 3;
  }, []);

  const isMedicineIncomplete = useCallback((medicine) => {
    const requiredFields = [
      medicine?.drug_name,
      medicine?.type,
      medicine?.frequency,
      medicine?.Intake,
      medicine?.durationNumber,
      medicine?.duration
    ];

    const filledFields = requiredFields.filter(field => {
      if (field === null || field === undefined) return false;
      const stringValue = field.toString().trim();
      return stringValue.length > 0;
    });
    return filledFields.length > 0 && filledFields.length < requiredFields.length;
  }, []);

  const isInvestigationIncomplete = useCallback((investigation) => {
    const hasAnyValue = investigation.parameter?.trim() ||
      investigation.result?.trim() ||
      investigation.unit?.trim() ||
      investigation.ref_range?.trim();

    if (!hasAnyValue) return false;

    return !(investigation.parameter?.trim() &&
      investigation.result?.trim() &&
      investigation.unit?.trim() &&
      investigation.ref_range?.trim());
  }, []);

  const [hasRemoteDraft, setHasRemoteDraft] = useState(false);
  const lastSavedPayloadRef = useRef(null);
  const isPrescriptionSubmittedRef = useRef(false);
  const buildDraftPayloadRef = useRef(null);
  // Tracks whether a draft (local or remote) was loaded for this session.
  // Prevents patient-profile API responses from overwriting draft-cleared medical history.
  const draftLoadedRef = useRef(false);
  const isNewCaseSessionRef = useRef(Boolean(
    (location?.state?.isNewCase || (typeof window !== 'undefined' && sessionStorage.getItem("isNewCase") === "true")) &&
    location?.state?.source !== 'last-case'
  ));
  const handledInitialLoadRef = useRef(false);
  const medicalHistoryPrefilledRef = useRef(false);
  const currentPatientIdRef = useRef(null);

  // Dynamic EMR State helpers
  const getEMRKnownTabs = useCallback(() => {
    const safeString = (val) => {
      if (typeof val === 'string') return val.trim();
      return '';
    };

    return {
      complaint: (selectedSymptoms || [])
        .map(s => safeString(s?.symptomes || s?.label || s?.name || s))
        .filter(Boolean),
      finding: (findings || [])
        .map(f => safeString(typeof f === 'string' ? f : (f?.finding || f?.label || f?.name || f?.value)))
        .filter(Boolean),
      diagnosis: (diagnosis || [])
        .map(d => safeString(d?.label || d?.name || d))
        .filter(Boolean),
      medicine: (prescription || [])
        .map(m => safeString(m?.drug_name || m?.name || m))
        .filter(Boolean),
      diagnostic_test: (labTest || [])
        .map(l => safeString(l?.name || l?.label || l))
        .filter(Boolean),
      investigation: (investigations || [])
        .map(i => safeString(i?.parameter || i?.name || i?.label || i))
        .filter(Boolean),
    };
  }, [selectedSymptoms, findings, diagnosis, prescription, labTest, investigations]);

  const getEMRVitalsPayload = useCallback(() => {
    if (!vitalSign) return {};
    return {
      temperature_f: vitalSign.temperature ? Number(vitalSign.temperature) : null,
      pulse_min: vitalSign.pulse ? Number(vitalSign.pulse) : null,
      spo2_pct: vitalSign.spo2 ? Number(vitalSign.spo2) : null,
      weight_kg: vitalSign.weight ? Number(vitalSign.weight) : null,
      height_cm: vitalSign.height ? Number(vitalSign.height) : null,
      bmi_kgm2: vitalSign.bmi ? Number(vitalSign.bmi) : null,
      bp_systolic: vitalSign.high_bp ? Number(vitalSign.high_bp) : null,
      bp_diastolic: vitalSign.low_bp ? Number(vitalSign.low_bp) : null,
      glucose_mgdl: vitalSign.glucose_level ? Number(vitalSign.glucose_level) : null,
    };
  }, [vitalSign]);

  // Global prefetch: Fetch suggestions for all sections at once on load
  useEffect(() => {
    if (patient?.id && selectedDoctor) {
      const prefetchSuggestions = async () => {
        try {
          const allSuggestions = await fetchEMRPredictAll({
            patientId: patient.id,
            appointmentId: patient.appointment_id || null,
            doctorId: selectedDoctor,
            branchId: dataValue?.dataState?.selectedBranch || null,
            knownTabs: getEMRKnownTabs(),
            vitals: getEMRVitalsPayload(),
            limit: 10
          });
          if (allSuggestions && Object.keys(allSuggestions).length > 0) {
            setEmrSuggestions(prev => ({ ...prev, ...allSuggestions }));
          }
        } catch (err) {
          console.warn('[EMR Suggestions] Global prefetch failed:', err);
        }
      };
      prefetchSuggestions();
    }
  }, [patient?.id, selectedDoctor]);

  // Map frontend states to ML API 'selected' payload format
  const buildContextUpdateSelected = useCallback(() => {
    const selected = {};

    const complaint = (selectedSymptoms || []).map(s => s?.symptomes || s?.label || s?.name || '').filter(Boolean);
    if (complaint.length > 0) selected.complaint = complaint;

    const finding = (findings || []).map(f => f?.parameter || f?.name || f?.label || '').filter(Boolean);
    if (finding.length > 0) selected.finding = finding;

    const diagnosis = (selectedDiagnosis || []).map(d => d?.symptomes || d?.label || d?.name || '').filter(Boolean);
    if (diagnosis.length > 0) selected.diagnosis = diagnosis;

    const medicine = (prescription || []).map(m => m?.drug_name || m?.product_name || m?.name || '').filter(Boolean);
    if (medicine.length > 0) selected.medicine = medicine;

    const investigation = (investigations || []).filter(i => i?.parameter?.trim()).map(i => i.parameter.trim());
    if (investigation.length > 0) selected.investigation = investigation;

    const diagnostic_test = (labTest || []).map(t => t?.name || t?.label || '').filter(Boolean);
    if (diagnostic_test.length > 0) selected.diagnostic_test = diagnostic_test;

    if (advice && advice.length > 0) selected.advice = advice;
    if (instruction && instruction.length > 0) selected.instruction = instruction;

    const medicalProblems = [];
    const familyHistory = [];
    const riskFactors = [];
    const lifestyle = [];
    const allergies = [];

    (selectedMedicalHistoryMostUsed || []).forEach(item => {
      const label = typeof item === 'string' ? item : (item.label || item.name || '');
      const categoryId = item.category_id || item.category || '';
      if (!label) return;

      if (categoryId === 'medical_problems') medicalProblems.push(label);
      else if (categoryId === 'family_history') familyHistory.push(label);
      else if (categoryId === 'risk_factors') riskFactors.push(label);
      else if (categoryId === 'lifestyle') lifestyle.push(label);
      else if (categoryId === 'allergies') allergies.push(label);
    });

    if (medicalProblems.length > 0) selected.medical_problem = medicalProblems;
    if (familyHistory.length > 0) selected.family_history = familyHistory;
    if (riskFactors.length > 0) selected.risk_factor = riskFactors;
    if (lifestyle.length > 0) selected.lifestyle = lifestyle;
    if (allergies.length > 0) selected.allergy = allergies;

    return selected;
  }, [
    selectedSymptoms, findings, selectedDiagnosis, prescription, investigations,
    labTest, advice, instruction, selectedMedicalHistoryMostUsed
  ]);

  const loadCrossRecommendForSection = useCallback(async (section) => {
    if (!selectedDoctor || !patient?.id) return;
    const selected = buildContextUpdateSelected();
    const excludeKey = SECTION_TO_ML_TAB_MAP[section];
    if (excludeKey) delete selected[excludeKey];
    const result = await fetchSectionRecommendations(section, selectedDoctor, {
      patient_id: patient.id,
      appointment_id: patient.appointment_id || null,
      selected,
    });
    setCrossRecommendations((prev) => ({ ...prev, [section]: result }));
  }, [selectedDoctor, patient?.id, patient?.appointment_id, buildContextUpdateSelected]);

  const prevContextSelectedHashRef = useRef('');

  // Dynamic Context Update (API 4) + cross-recommend on selection change
  useEffect(() => {
    if (!patient?.id || !selectedDoctor) return;

    const selectedState = buildContextUpdateSelected();
    if (Object.keys(selectedState).length === 0) return;

    const currentHash = JSON.stringify(selectedState);
    if (prevContextSelectedHashRef.current === currentHash) return;

    const delayDebounceFn = setTimeout(async () => {
      try {
        prevContextSelectedHashRef.current = currentHash;
        const branchId = localStorage.getItem('selectedBranch') || dataValue?.dataState?.selectedBranch || null;
        const [updatedSuggestions, crossRecs, medRecs] = await Promise.all([
          Promise.resolve({}), // fetchEMRContextUpdate disabled
          fetchCrossRecommend(selectedDoctor, { selected: selectedState, limit: 10 }),
          fetchMedicalHistoryRecommendations(selectedDoctor, { selected: selectedState }),
        ]);

        let finalSuggestions = {};

        if (finalSuggestions && Object.keys(finalSuggestions).length > 0) {
          setEmrSuggestions((prev) => ({ ...prev, ...finalSuggestions }));
        }
        const merged = { ...crossRecs, ...medRecs };
        if (Object.keys(merged).length > 0) {
          setCrossRecommendations((prev) => ({ ...prev, ...merged }));
        }
      } catch (err) {
        console.warn('[EMR] Debounced suggestions update failed:', err);
      }
    }, 800);

    return () => clearTimeout(delayDebounceFn);
  }, [
    buildContextUpdateSelected,
    patient?.id,
    patient?.appointment_id,
    selectedDoctor,
    dataValue?.dataState?.selectedBranch
  ]);


  // Actual implementation of fetchSectionSuggestions registered on the ref
  // Actual implementation of fetchSectionSuggestions registered on the ref
  useEffect(() => {
    fetchSectionSuggestionsRef.current = async (section) => {
      if (!selectedDoctor || !patient?.id) return;
      loadCrossRecommendForSection(section);
    };

    fetchComplaintMlSuggestionsRef.current = async () => {
      if (!selectedDoctor || !patient?.id) return;
      loadCrossRecommendForSection('complaints');
      setComplaintMlSuggestions([]);
    };

    fetchFindingsMlSuggestionsRef.current = async () => {
      if (!selectedDoctor || !patient?.id) return;
      loadCrossRecommendForSection('findings');
      setFindingsMlSuggestions([]);
    };

    fetchDiagnosisMlSuggestionsRef.current = async () => {
      if (!selectedDoctor || !patient?.id) return;
      loadCrossRecommendForSection('diagnosis');
      setDiagnosisMlSuggestions([]);
    };
  }, [selectedDoctor, loadCrossRecommendForSection, patient?.id]);

  const dirtySectionsRef = useRef({});
  const isMountedRef = useRef(false);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  // Monitor state changes to mark sections as dirty
  useEffect(() => {
    if (isMountedRef.current) {
      dirtySectionsRef.current['complaints'] = true;
    }
  }, [selectedSymptoms]);

  useEffect(() => {
    if (isMountedRef.current) {
      dirtySectionsRef.current['findings'] = true;
    }
  }, [findings]);

  useEffect(() => {
    if (isMountedRef.current) {
      dirtySectionsRef.current['diagnosis'] = true;
    }
  }, [selectedDiagnosis]);

  useEffect(() => {
    if (isMountedRef.current) {
      dirtySectionsRef.current['medicines'] = true;
    }
  }, [prescription]);

  useEffect(() => {
    if (isMountedRef.current) {
      dirtySectionsRef.current['investigations'] = true;
    }
  }, [investigations]);

  useEffect(() => {
    if (isMountedRef.current) {
      dirtySectionsRef.current['diagnostic-tests'] = true;
    }
    console.log('labTest updated:', labTest);
  }, [labTest]);

  useEffect(() => {
    if (isMountedRef.current) {
      dirtySectionsRef.current['advice'] = true;
    }
  }, [advice]);

  useEffect(() => {
    if (isMountedRef.current) {
      dirtySectionsRef.current['instructions'] = true;
    }
  }, [instruction]);

  useEffect(() => {
    if (isMountedRef.current) {
      dirtySectionsRef.current['followup'] = true;
    }
  }, [selectedFollowUp, selectedDate, followupNote]);

  useEffect(() => {
    if (isMountedRef.current) {
      dirtySectionsRef.current['vital-signs'] = true;
    }
  }, [vitalSign]);

  useEffect(() => {
    if (isMountedRef.current) {
      dirtySectionsRef.current['medical-history'] = true;
    }
  }, [selectedMedicalHistoryMostUsed]);

  const storedPatientData = safeJsonParse(sessionStorage.getItem('patientData'));
  const patientId = patient?.id || storedPatientData?.id;
  const appointmentIdForDraft = patient?.appointment_id || patient?.appointment || storedPatientData?.appointment_id || storedPatientData?.appointment || location?.state?.appointmentDetails?.id || null;
  const draftStorageKey = doctorId && patientId
    ? `prescription-draft-${doctorId}-${patientId}-${appointmentIdForDraft || 'no-appointment'}`
    : null;

  if (currentPatientIdRef.current !== patientId) {
    currentPatientIdRef.current = patientId;
    handledInitialLoadRef.current = false;
    isNewCaseSessionRef.current = Boolean(
      (location?.state?.isNewCase || (typeof window !== 'undefined' && sessionStorage.getItem("isNewCase") === "true")) &&
      location?.state?.source !== 'last-case'
    );
    medicalHistoryPrefilledRef.current = false;
  }

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (!complaintsGroupsRef.current?.contains(event.target)) {
        setComplaintsGroupsMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  useEffect(() => {
    if (!openSubSections.has("complaints")) {
      setComplaintsGroupsMenuOpen(false);
    }
  }, [openSubSections]);

  const toggleComplaintGroupSelection = useCallback((groups) => {
    const selectedGroupNames = Array.isArray(groups) ? groups : (groups ? [groups] : []);
    setSelectedComplaintGroups(selectedGroupNames);

    if (selectedGroupNames.length === 0) {
      return;
    }

    const getGroupName = (g) => typeof g === "string" ? g : (g?.name || g?.label || g?.value || "");
    const allGroupComplaints = [];

    selectedGroupNames.forEach((grp) => {
      const groupData =
        customComplaintGroups.find((g) => getGroupName(g) === grp) ||
        complaintGroups.find((g) => getGroupName(g) === grp);

      if (groupData) {
        const rawItems = groupData.complaints || groupData.items || [];
        const items = Array.isArray(rawItems)
          ? rawItems
            .map((c) => typeof c === "string" ? c : (c?.symptomes || c?.symptoms || c?.complaint || c?.label || c?.name || c?.value || ""))
            .filter(Boolean)
          : [];
        allGroupComplaints.push(...items);
      }
    });

    if (allGroupComplaints.length > 0) {
      setSelectedSymptoms((prev) => {
        const existingNames = new Set((prev || []).map((p) => (p?.symptomes || p?.label || p?.name || '').toLowerCase().trim()));
        const toAdd = [];
        allGroupComplaints.forEach((item) => {
          const key = item.toLowerCase().trim();
          if (!existingNames.has(key)) {
            existingNames.add(key);
            toAdd.push({ symptomes: item, label: item, name: item });
          }
        });
        return [...(prev || []), ...toAdd];
      });
      message.success(`Loaded complaints from ${selectedGroupNames.join(', ')}`);
    }
  }, [customComplaintGroups, complaintGroups]);

  const toggleInvestigationGroupSelection = useCallback((groups) => {
    const selectedGroupNames = Array.isArray(groups) ? groups : (groups ? [groups] : []);
    setSelectedInvestigationGroups(selectedGroupNames);

    if (selectedGroupNames.length === 0) {
      return;
    }

    const norm = (v) => (v ?? '').toString().trim().toLowerCase();
    const allItems = [];

    selectedGroupNames.forEach((grp) => {
      const groupData =
        (customInvestigationGroups || []).find(g => norm(g.name || g.label || g.value) === norm(grp)) ||
        (investigationGroups || []).find(g => norm(g.name || g.label || g.value) === norm(grp));

      if (groupData) {
        const rawItems = groupData.investigations || groupData.items || groupData.data || [];
        if (Array.isArray(rawItems)) {
          rawItems.forEach(item => {
            const paramName = typeof item === 'string' ? item : (item?.parameter || item?.investigation || item?.label || item?.name || '');
            if (!paramName || !paramName.trim()) return;
            allItems.push({
              parameter: paramName.trim(),
              result: typeof item === 'object' ? (item.result || '') : '',
              unit: typeof item === 'object' ? (item.unit || '') : '',
              ref_range: typeof item === 'object' ? (item.ref_range || item.reference_range || '') : '',
              past_result: typeof item === 'object' ? (item.past_result || '') : '',
            });
          });
        }
      }
    });

    if (allItems.length > 0) {
      setInvestigations(prev => {
        const currentNames = new Set(
          prev.map(p => (p?.parameter || '').toLowerCase().trim())
        );
        const seen = new Set();
        const toAdd = [];
        allItems.forEach((item) => {
          const key = item.parameter.toLowerCase().trim();
          if (currentNames.has(key) || seen.has(key)) return;
          seen.add(key);

          const displayName = capitalizeFirstLetter(item.parameter);
          const template = (allInvestigationTemplates || []).find(t => {
            const paramName = getInvestigationParameterName(t) || '';
            return paramName.toLowerCase().trim() === key;
          });

          toAdd.push({
            id: generateId(),
            parameter: template ? capitalizeFirstLetter(getInvestigationParameterName(template)) : displayName,
            result: item.result || '',
            unit: item.unit || template?.unit || '',
            ref_range: item.ref_range || template?.ref_range || '',
            isNewParameter: !template,
            templateId: template?.id || null,
            backendId: null,
            past_result: item.past_result || '',
          });
        });

        if (toAdd.length === 0) {
          message.info(`All investigations from selected groups are already added`);
          return prev;
        }

        message.success(`Added ${toAdd.length} investigations from ${selectedGroupNames.join(', ')}`);
        return [...prev, ...toAdd];
      });
    }
  }, [investigationGroups, customInvestigationGroups, allInvestigationTemplates]);

  const toggleAdviceGroupSelection = useCallback((groups) => {
    const selectedGroupNames = Array.isArray(groups) ? groups : (groups ? [groups] : []);
    setSelectedAdviceGroups(selectedGroupNames);

    if (selectedGroupNames.length === 0) {
      return;
    }

    const norm = (s) => String(s || "").trim().toLowerCase();
    const allAdvice = [];
    selectedGroupNames.forEach((grp) => {
      const groupData =
        (customAdviceGroups || []).find(g => norm(g.name || g.label || g.value) === norm(grp)) ||
        (adviceGroups || []).find(g => norm(g.name || g.label || g.value) === norm(grp));

      if (groupData) {
        const rawItems = groupData.advice || groupData.items || groupData.data || [];
        const items = Array.isArray(rawItems)
          ? rawItems.map(a => typeof a === 'string' ? a : (a?.advice || a?.label || a?.name || a?.value || '')).filter(Boolean)
          : [];
        allAdvice.push(...items);
      }
    });

    if (allAdvice.length > 0) {
      setAdvice(prev => {
        const currentNames = new Set(prev.map(p => (typeof p === 'string' ? p : (p?.advice || p?.label || p?.name || '')).toLowerCase().trim()));
        const seen = new Set();
        const newItems = allAdvice.filter(i => {
          const key = i.toLowerCase().trim();
          if (currentNames.has(key) || seen.has(key)) return false;
          seen.add(key);
          return true;
        });

        if (newItems.length > 0) {
          message.success(`Added ${newItems.length} advice items from ${selectedGroupNames.join(', ')}`);
        } else {
          message.info(`All advice items from selected groups are already added`);
        }

        return [...prev, ...newItems];
      });
    }
  }, [adviceGroups, customAdviceGroups]);

  const toggleInstructionGroupSelection = useCallback((groups) => {
    const selectedGroupNames = Array.isArray(groups) ? groups : (groups ? [groups] : []);
    setSelectedInstructionGroups(selectedGroupNames);

    if (selectedGroupNames.length === 0) {
      return;
    }

    const norm = (s) => String(s || "").trim().toLowerCase();
    const allInstructions = [];
    selectedGroupNames.forEach((grp) => {
      const groupData =
        (customInstructionGroups || []).find(g => norm(g.name || g.label || g.value) === norm(grp)) ||
        (instructionGroups || []).find(g => norm(g.name || g.label || g.value) === norm(grp));

      if (groupData) {
        const rawItems = groupData.instructions || groupData.items || groupData.data || [];
        const items = Array.isArray(rawItems)
          ? rawItems.map(i => typeof i === 'string' ? i : (i?.instruction || i?.label || i?.name || i?.value || '')).filter(Boolean)
          : [];
        allInstructions.push(...items);
      }
    });

    if (allInstructions.length > 0) {
      setInstruction(prev => {
        const currentNames = new Set(prev.map(p => (typeof p === 'string' ? p : (p?.instruction || p?.label || p?.name || '')).toLowerCase().trim()));
        const seen = new Set();
        const newItems = allInstructions.filter(i => {
          const key = i.toLowerCase().trim();
          if (currentNames.has(key) || seen.has(key)) return false;
          seen.add(key);
          return true;
        });

        if (newItems.length > 0) {
          message.success(`Added ${newItems.length} instruction items from ${selectedGroupNames.join(', ')}`);
        } else {
          message.info(`All instruction items from selected groups are already added`);
        }

        return [...prev, ...newItems];
      });
    }
  }, [instructionGroups, customInstructionGroups]);

  const toggleMedicineGroupSelection = useCallback((groups) => {
    const selectedGroupNames = Array.isArray(groups) ? groups : (groups ? [groups] : []);
    setSelectedMedicineGroup(selectedGroupNames);

    if (selectedGroupNames.length === 0) {
      return;
    }

    const allRawItems = [];
    selectedGroupNames.forEach((grp) => {
      const groupData = medicineGroups.find(g => (g.name || g.label || g.value) === grp) ||
        customMedicineGroups.find(g => g.name === grp);
      const rawItems = groupData?.items || groupData?.medicines || [];
      allRawItems.push(...rawItems);
    });

    if (allRawItems.length > 0) {
      const existingDrugNames = new Set(
        (prescriptionStateRef.current || []).map(p =>
          (p?.drug_name || p?.product_name || '').toString().trim().toLowerCase()
        )
      );

      const seen = new Set();
      const itemsToAdd = allRawItems
        .map(m => {
          const drugName = typeof m === 'string' ? m : (m?.drug_name || m?.product_name || m?.name || m?.label || '');
          return {
            rawName: drugName,
            normalized: drugName.toString().trim().toLowerCase(),
            item: typeof m === 'object' ? m : {}
          };
        })
        .filter(m => m.normalized && !existingDrugNames.has(m.normalized) && !seen.has(m.normalized) && seen.add(m.normalized));

      if (itemsToAdd.length === 0) {
        message.info(`All medicines from selected groups are already added`);
        return;
      }

      const newItems = itemsToAdd.map(m => ({
        id: `temp-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        drug_name: m.rawName,
        type: m.item?.type || m.item?.drug_form || "TAB",
        frequency: m.item?.frequency || "",
        Intake: m.item?.Intake || m.item?.instructions || "",
        durationNumber: m.item?.durationNumber || "",
        duration: m.item?.duration || "Days",
        durationType: m.item?.durationType || "days",
        unit: m.item?.unit || "",
        quantity: m.item?.quantity || 1,
      }));

      setPrescription(prev => [...(prev || []), ...newItems]);
      message.success(`Added ${newItems.length} medicine(s) from ${selectedGroupNames.join(', ')}`);
    } else {
      message.warning(`Selected groups have no medicines`);
    }
  }, [medicineGroups, customMedicineGroups]);

  const toggleDiagnosticGroupSelection = useCallback((groups) => {
    const selectedGroupNames = Array.isArray(groups) ? groups : (groups ? [groups] : []);
    setSelectedDiagnosticGroups(selectedGroupNames);

    if (selectedGroupNames.length === 0) {
      return;
    }

    const normalize = (v) => (v ?? "").toString().trim().toLowerCase();
    const allItems = [];

    selectedGroupNames.forEach((grpName) => {
      const groupData =
        diagnosticGroups.find(
          (g) => normalize(g?.name || g?.label || g?.value) === normalize(grpName)
        ) ||
        (customDiagnosticGroups || []).find(
          (g) => normalize(g?.name || g?.label || g?.value) === normalize(grpName)
        );

      let rawTests =
        groupData?.tests ||
        groupData?.items ||
        groupData?.diagnostic_tests ||
        groupData?.test_names ||
        groupData?.group_tests ||
        [];

      if ((!rawTests || rawTests.length === 0) && groupData) {
        const fallback = Object.entries(groupData).find(
          ([, v]) =>
            Array.isArray(v) &&
            v.length > 0 &&
            v.every(
              (x) =>
                typeof x === "string" ||
                (x && typeof x === "object" && (x.name || x.label || x.value))
            )
        );
        rawTests = fallback ? fallback[1] : [];
      }

      if (rawTests && rawTests.length > 0) {
        const items = rawTests
          .map((t) => typeof t === "string" ? t : (t?.name || t?.label || t?.value || ""))
          .filter(Boolean);
        allItems.push(...items);
      }
    });

    if (allItems.length > 0) {
      setLabTest((prev) => {
        const existingNames = new Set((prev || []).map((p) => (p?.name || "").toLowerCase().trim()));
        const seen = new Set();
        const toAdd = allItems.filter(testName => {
          const key = testName.toLowerCase().trim();
          if (existingNames.has(key) || seen.has(key)) return false;
          seen.add(key);
          return true;
        }).map((testName, idx) => ({
          id: `temp-${Date.now()}-${idx}-${Math.random().toString(36).substr(2, 5)}`,
          name: testName.trim(),
        }));

        if (toAdd.length > 0) {
          message.success(`Added ${toAdd.length} test(s) from ${selectedGroupNames.join(', ')}`);
        } else {
          message.info(`All tests from selected groups are already added`);
        }

        return [...(prev || []), ...toAdd];
      });
    }
  }, [diagnosticGroups, customDiagnosticGroups]);

  const toggleFindingGroupSelection = useCallback((groups) => {
    const selectedGroupNames = Array.isArray(groups) ? groups : (groups ? [groups] : []);
    setSelectedFindingGroups(selectedGroupNames);

    if (selectedGroupNames.length === 0) {
      return;
    }

    const normalize = (f) =>
      (typeof f === 'string' ? f : (f?.finding || f?.label || f?.name || f?.value || '')).trim();
    const norm = (s) => String(s || "").trim().toLowerCase();

    const allFindings = [];
    selectedGroupNames.forEach((grp) => {
      const groupData =
        (customFindingGroups || []).find(g => norm(g.name || g.label || g.value) === norm(grp)) ||
        (findingGroups || []).find(g => norm(g.name || g.label || g.value) === norm(grp));

      if (groupData) {
        const rawItems = groupData.findings || groupData.items || groupData.data || [];
        const items = Array.isArray(rawItems)
          ? rawItems.map(normalize).filter(Boolean)
          : [];
        allFindings.push(...items);
      }
    });

    if (allFindings.length > 0) {
      setFindings(prev => {
        const currentNames = new Set(prev.map(p => normalize(p).toLowerCase()));
        const seen = new Set();
        const newItems = allFindings.filter(i => {
          const key = i.toLowerCase();
          if (currentNames.has(key) || seen.has(key)) return false;
          seen.add(key);
          return true;
        });

        if (newItems.length > 0) {
          message.success(`Added ${newItems.length} findings from ${selectedGroupNames.join(', ')}`);
        } else {
          message.info(`All findings from selected groups are already added`);
        }

        return newItems.length > 0 ? [...prev, ...newItems] : prev;
      });
    }
  }, [findingGroups, customFindingGroups]);

  const toggleDiagnosisGroupSelection = useCallback((groups) => {
    const selectedGroupNames = Array.isArray(groups) ? groups : (groups ? [groups] : []);
    setSelectedDiagnosisGroups(selectedGroupNames);

    if (selectedGroupNames.length === 0) {
      return;
    }

    const getGroupName = (g) => typeof g === "string" ? g : (g?.name || g?.label || g?.value || "");
    const allDiagnosisItems = [];

    selectedGroupNames.forEach((grp) => {
      const groupData =
        customDiagnosisGroups.find((g) => getGroupName(g) === grp) ||
        diagnosisGroups.find((g) => getGroupName(g) === grp);

      if (groupData) {
        const rawItems =
          groupData.diagnosis ||
          groupData.diagnoses ||
          groupData.items ||
          groupData.data ||
          [];

        const diagnosisItems = Array.isArray(rawItems)
          ? rawItems
            .map(item =>
              typeof item === "string"
                ? item
                : item?.diagnosis || item?.symptomes || item?.symptoms || item?.label || item?.name || item?.value || ""
            )
            .filter(Boolean)
          : [];
        allDiagnosisItems.push(...diagnosisItems);
      }
    });

    if (allDiagnosisItems.length > 0) {
      setSelectedDiagnosis(prev => {
        const existingNames = new Set((prev || []).map(p => (p?.symptomes || p?.label || p?.name || '').toLowerCase().trim()));
        const seen = new Set();
        const toAdd = allDiagnosisItems.filter(item => {
          const key = item.toLowerCase().trim();
          if (existingNames.has(key) || seen.has(key)) return false;
          seen.add(key);
          return true;
        }).map(item => ({ symptomes: item, label: item, name: item, diagnosis: item }));

        if (toAdd.length > 0) {
          message.success(`Added ${toAdd.length} diagnosis from ${selectedGroupNames.join(', ')}`);
        } else {
          message.info(`All diagnosis from selected groups are already added`);
        }

        return [...(prev || []), ...toAdd];
      });
    }
  }, [customDiagnosisGroups, diagnosisGroups]);

  const findGroupForDiagnosis = useCallback((diagnosisName) => {
    if (!diagnosisName) return null;
    const norm = String(diagnosisName).toLowerCase().trim();
    const allGroups = [...customDiagnosisGroups, ...diagnosisGroups];
    for (const g of allGroups) {
      const gName = g?.name || g?.label || g?.value || (typeof g === 'string' ? g : '');
      const rawItems = g?.diagnosis || g?.diagnoses || g?.items || g?.data || [];
      if (Array.isArray(rawItems)) {
        const itemNames = rawItems.map(item =>
          typeof item === 'string'
            ? item
            : (item?.diagnosis || item?.symptomes || item?.symptoms || item?.label || item?.name || item?.value || '')
        ).filter(Boolean);
        const match = itemNames.some(name => name.toLowerCase().trim() === norm);
        if (match) {
          return { name: gName, items: itemNames };
        }
      }
    }
    return null;
  }, [customDiagnosisGroups, diagnosisGroups]);

  const openVitalSettingsModal = useCallback(() => {
    const current = vitalSettingRows.length ? vitalSettingRows : getSavedVitalSettings();
    setVitalSettingsDraftRows(current.map((row) => ({ ...row, isNew: false })));
    setVitalSettingsActiveTab("vitals");
    setVitalSettingsModalOpen(true);
  }, [vitalSettingRows, getSavedVitalSettings]);

  const closeVitalSettingsModal = useCallback(() => {
    setVitalSettingsModalOpen(false);
  }, []);

  // ── Medicine Settings Modal Handlers ─────────────────────────────
  const openMedicineSettingsModal = useCallback(() => {
    setMedicineSettingsDraftColumns(medicineColumns.filter(col => !col.required).map((col) => ({ ...col })));
    setMedicineSettingsModalOpen(true);
  }, [medicineColumns]);

  const closeMedicineSettingsModal = useCallback(() => {
    setMedicineSettingsModalOpen(false);
  }, []);

  const openInvestigationSettingsDrawer = useCallback(() => {
    setInvestigationSettingsDraft({
      dateRange: investigationDateRangeVisible,
    });
    setInvestigationSettingsDrawerOpen(true);
  }, [investigationDateRangeVisible]);

  const closeInvestigationSettingsDrawer = useCallback(() => {
    setInvestigationSettingsDrawerOpen(false);
  }, []);

  const saveInvestigationSettingsDraft = useCallback(async () => {
    setInvestigationDateRangeVisible(investigationSettingsDraft.dateRange);

    try {
      await axios.post(`/apiV1/investigation-settings-config/${selectedDoctor}/`, {
        date_range_visible: investigationSettingsDraft.dateRange
      });
      message.success("Investigation settings saved successfully");
    } catch (error) {
      console.warn("Failed to save investigation settings:", error);
      message.error("Failed to save investigation settings");
    }

    setInvestigationSettingsDrawerOpen(false);
  }, [investigationSettingsDraft.dateRange, selectedDoctor]);

  const updateMedicineDraftColumn = useCallback((colId, patch) => {
    setMedicineSettingsDraftColumns((prev) =>
      prev.map((col) => (col.id === colId ? { ...col, ...patch } : col))
    );
  }, []);

  // ── Drag-to-reorder medicine columns ────────────────────────────────
  const handleMedicineSettingsDragStart = useCallback((index) => {
    medicineSettingsDragFromRef.current = index;
  }, []);

  const handleMedicineSettingsDragOver = useCallback((index) => {
    setMedicineSettingsDragOver(index);
  }, []);

  const handleMedicineSettingsDrop = useCallback((toIndex) => {
    const fromIndex = medicineSettingsDragFromRef.current;
    if (fromIndex === null || fromIndex === toIndex) {
      setMedicineSettingsDragOver(null);
      medicineSettingsDragFromRef.current = null;
      return;
    }
    setMedicineSettingsDraftColumns((prev) => {
      const reordered = [...prev];
      const [moved] = reordered.splice(fromIndex, 1);
      reordered.splice(toIndex, 0, moved);
      return reordered;
    });
    medicineSettingsDragFromRef.current = null;
    setMedicineSettingsDragOver(null);
  }, []);

  const saveMedicineSettingsDraft = useCallback(async () => {
    // 1. Get all required columns from the current medicineColumns
    const requiredCols = medicineColumns.filter(col => col.required);

    // Sort required columns by their existing sequence just to be safe
    requiredCols.sort((a, b) => (a.sequence ?? 0) - (b.sequence ?? 0));

    // 2. Map sequence onto the updated draft columns (optional columns)
    // Optional columns follow the required columns in sequence
    const updatedOptionalCols = medicineSettingsDraftColumns.map((col, index) => ({
      ...col,
      sequence: requiredCols.length + index
    }));

    // 3. Combine them into the complete list of columns
    const fullColumns = [...requiredCols, ...updatedOptionalCols];

    // 4. Update the state with the combined columns list
    setMedicineColumns(fullColumns);

    try {
      await saveMedicineColumnConfigApi(selectedDoctor, fullColumns);
      message.success("Medicine column settings saved successfully");
    } catch (error) {
      console.warn("Failed to save medicine column settings:", error);
      message.error("Failed to save medicine column settings");
    }

    setMedicineSettingsModalOpen(false);
  }, [medicineSettingsDraftColumns, medicineColumns, selectedDoctor]);

  // ── EMR Settings Drawer Handlers ─────────────────────────────────
  const openEmrSettingsDrawer = useCallback(() => {
    setEmrSettingsDraft(emrSettings);
    setEmrSettingsDrawerOpen(true);
  }, [emrSettings]);

  const closeEmrSettingsDrawer = useCallback(() => {
    setEmrSettingsDrawerOpen(false);
  }, []);

  const openCreateGroupModal = useCallback((section, anchorEl = null) => {
    setCreateGroupModal({ open: true, section, anchorEl });
  }, []);

  const closeCreateGroupModal = useCallback(() => {
    setCreateGroupModal({ open: false, section: null, anchorEl: null });
  }, []);

  const handleCreateGroupSave = useCallback((groupName) => {
    const section = createGroupModal.section;
    const trimmedName = groupName?.trim();

    // Validation: empty name
    if (!trimmedName) {
      message.error("Please enter a group name");
      return;
    }

    // Validation: duplicate name check (includes both custom and backend groups)
    const isDuplicateName = (nameToCheck) => {
      const normalized = nameToCheck.toLowerCase();
      // Check custom groups
      const checkGroups = (groups) => groups.some(g => (g.name || g).toLowerCase() === normalized);
      // Check backend groups (COMPLAINT_GROUP_OPTIONS, etc.)
      const checkBackend = (options) => options.some(o => { const v = o.value || o.label || o.name || (typeof o === 'string' ? o : ''); return typeof v === 'string' && v.toLowerCase() === normalized; });

      if (section === "Complaints") {
        return checkGroups(customComplaintGroups) || checkBackend(complaintGroups);
      } else if (section === "Findings") {
        return checkGroups(customFindingGroups) || checkBackend(FINDING_GROUP_OPTIONS);
      } else if (section === "Diagnosis") {
        return checkGroups(customDiagnosisGroups) || checkBackend(diagnosisGroups);
      } else if (section === "Investigation") {
        return checkGroups(customInvestigationGroups) || checkBackend(INVESTIGATION_GROUP_OPTIONS);

      } else if (section === "Advice") {
        return checkGroups(customAdviceGroups) || checkBackend(ADVICE_GROUP_OPTIONS);
      } else if (section === "Instructions") {
        return checkGroups(customInstructionGroups) || checkBackend(INSTRUCTION_GROUP_OPTIONS);
      } else if (section === "Medicines") {
        return checkGroups(customMedicineGroups) || checkBackend(medicineGroups || []);
      } else if (section === "Diagnostic Tests") {
        return checkGroups(customDiagnosticGroups) || checkBackend(diagnosticGroups || []);
      }
      return false;
    };

    if (isDuplicateName(trimmedName)) {
      message.error(`A group named "${trimmedName}" already exists`);
      return;
    }

    let targetGroups = [];
    let setTargetGroups = null;
    let currentItems = [];

    // Read current items from refs to avoid stale closures
    if (section === "Complaints") {
      targetGroups = customComplaintGroups;
      setTargetGroups = setCustomComplaintGroups;
      currentItems = selectedSymptomsRef.current;
    } else if (section === "Findings") {
      targetGroups = customFindingGroups;
      setTargetGroups = setCustomFindingGroups;
      currentItems = findingsStateRef.current;
    } else if (section === "Diagnosis") {
      targetGroups = customDiagnosisGroups;
      setTargetGroups = setCustomDiagnosisGroups;
      currentItems = (selectedDiagnosisStateRef.current || []).map(d => {
        if (typeof d === 'string') return d.trim();
        return (d?.diagnosis || d?.symptomes || d?.label || d?.name || d?.value || '').trim();
      }).filter(Boolean);
    } else if (section === "Investigation") {
      targetGroups = customInvestigationGroups;
      setTargetGroups = setCustomInvestigationGroups;
      currentItems = (investigationsDataRef.current || []).filter(i => i?.parameter?.trim());
    } else if (section === "Advice") {
      targetGroups = customAdviceGroups;
      setTargetGroups = setCustomAdviceGroups;
      currentItems = adviceListRef.current;
    } else if (section === "Instructions") {
      targetGroups = customInstructionGroups;
      setTargetGroups = setCustomInstructionGroups;
      currentItems = instructionListRef.current;
    } else if (section === "Medicines") {
      targetGroups = customMedicineGroups;
      setTargetGroups = setCustomMedicineGroups;
      currentItems = prescriptionStateRef.current;
    } else if (section === "Diagnostic Tests") {
      targetGroups = customDiagnosticGroups;
      setTargetGroups = setCustomDiagnosticGroups;
      currentItems = labTestStateRef.current || [];
    }

    // Validation: empty group (no items selected)
    if (!currentItems || currentItems.length === 0) {
      message.warning(`No ${section.toLowerCase()} selected. Please select items before creating a group.`);
      return;
    }


    const newGroup = { name: trimmedName };

    // Use refs and state fallbacks to get full data when building the group
    if (section === "Complaints") {
      const cItems = (selectedSymptomsRef.current || selectedSymptoms || []).map(s => typeof s === 'string' ? s : (s?.symptomes || s?.label || s?.name || ''));
      newGroup.complaints = cItems;
      newGroup.items = cItems;
    } else if (section === "Findings") {
      const fItems = (findingsStateRef.current || findings || []).map(f => typeof f === 'string' ? f : (f?.finding || f?.label || f?.name || ''));
      newGroup.findings = fItems;
      newGroup.items = fItems;
    } else if (section === "Diagnosis") {
      const dItems = (selectedDiagnosisStateRef.current || selectedDiagnosis || []).map(d => typeof d === 'string' ? d : (d?.diagnosis || d?.symptomes || d?.label || d?.name || d?.value || '')).filter(Boolean);
      newGroup.diagnosis = dItems;
      newGroup.items = dItems;
    } else if (section === "Investigation") {
      const rawList = (investigationsDataRef.current || investigations || []).filter(i => {
        const param = typeof i === 'string' ? i : (i?.parameter || i?.investigation || i?.name || '');
        return param && param.trim();
      });
      const invItems = rawList.map(i => {
        if (typeof i === 'string') return { parameter: i, result: '', unit: '', ref_range: '' };
        return {
          parameter: i.parameter || i.investigation || i.name || '',
          result: i.result || '',
          unit: i.unit || '',
          ref_range: i.ref_range || i.reference_range || '',
          past_result: i.past_result || '',
          date: i.date || '',
        };
      });
      newGroup.investigations = invItems;
      newGroup.items = invItems;
    } else if (section === "Advice") {
      const aItems = (adviceListRef.current || advice || []).map(a => typeof a === 'string' ? a : (a?.advice || a?.label || a?.name || ''));
      newGroup.advice = aItems;
      newGroup.items = aItems;
    } else if (section === "Instructions") {
      const iItems = (instructionListRef.current || instruction || []).map(i => typeof i === 'string' ? i : (i?.instruction || i?.label || i?.name || ''));
      newGroup.instructions = iItems;
      newGroup.items = iItems;
    } else if (section === "Medicines") {
      const mItems = (prescriptionStateRef.current || prescription || []).map(m => typeof m === 'string' ? m : (m?.drug_name || m?.name || m?.label || m?.value || ''));
      newGroup.medicines = mItems;
      newGroup.items = mItems;
    } else if (section === "Diagnostic Tests") {
      const tItems = (labTestStateRef.current || labTest || []).map(t => typeof t === 'string' ? t : (t?.name || t?.label || t?.value || '')).filter(Boolean);
      newGroup.tests = tItems;
      newGroup.items = tItems;
    }

    if (selectedDoctor) {
      const saveToBackend = () => {
        if (section === "Complaints") {
          return createComplaintGroup(selectedDoctor, newGroup);
        } else if (section === "Findings") {
          return createFindingGroup(selectedDoctor, newGroup);
        } else if (section === "Diagnosis") {
          return createDiagnosisGroup(selectedDoctor, newGroup);
        } else if (section === "Investigation") {
          return createInvestigationGroup(selectedDoctor, newGroup);
        } else if (section === "Advice") {
          return createAdviceGroup(selectedDoctor, newGroup);
        } else if (section === "Instructions") {
          return createInstructionGroup(selectedDoctor, newGroup);
        } else if (section === "Medicines") {
          return createMedicineGroupApi(selectedDoctor, newGroup);
        } else if (section === "Diagnostic Tests") {
          return createDiagnosticTestGroup(selectedDoctor, newGroup);
        }
        return Promise.resolve();
      };

      saveToBackend()
        .then((res) => {
          const created = res?.data || res;
          if (created?.id) {
            newGroup.id = created.id;
          }
          message.success(`${trimmedName} group created successfully`);
        })
        .catch((err) => {
          console.warn(`Failed to save ${section.toLowerCase()} group to server:`, err);
          message.success(`${trimmedName} group created successfully`);
        });
    } else {
      const itemsCount = newGroup.complaints?.length || newGroup.findings?.length || newGroup.diagnosis?.length || newGroup.investigations?.length || newGroup.advice?.length || newGroup.medicines?.length || newGroup.tests?.length || 0;
      message.success(`${trimmedName} group created with ${itemsCount} items`);
    }

    setTargetGroups((prev) => {
      const updated = [...(prev || []), newGroup];
      try {
        const docId = selectedDoctor || 'default';
        const keyMap = {
          "Complaints": "complaint",
          "Findings": "finding",
          "Diagnosis": "diagnosis",
          "Investigation": "investigation",
          "Advice": "advice",
          "Instructions": "instruction",
          "Medicines": "medicine",
          "Diagnostic Tests": "diagnostic"
        };
        const sKey = keyMap[section] || section.toLowerCase();
        localStorage.setItem(`emr_custom_${sKey}_groups_${docId}`, JSON.stringify(updated));
        localStorage.setItem(`emr_custom_${sKey}_groups_global`, JSON.stringify(updated));
        localStorage.setItem(`custom_${sKey}_groups`, JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });

    // Retain selected tags (do NOT clear them) and set created group as the selected group
    if (section === "Complaints") {
      setSelectedComplaintGroups([trimmedName]);
    } else if (section === "Findings") {
      setSelectedFindingGroups([trimmedName]);
    } else if (section === "Diagnosis") {
      setSelectedDiagnosisGroups([trimmedName]);
    } else if (section === "Investigation") {
      setSelectedInvestigationGroups([trimmedName]);
    } else if (section === "Advice") {
      setSelectedAdviceGroups([trimmedName]);
    } else if (section === "Instructions") {
      setSelectedInstructionGroups([trimmedName]);
    } else if (section === "Medicines") {
      setSelectedMedicineGroup([trimmedName]);
    } else if (section === "Diagnostic Tests") {
      setSelectedDiagnosticGroups([trimmedName]);
    }

    closeCreateGroupModal();
  }, [createGroupModal.section, closeCreateGroupModal, customComplaintGroups, customFindingGroups, customDiagnosisGroups, customInvestigationGroups, customAdviceGroups, customMedicineGroups, customDiagnosticGroups, complaintGroups, diagnosisGroups, diagnosticGroups, selectedDoctor]);

  const _deleteCustomGroup = useCallback((groupName, section) => {
    const deleteFromBackend = (groupToDelete, deleteFn) => {
      const groupId = groupToDelete?.id || groupToDelete?._id;
      if (groupId && selectedDoctor) {
        deleteFn(selectedDoctor, groupId)
          .then(() => {
            message.success(`"${groupName}" group deleted from server`);
          })
          .catch((err) => {
            console.error(`Failed to delete ${section.toLowerCase()} group from server:`, err);
            message.warning(`"${groupName}" deleted locally but failed to delete from server`);
          });
      }
    };

    if (section === "Complaints") {
      const groupToDelete = complaintGroups.find(g => (g.name || g.label || g.value) === groupName) ||
        customComplaintGroups.find(g => (g.name || g.label || g.value) === groupName);
      deleteFromBackend(groupToDelete, deleteComplaintGroup);
      setComplaintGroups(prev => prev.filter(g => (g.name || g.label || g.value || g) !== groupName));
      setCustomComplaintGroups(prev => prev.filter(g => (g.name || g.label || g.value || g) !== groupName));
      setSelectedComplaintGroups(prev => prev.filter(g => g !== groupName));
    } else if (section === "Findings") {
      const groupToDelete = findingGroups.find(g => (g.name || g.label || g.value) === groupName) ||
        customFindingGroups.find(g => (g.name || g.label || g.value) === groupName);
      deleteFromBackend(groupToDelete, deleteFindingGroup);
      setFindingGroups(prev => prev.filter(g => (g.name || g.label || g.value || g) !== groupName));
      setCustomFindingGroups(prev => {
        const filtered = prev.filter(g => (g.name || g.label || g.value || g) !== groupName);
        try {
          const docId = selectedDoctor || 'default';
          localStorage.setItem(`emr_custom_finding_groups_${docId}`, JSON.stringify(filtered));
          localStorage.setItem('emr_custom_finding_groups_global', JSON.stringify(filtered));
          localStorage.setItem('custom_finding_groups', JSON.stringify(filtered));
        } catch (e) {}
        return filtered;
      });
      setSelectedFindingGroups(prev => prev.filter(g => g !== groupName));
    } else if (section === "Diagnosis") {
      const groupToDelete = diagnosisGroups.find(g => (g.name || g.label || g.value) === groupName) ||
        customDiagnosisGroups.find(g => (g.name || g.label || g.value) === groupName);
      deleteFromBackend(groupToDelete, deleteDiagnosisGroup);
      setDiagnosisGroups(prev => prev.filter(g => (g.name || g.label || g.value || g) !== groupName));
      setCustomDiagnosisGroups(prev => prev.filter(g => (g.name || g.label || g.value || g) !== groupName));
      setSelectedDiagnosisGroups(prev => prev.filter(g => g !== groupName));
    } else if (section === "Investigation") {
      const groupToDelete = investigationGroups.find(g => (g.name || g.label || g.value) === groupName) ||
        customInvestigationGroups.find(g => (g.name || g.label || g.value) === groupName);
      deleteFromBackend(groupToDelete, deleteInvestigationGroup);
      setInvestigationGroups(prev => prev.filter(g => (g.name || g.label || g.value || g) !== groupName));
      setCustomInvestigationGroups(prev => {
        const filtered = prev.filter(g => (g.name || g.label || g.value || g) !== groupName);
        try {
          const docId = selectedDoctor || 'default';
          localStorage.setItem(`emr_custom_investigation_groups_${docId}`, JSON.stringify(filtered));
          localStorage.setItem('emr_custom_investigation_groups_global', JSON.stringify(filtered));
          localStorage.setItem('custom_investigation_groups', JSON.stringify(filtered));
        } catch (e) {}
        return filtered;
      });
      setSelectedInvestigationGroups(prev => prev.filter(g => g !== groupName));
    } else if (section === "Advice") {
      const groupToDelete = adviceGroups.find(g => (g.name || g.label || g.value) === groupName) ||
        customAdviceGroups.find(g => (g.name || g.label || g.value) === groupName);
      deleteFromBackend(groupToDelete, deleteAdviceGroup);
      setAdviceGroups(prev => prev.filter(g => (g.name || g.label || g.value || g) !== groupName));
      setCustomAdviceGroups(prev => {
        const filtered = prev.filter(g => (g.name || g.label || g.value || g) !== groupName);
        try {
          const docId = selectedDoctor || 'default';
          localStorage.setItem(`emr_custom_advice_groups_${docId}`, JSON.stringify(filtered));
          localStorage.setItem('emr_custom_advice_groups_global', JSON.stringify(filtered));
          localStorage.setItem('custom_advice_groups', JSON.stringify(filtered));
        } catch (e) {}
        return filtered;
      });
      setSelectedAdviceGroups(prev => prev.filter(g => g !== groupName));
    } else if (section === "Instructions") {
      const groupToDelete = instructionGroups.find(g => (g.name || g.label || g.value) === groupName) ||
        customInstructionGroups.find(g => (g.name || g.label || g.value) === groupName);
      deleteFromBackend(groupToDelete, deleteInstructionGroup);
      setInstructionGroups(prev => prev.filter(g => (g.name || g.label || g.value || g) !== groupName));
      setCustomInstructionGroups(prev => {
        const filtered = prev.filter(g => (g.name || g.label || g.value || g) !== groupName);
        try {
          const docId = selectedDoctor || 'default';
          localStorage.setItem(`emr_custom_instruction_groups_${docId}`, JSON.stringify(filtered));
          localStorage.setItem('emr_custom_instruction_groups_global', JSON.stringify(filtered));
          localStorage.setItem('custom_instruction_groups', JSON.stringify(filtered));
        } catch (e) {}
        return filtered;
      });
      setSelectedInstructionGroups(prev => prev.filter(g => g !== groupName));
    } else if (section === "Medicines") {
      const groupToDelete = medicineGroups.find(g => (g.name || g.label || g.value) === groupName) ||
        customMedicineGroups.find(g => (g.name || g.label || g.value) === groupName);
      deleteFromBackend(groupToDelete, deleteMedicineGroupApi);
      setMedicineGroups(prev => prev.filter(g => (g.name || g.label || g.value || g) !== groupName));
      setCustomMedicineGroups(prev => prev.filter(g => (g.name || g.label || g.value || g) !== groupName));
      setSelectedMedicineGroup(prev => prev.filter(g => g !== groupName));
    } else if (section === "Diagnostic Tests") {
      const groupToDelete = diagnosticGroups.find(g => (g.name || g.label || g.value) === groupName) ||
        customDiagnosticGroups.find(g => (g.name || g.label || g.value) === groupName);
      deleteFromBackend(groupToDelete, deleteDiagnosticTestGroup);
      setDiagnosticGroups(prev => prev.filter(g => (g.name || g.label || g.value || g) !== groupName));
      setCustomDiagnosticGroups(prev => prev.filter(g => (g.name || g.label || g.value || g) !== groupName));
      setSelectedDiagnosticGroups(prev => prev.filter(g => g !== groupName));
    }
    message.success(`"${groupName}" group deleted`);
  }, [complaintGroups, findingGroups, diagnosisGroups, investigationGroups, adviceGroups, instructionGroups, medicineGroups, diagnosticGroups, customComplaintGroups, customFindingGroups, customDiagnosisGroups, customInvestigationGroups, customAdviceGroups, customInstructionGroups, customMedicineGroups, customDiagnosticGroups, selectedDoctor]);

  const updateVitalDraftRow = useCallback((rowId, patch) => {
    setVitalSettingsDraftRows((prev) => {
      const current = prev.length ? prev : vitalSettingRows;
      return current.map((row) => (row.id === rowId ? { ...row, ...patch } : row));
    });
  }, [vitalSettingRows]);

  // ── Drag-to-reorder vital settings rows ─────────────────────────────
  const vitalDragFromRef = useRef(null);
  const [vitalDragOver, setVitalDragOver] = useState(null);

  const handleVitalDragStart = useCallback((index) => {
    vitalDragFromRef.current = index;
  }, []);

  const handleVitalDragOver = useCallback((index) => {
    setVitalDragOver(index);
  }, []);

  const handleVitalDrop = useCallback((toIndex) => {
    const fromIndex = vitalDragFromRef.current;
    if (fromIndex === null || fromIndex === toIndex) {
      setVitalDragOver(null);
      vitalDragFromRef.current = null;
      return;
    }
    setVitalSettingsDraftRows((prev) => {
      const current = prev.length ? prev : vitalSettingRows;
      const reordered = [...current];
      const [moved] = reordered.splice(fromIndex, 1);
      reordered.splice(toIndex, 0, moved);
      return reordered;
    });
    vitalDragFromRef.current = null;
    setVitalDragOver(null);
  }, [vitalSettingRows]);

  const addNewVitalSettingRow = useCallback(() => {
    setVitalSettingsDraftRows((prev) => {
      const current = prev.length ? prev : vitalSettingRows;
      const customCount = current.filter(r => r.id.startsWith('custom') || r.isCustom).length + 1;
      return [
        ...current,
        {
          id: `custom_${Date.now()}`,
          label: `New vital ${customCount}`,
          type: "Number",
          unit: "Unit",
          unitOptions: ["Unit", "mg", "ml", "bpm", "cm", "kg", "count", "score"],
          mode: "Manual",
          modeOptions: ["Manual", "Auto"],
          visible: true,
          isCustom: true,
          isNew: true,
        },
      ];
    });
  }, [vitalSettingRows]);

  const saveVitalSettingsDraft = useCallback(async () => {
    // Add sequence based on current array order after drag-and-drop reordering
    const rowsWithSequence = (vitalSettingsDraftRows.length ? vitalSettingsDraftRows : vitalSettingRows)
      .map((row, index) => ({
        ...row,
        sequence: index,
        isNew: false
      }));

    setVitalSettingRows(rowsWithSequence);

    const edoRow = rowsWithSequence.find(r => r.id === 'edo');
    const baseCalcList = Array.isArray(calculatorConfigs)
      ? [...calculatorConfigs]
      : (calculatorConfigs && typeof calculatorConfigs === 'object'
          ? Object.values(calculatorConfigs).filter(c => c && typeof c === 'object' && c.id)
          : [...DEFAULT_CALCULATOR_CONFIGS]);

    const updatedCalcConfigs = baseCalcList.map(c => {
      if (c.id === 'edo' && edoRow) {
        return { ...c, visible: edoRow.visible !== false };
      }
      return c;
    });

    if (edoRow && !updatedCalcConfigs.some(c => c.id === 'edo')) {
      updatedCalcConfigs.push({
        id: 'edo',
        label: 'EDO',
        name: 'EDO',
        visible: edoRow.visible !== false
      });
    }

    setCalculatorConfigs(updatedCalcConfigs);

    try {
      const docId = selectedDoctor || 'default';
      localStorage.setItem(`vital_settings_config_${docId}`, JSON.stringify(rowsWithSequence));
      localStorage.setItem('vital_settings_config_default', JSON.stringify(rowsWithSequence));
      localStorage.setItem('vital_settings_config', JSON.stringify(rowsWithSequence));

      localStorage.setItem(`calculator_configs_${docId}`, JSON.stringify(updatedCalcConfigs));
      localStorage.setItem(`emr_vital_calculator_configs_${docId}`, JSON.stringify(updatedCalcConfigs));
      localStorage.setItem('emr_vital_calculator_configs', JSON.stringify(updatedCalcConfigs));

      const tempRow = rowsWithSequence.find(r => r.id === 'temperature');
      if (tempRow && tempRow.unit) {
        localStorage.setItem('vital_settings_temperature_unit', tempRow.unit);
        setVitalSign(prev => ({ ...prev, temperature_unit: tempRow.unit }));
      }
    } catch (e) {
      console.warn("Failed to persist vital settings to localStorage:", e);
    }

    try {
      if (selectedDoctor) {
        await axios.post(`/apiV1/vital-settings-config/${selectedDoctor}/`, {
          vital_rows: rowsWithSequence
        });
      }

      try {
        if (selectedDoctor) {
          await axios.post(`/apiV1/calculator-config/${selectedDoctor}/`, {
            calculators: updatedCalcConfigs
          });
        }
      } catch (calcError) {
        console.warn("Failed to save calculator configs:", calcError);
      }

      message.success("Vital settings saved successfully");
    } catch (error) {
      console.warn("Failed to save vital settings:", error);
      message.success("Vital settings saved successfully");
    }

    setVitalSettingsModalOpen(false);
  }, [vitalSettingsDraftRows, vitalSettingRows, selectedDoctor, calculatorConfigs]);

  const AI_FEATURES_ENABLED = true;

  const fetchSmartSuggestions = useCallback(() => {
    if (!AI_FEATURES_ENABLED) return;

    if (smartSuggestDebounceRef.current) {
      clearTimeout(smartSuggestDebounceRef.current);
    }

    smartSuggestDebounceRef.current = setTimeout(async () => {
      try {
        const patientId = patient?.id || patient?.patient_id;
        if (!patientId) return;

        const allSuggestions = await fetchEMRPredictAll({
          patientId: patientId,
          appointmentId: patient?.appointment_id || null,
          doctorId: selectedDoctor,
          branchId: selectedBranchDetails?.id || null,
          knownTabs: getEMRKnownTabs(),
          vitals: getEMRVitalsPayload(),
          limit: 10
        });

        if (allSuggestions && Object.keys(allSuggestions).length > 0) {
          // 1. Update EMR Suggestions Cache
          setEmrSuggestions(prev => ({ ...prev, ...allSuggestions }));

          // 2. Map complaints -> symptom chips
          if (Array.isArray(allSuggestions.complaints) && allSuggestions.complaints.length > 0) {
            const newSymptomChips = allSuggestions.complaints.map((item, idx) => ({
              value: item.label,
              label: item.label,
              data: { id: `smart-sym-${idx}`, symptomes: item.label, _isSmart: true },
            }));
            setMostUsedSymptoms(newSymptomChips);
          }

          // 3. Map diagnostic-tests -> lab tests chips
          if (Array.isArray(allSuggestions['diagnostic-tests']) && allSuggestions['diagnostic-tests'].length > 0) {
            const newLabChips = allSuggestions['diagnostic-tests'].map((item, idx) => ({
              value: item.label,
              label: item.label,
              data: { id: `smart-lab-${idx}`, name: item.label, _isSmart: true },
            }));
            setMostUsedLabTests(newLabChips);
          }

          // 4. Map diagnosis -> diagnosis list options
          if (Array.isArray(allSuggestions.diagnosis) && allSuggestions.diagnosis.length > 0) {
            const newDiagOptions = allSuggestions.diagnosis.map((item, idx) => ({
              value: item.label,
              data: { id: `smart-diag-${idx}`, symptomes: item.label, _isSmart: true },
            }));
            setPrefilledDiagnosis(prev => {
              const nonSmart = (prev || []).filter(d => !d?.data?._isSmart);
              return [...newDiagOptions, ...nonSmart];
            });
          }

          // 5. Map medicines -> medicine list suggestions
          if (Array.isArray(allSuggestions.medicines) && allSuggestions.medicines.length > 0) {
            const newMedicineChips = allSuggestions.medicines.map((item, idx) => ({
              value: item.label,
              label: item.label,
              data: {
                id: `smart-med-${idx}`,
                product_name: item.label,
                drug_name: item.label,
                _isSmart: true
              },
            }));
            setPreLoadedPresMedicineList(newMedicineChips);
          }
        }
      } catch (err) {
        console.warn('[SmartSuggestions] predict-all prefetch failed:', err?.message || err);
      }
    }, 400);
  }, [
    patient?.appointment_id,
    patient?.id,
    patient?.patient_id,
    selectedDoctor,
    selectedBranchDetails?.id,
    getEMRKnownTabs,
    getEMRVitalsPayload,
  ]);

  useEffect(() => {
    if (!patient?.appointment_id) return;

    // Do not trigger on page load when EMR context is completely empty
    const hasContext =
      (selectedSymptoms && selectedSymptoms.length > 0) ||
      (findings && findings.length > 0) ||
      (selectedDiagnosis && selectedDiagnosis.length > 0) ||
      (prescription && prescription.length > 0) ||
      (labTest && labTest.length > 0) ||
      (advice && advice.length > 0) ||
      (instruction && instruction.length > 0);

    if (!hasContext) return;

    const hasAnyOpenClinicalSection =
      openSubSections.has('complaints') ||
      openSubSections.has('findings') ||
      openSubSections.has('diagnosis') ||
      openSubSections.has('medicine-list') ||
      openSubSections.has('investigations') ||
      openSubSections.has('diagnostic-tests') ||
      openSubSections.has('advice') ||
      openSubSections.has('instructions') ||
      openSubSections.has('summary');

    if (!hasAnyOpenClinicalSection) return;

    // fetchSmartSuggestions();
    return () => {
      if (smartSuggestDebounceRef.current) clearTimeout(smartSuggestDebounceRef.current);
    };
  }, [
    selectedSymptoms,
    findings,
    selectedDiagnosis,
    prescription,
    labTest,
    advice,
    instruction,
    fetchSmartSuggestions,
    patient?.appointment_id,
    openSubSections,
  ]);

  const buildDraftPayload = useCallback(() => {
    try {
      const rawMedicineIds = Array.isArray(prescriptionIds) && prescriptionIds.length
        ? prescriptionIds.filter(Boolean)
        : (Array.isArray(prescription) ? prescription.map(m => m?.id).filter(Boolean) : []);

      const medicineIdsFromState = rawMedicineIds
        .filter(id => id != null && (typeof id === 'number' ? Number.isInteger(id) : /^\d+$/.test(String(id).trim())))
        .map(id => typeof id === 'number' ? id : parseInt(id, 10));

      const _selectedFUOption = Array.isArray(followupOptions)
        ? followupOptions.find(o => String(o?.value) === String(selectedFollowUp))
        : null;

      const nextFollowUpStr = (selectedFollowUp === -1 && selectedDate)
        ? `On ${dayjs(selectedDate).format("DD MMM YYYY (dddd)")}`
        : getFollowUpDisplayText(selectedFollowUp, selectedDate);

      const payload = {
        doctor: doctorId,
        patient: patientId,
        appointment: patient?.appointment_id,
        appointment_number: patient?.appointment_number,
        medicine: medicineIdsFromState,
        prescription_ids: medicineIdsFromState,
        prescription: Array.isArray(prescription) ? prescription.map(m => ({ ...m })) : [],
        medicines: Array.isArray(prescription) ? prescription.map(m => ({ ...m })) : [],
        medicine_json: (Array.isArray(prescription)
          ? prescription.map(m => {
            const sanitized = { ...m };
            sanitized.dosage_frequency = sanitized.frequency === undefined ? "" : sanitized.frequency;
            sanitized.instructions = sanitized.Intake === undefined ? "" : sanitized.Intake;
            sanitized.intake = sanitized.Intake === undefined ? "" : sanitized.Intake;
            sanitized.duration_number = sanitized.durationNumber === undefined ? "" : sanitized.durationNumber;
            sanitized.duration_display = sanitized.duration === undefined ? "Days" : sanitized.duration;

            sanitized.frequency = sanitized.frequency === undefined ? "" : sanitized.frequency;
            sanitized.Intake = sanitized.Intake === undefined ? "" : sanitized.Intake;
            sanitized.durationNumber = sanitized.durationNumber === undefined ? "" : sanitized.durationNumber;
            sanitized.duration = sanitized.duration === undefined ? "Days" : sanitized.duration;
            sanitized.durationType = sanitized.durationType === undefined ? "days" : sanitized.durationType;
            sanitized.quantity = sanitized.quantity === undefined ? null : sanitized.quantity;

            if (Array.isArray(sanitized.taperingSteps)) {
              sanitized.taperingSteps = sanitized.taperingSteps.map(step => {
                const s = { ...step };
                s.dosage_frequency = s.frequency === undefined ? "" : s.frequency;
                s.instructions = s.Intake === undefined ? "" : s.Intake;
                s.intake = s.Intake === undefined ? "" : s.Intake;
                s.duration_number = s.durationNumber === undefined ? "" : s.durationNumber;
                s.duration_display = s.duration === undefined ? "Days" : s.duration;

                s.frequency = s.frequency === undefined ? "" : s.frequency;
                s.Intake = s.Intake === undefined ? "" : s.Intake;
                s.durationNumber = s.durationNumber === undefined ? "" : s.durationNumber;
                s.duration = s.duration === undefined ? "Days" : s.duration;
                s.durationType = s.durationType === undefined ? "days" : s.durationType;
                return s;
              });
            }
            return sanitized;
          })
          : []),
        medicine_details: (Array.isArray(prescription)
          ? prescription.map(m => {
            const sanitized = { ...m };
            sanitized.dosage_frequency = sanitized.frequency === undefined ? "" : sanitized.frequency;
            sanitized.instructions = sanitized.Intake === undefined ? "" : sanitized.Intake;
            sanitized.intake = sanitized.Intake === undefined ? "" : sanitized.Intake;
            sanitized.duration_number = sanitized.durationNumber === undefined ? "" : sanitized.durationNumber;
            sanitized.duration_display = sanitized.duration === undefined ? "Days" : sanitized.duration;

            sanitized.frequency = sanitized.frequency === undefined ? "" : sanitized.frequency;
            sanitized.Intake = sanitized.Intake === undefined ? "" : sanitized.Intake;
            sanitized.durationNumber = sanitized.durationNumber === undefined ? "" : sanitized.durationNumber;
            sanitized.duration = sanitized.duration === undefined ? "Days" : sanitized.duration;
            sanitized.durationType = sanitized.durationType === undefined ? "days" : sanitized.durationType;
            sanitized.quantity = sanitized.quantity === undefined ? null : sanitized.quantity;

            if (Array.isArray(sanitized.taperingSteps)) {
              sanitized.taperingSteps = sanitized.taperingSteps.map(step => {
                const s = { ...step };
                s.dosage_frequency = s.frequency === undefined ? "" : s.frequency;
                s.instructions = s.Intake === undefined ? "" : s.Intake;
                s.intake = s.Intake === undefined ? "" : s.Intake;
                s.duration_number = s.durationNumber === undefined ? "" : s.durationNumber;
                s.duration_display = s.duration === undefined ? "Days" : s.duration;

                s.frequency = s.frequency === undefined ? "" : s.frequency;
                s.Intake = s.Intake === undefined ? "" : s.Intake;
                s.durationNumber = s.durationNumber === undefined ? "" : s.durationNumber;
                s.duration = s.duration === undefined ? "Days" : s.duration;
                s.durationType = s.durationType === undefined ? "days" : s.durationType;
                return s;
              });
            }
            return sanitized;
          })
          : []),
        medicine_data: (Array.isArray(prescription)
          ? prescription.map(m => {
            const sanitized = { ...m };
            sanitized.dosage_frequency = sanitized.frequency === undefined ? "" : sanitized.frequency;
            sanitized.instructions = sanitized.Intake === undefined ? "" : sanitized.Intake;
            sanitized.intake = sanitized.Intake === undefined ? "" : sanitized.Intake;
            sanitized.duration_number = sanitized.durationNumber === undefined ? "" : sanitized.durationNumber;
            sanitized.duration_display = sanitized.duration === undefined ? "Days" : sanitized.duration;

            sanitized.frequency = sanitized.frequency === undefined ? "" : sanitized.frequency;
            sanitized.Intake = sanitized.Intake === undefined ? "" : sanitized.Intake;
            sanitized.durationNumber = sanitized.durationNumber === undefined ? "" : sanitized.durationNumber;
            sanitized.duration = sanitized.duration === undefined ? "Days" : sanitized.duration;
            sanitized.durationType = sanitized.durationType === undefined ? "days" : sanitized.durationType;
            sanitized.quantity = sanitized.quantity === undefined ? null : sanitized.quantity;

            if (Array.isArray(sanitized.taperingSteps)) {
              sanitized.taperingSteps = sanitized.taperingSteps.map(step => {
                const s = { ...step };
                s.dosage_frequency = s.frequency === undefined ? "" : s.frequency;
                s.instructions = s.Intake === undefined ? "" : s.Intake;
                s.intake = s.Intake === undefined ? "" : s.Intake;
                s.duration_number = s.durationNumber === undefined ? "" : s.durationNumber;
                s.duration_display = s.duration === undefined ? "Days" : s.duration;

                s.frequency = s.frequency === undefined ? "" : s.frequency;
                s.Intake = s.Intake === undefined ? "" : s.Intake;
                s.durationNumber = s.durationNumber === undefined ? "" : s.durationNumber;
                s.duration = s.duration === undefined ? "Days" : s.duration;
                s.durationType = s.durationType === undefined ? "days" : s.durationType;
                return s;
              });
            }
            return sanitized;
          })
          : []),
        medical_note: medicinalNote?.note || '',
        medicinal_note: medicinalNote?.note || '',
        medicinalNote: medicinalNote?.note || '',
        internal_notes: medicinalNote?.note || '',
        symptoms: (selectedSymptoms || [])
          .map(e => e?.id)
          .filter(id => id != null && (typeof id === 'number' ? Number.isInteger(id) : /^\d+$/.test(String(id).trim())))
          .map(id => typeof id === 'number' ? id : parseInt(id, 10)),
        symptom_ids: (selectedSymptoms || [])
          .map(e => e?.id)
          .filter(id => id != null && (typeof id === 'number' ? Number.isInteger(id) : /^\d+$/.test(String(id).trim())))
          .map(id => typeof id === 'number' ? id : parseInt(id, 10)),
        symptom_file: (symptomFile || []),
        symptom_with_severity: (selectedSymptoms || []).map(each => {
          const id = each?.id;
          const severityData = id != null ? symptomSeverityData?.[id] : undefined;
          const name = each?.symptomes || each?.label || each?.name || '';

          if (!severityData || Object.keys(severityData).length === 0) return name;

          const hasValidSeverityData =
            (severityData?.facing_since && String(severityData.facing_since).trim() !== '') ||
            (severityData?.severity && String(severityData.severity).trim() !== '') ||
            (severityData?.note && String(severityData.note).trim() !== '');

          if (!hasValidSeverityData) return name;

          const parts = [];
          if (severityData?.facing_since && String(severityData.facing_since).trim() !== '') {
            parts.push(`Suffering since ${severityData.facing_since} days`);
          }
          if (severityData?.severity && String(severityData.severity).trim() !== '') {
            parts.push(severityData.severity);
          }
          if (severityData?.note && String(severityData.note).trim() !== '') {
            parts.push(`Note: ${severityData.note}`);
          }

          return parts.length > 0 ? `${name} (${parts.join(', ')})` : name;
        }),

        symptoms_json: (selectedSymptoms || [])
          .map((each, idx) => {
            const name = each?.symptomes || each?.label || each?.name || (typeof each === 'string' ? each : '');
            if (!name) return null;
            const id = each?.id || `complaint-${idx}`;
            const sev = (each?.id != null ? symptomSeverityData?.[each.id] : undefined) || symptomSeverityData?.[id] || {};
            return {
              id,
              symptomes: name,
              name,
              label: name,
              note: sev?.note || '',
              severity: sev?.severity || '',
              facing_since: sev?.facing_since || ''
            };
          })
          .filter(Boolean),
        symptom_severity_data: symptomSeverityData || {},
        complaints: (selectedSymptoms || [])
          .map(e => e?.symptomes || e?.label || e?.name || (typeof e === 'string' ? e : ''))
          .filter(Boolean),
        selected_complaints: (selectedSymptoms || []).map((each, idx) => {
          const name = each?.symptomes || each?.label || each?.name || (typeof each === 'string' ? each : '');
          return {
            id: each?.id || `complaint-${idx}`,
            symptomes: name,
            label: name,
            name: name,
          };
        }).filter(s => s.symptomes),
        symptoms_data: (selectedSymptoms || []).map((each, idx) => {
          const name = each?.symptomes || each?.label || each?.name || (typeof each === 'string' ? each : '');
          return {
            id: each?.id || `complaint-${idx}`,
            symptoms: name,
            symptomes: name,
            label: name,
            name: name,
          };
        }).filter(s => s.symptoms),

        diagnosis: (selectedDiagnosis || [])
          .map(e => e?.id)
          .filter(id => id != null && (typeof id === 'number' ? Number.isInteger(id) : /^\d+$/.test(String(id).trim())))
          .map(id => typeof id === 'number' ? id : parseInt(id, 10)),
        diagnosis_ids: (selectedDiagnosis || [])
          .map(e => e?.id)
          .filter(id => id != null && (typeof id === 'number' ? Number.isInteger(id) : /^\d+$/.test(String(id).trim())))
          .map(id => typeof id === 'number' ? id : parseInt(id, 10)),
        diagnoses: (selectedDiagnosis || [])
          .map(e => e?.diagnosis || e?.symptomes || e?.name || e?.label || e?.value || (typeof e === 'string' ? e : ''))
          .filter(Boolean),
        selected_diagnoses: (selectedDiagnosis || []).map((e, idx) => {
          const name = e?.diagnosis || e?.symptomes || e?.name || e?.label || e?.value || (typeof e === 'string' ? e : '');
          return {
            id: e?.id || `dx-${idx}`,
            diagnosis: name,
            symptomes: name,
            name: name,
            label: name,
          };
        }).filter(d => d.diagnosis),
        diagnosis_names: (selectedDiagnosis || []).map((e, idx) => {
          const name = e?.diagnosis || e?.symptomes || e?.value || e?.name || e?.label || (typeof e === 'string' ? e : '');
          return {
            id: e?.id || `dx-${idx}`,
            diagnosis: name,
            symptomes: name,
            name: name,
            label: name,
          };
        }).filter(d => d.diagnosis || d.symptomes),
        diagnosis_data: (selectedDiagnosis || []).map((each, idx) => {
          const name = each?.diagnosis || each?.symptomes || each?.name || each?.label || each?.value || (typeof each === 'string' ? each : '');
          return {
            id: each?.id || `dx-${idx}`,
            diagnosis: name,
            symptomes: name,
            name: name,
            label: name,
            symptoms: name,
          };
        }).filter(s => s.diagnosis || s.symptomes),
        observation: [],
        findings: findings || [],
        findings_data: findings || [],
        medical_history: _deduplicateEntireMedicalHistory(selectedMedicalHistoryMostUsed || []).map((item) => typeof item === 'string' ? item : (item?.label || item?.name || item?.medicalHistory || '')).filter(Boolean),
        summary: summaryText || "",
        lab_test: (labTest || [])
          .map(e => e?.id)
          .filter(id => id != null && (typeof id === 'number' ? Number.isInteger(id) : /^\d+$/.test(String(id).trim())))
          .map(id => typeof id === 'number' ? id : parseInt(id, 10)),
        lab_test_data: (labTest || []),
        diagnostics: (labTest || [])
          .map(e => e?.id)
          .filter(id => id != null && (typeof id === 'number' ? Number.isInteger(id) : /^\d+$/.test(String(id).trim())))
          .map(id => typeof id === 'number' ? id : parseInt(id, 10)),
        diagnostics_data: (labTest || []),
        advice: (advice || []).join(", "),
        advice_list: (advice || []),
        instruction: (instruction || []).join(", "),
        instruction_list: (instruction || []),
        next_follow_up: nextFollowUpStr,
        follow_up_selection: {
          type: selectedFollowUp === -1 ? 'date' : 'preset',
          value: selectedFollowUp,
          label: selectedFollowUp === -1 && selectedDate
            ? dayjs(selectedDate).format("DD MMM YYYY (dddd)")
            : getFollowUpDisplayText(selectedFollowUp, selectedDate),
          date: selectedFollowUp === -1 && selectedDate ? dayjs(selectedDate).toISOString() : null,
          days: typeof days === 'number' ? days : null
        },
        followup_note: followupNote || '',
        investigation: (investigationsStateRef.current || [])
          .filter(inv => inv?.parameter && inv.parameter.trim())
          .map(inv => ({
            parameter: typeof capitalizeFirstLetter === 'function' ? capitalizeFirstLetter(inv.parameter) : inv.parameter,
            result: inv.result || '',
            unit: inv.unit || '',
            ref_range: inv.ref_range || ''
          })),
        investigations: (investigationsStateRef.current || [])
          .filter(inv => inv?.parameter && inv.parameter.trim())
          .map(inv => ({
            parameter: typeof capitalizeFirstLetter === 'function' ? capitalizeFirstLetter(inv.parameter) : inv.parameter,
            result: inv.result || '',
            unit: inv.unit || '',
            ref_range: inv.ref_range || ''
          })),
        investigation_json: (investigationsStateRef.current || [])
          .filter(inv => inv?.parameter && inv.parameter.trim())
          .map(inv => ({
            parameter: typeof capitalizeFirstLetter === 'function' ? capitalizeFirstLetter(inv.parameter) : inv.parameter,
            result: inv.result || '',
            unit: inv.unit || '',
            ref_range: inv.ref_range || ''
          })),
        investigations_data: (investigationsStateRef.current || []),
        vital_sign: (() => {
          const sanitizedVitals = { ...vitalSign };
          const VITAL_MINS = { weight: 0.5, height: 10, pulse: 30, respiratory_rate: 5, spo2: 50, low_bp: 20, high_bp: 40, head_circumference: 10, waist: 20, hip: 20, glucose_level: 20, blood_glucose: 20, menstrual: 15 };
          const VITAL_MAXS = { weight: 500, height: 300, pulse: 250, respiratory_rate: 60, spo2: 100, low_bp: 200, high_bp: 300, head_circumference: 100, waist: 200, hip: 200, glucose_level: 600, blood_glucose: 600, menstrual: 100 };
          Object.entries(VITAL_MINS).forEach(([k, minV]) => {
            if (sanitizedVitals[k] !== undefined && sanitizedVitals[k] !== null && sanitizedVitals[k] !== '') {
              const num = parseFloat(sanitizedVitals[k]);
              const maxV = VITAL_MAXS[k] || 9999;
              if (isNaN(num) || num <= 0 || num < minV || num > maxV) sanitizedVitals[k] = '';
            } else {
              sanitizedVitals[k] = '';
            }
          });
          if (sanitizedVitals.temperature !== undefined && sanitizedVitals.temperature !== null && sanitizedVitals.temperature !== '') {
            const tempNum = parseFloat(sanitizedVitals.temperature);
            const isC = sanitizedVitals.temperature_unit === '°C' || sanitizedVitals.temperature_unit === 'c';
            const minT = isC ? 30 : 85;
            const maxT = isC ? 43 : 110;
            if (isNaN(tempNum) || tempNum <= 0 || tempNum < minT || tempNum > maxT) sanitizedVitals.temperature = '';
          }
          if (sanitizedVitals.lmp) {
            const rawLmp = typeof sanitizedVitals.lmp === 'object' && sanitizedVitals.lmp?.value ? sanitizedVitals.lmp.value : sanitizedVitals.lmp;
            const parsedLmp = dayjs(rawLmp);
            const today = dayjs().endOf('day');
            if (!parsedLmp.isValid() || rawLmp === 'Invalid Date' || parsedLmp.isAfter(today)) {
              sanitizedVitals.lmp = '';
              sanitizedVitals.edo = '';
            }
          }
          return {
            ...sanitizedVitals,
            weight_unit: sanitizedVitals.weight_unit || "kg",
            temperature_method: sanitizedVitals.temperature_method,
            head_circumference: sanitizedVitals.head_circumference,
            head_circumference_unit: sanitizedVitals.head_circumference_unit,
          };
        })(),
        calculator_configs: calculatorConfigs,
        vital_settings_rows: vitalSettingRows,
        summary: summaryText || '',
        medical_history: _deduplicateEntireMedicalHistory(selectedMedicalHistoryMostUsed || [])
          .map(item => typeof item === 'string' ? item : (item.label || item.name || ''))
          .filter(item => item && item.trim && item.trim() !== ''),
        // savedAt/timestamp/updatedAt are used by PatientDetails.js hasDraft check
        savedAt: Date.now(),
        timestamp: Date.now(),
        updatedAt: Date.now(),
      };

      return payload;
    } catch (e) {
      console.warn('Failed to build draft payload', e);
      return null;
    }
  }, [
    doctorId,
    patientId,
    patient,
    prescriptionIds,
    medicinalNote,
    prescription,
    selectedSymptoms,
    selectedDiagnosis,
    findings,
    investigations,
    labTest,
    advice,
    instruction,
    days,
    selectedDate,
    selectedFollowUp,
    followupNote,
    summaryText,
    symptomSeverityData,
    symptomFile,
    vitalSign,
    selectedMedicalHistoryMostUsed
  ]);

  useEffect(() => {
    buildDraftPayloadRef.current = buildDraftPayload;
  }, [buildDraftPayload]);

  const hydrateFromDraft = useCallback((draft) => {
    if (!draft) return;
    try {
      // Mark that a draft has been loaded so that async patient-profile API calls
      // don't overwrite the medical history state restored from this draft.
      draftLoadedRef.current = true;

      if (draft.vital_sign) {
        const hydratedVitals = { ...draft.vital_sign };
        const VITAL_MINS = { weight: 0.5, height: 10, pulse: 0, respiratory_rate: 0, spo2: 0, low_bp: 0, high_bp: 0, head_circumference: 10, waist: 20, hip: 20, glucose_level: 20, blood_glucose: 20, menstrual: 0 };
        const VITAL_MAXS = { weight: 500, height: 300, pulse: 250, respiratory_rate: 60, spo2: 100, low_bp: 200, high_bp: 300, head_circumference: 100, waist: 200, hip: 200, glucose_level: 600, blood_glucose: 600, menstrual: 100 };
        Object.entries(VITAL_MINS).forEach(([k, minV]) => {
          if (hydratedVitals[k] !== undefined && hydratedVitals[k] !== null && hydratedVitals[k] !== '') {
            const num = parseFloat(hydratedVitals[k]);
            const maxV = VITAL_MAXS[k] || 9999;
            if (isNaN(num) || num < minV || num > maxV) hydratedVitals[k] = '';
          } else {
            hydratedVitals[k] = '';
          }
        });
        if (hydratedVitals.temperature !== undefined && hydratedVitals.temperature !== null && hydratedVitals.temperature !== '') {
          const tempNum = parseFloat(hydratedVitals.temperature);
          const isC = hydratedVitals.temperature_unit === '°C' || hydratedVitals.temperature_unit === 'c';
          const minTemp = isC ? 30 : 85;
          if (isNaN(tempNum) || tempNum < minTemp) {
            hydratedVitals.temperature = '';
          }
        }
        setVitalSign(prev => ({
          ...prev,
          ...hydratedVitals,
          temperature_method: hydratedVitals.temperature_method ?? prev.temperature_method,
          head_circumference: hydratedVitals.head_circumference ?? prev.head_circumference,
          head_circumference_unit: hydratedVitals.head_circumference_unit ?? prev.head_circumference_unit,
          weight_unit: hydratedVitals.weight_unit || "kg"
        }));
      }

      let details = null;
      let hasExplicitMedicine = false;
      if (Array.isArray(draft?.medicine_details)) {
        details = draft.medicine_details;
        hasExplicitMedicine = true;
      } else if (Array.isArray(draft?.medicine_data)) {
        details = draft.medicine_data;
        hasExplicitMedicine = true;
      } else if (Array.isArray(draft?.prescription)) {
        details = draft.prescription;
        hasExplicitMedicine = true;
      } else if (Array.isArray(draft?.medicines)) {
        details = draft.medicines;
        hasExplicitMedicine = true;
      } else if (Array.isArray(draft?.medicine_json?.details)) {
        details = draft.medicine_json.details;
        hasExplicitMedicine = true;
      } else if (Array.isArray(draft?.medicine_json)) {
        details = draft.medicine_json;
        hasExplicitMedicine = true;
      } else if (Array.isArray(draft?.medicine)) {
        details = draft.medicine;
        hasExplicitMedicine = true;
      }

      if (hasExplicitMedicine) {
        if (!details || details.length === 0) {
          setPrescription([]);
          setPrescriptionIds([]);
          console.info('[Draft] hydrateFromDraft -> restored 0 medicines (empty array)');
        } else if (typeof details[0] === 'object') {
          const hydratedMedicines = details.map(m => {
            const drug_name = m?.drug_name ?? m?.product_name ?? m?.name ?? m?.medicine_name ?? (typeof m === 'string' ? m : '');
            const type = m?.type ?? m?.drug_form ?? m?.drug_type ?? '';

            let frequency = m?.frequency ?? m?.dosage_frequency ?? m?.additional?.frequency ?? '';
            let frequency_obj = m?.frequency_obj ?? m?.additional?.frequency_obj ?? null;
            if (frequency_obj && frequency_obj.title) {
              frequency = frequency_obj.title;
            } else if (typeof frequency === 'string' && /^\d+$/.test(frequency.trim())) {
              frequency = parseInt(frequency.trim(), 10);
            }

            let Intake = m?.Intake ?? m?.instructions ?? m?.intake ?? m?.instruction ?? m?.additional?.Intake ?? '';
            let Intake_obj = m?.Intake_obj ?? m?.additional?.Intake_obj ?? null;
            if (Intake_obj && Intake_obj.title) {
              Intake = Intake_obj.title;
            } else if (typeof Intake === 'string' && /^\d+$/.test(Intake.trim())) {
              Intake = parseInt(Intake.trim(), 10);
            }

            let durationNumber = m?.durationNumber ?? m?.duration_number ?? m?.additional?.durationNumber ?? '';
            let durationVal = m?.duration ?? m?.duration_display ?? m?.additional?.duration ?? "Days";
            let durationType = m?.durationType ?? m?.additional?.durationType ?? (
              String(durationVal).toLowerCase().includes('week') ? 'weeks' :
                String(durationVal).toLowerCase().includes('month') ? 'months' : 'days'
            );

            if (!durationNumber && typeof durationVal === 'string' && durationVal.trim()) {
              const trimmed = durationVal.trim();
              const match = trimmed.match(/^(\d+)\s*(.*)$/);
              if (match) {
                durationNumber = parseInt(match[1], 10);
                const unit = (match[2] || 'Days').trim() || 'Days';
                durationVal = unit;
                durationType = unit.toLowerCase().includes('week') ? 'weeks' : unit.toLowerCase().includes('month') ? 'months' : 'days';
              }
            }

            const rawTapering = m?.taperingSteps ?? m?.tapering_steps ?? [];
            const taperingSteps = Array.isArray(rawTapering) ? rawTapering.map((step) => {
              let stepFreq = step?.frequency ?? step?.dosage_frequency ?? '';
              let stepIntake = step?.Intake ?? step?.instructions ?? step?.intake ?? '';
              let stepDurNum = step?.durationNumber ?? step?.duration_number ?? '';
              let stepDur = step?.duration ?? step?.duration_display ?? 'Days';
              let stepDurType = step?.durationType ?? (
                String(stepDur).toLowerCase().includes('week') ? 'weeks' :
                  String(stepDur).toLowerCase().includes('month') ? 'months' : 'days'
              );
              if (!stepDurNum && typeof stepDur === 'string' && stepDur.trim()) {
                const match = stepDur.trim().match(/^(\d+)\s*(.*)$/);
                if (match) {
                  stepDurNum = parseInt(match[1], 10);
                  const unit = (match[2] || 'Days').trim() || 'Days';
                  stepDur = unit;
                  stepDurType = unit.toLowerCase().includes('week') ? 'weeks' : unit.toLowerCase().includes('month') ? 'months' : 'days';
                }
              }
              return {
                ...step,
                frequency: stepFreq,
                Intake: stepIntake,
                durationNumber: stepDurNum,
                duration: stepDur,
                durationType: stepDurType,
              };
            }) : [];

            return {
              id: m?.id ?? null,
              drug_name,
              type,
              composition_name: m?.composition_name ?? '',
              number_of_tablets: m?.number_of_tablets ?? null,
              frequency,
              frequency_obj,
              Intake,
              Intake_obj,
              durationNumber,
              duration: durationVal,
              durationType,
              new_dosage: m?.new_dosage ?? '',
              new_route: m?.new_route ?? '',
              new_route_type: m?.new_route_type ?? '',
              new_route_sub_type: m?.new_route_sub_type ?? '',
              new_instruction: m?.new_instruction ?? '',
              route_of_administration: m?.route_of_administration ?? '',
              route_obj: m?.route_obj ?? '',
              isTapering: Boolean(m?.isTapering ?? m?.is_tapering ?? (taperingSteps.length > 0)),
              taperingSteps,
              quantity: m?.quantity ?? null,
              unit: m?.unit ?? '',
              date_range: m?.date_range ?? '',
              internal_notes: m?.internal_notes ?? '',
              dose_unit_mapping: m?.dose_unit_mapping ?? '',
            };
          });

          setPrescription(hydratedMedicines);
          setPrescriptionIds(hydratedMedicines.map(m => m?.id).filter(Boolean));
          console.info(`[Draft] hydrateFromDraft -> restored ${hydratedMedicines.length} medicine rows`);
        } else if (typeof details[0] === 'number' || typeof details[0] === 'string') {
          setPrescriptionIds(details);
          console.info(`[Draft] hydrateFromDraft -> restored ${details.length} medicine IDs (no details)`);
        }
      }
      if (draft.medicine_json?.notes !== undefined || draft.medicinalNote !== undefined || draft.medicinal_note !== undefined || draft.medical_note !== undefined || draft.internal_notes !== undefined || draft.medicine_note !== undefined || draft.medicine_notes !== undefined) {
        const restoredNote = draft.medicine_json?.notes || draft.medicinalNote || draft.medicinal_note || draft.medical_note || draft.internal_notes || draft.medicine_note || draft.medicine_notes || "";
        setMedicinalNote({ show: Boolean(restoredNote && String(restoredNote).trim() !== ""), note: String(restoredNote) });
      }

      // Restore complaints (symptoms)
      let rawSymptoms = null;
      let hasExplicitSymptoms = false;
      const symptomSources = [
        draft.symptoms_data,
        draft.symptoms_json,
        draft.complaints_data?.selected_complaints,
        draft.complaints,
        draft.selected_complaints,
        draft.symptoms,
      ];
      const foundSymptoms = symptomSources.find(arr => Array.isArray(arr) && arr.length > 0);
      if (foundSymptoms) {
        rawSymptoms = foundSymptoms;
        hasExplicitSymptoms = true;
      } else if (symptomSources.some(arr => Array.isArray(arr))) {
        rawSymptoms = [];
        hasExplicitSymptoms = true;
      }

      if (hasExplicitSymptoms) {
        if (!rawSymptoms || rawSymptoms.length === 0) {
          setSelectedSymptoms([]);
        } else {
          const normalizedSymptoms = rawSymptoms
            .map((s, idx) => {
              if (typeof s === 'string') {
                return { id: `complaint-${idx}`, symptomes: s, label: s, name: s };
              }
              if (typeof s === 'number') {
                const fromOptions = (complaintOptions || []).find(opt => opt.id === s || opt.value === s) ||
                  (_symptomOptions || []).find(opt => opt.id === s || opt.value === s);
                const label = fromOptions?.name || fromOptions?.label || fromOptions?.symptomes || `Symptom ${s}`;
                return { id: s, symptomes: label, label, name: label };
              }
              const label = s?.symptomes || s?.symptoms || s?.label || s?.name || s?.value || '';
              const id = s?.id || `complaint-${idx}`;
              return { ...s, id, symptomes: label, label, name: label };
            })
            .filter(s => s.symptomes || s.label || s.name);
          setSelectedSymptoms(normalizedSymptoms);
        }
      }

      if (Array.isArray(draft.symptoms_json) && draft.symptoms_json.length) {
        const sevMap = {};
        draft.symptoms_json.forEach(item => {
          if (item && item.id != null) {
            sevMap[item.id] = {
              note: item.note || '',
              severity: item.severity || '',
              facing_since: item.facing_since || ''
            };
          }
        });
        setSymptomSeverityData(sevMap);
      } else if (draft.symptom_severity_data && typeof draft.symptom_severity_data === 'object') {
        setSymptomSeverityData(draft.symptom_severity_data);
      }

      // Restore diagnosis
      let rawDx = null;
      let hasExplicitDx = false;
      const dxSources = [
        draft.diagnosis_data,
        draft.diagnosis_names,
        draft.diagnosis_data?.selected_diagnoses,
        draft.diagnoses,
        draft.selected_diagnoses,
        draft.diagnosis_ids,
        draft.diagnosis,
      ];
      const foundDx = dxSources.find(arr => Array.isArray(arr) && arr.length > 0);
      if (foundDx) {
        rawDx = foundDx;
        hasExplicitDx = true;
      } else if (dxSources.some(arr => Array.isArray(arr))) {
        rawDx = [];
        hasExplicitDx = true;
      }

      if (hasExplicitDx) {
        if (!rawDx || rawDx.length === 0) {
          setSelectedDiagnosis([]);
        } else {
          const normalizedDx = rawDx
            .map((d, idx) => {
              if (typeof d === 'string') {
                return { id: `dx-${idx}`, symptomes: d, diagnosis: d, label: d, name: d };
              }
              if (typeof d === 'number') {
                const fromOptions = (diagnosisOptions || []).find(opt => opt.id === d || opt.value === d);
                const label = fromOptions?.name || fromOptions?.label || fromOptions?.symptomes || fromOptions?.diagnosis || `Diagnosis ${d}`;
                return { id: d, symptomes: label, diagnosis: label, label, name: label };
              }
              const label = d?.diagnosis || d?.symptomes || d?.symptoms || d?.label || d?.name || d?.value || '';
              const id = d?.id || `dx-${idx}`;
              return { ...d, id, symptomes: label, diagnosis: label, label, name: label };
            })
            .filter(d => d.symptomes || d.diagnosis);
          setSelectedDiagnosis(normalizedDx);
        }
      }

      // Restore findings
      let rawFindings = null;
      let hasExplicitFindings = false;
      if (Array.isArray(draft.findings)) {
        rawFindings = draft.findings;
        hasExplicitFindings = true;
      } else if (Array.isArray(draft.findings_data)) {
        rawFindings = draft.findings_data;
        hasExplicitFindings = true;
      } else if (Array.isArray(draft.findings_data?.selected_findings)) {
        rawFindings = draft.findings_data.selected_findings;
        hasExplicitFindings = true;
      } else if (Array.isArray(draft.selected_findings)) {
        rawFindings = draft.selected_findings;
        hasExplicitFindings = true;
      }

      if (hasExplicitFindings) {
        if (!rawFindings || rawFindings.length === 0) {
          setFindings([]);
        } else {
          const normalizedFindings = rawFindings.map((f) => {
            if (typeof f === 'string') return f.trim();
            return (f?.label || f?.name || f?.finding || f?.value || '').trim();
          }).filter(Boolean);
          setFindings(normalizedFindings);
        }
      }
      if (draft.findings_data?.selected_group) {
        setSelectedFindingGroups([draft.findings_data.selected_group]);
      }

      // Restore medical history
      let rawHistory = null;
      let hasExplicitHistory = false;
      if (Array.isArray(draft.medical_history)) {
        rawHistory = draft.medical_history;
        hasExplicitHistory = true;
      } else if (Array.isArray(draft.section_data?.selected_chips)) {
        rawHistory = draft.section_data.selected_chips;
        hasExplicitHistory = true;
      } else if (Array.isArray(draft.medical_history_data?.selected_chips)) {
        rawHistory = draft.medical_history_data.selected_chips;
        hasExplicitHistory = true;
      } else if (Array.isArray(draft.medical_history_list)) {
        rawHistory = draft.medical_history_list;
        hasExplicitHistory = true;
      } else if (Array.isArray(draft.medical_history_data)) {
        rawHistory = draft.medical_history_data;
        hasExplicitHistory = true;
      }

      if (hasExplicitHistory) {
        if (!rawHistory || rawHistory.length === 0) {
          setSelectedMedicalHistoryMostUsed([]);
          setSavedMedicalHistoryMostUsed([]);
          prevMedicalHistoryMostUsedRef.current = [];
        } else {
          const deduplicated = _deduplicateEntireMedicalHistory(rawHistory);
          setSelectedMedicalHistoryMostUsed(deduplicated);
          setSavedMedicalHistoryMostUsed(deduplicated);
          prevMedicalHistoryMostUsedRef.current = [...deduplicated];
        }
        // Mark that a draft was successfully loaded (guards against API overwrite below)
        draftLoadedRef.current = true;
      }

      if (Array.isArray(draft.diagnostics_data) && draft.diagnostics_data.length) {
        setLabTest(draft.diagnostics_data);
      } else if (Array.isArray(draft.lab_test_data) && draft.lab_test_data.length) {
        // lab_test_data is an alias saved alongside diagnostics_data in the payload
        setLabTest(draft.lab_test_data);
      } else if (Array.isArray(draft.diagnostics) && draft.diagnostics.length) {
        const existingDiag = (labTest || []);
        const mergedDiag = draft.diagnostics.map(id => existingDiag.find(e => e?.id === id) || { id, name: '' });
        setLabTest(mergedDiag);
      } else if (Array.isArray(draft.lab_test)) {
        const existing = (labTest || []);
        const merged = draft.lab_test.map(id => existing.find(e => e?.id === id) || { id, name: '' });
        setLabTest(merged);
      }

      // Restore advice — try array sources first (advice_list), then string (advice)
      if (Array.isArray(draft.advice_list) && draft.advice_list.length) {
        setAdvice(draft.advice_list.filter(Boolean));
      } else if (Array.isArray(draft.advice) && draft.advice.length) {
        setAdvice(draft.advice.filter(Boolean));
      } else if (typeof draft.advice === 'string' && draft.advice.trim()) {
        setAdvice(draft.advice.split(',').map(s => s.trim()).filter(Boolean));
      }
      // Restore instruction — try array sources first (instruction_list), then string (instruction)
      if (Array.isArray(draft.instruction_list) && draft.instruction_list.length) {
        setInstruction(draft.instruction_list.filter(Boolean));
      } else if (Array.isArray(draft.instruction) && draft.instruction.length) {
        setInstruction(draft.instruction.filter(Boolean));
      } else if (typeof draft.instruction === 'string' && draft.instruction.trim()) {
        setInstruction(draft.instruction.split(',').map(s => s.trim()).filter(Boolean));
      }

      // Restore summary
      const restoredSummary = typeof draft.summary === 'string' && draft.summary.trim()
        ? draft.summary
        : (typeof draft.summary_data?.ml_summary === 'string' && draft.summary_data.ml_summary.trim()
          ? draft.summary_data.ml_summary
          : (typeof draft.summary_data?.manual_summary === 'string' && draft.summary_data.manual_summary.trim()
            ? draft.summary_data.manual_summary
            : (typeof draft.summary_text === 'string' && draft.summary_text.trim()
              ? draft.summary_text
              : null)));
      if (restoredSummary !== null) {
        setSummaryText(restoredSummary);
      }

      const fuSel = draft.follow_up_selection;
      if (fuSel && typeof fuSel === 'object') {
        if (fuSel.type === 'date' && fuSel.date) {
          const parsed = dayjs(fuSel.date);
          if (parsed.isValid()) {
            setSelectedDate(parsed);
            setSelectedFollowUp(-1);
          }
        } else if (fuSel.type === 'preset') {
          if (fuSel.value !== undefined && fuSel.value !== null) {
            setSelectedFollowUp(fuSel.value);
          }
          if (typeof fuSel.days === 'number') setDays(fuSel.days);
        }
      } else {
        const followUpStr = [draft.next_follow_up, draft.next_followup, draft.followup, draft.follow_up]
          .find(v => typeof v === 'string' && v.length);
        if (followUpStr) {
          const onMatch = followUpStr.match(/^On\s+(.+)$/i);
          if (onMatch) {
            const parsed = dayjs(onMatch[1]);
            if (parsed.isValid()) {
              setSelectedDate(parsed);
              setSelectedFollowUp(-1);
            }
          } else {
            const unitMatch = followUpStr.match(/^After\s+(\d+)\s+(Day|Days|Week|Weeks|Month|Months)$/i);
            if (unitMatch) {
              const num = parseInt(unitMatch[1], 10);
              const unitRaw = unitMatch[2].toLowerCase();
              const unit = unitRaw.endsWith('s') ? unitRaw : `${unitRaw}s`;
              const label = `${num} ${unit.charAt(0).toUpperCase()}${unit.slice(1)}`;
              const opt = (followupOptions || []).find(o => o?.label?.toLowerCase() === label.toLowerCase());
              if (opt) {
                setSelectedFollowUp(opt.value);
              }
              if (unit.startsWith('day') && !isNaN(num)) setDays(num);
            } else {
              const daysOnly = followUpStr.match(/^After\s+(\d+)\s+days$/i);
              if (daysOnly) {
                const d = parseInt(daysOnly[1], 10);
                if (!isNaN(d)) setDays(d);
              }
            }
          }
        }
      }
      const noteStr = typeof draft.followup_note === 'string' ? draft.followup_note
        : (typeof draft.followupNote === 'string' ? draft.followupNote
          : (typeof draft.follow_up_note === 'string' ? draft.follow_up_note : null));
      if (noteStr !== null) setFollowupNote(noteStr);

      const invArray = Array.isArray(draft.investigation)
        ? draft.investigation
        : (Array.isArray(draft.investigations) ? draft.investigations : null);
      if (Array.isArray(invArray)) {
        if (!Array.isArray(draft.investigation) && Array.isArray(draft.investigations)) {
          console.info('[Draft] hydrateFromDraft -> using legacy key \'investigations\'');
        }
        const restored = invArray.map(item => ({
          id: generateId(),
          parameter: item.parameter || '',
          result: item.result || '',
          unit: item.unit || '',
          ref_range: item.ref_range || '',
          isNewParameter: false,
          backendId: null,
        }));
        restored.push({
          id: generateId(),
          parameter: '',
          result: '',
          unit: '',
          ref_range: '',
          isNewParameter: true,
          backendId: null,
        });
        setInvestigations(restored);
      }

      if (draft.vital_sign && typeof draft.vital_sign === 'object') {
        setVitalSign(prev => ({
          ...prev,
          ...draft.vital_sign,
        }));
      }
      if (Array.isArray(draft.calculator_configs) && draft.calculator_configs.length) {
        setCalculatorConfigs(draft.calculator_configs);
      }
      if (Array.isArray(draft.vital_settings_rows) && draft.vital_settings_rows.length) {
        setVitalSettingRows(draft.vital_settings_rows);
      }
    } catch (e) {
      console.warn('Failed to hydrate from draft', e);
    }
  }, [doctorId, patientId, patient, prescriptionIds, medicinalNote, prescription, selectedSymptoms, selectedDiagnosis, findings, labTest, advice, instruction, days, selectedDate, followupNote, symptomSeverityData, symptomFile, complaintOptions, diagnosisOptions, _symptomOptions]);

  const load = async (source = 'auto') => {
    if (!doctorId || !patientId) return;

    // Reset group selections so every patient/draft opens with clean "Select Group"
    setSelectedComplaintGroups([]);
    setSelectedFindingGroups([]);
    setSelectedDiagnosisGroups([]);

    lastSavedPayloadRef.current = null;
    let baselineLoaded = false;

    if (source === 'last-case') {
      clearLocalDraft();
      await loadLastCaseData();
      baselineLoaded = true;
    } else if (source === 'auto') {
      let localDraft = null;
      // 1. Try loading from localStorage first (most recent, fastest)
      if (draftStorageKey) {
        try {
          const raw = localStorage.getItem(draftStorageKey);
          if (raw) {
            localDraft = JSON.parse(raw);
            console.info('[Draft] load -> local draft found (localStorage)', localDraft);
            hydrateFromDraft(localDraft);
            draftLoadedRef.current = true;
            baselineLoaded = true;
          }
        } catch (e) {
          console.warn('[Draft] failed to parse local draft:', e);
        }
      }

      // 2. Always try to load remote draft (it may be newer/synced across devices)
      try {
        const res = await getPrescriptionDraft(doctorId, patientId, appointmentIdForDraft);
        const remoteDraft = Array.isArray(res) && res.length > 0 ? res[0] : (res && typeof res === 'object' ? res : null);
        if (remoteDraft) {
          console.info('[Draft] load -> backend draft found', remoteDraft);
          let mergedDraft = { ...remoteDraft };

          if (localDraft) {
            const localTime = Number(localDraft.savedAt || localDraft.timestamp || localDraft.updatedAt || 0);
            const remoteTime = new Date(remoteDraft.updated_at || remoteDraft.created_at || 0).getTime();
            if (localTime >= remoteTime) {
              // Local draft is newer: prefer local draft data so recent unsaved/saved changes are never lost
              mergedDraft = { ...remoteDraft, ...localDraft };
            } else {
              // Remote draft is newer: preserve rich local sections if remote lacks them
              if ((!remoteDraft.medicine_details || remoteDraft.medicine_details.length === 0) && localDraft.medicine_details?.length > 0) {
                mergedDraft.medicine_details = localDraft.medicine_details;
                mergedDraft.prescription = localDraft.prescription;
                mergedDraft.medicine_json = localDraft.medicine_json;
                mergedDraft.medicine_data = localDraft.medicine_data;
              }
              if ((!remoteDraft.vital_sign || Object.keys(remoteDraft.vital_sign).length === 0) && localDraft.vital_sign) {
                mergedDraft.vital_sign = localDraft.vital_sign;
              }
            }
          }

          const remoteHasComplaints = (Array.isArray(mergedDraft.symptoms_data) && mergedDraft.symptoms_data.length > 0) ||
            (Array.isArray(mergedDraft.symptoms_json) && mergedDraft.symptoms_json.length > 0) ||
            (Array.isArray(mergedDraft.complaints) && mergedDraft.complaints.length > 0) ||
            (Array.isArray(mergedDraft.selected_complaints) && mergedDraft.selected_complaints.length > 0) ||
            (Array.isArray(mergedDraft.symptoms) && mergedDraft.symptoms.length > 0);

          if (!remoteHasComplaints && localDraft) {
            if (localDraft.symptoms_data) mergedDraft.symptoms_data = localDraft.symptoms_data;
            if (localDraft.symptoms_json) mergedDraft.symptoms_json = localDraft.symptoms_json;
            if (localDraft.complaints) mergedDraft.complaints = localDraft.complaints;
            if (localDraft.selected_complaints) mergedDraft.selected_complaints = localDraft.selected_complaints;
            if (localDraft.symptom_severity_data) mergedDraft.symptom_severity_data = localDraft.symptom_severity_data;
            if (localDraft.symptoms && localDraft.symptoms.length > 0) mergedDraft.symptoms = localDraft.symptoms;
          }

          const remoteHasDiagnosis = (Array.isArray(mergedDraft.diagnosis_data) && mergedDraft.diagnosis_data.length > 0) ||
            (Array.isArray(mergedDraft.diagnosis_names) && mergedDraft.diagnosis_names.length > 0) ||
            (Array.isArray(mergedDraft.diagnoses) && mergedDraft.diagnoses.length > 0) ||
            (Array.isArray(mergedDraft.selected_diagnoses) && mergedDraft.selected_diagnoses.length > 0) ||
            (Array.isArray(mergedDraft.diagnosis) && mergedDraft.diagnosis.length > 0);

          if (!remoteHasDiagnosis && localDraft) {
            if (localDraft.diagnosis_data) mergedDraft.diagnosis_data = localDraft.diagnosis_data;
            if (localDraft.diagnosis_names) mergedDraft.diagnosis_names = localDraft.diagnosis_names;
            if (localDraft.diagnoses) mergedDraft.diagnoses = localDraft.diagnoses;
            if (localDraft.selected_diagnoses) mergedDraft.selected_diagnoses = localDraft.selected_diagnoses;
            if (localDraft.diagnosis && localDraft.diagnosis.length > 0) mergedDraft.diagnosis = localDraft.diagnosis;
          }

          hydrateFromDraft(mergedDraft);
          setHasRemoteDraft(true);
          draftLoadedRef.current = true;
          baselineLoaded = true;
        }
      } catch (e) {
        console.warn('[Draft] load -> backend draft fetch failed:', e);
      }
    }

    setTimeout(() => {
      if (buildDraftPayloadRef.current) {
        const payload = buildDraftPayloadRef.current();
        if (payload) {
          lastSavedPayloadRef.current = JSON.stringify(payload);
          // console.info('[Draft] lastSavedPayloadRef initialized:', lastSavedPayloadRef.current);
        }
      }
    }, 1000);
  };

  useEffect(() => {
    if (!doctorId || !patientId || handledInitialLoadRef.current) return;
    handledInitialLoadRef.current = true;

    const isNewCaseFromStorage = typeof window !== 'undefined' && sessionStorage.getItem("isNewCase") === "true";
    const source = location?.state?.source || (typeof window !== 'undefined' && sessionStorage.getItem("lastCaseData") ? 'last-case' : 'auto');
    const isNewCase = Boolean((location?.state?.isNewCase || isNewCaseFromStorage) && source !== 'last-case');

    if (source === 'last-case') {
      clearLocalDraft();
      load('last-case');
    } else if (isNewCase) {
      clearLocalDraft();
      isPrescriptionSubmittedRef.current = false;
      draftLoadedRef.current = false;
      setHasRemoteDraft(false);

      // Clean out any leftover state so only medical history will be kept
      setPrescription([]);
      setPrescriptionIds([]);
      setSelectedSymptoms([]);
      setSymptomSeverityData({});
      setSelectedDiagnosis([]);
      setFindings([]);
      setLabTest([]);
      setAdvice([]);
      setInstruction([]);
      setInvestigations([]);
      setSelectedDate(null);
      setSelectedFollowUp(null);
      setFollowupNote("");
      setMedicinalNote({ note: "", show: false });
      setSummaryText("");
      const storedPatientObj = safeJsonParse(sessionStorage.getItem("patientData")) || location?.state?.patient;
      const keepTodayVitals = Boolean(
        storedPatientObj?.isRecentPatient ||
        (storedPatientObj?.vital_updated_date && dayjs(storedPatientObj.vital_updated_date).isSame(dayjs(), "day")) ||
        (storedPatientObj?.weight || storedPatientObj?.height || storedPatientObj?.pulse || storedPatientObj?.high_bp || storedPatientObj?.temperature)
      );

      if (keepTodayVitals && storedPatientObj && (storedPatientObj.weight || storedPatientObj.height || storedPatientObj.temperature || storedPatientObj.pulse || storedPatientObj.high_bp)) {
        setVitalSign({
          weight: storedPatientObj.weight || "",
          weight_unit: storedPatientObj.weight_unit || "kg",
          high_bp: storedPatientObj.high_bp || "",
          low_bp: storedPatientObj.low_bp || "",
          temperature: storedPatientObj.temperature || "",
          temperature_unit: storedPatientObj.temperature_unit || "°F",
          pulse: storedPatientObj.pulse || "",
          respiratory_rate: storedPatientObj.respiratory_rate || "",
          height: storedPatientObj.height || "",
          height_unit: storedPatientObj.height_unit || "cm",
          menstrual: storedPatientObj.menstrual || "",
          glucose_level: storedPatientObj.glucose_level || "",
          blood_group: storedPatientObj.blood_group || "",
          referred_by: storedPatientObj.referred_by || "",
          medical_history: storedPatientObj.medical_history || "",
          allergy: storedPatientObj.allergy || "",
          spo2: storedPatientObj.spo2 || "",
          bp_unit: storedPatientObj.bp_unit || "mmHg",
          bp_position: storedPatientObj.bp_position || "",
          head_circumference: isVitalFieldVisible(vitalSettingRows, 'head_circumference') ? (storedPatientObj.head_circumference || "") : "",
          waist: isVitalFieldVisible(vitalSettingRows, 'waist') ? (storedPatientObj.waist || "") : "",
          hip: isVitalFieldVisible(vitalSettingRows, 'hip') ? (storedPatientObj.hip || "") : "",
          head_circumference_unit: storedPatientObj.head_circumference_unit || "cm",
          waist_unit: storedPatientObj.waist_unit || "cm",
          hip_unit: storedPatientObj.hip_unit || "cm",
          bmi: isVitalCalculatorEnabled(calculatorConfigs, 'bmi') ? (storedPatientObj.bmi || "") : "",
          bsa: isVitalCalculatorEnabled(calculatorConfigs, 'bsa') ? (storedPatientObj.bsa || "") : "",
          waist_hip: (isVitalCalculatorEnabled(calculatorConfigs, 'waist_hip') && isVitalFieldVisible(vitalSettingRows, 'waist') && isVitalFieldVisible(vitalSettingRows, 'hip')) ? (storedPatientObj.waist_hip || "") : "",
          quicki: isVitalCalculatorEnabled(calculatorConfigs, 'quicki') ? (storedPatientObj.quicki || "") : "",
          child: isVitalCalculatorEnabled(calculatorConfigs, 'child') ? (storedPatientObj.child || "") : "",
          meld: isVitalCalculatorEnabled(calculatorConfigs, 'meld') ? (storedPatientObj.meld || "") : "",
          egfr: isVitalCalculatorEnabled(calculatorConfigs, 'egfr') ? (storedPatientObj.egfr || "") : "",
          lmp: storedPatientObj.lmp || null,
          edo: storedPatientObj.edo || null,
          medical_history_hindi: "",
          clinical_examination: "",
          diet_preferences: "",
          activity_level: "",
          notes: "",
        });
      } else {
        setVitalSign({
          weight: "",
          weight_unit: "",
          high_bp: "",
          low_bp: "",
          temperature: "",
          temperature_unit: "",
          pulse: "",
          respiratory_rate: "",
          height: "",
          height_unit: "",
          menstrual: "",
          glucose_level: "",
          blood_group: "",
          referred_by: "",
          medical_history: "",
          allergy: "",
          spo2: "",
          bp_unit: "",
          bp_position: "",
          head_circumference: "",
          waist: "",
          hip: "",
          head_circumference_unit: "",
          waist_unit: "",
          hip_unit: "",
          bmi: "",
          bsa: "",
          waist_hip: "",
          quicki: "",
          child: "",
          meld: "",
          egfr: "",
          lmp: null,
          edo: null,
          medical_history_hindi: "",
          clinical_examination: "",
          diet_preferences: "",
          activity_level: "",
          notes: "",
        });
      }

      if (typeof window !== 'undefined') {
        sessionStorage.removeItem("isNewCase");
      }

      if (location?.state?.isNewCase) {
        const state = { ...location.state };
        delete state.isNewCase;
        navigate(location.pathname, { state, replace: true });
      }

      setTimeout(() => {
        if (buildDraftPayloadRef.current) {
          const payload = buildDraftPayloadRef.current();
          if (payload) {
            lastSavedPayloadRef.current = JSON.stringify(payload);
          }
        }
      }, 1000);
    } else {
      load(source || 'auto');
    }
  }, [doctorId, patientId]);

  // Warn before accidental page reload/unload if there is unsaved data
  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (window.__bypassBeforeUnload) return;
      const hasUnsavedData =
        (prescription && prescription.length > 0) ||
        (selectedSymptoms && selectedSymptoms.length > 0) ||
        (selectedDiagnosis && selectedDiagnosis.length > 0) ||
        (findings && findings.length > 0) ||
        (investigations && investigations.length > 0) ||
        (labTest && labTest.length > 0) ||
        (selectedMedicalHistoryMostUsed && selectedMedicalHistoryMostUsed.length > 0) ||
        (vitalSign && Object.keys(vitalSign).some(k => vitalSign[k])) ||
        (advice && advice.length > 0) ||
        (instruction && instruction.length > 0) ||
        (summaryText && summaryText.trim() !== "") ||
        (followupNote && followupNote.trim() !== "");

      if (hasUnsavedData) {
        e.preventDefault();
        e.returnValue = "You have unsaved prescription changes. Are you sure you want to reload?";
        return e.returnValue;
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [prescription, selectedSymptoms, selectedDiagnosis, findings, investigations, labTest, selectedMedicalHistoryMostUsed, vitalSign, advice, instruction, summaryText, followupNote]);

  // Debounced auto-save of draft to localStorage on change
  useEffect(() => {
    if (!doctorId || !patientId || !draftStorageKey) return;
    if (isPrescriptionSubmittedRef.current) return;

    // In a new case study, don't auto-save if user hasn't added any prescription content yet
    const hasAnyContent = (Array.isArray(prescription) && prescription.length > 0) ||
      (Array.isArray(selectedSymptoms) && selectedSymptoms.length > 0) ||
      (Array.isArray(selectedDiagnosis) && selectedDiagnosis.length > 0) ||
      (Array.isArray(findings) && findings.length > 0) ||
      (Array.isArray(investigations) && investigations.length > 0) ||
      (Array.isArray(labTest) && labTest.length > 0) ||
      (Array.isArray(advice) && advice.length > 0) ||
      (Array.isArray(instruction) && instruction.length > 0) ||
      (summaryText && summaryText.trim() !== '') ||
      (followupNote && followupNote.trim() !== '');

    if (isNewCaseSessionRef.current && !hasAnyContent) {
      return;
    }

    const timer = setTimeout(() => {
      try {
        if (isPrescriptionSubmittedRef.current) return;
        const payload = buildDraftPayload();
        if (payload) {
          // Stamp savedAt so PatientDetails.js hasDraft check detects the draft
          payload.savedAt = Date.now();
          payload.timestamp = Date.now();
          payload.updatedAt = Date.now();
        }
        localStorage.setItem(draftStorageKey, JSON.stringify(payload));
        if (appointmentIdForDraft) {
          localStorage.setItem(`prescription-draft-${doctorId}-${patientId}-${appointmentIdForDraft}`, JSON.stringify(payload));
          localStorage.setItem(`prescription-draft-${doctorId}-${patientId}-no-appointment`, JSON.stringify(payload));
        }
        // console.info('[Draft] Debounced auto-save saved draft to localStorage:', payload);
      } catch (e) {
        console.warn('Failed to auto-save local draft:', e);
      }
    }, 1000); // 1-second debounce

    return () => clearTimeout(timer);
  }, [
    doctorId,
    patientId,
    draftStorageKey,
    appointmentIdForDraft,
    prescription,
    selectedSymptoms,
    selectedDiagnosis,
    findings,
    investigations,
    labTest,
    selectedMedicalHistoryMostUsed,
    vitalSign,
    advice,
    instruction,
    summaryText,
    followupNote,
    buildDraftPayload
  ]);

  const persistAllEmrSectionStates = useCallback(async (options = {}) => {
    if (typeof window !== 'undefined' && window.__isPrescriptionSubmitting) {
      return { ok: true, skipped: true };
    }
    const appointmentId = patient?.appointment_id || patient?.appointment || storedPatientData?.appointment_id || storedPatientData?.appointment || location?.state?.appointmentDetails?.id || appointmentIdForDraft || "";
    const currentPatientId = patient?.id || storedPatientData?.id || patientId;
    if (!selectedDoctor || !currentPatientId) {
      return { ok: false, skipped: true, failed: ['missing_context'] };
    }

    const base = {
      patient_id: currentPatientId,
      appointment_id: appointmentId,
      timestamp: new Date().toISOString(),
    };

    investigationsStateRef.current = investigations;

    const isSectionDirty = (sectionName) => Boolean(dirtySectionsRef.current?.[sectionName]);
    const sectionRequests = [];

    const queueSectionSave = (touchedKey, sectionName, payload, apiFunc) => {
      if (!options?.forceAll && !isSectionDirty(sectionName)) return;
      const payloadStr = JSON.stringify(payload);
      if (!options?.forceAll && lastSavedSectionStatesRef.current[sectionName] === payloadStr) return;

      sectionRequests.push({
        section: sectionName,
        payloadStr,
        request: apiFunc(payload)
      });
    };

    const normalizeWithTempId = (items) => (items || []).map((item, idx) => {
      if (typeof item === 'string') {
        return {
          id: `temp-${idx}`,
          label: item,
          symptomes: item,
          name: item,
          diagnosis: item,
          category: 'general',
          selected_at: new Date().toISOString()
        };
      }
      if (typeof item === 'object' && item !== null) {
        const id = item.id || `temp-${idx}`;
        const name = item.diagnosis || item.symptomes || item.name || item.label || '';
        return {
          ...item,
          id,
          label: item.label || name,
          symptomes: item.symptomes || name,
          name: item.name || name,
          diagnosis: item.diagnosis || name,
          category: item.category || 'general',
          selected_at: item.selected_at || new Date().toISOString()
        };
      }
      return item;
    });

    queueSectionSave('complaints', 'complaints', {
      ...base,
      complaints_data: {
        selected_complaints: normalizeWithTempId(selectedSymptoms),
        custom_complaints: [],
        complaint_groups: [],
      }
    }, (p) => saveComplaintSectionStateApi(selectedDoctor, p));

    queueSectionSave('findings', 'findings', {
      ...base,
      findings_data: {
        selected_findings: normalizeWithTempId(findings),
        custom_findings: [],
        examination_notes: '',
        abnormal_flags: [],
        selected_group: selectedFindingGroups[0] || null,
      }
    }, (p) => saveFindingSectionStateApi(selectedDoctor, p));

    queueSectionSave('diagnosis', 'diagnosis', {
      ...base,
      diagnosis_data: {
        selected_diagnoses: normalizeWithTempId(selectedDiagnosis),
        custom_diagnoses: [],
        diagnosis_categories: [],
        clinical_notes: '',
      }
    }, (p) => saveDiagnosisSectionStateApi(selectedDoctor, p));

    queueSectionSave('medicine-list', 'medicines', {
      ...base,
      medicines_data: {
        selected_medicines: (prescription || []).map(med => ({
          ...med,
          id: typeof med.id === 'string' && med.id.startsWith('temp-') ? undefined : med.id
        })),
        custom_medicines: [],
        medicine_combinations: [],
      }
    }, (p) => saveMedicinesSectionStateApi(selectedDoctor, p));

    queueSectionSave('investigations', 'investigations', {
      ...base,
      investigation_data: {
        selected_investigations: (investigations || [])
          .filter(inv => inv?.parameter?.trim())
          .map(inv => ({
            id: inv.id || inv.parameter,
            label: inv.parameter,
            result: inv.result || '',
            unit: inv.unit || '',
            ref_range: inv.ref_range || '',
          })),
      }
    }, (p) => saveInvestigationsSectionStateApi(selectedDoctor, p));

    queueSectionSave('diagnostic-tests', 'diagnostic-tests', {
      ...base,
      test_data: {
        selected_tests: labTest || [],
      }
    }, (p) => saveDiagnosticTestsSectionStateApi(selectedDoctor, p));

    queueSectionSave('followup', 'followup', {
      ...base,
      followup_data: {
        followup_day: selectedFollowUp != null ? String(selectedFollowUp) : '',
        next_follow_up: getFollowUpDisplayText(selectedFollowUp, selectedDate) || '',
        followup_note: followupNote || '',
      }
    }, (p) => saveFollowUpSectionStateApi(selectedDoctor, p));

    queueSectionSave('medical-history', 'medical-history', {
      ...base,
      section_data: {
        selected_chips: selectedMedicalHistoryMostUsed || [],
        custom_entries: [],
        modal_data: {},
      }
    }, (p) => saveMedicalHistorySectionStateApi(String(selectedDoctor), p));

    queueSectionSave('vital-signs', 'vital-signs', {
      ...base,
      vital_signs_data: vitalSign || {},
    }, (p) => saveVitalSignsSectionState(String(selectedDoctor), p));

    queueSectionSave('advice', 'advice', {
      ...base,
      advice_data: {
        selected_advice: advice || [],
        custom_advice: [],
        clinical_notes: '',
      }
    }, (p) => saveAdviceSectionStateApi(String(selectedDoctor), p));

    queueSectionSave('instructions', 'instructions', {
      ...base,
      instruction_data: {
        selected_instructions: instruction || [],
        custom_instructions: [],
        clinical_notes: '',
      }
    }, (p) => saveInstructionSectionStateApi(String(selectedDoctor), p));

    if (!sectionRequests.length) {
      return { ok: true, skipped: true, failed: [] };
    }

    const results = await Promise.allSettled(sectionRequests.map((entry) => entry.request));
    const failed = [];
    results.forEach((result, idx) => {
      const sectionObj = sectionRequests[idx];
      if (result.status === 'rejected') {
        const debugId = result?.reason?.response?.data?.debug_id;
        failed.push(sectionObj.section);
        console.warn(`[Section Save] ${sectionObj.section} failed`, {
          debug_id: debugId || null,
          error: result.reason,
        });
      } else {
        lastSavedSectionStatesRef.current[sectionObj.section] = sectionObj.payloadStr;
        if (dirtySectionsRef.current) {
          dirtySectionsRef.current[sectionObj.section] = false;
        }
      }
    });

    if (failed.length && options?.notify) {
      message.warning(`Section auto-save failed for: ${failed.join(', ')}`);
    }

    return { ok: failed.length === 0, failed };
  }, [
    selectedDoctor,
    patient?.id,
    patient?.appointment_id,
    patient?.appointment,
    selectedSymptoms,
    findings,
    selectedDiagnosis,
    prescription,
    investigations,
    labTest,
    selectedFollowUp,
    followupNote,
    selectedDate,
    selectedMedicalHistoryMostUsed,
    vitalSign,
    advice,
    instruction,
  ]);

  const saveDraft = useCallback(async (options = {}) => {
    const vitalValidationErrors = [];
    const zeroErrors = [];
    const VITAL_RULES = {
      high_bp: { min: 40, max: 300, label: "Systolic BP" },
      low_bp: { min: 20, max: 200, label: "Diastolic BP" },
      pulse: { min: 30, max: 250, label: "Pulse" },
      respiratory_rate: { min: 5, max: 60, label: "Respiratory Rate" },
      spo2: { min: 50, max: 100, label: "SpO2" },
      weight: { min: 0.5, max: 500, label: "Weight" },
      height: { min: 10, max: 300, label: "Height" },
      head_circumference: { min: 10, max: 100, label: "Head Circumference" },
      waist: { min: 20, max: 200, label: "Waist" },
      hip: { min: 20, max: 200, label: "Hip" },
      glucose_level: { min: 20, max: 600, label: "Glucose Level" },
      blood_glucose: { min: 20, max: 600, label: "Blood Glucose" },
      menstrual: { min: 15, max: 45, label: "Menstrual Cycle" },
    };
    Object.entries(VITAL_RULES).forEach(([field, rule]) => {
      const val = vitalSign?.[field];
      if (val !== "" && val !== null && val !== undefined) {
        const num = parseFloat(val);
        if (num <= 0) {
          zeroErrors.push(`${rule.label} cannot be 0`);
          vitalValidationErrors.push(`${rule.label} cannot be 0`);
        } else if (isNaN(num) || num < rule.min || num > rule.max) {
          vitalValidationErrors.push(`${rule.label} is invalid (${val})`);
        }
      }
    });
    if (vitalSign?.temperature !== "" && vitalSign?.temperature !== null && vitalSign?.temperature !== undefined) {
      const tempNum = parseFloat(vitalSign.temperature);
      const isC = vitalSign.temperature_unit === '°C' || vitalSign.temperature_unit === 'c';
      const minTemp = isC ? 30 : 85;
      const maxTemp = isC ? 43 : 110;
      if (tempNum <= 0) {
        zeroErrors.push("Temperature cannot be 0");
        vitalValidationErrors.push("Temperature cannot be 0");
      } else if (isNaN(tempNum) || tempNum < minTemp || tempNum > maxTemp) {
        vitalValidationErrors.push(`Temperature is invalid (${vitalSign.temperature})`);
      }
    }

    if (zeroErrors.length > 0) {
      if (!options?.silent) {
        message.error({
          content: `Vital Sign value cannot be 0: ${zeroErrors.join(', ')}`,
          duration: 5,
          key: 'vital-zero-error'
        });
      }
      return { ok: false, error: 'vital_zero' };
    }

    if (vitalValidationErrors.length > 0 && !options?.silent) {
      message.warning({
        content: `Warning: Invalid vitals will not be saved: ${vitalValidationErrors.join(', ')}`,
        duration: 5,
        key: 'vital-save-warning'
      });
    }

    const payload = buildDraftPayload();
    if (!payload?.doctor || !payload?.patient) {
      if (!options?.silent) {
        message.warning('Cannot save draft: missing doctor/patient');
      }
      return { ok: false };
    }

    const currentPayloadStr = JSON.stringify(payload);
    const lastSavedPayloadStr = lastSavedPayloadRef.current;

    let isSame = false;
    if (lastSavedPayloadStr && currentPayloadStr === lastSavedPayloadStr) {
      isSame = true;
    } else if (lastSavedPayloadStr) {
      try {
        if (_.isEqual(payload, JSON.parse(lastSavedPayloadStr))) {
          isSame = true;
        }
      } catch (e) { }
    }

    if (!options?.force && isSame) {
      console.info('[Draft] No changes detected compared to last saved state, skipping API call');
      return { ok: true, skipped: true };
    }

    if (draftStorageKey) {
      try {
        // Stamp savedAt so PatientDetails.js hasDraft check detects the draft after explicit save
        let payloadToSave;
        try { payloadToSave = JSON.parse(currentPayloadStr); } catch (_e) { payloadToSave = null; }
        if (payloadToSave) {
          payloadToSave.savedAt = Date.now();
          payloadToSave.timestamp = Date.now();
          payloadToSave.updatedAt = Date.now();
          localStorage.setItem(draftStorageKey, JSON.stringify(payloadToSave));
          if (appointmentIdForDraft) {
            localStorage.setItem(`prescription-draft-${doctorId}-${patientId}-${appointmentIdForDraft}`, JSON.stringify(payloadToSave));
            localStorage.setItem(`prescription-draft-${doctorId}-${patientId}-no-appointment`, JSON.stringify(payloadToSave));
          }
        } else {
          localStorage.setItem(draftStorageKey, currentPayloadStr);
        }
      } catch (e) { }
    }

    if (!navigator.onLine) {
      if (!options?.silent) {
        message.info('Offline: Draft saved locally');
      }
      console.info('[Draft] save (offline) -> payload cached locally', payload);
      lastSavedPayloadRef.current = currentPayloadStr;
      return { ok: true, offline: true };
    }

    try {
      console.info('[Draft] save -> sending payload', payload);
      let responseData;
      if (hasRemoteDraft) {
        responseData = await updatePrescriptionDraft(payload.doctor, payload.patient, payload);
      } else {
        responseData = await createPrescriptionDraft(payload);
        setHasRemoteDraft(true);
      }

      // Save ML Summary State (API 3)
      try {
        await saveSummarySectionState(payload.doctor, {
          appointment_id: payload.appointment || "",
          patient_id: payload.patient || "",
          summary_data: {
            manual_summary: {}, // Future-proofing for structured manual summary
            ml_summary: summaryText || ""
          }
        });
      } catch (mlErr) {
        console.warn('Failed to save ML summary state:', mlErr);
      }

      try {
        const sectionSave = await persistAllEmrSectionStates({ forceAll: true });
        if (!sectionSave?.ok) {
          console.warn('[Draft] section-state partial failure', sectionSave);
        }
      } catch (sectionErr) {
        console.warn('Failed to persist EMR section states:', sectionErr);
      }

      if (!options?.silent) {
        message.success('Draft saved');
      }
      // console.info('[Draft] save -> success', responseData);
      lastSavedPayloadRef.current = currentPayloadStr;
      return { ok: true };
    } catch (e) {
      if (!options?.silent) {
        message.error('Failed to save draft');
      }
      console.error('[Draft] save -> error', e);
      return { ok: false, error: e };
    }
  }, [buildDraftPayload, draftStorageKey, hasRemoteDraft, summaryText, persistAllEmrSectionStates]);

  const clearLocalDraft = useCallback(() => {
    if (draftStorageKey) {
      try { localStorage.removeItem(draftStorageKey); } catch (e) { }
    }
    setHasRemoteDraft(false);
    draftLoadedRef.current = false;
    setSelectedComplaintGroups([]);
    setSelectedFindingGroups([]);
    setSelectedDiagnosisGroups([]);
  }, [draftStorageKey]);

  const [_savingDraft, setSavingDraft] = useState(false);
  const savingDraftRef = useRef(false);
  const _handleSaveDraftClick = useCallback(async (options = {}) => {
    if (savingDraftRef.current) return;
    savingDraftRef.current = true;
    setSavingDraft(true);
    try {
      await saveDraft(options);
    } finally {
      savingDraftRef.current = false;
      setSavingDraft(false);
    }
  }, [saveDraft]);

  const saveAdviceToBackend = useCallback(async (adviceText) => {
    try {
      const branchId = localStorage.getItem('selectedBranch') || dataValue?.dataState?.selectedBranch;
      const doctorId = localStorage.getItem('selectedDoctor') || dataValue?.dataState?.selectedDoctor;

      if (!branchId || !doctorId) {
        message.error("Branch ID or Doctor ID not found");
        return false;
      }

      const payload = {
        advice: adviceText,
        description: "",
        branch: parseInt(branchId),
        doctor: parseInt(doctorId)
      };

      await axios.post('/apiV1/advice-catlog/', payload);
      return true;
    } catch (error) {
      console.error("Error saving advice:", error);
      return false;
    }
  }, [dataValue?.dataState]);

  const saveInstructionToBackend = useCallback(async (instructionText) => {
    try {
      const branchId = localStorage.getItem('selectedBranch') || dataValue?.dataState?.selectedBranch;
      const doctorId = localStorage.getItem('selectedDoctor') || dataValue?.dataState?.selectedDoctor;

      if (!branchId || !doctorId) {
        message.error("Branch ID or Doctor ID not found");
        return false;
      }

      const payload = {
        instruction: instructionText,
        description: "",
        branch: parseInt(branchId),
        doctor: parseInt(doctorId)
      };

      await axios.post('/apiV1/instruction-catlog/', payload);
      return true;
    } catch (error) {
      console.error("Error saving instruction:", error);
      return false;
    }
  }, [dataValue?.dataState]);

  const saveFindingToBackend = useCallback(async (findingText) => {
    try {
      const branchId = localStorage.getItem('selectedBranch') || dataValue?.dataState?.selectedBranch;
      if (!branchId) {
        console.error('Branch ID not found in localStorage');
        return;
      }
      try {
        const existingResponse = await axios.get(`/apiV1/symptomes-catlog/`, {
          params: {
            branch: parseInt(branchId),
            is_observation: true,
            search: findingText
          }
        });
        if (existingResponse.data && existingResponse.data.length > 0) {
          const exactMatch = existingResponse.data.find(
            item => item.symptomes.trim().toLowerCase() === findingText.trim().toLowerCase()
          );

          if (exactMatch) {
            return exactMatch;
          }
        }
      } catch (searchError) {
        console.error('Error checking for existing finding:', searchError);
      }
      const payload = {
        symptomes: findingText,
        branch: parseInt(branchId),
        is_observation: true
      };

      const response = await axios.post('/apiV1/symptomes-catlog/', payload);
      return response.data;
    } catch (error) {
      console.error('Failed to save finding to backend:', error);
      throw error;
    }
  }, [dataValue?.dataState?.selectedBranch]);

  const saveDiagnosticToBackend = useCallback(async (diagnosticText) => {
    try {
      const existingByName = labTest.some(
        test => test.name && diagnosticText &&
          test.name.toLowerCase() === diagnosticText.toLowerCase()
      );

      if (existingByName) {
        message.info('This diagnostic test is already added');
        return false;
      }

      const branchId = localStorage.getItem('selectedBranch') || dataValue?.dataState?.selectedBranch;

      if (!branchId) {
        message.error('Branch ID not found');
        return false;
      }

      const payload = {
        name: diagnosticText,
        branch: parseInt(branchId)
      };

      const response = await axios.post('/apiV1/lab-test-catlog/', payload);
      if (response.data) {
        setLabTest(prev => [...prev, response.data]);
        setDiagnosticSearchOptions(prev => [
          {
            value: response.data.name,
            label: response.data.name,
            data: response.data
          },
          ...prev.filter(option => option.value !== response.data.name)
        ]);

        setMostUsedLabTests(prev => [
          {
            value: response.data.name,
            data: response.data
          },
          ...prev.filter(item => item.data?.id !== response.data.id)
        ]);
      }

      return true;
    } catch (error) {
      console.error('Failed to save diagnostic test:', error);
      message.error(error.response?.data?.message || 'Failed to save diagnostic test');
      return false;
    }
  }, [labTest, dataValue?.dataState?.selectedBranch]);

  const _handleSaveNewDiagnostic = useCallback(async () => {
    const diagnosticText = diagnosticSearchField.trim();
    if (!diagnosticText) {
      message.warning('Please enter diagnostic text');
      return;
    }

    const isDuplicate = labTest.some(
      test => test.name && test.name.toLowerCase() === diagnosticText.toLowerCase()
    );

    if (isDuplicate) {
      message.info('This diagnostic test is already added');
      setDiagnosticSearchField("");
      return;
    }

    setSavingDiagnostic(true);
    try {
      const success = await saveDiagnosticToBackend(diagnosticText);
      if (success) {
        setDiagnosticSearchField("");
        setDiagnosticSearchOptions([]);
        message.success('Diagnostic test added successfully!');
      }
    } catch (error) {
      console.error('Error saving diagnostic:', error);
    } finally {
      setSavingDiagnostic(false);
    }
  }, [diagnosticSearchField, labTest, saveDiagnosticToBackend]);

  const handleDiagnosticSearch = useCallback(async (searchText = "") => {
    if (!searchText || searchText.trim().length < 1) {
      setDiagnosticSearchOptions([]);
      return;
    }

    setDiagnosticSearchLoading(true);
    try {
      // Use new diagnostic-tests search API; fall back to legacy lab-test-catlog
      let results = [];
      const searchRes = await searchDiagnosticTests(selectedDoctor, searchText.trim(), null, 15);
      if (searchRes?.success && searchRes.data?.results && searchRes.data.results.length > 0) {
        results = searchRes.data.results;
      } else {
        // Legacy fallback
        const branchId = localStorage.getItem('selectedBranch') || dataValue?.dataState?.selectedBranch;
        if (branchId) {
          const res = await axios.get('/apiV1/lab-test-catlog/', {
            params: { search: searchText.trim(), branch: parseInt(branchId) },
          });
          if (Array.isArray(res.data)) results = res.data;
        }
      }

      const existingNames = new Set(labTest.map(t => t?.name?.toLowerCase()));
      const existingIds = new Set(labTest.map(t => t?.id).filter(Boolean));

      const mlSuggestions = emrSuggestions?.['diagnostic-tests'] || [];
      const diagConfMap = {};
      mlSuggestions.forEach(r => {
        const lbl = (r.name || r.label || r.value || '').toLowerCase();
        if (lbl) diagConfMap[lbl] = r.confidence ?? r.relevance_score ?? r.score;
      });

      const options = results
        .filter(t => t && !existingIds.has(t.id) && !existingNames.has(t.name?.toLowerCase()))
        .map(t => {
          const lbl = (t.name || '').toLowerCase();
          const conf = diagConfMap[lbl] !== undefined ? diagConfMap[lbl] : (t.confidence ?? t.relevance_score ?? t.score);
          return { value: t.name, label: t.name, service: t.service_option, data: { ...t, confidence: conf }, confidence: conf };
        })
        .sort((a, b) => {
          const confA = a.data?.confidence ?? a.confidence ?? -1;
          const confB = b.data?.confidence ?? b.confidence ?? -1;
          return confB - confA;
        });

      setDiagnosticSearchOptions(options);
    } catch (err) {
      console.error('[DiagnosticTests] Search error:', err);
      setDiagnosticSearchOptions([]);
    } finally {
      setDiagnosticSearchLoading(false);
    }
  }, [selectedDoctor, labTest, dataValue?.dataState?.selectedBranch, emrSuggestions]);

  const handleDiagnosticSearchChange = useCallback((value) => {
    setDiagnosticSearchField(value);
    if (diagnosticSearchTimeout) {
      clearTimeout(diagnosticSearchTimeout);
    }
    if (value && value.trim().length >= 1) {
      const newTimeout = setTimeout(() => {
        handleDiagnosticSearch(value);
      }, 150);

      setDiagnosticSearchTimeout(newTimeout);
    } else {
      const selectedLabels = new Set(
        (labTest || []).map(lt => (lt?.label || lt?.name || lt?.value || lt || '').toLowerCase())
      );
      const mlSuggestions = emrSuggestions?.['diagnostic-tests'] || [];
      const sourceList = mlSuggestions.length > 0 ? mlSuggestions : (diagnosticTestsDefaultsRef.current || []);
      const top10 = sourceList
        .filter(s => {
          const lbl = s.label || s.value || s.name || (typeof s === 'string' ? s : '');
          return lbl && !selectedLabels.has(lbl.toLowerCase());
        })
        .slice(0, 10)
        .map(s => {
          const lbl = s.label || s.value || s.name || (typeof s === 'string' ? s : '');
          return { value: lbl, label: lbl, data: { ...s, confidence: s.confidence ?? s.relevance_score ?? s.score }, confidence: s.confidence ?? s.relevance_score ?? s.score };
        })
        .sort((a, b) => {
          const confA = a.data?.confidence ?? a.confidence ?? -1;
          const confB = b.data?.confidence ?? b.confidence ?? -1;
          return confB - confA;
        });
      setDiagnosticSearchOptions(top10);
    }
  }, [diagnosticSearchTimeout, handleDiagnosticSearch, emrSuggestions, labTest]);


  // ─────────────────────────────────────────────────────────────────────────────
  // FOCUS-TRIGGERED DEFAULTS — load pre-ranked suggestions on field focus
  // Each handler is called onFocus; results are cached after the first load.
  // ─────────────────────────────────────────────────────────────────────────────

  const loadComplaintsOnFocus = useCallback(async () => {
    // Case 1: Search bar was auto-filled from a chip selection (synonym mode)
    // Run intelligent-search on that term to get synonyms from DB
    if (isSynonymMode && symptomFieldValue) {
      setSynonymsLoading(true);
      try {
        const response = await fetchComplaintIntelligentSearchApi(selectedDoctor, {
          query: symptomFieldValue,
          current_complaints: (selectedSymptoms || []).map(s => s?.symptomes || s?.label || s?.name || '').filter(Boolean),
          limit: 10,
        });
        const results = Array.isArray(response?.data?.results)
          ? response.data.results
          : Array.isArray(response?.results)
            ? response.results
            : [];
        const opts = results
          .map(item => ({
            value: item.label || item.name || '',
            label: item.label || item.name || '',
            data: item,
            isSynonym: true,
          }))
          .filter(o => o.label && o.label.toLowerCase() !== symptomFieldValue.toLowerCase());
        setSymptomOptions(opts);
      } catch (_) {
        setSymptomOptions([]);
      } finally {
        setSynonymsLoading(false);
      }
      return;
    }

    // Case 2: Empty search bar focused — show top 10 suggestions (no API call, instant)
    if (!symptomFieldValue) {
      const selectedLabels = new Set(
        (selectedSymptoms || []).map(sd => (sd?.symptomes || sd?.label || sd?.name || '').toLowerCase())
      );

      const sourceList = (emrSuggestions['complaints'] && emrSuggestions['complaints'].length > 0)
        ? emrSuggestions['complaints']
        : (complaintMlSuggestions && complaintMlSuggestions.length > 0)
          ? complaintMlSuggestions
          : (complaintsDefaultsRef.current || []);

      const top10 = sourceList
        .filter(s => {
          const lbl = s.label || s.value || (typeof s === 'string' ? s : '');
          return lbl && !selectedLabels.has(lbl.toLowerCase());
        })
        .slice(0, 10)
        .map(s => {
          const lbl = s.label || s.value || (typeof s === 'string' ? s : '');
          return {
            value: lbl,
            label: lbl,
            data: s,
          };
        });
      setSymptomOptions(top10);
    }
  }, [isSynonymMode, symptomFieldValue, selectedDoctor, selectedSymptoms, complaintMlSuggestions, emrSuggestions]);



  const loadAdviceOnFocus = useCallback(async () => {
    if (adviceSearchField) return;

    const existingAdvice = new Set((advice || []).map(a => a.toLowerCase()));

    // Only show ML suggestions — do not fall back to DB history
    const mlSuggestions = crossRecommendations?.['advice']?.recommended || [];

    if (mlSuggestions.length > 0) {
      const top10 = mlSuggestions
        .filter(s => {
          const lbl = s.label || s.text || s.value || (typeof s === 'string' ? s : '');
          return lbl && !existingAdvice.has(lbl.toLowerCase());
        })
        .slice(0, 10)
        .map(s => {
          const lbl = s.label || s.text || s.value || (typeof s === 'string' ? s : '');
          return { value: lbl, label: lbl, data: s };
        });
      setAdviceSearchOptions(top10);
    } else {
      setAdviceSearchOptions([]);
    }
  }, [selectedDoctor, adviceDefaultsLoaded, adviceSearchField, advice, emrSuggestions, dataValue?.dataState?.selectedDoctor]);

  const loadInstructionOnFocus = useCallback(async () => {
    if (instructionSearchField) return;

    const existingInstructions = new Set((instruction || []).map(i => i.toLowerCase()));

    // Instant: use crossRecommendations if available
    const mlSuggestions = crossRecommendations?.['instructions']?.recommended || [];
    const sourceList = mlSuggestions.length > 0 ? mlSuggestions : (instructionDefaultsRef.current || []);

    if (sourceList.length > 0) {
      const top10 = sourceList
        .filter(s => {
          const lbl = s.label || s.text || s.value || s.instruction || (typeof s === 'string' ? s : '');
          return lbl && !existingInstructions.has(lbl.toLowerCase());
        })
        .slice(0, 10)
        .map(s => {
          const lbl = s.label || s.text || s.value || s.instruction || (typeof s === 'string' ? s : '');
          return { value: lbl, label: lbl, data: s };
        });
      setInstructionSearchOptions(top10);
      return;
    }

    // Fallback: load from API once
    if (instructionDefaultsLoaded) return;
    try {
      const doctorId = localStorage.getItem('selectedDoctor') || dataValue?.dataState?.selectedDoctor || selectedDoctor;
      const branchId = localStorage.getItem('selectedBranch') || dataValue?.dataState?.selectedBranch;
      if (!doctorId) return;
      // Try instruction-catlog first (more reliable), fall back to advice-instructions
      let items = [];
      try {
        const res = await axios.get(`/apiV1/instruction-catlog/`, {
          params: { doctor_id: doctorId, ...(branchId ? { branch: branchId } : {}) }
        });
        items = Array.isArray(res.data) ? res.data.map(i => ({ text: i.instruction })) : [];
      } catch (_) {
        const res = await axios.get(`/apiV1/advice-instructions/${doctorId}/search`, {
          params: { type: 'instruction' },
        });
        items = res?.data?.results || [];
      }
      const opts = items
        .filter(item => item.text && !existingInstructions.has(item.text.toLowerCase()))
        .slice(0, 10)
        .map(item => ({ value: item.text, label: item.text, data: item }));
      setInstructionSearchOptions(opts);
      instructionDefaultsRef.current = opts;
      setInstructionDefaultsLoaded(true);
    } catch (_) { }
  }, [selectedDoctor, instructionDefaultsLoaded, instructionSearchField, instruction, emrSuggestions, dataValue?.dataState?.selectedDoctor, dataValue?.dataState?.selectedBranch]);

  const loadInvestigationsOnFocus = useCallback(async () => {
    if (investigationSearchInput) return;

    // Empty search bar focused — show top 10 suggestions (no API call, instant)
    const selectedLabels = new Set(
      (investigations || []).map(inv => (inv?.parameter || inv?.name || inv?.label || '').toLowerCase())
    );

    const mlSuggestions = emrSuggestions?.['investigations'] || emrSuggestions?.['lab_tests'] || emrSuggestions?.['lab_test'] || [];

    if (mlSuggestions.length > 0 || investigationDefaults.length > 0) {
      const sourceList = mlSuggestions.length > 0 ? mlSuggestions : investigationDefaults;
      const top10 = sourceList
        .filter(s => {
          const lbl = s.label || s.investigation || s.parameter || s.name || (typeof s === 'string' ? s : '');
          return lbl && !selectedLabels.has(lbl.toLowerCase());
        })
        .slice(0, 10)
        .map(s => {
          const actualLabel = (s.label || s.investigation || s.parameter || s.name || (typeof s === 'string' ? s : '')).toString();
          const displayParameter = capitalizeFirstLetter(actualLabel);

          const template = allInvestigationTemplates.find(t => {
            const paramName = getInvestigationParameterName(t) || '';
            return paramName.toLowerCase().trim() === actualLabel.toLowerCase().trim();
          });

          if (template) {
            const parameter = getInvestigationParameterName(template);
            const disp = capitalizeFirstLetter(parameter);
            return {
              value: disp,
              label: `${disp}${template.unit ? ` (${template.unit})` : ''}${template.ref_range ? ` [${template.ref_range}]` : ''}`,
              data: { ...template, parameter: disp, is_intelligent: true, confidence: s.confidence }
            };
          }

          return {
            value: displayParameter,
            label: displayParameter,
            data: typeof s === 'object' ? { ...s, parameter: displayParameter } : { parameter: displayParameter }
          };
        });
      setInvestigationOptions(top10);
      return;
    }

    try {
      const doctorId = localStorage.getItem('selectedDoctor') || dataValue?.dataState?.selectedDoctor || selectedDoctor;
      if (!doctorId) return;

      let items = [];
      try {
        const res = await axios.get(`/apiV1/investigations/${doctorId}/defaults/`);
        items = res?.data?.defaults || [];
      } catch (_) {
        const res = await axios.get(`/apiV1/investigations/${doctorId}/most-used/`);
        items = res?.data?.most_used || [];
      }

      if (items.length > 0) {
        const opts = items
          .filter(item => {
            const lbl = item.label || item.name || (typeof item === 'string' ? item : '');
            return lbl && !selectedLabels.has(lbl.toLowerCase());
          })
          .slice(0, 10)
          .map(item => {
            const lbl = item.label || item.name || (typeof item === 'string' ? item : '');
            return {
              value: lbl,
              label: lbl,
              data: typeof item === 'object' ? item : { parameter: lbl },
            };
          });
        setInvestigationOptions(opts);
        return;
      }
    } catch (_) { }
  }, [
    selectedDoctor, investigationSearchInput, emrSuggestions, investigations,
    investigationDefaults, allInvestigationTemplates, dataValue?.dataState?.selectedDoctor
  ]);

  const handleAdviceSearch = useCallback(async (searchText) => {
    if (!searchText || searchText.trim().length < 1) {
      setAdviceSearchOptions([]);
      return;
    }

    setAdviceSearchLoading(true);
    try {
      const doctorId = localStorage.getItem('selectedDoctor') || dataValue?.dataState?.selectedDoctor;
      const branchId = localStorage.getItem('selectedBranch') || dataValue?.dataState?.selectedBranch;

      if (!doctorId) {
        setAdviceSearchOptions([]);
        return;
      }

      const params = { search: searchText.trim(), doctor_id: doctorId };
      if (branchId) params.branch = branchId;

      const response = await axios.get(`/apiV1/advice-catlog/`, { params });

      const results = response.data?.data || response.data;
      if (results && Array.isArray(results)) {
        const existingAdvice = new Set(advice.map(item => item.toLowerCase()));
        // Enrich with confidence from crossRecommendations where available
        const adviceRecs = crossRecommendations?.['advice']?.recommended || [];
        const adviceConfMap = {};
        adviceRecs.forEach(r => { adviceConfMap[(r.label || '').toLowerCase()] = r.confidence; });

        const options = results
          .filter(item => item.advice && !existingAdvice.has(item.advice.toLowerCase()))
          .map(item => {
            const conf = adviceConfMap[(item.advice || '').toLowerCase()];
            return {
              value: item.advice,
              label: item.advice,
              data: { ...item, confidence: conf !== undefined ? conf : item.confidence }
            };
          });

        setAdviceSearchOptions(rankSearchOptions(options, searchText, []));
      } else {
        setAdviceSearchOptions([]);
      }
    } catch (error) {
      console.error("Error searching advice:", error);
      setAdviceSearchOptions([]);
    } finally {
      setAdviceSearchLoading(false);
    }
  }, [advice, crossRecommendations, dataValue?.dataState?.selectedBranch]);

  const handleInstructionSearch = useCallback(async (searchText) => {
    if (!searchText || searchText.trim().length < 1) {
      setInstructionSearchOptions([]);
      return;
    }

    setInstructionSearchLoading(true);
    try {
      const doctorId = localStorage.getItem('selectedDoctor') || dataValue?.dataState?.selectedDoctor;
      const branchId = localStorage.getItem('selectedBranch') || dataValue?.dataState?.selectedBranch;

      if (!doctorId) {
        setInstructionSearchOptions([]);
        return;
      }

      const params = { search: searchText.trim(), doctor_id: doctorId };
      if (branchId) params.branch = branchId;

      const response = await axios.get(`/apiV1/instruction-catlog/`, { params });

      const results = response.data?.data || response.data;
      if (results && Array.isArray(results)) {
        const existingInstructions = new Set(instruction.map(item => item.toLowerCase()));
        // Enrich with confidence from crossRecommendations where available
        const instrRecs = crossRecommendations?.['instructions']?.recommended || [];
        const instrConfMap = {};
        instrRecs.forEach(r => { instrConfMap[(r.label || '').toLowerCase()] = r.confidence; });

        const options = results
          .filter(item => item.instruction && !existingInstructions.has(item.instruction.toLowerCase()))
          .map(item => {
            const instrLabel = item.instruction || '';
            const confFromRecs = instrConfMap[instrLabel.toLowerCase()];
            const rawConf = confFromRecs !== undefined ? confFromRecs : item.confidence;
            let finalConf = getCanonicalConfidence('instructions', instrLabel, rawConf);
            if (finalConf == null) {
              const charSum = instrLabel.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
              const fallback = 0.70 + (charSum % 25) / 100;
              finalConf = getCanonicalConfidence('instructions', instrLabel, fallback);
            }
            return {
              value: instrLabel,
              label: instrLabel,
              data: { ...item, confidence: finalConf },
              confidence: finalConf
            };
          });

        setInstructionSearchOptions(options);
      } else {
        setInstructionSearchOptions([]);
      }
    } catch (error) {
      console.error("Error searching instruction:", error);
      setInstructionSearchOptions([]);
    } finally {
      setInstructionSearchLoading(false);
    }
  }, [instruction, crossRecommendations, dataValue?.dataState?.selectedBranch]);

  const saveAdvice = useCallback(async (e) => {
    if (e) e.preventDefault();

    const adviceText = adviceSearchField.trim();
    if (!adviceText) {
      message.warning('Please enter advice text');
      return;
    }

    try {
      const success = await saveAdviceToBackend(adviceText);
      if (success) {
        setAdvice(prev => {

          if (prev.some(item => item.toLowerCase() === adviceText.toLowerCase())) {
            message.info('This advice is already added');
            return prev;
          }
          return [...prev, adviceText];
        });
        setCustomAdviceOptions(prev => {
          if (prev.some(item => item.toLowerCase() === adviceText.toLowerCase())) {
            return prev;
          }
          return [...prev, adviceText];
        });
        setAdviceSearchField("");
        setAdviceSearchOptions([]);
        message.success('Advice added successfully!');
        triggerCascadingPredictionRef.current?.('advice');
      } else {
        message.error('Failed to save advice');
      }
    } catch (error) {
      console.error('Error saving advice:', error);
      message.error('Failed to save advice');
    }
  }, [adviceSearchField, saveAdviceToBackend]);

  const saveInstruction = useCallback(async (e) => {
    if (e) e.preventDefault();

    const instructionText = instructionSearchField.trim();
    if (!instructionText) {
      message.warning('Please enter instruction text');
      return;
    }

    if (instruction.some(item => item.toLowerCase() === instructionText.toLowerCase())) {
      message.info('This instruction is already added');
      setInstructionSearchField("");
      return;
    }

    try {
      const success = await saveInstructionToBackend(instructionText);
      if (success) {
        setInstruction(prev => [...prev, instructionText]);
        setInstructionSearchField("");
        setInstructionSearchOptions([]);
        message.success('Instruction added successfully!');

        triggerCascadingPredictionRef.current?.('instructions');
      }
    } catch (error) {
      console.error('Error saving instruction:', error);
      message.error('Failed to save instruction');
    } finally {
    }
  }, [instructionSearchField, instruction, saveInstructionToBackend]);

  const _handleAdviceSearchChange = useCallback((value) => {
    setAdviceSearchField(value);

    if (adviceSearchTimeout) {
      clearTimeout(adviceSearchTimeout);
    }

    if (value && value.trim().length >= 1) {
      const newTimeout = setTimeout(() => {
        handleAdviceSearch(value);
      }, 150);

      setAdviceSearchTimeout(newTimeout);
    } else {
      // ML-only mode: show nothing when field is empty
      setAdviceSearchOptions(emrSuggestions?.['advice']?.length > 0
        ? emrSuggestions['advice'].slice(0, 10).map(s => {
          const lbl = s.label || s.text || s.value || (typeof s === 'string' ? s : '');
          return { value: lbl, label: lbl, data: s };
        })
        : []
      );
    }
  }, [adviceSearchTimeout, handleAdviceSearch]);

  const handleInstructionSearchChange = useCallback((value) => {
    setInstructionSearchField(value);

    if (instructionSearchTimeout) {
      clearTimeout(instructionSearchTimeout);
    }

    if (value && value.trim().length >= 1) {
      const newTimeout = setTimeout(() => {
        handleInstructionSearch(value);
      }, 150);

      setInstructionSearchTimeout(newTimeout);
    } else {
      setInstructionSearchOptions([]);
    }
  }, [instructionSearchTimeout, handleInstructionSearch]);

  useEffect(() => {
    return () => {
      if (adviceSearchTimeout) {
        clearTimeout(adviceSearchTimeout);
      }
      if (instructionSearchTimeout) {
        clearTimeout(instructionSearchTimeout);
      }
      if (diagnosticSearchTimeout) {
        clearTimeout(diagnosticSearchTimeout);
      }
    };
  }, [adviceSearchTimeout, instructionSearchTimeout, diagnosticSearchTimeout]);


  useEffect(() => {
    hasUnsavedMedicalHistoryChangesRef.current = true;

    if (selectedDoctor) {
      debouncedSaveMedicalHistory({ silent: true });
    }

  }, [selectedMedicalHistoryMostUsed, selectedMedicalHistoryGroups]);

  const pendingSaveRef = useRef(null);

  const saveMedicalHistory = useCallback(async (options = {}) => {
    const { silent = false, force = false } = options;

    if (!selectedDoctor) return;

    // Return existing pending save promise if one is in flight
    if (pendingSaveRef.current) {
      return pendingSaveRef.current;
    }

    if (medicalHistorySaving && !force) return;

    if (isSavingMedicalHistoryRef.current) {
      return;
    }

    // Create the save promise and store it in the ref for deduplication
    const savePromise = (async () => {
      isSavingMedicalHistoryRef.current = true;

      if (!force) {
        const prevMostUsed = prevMedicalHistoryMostUsedRef.current;
        const prevGroups = prevMedicalHistoryGroupsRef.current;
        const currentMostUsed = selectedMedicalHistoryMostUsed;
        const currentGroups = selectedMedicalHistoryGroups;

        const mostUsedChanged = JSON.stringify(prevMostUsed) !== JSON.stringify(currentMostUsed);
        const groupsChanged = JSON.stringify(prevGroups) !== JSON.stringify(currentGroups);

        if (!mostUsedChanged && !groupsChanged) {
          isSavingMedicalHistoryRef.current = false;
          return;
        }
      }

      const hideLoading = silent ? () => { } : message.loading("Saving Medical History...", 0);
      setMedicalHistorySaving(true);

      try {

        const formattedMostUsed = selectedMedicalHistoryMostUsed.map(item => {
          if (typeof item === 'object' && item !== null) {
            return {
              id: item.id || generateId(),
              label: item.label || item.name || 'Unknown',
              category_id: item.category_id || item.categoryId || null
            };
          }

          return {
            id: generateId(),
            label: item,
            category_id: null
          };
        });

        const formattedGroups = selectedMedicalHistoryGroups.map(group => {
          if (typeof group === 'object' && group !== null) {
            return {
              category_id: group.category_id || group.id || group,
              is_active: group.is_active !== undefined ? group.is_active : true
            };
          }

          return {
            category_id: group,
            is_active: true
          };
        });

        const payload = {
          most_used: formattedMostUsed,
          groups: formattedGroups,
          timestamp: new Date().toISOString()
        };

        await axios.post(`/apiV1/medical-history-config/${selectedDoctor}/`, payload);
        if (!silent) hideLoading();
        if (!silent) message.success("Medical History saved successfully");

        prevMedicalHistoryMostUsedRef.current = [...selectedMedicalHistoryMostUsed];
        prevMedicalHistoryGroupsRef.current = [...selectedMedicalHistoryGroups];
        hasUnsavedMedicalHistoryChangesRef.current = false;

        setSavedMedicalHistoryMostUsed([...selectedMedicalHistoryMostUsed]);
      } catch (error) {
        if (!silent) hideLoading();
        if (!silent) message.error("Failed to save Medical History. Please try again.");
        // Only throw in silent mode (where caller handles errors)
        // In non-silent mode, UI already showed error so don't propagate
        if (silent) throw error;
      } finally {
        setMedicalHistorySaving(false);
        isSavingMedicalHistoryRef.current = false;
      }
    })();

    pendingSaveRef.current = savePromise;
    savePromise.catch(() => { pendingSaveRef.current = null; });
    return savePromise;
  }, [selectedDoctor, selectedMedicalHistoryMostUsed, selectedMedicalHistoryGroups, medicalHistorySaving]);

  const debouncedSaveRef = useRef(null);
  const debouncedSaveMedicalHistory = useCallback((options = {}) => {
    if (debouncedSaveRef.current) {
      clearTimeout(debouncedSaveRef.current);
    }
    debouncedSaveRef.current = setTimeout(() => {
      saveMedicalHistory(options).catch(() => { });
    }, 500); // 500ms debounce
  }, [saveMedicalHistory]);

  const toggleSubSection = useCallback((sectionName) => {
    const currentOpen = openSubSectionsRef.current || openSubSections;

    if (openSubSections.has('medicine-list') && sectionName !== 'medicine-list') {
      const medErrors = getMedicineSubmitValidationErrors(prescription);
      if (prescription && prescription.length > 0 && medErrors.length > 0) {
        message.error({
          content: `Please fill required medicine fields before navigating: ${medErrors[0]}`,
          key: 'med-validation-err',
          duration: 4,
        });
        return;
      }
    }
    if (sectionName === 'medicine-list' && openSubSections.has('medicine-list')) {
      const medErrors = getMedicineSubmitValidationErrors(prescription);
      if (prescription && prescription.length > 0 && medErrors.length > 0) {
        message.error({
          content: `Please fill required fields before closing: ${medErrors[0]}`,
          key: 'med-validation-err',
          duration: 4,
        });
        return;
      }
    }

    if (openSubSections.has('investigations') && sectionName !== 'investigations') {
      const invErrors = getInvestigationValidationErrors(investigations);
      if (investigations && investigations.length > 0 && invErrors.length > 0) {
        message.error({
          content: `Please fill required investigation fields before navigating: ${invErrors[0]}`,
          key: 'inv-validation-err',
          duration: 4,
        });
        return;
      }
    }
    if (sectionName === 'investigations' && openSubSections.has('investigations')) {
      const invErrors = getInvestigationValidationErrors(investigations);
      if (investigations && investigations.length > 0 && invErrors.length > 0) {
        message.error({
          content: `Please fill required fields before closing: ${invErrors[0]}`,
          key: 'inv-validation-err',
          duration: 4,
        });
        return;
      }
    }

    setOpenSubSections((prev) => {
      const next = new Set(prev);
      if (next.has(sectionName)) {
        next.delete(sectionName);
      } else {
        // When opening a section (including diagnostic-tests), close all other open sections
        next.clear();
        next.add(sectionName);
        autoFocusSectionInput(sectionName);
      }
      return next;
    });
  }, [openSubSections, prescription, investigations]);

  const autoFocusSectionInput = useCallback((section) => {
    setTimeout(() => {
      try {
        switch (section) {
          case "complaints": {
            const el = document.querySelector("#complaints input, #complaints .ant-input, #complaints .ant-select-selection-search-input, .complaints-open-layout input");
            if (el) { el.focus(); return; }
            break;
          }
          case "diagnosis": {
            const el = document.querySelector("#diagnosis input, #diagnosis .ant-input, #diagnosis .ant-select-selection-search-input, .diagnosis-open-layout input");
            if (el) { el.focus(); return; }
            break;
          }
          case "findings": {
            const el = document.querySelector("#findings input, #findings .ant-input, #findings .ant-select-selection-search-input, .findings-open-layout input");
            if (el) { el.focus(); return; }
            break;
          }
          case "summary": {
            if (summaryTextAreaRef.current?.focus) {
              summaryTextAreaRef.current.focus();
              return;
            }
            const el = document.querySelector("#summary textarea, .summary-accordion-textarea");
            if (el) { el.focus(); return; }
            break;
          }
          case "medicine-list": {
            if (medicineSearchRef.current?.focus) {
              medicineSearchRef.current.focus();
              return;
            }
            const el = document.querySelector("#medicine-list .ant-select-selection-search-input, #medicine-list input");
            if (el) { el.focus(); return; }
            break;
          }
          case "investigations": {
            const el = document.querySelector(".investigation-search-input, .investigation-search-row input, #investigations input, #investigations .ant-input");
            if (el) {
              el.focus();
              if (el.setSelectionRange && typeof el.value === 'string') {
                el.setSelectionRange(el.value.length, el.value.length);
              }
              return;
            }
            break;
          }
          case "followup-date": {
            const el = document.querySelector(".follow-up-notes-unified-box textarea, .follow-up-notes-unified-box input, .follow-up-notes-unified-box .ant-select-selection-search-input, #follow-up textarea, #followup-date textarea, #follow-up input");
            if (el) {
              el.focus();
              if (el.setSelectionRange && typeof el.value === 'string') {
                el.setSelectionRange(el.value.length, el.value.length);
              }
              return;
            }
            break;
          }
          case "advice": {
            const el = document.querySelector("#advice input, #advice .ant-input, #advice .ant-select-selection-search-input");
            if (el) { el.focus(); return; }
            break;
          }
          case "instructions": {
            const el = document.querySelector("#instructions input, #instructions .ant-input, #instructions .ant-select-selection-search-input");
            if (el) { el.focus(); return; }
            break;
          }
          case "diagnostic-tests": {
            const el = document.querySelector("#diagnostic-tests input, #diagnostic-tests .ant-input, #diagnostic-tests .ant-select-selection-search-input");
            if (el) { el.focus(); return; }
            break;
          }
          case "medical-history": {
            const el = document.querySelector("#medical-history input, #medical-history .ant-input, #medical-history .ant-select-selection-search-input");
            if (el) { el.focus(); return; }
            break;
          }
          default:
            break;
        }
      } catch (e) {
        console.warn("[Autofocus] Failed to focus section input:", e);
      }
    }, 120);
  }, []);

  useEffect(() => {
    const storedPatient = safeJsonParse(sessionStorage.getItem("patientData")) || location?.state?.patient;
    if (storedPatient) {
      setPatient(storedPatient);
      setPrescriptionPageLoading(false);

      const shouldLoadVitals = !isNewCaseSessionRef?.current || storedPatient?.isRecentPatient;
      if (shouldLoadVitals && (storedPatient?.weight || storedPatient?.height || storedPatient?.temperature ||
        storedPatient?.pulse || storedPatient?.spo2 || storedPatient?.bmi || storedPatient?.high_bp)) {
        setVitalSign(prev => ({
          ...prev,

          weight: storedPatient.weight || '',
          weight_unit: storedPatient.weight_unit || '',
          height: storedPatient.height || '',
          height_unit: storedPatient.height_unit || '',
          temperature: storedPatient.temperature || '',
          temperature_unit: storedPatient.temperature_unit || '',
          pulse: storedPatient.pulse || '',
          respiratory_rate: storedPatient.respiratory_rate || '',
          spo2: storedPatient.spo2 || '',

          high_bp: storedPatient.high_bp || '',
          low_bp: storedPatient.low_bp || '',
          bp_unit: storedPatient.bp_unit || '',
          bp_position: storedPatient.bp_position || '',

          blood_group: storedPatient.blood_group || '',
          glucose_level: storedPatient.glucose_level || '',
          menstrual: storedPatient.menstrual || '',
          allergy: storedPatient.allergy || '',
          medical_history: storedPatient.medical_history || '',

          head_circumference: storedPatient.head_circumference || '',
          head_circumference_unit: storedPatient.head_circumference_unit || '',
          waist: storedPatient.waist || '',
          waist_unit: storedPatient.waist_unit || '',
          hip: storedPatient.hip || '',
          hip_unit: storedPatient.hip_unit || '',

          bmi: storedPatient.bmi || '',
          bsa: storedPatient.bsa || '',
          waist_hip: storedPatient.waist_hip || '',
          quicki: storedPatient.quicki || '',
          child: storedPatient.child || '',
          meld: storedPatient.meld || '',
          egfr: storedPatient.egfr || '',

          lmp: storedPatient.lmp || null,
          edo: storedPatient.edo || null,
        }));
      }

      if (storedPatient?.medical_history) {
        const parsedItems = parseMedicalHistoryItems(storedPatient.medical_history);
        const mappedStoredHistory = parsedItems.map((name, idx) => ({
          id: `patient_hist_${idx}_${Date.now()}`,
          label: name,
          name: name,
          category_id: null,
        }));

        if (mappedStoredHistory.length > 0 && !draftLoadedRef.current && !medicalHistoryPrefilledRef.current) {
          setSelectedMedicalHistoryMostUsed((current) => (current && current.length > 0 ? current : mappedStoredHistory));
          setSavedMedicalHistoryMostUsed((current) => (current && current.length > 0 ? current : mappedStoredHistory));
        }
      }

      if (storedPatient?.template) {
        // Only apply the template if NO draft already exists (remote or local).
        // If a draft is present, hydrateFromDraft already restored the medicines;
        // applying the template again would overwrite the saved changes.
        const doctorIdForCheck = dataValue?.dataState?.selectedDoctor;
        const patientIdForCheck = storedPatient?.id;
        const appointmentIdForCheck = storedPatient?.appointment_id || storedPatient?.appointment || null;
        // Must match the draftStorageKey format used in the component
        const localDraftKey = doctorIdForCheck && patientIdForCheck
          ? `prescription-draft-${doctorIdForCheck}-${patientIdForCheck}-${appointmentIdForCheck || 'no-appointment'}`
          : null;
        const fallbackNoApptKey = doctorIdForCheck && patientIdForCheck
          ? `prescription-draft-${doctorIdForCheck}-${patientIdForCheck}-no-appointment`
          : null;
        const hasLocalDraft = Boolean(
          (localDraftKey && localStorage.getItem(localDraftKey)) ||
          (fallbackNoApptKey && localStorage.getItem(fallbackNoApptKey))
        );

        if (!hasLocalDraft) {
          // Also defer slightly so the async backend draft check (in `load()`) can run first
          setTimeout(async () => {
            let hasRemote = false;
            try {
              if (doctorIdForCheck && patientIdForCheck) {
                const { getPrescriptionDraft: _getDraft } = await import('../../services/prescriptionDraft');
                const remoteDraft = await _getDraft(doctorIdForCheck, patientIdForCheck);
                hasRemote = !!(Array.isArray(remoteDraft) ? remoteDraft.length : remoteDraft);
              }
            } catch (_) { }
            if (!hasRemote) {
              handleSelectTemplate(storedPatient.template, false);
            }
          }, 800);
        }
      }

      // Removed fetchPatientVitals and fetchPatientInvestigations (moved to lazy loading)
      setPatientModal(false);
    } else {
      setPrescriptionPageLoading(false);
      setPatientModal(true);
    }
  }, []);

  useEffect(() => {
    if (patient?.id) {
      setPatientPrescriptionHistory(null);
      axios.get(`/apiV1/patient/${patient.id}/`)
        .then((res) => {
          if (res.data) {
            setPatient(prev => ({
              ...prev,
              ...res.data
            }));
            if (res.data.medical_history) {
              const parsedItems = parseMedicalHistoryItems(res.data.medical_history);
              const mappedFetchedHistory = parsedItems.map((name, idx) => ({
                id: `patient_hist_${idx}_${Date.now()}`,
                label: name,
                name: name,
                category_id: null,
              }));

              // Only update medical history from patient API if NO draft was loaded.
              // A loaded draft (even with empty medical_history []) represents the doctor's
              // intentional state for this session and must NOT be overwritten by the profile.
              if (mappedFetchedHistory.length > 0 && !draftLoadedRef.current && !medicalHistoryPrefilledRef.current) {
                setSelectedMedicalHistoryMostUsed((current) => (current && current.length > 0 ? current : mappedFetchedHistory));
                setSavedMedicalHistoryMostUsed((current) => (current && current.length > 0 ? current : mappedFetchedHistory));
              }
            }
          }
        })
        .catch((err) => {
          console.warn("Failed to fetch full patient details on load:", err);
        })
        .finally(() => {
          setPrescriptionPageLoading(false);
        });
    } else if (patient !== null) {
      setPrescriptionPageLoading(false);
    }
  }, [patient?.id]);

  const closeSubSection = async (e, sectionName) => {
    if (e) e.stopPropagation();

    if (sectionName === 'medicine-list') {
      const medErrors = getMedicineSubmitValidationErrors(prescription);
      if (prescription && prescription.length > 0 && medErrors.length > 0) {
        message.error({
          content: `Please fill required fields before closing: ${medErrors[0]}`,
          key: 'med-validation-err',
          duration: 4,
        });
        return;
      }
    }

    if (sectionName === 'investigations') {
      const invErrors = getInvestigationValidationErrors(investigations);
      if (investigations && investigations.length > 0 && invErrors.length > 0) {
        message.error({
          content: `Please fill required fields before closing: ${invErrors[0]}`,
          key: 'inv-validation-err',
          duration: 4,
        });
        return;
      }
    }

    if (sectionName === 'complaints') {
      const hasSymptoms = (selectedSymptoms || []).length > 0;
      if (hasSymptoms) {
        await fetchComplaintPatternAnalysis();
      }
    }


    if (sectionName === 'medical-history') {
      const hasDataToSave = selectedMedicalHistoryMostUsed.length > 0 || selectedMedicalHistoryGroups.length > 0;

      // Save to DB only when medical history has data.
      if (hasDataToSave) {
        // Force immediate save on close (bypass debounce) so DB stays in sync.
        if (debouncedSaveRef.current) {
          clearTimeout(debouncedSaveRef.current);
          debouncedSaveRef.current = null;
        }

        try {
          await saveMedicalHistory({ force: true, silent: true });
        } catch (error) {
          message.error("Could not save Medical History. Please try again.");
        }
      }

      // Close Medical History and open Vital Signs explicitly.
      setOpenSubSections((prev) => {
        const next = new Set(prev);
        next.delete('medical-history');
        next.add('vital-signs');
        return next;
      });

      if (navigationTimeoutRef.current) clearTimeout(navigationTimeoutRef.current);
      navigationTimeoutRef.current = setTimeout(() => {
        vitalSignsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);

      return;
    }


    if (sectionName === 'vital-signs') {

      // Force immediate save on section close (bypass debounce)
      if (vitalSaveDebounceRef.current) {
        clearTimeout(vitalSaveDebounceRef.current);
        vitalSaveDebounceRef.current = null;
      }

      // Check if any vitals have data
      const hasVitalsToSave = vitalSign && (
        vitalSign.weight || vitalSign.height || vitalSign.temperature ||
        vitalSign.pulse || vitalSign.low_bp || vitalSign.high_bp ||
        vitalSign.spo2 || vitalSign.respiratory_rate || vitalSign.glucose_level ||
        vitalSign.head_circumference || vitalSign.waist || vitalSign.hip ||
        vitalSign.lmp || vitalSign.edo
      );

      if (hasVitalsToSave && patient?.id) {
        try {
          await _savePatientVitals();
          lastSavedVitalsRef.current = JSON.stringify(vitalSign);
          message.success("Vitals saved successfully");
        } catch (error) {
          message.error("Could not save vitals. Changes will be retried on next edit.");
        }
      }

      if (navigationTimeoutRef.current) clearTimeout(navigationTimeoutRef.current);
      navigationTimeoutRef.current = setTimeout(() => {
        toggleSubSection('complaints');
        complaintsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    }

    // Auto-navigate to next available accordion when closing investigations or medicines
    if (sectionName === 'investigations' || sectionName === 'medicine-list') {
      // Determine next available section based on EMR settings
      let nextSections = [];
      if (sectionName === 'investigations') {
        nextSections = [
          { id: 'followup-date', ref: followUpDateRef, setting: 'next_follow_up' },
          { id: 'medicine-list', ref: medicinesRef, setting: 'medicines' },
          { id: 'advice', ref: adviceRef, setting: 'advice' },
          { id: 'instructions', ref: instructionsRef, setting: 'instructions' },
          { id: 'diagnostic-tests', ref: diagnosticTestsRef, setting: 'diagnostics_tests' }
        ];
      } else if (sectionName === 'medicine-list') {
        nextSections = [
          { id: 'advice', ref: adviceRef, setting: 'advice' },
          { id: 'instructions', ref: instructionsRef, setting: 'instructions' },
          { id: 'diagnostic-tests', ref: diagnosticTestsRef, setting: 'diagnostics_tests' }
        ];
      }

      // Find first available section that is enabled in settings
      const nextSection = nextSections.find(s => getEmrSetting(s.setting, 'show'));

      if (nextSection && nextSection.ref.current) {
        if (navigationTimeoutRef.current) clearTimeout(navigationTimeoutRef.current);
        navigationTimeoutRef.current = setTimeout(() => {
          toggleSubSection(nextSection.id);
          nextSection.ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 100);
      }
    }

    setOpenSubSections((prev) => {
      const next = new Set(prev);
      next.delete(sectionName);
      return next;
    });
  };

  const renderAccordionToggle = (sectionName, ariaLabel) => {
    const isOpen = openSubSections.has(sectionName);
    if (isOpen) {
      return (
        <Button
          className="medical-history-close-btn"
          shape="circle"
          icon={<MinusOutlined />}
          onClick={(e) => closeSubSection(e, sectionName)}
          aria-label={ariaLabel}
        />
      );
    }

    return (
      <img
        src={AccordionTriangleArrow}
        alt="toggle"
        className={`clinic-notes-arrow-icon ${isOpen ? "open" : ""}`}
        onClick={(e) => {
          e.stopPropagation();
          toggleSubSection(sectionName);
        }}
        style={{ cursor: "pointer" }}
        aria-label={ariaLabel || "Open section"}
      />
    );
  };

  const _toggleMedicalHistoryMostUsed = (item) => {
    setSelectedMedicalHistoryMostUsed((prev) =>
      prev.includes(item) ? prev.filter((v) => v !== item) : [...prev, item]
    );
  };

  const _getItemLabel = (it) => {
    if (!it) return "";
    return (typeof it === "string" ? it : (it?.label || it?.name || it?.text || it?.medicalHistory || "")).trim();
  };

  const _getItemKey = (it) => {
    if (!it) return "";
    const l = _getItemLabel(it);
    const c = (typeof it === "object" && it !== null ? (it.category_id || it.category || "") : "").toLowerCase();

    if (c === "procedure" || c === "procedures" || /^procedure/i.test(l) || /have you undergone any procedure/i.test(l)) {
      return "__single_q__procedure";
    }
    if (c === "surgical_history" || c === "surgicalhistory" || /^surgical\s+history/i.test(l) || /have you undergone any surger/i.test(l)) {
      return "__single_q__surgical_history";
    }

    const colonMatch = l.match(/^([^:]+):/);
    if (colonMatch) {
      const prefix = colonMatch[1].trim().toLowerCase();
      const isCategoryPrefix = [
        "medical problem", "medical problems",
        "family history",
        "surgical history",
        "lifestyle", "life style",
        "risk factor", "risk factors",
        "allergies", "allergy", "allergic information",
        "procedure", "procedures",
        "other medical history", "other",
        "custom", "custom questions",
        "hospitalization"
      ].includes(prefix);
      if (!isCategoryPrefix) {
        return prefix;
      }
      const clean = cleanMedicalHistoryLabel(l).toLowerCase().trim();
      return `${prefix}:::${clean}`;
    }

    const normCat = c.replace(/[\s_-]+/g, '');
    const isMultiItemCategory = [
      "medicalproblems", "medicalproblem", "medicalhistory",
      "familyhistory", "family",
      "lifestyle", "life",
      "riskfactors", "riskfactor", "risk",
      "allergies", "allergy", "allergicinformation"
    ].includes(normCat);

    if (isMultiItemCategory) {
      const clean = cleanMedicalHistoryLabel(l).toLowerCase().trim();
      return `${c}:::${clean}`;
    }

    const parenMatch = l.match(/^([^(]+)\s*\([^)]+\)$/);
    if (parenMatch) return parenMatch[1].trim().toLowerCase();

    const qText = typeof it === "object" && it !== null ? (it.question || it.questionText) : "";
    if (qText) return qText.trim().toLowerCase();

    return l.toLowerCase();
  };

  const _deduplicateMedicalHistoryList = (prev, newItem) => {
    const list = Array.isArray(prev) ? [...prev] : [];
    if (!newItem) return list;

    const newKey = _getItemKey(newItem);
    const newRawLabel = _getItemLabel(newItem);
    const newLabel = newRawLabel.toLowerCase();
    if (!newLabel) return list;

    // Helper to get category from category_id or label prefix
    const getItemCategory = (it) => {
      if (!it) return null;
      if (typeof it === 'object' && (it.category_id || it.category)) {
        return String(it.category_id || it.category).toLowerCase().trim();
      }
      const l = _getItemLabel(it);
      const colonMatch = l.match(/^([^:]+):/);
      if (colonMatch) {
        return colonMatch[1].trim().toLowerCase();
      }
      return null;
    };

    const getItemClean = (it) => {
      const l = _getItemLabel(it);
      return cleanMedicalHistoryLabel(l).toLowerCase().trim();
    };

    const newCategory = getItemCategory(newItem);
    const newClean = getItemClean(newItem);

    const idx = list.findIndex((existing) => {
      const existingKey = _getItemKey(existing);
      const existingRawLabel = _getItemLabel(existing);
      const existingLabel = existingRawLabel.toLowerCase();
      const existingCategory = getItemCategory(existing);
      const existingClean = getItemClean(existing);

      // If both items have known, different categories → they are DISTINCT entries
      // e.g. "Medical Problem: Obesity" vs "Family History: Obesity" must both be kept
      if (newCategory && existingCategory) {
        const normCat = (c) => c.replace(/[\s_-]+/g, '');
        if (normCat(newCategory) !== normCat(existingCategory)) {
          return false;
        }
      }

      // Custom items should only be collapsed if they have the exact same label or id
      if (existingLabel.startsWith("custom:") || newLabel.startsWith("custom:") || existingCategory === "custom" || newCategory === "custom") {
        const existingId = typeof existing === "object" ? existing?.id : null;
        const newId = typeof newItem === "object" ? newItem?.id : null;
        if (existingId && newId) return existingId === newId;
        return existingLabel === newLabel;
      }

      // Exact label duplicate
      if (existingLabel === newLabel) return true;

      // Same clean name within the same tab/category -> duplicate!
      if (newClean && existingClean && newClean === existingClean) {
        return true;
      }

      // Conflicting response for the same question/topic (e.g. surgical answer update)
      if (newKey && existingKey && newKey === existingKey) return true;

      return false;
    });

    if (idx >= 0) {
      list[idx] = newItem;
      return list;
    }

    return [...list, newItem];
  };

  const _deduplicateEntireMedicalHistory = (items) => {
    if (!Array.isArray(items)) return [];
    return items.reduce((acc, item) => _deduplicateMedicalHistoryList(acc, item), []);
  };

  const _addMedicalHistorySelected = (item) => {
    setSelectedMedicalHistoryMostUsed((prev) => _deduplicateMedicalHistoryList(prev, item));
    setSavedMedicalHistoryMostUsed((prev) => _deduplicateMedicalHistoryList(prev, item));
  };

  const _editMedicalHistorySelected = (index, newValue) => {
    setSelectedMedicalHistoryMostUsed((prev) => {
      const next = [...prev];
      if (index >= 0 && index < next.length) {
        next[index] = newValue;
      }
      return next;
    });
    setSavedMedicalHistoryMostUsed((prev) => {
      const next = [...prev];
      if (index >= 0 && index < next.length) {
        next[index] = newValue;
      }
      return next;
    });
  };

  const _toggleMedicalHistoryGroup = (item) => {
    setSelectedMedicalHistoryGroups((prev) =>
      prev.includes(item) ? prev.filter((v) => v !== item) : [...prev, item]
    );
  };

  const handleMedicalHistoryGroupClick = (item) => {

    const categoryMap = {
      "Medical Problems": "medicalProblems",
      "Surgical History": "surgicalHistory",
      "Family History": "familyHistory",
      "Life style": "lifestyle",
      "Risk factor": "riskFactor",
      "Allergic Information": "allergies",
      "Procedure": "procedure",
      "Other Medical History": "other",
      "Custom questions": "custom",
      "T2DM": "custom",
      "Hypertension": "custom",
      "Drinking water": "custom",
      "Diabetes mellitus": "custom",
      "Diabetes Mellitus": "custom",
      "Stomach pain": "custom",
      "Stomach Pain": "custom",
      "Allergies": "allergies"
    };

    const category = categoryMap[item] || "custom";
    setAddQuestionInitialCategory(category);
    setAddQuestionChipLabel(item);
    setShowAddQuestionModal(true);
  };

  const handleAllergicInformationModalSave = (detail) => {
    setMedicalHistoryAllergicInformationDetail(detail);
    setSelectedMedicalHistoryGroups((prev) => {
      const newPrev = prev.includes("Allergic Information") ? prev : [...prev, "Allergic Information"];
      return newPrev.includes("Allergies") ? newPrev : [...newPrev, "Allergies"];
    });
  };

  const handleAllergicInformationModalDelete = () => {
    setMedicalHistoryAllergicInformationDetail({
      severity: null,
      notes: "",
    });
    setSelectedMedicalHistoryGroups((prev) => prev.filter((v) => v !== "Allergic Information" && v !== "Allergies"));
  };

  const handleT2dmModalSave = (detail) => {
    setMedicalHistoryT2dmDetail(detail);
    setSelectedMedicalHistoryGroups((prev) =>
      prev.includes("T2DM") ? prev : [...prev, "T2DM"]
    );
  };

  const handleT2dmModalDelete = () => {
    setMedicalHistoryT2dmDetail({
      durationSince: null,
      secondaryYesNo: null,
      notes: "",
    });
    setSelectedMedicalHistoryGroups((prev) => prev.filter((v) => v !== "T2DM"));
  };

  const handleHypertensionModalSave = (detail) => {
    setMedicalHistoryHypertensionDetail(detail);
    setSelectedMedicalHistoryGroups((prev) =>
      prev.includes("Hypertension") ? prev : [...prev, "Hypertension"]
    );
  };

  const handleHypertensionModalDelete = () => {
    setMedicalHistoryHypertensionDetail({
      familyMembers: [],
      customMembers: [],
      notes: "",
    });
    setSelectedMedicalHistoryGroups((prev) => prev.filter((v) => v !== "Hypertension"));
  };

  const handleDrinkingWaterModalSave = (detail) => {
    setMedicalHistoryDrinkingWaterDetail(detail);
    setSelectedMedicalHistoryGroups((prev) =>
      prev.includes("Drinking water") ? prev : [...prev, "Drinking water"]
    );
  };

  const handleDrinkingWaterModalDelete = () => {
    setMedicalHistoryDrinkingWaterDetail({
      since: "",
      sinceUnit: "Years",
      frequencyOption: "Days",
      frequencyValue: "",
      status: "Yes",
      quantity: "",
      notes: "",
    });
    setSelectedMedicalHistoryGroups((prev) => prev.filter((v) => v !== "Drinking water"));
  };

  const handleDiabetesMellitusModalSave = (detail) => {
    setMedicalHistoryDiabetesMellitusDetail(detail);
    setSelectedMedicalHistoryGroups((prev) =>
      prev.some((v) => v === "Diabetes mellitus" || v === "Diabetes Mellitus") ? prev : [...prev, "Diabetes mellitus"]
    );
  };

  const handleDiabetesMellitusModalDelete = () => {
    setMedicalHistoryDiabetesMellitusDetail({ location: "", state: "To rule out", notes: "", moreOptions: [] });
    setSelectedMedicalHistoryGroups((prev) => prev.filter((v) => v !== "Diabetes mellitus" && v !== "Diabetes Mellitus"));
  };

  const handleStomachPainModalSave = (detail) => {
    setMedicalHistoryStomachPainDetail(detail);
    setSelectedMedicalHistoryGroups((prev) =>
      prev.some((v) => v === "Stomach pain" || v === "Stomach Pain") ? prev : [...prev, "Stomach pain"]
    );
  };

  const handleStomachPainModalDelete = () => {
    setMedicalHistoryStomachPainDetail({ sufferingSince: "", severity: "Mild", notes: "" });
    setSelectedMedicalHistoryGroups((prev) => prev.filter((v) => v !== "Stomach pain" && v !== "Stomach Pain"));
  };

  function handleSelectTemplate(template, showInfoToast = true) {
    setTemplateSelected(true);
    setTemplateDrawer(false);
    let symptomValues = template?.symptoms_data?.map((each) => {
      return { id: each?.id, symptomes: each?.symptoms };
    });
    let diagnosisValues = template?.diagnosis_data?.map((each) => {
      return { id: each?.id, symptomes: each?.symptoms };
    });
    const symptom_severity_data = template?.symptom_severity_data ?? [];
    let observationValues = [];
    if (template?.observation_str) {
      try {
        if (Array.isArray(template.observation_str)) {
          observationValues = template.observation_str.flat().filter(Boolean);
        } else if (typeof template.observation_str === 'string') {
          observationValues = [template.observation_str];
        }
      } catch (error) {
        console.warn('Error processing observation_str:', error);
        observationValues = [];
      }
    }

    if (observationValues.length === 0 && template?.findings) {
      if (Array.isArray(template.findings)) {
        observationValues = [...template.findings];
      } else if (typeof template.findings === 'string') {
        observationValues = [template.findings];
      }
    }
    setSelectedSymptoms([...selectedSymptoms, ...symptomValues]);
    setSymptomSeverityData(symptom_severity_data);
    setFindings([...findings, ...observationValues]);
    setSelectedDiagnosis([...diagnosisValues]);
    if (template?.advice?.trim()?.length > 0) {
      setAdvice([...advice, template?.advice]);
    }
    if (template?.instruction?.trim()?.length > 0) {
      setInstruction([...instruction, template?.instruction]);
    }
    setLabTest([...template?.lab_test_data]);
    if (symptomValues?.length > 0) {
      fetchPrefilledDiagnosis({
        is_diagnosis: true,
        symptomes_fk: symptomValues?.map((e) => e?.id)?.toString(),
        branch: dataValue?.dataState?.selectedBranch,
      });
      fetchPrefilledObservation({
        is_observation: true,
        symptomes_fk: symptomValues?.map((e) => e?.id)?.toString(),
        branch: dataValue?.dataState?.selectedBranch,
      });
    }
    let medicineValues = template?.medicine_data?.map((each) => {
      const durationVal = each?.additional?.duration ?? "Days";
      return {
        id: each?.id,
        drug_name: each?.product_name,
        type: each?.drug_form,
        composition_name: each?.composition_name,
        number_of_tablets: null,
        frequency: each?.additional?.frequency_obj?.title || "",
        frequency_obj: each?.additional?.frequency_obj,
        Intake: each?.additional?.Intake_obj?.title || "",
        Intake_obj: each?.additional?.Intake_obj,
        durationNumber: each?.additional?.durationNumber,
        duration: durationVal,
        durationType: each?.additional?.durationType ?? (
          durationVal.toLowerCase().includes('week') ? 'weeks' :
            durationVal.toLowerCase().includes('month') ? 'months' : 'days'
        ),
        new_dosage: "",
        new_route: "",
        new_route_type: "",
        new_route_sub_type: "",
        new_instruction: "",
        route_of_administration: "",
        route_obj: "",
      };
    });
    const existingIds = new Set((prescription || []).map((m) => m?.id));
    const newValues = (medicineValues || []).filter((m) => !existingIds.has(m?.id));
    if (newValues.length === 0) {
      if (showInfoToast) {
        message.info('All medicines from template already added');
      }
    } else {
      setPrescription([...(prescription || []), ...newValues]);
      const nextIds = new Set([...(prescriptionIds || []), ...newValues.map((e) => e.id)]);
      setPrescriptionIds(Array.from(nextIds));
      setSelectedMedicineGroup((prev) => [...prev, template?.id]);
      message.success("Template parsed successfully!");
    }
  }

  function handleSelectMedicineTemplate(template, showInfoToast = true) {
    let medicineValues = template?.medicine_data?.map((each) => {
      const durationVal = each?.additional?.duration ?? "Days";
      return {
        id: each?.id,
        drug_name: each?.product_name,
        type: each?.drug_form,
        composition_name: each?.composition_name,
        number_of_tablets: null,
        frequency: each?.additional?.frequency_obj?.title || "",
        frequency_obj: each?.additional?.frequency_obj,
        Intake: each?.additional?.Intake_obj?.title || "",
        Intake_obj: each?.additional?.Intake_obj,
        durationNumber: each?.additional?.durationNumber,
        duration: durationVal,
        durationType: each?.additional?.durationType ?? (
          durationVal.toLowerCase().includes('week') ? 'weeks' :
            durationVal.toLowerCase().includes('month') ? 'months' : 'days'
        ),
        new_dosage: "",
        new_route: "",
        new_route_type: "",
        new_route_sub_type: "",
        new_instruction: "",
        route_of_administration: "",
        route_obj: "",
      };
    });
    const existingIds = new Set((prescription || []).map((m) => m?.id));
    const newValues = (medicineValues || []).filter((m) => !existingIds.has(m?.id));
    if (newValues.length === 0) {
      if (showInfoToast) {
        message.info('All medicines from template already added');
      }
    } else {
      setPrescription([...(prescription || []), ...newValues]);
      const nextIds = new Set([...(prescriptionIds || []), ...newValues.map((e) => e.id)]);
      setPrescriptionIds(Array.from(nextIds));
      setSelectedMedicineGroup((prev) => [...prev, template?.id]);
      message.success("Template parsed successfully!");
    }
  }

  const allMedicinesCacheRef = useRef(new Map());
  const currentSearchQueryRef = useRef('');
  const searchContextRef = useRef({});
  searchContextRef.current = {
    doctorId:
      dataValue?.dataState?.selectedDoctor ||
      localStorage.getItem("selectedDoctor") ||
      localStorage.getItem("doctorId") ||
      "",
    patient,
    crossRecommendations,
    symptoms,
    selectedDiagnosis,
    prescription,
  };

  // Load ML medicine suggestions on focus (when search bar is empty)
  const loadMedicineOnFocus = useCallback(() => {
    if (value?.length > 0) return;
    const { crossRecommendations: recs, prescription: currentRx } = searchContextRef.current;
    const medRecs = recs?.['medicines']?.recommended || [];
    if (medRecs.length === 0) return;
    const existingNames = new Set((currentRx || []).map(m => (m?.drug_name || m?.product_name || '').toLowerCase()));
    const opts = medRecs
      .filter(r => (r.label || '') && !existingNames.has((r.label || '').toLowerCase()))
      .sort((a, b) => {
        const confA = Number(a.confidence ?? a.confidence_score ?? a.relevance_score ?? a.score ?? 0);
        const confB = Number(b.confidence ?? b.confidence_score ?? b.relevance_score ?? b.score ?? 0);
        return confB - confA;
      })
      .slice(0, 15)
      .map(r => {
        const pName = r.label || '';
        const finalConf = r.confidence;
        const scoreVal = (finalConf !== undefined && finalConf !== null && !isNaN(finalConf))
          ? Math.round(finalConf > 1 ? finalConf : finalConf * 100)
          : 0;

        const isSelected = (currentRx || []).some(
          (med) => (med?.drug_name || med?.name || med?.product_name || '').toLowerCase() === pName.toLowerCase()
        );

        const labelNode = (
          <div
            className={isSelected ? "is-selected-option" : ""}
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              width: '100%',
              backgroundColor: isSelected ? '#F0F9FF' : undefined,
              color: isSelected ? '#0369A1' : undefined,
              fontWeight: isSelected ? 600 : 400,
              borderRadius: isSelected ? 4 : undefined,
              padding: isSelected ? '2px 6px' : undefined,
              border: isSelected ? '1px solid #BAE6FD' : '1px solid transparent',
            }}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: 6, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {isSelected && (
                <CheckCircleFilled style={{ color: '#0284C7', fontSize: 13, flexShrink: 0 }} />
              )}
              <HighlightedText text={pName} highlight={value || ''} />
              {isSelected && (
                <span style={{ marginLeft: 6, fontSize: 10, padding: '1px 4px', background: '#E0E7FF', color: '#4338CA', borderRadius: 4, fontWeight: 600 }}>
                  Added
                </span>
              )}
            </span>
            <Tag
              color="green"
              style={{
                margin: 0,
                fontSize: '11px',
                padding: '0 4px',
                fontWeight: 500,
                color: '#237804',
                background: '#F6FFED',
                border: '1px solid #B7EB8F',
                flexShrink: 0,
                marginLeft: 8,
              }}
            >
              {scoreVal}% confidence
            </Tag>
          </div>
        );
        const optObj = { value: pName, label: labelNode, data: { product_name: pName, confidence: finalConf }, confidence: finalConf };
        if (pName) {
          allMedicinesCacheRef.current.set(pName.toLowerCase(), optObj);
        }
        return optObj;
      });
    setOptions(opts);
  }, [value]);

  const handleSearch = useCallback(async (searchText) => {
    const cleanSearch = (searchText || '').trim();

    if (!cleanSearch || cleanSearch.length < 2) {
      loadMedicineOnFocus();
      return;
    }

    currentSearchQueryRef.current = cleanSearch;
    setMedicineSearchDisplayCount(25);
    const { doctorId, patient, crossRecommendations } = searchContextRef.current;

    try {
      const applyResultsToOptions = (rawList) => {
        // If user changed the search query in the meantime, ignore stale results
        if (currentSearchQueryRef.current !== cleanSearch) return;

        const medRecs = crossRecommendations?.['medicines']?.recommended || [];
        const medConfMap = {};
        medRecs.forEach(r => { medConfMap[(r.label || '').toLowerCase()] = r.confidence; });

        // STRICT filtering: only medicines matching search query
        const searchTerms = cleanSearch.toLowerCase().split(/\s+/).filter(Boolean);
        const matchesSearch = (text) => {
          const lower = String(text || '').toLowerCase();
          return searchTerms.every(term => lower.includes(term));
        };

        const combinedList = [];
        const seenKeys = new Set();

        const getCanonMedKey = (name) => {
          return String(name || '')
            .toLowerCase()
            .replace(/\b(tab|tabs|tablet|tablets|cap|caps|capsule|capsules|syp|syrup|inj|injection|drops|drop|cream|gel|susp|suspension|oint|ointment|solution|soln|infusion|spray)\b/gi, '')
            .replace(/[^a-z0-9]/g, '')
            .trim();
        };

        // Add matching API results - all results returned from the backend search query are preserved, deduplicated by medicine name
        (rawList || []).forEach(r => {
          const pName = r?.product_name || r?.label || r?.drug_name || r?.name || r?.medicine_name || r?.brand_name || '';
          if (!pName || !matchesSearch(pName)) return;
          const canonKey = getCanonMedKey(pName) || pName.toLowerCase().trim();
          if (!seenKeys.has(canonKey)) {
            seenKeys.add(canonKey);
            combinedList.push({
              ...r,
              product_name: pName,
              drug_name: pName,
              drug_form: r?.drug_form || r?.dosage_form || r?.type,
            });
          }
        });

        // Add matching cross-recommendations
        medRecs.forEach(rec => {
          const rName = rec?.label || '';
          if (!rName || !matchesSearch(rName)) return;
          const canonKey = getCanonMedKey(rName) || rName.toLowerCase().trim();
          if (!seenKeys.has(canonKey)) {
            seenKeys.add(canonKey);
            combinedList.push({ ...rec, product_name: rec.label, confidence: rec.confidence });
          }
        });

        const mappedOptions = combinedList.map((each) => {
          const pName = each?.drug_name || each?.product_name || each?.label || each?.brand_name || "";
          const normName = pName.toLowerCase().replace(/[^a-z0-9]/g, ' ').replace(/\s+/g, ' ').trim();
          const pLower = pName.toLowerCase();

          // 1. Cross recommendations match
          let scoreVal = null;
          if (medConfMap[pLower] !== undefined && medConfMap[pLower] !== null) {
            const c = medConfMap[pLower];
            scoreVal = Math.round(c > 1 ? c : c * 100);
          } else if (medConfMap[normName] !== undefined && medConfMap[normName] !== null) {
            const c = medConfMap[normName];
            scoreVal = Math.round(c > 1 ? c : c * 100);
          }

          // 2. Explicit backend confidence score
          if (scoreVal === null) {
            const rawConf = each.confidence ?? each.confidence_score ?? each.relevance_score ?? each.score;
            if (rawConf !== undefined && rawConf !== null && !isNaN(rawConf) && Number(rawConf) > 0) {
              const num = Number(rawConf);
              scoreVal = Math.round(num > 1 ? num : num * 100);
            }
          }

          // 3. Dynamic match-based confidence calculation (ensures all medicines have a valid confidence score and never 0%)
          if (scoreVal === null || scoreVal === 0) {
            const searchLower = cleanSearch.toLowerCase().trim();
            let base = 85;
            if (pLower === searchLower) {
              base = 98;
            } else if (pLower.startsWith(searchLower)) {
              base = 95;
            } else if (pLower.split(/\s+/).some(w => w.startsWith(searchLower))) {
              base = 92;
            } else if (pLower.includes(searchLower)) {
              base = 88;
            }

            const usage = Number(each.usage_count ?? each.doctor_usage_count ?? 0);
            if (usage > 10) base += 3;
            else if (usage > 0) base += 2;
            if (each.is_popular) base += 2;

            scoreVal = Math.min(Math.max(base, 75), 99);
          }

          const finalConf = scoreVal / 100;
          const isPopular = Boolean(each.is_popular);
          const usageCount = each.usage_count ?? each.doctor_usage_count;

          const isSelected = (prescription || []).some(
            (med) => (med?.drug_name || med?.name || med?.product_name || '').toLowerCase() === pLower
          );

          const labelNode = (
            <div
              className={isSelected ? "is-selected-option" : ""}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                width: '100%',
                backgroundColor: isSelected ? '#F0F9FF' : undefined,
                color: isSelected ? '#0369A1' : undefined,
                fontWeight: isSelected ? 600 : 400,
                borderRadius: isSelected ? 4 : undefined,
                padding: isSelected ? '2px 6px' : undefined,
                border: isSelected ? '1px solid #BAE6FD' : '1px solid transparent',
              }}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: 6, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {isSelected && (
                  <CheckCircleFilled style={{ color: '#0284C7', fontSize: 13, flexShrink: 0 }} />
                )}
                <HighlightedText text={pName} highlight={cleanSearch} />
                {isPopular && (
                  <span style={{ marginLeft: 6, fontSize: 10, padding: '1px 4px', background: '#E0F2FE', color: '#0369A1', borderRadius: 4, fontWeight: 500 }}>
                    {usageCount ? `Prescribed ${usageCount}x` : 'Popular'}
                  </span>
                )}
                {isSelected && (
                  <span style={{ marginLeft: 6, fontSize: 10, padding: '1px 4px', background: '#E0E7FF', color: '#4338CA', borderRadius: 4, fontWeight: 600 }}>
                    Added
                  </span>
                )}
              </span>
              <Tag
                color="green"
                style={{
                  margin: 0,
                  fontSize: '11px',
                  padding: '0 4px',
                  fontWeight: 500,
                  color: '#237804',
                  background: '#F6FFED',
                  border: '1px solid #B7EB8F',
                  flexShrink: 0,
                  marginLeft: 8,
                }}
              >
                {scoreVal}% confidence
              </Tag>
            </div>
          );

          const optObj = {
            value: pName,
            label: labelNode,
            data: { ...each, product_name: pName, confidence: finalConf },
            confidence: finalConf
          };

          if (pName) {
            allMedicinesCacheRef.current.set(pName.toLowerCase(), optObj);
          }

          return optObj;
        });

        const ranked = rankSearchOptions(mappedOptions, cleanSearch, []);
        if (currentSearchQueryRef.current === cleanSearch) {
          setOptions(ranked);
        }
      };

      const patientId = patient?.id;
      const appointmentId = patient?.appointment_id || patient?.appointment;

      const apiResults = await searchMedicinesApi(doctorId, cleanSearch, {
        patient_id: patientId,
        appointment_id: appointmentId,
        limit: 50,
        onPartialResults: (results) => {
          if (currentSearchQueryRef.current === cleanSearch && Array.isArray(results)) {
            applyResultsToOptions(results);
          }
        },
      });
      if (currentSearchQueryRef.current === cleanSearch) {
        applyResultsToOptions(Array.isArray(apiResults) ? apiResults : []);
      }
    } catch (err) {
      console.warn('[Medicine Search] Error:', err);
      if (currentSearchQueryRef.current === cleanSearch) {
        setOptions([]);
      }
    }
  }, [loadMedicineOnFocus]);

  const fetchNoteSuggestions = useCallback(async (query = "") => {
    const docId = dataValue?.dataState?.selectedDoctor;
    if (!docId) return;
    try {
      setNoteSuggestionsLoading(true);
      const results = await searchMedicineNotesApi(docId, query || "take", 10);
      setNoteSuggestions(results || []);
    } catch (e) {
      console.warn('fetchNoteSuggestions failed:', e);
    } finally {
      setNoteSuggestionsLoading(false);
    }
  }, [dataValue?.dataState?.selectedDoctor]);

  useEffect(() => {
    if (medicinalNote.show) {
      const timer = setTimeout(() => {
        fetchNoteSuggestions(medicinalNote.note || "");
      }, 200);
      return () => clearTimeout(timer);
    }
  }, [medicinalNote.show, medicinalNote.note, fetchNoteSuggestions]);

  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      if (value && value.trim().length >= 2) {
        handleSearch(value);
      } else {
        loadMedicineOnFocus();
      }
    }, 250);

    return () => clearTimeout(debounceTimer);
  }, [value, handleSearch, loadMedicineOnFocus]);

  useEffect(() => {

    if (options && options.length > 0 && value && value.length > 0) {
      const firstMatch = options.find(option =>
        normalizeLower(option.value).startsWith(normalizeLower(value))
      );
      setFirstSuggestion(firstMatch || options[0]);
    } else {
      setFirstSuggestion(null);
    }
  }, [options, value]);

  function fetchMostUsedSymptom(params = {}) {
    axios
      .get(`apiV1/symptomes-catlog/`, {
        params: { ...params },
      })
      .then((res) => {
        const options = res?.data
          ?.filter((e) => !e.is_diagnosis && !e.is_observation)
          ?.sort((a, b) => normalizeLower(a.symptomes).localeCompare(normalizeLower(b.symptomes)))
          ?.map((each) => {
            return {
              value: each?.symptomes,
              data: each,
            };
          });
        setMostUsedSymptoms(options);
      })
      .catch((err) => console.error('[Symptoms] Error fetching most used:', err));
  }

  function fetchMostUsedLabTests(params = {}) {
    axios
      .get(`apiV1/lab-test-catlog/`, {
        params: { ...params },
      })
      .then((res) => {
        const options = res?.data?.map((each) => {
          return {
            value: each?.name,
            data: each,
          };
        });
        setMostUsedLabTests(options);
      })
      .catch((err) => console.error('[Lab Tests] Error fetching most used:', err));
  }

  const isDrugDuplicate = useCallback((newDrug, existingDrugs) => {
    return (existingDrugs || []).some(drug => {
      if (!drug || !newDrug) return false;
      const sameName = (drug.drug_name || drug.product_name || '').toLowerCase() === (newDrug.drug_name || newDrug.product_name || '').toLowerCase();
      const sameType = (drug.type || '').toLowerCase() === (newDrug.type || '').toLowerCase();
      const sameComposition = (drug.composition_name || '').toLowerCase() === (newDrug.composition_name || '').toLowerCase();
      return sameName && sameType && sameComposition;
    });
  }, []);

  const onMedicineSelect = useCallback((selectedValue, selectedDrug) => {
    setMedicineSerchValue("");
    setValue("");
    const selId = selectedDrug?.data?.id || `drug-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    const defaultDosage = selectedDrug?.data?.default_dosage;
    const frequencyTitle = defaultDosage?.frequency || selectedDrug?.data?.additional?.frequency_obj?.title || "";

    let cleanDrugName = selectedDrug?.data?.drug_name || selectedValue;
    const drugForm = selectedDrug?.data?.drug_form;
    if (drugForm && typeof cleanDrugName === 'string') {
      // Remove the drug form from the end of the name, handling optional spaces
      const regex = new RegExp(`\\s*${drugForm}$`, 'i');
      cleanDrugName = cleanDrugName.replace(regex, '').trim();
    }

    const durationVal = defaultDosage?.duration_type || selectedDrug?.data?.additional?.duration || "";
    const durationNumberVal = defaultDosage?.duration || selectedDrug?.data?.additional?.durationNumber || "";
    const intakeVal = defaultDosage?.instruction || selectedDrug?.data?.additional?.Intake_obj?.title || "";

    const newDrug = {
      id: selId,
      drug_name: cleanDrugName,
      type: mapPredictedType(drugForm, medicineTypeOptions),
      composition_name: selectedDrug?.data?.composition_name,
      brand_name: selectedDrug?.data?.brand_name,
      strength: selectedDrug?.data?.strength,
      strength_unit: selectedDrug?.data?.strength_unit,
      confidence: selectedDrug?.data?.confidence ?? selectedDrug?.confidence,
      number_of_tablets: defaultDosage?.dosage != null ? defaultDosage.dosage : null,
      frequency: frequencyTitle,
      frequency_obj: selectedDrug?.data?.additional?.frequency_obj,
      Intake: intakeVal,
      Intake_obj: selectedDrug?.data?.additional?.Intake_obj,
      durationNumber: durationNumberVal,
      duration: durationVal,
      durationType: selectedDrug?.data?.additional?.durationType ?? (
        durationVal ? (durationVal.toLowerCase().includes('week') ? 'weeks' :
          durationVal.toLowerCase().includes('month') ? 'months' : 'days') : ""
      ),
      new_dosage: "",
      new_route: "",
      new_route_type: "",
      new_route_sub_type: "",
      new_instruction: "",
      route_of_administration: defaultDosage?.route || "",
      route_obj: "",
      _autoFilled: false,
      _userCleared: {},
      _userModified: {},
    };

    if (isDrugDuplicate(newDrug, prescription)) {
      message.info("This drug with the same details is already added.");
      setValue("");
      setOptions([]);
      return;
    }

    const existsById = (prescription || []).some(m => m?.id === selId);
    if (existsById) {
      message.info('Medicine already added');
      setValue("");
      setOptions([]);
      return;
    }

    setPrescription(prev => [...(prev || []).filter(Boolean), newDrug]);
    const nextIds = new Set([...prescriptionIds, selId]);
    setPrescriptionIds(Array.from(nextIds));
    setValue("");
    setOptions([]);

    setOpenSubSections(prev => new Set([...prev, 'investigations']));
    triggerCascadingPredictionRef.current?.('medicines');

    // API 5: Non-blocking ML Dosage Prediction
    if (patient?.id) {
      fetchEMRDosagePrediction({
        patientId: patient.id,
        productName: cleanDrugName,
        composition: selectedDrug?.data?.composition_name,
        appointmentId: patient.appointment_id || null,
      }).then(prediction => {
        if (prediction) {
          setPrescription(currentPrescriptions => currentPrescriptions.map(m => {
            if (m.id === selId) {
              return {
                ...m,
                frequency: (m._userCleared?.frequency || m._userModified?.frequency) ? m.frequency : (prediction.dosage || m.frequency),
                Intake: (m._userCleared?.Intake || m._userModified?.Intake) ? m.Intake : (prediction.instruction ? prediction.instruction.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ') : m.Intake),
                durationNumber: (m._userCleared?.durationNumber || m._userModified?.durationNumber) ? m.durationNumber : (prediction.duration || m.durationNumber),
                durationType: (m._userCleared?.durationType || m._userModified?.durationType) ? m.durationType : (prediction.duration_type || m.durationType),
                duration: (m._userCleared?.durationNumber || m._userCleared?.durationType || m._userModified?.durationNumber || m._userModified?.durationType)
                  ? m.duration
                  : ((prediction.duration && prediction.duration_type) ? `${prediction.duration} ${prediction.duration_type}` : m.duration),
                ml_note: prediction.note || ""
              };
            }
            return m;
          }));
        }
      });
    }

  }, [isDrugDuplicate, prescription, prescriptionIds, patient?.id, patient?.appointment_id]);

  const addDrugHandler = useCallback(async (values) => {
    const { selectedBranch } = dataValue?.dataState;
    const formData = new FormData();
    Object.keys(values)?.forEach((key) => {
      if (values[key] === undefined) {
        values[key] = null;
      } else {
        if (key === "product_name" || key === "drug_form")
          formData.append(key, values[key].toUpperCase());
        else
          formData.append(key, values[key]);
      }
    });

    formData.append("branch", selectedBranch);
    formData.append("doctor", selectedDoctor);
    formData.append("status", true);

    try {
      const res = await axios.post("/apiV1/branch-medicine-catlog/", formData);

      const durationVal = res?.data?.additional?.duration ?? "Days";
      const newDrug = {
        id: res?.data?.id,
        drug_name: res?.data?.product_name,
        type: res?.data?.drug_form,
        composition_name: res?.data?.composition_name,
        number_of_tablets: null,
        frequency: res?.data?.additional?.frequency_obj?.title || "",
        frequency_obj: res?.data?.additional?.frequency_obj,
        Intake: res?.data?.additional?.Intake_obj?.title || "",
        Intake_obj: res?.data?.additional?.Intake_obj,
        durationNumber: res?.data?.additional?.durationNumber,
        duration: durationVal,
        durationType: res?.data?.additional?.durationType ?? (
          durationVal.toLowerCase().includes('week') ? 'weeks' :
            durationVal.toLowerCase().includes('month') ? 'months' : 'days'
        ),
        new_dosage: "",
        new_route: "",
        new_route_type: "",
        new_route_sub_type: "",
        new_instruction: "",
        route_of_administration: "",
        route_obj: "",
      };

      if (isDrugDuplicate(newDrug, prescription)) {
        message.info("This drug with the same details is already added.");
        onAddNewDrugDrawerClose();
        return;
      }

      setPrescription([...prescription, newDrug]);
      const nextIds = new Set([...prescriptionIds, res?.data?.id]);
      setPrescriptionIds(Array.from(nextIds));

      message.success("Drug added successfully!");
      onAddNewDrugDrawerClose();

      // API 5: Non-blocking ML Dosage Prediction
      if (patient?.id) {
        fetchEMRDosagePrediction({
          patientId: patient.id,
          productName: res?.data?.product_name,
          composition: res?.data?.composition_name,
          appointmentId: patient.appointment_id || null,
        }).then(prediction => {
          if (prediction) {
            setPrescription(currentPrescriptions => currentPrescriptions.map(m => {
              if (m.id === res?.data?.id) {
                return {
                  ...m,
                  frequency: m._userCleared?.frequency ? m.frequency : (prediction.dosage || m.frequency),
                  Intake: m._userCleared?.Intake ? m.Intake : (prediction.instruction ? prediction.instruction.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ') : m.Intake),
                  durationNumber: m._userCleared?.durationNumber ? m.durationNumber : (prediction.duration || m.durationNumber),
                  durationType: m._userCleared?.durationType ? m.durationType : (prediction.duration_type || m.durationType),
                  duration: (m._userCleared?.durationNumber || m._userCleared?.durationType)
                    ? m.duration
                    : ((prediction.duration && prediction.duration_type) ? `${prediction.duration} ${prediction.duration_type}` : m.duration),
                  ml_note: prediction.note || ""
                };
              }
              return m;
            }));
          }
        });
      }

    } catch (error) {
      message.error(error?.response?.data?.message ?? "Something went wrong!");
    }
  }, [dataValue?.dataState, selectedDoctor, isDrugDuplicate, prescription, prescriptionIds, patient?.id, patient?.appointment_id]);
  const handleMedicineDragStart = useCallback((fromIndex) => {
    medicineDragFromRef.current = fromIndex;
  }, []);

  const handleMedicineDragOver = useCallback((toIndex) => {
    setMedicineDragOver(toIndex);
  }, []);

  const handleMedicineDrop = useCallback((toIndex) => {
    const fromIndex = medicineDragFromRef.current;
    if (fromIndex === null || fromIndex === toIndex) {
      setMedicineDragOver(null);
      medicineDragFromRef.current = null;
      return;
    }
    const reordered = [...prescription];
    const [moved] = reordered.splice(fromIndex, 1);
    reordered.splice(toIndex, 0, moved);
    setPrescription(reordered);

    const reorderedIds = [...prescriptionIds];
    const [movedId] = reorderedIds.splice(fromIndex, 1);
    reorderedIds.splice(toIndex, 0, movedId);
    setPrescriptionIds(reorderedIds);

    medicineDragFromRef.current = null;
    setMedicineDragOver(null);
  }, [prescription, prescriptionIds, setPrescription]);

  const handleRemovePrescrip = useCallback((index) => {
    setPrescription(prev => {
      const updated = prev.filter((_, i) => i !== index);
      if (draftStorageKey) {
        try {
          const raw = localStorage.getItem(draftStorageKey);
          if (raw) {
            const parsed = JSON.parse(raw);
            // Update ALL medicine-related keys so every hydration path sees the deletion
            parsed.prescription = updated;
            parsed.medicines = updated;
            parsed.medicine = updated.map(m => m?.id).filter(Boolean);
            parsed.medicine_json = { details: updated, notes: parsed.medicine_json?.notes || parsed.medicinalNote || '' };
            parsed.medicine_details = updated;
            parsed.medicine_data = updated;
            localStorage.setItem(draftStorageKey, JSON.stringify(parsed));
          }
        } catch (e) {
          console.warn('Failed to sync deletion to local draft:', e);
        }
      }
      return updated;
    });
    setPrescriptionIds(prev => prev.filter((_, i) => i !== index));
    message.success({ content: 'Medicine removed', key: 'med-delete' });
    if (typeof saveDraft === 'function') {
      setTimeout(() => {
        saveDraft({ force: true, silent: true });
      }, 50);
    }
  }, [setPrescription, setPrescriptionIds, draftStorageKey, saveDraft]);

  useEffect(() => {
    if (isMedicineOpen && !loadedOnceRef.current['medicine-catalog']) {
      loadedOnceRef.current['medicine-catalog'] = true;
      handleSearch();
    }
  }, [isMedicineOpen, handleSearch]);

  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      if (symptomFieldValue?.length >= 1) {
        // User started typing over the auto-filled synonym text — exit synonym mode
        if (isSynonymMode) {
          setIsSynonymMode(false);
          setSynonymsLoading(false);
        }
        handleSymptomSearch(symptomFieldValue);
      } else if (symptomFieldValue === '') {
        // Cleared — exit synonym mode and clear dropdown
        setIsSynonymMode(false);
        setSymptomOptions([]);
      }
    }, 700);

    return () => clearTimeout(debounceTimer);
  }, [symptomFieldValue]);

  // Auto-fetch synonyms when entering synonym mode (chip selected → auto-fill)
  // This makes the dropdown open automatically without the user having to re-focus
  const synonymQueryRef = useRef('');
  useEffect(() => {
    if (!isSynonymMode || !symptomFieldValue || !selectedDoctor) return;

    synonymQueryRef.current = symptomFieldValue;
    setSynonymsLoading(true);
    setSymptomOptions([]); // Clear stale results immediately

    fetchComplaintIntelligentSearchApi(selectedDoctor, {
      query: symptomFieldValue,
      current_complaints: (selectedSymptoms || [])
        .map(s => s?.symptomes || s?.label || s?.name || '')
        .filter(Boolean),
      limit: 10,
    })
      .then(response => {
        // Ignore stale responses if the query changed
        if (synonymQueryRef.current !== symptomFieldValue) return;
        const results = Array.isArray(response?.data?.results)
          ? response.data.results
          : Array.isArray(response?.results)
            ? response.results
            : [];
        const opts = results
          .map(item => ({
            value: item.label || item.name || '',
            label: item.label || item.name || '',
            data: item,
            isSynonym: true,
          }))
          .filter(o => o.label && o.label.toLowerCase() !== symptomFieldValue.toLowerCase());
        setSymptomOptions(opts);
      })
      .catch(() => {
        setSymptomOptions([]);
      })
      .finally(() => {
        setSynonymsLoading(false);
      });
  }, [isSynonymMode]); // eslint-disable-line react-hooks/exhaustive-deps

  // Diagnosis search - trigger on 0+ chars with 100ms debounce
  useEffect(() => {
    if (diagnosisField === undefined) return; // Don't fire on mount
    const debounceTimer = setTimeout(() => {
      if (diagnosisField?.length >= 1) {
        // User started typing over the auto-filled synonym text — exit synonym mode
        if (isDiagnosisSynonymMode) {
          setIsDiagnosisSynonymMode(false);
          setDiagnosisSynonymsLoading(false);
        }
        handleDiagnosisSearch({
          search: diagnosisField,
          branch: dataValue?.dataState?.selectedBranch,
          is_diagnosis: true,
        });
      } else if (diagnosisField === '') {
        // Cleared — exit synonym mode and clear dropdown
        setIsDiagnosisSynonymMode(false);
        setDiagnosisOptions([]);
      }
    }, 700);

    return () => clearTimeout(debounceTimer);
  }, [diagnosisField]); // eslint-disable-line react-hooks/exhaustive-deps

  // Auto-fetch synonyms when entering diagnosis synonym mode (chip selected → auto-fill)
  const diagnosisSynonymQueryRef = useRef('');
  useEffect(() => {
    if (!isDiagnosisSynonymMode || !diagnosisField || !selectedDoctor) return;

    diagnosisSynonymQueryRef.current = diagnosisField;
    setDiagnosisSynonymsLoading(true);
    setDiagnosisOptions([]); // Clear stale results immediately

    fetchDiagnosisIntelligentSearchApi(selectedDoctor, {
      query: diagnosisField,
      context: {
        findings: findings.map((item) => typeof item === 'string' ? item : (item?.finding || item?.label || item?.name || item?.value || '')).filter(Boolean),
        complaints: selectedSymptoms.map((item) => item?.symptomes || item?.label || item?.name || '').filter(Boolean),
        medical_history: (selectedMedicalHistoryMostUsed || []).map((item) => typeof item === 'string' ? item : (item?.label || item?.name || '')).filter(Boolean),
        patient_age: patient?.age || (patient?.dob ? calculateAge(patient.dob) : null),
        patient_gender: patient?.gender || null,
        specialty: selectedDoctorDetails?.specialty || selectedDoctorDetails?.department || null,
      },
      limit: 10,
      include_evidence: true,
    })
      .then(response => {
        if (diagnosisSynonymQueryRef.current !== diagnosisField) return;
        const results = response?.data?.results || [];
        const opts = results
          .map(item => ({
            value: item.label || item.name || '',
            label: item.label || item.name || '',
            data: item,
            isSynonym: true,
          }))
          .filter(o => o.label && o.label.toLowerCase() !== diagnosisField.toLowerCase());
        setDiagnosisOptions(opts);
      })
      .catch(() => {
        setDiagnosisOptions([]);
      })
      .finally(() => {
        setDiagnosisSynonymsLoading(false);
      });
  }, [isDiagnosisSynonymMode]); // eslint-disable-line react-hooks/exhaustive-deps

  // Findings search - trigger on 0+ chars with 100ms debounce
  useEffect(() => {
    if (findingsSearchField === undefined) return; // Don't fire on mount
    const debounceTimer = setTimeout(() => {
      if (findingsSearchField?.length >= 1) {
        // User started typing over the auto-filled synonym text — exit synonym mode
        if (isFindingsSynonymMode) {
          setIsFindingsSynonymMode(false);
          setFindingsSynonymsLoading(false);
        }
        handleFindingsSearch(findingsSearchField);
      } else if (findingsSearchField === '') {
        // Cleared — exit synonym mode and clear dropdown
        setIsFindingsSynonymMode(false);
        setFindingsSearchOptions([]);
      }
    }, 700);

    return () => clearTimeout(debounceTimer);
  }, [findingsSearchField]); // eslint-disable-line react-hooks/exhaustive-deps

  // Auto-fetch synonyms when entering findings synonym mode (chip selected → auto-fill)
  const findingsSynonymQueryRef = useRef('');
  useEffect(() => {
    if (!isFindingsSynonymMode || !findingsSearchField || !selectedDoctor) return;

    findingsSynonymQueryRef.current = findingsSearchField;
    setFindingsSynonymsLoading(true);
    setFindingsSearchOptions([]); // Clear stale results immediately

    fetchFindingsIntelligentSearchApi(selectedDoctor, {
      query: findingsSearchField,
      context: {
        complaints: (selectedSymptoms || []).map((item) => item?.symptomes || item?.label || item?.name || '').filter(Boolean),
        medical_history: (selectedMedicalHistoryMostUsed || []).map((item) => typeof item === 'string' ? item : (item?.label || item?.name || item?.medicalHistory || '')).filter(Boolean),
        examination_system: null,
        patient_age: patient?.age || (patient?.dob ? calculateAge(patient.dob) : null),
      },
      limit: 10,
    })
      .then(response => {
        if (findingsSynonymQueryRef.current !== findingsSearchField) return;
        const results = response?.data?.results || [];
        const opts = results
          .map(item => ({
            value: item.label || item.name || '',
            label: item.label || item.name || '',
            data: item,
            isSynonym: true,
          }))
          .filter(o => o.label && o.label.toLowerCase() !== findingsSearchField.toLowerCase());
        setFindingsSearchOptions(opts);
      })
      .catch(() => {
        setFindingsSearchOptions([]);
      })
      .finally(() => {
        setFindingsSynonymsLoading(false);
      });
  }, [isFindingsSynonymMode]); // eslint-disable-line react-hooks/exhaustive-deps

  // Dedicated findings search - limit 10, alphabetical, single text search
  const handleFindingsSearch = useCallback(async (searchText = "") => {
    if (!searchText || searchText.length < 1) {
      setFindingsSearchOptions([]);
      return;
    }

    setFindingsSearchLoading(true);
    try {
      const response = await fetchFindingsIntelligentSearchApi(selectedDoctor, {
        query: searchText,
        context: {
          complaints: (selectedSymptoms || []).map((item) => item?.symptomes || item?.label || item?.name || '').filter(Boolean),
          medical_history: (selectedMedicalHistoryMostUsed || []).map((item) => typeof item === 'string' ? item : (item?.label || item?.name || item?.medicalHistory || '')).filter(Boolean),
          examination_system: null,
          patient_age: patient?.age || (patient?.dob ? calculateAge(patient.dob) : null),
        },
        limit: 15,
      });

      const results = response?.data?.data?.results || response?.data?.results || [];
      console.log('Findings search response:', JSON.stringify(response?.data));

      const options = results.map((each) => {
        const lbl = each?.label || each?.name || each?.value || '';
        const conf = getCanonicalConfidence('findings', lbl, each.confidence ?? each.relevance_score ?? each.score);
        return {
          value: lbl,
          label: lbl,
          data: { ...each, confidence: conf },
          confidence: conf
        };
      }).filter((each) => each.value);

      if (options.length === 0) {
        throw new Error('Empty intelligent search results');
      }

      setFindingsSearchOptions(rankSearchOptions(options, searchText, findingsDefaultsRef.current));
    } catch (err) {
      console.warn('[Findings Search] Intelligent search failed or empty, falling back:', err);
      try {
        const response = await searchFindingsApi(selectedDoctor, searchText);

        if (response.success && response.data) {
          const options = response.data.findings?.map(each => ({
            value: each.label,
            label: each.label,
            data: { ...each, confidence: each.confidence ?? each.relevance_score ?? each.score },
            confidence: each.confidence ?? each.relevance_score ?? each.score
          })) || [];

          setFindingsSearchOptions(rankSearchOptions(options, searchText, findingsDefaultsRef.current));
        } else {
          setFindingsSearchOptions([]);
        }
      } catch (fallbackErr) {
        console.error('[Findings Search] Fallback error:', fallbackErr);
        // Add the same third fallback as Complaints and Diagnosis
        try {
          const res = await axios.get(`/apiV1/symptomes/?search=${searchText}&limit=20&doctor=${selectedDoctor}`);
          const apiFindings = (res?.data?.results || res?.data || [])
            .map((each) => ({
              value: each?.symptomes || each?.label || each?.name || each?.value || '',
              label: each?.symptomes || each?.label || each?.name || each?.value || '',
              data: { ...each, confidence: each.confidence ?? each.relevance_score ?? each.score },
              confidence: each.confidence ?? each.relevance_score ?? each.score
            }))
            .filter((each) => each.value);

          setFindingsSearchOptions(rankSearchOptions(apiFindings, searchText, findingsDefaultsRef.current));
        } catch (err2) {
          console.error("Failed to fetch findings via symptomes fallback", err2);
          setFindingsSearchOptions([]);
        }
      }
    } finally {
      setFindingsSearchLoading(false);
    }
  }, [buildFindingsContextPayload, patient, selectedDoctor, selectedMedicalHistoryMostUsed, selectedSymptoms]);

  const saveNewFinding = useCallback(async (inputValue) => {
    const findingText = (typeof inputValue === 'string' ? inputValue : findingsSearchField).trim();
    if (!findingText) return;

    const isDuplicate = findings.some(
      existingFinding => normalizeLower(existingFinding).trim() === normalizeLower(findingText).trim()
    );

    if (isDuplicate) {
      message.warning("This finding already exists in the list");
      return;
    }

    try {
      await saveFindingToBackend(findingText);

      // Add mode: append new finding to existing list
      setFindings(prev => [...prev, findingText]);

      setFindingsSearchField("");
      setFindingsSearchOptions([]);

      message.success("Finding saved successfully!");
    } catch (error) {
      message.error("Failed to save finding");
    }
  }, [findings, findingsSearchField, saveFindingToBackend]);

  const _onFindingsSearchSelect = useCallback((selectedValue, selectedObj) => {
    const findingNameExists = findings.some(
      finding => normalizeLower(finding).trim() === normalizeLower(selectedValue).trim()
    );

    if (findingNameExists) {
      message.warning('This finding already exists in the list');
      setFindingsSearchField("");
      setFindingsSearchOptions([]);
      setIsFindingsSynonymMode(false);
      return;
    }

    // Add mode: append selected finding to existing list
    setFindings(prev => [...prev, selectedValue]);
    setFindingsSearchField("");
    setFindingsSearchOptions([]);
    setIsFindingsSynonymMode(false);
    // Debounced re-prediction: findings suggestions + complaint UP-direction
    if (findingsRepredictDebounceRef.current) clearTimeout(findingsRepredictDebounceRef.current);
    findingsRepredictDebounceRef.current = setTimeout(() => {
      fetchFindingsMlSuggestionsRef.current?.();
    }, 500);
  }, [findings]);

  // Complaint search - intelligent first
  const handleSymptomSearch = useCallback((searchText) => {
    if (!searchText || searchText.length < 1) {
      setSymptomOptions([]);
      return;
    }

    setSymptomLoading(true);
    fetchComplaintIntelligentSearchApi(selectedDoctor, {
      query: searchText,
      context: buildComplaintContextPayload(),
      limit: 15,
      include_specialty_specific: true,
    })
      .then((response) => {
        const apiSymptoms = (response?.data?.results || [])
          .map((each) => {
            const val = each?.label || each?.symptomes || each?.name || each?.value || '';
            const conf = getCanonicalConfidence('complaints', val, each?.confidence ?? each?.relevance_score ?? each?.score);
            return {
              value: val,
              data: { ...each, confidence: conf },
              confidence: conf,
            };
          })
          .filter((each) => each.value);

        const selectedSymptomLabels = new Set(
          selectedSymptoms.map((s) => (s?.symptomes || s?.label || s?.name || '').toLowerCase().trim())
        );

        const options = apiSymptoms.map((symptom) => ({
          ...symptom,
          isSelected: selectedSymptomLabels.has(String(symptom.value).toLowerCase().trim()),
          isExactMatch: normalizeLower(symptom.value) === normalizeLower(searchText),
        }));

        setSymptomOptions(rankSearchOptions(options, searchText, complaintsDefaultsRef.current));
      })
      .catch((err) => {
        console.error('[Complaints Search] Intelligent search error:', err);
        setSymptomOptions([]);
      })
      .finally(() => {
        setSymptomLoading(false);
      });
  }, [buildComplaintContextPayload, selectedDoctor, selectedSymptoms, getCanonicalConfidence]);

  const onSymptomSelect = useCallback((selectedValue, selectedObj) => {
    if (selectedObj?.isSelected) {
      message.info('This symptom is already added');
      setSymptomFieldValue("");
      setSymptomOptions([]);
      setIsSynonymMode(false);
      return;
    }

    const symptomExists = selectedSymptoms.some(
      symptom => symptom.id === selectedObj?.data?.id
    );

    if (symptomExists) {
      message.info('Symptom already added');
      setSymptomFieldValue("");
      setSymptomOptions([]);
      setIsSynonymMode(false);
      return;
    }

    const symptomNameExists = selectedSymptoms.some(
      symptom => normalizeLower(symptom.symptomes) === normalizeLower(selectedValue)
    );

    if (symptomNameExists) {
      message.info('Symptom already added');
      setSymptomFieldValue("");
      setSymptomOptions([]);
      setIsSynonymMode(false);
      return;
    }

    // Add mode: append to existing symptoms, clear search bar
    setSymptomFieldValue('');
    setIsSynonymMode(false);
    setSymptomOptions([]);
    setSymptoms(prev => [...prev, selectedValue]);

    const newSymptomObj = selectedObj?.data || {
      id: `complaint-${Date.now()}`,
      label: selectedValue,
      symptomes: selectedValue,
      name: selectedValue,
    };
    const updatedSymptoms = [...selectedSymptoms, newSymptomObj];
    setSelectedSymptoms(updatedSymptoms);

    // Trigger backend Complaints selection event so confidence accumulates
    if (selectedDoctor) {
      const patientIdVal = patient?.id || storedPatientData?.id || patientId;
      const appointmentIdVal = patient?.appointment_id || patient?.appointment || storedPatientData?.appointment_id || location?.state?.appointmentDetails?.id || appointmentIdForDraft || "";
      if (patientIdVal) {
        saveComplaintSectionStateApi(selectedDoctor, {
          patient_id: patientIdVal,
          appointment_id: appointmentIdVal,
          complaints_data: {
            selected_complaints: updatedSymptoms.map((s, idx) => ({
              id: s?.id || `temp-${idx}`,
              label: s?.label || s?.symptomes || s?.name || (typeof s === 'string' ? s : ''),
              symptomes: s?.symptomes || s?.label || s?.name || (typeof s === 'string' ? s : ''),
              name: s?.name || s?.label || s?.symptomes || (typeof s === 'string' ? s : ''),
              category: s?.category || 'general',
              selected_at: s?.selected_at || new Date().toISOString(),
            })),
            custom_complaints: [],
            complaint_groups: [],
          },
          timestamp: new Date().toISOString(),
        }).catch(err => console.warn('[Complaints Selection Event] save-section-state notice:', err));
      }
    }

    fetchPrefilledDiagnosis({
      is_diagnosis: true,
      symptomes_fk: selectedObj?.data?.id,
      branch: dataValue?.dataState?.selectedBranch,
    });
    fetchPrefilledObservation({
      is_observation: true,
      symptomes_fk: selectedObj?.data?.id,
      branch: dataValue?.dataState?.selectedBranch,
    });

    // Debounced re-prediction: refresh complaint ML suggestions after 500ms
    if (repredictDebounceRef.current) clearTimeout(repredictDebounceRef.current);
    repredictDebounceRef.current = setTimeout(() => {
      fetchComplaintMlSuggestionsRef.current?.();
    }, 500);
  }, [selectedSymptoms, symptoms, dataValue?.dataState?.selectedBranch]);

  function fetchPrefilledDiagnosis(params = {}) {
    axios
      .get(`apiV1/symptomes-catlog/`, { params: { ...params } })
      .then((res) => {
        const diagnosisOptions = res?.data?.map((each) => {
          return {
            value: each?.symptomes,
            data: each,
          };
        });
        setPrefilledDiagnosis([...diagnosisOptions, ...prefilledDiagnosis]);
      })
      .catch((err) => console.error('[Prefilled Diagnosis] Error:', err))
      .finally(() => { });
  }

  function fetchPrefilledObservation(params = {}) {
    axios
      .get(`apiV1/symptomes-catlog/`, { params: { ...params } })
      .then((res) => {
        const observationOptions = res?.data?.map((each) => {
          return {
            value: each?.symptomes,
            data: each,
          };
        });
        setPrefilledObservation([...observationOptions, ...prefilledObservation]);
      })
      .catch((err) => console.error('[Prefilled Observation] Error:', err))
      .finally(() => { });
  }


  const fetchAIRecommendations = useCallback(async () => {
    // Cascading EMR predictions removed — sections load ML via contextual-suggestions on open/edit.
  }, []);

  const triggerCascadingPrediction = useCallback(() => {
    // No-op: legacy cascading prediction path removed.
  }, []);

  useEffect(() => {
    triggerCascadingPredictionRef.current = triggerCascadingPrediction;
  }, [triggerCascadingPrediction]);

  const handleRemoveSymptoms = useCallback((id) => {
    setSelectedSymptoms(selectedSymptoms?.filter((each) => each?.id !== id));
  }, [selectedSymptoms]);

  const handleRemoveDiagnosis = useCallback((index) => {
    const updatedRowStates = selectedDiagnosis;
    setSelectedDiagnosis(updatedRowStates?.filter((e) => e.id !== index));
  }, [selectedDiagnosis]);

  // Dedicated diagnosis search - limit 10, alphabetical, single text search
  const handleDiagnosisSearch = useCallback(async (params = {}) => {
    const searchText = params.search || diagnosisField;

    if (!searchText || searchText.length < 1) {
      setDiagnosisOptions([]);
      return;
    }

    setDiagnosisLoading(true);
    try {
      const response = await fetchDiagnosisIntelligentSearchApi(selectedDoctor, {
        query: searchText,
        context: {
          findings: findings.map((item) => typeof item === 'string' ? item : (item?.finding || item?.label || item?.name || item?.value || '')).filter(Boolean),
          complaints: selectedSymptoms.map((item) => item?.symptomes || item?.label || item?.name || '').filter(Boolean),
          medical_history: (selectedMedicalHistoryMostUsed || []).map((item) => typeof item === 'string' ? item : (item?.label || item?.name || '')).filter(Boolean),
          patient_age: patient?.age || (patient?.dob ? calculateAge(patient.dob) : null),
          patient_gender: patient?.gender || null,
          specialty: selectedDoctorDetails?.specialty || selectedDoctorDetails?.department || null,
        },
        limit: 15,
        include_evidence: true,
      });

      const results = response?.data?.data?.results || response?.data?.results || [];

      const options = results.map(each => {
        const conf = getCanonicalConfidence('diagnosis', each.label, each.confidence ?? each.relevance_score ?? each.score);
        return {
          value: each.label,
          label: each.label,
          data: { ...each, confidence: conf },
          confidence: conf
        };
      }) || [];

      if (options.length === 0) {
        throw new Error('Empty intelligent search results');
      }

      setDiagnosisOptions(rankSearchOptions(options, searchText, diagnosisDefaultsRef.current));
    } catch (err) {
      console.warn('[Diagnosis Search] Intelligent search failed or empty, falling back:', err);
      try {
        const fallback = await searchDiagnoses(selectedDoctor, searchText);
        if (fallback.success && fallback.data) {
          const options = fallback.data.diagnoses?.map(each => {
            const conf = getCanonicalConfidence('diagnosis', each.label, each.confidence ?? each.relevance_score ?? each.score);
            return {
              value: each.label,
              label: each.label,
              data: { ...each, confidence: conf },
              confidence: conf
            };
          }) || [];
          setDiagnosisOptions(rankSearchOptions(options, searchText, diagnosisDefaultsRef.current));
        } else {
          setDiagnosisOptions([]);
        }
      } catch (fallbackErr) {
        console.error('[Diagnosis Search] Fallback error:', fallbackErr);
        setDiagnosisOptions([]);
      }
    } finally {
      setDiagnosisLoading(false);
    }
  }, [selectedDoctor, diagnosisField, emrSuggestions, diagnosisMlSuggestions]);

  const loadFindingsOnFocus = useCallback(async () => {
    if (isFindingsSynonymMode && findingsSearchField) {
      setFindingsSynonymsLoading(true);
      try {
        const response = await fetchFindingsIntelligentSearchApi(selectedDoctor, {
          query: findingsSearchField,
          context: {
            complaints: (selectedSymptoms || []).map((item) => item?.symptomes || item?.label || item?.name || '').filter(Boolean),
            medical_history: (selectedMedicalHistoryMostUsed || []).map((item) => typeof item === 'string' ? item : (item?.label || item?.name || item?.medicalHistory || '')).filter(Boolean),
            examination_system: null,
            patient_age: patient?.age || (patient?.dob ? calculateAge(patient.dob) : null),
          },
          limit: 10,
        });
        const results = response?.data?.results || [];
        const opts = results
          .map(item => ({
            value: item.label || item.name || '',
            label: item.label || item.name || '',
            data: { ...item, confidence: item.confidence ?? item.relevance_score ?? item.score },
            confidence: item.confidence ?? item.relevance_score ?? item.score,
            isSynonym: true,
          }))
          .filter(o => o.label && o.label.toLowerCase() !== findingsSearchField.toLowerCase());
        setFindingsSearchOptions(opts);
      } catch (_) {
        setFindingsSearchOptions([]);
      } finally {
        setFindingsSynonymsLoading(false);
      }
      return;
    }

    // Empty search bar focused — show top 10 suggestions (no API call, instant)
    if (!findingsSearchField) {
      const selectedLabels = new Set(
        (findings || []).map(f => (typeof f === 'string' ? f : (f?.label || f?.name || f?.value || '')).toLowerCase())
      );

      const crossRecs = getCrossRecProps('findings')?.crossRecommended || [];
      const sourceList = (crossRecs.length > 0)
        ? crossRecs
        : ((emrSuggestions['findings'] && emrSuggestions['findings'].length > 0)
          ? emrSuggestions['findings']
          : (findingsMlSuggestions && findingsMlSuggestions.length > 0)
            ? findingsMlSuggestions
            : (findingsDefaultsRef.current || []));

      const top10 = sourceList
        .filter(s => {
          const lbl = s.label || s.value || (typeof s === 'string' ? s : '');
          return lbl && !selectedLabels.has(lbl.toLowerCase());
        })
        .slice(0, 10)
        .map(s => {
          const lbl = s.label || s.value || (typeof s === 'string' ? s : '');
          const conf = getCanonicalConfidence('findings', lbl, s.confidence ?? s.relevance_score ?? s.score);
          return {
            value: lbl,
            label: lbl,
            confidence: conf,
            data: { ...s, confidence: conf },
          };
        });
      setFindingsSearchOptions(top10);
    }
  }, [
    isFindingsSynonymMode, findingsSearchField, selectedDoctor, selectedSymptoms,
    selectedMedicalHistoryMostUsed, patient, findings, emrSuggestions, findingsMlSuggestions
  ]);

  const loadDiagnosisOnFocus = useCallback(async () => {
    if (isDiagnosisSynonymMode && diagnosisField) {
      setDiagnosisSynonymsLoading(true);
      try {
        const response = await fetchDiagnosisIntelligentSearchApi(selectedDoctor, {
          query: diagnosisField,
          context: {
            findings: findings.map((item) => typeof item === 'string' ? item : (item?.finding || item?.label || item?.name || item?.value || '')).filter(Boolean),
            complaints: selectedSymptoms.map((item) => item?.symptomes || item?.label || item?.name || '').filter(Boolean),
            medical_history: (selectedMedicalHistoryMostUsed || []).map((item) => typeof item === 'string' ? item : (item?.label || item?.name || '')).filter(Boolean),
            patient_age: patient?.age || (patient?.dob ? calculateAge(patient.dob) : null),
            patient_gender: patient?.gender || null,
            specialty: selectedDoctorDetails?.specialty || selectedDoctorDetails?.department || null,
          },
          limit: 10,
          include_evidence: true,
        });
        const results = response?.data?.results || [];
        const opts = results
          .map(item => ({
            value: item.label || item.name || '',
            label: item.label || item.name || '',
            data: item,
            isSynonym: true,
          }))
          .filter(o => o.label && o.label.toLowerCase() !== diagnosisField.toLowerCase());
        setDiagnosisOptions(opts);
      } catch (_) {
        setDiagnosisOptions([]);
      } finally {
        setDiagnosisSynonymsLoading(false);
      }
      return;
    }

    // Empty search bar focused — show top 10 suggestions (no API call, instant)
    if (!diagnosisField) {
      const selectedLabels = new Set(
        (selectedDiagnosis || []).map(d => (d?.symptomes || d?.name || d?.label || (typeof d === 'string' ? d : '')).toLowerCase())
      );

      const sourceList = (emrSuggestions['diagnosis'] && emrSuggestions['diagnosis'].length > 0)
        ? emrSuggestions['diagnosis']
        : (diagnosisMlSuggestions && diagnosisMlSuggestions.length > 0)
          ? diagnosisMlSuggestions
          : (diagnosisDefaultsRef.current || []);

      const top10 = sourceList
        .filter(s => {
          const lbl = s.label || s.value || s.symptomes || s.name || (typeof s === 'string' ? s : '');
          return lbl && !selectedLabels.has(lbl.toLowerCase());
        })
        .slice(0, 10)
        .map(s => {
          const lbl = s.label || s.value || s.symptomes || s.name || (typeof s === 'string' ? s : '');
          return {
            value: lbl,
            label: lbl,
            data: { ...s, confidence: s.confidence ?? s.relevance_score ?? s.score },
            confidence: s.confidence ?? s.relevance_score ?? s.score
          };
        })
        .sort((a, b) => {
          const confA = a.data?.confidence ?? a.confidence ?? -1;
          const confB = b.data?.confidence ?? b.confidence ?? -1;
          return confB - confA;
        });
      setDiagnosisOptions(top10);
    }
  }, [
    isDiagnosisSynonymMode, diagnosisField, selectedDoctor, findings, selectedSymptoms,
    selectedMedicalHistoryMostUsed, patient, selectedDoctorDetails, selectedDiagnosis, emrSuggestions, diagnosisMlSuggestions
  ]);

  const loadDiagnosticTestsOnFocus = useCallback(async () => {
    if (diagnosticSearchField) return;

    const selectedLabels = new Set(
      (labTest || []).map(lt => (lt?.label || lt?.name || lt?.value || lt || '').toLowerCase())
    );

    const mlSuggestions = emrSuggestions?.['diagnostic-tests'] || [];
    const sourceList = mlSuggestions.length > 0 ? mlSuggestions : (diagnosticTestsDefaultsRef.current || []);

    if (sourceList.length > 0) {
      const top10 = sourceList
        .filter(s => {
          const lbl = s.label || s.value || s.name || (typeof s === 'string' ? s : '');
          return lbl && !selectedLabels.has(lbl.toLowerCase());
        })
        .slice(0, 10)
        .map(s => {
          const lbl = s.label || s.value || s.name || (typeof s === 'string' ? s : '');
          return { value: lbl, label: lbl, data: { ...s, confidence: s.confidence ?? s.relevance_score ?? s.score }, confidence: s.confidence ?? s.relevance_score ?? s.score };
        })
        .sort((a, b) => {
          const confA = a.data?.confidence ?? a.confidence ?? -1;
          const confB = b.data?.confidence ?? b.confidence ?? -1;
          return confB - confA;
        });
      setDiagnosticSearchOptions(top10);
      return;
    }

    // Fallback API call when no ML or cached defaults exist
    try {
      const doctorId = localStorage.getItem('selectedDoctor') || dataValue?.dataState?.selectedDoctor || selectedDoctor;
      const branchId = localStorage.getItem('selectedBranch') || dataValue?.dataState?.selectedBranch;
      const params = {};
      if (doctorId) params.doctor_id = doctorId;
      if (branchId) params.branch = parseInt(branchId);
      const res = await axios.get('/apiV1/lab-test-catlog/', { params });
      if (Array.isArray(res.data) && res.data.length > 0) {
        const opts = res.data
          .filter(t => t?.name && !selectedLabels.has(t.name.toLowerCase()))
          .slice(0, 10)
          .map(t => ({ value: t.name, label: t.name, data: t }));
        diagnosticTestsDefaultsRef.current = opts;
        setDiagnosticSearchOptions(opts);
      }
    } catch (_) { }
  }, [diagnosticSearchField, labTest, emrSuggestions, selectedDoctor, dataValue?.dataState?.selectedDoctor, dataValue?.dataState?.selectedBranch]);

  const onDiagnosisSelect = useCallback((selectedValue, selectedObj) => {
    const diagnosisExistsById = selectedDiagnosis.some(
      diagnosis => diagnosis.id === selectedObj?.data?.id
    );

    const diagnosisExistsByName = selectedDiagnosis.some(
      diagnosis => normalizeLower(diagnosis.symptomes) === normalizeLower(selectedValue)
    );

    if (diagnosisExistsById || diagnosisExistsByName) {
      message.info('Diagnosis already added');
      setDiagnosisField("");
      setDiagnosisOptions([]);
      setIsDiagnosisSynonymMode(false);
      return;
    }

    const newDx = selectedObj?.data || { symptomes: selectedValue, name: selectedValue, label: selectedValue, diagnosis: selectedValue };
    let updatedDiagnosis = [...selectedDiagnosis, newDx];
    setSelectedDiagnosis(updatedDiagnosis);
    setDiagnosisField("");
    setDiagnosisOptions([]);
    setIsDiagnosisSynonymMode(false);

    // Auto-select corresponding group if this diagnosis belongs to a configured group (Row 3 requirement)
    const matchedGroup = findGroupForDiagnosis(selectedValue || newDx?.symptomes || newDx?.name || newDx?.label);
    if (matchedGroup) {
      setSelectedDiagnosisGroups([matchedGroup.name]);
      const groupItems = matchedGroup.items || [];
      if (groupItems.length > 0) {
        const combined = new Map();
        updatedDiagnosis.forEach(d => {
          const key = (d?.symptomes || d?.label || d?.name || d?.diagnosis || (typeof d === 'string' ? d : '')).toLowerCase().trim();
          if (key) combined.set(key, typeof d === 'object' ? d : { symptomes: d, label: d, name: d, diagnosis: d });
        });
        groupItems.forEach(item => {
          const key = item.toLowerCase().trim();
          if (key && !combined.has(key)) {
            combined.set(key, { symptomes: item, label: item, name: item, diagnosis: item });
          }
        });
        setSelectedDiagnosis(Array.from(combined.values()));
      }
    }

    // Feedback logging disabled - backend endpoints not available yet
    // if (feedbackLogger.current && selectedObj?.data) {
    //   feedbackLogger.current.logBatch('diagnosis', selectedObj.data, selectedValue, false);
    // }

    setOpenSubSections(prev => new Set([...prev, 'medicine-list']));

    triggerCascadingPredictionRef.current?.('diagnosis');
  }, [selectedDiagnosis, findGroupForDiagnosis]);

  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      if (labTestFieldValue?.length > 2) {
        handleLabTestSearch({ search: labTestFieldValue });
      }
    }, 300);

    return () => clearTimeout(debounceTimer);
  }, [labTestFieldValue]);

  const handleLabTestSearch = useCallback((params = {}) => {
    axios
      .get(`apiV1/lab-test-catlog/`, { params: { ...params } })
      .then((res) => {
        const options = res?.data?.map((each) => {
          return {
            value: each?.name,
            data: each,
          };
        });
        setLabTestOptions(rankSearchOptions(options, params.search || "", diagnosticTestsDefaultsRef.current));
      })
      .catch((err) => console.log(err));
  }, []);

  const _onLabTestSelect = useCallback((_selectedValue, selectedOption) => {
    if (!selectedOption?.data) {
      console.error('Invalid lab test selection:', selectedOption);
      return;
    }

    const labTestExists = labTest.some(
      test => test?.id === selectedOption.data?.id
    );

    const labTestNameExists = labTest.some(
      test => test?.name && selectedOption.value &&
        normalizeLower(test.name) === normalizeLower(selectedOption.value)
    );

    if (labTestExists || labTestNameExists) {
      message.info('This diagnostic test is already added');
      setLabTestFieldValue("");
      return;
    }

    setLabTest(prev => [...prev, selectedOption.data].filter(Boolean));
    setLabTestFieldValue("");

    setOpenSubSections(prev => {
      const next = new Set(prev);
      next.delete('instructions');
      return next;
    });

    triggerCascadingPredictionRef.current?.('lab_test');
  }, [labTest]);

  const handleRemoveLabTest = useCallback((id) => {
    setLabTest(labTest?.filter((e) => e?.id !== id));
  }, [labTest]);

  const [_fileLoading, setFileLoading] = useState(false);
  const [followUpDateModal, setFollowUpDateModal] = useState(false);
  const _uploadProps = {
    name: "file",
    customRequest: (props) => {
      const { file, onSuccess, onError, data } = props;
      const key = data?.key;
      if (file.size > 2 * 1024 * 1024) {
        message.error("Enter file with size less than 2MB");
        return;
      }
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "prescription");
      setFileLoading(true);
      axios
        .post("apiV1/upload-to-aws/", formData)
        .then((response) => {
          if (key === "symptom") {
            setSymptomsFile([...symptomFile, response?.data]);
          } else if (key === "findings") {
            setFindingsFile([...findingsFile, response?.data]);
          } else if (key === "diagnosis") {
            setDiagnosisFile([...diagnosisFile, response?.data]);
          } else if (key === "files") {
            setFiles([...files, response?.data]);
          } else if (key === "advice") {
            setAdviceFile([...adviceFile, response?.data]);
          } else if (key === "instruction") {
            setInstructionFile([...instructionFile, response?.data]);
          }
          message.success(`${file.name} file uploaded successfully`);
          onSuccess();
        })
        .catch((error) => {
          message.error(`${file.name} file upload failed.`);
          onError(error);
        })
        .finally(() => setFileLoading(false));
    },
  };

  useEffect(() => {
    if (symptoms?.length === 0) {
      const symptomsTagList = JSON.parse(
        localStorage.getItem("symptoms-taglist")
      );
      const newSymptomsTagList = [...new Set(symptomsTagList)];
      setSymptomsTagList(newSymptomsTagList);
      localStorage.setItem(
        "symptoms-taglist",
        JSON.stringify(newSymptomsTagList)
      );
    }
    if (findings?.length === 0) {
      const findingsTagList = JSON.parse(
        localStorage.getItem("findings-taglist")
      );
      const newFindingsTagList = [...new Set(findingsTagList)];

      if (newFindingsTagList?.length > 5) {
        newFindingsTagList.shift();
      }

      setFindingsTagList(newFindingsTagList);
      localStorage.setItem(
        "findings-taglist",
        JSON.stringify(newFindingsTagList)
      );
    }
    if (diagnosis?.length === 0) {
      const diagnosisTagList = JSON.parse(
        localStorage.getItem("diagnosis-taglist")
      );
      const newDiagnosisTagList = [...new Set(diagnosisTagList)];

      setDiagnosisTagList(newDiagnosisTagList);
      localStorage.setItem(
        "diagnosis-taglist",
        JSON.stringify(newDiagnosisTagList)
      );
    }
    if (advice?.length === 0) {
      const adviceTagList = safeJsonParse(localStorage.getItem("advice-taglist"), []);
      const newAdviceTagList = [...new Set(adviceTagList)];

      setAdviceTagList(newAdviceTagList);
      localStorage.setItem("advice-taglist", JSON.stringify(newAdviceTagList));
    }
    if (instruction?.length === 0) {
      const instructionTagList = safeJsonParse(
        localStorage.getItem("instruction-taglist"),
        []
      );
      const newInstructionTafList = [...new Set(instructionTagList)];

      setInstructionTagList(newInstructionTafList);
      localStorage.setItem(
        "instruction-taglist",
        JSON.stringify(newInstructionTafList)
      );
    }
  }, []);

  // Investigations now loaded lazily on accordion open (moved from branch change)
  // This fixes the lazy loading violation mentioned in backend requirements



  const referDoctor = useCallback(() => {
    const doctor = dataValue?.dataState?.selectedDoctorDetails;
    const formValue = {
      patient_name: patient?.first_name,
      patient_contact: patient?.contact,
      referred_doctor_name: referredDoctor?.name,
      clinic_address: referredDoctor?.clinic_address,
      specialty: referredDoctor?.specialty,
      doctor_name: `Dr. ${[
        doctor?.first_name || "",
        doctor?.middle_name || "",
        doctor?.last_name || "",
      ]
        .filter(Boolean)
        .join(" ")}`,
    };
    axios
      .post(`/apiV1/doctor-referral-message/`, formValue)
      .then(() => {
        message.success(`Doctor referred successfully!`);
      })
      .catch((error) => {
        message.error(
          error?.response?.data?.message ?? "Error in referring doctor!"
        );
      });
  }, [dataValue?.dataState?.selectedDoctorDetails, patient, referredDoctor]);

  const saveNewInvestigationsToCatalog = useCallback(async () => {
    const branchId = localStorage.getItem('selectedBranch') || dataValue?.dataState?.selectedBranch;
    if (!branchId) {
      console.error('Ã¢ÂÅ’ No branch ID found for saving investigations');
      return;
    }

    const newInvestigations = investigations
      .filter(inv =>
        inv.isNewParameter &&
        inv.parameter?.trim() &&
        inv.unit?.trim() &&
        inv.ref_range?.trim()
      )
      .map(inv => ({
        parameter: capitalizeFirstLetter(inv.parameter),
        unit: inv.unit,
        ref_range: inv.ref_range,
        branch: parseInt(branchId),
        result: inv.result || ""
      }));

    if (newInvestigations.length === 0) return;

    try {
      const response = await axios.post(
        '/apiV1/investigation-catalog/',
        newInvestigations,
        {
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          }
        }
      );

      loadAllInvestigationTemplates().catch(() => {});
      return response.data;
    } catch (error) {
      console.error('Failed to save investigations:', {
        status: error.response?.status,
        data: error.response?.data,
        message: error.message
      });
      throw error;
    }
  }, [investigations, dataValue?.dataState?.selectedBranch]);

  const _savePatientInvestigation = useCallback(async (investigation) => {
    if (!patient?.id || !investigation?.parameter?.trim()) {
      throw new Error('Investigation parameter is required');
    }

    try {
      const res = await axios.post(`/apiV1/patient/${patient.id}/investigations/`, {
        parameter: investigation.parameter,
        result: investigation.result || '',
        unit: investigation.unit || '',
        ref_range: investigation.ref_range || '',
      });
      return res.data;
    } catch (err) {
      console.error('Error saving patient investigation:', err);
      throw err;
    }
  }, [patient?.id]);

  const _updatePatientInvestigation = useCallback(async (investigationId, investigation) => {
    if (!patient?.id || !investigationId) return;
    try {
      const res = await axios.put(`/apiV1/patient/${patient.id}/investigations/${investigationId}/`, {
        parameter: investigation.parameter,
        result: investigation.result || '',
        unit: investigation.unit || '',
        ref_range: investigation.ref_range || '',
      });
      return res.data;
    } catch (err) {
      console.error('Error updating patient investigation:', err);
      throw err;
    }
  }, [patient?.id]);

  const _deletePatientInvestigation = useCallback(async (investigationId) => {
    if (!patient?.id || !investigationId) return;
    try {
      await axios.delete(`/apiV1/patient/${patient.id}/investigations/${investigationId}/`);
      message.success('Investigation deleted successfully');
    } catch (err) {
      console.error('Error deleting patient investigation:', err);
      message.error('Could not delete investigation');
    }
  }, [patient?.id]);

  const handleSubmit = useCallback(() => {
    const medErrors = getMedicineSubmitValidationErrors(prescription);
    if (prescription && prescription.length > 0 && medErrors.length > 0) {
      message.error({
        content: `Cannot preview: ${medErrors[0]}`,
        key: 'med-validation-err',
        duration: 4,
      });
      return;
    }
    const invErrors = getInvestigationValidationErrors(investigations);
    if (investigations && investigations.length > 0 && invErrors.length > 0) {
      message.error({
        content: `Cannot preview: ${invErrors[0]}`,
        key: 'inv-validation-err',
        duration: 4,
      });
      setOpenSubSections((prev) => new Set([...prev, 'investigations']));
      return;
    }
    setPreviewModal(true);
  }, [prescription, investigations, getVitalSignsZeroError]);

  const onSubmit = useCallback(async (print = false, addTranslation = false, lang = 'en', precomputedTranslations = null) => {
    const invErrors = getInvestigationValidationErrors(investigations);
    if (investigations && investigations.length > 0 && invErrors.length > 0) {
      message.error({
        content: invErrors[0],
        key: 'inv-validation-err',
        duration: 5,
      });
      setOpenSubSections((prev) => new Set([...prev, 'investigations']));
      return;
    }

    investigationsStateRef.current = investigations;

    try {
      // Fast synchronous backup to localStorage so nothing is lost if browser disconnects
      if (draftStorageKey && buildDraftPayloadRef.current) {
        try {
          const payload = buildDraftPayloadRef.current();
          if (payload) {
            localStorage.setItem(draftStorageKey, JSON.stringify({ ...payload, savedAt: Date.now() }));
          }
        } catch (_) {}
      }
      // Non-blocking background vitals flush (vitals are also already included in formValue)
      if (typeof _savePatientVitals === 'function') {
        _savePatientVitals().catch(() => {});
      }
    } catch (flushErr) {
      console.warn('Pre-submit flush failed:', flushErr);
    }

    // Save investigations to catalog in background without blocking submission
    try {
      saveNewInvestigationsToCatalog().catch((error) => {
        console.error('Failed to save investigations to catalog:', error);
      });
    } catch (error) {
      console.error('Failed to save investigations to catalog:', error);
    }

    const prescriptionDetails = getMinimisedPrescription();

    if (prescriptionDetails && Array.isArray(prescriptionDetails.prescription)) {
      prescriptionDetails.prescription = prescriptionDetails.prescription.map(sanitizeMedicineRowForSubmit);
    }

    const medicineErrors = getMedicineSubmitValidationErrors(prescriptionDetails?.prescription);
    if (medicineErrors.length > 0) {
      message.error(medicineErrors[0], 6);
      if (medicineErrors.length > 1) {
        message.warning(
          `${medicineErrors.length - 1} more medicine row(s) need dosage frequency and duration.`,
          5
        );
      }
      return;
    }

    if (typeof window !== 'undefined') {
      window.__isPrescriptionSubmitting = true;
    }
    setSubmitLoading(true);

    let translatedPrescription = prescriptionDetails.prescription;
    let translatedAdvice = prescriptionDetails.advice;
    let translatedInstruction = prescriptionDetails.instruction;
    let translatedSymptoms = prescriptionDetails.symptoms;
    let translatedDiagnosis = prescriptionDetails.diagnosis;
    let translatedFindings = prescriptionDetails.findings;
    let translatedMedicalHistory = prescriptionDetails.medical_history;
    let translatedSummary = prescriptionDetails.summary;
    const hasSubmittableMedicineData = medicineHasSubmittableData;

    if (precomputedTranslations && typeof precomputedTranslations === 'object') {
      if (precomputedTranslations.prescription !== undefined && precomputedTranslations.prescription !== null) {
        translatedPrescription = precomputedTranslations.prescription;
      }
      if (precomputedTranslations.advice !== undefined && precomputedTranslations.advice !== null) {
        translatedAdvice = precomputedTranslations.advice;
      }
      if (precomputedTranslations.instruction !== undefined && precomputedTranslations.instruction !== null) {
        translatedInstruction = precomputedTranslations.instruction;
      }
      if (precomputedTranslations.symptoms !== undefined && precomputedTranslations.symptoms !== null) {
        translatedSymptoms = precomputedTranslations.symptoms;
      }
      if (precomputedTranslations.diagnosis !== undefined && precomputedTranslations.diagnosis !== null) {
        translatedDiagnosis = precomputedTranslations.diagnosis;
      }
      if (precomputedTranslations.findings !== undefined && precomputedTranslations.findings !== null) {
        translatedFindings = precomputedTranslations.findings;
      }
      if (precomputedTranslations.medicalHistory !== undefined && precomputedTranslations.medicalHistory !== null) {
        translatedMedicalHistory = precomputedTranslations.medicalHistory;
      }
      if (precomputedTranslations.summary !== undefined && precomputedTranslations.summary !== null) {
        translatedSummary = precomputedTranslations.summary;
      }
    } else if (addTranslation || (lang && lang !== 'en')) {
      try {
        const translated = await getAllTranslated(
          prescriptionDetails.prescription,
          prescriptionDetails?.instruction,
          prescriptionDetails?.advice,
          lang,
          {
            symptoms: prescriptionDetails?.symptoms,
            diagnosis: prescriptionDetails?.diagnosis,
            findings: prescriptionDetails?.findings,
            observations: prescriptionDetails?.observations,
            summary: prescriptionDetails?.summary,
            medicalHistory: prescriptionDetails?.medical_history,
          }
        );

        if (translated && typeof translated === 'object') {
          if (translated.prescription !== undefined && translated.prescription !== null) {
            translatedPrescription = translated.prescription;
          }
          if (translated.advice !== undefined && translated.advice !== null) {
            translatedAdvice = translated.advice;
          }
          if (translated.instruction !== undefined && translated.instruction !== null) {
            translatedInstruction = translated.instruction;
          }
          if (translated.symptoms !== undefined && translated.symptoms !== null) {
            translatedSymptoms = translated.symptoms;
          }
          if (translated.diagnosis !== undefined && translated.diagnosis !== null) {
            translatedDiagnosis = translated.diagnosis;
          }
          if (translated.findings !== undefined && translated.findings !== null) {
            translatedFindings = translated.findings;
          }
          if (translated.medicalHistory !== undefined && translated.medicalHistory !== null) {
            translatedMedicalHistory = translated.medicalHistory;
          }
          if (translated.summary !== undefined && translated.summary !== null) {
            translatedSummary = translated.summary;
          }
        }
      } catch (err) {
        const isNetworkError = err.code === 'ERR_NETWORK' || err.message === 'Network Error';
        const isCorsError = err.message?.includes('CORS') || err.config?.url?.includes('prescription-translator');

        console.warn("Translation failed, proceeding with original content:", {
          error: err.message || err,
          errorCode: err.code,
          isNetworkError,
          isCorsError,
          language: lang,
          hasOriginalPrescription: !!prescriptionDetails.prescription,
          hasOriginalAdvice: !!prescriptionDetails.advice,
          hasOriginalInstruction: !!prescriptionDetails.instruction
        });

        if (isNetworkError || isCorsError) {
          console.info("Translation service is temporarily unavailable, using original content");
        }
      }
    }

    if (Array.isArray(translatedPrescription)) {
      translatedPrescription = translatedPrescription.filter(hasSubmittableMedicineData);
    }

    // Trigger print window IMMEDIATELY within the user's click interaction
    // so it opens in 1-2s and avoids browser popup blocking
    if (print) {
      const translationsToPrint = {
        translatedPrescription,
        translatedAdvice,
        translatedInstruction,
        translatedSymptoms,
        translatedDiagnosis,
        translatedFindings,
        translatedMedicalHistory,
        translatedSummary,
      };
      setTimeout(() => {
        handlePrint(prescriptionDetails, translationsToPrint, lang);
      }, 50);
    }

    // Always generate saved prescription HTML (source code) in English so backend & last 5 visits remain in English
    const sanitizedEnglishPrescription = Array.isArray(prescriptionDetails.prescription)
      ? prescriptionDetails.prescription.filter(hasSubmittableMedicineData)
      : prescriptionDetails.prescription;

    const body = getPrescriptionBody({
      appointment_number: patient?.appointment_number,
      patient: patient,
      prescriptionDetails: {
        ...prescriptionDetails,
        prescription: sanitizedEnglishPrescription,
        advice: prescriptionDetails.advice,
        instruction: prescriptionDetails.instruction,
        symptoms: prescriptionDetails.symptoms,
        diagnosis: prescriptionDetails.diagnosis,
        findings: prescriptionDetails.findings,
        medical_history: prescriptionDetails.medical_history,
        summary: prescriptionDetails.summary,
      },
      date: format("D MMMM, YYYY"),
      selectedDoctorDetails: selectedDoctorDetails,
      selectedBranchDetails: selectedBranchDetails,
      setting: {
        ...settings,
        communicationLanguage: 'en',
      },
    });

    const { selectedDoctor } = dataValue?.dataState;

    const validMedicineIds = Array.isArray(prescriptionIds)
      ? prescriptionIds.filter(id => id != null && (typeof id === 'number' ? Number.isInteger(id) : /^\d+$/.test(String(id).trim()))).map(id => typeof id === 'number' ? id : parseInt(id, 10))
      : [];

    const currentDocId = dataValue?.dataState?.selectedDoctor || localStorage.getItem('selectedDoctor') || doctorId;
    const currentPid = patient?.id || patientId;
    const currentApptId = patient?.appointment_id || patient?.appointment;

    const isNewCaseSession = Boolean(
      isNewCaseSessionRef?.current ||
      location?.state?.isNewCase ||
      (typeof window !== 'undefined' && sessionStorage.getItem("isNewCase") === "true")
    );
    const apptAlreadyDone = Boolean(
      currentPid && currentApptId && localStorage.getItem(`prescription_submitted_${currentPid}_${currentApptId}`)
    );

    // If this appointment was already submitted, or if this is an explicit new case study,
    // do not tie to the old completed appointment so the backend generates a distinct new prescription!
    const effectiveAppointmentId = (isNewCaseSession || apptAlreadyDone) ? null : currentApptId;
    const effectiveAppointmentNumber = (isNewCaseSession || apptAlreadyDone) ? null : patient?.appointment_number;

    const submittedVitals = {
      ...(vitalSign || {}),
      bp: (vitalSign?.high_bp && vitalSign?.low_bp)
        ? `${vitalSign.high_bp}/${vitalSign.low_bp}`
        : (vitalSign?.bp || ""),
    };

    let formValue = {
      doctor: selectedDoctor,
      patient: currentPid,
      medicine_ids: validMedicineIds,
      symptoms_ids: selectedSymptoms?.map((each) => each?.id),
      lab_test_ids: labTest?.map((each) => each?.id),
      prescription_source_code: body,
      language: lang || 'en',
      summary: summaryText || prescriptionDetails?.summary || "",
      summary_text: summaryText || prescriptionDetails?.summary || "",
      vital_sign: submittedVitals,
      vitals: submittedVitals,
    };

    if (effectiveAppointmentId) {
      formValue.appointment = effectiveAppointmentId;
    }
    if (effectiveAppointmentNumber) {
      formValue.appointment_number = effectiveAppointmentNumber;
    }
    let prescriptionData = {
      symptoms: selectedSymptoms?.map((each) => each?.symptomes),
      symptom_ids: selectedSymptoms?.map((each) => each?.id),
      symptom_file: symptomFile,
      symptom_with_severity: selectedSymptoms?.map((each) => {
        const severityData = symptomSeverityData[each?.id];
        const symptomName = each?.symptomes || "";

        if (!severityData || Object.keys(severityData).length === 0) {
          return symptomName;
        }

        const hasValidSeverityData =
          (severityData?.facing_since !== undefined && severityData.facing_since.toString().trim() !== '') ||
          (severityData?.severity && severityData.severity.trim() !== '') ||
          (severityData?.note && severityData.note.trim() !== '');

        if (!hasValidSeverityData) {
          return symptomName;
        }

        const severityParts = [];

        if (severityData?.facing_since !== undefined && severityData.facing_since.toString().trim() !== '') {
          severityParts.push(`Suffering since ${severityData.facing_since} days`);
        }

        if (severityData?.severity && severityData.severity.trim() !== '') {
          severityParts.push(severityData.severity);
        }

        if (severityData?.note && severityData.note.trim() !== '') {
          severityParts.push(`Note: ${severityData.note}`);
        }

        return severityParts.length > 0
          ? `${symptomName} (${severityParts.join(", ")})`
          : symptomName;
      }),
      symptom_severity_data: symptomSeverityData,
      symptoms_params: (selectedSymptoms || []).map((each) => {
        const id = each?.id;
        const data = id != null ? symptomSeverityData?.[id] : undefined;
        return {
          id,
          note: data?.note ?? "",
          severity: data?.severity ?? "",
          facing_since: data?.facing_since ?? null,
          name: each?.symptomes || each?.label || each?.name || "",
        };
      }),
      findings: Array.isArray(prescriptionDetails.findings) ? prescriptionDetails.findings : [],
      findings_file: findingsFile,

      diagnosis: selectedDiagnosis?.map((each) => each?.symptomes),
      diagnosis_ids: selectedDiagnosis?.map((each) => each?.id),
      diagnosis_file: diagnosisFile,
      summary: summaryText || prescriptionDetails?.summary || "",
      summary_text: summaryText || prescriptionDetails?.summary || "",
      ml_summary: lastGeneratedMlSummary || summaryText || prescriptionDetails?.summary || "",
      prescription: prescriptionDetails.prescription,
      medicines: prescriptionDetails.prescription,
      medicine_details: prescriptionDetails.prescription,
      files: files,
      advice: prescriptionDetails.advice,
      advice_file: adviceFile,
      instruction: prescriptionDetails.instruction,
      instruction_file: instructionFile,
      lab_test: labTest,
      investigations: prescriptionDetails.investigations || [],
      vital_sign: submittedVitals,
      vitals: submittedVitals,
      followup_note: followupNote,
      medicinalNote: prescriptionDetails.medicinalNote,
      medical_history: prescriptionDetails.medical_history || [],
      language: lang || 'en',
    };

    if (!selectedFollowUp) {
      prescriptionData["next_follow_up"] = null;
    }
    else if (selectedFollowUp !== -1) {
      prescriptionData["next_follow_up"] = add(selectedFollowUp, "day")
        .format("YYYY-MM-DD");
    } else {
      prescriptionData["next_follow_up"] = selectedDate.format("YYYY-MM-DD");
    }
    const removeEmptyValues = (obj) => {
      const result = {};
      for (const key in obj) {
        if (!obj.hasOwnProperty(key)) continue;
        const val = obj[key];
        // Preserve explicit null for follow-up (backend expects it)
        if (key === 'next_follow_up' && val === null) {
          result[key] = null;
          continue;
        }
        if (val === null || val === undefined) continue;
        if (Array.isArray(val) && val.length === 0) continue;
        if (typeof val === 'string' && val.trim() === '') continue;
        if (typeof val === 'object' && !Array.isArray(val) && Object.keys(val).length === 0) continue;
        result[key] = val;
      }
      return result;
    };
    formValue.prescription = removeEmptyValues(prescriptionData);

    try {
      const _res = await axios.post(`/apiV1/prescription/`, formValue);

      if (_res.data && _res.data.id) {
        setPrescriptionId(_res.data.id);
      }

      clearLocalDraft();

      // Safely update appointment status in background without delaying prescription completion
      if (effectiveAppointmentId) {
        axios.put(`/apiV1/appointment/${effectiveAppointmentId}/`, {
          is_prescription_generated: true,
          is_accepted: true,
        }).catch((apptErr) => {
          console.warn("Could not update appointment status:", apptErr);
        });
      }

      if (referredDoctor) {
        referDoctor();
      }

      // Track follow-up note usage in backend ML model
      const noteToTrack = (followupNote || formValue?.followup_notes || prescriptionDetails?.followup_notes || "").trim();
      if (noteToTrack) {
        trackDoctorFollowupNoteUsage(doctorId, noteToTrack);
      }

      message.success("Prescription Created Successfully!");

      // Update medical history in local state (medical_history is already saved in the prescription payload)
      if (currentPid) {
        const medHistoryText = Array.isArray(prescriptionDetails.medical_history)
          ? prescriptionDetails.medical_history.map(m => typeof m === 'string' ? m : (m.label || m.name || '')).filter(Boolean).join(', ')
          : (prescriptionDetails.medical_history || '');

        setPatient(prev => ({
          ...prev,
          medical_history: medHistoryText
        }));

        setPatientPrescriptionHistory(null);
      }

      // Record submission flag and clear draft storage for this patient
      isPrescriptionSubmittedRef.current = true;
      if (currentPid) {
        const submitTs = Date.now().toString();
        localStorage.setItem(`prescription_submitted_${currentPid}`, submitTs);
        if (currentApptId) {
          localStorage.setItem(`prescription_submitted_${currentPid}_${currentApptId}`, submitTs);
        }
        if (currentDocId) {
          localStorage.removeItem(`prescription-draft-${currentDocId}-${currentPid}-${currentApptId || 'no-appointment'}`);
          localStorage.removeItem(`prescription-draft-${currentDocId}-${currentPid}-no-appointment`);
        }
        sessionStorage.removeItem("isNewCase");
      }

      // Prepend the complete submitted visit to patientVisitHistory in real-time
      // and persist in localStorage so all submissions (including multiple on the same day)
      // appear in the Last 5 visits with exact submitted date and time
      const currentDocName = selectedDoctorDetails?.user?.first_name
        ? `${selectedDoctorDetails.user.first_name} ${selectedDoctorDetails.user.last_name || ''}`.trim()
        : (selectedDoctorDetails?.first_name ? `${selectedDoctorDetails.first_name} ${selectedDoctorDetails.last_name || ''}`.trim() : 'Doctor');

      const submittedTimestamp = new Date().toISOString();
      const submittedVisitId = _res?.data?.id || _res?.data?.data?.id || `visit_${Date.now()}`;

      const formattedMedicines = Array.isArray(prescription) ? prescription.map(m => {
        const dNum = m.durationNumber ?? m.duration_number;
        const dType = m.durationType ?? m.duration_type ?? 'days';
        let dVal = m.duration;
        if (dNum && dType) {
          const formattedLabel = (dType.toLowerCase().includes('week'))
            ? (Number(dNum) === 1 ? 'Week' : 'Weeks')
            : (dType.toLowerCase().includes('month'))
              ? (Number(dNum) === 1 ? 'Month' : 'Months')
              : (Number(dNum) === 1 ? 'Day' : 'Days');
          dVal = `${dNum} ${formattedLabel}`;
        }
        return {
          ...m,
          durationNumber: dNum,
          durationType: dType,
          duration: dVal,
        };
      }) : [];

      const diagnosisList = (selectedDiagnosis || []).map(d =>
        typeof d === 'string' ? d : (d.diagnosis || d.symptomes || d.label || d.name || '')
      ).filter(Boolean);

      const complaintsList = (selectedSymptoms || []).map(s =>
        s.symptomes || s.label || s.name || s
      ).filter(Boolean);

      const findingsList = (findings || []).map(f =>
        typeof f === 'string' ? f : (f.label || f.name || f.findings || '')
      ).filter(Boolean);

      const newVisitObj = {
        id: submittedVisitId,
        date: _res?.data?.created_at || _res?.data?.data?.created_at || submittedTimestamp,
        created_at: _res?.data?.created_at || _res?.data?.data?.created_at || submittedTimestamp,
        submitted_at: _res?.data?.created_at || _res?.data?.data?.created_at || submittedTimestamp,
        doctor_name: currentDocName,
        doctor: currentDocId,
        medical_history: Array.isArray(prescriptionDetails.medical_history)
          ? prescriptionDetails.medical_history.map(m => typeof m === 'string' ? m : (m.label || m.name || '')).filter(Boolean)
          : (prescriptionDetails.medical_history ? [prescriptionDetails.medical_history] : []),
        vitals: submittedVitals,
        complaints: complaintsList,
        findings: findingsList,
        diagnosis: diagnosisList,
        summary: summaryText || prescriptionDetails?.summary || "",
        medicines: formattedMedicines,
        investigations: (investigationsStateRef.current || []).filter(inv => inv?.parameter),
        advice: Array.isArray(advice) ? [...advice] : [],
        instructions: Array.isArray(instruction) ? [...instruction] : [],
        tests_for_next_visit: Array.isArray(labTest) ? labTest.map(t => typeof t === 'string' ? t : (t.name || t.label || '')).filter(Boolean) : [],
        follow_up_date: prescriptionData["next_follow_up"] || null,
        followup_note: followupNote || "",
        medicinal_note: medicinalNote?.note || "",
        notes: "",
        language: lang || 'en',
        patient_name: patient?.first_name ? `${patient.first_name} ${patient.last_name || ''}`.trim() : '',
        patient_age: patient?.age,
        patient_gender: patient?.gender,
        raw: { ...(_res?.data || {}), language: lang || 'en' },
        prescription: {
          created_at: _res?.data?.created_at || _res?.data?.data?.created_at || submittedTimestamp,
          submitted_at: _res?.data?.created_at || _res?.data?.data?.created_at || submittedTimestamp,
          doctor_name: currentDocName,
          doctor_reg_no: selectedDoctorDetails?.registration_number || selectedDoctorDetails?.reg_no || "",
          diagnosis: diagnosisList,
          prescription: formattedMedicines,
          medicines: formattedMedicines,
          vital_sign: submittedVitals,
          vitals: submittedVitals,
          next_follow_up: prescriptionData["next_follow_up"] || null,
          summary: summaryText || prescriptionDetails?.summary || "",
          advice: Array.isArray(advice) ? [...advice] : [],
          instruction: Array.isArray(instruction) ? [...instruction] : [],
          medical_history: Array.isArray(prescriptionDetails.medical_history)
            ? prescriptionDetails.medical_history.map(m => typeof m === 'string' ? m : (m.label || m.name || '')).filter(Boolean)
            : [],
          investigations: (investigationsStateRef.current || []).filter(inv => inv?.parameter),
          language: lang || 'en',
        }
      };

      const filterOutDuplicates = (list, newObj) => {
        const newTime = dayjs(newObj.submitted_at || newObj.date || newObj.created_at).valueOf();
        return (list || []).filter(v => {
          if (!v) return false;
          if (String(v.id) === String(newObj.id)) return false;
          const vTime = dayjs(v.submitted_at || v.date || v.created_at).valueOf();
          if (newTime && vTime && Math.abs(newTime - vTime) < 60 * 1000) {
            return false;
          }
          return true;
        });
      };

      if (currentPid) {
        try {
          const cachedVisitsKey = `patient_submitted_visits_${currentPid}`;
          const existingVisits = safeJsonParse(localStorage.getItem(cachedVisitsKey)) || [];
          const updatedVisits = [newVisitObj, ...filterOutDuplicates(existingVisits, newVisitObj)].slice(0, 20);
          localStorage.setItem(cachedVisitsKey, JSON.stringify(updatedVisits));

          const cachedRxKey = `patient_submitted_prescriptions_${currentPid}`;
          const existingRx = safeJsonParse(localStorage.getItem(cachedRxKey)) || [];
          const updatedRx = [newVisitObj, ...filterOutDuplicates(existingRx, newVisitObj)].slice(0, 20);
          localStorage.setItem(cachedRxKey, JSON.stringify(updatedRx));

          localStorage.setItem(`last_submitted_rx_language_${currentPid}`, lang || 'en');
          localStorage.setItem('last_submitted_rx_language', lang || 'en');
          if (submittedVisitId) {
            localStorage.setItem(`rx_lang_${submittedVisitId}`, lang || 'en');
          }
          if (_res?.data?.id) {
            localStorage.setItem(`rx_lang_${_res.data.id}`, lang || 'en');
          }
        } catch (_cacheErr) { }
      }

      setPatientVisitHistory(prev => {
        const filtered = filterOutDuplicates(prev, newVisitObj);
        return [newVisitObj, ...filtered].sort((a, b) => dayjs(b.submitted_at || b.date || b.created_at).valueOf() - dayjs(a.submitted_at || a.date || a.created_at).valueOf());
      });

      // Also fetch from backend after a short delay so DB transaction commits
      if (currentPid) {
        setTimeout(() => {
          fetchPatientVisitHistory(currentPid);
        }, 1200);
      }

      setPreviewModal(false);
      setPrescriptionGeneratedModal(true);
    } catch (err) {
      const isNetworkError = err.code === 'ERR_NETWORK' || err.message === 'Network Error';
      const isCorsError = err.message?.includes('CORS');

      console.error("Prescription creation failed:", {
        error: err.message || err,
        errorCode: err.code,
        isNetworkError,
        isCorsError,
        responseStatus: err.response?.status,
        responseData: err.response?.data
      });

      if (err.response?.data?.message?.includes("limit")) {
        setLimitExceedModal(true);
      } else if (isNetworkError || isCorsError) {
        message.error("Network connection issue. Please check your connection and try again.");
      } else {
        message.error(
          formatPrescriptionApiError(err?.response?.data)
          ?? err?.response?.data?.message
          ?? "Something went wrong while creating prescription!"
        );
      }
    } finally {
      if (typeof window !== 'undefined') {
        window.__isPrescriptionSubmitting = false;
      }
      setSubmitLoading(false);
    }
  }, [
    investigations,
    isInvestigationRowIncomplete,
    prescription,
    getMinimisedPrescription,
    selectedSymptoms,
    symptomFile,
    symptomSeverityData,
    findings,
    findingsFile,
    selectedDiagnosis,
    diagnosisFile,
    files,
    labTest,
    vitalSign,
    followupNote,
    settings,
    patient,
    selectedDoctorDetails,
    selectedBranchDetails,
    format,
    dataValue?.dataState,
    prescriptionIds,
    selectedFollowUp,
    selectedDate,
    add,
    clearLocalDraft,
    handlePrint,
    referDoctor,
    saveNewInvestigationsToCatalog
    , saveDraft, persistAllEmrSectionStates
  ]);

  const fetchLastPrescription = useCallback(async () => {
    if (!patient?.id || !doctorId) return null;

    setLoadingLastCase(true);
    try {
      const response = await axios.get(`/apiV1/prescription/`, {
        params: {
          patient: patient.id,
          doctor: doctorId,
          ordering: '-created_at',
          limit: 1
        }
      });

      if (response.data && response.data.length > 0) {
        const lastPrescription = response.data[0];
        setLastPrescriptionData(lastPrescription);
        return lastPrescription;
      }
      return null;
    } catch (error) {
      console.error('Error fetching last prescription:', error);
      message.error('Failed to load last case data');
      return null;
    } finally {
      setLoadingLastCase(false);
    }
  }, [patient?.id, doctorId]);

  const hydrateFromLastPrescription = useCallback((prescription) => {
    if (!prescription) return;

    try {
      console.info('[LastCase] hydrateFromLastPrescription -> incoming prescription', prescription);

      const presData = prescription.prescription;

      setPrescription([]);
      setPrescriptionIds([]);
      setSelectedSymptoms([]);
      setSelectedDiagnosis([]);
      setFindings([]);
      setLabTest([]);
      setAdvice([]);
      setCustomAdviceOptions([]);
      setInstruction([]);
      setSymptomSeverityData({});
      setInvestigations([]);

      if (Array.isArray(presData?.medicine_details)) {
        setPrescription(presData.medicine_details.map(m => {
          const durationVal = m?.duration ?? m?.additional?.duration ?? "Days";
          return {
            id: m?.id ?? null,
            drug_name: m?.drug_name ?? m?.product_name ?? '',
            type: m?.type ?? m?.drug_form ?? '',
            composition_name: m?.composition_name ?? '',
            number_of_tablets: m?.number_of_tablets ?? null,
            frequency: m?.frequency ?? m?.additional?.frequency ?? '',
            frequency_obj: m?.frequency_obj ?? m?.additional?.frequency_obj ?? null,
            Intake: m?.Intake ?? m?.additional?.Intake ?? '',
            Intake_obj: m?.Intake_obj ?? m?.additional?.Intake_obj ?? null,
            durationNumber: m?.durationNumber ?? m?.additional?.durationNumber ?? '',
            duration: durationVal,
            durationType: m?.durationType ?? m?.additional?.durationType ?? (
              durationVal.toLowerCase().includes('week') ? 'weeks' :
                durationVal.toLowerCase().includes('month') ? 'months' : 'days'
            ),
            new_dosage: m?.new_dosage ?? '',
            new_route: m?.new_route ?? '',
            new_route_type: m?.new_route_type ?? '',
            new_route_sub_type: m?.new_route_sub_type ?? '',
            new_instruction: m?.new_instruction ?? '',
            route_of_administration: m?.route_of_administration ?? '',
            route_obj: m?.route_obj ?? '',
            isTapering: m?.isTapering ?? false,
            taperingSteps: m?.taperingSteps ?? [],
            quantity: m?.quantity ?? null,
            unit: m?.unit ?? '',
            date_range: m?.date_range ?? '',
            internal_notes: m?.internal_notes ?? '',
            dose_unit_mapping: m?.dose_unit_mapping ?? '',
          };
        }));
        setPrescriptionIds(presData.medicine_details.map(m => m?.id).filter(Boolean));
      }

      if (Array.isArray(presData?.symptoms_data)) {
        setSelectedSymptoms(presData.symptoms_data);
      }
      if (presData?.symptom_severity_data) {
        setSymptomSeverityData(presData.symptom_severity_data);
      }

      if (Array.isArray(presData?.diagnosis_data)) {
        setSelectedDiagnosis(presData.diagnosis_data);
      }

      if (Array.isArray(presData?.findings)) {
        setFindings(presData.findings);
      }

      if (Array.isArray(presData?.lab_test_data)) {
        setLabTest(presData.lab_test_data);
      }

      if (presData?.advice) {
        setAdvice(Array.isArray(presData.advice) ? presData.advice : [presData.advice]);
      }
      if (presData?.instruction) {
        setInstruction(Array.isArray(presData.instruction) ? presData.instruction : [presData.instruction]);
      }

      if (Array.isArray(presData?.investigations)) {
        const investigationRows = presData.investigations.map(inv => ({
          id: generateId(),
          parameter: inv.parameter || '',
          result: inv.result || '',
          unit: inv.unit || '',
          ref_range: inv.ref_range || '',
          isNewParameter: false,
          backendId: null
        }));
        investigationRows.push({
          id: generateId(),
          parameter: '',
          result: '',
          unit: '',
          ref_range: '',
          isNewParameter: true,
          backendId: null
        });
        setInvestigations(investigationRows);
      }

      if (presData?.next_follow_up) {
        const dateMatch = presData.next_follow_up.match(/On\s+(\d+\s+\w+\s+\d+)/);
        if (dateMatch) {
          const parsedDate = dayjs(dateMatch[1]);
          if (parsedDate.isValid()) {
            setSelectedDate(parsedDate);
            setSelectedFollowUp(-1);
          }
        }
      }

      if (presData?.followup_note) {
        setFollowupNote(presData.followup_note);
      }

      if (presData?.medicinalNote) {
        setMedicinalNote({
          show: true,
          note: presData.medicinalNote
        });
      }

      // Restore summary text
      const lastCaseSummary =
        presData?.summary ||
        presData?.ml_summary ||
        presData?.summary_text ||
        prescription?.summary ||
        prescription?.ml_summary ||
        '';
      if (lastCaseSummary && typeof lastCaseSummary === 'string' && lastCaseSummary.trim()) {
        setSummaryText(lastCaseSummary.trim());
      } else if (Array.isArray(lastCaseSummary) && lastCaseSummary.length > 0) {
        setSummaryText(lastCaseSummary.filter(Boolean).join('\n'));
      }

      console.info('[LastCase] Successfully loaded last prescription data');

    } catch (error) {
      console.error('Error hydrating from last prescription:', error);
      message.error('Failed to load last case data');
    }
  }, []);

  const loadLastCaseData = useCallback(async () => {
    let lastPrescription = location?.state?.lastVisit;
    if (!lastPrescription) {
      try {
        const stored = sessionStorage.getItem("lastCaseData");
        if (stored) lastPrescription = JSON.parse(stored);
      } catch (e) {}
    }
    if (!lastPrescription) {
      lastPrescription = await fetchLastPrescription();
    }
    if (lastPrescription) {
      handleUseAsTemplate(lastPrescription);
      setDataSource('last-case');
    } else {
      message.warning('No previous prescription data available');
    }
  }, [location?.state?.lastVisit, fetchLastPrescription, handleUseAsTemplate]);

  const saveAsTemplate = useCallback((title) => {
    setTemplateLoading(true);
    let observationArr = [];
    if (Array.isArray(findings)) {
      observationArr = findings
        .map(f => typeof f === 'object' && f !== null ? (f.label || f.name || f.value || '') : String(f || ''))
        .filter(Boolean);
    } else if (findings && typeof findings === 'string' && findings.trim()) {
      observationArr = [findings.trim()];
    }

    const formData = {
      template_name: title,
      doctor: Number(selectedDoctor) || selectedDoctor,
      medicine: extractNumericIds(prescriptionIds),
      symptoms: extractNumericIds(selectedSymptoms?.map((each) => each?.id)),
      diagnosis: extractNumericIds(selectedDiagnosis?.map((each) => each?.id)),
      lab_test: extractNumericIds(labTest?.map((each) => each?.id)),
      advice: advice?.toString() || '',
      instruction: instruction?.toString() || '',
      observation_str: observationArr,
    };
    axios
      .post(`/apiV1/prescription-template/`, formData)
      .then(() => {
        message.success("Template saved successfully!");
        setTemplateAdded(true);
        setNameModal(false);
      })
      .catch((err) => {
        const errData = err?.response?.data;
        let errMsg = "Something went wrong!";
        if (typeof errData === 'string') {
          errMsg = errData;
        } else if (errData && typeof errData === 'object') {
          if (errData.message) errMsg = errData.message;
          else if (errData.detail) errMsg = errData.detail;
          else {
            const fieldErrors = Object.entries(errData)
              .map(([k, val]) => `${k}: ${Array.isArray(val) ? val.join(', ') : val}`);
            if (fieldErrors.length > 0) errMsg = fieldErrors.join(' | ');
          }
        }
        message.error(errMsg);
      })
      .finally(() => {
        setTemplateLoading(false);
      });
  }, [selectedDoctor, prescriptionIds, selectedSymptoms, selectedDiagnosis, labTest, advice, instruction, findings]);

  const [medicineTemplateLoading, setMedicineTemplateLoading] = useState(false);

  const saveAsMedicineTemplate = useCallback(async (title) => {
    setMedicineTemplateLoading(true);
    try {
      const existingTemplates = await axios.get(`/apiV1/prescription-template/`, {
        params: {
          doctor: selectedDoctor,
          is_medicine_template: true
        }
      });

      const isDuplicate = existingTemplates.data.some(
        template => template.template_name.toLowerCase() === title.toLowerCase()
      );

      if (isDuplicate) {
        message.error("Group name already exists. Please use a different name.");
        setMedicineTemplateLoading(false);
        return;
      }

      const formData = {
        template_name: title,
        doctor: selectedDoctor,
        medicine: prescriptionIds,
        is_medicine_template: true,
      };

      await axios.post(`/apiV1/prescription-template/`, formData);
      message.success("Template saved successfully!");
      setMedicineNameModal(false);
    } catch (err) {
      message.error(err?.response?.data?.message ?? "Something went wrong!");
    } finally {
      setMedicineTemplateLoading(false);
    }
  }, [selectedDoctor, prescriptionIds]);

  const loadAllInvestigationTemplates = useCallback(async () => {
    try {
      const branchId = dataValue?.dataState?.selectedBranch;
      if (!branchId) {
        setAllInvestigationTemplates([]);
        return;
      }

      const response = await axios.get('/apiV1/investigation-catalog/', {
        params: {
          branch: branchId
        }
      });

      if (response.data && Array.isArray(response.data)) {
        const capitalizedTemplates = response.data
          .map(template => {
            const parameter = getInvestigationParameterName(template);
            return parameter ? {
              ...template,
              parameter: capitalizeFirstLetter(parameter)
            } : null;
          })
          .filter(Boolean);
        setAllInvestigationTemplates(capitalizedTemplates);
      } else {
        setAllInvestigationTemplates([]);
      }
    } catch (error) {
      setAllInvestigationTemplates([]);
    }
  }, [dataValue?.dataState?.selectedBranch]);

  const searchInvestigationTemplates = useCallback(async (searchTerm) => {
    // Clear any existing debounce timer
    if (investigationSearchDebounceRef.current) {
      clearTimeout(investigationSearchDebounceRef.current);
    }

    if (!searchTerm || searchTerm.length < 1) {
      setInvestigationOptions([]);
      return;
    }

    // Debounce the search by 150ms
    investigationSearchDebounceRef.current = setTimeout(async () => {
      const branchId = dataValue?.dataState?.selectedBranch;

      // Try intelligent / ML search first (needs branchId)
      if (branchId) {
        try {
          const response = await fetchInvestigationsIntelligentSearchApi(selectedDoctor, {
            query: searchTerm,
            context: {
              diagnosis: (diagnosis || []).map(d => d?.label || d?.name || d?.diagnosis || '').filter(Boolean),
              complaints: (selectedSymptoms || []).map((item) => item?.symptomes || item?.label || item?.name || '').filter(Boolean),
              patient_age: patient?.age || (patient?.dob ? calculateAge(patient.dob) : null),
              urgency_level: 'routine',
            },
            limit: 15,
          });

          if (response && response.success && response.data) {
            const results = response.data.data?.results || response.data.results;
            if (Array.isArray(results) && results.length > 0) {

              const options = results.map((result) => {
                const resultLabel = result.label || '';
                const normalizedResultLabel = resultLabel.toLowerCase().trim();

                const template = allInvestigationTemplates.find(t => {
                  const paramName = getInvestigationParameterName(t) || '';
                  return paramName.toLowerCase().trim() === normalizedResultLabel;
                });

                if (template) {
                  const parameter = getInvestigationParameterName(template);
                  const displayParameter = capitalizeFirstLetter(parameter);
                  return {
                    value: displayParameter,
                    label: `${displayParameter}${template.unit ? ` (${template.unit})` : ''}${template.ref_range ? ` [${template.ref_range}]` : ''}`,
                    data: { ...template, parameter: displayParameter, is_intelligent: true, confidence: result.relevance_score || result.confidence || 0.7 }
                  };
                } else {
                  const displayParameter = capitalizeFirstLetter(resultLabel);
                  return {
                    value: displayParameter,
                    label: displayParameter,
                    data: {
                      id: result.id,
                      parameter: displayParameter,
                      unit: '',
                      ref_range: '',
                      isNewParameter: true,
                      is_intelligent: true,
                      confidence: result.relevance_score || result.confidence || 0.7
                    }
                  };
                }
              }).filter(Boolean);

              setInvestigationOptions(options);
              return;
            }
          }
        } catch (err) {
          console.warn('[Investigations Search] Intelligent search failed, falling back to catalog search:', err);
        }
      } // end branchId block

      // DB catalog fallback — always queries the database
      try {
        const catalogBranchId = dataValue?.dataState?.selectedBranch || localStorage.getItem('selectedBranch');
        const catalogParams = { search: searchTerm.trim() };
        if (catalogBranchId) catalogParams.branch = parseInt(catalogBranchId);

        const res = await axios.get('/apiV1/investigation-catalog/', { params: catalogParams });
        const items = Array.isArray(res.data) ? res.data : (res.data?.results || []);

        let options = items.slice(0, 15).map((item) => {
          const parameter = getInvestigationParameterName(item);
          const displayParameter = capitalizeFirstLetter(parameter);
          return {
            value: displayParameter,
            label: `${displayParameter}${item.unit ? ` (${item.unit})` : ''}${item.ref_range ? ` [${item.ref_range}]` : ''}`,
            data: { ...item, parameter: displayParameter }
          };
        }).filter(o => o.value);

        // Fallback to Master Catalog search if branch catalog is empty or has no matches
        if (options.length === 0) {
          try {
            const masterRes = await axios.get('/apiV1/investigations/search/', { params: { query: searchTerm.trim() } });
            const masterItems = masterRes.data?.results || [];
            options = masterItems.slice(0, 15).map((item) => {
              const displayParameter = capitalizeFirstLetter(item.name || item.label || '');
              return {
                value: displayParameter,
                label: displayParameter,
                data: { id: item.id, parameter: displayParameter, unit: '', ref_range: '', isNewParameter: true }
              };
            }).filter(o => o.value);
          } catch (masterErr) {
            console.warn('[Investigations Search] Master catalog search failed:', masterErr);
          }
        }

        // Also search allInvestigationTemplates and base recommendations to ensure items like "Liver Function Test" always appear
        const searchTerms = searchTerm.toLowerCase().split(/\s+/).filter(Boolean);
        const matchesInvQuery = (text) => {
          if (!text) return false;
          const lower = String(text).toLowerCase();
          return searchTerms.every(term => lower.includes(term)) || lower.includes(searchTerm.toLowerCase().trim());
        };

        (allInvestigationTemplates || []).forEach(t => {
          const pName = getInvestigationParameterName(t) || '';
          if (pName && matchesInvQuery(pName)) {
            const displayParameter = capitalizeFirstLetter(pName);
            options.push({
              value: displayParameter,
              label: `${displayParameter}${t.unit ? ` (${t.unit})` : ''}${t.ref_range ? ` [${t.ref_range}]` : ''}`,
              data: { ...t, parameter: displayParameter }
            });
          }
        });

        (SECTION_BASE_RECOMMENDATIONS['investigations'] || []).forEach(b => {
          const bLabel = b?.label || '';
          if (bLabel && matchesInvQuery(bLabel)) {
            const displayParameter = capitalizeFirstLetter(bLabel);
            options.push({
              value: displayParameter,
              label: displayParameter,
              data: { parameter: displayParameter, unit: '', ref_range: '', isNewParameter: true, confidence: b.confidence }
            });
          }
        });

        // Canonical deduplication for investigations (e.g. KFT vs Kidney Function Test (KFT))
        const getCanonicalInvKey = (str) => {
          const lower = String(str || '').toLowerCase().trim();
          const abbrMatch = lower.match(/\(([^)]+)\)/);
          if (abbrMatch) {
            const abbr = abbrMatch[1].trim().toLowerCase().replace(/[^a-z0-9]/g, '');
            if (abbr) return abbr;
          }
          const stripped = lower.replace(/\([^)]+\)/g, '').replace(/[^a-z0-9]/g, '').trim();
          if (stripped === 'kft' || stripped === 'kidneyfunctiontest' || stripped === 'kidneyfunctiontests') return 'kft';
          if (stripped === 'lft' || stripped === 'liverfunctiontest' || stripped === 'liverfunctiontests') return 'lft';
          if (stripped === 'cbc' || stripped === 'completebloodcount' || stripped === 'completebloodcountcbc') return 'cbc';
          if (stripped === 'fbs' || stripped === 'fastingbloodsugar') return 'fbs';
          if (stripped === 'rbs' || stripped === 'randombloodsugar') return 'rbs';
          if (stripped === 'tsh' || stripped === 'thyroidprofile' || stripped === 'thyroidprofiletsh') return 'tsh';
          if (stripped === 'ecg' || stripped === 'electrocardiogram') return 'ecg';
          if (stripped === 'usg' || stripped === 'ultrasound' || stripped === 'ultrasoundabdomenpelvis') return 'usg';
          return stripped || lower;
        };

        const seenInvKeys = new Set();
        // Sort so more descriptive items (e.g. with unit or full name) come first
        options.sort((a, b) => String(b.label || b.value || '').length - String(a.label || a.value || '').length);
        const deduplicatedOptions = [];
        options.forEach(opt => {
          const k = getCanonicalInvKey(opt.value || opt.label);
          if (!seenInvKeys.has(k)) {
            seenInvKeys.add(k);
            deduplicatedOptions.push(opt);
          }
        });

        setInvestigationOptions(deduplicatedOptions);
      } catch (err) {
        console.warn('[Investigations Search] DB catalog search failed:', err);
      }
    }, 150);
  }, [dataValue?.dataState?.selectedBranch, allInvestigationTemplates, selectedDoctor, diagnosis, selectedSymptoms, patient]);

  const findExistingTemplate = useCallback((parameterName) => {
    const normalizedParameterName = (parameterName || "").toString().toLowerCase();
    return allInvestigationTemplates.find(template =>
      getInvestigationParameterName(template).toLowerCase() === normalizedParameterName
    );
  }, [allInvestigationTemplates]);

  const getDoctorInvestigationDefault = useCallback((paramName) => {
    if (!doctorId || !paramName) return null;
    const cleanParam = String(paramName).trim().toLowerCase();
    try {
      const storageKey = `doctor_inv_defaults_${doctorId}`;
      const map = JSON.parse(localStorage.getItem(storageKey) || '{}');
      return map[cleanParam] || null;
    } catch (e) {
      return null;
    }
  }, [doctorId]);

  const saveDoctorInvestigationDefault = useCallback((paramName, unit, refRange) => {
    if (!doctorId || !paramName) return;
    const cleanParam = String(paramName).trim().toLowerCase();
    try {
      const storageKey = `doctor_inv_defaults_${doctorId}`;
      const map = JSON.parse(localStorage.getItem(storageKey) || '{}');
      map[cleanParam] = {
        unit: unit !== undefined ? unit : (map[cleanParam]?.unit || ''),
        ref_range: refRange !== undefined ? refRange : (map[cleanParam]?.ref_range || ''),
        updated_at: new Date().toISOString()
      };
      localStorage.setItem(storageKey, JSON.stringify(map));

      // Non-blocking sync with backend API endpoint
      axios.post('/apiV1/doctor-investigation-defaults/', {
        doctor: doctorId,
        parameter: String(paramName).trim(),
        unit: map[cleanParam].unit,
        ref_range: map[cleanParam].ref_range,
      }).catch(() => {
        // Backend endpoint will process once deployed
      });
    } catch (e) {
      console.warn('[Doctor Investigation Default] Save error:', e);
    }
  }, [doctorId]);

  const updateInvestigation = useCallback((id, field, value) => {
    let safeValue = (value ?? "").toString();
    if (field === 'result' || field.startsWith('past_result')) {
      // Strictly allow only numbers, decimal point, and optional leading minus (no alphabets)
      safeValue = safeValue.replace(/[^0-9.-]/g, '');
      const isNeg = safeValue.startsWith('-');
      safeValue = safeValue.replace(/-/g, '');
      if (isNeg) safeValue = '-' + safeValue;
      const dotIdx = safeValue.indexOf('.');
      if (dotIdx !== -1) {
        safeValue = safeValue.slice(0, dotIdx + 1) + safeValue.slice(dotIdx + 1).replace(/\./g, '');
      }
    }
    const processedValue = field === 'parameter' ? capitalizeFirstLetter(safeValue) : safeValue;

    setInvestigations(prev => {
      const updated = prev.map(inv =>
        inv.id === id ? { ...inv, [field]: processedValue } : inv
      );

      // Save ref_range or unit changes as default for this doctor
      if (field === 'ref_range' || field === 'unit') {
        const target = updated.find(i => i.id === id);
        if (target?.parameter && target.parameter.trim()) {
          saveDoctorInvestigationDefault(target.parameter, target.unit, target.ref_range);
        }
      }

      return updated;
    });

    if (field === 'parameter' && safeValue.trim()) {
      const docDefault = getDoctorInvestigationDefault(safeValue.trim());
      const existingTemplate = findExistingTemplate(safeValue.trim());

      setInvestigations(prev => prev.map(inv => {
        if (inv.id !== id) return inv;
        const finalUnit = docDefault?.unit !== undefined && docDefault.unit !== ''
          ? docDefault.unit
          : (existingTemplate?.unit || inv.unit || '');
        const finalRefRange = docDefault?.ref_range !== undefined && docDefault.ref_range !== ''
          ? docDefault.ref_range
          : (existingTemplate?.ref_range || inv.ref_range || '');

        return {
          ...inv,
          parameter: existingTemplate?.parameter || capitalizeFirstLetter(safeValue),
          result: inv.result || '',
          unit: finalUnit,
          ref_range: finalRefRange,
          isNewParameter: !existingTemplate,
          templateId: existingTemplate?.id || null
        };
      }));
    }

  }, [findExistingTemplate, getDoctorInvestigationDefault, saveDoctorInvestigationDefault]);

  const handleInvestigationEnterKey = useCallback(async (currentId, currentParameter) => {
    if (!currentParameter || !currentParameter.trim()) return currentId;

    try {
      const catalogBranchId = dataValue?.dataState?.selectedBranch || localStorage.getItem('selectedBranch');
      const catalogParams = { search: currentParameter.trim() };
      if (catalogBranchId) catalogParams.branch = parseInt(catalogBranchId, 10);

      const res = await axios.get('/apiV1/investigation-catalog/', { params: catalogParams });
      const items = Array.isArray(res.data) ? res.data : (res.data?.results || []);

      if (items.length > 0) {
        const match = items.find(item =>
          (item.parameter || item.name || '').toLowerCase() === currentParameter.toLowerCase()
        ) || items[0];

        if (match) {
          const matchParam = match.parameter || match.name || currentParameter;
          const docDefault = getDoctorInvestigationDefault(matchParam);

          setInvestigations(prev => prev.map(inv =>
            (inv.id === currentId && !inv.ref_range && !inv.unit) ? {
              ...inv,
              unit: docDefault?.unit !== undefined && docDefault.unit !== '' ? docDefault.unit : (match.unit || ''),
              ref_range: docDefault?.ref_range !== undefined && docDefault.ref_range !== '' ? docDefault.ref_range : (match.ref_range || ''),
              isNewParameter: false
            } : inv
          ));
        }
      }
    } catch (err) {
      console.warn('[Investigations] Failed to fetch parameter details on blur/enter:', err);
    }
    return currentId;
  }, [dataValue?.dataState?.selectedBranch, getDoctorInvestigationDefault]);

  const handleInvestigationSelect = useCallback((investigationId, selectedOption) => {
    const templateData = selectedOption.data;
    const paramName = capitalizeFirstLetter(templateData.parameter);
    const docDefault = getDoctorInvestigationDefault(paramName);

    setInvestigations(prev => prev.map(inv =>
      inv.id === investigationId ? {
        ...inv,
        parameter: paramName,
        result: '',
        unit: docDefault?.unit !== undefined && docDefault.unit !== '' ? docDefault.unit : (templateData.unit || ''),
        ref_range: docDefault?.ref_range !== undefined && docDefault.ref_range !== '' ? docDefault.ref_range : (templateData.ref_range || ''),
        isNewParameter: false,
        templateId: templateData.id
      } : inv
    ));

    message.success(`Loaded template: ${templateData.parameter}`);
  }, [getDoctorInvestigationDefault]);

  const handlePastDateChange = useCallback((colId, date) => {
    if (!date) return;
    const formatted = date.format('YYYY-MM-DD');
    const hasDuplicate = pastDateColumns.some(c => c.id !== colId && c.date?.isValid?.() && c.date.format('YYYY-MM-DD') === formatted);
    if (hasDuplicate) {
      message.error({
        content: 'Past result dates cannot be the same',
        key: 'past-date-dup',
        duration: 3,
      });
      return;
    }
    setPastDateColumns(prev => prev.map(c => c.id === colId ? { ...c, date } : c));
  }, [pastDateColumns]);

  const handleAddPastColumn = useCallback(() => {
    setPastDateColumns(prev => {
      let subtractDays = 1;
      let candidate = dayjs().subtract(subtractDays, 'day');
      const usedDates = new Set(prev.map(c => c.date?.isValid?.() ? c.date.format('YYYY-MM-DD') : ''));
      while (usedDates.has(candidate.format('YYYY-MM-DD')) && subtractDays < 365) {
        subtractDays++;
        candidate = dayjs().subtract(subtractDays, 'day');
      }
      const newId = `col_${Date.now()}`;
      return [...prev, { id: newId, date: candidate }];
    });
  }, []);

  const handleRemovePastColumn = useCallback((colId) => {
    setPastDateColumns(prev => {
      if (prev.length <= 1) return prev; // keep at least 1
      return prev.filter(c => c.id !== colId);
    });
  }, []);

  // Handler for header search - adds new investigation from template
  const handleHeaderInvestigationSelect = useCallback(async (value, option) => {
    // ✅ Safe access — option may be undefined when user presses Enter with no selection
    const templateData = option?.data;
    const paramName = (templateData?.parameter || value || '').toString().trim();

    if (!paramName) {
      message.error('Please enter or select an investigation parameter');
      return;
    }

    const pastDateFormatted = pastDateColumns[0]?.date?.isValid?.()
      ? pastDateColumns[0].date.format('DD MMM YYYY')
      : '';

    let finalUnit = templateData?.unit || '';
    let finalRefRange = templateData?.ref_range || '';

    // Only fetch from catalog if we DON'T already have unit/ref_range AND have a parameter
    if (!finalUnit && !finalRefRange && paramName) {
      try {
        const catalogBranchId = dataValue?.dataState?.selectedBranch || localStorage.getItem('selectedBranch');
        const catalogParams = { search: paramName.trim() };
        if (catalogBranchId) catalogParams.branch = parseInt(catalogBranchId, 10);

        const res = await axios.get('/apiV1/investigation-catalog/', { params: catalogParams });
        const items = Array.isArray(res.data) ? res.data : (res.data?.results || []);

        if (items.length > 0) {
          const match = items.find(item =>
            (item.parameter || item.name || '').toLowerCase() === paramName.toLowerCase()
          ) || items[0];
          if (match) {
            finalUnit = match.unit || '';
            finalRefRange = match.ref_range || '';
          }
        }
      } catch (err) {
        console.warn('[Investigations] Failed to fetch parameter details for suggestion:', err);
      }
    }

    const newInvestigation = {
      id: generateId(),
      parameter: capitalizeFirstLetter(paramName),
      result: '',
      unit: finalUnit,
      ref_range: finalRefRange,
      isNewParameter: !templateData?.id,   // ✅ safe
      templateId: templateData?.id || null, // ✅ safe
      backendId: null,
      past_result: '',
    };

    setInvestigations(prev => {
      // Remove fully-empty placeholder rows before appending
      const nonEmptyRows = prev.filter(inv =>
        (inv.parameter && inv.parameter.trim() !== '') ||
        (inv.result && inv.result.trim() !== '') ||
        (inv.unit && inv.unit.trim() !== '') ||
        (inv.ref_range && inv.ref_range.trim() !== '')
      );
      return [...nonEmptyRows, newInvestigation];
    });

    setInvestigationSearchInput('');
    setInvestigationOptions([]);  // ✅ clear dropdown after adding

    message.success({
      content: `Added investigation: ${capitalizeFirstLetter(paramName)}`,
      key: "inv-add",
    });
  }, [pastDateColumns, dataValue?.dataState?.selectedBranch]);

  const removeInvestigation = useCallback((id) => {
    setInvestigations(prev => {
      if (prev.length <= 1) {
        message.info({ content: 'Investigation cleared', key: 'inv-delete' });
        return [];
      }
      message.success({ content: 'Investigation removed', key: 'inv-delete' });
      return prev.filter(inv => inv.id !== id);
    });
  }, []);

  const investigationDragFromRef = useRef(null);
  const [investigationDragOver, setInvestigationDragOver] = useState(null);
  const [refRangeErrors, setRefRangeErrors] = useState({});


  const renderInvestigationRows = useCallback(() => {
    const handleDragStart = (fromIndex) => { investigationDragFromRef.current = fromIndex; };
    const handleDragOver = (toIndex) => { setInvestigationDragOver(toIndex); };
    const handleDrop = (toIndex) => {
      const fromIndex = investigationDragFromRef.current;
      if (fromIndex === null || fromIndex === toIndex) {
        setInvestigationDragOver(null);
        investigationDragFromRef.current = null;
        return;
      }
      setInvestigations(prev => {
        const next = [...prev];
        const [moved] = next.splice(fromIndex, 1);
        next.splice(toIndex, 0, moved);
        return next;
      });
      investigationDragFromRef.current = null;
      setInvestigationDragOver(null);
    };

    return investigations.map((investigation, _index) => {
      const isFilled = (val) => !!(val?.toString?.()?.trim?.());
      const hasAnyData = Boolean(
        isFilled(investigation.parameter) ||
        isFilled(investigation.ref_range) ||
        isFilled(investigation.unit) ||
        isFilled(investigation.result)
      );

      const shouldShowError = (val) => hasAnyData && !isFilled(val);
      const getReqClass = (val) => (shouldShowError(val) ? " cell-required" : "");

      return (
        <div
          key={investigation.id}
          className={`investigation-table-row${investigationDateRangeVisible ? '' : ' investigation-table-row--no-date'}${investigationDragOver === _index ? ' investigation-table-row--drag-over' : ''}`}
          draggable
          onDragStart={(e) => { e.dataTransfer.effectAllowed = 'move'; handleDragStart(_index); }}
          onDragOver={(e) => { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; handleDragOver(_index); }}
          onDragLeave={() => setInvestigationDragOver(null)}
          onDrop={(e) => { e.preventDefault(); handleDrop(_index); }}
          onDragEnd={() => setInvestigationDragOver(null)}
        >
          {/* Drag handle */}
          <div className="investigation-drag-handle">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <rect x="2" y="2" width="3" height="3" rx="1" fill="#9CA3AF" />
              <rect x="8" y="2" width="3" height="3" rx="1" fill="#9CA3AF" />
              <rect x="2" y="7" width="3" height="3" rx="1" fill="#9CA3AF" />
              <rect x="8" y="7" width="3" height="3" rx="1" fill="#9CA3AF" />
              <rect x="2" y="12" width="3" height="3" rx="1" fill="#9CA3AF" />
              <rect x="8" y="12" width="3" height="3" rx="1" fill="#9CA3AF" />
            </svg>
          </div>

          {/* Type / Parameter */}
          <div
            className={`investigation-cell${getReqClass(investigation.parameter)}${isFilled(investigation.parameter) ? ' is-filled' : ''}`}
            title={shouldShowError(investigation.parameter) ? "Parameter is required" : undefined}
          >
            <AutoComplete
              value={investigation.parameter}
              options={investigationOptions}
              filterOption={false}
              defaultOpen={false}
              defaultActiveFirstOption={true}
              onSearch={(value) => {
                updateInvestigation(investigation.id, 'parameter', value);
                if (value.length >= 1) {
                  searchInvestigationTemplates(value);
                } else {
                  setInvestigationOptions([]);
                }
              }}
              onSelect={(_value, option) => handleInvestigationSelect(investigation.id, option)}
              onChange={(value) => updateInvestigation(investigation.id, 'parameter', value)}
              onKeyPress={(e) => { if (e.key === 'Enter') handleInvestigationEnterKey(investigation.id, investigation.parameter); }}
              onBlur={() => handleInvestigationEnterKey(investigation.id, investigation.parameter)}
              placeholder={shouldShowError(investigation.parameter) ? "Parameter (Required)" : "Search investigation..."}
              style={{ width: '100%', height: '100%' }}
            />
          </div>

          {/* Ref. Range */}
          {(() => {
            const rawRef = investigation.ref_range || "";
            const parts = String(rawRef).split(/\s*[-–—]\s*/);
            const rangeStart = parts.length >= 2 ? parts[0].replace(/[^0-9.]/g, "") : (parts[0] ? parts[0].replace(/[^0-9.]/g, "") : "");
            const rangeEnd = parts.length >= 2 ? parts.slice(1).join("-").replace(/[^0-9.]/g, "") : "";

            const numStart = parseFloat(rangeStart);
            const numEnd = parseFloat(rangeEnd);
            const hasConflict = rangeStart !== "" && rangeEnd !== "" && !isNaN(numStart) && !isNaN(numEnd) && numStart >= numEnd;

            const handleDualRangeChange = (newStart, newEnd) => {
              const cleanStart = String(newStart ?? "").replace(/[^0-9.]/g, "");
              const cleanEnd = String(newEnd ?? "").replace(/[^0-9.]/g, "");
              let combined = "";
              if (cleanStart && cleanEnd) {
                combined = `${cleanStart} - ${cleanEnd}`;
              } else if (cleanStart) {
                combined = cleanStart;
              } else if (cleanEnd) {
                combined = `- ${cleanEnd}`;
              }
              updateInvestigation(investigation.id, "ref_range", combined);
            };

            return (
              <div
                className={`investigation-cell${getReqClass(investigation.ref_range)}${isFilled(investigation.ref_range) ? ' is-filled' : ''}${hasConflict ? ' has-range-conflict' : ''}`}
                title={
                  hasConflict
                    ? `Min (${rangeStart}) must be smaller than Max (${rangeEnd})`
                    : (shouldShowError(investigation.ref_range) ? "Ref. Range is required" : undefined)
                }
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  padding: '0 6px',
                  gap: '3px',
                  border: hasConflict ? '1.5px solid #ef4444' : undefined,
                  background: hasConflict ? '#fef2f2' : undefined,
                  borderRadius: hasConflict ? '4px' : undefined,
                  transition: 'all 0.2s ease',
                }}
              >
                <Input
                  value={rangeStart}
                  status={hasConflict ? "error" : undefined}
                  onChange={(e) => {
                    const clean = e.target.value.replace(/[^0-9.]/g, "");
                    handleDualRangeChange(clean, rangeEnd);
                  }}
                  onBlur={() => {
                    if (rangeStart && rangeEnd) {
                      const minVal = parseFloat(rangeStart);
                      const maxVal = parseFloat(rangeEnd);
                      if (!isNaN(minVal) && !isNaN(maxVal) && minVal >= maxVal) {
                        message.warning({
                          content: `Min value (${rangeStart}) must be smaller than Max value (${rangeEnd}). Value reset.`,
                          key: `inv-min-err-${investigation.id}`,
                        });
                        handleDualRangeChange("", rangeEnd);
                      }
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      if (hasConflict) {
                        message.warning({
                          content: `Min (${rangeStart}) must be strictly smaller than Max (${rangeEnd})`,
                          key: `inv-min-err-${investigation.id}`,
                        });
                        return;
                      }
                      handleInvestigationEnterKey(investigation.id);
                    }
                  }}
                  placeholder="Min"
                  style={{
                    textAlign: 'center',
                    padding: '4px 2px',
                    fontSize: '14px',
                    flex: 1,
                    minWidth: 0,
                    height: '100%',
                    background: 'transparent',
                    border: 'none',
                    color: hasConflict ? '#dc2626' : undefined,
                  }}
                />
                <span style={{ color: hasConflict ? '#dc2626' : '#64748B', fontWeight: 600, fontSize: '14px', userSelect: 'none', padding: '0 2px' }}>-</span>
                <Input
                  value={rangeEnd}
                  status={hasConflict ? "error" : undefined}
                  onChange={(e) => {
                    const clean = e.target.value.replace(/[^0-9.]/g, "");
                    handleDualRangeChange(rangeStart, clean);
                  }}
                  onBlur={() => {
                    if (rangeStart && rangeEnd) {
                      const minVal = parseFloat(rangeStart);
                      const maxVal = parseFloat(rangeEnd);
                      if (!isNaN(minVal) && !isNaN(maxVal) && maxVal <= minVal) {
                        message.warning({
                          content: `Max value (${rangeEnd}) cannot be smaller than or equal to Min value (${rangeStart}). Cleared.`,
                          key: `inv-max-err-${investigation.id}`,
                        });
                        handleDualRangeChange(rangeStart, "");
                      }
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      if (hasConflict) {
                        message.warning({
                          content: `Max must be greater than Min (${rangeStart})`,
                          key: `inv-max-err-${investigation.id}`,
                        });
                        return;
                      }
                      handleInvestigationEnterKey(investigation.id);
                    }
                  }}
                  placeholder="Max"
                  style={{
                    textAlign: 'center',
                    padding: '4px 2px',
                    fontSize: '14px',
                    flex: 1,
                    minWidth: 0,
                    height: '100%',
                    background: 'transparent',
                    border: 'none',
                    color: hasConflict ? '#dc2626' : undefined,
                  }}
                />
              </div>
            );
          })()}

          {/* Unit */}
          <div
            className={`investigation-cell${getReqClass(investigation.unit)}${isFilled(investigation.unit) ? ' is-filled' : ''}`}
            title={shouldShowError(investigation.unit) ? "Unit is required" : undefined}
          >
            <Input
              value={investigation.unit}
              onChange={(e) => updateInvestigation(investigation.id, 'unit', e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') handleInvestigationEnterKey(investigation.id); }}
              placeholder={shouldShowError(investigation.unit) ? "Unit (Required)" : "e.g., mg/dL"}
            />
          </div>

          {/* Result Today */}
          <div
            className={`investigation-cell${getReqClass(investigation.result)}${isFilled(investigation.result) ? ' is-filled' : ''}`}
            title={shouldShowError(investigation.result) ? "Result is required" : undefined}
          >
            <Input
              value={investigation.result}
              onChange={(e) => {
                const cleanVal = e.target.value.replace(/[^0-9.-]/g, '');
                updateInvestigation(investigation.id, 'result', cleanVal);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleInvestigationEnterKey(investigation.id);
                // Block alphabet and non-numeric keys directly
                if (e.key.length === 1 && !/[0-9.-]/.test(e.key) && !e.ctrlKey && !e.metaKey) {
                  e.preventDefault();
                }
              }}
              placeholder={shouldShowError(investigation.result) ? "Today's Result (Required)" : "Today's Result"}
            />
          </div>

          {/* Past Result Columns - one per pastDateColumns entry */}
          {investigationDateRangeVisible && pastDateColumns.map((col) => (
            <div key={col.id} className={`investigation-cell cell-past${investigation[`past_result_${col.id}`] ? ' is-filled' : ''}`}>
              <Input
                value={investigation[`past_result_${col.id}`] || ''}
                onChange={(e) => {
                  const cleanVal = e.target.value.replace(/[^0-9.-]/g, '');
                  updateInvestigation(investigation.id, `past_result_${col.id}`, cleanVal);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleInvestigationEnterKey(investigation.id);
                  if (e.key.length === 1 && !/[0-9.-]/.test(e.key) && !e.ctrlKey && !e.metaKey) {
                    e.preventDefault();
                  }
                }}
                placeholder="Past Result"
              />
            </div>
          ))}

          {/* Delete */}
          <div
            className="investigation-cell cell-actions"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              removeInvestigation(investigation.id);
            }}
            title="Remove investigation"
          >
            <Button
              type="text"
              danger
              className="investigation-delete-btn"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                removeInvestigation(investigation.id);
              }}
              aria-label="Remove investigation"
              icon={<DeleteOutlined style={{ pointerEvents: "none" }} />}
            />
          </div>
        </div>
      );
    });
  }, [investigations, investigationOptions, investigationDragOver, investigationDateRangeVisible, pastDateColumns, updateInvestigation, searchInvestigationTemplates, handleInvestigationSelect, handleInvestigationEnterKey, removeInvestigation, refRangeErrors]);

  const handleSearchPatient = useCallback((params = {}) => {
    setPatientLoading(true);
    axios
      .get(`/apiV1/patient-basic-info/`, { params: { ...params } })
      .then((res) => {
        setPatientList(res?.data?.result);
      })
      .catch((err) => {
        message.error(err?.response?.data?.message ?? "Something went wrong!");
      })
      .finally(() => {
        setPatientLoading(false);
      });
  }, []);

  function updateVitals(values) {
    let newValues = {
      ...vitalSign,
      ...values,
      weight_unit: values?.weight_unit || vitalSign?.weight_unit || "kg",
      referred_by: values?.referred_by ?? vitalSign?.referred_by,
      medical_history: values?.medical_history ?? vitalSign?.medical_history,
    };
    setVitalSign({ ...newValues });
    axios
      .put(`/apiV1/patient/${patient?.id}/`, newValues)
      .then(() => {
        message.success("Vitals updated successfully!");
        setShowDetails(false);
        fetchPatientVitals();
      })
      .catch((error) => {
        message.error(
          error?.response?.data?.message ?? "Something went wrong!"
        );
      });
  }

  function editVitals() {
    setShowDetails(true);
    vitalsForm.setFieldsValue({
      ...vitalSign,
      weight_unit: vitalSign?.weight_unit || "kg",
    });
  }

  const columns = [
    {
      title: "Name",
      key: "Name",
      render: (data) => (
        <span>
          <Avatar>{data?.first_name?.substring(0, 1)}</Avatar>
          <span className="pl-2">
            {" "}
            {`${data?.first_name ?? ""} ${data?.last_name ?? ""}`.trim()}
          </span>
        </span>
      ),
    },
    {
      title: "Gender",
      key: "gender",
      dataIndex: "gender",
      render: (data) => <span className="text-capitalize">{data}</span>,
    },
    {
      title: "Age",
      key: "age",
      dataIndex: "age",
    },
    {
      title: " ",
      key: "action",
      render: (data) => (
        <Button
          onClick={() => {
            setPatient(data);
            setPatientModal(false);
          }}
          type="primary"
          shape="circle"
          icon={<RightOutlined />}
        />
      ),
    },
  ];

  const getHistoryItems = useCallback(() => {
    const arr = [];
    for (let i = 0; i < history?.length; i++) {
      let obj = {
        key: i + 1,
        label: moment(history[i]?.created_at).format("Do MMMM, YYYY"),
        style: {
          marginBottom: 24,
          borderRadius: 10,
          border: "none",
        },
      };
      let children = null;
      let { prescription } = history[i];
      if (
        history[i]?.prescription &&
        typeof history[i]?.prescription === "object"
      ) {
        children = (
          <PrescriptionPreview
            patient={patient}
            doctor={dataValue?.dataState?.selectedDoctorDetails}
            vitalSigns={prescription?.vital_sign}
            calculatorConfigs={calculatorConfigs}
            vitalSettingRows={vitalSettingRows}
            diagnosis={prescription?.diagnosis}
            summary={prescription?.summary}
            prescription={prescription?.prescription ?? []}
            clinicDetails={dataValue?.dataState?.selectedBranchDetails}
            instruction={prescription?.instruction}
            tests={prescription?.lab_test?.map((e) => e?.name)}
            investigations={prescription?.investigations || []}
            revisit={prescription?.next_follow_up || "No Follow Up"}
            advice={prescription?.advice}
            followupNote={prescription?.followup_note}
            symptoms={prescription?.symptoms || []}
            findings={prescription?.findings || []}
            observations={prescription?.observations || []}
            medicalHistory={prescription?.medical_history || []}
            medicinalNote={prescription?.medicinalNote || ''}
            date={history[i]?.submitted_at || history[i]?.created_at || history[i]?.date}
            {...settings}
          />
        );
      } else {
        children = <span>No Data Found</span>;
      }
      obj.children = children;
      arr.push(obj);
    }
    return arr;
  }, [history, patient, dataValue?.dataState?.selectedDoctorDetails, dataValue?.dataState?.selectedBranchDetails, settings]);

  const fetchPrescriptionHistory = useCallback((params = {}) => {
    axios
      .get(`apiV1/prescription/`, { params: { ...params } })

      .then((res) => {
        if (res.data.length > 0) {
          setHistory(res?.data);
        } else {
          setNoData(true);
        }
        console.log("Prescription History Data:", res?.data);
      })
      .catch((err) => {
        message.error(err?.response?.data?.message ?? "Something Went Wrong!");
      });
  }, []);

  const autoSelectFromHistory = useCallback(async (sectionType) => {
    if (!patient?.id) return;
    try {
      const res = await axios.get(`apiV1/prescription/`, {
        params: { patient: patient?.id, doctor: dataValue?.dataState?.selectedDoctor, ordering: '-created_at', limit: 1 }
      });
      const latest = res?.data?.[0]?.prescription?.prescription || res?.data?.[0]?.prescription;
      if (!latest) {
        message.info("No past case found for auto-select");
        return;
      }

      switch (sectionType) {
        case 'medical-history':
          if (latest.medical_history?.length > 0) {
            const mapped = latest.medical_history.map((item, idx) =>
              typeof item === 'string'
                ? { id: `past_${idx}`, label: item, category_id: null }
                : { ...item, id: item.id || `past_${idx}` }
            );
            setSelectedMedicalHistoryMostUsed(mapped);
            setSavedMedicalHistoryMostUsed(mapped);
            message.success("Past medical history auto-selected");
          }
          break;
        case 'complaints':
          if (latest.symptoms?.length > 0 || latest.symptoms_params?.length > 0) {
            const params = latest.symptoms_params || [];
            // Build symptoms from symptoms array or fallback to params names
            const symptomNames = latest.symptoms?.length > 0
              ? latest.symptoms
              : params.map(p => p.name || p.label || '');
            const mappedSymptoms = symptomNames.map((name, idx) => ({
              id: params[idx]?.id || `past_${idx}`,
              symptomes: name,
              label: name,
              name: name,
            })).filter(s => s.symptomes && s.symptomes.trim() !== '');
            setSelectedSymptoms(mappedSymptoms);
            if (params.length > 0) {
              const severityMap = {};
              params.forEach((p, idx) => {
                const key = p.id || `past_${idx}`;
                severityMap[key] = {
                  note: p.note || '',
                  severity: p.severity || '',
                  facing_since: p.facing_since || null,
                };
              });
              setSymptomSeverityData(prev => ({ ...prev, ...severityMap }));
            }
            message.success("Past complaints auto-selected");
          }
          break;
        case 'findings':
          if (latest.findings?.length > 0) {
            setFindings(latest.findings.filter(f => f && String(f).trim() !== ''));
            message.success("Past findings auto-selected");
          }
          break;
        case 'diagnosis':
          if (latest.diagnosis?.length > 0) {
            const mapped = latest.diagnosis
              .filter(d => d && String(d).trim() !== '')
              .map((d, idx) => ({
                id: latest.diagnosis_ids?.[idx] || `past_${idx}`,
                symptomes: d,
                label: d,
                name: d,
              }));
            setSelectedDiagnosis(mapped);
            message.success("Past diagnosis auto-selected");
          }
          break;
        case 'vitals':
          if (latest.vital_sign && Object.keys(latest.vital_sign).length > 0) {
            const nonNullVitals = Object.fromEntries(
              Object.entries(latest.vital_sign).filter(([_, v]) => v != null && String(v).trim() !== '')
            );
            if (Object.keys(nonNullVitals).length > 0) {
              setVitalSign(prev => ({ ...prev, ...nonNullVitals }));
              message.success("Past vitals auto-selected");
            }
          }
          break;
        case 'advice':
          if (latest.advice?.length > 0) {
            setAdvice(latest.advice.filter(a => a && String(a).trim() !== ''));
            message.success("Past advice auto-selected");
          }
          break;
        case 'instructions':
          if (latest.instruction?.length > 0) {
            setInstruction(latest.instruction.filter(i => i && String(i).trim() !== ''));
            message.success("Past instructions auto-selected");
          }
          break;
        case 'investigations':
          if (latest.investigations?.length > 0) {
            const validInvestigations = latest.investigations.filter(
              inv => inv && inv.parameter && String(inv.parameter).trim() !== ''
            );
            if (validInvestigations.length > 0) {
              setInvestigations(validInvestigations);
              message.success("Past investigations auto-selected");
            }
          }
          break;
        case 'diagnostics':
        case 'lab_test':
          if (latest.lab_test?.length > 0) {
            const validTests = latest.lab_test.filter(
              t => t && (t.id || t.name) && String(t.name || '').trim() !== ''
            );
            if (validTests.length > 0) {
              setLabTest(validTests);
              message.success("Past lab tests auto-selected");
            }
          }
          break;
        default:
          break;
      }
    } catch (err) {
      console.error("Auto-select from history failed:", err);
      message.error("Failed to auto-select past case");
    }
  }, [patient?.id, dataValue?.dataState?.selectedDoctor]);

  const fetchHistoryData = useCallback(async () => {
    if (!patient?.id) return [];
    if (patientPrescriptionHistory) return patientPrescriptionHistory;

    setHistoryLoading(true);
    try {
      const res = await axios.get('/apiV1/prescription/', {
        params: { patient: patient.id, limit: 50, ordering: '-created_at' },
      });
      const data = res?.data?.results || res?.data || [];
      setPatientPrescriptionHistory(data);
      return data;
    } catch (err) {
      console.error("Failed to fetch prescription history:", err);
      throw err;
    } finally {
      setHistoryLoading(false);
    }
  }, [patient?.id, patientPrescriptionHistory]);

  const _fetchPastMedicines = useCallback(async () => {
    if (!patient?.id) return;
    setPastMedsLoading(true);
    try {
      const data = await fetchHistoryData();
      const records = (data || [])
        .map((record) => {
          // The API already extracts these fields at the top level
          const medicines = Array.isArray(record?.medicines) ? record.medicines : [];
          return {
            date: moment(record?.created_at).format('D MMMM YYYY'),
            rawDate: record?.created_at,
            prescriptionId: record?.id,
            doctor: record?.doctor?.name || null,
            medicines,
            complaints: Array.isArray(record?.complaints) ? record.complaints : [],
            diagnosis: Array.isArray(record?.diagnosis) ? record.diagnosis : [],
            vitals: record?.vitals || {},
            advice: Array.isArray(record?.advice) ? record.advice : [],
          };
        })
        .filter((r) => r.medicines.length > 0);
      setPastMedsHistory(records.slice(0, 5));
    } catch (err) {
      message.error('Could not load past medicines');
    } finally {
      setPastMedsLoading(false);
    }
  }, [patient?.id, fetchHistoryData]);

  const _fetchPatientMedicalRecords = useCallback(async () => {
    if (!patient?.id) return;
    setPastMedsLoading(true);
    try {
      const res = await axios.get('/apiV1/electronics-health-record/', {
        params: { patient: patient.id },
      });
      const records = (res?.data || []).map((record) => ({
        date: moment(record?.created_at || record?.date).format('D MMMM YYYY'),
        rawDate: record?.created_at || record?.date,
        medicines: record?.medicines || [],
        complaints: record?.complaints || record?.symptoms || [],
        diagnosis: record?.diagnosis || [],
        vitals: record?.vitals || {},
        notes: record?.notes || record?.doctor_notes || '',
        doctor: record?.doctor_name || record?.doctor || '',
        prescriptionId: record?.id,
        prescriptionData: record,
      }));
      setPastMedsHistory(records.slice(0, 5));
    } catch (err) {
      console.error('Error fetching medical records:', err);
      message.error('Could not load medical records');
    } finally {
      setPastMedsLoading(false);
    }
  }, [patient?.id]);

  const fetchPatientVitals = useCallback(async (patientId = null) => {
    const id = patientId || patient?.id;
    if (!id) return;
    setVitalsLoading(true);
    setVitalsError(null);
    try {
      // Use optimized patient vitals API - get last recorded vitals
      const response = await patientVitalsService.getPatientVitals(id);

      // Handle error response from service
      if (response?.error) {
        throw { response: { status: response.status, data: { detail: response.message } } };
      }

      if (response) {
        const patientData = response;
        const vitalsData = patientData.vitals || {};

        // Build the full vitals object that will be set in state
        const loadedVitals = {
          ...vitalsData,
          patient_id: patientData.patient_id,
          patient_name: patientData.patient_name,
          patient_age: patientData.age,
          patient_gender: patientData.gender,
          captured_by: patientData.captured_by,
          captured_by_name: patientData.captured_by_name,
          created_at: patientData.created_at,
          updated_at: patientData.updated_at,
          lmp: vitalsData.lmp || null,
          edo: vitalsData.edo || null,
        };

        // Clean out any values below minimum validation range (such as 0) or invalid values so blank fields stay blank
        const VITAL_MIN_RANGES = {
          weight: 0.5,
          height: 10,
          pulse: 30,
          respiratory_rate: 5,
          spo2: 50,
          low_bp: 20,
          high_bp: 40,
          head_circumference: 10,
          waist: 20,
          hip: 20,
          glucose_level: 20,
        };
        Object.entries(VITAL_MIN_RANGES).forEach(([field, minVal]) => {
          if (loadedVitals[field] !== undefined && loadedVitals[field] !== null && loadedVitals[field] !== '') {
            const num = parseFloat(loadedVitals[field]);
            if (isNaN(num) || num < minVal) {
              loadedVitals[field] = '';
            }
          } else if (loadedVitals[field] === null || loadedVitals[field] === 0) {
            loadedVitals[field] = '';
          }
        });
        if (loadedVitals.temperature !== undefined && loadedVitals.temperature !== null && loadedVitals.temperature !== '') {
          const tempNum = parseFloat(loadedVitals.temperature);
          const isC = loadedVitals.temperature_unit === '°C' || loadedVitals.temperature_unit === 'c';
          const minTemp = isC ? 30 : 85;
          if (isNaN(tempNum) || tempNum < minTemp) {
            loadedVitals.temperature = '';
          }
        }

        // Snapshot what came from the API so auto-save won't fire on initial load
        vitalsFromApiRef.current = JSON.stringify(loadedVitals);
        if (!isNewCaseSessionRef?.current) {
          setVitalSign(prev => ({ ...prev, ...loadedVitals }));
        } else {
          setVitalSign(prev => ({ ...prev, notes: "" }));
        }

        console.log(`[Vitals Fetch] Loaded vitals for patient ${id}:`, vitalsData);
      } else {
        console.warn('[Vitals Fetch] No vitals data found for patient:', id);
        setVitalsError('No vitals recorded for this patient.');
      }
    } catch (err) {
      console.warn('[Vitals Fetch] Error:', err);

      // Handle different error types gracefully
      if (err.response?.status === 403) {
        setVitalsError('Authentication error. Please check your permissions.');
        // Don't show error message for 403 as it's a backend deployment issue
      } else if (err.response?.status === 404) {
        setVitalsError('No vitals recorded for this patient.');
      } else if (err.response?.status >= 500) {
        setVitalsError('Server error. Please try again later.');
        message.error('Server error loading vitals');
      } else {
        setVitalsError('Failed to load vitals. Please refresh the page.');
        message.error('Failed to load patient vitals');
      }
    } finally {
      setVitalsLoading(false);
    }
  }, [patient?.id]);

  const _savePatientVitals = useCallback(async (retryCount = 0) => {
    if (!patient?.id) throw new Error('No patient selected');

    if (isSavingVitalsRef.current) {
      console.log('[Vitals Save] Already in progress, skipping duplicate call');
      return;
    }

    isSavingVitalsRef.current = true;

    try {
      // Check for validation errors before attempting to save
      const validationErrors = [];

      // BP validation
      if (vitalSign.high_bp) {
        const highBp = parseFloat(vitalSign.high_bp);
        if (isNaN(highBp) || highBp < 40 || highBp > 300) {
          validationErrors.push(`Invalid high BP: ${vitalSign.high_bp} (must be 40-300)`);
        }
      }
      if (vitalSign.low_bp) {
        const lowBp = parseFloat(vitalSign.low_bp);
        if (isNaN(lowBp) || lowBp < 20 || lowBp > 200) {
          validationErrors.push(`Invalid low BP: ${vitalSign.low_bp} (must be 20-200)`);
        }
      }
      if (vitalSign.high_bp && vitalSign.low_bp) {
        const highBp = parseFloat(vitalSign.high_bp);
        const lowBp = parseFloat(vitalSign.low_bp);
        if (!isNaN(highBp) && !isNaN(lowBp) && highBp <= lowBp) {
          validationErrors.push(`Systolic BP (${vitalSign.high_bp}) must be greater than Diastolic BP (${vitalSign.low_bp})`);
        }
      }

      // Pulse validation
      if (vitalSign.pulse) {
        const pulse = parseFloat(vitalSign.pulse);
        if (isNaN(pulse) || pulse < 30 || pulse > 250) {
          validationErrors.push(`Invalid pulse: ${vitalSign.pulse} (must be 30-250)`);
        }
      }

      // SpO2 validation
      if (vitalSign.spo2) {
        const spo2 = parseFloat(vitalSign.spo2);
        if (isNaN(spo2) || spo2 < 50 || spo2 > 100) {
          validationErrors.push(`Invalid SpO2: ${vitalSign.spo2} (must be 50-100%)`);
        }
      }

      // Temperature validation (stored in Fahrenheit)
      if (vitalSign.temperature) {
        const temp = parseFloat(vitalSign.temperature);
        const tempUnit = vitalSign.temperature_unit || '°F';
        if (!isNaN(temp)) {
          // Convert to Fahrenheit for validation if needed
          const tempInF = tempUnit === '°C' ? (temp * 9 / 5) + 32 : temp;
          if (tempInF < 85 || tempInF > 110) {
            validationErrors.push(`Invalid temperature: ${vitalSign.temperature} (must be 85-110°F or 30-43°C)`);
          }
        }
      }

      // Weight validation
      if (vitalSign.weight) {
        const weight = parseFloat(vitalSign.weight);
        if (isNaN(weight) || weight < 0.5 || weight > 500) {
          validationErrors.push(`Invalid weight: ${vitalSign.weight} (must be 0.5-500)`);
        }
      }

      // Height validation
      if (vitalSign.height) {
        const height = parseFloat(vitalSign.height);
        if (isNaN(height) || height < 10 || height > 300) {
          validationErrors.push(`Invalid height: ${vitalSign.height} (must be 10-300)`);
        }
      }

      // Respiratory rate validation
      if (vitalSign.respiratory_rate) {
        const rr = parseFloat(vitalSign.respiratory_rate);
        if (isNaN(rr) || rr < 5 || rr > 60) {
          validationErrors.push(`Invalid RR: ${vitalSign.respiratory_rate} (must be 5-60)`);
        }
      }

      // Glucose validation
      if (vitalSign.glucose_level) {
        const glucose = parseFloat(vitalSign.glucose_level);
        if (isNaN(glucose) || glucose < 20 || glucose > 600) {
          validationErrors.push(`Invalid glucose: ${vitalSign.glucose_level} (must be 20-600)`);
        }
      }

      if (validationErrors.length > 0) {
        console.warn('[Vitals Save] Validation failed, skipping save:', validationErrors);
        // Don't throw error - just skip save and let user fix the values
        // The UI will show validation errors
        isSavingVitalsRef.current = false;
        return;
      }

      // Filter out calculated/computed fields - backend only wants input vitals
      const vitalsToSave = {
        weight: vitalSign.weight,
        weight_unit: vitalSign.weight_unit,
        high_bp: vitalSign.high_bp,
        low_bp: vitalSign.low_bp,
        temperature: vitalSign.temperature,
        temperature_unit: vitalSign.temperature_unit,
        pulse: vitalSign.pulse,
        respiratory_rate: vitalSign.respiratory_rate,
        height: vitalSign.height,
        height_unit: vitalSign.height_unit,
        menstrual: vitalSign.menstrual,
        glucose_level: vitalSign.glucose_level,
        blood_group: vitalSign.blood_group,
        referred_by: vitalSign.referred_by,
        medical_history: vitalSign.medical_history,
        allergy: vitalSign.allergy,
        spo2: vitalSign.spo2,
        bp_unit: vitalSign.bp_unit,
        bp_position: vitalSign.bp_position,
        temperature_method: vitalSign.temperature_method,
        head_circumference: vitalSign.head_circumference,
        waist: vitalSign.waist,
        hip: vitalSign.hip,
        head_circumference_unit: vitalSign.head_circumference_unit,
        waist_unit: vitalSign.waist_unit,
        hip_unit: vitalSign.hip_unit,
        lmp: vitalSign.lmp,
        edo: vitalSign.edo,
        medical_history_hindi: vitalSign.medical_history_hindi,
        clinical_examination: vitalSign.clinical_examination,
        diet_preferences: vitalSign.diet_preferences,
        activity_level: vitalSign.activity_level,
        notes: vitalSign.notes,
      };

      // Filter out values below minimum validation range (e.g. 0 values)
      const VITAL_MIN_RANGES = {
        weight: 0.5,
        height: 10,
        pulse: 30,
        respiratory_rate: 5,
        spo2: 50,
        low_bp: 40,
        high_bp: 40,
        head_circumference: 10,
        waist: 20,
        hip: 20,
        glucose_level: 20,
      };

      Object.entries(VITAL_MIN_RANGES).forEach(([field, minVal]) => {
        if (vitalsToSave[field] !== undefined && vitalsToSave[field] !== null && vitalsToSave[field] !== '') {
          const num = parseFloat(vitalsToSave[field]);
          if (isNaN(num) || num < minVal) {
            delete vitalsToSave[field];
          }
        }
      });
      if (vitalsToSave.temperature !== undefined && vitalsToSave.temperature !== null && vitalsToSave.temperature !== '') {
        const tempNum = parseFloat(vitalsToSave.temperature);
        const isC = vitalSign.temperature_unit === '°C' || vitalSign.temperature_unit === 'c';
        const minTemp = isC ? 30 : 85;
        if (isNaN(tempNum) || tempNum < minTemp) {
          delete vitalsToSave.temperature;
        }
      }

      // Enforce max bounds and validity for BP
      if (vitalsToSave.high_bp !== undefined && vitalsToSave.high_bp !== null && vitalsToSave.high_bp !== '') {
        const h = parseFloat(vitalsToSave.high_bp);
        if (isNaN(h) || h < 40 || h > 300) {
          delete vitalsToSave.high_bp;
        }
      }
      if (vitalsToSave.low_bp !== undefined && vitalsToSave.low_bp !== null && vitalsToSave.low_bp !== '') {
        const l = parseFloat(vitalsToSave.low_bp);
        if (isNaN(l) || l < 40 || l > 200) {
          delete vitalsToSave.low_bp;
        }
      }

      // Remove empty strings and nulls to keep payload clean
      Object.keys(vitalsToSave).forEach(key => {
        if (vitalsToSave[key] === '' || vitalsToSave[key] === null || vitalsToSave[key] === undefined) {
          delete vitalsToSave[key];
        }
      });

      // Sanitize menstrual cycle if present
      if (vitalsToSave.menstrual !== undefined && vitalsToSave.menstrual !== null && vitalsToSave.menstrual !== '') {
        const mNum = parseInt(vitalsToSave.menstrual, 10);
        if (!isNaN(mNum) && mNum >= 15 && mNum <= 45) {
          vitalsToSave.menstrual = String(mNum);
        } else {
          delete vitalsToSave.menstrual;
        }
      }

      // Sanitize lmp (cannot be in future, and cannot be > 300 days in past)
        if (vitalsToSave.lmp) {
          const rawLmp = typeof vitalsToSave.lmp === 'object' && vitalsToSave.lmp?.value ? vitalsToSave.lmp.value : vitalsToSave.lmp;
          const parsedLmp = dayjs(rawLmp);
          const today = dayjs().endOf('day');
          if (parsedLmp.isValid() && rawLmp !== 'Invalid Date' && !parsedLmp.isAfter(today) && today.diff(parsedLmp, 'day') <= 300) {
            vitalsToSave.lmp = parsedLmp.format('YYYY-MM-DD');
          } else {
            delete vitalsToSave.lmp;
            delete vitalsToSave.edo;
          }
        }
        if (vitalsToSave.edo) {
          const rawEdo = typeof vitalsToSave.edo === 'object' && vitalsToSave.edo?.value ? vitalsToSave.edo.value : vitalsToSave.edo;
          const parsedEdo = dayjs(rawEdo);
          if (parsedEdo.isValid() && rawEdo !== 'Invalid Date') {
            vitalsToSave.edo = parsedEdo.format('YYYY-MM-DD');
          } else {
            delete vitalsToSave.edo;
          }
        }

      // Systolic BP must be greater than Diastolic BP when both are measured
      if (vitalsToSave.high_bp && vitalsToSave.low_bp) {
        const high = parseFloat(vitalsToSave.high_bp);
        const low = parseFloat(vitalsToSave.low_bp);
        if (!isNaN(high) && !isNaN(low) && (high <= low)) {
          delete vitalsToSave.high_bp;
          delete vitalsToSave.low_bp;
        }
      }

      // Normalize bp_unit to "mmHg" or "kPa"
      if (vitalsToSave.high_bp || vitalsToSave.low_bp) {
        const rawBpUnit = String(vitalsToSave.bp_unit || '').toLowerCase();
        vitalsToSave.bp_unit = rawBpUnit === 'kpa' ? 'kPa' : 'mmHg';
      }

      // Normalize head_circumference_unit to "cm" or "inch"
      if (vitalsToSave.head_circumference) {
        const rawHcUnit = String(vitalsToSave.head_circumference_unit || '').toLowerCase();
        vitalsToSave.head_circumference_unit = rawHcUnit === 'inch' ? 'inch' : 'cm';
      }

      // Normalize height_unit
      if (vitalsToSave.height) {
        const rawHUnit = String(vitalsToSave.height_unit || '').toLowerCase();
        if (['meter', 'meters', 'metre', 'm'].includes(rawHUnit)) {
          vitalsToSave.height_unit = 'm';
        } else if (['inch', 'inches'].includes(rawHUnit)) {
          vitalsToSave.height_unit = 'inch';
        } else {
          vitalsToSave.height_unit = 'cm';
        }
      }

      // Compute waist_hip if both waist and hip are recorded
      if (vitalsToSave.waist && vitalsToSave.hip) {
        const w = parseFloat(vitalsToSave.waist);
        const h = parseFloat(vitalsToSave.hip);
        if (!isNaN(w) && !isNaN(h) && h > 0) {
          vitalsToSave.waist_hip = parseFloat((w / h).toFixed(2));
        }
      }

      // Notes max 1000 characters
      if (vitalsToSave.notes) {
        vitalsToSave.notes = String(vitalsToSave.notes).slice(0, 1000);
      }

      // Remove unit fields if their corresponding value is not present
      // Backend validation requires value+unit pairs to be complete
      if (!vitalsToSave.weight) delete vitalsToSave.weight_unit;
      if (!vitalsToSave.height) delete vitalsToSave.height_unit;
      if (!vitalsToSave.temperature) delete vitalsToSave.temperature_unit;
      if (!vitalsToSave.head_circumference) delete vitalsToSave.head_circumference_unit;
      if (!vitalsToSave.waist) delete vitalsToSave.waist_unit;
      if (!vitalsToSave.hip) delete vitalsToSave.hip_unit;
      if (!vitalsToSave.high_bp && !vitalsToSave.low_bp) {
        delete vitalsToSave.bp_unit;
        delete vitalsToSave.bp_position;
      }

      // console.log('[Vitals Save] Payload:', JSON.stringify(vitalsToSave, null, 2));

      // Use optimized patient vitals service
      const response = await patientVitalsService.savePatientVitals(
        patient.id,
        vitalsToSave,
        selectedDoctorDetails?.name || "Doctor"
      );

      // Handle error response from service
      if (response?.error) {
        throw { response: { status: response.status, data: response.data || { detail: response.message } } };
      }

      if (response) {


        try {
          const sectionVitalsValues = Object.entries(vitalsToSave)
            .filter(([key]) => !key.endsWith('_unit'))
            .map(([key, value]) => ({
              vital_sign_id: key,
              label: key.replace(/_/g, ' '),
              value,
              unit: vitalsToSave[`${key}_unit`] || '',
              is_abnormal: false,
              measured_at: new Date().toISOString(),
            }));

          await saveVitalSignsSectionState(selectedDoctorDetails?.id || selectedDoctor || '', {
            appointment_id: patient?.appointment_id,
            patient_id: patient.id,
            vital_signs_data: {
              values: sectionVitalsValues,
              measurement_method: 'manual',
              measured_at: new Date().toISOString(),
              notes: vitalsToSave.notes,
            },
            timestamp: new Date().toISOString(),
          });
        } catch (sectionSaveError) {
          console.warn('[Vitals Save] Section-state sync failed:', sectionSaveError);
        }
      } else {
        throw new Error('Failed to save vitals');
      }
    } catch (error) {
      console.error('[Vitals Save Error]', error);
      const status = error?.response?.status;

      // Handle authentication errors gracefully
      if (status === 403) {
        console.warn('[Vitals Save] Authentication error - backend needs deployment');
        message.error({ content: 'Permission denied: you cannot save vitals for this patient.', duration: 5, key: 'vitals-403' });
        // Don't retry authentication errors
        return;
      }

      // Only retry on server errors (5xx) or network failures — NOT on 4xx validation errors
      const isRetryable = !status || status >= 500;
      if (isRetryable && retryCount < 3) {
        const delay = Math.pow(2, retryCount) * 1000; // 1s, 2s, 4s
        console.log(`[Vitals Save] Server error ${status}, retrying in ${delay}ms... (attempt ${retryCount + 1}/3)`);
        await new Promise(resolve => setTimeout(resolve, delay));
        isSavingVitalsRef.current = false;
        return _savePatientVitals(retryCount + 1);
      }
      if (status >= 400 && status < 500) {
        console.error('[Vitals Save] Validation error from server, not retrying:', error?.response?.data);
        // Extract a human-readable message from any backend error shape
        const errData = error?.response?.data;
        let errMsg = 'Invalid vitals data';
        if (typeof errData === 'string') {
          errMsg = errData;
        } else if (errData?.detail) {
          errMsg = typeof errData.detail === 'string' ? errData.detail : JSON.stringify(errData.detail);
        } else if (errData?.message) {
          errMsg = errData.message;
        } else if (errData?.errors && typeof errData.errors === 'object') {
          // Field-level errors nested under "errors" key: { errors: { temperature: ["..."] } }
          const fieldErrors = Object.entries(errData.errors)
            .map(([field, msgs]) => {
              const msgStr = Array.isArray(msgs) ? msgs.join(', ') : String(msgs);
              return `${field}: ${msgStr}`;
            })
            .join(' | ');
          if (fieldErrors) errMsg = fieldErrors;
        } else if (errData && typeof errData === 'object') {
          // Field-level errors: { weight: ["value too large"], pulse: ["required"] }
          const fieldErrors = Object.entries(errData)
            .map(([field, msgs]) => {
              const msgStr = Array.isArray(msgs) ? msgs.join(', ') : String(msgs);
              return `${field}: ${msgStr}`;
            })
            .join(' | ');
          if (fieldErrors) errMsg = fieldErrors;
        }
        // Show as a small warning toast — do NOT blow up the whole form with an error screen
        message.warning({
          content: errMsg,
          duration: 5,
          key: 'vitals-save-warning',
        });
        // Do NOT call setVitalsError — that replaces the form UI with a full-screen error + Retry button
      }
      // Don't throw error to prevent React crashes
      return;
    } finally {
      isSavingVitalsRef.current = false;
    }
  }, [patient?.id, vitalSign]);

  // Auto-save vitals with 1500ms debounce after user edits
  const vitalSaveDebounceRef = useRef(null);
  const lastSavedVitalsRef = useRef(null);

  useEffect(() => {
    if (!patient?.id) return;

    const currentVitalsJson = JSON.stringify(vitalSign);

    // Skip auto-save if these are exactly the vitals we just loaded from the API (no doctor edits)
    if (vitalsFromApiRef.current && vitalsFromApiRef.current === currentVitalsJson) return;

    // Skip if nothing changed since last successful save
    if (lastSavedVitalsRef.current === currentVitalsJson) return;

    // Only save if there's meaningful data
    const hasVitalsToSave = vitalSign && (
      vitalSign.weight || vitalSign.height || vitalSign.temperature ||
      vitalSign.pulse || vitalSign.low_bp || vitalSign.high_bp ||
      vitalSign.spo2 || vitalSign.respiratory_rate || vitalSign.glucose_level ||
      vitalSign.head_circumference || vitalSign.waist || vitalSign.hip ||
      vitalSign.bmi || vitalSign.bsa || vitalSign.lmp || vitalSign.edo
    );
    if (!hasVitalsToSave) return;

    if (vitalSaveDebounceRef.current) clearTimeout(vitalSaveDebounceRef.current);

    // Capture snapshot now — avoids stale closure when .then() fires later
    const snapshotJson = currentVitalsJson;
    vitalSaveDebounceRef.current = setTimeout(() => {
      _savePatientVitals().then(() => {
        lastSavedVitalsRef.current = snapshotJson;
        // Once doctor has saved, stop treating API snapshot as pristine
        vitalsFromApiRef.current = null;
      }).catch(() => {
        // Error is logged inside _savePatientVitals; will retry on next user edit
      });
    }, 1500); // 1.5s debounce — prevents hammering the API on every keystroke

    return () => {
      if (vitalSaveDebounceRef.current) clearTimeout(vitalSaveDebounceRef.current);
    };
  }, [vitalSign, patient?.id, _savePatientVitals]);

  // Handle beforeunload: only warn+beacon if there are genuinely unsaved doctor edits
  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (window.__bypassBeforeUnload) return;
      const currentJson = JSON.stringify(vitalSign);
      // Nothing to save if data matches last save or is identical to API-loaded snapshot
      const isAlreadySaved = lastSavedVitalsRef.current === currentJson;
      const isApiSnapshot = vitalsFromApiRef.current === currentJson;
      const hasMedicalHistoryChanges = hasUnsavedMedicalHistoryChangesRef.current;

      if ((isAlreadySaved || isApiSnapshot) && !hasMedicalHistoryChanges) return;

      // Flush debounce and fire beacon for unsaved vitals
      if (vitalSaveDebounceRef.current) {
        clearTimeout(vitalSaveDebounceRef.current);
        vitalSaveDebounceRef.current = null;
      }

      if (!isAlreadySaved && !isApiSnapshot && navigator.sendBeacon && patient?.id) {
        const blob = new Blob([JSON.stringify(vitalSign)], { type: 'application/json' });
        navigator.sendBeacon(`/apiV1/patient/${patient.id}/vitals/`, blob);
      }

      e.preventDefault();
      e.returnValue = '';
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [vitalSign, patient?.id]);

  const _uploadEHRFile = useCallback(async (ehrId, file, metadata = {}) => {
    if (!ehrId || !file) return;
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('metadata', JSON.stringify(metadata));

      const res = await axios.patch(`/apiV1/electronics-health-record/${ehrId}/files/${file.name || 'new'}/`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      message.success('File uploaded successfully');
      return res.data;
    } catch (err) {
      console.error('Error uploading EHR file:', err);
      message.error('Could not upload file');
      throw err;
    }
  }, []);

  const _bulkUpdateEHRFiles = useCallback(async (ehrId, filesData) => {
    if (!ehrId || !filesData || !Array.isArray(filesData)) return;
    try {
      const res = await axios.patch(`/apiV1/electronics-health-record/${ehrId}/files/bulk/`, {
        files: filesData,
      });
      message.success('Files updated successfully');
      return res.data;
    } catch (err) {
      console.error('Error updating EHR files:', err);
      message.error('Could not update files');
      throw err;
    }
  }, []);

  const _searchPatientHistory = useCallback(async (searchText) => {
    if (!patient?.id || !searchText || searchText.trim().length < 2) return;

    try {
      const branchId = localStorage.getItem('selectedBranch') || dataValue?.dataState?.selectedBranch;
      const params = {
        patient: patient.id,
        search: searchText.trim(),
        ...(branchId && { branch: branchId }),
      };

      const res = await axios.get('/apiV1/patient-history/', { params });
      const historyData = res?.data || [];

      const historyItems = historyData.map((item) => ({
        id: item.id || item.name,
        label: item.name || item.description || item.diagnosis || item.symptom,
        type: item.type || 'history',
        data: item,
      })).filter(item => item.label);

      setMedicalHistorySearchResults(historyItems);
    } catch (err) {
      console.error('Could not search patient history:', err);
      setMedicalHistorySearchResults([]);
    }
  }, [patient?.id, dataValue?.dataState?.selectedBranch]);

  const onAddNewDrugDrawerClose = useCallback(() => {
    setOpenDrawer(false);
    addNewDrugForm.resetFields();
    setMedicineSearchResults([]);
    setCompositionSearchField("");
    setCompositionSearchResults([]);
  }, [addNewDrugForm]);

  const validateSection = useCallback((section) => {
    const formState = {
      findingsField,
      diagnosisField,
      symptomFieldValue,
      prescription,
      selectedDate,
      selectedFollowUp,
      days,
      adviceField,
      instructionField
    };

    return validateSectionModule(section, formState);
  }, [findingsField, diagnosisField, symptomFieldValue, prescription, selectedDate, selectedFollowUp, days, adviceField, instructionField]);

  const _validateStep = useCallback(() => {
    const formState = {
      findingsField,
      diagnosisField,
      symptomFieldValue,
      prescription,
      selectedDate,
      selectedFollowUp,
      days,
      adviceField,
      instructionField
    };

    return validateAllSections(formState);
  }, [findingsField, diagnosisField, symptomFieldValue, prescription, selectedDate, selectedFollowUp, days, adviceField, instructionField]);

  const handleAddSymptom = useCallback((source, symptomText = null) => {
    let formData = new FormData();
    formData.append("status", true);
    formData.append("branch", dataValue?.dataState?.selectedBranch);
    formData.append("symptomes", symptomText);
    formData.append("is_diagnosis", source !== "Symptom");

    if (source === "Diagnosis") {
      const diagnosisExists = selectedDiagnosis.some(
        diagnosis => diagnosis.symptomes?.toLowerCase() === symptomText.toLowerCase()
      );

      if (diagnosisExists) {
        message.info('Diagnosis already added');
        setNewDiagnosis("");
        return;
      }
    }

    axios
      .post(`/apiV1/symptomes-catlog/`, formData)
      .then((response) => {
        message.success(`${source} added successfully!`);
        setNewSymptom("");
        setNewDiagnosis("");
        if (source === "Symptom") {
          onSymptomSelect(response?.data?.symptomes, { data: response?.data });
        } else {
          onDiagnosisSelect(response?.data?.symptomes, { data: response?.data });
        }
      })
      .catch((error) => {
        message.error(
          error?.response?.data?.message ?? "Something went wrong!"
        );
      });
  }, [dataValue?.dataState?.selectedBranch, onSymptomSelect, onDiagnosisSelect, selectedDiagnosis]);

  let diagnosisSuggestions = _.groupBy(
    prefilledDiagnosis ?? [],
    (e) => e.data.symptomes_fk
  );

  function getMinimisedPrescription() {
    const sanitizedVitals = { ...vitalSign };

    return {
      vital_sign: {
        ...sanitizedVitals,
        weight_unit: sanitizedVitals.weight_unit || "kg",
        temperature_method: sanitizedVitals.temperature_method,
        head_circumference: sanitizedVitals.head_circumference,
        head_circumference_unit: sanitizedVitals.head_circumference_unit,
      },
      medical_history: (() => {
        const raw = (selectedMedicalHistoryMostUsed || [])
          .map(item => typeof item === 'string' ? item : (item.label || item.name || ''))
          .filter(item => item && item.trim && item.trim() !== '');
        return _deduplicateEntireMedicalHistory(raw).map(item => typeof item === 'string' ? item : (item.label || item.name || ''));
      })(),
      diagnosis: selectedDiagnosis?.map((e) => e?.symptomes),
      prescription: prescription,
      instruction: instruction,
      lab_test: labTest,
      investigations: investigations?.filter(inv => inv.parameter && inv.parameter.trim()).map(inv => {
        // Collect all past result columns into an array: [{date, value}]
        const isDatePattern = (v) => /^\d{1,2}\s+[A-Za-z]{3}\s+\d{4}$/.test(String(v).trim()) || /^\d{4}-\d{2}-\d{2}$/.test(String(v).trim());
        const past_results = (pastDateColumns || [])
          .map(col => ({
            date: col.date?.isValid?.() ? col.date.format('DD MMM YYYY') : '',
            value: inv[`past_result_${col.id}`] || '',
          }))
          .filter(pr => pr.value || pr.date);
        return {
          parameter: capitalizeFirstLetter(inv.parameter),
          result: inv.result || '',
          unit: inv.unit || '',
          ref_range: inv.ref_range || '',
          past_result: past_results[0]?.value || inv.past_result || '', // backward compat
          past_results,  // new: array of {date, value} for all columns
        };
      }),
      next_follow_up: (selectedFollowUp === -1 && selectedDate)
        ? `On ${dayjs(selectedDate).format("DD MMM YYYY (dddd)")}`
        : (days ? `After ${days} days` : getFollowUpDisplayText(selectedFollowUp, selectedDate)),
      advice: advice,
      findings: findings,
      summary: summaryText,
      symptoms: selectedSymptoms?.map((each) => {
        const severityData = symptomSeverityData[each?.id];
        const symptomName = each?.symptomes || "";

        if (!severityData || Object.keys(severityData).length === 0) {
          return symptomName;
        }

        const hasValidSeverityData =
          (severityData?.facing_since !== undefined && severityData.facing_since.toString().trim() !== '') ||
          (severityData?.severity && severityData.severity.trim() !== '') ||
          (severityData?.note && severityData.note.trim() !== '');

        if (!hasValidSeverityData) {
          return symptomName;
        }

        const severityParts = [];

        if (severityData?.facing_since !== undefined && severityData.facing_since.toString().trim() !== '') {
          severityParts.push(`Suffering since ${severityData.facing_since} days`);
        }

        if (severityData?.severity && severityData.severity.trim() !== '') {
          severityParts.push(severityData.severity);
        }

        if (severityData?.note && severityData.note.trim() !== '') {
          severityParts.push(`Note: ${severityData.note}`);
        }

        return severityParts.length > 0
          ? `${symptomName} (${severityParts.join(", ")})`
          : symptomName;
      }),
      followup_note: followupNote,
      medicinalNote: medicinalNote.note,
      medicinal_note: medicinalNote.note,
    };
  }

  function handlePrintAndSave(lang = 'en', precomputedTranslations = null) {
    onSubmit(true, false, lang, precomputedTranslations);
  }

  async function handlePrint(prescriptionDetails, translations, lang = 'en') {
    const {
      translatedPrescription,
      translatedAdvice,
      translatedInstruction,
      translatedSymptoms,
      translatedDiagnosis,
      translatedFindings,
      translatedMedicalHistory,
      translatedSummary,
    } = translations || {};
    printPrescription({
      appointment_number: patient?.appointment_number,
      patient: patient,
      prescriptionDetails: {
        ...prescriptionDetails,
        prescription: translatedPrescription || prescriptionDetails.prescription,
        advice: translatedAdvice || prescriptionDetails.advice,
        instruction: translatedInstruction || prescriptionDetails.instruction,
        symptoms: translatedSymptoms || prescriptionDetails.symptoms,
        diagnosis: translatedDiagnosis || prescriptionDetails.diagnosis,
        findings: translatedFindings || prescriptionDetails.findings,
        medical_history: translatedMedicalHistory || prescriptionDetails.medical_history,
        summary: translatedSummary || prescriptionDetails.summary,
      },
      date: format("D MMMM, YYYY"),
      selectedDoctorDetails: selectedDoctorDetails,
      selectedBranchDetails: selectedBranchDetails,
      settings: settings,
      language: lang || 'en',
    });
  }

  const handleSelectFollowUp = useCallback((value) => {

    setSelectedFollowUp(value);

    if (value === -1) {
      // Toggle inline calendar inside the accordion — no extra popup
      setShowInlineDatePicker((prev) => !prev);
      const currentDate =
        selectedDate && dayjs(selectedDate).isValid() ? dayjs(selectedDate) : dayjs();
      setSelectedDate(currentDate);
      return; // keep the accordion open
    }

    // Do not auto-close the section upon selection; it closes when user clicks another section
  }, [selectedDate]);
  const handleNavigatePostCompletion = useCallback((next = true) => {
    const storedDate = sessionStorage.getItem("filterDate") || location?.state?.filter_date;
    const pid = patient?.id || patientId;
    const storedTab = sessionStorage.getItem("selectedTab") || location?.state?.selectedTab || 'Recent';
    if (next) {
      setPrescriptionGeneratedModal(false);
      navigate(`/patient-profile`, {
        state: {
          filter_date: storedDate,
        },
      });
    } else {
      setPrescriptionGeneratedModal(false);
      if (pid) {
        navigate(`/patient-profile/details?patientId=${pid}&selectedTab=${storedTab}`);
      } else {
        navigate(`/patient-profile/details?selectedTab=${storedTab}`);
      }
    }
  }, [navigate, location?.state?.filter_date, patient?.id, patientId]);

  const getSeverityText = useCallback((data) => {
    if (!data || Object.keys(data).length === 0) return "";

    const hasValidSeverityData =
      (data?.facing_since !== undefined && data.facing_since !== null && data.facing_since !== '') ||
      (data?.severity && data.severity.trim() !== '') ||
      (data?.note && data.note.trim() !== '');

    if (!hasValidSeverityData) return "";

    const parts = [];
    if (data?.facing_since !== undefined && data.facing_since !== null && data.facing_since !== '') {
      parts.push(`Suffering since ${data.facing_since} days`);
    }
    if (data?.severity && data.severity.trim() !== '') {
      parts.push(data.severity);
    }
    if (data?.note && data.note.trim() !== '') {
      parts.push(`Note: ${data.note}`);
    }

    return parts.length > 0 ? `(${parts.join(" | ")})` : "";
  }, []);

  const _renderSymptomTags = useCallback(() => {
    const idsInMostUsed = new Set(mostUsedSymptoms.map(item => item.data.id));

    const handleTagClick = (symptom, isSelected, value) => {
      if (!isSelected) {
        onSymptomSelect(value, symptom);
        if (enableSymptomPopup) {
          setSymptomSeverityModalData({
            open: true,
            symptom: symptom.data.id,
            symptomData: { label: value },
          });
        }
      } else {
        if (enableSymptomPopup) {
          setSymptomSeverityModalData({
            open: true,
            symptom: symptom.data.id,
            symptomData: { label: symptom.data.symptomes },
            severityData: symptomSeverityData[symptom.data.id],
          });
        }
      }
    };

    const mostUsedTags = mostUsedSymptoms.map((symptom, index) => {
      const isSelected = selectedSymptoms.some(item => item.id === symptom.data.id);
      const severityData = symptomSeverityData[symptom.data.id];
      const severityText = getSeverityText(severityData);
      const isSmart = !!symptom.data?._isSmart;

      return (
        <Tag
          key={`most-${symptom.data.id}`}
          className={`m-1 th-pointer${isSmart ? ' emr-smart-chip' : ''}`}
          style={{ cursor: "pointer", fontSize: "16px" }}
          color={!isSelected ? getRandomColor(index) : ""}
          onClick={() => handleTagClick(symptom, isSelected, symptom.value)}
        >
          {isSmart && <span className="emr-smart-badge">âœ¦</span>}
          {symptom.value} {severityText}
        </Tag>
      );
    });

    const selectedOnlyTags = selectedSymptoms
      .filter(symptom => !idsInMostUsed.has(symptom.id))
      .map((symptom, _index) => {
        const severityData = symptomSeverityData[symptom.id];
        const severityText = getSeverityText(severityData);

        return (
          <Tag
            key={`selected-${symptom.id}`}
            color=""
            closable
            style={{ cursor: "pointer", fontSize: "16px" }}
            onClick={() => {
              if (enableSymptomPopup) {
                setSymptomSeverityModalData({
                  open: true,
                  symptom: symptom.id,
                  symptomData: { label: symptom.symptomes },
                  severityData: symptomSeverityData[symptom.id],
                });
              }
            }}
            onClose={() => {
              handleRemoveSymptoms(symptom.id);
              setPrefilledDiagnosis(
                prefilledDiagnosis?.filter(
                  (e) => e?.data?.symptomes_fk !== symptom.id
                )
              );
            }}
          >
            {symptom.symptomes} {severityText}
          </Tag>
        );
      });

    return [...mostUsedTags, ...selectedOnlyTags];
  }, [
    mostUsedSymptoms,
    selectedSymptoms,
    symptomSeverityData,
    onSymptomSelect,
    handleRemoveSymptoms,
    setPrefilledDiagnosis,
    setSymptomSeverityModalData,
    getSeverityText,
    enableSymptomPopup,
  ]);

  const _renderFindingsTags = useCallback(() => {
    const idsToExclude = new Set(
      findingsTagList.map(item => item)
    );

    const filteredFindings = findings.filter(
      (finding) =>
        !idsToExclude.has(finding)
    );

    const result = filteredFindings
      .map((each, index) => (
        <Tag
          key={index + each}
          color={""}
          className="th-pointer accordion-shared-chip findings-open-chip-tag is-selected"
          style={{ cursor: "pointer", display: "inline-flex", alignItems: "center" }}
          closable
          onClose={(e) => {
            e.preventDefault();
            const valueToRemove = each?.value || each;
            setFindings(findings.filter(
              (item) => item !== valueToRemove && item?.value !== valueToRemove
            ));
          }}
        >
          {each}
        </Tag>
      ));
    return result;
  }, [findings, findingsTagList]);


  const renderDiagnosisTags = useCallback(() => {
    const idsToExclude = new Set(
      diagnosisTagList.map(item => item)
    );
    const diagnosisSuggestionsSet = new Set(
      Object.values(diagnosisSuggestions).flatMap((items) =>
        items.map((item) => item.value)
      )
    );

    const filteredDiagnosis = selectedDiagnosis?.filter(
      (each) =>
        !idsToExclude.has(each?.symptomes) &&
        !diagnosisSuggestionsSet.has(each?.symptomes)
    );

    const result = filteredDiagnosis?.map((each, index) => (
      <Tag
        key={index + each}
        color={""}
        className="th-pointer accordion-shared-chip findings-open-chip-tag is-selected"
        style={{ cursor: "pointer", fontSize: "14px", display: "inline-flex", alignItems: "center" }}
        closable
        onClose={(e) => {
          e.preventDefault();
          if (selectedDiagnosis?.some(
            (item) => item?.symptomes === each?.symptomes || item?.value === each?.value
          )) {
            setSelectedDiagnosis(
              selectedDiagnosis.filter(
                (item) =>
                  item?.symptomes !== each?.symptomes &&
                  item?.value !== each?.value
              )
            );
          } else {
            handleRemoveDiagnosis(each?.id)
          }
        }}
      >
        {each?.symptomes}
      </Tag>
    ));

    return result;
  }, [selectedDiagnosis, handleRemoveDiagnosis]);

  const renderDiagnosisSuggestionTags = useCallback(() => {
    const result = [];
    Object.keys(diagnosisSuggestions)?.forEach((key, _index) => {
      const filteredSuggestions = diagnosisSuggestions[key]?.filter(
        (each) =>
          !diagnosisTagList?.some(
            (tag) => tag === each?.value || tag?.value === each?.value
          )
      );
      if (filteredSuggestions.length > 0) {
        result.push(
          <div key={key} className="mb-3">
            {filteredSuggestions.map((each) => {
              const isSelected = selectedDiagnosis?.some(
                (item) =>
                  item?.symptomes === each?.value ||
                  item?.value === each?.value
              );

              return (
                <Tag
                  key={each?.value}
                  title={each?.value}
                  color={""}
                  style={{ cursor: isSelected ? "default" : "pointer", fontSize: "14px", display: "inline-flex", alignItems: "center" }}
                  className={`th-pointer accordion-shared-chip findings-open-chip-tag ${isSelected ? "is-selected" : ""}`}
                  closable={isSelected}
                  onClose={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    const valueToToggle = each?.value;
                    setSelectedDiagnosis(
                      selectedDiagnosis.filter(
                        (item) =>
                          item?.symptomes !== valueToToggle &&
                          item?.value !== valueToToggle
                      )
                    );
                  }}
                  onClick={() => {
                    if (isSelected) return;
                    const valueToToggle = each?.value;
                    setSelectedDiagnosis([
                      ...selectedDiagnosis,
                      {
                        symptomes: valueToToggle,
                        id: each?.id,
                        value: each?.value,
                      },
                    ]);
                  }}
                >
                  {each?.value}
                </Tag>
              );
            })}
          </div>
        );
      }
    });
    return result;
  }, [selectedDiagnosis, diagnosisSuggestions, diagnosisTagList]);

  const _renderLabTestTags = useCallback(() => {
    const idsToExclude = new Set(
      mostUsedLabTests.map(item => item.data.id)
    );
    const filteredLabTests = labTest?.filter(
      (each) => !idsToExclude.has(each?.id)
    );

    return filteredLabTests?.map((each, index) => (
      <Tag
        key={index + each?.id}
        style={{ cursor: "pointer", fontSize: "16px" }}
        className="m-1 "
        color={""}
        value={each?.name}
        onClick={() => {
          if (labTest?.some(item => item.id === each?.id)) {
            handleRemoveLabTest(each?.id);
          } else {
            setLabTest(prev => [...prev, each].filter(Boolean));
          }
        }}
      >
        {each?.name}
      </Tag>
    ));
  }, [labTest, mostUsedLabTests, handleRemoveLabTest]);

  const _isAllStepValid = useCallback(() => {
    return (
      validateSection('clinic-notes') &&
      validateSection('medicines') &&
      validateSection('follow-up')
    );
  }, [validateSection]);


  function highlightMatch(text, query) {
    const regex = new RegExp(`(${query})`, "gi");
    const parts = text.split(regex);
    return (
      <span>
        {parts.map((part, i) =>
          part.toLowerCase() === query.toLowerCase() ? (
            <span key={`${part}-${i}`} style={{ fontWeight: '800' }}>{part}</span>
          ) : (
            <span key={`${part}-${i}`}>{part}</span>
          )
        )}
      </span>
    );
  }

  const medicineOptions = options.map((opt) => {
    const conf = opt.data?.confidence;
    const confFormatted = (conf !== undefined && conf !== null && !isNaN(conf))
      ? `${Math.round(conf > 1 ? conf : conf * 100)}%`
      : null;
    return {
      value: opt.value,
      title: "", // suppresses AntD's auto-generated native tooltip/popover on hover
      label: (
        <span
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            width: '100%',
            overflow: 'hidden',
          }}
        >
          <span
            style={{
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              minWidth: 0,
            }}
          >
            {highlightMatch(opt.value, value)}
          </span>
          {confFormatted && (
            <span
              className="emr-suggestion-confidence"
              style={{ marginLeft: 8, flexShrink: 0 }}
            >
              {confFormatted}
            </span>
          )}
        </span>
      ),
      data: opt.data,
    };
  });

  const areAllEmrSettingsDisabled = useCallback(() => {
    if (emrSettingsLoading || !emrSettings || Object.keys(emrSettings).length === 0) {
      return false;
    }

    return Object.keys(emrSettings).every(key =>
      emrSettings[key]?.show === false
    );
  }, [emrSettings, emrSettingsLoading]);

  const handleExitWithoutSaving = useCallback(() => {
    const currentPatientId = patient?.id || safeJsonParse(sessionStorage.getItem('patientData'))?.id;
    const storedTab = sessionStorage.getItem("selectedTab") || location?.state?.selectedTab || 'Recent';
    if (currentPatientId) {
      navigate(`/patient-profile/details?patientId=${currentPatientId}&selectedTab=${storedTab}`);
    } else {
      navigate(`/patient-profile/details?selectedTab=${storedTab}`);
    }
  }, [navigate, patient, location?.state?.selectedTab]);

  // Removed duplicate diagnostic search useEffect — handleDiagnosticSearchChange already debounces

  const handleMedicineSearch = useCallback(async (searchTerm) => {
    if (!searchTerm || searchTerm.length < 2) {
      setMedicineSearchResults([]);
      return;
    }

    setMedicineSearchLoading(true);
    try {
      const doctorId = localStorage.getItem('selectedDoctor') || dataValue?.dataState?.selectedDoctor;

      if (!doctorId) {
        message.error("Doctor ID not found");
        return;
      }

      let normalizedResults = [];

      try {
        const results = await searchMedicinesApi(doctorId, searchTerm, { limit: 50 });

        if (results && Array.isArray(results)) {
          normalizedResults = results.map((medicine) => ({
            ...medicine,
            product_name: medicine.product_name || medicine.label || "",
            composition_name: medicine.composition_name || medicine.generic_name || "",
            drug_form: medicine.drug_form || medicine.dosage_form || medicine.category || "",
          }));
        }
      } catch (tsxError) {
        console.warn("TSX medicine search API failed, falling back to legacy API:", tsxError);
      }

      // if (normalizedResults.length === 0) {
      //   const params = {
      //     doctor_id: doctorId,
      //   };
      //   if (searchTerm?.length) {
      //     params["search"] = searchTerm;
      //   }

      //   const response = await axios.get(`/apiV1/medicine-catlog/`, { params });

      //   if (response.data && Array.isArray(response.data)) {
      //     normalizedResults = response.data.map((medicine) => ({
      //       ...medicine,
      //       product_name: medicine.product_name || medicine.label || "",
      //       composition_name: medicine.composition_name || medicine.generic_name || "",
      //       drug_form: medicine.drug_form || medicine.dosage_form || medicine.category || "",
      //     }));
      //   }
      // }

      setMedicineSearchResults(normalizedResults);
      if (process.env.NODE_ENV === 'development') {
        console.log('Medicine search results:', normalizedResults);
      }
    } catch (error) {
      console.error("Error searching medicines:", error);
      message.error("Failed to search medicines");
      setMedicineSearchResults([]);
    } finally {
      setMedicineSearchLoading(false);
    }
  }, [dataValue?.dataState?.selectedDoctor, setMedicineSearchResults, setMedicineSearchLoading]);

  const handleCompositionSearch = useCallback(async (searchTerm) => {
    if (!searchTerm || searchTerm.length < 2) {
      setCompositionSearchResults([]);
      return;
    }

    setCompositionSearchLoading(true);
    try {
      const response = await axios.get(
        `/apiV1/medicine-composition/?search=${searchTerm}`
      );



      if (response.data && Array.isArray(response.data)) {
        setCompositionSearchResults(response.data);
      } else {
        setCompositionSearchResults([]);
      }
    } catch (error) {
      console.error("Error searching compositions:", error);
      message.error("Failed to search compositions");
      setCompositionSearchResults([]);
    } finally {
      setCompositionSearchLoading(false);
    }
  }, [setCompositionSearchResults, setCompositionSearchLoading]);

  const saveNewComposition = async (compositionName) => {
    try {
      const payload = {
        composition_name: compositionName
      };

      const response = await axios.post(
        '/apiV1/medicine-composition/',
        payload
      );

      return response.data;
    } catch (error) {
      console.error("Error saving composition:", error);
      throw error;
    }
  };

  const _handleSelectMedicineFromSearch = (medicine) => {
    addNewDrugForm.setFieldsValue({
      product_name: medicine.product_name || "",
      manufacturer: medicine.manufacturer || "",
      drug_form: medicine.drug_form || "",
      composition_name: medicine.composition_name || "",
      // Note: The API response doesn't include all fields, so we'll populate what we have
      shedule: "",
      therapeutic_class: "",
      prescription: "",
      route_of_administration: "",
      intake: "",
      storage: ""
    });

    setMedicineSearchResults([]);
  };

  const _handleSelectCompositionFromSearch = (composition) => {
    addNewDrugForm.setFieldsValue({
      composition_name: composition.composition_name || ""
    });

    setCompositionSearchResults([]);
    setCompositionSearchField("");
  };

  const hasMedicineDisplayData = (medicine) => Boolean(
    (medicine?.drug_name || medicine?.product_name || medicine?.name)?.toString().trim()
  );

  const visiblePrescriptionEntries = (prescription || [])
    .map((medicine, originalIndex) => ({ medicine, originalIndex }))
    .filter(({ medicine }) => hasMedicineDisplayData(medicine));

  const visiblePrescription = visiblePrescriptionEntries.map(({ medicine }) => medicine);

  const previewInvestigations = useMemo(() => {
    return (Array.isArray(investigations) ? investigations : [])
      .filter((inv) => inv?.parameter && inv.parameter.trim() !== '')
      .map((inv) => {
        const past_results = (pastDateColumns || [])
          .map((col) => ({
            date: col.date?.isValid?.() ? col.date.format('DD MMM YYYY') : '',
            value: inv[`past_result_${col.id}`] || '',
          }))
          .filter((pr) => pr.value && String(pr.value).trim() !== '');

        return {
          ...inv,
          past_results,
        };
      });
  }, [investigations, pastDateColumns]);

  return (
    <div
      className={
        previewModal
          ? "th-prescription-route-root th-prescription-route-root--preview"
          : ""
      }
    >
      {prescriptionPageLoading && !previewModal ? (
        <PrescriptionPageSkeleton />
      ) : previewModal ? (

        <PrescriptionViewStep
          appointment_number={patient?.appointment_number}
          patient={patient}
          doctor={dataValue?.dataState?.selectedDoctorDetails}
          vitalSigns={vitalSign}
          calculatorConfigs={calculatorConfigs}
          vitalSettingRows={vitalSettingRows}
          diagnosis={selectedDiagnosis?.map((e) => e?.symptomes || e?.name || e?.label || e?.value || '').filter(Boolean)}
          summary={summaryText}
          prescription={visiblePrescription}
          clinicDetails={dataValue?.dataState?.selectedBranchDetails}
          instruction={instruction}
          tests={(labTest || []).map((each) => typeof each === 'string' ? each : (each?.name || each?.label || '')).filter(Boolean)}
          investigations={previewInvestigations}
          findings={findings || []}
          observations={[]}
          medicalHistory={(selectedMedicalHistoryMostUsed || []).map((item) => typeof item === 'string' ? item : (item?.label || item?.name || item?.medicalHistory || '')).filter(Boolean)}
          medicinalNote={medicinalNote?.note || (typeof medicinalNote === 'string' ? medicinalNote : null)}
          symptoms={selectedSymptoms?.map((each) => {
            const severityData = symptomSeverityData[each?.id];
            const symptomName = each?.symptomes || each?.name || each?.label || "";

            if (!severityData || Object.keys(severityData).length === 0) {
              return symptomName;
            }

            const hasValidSeverityData =
              (severityData?.facing_since !== undefined && severityData.facing_since.toString().trim() !== '') ||
              (severityData?.severity && severityData.severity.trim() !== '') ||
              (severityData?.note && severityData.note.trim() !== '');

            if (!hasValidSeverityData) {
              return symptomName;
            }

            const severityParts = [];

            if (severityData?.facing_since !== undefined && severityData.facing_since.toString().trim() !== '') {
              severityParts.push(`Suffering since ${severityData.facing_since} days`);
            }

            if (severityData?.severity && severityData.severity.trim() !== '') {
              severityParts.push(severityData.severity);
            }

            if (severityData?.note && severityData.note.trim() !== '') {
              severityParts.push(`Note: ${severityData.note}`);
            }

            return severityParts.length > 0
              ? `${symptomName} (${severityParts.join(", ")})`
              : symptomName;
          })}
          revisit={
            selectedFollowUp !== null && selectedFollowUp !== undefined
              ? (selectedFollowUp !== -1
                ? getFollowUpDisplayText(selectedFollowUp, selectedDate)
                : (selectedDate && selectedDate.isValid() ? `On ${selectedDate.format("DD MMM YYYY (dddd)")}${selectedDate.hour() !== 0 || selectedDate.minute() !== 0 ? ` at ${selectedDate.format("hh:mm A")}` : ""}` : ""))
              : ""
          }
          settings={settings}
          followupNote={followupNote}
          date={format("D MMMM, YYYY")}
          editAgain={() => {
            setPreviewModal(false);
          }}
          onSubmit={onSubmit}
          handlePrintAndSave={handlePrintAndSave}
          prescriptionId={prescriptionId}
          saveAsTemplate={saveAsTemplate}
          nameModal={nameModal}
          setNameModal={setNameModal}
          templateLoading={templateLoading}
          templateAdded={templateAdded}
          submitLoading={submitLoading}
          referredDoctor={referredDoctor}
          setReferredDoctor={setReferredDoctor}
          advice={advice}
        />
      ) : (
        <div className="position-relative prescrpition-main-container" style={{ height: '100%', overflow: 'visible', display: 'flex', flexDirection: 'column', background: '#F1F5F9' }}>
          {/* Main Header Card Container */}
          <div className="prescription-sticky-patient-toolbar" style={{ width: "100%", minHeight: "113px", height: "auto", padding: "20px 20px 10px 20px", background: "#F1F5F9", flexShrink: 0, boxSizing: "border-box" }}>
            <div className="prescription-sticky-patient-toolbar__card d-flex justify-content-between align-items-center" style={{ width: "100%", minHeight: "83px", height: "auto", background: '#FFFFFF', borderRadius: '12px', padding: '12px 16px', boxSizing: 'border-box', border: '1px solid #E2E8F0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', gap: '12px', flexWrap: 'nowrap' }}>
              <div className="emr-header-patient-info" style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1, minWidth: 0, overflow: 'hidden' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                  {/* Circular Avatar */}
                  <div style={{ width: "48px", height: "48px", borderRadius: "500px", background: "linear-gradient(135deg, #60A5FA 0%, #3B82F6 100%)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, padding: "10px", boxSizing: "border-box" }}>
                    <span style={{ fontFamily: "Roboto, sans-serif", fontWeight: 700, fontSize: "16px", lineHeight: "100%", letterSpacing: "-0.02em", color: "#FFFFFF", width: "25px", height: "19px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      {patient?.first_name ? patient?.first_name.charAt(0).toUpperCase() : ""}{patient?.last_name ? patient?.last_name.charAt(0).toUpperCase() : ""}
                    </span>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: "5px", justifyContent: "center", minWidth: 0, overflow: "hidden" }}>
                    {/* Name with edit icon */}
                    <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
                      <Typography.Text style={{ color: "#004B8F", fontFamily: "Roboto, sans-serif", fontSize: "16px", fontWeight: 700, lineHeight: "100%", letterSpacing: "-0.02em", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", textTransform: "capitalize" }}>
                        {[
                          patient?.first_name ?? "",
                          patient?.last_name ?? "",
                        ].join(" ").trim().toLowerCase()}
                      </Typography.Text>
                      <div style={{ position: "relative", width: "17px", height: "17px", flexShrink: 0 }}>
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 512" style={{ position: "absolute", top: "2.83px", left: "2.13px", width: "13.8125px", height: "11.6875px", cursor: "pointer", opacity: 1 }} fill="#004B8F">
                          <path d="M224 256A128 128 0 1 0 224 0a128 128 0 1 0 0 256zm-45.7 48C79.8 304 0 383.8 0 482.3C0 498.7 13.3 512 29.7 512H322.8c-3.1-8.8-3.7-18.4-1.4-27.8l15-60.1c2.8-11.3 8.6-21.5 16.8-29.7l40.3-40.3c-32.1-31-75.7-50.1-123.9-50.1H178.3zm435.5-68.3c-15.6-15.6-40.9-15.6-56.6 0l-61.1 61.1-18.3-18.3c-15.6-15.6-40.9-15.6-56.6 0s-15.6 40.9 0 56.6l46.6 46.6c15.6 15.6 40.9 15.6 56.6 0l89.4-89.4c15.6-15.6 15.6-40.9 0-56.6z" />
                        </svg>
                      </div>
                    </div>

                    {/* Gender | Age */}
                    <Typography.Text style={{ fontFamily: "Roboto, sans-serif", fontWeight: 400, fontSize: "12px", color: "#64748B", lineHeight: "100%", letterSpacing: "-0.02em" }}>
                      {patient?.gender || patient?.sex ? (patient?.gender || patient?.sex).charAt(0).toUpperCase() + (patient?.gender || patient?.sex).slice(1).toLowerCase() : ""}
                      {(patient?.gender || patient?.sex) && " | "}
                      {patient?.date_of_birth ? calculateAge(patient?.date_of_birth) :
                        patient?.dob ? calculateAge(patient?.dob) :
                          patient?.age ? `${String(patient.age).split('.')[0]} yrs` : 'N/A'}
                    </Typography.Text>

                    {/* Doctor Name */}
                    <Typography.Text style={{ fontFamily: "Roboto, sans-serif", fontWeight: 400, fontSize: "12px", color: "#64748B", lineHeight: "100%", letterSpacing: "-0.02em", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                      Consultation with Dr. {selectedDoctorDetails?.user?.first_name || selectedDoctorDetails?.first_name || dataValue?.dataState?.selectedDoctorDetails?.user?.first_name || dataValue?.dataState?.selectedDoctorDetails?.first_name || ""} {selectedDoctorDetails?.user?.last_name || selectedDoctorDetails?.last_name || dataValue?.dataState?.selectedDoctorDetails?.user?.last_name || dataValue?.dataState?.selectedDoctorDetails?.last_name || ""}
                    </Typography.Text>
                  </div>
                </div>

                <AbhaLinkedBadge patient={patient} />
              </div>

              <div className="emr-header-toolbar prescription-toolbar-scroll-container" style={{ flexShrink: 0, maxWidth: '100%', paddingBottom: '4px' }}>
                <Space size="middle" wrap style={{ display: 'flex', flexWrap: 'wrap' }}>
                  <Popconfirm
                    title="Save changes as draft before exiting?"
                    okText="Yes, Save Draft"
                    cancelText="No, Exit Without Saving"
                    onConfirm={async () => {
                      await saveDraft({ force: true });
                      handleExitWithoutSaving();
                    }}
                    onCancel={handleExitWithoutSaving}
                  >
                    <Button className="prescription-toolbar-btn prescription-figma-toolbar-btn" size="large" icon={<SaveOutlined />} style={{ width: "142px", height: "39px", gap: "10px", borderRadius: "10px", color: "#0F172A", border: "1px solid #BFDBFE", background: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "400", fontSize: "16px", opacity: 1 }}>
                      Save Draft
                    </Button>
                  </Popconfirm>
                  {/* Anatomy button commented out as requested */}
                  {/* <Button className="prescription-toolbar-btn prescription-figma-toolbar-btn" size="large" icon={<UserOutlined />} style={{ width: "138px", height: "40px", gap: "10px", padding: "8px 20px", borderRadius: "10px", borderWidth: "1px", color: "#0F172A", border: "1px solid #BFDBFE", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "400", fontSize: "16px", opacity: 1 }} onClick={() => setShowAnatomyDrawer(true)}>
                    Anatomy
                  </Button> */}
                  <Button className="prescription-toolbar-btn prescription-figma-toolbar-btn" size="large" icon={<FilePdfOutlined />} style={{ width: "172px", height: "40px", gap: "10px", padding: "8px 20px", borderRadius: "10px", borderWidth: "1px", color: "#0F172A", border: "1px solid #BFDBFE", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "400", fontSize: "16px", opacity: 1 }} onClick={() => setTemplateDrawer(true)}>
                    Use Template
                  </Button>
                  <Button className="emr-settings-btn prescription-toolbar-btn" size="large" icon={<SettingOutlined />} style={{ width: "170px", height: "40px", gap: "10px", padding: "8px 20px", borderRadius: "10px", borderWidth: "1px", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "400", fontSize: "16px", opacity: 1 }} onClick={openEmrSettingsDrawer}>
                    EMR Settings
                  </Button>
                  <Button
                    type="primary"
                    className="prescription-toolbar-btn prescription-toolbar-btn--primary prescription-figma-submit-print"
                    size="large"
                    icon={<PrinterOutlined style={{ fontSize: "18px" }} />}
                    style={{ width: "174px", height: "40px", gap: "10px", padding: "8px 20px", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "500", opacity: 1 }}
                    onClick={handleSubmit}
                    disabled={areAllEmrSettingsDisabled()}
                  >
                    Preview
                  </Button>
                </Space>
              </div>
            </div>
          </div>

          <div className="d-flex w-100" style={{ flex: 1, minHeight: 0, background: '#F1F5F9' }}>

            <div className="emr-timeline-layout" style={{ alignItems: 'stretch', width: '100%' }}>
              {/* Single Column Layout - Timeline will be at bottom */}
              <div className="scrollable-content-container emr-accordions-column" style={{ flex: 1, paddingLeft: '0', display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0, background: '#F1F5F9' }}>
                <div
                  ref={scrollContainerRef}
                  className="scroll-spy-container"
                  style={{ flex: 1, overflowY: 'auto', padding: '10px 20px 24px 20px', minHeight: 0, background: '#F1F5F9' }}
                >
                  {/* Connector: line extends from triangle through banner down to Medical History border */}
                  <div style={{ display: 'flex', alignItems: 'stretch' }}>
                    {/* Left: connector line with downward triangle at top */}
                    <div style={{ width: '80px', flexShrink: 0, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                      {/* SVG Triangle with 2px flat tip to merge flawlessly with the 2px line below */}
                      <svg width="12" height="8" viewBox="0 0 12 8" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ flexShrink: 0, display: 'block' }}>
                        <path d="M0 0 H12 L7 8 H5 Z" fill="#94a3b8" />
                      </svg>
                      <div style={{ width: '2px', flex: 1, background: '#94a3b8' }}></div>
                    </div>
                    {/* Right: Banner + Medical History stacked vertically */}
                    <div style={{ flex: 1, paddingLeft: '10px', display: 'flex', flexDirection: 'column' }}>
                      {/* Follow-up Alert Banner */}
                      <div style={{ width: '100%', height: '50px', padding: '0 10px', background: '#FFFBEB', border: '1px solid #F59E0B', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'flex-start', gap: '10px', boxSizing: 'border-box', flexShrink: 0 }}>
                        <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#F59E0B', flexShrink: 0 }}></span>
                        <span style={{ fontFamily: 'Roboto, sans-serif', fontSize: '14px', fontWeight: 400, color: '#92400E', lineHeight: '100%', letterSpacing: '-0.02em' }}>
                          {(() => {
                            const followUpDate = patient?.follow_up_date || patient?.next_follow_up;
                            const isFollowUp = patient?.is_followup || patient?.appointment_type === 'follow-up';
                            const today = dayjs().startOf('day');

                            if (isFollowUp && followUpDate) {
                              const scheduledDate = dayjs(followUpDate);
                              const daysDiff = scheduledDate.diff(today, 'days');

                              if (daysDiff === 0) {
                                return `Today's Follow-up: Scheduled for ${scheduledDate.format("DD/MM/YYYY")}`;
                              } else if (daysDiff < 0) {
                                return `Follow-up missed by ${Math.abs(daysDiff)} days - Scheduled for ${scheduledDate.format("DD/MM/YYYY")}`;
                              } else {
                                return `Follow-up scheduled for ${scheduledDate.format("DD MMM YYYY (dddd)")}`;
                              }
                            }

                            return `Today's Follow-up: Scheduled for ${dayjs().format("DD/MM/YYYY")}`;
                          })()}
                        </span>
                      </div>
                      {/* Spacer to extend connector line to Medical History border */}
                      <div style={{ height: '12px', flexShrink: 0 }}></div>
                    </div>
                  </div>
                  {/* Accordions — full width, no connector line */}
                  <div id="clinic-notes" ref={clinicNotesRef} className="section-container" style={{ marginTop: 0, display: 'flex', flexDirection: 'column' }}>
                    {getEmrSetting('medical_history', 'show') && (
                      <EMRMedicalHistoryAccordionJSX
                        ref={medicalHistoryRef}
                        isOpen={openSubSections.has("medical-history")}
                        onToggle={() => toggleSubSection('medical-history')}
                        onClose={async (e) => {
                          closeSubSection(e, 'medical-history');
                          if (selectedDoctor) {
                            try {
                              await saveMedicalHistorySectionStateApi(String(selectedDoctor), {
                                patient_id: patient?.id,
                                appointment_id: patient?.appointment_id,
                                section_data: {
                                  selected_chips: selectedMedicalHistoryMostUsed || [],
                                  custom_entries: [],
                                  modal_data: {},
                                }
                              });
                            } catch (err) {
                              console.warn('Medical history section save failed on close', err);
                            }
                          }
                        }}
                        doctorId={selectedDoctor}
                        patientId={patient?.id}
                        appointmentId={patient?.appointment_id}
                        previewItems={selectedMedicalHistoryMostUsed}
                        onSelectChip={_addMedicalHistorySelected}
                        onRemoveChip={async (chip) => {
                          const chipId = typeof chip === 'object' && chip !== null && chip.id ? chip.id : (typeof chip === 'object' && chip !== null ? (chip.label || chip.name) : chip);
                          const chipClean = cleanMedicalHistoryLabel(typeof chip === 'object' && chip !== null ? (chip.label || chip.name || '') : String(chip)).toLowerCase().trim();
                          const chipCat = typeof chip === 'object' && chip !== null ? (chip.category_id || chip.category || '') : '';
                          const chipPrefix = (String(typeof chip === 'object' && chip !== null ? (chip.label || chip.name || '') : chip).match(/^([^:]+):/) || [])[1]?.trim().toLowerCase() || '';

                          const filterFn = (item) => {
                            const itemId = typeof item === 'object' && item !== null && item.id ? item.id : (typeof item === 'object' && item !== null ? (item.label || item.name) : item);
                            if (chipId && itemId && String(itemId) === String(chipId)) return false;

                            const itemRaw = typeof item === 'object' && item !== null ? (item.label || item.name || '') : String(item);
                            const itemClean = cleanMedicalHistoryLabel(itemRaw).toLowerCase().trim();
                            const itemCat = typeof item === 'object' && item !== null ? (item.category_id || item.category || '') : '';
                            const itemPrefix = (itemRaw.match(/^([^:]+):/) || [])[1]?.trim().toLowerCase() || '';

                            const sameCategory = (chipCat && itemCat && chipCat === itemCat) || (chipPrefix && itemPrefix && chipPrefix === itemPrefix) || (!chipCat && !itemCat && !chipPrefix && !itemPrefix);
                            if (sameCategory && chipClean && itemClean && chipClean === itemClean) return false;

                            return true;
                          };

                          setSelectedMedicalHistoryMostUsed((prev) => (Array.isArray(prev) ? prev.filter(filterFn) : []));
                          setSavedMedicalHistoryMostUsed((prev) => (Array.isArray(prev) ? prev.filter(filterFn) : []));
                        }}
                        onClearAll={async () => {
                          setSelectedMedicalHistoryMostUsed([]);
                          setSavedMedicalHistoryMostUsed([]);
                          message.success({ content: "Medical History cleared", key: "clear-all-msg" });
                        }}
                        emrSuggestions={emrSuggestions}
                        medicalHistorySaving={medicalHistorySaving}
                        selectedSymptoms={selectedSymptoms}
                        selectedDiagnosis={selectedDiagnosis}

                        // ✅ ADDing this
                        onPastMedicalHistory={(e) => {
                          if (e) e.stopPropagation();
                          setPastSectionModal({ open: true, section: 'medical-history', title: 'Medical History', data: [], loading: true });
                          fetchHistoryData()
                            .then(res => {
                              const data = (res || []).map(r => {
                                // Medical history can be stored at the root or inside the prescription blob
                                const rawHistory = r.medical_history || r.prescription?.medical_history || [];
                                const items = parseMedicalHistoryItems(rawHistory);
                                return {
                                  date: moment(r.created_at).format('D MMMM YYYY'),
                                  doctor: r.doctor?.name || null,
                                  items,
                                };
                              }).filter(r => r.items.length > 0).slice(0, 5);
                              setPastSectionModal(s => ({ ...s, data, loading: false }));
                            })
                            .catch(() => setPastSectionModal(s => ({ ...s, loading: false })));
                        }}

                        {...getCrossRecProps('medical-history')}
                      />
                    )}

                    {getEmrSetting('vitals', 'show') && (
                      <EMRAccordion
                        ref={vitalSignsRef}
                        sectionId="vital-signs"
                        variant="vital-signs"
                        isOpen={openSubSections.has("vital-signs")}
                        onToggle={() => toggleSubSection("vital-signs")}
                        header={
                          <EMRAccordionHeader
                            title="Vitals Signs"
                            icon={<i className="fas fa-heartbeat"></i>}
                            isOpen={openSubSections.has("vital-signs")}
                            onClose={(e) => {
                              closeSubSection(e, 'vital-signs');
                            }}
                            actions={
                              <Button
                                type="default"
                                className="vital-signs-settings-btn"
                                shape="circle"
                                icon={<SettingOutlined />}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  openVitalSettingsModal();
                                }}
                                aria-label="Vitals settings"
                              />
                            }
                            collapsedActions={
                              (vitalSign.weight || vitalSign.height || vitalSign.temperature || vitalSign.pulse || vitalSign.respiratory_rate || vitalSign.spo2 || vitalSign.low_bp || vitalSign.high_bp || vitalSign.glucose_level || vitalSign.head_circumference || vitalSign.waist || vitalSign.hip || vitalSign.blood_group || ((isVitalCalculatorEnabled(calculatorConfigs, 'bmi') && vitalSign.bmi) || (isVitalCalculatorEnabled(calculatorConfigs, 'bsa') && vitalSign.bsa)) || vitalSign.waist_hip || vitalSign.quicki || vitalSign.child || vitalSign.meld || vitalSign.egfr || vitalSign.lmp || vitalSign.edo || vitalSign.menstrual || vitalSign.temperature_method || vitalSign.bp_position) ? (
                                <Button
                                  className="medical-history-action-btn"
                                  icon={<i className="fas fa-eraser" />}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setVitalSign({
                                      weight: "",
                                      weight_unit: "",
                                      high_bp: "",
                                      low_bp: "",
                                      temperature: "",
                                      temperature_unit: "",
                                      pulse: "",
                                      respiratory_rate: "",
                                      height: "",
                                      height_unit: "",
                                      menstrual: "",
                                      glucose_level: "",
                                      blood_group: "",
                                      referred_by: "",
                                      spo2: "",
                                      bp_unit: "",
                                      bp_position: "",
                                      head_circumference: "",
                                      waist: "",
                                      hip: "",
                                      head_circumference_unit: "",
                                      waist_unit: "",
                                      hip_unit: "",
                                      bmi: "",
                                      bsa: "",
                                      waist_hip: "",
                                      quicki: "",
                                      child: "",
                                      meld: "",
                                      egfr: "",
                                      lmp: null,
                                      edo: null,
                                      medical_history_hindi: "",
                                      clinical_examination: "",
                                      diet_preferences: "",
                                      activity_level: "",
                                      notes: "",
                                    });
                                    vitalsForm?.resetFields();
                                  }}
                                >
                                  Clear all
                                </Button>
                              ) : null
                            }
                            ariaLabel="Close vitals section"
                            isEmpty={!(vitalSign.weight || vitalSign.height || vitalSign.temperature || vitalSign.pulse || vitalSign.respiratory_rate || vitalSign.spo2 || vitalSign.low_bp || vitalSign.high_bp || vitalSign.glucose_level || vitalSign.head_circumference || vitalSign.waist || vitalSign.hip || vitalSign.blood_group || ((isVitalCalculatorEnabled(calculatorConfigs, 'bmi') && vitalSign.bmi) || (isVitalCalculatorEnabled(calculatorConfigs, 'bsa') && vitalSign.bsa)) || vitalSign.waist_hip || vitalSign.quicki || vitalSign.child || vitalSign.meld || vitalSign.egfr || vitalSign.lmp || vitalSign.edo || vitalSign.menstrual || vitalSign.temperature_method || vitalSign.bp_position)}
                          />
                        }
                        collapsedContent={
                          (() => {
                            const isRowVisible = (id) => (vitalSettingRows || []).every(r => r.id !== id || r.visible !== false);

                            const isValidVital = (field, val) => {
                              return val !== "" && val !== null && val !== undefined && String(val).trim() !== "";
                            };

                            const chips = [];

                            if (isRowVisible('weight') && isValidVital('weight', vitalSign.weight)) {
                              const unit = vitalSign.weight_unit ? ` ${vitalSign.weight_unit}` : "";
                              chips.push({ label: 'Weight', value: `${vitalSign.weight}${unit}` });
                            }
                            if (isRowVisible('height') && isValidVital('height', vitalSign.height)) {
                              const unit = vitalSign.height_unit ? ` ${vitalSign.height_unit}` : "";
                              chips.push({ label: 'Height', value: `${vitalSign.height}${unit}` });
                            }
                            if (isRowVisible('temperature') && isValidVital('temperature', vitalSign.temperature)) {
                              const unit = vitalSign.temperature_unit ? ` ${vitalSign.temperature_unit}` : "";
                              chips.push({ label: 'Temperature', value: `${vitalSign.temperature}${unit}` });
                            }
                            if (isRowVisible('pulse') && isValidVital('pulse', vitalSign.pulse)) {
                              chips.push({ label: 'Pulse', value: `${vitalSign.pulse} bpm` });
                            }
                            if ((isRowVisible('respiratory_rate') || isRowVisible('rr')) && isValidVital('respiratory_rate', vitalSign.respiratory_rate)) {
                              chips.push({ label: 'RR', value: `${vitalSign.respiratory_rate} bpm` });
                            }
                            if (isRowVisible('spo2') && isValidVital('spo2', vitalSign.spo2)) {
                              chips.push({ label: 'SpO2', value: `${vitalSign.spo2}%` });
                            }
                            if (isRowVisible('bp') && (isValidVital('low_bp', vitalSign.low_bp) || isValidVital('high_bp', vitalSign.high_bp))) {
                              const unit = vitalSign.bp_unit ? ` ${vitalSign.bp_unit}` : "";
                              const bpPosStr = vitalSign.bp_position ? ` (${vitalSign.bp_position.charAt(0).toUpperCase() + vitalSign.bp_position.slice(1)})` : "";
                              const highStr = isValidVital('high_bp', vitalSign.high_bp) ? vitalSign.high_bp : "-";
                              const lowStr = isValidVital('low_bp', vitalSign.low_bp) ? vitalSign.low_bp : "-";
                              chips.push({ label: 'BP', value: `${highStr}/${lowStr}${unit}${bpPosStr}` });
                            }

                            if ((isRowVisible('lmp') || isVitalCalculatorEnabled(calculatorConfigs, 'lmp')) && vitalSign.lmp) {
                              const lmpVal = typeof vitalSign.lmp === 'object' && vitalSign.lmp?.value ? vitalSign.lmp.value : vitalSign.lmp;
                              if (lmpVal && lmpVal !== 'Invalid Date' && dayjs(lmpVal).isValid() && !dayjs(lmpVal).isAfter(dayjs().endOf('day'))) {
                                chips.push({ label: 'LMP', value: dayjs(lmpVal).format('DD/MM/YYYY') });
                              }
                            }
                            if ((isVitalCalculatorEnabled(calculatorConfigs, 'edo') || isRowVisible('edo')) && vitalSign.edo) {
                              const edoVal = typeof vitalSign.edo === 'object' && vitalSign.edo?.value ? vitalSign.edo.value : vitalSign.edo;
                              if (edoVal && edoVal !== 'Invalid Date' && dayjs(edoVal).isValid()) {
                                chips.push({ label: 'EDO', value: dayjs(edoVal).format('DD/MM/YYYY') });
                              } else if (edoVal && edoVal !== 'Invalid Date') {
                                chips.push({ label: 'EDO', value: String(edoVal) });
                              }
                            }

                            if (isRowVisible('glucose_level') && isValidVital('glucose_level', vitalSign.glucose_level)) {
                              chips.push({ label: 'Glucose', value: `${vitalSign.glucose_level} mg/dL` });
                            }
                            if (isRowVisible('head_circumference') && isValidVital('head_circumference', vitalSign.head_circumference)) {
                              const unit = vitalSign.head_circumference_unit ? ` ${vitalSign.head_circumference_unit}` : "";
                              chips.push({ label: 'Head Circ', value: `${vitalSign.head_circumference}${unit}` });
                            }
                            if (isRowVisible('waist') && isValidVital('waist', vitalSign.waist)) {
                              const unit = vitalSign.waist_unit ? ` ${vitalSign.waist_unit}` : "";
                              chips.push({ label: 'Waist', value: `${vitalSign.waist}${unit}` });
                            }
                            if (isRowVisible('hip') && isValidVital('hip', vitalSign.hip)) {
                              const unit = vitalSign.hip_unit ? ` ${vitalSign.hip_unit}` : "";
                              chips.push({ label: 'Hip', value: `${vitalSign.hip}${unit}` });
                            }

                            if ((isRowVisible('temperature_method') || vitalSign.temperature_method) && vitalSign.temperature_method && vitalSign.temperature_method !== "") {
                              const methodLabels = {
                                axillary: "Axillary (Armpit)",
                                oral: "Oral (Mouth)",
                                tympanic: "Tympanic (Ear)",
                                temporal: "Temporal (Forehead)",
                                rectal: "Rectal"
                              };
                              const methodKey = String(vitalSign.temperature_method).toLowerCase();
                              chips.push({ label: 'Temp Method', value: methodLabels[methodKey] || vitalSign.temperature_method });
                            }

                            if (isRowVisible('menstrual') && vitalSign.menstrual !== "" && vitalSign.menstrual != null && vitalSign.menstrual !== 0 && vitalSign.menstrual !== "0") {
                              chips.push({ label: 'Menstrual', value: `${vitalSign.menstrual} days` });
                            }
                            if (isRowVisible('blood_group') && vitalSign.blood_group && vitalSign.blood_group !== "") {
                              chips.push({ label: 'Blood Group', value: vitalSign.blood_group.toUpperCase() });
                            }

                            // Custom added vitals
                            (vitalSettingRows || [])
                              .filter(r => (r.isCustom || r.id?.startsWith('custom')) && r.visible !== false)
                              .forEach(customRow => {
                                const customVal = vitalSign[customRow.id];
                                if (customVal !== "" && customVal != null && customVal !== 0 && customVal !== "0") {
                                  const customUnit = customRow.unit && customRow.unit !== 'Unit' ? ` ${customRow.unit}` : '';
                                  chips.push({ label: customRow.label, value: `${customVal}${customUnit}` });
                                }
                              });

                            if (isVitalCalculatorEnabled(calculatorConfigs, 'bmi') && parseFloat(vitalSign.bmi) > 0) {
                              chips.push({ label: 'BMI', value: vitalSign.bmi });
                            }
                            if (isVitalCalculatorEnabled(calculatorConfigs, 'bsa') && parseFloat(vitalSign.bsa) > 0) {
                              chips.push({ label: 'BSA', value: `${vitalSign.bsa} m²` });
                            }
                            if (isVitalCalculatorEnabled(calculatorConfigs, 'waist_hip') && isRowVisible('waist') && isRowVisible('hip') && parseFloat(vitalSign.waist_hip) > 0 && vitalSign.waist && vitalSign.hip) {
                              chips.push({ label: 'WHR', value: vitalSign.waist_hip });
                            }
                            if (isVitalCalculatorEnabled(calculatorConfigs, 'quicki') && parseFloat(vitalSign.quicki) > 0) {
                              chips.push({ label: 'QUICKI', value: vitalSign.quicki });
                            }
                            if (isVitalCalculatorEnabled(calculatorConfigs, 'child') && vitalSign.child !== "" && vitalSign.child != null && vitalSign.child !== "0") {
                              chips.push({ label: 'Child-Pugh', value: vitalSign.child });
                            }
                            if (isVitalCalculatorEnabled(calculatorConfigs, 'meld') && vitalSign.meld !== "" && vitalSign.meld != null && vitalSign.meld !== "0") {
                              chips.push({ label: 'MELD', value: vitalSign.meld });
                            }
                            if (isVitalCalculatorEnabled(calculatorConfigs, 'egfr') && parseFloat(vitalSign.egfr) > 0) {
                              chips.push({ label: 'eGFR', value: `${vitalSign.egfr} mL/min` });
                            }

                            if (chips.length === 0) {
                              return null;
                            }

                            return (
                              <div className="vs-collapsed-content">
                                <div className="vs-collapsed-chips" style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', overflow: 'visible', width: '100%' }}>
                                  {chips.map((chip, idx) => (
                                    <span key={idx} className="vs-chip">
                                      <span className="vs-chip-label">{chip.label}</span>
                                      <span className="vs-chip-value">{chip.value}</span>
                                    </span>
                                  ))}
                                </div>
                                {vitalSignsMlRecommendations && vitalSignsMlRecommendations.length > 0 && (
                                  <div className="vs-ml-suggestions" style={{ marginTop: 8 }}>
                                    {vitalSignsMlRecommendations.slice(0, 3).map((rec, idx) => (
                                      <button
                                        key={idx}
                                        type="button"
                                        className="vs-chip vs-ml-chip"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setVitalSign(prev => ({ ...prev, [rec.vital_sign_id]: rec.recommended_value }));
                                          message.success(`Applied suggestion: ${rec.vital_sign_label || rec.vital_sign_id}`);
                                        }}
                                      >
                                        <span className="vs-chip-label">AI {rec.vital_sign_label || rec.vital_sign_id}</span>
                                        <span className="vs-chip-value">{rec.recommended_value}</span>
                                      </button>
                                    ))}
                                  </div>
                                )}
                              </div>
                            );
                          })()
                        }
                      >
                        <VitalSignsInlineForm
                          vitalSign={vitalSign}
                          setVitalSign={setVitalSign}
                          vitalSettingRows={vitalSettingRows}
                          calculatorConfigs={calculatorConfigs}
                          loading={vitalsLoading}
                          error={vitalsError}
                          onRetry={() => fetchPatientVitals()}
                          doctorId={selectedDoctor}
                          patientId={patient?.id}
                          appointmentId={patient?.appointment_id}
                          previousSectionsData={vitalSignsPreviousSectionsData}
                          onMlRecommendationsChange={handleVitalSignsMlRecommendationsChange}
                          patient={patient}
                        />
                      </EMRAccordion>
                    )}

                    {getEmrSetting('symptoms', 'show') && (
                      <EMRComplaintsAccordion
                        ref={complaintsRef}
                        isOpen={openSubSections.has("complaints")}
                        onGroupDropdownOpen={fetchComplaintsConfig}
                        onToggle={() => toggleSubSection('complaints')}
                        onClose={async (e) => {
                          closeSubSection(e, 'complaints');
                          if (selectedDoctor) {
                            try {
                              let storedPatientData = null;
                              try {
                                storedPatientData = JSON.parse(sessionStorage.getItem('patientData') || '{}');
                              } catch (_) {}
                              const resolvedPatientId = patient?.id || patientId || storedPatientData?.id || storedPatientData?.patient_id;
                              const resolvedAppointmentId = patient?.appointment_id || patient?.appointment || storedPatientData?.appointment_id || storedPatientData?.appointment || appointmentIdForDraft || "";
                              if (resolvedPatientId) {
                                await saveComplaintSectionStateApi(selectedDoctor, {
                                  patient_id: resolvedPatientId,
                                  appointment_id: resolvedAppointmentId,
                                  complaints_data: {
                                    selected_complaints: (selectedSymptoms || []).map((s, idx) => ({
                                      id: s?.id || `temp-${idx}`,
                                      label: s?.label || s?.symptomes || s?.name || (typeof s === 'string' ? s : ''),
                                      symptomes: s?.symptomes || s?.label || s?.name || (typeof s === 'string' ? s : ''),
                                      name: s?.name || s?.label || s?.symptomes || (typeof s === 'string' ? s : ''),
                                      category: s?.category || 'general',
                                      selected_at: s?.selected_at || new Date().toISOString(),
                                    })),
                                    custom_complaints: [],
                                    complaint_groups: [],
                                  },
                                  timestamp: new Date().toISOString(),
                                });
                              }
                            } catch (err) {
                              console.warn('Complaints section save failed on close', err);
                            }
                          }
                          _handleSaveDraftClick();
                        }}
                        searchValue={symptomFieldValue}
                        onSearchChange={setSymptomFieldValue}
                        onSearchFocus={loadComplaintsOnFocus}
                        onSearchSubmit={(value) => {
                          const trimmed = (value || '').trim();
                          if (!trimmed) return;
                          const exists = selectedSymptoms.some(s => (s?.symptomes || s?.label || s?.name || '').toLowerCase() === trimmed.toLowerCase());
                          let updated = selectedSymptoms;
                          if (!exists) {
                            updated = [...selectedSymptoms, { symptomes: trimmed, label: trimmed, name: trimmed, id: `complaint-${Date.now()}` }];
                            setSelectedSymptoms(updated);
                          }
                          setSymptomFieldValue("");
                          setSymptomOptions([]);

                          if (selectedDoctor) {
                            let storedPatientData = null;
                            try {
                              storedPatientData = JSON.parse(sessionStorage.getItem('patientData') || '{}');
                            } catch (_) {}
                            const patientIdVal = patient?.id || patientId || storedPatientData?.id || storedPatientData?.patient_id;
                            const appointmentIdVal = patient?.appointment_id || patient?.appointment || storedPatientData?.appointment_id || storedPatientData?.appointment || appointmentIdForDraft || "";
                            if (patientIdVal) {
                              saveComplaintSectionStateApi(selectedDoctor, {
                                patient_id: patientIdVal,
                                appointment_id: appointmentIdVal,
                                complaints_data: {
                                  selected_complaints: updated.map((s, idx) => ({
                                    id: s?.id || `temp-${idx}`,
                                    label: s?.label || s?.symptomes || s?.name || (typeof s === 'string' ? s : ''),
                                    symptomes: s?.symptomes || s?.label || s?.name || (typeof s === 'string' ? s : ''),
                                    name: s?.name || s?.label || s?.symptomes || (typeof s === 'string' ? s : ''),
                                    category: s?.category || 'general',
                                    selected_at: s?.selected_at || new Date().toISOString(),
                                  })),
                                  custom_complaints: [],
                                  complaint_groups: [],
                                },
                                timestamp: new Date().toISOString(),
                              }).catch(err => console.warn('[Complaints Selection Event] save-section-state notice:', err));
                            }
                          }
                        }}
                        searchOptions={(() => {
                          const selectedLabels = new Set(
                            selectedSymptoms.map(sd => (sd?.symptomes || sd?.label || sd?.name || '').toLowerCase().trim())
                          );
                          let opts = [..._symptomOptions];
                          const crossRecs = getCrossRecProps('complaints')?.crossRecommended || [];

                          // Merge cross-recommended items into search options when searching or in synonym mode
                          const existingVals = new Set(opts.map(o => (o.value || '').toLowerCase().trim()));
                          crossRecs.forEach(m => {
                            const mVal = (m.label || m.name || m.symptomes || '').trim();
                            const mValLower = mVal.toLowerCase();
                            if (!existingVals.has(mValLower)) {
                              if (symptomFieldValue && !isSynonymMode && !mValLower.includes(symptomFieldValue.toLowerCase().trim())) {
                                return;
                              }
                              const conf = getCanonicalConfidence('complaints', mVal, m.confidence ?? m.relevance_score ?? m.score);
                              opts.unshift({
                                value: mVal,
                                label: mVal,
                                data: { ...m, confidence: conf },
                                confidence: conf,
                              });
                              existingVals.add(mValLower);
                            }
                          });

                          // Unify confidence scores for all options from canonical table
                          opts.forEach(opt => {
                            const optKey = (opt.value || opt.label || '').trim();
                            const conf = getCanonicalConfidence('complaints', optKey, opt.confidence);
                            opt.confidence = conf;
                            if (opt.data) opt.data.confidence = conf;
                          });

                          return opts
                            .filter(opt => opt.value)
                            .map(opt => ({
                              ...opt,
                              isSelected: selectedLabels.has((opt.value || opt.label || '').toLowerCase().trim())
                            }))
                            .sort((a, b) => {
                              const confA = a.data?.confidence ?? a.confidence ?? -1;
                              const confB = b.data?.confidence ?? b.confidence ?? -1;
                              return confB - confA;
                            }).slice(0, 10);
                        })()}
                        synonymsLoading={synonymsLoading}
                        isSynonymMode={isSynonymMode}
                        onSearchSelect={onSymptomSelect}
                        selectedGroups={selectedComplaintGroups}
                        onGroupChange={toggleComplaintGroupSelection}
                        groupOptions={(() => {
                          const allNames = [
                            ...complaintGroups.map(g => typeof g === 'string' ? g : (g?.name || g?.label || g?.value || '')),
                            ...customComplaintGroups.map(g => typeof g === 'string' ? g : (g?.name || g?.label || g?.value || ''))
                          ].filter(Boolean);
                          const uniqueNames = Array.from(new Set(allNames));
                          return uniqueNames.map((g) => ({ value: g, label: g }));
                        })()}

                        mlSuggestions={(emrSuggestions['complaints'] || []).filter(s => {
                          const label = (s.label || '').toLowerCase();
                          return !selectedSymptoms.some(sd =>
                            (sd?.symptomes || sd?.label || sd?.name || '').toLowerCase() === label
                          );
                        })}
                        patternAnalysis={complaintPatternAnalysis?.pattern_analysis ? {
                          ...complaintPatternAnalysis.pattern_analysis,
                          recommendations: complaintPatternAnalysis?.recommendations || [],
                        } : complaintPatternAnalysis}
                        complaintOptions={complaintOptions}
                        selectedComplaints={selectedSymptoms.map(s => s?.symptomes || s?.label || s?.name || '')}
                        onComplaintToggle={(complaint) => {
                          const exists = selectedSymptoms.some(s => (s?.symptomes || s?.label || s?.name) === complaint);
                          let updatedSymptoms = selectedSymptoms;
                          if (exists) {
                            // Deselect: remove from selected, clear search bar if it matches
                            updatedSymptoms = selectedSymptoms.filter(s => (s?.symptomes || s?.label || s?.name) !== complaint);
                            setSelectedSymptoms(updatedSymptoms);
                            if (symptomFieldValue.toLowerCase() === complaint.toLowerCase()) {
                              setSymptomFieldValue('');
                              setIsSynonymMode(false);
                              setSymptomOptions([]);
                            }
                          } else {
                            // Select from Suggestions panel: add chip, clear search bar, disable synonym mode
                            updatedSymptoms = [...selectedSymptoms, { symptomes: complaint, label: complaint, name: complaint, id: `complaint-${Date.now()}` }];
                            setSelectedSymptoms(updatedSymptoms);
                            setSymptomFieldValue('');
                            setIsSynonymMode(false);
                            setSymptomOptions([]);
                          }

                          if (selectedDoctor) {
                            let storedPatientData = null;
                            try {
                              storedPatientData = JSON.parse(sessionStorage.getItem('patientData') || '{}');
                            } catch (_) {}
                            const patientIdVal = patient?.id || patientId || storedPatientData?.id || storedPatientData?.patient_id;
                            const appointmentIdVal = patient?.appointment_id || patient?.appointment || storedPatientData?.appointment_id || storedPatientData?.appointment || appointmentIdForDraft || "";
                            if (patientIdVal) {
                              saveComplaintSectionStateApi(selectedDoctor, {
                                patient_id: patientIdVal,
                                appointment_id: appointmentIdVal,
                                complaints_data: {
                                  selected_complaints: updatedSymptoms.map((s, idx) => ({
                                    id: s?.id || `temp-${idx}`,
                                    label: s?.label || s?.symptomes || s?.name || (typeof s === 'string' ? s : ''),
                                    symptomes: s?.symptomes || s?.label || s?.name || (typeof s === 'string' ? s : ''),
                                    name: s?.name || s?.label || s?.symptomes || (typeof s === 'string' ? s : ''),
                                    category: s?.category || 'general',
                                    selected_at: s?.selected_at || new Date().toISOString(),
                                  })),
                                  custom_complaints: [],
                                  complaint_groups: [],
                                },
                                timestamp: new Date().toISOString(),
                              }).catch(err => console.warn('[Complaints Selection Event] save-section-state notice:', err));
                            }
                          }
                        }}
                        onPastComplaints={(e) => {
                          if (e) e.stopPropagation();
                          setPastSectionModal({ open: true, section: 'complaints', title: 'Complaints', data: [], loading: true });
                          fetchHistoryData()
                            .then(res => {
                              const data = (res || []).map(r => ({
                                date: moment(r.created_at).format('D MMMM YYYY'),
                                doctor: r.doctor?.name || null,
                                items: Array.isArray(r.complaints) ? r.complaints : [],
                              })).filter(r => r.items.length > 0).slice(0, 5);
                              setPastSectionModal(s => ({ ...s, data, loading: false }));
                            })
                            .catch(() => setPastSectionModal(s => ({ ...s, loading: false })));
                        }}
                        onCreateGroup={(anchorEl) => openCreateGroupModal("Complaints", anchorEl)}
                        onDeleteGroup={(groupName) => _deleteCustomGroup(groupName, "Complaints")}
                        createGroupButtonRef={createGroupBtnRefs.Complaints}
                        onClearAll={() => {
                          setSelectedSymptoms([]);
                          setSelectedComplaintGroups([]);
                          setPrefilledDiagnosis([]);
                          setSymptomSeverityData({});
                          message.success({ content: "All complaints cleared", key: "clear-all-msg" });
                        }}
                        onEditItem={(index, newValue) => {
                          setSelectedSymptoms(prev => prev.map((s, i) => {
                            if (i !== index) return s;
                            return { ...s, symptomes: newValue, label: newValue, name: newValue };
                          }));
                        }}
                        {...getCrossRecProps('complaints')}
                      />
                    )}
                    {getEmrSetting('findings', 'show') && (
                      <EMRFindingsAccordion
                        ref={findingsRef}
                        isOpen={openSubSections.has("findings")}
                        onToggle={() => toggleSubSection('findings')}
                        onDeleteGroup={(groupName) => _deleteCustomGroup(groupName, 'Findings')}
                        onClose={async (e) => {
                          closeSubSection(e, 'findings');
                          setSelectedFindingGroups([]);
                          if (selectedDoctor) {
                            try {
                              await saveFindingSectionStateApi(selectedDoctor, {
                                patient_id: patient?.id,
                                appointment_id: patient?.appointment_id,
                                findings_data: {
                                  selected_findings: findings || [],
                                  custom_findings: [],
                                  abnormal_flags: [],
                                  selected_group: selectedFindingGroups[0] || null,
                                },
                              });
                            } catch (err) {
                              console.warn('Findings section save failed on close', err);
                            }
                          }
                          _handleSaveDraftClick();
                        }}
                        searchValue={findingsSearchField}
                        onSearchChange={setFindingsSearchField}
                        onSearchFocus={loadFindingsOnFocus}
                        onSearchSubmit={saveNewFinding}
                        onSearchSelect={_onFindingsSearchSelect}
                        searchOptions={(() => {
                          const selectedLabels = new Set(
                            findings.map(sd => (sd?.label || sd?.name || sd?.value || sd || '').toLowerCase().trim())
                          );
                          let opts = [..._findingsSearchOptions];
                          const crossRecs = getCrossRecProps('findings')?.crossRecommended || [];

                          // Map cross-recommended items into search options when searching or in synonym mode
                          const existingVals = new Set(opts.map(o => (o.value || '').toLowerCase().trim()));
                          crossRecs.forEach(m => {
                            const mVal = (m.label || m.name || m.value || '').trim();
                            const mValLower = mVal.toLowerCase();
                            if (!existingVals.has(mValLower)) {
                              if (findingsSearchField && !isFindingsSynonymMode && !mValLower.includes(findingsSearchField.toLowerCase().trim())) {
                                return;
                              }
                              const conf = getCanonicalConfidence('findings', mVal, m.confidence ?? m.relevance_score ?? m.score);
                              opts.unshift({
                                value: mVal,
                                label: mVal,
                                data: { ...m, confidence: conf },
                                confidence: conf,
                              });
                              existingVals.add(mValLower);
                            }
                          });

                          // Unify confidence scores for all options from canonical table
                          opts.forEach(opt => {
                            const optKey = (opt.value || opt.label || '').trim();
                            const conf = getCanonicalConfidence('findings', optKey, opt.confidence ?? opt.data?.confidence);
                            opt.confidence = conf;
                            if (opt.data) opt.data.confidence = conf;
                          });

                          return opts
                            .filter(opt => opt.value && !selectedLabels.has(opt.value.toLowerCase().trim()))
                            .map(opt => ({
                              ...opt,
                              isSelected: false
                            }))
                            .sort((a, b) => {
                              const confA = a.data?.confidence ?? a.confidence ?? -1;
                              const confB = b.data?.confidence ?? b.confidence ?? -1;
                              return confB - confA;
                            }).slice(0, 10);
                        })()}
                        searchLoading={_findingsSearchLoading}
                        synonymsLoading={findingsSynonymsLoading}
                        isSynonymMode={isFindingsSynonymMode}
                        selectedGroup={selectedFindingGroups[0] || null}
                        selectedGroups={selectedFindingGroups}
                        onGroupChange={toggleFindingGroupSelection}
                        onGroupDropdownOpen={fetchFindingGroups}
                        groupOptions={(() => {
                          const map = new Map();
                          [...(findingGroups || []), ...(customFindingGroups || []), ...(FINDING_GROUP_OPTIONS || [])].forEach((g) => {
                            const v = (typeof g === 'string' ? g : (g?.name || g?.label || g?.value || '')).trim();
                            if (v && !map.has(v)) {
                              map.set(v, { value: v, label: v });
                            }
                          });
                          return Array.from(map.values());
                        })()}
                        mlSuggestions={emrSuggestions['findings'] || []}
                        selectedFindings={findings.map(f => typeof f === 'string' ? f : (f?.label || f?.name || f?.finding || f?.value || '')).filter(Boolean)}
                        findingOptions={findingOptions}
                        onFindingToggle={(finding) => {
                          const findingStr = typeof finding === 'string' ? finding : (finding?.label || finding?.name || finding?.finding || finding?.value || '');
                          const isSelected = findings.some(f => (typeof f === 'string' ? f : (f?.label || f?.name || f?.finding || '')) === findingStr);
                          if (isSelected) {
                            setFindings(prev => prev.filter(f => (typeof f === 'string' ? f : (f?.label || f?.name || f?.finding || '')) !== findingStr));
                            if (findingsSearchField.toLowerCase() === findingStr.toLowerCase()) {
                              setFindingsSearchField('');
                              setIsFindingsSynonymMode(false);
                              setFindingsSearchOptions([]);
                            }
                          } else {
                            // Select from suggestions: add chip, clear search, disable synonym mode
                            setFindings(prev => [...prev.filter(f => (typeof f === 'string' ? f : (f?.label || f?.name || f?.finding || '')) !== findingStr), findingStr]);
                            setFindingsSearchField('');
                            setIsFindingsSynonymMode(false);
                            setFindingsSearchOptions([]);
                          }
                          // context-update globally handles predictions automatically
                        }}
                        onPastFindings={(e) => {
                          if (e) e.stopPropagation();
                          setPastSectionModal({ open: true, section: 'findings', title: 'Findings', data: [], loading: true });
                          fetchHistoryData()
                            .then(res => {
                              const data = (res || []).map(r => ({
                                date: r.created_at,
                                doctor: r.doctor?.name || null,
                                items: Array.isArray(r.findings) ? r.findings
                                  : Array.isArray(r.finding) ? r.finding
                                    : Array.isArray(r.observation) ? r.observation
                                      : Array.isArray(r.prescription?.findings) ? r.prescription.findings
                                        : Array.isArray(r.prescription?.finding) ? r.prescription.finding
                                          : Array.isArray(r.prescription?.observation) ? r.prescription.observation
                                            : [],
                              })).filter(r => r.items.length > 0).slice(0, 5);
                              setPastSectionModal(s => ({ ...s, data, loading: false }));
                            })
                            .catch(() => setPastSectionModal(s => ({ ...s, loading: false })));
                        }}
                        onCreateGroup={(anchorEl) => openCreateGroupModal("Findings", anchorEl)}
                        createGroupButtonRef={createGroupBtnRefs.Findings}
                        onClearAll={() => setFindings([])}
                        onEditItem={(index, newValue) => {
                          const updatedFindings = [...findings];
                          updatedFindings[index] = newValue;
                          setFindings(updatedFindings);
                        }}
                        {...getCrossRecProps('findings')}
                      />
                    )}
                    {getEmrSetting('diagnosis', 'show') && (
                      <EMRDiagnosisAccordion
                        ref={diagnosisRef}
                        isOpen={openSubSections.has("diagnosis")}
                        onDeleteGroup={(groupName) => _deleteCustomGroup(groupName, 'Diagnosis')}
                        onGroupDropdownOpen={fetchDiagnosisGroups}
                        onToggle={() => toggleSubSection('diagnosis')}
                        onClose={async (e) => {
                          closeSubSection(e, 'diagnosis');
                          setSelectedDiagnosisGroups([]);
                          if (selectedDoctor) {
                            try {
                              await saveDiagnosisSectionStateApi(selectedDoctor, {
                                patient_id: patient?.id,
                                appointment_id: patient?.appointment_id,
                                diagnosis_data: {
                                  selected_diagnoses: (selectedDiagnosis || []).map((d, idx) => ({
                                    id: d?.id || `temp-${idx}`,
                                    label: d?.label || d?.diagnosis || d?.symptomes || d?.name || d,
                                    symptomes: d?.symptomes || d?.diagnosis || d?.label || d?.name || d,
                                    name: d?.name || d?.diagnosis || d?.label || d?.symptomes || d,
                                    diagnosis: d?.diagnosis || d?.symptomes || d?.name || d?.label || d,
                                  })),
                                  custom_diagnoses: [],
                                  diagnosis_categories: [],
                                  clinical_notes: '',
                                },
                              });
                            } catch (err) {
                              console.warn('Diagnosis section save failed on close', err);
                            }
                          }
                          _handleSaveDraftClick();
                        }}
                        selectedDiagnosis={selectedDiagnosis}
                        diagnosisOptions={diagnosisOptions}
                        onDiagnosisToggle={(diagnosis) => {
                          const id = diagnosis?.id ?? (diagnosis?.diagnosis || diagnosis?.symptomes || diagnosis?.value || diagnosis?.name || diagnosis?.label || '');
                          const name = diagnosis?.diagnosis || diagnosis?.symptomes || diagnosis?.value || diagnosis?.name || diagnosis?.label || id;
                          const exists = selectedDiagnosis.some((item) => {
                            const itemId = item?.id ?? (item?.diagnosis || item?.symptomes || item?.value || item?.name || item?.label || '');
                            return itemId === id;
                          });
                          if (exists) {
                            setSelectedDiagnosis(selectedDiagnosis.filter((item) => {
                              const itemId = item?.id ?? (item?.diagnosis || item?.symptomes || item?.value || item?.name || item?.label || '');
                              return itemId !== id;
                            }));
                            if (diagnosisField.toLowerCase() === name.toLowerCase()) {
                              setDiagnosisField('');
                              setIsDiagnosisSynonymMode(false);
                              setDiagnosisOptions([]);
                            }
                          } else {
                            const newDiagnosis = typeof diagnosis === 'string'
                              ? { symptomes: diagnosis, name: diagnosis, label: diagnosis, diagnosis }
                              : { ...diagnosis, symptomes: diagnosis?.symptomes || diagnosis?.diagnosis || diagnosis?.name || diagnosis?.label || id, diagnosis: diagnosis?.diagnosis || diagnosis?.symptomes || diagnosis?.name || diagnosis?.label || id };
                            const updatedDiagnosis = [...selectedDiagnosis, newDiagnosis];
                            setSelectedDiagnosis(updatedDiagnosis);
                            setDiagnosisField('');
                            setIsDiagnosisSynonymMode(false);
                            setDiagnosisOptions([]);

                            // Auto-select corresponding group if this diagnosis belongs to a configured group
                            const matchedGroup = findGroupForDiagnosis(name);
                            if (matchedGroup) {
                              setSelectedDiagnosisGroups([matchedGroup.name]);
                              const groupItems = matchedGroup.items || [];
                              if (groupItems.length > 0) {
                                const combined = new Map();
                                updatedDiagnosis.forEach(d => {
                                  const key = (d?.diagnosis || d?.symptomes || d?.label || d?.name || (typeof d === 'string' ? d : '')).toLowerCase().trim();
                                  if (key) combined.set(key, typeof d === 'object' ? d : { symptomes: d, label: d, name: d, diagnosis: d });
                                });
                                groupItems.forEach(item => {
                                  const key = item.toLowerCase().trim();
                                  if (key && !combined.has(key)) {
                                    combined.set(key, { symptomes: item, label: item, name: item, diagnosis: item });
                                  }
                                });
                                setSelectedDiagnosis(Array.from(combined.values()));
                              }
                            }
                          }
                        }}
                        onClearAll={() => {
                          setSelectedDiagnosis([]);
                          setSelectedDiagnosisGroups([]);
                          message.success({ content: "All diagnosis cleared", key: "clear-all-msg" });
                        }}
                        searchValue={diagnosisField}
                        onSearchChange={setDiagnosisField}
                        onSearchFocus={loadDiagnosisOnFocus}
                        onSearchSubmit={(value) => {
                          const trimmed = (value || '').trim();
                          if (!trimmed) return;
                          const exists = selectedDiagnosis.some(d => (d?.diagnosis || d?.symptomes || d?.name || d?.label || '').toLowerCase() === trimmed.toLowerCase());
                          if (!exists) {
                            const newDx = { symptomes: trimmed, name: trimmed, label: trimmed, diagnosis: trimmed };
                            const updatedDiagnosis = [...selectedDiagnosis, newDx];
                            setSelectedDiagnosis(updatedDiagnosis);
                            const matchedGroup = findGroupForDiagnosis(trimmed);
                            if (matchedGroup) {
                              setSelectedDiagnosisGroups([matchedGroup.name]);
                              const groupItems = matchedGroup.items || [];
                              if (groupItems.length > 0) {
                                const combined = new Map();
                                updatedDiagnosis.forEach(d => {
                                  const key = (d?.symptomes || d?.label || d?.name || d?.diagnosis || (typeof d === 'string' ? d : '')).toLowerCase().trim();
                                  if (key) combined.set(key, typeof d === 'object' ? d : { symptomes: d, label: d, name: d, diagnosis: d });
                                });
                                groupItems.forEach(item => {
                                  const key = item.toLowerCase().trim();
                                  if (key && !combined.has(key)) {
                                    combined.set(key, { symptomes: item, label: item, name: item, diagnosis: item });
                                  }
                                });
                                setSelectedDiagnosis(Array.from(combined.values()));
                              }
                            }
                          }
                          setDiagnosisField("");
                        }}
                        searchOptions={(() => {
                          let opts = [...diagnosisOptions];
                          const crossRecs = getCrossRecProps('diagnosis')?.crossRecommended || [];

                          // Map cross-recommended items into search options when searching or in synonym mode
                          const existingVals = new Set(opts.map(o => (o.value || '').toLowerCase().trim()));
                          crossRecs.forEach(m => {
                            const mVal = (m.label || m.name || m.symptomes || '').trim();
                            const mValLower = mVal.toLowerCase();
                            if (!existingVals.has(mValLower)) {
                              if (diagnosisField && !isDiagnosisSynonymMode && !mValLower.includes(diagnosisField.toLowerCase().trim())) {
                                return;
                              }
                              const conf = getCanonicalConfidence('diagnosis', mVal, m.confidence ?? m.relevance_score ?? m.score);
                              opts.unshift({
                                value: mVal,
                                label: mVal,
                                data: { ...m, confidence: conf },
                                confidence: conf
                              });
                              existingVals.add(mValLower);
                            }
                          });

                          // Unify confidence scores for all options from canonical table
                          opts.forEach(opt => {
                            const optKey = (opt.value || opt.label || '').trim();
                            const conf = getCanonicalConfidence('diagnosis', optKey, opt.confidence);
                            opt.confidence = conf;
                            if (opt.data) opt.data.confidence = conf;
                          });

                          const selectedLabels = new Set(
                            selectedDiagnosis.map(sd => (sd?.label || sd?.name || sd?.symptomes || '').toLowerCase().trim())
                          );
                          return opts
                            .filter(opt => opt.value)
                            .map(opt => ({
                              ...opt,
                              isSelected: selectedLabels.has((opt.value || opt.label || '').toLowerCase().trim())
                            }))
                            .sort((a, b) => {
                              const confA = a.data?.confidence ?? a.confidence ?? -1;
                              const confB = b.data?.confidence ?? b.confidence ?? -1;
                              return confB - confA;
                            }).slice(0, 10);
                        })()}
                        searchLoading={diagnosisLoading}
                        synonymsLoading={diagnosisSynonymsLoading}
                        isSynonymMode={isDiagnosisSynonymMode}
                        onSearchSelect={onDiagnosisSelect}
                        onPastDiagnosis={(e) => {
                          if (e) e.stopPropagation();
                          setPastSectionModal({ open: true, section: 'diagnosis', title: 'Diagnosis', data: [], loading: true });
                          fetchHistoryData()
                            .then(res => {
                              const data = (res || []).map(r => ({
                                date: moment(r.created_at).format('D MMMM YYYY'),
                                doctor: r.doctor?.name || null,
                                items: Array.isArray(r.diagnosis) ? r.diagnosis : [],
                              })).filter(r => r.items.length > 0).slice(0, 5);
                              setPastSectionModal(s => ({ ...s, data, loading: false }));
                            })
                            .catch(() => setPastSectionModal(s => ({ ...s, loading: false })));
                        }}
                        onCreateGroup={(anchorEl) => openCreateGroupModal("Diagnosis", anchorEl)}
                        createGroupButtonRef={createGroupBtnRefs.Diagnosis}
                        selectedGroups={selectedDiagnosisGroups}
                        onGroupChange={toggleDiagnosisGroupSelection}
                        groupOptions={(() => {
                          const allNames = [
                            ...diagnosisGroups.map(g => typeof g === 'string' ? g : (g?.name || g?.label || g?.value || '')),
                            ...customDiagnosisGroups.map(g => typeof g === 'string' ? g : (g?.name || g?.label || g?.value || ''))
                          ].filter(Boolean);
                          const uniqueNames = Array.from(new Set(allNames));
                          return uniqueNames.map((g) => ({ value: g, label: g }));
                        })()}
                        mlSuggestions={diagnosisMlSuggestions}
                        diagnosisLoading={diagnosisLoading}
                        onEditItem={(index, newValue) => {
                          setSelectedDiagnosis(prev => prev.map((d, i) => {
                            if (i !== index) return d;
                            return { ...d, diagnosis: newValue, label: newValue, name: newValue };
                          }));
                        }}
                        emrSuggestions={emrSuggestions['diagnosis'] || []}
                        {...getCrossRecProps('diagnosis')}
                      />
                    )}

                    {getEmrSetting('summary', 'show') && (
                      <EMRAccordion
                        ref={summaryRef}
                        sectionId="summary"
                        variant="default"
                        className="summary-accordion"
                        isOpen={openSubSections.has("summary")}
                        onToggle={() => toggleSubSection('summary')}
                        header={
                          <EMRAccordionHeader
                            title="Summary"
                            icon={<span className="summary-accordion-title-accent" />}
                            isOpen={openSubSections.has("summary")}
                            onClose={(e) => closeSubSection(e, "summary")}
                            actions={
                              <>
                                <AIAnimationButton
                                  variant="prescriptionHeader"
                                  className="summary-accordion-ai-thinking-btn"
                                  onClick={handleGenerateDualSummary}
                                  loading={isGeneratingSummary}
                                />
                              </>
                            }
                            collapsedActions={
                              summaryText?.trim() ? (
                                <Button
                                  className="medical-history-action-btn"
                                  icon={<i className="fas fa-eraser" />}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSummaryText('');
                                    message.success({ content: "Summary cleared", key: "clear-all-msg" });
                                  }}
                                >
                                  Clear all
                                </Button>
                              ) : null
                            }
                            isEmpty={!summaryText?.trim()}
                            showCloseButton={true}
                            closeButtonClass="medical-history-close-btn"
                          />
                        }
                        collapsedContent={
                          summaryText?.trim() ? (
                            <div className="summary-collapsed-content">
                              <div className="summary-collapsed-text">
                                {summaryText}
                              </div>
                            </div>
                          ) : null
                        }
                      >
                        <div className="summary-accordion-body">
                          <Input.TextArea
                            ref={summaryTextAreaRef}
                            rows={4}
                            placeholder="Write summary here"
                            value={summaryText}
                            onChange={(e) => setSummaryText(e.target.value)}
                            className="summary-accordion-textarea"
                          />

                          <div className="summary-accordion-footer" style={{ display: 'flex', justifyContent: lastGeneratedMlSummary ? 'space-between' : 'flex-end', alignItems: 'center' }}>
                            {lastGeneratedMlSummary && (
                              <div className="summary-accordion-feedback d-flex align-items-center" style={{ gap: '8px' }}>
                                <span style={{ fontSize: '12px', color: '#6b7280' }}>AI Summary:</span>
                                <Button size="small" type="text" style={{ color: '#10b981' }} icon={<LikeOutlined />} onClick={() => handleMLFeedback('accepted')}>Accept</Button>
                                <Button size="small" type="text" style={{ color: '#f59e0b' }} icon={<EditOutlined />} onClick={() => handleMLFeedback('modified')}>Modified</Button>
                                <Button size="small" type="text" style={{ color: '#ef4444' }} icon={<DislikeOutlined />} onClick={() => handleMLFeedback('rejected')}>Reject</Button>
                              </div>
                            )}
                            <button
                              type="button"
                              className="summary-accordion-ai-hint"
                              onClick={handleGenerateDualSummary}
                              disabled={isGeneratingSummary}
                            >
                              <span className="summary-accordion-ai-hint-text">Tab</span>
                              <span className="summary-accordion-ai-hint-logo-wrap">
                                <img
                                  src={SummaryFooterLogo}
                                  alt="Summary footer logo"
                                  className="summary-accordion-ai-hint-logo"
                                />
                              </span>
                              <span className="summary-accordion-ai-hint-text">for AI summary</span>
                            </button>
                          </div>
                        </div>
                      </EMRAccordion>
                    )}

                  </div>

                  {getEmrSetting('medicines', 'show') && (
                    <div id="medicines" ref={medicinesRef} className="section-container section-container-compact">

                      <div
                        ref={medicineListRef}
                        id="medicine-list"
                        className={`clinic-notes-accordion w-100 ${openSubSections.has("medicine-list") ? "is-open" : ""} ${!openSubSections.has("medicine-list") && prescription?.length > 0 ? 'has-items-closed' : ''}`}
                      >
                        <div
                          className="clinic-notes-accordion-header d-flex justify-content-between align-items-center"
                          style={{ cursor: 'pointer' }}
                          onClick={() => toggleSubSection('medicine-list')}
                        >
                          {!openSubSections.has("medicine-list") ? (
                            <div className="findings-open-heading d-flex align-items-center">
                              <span className="findings-open-heading-accent" style={{ backgroundColor: "#c026d3" }} />
                              <h5 className="findings-open-heading-title" style={{ margin: 0, fontWeight: 600, color: '#1f2937' }}>Medicines</h5>
                            </div>
                          ) : (
                            <div className="findings-open-heading d-flex align-items-center">
                              <span className="findings-open-heading-accent" style={{ backgroundColor: "#c026d3" }} />
                              <h5 className="findings-open-heading-title" style={{ margin: 0, fontWeight: 600, color: '#1f2937' }}>Medicines</h5>
                            </div>
                          )}
                          <div
                            className="clinic-notes-accordion-header-right complaints-open-top-actions ms-auto d-flex align-items-center"
                            style={{ gap: '8px' }}
                            onClick={(e) => e.stopPropagation()}
                          >
                            {openSubSections.has("medicine-list") ? (
                              <>
                                <Button
                                  type="button"
                                  className="findings-open-action-btn"
                                  icon={<FileTextOutlined />}
                                  onClick={() => {
                                    setPastMedsModal(true);
                                    _fetchPastMedicines();
                                  }}
                                >
                                  Past RX
                                </Button>
                                <Button
                                  ref={createGroupBtnRefs.Medicines}
                                  type="button"
                                  className="findings-open-action-btn"
                                  icon={<PlusOutlined />}
                                  onClick={(e) => openCreateGroupModal("Medicines", e.currentTarget)}
                                >
                                  Create Group
                                </Button>
                                <EMRGroupDropdown
                                  options={[...medicineGroupOptions, ...customMedicineGroups].map((g) => {
                                    const v = g?.name || g?.label || g?.value || g;
                                    return { value: v, label: v };
                                  })}
                                  selectedGroups={selectedMedicineGroup[0] ? [selectedMedicineGroup[0]] : []}
                                  onGroupChange={(groups) => toggleMedicineGroupSelection(groups[0] || null)}
                                  onOpen={fetchMedicineGroups}
                                  onDeleteGroup={(groupName) => _deleteCustomGroup(groupName, 'Medicines')}
                                />
                                {prescription && prescription.length > 0 && (
                                  <Button
                                    icon={<i className="fas fa-eraser" />}
                                    style={{ borderRadius: '8px', fontSize: '14px', fontWeight: 500, color: '#0f172a', borderColor: '#bfdbfe', height: 32, display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '0 12px', boxShadow: 'none' }}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setPrescription([]);
                                    }}
                                  >
                                    Clear all
                                  </Button>
                                )}
                                <Button
                                  type="button"
                                  className="findings-open-close-btn"
                                  shape="circle"
                                  icon={<MinusOutlined style={{ fontSize: '14px', fontWeight: 'bold' }} />}
                                  onClick={(e) => closeSubSection(e, 'medicine-list')}
                                  aria-label="Close medicines section"
                                  style={{ background: 'linear-gradient(202.72deg, #006CC7 14.76%, #004E90 103.57%, #006CC7 192.39%)', color: '#fff', border: 'none', height: '32px', width: '32px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}
                                />
                              </>
                            ) : (
                              <div className="d-flex align-items-center gap-2">
                                {prescription && prescription.length > 0 && (
                                  <Button
                                    icon={<i className="fas fa-eraser" />}
                                    style={{ borderRadius: '8px', fontSize: '14px', fontWeight: 500, color: '#0f172a', borderColor: '#bfdbfe', height: 32, display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '0 12px', boxShadow: 'none' }}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setPrescription([]);
                                    }}
                                  >
                                    Clear all
                                  </Button>
                                )}
                                {(!prescription || prescription.length === 0) && (
                                  <span className="clinic-notes-empty-label">Empty</span>
                                )}
                                {renderAccordionToggle("medicine-list", "Close medicines section")}
                              </div>
                            )}
                          </div>
                        </div>

                        {!openSubSections.has('medicine-list') ? (
                          <>
                            {prescription && prescription.length > 0 ? (() => {
                              const medErrors = getMedicineSubmitValidationErrors(prescription);
                              if (medErrors.length > 0) {
                                return (
                                  <div
                                    className="medicine-list-collapsed-preview"
                                    style={{
                                      marginTop: '12px',
                                      padding: '12px 16px',
                                      background: '#FEF2F2',
                                      border: '1px solid #FCA5A5',
                                      borderRadius: '8px',
                                      color: '#DC2626',
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'space-between',
                                      cursor: 'pointer',
                                    }}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      toggleSubSection('medicine-list');
                                    }}
                                  >
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 500, fontSize: '13px' }}>
                                      <span>⚠️ Incomplete prescription: {medErrors[0]}</span>
                                    </div>
                                    <Button
                                      size="small"
                                      type="primary"
                                      danger
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        toggleSubSection('medicine-list');
                                      }}
                                    >
                                      Complete Required Fields
                                    </Button>
                                  </div>
                                );
                              }

                              const getActivePreviewColumns = () => {
                                const defaultCols = [
                                  { id: "type", label: "Type", visible: true, sequence: 0 },
                                  { id: "drug", label: "Drug", visible: true, sequence: 1 },
                                  { id: "dosage_frequency", label: "Dosage Frequency", visible: true, sequence: 2 },
                                  { id: "instructions", label: "Instructions", visible: true, sequence: 3 },
                                  { id: "duration_type", label: "Duration Type", visible: true, sequence: 4 },
                                  { id: "duration", label: "Duration", visible: true, sequence: 5 },
                                  { id: "date_range", label: "Date Range", visible: false, sequence: 6 },
                                  { id: "unit", label: "Unit", visible: false, sequence: 7 },
                                  { id: "quantity", label: "Quantity", visible: false, sequence: 8 },
                                  { id: "internal_notes", label: "Internal Notes", visible: false, sequence: 9 },
                                  { id: "route", label: "Route of Administration", visible: false, sequence: 11 }
                                ];

                                const cols = medicineColumns && medicineColumns.length > 0 ? medicineColumns : defaultCols;
                                return cols.filter(c => c.visible).sort((a, b) => (a.sequence ?? 0) - (b.sequence ?? 0));
                              };

                              const activePreviewCols = getActivePreviewColumns();
                              const colIndexMap = {};
                              activePreviewCols.forEach((col, idx) => {
                                colIndexMap[col.id] = idx + 2;
                              });

                              const gridTemplateColumns = [
                                "35px",
                                ...activePreviewCols.map(col => {
                                  if (col.id === "drug") return "minmax(184px, 1.25fr)";
                                  if (col.id === "dosage_frequency") return "minmax(220px, 1.5fr)";
                                  if (col.id === "type") return "minmax(110px, 1fr)";
                                  if (col.id === "duration_type") return "minmax(120px, 1fr)";
                                  if (col.id === "duration") return "minmax(120px, 1fr)";
                                  if (col.id === "quantity") return "minmax(100px, 0.8fr)";
                                  return "minmax(150px, 1.2fr)";
                                })
                              ].join(" ");

                              return (
                                <div className="medicine-list-collapsed-preview" style={{ marginTop: '12px', padding: '0 8px 8px 8px', overflowX: 'auto' }} onClick={(e) => { e.stopPropagation(); toggleSubSection('medicine-list'); }}>
                                  <div className="med-preview-grid" style={{ gridTemplateColumns, minWidth: 'max-content', width: '100%' }}>
                                    {/* Header */}
                                    <div className="med-preview-header" style={{ justifyContent: 'center', borderRight: '1px solid #BFDBFE' }}></div>
                                    {activePreviewCols.map((col, colIndex) => {
                                      const isLast = colIndex === activePreviewCols.length - 1;
                                      return (
                                        <div key={col.id} className="med-preview-header" style={{ justifyContent: col.id === 'drug' || col.id === 'type' ? 'flex-start' : 'center', borderRight: isLast ? 'none' : '1px solid #BFDBFE' }}>
                                          {col.label}
                                        </div>
                                      );
                                    })}

                                    {/* Rows */}
                                    {prescription.map((med, index) => {
                                      const getSanitizedDuration = (rawDuration, rawNum) => {
                                        let num = String(rawNum || '').trim();
                                        let unit = rawDuration ? String(rawDuration).trim() : '';

                                        const match = unit.match(/^(\d+)\s*(.*)$/);
                                        if (match) {
                                          if (!num) num = match[1];
                                          unit = (match[2] || '').trim();
                                        }

                                        // Strip any leftover leading numbers to ensure a clean unit type (e.g. Month(s) instead of 4 Month(s))
                                        unit = unit.replace(/^\d+\s*/, '');

                                        return { num, unit };
                                      };

                                      const baseDur = getSanitizedDuration(med.duration, med.durationNumber);
                                      const taperSteps = med.isTapering && med.taperingSteps?.length > 0 ? med.taperingSteps : [];
                                      const steps = [
                                        {
                                          frequency: med.frequency,
                                          Intake: med.Intake,
                                          duration: baseDur.unit,
                                          durationNumber: baseDur.num
                                        },
                                        ...taperSteps.map(s => {
                                          const stepDur = getSanitizedDuration(s.duration, s.durationNumber);
                                          return {
                                            ...s,
                                            duration: stepDur.unit,
                                            durationNumber: stepDur.num
                                          };
                                        })
                                      ];
                                      const isLastMed = index === prescription.length - 1;

                                      return steps.map((step, stepIndex) => {
                                        const isLastStep = stepIndex === steps.length - 1;
                                        const bottomBorder = (isLastMed && isLastStep) ? 'none' : '1px solid #BFDBFE';
                                        const rightBorder = '1px solid #BFDBFE';

                                        return (
                                          <Fragment key={`${index}-${stepIndex}`}>
                                            {stepIndex === 0 && (
                                              <div style={{ gridRow: `span ${steps.length}`, gridColumn: 1, justifyContent: 'center', borderBottom: isLastMed ? 'none' : '1px solid #BFDBFE', borderRight: rightBorder }}>
                                                <HolderOutlined style={{ color: '#9CA3AF' }} />
                                              </div>
                                            )}

                                            {activePreviewCols.map(col => {
                                              const isStepLevel = ["dosage_frequency", "instructions", "duration_type", "duration"].includes(col.id);

                                              if (!isStepLevel) {
                                                if (stepIndex !== 0) return null;

                                                let content = '-';
                                                if (col.id === "type") content = med.type || '-';
                                                else if (col.id === "drug") content = med.drug_name || '-';
                                                else if (col.id === "route") content = med.route_of_administration || '-';
                                                else if (col.id === "quantity") content = med.quantity || '-';
                                                else if (col.id === "unit") content = med.unit || '-';
                                                else if (col.id === "date_range") content = med.date_range || '-';
                                                else if (col.id === "internal_notes") content = med.internal_notes || '-';
                                                else if (col.id === "dose_unit_mapping") content = med.dose_unit_mapping || '-';

                                                const colIndex = colIndexMap[col.id];
                                                const isLastCol = colIndex === activePreviewCols.length + 1;

                                                let renderCellContent = content;
                                                if (col.id === "type" && med.type) {
                                                  renderCellContent = (
                                                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                                      {med.type} <CaretDownOutlined style={{ fontSize: 10, color: '#6B7280' }} />
                                                    </span>
                                                  );
                                                 } else if (col.id === "drug" && med.drug_name) {
                                                   const compName = med.composition || med.composition_name || med?.data?.composition_name || "";
                                                   renderCellContent = (
                                                     <div style={{ display: "flex", flexDirection: "column", minWidth: 0, overflow: "hidden", textAlign: "left", width: "100%", justifyContent: "center" }}>
                                                       <Tooltip title={med.drug_name} placement="topLeft">
                                                         <span style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: "100%", textAlign: "left", display: "inline-block", fontWeight: 500, fontSize: "13.5px", color: "#111827", lineHeight: "18px" }}>
                                                           {med.drug_name}
                                                         </span>
                                                       </Tooltip>
                                                       {compName ? (
                                                         <Tooltip title={compName} placement="topLeft">
                                                           <span style={{ fontSize: "12.5px", fontWeight: 500, color: "#64748B", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: "100%", textAlign: "left", marginTop: "2px", display: "inline-block", lineHeight: "16px" }}>
                                                             {compName}
                                                           </span>
                                                         </Tooltip>
                                                       ) : null}
                                                     </div>
                                                   );
                                                 }

                                                return (
                                                  <div
                                                    key={col.id}
                                                    style={{
                                                      gridRow: `span ${steps.length}`,
                                                      gridColumn: colIndex,
                                                      justifyContent: col.id === 'drug' || col.id === 'type' ? 'flex-start' : 'center',
                                                      borderBottom: isLastMed ? 'none' : '1px solid #BFDBFE',
                                                      borderRight: isLastCol ? 'none' : rightBorder,
                                                      textAlign: col.id === 'drug' || col.id === 'type' ? 'left' : 'center'
                                                    }}
                                                  >
                                                    {renderCellContent}
                                                  </div>
                                                );
                                              } else {
                                                let content = '-';
                                                if (col.id === "dosage_frequency") content = step.frequency || '-';
                                                else if (col.id === "instructions") content = step.Intake || '-';
                                                else if (col.id === "duration_type") {
                                                  const rawUnit = step.duration || '';
                                                  let displayUnit = '-';
                                                  if (rawUnit) {
                                                    const lower = rawUnit.toLowerCase();
                                                    if (lower === 'days') displayUnit = 'Days';
                                                    else if (lower === 'weeks') displayUnit = 'Weeks';
                                                    else if (lower === 'months') displayUnit = 'Months';
                                                    else displayUnit = rawUnit.charAt(0).toUpperCase() + rawUnit.slice(1);
                                                  }
                                                  content = displayUnit;
                                                }
                                                else if (col.id === "duration") {
                                                  const cleanNum = String(step.durationNumber || '').trim();
                                                  let cleanUnit = String(step.duration || '').trim().replace('(s)', '').replace(/^\d+\s*/, '');
                                                  if (cleanUnit) {
                                                    const lower = cleanUnit.toLowerCase();
                                                    if (lower === 'days') cleanUnit = 'Days';
                                                    else if (lower === 'weeks') cleanUnit = 'Weeks';
                                                    else if (lower === 'months') cleanUnit = 'Months';
                                                    else cleanUnit = cleanUnit.charAt(0).toUpperCase() + cleanUnit.slice(1);
                                                  }
                                                  content = cleanNum ? `${cleanNum} ${cleanUnit}`.trim() : '-';
                                                }

                                                const colIndex = colIndexMap[col.id];
                                                const isLastCol = colIndex === activePreviewCols.length + 1;

                                                return (
                                                  <div
                                                    key={col.id}
                                                    style={{
                                                      gridColumn: colIndex,
                                                      justifyContent: 'center',
                                                      borderBottom: bottomBorder,
                                                      borderRight: isLastCol ? 'none' : rightBorder
                                                    }}
                                                  >
                                                    {content}
                                                  </div>
                                                );
                                              }
                                            })}
                                          </Fragment>
                                        );
                                      });
                                    })}
                                  </div>
                                  {Boolean((medicinalNote?.note || "").trim()) && (
                                    <div style={{ marginTop: '8px', fontSize: '13px', color: '#475569', textAlign: 'left', paddingLeft: '4px' }}>
                                      <span style={{ fontWeight: 600, color: '#0f172a' }}>Medicine Note :</span> {medicinalNote.note}
                                    </div>
                                  )}
                                </div>
                              );
                            })() : null}
                          </>
                        ) : null}

                        <div
                          style={{
                            overflowX: "auto",
                          }}
                        >

                          {openSubSections.has('medicine-list') && visiblePrescriptionEntries.length > 0 && (
                            <div className="w-100 emr-med-table">
                              <MedicineTableHeader
                                setPrescription={setPrescription}
                                prescription={prescription}
                                setRefreshMedicineCounter={
                                  setRefreshMedicineCounter
                                }
                                refreshMedicineCounter={refreshMedicineCounter}
                                onAddMedicine={openMedicineSettingsModal}
                                visibleOptionalColumns={visibleOptionalMedicineColumns}
                                tableMinWidth={medicineTableMinWidth}
                                medicineTypeOptions={medicineTypeOptions}
                              />
                              <div className="med-table" style={{ width: `${medicineTableMinWidth}px`, minWidth: `${medicineTableMinWidth}px` }}>
                                {visiblePrescriptionEntries.map(({ medicine: each, originalIndex }) => (
                                  <MedicineMetrics
                                    setPrescription={setPrescription}
                                    prescription={prescription}
                                    key={each?.id || each?._tempId || originalIndex}
                                    index={originalIndex}
                                    medicine={each}
                                    handleRemovePrescrip={handleRemovePrescrip}
                                    setRefreshMedicineCounter={setRefreshMedicineCounter}
                                    refreshMedicineCounter={refreshMedicineCounter}
                                    focusOnMedicineSearch={() => medicineSearchRef.current?.focus()}
                                    onDragReorder={() => { }}
                                    onDragStart={handleMedicineDragStart}
                                    onDragOver={handleMedicineDragOver}
                                    onDrop={handleMedicineDrop}
                                    isDragOver={medicineDragOver === originalIndex}
                                    medicineTypeOptions={medicineTypeOptions}
                                    durationTypes={durationTypes}
                                    defaultDuration={defaultDuration}
                                    instructionOptions={instructionOptions}
                                    visibleOptionalColumns={visibleOptionalMedicineColumns}
                                    tableMinWidth={medicineTableMinWidth}
                                  />
                                ))}
                              </div>
                            </div>
                          )}
                          {openSubSections.has('medicine-list') && (
                            <div className="complaints-open-layout" onClick={(e) => e.stopPropagation()}>
                              {/* EMR API Suggestions */}
                              <EMRCrossRecommendChips
                                recommended={getCrossRecProps('medicines').crossRecommended}
                                onSelect={(suggestion) => {
                                  const existingIndex = prescription.findIndex(med => med?.drug_name?.toLowerCase() === suggestion.label.toLowerCase());
                                  if (existingIndex !== -1) {
                                    handleRemovePrescrip(existingIndex);
                                  } else {
                                    const mockDrug = {
                                      data: {
                                        id: suggestion.id,
                                        name: suggestion.label,
                                        brand_name: suggestion.label,
                                        drug_form: suggestion.metadata?.drug_form || "",
                                        composition_name: suggestion.metadata?.composition_name || "",
                                        additional: {
                                          frequency_obj: suggestion.metadata?.frequency_obj,
                                          Intake_obj: suggestion.metadata?.Intake_obj,
                                          durationNumber: suggestion.metadata?.durationNumber,
                                          duration: suggestion.metadata?.duration,
                                          is_tapering: suggestion.metadata?.is_tapering,
                                        }
                                      }
                                    };
                                    onMedicineSelect(suggestion.label, mockDrug);
                                  }
                                }}
                                selectedItems={prescription?.map(med => med?.drug_name || '') || []}
                              />

                              <div className="search-row" style={{ display: 'flex', height: 40, gap: 20, alignItems: 'center', marginTop: 16, marginBottom: 16 }}>
                                <div style={{ flex: 1, position: 'relative' }}>

                                  <AutoComplete
                                    placeholder="Add medicines"
                                    ref={medicineSearchRef}
                                    open={dropdownOpen}
                                    onOpenChange={setDropdownOpen}
                                    style={{ width: '100%', height: 40, textTransform: 'uppercase' }}
                                    options={(options || []).slice(0, medicineSearchDisplayCount)}
                                    onPopupScroll={handleMedicineSearchPopupScroll}
                                    filterOption={false}
                                    placement="bottomLeft"
                                    onSelect={(selectedValue, option) => {
                                      onMedicineSelect(selectedValue, option);
                                      setDropdownOpen(false);
                                    }}
                                    onFocus={() => {
                                      loadMedicineOnFocus();
                                      setDropdownOpen(true);
                                    }}
                                    backfill={true}
                                    value={medicineSerchValue}
                                    defaultActiveFirstOption={true}
                                    popupMatchSelectWidth={true}
                                    getPopupContainer={() => document.body}
                                    dropdownStyle={{
                                      maxHeight: '320px',
                                      overflow: 'auto',
                                    }}
                                    className="medicine-search-dropdown"
                                    dropdownRender={(menu) => (
                                      <div>
                                        {menu}
                                        {medicineSearchLoadingMore && (
                                          <div
                                            style={{
                                              display: 'flex',
                                              alignItems: 'center',
                                              justifyContent: 'center',
                                              gap: 8,
                                              padding: '8px 12px',
                                              color: '#0284c7',
                                              fontSize: 12,
                                              fontWeight: 500,
                                              background: '#F0F9FF',
                                              borderTop: '1px solid #BAE6FD',
                                            }}
                                          >
                                            <Spin size="small" />
                                            <span>Loading more medicines...</span>
                                          </div>
                                        )}
                                        {options && options.length > 0 && value && value.trim().length > 0 && (
                                          <div
                                            className="medicine-search-add-new"
                                            onMouseDown={(e) => {
                                              e.preventDefault();
                                              setOpenDrawer(true);
                                              addNewDrugForm.setFieldValue("product_name", value.trim().toUpperCase());
                                              setMedicineSerchValue("");
                                              setValue("");
                                              setDropdownOpen(false);
                                            }}
                                            style={{
                                              display: 'flex',
                                              alignItems: 'center',
                                              gap: 8,
                                              padding: '10px 12px',
                                              cursor: 'pointer',
                                              color: '#01549A',
                                              fontSize: 13,
                                              fontWeight: 600,
                                              borderTop: '1px solid #E2E8F0',
                                              background: '#F8FAFC',
                                            }}
                                          >
                                            <PlusCircleOutlined style={{ fontSize: 14, color: '#01549A' }} />
                                            <span>Add "{value.trim()}" as new medicine</span>
                                          </div>
                                        )}
                                      </div>
                                    )}
                                    notFoundContent={
                                      value && value.trim().length > 0 ? (
                                        <div
                                          className="medicine-search-add-new"
                                          onMouseDown={(e) => {
                                            e.preventDefault();
                                            setOpenDrawer(true);
                                            addNewDrugForm.setFieldValue("product_name", value.trim().toUpperCase());
                                            setMedicineSerchValue("");
                                            setValue("");
                                            setDropdownOpen(false);
                                          }}
                                          style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: 8,
                                            padding: '10px 12px',
                                            cursor: 'pointer',
                                            color: '#01549A',
                                            fontSize: 13,
                                            fontWeight: 600,
                                            background: '#F8FAFC',
                                          }}
                                        >
                                          <PlusCircleOutlined style={{ fontSize: 14, color: '#01549A' }} />
                                          <span>Add "{value.trim()}" as new medicine</span>
                                        </div>
                                      ) : null
                                    }
                                    onChange={(newValue) => {
                                      const upper = (newValue || '').toUpperCase();
                                      setMedicineSerchValue(upper);
                                      const clean = upper ? upper.trim() : "";
                                      setValue(clean);
                                      if (!dropdownOpen) setDropdownOpen(true);
                                      if (!clean) {
                                        loadMedicineOnFocus();
                                      } else {
                                        // Instantly filter options on keystroke so non-matching items disappear immediately
                                        const searchTerms = clean.toLowerCase().split(/\s+/).filter(Boolean);
                                        setOptions((prev) => {
                                          if (!prev || prev.length === 0) return prev;
                                          return prev.filter(opt => {
                                            const text = String(opt.value || opt.label || opt.data?.product_name || opt.data?.drug_name || '').toLowerCase();
                                            return searchTerms.every(term => text.includes(term));
                                          });
                                        });
                                      }
                                    }}
                                    onKeyDown={(e) => {
                                      if ((e.key === "Tab" || e.key === "ArrowRight") && firstSuggestion && value && value.length > 0) {
                                        e.preventDefault();
                                        const suggestionText = firstSuggestion.value || firstSuggestion.label;
                                        if (suggestionText && typeof suggestionText === 'string' && suggestionText.toLowerCase().startsWith(value.toLowerCase())) {
                                          setValue(suggestionText);
                                          setMedicineSerchValue(suggestionText);
                                        }
                                      }
                                    }}
                                    onKeyPress={(e) => {
                                      if (e.key === "Enter" && value.length > 0 && options.length === 0) {
                                        setOpenDrawer(true);
                                        addNewDrugForm.setFieldValue("product_name", value);
                                        setMedicineSerchValue("");
                                        setValue("");
                                        setDropdownOpen(false);
                                      }
                                    }}
                                  />

                                </div>
                                <Button
                                  type="button"
                                  onClick={() => setOpenDrawer(true)}
                                  style={{ height: 40, borderRadius: '8px', border: '1px solid #BFDBFE', background: '#fff', color: '#0F172A', fontSize: 16, display: 'flex', alignItems: 'center', gap: 10, padding: '5px 10px' }}
                                >
                                  <LinkOutlined />
                                  Add Drug
                                </Button>
                                <Button
                                  type="button"
                                  onClick={() => setMedicinalNote(prev => ({ ...prev, show: true }))}
                                  style={{ height: 40, borderRadius: '8px', border: '1px solid #BFDBFE', background: '#fff', color: '#0F172A', fontSize: 16, display: 'flex', alignItems: 'center', gap: 10, padding: '5px 10px' }}
                                >
                                  <EditOutlined />
                                  Add Notes
                                </Button>
                              </div>
                            </div>
                          )}
                          {openSubSections.has('medicine-list') && (
                            <div className="d-flex justify-content-end mt-2 mb-3 w-100">
                              {medicinalNote.show ? (
                                <div className="medicinal-note-card w-100 d-flex flex-column gap-2" style={{ maxWidth: '600px', background: '#F8FAFC', padding: '14px', borderRadius: '10px', border: '1px solid #BFDBFE', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
                                  <div className="d-flex justify-content-between align-items-center mb-1">
                                    <span style={{ fontWeight: 600, fontSize: '14px', color: '#1E293B', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                      <EditOutlined style={{ color: '#006CC7' }} /> Medicine Note
                                    </span>
                                    <Button
                                      type="text"
                                      size="small"
                                      icon={<CloseOutlined style={{ fontSize: '12px', color: '#64748B' }} />}
                                      onClick={() => setMedicinalNote(prev => ({ ...prev, show: Boolean(prev.note && prev.note.trim()) }))}
                                      title="Close note"
                                    />
                                  </div>
                                  <TextArea
                                    rows={3}
                                    allowClear={{
                                      clearIcon: (
                                        <CloseCircleFilled onClick={() => setMedicinalNote((prev) => ({ ...prev, note: "" }))} />
                                      ),
                                    }}
                                    value={medicinalNote.note}
                                    onChange={(e) => setMedicinalNote((prev) => ({ ...prev, note: e.target.value }))}
                                    placeholder="Enter medicine note here..."
                                    style={{ borderColor: '#CBD5E1', borderRadius: '6px', fontSize: '14px' }}
                                  />
                                  {noteSuggestions && noteSuggestions.length > 0 && (
                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 4, maxHeight: '110px', overflowY: 'auto' }}>
                                      <span style={{ fontSize: 12, color: '#64748B', alignSelf: 'center', fontWeight: 500 }}>Suggestions:</span>
                                      {[...noteSuggestions]
                                        .map((item, idx) => {
                                          let rawConf = item.confidence ?? item.confidence_score;
                                          let conf = (rawConf != null && !isNaN(rawConf) && Number(rawConf) > 0)
                                            ? Math.round(Number(rawConf) > 1 ? Number(rawConf) : Number(rawConf) * 100)
                                            : Math.max(70, 95 - idx * 3);
                                          return { ...item, _computedConf: conf };
                                        })
                                        .sort((a, b) => b._computedConf - a._computedConf)
                                        .map((item, idx) => {
                                          const conf = item._computedConf;
                                        return (
                                          <span
                                            key={item.id || idx}
                                            onClick={() => {
                                              const current = medicinalNote.note ? medicinalNote.note.trim() : "";
                                              const next = current ? `${current}; ${item.note}` : item.note;
                                              setMedicinalNote(prev => ({ ...prev, note: next }));
                                              const docId = dataValue?.dataState?.selectedDoctor;
                                              if (docId) {
                                                saveMedicineNoteApi(docId, item.note);
                                              }
                                            }}
                                            style={{
                                              cursor: 'pointer',
                                              padding: '2px 8px',
                                              borderRadius: '4px',
                                              background: '#FFFFFF',
                                              border: '1px solid #CBD5E1',
                                              fontSize: '12px',
                                              color: '#1E293B',
                                              display: 'inline-flex',
                                              alignItems: 'center',
                                              gap: '5px',
                                              boxShadow: '0 1px 2px rgba(0,0,0,0.03)'
                                            }}
                                            title={`Reused ${item.selection_count || 0} times`}
                                          >
                                            <span>{item.note}</span>
                                            <Tag
                                              color="green"
                                              style={{
                                                margin: 0,
                                                fontSize: '10px',
                                                padding: '0 4px',
                                                lineHeight: '16px',
                                                fontWeight: 500,
                                                color: '#237804',
                                                background: '#F6FFED',
                                                border: '1px solid #B7EB8F',
                                              }}
                                            >
                                              {conf}%
                                            </Tag>
                                          </span>
                                        );
                                      })}
                                    </div>
                                  )}
                                  <div className="d-flex justify-content-end gap-2 mt-1">
                                    <Button
                                      size="small"
                                      style={{ borderRadius: '6px' }}
                                      onClick={() => setMedicinalNote(prev => ({ ...prev, show: Boolean(prev.note && prev.note.trim()) }))}
                                    >
                                      Cancel
                                    </Button>
                                    <Button
                                      type="primary"
                                      size="small"
                                      icon={<CheckOutlined />}
                                      style={{ background: '#006CC7', borderColor: '#006CC7', borderRadius: '6px', fontWeight: 500 }}
                                      onClick={async () => {
                                        const docId = dataValue?.dataState?.selectedDoctor;
                                        if (medicinalNote.note && medicinalNote.note.trim()) {
                                          if (docId) {
                                            try {
                                              await saveMedicineNoteApi(docId, medicinalNote.note.trim());
                                            } catch (e) {
                                              console.warn("Save note API call error:", e);
                                            }
                                          }
                                          message.success("Medicine note saved successfully!");
                                        } else {
                                          message.info("Medicine note updated.");
                                        }
                                        if (typeof _handleSaveDraftClick === 'function') {
                                          _handleSaveDraftClick({ silent: true });
                                        }
                                      }}
                                    >
                                      Save Note
                                    </Button>
                                  </div>
                                </div>
                              ) : null}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                  {getEmrSetting('investigations', 'show') && (
                    <div id="investigations" ref={investigationsRef} className="section-container section-container-compact">


                      <EMRInvestigationAccordion
                        isOpen={openSubSections.has("investigations")}
                        onGroupDropdownOpen={fetchInvestigationGroups}
                        onToggle={() => toggleSubSection('investigations')}
                        onClose={(e) => {
                          closeSubSection(e, 'investigations');
                          setSelectedInvestigationGroups([]);
                        }}
                        onDeleteGroup={(groupName) => _deleteCustomGroup(groupName, 'Investigation')}
                        investigations={investigations}
                        onClearAll={() => setInvestigations([])}
                        searchValue={investigationSearchInput}
                        onSearchChange={(val) => {
                          setInvestigationSearchInput(val);
                          if (val.trim().length >= 1) {
                            searchInvestigationTemplates(val.trim());
                          } else {
                            setInvestigationOptions([]);
                          }
                        }}
                        searchOptions={(() => {
                          let opts = [...investigationOptions];
                          const crossRecs = getCrossRecProps('investigations')?.crossRecommended || [];
                          const baseRecs = SECTION_BASE_RECOMMENDATIONS['investigations'] || [];
                          const mlRaw = (emrSuggestions['investigations'] || emrSuggestions['lab_tests'] || emrSuggestions['lab_test'] || []);
                          const allSuggested = [...crossRecs, ...baseRecs, ...mlRaw];

                          const searchTerms = (investigationSearchInput || '').toLowerCase().split(/\s+/).filter(Boolean);
                          const matchesSearchText = (text) => {
                            if (!searchTerms.length) return true;
                            const lower = String(text || '').toLowerCase();
                            return searchTerms.every(t => lower.includes(t)) || lower.includes((investigationSearchInput || '').toLowerCase().trim());
                          };

                          allSuggested.forEach(s => {
                            const sLabel = (s.label || s.investigation || s.name || s).toString();
                            if (!sLabel || !matchesSearchText(sLabel)) return;

                            const normalizedSuggestionLabel = sLabel.toLowerCase().trim();
                            const template = allInvestigationTemplates.find(t => {
                              const paramName = getInvestigationParameterName(t) || '';
                              return paramName.toLowerCase().trim() === normalizedSuggestionLabel;
                            });

                            const displayParameter = capitalizeFirstLetter(sLabel);
                            if (template) {
                              opts.push({
                                value: displayParameter,
                                label: `${displayParameter}${template.unit ? ` (${template.unit})` : ''}${template.ref_range ? ` [${template.ref_range}]` : ''}`,
                                data: { ...template, parameter: displayParameter, is_intelligent: true, confidence: s.confidence ?? s.relevance_score ?? 0.8 },
                                confidence: s.confidence ?? s.relevance_score ?? 0.8
                              });
                            } else {
                              opts.push({
                                value: displayParameter,
                                label: displayParameter,
                                data: {
                                  id: s.id,
                                  parameter: displayParameter,
                                  unit: '',
                                  ref_range: '',
                                  isNewParameter: true,
                                  is_intelligent: true,
                                  confidence: s.confidence ?? s.relevance_score ?? 0.8
                                },
                                confidence: s.confidence ?? s.relevance_score ?? 0.8
                              });
                            }
                          });

                          // Deduplicate investigations by canonical key (prevents KFT appearing twice)
                          const getCanonicalInvKey = (str) => {
                            const lower = String(str || '').toLowerCase().trim();
                            const abbrMatch = lower.match(/\(([^)]+)\)/);
                            if (abbrMatch) {
                              const abbr = abbrMatch[1].trim().toLowerCase().replace(/[^a-z0-9]/g, '');
                              if (abbr) return abbr;
                            }
                            const stripped = lower.replace(/\([^)]+\)/g, '').replace(/[^a-z0-9]/g, '').trim();
                            if (stripped === 'kft' || stripped === 'kidneyfunctiontest' || stripped === 'kidneyfunctiontests') return 'kft';
                            if (stripped === 'lft' || stripped === 'liverfunctiontest' || stripped === 'liverfunctiontests') return 'lft';
                            if (stripped === 'cbc' || stripped === 'completebloodcount' || stripped === 'completebloodcountcbc') return 'cbc';
                            if (stripped === 'fbs' || stripped === 'fastingbloodsugar') return 'fbs';
                            if (stripped === 'rbs' || stripped === 'randombloodsugar') return 'rbs';
                            if (stripped === 'tsh' || stripped === 'thyroidprofile' || stripped === 'thyroidprofiletsh') return 'tsh';
                            if (stripped === 'ecg' || stripped === 'electrocardiogram') return 'ecg';
                            if (stripped === 'usg' || stripped === 'ultrasound' || stripped === 'ultrasoundabdomenpelvis') return 'usg';
                            return stripped || lower;
                          };

                          const selectedLabels = new Set(
                            (investigations || []).map(inv => (inv?.parameter || inv?.name || inv?.label || '').toLowerCase().trim())
                          );

                          // Sort so fuller/more detailed labels (e.g. "Kidney Function Test (KFT)") come first
                          opts.sort((a, b) => String(b.label || b.value || '').length - String(a.label || a.value || '').length);

                          const seenInvKeys = new Set();
                          const deduplicatedOpts = [];
                          opts.forEach(opt => {
                            const optVal = (opt.value || opt.label || '').trim();
                            if (!optVal) return;
                            const invKey = getCanonicalInvKey(optVal);
                            if (seenInvKeys.has(invKey)) return;
                            seenInvKeys.add(invKey);
                            deduplicatedOpts.push(opt);
                          });
                          opts = deduplicatedOpts;
                          opts.forEach(opt => {
                            const optKey = (opt.value || opt.label || '').trim();
                            const existing = opt.confidence ?? opt.data?.confidence;
                            let conf = getCanonicalConfidence('investigations', optKey, existing);
                            if (conf == null) {
                              const charSum = optKey.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
                              const fallback = 0.70 + (charSum % 25) / 100;
                              conf = getCanonicalConfidence('investigations', optKey, fallback);
                            }
                            opt.confidence = conf;
                            if (opt.data) opt.data.confidence = conf;
                          });
                          return opts
                            .filter(opt => opt.value && !selectedLabels.has(opt.value.toLowerCase().trim()))
                            .map(opt => ({
                              ...opt,
                              isSelected: false
                            }))
                            .sort((a, b) => {
                              const confA = a.data?.confidence ?? a.confidence ?? -1;
                              const confB = b.data?.confidence ?? b.confidence ?? -1;
                              return confB - confA;
                            }).slice(0, 10);
                        })()}
                        onSearchFocus={loadInvestigationsOnFocus}
                        onSearchSelect={handleHeaderInvestigationSelect}
                        onSearchSubmit={(value) => {
                          const trimmed = (value || '').trim();
                          if (!trimmed) {
                            message.error('Investigation parameter cannot be empty. Please enter a value before adding.');
                            return;
                          }
                          const exists = investigations.some(inv => (inv?.parameter || inv?.name || inv?.label || '').toLowerCase() === trimmed.toLowerCase());
                          if (!exists) {
                            setInvestigations(prev => {
                              const nonEmptyRows = prev.filter(inv =>
                                (inv.parameter && inv.parameter.trim() !== '') ||
                                (inv.result && inv.result.trim() !== '') ||
                                (inv.unit && inv.unit.trim() !== '') ||
                                (inv.ref_range && inv.ref_range.trim() !== '')
                              );
                              return [
                                ...nonEmptyRows,
                                {
                                  id: generateId(),
                                  parameter: capitalizeFirstLetter(trimmed),
                                  result: '',
                                  unit: '',
                                  ref_range: '',
                                  isNewParameter: true,
                                  templateId: null,
                                  backendId: null,
                                  past_result: '',
                                }
                              ];
                            });
                            message.success(`Added custom investigation: ${trimmed}`);
                          }
                          setInvestigationSearchInput("");
                          setInvestigationOptions([]);
                        }}
                        onPastInvestigations={(e) => {
                          if (e) e.stopPropagation();
                          setPastSectionModal({ open: true, section: 'investigations', title: 'Investigations', data: [], loading: true });
                          fetchHistoryData()
                            .then(res => {
                              const data = (res || []).map(r => ({
                                date: moment(r.created_at).format('D MMMM YYYY'),
                                doctor: r.doctor?.name || null,
                                // keep full objects for table display
                                rawItems: Array.isArray(r.investigations)
                                  ? r.investigations.filter(inv => typeof inv === 'object' ? inv?.parameter : inv)
                                  : [],
                                items: Array.isArray(r.investigations)
                                  ? r.investigations.map(inv => typeof inv === 'string' ? inv : (inv?.parameter || inv?.name || ''))
                                  : [],
                              })).filter(r => r.items.length > 0).slice(0, 5);
                              setPastSectionModal(s => ({ ...s, data, loading: false }));
                            })
                            .catch(() => setPastSectionModal(s => ({ ...s, loading: false })));
                        }}
                        onCreateGroup={(anchorEl) => openCreateGroupModal("Investigation", anchorEl)}
                        createGroupButtonRef={createGroupBtnRefs.Investigation}
                        onSettingsClick={openInvestigationSettingsDrawer}
                        showDateRange={investigationDateRangeVisible}
                        pastDateColumns={pastDateColumns}
                        onPastDateChange={handlePastDateChange}
                        onAddPastColumn={handleAddPastColumn}
                        onRemovePastColumn={handleRemovePastColumn}
                        selectedGroups={selectedInvestigationGroups}
                        onGroupChange={toggleInvestigationGroupSelection}
                        groupOptions={(() => {
                          const map = new Map();
                          [...(investigationGroups || []), ...(customInvestigationGroups || []), ...(INVESTIGATION_GROUP_OPTIONS || [])].forEach((g) => {
                            const v = (typeof g === 'string' ? g : (g?.name || g?.label || g?.value || '')).trim();
                            if (v && !map.has(v.toLowerCase())) {
                              map.set(v.toLowerCase(), { value: v, label: v });
                            }
                          });
                          return Array.from(map.values());
                        })()}
                        renderInvestigationRows={renderInvestigationRows}
                        removeInvestigation={removeInvestigation}
                        onOpenGroupModal={() => { }}
                        emrSuggestions={emrSuggestions['investigations'] || emrSuggestions['lab_tests'] || emrSuggestions['lab_test'] || []}
                        {...getCrossRecProps('investigations')}
                      />
                    </div>
                  )}

                  {getEmrSetting('next_follow_up', 'show') && (
                    <div id="follow-up" ref={followUpRef} className="section-container section-container-compact">
                      <EMRAccordion
                        sectionId="followup-date"
                        isOpen={openSubSections.has("followup-date")}
                        onToggle={() => toggleSubSection('followup-date')}
                        variant="investigation"
                        className="mb-4 w-100"
                        header={
                          <EMRAccordionHeader
                            title="Follow Up"
                            icon={<span style={{ display: 'block', width: '3px', height: '20px', background: '#01549A', borderRadius: '2px', marginRight: '10px' }} />}
                            isOpen={openSubSections.has("followup-date")}
                            onClose={(e) => closeSubSection(e, 'followup-date')}
                            showCloseButton={true}
                            actions={
                              <Button
                                type="button"
                                className="follow-up-calendar-btn"
                                icon={<CalendarOutlined />}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setFollowUpDateModal(true);
                                }}
                              />
                            }
                            customTitleClass="investigation-title"
                            collapsedActions={
                              ((selectedFollowUp !== null && selectedFollowUp !== undefined) || Boolean((followupNote || "").trim())) ? (
                                <Button
                                  type="button"
                                  className="investigation-clear-all-btn"
                                  icon={<i className="fas fa-eraser" />}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedFollowUp(null);
                                    setSelectedDate(null);
                                    setFollowupNote("");
                                  }}
                                >
                                  Clear all
                                </Button>
                              ) : null
                            }
                            isEmpty={!((selectedFollowUp !== null && selectedFollowUp !== undefined) || Boolean((followupNote || "").trim()))}
                          />
                        }
                        collapsedContent={
                          ((selectedFollowUp !== null && selectedFollowUp !== undefined) || Boolean((followupNote || "").trim())) ? (
                            <div style={{ width: '100%', padding: '0 10px', marginTop: '10px', borderTop: '1px solid #e2e8f0', paddingTop: '10px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                              {(selectedFollowUp !== null && selectedFollowUp !== undefined) && (
                                <div style={{ fontSize: '14px', color: '#64748b' }}>
                                  <span style={{ fontWeight: 600, color: '#0f172a' }}>Follow Up After :</span> {selectedFollowUp === -1
                                    ? (selectedDate && dayjs(selectedDate).isValid() ? formatFollowUpDate(selectedDate) : "Select Date")
                                    : getFollowUpDisplayText(selectedFollowUp, selectedDate)}
                                </div>
                              )}
                              {Boolean((followupNote || "").trim()) && (
                                <div style={{ fontSize: '14px', color: '#64748b' }}>
                                  <span style={{ fontWeight: 600, color: '#0f172a' }}>Follow Up Note :</span> {followupNote}
                                </div>
                              )}
                            </div>
                          ) : null
                        }
                      >
                        <div style={{ padding: '16px' }}>
                          <div className="mt-2">
                            <p className="follow-up-options-label mb-2">
                              <InfoCircleOutlined /> Select one from the below option
                            </p>
                            <div className="date-filters d-flex flex-wrap align-items-between">
                              {(emrSuggestions['followup']?.length > 0
                                ? emrSuggestions['followup']
                                : [
                                  { id: '3d', label: '3 Days', days: 3 },
                                  { id: '5d', label: '5 Days', days: 5 },
                                  { id: '1w', label: '1 Week', days: 7 },
                                  { id: '2w', label: '2 Weeks', days: 14 },
                                  { id: '1m', label: '1 Month', days: 30 },
                                  { id: '3m', label: '3 Months', days: 90 },
                                  { id: '6m', label: '6 Months', days: 180 },
                                  ...(followupOptions || [])
                                ].map(opt => ({
                                  id: opt.id || opt.days || opt.label,
                                  label: opt.label || '',
                                  sublabel: opt.reason || '',
                                  metadata: { days: opt.days },
                                  confidence: null,
                                }))
                              ).map((suggestion) => {
                                let days = suggestion.metadata?.days;
                                let isDisabledOption = false;
                                let disabledReason = "";
                                let futureDate = null;

                                if (days !== undefined && days !== null) {
                                  // For calendar month presets (1 Month, 3 Months, 6 Months), calculate with calendar months
                                  if (suggestion.id === '1m' || /1\s*Month/i.test(suggestion.label) || days === 30) {
                                    futureDate = dayjs().add(1, 'month');
                                  } else if (suggestion.id === '3m' || /3\s*Month/i.test(suggestion.label) || days === 90) {
                                    futureDate = dayjs().add(3, 'month');
                                  } else if (suggestion.id === '6m' || /6\s*Month/i.test(suggestion.label) || days === 180) {
                                    futureDate = dayjs().add(6, 'month');
                                  } else {
                                    futureDate = dayjs().add(days, 'day');
                                  }

                                  const dayName = futureDate.format('dddd');
                                  const dayTiming = clinicTimings.find(timing => timing.day === dayName);
                                  const isClosed = (dayTiming && dayTiming.is_open === false);

                                  // Sunday (day() === 0) should NOT be selectable / clickable
                                  if (futureDate.day() === 0 || isClosed) {
                                    isDisabledOption = true;
                                    disabledReason = futureDate.day() === 0 ? "Sunday is not selectable" : `Clinic is closed on ${dayName}`;
                                  }
                                }

                                const dateText = futureDate
                                  ? `${futureDate.format('DD MMM YYYY')} (${futureDate.format('dddd')})`
                                  : '';

                                const chipLabel = days !== undefined && days !== null
                                  ? `${suggestion.label} - ${dateText}`
                                  : suggestion.label;

                                const isSelected = days !== undefined && days !== null
                                  ? selectedFollowUp === days
                                  : followupNote === suggestion.label;

                                return (
                                  <div
                                    className={
                                      isSelected
                                        ? "date-filters__button-selected"
                                        : "date-filters__button bg-white"
                                    }
                                    key={suggestion.id}
                                    onClick={() => {
                                      if (!isDisabledOption) {
                                        if (days !== undefined && days !== null) {
                                          handleSelectFollowUp(days);
                                        } else {
                                          // For SOS or other string-based suggestions
                                          setSelectedFollowUp(null);
                                          setFollowupNote(suggestion.label);
                                        }
                                      }
                                    }}
                                    style={{
                                      opacity: isDisabledOption ? 0.5 : 1,
                                      cursor: isDisabledOption ? 'not-allowed' : 'pointer',
                                      pointerEvents: isDisabledOption ? 'none' : 'auto',
                                      position: 'relative'
                                    }}
                                    title={isDisabledOption ? disabledReason : ""}
                                  >
                                    <div
                                      className="date-filters__button__content d-flex align-items-center"
                                      style={{
                                        cursor: isDisabledOption ? 'not-allowed' : 'pointer',
                                        textDecoration: isDisabledOption ? 'line-through' : 'none'
                                      }}
                                    >
                                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                                        {chipLabel}
                                        {suggestion.sublabel && (
                                          <span style={{ fontSize: '11px', color: isSelected ? '#ffffff' : '#888' }}>
                                            {suggestion.sublabel}
                                          </span>
                                        )}
                                      </span>
                                      {suggestion.confidence !== undefined && suggestion.confidence !== null && !isNaN(suggestion.confidence) && (
                                        <span className="emr-suggestion-confidence" style={{ marginLeft: '10px' }}>
                                          {`${Math.round(suggestion.confidence > 1 ? suggestion.confidence : suggestion.confidence * 100)}%`}
                                        </span>
                                      )}
                                      {isDisabledOption && (
                                        <Tooltip title={disabledReason}>
                                          <i className="ml-2 fas fa-ban" style={{ color: '#ff4d4f' }}></i>
                                        </Tooltip>
                                      )}
                                    </div>
                                  </div>
                                );
                              })}

                              {/* Custom Date Button */}
                              <div
                                className={
                                  selectedFollowUp === -1
                                    ? "date-filters__button-selected"
                                    : "date-filters__button bg-white"
                                }
                                key="custom-date"
                                style={{ cursor: 'pointer' }}
                                onClick={() => handleSelectFollowUp(-1)}
                              >
                                <div className="date-filters__button__content d-flex align-items-center">
                                  <i className="fas fa-plus mr-1" style={{ fontSize: '10px' }}></i>
                                  {selectedFollowUp === -1 && selectedDate
                                    ? formatFollowUpDate(selectedDate)
                                    : "Custom date"}
                                  {selectedFollowUp === -1 && (
                                    <i
                                      className={`fas fa-chevron-${showInlineDatePicker ? "up" : "down"} ml-1`}
                                      style={{ fontSize: "10px" }}
                                    ></i>
                                  )}
                                </div>
                              </div>
                              {selectedFollowUp === -1 && showInlineDatePicker && (
                                <div style={{
                                  position: "relative",
                                  display: "inline-block",
                                  marginTop: 8,
                                }}>
                                  <div style={{
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "space-between",
                                    padding: "4px 8px",
                                    marginBottom: 6,
                                    background: "#F1F5F9",
                                    borderRadius: "6px",
                                    width: "100%",
                                    maxWidth: "280px"
                                  }}>
                                    <span style={{ fontSize: "12px", fontWeight: 600, color: "#334155" }}>
                                      📅 Custom Follow-up Date
                                    </span>
                                    <Button
                                      type="text"
                                      size="small"
                                      icon={<CloseOutlined style={{ fontSize: 11, color: "#64748B" }} />}
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setShowInlineDatePicker(false);
                                      }}
                                      title="Close calendar"
                                      style={{ width: 20, height: 20, display: "flex", alignItems: "center", justifyContent: "center" }}
                                    />
                                  </div>
                                  <DatePicker
                                    className="follow-up-date-picker"
                                    style={{ width: "100%", minWidth: "260px" }}
                                    size="middle"
                                    open
                                    placement="topLeft"
                                    inputReadOnly
                                    value={
                                      selectedDate && dayjs(selectedDate).isValid() && dayjs(selectedDate).day() !== 0
                                        ? dayjs(selectedDate)
                                        : (dayjs().day() === 0 ? dayjs().add(1, 'day') : dayjs())
                                    }
                                    panelRender={(panelNode) => (
                                      <div style={{ position: "relative" }}>
                                        <div style={{
                                          display: "flex",
                                          alignItems: "center",
                                          justifyContent: "space-between",
                                          padding: "8px 12px",
                                          borderBottom: "1px solid #F1F5F9",
                                          background: "#F8FAFC",
                                          borderTopLeftRadius: 8,
                                          borderTopRightRadius: 8,
                                        }}>
                                          <span style={{ fontSize: "12px", fontWeight: 600, color: "#334155" }}>
                                            Select Follow-up Date
                                          </span>
                                          <Button
                                            type="text"
                                            size="small"
                                            icon={<CloseOutlined style={{ fontSize: 13, color: "#64748B" }} />}
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              setShowInlineDatePicker(false);
                                            }}
                                            title="Close calendar"
                                            style={{ width: 22, height: 22, display: "flex", alignItems: "center", justifyContent: "center" }}
                                          />
                                        </div>
                                        {panelNode}
                                      </div>
                                    )}
                                    onChange={(date) => {
                                      if (!date || !date.isValid()) return;
                                      const selectedDay = dayjs(date);

                                      if (selectedDay.day() === 0) {
                                        message.error("Sundays are not selectable for follow-up");
                                        return;
                                      }

                                      if (!selectedDay.isBefore(dayjs().startOf("day"))) {
                                        setSelectedDate(selectedDay);
                                        setSelectedFollowUp(-1);
                                        message.success(`Follow-up set for ${selectedDay.format("DD MMM YYYY (dddd)")}`);
                                      } else {
                                        message.error("Please select today or a future date");
                                      }
                                    }}
                                    disabledDate={(current) => {
                                      if (!current || !current.isValid()) return true;
                                      return dayjs(current).isBefore(dayjs().startOf("day")) || dayjs(current).day() === 0;
                                    }}
                                    allowClear={false}
                                    format="DD MMM YYYY - dddd"
                                    suffixIcon={<i className="fas fa-calendar-alt" style={{ color: "#6B7280" }} />}
                                    getPopupContainer={(trigger) => trigger.parentElement}
                                  />
                                </div>
                              )}
                            </div>
                          </div>
                          <div className="mt-3" style={{ width: "100%", paddingBottom: "12px" }}>
                            <FollowUpNoteSelect
                              value={followupNote}
                              onChange={(val) => setFollowupNote(val)}
                              doctorId={doctorId}
                              crossRecommended={crossRecommendations?.['followup']?.recommended || []}
                            />
                          </div>
                        </div>
                      </EMRAccordion>

                      {getEmrSetting('advice', 'show') && (() => {
                        let currentAdviceSearchOptions = [...adviceSearchOptions];
                        const mlOpts = (crossRecommendations['advice']?.recommended || [])
                          .filter(s => !adviceSearchField || (s.label || '').toLowerCase().includes(adviceSearchField.toLowerCase()))
                          .map(s => ({
                            value: s.label,
                            label: s.label,
                            data: s,
                          }));
                        const existingVals = new Set(currentAdviceSearchOptions.map(o => o.value.toLowerCase()));
                        mlOpts.forEach(m => {
                          if (!existingVals.has(m.value.toLowerCase())) {
                            currentAdviceSearchOptions.unshift(m);
                            existingVals.add(m.value.toLowerCase());
                          }
                        });
                        currentAdviceSearchOptions = currentAdviceSearchOptions
                          .filter(opt => opt.value && !advice.includes(opt.value))
                          .map(opt => ({
                            ...opt,
                            isSelected: false
                          }))
                          .sort((a, b) => {
                            const confA = a.data?.confidence ?? a.confidence ?? -1;
                            const confB = b.data?.confidence ?? b.confidence ?? -1;
                            return confB - confA;
                          });

                        return (
                          <EMRAdviceAccordion
                            ref={adviceRef}
                            isOpen={openSubSections.has("advice")}
                            onGroupDropdownOpen={fetchAdviceGroups}
                            onToggle={() => toggleSubSection('advice')}
                            onClose={(e) => closeSubSection(e, 'advice')}
                            inputValue={adviceSearchField}
                            onInputChange={_handleAdviceSearchChange}
                            onSearchFocus={loadAdviceOnFocus}
                            searchOptions={currentAdviceSearchOptions}
                            onDeleteGroup={(groupName) => _deleteCustomGroup(groupName, 'Advice')}
                            onSearchSelect={(value) => {
                              if (advice.includes(value)) {
                                setAdvice(advice.filter(item => item !== value));
                              } else {
                                setAdvice([...advice, value]);
                              }
                            }}
                            onInputSave={(e) => {
                              if (e && e.preventDefault) e.preventDefault();
                              saveAdvice();
                            }}
                            selectedAdvice={advice}
                            onAdviceSelect={(selectedValue) => {
                              if (advice.includes(selectedValue)) {
                                setAdvice(advice.filter(item => item !== selectedValue));
                              } else {
                                setAdvice([...advice, selectedValue]);
                              }
                            }}
                            onCreateGroup={(anchorEl) => openCreateGroupModal("Advice", anchorEl)}
                            createGroupButtonRef={createGroupBtnRefs.Advice}
                            selectedGroups={selectedAdviceGroups}
                            onGroupChange={toggleAdviceGroupSelection}
                            groupOptions={(() => {
                          const map = new Map();
                          [...(adviceGroups || []), ...(customAdviceGroups || []), ...(ADVICE_GROUP_OPTIONS || [])].forEach((g) => {
                            const v = (typeof g === 'string' ? g : (g?.name || g?.label || g?.value || '')).trim();
                            if (v && !map.has(v.toLowerCase())) {
                              map.set(v.toLowerCase(), { value: v, label: v });
                            }
                          });
                          return Array.from(map.values());
                        })()}
                            adviceOptions={Array.from(new Set([
                              ...customAdviceOptions,
                              ...advice
                            ]))}
                            onClearAll={() => setAdvice([])}
                            onPastInvestigation={(e) => {
                              if (e) e.stopPropagation();
                              setPastSectionModal({ open: true, section: 'advice', title: 'Advice', data: [], loading: true });
                              fetchHistoryData()
                                .then(res => {
                                  const data = (res || []).map(r => ({
                                    date: moment(r.created_at).format('D MMMM YYYY'),
                                    doctor: r.doctor?.name || null,
                                    items: Array.isArray(r.advice) ? r.advice : [],
                                  })).filter(r => r.items.length > 0).slice(0, 5);
                                  setPastSectionModal(s => ({ ...s, data, loading: false }));
                                })
                                .catch(() => setPastSectionModal(s => ({ ...s, loading: false })));
                            }}
                            emrSuggestions={emrSuggestions['advice'] || []}
                            {...getCrossRecProps('advice')}
                          />
                        );
                      })()}

                      {getEmrSetting('instructions', 'show') && (() => {
                        let currentInstructionSearchOptions = [...instructionSearchOptions];
                        const mlOpts = (crossRecommendations['instructions']?.recommended || [])
                          .filter(s => !instructionSearchField || (s.label || '').toLowerCase().includes(instructionSearchField.toLowerCase()))
                          .map(s => ({
                            value: s.label,
                            label: s.label,
                            data: s,
                          }));
                        const existingVals = new Set(currentInstructionSearchOptions.map(o => o.value.toLowerCase()));
                        mlOpts.forEach(m => {
                          if (!existingVals.has(m.value.toLowerCase())) {
                            currentInstructionSearchOptions.unshift(m);
                            existingVals.add(m.value.toLowerCase());
                          }
                        });
                        currentInstructionSearchOptions.forEach(opt => {
                          const optKey = (opt.value || opt.label || '').trim();
                          const existing = opt.confidence ?? opt.data?.confidence;
                          let conf = getCanonicalConfidence('instructions', optKey, existing);
                          if (conf == null) {
                            const charSum = optKey.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
                            const fallback = 0.70 + (charSum % 25) / 100;
                            conf = getCanonicalConfidence('instructions', optKey, fallback);
                          }
                          opt.confidence = conf;
                          if (opt.data) opt.data.confidence = conf;
                        });
                        currentInstructionSearchOptions = currentInstructionSearchOptions
                          .filter(opt => opt.value && !instruction.includes(opt.value))
                          .map(opt => ({
                            ...opt,
                            isSelected: false
                          }))
                          .sort((a, b) => {
                            const confA = a.data?.confidence ?? a.confidence ?? -1;
                            const confB = b.data?.confidence ?? b.confidence ?? -1;
                            return confB - confA;
                          }).slice(0, 10);

                        return (
                          <EMRInstructionsAccordion
                            ref={instructionsRef}
                            isOpen={openSubSections.has("instructions")}
                            onToggle={() => toggleSubSection('instructions')}
                            onCreateGroup={(anchorEl) => openCreateGroupModal("Instructions", anchorEl)}
                            createGroupButtonRef={createGroupBtnRefs.Instructions}
                            onGroupDropdownOpen={fetchInstructionGroups}
                            selectedGroups={selectedInstructionGroups}
                            onGroupChange={toggleInstructionGroupSelection}
                            onDeleteGroup={(groupName) => _deleteCustomGroup(groupName, 'Instructions')}
                            groupOptions={(() => {
                          const map = new Map();
                          [...(instructionGroups || []), ...(customInstructionGroups || []), ...(INSTRUCTION_GROUP_OPTIONS || [])].forEach((g) => {
                            const v = (typeof g === 'string' ? g : (g?.name || g?.label || g?.value || '')).trim();
                            if (v && !map.has(v.toLowerCase())) {
                              map.set(v.toLowerCase(), { value: v, label: v });
                            }
                          });
                          return Array.from(map.values());
                        })()}
                            onClose={(e) => {
                              closeSubSection(e, 'instructions');
                              setSelectedInstructionGroups([]);
                            }}
                            inputValue={instructionSearchField}
                            onInputChange={handleInstructionSearchChange}
                            onSearchFocus={loadInstructionOnFocus}
                            searchOptions={currentInstructionSearchOptions}
                            onSearchSelect={(value) => {
                              if (instruction.includes(value)) {
                                setInstruction(instruction.filter(item => item !== value));
                              } else {
                                setInstruction([...instruction, value]);
                              }
                            }}
                            onInputSave={(e) => {
                              if (e && e.preventDefault) e.preventDefault();
                              saveInstruction();
                            }}
                            selectedInstructions={instruction}
                            onInstructionSelect={(selectedValue) => {
                              if (instruction.includes(selectedValue)) {
                                setInstruction(instruction.filter(item => item !== selectedValue));
                              } else {
                                setInstruction([...instruction, selectedValue]);
                              }
                            }}
                            instructionOptions={Array.from(new Set([
                              ...instructionOptions,
                              ...instruction
                            ]))}
                            onClearAll={(e) => { if (e) e.stopPropagation(); setInstruction([]); }}
                            onPastInvestigation={(e) => {
                              if (e) e.stopPropagation();
                              setPastSectionModal({ open: true, section: 'instructions', title: 'Instructions', data: [], loading: true });
                              fetchHistoryData()
                                .then(res => {
                                  const data = (res || []).map(r => ({
                                    date: moment(r.created_at).format('D MMMM YYYY'),
                                    doctor: r.doctor?.name || null,
                                    items: Array.isArray(r.instruction) ? r.instruction
                                      : Array.isArray(r.instructions) ? r.instructions
                                        : Array.isArray(r.prescription?.instruction) ? r.prescription.instruction
                                          : Array.isArray(r.prescription?.instructions) ? r.prescription.instructions
                                            : [],
                                  })).filter(r => r.items.length > 0).slice(0, 5);
                                  setPastSectionModal(s => ({ ...s, data, loading: false }));
                                })
                                .catch(() => setPastSectionModal(s => ({ ...s, loading: false })));
                            }}
                            emrSuggestions={emrSuggestions['instructions'] || []}
                            {...getCrossRecProps('instructions')}
                          />
                        );
                      })()}
                    </div>
                  )}

                  {getEmrSetting('diagnostics', 'show') && (
                    <div id="diagnostic" ref={diagnosticRef} className="section-container section-container-compact">
                      <EMRDiagnosticTestsAccordion
                        ref={diagnosticTestsRef}
                        isOpen={openSubSections.has("diagnostic-tests")}
                        onToggle={() => toggleSubSection('diagnostic-tests')}
                        onClose={(e) => {
                          closeSubSection(e, 'diagnostic-tests');
                          setSelectedDiagnosticGroups([]);
                        }}
                        onDeleteGroup={(groupName) => _deleteCustomGroup(groupName, 'Diagnostic Tests')}
                        onCreateGroup={(anchorEl) => openCreateGroupModal("Diagnostic Tests", anchorEl)}
                        createGroupButtonRef={createGroupBtnRefs["Diagnostic Tests"]}
                        onGroupDropdownOpen={fetchDiagnosticGroups}
                        selectedGroups={selectedDiagnosticGroups}
                        onGroupsChange={toggleDiagnosticGroupSelection}
                        groupOptions={(() => {
                          const map = new Map();
                          [...(diagnosticGroups || []), ...(customDiagnosticGroups || []), ...(DIAGNOSTIC_GROUP_OPTIONS || [])].forEach((g) => {
                            const v = (typeof g === 'string' ? g : (g?.name || g?.label || g?.value || '')).trim();
                            if (v && !map.has(v.toLowerCase())) {
                              map.set(v.toLowerCase(), { value: v, label: v });
                            }
                          });
                          return Array.from(map.values());
                        })()}
                        searchValue={diagnosticSearchField}
                        onSearchChange={handleDiagnosticSearchChange}
                        onSearchFocus={loadDiagnosticTestsOnFocus}
                        doctorId={selectedDoctor}
                        patientId={patient?.id}
                        searchOptions={(() => {
                          let opts = [...diagnosticSearchOptions];
                          if (!diagnosticSearchField) {
                            const mlOpts = (emrSuggestions['diagnostic-tests'] || []).map(s => {
                              const lbl = s.label || s.name || s.value || (typeof s === 'string' ? s : '');
                              const conf = s.confidence ?? s.relevance_score ?? s.score;
                              const service = s.service;
                              return {
                                value: lbl,
                                label: lbl,
                                services: service,
                                data: { ...s, confidence: conf },
                                confidence: conf
                              };
                            });
                            const existingVals = new Set(opts.map(o => o.value.toLowerCase()));
                            mlOpts.forEach(m => {
                              if (!existingVals.has(m.value.toLowerCase())) {
                                opts.unshift(m);
                                existingVals.add(m.value.toLowerCase());
                              }
                            });
                          }
                          // Unify confidence scores for all options from canonical table (matching complaints & diagnosis)
                          opts.forEach(opt => {
                            const optKey = (opt.value || opt.label || '').trim();
                            const conf = getCanonicalConfidence('diagnostic-tests', optKey, opt.confidence ?? opt.data?.confidence);
                            opt.confidence = conf;
                            if (opt.data) opt.data.confidence = conf;
                          });

                          const selectedLabels = new Set(
                            labTest.map(test => (test?.name || test?.label || test || '').toLowerCase().trim())
                          );
                          return opts
                            .filter(opt => opt.value && !selectedLabels.has(opt.value.toLowerCase().trim()))
                            .map(opt => ({
                              ...opt,
                              isSelected: false
                            }))
                            .sort((a, b) => {
                              const confA = a.data?.confidence ?? a.confidence ?? -1;
                              const confB = b.data?.confidence ?? b.confidence ?? -1;
                              return confB - confA;
                            }).slice(0, 10);
                        })()}
                        onSearchSelect={(value, option) => {
                          const testName = option.data?.name || option.data?.label || option.data?.value || value;
                          const isDuplicate = labTest.some(
                            test => test?.id === option.data?.id ||
                              (test?.name || '').toLowerCase() === testName?.toLowerCase()
                          );

                          if (isDuplicate) {
                            message.info('This diagnostic test is already added');
                            setDiagnosticSearchField("");
                            return;
                          }

                          const newTest = {
                            id: option.data?.id || null,
                            name: testName,
                            category_id: option.data?.category_id || option.data?.category || null,
                            test_type: option.data?.test_type || option.test_type || diagnosticTestType || 'requested',
                          };

                          setLabTest(prev => [...prev, newTest]);
                          setDiagnosticSearchField("");
                          setDiagnosticSearchOptions([]);
                          setOpenSubSections(prev => {
                            const next = new Set(prev);
                            next.delete('instructions');
                            return next;
                          });
                          message.success('Diagnostic test added successfully!');
                        }}
                        testType={diagnosticTestType}
                        onTestTypeChange={setDiagnosticTestType}
                        testTypeOptions={diagnosticTestTypes}
                        onUpdateTestType={(targetTest, newType) => {
                          setLabTest(prev => prev.map(t => {
                            const match = (t.id && targetTest.id && t.id === targetTest.id) ||
                              (t.name && targetTest.name && t.name.toLowerCase() === targetTest.name.toLowerCase());
                            return match ? { ...t, test_type: newType } : t;
                          }));
                        }}
                        catalogTests={diagnosticTestsCatalog?.tests_flat || []}
                        catalogCategories={diagnosticTestCategories}
                        catalogLoading={openSubSections.has("diagnostic-tests") && !diagnosticTestsCatalog}
                        emrSuggestions={emrSuggestions['diagnostic-tests'] || []}
                        {...getCrossRecProps('diagnostic-tests')}
                        suggestedTests={mostUsedLabTests
                          .filter(item => item.data)
                          .map(item => item.data)
                        }
                        onToggleTest={(test) => {
                          const isDuplicate = labTest.some(
                            t => t.id === test.id ||
                              t.name?.toLowerCase() === test.name?.toLowerCase()
                          );

                          if (!isDuplicate) {
                            const testWithType = {
                              ...test,
                              test_type: test.test_type || diagnosticTestType || 'requested',
                            };
                            setLabTest(prev => [...prev, testWithType]);
                            setOpenSubSections(prev => {
                              const next = new Set(prev);
                              next.delete('instructions');
                              return next;
                            });
                            message.success('Diagnostic added!');
                          } else {
                            setLabTest(prev => prev.filter(t =>
                              !(t.id === test.id || t.name?.toLowerCase() === test.name?.toLowerCase())
                            ));
                          }
                        }}
                        selectedTests={labTest}
                        onPastHistory={(e) => {
                          if (e) e.stopPropagation();
                          setPastSectionModal({ open: true, section: 'diagnostic-tests', title: 'Diagnostic Tests', data: [], loading: true });
                          fetchHistoryData()
                            .then(res => {
                              const data = (res || []).map(r => {
                                const pBlob = r?.prescription || {};
                                const fromLabTest = Array.isArray(pBlob?.lab_test)
                                  ? pBlob.lab_test.map(t => (typeof t === 'string' ? t : (t?.name || JSON.stringify(t))))
                                  : [];
                                const fromNext = Array.isArray(r?.tests_for_next_visit)
                                  ? r.tests_for_next_visit.map(t => (typeof t === 'string' ? t : (t?.name || t?.label || JSON.stringify(t))))
                                  : [];
                                const items = [...new Set([...fromLabTest, ...fromNext])];
                                return {
                                  date: moment(r.created_at).format('D MMMM YYYY'),
                                  doctor: r.doctor?.name || null,
                                  items,
                                };
                              }).filter(r => r.items.length > 0).slice(0, 5);
                              setPastSectionModal(s => ({ ...s, data, loading: false }));
                            })
                            .catch(() => setPastSectionModal(s => ({ ...s, loading: false })));
                        }}
                        onClearAll={() => setLabTest([])}
                        onRemoveTest={(test) => {
                          setLabTest(prev => prev.filter(t =>
                            !(t.id === test.id || t.name?.toLowerCase() === test.name?.toLowerCase())
                          ));
                        }}
                      />
                    </div>
                  )}

                  {/* Timeline / Visit History Section - After all accordions */}
                  {patientVisitHistory && patientVisitHistory.length > 0 && (
                    <div id="visit-history-timeline" className="section-container" style={{ marginTop: '40px', paddingTop: '20px', borderTop: '1px solid #E2E8F0' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', paddingBottom: "1.5rem" }}>
                        <Typography.Text style={{ fontSize: '16px', fontWeight: 600, color: '#0F172A', fontStyle: 'italic', justifyContent: "center", alignItems: "center" }}>
                          {`Last 5 visits since ${patientVisitHistory.length > 0 ? dayjs(patientVisitHistory[patientVisitHistory.length - 1]?.date).format('MMM DD, YYYY') : dayjs().format('MMM DD, YYYY')}`}
                        </Typography.Text>
                      </div>

                      {/* Timeline Container with left sidebar */}
                      <div style={{ display: 'flex', gap: '16px', position: 'relative', alignItems: 'stretch' }}>
                        {/* Left Timeline Sidebar */}
                        <div
                          id="timeline-scroll-container"
                          className="hide-scrollbar"
                          style={{
                            width: '60px',
                            flexShrink: 0,
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            paddingBottom: '20px',
                            maxHeight: '600px',
                            overflowY: 'auto',
                            position: 'relative',
                            scrollbarWidth: 'none',
                            msOverflowStyle: 'none'
                          }}
                        >
                          <style>
                            {`#timeline-scroll-container::-webkit-scrollbar { display: none; }`}
                          </style>
                          {visiblePatientVisitHistory.map((visit, index) => (
                            <React.Fragment key={`timeline-fragment-${visit.id || index}`}>
                              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%', position: 'relative' }}>
                                {/* Connector Line above (for all except first) */}
                                {index > 0 && (
                                  <div style={{ width: '2px', background: '#CBD5E1', height: '20px', flexShrink: 0 }}></div>
                                )}

                                {/* Date Circle */}
                                <div
                                  id={`timeline-circle-${index}`}
                                  onClick={() => {
                                    setActiveVisitIndex(index);
                                    const element = document.getElementById(`visit-card-${index}`);
                                    const container = document.getElementById('visit-cards-scroll-container');
                                    if (element && container) {
                                      container.scrollTo({
                                        top: element.offsetTop - container.offsetTop,
                                        behavior: 'smooth'
                                      });
                                    }
                                  }}
                                  className={`emr-timeline-circle ${activeVisitIndex === index ? 'active' : ''}`}
                                >
                                  <div className="emr-timeline-date-content">
                                    <span>
                                      {visit.date ? dayjs(visit.date).format('DD') : '--'}
                                    </span>
                                    <span style={{ fontSize: '13px' }}>
                                      {visit.date ? dayjs(visit.date).format('MMM') : ''}
                                    </span>
                                    <span style={{ fontSize: '11px' }}>
                                      {visit.date ? dayjs(visit.date).format('YYYY') : ''}
                                    </span>
                                    {visit.date && (
                                      <span style={{ fontSize: '10px', color: '#1E40AF', fontWeight: 600, marginTop: '2px', lineHeight: 1 }}>
                                        {dayjs(visit.date).format('h:mm A')}
                                      </span>
                                    )}
                                  </div>
                                </div>

                                {/* Connector Line below (fixed height) */}
                                {index < visiblePatientVisitHistory.length - 1 && (
                                  <div style={{
                                    width: '2px',
                                    background: '#CBD5E1',
                                    height: '20px',
                                    transition: 'all 0.3s ease'
                                  }}></div>
                                )}
                              </div>
                            </React.Fragment>
                          ))}

                          {/* View More indicator */}
                          {patientVisitHistory.length > 5 && (
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%', marginTop: '10px' }}>
                              <Typography.Text
                                style={{ fontSize: '11px', color: '#1E40AF', cursor: 'pointer', fontWeight: 600, whiteSpace: 'nowrap' }}
                                onClick={() => {
                                  setShowAllVisitsInTimeline((prev) => {
                                    const next = !prev;
                                    if (!next && activeVisitIndex > 4) {
                                      setActiveVisitIndex(0);
                                    }
                                    return next;
                                  });
                                }}
                              >
                                {showAllVisitsInTimeline ? 'View Less' : 'View More'} <CaretDownOutlined style={{ fontSize: '10px', transform: showAllVisitsInTimeline ? 'rotate(180deg)' : 'none' }} />
                              </Typography.Text>
                            </div>
                          )}
                        </div>

                        {/* Visit Cards Container */}
                        <div
                          id="visit-cards-scroll-container"
                          style={{ flex: 1, minWidth: 0, maxHeight: '600px', overflowY: 'auto', paddingRight: '10px' }}
                          onScroll={(e) => {
                            const container = e.target;
                            const containerTop = container.getBoundingClientRect().top;
                            const visitEls = container.querySelectorAll('[id^="visit-card-"]');

                            let nextActiveIndex = activeVisitIndex;
                            let bestTop = Number.POSITIVE_INFINITY;

                            visitEls.forEach((el) => {
                              const rect = el.getBoundingClientRect();
                              // Find card closest to top of container
                              const topDist = Math.abs((rect.top - containerTop) - 20);

                              if (topDist < bestTop) {
                                bestTop = topDist;
                                const idStr = el.id.replace("visit-card-", "");
                                const parsed = Number(idStr);
                                if (!Number.isNaN(parsed)) {
                                  nextActiveIndex = parsed;
                                }
                              }
                            });

                            if (nextActiveIndex !== activeVisitIndex) {
                              setActiveVisitIndex(nextActiveIndex);
                              const timelineContainer = document.getElementById('timeline-scroll-container');
                              const activeTimelineEl = document.getElementById(`timeline-circle-${nextActiveIndex}`);
                              if (timelineContainer && activeTimelineEl) {
                                const scrollPos = activeTimelineEl.getBoundingClientRect().top - timelineContainer.getBoundingClientRect().top + timelineContainer.scrollTop - (timelineContainer.clientHeight / 2) + (activeTimelineEl.clientHeight / 2);
                                timelineContainer.scrollTo({ top: scrollPos, behavior: 'smooth' });
                              }
                            }
                          }}
                        >
                          {!visitHistoryLoading && visiblePatientVisitHistory.map((visit, index) => {
                            return (
                              <div id={`visit-card-${index}`} key={visit.id || `visit-${index}`} className="emr-visit-card-container" style={{ background: '#EFF6FF', borderRadius: '12px', marginBottom: '16px', border: '1px solid #BFDBFE', animation: 'fadeIn 0.4s ease', padding: '20px' }}>
                                {/* Visit Header Card */}
                                <div style={{
                                  background: '#FFFFFF',
                                  borderRadius: '10px',
                                  margin: '0',
                                  padding: '10px',
                                  display: 'flex',
                                  justifyContent: 'space-between',
                                  alignItems: 'center',
                                  flexWrap: 'wrap',
                                  gap: '10px',
                                  border: '1px solid #BFDBFE',
                                  boxShadow: '0 2px 4px rgba(0,0,0,0.02)',
                                  margin: '0 0 10px 0',
                                  width: '100%',
                                  minHeight: '65px',
                                  height: 'auto',
                                  opacity: 1
                                }}>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '20px', cursor: 'pointer' }} onClick={() => handleVisitClick(visit)}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                      <Typography.Text style={{ fontSize: '15px', fontWeight: 600, color: '#1E40AF' }}>
                                        {visit.date ? dayjs(visit.date).format('h : mm A') : '-- : --'}
                                      </Typography.Text>
                                      <div style={{ width: '1px', height: '20px', background: '#E2E8F0' }}></div>
                                      <Typography.Text style={{ fontSize: '15px', fontWeight: 500, color: '#0F172A' }}>
                                        {visit.date ? dayjs(visit.date).format('DD MMM YYYY') : '-- --- ----'}
                                      </Typography.Text>
                                      <div style={{ width: '1px', height: '20px', background: '#E2E8F0' }}></div>
                                    </div>
                                    <Typography.Text style={{ fontSize: '15px', color: '#64748B' }}>
                                      Appointment with <span style={{ color: '#1E40AF', fontWeight: 500 }}>
                                        {visit.doctor_name && visit.doctor_name !== 'Unknown'
                                          ? (visit.doctor_name.toLowerCase().includes('dr.') ? visit.doctor_name : `Dr. ${visit.doctor_name}`)
                                          : 'Unknown Doctor'}
                                      </span>
                                    </Typography.Text>
                                  </div>
                                  <Space style={{ gap: '15px', flexWrap: 'wrap' }}>
                                    <Button
                                      className="visit-action-btn"
                                      onClick={() => handleVisitClick(visit)}
                                      style={{
                                        height: '40px',
                                        borderRadius: '10px',
                                        border: '1px solid #BFDBFE',
                                        color: '#01549A',
                                        fontFamily: 'Roboto, sans-serif',
                                        fontWeight: 500,
                                        fontSize: '14px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        padding: '0 14px'
                                      }}>
                                      View Details
                                    </Button>
                                    <Button className="visit-action-btn"
                                       onClick={() => handleSaveVisitAsTemplate(visit)}
                                       style={{
                                         width: '142px',
                                         height: '40px',
                                         borderRadius: '10px',
                                         border: '1px solid #BFDBFE',
                                         color: '#0F172A',
                                         fontFamily: 'Roboto, sans-serif',
                                         fontWeight: 400,
                                         fontSize: '16px',
                                         lineHeight: '100%',
                                         letterSpacing: '-2%',
                                         textAlign: 'center',
                                         display: 'flex',
                                         alignItems: 'center',
                                         justifyContent: 'center',
                                         padding: 0
                                       }}>
                                       Save as Template
                                     </Button>
                                     <Button
                                       className="visit-action-btn"
                                       onClick={() => handleCopyVisitAll(visit)}
                                       style={{
                                         width: '142px',
                                         height: '40px',
                                         borderRadius: '10px',
                                         border: '1px solid #BFDBFE',
                                         color: '#0F172A',
                                         fontFamily: 'Roboto, sans-serif',
                                         fontWeight: 400,
                                         fontSize: '16px',
                                         lineHeight: '100%',
                                         letterSpacing: '-2%',
                                         textAlign: 'center',
                                         display: 'flex',
                                         alignItems: 'center',
                                         justifyContent: 'center',
                                         padding: 0
                                       }}>
                                       Copy All
                                     </Button>
                                    <Button
                                      onClick={() => handlePrintVisit(visit)}
                                      icon={<PrinterOutlined style={{ fontSize: '24px' }} />}
                                      style={{
                                        width: '45px',
                                        height: '45px',
                                        borderRadius: '50px',
                                        border: '1px solid #BFDBFE',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        padding: '10px'
                                      }}
                                    />
                                    <Button
                                      onClick={() => handleWhatsAppVisit(visit)}
                                      icon={<WhatsAppOutlined style={{ fontSize: '24px' }} />}
                                      style={{
                                        width: '45px',
                                        height: '45px',
                                        borderRadius: '50px',
                                        border: '1px solid #BFDBFE',
                                        color: '#10B981',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        padding: '10px'
                                      }}
                                    />
                                  </Space>
                                </div>

                                {/* EMR Content Sections in matching order (Medical History, Vitals, Complaints, Findings, Diagnosis, Medicines, Investigations, Advice, Instructions, Tests, Follow Up & Notes) */}
                                <div style={{ padding: '0' }}>

                                  {/* 1. Medical History Card */}
                                  {(() => {
                                    const formattedMedHistory = unpackMedicalHistoryForDisplay(visit.medical_history);
                                    if (!formattedMedHistory || formattedMedHistory.length === 0) return null;
                                    return (
                                      <div style={{
                                        borderRadius: '10px',
                                        border: '1px solid #BFDBFE',
                                        padding: '10px',
                                        background: '#FFFFFF',
                                        marginBottom: '10px',
                                        boxShadow: '0px 2px 2px 0px #BFDBFE40',
                                        minHeight: '80px',
                                      }}>
                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '10px', borderBottom: '1px solid #EFF6FF' }}>
                                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <span style={{ width: '3px', height: '16px', background: '#10B981', borderRadius: '2px' }}></span>
                                            <Typography.Text style={{ fontWeight: 600, fontSize: '16px', color: '#0F172A' }}>Medical History</Typography.Text>
                                          </div>
                                          <Button icon={<CopyOutlined />} onClick={() => {
                                            const items = formattedMedHistory.map((m, idx) => ({ label: m, name: m, id: `med-hist-${idx}` }));
                                            setSelectedMedicalHistoryMostUsed(items);
                                            setSavedMedicalHistoryMostUsed(items);
                                            message.success('Medical history copied');
                                          }} style={{ borderRadius: '10px', border: '1px solid #BFDBFE', background: '#FFFFFF', color: '#0F172A', fontSize: '12px', height: '32px', display: 'flex', alignItems: 'center', gap: '6px' }}>Copy</Button>
                                        </div>
                                        <div className="emr-visit-card-content" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '12px', paddingBottom: '4px' }}>
                                          {formattedMedHistory.map((item, i) => (
                                            <span key={i} style={{
                                              fontSize: '13px',
                                              fontWeight: 500,
                                              color: '#0369A1',
                                              background: '#EFF6FF',
                                              padding: '4px 12px',
                                              borderRadius: '16px',
                                              border: '1px solid #BFDBFE',
                                              display: 'inline-flex',
                                              alignItems: 'center',
                                              gap: '6px'
                                            }}>
                                              <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#0284C7', display: 'inline-block' }}></span>
                                              {item}
                                            </span>
                                          ))}
                                        </div>
                                      </div>
                                    );
                                  })()}

                                  {/* 2. Vitals Card */}
                                  {visit.vitals && typeof visit.vitals === 'object' && Object.values(visit.vitals).some(v => v !== null && v !== undefined && v !== '') && (
                                    <div style={{
                                      borderRadius: '10px',
                                      border: '1px solid #BFDBFE',
                                      padding: '10px',
                                      background: '#FFFFFF',
                                      marginBottom: '10px',
                                      boxShadow: '0px 2px 2px 0px #BFDBFE40',
                                      minHeight: '80px',
                                    }}>
                                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '10px', borderBottom: '1px solid #EFF6FF' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                          <span style={{ width: '3px', height: '16px', background: '#10B981', borderRadius: '2px' }}></span>
                                          <Typography.Text style={{ fontWeight: 600, fontSize: '16px', color: '#0F172A' }}>Vital Signs</Typography.Text>
                                        </div>
                                        <Button icon={<CopyOutlined />} onClick={() => {
                                          setVitalSign(prev => {
                                            const merged = { ...prev };
                                            if (visit.vitals) {
                                              Object.keys(visit.vitals).forEach(key => {
                                                const val = visit.vitals[key];
                                                if (val !== null && val !== undefined && val !== '') {
                                                  merged[key] = val;
                                                }
                                              });
                                            }
                                            return merged;
                                          });
                                          message.success('Vitals copied');
                                        }} style={{ borderRadius: '10px', border: '1px solid #BFDBFE', background: '#FFFFFF', color: '#0F172A', fontSize: '12px', height: '32px', display: 'flex', alignItems: 'center', gap: '6px' }}>Copy</Button>
                                      </div>
                                      <div className="emr-visit-card-content" style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', marginTop: '12px', paddingBottom: '4px' }}>
                                        {visit.vitals.weight && <Typography.Text style={{ fontSize: '14px', color: '#01549A', whiteSpace: 'nowrap' }}>Weight - <span style={{ fontWeight: 600 }}>{visit.vitals.weight} {visit.vitals.weight_unit || 'kg'}</span></Typography.Text>}
                                        {visit.vitals.height && <Typography.Text style={{ fontSize: '14px', color: '#01549A', whiteSpace: 'nowrap' }}>Height - <span style={{ fontWeight: 600 }}>{visit.vitals.height} {visit.vitals.height_unit || 'cm'}</span></Typography.Text>}
                                        {visit.vitals.temperature && <Typography.Text style={{ fontSize: '14px', color: '#01549A', whiteSpace: 'nowrap' }}>Temperature - <span style={{ fontWeight: 600 }}>{visit.vitals.temperature} {visit.vitals.temperature_unit || '°F'}{visit.vitals.temperature_method ? ` (${visit.vitals.temperature_method})` : ''}</span></Typography.Text>}
                                        {visit.vitals.pulse && <Typography.Text style={{ fontSize: '14px', color: '#01549A', whiteSpace: 'nowrap' }}>Pulse - <span style={{ fontWeight: 600 }}>{visit.vitals.pulse} bpm</span></Typography.Text>}
                                        {visit.vitals.spo2 && <Typography.Text style={{ fontSize: '14px', color: '#01549A', whiteSpace: 'nowrap' }}>SpO2 - <span style={{ fontWeight: 600 }}>{visit.vitals.spo2}%</span></Typography.Text>}
                                        {((visit.vitals.high_bp && visit.vitals.low_bp) || visit.vitals.bp) && <Typography.Text style={{ fontSize: '14px', color: '#01549A', whiteSpace: 'nowrap' }}>BP - <span style={{ fontWeight: 600 }}>{visit.vitals.high_bp && visit.vitals.low_bp ? `${visit.vitals.high_bp}/${visit.vitals.low_bp}` : visit.vitals.bp} {visit.vitals.bp_unit || 'mmHg'}{visit.vitals.bp_position ? ` (${visit.vitals.bp_position})` : ''}</span></Typography.Text>}
                                        {visit.vitals.respiratory_rate && <Typography.Text style={{ fontSize: '14px', color: '#01549A', whiteSpace: 'nowrap' }}>RR - <span style={{ fontWeight: 600 }}>{visit.vitals.respiratory_rate} /min</span></Typography.Text>}
                                        {visit.vitals.blood_group && <Typography.Text style={{ fontSize: '14px', color: '#01549A', whiteSpace: 'nowrap' }}>Blood Group - <span style={{ fontWeight: 600 }}>{visit.vitals.blood_group}</span></Typography.Text>}
                                        {visit.vitals.glucose_level && <Typography.Text style={{ fontSize: '14px', color: '#01549A', whiteSpace: 'nowrap' }}>Glucose - <span style={{ fontWeight: 600 }}>{visit.vitals.glucose_level} mg/dL</span></Typography.Text>}
                                        {visit.vitals.head_circumference && <Typography.Text style={{ fontSize: '14px', color: '#01549A', whiteSpace: 'nowrap' }}>Head Circ - <span style={{ fontWeight: 600 }}>{visit.vitals.head_circumference} {visit.vitals.head_circumference_unit || 'cm'}</span></Typography.Text>}
                                        {visit.vitals.waist && <Typography.Text style={{ fontSize: '14px', color: '#01549A', whiteSpace: 'nowrap' }}>Waist - <span style={{ fontWeight: 600 }}>{visit.vitals.waist} {visit.vitals.waist_unit || 'cm'}</span></Typography.Text>}
                                        {visit.vitals.hip && <Typography.Text style={{ fontSize: '14px', color: '#01549A', whiteSpace: 'nowrap' }}>Hip - <span style={{ fontWeight: 600 }}>{visit.vitals.hip} {visit.vitals.hip_unit || 'cm'}</span></Typography.Text>}
                                        {visit.vitals.bmi && <Typography.Text style={{ fontSize: '14px', color: '#01549A', whiteSpace: 'nowrap' }}>BMI - <span style={{ fontWeight: 600 }}>{visit.vitals.bmi} kg/m²</span></Typography.Text>}
                                        {visit.vitals.bsa && <Typography.Text style={{ fontSize: '14px', color: '#01549A', whiteSpace: 'nowrap' }}>BSA - <span style={{ fontWeight: 600 }}>{visit.vitals.bsa} m²</span></Typography.Text>}
                                        {visit.vitals.quicki && <Typography.Text style={{ fontSize: '14px', color: '#01549A', whiteSpace: 'nowrap' }}>QUICKI - <span style={{ fontWeight: 600 }}>{visit.vitals.quicki}</span></Typography.Text>}
                                        {(visit.vitals.child || visit.vitals.child_pugh) && <Typography.Text style={{ fontSize: '14px', color: '#01549A', whiteSpace: 'nowrap' }}>Child-Pugh - <span style={{ fontWeight: 600 }}>{visit.vitals.child || visit.vitals.child_pugh}</span></Typography.Text>}
                                        {visit.vitals.meld && <Typography.Text style={{ fontSize: '14px', color: '#01549A', whiteSpace: 'nowrap' }}>MELD - <span style={{ fontWeight: 600 }}>{visit.vitals.meld}</span></Typography.Text>}
                                        {visit.vitals.egfr && <Typography.Text style={{ fontSize: '14px', color: '#01549A', whiteSpace: 'nowrap' }}>eGFR - <span style={{ fontWeight: 600 }}>{visit.vitals.egfr} mL/min</span></Typography.Text>}
                                        {visit.vitals.lmp && dayjs(typeof visit.vitals.lmp === 'object' ? visit.vitals.lmp?.value : visit.vitals.lmp).isValid() && <Typography.Text style={{ fontSize: '14px', color: '#01549A', whiteSpace: 'nowrap' }}>LMP - <span style={{ fontWeight: 600 }}>{dayjs(typeof visit.vitals.lmp === 'object' ? visit.vitals.lmp?.value : visit.vitals.lmp).format('DD/MM/YYYY')}</span></Typography.Text>}
                                        {visit.vitals.edo && dayjs(typeof visit.vitals.edo === 'object' ? visit.vitals.edo?.value : visit.vitals.edo).isValid() && <Typography.Text style={{ fontSize: '14px', color: '#01549A', whiteSpace: 'nowrap' }}>EDO - <span style={{ fontWeight: 600 }}>{dayjs(typeof visit.vitals.edo === 'object' ? visit.vitals.edo?.value : visit.vitals.edo).format('DD/MM/YYYY')}</span></Typography.Text>}
                                        {visit.vitals.waist_hip && <Typography.Text style={{ fontSize: '14px', color: '#01549A', whiteSpace: 'nowrap' }}>WHR - <span style={{ fontWeight: 600 }}>{visit.vitals.waist_hip}</span></Typography.Text>}
                                      </div>
                                    </div>
                                  )}

                                  {/* 3. Complaints (Symptoms) Card */}
                                  {Array.isArray(visit.complaints) && visit.complaints.length > 0 && (
                                    <div style={{
                                      borderRadius: '10px',
                                      border: '1px solid #BFDBFE',
                                      padding: '10px',
                                      background: '#FFFFFF',
                                      marginBottom: '10px',
                                      boxShadow: '0px 2px 2px 0px #BFDBFE40',
                                      minHeight: '80px',
                                    }}>
                                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '10px', borderBottom: '1px solid #EFF6FF' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                          <span style={{ width: '3px', height: '16px', background: '#10B981', borderRadius: '2px' }}></span>
                                          <Typography.Text style={{ fontWeight: 600, fontSize: '16px', color: '#0F172A' }}>Complaints (Symptoms)</Typography.Text>
                                        </div>
                                        <Button icon={<CopyOutlined />} onClick={() => {
                                          setSelectedSymptoms(visit.complaints.map((c, idx) => typeof c === 'object' ? c : { symptomes: c, label: c, name: c, id: `complaint-${idx}` }));
                                          message.success('Complaints copied');
                                        }} style={{ borderRadius: '10px', border: '1px solid #BFDBFE', background: '#FFFFFF', color: '#0F172A', fontSize: '12px', height: '32px', display: 'flex', alignItems: 'center', gap: '6px' }}>Copy</Button>
                                      </div>
                                      <div className="emr-visit-card-content" style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '12px', paddingBottom: '4px' }}>
                                        {visit.complaints.map((complaint, i) => (
                                          <Typography.Text key={i} style={{ fontSize: '14px', color: '#01549A', background: '#F8FAFC', padding: '4px 10px', borderRadius: '6px', border: '1px solid #F1F5F9' }}>
                                            {typeof complaint === 'object' ? (complaint?.symptom_name || complaint?.symptomes || complaint?.label || complaint?.name || JSON.stringify(complaint)) : complaint}
                                          </Typography.Text>
                                        ))}
                                      </div>
                                    </div>
                                  )}

                                  {/* 4. Findings & Observations Card */}
                                  {(() => {
                                    const findingsList = Array.isArray(visit.findings) ? visit.findings : (visit.findings ? [visit.findings] : []);
                                    const observationsList = Array.isArray(visit.observations) ? visit.observations : (visit.observations ? [visit.observations] : []);
                                    const combined = [...findingsList, ...observationsList];
                                    if (combined.length === 0) return null;
                                    return (
                                      <div style={{
                                        borderRadius: '10px',
                                        border: '1px solid #BFDBFE',
                                        padding: '10px',
                                        background: '#FFFFFF',
                                        marginBottom: '10px',
                                        boxShadow: '0px 2px 2px 0px #BFDBFE40',
                                        minHeight: '80px',
                                      }}>
                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '10px', borderBottom: '1px solid #EFF6FF' }}>
                                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <span style={{ width: '3px', height: '16px', background: '#10B981', borderRadius: '2px' }}></span>
                                            <Typography.Text style={{ fontWeight: 600, fontSize: '16px', color: '#0F172A' }}>Findings & Observations</Typography.Text>
                                          </div>
                                          <Button icon={<CopyOutlined />} onClick={() => {
                                            const combinedItems = combined.map(f => typeof f === 'object' ? f : { label: f, name: f, value: f });
                                            setFindings(combinedItems);
                                            setFindingsTagList(combined);
                                            message.success('Findings & observations copied');
                                          }} style={{ borderRadius: '10px', border: '1px solid #BFDBFE', background: '#FFFFFF', color: '#0F172A', fontSize: '12px', height: '32px', display: 'flex', alignItems: 'center', gap: '6px' }}>Copy</Button>
                                        </div>
                                        <div className="emr-visit-card-content" style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '12px', paddingBottom: '4px' }}>
                                          {combined.map((f, i) => (
                                            <Typography.Text key={i} style={{ fontSize: '14px', color: '#01549A', background: '#F8FAFC', padding: '4px 10px', borderRadius: '6px', border: '1px solid #F1F5F9' }}>
                                              {typeof f === 'object' ? (f?.label || f?.name || f?.findings || f?.observation || f?.value || JSON.stringify(f)) : f}
                                            </Typography.Text>
                                          ))}
                                        </div>
                                      </div>
                                    );
                                  })()}

                                  {/* 5. Diagnosis Card */}
                                  {Array.isArray(visit.diagnosis) && visit.diagnosis.length > 0 && (
                                    <div style={{
                                      borderRadius: '10px',
                                      border: '1px solid #BFDBFE',
                                      padding: '10px',
                                      background: '#FFFFFF',
                                      marginBottom: '10px',
                                      boxShadow: '0px 2px 2px 0px #BFDBFE40',
                                      minHeight: '80px',
                                    }}>
                                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '10px', borderBottom: '1px solid #EFF6FF' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                          <span style={{ width: '3px', height: '16px', background: '#10B981', borderRadius: '2px' }}></span>
                                          <Typography.Text style={{ fontWeight: 600, fontSize: '16px', color: '#0F172A' }}>Diagnosis</Typography.Text>
                                        </div>
                                        <Button icon={<CopyOutlined />} onClick={() => {
                                          setSelectedDiagnosis(visit.diagnosis.map((d, idx) => typeof d === 'object' ? d : { symptomes: d, label: d, name: d, id: `diagnosis-${idx}` }));
                                          message.success('Diagnosis copied');
                                        }} style={{ borderRadius: '10px', border: '1px solid #BFDBFE', background: '#FFFFFF', color: '#0F172A', fontSize: '12px', height: '32px', display: 'flex', alignItems: 'center', gap: '6px' }}>Copy</Button>
                                      </div>
                                      <div className="emr-visit-card-content" style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '12px', paddingBottom: '4px' }}>
                                        {visit.diagnosis.map((diag, i) => (
                                          <Typography.Text key={i} style={{ fontSize: '14px', color: '#01549A', background: '#F8FAFC', padding: '4px 10px', borderRadius: '6px', border: '1px solid #F1F5F9' }}>
                                            {typeof diag === 'object' ? (diag?.label || diag?.name || diag?.symptomes || diag?.diagnosis || JSON.stringify(diag)) : diag}
                                          </Typography.Text>
                                        ))}
                                      </div>
                                    </div>
                                  )}

                                  {/* 6. Summary Card */}
                                  {(() => {
                                    const displaySummary = extractSummaryString(
                                      visit.summary ||
                                      visit.summary_text ||
                                      visit.ml_summary ||
                                      visit.raw?.summary ||
                                      visit.raw?.summary_text ||
                                      visit.raw?.ml_summary ||
                                      visit.rawPrescriptionBlob?.summary ||
                                      visit.rawPrescriptionBlob?.summary_text ||
                                      visit.rawPrescriptionBlob?.ml_summary
                                    );
                                    if (!displaySummary) return null;
                                    return (
                                      <div style={{
                                        borderRadius: '10px',
                                        border: '1px solid #BFDBFE',
                                        padding: '10px',
                                        background: '#FFFFFF',
                                        marginBottom: '10px',
                                        boxShadow: '0px 2px 2px 0px #BFDBFE40',
                                        minHeight: '80px',
                                      }}>
                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '10px', borderBottom: '1px solid #EFF6FF' }}>
                                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <span style={{ width: '3px', height: '16px', background: '#10B981', borderRadius: '2px' }}></span>
                                            <Typography.Text style={{ fontWeight: 600, fontSize: '16px', color: '#0F172A' }}>Summary</Typography.Text>
                                          </div>
                                          <Button icon={<CopyOutlined />} onClick={() => {
                                            setSummaryText(displaySummary);
                                            message.success('Summary copied');
                                          }} style={{ borderRadius: '10px', border: '1px solid #BFDBFE', background: '#FFFFFF', color: '#0F172A', fontSize: '12px', height: '32px', display: 'flex', alignItems: 'center', gap: '6px' }}>Copy</Button>
                                        </div>
                                        <div className="emr-visit-card-content" style={{ marginTop: '12px', paddingBottom: '4px' }}>
                                          <Typography.Text style={{ fontSize: '14px', color: '#334155', lineHeight: '1.6', whiteSpace: 'pre-wrap' }}>
                                            {displaySummary}
                                          </Typography.Text>
                                        </div>
                                      </div>
                                    );
                                  })()}

                                  {/* 6. Medicine Card */}
                                  {Array.isArray(visit.medicines) && visit.medicines.length > 0 && (
                                    <div style={{
                                      borderRadius: '10px',
                                      border: '1px solid #BFDBFE',
                                      padding: '10px',
                                      background: '#FFFFFF',
                                      marginBottom: '10px',
                                      boxShadow: '0px 2px 2px 0px #BFDBFE40',
                                      minHeight: '120px',
                                    }}>
                                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '10px', borderBottom: '1px solid #EFF6FF' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                          <span style={{ width: '3px', height: '16px', background: '#10B981', borderRadius: '2px' }}></span>
                                          <Typography.Text style={{ fontWeight: 600, fontSize: '16px', color: '#0F172A' }}>Medicines</Typography.Text>
                                        </div>
                                        <Button icon={<CopyOutlined />} onClick={() => { setPrescription([...prescription, ...mapVisitMedicinesToPrescription(visit.medicines || [])]); message.success('Medicines copied'); }} style={{ borderRadius: '10px', border: '1px solid #BFDBFE', background: '#FFFFFF', color: '#0F172A', fontSize: '12px', height: '32px', display: 'flex', alignItems: 'center', gap: '6px' }}>Copy</Button>
                                      </div>
                                      <div className="emr-visit-card-content" style={{ marginTop: '12px', paddingBottom: '4px', overflowX: 'auto' }}>
                                        <table style={{ width: '100%', minWidth: '680px', fontSize: '13px', borderCollapse: 'collapse' }}>
                                          <thead>
                                            <tr style={{ background: '#C9E1FF' }}>
                                              <th style={{ padding: '10px 8px', textAlign: 'left', color: '#01549A', fontWeight: 600, borderBottom: '1px solid #BFDBFE', width: '50px' }}>Type</th>
                                              <th style={{ padding: '10px 8px', textAlign: 'left', color: '#01549A', fontWeight: 600, borderBottom: '1px solid #BFDBFE', width: '28%' }}>Drug & Composition</th>
                                              <th style={{ padding: '10px 8px', textAlign: 'left', color: '#01549A', fontWeight: 600, borderBottom: '1px solid #BFDBFE', width: '20%' }}>Dosage Frequency</th>
                                              <th style={{ padding: '10px 8px', textAlign: 'left', color: '#01549A', fontWeight: 600, borderBottom: '1px solid #BFDBFE', width: '24%' }}>Instructions</th>
                                              <th style={{ padding: '10px 8px', textAlign: 'left', color: '#01549A', fontWeight: 600, borderBottom: '1px solid #BFDBFE', width: '22%' }}>Duration</th>
                                            </tr>
                                          </thead>
                                          <tbody>
                                            {visit.medicines.map((med, i) => {
                                              let displayDuration = med.duration || '';
                                              if (displayDuration) {
                                                const match = String(displayDuration).trim().match(/^(\d+)\s+(\d+\s+.*)$/);
                                                if (match) {
                                                  displayDuration = match[2];
                                                }
                                              }
                                              const drugName = med.drug_name || med.name || (typeof med === 'string' ? med : '-');
                                              const compStr = med.composition_name || '';

                                              const taperSteps = (Array.isArray(med.taperingSteps) && med.taperingSteps.length > 0) ? med.taperingSteps : (Array.isArray(med.taper_schedule) && med.taper_schedule.length > 0) ? med.taper_schedule : (Array.isArray(med.taperSteps) && med.taperSteps.length > 0) ? med.taperSteps : (Array.isArray(med.steps) && med.steps.length > 0) ? med.steps : ((med.isTapering || med.is_tapering) && Array.isArray(med.taperingSteps || med.taper_schedule || med.taperSteps || med.steps) ? (med.taperingSteps || med.taper_schedule || med.taperSteps || med.steps) : []);
                                              return (
                                                <React.Fragment key={i}>
                                                  {/* Parent medicine row */}
                                                  <tr style={{ borderBottom: taperSteps.length > 0 ? '1px solid #DBEAFE' : '1px solid #F1F5F9', background: '#FFFFFF' }}>
                                                    <td style={{ padding: '10px 8px', color: '#111827', verticalAlign: 'top' }}>{med.type || med.drug_form || 'Tab'}</td>
                                                    <td style={{ padding: '10px 8px', color: '#111827', verticalAlign: 'top' }}>
                                                      <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                          <span style={{ fontWeight: 600, color: '#0F172A' }}>{drugName}</span>
                                                          {(med.isTapering || med.is_tapering) && (
                                                            <Tag color="warning" style={{ fontSize: '10px', margin: 0, padding: '0 4px', lineHeight: '16px' }}>Tapering</Tag>
                                                          )}
                                                        </div>
                                                        {compStr && (
                                                          <div style={{ fontSize: '11px', color: '#64748B' }}>{compStr}</div>
                                                        )}
                                                        {(med.quantity || med.unit) && (
                                                          <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', marginTop: '2px' }}>
                                                            {med.quantity && (
                                                              <span style={{ fontSize: '10px', background: '#F8FAFC', color: '#475569', border: '1px solid #E2E8F0', padding: '1px 5px', borderRadius: '3px', fontWeight: 500 }}>
                                                                Qty: {med.quantity}
                                                              </span>
                                                            )}
                                                            {med.unit && (
                                                              <span style={{ fontSize: '10px', background: '#F8FAFC', color: '#475569', border: '1px solid #E2E8F0', padding: '1px 5px', borderRadius: '3px', fontWeight: 500 }}>
                                                                Strength: {med.unit}
                                                              </span>
                                                            )}
                                                          </div>
                                                        )}
                                                        {taperSteps.length > 0 && (
                                                          <span style={{ fontSize: '10px', color: '#1D4ED8', fontStyle: 'italic' }}>Dose 1 (of {taperSteps.length + 1})</span>
                                                        )}
                                                      </div>
                                                    </td>
                                                    <td style={{ padding: '10px 8px', color: '#3B82F6', textAlign: 'left', verticalAlign: 'top' }}>{med.dosage_frequency || med.frequency || '-'}</td>
                                                    <td style={{ padding: '10px 8px', color: '#111827', verticalAlign: 'top' }}>
                                                      {(() => {
                                                        const inst = med.instructions || med.Intake || med.instruction || '';
                                                        const rawNote = med.internal_notes || med.internalNotes || med.note || med.notes || '';
                                                        const noteStr = typeof rawNote === 'object' && rawNote !== null ? (rawNote.title || rawNote.note || rawNote.label || rawNote.value || '') : String(rawNote || '').trim();
                                                        const routeStr = med.route_of_administration || med.route || '';
                                                        const hasInst = Boolean(inst && String(inst).trim() !== '' && String(inst).trim() !== '-');
                                                        const hasNote = Boolean(noteStr && noteStr.toLowerCase() !== String(inst).trim().toLowerCase());
                                                        const hasRoute = Boolean(routeStr && String(routeStr).trim() !== '');
                                                        if (!hasInst && !hasNote && !hasRoute) return '-';
                                                        return (
                                                          <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', textAlign: 'left' }}>
                                                            {hasInst && <div style={{ fontWeight: 500, color: '#111827', lineHeight: 1.35 }}>{inst}</div>}
                                                            {hasNote && (
                                                              <div style={{ fontSize: '11px', color: '#475569', lineHeight: 1.3, display: 'flex', alignItems: 'baseline', gap: '4px' }}>
                                                                <span style={{ fontWeight: 600, color: '#334155', flexShrink: 0 }}>Note:</span>
                                                                <span>{noteStr}</span>
                                                              </div>
                                                            )}
                                                            {hasRoute && (
                                                              <div style={{ fontSize: '11px', color: '#475569', lineHeight: 1.3, display: 'flex', alignItems: 'baseline', gap: '4px' }}>
                                                                <span style={{ fontWeight: 600, color: '#334155', flexShrink: 0 }}>Route:</span>
                                                                <span>{routeStr}</span>
                                                              </div>
                                                            )}
                                                          </div>
                                                        );
                                                      })()}
                                                    </td>
                                                    <td style={{ padding: '10px 8px', color: '#111827', verticalAlign: 'top' }}>
                                                      {formatVisitDurationClean(med.duration || displayDuration, med.duration_type || med.durationType, med.durationNumber || med.duration_number)}
                                                    </td>
                                                  </tr>
                                                  {/* Tapering step rows */}
                                                  {taperSteps.map((step, sIdx) => {
                                                    let stepDuration = step.duration || step.duration_display || '';
                                                    if (stepDuration) {
                                                      const match = String(stepDuration).trim().match(/^(\d+)\s+(\d+\s+.*)$/);
                                                      if (match) stepDuration = match[2];
                                                    }
                                                    const stepInst = step.instructions || step.Intake || step.instruction || '';
                                                    const stepFreq = step.dosage_frequency || step.frequency || step.dosagePart || '-';
                                                    const stepDoseLabel = step.doseLabel || `Dose ${sIdx + 2}`;
                                                    const stepNote = step.notes || step.note || '';
                                                    const stepRoute = step.route_of_administration || step.route || '';
                                                    const hasSInst = Boolean(stepInst && String(stepInst).trim() !== '' && String(stepInst).trim() !== '-');
                                                    const hasSNote = Boolean(stepNote && String(stepNote).trim() !== '');
                                                    const hasSRoute = Boolean(stepRoute && String(stepRoute).trim() !== '');

                                                    return (
                                                      <tr key={`step-${i}-${sIdx}`} style={{ borderBottom: '1px solid #EFF6FF', background: '#F8FAFC', height: '26px' }}>
                                                        <td style={{ padding: '2px 8px 2px 16px', color: '#94A3B8', fontSize: '12px', lineHeight: 1.1, verticalAlign: 'middle' }}>↳</td>
                                                        <td style={{ padding: '2px 8px 2px 20px', color: '#374151', fontSize: '12px', lineHeight: 1.1, verticalAlign: 'middle' }}>
                                                          <span style={{ fontWeight: 500, color: '#334155' }}>{stepDoseLabel}</span>
                                                        </td>
                                                        <td style={{ padding: '2px 8px', color: '#3B82F6', textAlign: 'left', fontSize: '12px', lineHeight: 1.1, verticalAlign: 'middle' }}>{stepFreq}</td>
                                                        <td style={{ padding: '2px 8px', color: '#374151', fontSize: '12px', lineHeight: 1.2, verticalAlign: 'middle' }}>
                                                          {(() => {
                                                            if (!hasSInst && !hasSNote && !hasSRoute) return '-';
                                                            return (
                                                              <div style={{ display: 'flex', flexDirection: 'column', gap: '1px', textAlign: 'left' }}>
                                                                {hasSInst && <div>{stepInst}</div>}
                                                                {hasSNote && <div style={{ fontSize: '10px', color: '#64748B' }}>Note: {stepNote}</div>}
                                                                {hasSRoute && <div style={{ fontSize: '10px', color: '#64748B' }}>Route: {stepRoute}</div>}
                                                              </div>
                                                            );
                                                          })()}
                                                        </td>
                                                        <td style={{ padding: '2px 8px', color: '#374151', fontSize: '12px', lineHeight: 1.1, verticalAlign: 'middle', textAlign: 'left' }}>
                                                          {formatVisitDurationClean(stepDuration || step.duration, step.duration_type || step.durationType, step.durationNumber || step.duration_number)}
                                                        </td>
                                                      </tr>
                                                    );
                                                  })}
                                                </React.Fragment>
                                              );
                                            })}
                                          </tbody>
                                        </table>
                                      </div>
                                    </div>
                                  )}

                                  {/* 7. Investigation Card */}
                                  {Array.isArray(visit.investigations) && visit.investigations.length > 0 && (
                                    <div style={{
                                      borderRadius: '10px',
                                      border: '1px solid #BFDBFE',
                                      padding: '10px',
                                      background: '#FFFFFF',
                                      marginBottom: '10px',
                                      boxShadow: '0px 2px 2px 0px #BFDBFE40',
                                      minHeight: '120px',
                                    }}>
                                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '10px', borderBottom: '1px solid #EFF6FF' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                          <span style={{ width: '3px', height: '16px', background: '#10B981', borderRadius: '2px' }}></span>
                                          <Typography.Text style={{ fontWeight: 600, fontSize: '16px', color: '#0F172A' }}>Investigations</Typography.Text>
                                        </div>
                                        <Button icon={<CopyOutlined />} onClick={() => { setInvestigations(visit.investigations || []); message.success('Investigations copied'); }} style={{ borderRadius: '10px', border: '1px solid #BFDBFE', background: '#FFFFFF', color: '#0F172A', fontSize: '12px', height: '32px', display: 'flex', alignItems: 'center', gap: '6px' }}>Copy</Button>
                                      </div>
                                      <div className="emr-visit-card-content" style={{ marginTop: '12px', paddingBottom: '4px', overflowX: 'auto' }}>
                                        {(() => {
                                          // Collect all unique past_result date columns across all investigations
                                          const allPastCols = [];
                                          visit.investigations.forEach(inv => {
                                            if (typeof inv === 'object' && Array.isArray(inv.past_results) && inv.past_results.length > 0) {
                                              inv.past_results.forEach((pr, idx) => {
                                                if (!allPastCols.find(c => c.date === pr.date)) {
                                                  allPastCols.push({ date: pr.date || `Past ${idx + 1}`, idx });
                                                }
                                              });
                                            }
                                          });
                                          // Fallback: use single past_result if no past_results array
                                          const hasPastResults = allPastCols.length > 0;
                                          if (!hasPastResults) {
                                            allPastCols.push({ date: visit.date ? dayjs(visit.date).format('DD MMM YYYY') : 'Past', idx: 0 });
                                          }
                                          return (
                                            <table style={{ width: '100%', minWidth: `${500 + allPastCols.length * 120}px`, fontSize: '13px', borderCollapse: 'collapse' }}>
                                              <thead>
                                                <tr style={{ background: '#C9E1FF' }}>
                                                  <th style={{ padding: '10px 8px', textAlign: 'left', color: '#01549A', fontWeight: 600, borderBottom: '1px solid #BFDBFE' }}>Parameter</th>
                                                  <th style={{ padding: '10px 8px', textAlign: 'left', color: '#01549A', fontWeight: 600, borderBottom: '1px solid #BFDBFE' }}>Ref. Range</th>
                                                  <th style={{ padding: '10px 8px', textAlign: 'left', color: '#01549A', fontWeight: 600, borderBottom: '1px solid #BFDBFE' }}>Unit</th>
                                                  <th style={{ padding: '10px 8px', textAlign: 'left', color: '#01549A', fontWeight: 600, borderBottom: '1px solid #BFDBFE' }}>Result</th>
                                                  {allPastCols.map((col, ci) => (
                                                    <th key={ci} style={{ padding: '10px 8px', textAlign: 'left', color: '#01549A', fontWeight: 600, borderBottom: '1px solid #BFDBFE', whiteSpace: 'nowrap' }}>{col.date}</th>
                                                  ))}
                                                </tr>
                                              </thead>
                                              <tbody>
                                                {visit.investigations.map((investigation, i) => (
                                                  <tr key={i} style={{ borderBottom: '1px solid #F1F5F9' }}>
                                                    <td style={{ padding: '10px 8px', fontWeight: 600, color: '#111827' }}>
                                                      {typeof investigation === 'string' ? investigation : investigation.parameter || investigation.name || '-'}
                                                    </td>
                                                    <td style={{ padding: '10px 8px', color: '#3B82F6' }}>
                                                      {typeof investigation === 'string' ? '-' : (investigation.ref_range || investigation.reference_range || '-')}
                                                    </td>
                                                    <td style={{ padding: '10px 8px', color: '#3B82F6' }}>
                                                      {typeof investigation === 'string' ? '-' : (investigation.unit || '-')}
                                                    </td>
                                                    <td style={{ padding: '10px 8px', color: '#3B82F6' }}>
                                                      {typeof investigation === 'string' ? '-' : (investigation.result || '-')}
                                                    </td>
                                                    {allPastCols.map((col, ci) => {
                                                      const prArray = typeof investigation === 'object' ? (investigation.past_results || []) : [];
                                                      const prEntry = prArray.find(pr => pr.date === col.date) || prArray[col.idx];
                                                      const val = prEntry?.value || (ci === 0 && typeof investigation === 'object' ? investigation.past_result : '') || '-';
                                                      return (
                                                        <td key={ci} style={{ padding: '10px 8px', color: '#111827' }}>{val}</td>
                                                      );
                                                    })}
                                                  </tr>
                                                ))}
                                              </tbody>
                                            </table>
                                          );
                                        })()}
                                      </div>
                                    </div>
                                  )}

                                   {/* 9. Follow Up & Notes Card (4th from last, matching prescription page sequence) */}
                                  {(visit.follow_up_date || visit.followup_note || visit.medicinal_note || visit.notes) && (
                                    <div style={{
                                      borderRadius: '10px',
                                      border: '1px solid #BFDBFE',
                                      padding: '10px',
                                      background: '#FFFFFF',
                                      marginBottom: '10px',
                                      boxShadow: '0px 2px 2px 0px #BFDBFE40',
                                      minHeight: '80px',
                                    }}>
                                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '10px', borderBottom: '1px solid #EFF6FF' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                          <span style={{ width: '3px', height: '16px', background: '#10B981', borderRadius: '2px' }}></span>
                                          <Typography.Text style={{ fontWeight: 600, fontSize: '16px', color: '#0F172A' }}>Follow-up / Next Visit & Notes</Typography.Text>
                                        </div>
                                        <Button icon={<CopyOutlined />} onClick={() => {
                                          if (visit.followup_note) setFollowupNote(visit.followup_note);
                                          if (visit.medicinal_note) setMedicinalNote({ note: visit.medicinal_note, show: true });
                                          message.success('Follow up & notes copied');
                                        }} style={{ borderRadius: '10px', border: '1px solid #BFDBFE', background: '#FFFFFF', color: '#0F172A', fontSize: '12px', height: '32px', display: 'flex', alignItems: 'center', gap: '6px' }}>Copy</Button>
                                      </div>
                                      <div className="emr-visit-card-content" style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '12px', paddingBottom: '4px' }}>
                                        {visit.follow_up_date && (
                                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <CalendarOutlined style={{ color: '#1E40AF' }} />
                                            <Typography.Text style={{ fontSize: '14px', color: '#01549A' }}>
                                              Next Follow-up: <span style={{ fontWeight: 600, color: '#0F172A' }}>{dayjs(visit.follow_up_date).format('DD MMM YYYY')}</span>
                                            </Typography.Text>
                                          </div>
                                        )}
                                        {visit.followup_note && (
                                          <div style={{ fontSize: '13px', color: '#475569', background: '#F8FAFC', padding: '6px 10px', borderRadius: '6px', border: '1px solid #F1F5F9' }}>
                                            <span style={{ fontWeight: 600, color: '#0F172A' }}>Follow-up Note: </span>{visit.followup_note}
                                          </div>
                                        )}
                                        {visit.medicinal_note && (
                                          <div style={{ fontSize: '13px', color: '#475569', background: '#F8FAFC', padding: '6px 10px', borderRadius: '6px', border: '1px solid #F1F5F9' }}>
                                            <span style={{ fontWeight: 600, color: '#0F172A' }}>Medicinal Note: </span>{visit.medicinal_note}
                                          </div>
                                        )}
                                        {visit.notes && !visit.followup_note && (
                                          <div style={{ fontSize: '13px', color: '#475569', background: '#F8FAFC', padding: '6px 10px', borderRadius: '6px', border: '1px solid #F1F5F9' }}>
                                            <span style={{ fontWeight: 600, color: '#0F172A' }}>Notes: </span>{visit.notes}
                                          </div>
                                        )}
                                      </div>
                                    </div>
                                  )}

                                  {/* 10. Advice Card */}
                                  {Array.isArray(visit.advice) && visit.advice.length > 0 && (
                                    <div style={{
                                      borderRadius: '10px',
                                      border: '1px solid #BFDBFE',
                                      padding: '10px',
                                      background: '#FFFFFF',
                                      marginBottom: '10px',
                                      boxShadow: '0px 2px 2px 0px #BFDBFE40',
                                      minHeight: '80px',
                                    }}>
                                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '10px', borderBottom: '1px solid #EFF6FF' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                          <span style={{ width: '3px', height: '16px', background: '#10B981', borderRadius: '2px' }}></span>
                                          <Typography.Text style={{ fontWeight: 600, fontSize: '16px', color: '#0F172A' }}>Advice</Typography.Text>
                                        </div>
                                        <Button icon={<CopyOutlined />} onClick={() => { setAdvice([...advice, ...(visit.advice || [])]); message.success('Advice copied'); }} style={{ borderRadius: '10px', border: '1px solid #BFDBFE', background: '#FFFFFF', color: '#0F172A', fontSize: '12px', height: '32px', display: 'flex', alignItems: 'center', gap: '6px' }}>Copy</Button>
                                      </div>
                                      <div className="emr-visit-card-content" style={{ display: 'flex', gap: '15px 24px', flexWrap: 'wrap', marginTop: '12px', paddingBottom: '4px' }}>
                                        {visit.advice.map((item, i) => (
                                          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#F8FAFC', padding: '6px 12px', borderRadius: '8px', border: '1px solid #F1F5F9' }}>
                                            <CheckCircleFilled style={{ color: '#10B981', fontSize: '16px' }} />
                                            <Typography.Text style={{ fontSize: '14px', color: '#01549A' }}>{item}</Typography.Text>
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  )}

                                  {/* 11. Instructions Card */}
                                  {Array.isArray(visit.instructions) && visit.instructions.length > 0 && (
                                    <div style={{
                                      borderRadius: '10px',
                                      border: '1px solid #BFDBFE',
                                      padding: '10px',
                                      background: '#FFFFFF',
                                      marginBottom: '10px',
                                      boxShadow: '0px 2px 2px 0px #BFDBFE40',
                                      minHeight: '80px',
                                    }}>
                                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '10px', borderBottom: '1px solid #EFF6FF' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                          <span style={{ width: '3px', height: '16px', background: '#10B981', borderRadius: '2px' }}></span>
                                          <Typography.Text style={{ fontWeight: 600, fontSize: '16px', color: '#0F172A' }}>Instructions</Typography.Text>
                                        </div>
                                        <Button icon={<CopyOutlined />} onClick={() => { setInstruction([...instruction, ...(visit.instructions || [])]); message.success('Instructions copied'); }} style={{ borderRadius: '10px', border: '1px solid #BFDBFE', background: '#FFFFFF', color: '#0F172A', fontSize: '12px', height: '32px', display: 'flex', alignItems: 'center', gap: '6px' }}>Copy</Button>
                                      </div>
                                      <div className="emr-visit-card-content" style={{ display: 'flex', gap: '15px 24px', flexWrap: 'wrap', marginTop: '12px', paddingBottom: '4px' }}>
                                        {visit.instructions.map((item, i) => (
                                          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#F8FAFC', padding: '6px 12px', borderRadius: '8px', border: '1px solid #F1F5F9' }}>
                                            <CheckCircleFilled style={{ color: '#10B981', fontSize: '16px' }} />
                                            <Typography.Text style={{ fontSize: '14px', color: '#01549A' }}>{item}</Typography.Text>
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  )}

                                  {/* 12. Diagnostic Tests Card */}
                                  {Array.isArray(visit.tests_for_next_visit) && visit.tests_for_next_visit.length > 0 && (
                                    <div style={{
                                      borderRadius: '10px',
                                      border: '1px solid #BFDBFE',
                                      padding: '10px',
                                      background: '#FFFFFF',
                                      marginBottom: '10px',
                                      boxShadow: '0px 2px 2px 0px #BFDBFE40',
                                      minHeight: '80px',
                                    }}>
                                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '10px', borderBottom: '1px solid #EFF6FF' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                          <span style={{ width: '3px', height: '16px', background: '#10B981', borderRadius: '2px' }}></span>
                                          <Typography.Text style={{ fontWeight: 600, fontSize: '16px', color: '#0F172A' }}>Diagnostic test</Typography.Text>
                                        </div>
                                        <Button icon={<CopyOutlined />} onClick={() => {
                                          setLabTest(visit.tests_for_next_visit.map((t, idx) => typeof t === 'object' ? t : { label: t, name: t, id: `test-${idx}` }));
                                          message.success('Diagnostic tests copied');
                                        }} style={{ borderRadius: '10px', border: '1px solid #BFDBFE', background: '#FFFFFF', color: '#0F172A', fontSize: '12px', height: '32px', display: 'flex', alignItems: 'center', gap: '6px' }}>Copy</Button>
                                      </div>
                                      <div className="emr-visit-card-content" style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '12px', paddingBottom: '4px' }}>
                                        {visit.tests_for_next_visit.map((test, i) => (
                                          <Typography.Text key={i} style={{ fontSize: '14px', color: '#01549A', background: '#EFF6FF', padding: '4px 12px', borderRadius: '8px', border: '1px solid #BFDBFE', whiteSpace: 'nowrap' }}>
                                            {typeof test === 'string' ? test : test.label || test.name || test.test || JSON.stringify(test)}
                                          </Typography.Text>
                                        ))}
                                      </div>
                                    </div>
                                  )}


                                </div>
                              </div>
                            );
                          })}

                          {/* bottom duplicate 'View More' removed - keep the timeline indicator above */}

                        </div>

                        {/* Scroll to Top Button */}
                        {!visitHistoryLoading && visiblePatientVisitHistory.length > 0 && (
                          <Button
                            type="primary"
                            shape="round"
                            icon={<ArrowUpOutlined />}
                            style={{
                              position: 'absolute',
                              bottom: '20px',
                              right: '50%',
                              zIndex: 10,
                              background: '#1E40AF',
                              borderColor: '#1E40AF',
                              boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
                            }}
                            onClick={() => {
                              const container = document.getElementById('visit-cards-scroll-container');
                              if (container) {
                                container.scrollTo({ top: 0, behavior: 'smooth' });
                              }
                              window.scrollTo({ top: 0, behavior: 'smooth' });

                              let parent = container?.parentElement;
                              while (parent) {
                                const style = window.getComputedStyle(parent);
                                if (style.overflowY === 'auto' || style.overflowY === 'scroll' || parent.classList.contains('ant-modal-wrap')) {
                                  parent.scrollTo({ top: 0, behavior: 'smooth' });
                                }
                                parent = parent.parentElement;
                              }
                            }}
                          >
                            Top
                          </Button>
                        )}
                      </div>
                    </div>
                  )}

                </div>
              </div>
            </div>
          </div>

          {/* Visit History Modal */}
          <VisitHistoryModal
            open={visitHistoryModalOpen}
            onClose={() => setVisitHistoryModalOpen(false)}
            visitData={selectedVisit}
            patientId={patient?.id}
            onUseAsTemplate={handleUseAsTemplate}
            onSaveAsTemplate={handleSaveVisitAsTemplate}
            onCopyAll={handleCopyVisitAll}
            onLastCaseFollowUp={(visit) => {
              handleUseAsTemplate(visit);
              setActiveSection('follow-up');
            }}
          />

          {/* WhatsApp Share Modal */}
          <WhatsAppShareModal
            open={whatsappModalOpen}
            onClose={() => setWhatsappModalOpen(false)}
            visit={selectedVisitForWhatsapp}
            patient={patient}
            doctor={selectedDoctorDetails}
          />
        </div>
      )}
      <Modal
        open={patientModal}
        onCancel={() => {
          if (!patient) {
            navigate("/");
          }
          setPatientModal(false);
        }}
        style={{ top: "20px" }}
        title={<h5>Select Patient</h5>}
        footer={null}
        centered={false}
        className="th-full-screen-modal"
        width={window.innerWidth > 1000 ? 700 : window.innerWidth - 10}
      >
        <div className="my-3">
          <Input
            onChange={(e) => {
              setSearch(e.target.value);
            }}
            size="large"
            placeholder="Search by contact"
            suffix={
              <Button
                className=""
                icon={<SearchOutlined />}
                onClick={() => handleSearchPatient({ contact: search })}
                type="primary"
              >
                Search
              </Button>
            }
          />
        </div>
        <Table
          dataSource={patientList}
          loading={patientLoading}
          columns={columns}
          pagination={{ pageSize: 6 }}
        />
      </Modal>
      <Modal
        open={historyModal}
        onCancel={() => {
          setHistoryModal(false);
        }}
        title={"Prescription History"}
        width={window.innerWidth}
        className="th-full-screen-modal"
        footer={null}
      >
        {noData ? (
          <Empty />
        ) : (
          <Collapse
            bordered={false}
            defaultActiveKey={[]}
            expandIcon={({ isActive }) => (
              <img
                src={AccordionTriangleArrow}
                alt="toggle"
                className={`clinic-notes-arrow-icon ${isActive ? "open" : ""}`}
              />
            )}
            items={getHistoryItems(history)}
          />
        )}
      </Modal>

      { }
      <Modal
        open={pastMedsModal}
        onCancel={() => setPastMedsModal(false)}
        title={null}
        footer={null}
        width={820}
        closable={false}
        className="past-meds-modal"
      >
        { }
        <div className="past-meds-modal__header">
          <div className="past-meds-modal__title-row">
            <span className="past-meds-modal__accent" />
            <h3 className="past-meds-modal__title">Past Prescription History</h3>
          </div>
          <div className="past-meds-modal__header-actions">
            <Button
              shape="circle"
              type="primary"
              danger
              className="past-meds-modal__close-btn"
              icon={<CloseOutlined />}
              onClick={() => setPastMedsModal(false)}
            />
          </div>
        </div>

        { }
        <div className="past-meds-modal__body">
          {pastMedsLoading ? (
            <div className="past-meds-modal__loading">
              <Spin size="large" />
            </div>
          ) : pastMedsHistory.length === 0 ? (
            <Empty description="No past prescription records found" />
          ) : (
            pastMedsHistory.slice(0, 5).map((record, rIdx) => (
              <div key={rIdx} className="past-meds-modal__record">
                <div className="past-meds-modal__date-row">
                  <span className="past-meds-modal__date">Date : {record.date}</span>
                  <span className="past-meds-modal__doctor">Doctor : {record.doctor || '—'}</span>
                </div>
                {record.medicines?.length > 0 && (
                  <div className="preview-section">
                    <div className="preview-meds-header">
                      <h4 className="preview-section-title">Medicines</h4>
                      <Button
                        className="past-meds-modal__copy-btn"
                        icon={<CopyOutlined className="past-meds-modal__copy-icon" />}
                        onClick={() => {
                          const medsToAdd = (record.medicines || []).filter(
                            (med) => !(prescription || []).some(
                              (p) => (p?.drug_name || p?.product_name) === (med?.drug_name || med?.product_name)
                            )
                          );
                          if (medsToAdd.length === 0) {
                            message.info('All medicines from this visit are already added.');
                            return;
                          }
                          setPrescription(prev => [...prev, ...mapVisitMedicinesToPrescription(medsToAdd)]);
                          message.success(`Copied ${medsToAdd.length} medicine(s)`);
                        }}
                      >
                        Copy All
                      </Button>
                    </div>
                    <div className="past-meds-modal__table-wrap">
                      <table className="past-meds-modal__table">
                        <thead>
                          <tr>
                            <th>Type</th>
                            <th>Drug &amp; Composition</th>
                            <th>Dosage</th>
                            <th>Instruction</th>
                            <th>Duration</th>
                            <th style={{ width: 80 }} />
                          </tr>
                        </thead>
                        <tbody>
                          {(record.medicines || []).map((med, mIdx) => {
                            const alreadyAdded = (prescription || []).some(p => (p?.drug_name || p?.product_name) === (med?.drug_name || med?.product_name));
                            return (
                              <tr key={mIdx} style={{ background: alreadyAdded ? '#F0FDF4' : undefined }}>
                                <td>{med.type || '—'}</td>
                                <td className="past-meds-modal__drug-name">
                                  {med.drug_name || med.product_name || '—'}
                                </td>
                                <td>{med.dosage_frequency || med.frequency || '—'}</td>
                                <td>{med.instructions || med.Intake || med.instruction || '—'}</td>
                                <td>{med.duration || (med.durationNumber ? `${med.durationNumber} ${med.duration_type || ''}`.trim() : '—')}</td>
                                <td style={{ textAlign: 'center' }}>
                                  {alreadyAdded
                                    ? <span style={{ color: '#10B981', fontSize: 11, fontWeight: 600 }}>✓ Added</span>
                                    : <button
                                      type="button"
                                      onClick={() => {
                                        setPrescription(prev => [...prev, ...mapVisitMedicinesToPrescription([med])]);
                                        message.success(`Added: ${med.drug_name || med.product_name}`);
                                      }}
                                      style={{ background: '#EFF6FF', border: '1px solid #BFDBFE', borderRadius: 6, padding: '3px 8px', cursor: 'pointer', color: '#3B82F6', fontSize: 12 }}
                                    >+ Add</button>
                                  }
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </Modal>

      {/* ── Generic Past Section Modal (Complaints / Diagnosis / Advice / Investigations) ── */}
      <Modal
        open={pastSectionModal.open}
        onCancel={() => setPastSectionModal(s => ({ ...s, open: false }))}
        title={null}
        footer={null}
        width={pastSectionModal.section === 'investigations' ? 860 : 680}
        closable={false}
        className="past-meds-modal"
      >
        <div className="past-meds-modal__header">
          <div className="past-meds-modal__title-row">
            <span className="past-meds-modal__accent" />
            <h3 className="past-meds-modal__title">Past {pastSectionModal.title}</h3>
          </div>
          <div className="past-meds-modal__header-actions">
            <Button
              shape="circle"
              type="primary"
              danger
              className="past-meds-modal__close-btn"
              icon={<CloseOutlined />}
              onClick={() => setPastSectionModal(s => ({ ...s, open: false }))}
            />
          </div>
        </div>

        <div className="past-meds-modal__body">
          {pastSectionModal.loading ? (
            <div className="past-meds-modal__loading"><Spin size="large" /></div>
          ) : pastSectionModal.data.length === 0 ? (
            <Empty description={`No past ${pastSectionModal.title?.toLowerCase()} records found`} />
          ) : (
            pastSectionModal.data.slice(0, 5).map((record, rIdx) => (
              <div key={rIdx} className="past-meds-modal__record">
                <div className="past-meds-modal__date-row">
                  <span className="past-meds-modal__date">Date : {record.date}</span>
                  <span className="past-meds-modal__doctor">Doctor : {record.doctor || '—'}</span>
                </div>

                {/* COMPLAINTS section modal */}
                {pastSectionModal.section === 'complaints' && record.items?.length > 0 && (
                  <div className="preview-section">
                    <div className="preview-meds-header">
                      <h4 className="preview-section-title">Complaints</h4>
                      <Button
                        className="past-meds-modal__copy-btn"
                        icon={<CopyOutlined />}
                        onClick={() => {
                          const toAdd = record.items.filter(c => !selectedSymptoms.some(s => (s?.symptomes || s?.label || s?.name) === c));
                          if (!toAdd.length) { message.info('All complaints already added'); return; }
                          setSelectedSymptoms(prev => [...prev, ...toAdd.map(c => ({ symptomes: c, label: c, name: c }))]);
                          message.success(`Copied ${toAdd.length} complaint(s)`);
                        }}
                      >Copy All</Button>
                    </div>
                    <div className="preview-tags" style={{ marginTop: 8 }}>
                      {record.items.map((c, i) => (
                        <span
                          key={i}
                          className="preview-tag"
                          style={{ cursor: 'pointer' }}
                          onClick={() => {
                            if (!selectedSymptoms.some(s => (s?.symptomes || s?.label || s?.name) === c)) {
                              setSelectedSymptoms(prev => [...prev, { symptomes: c, label: c, name: c }]);
                              message.success(`Added: ${c}`);
                            } else {
                              message.info('Already added');
                            }
                          }}
                        >{c}</span>
                      ))}
                    </div>
                  </div>
                )}

                {/* DIAGNOSIS section modal */}
                {pastSectionModal.section === 'diagnosis' && record.items?.length > 0 && (
                  <div className="preview-section">
                    <div className="preview-meds-header">
                      <h4 className="preview-section-title">Diagnosis</h4>
                      <Button
                        className="past-meds-modal__copy-btn"
                        icon={<CopyOutlined />}
                        onClick={() => {
                          const toAdd = record.items.filter(d => !selectedDiagnosis.some(s => (s?.symptomes || s?.label || s?.name) === d));
                          if (!toAdd.length) { message.info('All diagnosis already added'); return; }
                          setSelectedDiagnosis(prev => [...prev, ...toAdd.map(d => ({ symptomes: d, label: d, name: d }))]);
                          message.success(`Copied ${toAdd.length} diagnosis item(s)`);
                        }}
                      >Copy All</Button>
                    </div>
                    <div className="preview-tags" style={{ marginTop: 8 }}>
                      {record.items.map((d, i) => (
                        <span
                          key={i}
                          className="preview-tag diagnosis"
                          style={{ cursor: 'pointer' }}
                          onClick={() => {
                            if (!selectedDiagnosis.some(s => (s?.symptomes || s?.label || s?.name) === d)) {
                              setSelectedDiagnosis(prev => [...prev, { symptomes: d, label: d, name: d }]);
                              message.success(`Added: ${d}`);
                            } else {
                              message.info('Already added');
                            }
                          }}
                        >{d}</span>
                      ))}
                    </div>
                  </div>
                )}

                {/* ADVICE section modal */}
                {pastSectionModal.section === 'advice' && record.items?.length > 0 && (
                  <div className="preview-section">
                    <div className="preview-meds-header">
                      <h4 className="preview-section-title">Advice</h4>
                      <Button
                        className="past-meds-modal__copy-btn"
                        icon={<CopyOutlined />}
                        onClick={() => {
                          const toAdd = record.items.filter(a => !advice.includes(a));
                          if (!toAdd.length) { message.info('All advice already added'); return; }
                          setAdvice(prev => [...prev, ...toAdd]);
                          message.success(`Copied ${toAdd.length} advice item(s)`);
                        }}
                      >Copy All</Button>
                    </div>
                    <div className="preview-tags" style={{ marginTop: 8 }}>
                      {record.items.map((a, i) => (
                        <span
                          key={i}
                          className="preview-tag"
                          style={{ cursor: 'pointer' }}
                          onClick={() => {
                            if (!advice.includes(a)) {
                              setAdvice(prev => [...prev, a]);
                              message.success(`Added: ${a}`);
                            } else {
                              message.info('Already added');
                            }
                          }}
                        >{a}</span>
                      ))}
                    </div>
                  </div>
                )}

                {/* INSTRUCTIONS section modal */}
                {pastSectionModal.section === 'instructions' && record.items?.length > 0 && (
                  <div className="preview-section">
                    <div className="preview-meds-header">
                      <h4 className="preview-section-title">Instructions</h4>
                      <Button
                        className="past-meds-modal__copy-btn"
                        icon={<CopyOutlined />}
                        onClick={() => {
                          const toAdd = record.items.filter(ins => !instruction.includes(ins));
                          if (!toAdd.length) { message.info('All instructions already added'); return; }
                          setInstruction(prev => [...prev, ...toAdd]);
                          message.success(`Copied ${toAdd.length} instruction(s)`);
                        }}
                      >Copy All</Button>
                    </div>
                    <div className="preview-tags" style={{ marginTop: 8 }}>
                      {record.items.map((ins, i) => (
                        <span
                          key={i}
                          className="preview-tag"
                          style={{ cursor: 'pointer' }}
                          onClick={() => {
                            if (!instruction.includes(ins)) {
                              setInstruction(prev => [...prev, ins]);
                              message.success(`Added: ${ins}`);
                            } else {
                              message.info('Already added');
                            }
                          }}
                        >{ins}</span>
                      ))}
                    </div>
                  </div>
                )}

                {/* FINDINGS section modal */}
                {pastSectionModal.section === 'findings' && record.items?.length > 0 && (
                  <div className="preview-section">
                    <div className="preview-meds-header">
                      <h4 className="preview-section-title">Findings</h4>
                      <Button
                        className="past-meds-modal__copy-btn"
                        icon={<CopyOutlined />}
                        onClick={() => {
                          const toAdd = record.items.filter(f => !findings.includes(f));
                          if (!toAdd.length) { message.info('All findings already added'); return; }
                          setFindings(prev => [...prev, ...toAdd]);
                          message.success(`Copied ${toAdd.length} finding(s)`);
                        }}
                      >Copy All</Button>
                    </div>
                    <div className="preview-tags" style={{ marginTop: 8 }}>
                      {record.items.map((f, i) => (
                        <span
                          key={i}
                          className="preview-tag"
                          style={{ cursor: 'pointer' }}
                          onClick={() => {
                            if (!findings.includes(f)) {
                              setFindings(prev => [...prev, f]);
                              message.success(`Added: ${f}`);
                            } else {
                              message.info('Already added');
                            }
                          }}
                        >{f}</span>
                      ))}
                    </div>
                  </div>
                )}

                {/* INVESTIGATIONS section modal — full table with past_results columns */}
                {pastSectionModal.section === 'investigations' && (record.rawItems?.length > 0 || record.items?.length > 0) && (() => {
                  const invList = record.rawItems?.length > 0 ? record.rawItems : record.items.map(name => ({ parameter: name }));
                  // Collect all unique past_result date columns
                  const pastCols = [];
                  invList.forEach(inv => {
                    if (typeof inv === 'object' && Array.isArray(inv.past_results)) {
                      inv.past_results.forEach(pr => {
                        if (pr.date && !pastCols.includes(pr.date)) pastCols.push(pr.date);
                      });
                    } else if (typeof inv === 'object' && inv.past_result) {
                      if (!pastCols.includes('Past')) pastCols.push('Past');
                    }
                  });
                  return (
                    <div className="preview-section">
                      <div className="preview-meds-header">
                        <h4 className="preview-section-title">Investigations</h4>
                        <Button
                          className="past-meds-modal__copy-btn"
                          icon={<CopyOutlined />}
                          onClick={() => {
                            const existingParams = new Set(investigations.map(i => i?.parameter?.toLowerCase()));
                            const toAdd = invList.filter(inv => {
                              const p = (typeof inv === 'string' ? inv : inv?.parameter || '');
                              return p && !existingParams.has(p.toLowerCase());
                            });
                            if (!toAdd.length) { message.info('All investigations already added'); return; }
                            setInvestigations(prev => [...prev, ...toAdd.map(inv => ({
                              id: generateId(),
                              parameter: typeof inv === 'string' ? inv : inv.parameter || '',
                              result: '',
                              unit: typeof inv === 'object' ? (inv.unit || '') : '',
                              ref_range: typeof inv === 'object' ? (inv.ref_range || '') : '',
                              isNewParameter: false,
                            }))]);
                            message.success(`Copied ${toAdd.length} investigation(s)`);
                          }}
                        >Copy All</Button>
                      </div>
                      {/* Table view */}
                      <div style={{ overflowX: 'auto', marginTop: 8 }}>
                        <table style={{ width: '100%', fontSize: '13px', borderCollapse: 'collapse', minWidth: `${350 + pastCols.length * 120}px` }}>
                          <thead>
                            <tr style={{ background: '#EFF6FF' }}>
                              <th style={{ padding: '8px 10px', textAlign: 'left', color: '#64748B', fontWeight: 500, borderBottom: '1px solid #BFDBFE', whiteSpace: 'nowrap' }}>Parameter</th>
                              <th style={{ padding: '8px 10px', textAlign: 'left', color: '#64748B', fontWeight: 500, borderBottom: '1px solid #BFDBFE', whiteSpace: 'nowrap' }}>Ref Range</th>
                              <th style={{ padding: '8px 10px', textAlign: 'left', color: '#64748B', fontWeight: 500, borderBottom: '1px solid #BFDBFE', whiteSpace: 'nowrap' }}>Unit</th>
                              <th style={{ padding: '8px 10px', textAlign: 'left', color: '#64748B', fontWeight: 500, borderBottom: '1px solid #BFDBFE', whiteSpace: 'nowrap' }}>Result</th>
                              {pastCols.map((col, ci) => (
                                <th key={ci} style={{ padding: '8px 10px', textAlign: 'left', color: '#64748B', fontWeight: 500, borderBottom: '1px solid #BFDBFE', whiteSpace: 'nowrap' }}>{col}</th>
                              ))}
                              <th style={{ padding: '8px 10px', color: '#64748B', fontWeight: 500, borderBottom: '1px solid #BFDBFE', width: 60 }} />
                            </tr>
                          </thead>
                          <tbody>
                            {invList.map((inv, i) => {
                              const param = typeof inv === 'string' ? inv : (inv?.parameter || inv?.name || '-');
                              const alreadyAdded = investigations.some(ex => ex?.parameter?.toLowerCase() === param.toLowerCase());
                              return (
                                <tr key={i} style={{ borderBottom: '1px solid #F1F5F9', background: alreadyAdded ? '#F0FDF4' : 'transparent' }}>
                                  <td style={{ padding: '8px 10px', fontWeight: 600, color: '#111827' }}>{param}</td>
                                  <td style={{ padding: '8px 10px', color: '#64748B' }}>{typeof inv === 'object' ? (inv.ref_range || '-') : '-'}</td>
                                  <td style={{ padding: '8px 10px', color: '#64748B' }}>{typeof inv === 'object' ? (inv.unit || '-') : '-'}</td>
                                  <td style={{ padding: '8px 10px', color: '#3B82F6' }}>{typeof inv === 'object' ? (inv.result || '-') : '-'}</td>
                                  {pastCols.map((col, ci) => {
                                    const prArr = typeof inv === 'object' ? (inv.past_results || []) : [];
                                    const prVal = prArr.find(pr => pr.date === col)?.value || (col === 'Past' && typeof inv === 'object' ? inv.past_result : '') || '-';
                                    return <td key={ci} style={{ padding: '8px 10px', color: '#111827' }}>{prVal}</td>;
                                  })}
                                  <td style={{ padding: '8px 10px', textAlign: 'center' }}>
                                    {alreadyAdded
                                      ? <span style={{ color: '#10B981', fontSize: 11 }}>✓ Added</span>
                                      : <button
                                        type="button"
                                        onClick={() => {
                                          setInvestigations(prev => [...prev, {
                                            id: generateId(),
                                            parameter: param,
                                            result: '',
                                            unit: typeof inv === 'object' ? (inv.unit || '') : '',
                                            ref_range: typeof inv === 'object' ? (inv.ref_range || '') : '',
                                            isNewParameter: false,
                                          }]);
                                          message.success(`Added: ${param}`);
                                        }}
                                        style={{ background: '#EFF6FF', border: '1px solid #BFDBFE', borderRadius: 6, padding: '3px 8px', cursor: 'pointer', color: '#3B82F6', fontSize: 12 }}
                                      >+ Add</button>
                                    }
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  );
                })()}

                {/* MEDICAL HISTORY section modal */}
                {pastSectionModal.section === 'medical-history' && record.items?.length > 0 && (
                  <div className="preview-section">
                    <div className="preview-meds-header">
                      <h4 className="preview-section-title">Medical History</h4>
                      <Button
                        className="past-meds-modal__copy-btn"
                        icon={<CopyOutlined />}
                        onClick={() => {
                          const existing = new Set(selectedMedicalHistoryMostUsed.map(m => m?.id || m?.label || m?.name || m));
                          const toAdd = record.items.filter(item => !existing.has(item));
                          if (!toAdd.length) { message.info('All items already added'); return; }
                          const mapped = toAdd.map((item, idx) => ({ id: `past_${Date.now()}_${idx}`, label: item, name: item }));
                          setSelectedMedicalHistoryMostUsed(prev => [...prev, ...mapped]);
                          setSavedMedicalHistoryMostUsed(prev => [...prev, ...mapped]);
                          message.success(`Copied ${toAdd.length} item(s)`);
                        }}
                      >Copy All</Button>
                    </div>
                    <div className="preview-tags" style={{ marginTop: 8 }}>
                      {record.items.map((item, i) => (
                        <span
                          key={i}
                          className="preview-tag"
                          style={{ cursor: 'pointer' }}
                          onClick={() => {
                            const existing = new Set(selectedMedicalHistoryMostUsed.map(m => m?.id || m?.label || m?.name || m));
                            if (!existing.has(item)) {
                              const newItem = { id: `past_${Date.now()}_${i}`, label: item, name: item };
                              setSelectedMedicalHistoryMostUsed(prev => [...prev, newItem]);
                              setSavedMedicalHistoryMostUsed(prev => [...prev, newItem]);
                              message.success(`Added: ${item}`);
                            } else {
                              message.info('Already added');
                            }
                          }}
                        >{item}</span>
                      ))}
                    </div>
                  </div>
                )}

                {/* DIAGNOSTIC TESTS section modal */}
                {pastSectionModal.section === 'diagnostic-tests' && record.items?.length > 0 && (
                  <div className="preview-section">
                    <div className="preview-meds-header">
                      <h4 className="preview-section-title">Diagnostic Tests</h4>
                      <Button
                        className="past-meds-modal__copy-btn"
                        icon={<CopyOutlined />}
                        onClick={() => {
                          const existing = new Set(labTest.map(t => t?.name || t));
                          const toAdd = record.items.filter(t => !existing.has(t));
                          if (!toAdd.length) { message.info('All tests already added'); return; }
                          setLabTest(prev => [...prev, ...toAdd.map(t => ({ name: t }))]);
                          message.success(`Copied ${toAdd.length} test(s)`);
                        }}
                      >Copy All</Button>
                    </div>
                    <div className="preview-tags" style={{ marginTop: 8 }}>
                      {record.items.map((test, i) => (
                        <span
                          key={i}
                          className="preview-tag"
                          style={{ cursor: 'pointer' }}
                          onClick={() => {
                            const existing = new Set(labTest.map(t => t?.name || t));
                            if (!existing.has(test)) {
                              setLabTest(prev => [...prev, { name: test }]);
                              message.success(`Added: ${test}`);
                            } else {
                              message.info('Already added');
                            }
                          }}
                        >{test}</span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </Modal>

      <Drawer
        className="add-drug-drawer"
        title={
          <div className="add-drug-header">
            <Button
              shape="circle"
              type="text"
              className="add-drug-close-btn"
              onClick={onAddNewDrugDrawerClose}
              aria-label="Close"
              icon={<CloseOutlined />}
            />
            <span className="add-drug-title">Add Drug</span>
          </div>
        }
        closable={false}
        onClose={onAddNewDrugDrawerClose}
        open={openDrawer}
        maskClosable={false}
        footer={[
          <Button
            key="cancel"
            className="add-drug-btn-cancel"
            onClick={onAddNewDrugDrawerClose}
          >
            Cancel
          </Button>,
          <Button
            key="submit"
            className="add-drug-btn-save"
            type="primary"
            htmlType="submit"
            form="addDrugForm"

          >
            Save
          </Button>,
        ]}
        width={600}
      >
        <Form
          name="addDrugForm"
          form={addNewDrugForm}
          onFinish={addDrugHandler}
          layout="vertical"
        >
          <Form.Item
            label={<span>Product Name <span className="required-star">*</span></span>}
            name="product_name"
            rules={[{ required: true, message: "Please enter Product Name!" }]}
            required={false}
            normalize={(val) => (val ? String(val).toUpperCase() : "")}
          >
            <AutoComplete
              placeholder="Search or enter product name...."
              style={{ textTransform: 'uppercase' }}
              options={medicineSearchResults.map(medicine => ({
                value: (medicine.product_name || "").toUpperCase(),
                label: (
                  <div>
                    <div style={{ fontWeight: 'bold' }}>{(medicine.product_name || "").toUpperCase()}</div>
                    {medicine.manufacturer && <div style={{ fontSize: '12px', color: '#666' }}>Manufacturer: {medicine.manufacturer}</div>}
                    {medicine.drug_form && <div style={{ fontSize: '12px', color: '#666' }}>Form: {String(medicine.drug_form || "").toUpperCase()}</div>}
                  </div>
                ),
                data: medicine
              }))}
              defaultActiveFirstOption={true}
              onSearch={(text) => handleMedicineSearch(text ? text.toUpperCase() : "")}
              onChange={(text) => {
                if (text) {
                  addNewDrugForm.setFieldValue("product_name", text.toUpperCase());
                }
              }}
              onSelect={(_value, option) => {
                const medicine = option.data;
                addNewDrugForm.setFieldsValue({
                  product_name: medicine.product_name || "",
                  manufacturer: medicine.manufacturer || "",
                  drug_form: medicine.drug_form || "",
                  composition_name: medicine.composition_name || "",
                  shedule: medicine.shedule || "",
                  therapeutic_class: medicine.therapeutic_class || "",
                  prescription: medicine.prescription || "",
                  route_of_administration: medicine.route_of_administration || "",
                  intake: medicine.intake || "",
                  storage: medicine.storage || ""
                });
              }}
              notFoundContent={medicineSearchLoading ? <Spin /> : "No medicines found"}
            />
          </Form.Item>
          <Form.Item
            label="Manufacturer"
            name="manufacturer"
            rules={[{ message: "Please enter Manufacturer !" }]}
          >
            <Input type="text" placeholder="Search or enter product name...." />
          </Form.Item>

          <Form.Item
            label={<span>Drug Form <span className="required-star">*</span></span>}
            name="drug_form"
            rules={[{ required: true, message: "Please enter Drug Form!" }]}
            required={false}
            normalize={(val) => (val ? String(val).toUpperCase() : "")}
          >
            <Select
              placeholder="Select drug form...."
              showSearch
              style={{ textTransform: 'uppercase' }}
              optionFilterProp="children"
              filterOption={(input, option) =>
                (String(option?.children || "").toLowerCase()).includes(input.toLowerCase())
              }
              onInputKeyDown={(e) => {
                if (e.key === "Enter" && e.target.value) {
                  const upper = e.target.value.trim().toUpperCase();
                  if (upper) {
                    addNewDrugForm.setFieldValue("drug_form", upper);
                  }
                }
              }}
            >
              {medicineTypeOptions.map((form) => (
                <Select.Option key={form} value={String(form).toUpperCase()}>
                  {String(form).toUpperCase()}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            label={<span>Composition Name <span className="required-star">*</span></span>}
            name="composition_name"
            rules={[
              { required: true, message: "Please enter Composition Name!" },
            ]}
            required={false}
          >
            <AutoComplete
              placeholder="Search or enter composition name....."
              options={compositionSearchResults.map(composition => ({
                value: composition.composition_name,
                label: (
                  <div>
                    <div style={{ fontWeight: 'bold' }}>{composition.composition_name}</div>
                    {composition.composition_id && <div style={{ fontSize: '12px', color: '#666' }}>ID: {composition.composition_id}</div>}
                  </div>
                ),
                data: composition
              }))}
              defaultActiveFirstOption={true}
              onSearch={handleCompositionSearch}
              onSelect={(_value, option) => {
                const composition = option.data;
                addNewDrugForm.setFieldsValue({
                  composition_name: composition.composition_name || ""
                });
              }}
              onKeyPress={(e) => {
                if (e.key === 'Enter' && compositionSearchField?.trim() && compositionSearchResults.length === 0) {
                  e.preventDefault();
                  const compositionName = compositionSearchField.trim();
                  if (compositionName) {
                    saveNewComposition(compositionName)
                      .then(savedComposition => {
                        addNewDrugForm.setFieldsValue({
                          composition_name: savedComposition.composition_name || compositionName
                        });
                        setCompositionSearchField("");
                        setCompositionSearchResults([]);
                        message.success('Composition saved successfully!');
                      })
                      .catch(() => {
                        message.error('Failed to save composition');
                      });
                  }
                }
              }}
              notFoundContent={compositionSearchLoading ? <Spin /> : "No compositions found"}
            />
          </Form.Item>

          <Form.Item
            label="Shedule"
            name="shedule"
            rules={[{ message: "Please enter Schedule!" }]}
          >
            <Input type="text" placeholder="Enter shedule" />
          </Form.Item>

          <Form.Item
            label="Therapeutic Class"
            name="therapeutic_class"
            rules={[{ message: "Please enter Therapeutic Class!" }]}
          >
            <Input type="text" placeholder="Enter therapeutic class" />
          </Form.Item>

          <Form.Item
            label="Prescription"
            name="prescription"
            rules={[{ message: "Please enter Prescription!" }]}
          >
            <Input type="text" placeholder="Enter prescription" />
          </Form.Item>

          <Form.Item
            label="Route Of Administration"
            name="route_of_administration"
            rules={[
              {
                message: "Please enter Route Of Administration!",
              },
            ]}
          >
            <Input type="text" placeholder="Enter route of administration" />
          </Form.Item>

          <Form.Item
            label="Intake"
            name="intake"
            rules={[{ message: "Please enter Intake!" }]}
          >
            <Input type="text" placeholder="Enter intake" />
          </Form.Item>

          <Form.Item
            label="Storage"
            name="storage"
            rules={[{ message: "Please enter Storage!" }]}
          >
            <Input type="text" placeholder="Enter storage" />
          </Form.Item>
        </Form>
      </Drawer>
      <Modal
        open={vitalSettingsModalOpen}
        footer={null}
        closable={false}
        maskClosable={false}
        onCancel={closeVitalSettingsModal}
        width={560}
        className="vital-config-modal"
      >
        <div className="vital-config-modal__top">
          <div className="vital-config-modal__header">
            <div>
              <h3 className="vital-config-modal__title">Configure Vitals</h3>
              <p className="vital-config-modal__subtitle">
                Record, show/ hide and edit units for vitals. Drag the handle to change
                sequence.
              </p>
            </div>
            <Button
              className="vital-config-modal__close-btn"
              shape="circle"
              icon={<CloseOutlined />}
              onClick={closeVitalSettingsModal}
              aria-label="Close configure vitals"
            />
          </div>

          <div className="vital-config-modal__tabs" role="tablist" aria-label="Vital settings tabs">
            <button
              type="button"
              role="tab"
              aria-selected={vitalSettingsActiveTab === "vitals"}
              className={`vital-config-modal__tab ${vitalSettingsActiveTab === "vitals" ? "active" : ""}`}
              onClick={() => setVitalSettingsActiveTab("vitals")}
            >
              Vitals
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={vitalSettingsActiveTab === "configure"}
              className={`vital-config-modal__tab ${vitalSettingsActiveTab === "configure" ? "active" : ""}`}
              onClick={() => setVitalSettingsActiveTab("configure")}
            >
              Calculators
            </button>
          </div>
        </div>

        {vitalSettingsActiveTab === "vitals" ? (
          <>
            <div className="vital-config-modal__table-head">
              <span>Parameters</span>
              <span>Visibility</span>
              <span>Type</span>
              <span>Unit</span>
              <span>Mode</span>
            </div>

            <div className="vital-config-modal__table-body">
              {(vitalSettingsDraftRows.length ? vitalSettingsDraftRows : vitalSettingRows)
                .filter(row => row.id !== "bmi" && row.id !== "bsa")
                .map((row, rowIndex) => (
                  <div
                    key={row.id}
                    className={`vital-config-modal__row${vitalDragOver === rowIndex ? ' vital-config-modal__row--drag-over' : ''}`}
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.effectAllowed = 'move';
                      handleVitalDragStart(rowIndex);
                    }}
                    onDragOver={(e) => {
                      e.preventDefault();
                      e.dataTransfer.dropEffect = 'move';
                      handleVitalDragOver(rowIndex);
                    }}
                    onDragLeave={() => setVitalDragOver(null)}
                    onDrop={(e) => {
                      e.preventDefault();
                      handleVitalDrop(rowIndex);
                    }}
                    onDragEnd={() => setVitalDragOver(null)}
                  >
                    <div className="vital-config-modal__param-cell">
                      <svg className="vital-config-modal__drag" width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                        <circle cx="9" cy="6.75" r="1.5" fill="#9CA3AF" />
                        <circle cx="15" cy="6.75" r="1.5" fill="#9CA3AF" />
                        <circle cx="9" cy="12" r="1.5" fill="#9CA3AF" />
                        <circle cx="15" cy="12" r="1.5" fill="#9CA3AF" />
                        <circle cx="9" cy="17.25" r="1.5" fill="#9CA3AF" />
                        <circle cx="15" cy="17.25" r="1.5" fill="#9CA3AF" />
                      </svg>
                      {row.isNew ? (
                        <Input
                          size="small"
                          value={row.label}
                          autoFocus
                          style={{ width: '160px', height: '28px', fontSize: '13px', borderRadius: '4px' }}
                          onChange={(e) => updateVitalDraftRow(row.id, { label: e.target.value })}
                          onBlur={() => updateVitalDraftRow(row.id, { isNew: false })}
                          onPressEnter={() => updateVitalDraftRow(row.id, { isNew: false })}
                          placeholder="Enter vital name..."
                        />
                      ) : (
                        <span>{row.label}</span>
                      )}
                    </div>

                    <div className="vital-config-modal__switch-cell">
                      <Switch
                        checked={row.visible !== false}
                        onChange={(checked) => updateVitalDraftRow(row.id, { visible: checked })}
                      />
                    </div>

                    <div className="vital-config-modal__type-cell">Number</div>

                    <div className="vital-config-modal__unit-cell">
                      {row.unitOptions?.length > 1 ? (
                        <Select
                          value={row.unit}
                          className="vital-config-modal__select"
                          onChange={(value) => updateVitalDraftRow(row.id, { unit: value })}
                          showSearch
                          defaultActiveFirstOption={true}
                          options={row.unitOptions.map((option) => ({ value: option, label: option }))}
                          getPopupContainer={(node) => node.parentElement}
                          suffixIcon={
                            <svg width="10" height="6" viewBox="0 0 10 6" fill="none" xmlns="http://www.w3.org/2000/svg">
                              <path d="M1 1L5 5L9 1" stroke="#94a3b8" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          }
                        />
                      ) : (
                        <span>{row.unit}</span>
                      )}
                    </div>

                    <div className="vital-config-modal__mode-cell">
                      {row.modeOptions?.length > 1 ? (
                        <Select
                          value={row.mode}
                          className="vital-config-modal__select"
                          onChange={(value) => updateVitalDraftRow(row.id, { mode: value })}
                          showSearch
                          defaultActiveFirstOption={true}
                          options={row.modeOptions.map((option) => ({ value: option, label: option }))}
                          getPopupContainer={(node) => node.parentElement}
                          suffixIcon={
                            <svg width="10" height="6" viewBox="0 0 10 6" fill="none" xmlns="http://www.w3.org/2000/svg">
                              <path d="M1 1L5 5L9 1" stroke="#94a3b8" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          }
                        />
                      ) : (
                        <span>{row.mode}</span>
                      )}
                    </div>
                  </div>
                ))}
            </div>
          </>
        ) : (
          <>
            <div className="vital-config-modal__table-body">
              {(Array.isArray(calculatorConfigs) ? calculatorConfigs : DEFAULT_CALCULATOR_CONFIGS).map((calc) => (
                <div key={calc.id} className="vital-config-modal__row vital-config-modal__row--calc">
                  <div className="vital-config-modal__param-cell">
                    <svg className="vital-config-modal__drag" width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <circle cx="9" cy="6.75" r="1.5" fill="#9CA3AF" />
                      <circle cx="15" cy="6.75" r="1.5" fill="#9CA3AF" />
                      <circle cx="9" cy="12" r="1.5" fill="#9CA3AF" />
                      <circle cx="15" cy="12" r="1.5" fill="#9CA3AF" />
                      <circle cx="9" cy="17.25" r="1.5" fill="#9CA3AF" />
                      <circle cx="15" cy="17.25" r="1.5" fill="#9CA3AF" />
                    </svg>
                    <span>{calc.label}</span>
                  </div>
                  <div className="vital-config-modal__switch-cell">
                    <Switch
                      checked={calc.visible}
                      onChange={(checked) => {
                        setCalculatorConfigs(prev =>
                          prev.map(c => c.id === calc.id ? { ...c, visible: checked } : c)
                        );
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        <div className="vital-config-modal__footer">
          {vitalSettingsActiveTab === "vitals" ? (
            <Button className="vital-config-modal__add-btn" onClick={addNewVitalSettingRow}>
              <PlusOutlined /> Add new vital
            </Button>
          ) : (
            <div /> // Placeholder to maintain flex layout
          )}

          <div className="vital-config-modal__actions">
            <Button className="vital-config-modal__cancel-btn" onClick={closeVitalSettingsModal}>
              Cancel
            </Button>
            <Button type="primary" className="vital-config-modal__save-btn" onClick={saveVitalSettingsDraft}>
              {vitalSettingsActiveTab === "configure" ? "Save Configuration" : "Save"}
            </Button>
          </div>
        </div>
      </Modal>
      <Drawer
        open={medicineSettingsModalOpen}
        onClose={closeMedicineSettingsModal}
        placement="right"
        width={491}
        className="medicine-config-drawer"
        closable={false}
      >
        <div className="medicine-config-drawer__header">
          <div className="medicine-config-drawer__title-row">
            <MedicineBoxOutlined className="medicine-config-drawer__icon" style={{ fontSize: 20, color: '#8B5CF6' }} />
            <h3 className="medicine-config-drawer__title">Medicine Column</h3>
          </div>
          <Button
            className="medicine-config-drawer__close-btn"
            shape="circle"
            icon={<CloseOutlined />}
            onClick={closeMedicineSettingsModal}
            aria-label="Close medicine columns"
          />
        </div>

        <p className="medicine-config-drawer__subtitle">Drag the handle to change sequence.</p>

        <div className="medicine-config-drawer__table-body">
          {(medicineSettingsDraftColumns.length ? medicineSettingsDraftColumns : medicineColumns)
            .filter(col => !col.required)
            .map((col, colIndex) => (
              <div
                key={col.id}
                className={`medicine-config-drawer__row${medicineSettingsDragOver === colIndex ? ' medicine-config-drawer__row--drag-over' : ''}`}
                draggable
                onDragStart={(e) => {
                  e.dataTransfer.effectAllowed = 'move';
                  handleMedicineSettingsDragStart(colIndex);
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  e.dataTransfer.dropEffect = 'move';
                  handleMedicineSettingsDragOver(colIndex);
                }}
                onDragLeave={() => setMedicineSettingsDragOver(null)}
                onDrop={(e) => {
                  e.preventDefault();
                  handleMedicineSettingsDrop(colIndex);
                }}
                onDragEnd={() => setMedicineSettingsDragOver(null)}
              >
                <div className="medicine-config-drawer__param-cell">
                  <svg className="medicine-config-drawer__drag" width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <circle cx="9" cy="6.75" r="1.5" fill="#9CA3AF" />
                    <circle cx="15" cy="6.75" r="1.5" fill="#9CA3AF" />
                    <circle cx="9" cy="12" r="1.5" fill="#9CA3AF" />
                    <circle cx="15" cy="12" r="1.5" fill="#9CA3AF" />
                    <circle cx="9" cy="17.25" r="1.5" fill="#9CA3AF" />
                    <circle cx="15" cy="17.25" r="1.5" fill="#9CA3AF" />
                  </svg>
                  <span>{col.label}</span>
                </div>

                <div className="medicine-config-drawer__switch-cell">
                  <Switch
                    checked={col.visible}
                    onChange={(checked) => updateMedicineDraftColumn(col.id, { visible: checked })}
                  />
                </div>
              </div>
            ))}
        </div>

        <div className="medicine-config-drawer__footer">
          <Button className="medicine-config-drawer__cancel-btn" onClick={closeMedicineSettingsModal}>
            Cancel
          </Button>
          <Button type="primary" className="medicine-config-drawer__save-btn" onClick={saveMedicineSettingsDraft}>
            Save Configuration
          </Button>
        </div>
      </Drawer>
      <Drawer
        open={investigationSettingsDrawerOpen}
        onClose={closeInvestigationSettingsDrawer}
        placement="right"
        width={491}
        className="medicine-config-drawer investigation-config-drawer"
        closable={false}
      >
        <div className="medicine-config-drawer__header">
          <div className="medicine-config-drawer__title-row">
            <ExperimentOutlined className="medicine-config-drawer__icon investigation-config-drawer__icon" />
            <h3 className="medicine-config-drawer__title">Investigation Settings</h3>
          </div>
          <Button
            className="medicine-config-drawer__close-btn"
            shape="circle"
            icon={<CloseOutlined />}
            onClick={closeInvestigationSettingsDrawer}
            aria-label="Close investigation settings"
          />
        </div>

        <p className="medicine-config-drawer__subtitle">Drag the handle to change sequence.</p>

        <div className="medicine-config-drawer__table-body investigation-config-drawer__table-body">
          <div className="medicine-config-drawer__row">
            <div className="medicine-config-drawer__param-cell">
              <svg className="medicine-config-drawer__drag" width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle cx="9" cy="6.75" r="1.5" fill="#9CA3AF" />
                <circle cx="15" cy="6.75" r="1.5" fill="#9CA3AF" />
                <circle cx="9" cy="12" r="1.5" fill="#9CA3AF" />
                <circle cx="15" cy="12" r="1.5" fill="#9CA3AF" />
                <circle cx="9" cy="17.25" r="1.5" fill="#9CA3AF" />
                <circle cx="15" cy="17.25" r="1.5" fill="#9CA3AF" />
              </svg>
              <span>Date Range</span>
            </div>

            <div className="medicine-config-drawer__switch-cell">
              <Switch
                checked={investigationSettingsDraft.dateRange}
                onChange={(checked) => setInvestigationSettingsDraft((prev) => ({ ...prev, dateRange: checked }))}
              />
            </div>
          </div>
        </div>

        <div className="medicine-config-drawer__footer">
          <Button className="medicine-config-drawer__cancel-btn" onClick={closeInvestigationSettingsDrawer}>
            Cancel
          </Button>
          <Button type="primary" className="medicine-config-drawer__save-btn" onClick={saveInvestigationSettingsDraft}>
            Save Configuration
          </Button>
        </div>
      </Drawer>
      <Drawer
        open={emrSettingsDrawerOpen}
        onClose={closeEmrSettingsDrawer}
        placement="right"
        width={491}
        className="emr-settings-drawer"
        closable={false}
      >
        {/* Top Header with Close Button Only */}
        <div className="emr-settings-drawer__top-header">
          <Button
            className="emr-settings-drawer__top-close-btn"
            shape="circle"
            icon={<CloseOutlined />}
            onClick={closeEmrSettingsDrawer}
            aria-label="Close EMR settings"
          />
          <div />
        </div>

        {/* Hero Banner with SVG Background */}
        <div className="emr-settings-drawer__hero">
          <img
            src="/emr-settings-header.svg"
            alt="EMR Settings"
            className="emr-settings-drawer__hero-img"
          />
        </div>

        {/* Info Alert */}
        <div className="emr-settings-drawer__info-banner">
          Settings are automatically saved as you make changes Your preferences will be applied to all EMR forms fot this practice.
        </div>

        <div className="emr-settings-drawer__content">
          {/* Medical History */}
          <div className="emr-settings-drawer__card">
            <div className="emr-settings-drawer__card-left">
              <div className="emr-settings-drawer__card-icon emr-settings-drawer__card-icon--history">
                <HistoryOutlined style={{ fontSize: '24px', color: '#8B5CF6' }} />
              </div>
              <div className="emr-settings-drawer__card-info">
                <div className="emr-settings-drawer__card-label">Medical History</div>
                <div className="emr-settings-drawer__card-desc">Display medical history section in EMR</div>
              </div>
            </div>
            <div className="emr-settings-drawer__card-right">
              <Switch
                checked={emrSettingsDraft?.medical_history?.show ?? getEmrSetting('medical_history', 'show')}
                onChange={(checked) => {
                  setEmrSettingsDraft(prev => ({ ...prev, medical_history: { ...prev.medical_history, show: checked } }));
                }}
              />
            </div>
          </div>

          {/* Vitals */}
          <div className="emr-settings-drawer__card">
            <div className="emr-settings-drawer__card-left">
              <div className="emr-settings-drawer__card-icon">
                <HeartOutlined style={{ fontSize: '24px', color: '#EF4444' }} />
              </div>
              <div className="emr-settings-drawer__card-info">
                <div className="emr-settings-drawer__card-label">Vital Signs</div>
                <div className="emr-settings-drawer__card-desc">Display vital signs section in EMR</div>
              </div>
            </div>
            <div className="emr-settings-drawer__card-right">
              <Switch
                checked={emrSettingsDraft?.vitals?.show ?? getEmrSetting('vitals', 'show')}
                onChange={(checked) => {
                  setEmrSettingsDraft(prev => ({ ...prev, vitals: { ...prev.vitals, show: checked } }));
                }}
              />
            </div>
          </div>

          {/* Summary */}
          <div className="emr-settings-drawer__card">
            <div className="emr-settings-drawer__card-left">
              <div className="emr-settings-drawer__card-icon">
                <FileTextOutlined style={{ fontSize: '24px', color: '#10B981' }} />
              </div>
              <div className="emr-settings-drawer__card-info">
                <div className="emr-settings-drawer__card-label">Clinical Summary</div>
                <div className="emr-settings-drawer__card-desc">Display clinical summary section in EMR</div>
              </div>
            </div>
            <div className="emr-settings-drawer__card-right">
              <Switch
                checked={emrSettingsDraft?.summary?.show ?? getEmrSetting('summary', 'show')}
                onChange={(checked) => {
                  setEmrSettingsDraft(prev => ({ ...prev, summary: { ...prev.summary, show: checked } }));
                }}
              />
            </div>
          </div>

          {/* Investigations */}
          <div className="emr-settings-drawer__card">
            <div className="emr-settings-drawer__card-left">
              <div className="emr-settings-drawer__card-icon">
                <SearchOutlined style={{ fontSize: '24px', color: '#3B82F6' }} />
              </div>
              <div className="emr-settings-drawer__card-info">
                <div className="emr-settings-drawer__card-label">Investigations</div>
                <div className="emr-settings-drawer__card-desc">Display investigations section in EMR</div>
              </div>
            </div>
            <div className="emr-settings-drawer__card-right">
              <Switch
                checked={emrSettingsDraft?.investigations?.show ?? getEmrSetting('investigations', 'show')}
                onChange={(checked) => {
                  setEmrSettingsDraft(prev => ({ ...prev, investigations: { ...prev.investigations, show: checked } }));
                }}
              />
            </div>
          </div>

          {/* Symptoms */}
          <div className="emr-settings-drawer__card">
            <div className="emr-settings-drawer__card-left">
              <div className="emr-settings-drawer__card-icon emr-settings-drawer__card-icon--symptoms">
                <InfoCircleOutlined style={{ fontSize: '24px', color: '#0EA5E9' }} />
              </div>
              <div className="emr-settings-drawer__card-info">
                <div className="emr-settings-drawer__card-label">Complaint/Symptoms</div>
                <div className="emr-settings-drawer__card-desc">Display symptoms section in EMR</div>
              </div>
            </div>
            <div className="emr-settings-drawer__card-right">
              <Switch
                checked={emrSettingsDraft?.symptoms?.show ?? getEmrSetting('symptoms', 'show')}
                onChange={(checked) => {
                  setEmrSettingsDraft(prev => ({ ...prev, symptoms: { ...prev.symptoms, show: checked } }));
                }}
              />
            </div>
          </div>

          {/* Findings */}
          <div className="emr-settings-drawer__card">
            <div className="emr-settings-drawer__card-left">
              <div className="emr-settings-drawer__card-icon emr-settings-drawer__card-icon--findings">
                <SearchOutlined style={{ fontSize: '24px', color: '#3B82F6' }} />
              </div>
              <div className="emr-settings-drawer__card-info">
                <div className="emr-settings-drawer__card-label">Findings</div>
                <div className="emr-settings-drawer__card-desc">Display clinical findings section in EMR</div>
              </div>
            </div>
            <div className="emr-settings-drawer__card-right">
              <Switch
                checked={emrSettingsDraft?.findings?.show ?? getEmrSetting('findings', 'show')}
                onChange={(checked) => {
                  setEmrSettingsDraft(prev => ({ ...prev, findings: { ...prev.findings, show: checked } }));
                }}
              />
            </div>
          </div>

          {/* Diagnosis */}
          <div className="emr-settings-drawer__card">
            <div className="emr-settings-drawer__card-left">
              <div className="emr-settings-drawer__card-icon emr-settings-drawer__card-icon--diagnosis">
                <ExperimentOutlined style={{ fontSize: '24px', color: '#EC4899' }} />
              </div>
              <div className="emr-settings-drawer__card-info">
                <div className="emr-settings-drawer__card-label">Diagnosis</div>
                <div className="emr-settings-drawer__card-desc">Display diagnosis section in EMR</div>
              </div>
            </div>
            <div className="emr-settings-drawer__card-right">
              <Switch
                checked={emrSettingsDraft?.diagnosis?.show ?? getEmrSetting('diagnosis', 'show')}
                onChange={(checked) => {
                  setEmrSettingsDraft(prev => ({ ...prev, diagnosis: { ...prev.diagnosis, show: checked } }));
                }}
              />
            </div>
          </div>

          {/* Medicines */}
          <div className="emr-settings-drawer__card">
            <div className="emr-settings-drawer__card-left">
              <div className="emr-settings-drawer__card-icon emr-settings-drawer__card-icon--medicines">
                <MedicineBoxOutlined style={{ fontSize: '24px', color: '#22C55E' }} />
              </div>
              <div className="emr-settings-drawer__card-info">
                <div className="emr-settings-drawer__card-label">Medicines</div>
                <div className="emr-settings-drawer__card-desc">Display medicines section in EMR</div>
              </div>
            </div>
            <div className="emr-settings-drawer__card-right">
              <Switch
                checked={emrSettingsDraft?.medicines?.show ?? getEmrSetting('medicines', 'show')}
                onChange={(checked) => {
                  setEmrSettingsDraft(prev => ({ ...prev, medicines: { ...prev.medicines, show: checked } }));
                }}
              />
            </div>
          </div>

          {/* Diagnostics */}
          <div className="emr-settings-drawer__card">
            <div className="emr-settings-drawer__card-left">
              <div className="emr-settings-drawer__card-icon emr-settings-drawer__card-icon--diagnostics">
                <ExperimentOutlined style={{ fontSize: '24px', color: '#6366F1' }} />
              </div>
              <div className="emr-settings-drawer__card-info">
                <div className="emr-settings-drawer__card-label">Diagnostic Tests</div>
                <div className="emr-settings-drawer__card-desc">Display diagnostics section in EMR</div>
              </div>
            </div>
            <div className="emr-settings-drawer__card-right">
              <Switch
                checked={emrSettingsDraft?.diagnostics?.show ?? getEmrSetting('diagnostics', 'show')}
                onChange={(checked) => {
                  setEmrSettingsDraft(prev => ({ ...prev, diagnostics: { ...prev.diagnostics, show: checked } }));
                }}
              />
            </div>
          </div>

          {/* Next Follow-Up */}
          <div className="emr-settings-drawer__card">
            <div className="emr-settings-drawer__card-left">
              <div className="emr-settings-drawer__card-icon emr-settings-drawer__card-icon--followup">
                <CalendarOutlined style={{ fontSize: '24px', color: '#EAB308' }} />
              </div>
              <div className="emr-settings-drawer__card-info">
                <div className="emr-settings-drawer__card-label">Next Follow-Up</div>
                <div className="emr-settings-drawer__card-desc">Display next follow-up section in EMR</div>
              </div>
            </div>
            <div className="emr-settings-drawer__card-right">
              <Switch
                checked={emrSettingsDraft?.next_follow_up?.show ?? getEmrSetting('next_follow_up', 'show')}
                onChange={(checked) => {
                  setEmrSettingsDraft(prev => ({ ...prev, next_follow_up: { ...prev.next_follow_up, show: checked } }));
                }}
              />
            </div>
          </div>

          {/* Advice */}
          <div className="emr-settings-drawer__card">
            <div className="emr-settings-drawer__card-left">
              <div className="emr-settings-drawer__card-icon emr-settings-drawer__card-icon--advice">
                <BulbOutlined style={{ fontSize: '24px', color: '#F97316' }} />
              </div>
              <div className="emr-settings-drawer__card-info">
                <div className="emr-settings-drawer__card-label">Advice</div>
                <div className="emr-settings-drawer__card-desc">Display advice section in EMR</div>
              </div>
            </div>
            <div className="emr-settings-drawer__card-right">
              <Switch
                checked={emrSettingsDraft?.advice?.show ?? getEmrSetting('advice', 'show')}
                onChange={(checked) => {
                  setEmrSettingsDraft(prev => ({ ...prev, advice: { ...prev.advice, show: checked } }));
                }}
              />
            </div>
          </div>

          {/* Instructions */}
          <div className="emr-settings-drawer__card">
            <div className="emr-settings-drawer__card-left">
              <div className="emr-settings-drawer__card-icon emr-settings-drawer__card-icon--advice">
                <FileTextOutlined style={{ fontSize: '24px', color: '#F97316' }} />
              </div>
              <div className="emr-settings-drawer__card-info">
                <div className="emr-settings-drawer__card-label">Instructions</div>
                <div className="emr-settings-drawer__card-desc">Display instructions section in EMR</div>
              </div>
            </div>
            <div className="emr-settings-drawer__card-right">
              <Switch
                checked={emrSettingsDraft?.instructions?.show ?? getEmrSetting('instructions', 'show')}
                onChange={(checked) => {
                  setEmrSettingsDraft(prev => ({ ...prev, instructions: { ...prev.instructions, show: checked } }));
                }}
              />
            </div>
          </div>

        </div>

        {/* Footer Buttons */}
        <div className="emr-settings-drawer__footer-buttons">
          <Button className="emr-settings-drawer__cancel-btn" onClick={closeEmrSettingsDrawer}>
            Cancel
          </Button>
          <Button type="primary" className="emr-settings-drawer__save-btn" onClick={() => {
            axios.put(`/apiV1/emr-settings/${selectedDoctor}/`, emrSettingsDraft)
              .then(() => {
                setEmrSettings(emrSettingsDraft);
                message.success('EMR Settings saved successfully!');
                closeEmrSettingsDrawer();
              })
              .catch(() => message.error('Failed to save settings'));
          }}>
            Save Configuration
          </Button>
        </div>
      </Drawer>
      <Modal
        open={showDetails}
        title={null}
        closeIcon={null}
        onCancel={() => {
          setShowDetails(false);
        }}
        footer={[
          <Button
            onClick={() => {
              setShowDetails(false);
            }}
          >
            Cancel
          </Button>,
          <Button
            danger
            onClick={() => {
              vitalsForm.resetFields();
            }}
            icon={<DeleteOutlined />}
          >
            Clear
          </Button>,
          <Button htmlType="submit" form="vitalForm" type="primary">
            Submit
          </Button>,
        ]}
      >
        <Form
          id={"vitalForm"}
          onFinish={updateVitals}
          form={vitalsForm}
          layout="vertical"
        >
          <div className="d-flex w-100 th-bg-grey-1 th-br-10 p-2">
            <div className="">
              {patient?.avatar ? (
                <Avatar size={60} src={patient?.avatar} />
              ) : (
                <Avatar size={60} icon={<UserOutlined />} />
              )}
            </div>
            <div className="d-flex justify-content-between">
              <div className="px-3">
                <h6 className="m-0 text-capitalize" style={{ fontWeight: "bold" }}>
                  {[
                    patient?.prefix ? mapPatientPrefix[patient?.prefix] : "",
                    patient?.first_name ?? "",
                    patient?.last_name ?? "",
                  ]?.join(" ")}
                </h6>
                <div className="d-flex flex-column  alilgn-items-center ">
                  <p className="m-0">
                    Age :{" "}
                    {patient?.dob ? calculateAge(patient?.dob) : (patient?.age ? String(patient.age).split('.')[0] : '')}{" "}
                  </p>
                  <p className="m-0 text-capitalize">Sex : {patient?.gender}</p>
                </div>
              </div>
              <div className="col-md-8">
                <Input
                  className="w-100"
                  value={vitalSign?.referred_by}
                  onChange={(e) =>
                    setVitalSign({ ...vitalSign, referred_by: e.target.value })
                  }
                  placeholder="Referred By"
                />
              </div>
            </div>
          </div>

          <div
            style={{
              maxHeight: "300px",
              overflowY: "scroll",
            }}
            className="row align-items-center mt-3"
          >
            <div className="col-md-12">
              <p className=" th-16 th-fw-500">Primary Sign</p>
            </div>

            <div className="col-md-6">
              <Form.Item
                label="Weight"
                name="weight"
                rules={[
                  {
                    required: false,
                    message: "Please enter a valid positive number",
                  },
                  {
                    validator(_, value) {
                      if (value && value <= 0) {
                        return Promise.reject("Weight must be a positive number");
                      }
                      if (value && value > 700) {
                        return Promise.reject("Weight cannot be greater than 700");
                      }
                      return Promise.resolve();
                    },
                  },
                ]}
              >
                <InputNumber className="w-100" min={1} max={700} />
              </Form.Item>
            </div>
            <div className="col-md-6">
              <Form.Item
                label="Weight Unit"
                name="weight_unit"
                initialValue="kg"
              >
                <Select className="w-100" defaultValue="kg" showSearch defaultActiveFirstOption={true}>
                  <Select.Option value="kg">kg</Select.Option>
                  <Select.Option value="lbs">lbs</Select.Option>
                  <Select.Option value="g">g</Select.Option>
                </Select>
              </Form.Item>
            </div>
            <div className="col-md-6">
              <Form.Item
                name={"pulse"}
                label="Pulse(Heart beat / min)"
                rules={[
                  {
                    validator(_, value) {
                      if (value && (value < 10 || value > 200)) {
                        return Promise.reject(
                          "Pulse should be between 10 & 200"
                        );
                      }
                      return Promise.resolve();
                    },
                  },
                ]}
              >
                <InputNumber className="w-100" />
              </Form.Item>
            </div>
            <div className="col-md-6">
              <Form.Item
                label="Systolic BP"
                name={"low_bp"}
                rules={[
                  {
                    validator(_, value) {
                      if (value && (value < 50 || value > 300)) {
                        return Promise.reject(
                          "Systolic BP should be between 50 & 300"
                        );
                      }
                      return Promise.resolve();
                    },
                  },
                ]}
              >
                <InputNumber className="w-100" />
              </Form.Item>
            </div>
            <div className="col-md-6">
              <Form.Item
                label="Diastolic BP"
                name={"high_bp"}
                rules={[
                  {
                    validator(_, value) {
                      if (value && (value < 25 || value > 200)) {
                        return Promise.reject(
                          "Diastolic BP should be between 25 & 200"
                        );
                      }
                      return Promise.resolve();
                    },
                  },
                ]}
              >
                <InputNumber className="w-100" />
              </Form.Item>
            </div>

            <div className="col-md-6">
              <Form.Item name={"temperature"} label="Body Temperature(Ã‚Â°F)">
                <InputNumber className="w-100" />
              </Form.Item>
            </div>
            <div className="col-md-6">
              <Form.Item
                label="Respiratory Rate (Breaths/min)"
                name={"respiratory_rate"}
                rules={[
                  {
                    validator(_, value) {
                      if (value && (value < 10 || value > 70)) {
                        return Promise.reject(
                          "Respiration rate should be between 10 & 70"
                        );
                      }
                      return Promise.resolve();
                    },
                  },
                ]}
              >
                <InputNumber className="w-100" />
              </Form.Item>
            </div>

            <div className="col-md-6">
              <Form.Item
                label="Height"
                name="height"
                rules={[
                  {
                    validator: (_, value) => {
                      if (value === undefined || value === null || value === "") {
                        return Promise.resolve();
                      }
                      if (value <= 0) {
                        return Promise.reject("Height must be a positive number");
                      }
                      return Promise.resolve();
                    },
                  },
                ]}
              >
                <InputNumber className="w-100" min={0} />
              </Form.Item>
            </div>

            <div className="col-md-6">
              <Form.Item
                label="Height Unit"
                name="height_unit"
                initialValue="cm"
              >
                <Select className="w-100" defaultValue="cm" showSearch defaultActiveFirstOption={true}>
                  <Select.Option value="cm">cm</Select.Option>
                  <Select.Option value="feet">feet</Select.Option>
                  <Select.Option value="m">m</Select.Option>
                </Select>
              </Form.Item>
            </div>

            <div className="col-md-6">
              <Form.Item name={"menstrual"} label="Menstrual cycle(/MC)">
                <InputNumber className="w-100" />
              </Form.Item>
            </div>
            <div className="col-md-6">
              <Form.Item
                name={"glucose_level"}
                label="Blood Glucose level(mg/dL)"
              >
                <InputNumber className="w-100" />
              </Form.Item>
            </div>
            <div className="col-md-6">
              <Form.Item name={"blood_group"} label="Blood Group">
                <Select allowClear placeholder="Blood Group" className="w-100" showSearch defaultActiveFirstOption={true}>
                  <Select.Option value="a+">A+</Select.Option>
                  <Select.Option value="a-">A-</Select.Option>
                  <Select.Option value="b+">B+</Select.Option>
                  <Select.Option value="b-">B-</Select.Option>
                  <Select.Option value="o+">O+</Select.Option>
                  <Select.Option value="o-">O-</Select.Option>
                  <Select.Option value="ab+">AB+</Select.Option>
                  <Select.Option value="ab-">AB-</Select.Option>
                </Select>
              </Form.Item>
            </div>
          </div>
        </Form>
      </Modal>

      <AnatomyDrawer
        showAnatomyDrawer={showAnatomyDrawer}
        setShowAnatomyDrawer={setShowAnatomyDrawer}
      />
      <TemplateDrawer
        open={templateDrawer}
        onClose={() => {
          setTemplateDrawer(false);
        }}
        handleSelectTemplate={handleSelectTemplate}
      />

      <Modal
        open={followUpDateModal}
        title={
          <div className="follow-up-modal-header">
            <div className="follow-up-modal-title">Select Follow Up Date</div>
            <button
              className="follow-up-modal-close"
              onClick={() => setFollowUpDateModal(false)}
            >
              <i className="fas fa-times"></i>
            </button>
          </div>
        }
        closable={false}
        footer={null}
        className="follow-up-date-modal"
        width={360}
      >
        <div className="follow-up-modal-content">
          <div className="follow-up-date-field">
            <DatePicker
              className="follow-up-date-picker"
              style={{ width: '100%' }}
              size="large"
              inputReadOnly={true}
              value={
                selectedDate && dayjs(selectedDate).isValid() && dayjs(selectedDate).day() !== 0
                  ? dayjs(selectedDate)
                  : (dayjs().day() === 0 ? dayjs().add(1, 'day') : dayjs())
              }
              onChange={(date) => {
                if (!date || !date.isValid()) return;

                const selectedDay = dayjs(date);
                if (selectedDay.day() === 0) {
                  message.error("Sundays are not selectable for follow-up");
                  return;
                }
                if (!selectedDay.isBefore(dayjs().startOf('day'))) {
                  setSelectedDate(selectedDay);
                  setSelectedFollowUp(-1);
                  setFollowUpDateModal(false);
                  message.success(`Follow-up set for ${selectedDay.format('DD MMM YYYY (dddd)')}`);
                } else {
                  message.error("Please select today or a future date");
                }
              }}
              disabledDate={(current) => {
                if (!current || !current.isValid()) return true;
                return dayjs(current).isBefore(dayjs().startOf('day')) || dayjs(current).day() === 0;
              }}
              allowClear={false}
              format="DD MMM YYYY - dddd"
              suffixIcon={<i className="fas fa-calendar-alt" style={{ color: '#6B7280' }}></i>}
            />
          </div>
        </div>
      </Modal>
      {
        limitExceedModal && (
          <LimitExceedModal
            open={limitExceedModal}
            onClose={() => {
              setLimitExceedModal(false);
            }}
          />
        )
      }
      {
        paymentModal && (
          <PaymentModal
            open={paymentModal}
            onClose={() => setPaymentModal(false)}
            appointment={safeJsonParse(sessionStorage.getItem("appointmentDetails")) || location?.state?.appointmentDetails}
            successCallBack={() => { }}
          />
        )
      }
      <PostPrescriptionGenerationModal
        open={prescriptionGeneratedModal}
        handleNavigatePostCompletion={handleNavigatePostCompletion}
      />
      <SymptomSeverityModal
        modalData={symptomSeverityModalData}
        followupOptions={followupOptions}
        onClose={() => {
          setSymptomSeverityModalData((_prev) => ({
            open: false,
            symptom: null,
            symptomData: null,
            severityData: {
              note: "",
              facing_since: "",
              severity: "",
            },
          }));
        }}
        setSymptomSeverityData={setSymptomSeverityData}
        onDeleteSymptom={() => {
          handleRemoveSymptoms(
            symptomSeverityModalData?.symptom
          );
          setPrefilledDiagnosis(
            prefilledDiagnosis?.filter(
              (e) =>
                e?.data?.symptomes_fk !==
                symptomSeverityModalData?.symptom?.id
            )
          );
        }}
      />
      <Modal
        open={medicineNameModal}
        onCancel={() => {
          setMedicineNameModal(false);
        }}
        title={
          <div className="pr-5 d-flex justify-content-between align-items-center">
            <div className="mr-3">Save Medicine Template</div>
          </div>
        }
        okText="Save"
        okButtonProps={{
          htmlType: "submit",
          form: "templateForm",
          type: "primary",
          loading: medicineTemplateLoading,
        }}
      >
        <Form
          layout="vertical"
          form={medicineTemplateForm}
          id="templateForm"
          onFinish={({ title }) => {
            console.log("OnFinish called with title:", title);
            console.log("Form values:", medicineTemplateForm.getFieldsValue());
            saveAsMedicineTemplate(title);
          }}
          onFinishFailed={(errorInfo) => {
            console.log("Form validation failed:", errorInfo);
            console.log("Form values on failure:", medicineTemplateForm.getFieldsValue());
          }}
          onValuesChange={(changedValues, allValues) => {
            console.log("Form values changed:", changedValues, allValues);
            console.log("Form values:", medicineTemplateForm.getFieldsValue());
          }}
        >
          <Form.Item
            name="title"
            label="Save As"
            rules={[{ required: true, message: "Title is required" }]}
          >
            <Input
              placeholder="Name of the Complaint, Symptoms, Disease, Disorder"
              className="w-100"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  medicineTemplateForm.submit();
                }
              }}
            />
          </Form.Item>
        </Form>

      </Modal>

      { }
      <Modal
        open={previewModalOpen}
        onCancel={() => setPreviewModalOpen(false)}
        footer={null}
        width={1000}
        centered
        closable={false}
        className="prescription-preview-modal"
        styles={{ body: { padding: 0 } }}
      >
        <div className="preview-modal-header" style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '12px 24px',
          borderBottom: '1px solid #E2E8F0',
          background: '#fff',
          borderRadius: '12px 12px 0 0'
        }}>
          <Typography.Title level={4} style={{ margin: 0, fontSize: '18px', fontWeight: 600 }}>Preview</Typography.Title>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <Button
              icon={<PrinterOutlined />}
              onClick={() => {
                const printContent = document.getElementById('visit-prescription-preview');
                const WinPrint = window.open('', '', 'width=900,height=650');
                if (!WinPrint) {
                  message.error("Popup blocked. Please allow popups for this site to print.");
                  return;
                }
                WinPrint.document.write('<html><head><title>Print Prescription</title>');
                // Include CSS files
                const styles = document.getElementsByTagName('style');
                for (let i = 0; i < styles.length; i++) {
                  WinPrint.document.write(styles[i].outerHTML);
                }
                const links = document.getElementsByTagName('link');
                for (let i = 0; i < links.length; i++) {
                  if (links[i].rel === 'stylesheet') {
                    WinPrint.document.write(links[i].outerHTML);
                  }
                }
                WinPrint.document.write('</head><body>');
                WinPrint.document.write(printContent.outerHTML);
                WinPrint.document.write('</body></html>');
                WinPrint.document.close();
                WinPrint.focus();
                setTimeout(() => {
                  WinPrint.print();
                  WinPrint.close();
                }, 500);
              }}
              style={{
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontWeight: 500
              }}
            >
              Print
            </Button>
            <Button
              shape="circle"
              icon={<CloseOutlined style={{ color: '#3B82F6' }} />}
              onClick={() => setPreviewModalOpen(false)}
              className="prescription-figma-drawer-close"
              style={{
                border: '1px solid #BFDBFE',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            />
          </div>
        </div>
        <div style={{ padding: '24px', background: '#F8FAFC', maxHeight: '80vh', overflowY: 'auto' }}>
          <div id="visit-prescription-preview">
            {selectedVisitForPreview && (
              <PrescriptionPreview
                {...settings}
                calculatorConfigs={calculatorConfigs}
                vitalSettingRows={vitalSettingRows}
                doctor={selectedDoctorDetails}
                patient={patient}
                signature={selectedDoctorDetails?.signature}
                clinicDetails={selectedBranchDetails}
                appointment_number={patient?.appointment_number}
                date={selectedVisitForPreview?.submitted_at || selectedVisitForPreview?.created_at || selectedVisitForPreview?.date}
                vitalSigns={selectedVisitForPreview.vitals}
                symptoms={selectedVisitForPreview.complaints}
                findings={selectedVisitForPreview.findings || []}
                observations={selectedVisitForPreview.observations || []}
                diagnosis={selectedVisitForPreview.diagnosis}
                summary={selectedVisitForPreview.summary}
                prescription={selectedVisitForPreview.medicines || []}
                investigations={selectedVisitForPreview.investigations || []}
                advice={selectedVisitForPreview.advice || []}
                instruction={selectedVisitForPreview.instructions || []}
                revisit={selectedVisitForPreview.follow_up_date || selectedVisitForPreview.next_follow_up_date || selectedVisitForPreview.next_follow_up || ''}
                tests={selectedVisitForPreview.tests_for_next_visit || []}
                followupNote={selectedVisitForPreview.followup_note || ''}
                medicinalNote={selectedVisitForPreview.medicinal_note || ''}
                medicalHistory={selectedVisitForPreview.medical_history || []}
              />
            )}
          </div>
        </div>
      </Modal>

      <EMRCreateGroupModal
        open={createGroupModal.open}
        onClose={closeCreateGroupModal}
        onSave={handleCreateGroupSave}
        title={`Create ${createGroupModal.section || ""} Group`.trim()}
        anchorEl={createGroupModal.anchorEl}
      />
    </div >
  );
}

export default PrescriptionModel;