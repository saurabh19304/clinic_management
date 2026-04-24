import {
  CloseCircleFilled,
  CloseOutlined,
  DeleteOutlined,
  MinusOutlined,
  DollarCircleOutlined,
  EditOutlined,
  FilePdfOutlined,
  HistoryOutlined,
  InfoCircleOutlined,
  LinkOutlined,
  LogoutOutlined,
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
  DatePicker,
  Popconfirm,
  Avatar,
} from "antd";

import axios from "axios";
import "./components/Medicines.css";
import "./components/Accordion/VitalSigns/VitalSignsAccordion.css";
import { useEffect, useState, useRef, useCallback, Fragment } from "react";
import dayjs from "dayjs";
import { add, format } from "../../utils/timeProvider";
import { useData } from "../../../context/data-context";
import PrescriptionPreview from "./PrescriptionPreview/index";

import AccordionTriangleArrow from "../../assest/images/dashboard/accordion_triangle_arrow.svg";
import { useLocation, useNavigate } from "react-router-dom";
import moment from "moment";
import { validateSection as validateSectionModule, validateAllSections } from "./validateSection";
import TextArea from "antd/es/input/TextArea";
import MedicineMetrics from "./MedicineMetrics";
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
import { followupOptions, mapPatientPrefix, getFollowUpDisplayText} from "../../utils/constants";
import calculateAge from "../../utils/calculateAge";
import SectionHeader from "./components/SectionHeader";
import EMRGroupDropdown from "./components/Accordion/GroupDropdown/EMRGroupDropdown";
import MedicineTableHeader from "./components/MedicineTableHeader";
import { getPrescriptionDraft, createPrescriptionDraft, updatePrescriptionDraft } from "../../services/prescriptionDraft";
import {
  getComplaints, getComplaintGroups, createComplaintGroup, deleteComplaintGroup,
  getFindingGroups, createFindingGroup, deleteFindingGroup,
  getDiagnosisGroups, createDiagnosisGroup, deleteDiagnosisGroup,
  getInvestigationGroups, createInvestigationGroup, deleteInvestigationGroup,
  getAdviceGroups, createAdviceGroup, deleteAdviceGroup,
  getMedicineGroups, createMedicineGroup, deleteMedicineGroup
} from "../../services/complaints";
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
  EMRComplaintsAccordion,
  EMRFindingsAccordion,
  EMRDiagnosisAccordion,
  EMRInvestigationAccordion,
  EMRMedicalHistoryAccordion,
  EMRCreateGroupModal
} from "./components/Accordion";
import { generateId } from "../../component/ReportReader";

const capitalizeFirstLetter = (str) => {
  if (!str) return str;
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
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

const DEFAULT_MEDICAL_HISTORY_MOST_USED = [
  "No Personal Medical History",
  "Heart Disease",
  "Asthma",
  "Diabetes",
  "Surgical History",
  "Allergies",
  "Risk Factors",
  "Travel History",
  "Other Conditions",
  "Custom Entry",
];

const _MEDICAL_HISTORY_MOST_USED = DEFAULT_MEDICAL_HISTORY_MOST_USED;

const DEFAULT_MEDICAL_HISTORY_GROUPS = [
  "Medical Problems",
  "Surgical History",
  "Family History",
  "Life style",
  "Risk factor",
  "Allergic Information",
  "Procedure",
  "Other Medical History",
  "Custom questions",
];

const MEDICAL_HISTORY_GROUPS = DEFAULT_MEDICAL_HISTORY_GROUPS;

const MEDICAL_HISTORY_CHIP_DATABASE = {
  "Family History": [
    "Hypertension", "Hypothyroidism", "Hyperthyroidism", "Diabetes", "Heart Disease",
    "Stroke", "Cancer", "Asthma", "Obesity", "Mental Illness", "Alzheimer's",
    "Epilepsy", "Kidney Disease", "Liver Disease", "Arthritis"
  ],
  "Medical Problems": [
    "Diabetes Mellitus", "Hypertension", "Hypothyroidism", "Hyperthyroidism",
    "Asthma", "COPD", "CAD", "CHF", "Atrial Fibrillation", "Stroke",
    "Chronic Kidney Disease", "Liver Cirrhosis", "Hepatitis B", "Hepatitis C",
    "HIV", "Tuberculosis", "Epilepsy", "Migraine", "Depression", "Anxiety",
    "Bipolar Disorder", "Schizophrenia", "Dementia", "Parkinson's", "Cancer",
    "Rheumatoid Arthritis", "Osteoarthritis", "Gout", "SLE", "Anemia",
    "Thalassemia", "Sickle Cell", "Bleeding Disorder", "DVT", "PE"
  ],
  "Surgical History": [
    "Appendectomy", "Cholecystectomy", "Hernia Repair", "C-section", "Hysterectomy",
    "Prostatectomy", "Cardiac Surgery", "Bypass Surgery", "Angioplasty",
    "Pacemaker", "Stent Placement", "Thyroidectomy", "Mastectomy",
    "Lumpectomy", "Colectomy", "Gastric Bypass", "Spinal Surgery",
    "Joint Replacement", "Cataract Surgery", "Tonsillectomy", "Adenoidectomy"
  ],
  "Allergic Information": [
    "Penicillin", "Sulfa", "Aspirin", "NSAIDs", "Codeine", "Morphine",
    "Latex", "Dust", "Pollen", "Pet Dander", "Mold", "Shellfish",
    "Peanuts", "Tree Nuts", "Eggs", "Milk", "Wheat", "Soy", "Sesame",
    "Contrast Dye", "Iodine", "Local Anesthetics"
  ],
  "Life style": [
    "Smoking", "Alcohol", "Tobacco", "Drug Use", "Sedentary", "Active",
    "Vegetarian", "Non-Vegetarian", "Vegan", "Exercise Regularly",
    "Occupational Hazards", "Frequent Travel", "Shift Worker"
  ],
  "Risk factor": [
    "Obesity", "Family History CAD", "Dyslipidemia", "Smoking",
    "Physical Inactivity", "Stress", "Occupational Risk", "Previous DVT",
    "Immobility", "Hormone Therapy", "Pregnancy", "Postmenopausal",
    "High Risk Occupation"
  ],
  "Procedure": [
    "Colonoscopy", "Endoscopy", "Bronchoscopy", "Colonoscopy", "Mammography",
    "Pap Smear", "Bone Density", "MRI", "CT Scan", "X-Ray", "Ultrasound",
    "Echocardiogram", "ECG", "EEG", "EMG", "Liver Biopsy", "Kidney Biopsy",
    "Blood Transfusion", "Dialysis", "Chemotherapy", "Radiation Therapy"
  ],
  "Other Medical History": [
    "Blood Transfusion", "Hospitalization", "ICU Stay", "Fracture",
    "Accident", "Trauma", "Psychiatric Admission", "Rehabilitation",
    "Physical Therapy", "Occupational Therapy", "Speech Therapy",
    "Home Health Care", "Hospice Care", "DNR", "Advance Directive"
  ]
};

const _ALL_MEDICAL_HISTORY_CHIPS = Object.entries(MEDICAL_HISTORY_CHIP_DATABASE).flatMap(
  ([category, chips]) => chips.map(chip => ({ label: chip, category }))
);

const DEFAULT_COMPLAINT_GROUP_OPTIONS = [];
const DEFAULT_FINDING_GROUP_OPTIONS = [];
const DEFAULT_DIAGNOSIS_GROUP_OPTIONS = [];
const DEFAULT_INVESTIGATION_GROUP_OPTIONS = [];
const DEFAULT_ADVICE_GROUP_OPTIONS = [];
const DEFAULT_MEDICINE_GROUP_OPTIONS = [];

let COMPLAINT_GROUP_OPTIONS = [...DEFAULT_COMPLAINT_GROUP_OPTIONS];
let FINDING_GROUP_OPTIONS = [...DEFAULT_FINDING_GROUP_OPTIONS];
let DIAGNOSIS_GROUP_OPTIONS = [...DEFAULT_DIAGNOSIS_GROUP_OPTIONS];
let INVESTIGATION_GROUP_OPTIONS = [...DEFAULT_INVESTIGATION_GROUP_OPTIONS];
let ADVICE_GROUP_OPTIONS = [...DEFAULT_ADVICE_GROUP_OPTIONS];
let MEDICINE_GROUP_OPTIONS = [...DEFAULT_MEDICINE_GROUP_OPTIONS];

const DEFAULT_CALCULATOR_CONFIGS = [
  { id: "bmi", label: "BMI", visible: true },
  { id: "bsa", label: "BSA", visible: true },
  { id: "edo", label: "EDO", visible: true }, // EDO visible by default
  { id: "waist_hip", label: "Waist-hip-ratio", visible: false },
  { id: "quicki", label: "Quicki", visible: false },
  { id: "child", label: "Child", visible: false },
  { id: "meld", label: "Meld", visible: false },
  { id: "egfr", label: "eGFR (CKD-EPI 2021)", visible: false },
];

const DEFAULT_MEDICINE_COLUMNS = [
  { id: "type", label: "Type", visible: true, sequence: 0 },
  { id: "drug", label: "Drug", visible: true, sequence: 1 },
  { id: "dosage_frequency", label: "Dosage Frequency", visible: true, sequence: 2 },
  { id: "instructions", label: "Instructions", visible: true, sequence: 3 },
  { id: "duration_type", label: "Duration Type", visible: true, sequence: 4 },
  { id: "duration", label: "Duration", visible: true, sequence: 5 },
  // Hidden by default - optional columns
  { id: "date_range", label: "Date Range", visible: false, sequence: 6 },
  { id: "unit", label: "Unit", visible: false, sequence: 7 },
  { id: "quantity", label: "Quantity", visible: false, sequence: 8 },
  { id: "internal_notes", label: "Internal Notes", visible: false, sequence: 9 },
  { id: "dose_unit_mapping", label: "Dose & Unit Mapping", visible: false, sequence: 10 },
];

const DEFAULT_VITAL_SETTING_ROWS = [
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
    visible: true,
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
    visible: false,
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
    visible: true,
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
    visible: true,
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
    visible: true,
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
    visible: true,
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
    visible: false,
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
    id: "bp_position",
    label: "BP Position",
    type: "Select",
    unit: "",
    unitOptions: [],
    mode: "BpPos",
    modeOptions: ["BpPos"],
    visible: false,
    sequence: 14,
    selectOptions: [
      { value: "sitting", label: "Sitting" },
      { value: "standing", label: "Standing" }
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
    visible: false,
    sequence: 15,
  },
  {
    id: "blood_group",
    label: "Blood Group",
    type: "Select",
    unit: "",
    unitOptions: [],
    mode: "BG",
    modeOptions: ["BG"],
    visible: false,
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
  },
  {
    id: "allergy",
    label: "Allergy",
    type: "Text",
    unit: "",
    sequence: 17,
    unitOptions: [],
    mode: "Allergy",
    modeOptions: ["Allergy"],
    visible: false,
  },
  {
    id: "medical_history",
    label: "Medical History",
    type: "Tags",
    unit: "",
    unitOptions: [],
    mode: "MedHist",
    modeOptions: ["MedHist"],
    visible: false,
    sequence: 18,
  },
];

function PrescriptionModel() {
  const [addNewDrugForm] = Form.useForm();
  const [medicineTemplateForm] = Form.useForm();
  const [vitalsForm] = Form.useForm();
  const investigationsStateRef = useRef([]);
  const medicineTypeOptions = ["TAB", "LIQ", "INJ", "OIN", "CAP", "SYR", "DROP", "POWDER", "CREAM", "GEL"];
  const [selectedSymptoms, setSelectedSymptoms] = useState([]);
  const navigate = useNavigate();
  const location = useLocation();
  const dataValue = useData();
  const [refreshMedicineCounter, setRefreshMedicineCounter] = useState(1);
  const {
    selectedBranchDetails,
    selectedDoctorDetails,
    selectedDoctor,
    settings,
  } = dataValue?.dataState;
  const [paymentModal, setPaymentModal] = useState(false);
  const [noData, setNoData] = useState(false);
  const [patient, setPatient] = useState(null);
  const [activeSection, setActiveSection] = useState('clinic-notes');
  const [openSubSections, setOpenSubSections] = useState(new Set());
  const [_sidebarOpen, setSidebarOpen] = useState(false);
  const [patientModal, setPatientModal] = useState(false);
  const [search, setSearch] = useState();
  const [patientList, setPatientList] = useState([]);
  const [patientLoading, setPatientLoading] = useState();
  const [submitLoading, setSubmitLoading] = useState(false);
  const [previewModal, setPreviewModal] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [historyModal, setHistoryModal] = useState(false);
  const [history, setHistory] = useState([]);
  const [pastMedsModal, setPastMedsModal] = useState(false);
  const [pastMedsHistory, setPastMedsHistory] = useState([]);
  const [pastMedsLoading, setPastMedsLoading] = useState(false);
  const [templateDrawer, setTemplateDrawer] = useState(false);
  const [referredDoctor, setReferredDoctor] = useState();
  const [medicinalNote, setMedicinalNote] = useState({
    note: "",
    show: false,
  });
  const [selectedMedicineGroup, setSelectedMedicineGroup] = useState([]);
  const [emrSettings, setEmrSettings] = useState({});
  const [emrSettingsLoading, setEmrSettingsLoading] = useState(true);

  const [_medicalHistoryConfig, setMedicalHistoryConfig] = useState(null);
  const [medicalHistoryConfigLoading, setMedicalHistoryConfigLoading] = useState(false);
  const [vitalSettingsConfig, setVitalSettingsConfig] = useState(null);
  const [vitalSettingsConfigLoading, setVitalSettingsConfigLoading] = useState(false);
  const [vitalsLoading, setVitalsLoading] = useState(false);
  const [vitalsError, setVitalsError] = useState(null);
  const isSavingVitalsRef = useRef(false); // Guard to prevent duplicate API calls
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
  const summaryRef = useRef(null);
  const diagnosisRef = useRef(null);
  const findingsRef = useRef(null);
  const observationsSubRef = useRef(null);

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

  const [findingsSearchField, setFindingsSearchField] = useState("");
  const [_findingsSearchOptions, setFindingsSearchOptions] = useState([]);
  const [_findingsSearchLoading, setFindingsSearchLoading] = useState(false);
  const [medicalHistorySearch, setMedicalHistorySearch] = useState("");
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

  const [observationField, setObservationField] = useState("");
  const [observations, setObservations] = useState([]);
  const [observationFile, _setObservationFile] = useState([]);
  const [observationTagList, _setObservationTagList] = useState([]);

  const [diagnosticSearchField, setDiagnosticSearchField] = useState("");
  const [diagnosticSearchOptions, setDiagnosticSearchOptions] = useState([]);
  const [_diagnosticSearchLoading, setDiagnosticSearchLoading] = useState(false);
  const [diagnosticSearchTimeout, setDiagnosticSearchTimeout] = useState(null);
  const [_savingDiagnostic, setSavingDiagnostic] = useState(false);

  const [adviceSearchField, setAdviceSearchField] = useState("");
  const [_adviceSearchOptions, setAdviceSearchOptions] = useState([]);
  const [_adviceSearchLoading, setAdviceSearchLoading] = useState(false);
  const [recentAdvice, setRecentAdvice] = useState([]);
  const [customAdviceOptions, setCustomAdviceOptions] = useState([]);

  const [instructionSearchField, setInstructionSearchField] = useState("");
  const [instructionSearchOptions, setInstructionSearchOptions] = useState([]);
  const [instructionSearchLoading, setInstructionSearchLoading] = useState(false);
  const [recentInstructions, setRecentInstructions] = useState([]);

  const [adviceSearchTimeout, setAdviceSearchTimeout] = useState(null);
  const [instructionSearchTimeout, setInstructionSearchTimeout] = useState(null);

  const [medicineSearchResults, setMedicineSearchResults] = useState([]);
  const [medicineSearchLoading, setMedicineSearchLoading] = useState(false);

  const [compositionSearchField, setCompositionSearchField] = useState("");
  const [compositionSearchResults, setCompositionSearchResults] = useState([]);
  const [compositionSearchLoading, setCompositionSearchLoading] = useState(false);

  const [clinicTimings, setClinicTimings] = useState([]);
  const [, setLoadingTimings] = useState(false);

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
      'summary': summaryRef,
      'diagnosis': diagnosisRef,
      'findings': findingsRef,
      'observations-sub': observationsSubRef,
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

  const fetchClinicTimings = useCallback(async () => {
    const branchId = localStorage.getItem('selectedBranch') || dataValue?.dataState?.selectedBranch;

    if (!branchId) {
      console.error('Branch ID not found');
      return;
    }

    setLoadingTimings(true);
    try {
      const response = await axios.get(`/apiV1/timings/?branch=${branchId}`);

      if (response.data && response.data.length > 0) {
        const timings = response.data[0].timing_json || [];
      setClinicTimings(timings);
    }

    } catch (error) {
      console.error('Error fetching clinic timings:', error);
    } finally {
      setLoadingTimings(false);
    }
  }, [dataValue?.dataState?.selectedBranch]);

  useEffect(() => {
    fetchClinicTimings();
  }, [fetchClinicTimings]);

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
        symptoms: { show: true, mode: 'physician' },
        observations: { show: true },
        diagnosis: { show: true },
        summary: { show: true },
        medicines: { show: true },
        advice: { show: true },
        diagnostics: { show: true },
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
      const response = await axios.get(`/apiV1/medical-history-config/${selectedDoctor}/`);
      setMedicalHistoryConfig(response.data);

      if (response.data?.most_used) {
        setSelectedMedicalHistoryMostUsed(response.data.most_used);
        setSavedMedicalHistoryMostUsed(response.data.most_used);
        prevMedicalHistoryMostUsedRef.current = [...response.data.most_used];
      }
      if (response.data?.groups) {
        setSelectedMedicalHistoryGroups(response.data.groups);
        prevMedicalHistoryGroupsRef.current = [...response.data.groups];
      }

      return response.data;
    } catch (error) {
      setMedicalHistoryConfig(null);
      return null;
    } finally {
      setMedicalHistoryConfigLoading(false);
    }
  }, [selectedDoctor]);

  const fetchVitalSettingsConfig = useCallback(async () => {
    if (!selectedDoctor) return;
    setVitalSettingsConfigLoading(true);
    try {
      const response = await axios.get(`/apiV1/vital-settings-config/${selectedDoctor}/`);
      setVitalSettingsConfig(response.data?.vital_rows || null);
      return response.data;
    } catch (error) {
      console.warn("Vital settings config not found, using defaults:", error);
      setVitalSettingsConfig(null);
      return null;
    } finally {
      setVitalSettingsConfigLoading(false);
    }
  }, [selectedDoctor]);

  const fetchMedicalHistoryCatalog = useCallback(async () => {
    if (!selectedDoctor) return;
    setCatalogLoading(true);
    setCatalogError(null);
    try {

      const response = await axios.get(`/apiV1/medical-history-catalog/${selectedDoctor}/`);
      const data = response.data;
      
      setMedicalHistoryCatalog(data);
      

      const categoryKeyMap = {
        'Medical Problems': 'medicalProblems',
        'Surgical History': 'surgicalHistory',
        'Family History': 'familyHistory',
        'Life style': 'lifestyle',
        'Risk factor': 'riskFactor',
        'Allergic Information': 'allergies',
        'Procedure': 'procedure',
        'Other Medical History': 'other',
        'Custom questions': 'custom'
      };

      const transformedCategories = data?.categories?.map(cat => {
        const backendName = cat?.name || cat?.label;
        const mappedKey = categoryKeyMap[backendName] || cat?.id || backendName?.toLowerCase()?.replace(/\s+/g, '_');
        const chips = cat?.default_chips || cat?.chips || cat?.items || [];

        return {
          key: mappedKey,
          label: cat?.label || cat?.name,
          type: cat?.type || 'chip_selection',
          options: chips.map(chip => ({
            value: chip?.id || chip?.value,
            label: chip?.label || chip?.name
          }))
        };
      }) || [];
      
      setCategories(transformedCategories);
      

      const allChipsList = data?.categories?.flatMap(cat =>
        (cat?.default_chips || []).map(chip => ({
          ...chip,
          category_id: cat?.id,
          category_name: cat?.name,
          category_label: cat?.label
        }))
      ) || [];
      setAllChips(allChipsList);
      

      if (data?.most_used && Array.isArray(data.most_used)) {
        setSelectedMedicalHistoryMostUsed(data.most_used);
        setSavedMedicalHistoryMostUsed(data.most_used);
        prevMedicalHistoryMostUsedRef.current = [...data.most_used];
      }
      

      if (data?.groups && Array.isArray(data.groups)) {
        const groupIds = data.groups.map(g => g?.category_id || g);
        setSelectedMedicalHistoryGroups(groupIds);
        prevMedicalHistoryGroupsRef.current = [...groupIds];
      }
      
      return data;
    } catch (error) {
      console.warn("Medical history catalog not found, using defaults:", error);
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
      const response = await axios.post('/apiV1/medical-history/search/', {
        query: query,
        doctor_id: selectedDoctor,
        limit_per_category: 15
      });

      setGlobalSearchResults(response.data || {});
      return response.data;
    } catch (error) {
      console.error("Global search error:", error);

      const queryLower = query.toLowerCase();
      const filtered = allChips.filter(chip =>
        chip?.label?.toLowerCase().includes(queryLower)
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
      const response = await axios.get(`/apiV1/calculator-config/${selectedDoctor}/`);
      if (response.data?.calculators && Array.isArray(response.data.calculators)) {
        const mergedConfigs = DEFAULT_CALCULATOR_CONFIGS.map(defaultCalc => {
          const savedCalc = response.data.calculators.find(c => c.id === defaultCalc.id);
          // Only use backend visibility if explicitly set to false (user disabled it)
          // Otherwise respect our sensible defaults
          if (savedCalc && savedCalc.visible === false) {
            return { ...defaultCalc, visible: false };
          }
          return defaultCalc;
        });
        setCalculatorConfigs(mergedConfigs);
      }
      return response.data;
    } catch (error) {
      console.warn("Calculator config not found, using defaults:", error);
      return null;
    }
  }, [selectedDoctor]);

  const fetchFrontendConfig = useCallback(async () => {
    setFrontendConfigLoading(true);
    try {
      const response = await axios.get('/apiV1/frontend-config/');
      if (response.data) {
        setFrontendConfig(response.data);
      }
      return response.data;
    } catch (error) {
      console.warn("Frontend config not found, using defaults:", error);
      setFrontendConfig(null);
      return null;
    } finally {
      setFrontendConfigLoading(false);
    }
  }, []);

  const fetchComplaintsConfig = useCallback(async () => {
    if (!selectedDoctor) return;
    setComplaintsConfigLoading(true);
    try {

      const [complaintsData, groupsData] = await Promise.all([
        getComplaints(selectedDoctor),
        getComplaintGroups(selectedDoctor)
      ]);

      if (complaintsData && complaintsData.length > 0) {
        const complaintNames = complaintsData.map(c => c.name || c.label || c.value || c);
        setComplaintOptions(complaintNames);
      }

      if (groupsData && groupsData.length > 0) {
        setComplaintGroups(groupsData);

        const groupNames = groupsData.map(g => g.name || g.label || g.value || g);
        COMPLAINT_GROUP_OPTIONS.length = 0;
        COMPLAINT_GROUP_OPTIONS.push(...groupNames);

        const customGroups = groupsData.filter(g => g.is_custom || g.isCustom || g.complaints);
        if (customGroups.length > 0) {
          setCustomComplaintGroups(customGroups.map(g => ({
            name: g.name,
            complaints: g.complaints || []
          })));
        }
      }

      setComplaintsConfig({
        complaints: complaintsData,
        groups: groupsData
      });

      return { complaints: complaintsData, groups: groupsData };
    } catch (error) {
      console.warn("Complaints config not found, using defaults:", error);
      setComplaintsConfig(null);

      COMPLAINT_GROUP_OPTIONS.length = 0;
      return null;
    } finally {
      setComplaintsConfigLoading(false);
    }
  }, [selectedDoctor]);

  // Fetch groups for other sections (backend may not support these yet)
  const fetchFindingGroups = useCallback(async () => {
    if (!selectedDoctor) return;
    try {
      const groups = await getFindingGroups(selectedDoctor);
      if (groups && groups.length > 0) {
        setFindingGroups(groups);
        const groupNames = groups.map(g => g.name || g.label || g.value || g);
        FINDING_GROUP_OPTIONS.length = 0;
        FINDING_GROUP_OPTIONS.push(...groupNames);
      }
    } catch {
      setFindingGroups([]);
    }
  }, [selectedDoctor]);

  const fetchDiagnosisGroups = useCallback(async () => {
    if (!selectedDoctor) return;
    try {
      const groups = await getDiagnosisGroups(selectedDoctor);
      if (groups && groups.length > 0) {
        setDiagnosisGroups(groups);
        const groupNames = groups.map(g => g.name || g.label || g.value || g);
        DIAGNOSIS_GROUP_OPTIONS.length = 0;
        DIAGNOSIS_GROUP_OPTIONS.push(...groupNames);
      }
    } catch {
      setDiagnosisGroups([]);
    }
  }, [selectedDoctor]);

  const fetchInvestigationGroups = useCallback(async () => {
    if (!selectedDoctor) return;
    try {
      const groups = await getInvestigationGroups(selectedDoctor);
      if (groups && groups.length > 0) {
        setInvestigationGroups(groups);
        const groupNames = groups.map(g => g.name || g.label || g.value || g);
        INVESTIGATION_GROUP_OPTIONS.length = 0;
        INVESTIGATION_GROUP_OPTIONS.push(...groupNames);
      }
    } catch {
      setInvestigationGroups([]);
    }
  }, [selectedDoctor]);

  const fetchAdviceGroups = useCallback(async () => {
    if (!selectedDoctor) return;
    try {
      const groups = await getAdviceGroups(selectedDoctor);
      if (groups && groups.length > 0) {
        setAdviceGroups(groups);
        const groupNames = groups.map(g => g.name || g.label || g.value || g);
        ADVICE_GROUP_OPTIONS.length = 0;
        ADVICE_GROUP_OPTIONS.push(...groupNames);
      }
    } catch {
      setAdviceGroups([]);
    }
  }, [selectedDoctor]);

  const fetchMedicineGroups = useCallback(async () => {
    if (!selectedDoctor) return;
    try {
      const groups = await getMedicineGroups(selectedDoctor);
      if (groups && groups.length > 0) {
        setMedicineGroups(groups);
        const groupNames = groups.map(g => g.name || g.label || g.value || g);
        MEDICINE_GROUP_OPTIONS.length = 0;
        MEDICINE_GROUP_OPTIONS.push(...groupNames);
      }
    } catch {
      setMedicineGroups([]);
    }
  }, [selectedDoctor]);

  // Lazy-load section-specific data when accordion opens (load once per mount)
  const loadedOnceRef = useRef({});

  useEffect(() => {
    if (selectedDoctor) {
      loadedOnceRef.current = {};
      fetchEMRSettings();
      fetchCalculatorConfig();
      fetchFrontendConfig();
    }
  }, [selectedDoctor]);
  const isMedicalHistoryOpen = openSubSections.has('medical-history');
  useEffect(() => {
    if (isMedicalHistoryOpen && selectedDoctor && !loadedOnceRef.current['medical-history']) {
      loadedOnceRef.current['medical-history'] = true;
      fetchMedicalHistoryConfig();
      fetchMedicalHistoryCatalog();
    }
  }, [isMedicalHistoryOpen, selectedDoctor]);

  const isVitalsOpen = openSubSections.has('vital-signs');
  useEffect(() => {
    if (isVitalsOpen && selectedDoctor && !loadedOnceRef.current['vital-signs']) {
      loadedOnceRef.current['vital-signs'] = true;
      fetchVitalSettingsConfig();
    }
  }, [isVitalsOpen, selectedDoctor]);

  const isComplaintsOpen = openSubSections.has('complaints');
  useEffect(() => {
    if (isComplaintsOpen && selectedDoctor && !loadedOnceRef.current['complaints']) {
      fetchComplaintsConfig().then(() => {
        loadedOnceRef.current['complaints'] = true;
      });
    }
  }, [isComplaintsOpen, selectedDoctor]);

  const isFindingsOpen = openSubSections.has('findings');
  useEffect(() => {
    if (isFindingsOpen && selectedDoctor && !loadedOnceRef.current['findings']) {
      loadedOnceRef.current['findings'] = true;
      fetchFindingGroups();
    }
  }, [isFindingsOpen, selectedDoctor]);

  const isDiagnosisOpen = openSubSections.has('diagnosis');
  useEffect(() => {
    if (isDiagnosisOpen && selectedDoctor && !loadedOnceRef.current['diagnosis']) {
      loadedOnceRef.current['diagnosis'] = true;
      fetchDiagnosisGroups();
    }
  }, [isDiagnosisOpen, selectedDoctor]);

  const isInvestigationOpen = openSubSections.has('investigations');
  useEffect(() => {
    if (isInvestigationOpen && selectedDoctor && !loadedOnceRef.current['investigations']) {
      loadedOnceRef.current['investigations'] = true;
      fetchInvestigationGroups();
    }
  }, [isInvestigationOpen, selectedDoctor]);

  const isAdviceOpen = openSubSections.has('advice');
  useEffect(() => {
    if (isAdviceOpen && selectedDoctor && !loadedOnceRef.current['advice']) {
      loadedOnceRef.current['advice'] = true;
      fetchAdviceGroups();
    }
  }, [isAdviceOpen, selectedDoctor]);

  useEffect(() => {
    const isMedicineOpen = openSubSections.has('medicine-list');
    if (isMedicineOpen && selectedDoctor && !loadedOnceRef.current['medicine-list']) {
      loadedOnceRef.current['medicine-list'] = true;
      fetchMedicineGroups();
    }
  }, [openSubSections, selectedDoctor, fetchMedicineGroups]);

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
      summaryRef.current,
      diagnosisRef.current,
      findingsRef.current,
      observationsSubRef.current,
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

  const [templateSelected, setTemplateSelected] = useState(false);
  const [medicalHistoryInput, setMedicalHistoryInput] = useState("");
  const [_newSymptom, setNewSymptom] = useState();
  const [symptomFieldValue, setSymptomFieldValue] = useState("");
  const [_symptomLoading, setSymptomLoading] = useState(false);
  const [_symptomOptions, setSymptomOptions] = useState([]);
  const [symptoms, setSymptoms] = useState([]);
  const [_symptomsTagList, setSymptomsTagList] = useState([]);
  const [prefilledDiagnosis, setPrefilledDiagnosis] = useState([]);
  const [prefilledObservations, setPrefilledObservations] = useState([]);

  const [symptomFile, setSymptomsFile] = useState([]);

  const [summaryField, setSummaryField] = useState("");
  const [summaries, setSummaries] = useState([]);
  const [summaryTagList, setSummaryTagList] = useState([]);
  const [summaryFile, setSummaryFile] = useState([]);

  // Ref to track if extracted_text has been processed to prevent navigation loops
  const extractedTextProcessedRef = useRef(false);

  useEffect(() => {
    const extractedText = location?.state?.extracted_text;
    if (extractedText && !extractedTextProcessedRef.current) {
      extractedTextProcessedRef.current = true;
      
      setSummaries((prev) => {
        if (!prev.includes(extractedText)) {
          message.success("Handwritten text digitized successfully!");
          return [...prev, extractedText];
        }
        return prev;
      });

      // Clear the extracted_text from state to prevent re-processing on refresh
      // Use a stable snapshot of state to avoid dependency on location.state
      const currentState = { ...location.state, extracted_text: undefined };
      navigate(location.pathname, {
        replace: true,
        state: currentState
      });
    }
  }, [location?.state?.extracted_text, navigate, location.pathname]);

  const [findingsField, _setFindingsField] = useState("");
  const [findings, setFindings] = useState([]);
  const [findingsTagList, setFindingsTagList] = useState([]);
  const [findingsFile, setFindingsFile] = useState([]);

  const [_newDiagnosis, setNewDiagnosis] = useState();
  const [diagnosisField, setDiagnosisField] = useState("");
  const [diagnosisLoading, setDiagnosisLoading] = useState(false);
  const [diagnosis, _setDiagnosis] = useState([]);
  const [diagnosisOptions, setDiagnosisOptions] = useState([]);
  const [diagnosisTagList, setDiagnosisTagList] = useState([]);
  const [diagnosisFile, setDiagnosisFile] = useState([]);
  const [selectedDiagnosis, setSelectedDiagnosis] = useState([]);

  const initialPrescription = [
    {
      id: Date.now() + 1,
      type: "TAB",
      drug_name: "levocetri zen 5mg",
      frequency: "1-1-1-1",
      unit: "5",
      durationNumber: 5,
      duration: "Days(s)",
      quantity: 1
    },
    {
      id: Date.now() + 2,
      type: "TAB",
      drug_name: "Injpasidol 50 mg",
      frequency: "1-1-1-1",
      unit: "5",
      durationNumber: 5,
      duration: "Days(s)",
      quantity: 1
    }
  ];
  const [prescription, setPrescription] = useState(initialPrescription);
  const [prescriptionIds, setPrescriptionIds] = useState([]);
  const [options, setOptions] = useState([]);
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

  const [symptomSeverityData, setSymptomSeverityData] = useState({});
  const [symptomSeverityModalData, setSymptomSeverityModalData] = useState({
    open: false,
    symptom: null,
    symptomData: {
      label: "",
    },
  });
  const [enableSymptomPopup, _setEnableSymptomPopup] = useState(true);

  const [selectedDate, setSelectedDate] = useState(dayjs());
  const [selectedFollowUp, setSelectedFollowUp] = useState(null);
  const [days, setDays] = useState(7);
  const [followupNote, setFollowupNote] = useState("");


  const [investigations, setInvestigations] = useState([{
    id: generateId(),
    parameter: '',
    result: '',
    unit: '',
    ref_range: '',
    isNewParameter: true,
    backendId: null
  }]);

  useEffect(() => {
    investigationsStateRef.current = investigations;
  }, [investigations]);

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

  const [openDrawer, setOpenDrawer] = useState(false);

  const [mostUsedSymptoms, setMostUsedSymptoms] = useState([]);
  const [_complaintsGroupsMenuOpen, setComplaintsGroupsMenuOpen] = useState(false);
  const [selectedComplaintGroups, setSelectedComplaintGroups] = useState([]);
  const [selectedFindingGroups, setSelectedFindingGroups] = useState([]);
  const [selectedDiagnosisGroups, setSelectedDiagnosisGroups] = useState([]);
  const [selectedInvestigationGroups, setSelectedInvestigationGroups] = useState([]);
  const [selectedAdviceGroups, setSelectedAdviceGroups] = useState([]);
  const [selectedDiagnosticGroups, setSelectedDiagnosticGroups] = useState([]);
  const [customComplaintGroups, setCustomComplaintGroups] = useState([]);
  const [customFindingGroups, setCustomFindingGroups] = useState([]);
  const [customDiagnosisGroups, setCustomDiagnosisGroups] = useState([]);
  const [customInvestigationGroups, setCustomInvestigationGroups] = useState([]);
  const [customAdviceGroups, setCustomAdviceGroups] = useState([]);
  const [customMedicineGroups, setCustomMedicineGroups] = useState([]);
  const [customDiagnosticGroups, setCustomDiagnosticGroups] = useState([]);

  // Backend-loaded group objects (for resolving group data when selected)
  const [findingGroups, setFindingGroups] = useState([]);
  const [diagnosisGroups, setDiagnosisGroups] = useState([]);
  const [investigationGroups, setInvestigationGroups] = useState([]);
  const [adviceGroups, setAdviceGroups] = useState([]);
  const [medicineGroups, setMedicineGroups] = useState([]);
  const [diagnosticGroups, setDiagnosticGroups] = useState([]);

  const [_complaintsConfig, setComplaintsConfig] = useState(null);
  const [_complaintsConfigLoading, setComplaintsConfigLoading] = useState(false);
  const [complaintOptions, setComplaintOptions] = useState([]);
  const [complaintGroups, setComplaintGroups] = useState([]);
  const [mostUsedLabTests, setMostUsedLabTests] = useState([]);
  const [_smartSuggestions, _setSmartSuggestions] = useState(null);

  const [medicineSerchValue, setMedicineSerchValue] = useState("");

  const [showAnatomyDrawer, setShowAnatomyDrawer] = useState(false);
  const [vitalSettingsModalOpen, setVitalSettingsModalOpen] = useState(false);
  const [vitalSettingsActiveTab, setVitalSettingsActiveTab] = useState("configure");
  const [vitalSettingRows, setVitalSettingRows] = useState(() =>
    DEFAULT_VITAL_SETTING_ROWS.map((row) => ({ ...row }))
  );

  useEffect(() => {
    if (vitalSettingsConfig && Array.isArray(vitalSettingsConfig) && vitalSettingsConfig.length > 0) {
      const mergedRows = DEFAULT_VITAL_SETTING_ROWS.map(defaultRow => {
        const savedRow = vitalSettingsConfig.find(r => r.id === defaultRow.id);
        if (savedRow) {
          return {
            ...defaultRow,
            ...savedRow,
            visible: savedRow.visible !== false // default to true unless explicitly false
          };
        }
        return defaultRow;
      });
      // Sort by sequence, fallback to default sequence if not set
      const sortedRows = mergedRows.sort((a, b) => (a.sequence ?? 0) - (b.sequence ?? 0));
      setVitalSettingRows(sortedRows);
    }
  }, [vitalSettingsConfig]);

  const [vitalSettingsDraftRows, setVitalSettingsDraftRows] = useState([]);

  const [calculatorConfigs, setCalculatorConfigs] = useState(DEFAULT_CALCULATOR_CONFIGS);

  // Medicine column settings
  const [medicineSettingsModalOpen, setMedicineSettingsModalOpen] = useState(false);
  const [medicineColumns, setMedicineColumns] = useState(() =>
    DEFAULT_MEDICINE_COLUMNS.map((col) => ({ ...col }))
  );
  const [medicineSettingsDraftColumns, setMedicineSettingsDraftColumns] = useState([]);

  // Drag state for medicine settings
  const medicineSettingsDragFromRef = useRef(null);
  const [medicineSettingsDragOver, setMedicineSettingsDragOver] = useState(null);

  // EMR Settings drawer
  const [emrSettingsDrawerOpen, setEmrSettingsDrawerOpen] = useState(false);

  const [_frontendConfig, setFrontendConfig] = useState(null);
  const [_frontendConfigLoading, setFrontendConfigLoading] = useState(false);

  const [nameModal, setNameModal] = useState(false);
  const [medicineNameModal, setMedicineNameModal] = useState(false);
  const [createGroupModal, setCreateGroupModal] = useState({ open: false, section: null });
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

  const doctorId = dataValue?.dataState?.selectedDoctor;
  const safeJsonParse = (str, fallback = null) => {
    try {
      return str ? JSON.parse(str) : fallback;
    } catch {
      return fallback;
    }
  };
  const patientId = patient?.id || safeJsonParse(sessionStorage.getItem('patientData'))?.id;
  const draftStorageKey = doctorId && patientId ? `prescription-draft-${doctorId}-${patientId}` : null;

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

  const toggleComplaintGroupSelection = useCallback((group) => {
    // Search in both custom groups and backend groups
    const groupData = customComplaintGroups.find(g => g.name === group) ||
                      complaintGroups.find(g => (g.name || g.label) === group);

    if (groupData && groupData.complaints?.length > 0) {
      // Replace mode: clear existing and set group's complaints
      setSelectedSymptoms(
        groupData.complaints.map(c => ({ symptomes: c, label: c, name: c }))
      );
      message.success(`Replaced with ${groupData.complaints.length} complaints from ${group}`);
    } else {
      message.warning(`Group "${group}" has no complaints`);
    }

    setSelectedComplaintGroups((prev) =>
      prev[0] === group ? [] : [group]
    );
    setComplaintsGroupsMenuOpen(false);
  }, [customComplaintGroups, complaintGroups]);

  const toggleInvestigationGroupSelection = useCallback((group) => {
    const groupData = investigationGroups.find(g => (g.name || g.label || g.value) === group) ||
                      customInvestigationGroups.find(g => g.name === group);
    if (groupData && groupData.investigations?.length > 0) {
      const items = groupData.investigations.map(i => typeof i === 'string' ? i : (i?.investigation || i?.label || i?.name || ''));
      setInvestigations(items);
      message.success(`Replaced with ${items.length} investigations from ${group}`);
    } else {
      message.warning(`Group "${group}" has no investigations`);
    }
    setSelectedInvestigationGroups((prev) =>
      prev[0] === group ? [] : [group]
    );
  }, [investigationGroups, customInvestigationGroups]);

  const toggleAdviceGroupSelection = useCallback((group) => {
    const groupData = adviceGroups.find(g => (g.name || g.label || g.value) === group) ||
                      customAdviceGroups.find(g => g.name === group);
    if (groupData && groupData.advice?.length > 0) {
      const items = groupData.advice.map(a => typeof a === 'string' ? a : (a?.advice || a?.label || a?.name || ''));
      setAdvice(items);
      message.success(`Replaced with ${items.length} advice items from ${group}`);
    } else {
      message.warning(`Group "${group}" has no advice items`);
    }
    setSelectedAdviceGroups((prev) =>
      prev[0] === group ? [] : [group]
    );
  }, [adviceGroups, customAdviceGroups]);

  const toggleMedicineGroupSelection = useCallback((group) => {
    const groupData = medicineGroups.find(g => (g.name || g.label || g.value) === group) ||
                      customMedicineGroups.find(g => g.name === group);
    if (groupData && groupData.medicines?.length > 0) {
      const items = groupData.medicines.map(m => {
        const drugName = typeof m === 'string' ? m : (m?.drug_name || m?.name || m?.label || '');
        return {
          id: `temp-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          drug_name: drugName,
          type: "TAB",
          frequency: "",
          Intake: "",
          durationNumber: "",
          duration: "Days",
          unit: "",
          quantity: 1,
        };
      });
      setPrescription(prev => [...(prev || []), ...items]);
      message.success(`Added ${items.length} medicines from ${group}`);
    } else {
      message.warning(`Group "${group}" has no medicines`);
    }
    setSelectedMedicineGroup((prev) =>
      prev[0] === group ? [] : [group]
    );
  }, [medicineGroups, customMedicineGroups]);

  const toggleDiagnosticGroupSelection = useCallback((group) => {
    const groupData = diagnosticGroups.find(g => (g.name || g.label || g.value) === group) ||
                      customDiagnosticGroups?.find(g => g.name === group);
    if (groupData && groupData.tests?.length > 0) {
      const items = groupData.tests.map(t => {
        const testName = typeof t === 'string' ? t : (t?.name || t?.label || '');
        return {
          id: `temp-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          name: testName,
        };
      });
      
      setLabTest(prev => {
        const existingNames = new Set(prev.map(p => (p?.name || '').toLowerCase()));
        const newTests = items.filter(i => !existingNames.has((i.name || '').toLowerCase()));
        
        if (newTests.length > 0) {
          message.success(`Added ${newTests.length} tests from ${group}`);
        } else {
          message.info(`All tests from ${group} are already added`);
        }
        
        return [...prev, ...newTests];
      });
    } else {
      message.warning(`Group "${group}" has no diagnostic tests`);
    }

    setSelectedDiagnosticGroups((prev) =>
      prev[0] === group ? [] : [group]
    );
  }, [diagnosticGroups, customDiagnosticGroups]);

  const toggleFindingGroupSelection = useCallback((group) => {
    const groupData = findingGroups.find(g => (g.name || g.label || g.value) === group) ||
                      customFindingGroups.find(g => g.name === group);
    if (groupData && groupData.findings?.length > 0) {
      const items = groupData.findings.map(f => typeof f === 'string' ? f : (f?.finding || f?.label || f?.name || ''));
      setFindings(items);
      message.success(`Replaced with ${items.length} findings from ${group}`);
    } else {
      message.warning(`Group "${group}" has no findings`);
    }
    setSelectedFindingGroups((prev) => prev[0] === group ? [] : [group]);
  }, [findingGroups, customFindingGroups]);

  const toggleDiagnosisGroupSelection = useCallback((group) => {
    const groupData = diagnosisGroups.find(g => (g.name || g.label || g.value) === group) ||
                      customDiagnosisGroups.find(g => g.name === group);
    if (groupData && groupData.diagnosis?.length > 0) {
      const items = groupData.diagnosis.map(d => typeof d === 'string' ? d : (d?.diagnosis || d?.label || d?.name || ''));
      _setDiagnosis(items);
      message.success(`Replaced with ${items.length} diagnosis from ${group}`);
    } else {
      message.warning(`Group "${group}" has no diagnosis`);
    }
    setSelectedDiagnosisGroups((prev) => prev[0] === group ? [] : [group]);
  }, [diagnosisGroups, customDiagnosisGroups]);

  const openVitalSettingsModal = useCallback(() => {
    setVitalSettingsDraftRows(vitalSettingRows.map((row) => ({ ...row })));
    setVitalSettingsActiveTab("vitals");
    setVitalSettingsModalOpen(true);
  }, [vitalSettingRows]);

  const closeVitalSettingsModal = useCallback(() => {
    setVitalSettingsModalOpen(false);
  }, []);

  // ── Medicine Settings Modal Handlers ─────────────────────────────
  const openMedicineSettingsModal = useCallback(() => {
    setMedicineSettingsDraftColumns(medicineColumns.map((col) => ({ ...col })));
    setMedicineSettingsModalOpen(true);
  }, [medicineColumns]);

  const closeMedicineSettingsModal = useCallback(() => {
    setMedicineSettingsModalOpen(false);
  }, []);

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
    // Add sequence based on current array order after drag-and-drop reordering
    const colsWithSequence = (medicineSettingsDraftColumns.length ? medicineSettingsDraftColumns : medicineColumns)
      .map((col, index) => ({ ...col, sequence: index }));
    
    if (medicineSettingsDraftColumns.length) {
      setMedicineColumns(colsWithSequence);
    }

    try {
      await axios.post(`/apiV1/medicine-column-config/${selectedDoctor}/`, {
        columns: colsWithSequence
      });
      message.success("Medicine column settings saved successfully");
    } catch (error) {
      console.warn("Failed to save medicine column settings:", error);
      message.error("Failed to save medicine column settings");
    }

    setMedicineSettingsModalOpen(false);
  }, [medicineSettingsDraftColumns, medicineColumns, selectedDoctor]);

  // ── EMR Settings Drawer Handlers ─────────────────────────────────
  const openEmrSettingsDrawer = useCallback(() => {
    setEmrSettingsDrawerOpen(true);
  }, []);

  const closeEmrSettingsDrawer = useCallback(() => {
    setEmrSettingsDrawerOpen(false);
  }, []);

  const openCreateGroupModal = useCallback((section) => {
    setCreateGroupModal({ open: true, section });
  }, []);

  const closeCreateGroupModal = useCallback(() => {
    setCreateGroupModal({ open: false, section: null });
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
      const checkBackend = (options) => options.some(o => (o.value || o.label || o).toLowerCase() === normalized);

      if (section === "Complaints") {
        return checkGroups(customComplaintGroups) || checkBackend(COMPLAINT_GROUP_OPTIONS);
      } else if (section === "Findings") {
        return checkGroups(customFindingGroups) || checkBackend(FINDING_GROUP_OPTIONS);
      } else if (section === "Diagnosis") {
        return checkGroups(customDiagnosisGroups) || checkBackend(DIAGNOSIS_GROUP_OPTIONS);
      } else if (section === "Investigation") {
        return checkGroups(customInvestigationGroups) || checkBackend(INVESTIGATION_GROUP_OPTIONS);
      } else if (section === "Advice") {
        return checkGroups(customAdviceGroups) || checkBackend(ADVICE_GROUP_OPTIONS);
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

    if (section === "Complaints") {
      targetGroups = customComplaintGroups;
      setTargetGroups = setCustomComplaintGroups;
      currentItems = selectedSymptoms;
    } else if (section === "Findings") {
      targetGroups = customFindingGroups;
      setTargetGroups = setCustomFindingGroups;
      currentItems = findings;
    } else if (section === "Diagnosis") {
      targetGroups = customDiagnosisGroups;
      setTargetGroups = setCustomDiagnosisGroups;
      currentItems = diagnosis;
    } else if (section === "Investigation") {
      targetGroups = customInvestigationGroups;
      setTargetGroups = setCustomInvestigationGroups;
      currentItems = investigations;
    } else if (section === "Advice") {
      targetGroups = customAdviceGroups;
      setTargetGroups = setCustomAdviceGroups;
      currentItems = advice;
    } else if (section === "Medicines") {
      targetGroups = customMedicineGroups;
      setTargetGroups = setCustomMedicineGroups;
      currentItems = prescription;
    } else if (section === "Diagnostic Tests") {
      targetGroups = customDiagnosticGroups;
      setTargetGroups = setCustomDiagnosticGroups;
      currentItems = labTest;
    }
    
    // Validation: empty group (no items selected)
    if (!currentItems || currentItems.length === 0) {
      message.warning(`No ${section.toLowerCase()} selected. Please select items before creating a group.`);
      return;
    }
    

    const newGroup = { name: trimmedName };

    if (section === "Complaints") {
      newGroup.complaints = selectedSymptoms.map(s => typeof s === 'string' ? s : (s?.symptomes || s?.label || s?.name || ''));
    } else if (section === "Findings") {
      newGroup.findings = findings.map(f => typeof f === 'string' ? f : (f?.finding || f?.label || f?.name || ''));
    } else if (section === "Diagnosis") {
      newGroup.diagnosis = diagnosis.map(d => typeof d === 'string' ? d : (d?.diagnosis || d?.label || d?.name || ''));
    } else if (section === "Investigation") {
      newGroup.investigations = investigations.map(i => typeof i === 'string' ? i : (i?.investigation || i?.label || i?.name || ''));
    } else if (section === "Advice") {
      newGroup.advice = advice.map(a => typeof a === 'string' ? a : (a?.advice || a?.label || a?.name || ''));
    } else if (section === "Medicines") {
      newGroup.medicines = prescription.map(m => typeof m === 'string' ? m : (m?.drug_name || m?.name || m?.label || m?.value || ''));
    } else if (section === "Diagnostic Tests") {
      newGroup.tests = labTest.map(t => typeof t === 'string' ? t : (t?.name || t?.label || t?.value || ''));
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
        } else if (section === "Medicines") {
          return createMedicineGroup(selectedDoctor, newGroup);
        } else if (section === "Diagnostic Tests") {
          return Promise.resolve();
        }
        return Promise.resolve();
      };

      saveToBackend()
        .then(() => {
          message.success(`${trimmedName} group created and saved to server`);
        })
        .catch((err) => {
          console.error(`Failed to save ${section.toLowerCase()} group to server:`, err);
          message.warning(`${trimmedName} group created locally but failed to save to server`);
        });
    } else {
      const itemsCount = newGroup.complaints?.length || newGroup.findings?.length || newGroup.diagnosis?.length || newGroup.investigations?.length || newGroup.advice?.length || newGroup.medicines?.length || newGroup.tests?.length || 0;
      message.success(`${trimmedName} group created with ${itemsCount} items`);
    }

    setTargetGroups((prev) => [...prev, newGroup]);
    closeCreateGroupModal();
  }, [createGroupModal.section, closeCreateGroupModal, selectedSymptoms, findings, diagnosis, investigations, advice, prescription, labTest, customComplaintGroups, customFindingGroups, customDiagnosisGroups, customInvestigationGroups, customAdviceGroups, customMedicineGroups, customDiagnosticGroups, diagnosticGroups, selectedDoctor]);

  const _deleteCustomGroup = useCallback((groupName, section) => {
    const confirmDelete = window.confirm(`Delete "${groupName}" group?`);
    if (!confirmDelete) return;

    const deleteFromBackend = (groupToDelete, deleteFn) => {
      if (groupToDelete?.id && selectedDoctor) {
        deleteFn(selectedDoctor, groupToDelete.id)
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
      const groupToDelete = complaintGroups.find(g => (g.name || g.label || g.value) === groupName);
      deleteFromBackend(groupToDelete, deleteComplaintGroup);
      setCustomComplaintGroups(prev => prev.filter(g => g.name !== groupName));
      setSelectedComplaintGroups(prev => prev.filter(g => g !== groupName));
    } else if (section === "Findings") {
      const groupToDelete = findingGroups.find(g => (g.name || g.label || g.value) === groupName) ||
                            customFindingGroups.find(g => g.name === groupName);
      deleteFromBackend(groupToDelete, deleteFindingGroup);
      setCustomFindingGroups(prev => prev.filter(g => g.name !== groupName));
      setSelectedFindingGroups(prev => prev.filter(g => g !== groupName));
    } else if (section === "Diagnosis") {
      const groupToDelete = diagnosisGroups.find(g => (g.name || g.label || g.value) === groupName) ||
                            customDiagnosisGroups.find(g => g.name === groupName);
      deleteFromBackend(groupToDelete, deleteDiagnosisGroup);
      setCustomDiagnosisGroups(prev => prev.filter(g => g.name !== groupName));
      setSelectedDiagnosisGroups(prev => prev.filter(g => g !== groupName));
    } else if (section === "Investigation") {
      const groupToDelete = investigationGroups.find(g => (g.name || g.label || g.value) === groupName) ||
                            customInvestigationGroups.find(g => g.name === groupName);
      deleteFromBackend(groupToDelete, deleteInvestigationGroup);
      setCustomInvestigationGroups(prev => prev.filter(g => g.name !== groupName));
      setSelectedInvestigationGroups(prev => prev.filter(g => g !== groupName));
    } else if (section === "Advice") {
      const groupToDelete = adviceGroups.find(g => (g.name || g.label || g.value) === groupName) ||
                            customAdviceGroups.find(g => g.name === groupName);
      deleteFromBackend(groupToDelete, deleteAdviceGroup);
      setCustomAdviceGroups(prev => prev.filter(g => g.name !== groupName));
      setSelectedAdviceGroups(prev => prev.filter(g => g !== groupName));
    } else if (section === "Medicines") {
      const groupToDelete = medicineGroups.find(g => (g.name || g.label || g.value) === groupName) ||
                            customMedicineGroups.find(g => g.name === groupName);
      deleteFromBackend(groupToDelete, deleteMedicineGroup);
      setCustomMedicineGroups(prev => prev.filter(g => g.name !== groupName));
      setSelectedMedicineGroup(prev => prev.filter(g => g !== groupName));
    }
    message.success(`"${groupName}" group deleted`);
  }, [complaintGroups, findingGroups, diagnosisGroups, investigationGroups, adviceGroups, customFindingGroups, customDiagnosisGroups, customInvestigationGroups, customAdviceGroups, selectedDoctor]);

  const updateVitalDraftRow = useCallback((rowId, patch) => {
    setVitalSettingsDraftRows((prev) =>
      prev.map((row) => (row.id === rowId ? { ...row, ...patch } : row))
    );
  }, []);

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
      const reordered = [...prev];
      const [moved] = reordered.splice(fromIndex, 1);
      reordered.splice(toIndex, 0, moved);
      return reordered;
    });
    vitalDragFromRef.current = null;
    setVitalDragOver(null);
  }, []);

  const addNewVitalSettingRow = useCallback(() => {
    setVitalSettingsDraftRows((prev) => [
      ...prev,
      {
        id: `custom-${Date.now()}`,
        label: `New vital ${prev.length + 1}`,
        type: "Number",
        unit: "Unit",
        unitOptions: ["Unit"],
        mode: "Manual",
        modeOptions: ["Manual", "Auto"],
        visible: true,
      },
    ]);
  }, []);

  const saveVitalSettingsDraft = useCallback(async () => {
    // Add sequence based on current array order after drag-and-drop reordering
    const rowsWithSequence = (vitalSettingsDraftRows.length ? vitalSettingsDraftRows : vitalSettingRows)
      .map((row, index) => ({ ...row, sequence: index }));
    
    if (vitalSettingsDraftRows.length) {
      setVitalSettingRows(rowsWithSequence);
    }

    try {
      await axios.post(`/apiV1/vital-settings-config/${selectedDoctor}/`, {
        vital_rows: rowsWithSequence
      });
      

      try {
        await axios.post(`/apiV1/calculator-config/${selectedDoctor}/`, {
          calculators: calculatorConfigs
        });
      } catch (calcError) {
        console.warn("Failed to save calculator configs:", calcError);

      }
      
      message.success("Vital settings saved successfully");
    } catch (error) {
      console.warn("Failed to save vital settings:", error);
      message.error("Failed to save vital settings");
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
        const cookieToken = document.cookie.replace(
          /(?:(?:^|.*;\s*)token\s*=\s*([^;]*).*$)|^.*$/,
          '$1'
        );
        const authToken = cookieToken || localStorage.getItem('authToken');
        if (!authToken) return;

        const payload = {
          appointment_id: patient?.appointment_id,
          top_n: 6,
          current_state: {
            symptoms:     (selectedSymptoms  || []).map(s => s?.symptomes || s?.label || s?.name || '').filter(Boolean),
            observation:  (findings         || []),
            diagnosis:    (selectedDiagnosis || []).map(d => d?.symptomes || d?.label || d?.name || '').filter(Boolean),
            medicines:    (prescription      || []).map(m => m?.drug_name || m?.product_name || '').filter(Boolean),
            lab_test:     (labTest           || []).map(l => l?.name || '').filter(Boolean),
            advice:       (advice            || []),
            instructions: (instruction       || []),
          },
        };

        const response = await axios.post(
          '/apiV1/appointments/emr-smart-suggestions/',
          payload,
          { headers: { Authorization: `JWT ${authToken}` } }
        );

        if (response?.data) {
          _setSmartSuggestions(response.data);

          if (Array.isArray(response.data.suggested_symptoms) && response.data.suggested_symptoms.length > 0) {
            const newSymptomChips = response.data.suggested_symptoms.map((name, idx) => ({
              value: name,
              label: name,
              data: { id: `smart-sym-${idx}`, symptomes: name, _isSmart: true },
            }));
            setMostUsedSymptoms(newSymptomChips);
          }

          if (Array.isArray(response.data.suggested_lab_test) && response.data.suggested_lab_test.length > 0) {
            const newLabChips = response.data.suggested_lab_test.map((name, idx) => ({
              value: name,
              label: name,
              data: { id: `smart-lab-${idx}`, name, _isSmart: true },
            }));
            setMostUsedLabTests(newLabChips);
          }

          if (Array.isArray(response.data.suggested_advice) && response.data.suggested_advice.length > 0) {
            const newAdviceChips = response.data.suggested_advice.map((text, idx) => ({
              id: `smart-adv-${idx}`,
              advice: text,
            }));
            setRecentAdvice(newAdviceChips);
          }

          if (Array.isArray(response.data.suggested_instructions) && response.data.suggested_instructions.length > 0) {
            const newInstrChips = response.data.suggested_instructions.map((text, idx) => ({
              id: `smart-instr-${idx}`,
              instruction: text,
            }));
            setRecentInstructions(newInstrChips);
          }

          if (Array.isArray(response.data.suggested_observation) && response.data.suggested_observation.length > 0) {
            const newObsOptions = response.data.suggested_observation.map((name, idx) => ({
              value: name,
              data: { id: `smart-obs-${idx}`, symptomes: name, _isSmart: true },
            }));
            setPrefilledObservations(prev => {
              const nonSmart = (prev || []).filter(o => !o?.data?._isSmart);
              return [...newObsOptions, ...nonSmart];
            });
          }

          if (Array.isArray(response.data.suggested_diagnosis) && response.data.suggested_diagnosis.length > 0) {
            const newDiagOptions = response.data.suggested_diagnosis.map((name, idx) => ({
              value: name,
              data: { id: `smart-diag-${idx}`, symptomes: name, _isSmart: true },
            }));
            setPrefilledDiagnosis(prev => {
              const nonSmart = (prev || []).filter(d => !d?.data?._isSmart);
              return [...newDiagOptions, ...nonSmart];
            });
          }

          if (Array.isArray(response.data.suggested_medicines) && response.data.suggested_medicines.length > 0) {
            const newMedicineChips = response.data.suggested_medicines.map((name, idx) => ({
              value: name,
              label: name,
              data: {
                id: `smart-med-${idx}`,
                product_name: name,
                drug_name: name,
                _isSmart: true
              },
            }));
            setPreLoadedPresMedicineList(newMedicineChips);
          }
        }
      } catch (err) {
        console.warn('[SmartSuggestions] Failed to fetch:', err?.response?.status, err?.message);
      }
    }, 400);
  }, [
    patient?.appointment_id,
    selectedSymptoms,
    findings,
    selectedDiagnosis,
    prescription,
    labTest,
    advice,
    instruction,
  ]);

  useEffect(() => {
    if (!patient?.appointment_id) return;
    fetchSmartSuggestions();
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
  ]);

 const buildDraftPayload = useCallback(() => {
    try {
      const medicineIdsFromState = Array.isArray(prescriptionIds) && prescriptionIds.length
        ? prescriptionIds.filter(Boolean)
        : (Array.isArray(prescription) ? prescription.map(m => m?.id).filter(Boolean) : []);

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
        medicine_json: (Array.isArray(prescription)
          ? prescription.map(m => ({
              name: m?.drug_name || m?.product_name || '',
              composition_name: m?.composition_name || '',
              duration: `${m?.durationNumber ?? ''} ${m?.duration ?? ''}`.trim()
            }))
          : []),
        medicine_details: (Array.isArray(prescription) ? prescription : []),
        medicine_data: (Array.isArray(prescription) ? prescription : []),
        medical_note: medicinalNote?.note || '',
        symptoms: (selectedSymptoms || []).map(e => e?.id).filter(id => id != null && id !== ''),
        symptom_ids: (selectedSymptoms || []).map(e => e?.id).filter(id => id != null && id !== ''),
        symptom_file: (symptomFile || []),
symptom_with_severity: (selectedSymptoms || []).map(each => {
  const id = each?.id;
  const severityData = id != null ? symptomSeverityData?.[id] : undefined;
  const name = each?.symptomes || each?.label || each?.name || '';

  if (!severityData || Object.keys(severityData).length === 0) return name;

  const hasValidSeverityData =
    (severityData?.facing_since && severityData.facing_since.trim() !== '') ||
    (severityData?.severity && severityData.severity.trim() !== '') ||
    (severityData?.note && severityData.note.trim() !== '');

  if (!hasValidSeverityData) return name;

  const parts = [];
  if (severityData?.facing_since && severityData.facing_since.trim() !== '') {
    parts.push(`Suffering since ${severityData.facing_since} days`);
  }
  if (severityData?.severity && severityData.severity.trim() !== '') {
    parts.push(severityData.severity);
  }
  if (severityData?.note && severityData.note.trim() !== '') {
    parts.push(`Note: ${severityData.note}`);
  }

  return parts.length > 0 ? `${name} (${parts.join(', ')})` : name;
}),

        symptoms_json: (selectedSymptoms || [])
          .map(each => {
            const id = each?.id;
            if (!id) return null;
            const sev = symptomSeverityData?.[id] || {};
            return {
              id,
              note: sev?.note || '',
              severity: sev?.severity || '',
              facing_since: sev?.facing_since || ''
            };
          })
          .filter(Boolean),
        symptom_severity_data: symptomSeverityData || {},
        diagnosis: (selectedDiagnosis || []).map(e => e?.id).filter(Boolean),
        diagnosis_ids: (selectedDiagnosis || []).map(e => e?.id).filter(Boolean),
        diagnosis_names: (selectedDiagnosis || []).map(e => e?.symptomes || e?.value || e?.name || e?.label || '').filter(Boolean),
        symptoms_data: (selectedSymptoms || []).map(each => ({
          id: each?.id,
          symptoms: each?.symptomes || each?.label || each?.name || ''
        })).filter(s => s.id != null && s.id !== '' && s.symptoms),
        diagnosis_data: (selectedDiagnosis || []).map(each => ({
          id: each?.id,
          symptoms: each?.symptomes || each?.label || each?.name || ''
        })).filter(s => s.id),
      observation: [],
      observation_str: [findings || []],

      findings: findings || [],
      findings_data: findings || [],
      observations: observations || [],
      observations_data: observations || [[]],
        summary: (summaries || []).join(" "),
        lab_test: (labTest || []).map(e => e?.id).filter(Boolean),
        lab_test_data: (labTest || []),
        diagnostics: (labTest || []).map(e => e?.id).filter(Boolean),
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
        vital_sign: {
        ...vitalSign,
        weight_unit: vitalSign.weight_unit || "kg"
        },
      };
      return payload;
    } catch (e) {
      console.warn('Failed to build draft payload', e);
      return null;
    }
  }, [doctorId, patientId, patient, prescriptionIds, medicinalNote, prescription, selectedSymptoms, selectedDiagnosis, findings, observations, summaries, labTest, advice, instruction, days, selectedDate, followupNote, symptomSeverityData, symptomFile, getFollowUpDisplayText]);

  const hydrateFromDraft = useCallback((draft) => {
    if (!draft) return;
    try {

    if (draft.vital_sign) {
      setVitalSign(prev => ({
        ...prev,
        ...draft.vital_sign,
        weight_unit: draft.vital_sign.weight_unit || "kg"
      }));
    }
      const details = (Array.isArray(draft?.medicine_json?.details) && draft.medicine_json.details.length)
        ? draft.medicine_json.details
        : (Array.isArray(draft.medicine_details) && draft.medicine_details.length)
          ? draft.medicine_details
          : (Array.isArray(draft.medicine_data) && draft.medicine_data.length)
            ? draft.medicine_data
            : null;
      if (Array.isArray(details)) {
        setPrescription(details.map(m => ({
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
          duration: m?.duration ?? m?.additional?.duration ?? "Days(s)",
          new_dosage: m?.new_dosage ?? '',
          new_route: m?.new_route ?? '',
          new_route_type: m?.new_route_type ?? '',
          new_route_sub_type: m?.new_route_sub_type ?? '',
          new_instruction: m?.new_instruction ?? '',
          route_of_administration: m?.route_of_administration ?? '',
          route_obj: m?.route_obj ?? ''
        })));
        setPrescriptionIds(details.map(m => m?.id).filter(Boolean));
        console.info(`[Draft] hydrateFromDraft -> restored ${details.length} medicine rows`);
      } else if (Array.isArray(draft.medicine)) {
        setPrescriptionIds(draft.medicine);
        console.info(`[Draft] hydrateFromDraft -> restored ${draft.medicine.length} medicine IDs (no details)`);
      }
      if (draft.medicine_json?.notes !== undefined) {
        setMedicinalNote(prev => ({ ...prev, note: draft.medicine_json?.notes || "" }));
      }

      // Restore symptoms with full data priority
      if (Array.isArray(draft.symptoms_data) && draft.symptoms_data.length) {
        // Priority 1: Full symptom data with names
        const normalizedSymptoms = draft.symptoms_data
          .map(s => ({
            id: s?.id,
            symptomes: s?.symptoms || s?.symptomes || s?.label || s?.name || ''
          }))
          .filter(s => s.id && s.symptomes);
        if (normalizedSymptoms.length) {
          setSelectedSymptoms(normalizedSymptoms);
        }
      } else if (Array.isArray(draft.symptoms) && draft.symptoms.length) {
        // Priority 2: ID-only array - lookup names from available options
        const restoredSymptoms = draft.symptoms.map(id => {
          // Try to find in complaintOptions first
          const fromOptions = complaintOptions?.find(opt => opt.id === id || opt.value === id);
          if (fromOptions) {
            return {
              id,
              symptomes: fromOptions.name || fromOptions.label || fromOptions.value || ''
            };
          }
          // Fallback: check if already in selectedSymptoms
          const existing = selectedSymptoms?.find(s => s?.id === id);
          if (existing) return existing;
          // Last resort: ID with empty name (will show in UI as ID)
          return { id, symptomes: `Symptom ${id}` };
        }).filter(s => s.id);
        if (restoredSymptoms.length) setSelectedSymptoms(restoredSymptoms);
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

      if (Array.isArray(draft.diagnosis_data) && draft.diagnosis_data.length) {
        const normalizedDx = draft.diagnosis_data
          .map(d => ({
            id: d?.id,
            symptomes: d?.symptoms || d?.symptomes || d?.label || d?.name || ''
          }))
          .filter(d => d.id);
        setSelectedDiagnosis(normalizedDx);
      } else if (Array.isArray(draft.diagnosis_ids) && draft.diagnosis_ids.length) {
        const existingDx = (selectedDiagnosis || []);
        const mergedDx = draft.diagnosis_ids.map(id => existingDx.find(e => e?.id === id) || { id });
        setSelectedDiagnosis(mergedDx);
      } else if (Array.isArray(draft.diagnosis) && draft.diagnosis.length) {
        const existingDx = (selectedDiagnosis || []);
        const mergedDx = draft.diagnosis.map(id => existingDx.find(e => e?.id === id) || { id });
        setSelectedDiagnosis(mergedDx);
      }

      if (Array.isArray(draft.observation_str)) {
      const flat = draft.observation_str.flat().filter(Boolean);
      setFindings(flat);
    }
    else if (Array.isArray(draft.findings)) {
      setFindings(draft.findings);
    }
    else if (Array.isArray(draft.findings_data)) {
      setFindings(draft.findings_data);
    }

    if (Array.isArray(draft.observations)) {
      setObservations(draft.observations);
    }
    else if (Array.isArray(draft.observations_data)) {
      setObservations(draft.observations_data);
    }

      if (typeof draft.summary === 'string') {
        const parts = draft.summary?.length ? [draft.summary] : [];
        setSummaries(parts);
      }

      if (Array.isArray(draft.diagnostics_data) && draft.diagnostics_data.length) {
        setLabTest(draft.diagnostics_data);
      } else if (Array.isArray(draft.diagnostics) && draft.diagnostics.length) {
        const existingDiag = (labTest || []);
        const mergedDiag = draft.diagnostics.map(id => existingDiag.find(e => e?.id === id) || { id, name: '' });
        setLabTest(mergedDiag);
      } else if (Array.isArray(draft.lab_test)) {
        const existing = (labTest || []);
        const merged = draft.lab_test.map(id => existing.find(e => e?.id === id) || { id, name: '' });
        setLabTest(merged);
      }

      if (typeof draft.advice === 'string') {
        setAdvice(draft.advice ? draft.advice.split(',').map(s => s.trim()).filter(Boolean) : []);
      }
      if (typeof draft.instruction === 'string') {
        setInstruction(draft.instruction ? draft.instruction.split(',').map(s => s.trim()).filter(Boolean) : []);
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
      const noteStr = typeof draft.followup_note === 'string' ? draft.followupNote
        : (typeof draft.follow_up_note === 'string' ? draft.follow_up_note : null);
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
          backendId: null
        }));
        restored.push({
          id: generateId(),
          parameter: '',
          result: '',
          unit: '',
          ref_range: '',
          isNewParameter: true,
          backendId: null
        });
        setInvestigations(restored);
      }
    } catch (e) {
      console.warn('Failed to hydrate from draft', e);
    }
  }, [labTest, selectedDiagnosis, selectedSymptoms]);

  const load = async (source = 'auto') => {
    if (!doctorId || !patientId) return;

  if (source === 'last-case') {
    clearLocalDraft();
    await loadLastCaseData();
    return;
  }

  if (source === 'auto') {
    try {
      const res = await getPrescriptionDraft(doctorId, patientId);
      if (Array.isArray(res) ? res.length : res) {
        const draft = Array.isArray(res) ? res[0] : res;
        console.info('[Draft] load -> backend draft found', draft);
        hydrateFromDraft(draft);
        setHasRemoteDraft(true);
        return;
      }
    } catch (e) {
    }

    if (draftStorageKey) {
      try {
        const raw = localStorage.getItem(draftStorageKey);
        if (raw) {
          const localDraft = JSON.parse(raw);
          console.info('[Draft] load -> local draft found', localDraft);
          hydrateFromDraft(localDraft);
        }
      } catch (e) {
      }
    }
  }
  };

  useEffect(() => {
    if (doctorId && patientId) {
      load('auto');
    }
  }, [doctorId, patientId]);

  const saveDraft = useCallback(async () => {
    const payload = buildDraftPayload();
    if (!payload?.doctor || !payload?.patient) {
      message.warning('Cannot save draft: missing doctor/patient');
      return { ok: false };
    }

    if (draftStorageKey) {
      try { localStorage.setItem(draftStorageKey, JSON.stringify(payload)); } catch (e) {}
    }

    if (!navigator.onLine) {
      message.info('Offline: Draft saved locally');
      console.info('[Draft] save (offline) -> payload cached locally', payload);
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
      message.success('Draft saved');
      console.info('[Draft] save -> success', responseData);
      return { ok: true };
    } catch (e) {
      message.error('Failed to save draft');
      console.error('[Draft] save -> error', e);
      return { ok: false, error: e };
    }
  }, [buildDraftPayload, draftStorageKey, hasRemoteDraft]);

  const clearLocalDraft = useCallback(() => {
    if (draftStorageKey) {
      try { localStorage.removeItem(draftStorageKey); } catch (e) {}
    }
    setHasRemoteDraft(false);
  }, [draftStorageKey]);

  const [_savingDraft, setSavingDraft] = useState(false);
  const savingDraftRef = useRef(false);
  const _handleSaveDraftClick = useCallback(async () => {
    if (savingDraftRef.current) return;
    savingDraftRef.current = true;
    setSavingDraft(true);
    try {
      await saveDraft();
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

  const saveObservationToBackend = useCallback(async (observationText) => {
    try {
      const branchId = localStorage.getItem('selectedBranch') || dataValue?.dataState?.selectedBranch;
      if (!branchId) {
        console.error('Branch ID not found in localStorage');
        return;
      }
      const payload = {
        symptomes: observationText,
        branch: parseInt(branchId),
        is_observation: true
      };

      await axios.post('/apiV1/symptomes-catlog/', payload);
    } catch (error) {
      console.error('Failed to save observation to backend:', error);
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

const handleDiagnosticSearch = useCallback(async (searchText) => {
  if (!searchText || searchText.trim().length < 2) {
    setDiagnosticSearchOptions([]);
    return;
  }

  setDiagnosticSearchLoading(true);
  try {
    const branchId = localStorage.getItem('selectedBranch') || dataValue?.dataState?.selectedBranch;

    if (!branchId) {
      console.error('Branch ID not found');
      setDiagnosticSearchOptions([]);
      return;
    }

    const response = await axios.get(`/apiV1/lab-test-catlog/`, {
      params: {
        search: searchText.trim(),
        branch: parseInt(branchId)
      }
    });

    if (response.data && Array.isArray(response.data)) {
      const existingIds = new Set(labTest.map(test => test?.id));
      const existingNames = new Set(labTest.map(test => test?.name?.toLowerCase()));

      const options = response.data
        .filter(each => {
          if (!each) return false;
          if (existingIds.has(each.id)) return false;
          if (each.name && existingNames.has(each.name.toLowerCase())) return false;
          return true;
        })
        .map((each) => ({
          value: each.name,
          label: each.name,
          data: each,
        }));

      setDiagnosticSearchOptions(options);
    } else {
      setDiagnosticSearchOptions([]);
    }
  } catch (err) {
    console.error("Error fetching diagnostic search results:", err);
    setDiagnosticSearchOptions([]);
  } finally {
    setDiagnosticSearchLoading(false);
  }
}, [labTest, dataValue?.dataState?.selectedBranch]);

const handleDiagnosticSearchChange = useCallback((value) => {
  setDiagnosticSearchField(value);
  if (diagnosticSearchTimeout) {
    clearTimeout(diagnosticSearchTimeout);
  }
  if (value && value.trim().length >= 2) {
    const newTimeout = setTimeout(() => {
      handleDiagnosticSearch(value);
    }, 500);

    setDiagnosticSearchTimeout(newTimeout);
  } else {
    setDiagnosticSearchOptions([]);
  }
}, [diagnosticSearchTimeout, handleDiagnosticSearch]);
  useEffect(() => {
    const fetchRecentAdvice = async () => {
      try {
        const doctorId = localStorage.getItem('selectedDoctor') || dataValue?.dataState?.selectedDoctor;
        const branchId = localStorage.getItem('selectedBranch') || dataValue?.dataState?.selectedBranch;

        if (!doctorId || !branchId) return;

        const response = await axios.get(`/apiV1/advice-catlog/`, {
          params: {
            frequent: true,
            doctor_id: doctorId,
            branch: branchId
          }
        });

        if (response.data) {
          setRecentAdvice(response.data);
        }
      } catch (error) {
        console.error("Error fetching recent advice:", error);
        setRecentAdvice([]);
      }
    };

    const fetchRecentInstructions = async () => {
      try {
        const doctorId = localStorage.getItem('selectedDoctor') || dataValue?.dataState?.selectedDoctor;
        const branchId = localStorage.getItem('selectedBranch') || dataValue?.dataState?.selectedBranch;

        if (!doctorId || !branchId) return;

        const response = await axios.get(`/apiV1/instruction-catlog/`, {
          params: {
            frequent: true,
            doctor_id: doctorId,
            branch: branchId
          }
        });

        if (response.data) {
          setRecentInstructions(response.data);
        }
      } catch (error) {
        console.error("Error fetching recent instructions:", error);
        setRecentInstructions([]);
      }
    };

    fetchRecentAdvice();
    fetchRecentInstructions();
  }, [dataValue?.dataState?.selectedDoctor, dataValue?.dataState?.selectedBranch]);

  const handleAdviceSearch = useCallback(async (searchText) => {
    if (!searchText || searchText.trim().length < 2) {
      setAdviceSearchOptions([]);
      return;
    }

    setAdviceSearchLoading(true);
    try {
      const doctorId = localStorage.getItem('selectedDoctor') || dataValue?.dataState?.selectedDoctor;
      const branchId = localStorage.getItem('selectedBranch') || dataValue?.dataState?.selectedBranch;

      if (!doctorId || !branchId) {
        setAdviceSearchOptions([]);
        return;
      }

      const response = await axios.get(`/apiV1/advice-catlog/`, {
        params: {
          search: searchText.trim(),
          doctor_id: doctorId,
          branch: branchId
        }
      });

      if (response.data && Array.isArray(response.data)) {
        const existingAdvice = new Set(advice.map(item => item.toLowerCase()));
        const options = response.data
          .filter(item => item.advice && !existingAdvice.has(item.advice.toLowerCase()))
          .map(item => ({
            value: item.advice,
            label: item.advice,
            data: item
          }));

        setAdviceSearchOptions(options);
      } else {
        setAdviceSearchOptions([]);
      }
    } catch (error) {
      console.error("Error searching advice:", error);
      setAdviceSearchOptions([]);
    } finally {
      setAdviceSearchLoading(false);
    }
  }, [advice, dataValue?.dataState?.selectedBranch]);

  const handleInstructionSearch = useCallback(async (searchText) => {
    if (!searchText || searchText.trim().length < 2) {
      setInstructionSearchOptions([]);
      return;
    }

    setInstructionSearchLoading(true);
    try {
      const doctorId = localStorage.getItem('selectedDoctor') || dataValue?.dataState?.selectedDoctor;
      const branchId = localStorage.getItem('selectedBranch') || dataValue?.dataState?.selectedBranch;

      if (!doctorId || !branchId) {
        setInstructionSearchOptions([]);
        return;
      }

      const response = await axios.get(`/apiV1/instruction-catlog/`, {
        params: {
          search: searchText.trim(),
          doctor_id: doctorId,
          branch: branchId
        }
      });

      if (response.data && Array.isArray(response.data)) {
        const existingInstructions = new Set(instruction.map(item => item.toLowerCase()));
        const options = response.data
          .filter(item => item.instruction && !existingInstructions.has(item.instruction.toLowerCase()))
          .map(item => ({
            value: item.instruction,
            label: item.instruction,
            data: item
          }));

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
  }, [instruction, dataValue?.dataState?.selectedBranch]);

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

    if (value && value.trim().length >= 2) {
      const newTimeout = setTimeout(() => {
        handleAdviceSearch(value);
      }, 500);

      setAdviceSearchTimeout(newTimeout);
    } else {
      setAdviceSearchOptions([]);
    }
  }, [adviceSearchTimeout, handleAdviceSearch]);

  const handleInstructionSearchChange = useCallback((value) => {
    setInstructionSearchField(value);

    if (instructionSearchTimeout) {
      clearTimeout(instructionSearchTimeout);
    }

    if (value && value.trim().length >= 2) {
      const newTimeout = setTimeout(() => {
        handleInstructionSearch(value);
      }, 500);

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
    return () => {
      if (adviceSearchTimeout) clearTimeout(adviceSearchTimeout);
      if (instructionSearchTimeout) clearTimeout(instructionSearchTimeout);
      if (diagnosticSearchTimeout) clearTimeout(diagnosticSearchTimeout);
    };

  }, []);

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
    

    if (pendingSaveRef.current) {
      return pendingSaveRef.current;
    }
    

    if (medicalHistorySaving && !force) return;

    if (isSavingMedicalHistoryRef.current) {
      return;
    }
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

    const hideLoading = silent ? () => {} : message.loading("Saving Medical History...", 0);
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
      throw error;
    } finally {
      setMedicalHistorySaving(false);
      pendingSaveRef.current = null;
      isSavingMedicalHistoryRef.current = false;
    }
  }, [selectedDoctor, selectedMedicalHistoryMostUsed, selectedMedicalHistoryGroups, medicalHistorySaving]);

  const debouncedSaveRef = useRef(null);
  const debouncedSaveMedicalHistory = useCallback((options = {}) => {
    if (debouncedSaveRef.current) {
      clearTimeout(debouncedSaveRef.current);
    }
    debouncedSaveRef.current = setTimeout(() => {
      saveMedicalHistory(options).catch(() => {});
    }, 500); // 500ms debounce
  }, [saveMedicalHistory]);

  const toggleSubSection = useCallback((sectionName) => {
    setOpenSubSections((prev) => {
      const next = new Set(prev);
      const sectionGroups = [
        ['medical-history', 'vital-signs', 'complaints', 'findings', 'diagnosis', 'summary', 'observations-sub'],
        ['medicine-list', 'medicine-notes'],
        ['followup-date', 'advice', 'instructions'],
        ['investigations'],
        ['diagnostic-tests']
      ];
      const group = sectionGroups.find(g => g.includes(sectionName));

      if (next.has(sectionName)) {
        next.delete(sectionName);
      } else {
        if (group) {
          for (const s of group) {
            next.delete(s);
          }
        }
        next.add(sectionName);
      }
      return next;
    });
  }, []);

  useEffect(() => {
    const storedPatient = safeJsonParse(sessionStorage.getItem("patientData")) || location?.state?.patient;
    if (storedPatient) {
      setPatient(storedPatient);
      

      if (storedPatient?.weight || storedPatient?.height || storedPatient?.temperature || 
          storedPatient?.pulse || storedPatient?.spo2 || storedPatient?.bmi) {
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
      
      if (storedPatient?.template) {
        let template = storedPatient?.template;
        handleSelectTemplate(template);
      }

      if (storedPatient?.id) {
        fetchPatientVitals(storedPatient.id);
      }
      fetchPatientInvestigations();
      fetchMostUsedSymptom({
        frequent: true,
        doctor_id: dataValue?.dataState?.selectedDoctor,
      });
      fetchMostUsedLabTests({
        frequent: true,
        doctor_id: dataValue?.dataState?.selectedDoctor,
      });

      setPatientModal(false);
    } else {
      setPatientModal(true);
    }
  }, []);

  const closeSubSection = async (e, sectionName) => {
    if (e) e.stopPropagation();
    

    if (sectionName === 'medical-history') {
      const hasDataToSave = selectedMedicalHistoryMostUsed.length > 0 || selectedMedicalHistoryGroups.length > 0;
      
      if (hasDataToSave) {
        try {
          await saveMedicalHistory();

          setTimeout(() => {
            toggleSubSection('vital-signs');
            vitalSignsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 100);
        } catch (error) {

          return;
        }
      }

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
          { id: 'diagnostic-tests', ref: diagnosticTestsRef, setting: 'diagnostics_tests' }
        ];
      } else if (sectionName === 'medicine-list') {
        nextSections = [
          { id: 'advice', ref: adviceRef, setting: 'advice' },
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
      />
    );
  };

  const _toggleMedicalHistoryMostUsed = (item) => {
    setSelectedMedicalHistoryMostUsed((prev) =>
      prev.includes(item) ? prev.filter((v) => v !== item) : [...prev, item]
    );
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

  function handleSelectTemplate(template) {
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
    if (template?.summary?.trim()?.length > 0) {
      setSummaries([...summaries, template?.summary]);
    }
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
        duration: each?.additional?.duration ?? "Days(s)",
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
      message.info('All medicines from template already added');
    } else {
      setPrescription([...(prescription || []), ...newValues]);
      const nextIds = new Set([...(prescriptionIds || []), ...newValues.map((e) => e.id)]);
      setPrescriptionIds(Array.from(nextIds));
      setSelectedMedicineGroup((prev) => [...prev, template?.id]);
      message.success("Template parsed successfully!");
    }
  }

  function handleSelectMedicineTemplate(template) {
    let medicineValues = template?.medicine_data?.map((each) => {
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
        duration: each?.additional?.duration ?? "Days(s)",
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
      message.info('All medicines from template already added');
    } else {
      setPrescription([...(prescription || []), ...newValues]);
      const nextIds = new Set([...(prescriptionIds || []), ...newValues.map((e) => e.id)]);
      setPrescriptionIds(Array.from(nextIds));
      setSelectedMedicineGroup((prev) => [...prev, template?.id]);
      message.success("Template parsed successfully!");
    }
  }

  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      if (value?.length > 2) {
        handleSearch(value);
      }
    }, 120);

    return () => clearTimeout(debounceTimer);
  }, [value]);

  const handleSearch = useCallback((searchText) => {
    const params = {
      doctor_id: dataValue?.dataState?.selectedDoctor,
    };
    if (searchText?.length) {
      params["search"] = searchText;
    }
    axios
      .get(`apiV1/medicine-catlog/`, { params: { ...params } })
      .then((res) => {
        const options = res?.data?.map((each) => {
          return {
            value: each?.product_name,
            data: each,
          };
        });
        setOptions(options);
        if (!searchText?.length) {
          setPreLoadedPresMedicineList(options);
        }
      })
      .catch((err) => console.log(err))
      .finally(() => {
      });
  }, [dataValue?.dataState?.selectedDoctor]);

  useEffect(() => {
    if (options && options.length > 0 && value && value.length > 0) {
      const firstMatch = options.find(option =>
        option.value.toLowerCase().startsWith(value.toLowerCase())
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
        ?.sort((a, b) => a.symptomes.toLowerCase().localeCompare(b.symptomes.toLowerCase()))
        ?.map((each) => {
          return {
            value: each?.symptomes,
            data: each,
          };
        });
      setMostUsedSymptoms(options);
    })
    .catch((err) => console.log(err));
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
      .catch((err) => console.log(err));
  }

  const isDrugDuplicate = useCallback((newDrug, existingDrugs) => {
    return existingDrugs.some(drug => {
      const sameName = (drug.drug_name || '').toLowerCase() === (newDrug.drug_name || '').toLowerCase();
      const sameType = (drug.type || '').toLowerCase() === (newDrug.type || '').toLowerCase();
      const sameComposition = (drug.composition_name || '').toLowerCase() === (newDrug.composition_name || '').toLowerCase();
      return sameName && sameType && sameComposition;
    });
  }, []);

  const onMedicineSelect = useCallback((selectedValue, selectedDrug) => {
    setMedicineSerchValue("");
    setValue(selectedValue);
    const selId = selectedDrug?.data?.id;

    const frequencyTitle = selectedDrug?.data?.additional?.frequency_obj?.title || "";

    const newDrug = {
      id: selId,
      drug_name: selectedValue,
      type: selectedDrug?.data?.drug_form,
      composition_name: selectedDrug?.data?.composition_name,
      number_of_tablets: null,
      frequency: frequencyTitle,
      frequency_obj: selectedDrug?.data?.additional?.frequency_obj,
      Intake: selectedDrug?.data?.additional?.Intake_obj?.title || "",
      Intake_obj: selectedDrug?.data?.additional?.Intake_obj,
      durationNumber: selectedDrug?.data?.additional?.durationNumber,
      duration: selectedDrug?.data?.additional?.duration ?? "Days(s)",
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
      setValue("");
      setOptions([]);
      return;
    }

    const existsById = prescription.some(m => m?.id === selId);
    if (existsById) {
      message.info('Medicine already added');
      setValue("");
      setOptions([]);
      return;
    }

    setPrescription([...prescription, newDrug]);
    const nextIds = new Set([...prescriptionIds, selId]);
    setPrescriptionIds(Array.from(nextIds));
    setValue("");
    setOptions([]);

    setOpenSubSections(prev => new Set([...prev, 'investigations']));

    triggerCascadingPredictionRef.current?.('medicines');
  }, [isDrugDuplicate, prescription, prescriptionIds]);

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
      const res = await axios.post("apiV1/branch-medicine-catlog/", formData);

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
        duration: res?.data?.additional?.duration ?? "Days(s)",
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
    } catch (error) {
      message.error(error?.response?.data?.message ?? "Something went wrong!");
    }
  }, [dataValue?.dataState, selectedDoctor, isDrugDuplicate, prescription, prescriptionIds]);

  const handleRemovePrescrip = useCallback((index) => {
    const updatedRowStates = [...prescription];
    updatedRowStates.splice(index, 1);
    setPrescription(updatedRowStates);
    setSelectedMedicineGroup([]);
    const updatedPresId = [...prescriptionIds];
    updatedPresId.splice(index, 1);
    setPrescriptionIds(updatedPresId);
    setRowCount(rowCount - 1);
  }, [prescription, prescriptionIds, rowCount]);

  // ── Drag-to-reorder medicine rows ───────────────────────────────────
  const medicineDragFromRef = useRef(null);
  const [medicineDragOver, setMedicineDragOver] = useState(null);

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

  useEffect(() => {
    handleSearch();
  }, [handleSearch]);

  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      if (symptomFieldValue?.length >= 1) {
        handleSymptomSearch(symptomFieldValue);
      }
    }, 100);

    return () => clearTimeout(debounceTimer);
  }, [symptomFieldValue]);

  // Diagnosis search - trigger on 1st letter with 100ms debounce
  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      if (diagnosisField?.length >= 1) {
        handleDiagnosisSearch({
          search: diagnosisField,
          branch: dataValue?.dataState?.selectedBranch,
          is_diagnosis: true,
        });
      }
    }, 100);

    return () => clearTimeout(debounceTimer);
  }, [diagnosisField]);

  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      if (findingsSearchField?.length >= 1) {
        handleFindingsSearch(findingsSearchField);
      }
    }, 100);

    return () => clearTimeout(debounceTimer);
  }, [findingsSearchField]);

  // Elasticsearch search for Findings - limit 10, alphabetical, single text search
  const handleFindingsSearch = useCallback(async (searchText) => {
    if (!searchText || searchText.length < 1) {
      setFindingsSearchOptions([]);
      return;
    }

    setFindingsSearchLoading(true);
    try {
      const branchId = localStorage.getItem('selectedBranch') || dataValue?.dataState?.selectedBranch;

      if (!branchId) {
        console.error('[Findings Search] Branch ID not found');
        setFindingsSearchOptions([]);
        return;
      }

      const response = await axios.get(`/apiV1/symptomes-catlog/`, {
        params: {
          branch: parseInt(branchId),
          is_observation: true,
          search: searchText,
          limit: 10,
          ordering: 'symptomes'
        }
      });

      const options = response?.data?.map((each, index) => ({
        key: `finding-${index}`,
        value: each?.symptomes,
        label: each?.symptomes,
        data: each,
      }));

      setFindingsSearchOptions(options);
    } catch (err) {
      console.error('[Findings Search] Error:', err);
      setFindingsSearchOptions([]);
    } finally {
      setFindingsSearchLoading(false);
    }
  }, [dataValue?.dataState?.selectedBranch]);

  const saveNewFinding = useCallback(async () => {
    const findingText = findingsSearchField.trim();
    if (!findingText) return;

    const isDuplicate = findings.some(
      existingFinding => existingFinding.trim().toLowerCase() === findingText.toLowerCase()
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
      finding => finding.trim().toLowerCase() === selectedValue.trim().toLowerCase()
    );

    if (findingNameExists) {
      message.warning('This finding already exists in the list');
      setFindingsSearchField("");
      setFindingsSearchOptions([]);
      return;
    }

    // Add mode: append selected finding to existing list
    setFindings(prev => [...prev, selectedValue]);
    setFindingsSearchField("");
    setFindingsSearchOptions([]);
  }, [findings]);

  // Elasticsearch search for Complaints (Symptoms) - limit 10, alphabetical, single text search
  const handleSymptomSearch = useCallback((searchText) => {
    if (!searchText || searchText.length < 1) {
      setSymptomOptions([]);
      return;
    }

    setSymptomLoading(true);
    axios
      .get(
        `apiV1/symptomes-catlog/?search=${searchText}&branch=${dataValue?.dataState?.selectedBranch}&limit=10&ordering=symptomes`
      )
      .then((res) => {
        const apiSymptoms = res?.data
          ?.filter((e) => !e.is_diagnosis && !e.is_observation)
          ?.map((each) => {
            return {
              value: each?.symptomes,
              data: each,
            };
          });

        const selectedSymptomIds = new Set(selectedSymptoms.map(s => s.id));

        const options = apiSymptoms.map(symptom => ({
          ...symptom,
          isSelected: selectedSymptomIds.has(symptom.data.id),
          isExactMatch: symptom.value.toLowerCase() === searchText.toLowerCase()
        }));

        setSymptomOptions(options);
      })
      .catch((err) => {
        console.error('[Complaints Search] Error:', err);
      })
      .finally(() => {
        setSymptomLoading(false);
      });
  }, [dataValue?.dataState?.selectedBranch, selectedSymptoms]);

  const onSymptomSelect = useCallback((selectedValue, selectedObj) => {
    if (selectedObj?.isSelected) {
      message.info('This symptom is already added');
      setSymptomFieldValue("");
      setSymptomOptions([]);
      return;
    }

    const symptomExists = selectedSymptoms.some(
      symptom => symptom.id === selectedObj?.data?.id
    );

    if (symptomExists) {
      message.info('Symptom already added');
      setSymptomFieldValue("");
      setSymptomOptions([]);
      return;
    }

    const symptomNameExists = selectedSymptoms.some(
      symptom => symptom.symptomes.toLowerCase() === selectedValue.toLowerCase()
    );

    if (symptomNameExists) {
      message.info('Symptom already added');
      setSymptomFieldValue("");
      setSymptomOptions([]);
      return;
    }

    // Replace mode: clear existing and set only the selected symptom
    setSymptomFieldValue(selectedValue);
    setSymptoms([selectedValue]);
    setSelectedSymptoms([selectedObj?.data]);
    setSymptomFieldValue("");
    setSymptomOptions([]);

    setOpenSubSections(prev => new Set([...prev, 'findings']));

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

    triggerCascadingPredictionRef.current?.('symptoms');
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
      .catch((err) => console.log(err))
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
        setPrefilledObservations([
          ...prefilledObservations,
          ...observationOptions,
        ]);
      })
      .catch((err) => console.log(err))
      .finally(() => { });
  }

  const getDoctorSpecialtyText = async (doctorDetails) => {
    if (!doctorDetails) return "";

    if (typeof doctorDetails.practice_specialty === 'string') {
      return doctorDetails.practice_specialty;
    }

    const specialtyId = doctorDetails.practice_specialty;
    if (specialtyId && typeof specialtyId === 'number') {
      try {
        const res = await axios.get(`/apiV1/practice-specialty/`);
        const specialtyObj = res.data.find(s => s.id === specialtyId);
        return specialtyObj ? specialtyObj.specialty : "";
      } catch (error) {
        console.warn("Failed to fetch doctor specialty:", error);
        return "";
      }
    }
    return "";
  };

  const fetchAIRecommendations = useCallback(async (cascadingContext = null, skipFields = null) => {
    if (!AI_FEATURES_ENABLED) return;

    if (!patient?.id || !selectedDoctor) return;

    const branchRaw = dataValue?.dataState?.selectedBranch;
    const docId =
      selectedDoctor ??
      dataValue?.dataState?.selectedDoctor ??
      (typeof localStorage !== "undefined"
        ? (() => {
            try {
              return JSON.parse(localStorage.getItem("selectedDoctor"));
            } catch {
              return localStorage.getItem("selectedDoctor");
            }
          })()
        : null);
    const branchNum =
      branchRaw !== undefined && branchRaw !== null && branchRaw !== ""
        ? Number(branchRaw)
        : NaN;
    const doctorPkRaw =
      selectedDoctorDetails?.id != null && selectedDoctorDetails?.id !== ""
        ? selectedDoctorDetails.id
        : docId;
    const doctorIdNum =
      doctorPkRaw !== undefined && doctorPkRaw !== null && doctorPkRaw !== ""
        ? Number(doctorPkRaw)
        : NaN;

    const runCatalogFallback = () => {
      if (patient?.id) {
        fetchMostUsedSymptom({
          frequent: true,
          doctor_id: docId,
        });
        fetchMostUsedLabTests({
          frequent: true,
          doctor_id: docId,
        });
      }
      if (branchRaw != null && branchRaw !== "" && docId) {
        axios
          .get(`/apiV1/advice-catlog/`, {
            params: { frequent: true, doctor_id: docId, branch: branchRaw },
          })
          .then((res) => {
            if (res.data) setRecentAdvice(res.data);
          })
          .catch(() => {});

        axios
          .get(`/apiV1/instruction-catlog/`, {
            params: { frequent: true, doctor_id: docId, branch: branchRaw },
          })
          .then((res) => {
            if (res.data) setRecentInstructions(res.data);
          })
          .catch(() => {});
      }
    };

    if (!Number.isFinite(branchNum) || !Number.isFinite(doctorIdNum)) {
      runCatalogFallback();
      return;
    }

    try {
      const patientRes = await axios.get(`/apiV1/patient/${patient.id}/`);
      const pData = patientRes.data;

      const patientBloodGroup = (pData?.blood_group && pData.blood_group.trim() !== "")
        ? pData.blood_group
        : "o+";

      const patientGender = (pData?.gender?.toLowerCase() === 'female') ? 'female' : 'male';
      const patientAge = parseInt(pData?.age, 10) || 20;
      const patientCity = pData?.city || "";

      const docDetails = selectedDoctorDetails || {};

      let specialtyText = await getDoctorSpecialtyText(docDetails);
      if (!specialtyText || specialtyText.trim() === "") {
        specialtyText = "General practitioner";
      }

      const doctorExperience = parseInt(docDetails?.total_experience, 10) || 0;
      const doctorState = docDetails?.state || "MAHARASHTRA";
      const doctorCountry = docDetails?.country || "india";

      const today = dayjs();
      const _monthStr = String(today.month() + 1);
      const yearInt = today.year();
      const dayOfWeekInt = today.day();
      const monthInt = today.month() + 1;

      const basePayload = {
        top_n: 10,
        branch: branchNum,
        doctor_id: doctorIdNum,
        patient_gender: patientGender,
        patient_age: patientAge,
        patient_city: patientCity,
        patient_blood_group: patientBloodGroup,
        doctor_practice_specialty: specialtyText,
        doctor_total_experience: doctorExperience,
        doctor_state: doctorState,
        doctor_country: doctorCountry,
        month: monthInt,
        year: yearInt,
        dayofweek: dayOfWeekInt,
      };

      basePayloadRef.current = basePayload;

      const payload = { ...basePayload };
      if (cascadingContext) {
        Object.keys(cascadingContext).forEach(key => {
          const val = cascadingContext[key];
          if (Array.isArray(val) && val.length > 0) {
            payload[key] = val;
          }
        });
      }

      if (process.env.NODE_ENV === "development") {
        console.debug("EMR predictions request:", payload);
      }

      const response = await axios.post(
        `/apiV1/emr-predictions/`,
        payload,
        { timeout: 15000 }
      );

      const data = response.data;

      if (!skipFields?.has('symptoms') && data.symptoms && Array.isArray(data.symptoms)) {
        const symptomOptions = data.symptoms.map(s => ({
          value: s.symptomes,
          data: s
        }));
        setMostUsedSymptoms(symptomOptions);
      }

      if (!skipFields?.has('diagnosis') && data.diagnosis && Array.isArray(data.diagnosis)) {
        const diagnosisOptions = data.diagnosis.map(d => ({
          value: d.symptomes,
          data: d
        }));
        setPrefilledDiagnosis(diagnosisOptions);
      }

      if (!skipFields?.has('medicines') && data.medicines && Array.isArray(data.medicines)) {
        const medOptions = data.medicines.map(m => ({
          value: m.product_name,
          label: m.product_name,
          data: m
        }));
        setPreLoadedPresMedicineList(medOptions);
        setOptions(medOptions);
      }

      if (!skipFields?.has('observation') && data.observation && Array.isArray(data.observation)) {
        const obsOptions = data.observation.map(o => ({
          value: o.symptomes,
          data: o
        }));
        setPrefilledObservations(obsOptions);
      }

      if (!skipFields?.has('summary') && data.summary && Array.isArray(data.summary)) {
        const validSummaries = data.summary.map(s => s.summary).filter(s => s && s.trim().length > 0);
        if (validSummaries.length > 0) {
            setSummaryTagList(validSummaries);
        }
      }

      if (!skipFields?.has('advice') && data.advice && Array.isArray(data.advice)) {
        const adviceData = data.advice.map(a => typeof a === 'string' ? { advice: a } : { ...a });
        setRecentAdvice(adviceData);
      }

      if (!skipFields?.has('instructions') && data.instructions && Array.isArray(data.instructions)) {
        const instructionData = data.instructions.map(i => typeof i === 'string' ? { instruction: i } : { ...i });
        setRecentInstructions(instructionData);
      }

      if (!skipFields?.has('lab_test') && data.lab_test && Array.isArray(data.lab_test)) {
        const labOptions = data.lab_test.map(l => ({
          value: l.name,
          data: l
        }));
        setMostUsedLabTests(labOptions);
      }

      if (process.env.NODE_ENV === "development") {
        console.debug("EMR predictions loaded.");
      }

    } catch (error) {
      const status = error?.response?.status;
      if (process.env.NODE_ENV === "development") {
        if (status === 400 || status === 404) {
          console.debug(
            "EMR predictions returned %s; using catalog APIs.",
            status
          );
        } else {
          console.warn(
            "EMR predictions failed; using catalog APIs.",
            error?.message
          );
        }
      }
      runCatalogFallback();
    }
  }, [patient?.id, selectedDoctor, selectedDoctorDetails, dataValue?.dataState]);

  useEffect(() => {
    if (patient?.id && selectedDoctor) {
       fetchAIRecommendations();
    }
  }, [patient?.id, selectedDoctor]);

  const triggerCascadingPrediction = useCallback((skipFieldKey) => {
    if (!basePayloadRef.current) return;

    if (cascadeDebounceRef.current) {
      clearTimeout(cascadeDebounceRef.current);
    }

    cascadeDebounceRef.current = setTimeout(() => {
      const context = {};

      if (selectedSymptoms && selectedSymptoms.length > 0) {
        context.symptoms = selectedSymptoms.map(s => s.symptomes || s.label || s.name).filter(Boolean);
      }

      if (selectedDiagnosis && selectedDiagnosis.length > 0) {
        context.diagnosis = selectedDiagnosis.map(d => d.symptomes || d.label || d.name).filter(Boolean);
      }

      if (prescription && prescription.length > 0) {
        context.medicines = prescription.map(m => m.drug_name || m.product_name).filter(Boolean);
      }

      if (observations && observations.length > 0) {
        context.observation = observations.filter(Boolean);
      }

      if (advice && advice.length > 0) {
        context.advice = advice.filter(Boolean);
      }

      if (instruction && instruction.length > 0) {
        context.instructions = instruction.filter(Boolean);
      }

      if (labTest && labTest.length > 0) {
        context.lab_test = labTest.map(l => l.name).filter(Boolean);
      }

      const skipFields = skipFieldKey ? new Set([skipFieldKey]) : null;

      if (process.env.NODE_ENV === "development") {
        console.debug("Cascading prediction triggered, skip:", skipFieldKey, "context:", context);
      }

      fetchAIRecommendations(context, skipFields);
    }, 600);
  }, [selectedSymptoms, selectedDiagnosis, prescription, observations, advice, instruction, labTest, fetchAIRecommendations]);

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

  // Elasticsearch search for Diagnosis - limit 10, alphabetical, single text search
  const handleDiagnosisSearch = useCallback((params = {}) => {
    setDiagnosisLoading(true);
    axios
      .get(`apiV1/symptomes-catlog/`, {
        params: {
          ...params,
          limit: 10,
          ordering: 'symptomes'
        }
      })
      .then((res) => {
        const options = res?.data?.map((each, index) => ({
          key: `diagnosis-${index}`,
          value: each?.symptomes,
          label: each?.symptomes,
          data: each,
        }));

        setDiagnosisOptions(options);
      })
      .catch((err) => {
        console.error('[Diagnosis Search] Error:', err);
      })
      .finally(() => {
        setDiagnosisLoading(false);
      });
  }, []);
const onDiagnosisSelect = useCallback((selectedValue, selectedObj) => {
  const diagnosisExistsById = selectedDiagnosis.some(
    diagnosis => diagnosis.id === selectedObj?.data?.id
  );

  const diagnosisExistsByName = selectedDiagnosis.some(
    diagnosis => diagnosis.symptomes?.toLowerCase() === selectedValue.toLowerCase()
  );

  if (diagnosisExistsById || diagnosisExistsByName) {
    message.info('Diagnosis already added');
    setDiagnosisField("");
    setDiagnosisOptions([]);
    return;
  }

  setSelectedDiagnosis([...selectedDiagnosis, selectedObj?.data]);
  setDiagnosisField("");
  setDiagnosisOptions([]);

  setOpenSubSections(prev => new Set([...prev, 'medicine-list']));

  triggerCascadingPredictionRef.current?.('diagnosis');
}, [selectedDiagnosis]);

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
        setLabTestOptions(options);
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
              test.name.toLowerCase() === selectedOption.value.toLowerCase()
    );

    if (labTestExists || labTestNameExists) {
      message.info('This diagnostic test is already added');
      setLabTestFieldValue("");
      return;
    }

    setLabTest(prev => [...prev, selectedOption.data].filter(Boolean));
    setLabTestFieldValue("");

    setOpenSubSections(prev => new Set([...prev, 'advice']));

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
          } else if (key === "summary") {
            setSummaryFile([...summaryFile, response?.data]);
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
    if (summaries?.length === 0) {
      const summaryTagList = JSON.parse(
        localStorage.getItem("summary-taglist")
      );
      const newSummaryTagList = [...new Set(summaryTagList)];

      if (newSummaryTagList?.length > 5) {
        newSummaryTagList.shift();
      }

      setSummaryTagList(newSummaryTagList);
      localStorage.setItem(
        "summary-taglist",
        JSON.stringify(newSummaryTagList)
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

  useEffect(() => {
    if (dataValue?.dataState?.selectedBranch) {
      loadAllInvestigationTemplates();
    }
  }, [dataValue?.dataState?.selectedBranch]);

  useEffect(() => {
    const hasEmptyRow = investigations.some(inv =>
      !inv.parameter || inv.parameter.trim() === ''
    );

    if (investigations.length === 0 || !hasEmptyRow) {
      const newInvestigation = {
        id: generateId(),
        parameter: '',
        result: '',
        unit: '',
        ref_range: '',
        isNewParameter: true,
        backendId: null
      };

      if (investigations.length === 0) {
        setInvestigations([newInvestigation]);
      } else if (!hasEmptyRow) {
        setInvestigations(prev => [...prev, newInvestigation]);
      }
    }
  }, [investigations.length]);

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

      await loadAllInvestigationTemplates();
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
        setInvestigations(mappedInvestigations.length > 0 ? mappedInvestigations : [{
          id: generateId(),
          parameter: '',
          result: '',
          unit: '',
          ref_range: '',
          backendId: null,
          isNewParameter: true,
        }]);
      }
    } catch (err) {
      console.warn('Could not load patient investigations:', err);
    }
  }, [patient?.id]);

  const _savePatientInvestigation = useCallback(async (investigation) => {
    if (!patient?.id || !investigation?.parameter?.trim()) return;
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

  const isPrescriptionValid = useCallback(() => {
    let res = true;

    const incompleteInvestigations = investigations.filter(inv => isInvestigationRowIncomplete(inv));
    if (incompleteInvestigations.length > 0) {
      message.info(
        `Some investigations are incomplete`,
        4
      );
    }

    if (prescription.length === 0) {
      message.error(<><i className="fas fa-pills"></i>{" "}You have not added any medicine to the prescription.</>, 10);
      res = false;
    }
    else {
      const incompleteMedicines = prescription.filter(med => {
        return !med.drug_name || !med.frequency || !med.Intake ||
               !med.durationNumber || !med.duration;
      });

      if (incompleteMedicines.length > 0) {
        message.error(
          <><i className="fas fa-pills"></i>{" "}
          Some medicines are missing required information (name, frequency, intake, or duration).
          </>,
          10
        );
        res = false;
      } else {
        res = true;
      }
    }
    return res;
  }, [investigations, isInvestigationRowIncomplete, prescription]);

  const handleSubmit = useCallback(() => {
    if (!isPrescriptionValid()) {
      message.error("Cannot Preview prescription. Please check all fields.");
    } else {
      setPreviewModal(true)
    }
  }, [isPrescriptionValid]);

  const onSubmit = useCallback(async (print = false, addTranslation = false) => {
    const incompleteInvestigations = investigations.filter(inv => isInvestigationRowIncomplete(inv));
    if (incompleteInvestigations.length > 0) {
      message.info(`Some investigations are incomplete`, 4);
    }

    const incompleteMedicines = prescription.filter(med => {
      return !med.drug_name || !med.frequency || !med.Intake ||
             !med.durationNumber || !med.duration;
    });

    if (incompleteMedicines.length > 0) {
      message.error("Cannot submit prescription. Please complete all medicine fields.");
      setSubmitLoading(false);
      return;
    }

    try {
      await saveNewInvestigationsToCatalog();
    } catch (error) {
      console.error('Failed to save investigations to catalog:', error);
    }

    const prescriptionDetails = getMinimisedPrescription();
    setSubmitLoading(true);
    let translatedPrescription = prescriptionDetails.prescription;
    let translatedAdvice = prescriptionDetails.advice;
    let translatedInstruction = prescriptionDetails.instruction;

    if (addTranslation) {
      try {
        const translated = await getAllTranslated(
          prescriptionDetails.prescription,
          prescriptionDetails?.instruction,
          prescriptionDetails?.advice,
          settings?.language ?? "en"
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
        }
      } catch (err) {
        const isNetworkError = err.code === 'ERR_NETWORK' || err.message === 'Network Error';
        const isCorsError = err.message?.includes('CORS') || err.config?.url?.includes('prescription-translator');

        console.warn("Translation failed, proceeding with original content:", {
          error: err.message || err,
          errorCode: err.code,
          isNetworkError,
          isCorsError,
          language: settings?.language,
          hasOriginalPrescription: !!prescriptionDetails.prescription,
          hasOriginalAdvice: !!prescriptionDetails.advice,
          hasOriginalInstruction: !!prescriptionDetails.instruction
        });

        if (isNetworkError || isCorsError) {
          console.info("Translation service is temporarily unavailable, using original content");
        }
      }
    }

    const body = getPrescriptionBody({
      appointment_number: patient?.appointment_number,
      patient: patient,
      prescriptionDetails: {
        ...prescriptionDetails,
        prescription: translatedPrescription,
        advice: translatedAdvice,
        instruction: translatedInstruction,
      },
      date: format("D MMMM, YYYY"),
      selectedDoctorDetails: selectedDoctorDetails,
      selectedBranchDetails: selectedBranchDetails,
      setting: settings,
    });

    const { selectedDoctor } = dataValue?.dataState;
    let formValue = {
      doctor: selectedDoctor,
      patient: patient?.id,
      medicine_ids: prescriptionIds,
      symptoms_ids: selectedSymptoms?.map((each) => each?.id),
      lab_test_ids: labTest?.map((each) => each?.id),
      appointment: patient?.appointment_id,
      appointment_number: patient?.appointment_number,
      prescription_source_code: body,
    };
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
      summary: summaries,
      summary_file: summaryFile,

    findings: Array.isArray(prescriptionDetails.findings) ? prescriptionDetails.findings : [],
    findings_file: findingsFile,
    observations: Array.isArray(prescriptionDetails.observations) ? prescriptionDetails.observations : [],
    observation_file: observationFile || [],

    observation_str: [Array.isArray(prescriptionDetails.findings) ? prescriptionDetails.findings : []],

      diagnosis: selectedDiagnosis?.map((each) => each?.symptomes),
      diagnosis_ids: selectedDiagnosis?.map((each) => each?.id),
      diagnosis_file: diagnosisFile,
      prescription: prescriptionDetails.prescription,
      files: files,
      advice: prescriptionDetails.advice,
      advice_file: adviceFile,
      instruction: prescriptionDetails.instruction,
      instruction_file: instructionFile,
      lab_test: labTest,
      investigations: investigations?.filter(inv => inv.parameter && inv.parameter.trim()).map(inv => ({
        parameter: capitalizeFirstLetter(inv.parameter),
        result: inv.result,
        unit: inv.unit
      })),
      vital_sign: vitalSign,
      followup_note: followupNote,
      medicinalNote: prescriptionDetails.medicinalNote,
      medical_history: prescriptionDetails.medical_history || [],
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

      clearLocalDraft();

      try {
        await axios.put(`/apiV1/appointment/${patient?.appointment_id}/`, {
          is_prescription_generated: true,
          is_accepted: true,
        });

        if (print) {
          handlePrint(prescriptionDetails, {
            translatedPrescription,
            translatedAdvice,
            translatedInstruction,
          });
        }
        if (referredDoctor) {
          referDoctor();
        }

        message.success("Prescription Created Successfully!");

        setPreviewModal(false);
        setPrescriptionGeneratedModal(true);
      } catch (err) {
        console.error("Error updating appointment:", err);
        message.error(
          err?.response?.data?.message ?? "Failed to update appointment status"
        );
      }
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
          err?.response?.data?.message ?? "Something went wrong while creating prescription!"
        );
      }
    } finally {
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
    observations,
    observationFile,
    findings,
    findingsFile,
    summaries,
    summaryFile,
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
    setObservations([]);
    setSummaries([]);
    setLabTest([]);
    setAdvice([]);
    setCustomAdviceOptions([]);
    setInstruction([]);
    setSymptomSeverityData({});
    setInvestigations([{
      id: Date.now(),
      parameter: '',
      result: '',
      unit: '',
      ref_range: '',
      isNewParameter: true,
      backendId: null
    }]);

    if (Array.isArray(presData?.medicine_details)) {
      setPrescription(presData.medicine_details.map(m => ({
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
        duration: m?.duration ?? m?.additional?.duration ?? "Days(s)",
        new_dosage: m?.new_dosage ?? '',
        new_route: m?.new_route ?? '',
        new_route_type: m?.new_route_type ?? '',
        new_route_sub_type: m?.new_route_sub_type ?? '',
        new_instruction: m?.new_instruction ?? '',
        route_of_administration: m?.route_of_administration ?? '',
        route_obj: m?.route_obj ?? ''
      })));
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
    if (Array.isArray(presData?.observations)) {
      setObservations(presData.observations);
    }

    if (presData?.summary) {
      setSummaries([presData.summary]);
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

    console.info('[LastCase] Successfully loaded last prescription data');

  } catch (error) {
    console.error('Error hydrating from last prescription:', error);
    message.error('Failed to load last case data');
  }
}, []);

const loadLastCaseData = useCallback(async () => {
  const lastPrescription = await fetchLastPrescription();
  if (lastPrescription) {
    hydrateFromLastPrescription(lastPrescription);
    setDataSource('last-case');
    message.success('Last case data loaded successfully!');
  }
}, [fetchLastPrescription]);

  const saveAsTemplate = useCallback((title) => {
    setTemplateLoading(true);
    const formData = {
      template_name: title,
      doctor: selectedDoctor,
      medicine: prescriptionIds,
      symptoms: selectedSymptoms?.map((each) => each?.id),
      diagnosis: selectedDiagnosis?.map((each) => each?.id),
      summary: summaries?.toString(),
      lab_test: labTest?.map((each) => each?.id),
      advice: advice?.toString(),
      instruction: instruction?.toString(),
      observation_str: [findings],
    };
    axios
      .post(`/apiV1/prescription-template/`, formData)
      .then(() => {
        message.success("Template saved successfully!");
        setTemplateAdded(true);
        setNameModal(false);
      })
      .catch((err) => {
        message.error(err?.response?.data?.message ?? "Something went wrong!");
      })
      .finally(() => {
        setTemplateLoading(false);
      });
  }, [selectedDoctor, prescriptionIds, selectedSymptoms, selectedDiagnosis, summaries, labTest, advice, instruction, findings]);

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
        const capitalizedTemplates = response.data.map(template => ({
          ...template,
          parameter: capitalizeFirstLetter(template.parameter)
        }));
        setAllInvestigationTemplates(capitalizedTemplates);
      } else {
        setAllInvestigationTemplates([]);
      }
    } catch (error) {
      setAllInvestigationTemplates([]);
    }
  }, [dataValue?.dataState?.selectedBranch]);

  const searchInvestigationTemplates = useCallback(async (searchTerm) => {
    if (!searchTerm || searchTerm.length < 2) {
      setInvestigationOptions([]);
      return;
    }

    const branchId = dataValue?.dataState?.selectedBranch;
    if (!branchId) {
      return [];
    }

    try {
      const response = await axios.get('/apiV1/investigation-catalog/', {
        params: {
          branch: branchId,
          search: searchTerm
        }
      });

      const data = response.data || [];
      if (Array.isArray(data)) {
        const options = data.map((item) => ({
          value: capitalizeFirstLetter(item.parameter),
          label: `${capitalizeFirstLetter(item.parameter)}${item.unit ? ` (${item.unit})` : ''}${item.ref_range ? ` [${item.ref_range}]` : ''}`,
          data: { ...item, parameter: capitalizeFirstLetter(item.parameter) }
        }));
        setInvestigationOptions(options);
      }
      return data;
    } catch (error) {
      const filtered = allInvestigationTemplates.filter(item =>
        item.parameter.toLowerCase().includes(searchTerm.toLowerCase())
      );

      const options = filtered.map((item) => ({
        value: capitalizeFirstLetter(item.parameter),
        label: `${capitalizeFirstLetter(item.parameter)}${item.unit ? ` (${item.unit})` : ''}${item.ref_range ? ` [${item.ref_range}]` : ''}`,
        data: { ...item, parameter: capitalizeFirstLetter(item.parameter) }
      }));

      setInvestigationOptions(options);
      return [];
    }
  }, [dataValue?.dataState?.selectedBranch, allInvestigationTemplates]);

  const findExistingTemplate = useCallback((parameterName) => {
    return allInvestigationTemplates.find(template =>
      template.parameter.toLowerCase() === parameterName.toLowerCase()
    );
  }, [allInvestigationTemplates]);

  const updateInvestigation = useCallback((id, field, value) => {
    const processedValue = field === 'parameter' ? capitalizeFirstLetter(value) : value;

    setInvestigations(prev => prev.map(inv =>
      inv.id === id ? { ...inv, [field]: processedValue } : inv
    ));

    if (field === 'parameter' && value.trim()) {
      const existingTemplate = findExistingTemplate(value.trim());
      if (existingTemplate) {
        setInvestigations(prev => prev.map(inv =>
          inv.id === id ? {
            ...inv,
            parameter: existingTemplate.parameter,
            result: inv.result || '',
            unit: existingTemplate.unit || '',
            ref_range: existingTemplate.ref_range || '',
            isNewParameter: false,
            templateId: existingTemplate.id
          } : inv
        ));
      } else {
        setInvestigations(prev => prev.map(inv =>
          inv.id === id ? { ...inv, isNewParameter: true, templateId: null } : inv
        ));
      }
    }

    if (field === 'parameter' && value.trim()) {
      setTimeout(() => ensureEmptyRow(), 100);
    }
  }, [findExistingTemplate]);

  const ensureEmptyRow = useCallback(() => {
    setInvestigations(prev => {
      const emptyRows = prev.filter(inv =>
        (!inv.parameter || inv.parameter.trim() === '') &&
        (!inv.result || inv.result.trim() === '') &&
        (!inv.unit || inv.unit.trim() === '') &&
        (!inv.ref_range || inv.ref_range.trim() === '')
      );

      if (emptyRows.length === 0) {
        const newInvestigation = {
          id: generateId(),
          parameter: '',
          result: '',
          unit: '',
          ref_range: '',
          isNewParameter: true,
          backendId: null
        };
        return [...prev, newInvestigation];
      }

      if (emptyRows.length > 1) {
        const nonEmptyRows = prev.filter(inv =>
          (inv.parameter && inv.parameter.trim() !== '') ||
          (inv.result && inv.result.trim() !== '') ||
          (inv.unit && inv.unit.trim() !== '') ||
          (inv.ref_range && inv.ref_range.trim() !== '')
        );
        return [...nonEmptyRows, emptyRows[0]];
      }

      return prev;
    });
  }, []);

  const handleInvestigationEnterKey = useCallback((currentId) => {
    const currentInvestigation = investigations.find(inv => inv.id === currentId);

    // Always add a new row when clicking the add button, regardless of current row state
    setTimeout(() => ensureEmptyRow(), 100);
    
    // Show success message if parameter exists
    if (currentInvestigation && currentInvestigation.parameter && currentInvestigation.parameter.trim()) {
      message.success('New investigation row added');
    }
  }, [investigations, ensureEmptyRow]);

  const handleInvestigationSelect = useCallback((investigationId, selectedOption) => {
    const templateData = selectedOption.data;

    setInvestigations(prev => prev.map(inv =>
      inv.id === investigationId ? {
        ...inv,
        parameter: capitalizeFirstLetter(templateData.parameter),
        result: '',
        unit: templateData.unit || '',
        ref_range: templateData.ref_range || '',
        isNewParameter: false,
        templateId: templateData.id
      } : inv
    ));

    setTimeout(() => ensureEmptyRow(), 100);

    message.success(`Loaded template: ${templateData.parameter}`);
  }, [ensureEmptyRow]);

  const removeInvestigation = useCallback((id) => {
    setInvestigations(prev => {
      if (prev.length <= 1) {
        // Clear the last row instead of removing it
        message.info('Investigation cleared');
        return [{
          id: generateId(),
          parameter: '',
          result: '',
          unit: '',
          ref_range: '',
          isNewParameter: true,
          backendId: null
        }];
      }
      message.success('Investigation removed');
      return prev.filter(inv => inv.id !== id);
    });
  }, []);

  const investigationDragFromRef = useRef(null);
  const [investigationDragOver, setInvestigationDragOver] = useState(null);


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
      const isIncomplete = isInvestigationIncomplete(investigation);
      const errBorder = isIncomplete ? { outline: '2px solid #ffb3b3' } : {};

      const isFilled = (val) => !!(val?.trim?.());

      return (
        <div
          key={investigation.id}
          className={`investigation-table-row${investigationDragOver === _index ? ' investigation-table-row--drag-over' : ''}`}
          draggable
          onDragStart={(e) => { e.dataTransfer.effectAllowed = 'move'; handleDragStart(_index); }}
          onDragOver={(e) => { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; handleDragOver(_index); }}
          onDragLeave={() => setInvestigationDragOver(null)}
          onDrop={(e) => { e.preventDefault(); handleDrop(_index); }}
          onDragEnd={() => setInvestigationDragOver(null)}
        >
          {/* Drag handle */}
          <div className="investigation-drag-handle">
            <HolderOutlined />
          </div>

          {/* Type / Parameter */}
          <div className={`investigation-cell${isFilled(investigation.parameter) ? ' is-filled' : ''}`}
               style={isIncomplete && !investigation.parameter?.trim() ? errBorder : {}}>
            <AutoComplete
              value={investigation.parameter}
              options={investigationOptions}
              onSearch={(value) => {
                updateInvestigation(investigation.id, 'parameter', value);
                if (value.length >= 2) searchInvestigationTemplates(value);
              }}
              onSelect={(_value, option) => handleInvestigationSelect(investigation.id, option)}
              onChange={(value) => updateInvestigation(investigation.id, 'parameter', value)}
              onKeyPress={(e) => { if (e.key === 'Enter') handleInvestigationEnterKey(investigation.id); }}
              placeholder="Type"
              style={{ width: '100%', height: '100%' }}
            />
          </div>

          {/* Ref. Range */}
          <div className={`investigation-cell${isFilled(investigation.ref_range) ? ' is-filled' : ''}`}
               style={isIncomplete && !investigation.ref_range?.trim() ? errBorder : {}}>
            <Input
              value={investigation.ref_range}
              onChange={(e) => updateInvestigation(investigation.id, 'ref_range', e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') handleInvestigationEnterKey(investigation.id); }}
              placeholder="0.6 - 1.3"
            />
          </div>

          {/* Unit */}
          <div className={`investigation-cell${isFilled(investigation.unit) ? ' is-filled' : ''}`}
               style={isIncomplete && !investigation.unit?.trim() ? errBorder : {}}>
            <Input
              value={investigation.unit}
              onChange={(e) => updateInvestigation(investigation.id, 'unit', e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') handleInvestigationEnterKey(investigation.id); }}
              placeholder="MG/DL"
            />
          </div>

          {/* Result Today */}
          <div className={`investigation-cell${isFilled(investigation.result) ? ' is-filled' : ''}`}
               style={isIncomplete && !investigation.result?.trim() ? errBorder : {}}>
            <Input
              value={investigation.result}
              onChange={(e) => updateInvestigation(investigation.id, 'result', e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') handleInvestigationEnterKey(investigation.id); }}
              placeholder="1.4"
            />
          </div>

          {/* Past result (read-only) */}
          <div className="investigation-cell cell-past">
            <Input
              value={investigation.past_result || investigation.pastResult || ''}
              readOnly
              placeholder="—"
            />
          </div>

          {/* Delete */}
          <div className="investigation-cell cell-actions">
            <Tooltip title="Remove">
              <button
                className="investigation-delete-btn"
                onClick={() => removeInvestigation(investigation.id)}
                aria-label="Remove investigation"
              >
                <DeleteOutlined />
              </button>
            </Tooltip>
          </div>
        </div>
      );
    });
  }, [investigations, investigationOptions, investigationDragOver, isInvestigationIncomplete, updateInvestigation, searchInvestigationTemplates, handleInvestigationSelect, handleInvestigationEnterKey, removeInvestigation]);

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
            date={dayjs(history[i]?.created_at).format("D MMMM, YYYY")}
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
      const latest = res?.data?.[0]?.prescription;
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
        case 'summary':
          if (latest.summary?.length > 0) {
            setSummaries(latest.summary.filter(s => s && String(s).trim() !== ''));
            message.success("Past summary auto-selected");
          }
          break;
        case 'observations':
          if (latest.observations?.length > 0) {
            setObservations(latest.observations.filter(o => o && String(o).trim() !== ''));
            message.success("Past observations auto-selected");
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

  const _fetchPastMedicines = useCallback(async () => {
    if (!patient?.id) return;
    setPastMedsLoading(true);
    try {
      const res = await axios.get('/apiV1/prescription/', {
        params: { patient: patient.id, ordering: '-created_at' },
      });
      const records = (res?.data || []).map((record) => {
        const meds = record?.prescription?.prescription ?? [];
        return {
          date: moment(record?.created_at).format('D MMMM YYYY'),
          rawDate: record?.created_at,
          medicines: meds,
          prescriptionId: record?.id,
          prescriptionData: record?.prescription,
        };
      }).filter(r => r.medicines.length > 0);
      setPastMedsHistory(records);
    } catch (err) {
      message.error('Could not load past medicines');
    } finally {
      setPastMedsLoading(false);
    }
  }, [patient?.id]);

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
      setPastMedsHistory(records);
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
      const res = await axios.get(`/apiV1/patient/${id}/vitals/`);
      if (res?.data) {
        // Extract vitals from nested structure - backend returns { patient_id, patient_name, vitals: {...} }
        const vitalsData = res.data.vitals || res.data;
        setVitalSign(prev => ({
          ...prev,
          ...vitalsData,
          lmp: vitalsData.lmp || null,
          edo: vitalsData.edo || null,
        }));
      }
    } catch (err) {
      console.warn('[Vitals Fetch] Error:', err);

      if (err.response?.status !== 404) {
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
          const tempInF = tempUnit === '°C' ? (temp * 9/5) + 32 : temp;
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
      
      // Remove empty strings and nulls to keep payload clean
      Object.keys(vitalsToSave).forEach(key => {
        if (vitalsToSave[key] === '' || vitalsToSave[key] === null || vitalsToSave[key] === undefined) {
          delete vitalsToSave[key];
        }
      });
      
      // Remove unit fields if their corresponding value is not present
      // Backend validation requires value+unit pairs to be complete
      if (!vitalsToSave.weight) delete vitalsToSave.weight_unit;
      if (!vitalsToSave.height) delete vitalsToSave.height_unit;
      if (!vitalsToSave.temperature) delete vitalsToSave.temperature_unit;
      if (!vitalsToSave.head_circumference) delete vitalsToSave.head_circumference_unit;
      if (!vitalsToSave.waist) delete vitalsToSave.waist_unit;
      if (!vitalsToSave.hip) delete vitalsToSave.hip_unit;
      
      console.log('[Vitals Save] Payload:', JSON.stringify(vitalsToSave, null, 2));
      
      await axios.put(`/apiV1/patient/${patient.id}/vitals/`, vitalsToSave);
      console.log('[Vitals Saved] Successfully saved vitals to backend');
    } catch (error) {
      console.error('[Vitals Save Error]', error);
      console.error('[Vitals Save Error] Response:', error.response?.data);
      console.error('[Vitals Save Error] Status:', error.response?.status);
      console.error('[Vitals Save Error] Validation Errors:', JSON.stringify(error.response?.data?.errors, null, 2));
      
      // Retry with exponential backoff (max 3 retries)
      if (retryCount < 3) {
        const delay = Math.pow(2, retryCount) * 1000; // 1s, 2s, 4s
        console.log(`[Vitals Save] Retrying in ${delay}ms... (attempt ${retryCount + 1}/3)`);
        await new Promise(resolve => setTimeout(resolve, delay));
        isSavingVitalsRef.current = false;
        return _savePatientVitals(retryCount + 1);
      }
      
      throw error;
    } finally {
      isSavingVitalsRef.current = false;
    }
  }, [patient?.id, vitalSign]);

  // Auto-save vitals with debounce (100ms) - prevents data loss on refresh
  const vitalSaveDebounceRef = useRef(null);
  const lastSavedVitalsRef = useRef(null);
  const navigationTimeoutRef = useRef(null);

  // Cleanup navigation timeout on unmount
  useEffect(() => {
    return () => {
      if (navigationTimeoutRef.current) {
        clearTimeout(navigationTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!patient?.id) return;

    // Check if vitals actually changed from last save
    const currentVitalsJson = JSON.stringify(vitalSign);
    if (lastSavedVitalsRef.current === currentVitalsJson) return;

    // Check if any vital has data worth saving
    const hasVitalsToSave = vitalSign && (
      vitalSign.weight || vitalSign.height || vitalSign.temperature ||
      vitalSign.pulse || vitalSign.low_bp || vitalSign.high_bp ||
      vitalSign.spo2 || vitalSign.respiratory_rate || vitalSign.glucose_level ||
      vitalSign.head_circumference || vitalSign.waist || vitalSign.hip ||
      vitalSign.bmi || vitalSign.bsa || vitalSign.lmp || vitalSign.edo
    );

    if (!hasVitalsToSave) return;

    if (vitalSaveDebounceRef.current) {
      clearTimeout(vitalSaveDebounceRef.current);
    }

    vitalSaveDebounceRef.current = setTimeout(() => {
      _savePatientVitals().then(() => {
        lastSavedVitalsRef.current = JSON.stringify(vitalSign);
      }).catch(() => {
        // Silent fail - will retry on next change
      });
    }, 100);

    return () => {
      if (vitalSaveDebounceRef.current) {
        clearTimeout(vitalSaveDebounceRef.current);
      }
      if (navigationTimeoutRef.current) {
        clearTimeout(navigationTimeoutRef.current);
      }
    };
  }, [vitalSign, patient?.id, _savePatientVitals]);

  // Handle beforeunload to save pending vitals
  useEffect(() => {
    const handleBeforeUnload = (e) => {
      // Save pending vitals
      if (vitalSaveDebounceRef.current) {
        clearTimeout(vitalSaveDebounceRef.current);
        // Attempt synchronous save - note: can't truly await in beforeunload
        _savePatientVitals().catch(() => {});
      }

      // Note: We can't reliably await async in beforeunload
      e.preventDefault();
      e.returnValue = '';
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [_savePatientVitals]);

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
      summaryField,
      findingsField,
      observationField,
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
  }, [summaryField, findingsField, observationField, diagnosisField, symptomFieldValue, prescription, selectedDate, selectedFollowUp, days, adviceField, instructionField]);

  const _validateStep = useCallback(() => {
    const formState = {
      summaryField,
      findingsField,
      observationField,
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
  }, [summaryField, findingsField,observationField, diagnosisField, symptomFieldValue, prescription, selectedDate, selectedFollowUp, days, adviceField, instructionField]);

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

  let observationSuggestions = _.groupBy(
    prefilledObservations ?? [],
    (e) => e.data.symptomes_fk
  );
  let diagnosisSuggestions = _.groupBy(
    prefilledDiagnosis ?? [],
    (e) => e.data.symptomes_fk
  );

  function getMinimisedPrescription() {
    return {
      vital_sign: {
      ...vitalSign,
      weight_unit: vitalSign.weight_unit || "kg"
    },
      medical_history: (selectedMedicalHistoryMostUsed || [])
        .map(item => typeof item === 'string' ? item : (item.label || item.name || ''))
        .filter(item => item && item.trim && item.trim() !== ''),
      diagnosis: selectedDiagnosis?.map((e) => e?.symptomes),
      summary: summaries,
      prescription: prescription,
      instruction: instruction,
      lab_test: labTest,
      investigations: investigations?.filter(inv => inv.parameter && inv.parameter.trim()).map(inv => ({
        parameter: capitalizeFirstLetter(inv.parameter),
        result: inv.result,
        unit: inv.unit,
      })),
      next_follow_up: days
        ? `After ${days} days`
        : `On ${selectedDate?.format("DD MMM YYYY")}`,
      advice: advice,
      findings: findings,
      observations:observations,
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
    };
  }

  function handlePrintAndSave() {
    onSubmit(true, false);
  }

  async function handlePrint(prescriptionDetails, translations) {
    const { translatedPrescription, translatedAdvice, translatedInstruction } =
      translations;
    printPrescription({
      appointment_number: patient?.appointment_number,
      patient: patient,
      prescriptionDetails: {
        ...prescriptionDetails,
        prescription: translatedPrescription,
        advice: translatedAdvice,
        instruction: translatedInstruction,
      },
      date: format("D MMMM, YYYY"),
      selectedDoctorDetails: selectedDoctorDetails,
      selectedBranchDetails: selectedBranchDetails,
      settings: settings,
    });
  }

const handleSelectFollowUp = useCallback((value) => {
  setSelectedFollowUp(value);
  // Close accordion to show preview
  if (openSubSections.has('followup-date')) {
    toggleSubSection('followup-date');
  }
  if (value === -1) {
    const currentDate = selectedDate && dayjs(selectedDate).isValid()
      ? dayjs(selectedDate)
      : dayjs();

    setSelectedDate(currentDate);
    setFollowUpDateModal(true);
  }
}, [selectedDate, openSubSections, toggleSubSection]);

  const saveObservation = useCallback((e) => {
    e.preventDefault();
    const val = (observationField || '').trim();
    if (!val) return;
    const exists = (observations || []).some((s) => (s || '').trim().toLowerCase() === val.toLowerCase());
    if (exists) {
      message.info('Observation already added');
      setObservationField("");
      return;
    }
    const nextObservations = [...observations, val];
    setObservations(nextObservations);

    saveObservationToBackend(val);

    const merged = [...nextObservations, ...((observationTagList || []))].map(s => (s || '').trim()).filter(Boolean);
    const uniqueMerged = Array.from(new Set(merged));
    localStorage.setItem("observation-taglist", JSON.stringify(uniqueMerged));
    setObservationField("");

    triggerCascadingPredictionRef.current?.('observation');
  }, [observationField, observations, observationTagList, saveObservationToBackend]);

  const saveSummary = useCallback((e) => {
    e.preventDefault();
    const val = (summaryField || '').trim();
    if (!val) return;
    const exists = (summaries || []).some((s) => (s || '').trim().toLowerCase() === val.toLowerCase());
    if (exists) {
      message.info('Summary already added');
      setSummaryField("");
      return;
    }
    const nextSummaries = [...summaries, val];
    setSummaries(nextSummaries);
    const merged = [...nextSummaries, ...((summaryTagList || []))].map(s => (s || '').trim()).filter(Boolean);
    const uniqueMerged = Array.from(new Set(merged));
    localStorage.setItem("summary-taglist", JSON.stringify(uniqueMerged));
    setSummaryField("");
  }, [summaryField, summaries, summaryTagList]);

  const handleNavigatePostCompletion = useCallback((next = true) => {
    const storedDate = sessionStorage.getItem("filterDate") || location?.state?.filter_date;
    if (next) {
      navigate(`/patient-profile`, {
        state: {
          filter_date: storedDate,
          patientId: patient?.id,
        },
      });
    } else {
      navigate(`/patient-profile`, {
        state: {
          filter_date: storedDate,
          selectedTab: "Recent",
          patientId: patient?.id,
        },
      });
    }
  }, [navigate, patient, location?.state?.filter_date]);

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
            setPrefilledObservations(
              prefilledObservations?.filter(
                (e) => e?.data?.symptomes_fk !== symptom.id
              )
            );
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
  setPrefilledObservations,
  setPrefilledDiagnosis,
  setSymptomSeverityModalData,
  getSeverityText,
  enableSymptomPopup,
]);

  const _renderFindingsTags = useCallback(() => {
    const idsToExclude = new Set(
      findingsTagList.map(item => item)
    );

    const observationSuggestionsSet = new Set(
      Object.values(observationSuggestions).flatMap((items) =>
        items.map((item) => item.value)
      )
    );

    const filteredFindings = findings.filter(
      (finding) =>
        !idsToExclude.has(finding) &&
        !observationSuggestionsSet.has(finding)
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
  }, [findings, findingsTagList, observationSuggestions]);

  const _renderFindingsSuggestionTags = useCallback(() => {
    const result = [];

    Object.keys(observationSuggestions)?.forEach((key, _index) => {
      const filteredSuggestions = observationSuggestions[key]?.filter(
        (each) =>
          !findingsTagList?.some(
            (tag) => tag === each?.value || tag?.value === each?.value
          )
      );

      if (filteredSuggestions.length > 0) {
        filteredSuggestions.forEach((each) => {
          const valueToToggle = each?.value;
          const isSelected = findings?.some((item) => item === valueToToggle);
          result.push(
            <Tag
              key={`${key}-${valueToToggle}`}
              style={{ cursor: "pointer", display: "inline-flex", alignItems: "center" }}
              color={""}
              className={`th-pointer accordion-shared-chip findings-open-chip-tag ${isSelected ? "is-selected" : ""}`}
              closable={isSelected}
              onClose={(e) => {
                e.preventDefault();
                if (isSelected) {
                  setFindings(
                    findings.filter((item) => item !== valueToToggle)
                  );
                }
              }}
              onClick={() => {
                if (!isSelected) {
                  setFindings([...findings, valueToToggle]);
                }
              }}
            >
              {each?.value}
            </Tag>
          );
        });
      }
    });

    return result;
  }, [findings, observationSuggestions, findingsTagList]);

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
                  style={{ cursor: "pointer", fontSize: "14px", display: "inline-flex", alignItems: "center" }}
                  className={`th-pointer accordion-shared-chip findings-open-chip-tag ${isSelected ? "is-selected" : ""}`}
                  onClick={() => {
                    const valueToToggle = each?.value;
                    if (
                      selectedDiagnosis?.some(
                        (item) =>
                          item?.symptomes === valueToToggle ||
                          item?.value === valueToToggle
                      )
                    ) {
                      setSelectedDiagnosis(
                        selectedDiagnosis.filter(
                          (item) =>
                            item?.symptomes !== valueToToggle &&
                            item?.value !== valueToToggle
                        )
                      );
                    } else {
                      setSelectedDiagnosis([
                        ...selectedDiagnosis,
                        {
                          symptomes: valueToToggle,
                          id: each?.id,
                          value: each?.value,
                        },
                      ]);
                    }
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
            <span key={i} style={{ fontWeight: '800' }}>{part}</span>
          ) : (
            part
          )
        )}
      </span>
    );
  }

  const medicineOptions = options.map((opt) => ({
    value: opt.value,
    label: highlightMatch(opt.value, value),
    data: opt.data,
  }));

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

    const storedDate = sessionStorage.getItem("filterDate") || location?.state?.filter_date;

    navigate(`/patient-profile`, {
      state: {
        filter_date: storedDate,
        patientId: currentPatientId,
        selectedTab: 'Queue'
      }
    });
  }, [navigate, patient, location?.state?.filter_date]);

  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      if (diagnosticSearchField?.length > 2) {
        handleDiagnosticSearch(diagnosticSearchField);
      }
    }, 300);

    return () => clearTimeout(debounceTimer);
  }, [diagnosticSearchField, handleDiagnosticSearch]);

const handleMedicineSearch = async (searchTerm) => {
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

    const params = {
      doctor_id: doctorId,
    };
    if (searchTerm?.length) {
      params["search"] = searchTerm;
    }

    const response = await axios.get(`apiV1/medicine-catlog/`, { params });

    if (response.data && Array.isArray(response.data)) {
      setMedicineSearchResults(response.data);
      console.log('Medicine search results:', response.data);
    } else {
      setMedicineSearchResults([]);
    }
  } catch (error) {
    console.error("Error searching medicines:", error);
    message.error("Failed to search medicines");
    setMedicineSearchResults([]);
  } finally {
    setMedicineSearchLoading(false);
  }
};

  const handleCompositionSearch = async (searchTerm) => {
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
  };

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

  return (
    <div className="">
      {previewModal ? (

<PrescriptionViewStep
  appointment_number={patient?.appointment_number}
  patient={patient}
  doctor={dataValue?.dataState?.selectedDoctorDetails}
  vitalSigns={vitalSign}
  diagnosis={selectedDiagnosis?.map((e) => e?.symptomes)}
  summary={summaries}
  prescription={prescription}
  clinicDetails={dataValue?.dataState?.selectedBranchDetails}
  instruction={instruction}
  tests={labTest?.map((each) => each?.name)}
  investigations={(() => {
    const invArray = Array.isArray(investigations) ? investigations : [];

    const completeInvestigations = invArray.filter(inv => {
      return inv &&
        typeof inv === 'object' &&
        inv.parameter && inv.parameter.trim() !== '' &&
        inv.result && inv.result.trim() !== '' &&
        inv.unit && inv.unit.trim() !== '' &&
        inv.ref_range && inv.ref_range.trim() !== '';
    });

    return completeInvestigations;
  })()}
  findings={findings || []}
  observations={observations || []}
  medicinalNote={medicinalNote.show ? medicinalNote.note : null}
  symptoms={selectedSymptoms?.map((each) => {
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
  })}
  revisit={
    selectedFollowUp
      ? (selectedFollowUp !== -1
          ? getFollowUpDisplayText(selectedFollowUp, selectedDate)
          : `On ${selectedDate?.format("DD MMM YYYY (dddd)")}`)
      : "No Follow Up"
  }
  settings={settings}
  followupNote={followupNote}
  date={format("D MMMM, YYYY")}
  editAgain={() => {
    setPreviewModal(false);
  }}
  onSubmit={onSubmit}
  handlePrintAndSave={handlePrintAndSave}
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
        <div className="position-relative">
          <div className="th-br-8 py-2 px-3 details_card  mb-2 th-bg-grey-1 position-relative">
            <div className="d-flex">
              <div className="">
                <div style={{ width: "max-content" }}>
                  <Space>
                    {patient?.avatar ? (
                      <Avatar size={40} src={patient?.avatar} />
                    ) : (
                      <Avatar size={40} icon={<UserOutlined />} />
                    )}
                    <div>
                      <h5 className="mt-1 text-capitalize">
                        {[
                          patient?.prefix
                            ? mapPatientPrefix[patient?.prefix]
                            : "",
                          patient?.first_name ?? "",
                          patient?.last_name ?? "",
                        ]?.join(" ")}
                      </h5>
                    </div>
                  </Space>
                </div>
                <MyDesktop>
                  <Space>
                    {patient?.gender && (
                      <Tag
                        color="green"
                        className="mt-1 py-1"
                        style={{ textTransform: "capitalize" }}
                      >
                        {patient?.gender}
                      </Tag>
                    )}
                    {patient?.age && (
                      <Tag color="blue" className="mt-1 py-1">
                        {patient?.date_of_birth
                          ? calculateAge(patient?.date_of_birth)
                          : patient?.age}
                        {" Yrs"}
                      </Tag>
                    )}
                    {patient?.contact && (
                      <Tooltip title={"Click to call"}>
                        <a href={`tel:${patient?.contact}`}>
                          <Tag color="red" className="mt-1 py-1">
                            <PhoneOutlined /> {patient?.contact}
                          </Tag>
                        </a>
                      </Tooltip>
                    )}
                    {patient?.email && (
                      <Tooltip title="Email Patient">
                        <a href={`mailto:${patient?.email}`}>
                          <Tag color="cyan" className="mt-1 py-1">
                            <MailOutlined /> {patient?.email}
                          </Tag>
                        </a>
                      </Tooltip>
                    )}

                    {vitalSign?.medical_history && (
                      <Tooltip title="Medical History">
                        <Tag
                          color="white"
                          style={{ color: "#747474" }}
                          className="mt-1 py-1"
                        >
                          {vitalSign?.medical_history}
                        </Tag>
                      </Tooltip>
                    )}
                    {vitalSign?.allergy && (
                      <Tooltip title="Allergy">
                        <Tag
                          color="white"
                          style={{ color: "#747474" }}
                          className="mt-1 py-1"
                        >
                          {vitalSign?.allergy}
                        </Tag>
                      </Tooltip>
                    )}
                  </Space>
                </MyDesktop>
              </div>
            </div>
          </div>
          <div className="quick-actions-container d-flex justify-content-between align-items-center flex-wrap mb-2">
            <Space wrap>
              {!templateSelected && (
                <Tag
                  className="th-14 py-1 th-br-5 th-pointer"
                  color="volcano"
                  icon={<FilePdfOutlined />}
                  onClick={() => {
                    setTemplateDrawer(true);
                  }}
                >
                  Use Template
                </Tag>
              )}
              <Tag
                className="th-14 py-1 th-br-5 th-pointer"
                onClick={() => setPaymentModal(true)}
                icon={<DollarCircleOutlined />}
              >
                View Payment
              </Tag>
              <Tag
                className="th-14 py-1 th-br-5 th-pointer"
                color="purple"
                icon={<i className="fas fa-skull-crossbones pr-2"></i>}
                onClick={() => {
                  setShowAnatomyDrawer(true);
                }}
              >
                Anatomy
              </Tag>
              <Tag
                onClick={() => {
                  setHistoryModal(true);
                  fetchPrescriptionHistory({
                    patient: patient?.id,
                    doctor: dataValue?.dataState?.selectedDoctor,
                  });
                }}
                color="cyan"
                className="th-14 py-1 th-br-5 th-pointer"
                icon={<HistoryOutlined />}
              >
                History
              </Tag>
            </Space>
            <Space>
              <Button
                className="mt-2"
                icon={<SettingOutlined />}
                onClick={openEmrSettingsDrawer}
              >
                EMR Settings
              </Button>
              <Popconfirm
                title="Save changes as draft before exiting?"
                okText="Yes, Save Draft"
                cancelText="No, Exit Without Saving"
                onConfirm={async () => {
                  await saveDraft();
                  handleExitWithoutSaving();
                }}
                onCancel={handleExitWithoutSaving}
              >
                <Button className="mt-2" icon={<LogoutOutlined />} danger>
                  Exit
                </Button>
              </Popconfirm>
            </Space>
          </div>

          <div className="d-flex" style={{ height: "calc(100vh - 244px)" }}>
            {false && (
            <div className="pr-2 sidebar-nav-container">
              <div className="sidebar-nav">
                <div
                  className={`sidebar-nav-item ${activeSection === 'clinic-notes' || ['medical-history', 'vital-signs', 'complaints', 'summary', 'diagnosis', 'findings', 'observations-sub'].includes(activeSection) ? 'active' : ''}`}
                  onClick={() => scrollToSection('clinic-notes')}
                >
                  <p><i className="fas fa-notes-medical sidebar-nav-icon"></i></p>
                  <p>Clinic Notes</p>
                </div>

                <div className={`sidebar-nav-child-container ${activeSection === 'clinic-notes' || ['medical-history', 'vital-signs', 'complaints', 'summary', 'diagnosis', 'findings', 'observations-sub'].includes(activeSection) ? 'expanded' : ''}`}>
                  {getEmrSetting('history', 'show') && (
                    <div
                      className={`sidebar-nav-child-item ${activeSection === 'medical-history' ? 'active' : ''}`}
                      onClick={() => scrollToSection('clinic-notes', 'medical-history')}
                    >
                      <i className="fas fa-notes-medical sidebar-nav-child-icon"></i>
                      Medical History
                    </div>
                  )}
                  {getEmrSetting('vitals', 'show') && (
                    <div
                      className={`sidebar-nav-child-item ${activeSection === 'vital-signs' ? 'active' : ''}`}
                      onClick={() => scrollToSection('clinic-notes', 'vital-signs')}
                    >
                      <i className="fas fa-heartbeat sidebar-nav-child-icon"></i>
                      Vitals Signs
                    </div>
                  )}
                  {getEmrSetting('symptoms', 'show') &&
                    <div
                      className={`sidebar-nav-child-item ${activeSection === 'complaints' ? 'active' : ''}`}
                      onClick={() => scrollToSection('clinic-notes', 'complaints')}
                    >
                      <p><i className="fas fa-file-medical sidebar-nav-child-icon"></i></p>
                      <p>Complaints</p>
                    </div>
                  }
                  {getEmrSetting('observations', 'show') && (
                    <div
                      className={`sidebar-nav-child-item ${activeSection === 'findings' ? 'active' : ''}`}
                      onClick={() => scrollToSection('clinic-notes', 'findings')}
                    >
                      <i className="fas fa-binoculars sidebar-nav-child-icon"></i>
                      Findings
                    </div>
                  )}
                  {getEmrSetting('diagnosis', 'show') && (
                    <div
                      className={`sidebar-nav-child-item ${activeSection === 'diagnosis' ? 'active' : ''}`}
                      onClick={() => scrollToSection('clinic-notes', 'diagnosis')}
                    >
                      <i className="fas fa-stethoscope sidebar-nav-child-icon"></i>
                      Diagnosis
                    </div>
                  )}

                  {getEmrSetting('summary', 'show') && (
                    <div
                      className={`sidebar-nav-child-item ${activeSection === 'summary' ? 'active' : ''}`}
                      onClick={() => scrollToSection('clinic-notes', 'summary')}
                    >
                      <i className="fas fa-notes-medical sidebar-nav-child-icon"></i>
                      Summary
                    </div>
                  )}

                  {getEmrSetting('observations', 'show') && (
                    <div
                      className={`sidebar-nav-child-item ${activeSection === 'observations-sub' ? 'active' : ''}`}
                      onClick={() => scrollToSection('clinic-notes', 'observations-sub')}
                    >
                      <i className="fas fa-eye sidebar-nav-child-icon"></i>
                      Observations
                    </div>
                  )}
                </div>

                {getEmrSetting('medicines', 'show') && (
                  <div
                    className={`sidebar-nav-item ${activeSection === 'medicines' || ['medicine-list', 'medicine-notes'].includes(activeSection) ? 'active' : ''}`}
                    onClick={() => scrollToSection('medicines')}
                  >
                    <i className="fas fa-pills sidebar-nav-icon"></i>
                    Medicines
                    {prescription.some(med => isMedicineIncomplete(med)) && (
                      <i
                        className="fas fa-exclamation-triangle"
                        style={{
                          color: '#f39c12',
                          fontSize: '12px',
                          marginLeft: '8px',
                          animation: 'pulse 2s infinite'
                        }}
                        title="Some medicines are incomplete"
                      ></i>
                    )}
                  </div>
                )}

                {getEmrSetting('medicines', 'show') && (
                  <div className={`sidebar-nav-child-container ${activeSection === 'medicines' || ['medicine-list', 'medicine-notes'].includes(activeSection) ? 'expanded' : ''}`}>
                    <div
                      className={`sidebar-nav-child-item ${activeSection === 'medicine-list' ? 'active' : ''}`}
                      onClick={() => scrollToSection('medicines', 'medicine-list')}
                    >
                      <i className="fas fa-list-ul sidebar-nav-child-icon"></i>
                      Medicine List
                    </div>
                  </div>
                )}

                {getEmrSetting('diagnostics', 'show') && (
                  <div
                    className={`sidebar-nav-item ${activeSection === 'investigations' ? 'active' : ''}`}
                    onClick={() => scrollToSection('investigations')}
                  >
                    <i className="fas fa-flask sidebar-nav-icon"></i>
                    Investigation
                    {investigations.some(inv => isInvestigationIncomplete(inv)) && (
                      <i
                        className="fas fa-exclamation-triangle"
                        style={{
                          color: '#f39c12',
                          fontSize: '12px',
                          marginLeft: '8px',
                          animation: 'pulse 2s infinite'
                        }}
                        title="Some investigations are incomplete"
                      ></i>
                    )}
                  </div>
                )}

                {getEmrSetting('next_follow_up', 'show') && (
                  <div
                    className={`sidebar-nav-item ${activeSection === 'follow-up' || ['followup-date', 'advice', 'instructions'].includes(activeSection) ? 'active' : ''}`}
                    onClick={() => scrollToSection('follow-up')}
                  >
                    <i className="fas fa-calendar-check sidebar-nav-icon"></i>
                    Follow Up
                  </div>
                )}

                {getEmrSetting('next_follow_up', 'show') && (
                  <div className={`sidebar-nav-child-container ${activeSection === 'follow-up' || ['followup-date', 'advice', 'instructions'].includes(activeSection) ? 'expanded' : ''}`}>
                    <div
                      className={`sidebar-nav-child-item ${activeSection === 'followup-date' ? 'active' : ''}`}
                      onClick={() => scrollToSection('follow-up', 'followup-date')}
                    >
                      <i className="fas fa-calendar-day sidebar-nav-child-icon"></i>
                      Next Visit Date
                    </div>
                    {getEmrSetting('advice', 'show') && (
                      <div
                        className={`sidebar-nav-child-item ${activeSection === 'advice' ? 'active' : ''}`}
                        onClick={() => scrollToSection('follow-up', 'advice')}
                      >
                        <i className="fas fa-comment-medical sidebar-nav-child-icon"></i>
                        Advice
                      </div>
                    )}
                    {getEmrSetting('instructions', 'show') && (
                      <div
                        className={`sidebar-nav-child-item ${activeSection === 'instructions' ? 'active' : ''}`}
                        onClick={() => scrollToSection('follow-up', 'instructions')}
                      >
                        <i className="fas fa-clipboard-list sidebar-nav-child-icon"></i>
                        Instructions
                      </div>
                    )}
                  </div>
                )}

                {getEmrSetting('diagnostics', 'show') && (
                  <div
                    className={`sidebar-nav-item ${activeSection === 'diagnostic' || ['diagnostic-tests'].includes(activeSection) ? 'active' : ''}`}
                    onClick={() => scrollToSection('diagnostic')}
                  >
                    <i className="fas fa-vial sidebar-nav-icon"></i>
                    Diagnostic
                  </div>
                )}

                {getEmrSetting('diagnostics', 'show') && (
                  <div className={`sidebar-nav-child-container ${activeSection === 'diagnostic' || ['diagnostic-tests'].includes(activeSection) ? 'expanded' : ''}`}>
                    <div
                      className={`sidebar-nav-child-item ${activeSection === 'diagnostic-tests' ? 'active' : ''}`}
                      onClick={() => scrollToSection('diagnostic', 'diagnostic-tests')}
                    >
                      <i className="fas fa-microscope sidebar-nav-child-icon"></i>
                      Medical Tests
                    </div>
                  </div>
                )}

                <div className="mt-4">
                  <Button
                    onClick={handleSubmit}
                    type="primary"
                    icon={<SendOutlined />}
                    block
                    disabled={areAllEmrSettingsDisabled()}
                  >
                    Preview & Submit
                  </Button>
                </div>
              </div>
            </div>
            )}

            <div className="emr-timeline-layout">
              {/* Left Timeline Column (Fixed) */}
              <div className="emr-visits-timeline" style={{ position: 'sticky', top: 0 }}>
                <div className="emr-timeline-line"></div>
                
                {/* Current Visit Node */}
                <div className="emr-timeline-node current-node" style={{ marginTop: '10px' }}>
                  <div className="emr-timeline-date-circle active">
                    <div className="date-text-block">
                      <span className="date-day">{dayjs().format('DD')}</span>
                      <span className="date-month">{dayjs().format('MMM')}</span>
                      <span className="date-year">{dayjs().format('YYYY')}</span>
                    </div>
                  </div>
                </div>

                {/* Past Visit Nodes — 34px gap between each card */}
                <div className="emr-timeline-node past-node" style={{ marginTop: '34px' }}>
                  <div className="emr-timeline-date-circle">
                    <div className="date-text-block">
                      <span className="date-day">{dayjs().subtract(4, 'day').format('DD')}</span>
                      <span className="date-month">{dayjs().subtract(4, 'day').format('MMM')}</span>
                      <span className="date-year">{dayjs().subtract(4, 'day').format('YYYY')}</span>
                    </div>
                  </div>
                </div>

                <div className="emr-timeline-node past-node" style={{ marginTop: '34px' }}>
                  <div className="emr-timeline-date-circle">
                    <div className="date-text-block">
                      <span className="date-day">{dayjs().subtract(9, 'day').format('DD')}</span>
                      <span className="date-month">{dayjs().subtract(9, 'day').format('MMM')}</span>
                      <span className="date-year">{dayjs().subtract(9, 'day').format('YYYY')}</span>
                    </div>
                  </div>
                </div>

                <div className="emr-timeline-node past-node" style={{ marginTop: '34px' }}>
                  <div className="emr-timeline-date-circle">
                    <div className="date-text-block">
                      <span className="date-day">{dayjs().subtract(14, 'day').format('DD')}</span>
                      <span className="date-month">{dayjs().subtract(14, 'day').format('MMM')}</span>
                      <span className="date-year">{dayjs().subtract(14, 'day').format('YYYY')}</span>
                    </div>
                  </div>
                </div>

                <button className="emr-timeline-view-more" onClick={() => setHistoryModal(true)}>
                  View More <CaretDownOutlined style={{ fontSize: '10px' }} />
                </button>
              </div>

              {/* Right Accordions Column (Scrollable) */}
              <div className="scrollable-content-container emr-accordions-column" style={{ flex: 1, paddingLeft: '10px' }}>
                <div
                  ref={scrollContainerRef}
                  className="scroll-spy-container"
                >
                  <div id="clinic-notes" ref={clinicNotesRef} className="section-container">
                  <h4 className="section-title">Clinic Notes</h4>

                {getEmrSetting('history', 'show') && (
                  <EMRMedicalHistoryAccordion
                    ref={medicalHistoryRef}
                    isOpen={openSubSections.has("medical-history")}
                    onToggle={() => toggleSubSection('medical-history')}
                    onClose={(e) => {
                      closeSubSection(e, 'medical-history');
                      

                      const sectionOrder = [
                        { id: 'vital-signs', setting: 'vitals' },
                        { id: 'complaints', setting: 'symptoms' },
                        { id: 'findings', setting: 'observations' },
                        { id: 'diagnosis', setting: 'diagnosis' },
                        { id: 'summary', setting: 'summary' },
                        { id: 'medicines', setting: 'medicines' },
                        { id: 'investigations', setting: 'diagnostics' },
                        { id: 'advice', setting: 'advice' },
                        { id: 'diagnostic-tests', setting: 'diagnostics' }
                      ];
                      
                      const nextSection = sectionOrder.find(s => getEmrSetting(s.setting, 'show'));
                      if (nextSection) {
                        setOpenSubSections(prev => new Set([...prev, nextSection.id]));
                      }
                    }}
                    searchValue={medicalHistorySearch}
                    onSearchChange={setMedicalHistorySearch}
                    searchSuggestions={allChips}
                    onGlobalSearch={searchMedicalHistoryGlobal}
                    globalSearchResults={globalSearchResults}
                    isSearching={isSearching}
                    catalogLoading={catalogLoading}
                    onSearchSubmit={(chipData) => {

                      const newChip = typeof chipData === 'object' && chipData !== null
                        ? {
                            id: chipData.id || `custom_${Date.now()}`,
                            label: chipData.label || chipData,
                            category_id: chipData.category_id || null
                          }
                        : {
                            id: `custom_${Date.now()}`,
                            label: chipData,
                            category_id: null
                          };
                      
                      setSelectedMedicalHistoryMostUsed(prev => {
                        const exists = prev.some(p => 
                          (typeof p === 'object' ? p.label : p) === newChip.label
                        );
                        if (exists) return prev;
                        return [...prev, newChip];
                      });
                      message.success(`Added "${newChip.label}" to Most Used`);
                    }}
                    onClearAll={async () => {

                      const hideLoading = message.loading("Clearing Medical History...", 0);
                      

                      try {
                        const payload = {
                          most_used: [],
                          groups: selectedMedicalHistoryGroups.map(group => {
                            if (typeof group === 'object' && group !== null) {
                              return {
                                category_id: group.category_id || group.id || group,
                                is_active: group.is_active !== undefined ? group.is_active : true
                              };
                            }
                            return { category_id: group, is_active: true };
                          }),
                          timestamp: new Date().toISOString()
                        };
                        await axios.post(`/apiV1/medical-history-config/${selectedDoctor}/`, payload);
                        

                        setSelectedMedicalHistoryMostUsed([]);
                        setSavedMedicalHistoryMostUsed([]);
                        setSelectedMedicalHistoryGroups([]);
                        setMedicalHistorySearch("");
                        setMedicalHistorySearchResults([]);
                        setT2dmModalOpen(false);
                        setMedicalHistoryT2dmDetail({
                          durationSince: null,
                          secondaryYesNo: null,
                          notes: "",
                        });
                        setAllergicInformationModalOpen(false);
                        setMedicalHistoryAllergicInformationDetail({
                          severity: null,
                          notes: "",
                        });
                        

                        prevMedicalHistoryMostUsedRef.current = [];
                        prevMedicalHistoryGroupsRef.current = [];
                        hasUnsavedMedicalHistoryChangesRef.current = false;
                        
                        hideLoading();
                        message.success("Medical History cleared and saved");
                      } catch (error) {
                        hideLoading();
                        console.error("Failed to clear Medical History:", error);
                        message.error("Failed to clear Medical History from server");
                      }
                    }}
                    onPastHistory={() => {
                      autoSelectFromHistory('medical-history');
                    }}
                    previewItems={savedMedicalHistoryMostUsed}
                    onRemoveChip={async (chip) => {
                      const chipLabel = typeof chip === 'object' && chip !== null ? chip.label : chip;

                      const newMostUsed = selectedMedicalHistoryMostUsed.filter(item => {
                        const itemLabel = typeof item === 'object' ? item.label : item;
                        return itemLabel !== chipLabel;
                      });
                      setSelectedMedicalHistoryMostUsed(newMostUsed);
                      setSavedMedicalHistoryMostUsed(newMostUsed);
                      

                      try {
                        const formattedMostUsed = newMostUsed.map(item => {
                          if (typeof item === 'object' && item !== null) {
                            return {
                              id: item.id || `custom_${Date.now()}`,
                              label: item.label || 'Unknown',
                              category_id: item.category_id || null
                            };
                          }
                          return {
                            id: `custom_${Date.now()}`,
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
                          return { category_id: group, is_active: true };
                        });
                        
                        const payload = {
                          most_used: formattedMostUsed,
                          groups: formattedGroups,
                          timestamp: new Date().toISOString()
                        };
                        await axios.post(`/apiV1/medical-history-config/${selectedDoctor}/`, payload);
                        

                        prevMedicalHistoryMostUsedRef.current = [...newMostUsed];
                        message.success(`Removed "${chipLabel}"`);
                      } catch (error) {
                        console.error("Failed to save after chip removal:", error);
                        message.error("Failed to save changes. Please try again.");
                      }
                    }}
                    medicalHistorySaving={medicalHistorySaving}
                    onEditChip={(index, newValue) => {
                      const update = (prev) => prev.map((item, i) => {
                        if (i !== index) return item;
                        if (typeof item === 'string') return newValue;
                        return { ...item, label: newValue, name: newValue };
                      });
                      setSelectedMedicalHistoryMostUsed(update);
                      setSavedMedicalHistoryMostUsed(update);
                    }}
                  >
    <div className="medical-history-open-panel">
        <div className="medical-history-open-panel-main">
          <EMRAccordionChipGroup
            title="Most used"
            variant="most-used"
            items={selectedMedicalHistoryMostUsed.map(item => {
              const isObject = typeof item === 'object' && item !== null;
              const id = isObject ? (item.id || item.name || JSON.stringify(item)) : item;
              const label = isObject ? (item.name || item.label || item.id || JSON.stringify(item)) : item;
              return { id, label };
            })}
            selectedItems={selectedMedicalHistoryMostUsed}
            searchFilter={medicalHistorySearch}
            getKey={(item) => item.id}
            getLabel={(item) => item.label}
            loading={medicalHistoryConfigLoading}
            onClick={async (item) => {
              const chipLabel = item.label || item;

              const newMostUsed = selectedMedicalHistoryMostUsed.filter(i => {
                const iLabel = typeof i === 'object' ? i.label : i;
                return iLabel !== chipLabel;
              });
              setSelectedMedicalHistoryMostUsed(newMostUsed);
              setSavedMedicalHistoryMostUsed(newMostUsed);
              

              try {
                const formattedMostUsed = newMostUsed.map(item => {
                  if (typeof item === 'object' && item !== null) {
                    return {
                      id: item.id || `custom_${Date.now()}`,
                      label: item.label || 'Unknown',
                      category_id: item.category_id || null
                    };
                  }
                  return {
                    id: `custom_${Date.now()}`,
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
                  return { category_id: group, is_active: true };
                });
                
                const payload = {
                  most_used: formattedMostUsed,
                  groups: formattedGroups,
                  timestamp: new Date().toISOString()
                };
                await axios.post(`/apiV1/medical-history-config/${selectedDoctor}/`, payload);
                prevMedicalHistoryMostUsedRef.current = [...newMostUsed];
                message.success(`Removed "${chipLabel}"`);
              } catch (error) {
                console.error("Failed to save after chip removal:", error);
                message.error("Failed to save changes. Please try again.");
              }
            }}
          />
        </div>

        <div className="medical-history-quick-add-footer">
          <EMRAccordionChipGroup
            variant="quick-add"
            title="Categories"
            items={categories.length > 0 ? categories.map(cat => ({
              id: cat.key,
              label: cat.label,
              has_special_modal: cat.has_special_modal
            })) : MEDICAL_HISTORY_GROUPS.map(item => {
              const isObject = typeof item === 'object' && item !== null;
              const id = isObject ? (item.id || item.name || JSON.stringify(item)) : item;
              const label = isObject ? (item.name || item.label || item.id || JSON.stringify(item)) : item;
              return { id, label };
            })}
            selectedItems={selectedMedicalHistoryGroups}
            onToggle={(item) => handleMedicalHistoryGroupClick(item.label)}
            showHeader={false}
            getKey={(item) => item.id}
            getLabel={(item) => item.label}
            loading={catalogLoading || medicalHistoryConfigLoading}
          />
        </div>

        <AddNewQuestionModal
          open={showAddQuestionModal}
          onClose={() => {
            setShowAddQuestionModal(false);
            setAddQuestionChipLabel("");
          }}
          categories={categories.length > 0 ? categories : []}
          loading={catalogLoading}
          onSearch={searchMedicalHistoryGlobal}
          onSubmit={(payload) => {
            console.log("Modal submitted with payload:", payload);
            console.log("addQuestionInitialCategory:", addQuestionInitialCategory);
            

            // - Most categories: { selectedItems: [...] }
            // - Surgical History: { surgicalAnswer: "Yes"/"No"/"Don't know" }
            let rawItems = payload?.selectedItems;
            

            if (!rawItems && payload?.surgicalAnswer) {
              rawItems = [payload.surgicalAnswer];
            }
            

            if (!rawItems) {
              rawItems = payload;
            }
            

            const categoryDisplayName = payload?.categoryLabel || addQuestionInitialCategory;
            

            const itemsArray = Array.isArray(rawItems) ? rawItems : 
                              rawItems ? [rawItems] : [];
            
            if (itemsArray.length > 0) {
              setSelectedMedicalHistoryMostUsed(prev => {

                const formattedItems = itemsArray.map(item => {
                  const itemStr = typeof item === 'string' ? item : 
                                 item?.label || item?.name || String(item);

                  const normalizedStr = itemStr?.toLowerCase().replace(/[_']/g, '');
                  if (['yes', 'no', 'dontknow'].includes(normalizedStr)) {

                    const displayMap = {
                      'yes': 'Yes',
                      'no': 'No',
                      'dontknow': "Don't know"
                    };
                    const displayStr = displayMap[normalizedStr];
                    const formatted = `${categoryDisplayName}(${displayStr})`;
                    console.log("Formatted item:", formatted);
                    return formatted;
                  }
                  return itemStr;
                });
                

                const isCategoryWithAnswer = formattedItems.some(item => {
                  const match = item.match(/^(.+)\((Yes|No|Don't know)\)$/);
                  return match !== null;
                });
                
                let updatedPrev = prev;
                if (isCategoryWithAnswer) {

                  const newItemCategory = formattedItems[0].replace(/\s*\([^)]+\)$/, '');

                  updatedPrev = prev.filter(item => !item.startsWith(newItemCategory + '('));
                }
                

                const newItems = formattedItems.filter(item => !updatedPrev.includes(item));
                console.log("Adding new formatted items to Most Used:", newItems);
                message.success(`${newItems.length > 0 ? 'Updated' : 'Added'} ${formattedItems[0]}`);
                return [...updatedPrev, ...newItems];
              });
            }
            setShowAddQuestionModal(false);
            setAddQuestionChipLabel("");
          }}
          initialCategory={addQuestionInitialCategory}
          chipLabel={addQuestionChipLabel}
        />

        <MedicalHistoryT2DMModal
          open={t2dmModalOpen}
          onClose={() => setT2dmModalOpen(false)}
          initialValues={medicalHistoryT2dmDetail}
          onSave={handleT2dmModalSave}
          onDelete={handleT2dmModalDelete}
        />

        <MedicalHistoryAllergicInformationModal
          open={allergicInformationModalOpen}
          onClose={() => setAllergicInformationModalOpen(false)}
          initialValues={medicalHistoryAllergicInformationDetail}
          onSave={handleAllergicInformationModalSave}
          onDelete={handleAllergicInformationModalDelete}
        />

        <MedicalHistoryHypertensionModal
          open={hypertensionModalOpen}
          onClose={() => setHypertensionModalOpen(false)}
          initialValues={medicalHistoryHypertensionDetail}
          onSave={handleHypertensionModalSave}
          onDelete={handleHypertensionModalDelete}
        />

        <MedicalHistoryDrinkingWaterModal
          open={drinkingWaterModalOpen}
          onClose={() => setDrinkingWaterModalOpen(false)}
          initialValues={medicalHistoryDrinkingWaterDetail}
          onSave={handleDrinkingWaterModalSave}
          onDelete={handleDrinkingWaterModalDelete}
        />

        <MedicalHistoryDiabetesMellitusModal
          open={diabetesMellitusModalOpen}
          onClose={() => setDiabetesMellitusModalOpen(false)}
          initialValues={medicalHistoryDiabetesMellitusDetail}
          onSave={handleDiabetesMellitusModalSave}
          onDelete={handleDiabetesMellitusModalDelete}
        />

        <MedicalHistoryStomachPainModal
          open={stomachPainModalOpen}
          onClose={() => setStomachPainModalOpen(false)}
          initialValues={medicalHistoryStomachPainDetail}
          onSave={handleStomachPainModalSave}
          onDelete={handleStomachPainModalDelete}
        />
      </div>
    </EMRMedicalHistoryAccordion>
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
          

          const sectionOrder = [
            { id: 'complaints', setting: 'symptoms' },
            { id: 'findings', setting: 'observations' },
            { id: 'diagnosis', setting: 'diagnosis' },
            { id: 'summary', setting: 'summary' },
            { id: 'medicines', setting: 'medicines' },
            { id: 'investigations', setting: 'diagnostics' },
            { id: 'advice', setting: 'advice' },
            { id: 'diagnostic-tests', setting: 'diagnostics' }
          ];
          
          const nextSection = sectionOrder.find(s => getEmrSetting(s.setting, 'show'));
          if (nextSection) {
            setOpenSubSections(prev => new Set([...prev, nextSection.id]));
          }
        }}
        actions={
          <Button
            type="default"
            className="vital-signs-settings-btn"
            shape="circle"
            icon={<SettingOutlined />}
            onClick={openVitalSettingsModal}
            aria-label="Vitals settings"
          />
        }
        collapsedActions={
          (vitalSign.weight || vitalSign.height || vitalSign.temperature || vitalSign.pulse || vitalSign.respiratory_rate || vitalSign.spo2 || vitalSign.low_bp || vitalSign.high_bp || vitalSign.glucose_level || vitalSign.head_circumference || vitalSign.waist || vitalSign.hip || vitalSign.blood_group || vitalSign.allergy || vitalSign.medical_history || vitalSign.bmi || vitalSign.bsa || vitalSign.waist_hip || vitalSign.quicki || vitalSign.child || vitalSign.meld || vitalSign.egfr || vitalSign.lmp || vitalSign.edo || vitalSign.menstrual || vitalSign.temperature_method || vitalSign.bp_position) ? (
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
                vitalsForm?.resetFields();
              }}
            >
              Clear all
            </Button>
          ) : null
        }
        ariaLabel="Close vitals section"
      />
    }
    collapsedContent={
      (() => {

        const chips = [];
        

        if (vitalSign.weight !== "" && vitalSign.weight != null) {
          const unit = vitalSign.weight_unit ? ` ${vitalSign.weight_unit}` : "";
          chips.push({ label: 'Weight', value: `${vitalSign.weight}${unit}` });
        }
        if (vitalSign.height !== "" && vitalSign.height != null) {
          const unit = vitalSign.height_unit ? ` ${vitalSign.height_unit}` : "";
          chips.push({ label: 'Height', value: `${vitalSign.height}${unit}` });
        }
        if (vitalSign.temperature !== "" && vitalSign.temperature != null) {
          const unit = vitalSign.temperature_unit ? ` ${vitalSign.temperature_unit}` : "";
          chips.push({ label: 'Temperature', value: `${vitalSign.temperature}${unit}` });
        }
        if (vitalSign.pulse !== "" && vitalSign.pulse != null) {
          chips.push({ label: 'Pulse', value: `${vitalSign.pulse} bpm` });
        }
        if (vitalSign.respiratory_rate !== "" && vitalSign.respiratory_rate != null) {
          chips.push({ label: 'RR', value: `${vitalSign.respiratory_rate} bpm` });
        }
        if (vitalSign.spo2 !== "" && vitalSign.spo2 != null) {
          chips.push({ label: 'SpO2', value: `${vitalSign.spo2}%` });
        }
        if (vitalSign.low_bp !== "" && vitalSign.low_bp != null && 
            vitalSign.high_bp !== "" && vitalSign.high_bp != null) {
          const unit = vitalSign.bp_unit ? ` ${vitalSign.bp_unit}` : "";
          chips.push({ label: 'BP', value: `${vitalSign.low_bp}/${vitalSign.high_bp}${unit}` });
        }
        if (vitalSign.glucose_level !== "" && vitalSign.glucose_level != null) {
          chips.push({ label: 'Glucose', value: `${vitalSign.glucose_level} mg/dL` });
        }
        if (vitalSign.head_circumference !== "" && vitalSign.head_circumference != null) {
          const unit = vitalSign.head_circumference_unit ? ` ${vitalSign.head_circumference_unit}` : "";
          chips.push({ label: 'Head Circ', value: `${vitalSign.head_circumference}${unit}` });
        }
        if (vitalSign.waist !== "" && vitalSign.waist != null) {
          const unit = vitalSign.waist_unit ? ` ${vitalSign.waist_unit}` : "";
          chips.push({ label: 'Waist', value: `${vitalSign.waist}${unit}` });
        }
        if (vitalSign.hip !== "" && vitalSign.hip != null) {
          const unit = vitalSign.hip_unit ? ` ${vitalSign.hip_unit}` : "";
          chips.push({ label: 'Hip', value: `${vitalSign.hip}${unit}` });
        }

        if (vitalSign.temperature_method && vitalSign.temperature_method !== "") {
          const methodLabels = {
            axillary: "Axillary",
            oral: "Oral",
            tympanic: "Tympanic",
            temporal: "Temporal",
            rectal: "Rectal"
          };
          chips.push({ label: 'Temp Method', value: methodLabels[vitalSign.temperature_method] || vitalSign.temperature_method });
        }
        if (vitalSign.bp_position && vitalSign.bp_position !== "") {
          chips.push({ label: 'BP Position', value: vitalSign.bp_position === "sitting" ? "Sitting" : "Standing" });
        }
        if (vitalSign.menstrual !== "" && vitalSign.menstrual != null) {
          chips.push({ label: 'Menstrual', value: `${vitalSign.menstrual} days` });
        }
        if (vitalSign.blood_group && vitalSign.blood_group !== "") {
          chips.push({ label: 'Blood Group', value: vitalSign.blood_group.toUpperCase() });
        }
        if (vitalSign.allergy && vitalSign.allergy !== "") {
          chips.push({ label: 'Allergy', value: vitalSign.allergy });
        }
        if (vitalSign.medical_history && vitalSign.medical_history !== "") {
          const historyItems = Array.isArray(vitalSign.medical_history) 
            ? vitalSign.medical_history 
            : vitalSign.medical_history.split(",").filter(h => h.trim());
          if (historyItems.length > 0) {
            chips.push({ label: 'Medical History', value: `${historyItems.length} items` });
          }
        }
        

        if (vitalSign.bmi !== "" && vitalSign.bmi != null) {
          chips.push({ label: 'BMI', value: vitalSign.bmi });
        }
        if (vitalSign.bsa !== "" && vitalSign.bsa != null) {
          chips.push({ label: 'BSA', value: `${vitalSign.bsa} m²` });
        }
        if (vitalSign.waist_hip !== "" && vitalSign.waist_hip != null) {
          chips.push({ label: 'WHR', value: vitalSign.waist_hip });
        }
        if (vitalSign.quicki !== "" && vitalSign.quicki != null) {
          chips.push({ label: 'QUICKI', value: vitalSign.quicki });
        }
        if (vitalSign.child !== "" && vitalSign.child != null) {
          chips.push({ label: 'Child-Pugh', value: vitalSign.child });
        }
        if (vitalSign.meld !== "" && vitalSign.meld != null) {
          chips.push({ label: 'MELD', value: vitalSign.meld });
        }
        if (vitalSign.egfr !== "" && vitalSign.egfr != null) {
          chips.push({ label: 'eGFR', value: `${vitalSign.egfr} mL/min` });
        }
        

        if (vitalSign.lmp) {
          chips.push({ label: 'LMP', value: dayjs(vitalSign.lmp).format('DD/MM/YYYY') });
        }
        if (vitalSign.edo) {
          chips.push({ label: 'EDO', value: dayjs(vitalSign.edo).format('DD/MM/YYYY') });
        }
        
        if (chips.length === 0) {
          return null;
        }
        
        return (
          <div className="vs-collapsed-content">
            <div className="vs-collapsed-chips">
              {chips.map((chip, idx) => (
                <span key={idx} className="vs-chip">
                  <span className="vs-chip-label">{chip.label}</span>
                  <span className="vs-chip-value">{chip.value}</span>
                </span>
              ))}
            </div>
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
      loading={vitalSettingsConfigLoading || vitalsLoading}
      error={vitalsError}
    />
  </EMRAccordion>
)}

                {getEmrSetting('symptoms', 'show') && (
                  <EMRComplaintsAccordion
                    ref={complaintsRef}
                    isOpen={openSubSections.has("complaints")}
                    onToggle={() => toggleSubSection('complaints')}
                    onClose={(e) => {
                      closeSubSection(e, 'complaints');

                      const sectionOrder = [
                        { id: 'findings', setting: 'observations', ref: findingsRef },
                        { id: 'diagnosis', setting: 'diagnosis', ref: diagnosisRef },
                        { id: 'summary', setting: 'summary', ref: summaryRef },
                        { id: 'medicines', setting: 'medicines', ref: medicineListRef },
                        { id: 'investigations', setting: 'diagnostics', ref: investigationsRef },
                        { id: 'advice', setting: 'advice', ref: adviceRef },
                        { id: 'diagnostic-tests', setting: 'diagnostics', ref: diagnosticRef }
                      ];

                      const nextSection = sectionOrder.find(s => getEmrSetting(s.setting, 'show'));
                      if (nextSection) {
                        setOpenSubSections(prev => new Set([...prev, nextSection.id]));
                        setTimeout(() => {
                          nextSection.ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        }, 100);
                      }
                    }}
                    searchValue={symptomFieldValue}
                    onSearchChange={setSymptomFieldValue}
                    onSearchSubmit={(value) => handleAddSymptom("Symptom", value)}
                    searchOptions={_symptomOptions}
                    onSearchSelect={onSymptomSelect}
                    selectedGroup={selectedComplaintGroups[0] || null}
                    onGroupChange={(group) => toggleComplaintGroupSelection(group)}
                    groupOptions={[...COMPLAINT_GROUP_OPTIONS, ...customComplaintGroups.map(g => g.name || g)].map((g) => ({ value: g, label: g }))}
                    complaintOptions={complaintOptions}
                    selectedComplaints={selectedSymptoms.map(s => s?.symptomes || s?.label || s?.name || '')}
                    onComplaintToggle={(complaint) => {
                      const exists = selectedSymptoms.some(s => (s?.symptomes || s?.label || s?.name) === complaint);
                      if (exists) {
                        setSelectedSymptoms(selectedSymptoms.filter(s => (s?.symptomes || s?.label || s?.name) !== complaint));
                      } else {
                        setSelectedSymptoms([...selectedSymptoms, { symptomes: complaint, label: complaint, name: complaint }]);
                      }
                    }}
                    onPastComplaints={() => {
                      autoSelectFromHistory('complaints');
                    }}
                    onCreateGroup={() => openCreateGroupModal("Complaints")}
                    onClearAll={() => {
                      setSelectedSymptoms([]);
                      setPrefilledObservations([]);
                      setPrefilledDiagnosis([]);
                      setSymptomSeverityData({});
                      message.success("All complaints cleared");
                    }}
                    onEditItem={(index, newValue) => {
                      setSelectedSymptoms(prev => prev.map((s, i) => {
                        if (i !== index) return s;
                        return { ...s, symptomes: newValue, label: newValue, name: newValue };
                      }));
                    }}
                  />
                )}
                  {getEmrSetting('findings', 'show') && (
                  <EMRFindingsAccordion
                    ref={findingsRef}
                    isOpen={openSubSections.has("findings")}
                    onToggle={() => toggleSubSection('findings')}
                    onClose={(e) => {
                      closeSubSection(e, 'findings');

                      const sectionOrder = [
                        { id: 'diagnosis', setting: 'diagnosis', ref: diagnosisRef },
                        { id: 'summary', setting: 'summary', ref: summaryRef },
                        { id: 'medicines', setting: 'medicines', ref: medicineListRef },
                        { id: 'investigations', setting: 'diagnostics', ref: investigationsRef },
                        { id: 'advice', setting: 'advice', ref: adviceRef },
                        { id: 'diagnostic-tests', setting: 'diagnostics', ref: diagnosticRef }
                      ];

                      const nextSection = sectionOrder.find(s => getEmrSetting(s.setting, 'show'));
                      if (nextSection) {
                        setOpenSubSections(prev => new Set([...prev, nextSection.id]));
                        setTimeout(() => {
                          nextSection.ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        }, 100);
                      }
                    }}
                    searchValue={findingsSearchField}
                    onSearchChange={setFindingsSearchField}
                    onSearchSubmit={saveNewFinding}
                    searchOptions={_findingsSearchOptions}
                    onSearchSelect={_onFindingsSearchSelect}
                    selectedGroup={selectedFindingGroups[0] || null}
                    onGroupChange={(group) => toggleFindingGroupSelection(group)}
                    groupOptions={[...FINDING_GROUP_OPTIONS, ...customFindingGroups].map((g) => { const v = g?.name || g?.label || g?.value || g; return { value: v, label: v }; })}
                    selectedFindings={findings}
                    onFindingToggle={(finding) => {
                      const exists = findings?.includes(finding);
                      if (exists) {
                        setFindings(findings.filter((f) => f !== finding));
                      } else {
                        setFindings([...findings, finding]);
                      }
                    }}
                    onPastFindings={() => {
                      autoSelectFromHistory('findings');
                    }}
                    onCreateGroup={() => openCreateGroupModal("Findings")}
                    onClearAll={() => {
                      setFindings([]);
                      message.success("All findings cleared");
                    }}
                    onEditItem={(index, newValue) => {
                      setFindings(prev => prev.map((f, i) => i === index ? newValue : f));
                    }}
                  />
                )}

                  {getEmrSetting('diagnosis', 'show') && (
                    <EMRDiagnosisAccordion
                      ref={diagnosisRef}
                      isOpen={openSubSections.has("diagnosis")}
                      onToggle={() => toggleSubSection('diagnosis')}
                      onClose={(e) => {
                        closeSubSection(e, 'diagnosis');

                        const sectionOrder = [
                          { id: 'summary', setting: 'summary', ref: summaryRef },
                          { id: 'medicines', setting: 'medicines', ref: medicineListRef },
                          { id: 'investigations', setting: 'diagnostics', ref: investigationsRef },
                          { id: 'advice', setting: 'advice', ref: adviceRef },
                          { id: 'diagnostic-tests', setting: 'diagnostics', ref: diagnosticRef }
                        ];

                        const nextSection = sectionOrder.find(s => getEmrSetting(s.setting, 'show'));
                        if (nextSection) {
                          setOpenSubSections(prev => new Set([...prev, nextSection.id]));
                          setTimeout(() => {
                            nextSection.ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                          }, 100);
                        }
                      }}
                      selectedDiagnosis={selectedDiagnosis}
                      onDiagnosisToggle={(diagnosis) => {
                        const id = diagnosis?.id ?? (diagnosis?.symptomes || diagnosis?.value || diagnosis?.name || diagnosis?.label || '');
                        const exists = selectedDiagnosis.some((item) => {
                          const itemId = item?.id ?? (item?.symptomes || item?.value || item?.name || item?.label || '');
                          return itemId === id;
                        });
                        if (exists) {
                          setSelectedDiagnosis(selectedDiagnosis.filter((item) => {
                            const itemId = item?.id ?? (item?.symptomes || item?.value || item?.name || item?.label || '');
                            return itemId !== id;
                          }));
                        } else {
                          const newDiagnosis = typeof diagnosis === 'string' 
                            ? { symptomes: diagnosis, name: diagnosis, label: diagnosis }
                            : { ...diagnosis, symptomes: diagnosis?.symptomes || diagnosis?.name || diagnosis?.label || id };
                          setSelectedDiagnosis([...selectedDiagnosis, newDiagnosis]);
                        }
                      }}
                      onClearAll={() => {
                        setSelectedDiagnosis([]);
                        message.success("All diagnosis cleared");
                      }}
                      searchValue={diagnosisField}
                      onSearchChange={setDiagnosisField}
                      onSearchSubmit={(value) => handleAddSymptom("Diagnosis", value)}
                      searchOptions={diagnosisOptions}
                      onSearchSelect={onDiagnosisSelect}
                      onPastDiagnosis={() => {
                        autoSelectFromHistory('diagnosis');
                      }}
                      onCreateGroup={() => openCreateGroupModal("Diagnosis")}
                      selectedGroup={selectedDiagnosisGroups[0] || null}
                      onGroupChange={(group) => toggleDiagnosisGroupSelection(group)}
                      groupOptions={[...DIAGNOSIS_GROUP_OPTIONS, ...customDiagnosisGroups].map((g) => { const v = g?.name || g?.label || g?.value || g; return { value: v, label: v }; })}
                      diagnosisLoading={diagnosisLoading}
                      diagnosisOptions={prefilledDiagnosis.map(d => d?.data).filter(Boolean)}
                      onEditItem={(index, newValue) => {
                        setSelectedDiagnosis(prev => prev.map((d, i) => {
                          if (i !== index) return d;
                          return { ...d, diagnosis: newValue, label: newValue, name: newValue };
                        }));
                      }}
                    />
                  )}

                  {getEmrSetting('summary', 'show') && (
                    <div ref={summaryRef} id="summary" className={`clinic-notes-accordion findings-accordion ${openSubSections.has("summary") ? "is-open" : ""}`}>
                      <div
                        className="clinic-notes-accordion-header d-flex justify-content-between align-items-center"
                        style={{ cursor: 'pointer' }}
                        onClick={() => toggleSubSection('summary')}
                      >
                        {!openSubSections.has("summary") ? (
                          <SectionHeader
                            title={"Summary"}
                            icon={<i className="fas fa-notes-medical" />}
                            iconBgColor={"#CBB268"}
                            iconColor={"#fff"}
                          />
                        ) : (
                          <div className="findings-open-heading d-flex align-items-center">
                            <span className="findings-open-heading-accent" style={{ backgroundColor: '#CBB268' }} aria-hidden />
                            <h5 className="findings-open-heading-title">Summary</h5>
                          </div>
                        )}
                        <div
                          className="clinic-notes-accordion-header-right findings-open-top-actions ms-auto d-flex align-items-center"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {openSubSections.has("summary") ? (
                            <>
                              <Button
                                className="findings-open-action-btn"
                                icon={<FileTextOutlined />}
                                onClick={() => {
                                  autoSelectFromHistory('summary');
                                }}
                              >
                                Past Summary
                              </Button>
                              <Button
                                className="findings-open-action-btn"
                                icon={<PlusOutlined />}
                                onClick={() => message.info("Summary groups will be available soon")}
                              >
                                Create Group
                              </Button>
                              <Button
                                className="findings-open-close-btn"
                                shape="circle"
                                icon={<MinusOutlined />}
                                onClick={(e) => closeSubSection(e, 'summary')}
                                aria-label="Close summary section"
                              />
                            </>
                          ) : (
                            renderAccordionToggle("summary", "Close summary section")
                          )}
                        </div>
                      </div>
                      {!openSubSections.has('summary') ?
                        <>
                          <div className="d-flex gap-3 flex-wrap">
                            {summaries?.map((each, index) => (
                              <Tag
                                key={index + each}
                                color={""}
                                className="my-1 findings-open-chip-tag is-selected"
                                style={{ cursor: "pointer", fontSize: "14px", display: "inline-flex", alignItems: "center" }}
                                closable
                                onClose={() => {
                                  let arr = summaries;
                                  arr.splice(index, 1);
                                  setSummaries([...arr]);
                                }}
                              >
                                {each}
                              </Tag>
                            ))}
                          </div>
                        </>
                        :
                        <>
                          <div className="findings-open-layout" onClick={(e) => e.stopPropagation()}>
                            <EMRAccordionSearch
                              value={summaryField}
                              onChange={setSummaryField}
                              onSearch={saveSummary}
                              placeholder="Write Summary here..."
                              minSearchLength={1}
                            />
                            <div className="findings-open-chip-grid">
                              {summaries?.map((each, index) => (
                                <Tag
                                  key={index}
                                  color={""}
                                  style={{ cursor: "pointer", fontSize: "14px", display: "inline-flex", alignItems: "center" }}
                                  className="findings-open-chip-tag is-selected"
                                  closable
                                  onClose={() => {
                                    let arr = [...summaries];
                                    arr.splice(index, 1);
                                    setSummaries(arr);
                                  }}
                                >
                                  {each}
                                </Tag>
                              ))}
                              {summaryTagList?.map((each, index) => (
                                <Tag
                                  key={index + each}
                                  className="mt-1 th-pointer findings-open-chip-tag"
                                  style={{ cursor: "pointer" }}
                                  color={""}
                                  onClick={() => {
                                    const val = (each || '').trim();
                                    const exists = (summaries || []).some((s) => (s || '').trim().toLowerCase() === val.toLowerCase());
                                    if (exists) { message.info('Summary already added'); return; }
                                    setSummaries([...(summaries || []), each]);
                                  }}
                                >
                                  {each}
                                </Tag>
                              ))}
                            </div>
                          </div>
                        </>
                      }
                    </div>
                  )}

                  {getEmrSetting('observations', 'show') && (
                    <div ref={observationsSubRef} id="observations-sub" className={`clinic-notes-accordion findings-accordion ${openSubSections.has("observations-sub") ? "is-open" : ""}`}>
                      <div
                        className="clinic-notes-accordion-header d-flex justify-content-between align-items-center"
                        onClick={() => toggleSubSection('observations-sub')}
                        style={{ cursor: 'pointer' }}
                      >
                        {!openSubSections.has("observations-sub") ? (
                          <SectionHeader
                            title={"Observations"}
                            icon={<i className="fas fa-eye" />}
                            iconBgColor={"#6366F1"}
                            iconColor={"#fff"}
                          />
                        ) : (
                          <div className="findings-open-heading d-flex align-items-center">
                            <span className="findings-open-heading-accent" style={{ backgroundColor: '#6366F1' }} aria-hidden />
                            <h5 className="findings-open-heading-title">Observations</h5>
                          </div>
                        )}
                        <div
                          className="clinic-notes-accordion-header-right findings-open-top-actions ms-auto d-flex align-items-center"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {openSubSections.has("observations-sub") ? (
                            <>
                              <Button
                                className="findings-open-action-btn"
                                icon={<FileTextOutlined />}
                                onClick={() => {
                                  autoSelectFromHistory('observations');
                                }}
                              >
                                Past Observations
                              </Button>
                              <Button
                                className="findings-open-action-btn"
                                icon={<PlusOutlined />}
                                onClick={() => message.info("Observation groups will be available soon")}
                              >
                                Create Group
                              </Button>
                              <Button
                                className="findings-open-close-btn"
                                shape="circle"
                                icon={<MinusOutlined />}
                                onClick={(e) => closeSubSection(e, 'observations-sub')}
                                aria-label="Close observations section"
                              />
                            </>
                          ) : (
                            renderAccordionToggle("observations-sub", "Close observations section")
                          )}
                        </div>
                      </div>
                      {!openSubSections.has('observations-sub') ?
                        <>
                          <div className="d-flex gap-3 flex-wrap">
                            {observations?.map((each, index) => (
                              <Tag
                                key={index + each}
                                className="th-pointer my-1 findings-open-chip-tag is-selected"
                                style={{ cursor: "pointer", fontSize: "14px", display: "inline-flex", alignItems: "center" }}
                                closable={observations?.some(
                                  (item) => item === each || item?.value === each
                                )}
                                onClose={(e) => {
                                  e.preventDefault();
                                  const valueToRemove = each?.value || each;
                                  setObservations(observations.filter(
                                    (item) => item !== valueToRemove && item?.value !== valueToRemove
                                  ));
                                }}
                                color={""}
                                onClick={() => {
                                  if (
                                    !observations?.some(
                                      (item) =>
                                        item === each?.value ||
                                        item === each
                                    )
                                  )
                                    setObservations([...observations, each]);
                                }}
                              >
                                {each}
                              </Tag>
                            ))}
                          </div>
                        </>
                        :
                        <>
                          <div className="findings-open-layout" onClick={(e) => e.stopPropagation()}>
                            <EMRAccordionSearch
                              value={observationField}
                              onChange={setObservationField}
                              onSearch={saveObservation}
                              placeholder="Write Observation here..."
                              minSearchLength={1}
                            />
                            <div className="findings-open-chip-grid">
                              {observations?.map((each, index) => (
                                <Tag
                                  key={index}
                                  color={""}
                                  style={{ cursor: "pointer", fontSize: "14px", display: "inline-flex", alignItems: "center" }}
                                  className="findings-open-chip-tag is-selected"
                                  closable
                                  onClose={() => {
                                    let arr = [...observations];
                                    arr.splice(index, 1);
                                    setObservations(arr);
                                  }}
                                >
                                  {each}
                                </Tag>
                              ))}
                              {observationTagList?.map((each, index) => (
                                <Tag
                                  key={index + each}
                                  color=""
                                  className="mt-1 th-pointer findings-open-chip-tag"
                                  style={{ cursor: "pointer" }}
                                  onClick={() => setObservations([...observations, each])}
                                >
                                  {each}
                                </Tag>
                              ))}
                            </div>
                          </div>
                        </>
                      }
                    </div>
                  )}
                </div>

                {getEmrSetting('medicines', 'show') && (
                  <div id="medicines" ref={medicinesRef} className="section-container section-container-compact section-container-with-title">
                    <h4 className="section-title section-title-sub">Medicines</h4>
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
                                  fetchPrescriptionHistory({
                                    patient: patient?.id,
                                    doctor: dataValue?.dataState?.selectedDoctor,
                                  });
                                }}
                              >
                                Past RX
                              </Button>
                              <Button
                                type="button"
                                className="findings-open-action-btn"
                                icon={<PlusOutlined />}
                                onClick={() => openCreateGroupModal("Medicines")}
                              >
                                Create Group
                              </Button>
                              <Button
                                type="button"
                                className="findings-open-action-btn"
                                icon={<SettingOutlined />}
                                onClick={openMedicineSettingsModal}
                              >
                                Settings
                              </Button>
                              <EMRGroupDropdown
                                options={[...MEDICINE_GROUP_OPTIONS, ...customMedicineGroups].map((g) => { const v = g?.name || g?.label || g?.value || g; return { value: v, label: v }; })}
                                selectedGroups={selectedMedicineGroup[0] ? [selectedMedicineGroup[0]] : []}
                                onGroupChange={(groups) => toggleMedicineGroupSelection(groups[0] || null)}
                              />
                              <Button
                                type="button"
                                className="findings-open-close-btn"
                                shape="circle"
                                icon={<MinusOutlined style={{ fontSize: '14px', fontWeight: 'bold' }} />}
                                onClick={(e) => closeSubSection(e, 'medicine-list')}
                                aria-label="Close medicines section"
                                style={{ background: 'linear-gradient(202.72deg, #006CC7 14.76%, #004E90 103.57%, #006CC7 192.39%)', color: '#fff', border: 'none', height: '36px', width: '36px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}
                              />
                            </>
                          ) : (
                            <div className="d-flex align-items-center gap-2">
                              {prescription && prescription.length > 0 && (
                                <Button
                                  icon={<i className="fas fa-eraser" />}
                                  style={{ borderRadius: '8px', fontSize: '14px', fontWeight: 500, color: '#0f172a', borderColor: '#bfdbfe', height: 32, display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '0 14px', boxShadow: 'none' }}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setPrescription([]);
                                  }}
                                >
                                  Clear all
                                </Button>
                              )}
                              {renderAccordionToggle("medicine-list", "Close medicines section")}
                            </div>
                          )}
                        </div>
                      </div>

                      {!openSubSections.has('medicine-list') ? (
                        <>
                          {prescription && prescription.length > 0 ? (
                            <div className="medicine-list-collapsed-preview" style={{ marginTop: '12px', padding: '0 8px 8px 8px' }} onClick={(e) => { e.stopPropagation(); toggleSubSection('medicine-list'); }}>
                              <div className="med-preview-grid">
                                {/* Header */}
                                <div className="med-preview-header" style={{ justifyContent: 'center' }}></div>
                                <div className="med-preview-header">Type</div>
                                <div className="med-preview-header" style={{ justifyContent: 'center' }}>Drug</div>
                                <div className="med-preview-header" style={{ justifyContent: 'center' }}>Dosage Frequency</div>
                                <div className="med-preview-header" style={{ justifyContent: 'center' }}>Instructions</div>
                                <div className="med-preview-header" style={{ justifyContent: 'center' }}>Duration Type</div>
                                <div className="med-preview-header" style={{ justifyContent: 'center' }}>Duration</div>

                                {/* Rows */}
                                {prescription.map((med, index) => {
                                  const steps = med.isTapering && med.taperingSteps?.length > 0 ? med.taperingSteps : [med];
                                  const isLastMed = index === prescription.length - 1;
                                  
                                  return steps.map((step, stepIndex) => {
                                    const isLastStep = stepIndex === steps.length - 1;
                                    const bottomBorder = (isLastMed && isLastStep) ? 'none' : '1px solid #BFDBFE';

                                    return (
                                      <Fragment key={`${index}-${stepIndex}`}>
                                        {stepIndex === 0 ? (
                                          <>
                                            <div style={{ gridRow: `span ${steps.length}`, justifyContent: 'center', borderBottom: isLastMed ? 'none' : '1px solid #BFDBFE' }}>
                                              <HolderOutlined style={{ color: '#9CA3AF' }} />
                                            </div>
                                            <div style={{ gridRow: `span ${steps.length}`, borderBottom: isLastMed ? 'none' : '1px solid #BFDBFE' }}>
                                              {med.type || 'Tab'} <CaretDownOutlined style={{ fontSize: 10, color: '#6B7280', marginLeft: 8 }} />
                                            </div>
                                            <div style={{ gridRow: `span ${steps.length}`, justifyContent: 'center', borderBottom: isLastMed ? 'none' : '1px solid #BFDBFE' }}>
                                              {med.drug_name || '-'}
                                            </div>
                                          </>
                                        ) : null}
                                        
                                        <div style={{ justifyContent: 'center', borderBottom: bottomBorder }}>
                                          {step.frequency || '-'}
                                        </div>
                                        <div style={{ justifyContent: 'center', borderBottom: bottomBorder }}>
                                          {step.Intake || '-'}
                                        </div>
                                        <div style={{ justifyContent: 'center', borderBottom: bottomBorder }}>
                                          {step.duration || '-'}
                                        </div>
                                        <div style={{ justifyContent: 'center', borderBottom: bottomBorder }}>
                                          {step.durationNumber ? `${step.durationNumber} ${step.duration?.replace('(s)', '') || 'Days'}` : '-'}
                                        </div>
                                      </Fragment>
                                    );
                                  });
                                })}
                              </div>
                            </div>
                          ) : null}
                        </>
                      ) : null}

                      <div
                        style={{
                          overflowX: "auto",
                        }}
                      >
                        {openSubSections.has('medicine-list') && prescription?.length > 0 && (
                          <div className="medicine-list-open-chips" style={{ padding: '12px 16px' }}>
                            <div className="d-flex gap-2 flex-wrap" style={{ gap: '8px' }}>
                              {prescription.map((med, index) => (
                                <Tag
                                  key={med?.id || med?.drug_name || index}
                                  className="th-pointer m-0"
                                  style={{ padding: '10px 14px', borderRadius: '10px', border: '1px solid #BFDBFE', fontSize: '15px', display: 'flex', alignItems: 'center', background: '#E7F2FF', color: '#01549A', fontFamily: '"Roboto", sans-serif', fontStyle: 'normal', fontWeight: 500, lineHeight: 1, letterSpacing: '-0.01em' }}
                                  closable={false}
                                >
                                  {med?.drug_name || 'Unnamed Medicine'}
                                </Tag>
                              ))}
                            </div>
                          </div>
                        )}
                        {openSubSections.has('medicine-list') && prescription?.length > 0 && (
                          <div className="w-100 emr-med-table">
                            <MedicineTableHeader
                              setPrescription={setPrescription}
                              prescription={prescription}
                              setRefreshMedicineCounter={
                                setRefreshMedicineCounter
                              }
                              onAddMedicine={() =>
                                setPrescription((prev) => [
                                  ...prev,
                                  {
                                    id: `temp-${Date.now()}`,
                                    drug_name: "",
                                    type: "TAB",
                                    frequency: "",
                                    Intake: "",
                                    durationNumber: "",
                                    duration: "Days",
                                    unit: "",
                                    quantity: 1,
                                  },
                                ])
                              }
                            />
                            <div className="med-table">
                              {prescription?.map((each, index) => (
                                <MedicineMetrics
                                  setPrescription={setPrescription}
                                  prescription={prescription}
                                  key={index}
                                  medicine={each}
                                  index={index}
                                  handleRemovePrescrip={
                                    handleRemovePrescrip
                                  }
                                  refreshMedicineCounter={
                                    refreshMedicineCounter
                                  }
                                  focusOnMedicineSearch={() => medicineSearchRef.current?.focus()}
                                  onDragStart={handleMedicineDragStart}
                                  onDragOver={handleMedicineDragOver}
                                  onDrop={handleMedicineDrop}
                                  isDragOver={medicineDragOver === index}
                                />
                              ))}
                            </div>
                          </div>
                        )}
                        {openSubSections.has('medicine-list') && (
                          <div className="complaints-open-layout" onClick={(e) => e.stopPropagation()}>
                            <div className="search-row" style={{ display: 'flex', height: 40, gap: 20, alignItems: 'center', marginTop: 16, marginBottom: 16 }}>
                              <AutoComplete
                                ref={medicineSearchRef}
                                style={{ flex: 1, height: 40 }}
                                options={medicineOptions}
                                onSelect={onMedicineSelect}
                                backfill={true}
                                value={medicineSerchValue}
                                defaultActiveFirstOption={true}
                                getPopupContainer={(triggerNode) => triggerNode.parentNode}
                                onChange={(newValue) => {
                                  setMedicineSerchValue(newValue);
                                  setValue(newValue.trim());
                                  if (medicineOptions && medicineOptions.length > 0) {
                                    setFirstSuggestion(medicineOptions[0]);
                                  } else {
                                    setFirstSuggestion(null);
                                  }
                                }}
                                onKeyDown={(e) => {
                                  if ((e.key === "Tab" || e.key === "ArrowRight") && firstSuggestion && value && value.length > 0) {
                                    e.preventDefault();
                                    const suggestionText = firstSuggestion.value || firstSuggestion.label;
                                    if (suggestionText && suggestionText.toLowerCase().startsWith(value.toLowerCase())) {
                                      setValue(suggestionText);
                                      setMedicineSerchValue(suggestionText);
                                    }
                                  }
                                }}
                                onKeyPress={(e) => {
                                  if (e.key === "Enter" && value.length > 0 && medicineOptions.length === 0) {
                                    setOpenDrawer(true);
                                    addNewDrugForm.setFieldValue("product_name", value);
                                    setMedicineSerchValue("");
                                  }
                                }}
                              >
                                <Input
                                  prefix={<SearchOutlined style={{ color: "#9ca3af" }} />}
                                  placeholder="Add Medicines"
                                  style={{ height: 40, borderRadius: 8, borderColor: '#BFDBFE', fontSize: 14 }}
                                />
                              </AutoComplete>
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
                                onClick={() => setMedicinalNote({ show: true, note: "" })}
                                style={{ height: 40, borderRadius: '8px', border: '1px solid #BFDBFE', background: '#fff', color: '#0F172A', fontSize: 16, display: 'flex', alignItems: 'center', gap: 10, padding: '5px 10px' }}
                              >
                                <EditOutlined />
                                Add Notes
                              </Button>
                            </div>
                          </div>
                        )}
                        {openSubSections.has('medicine-list') ?
                          <div className="d-flex justify-content-end mt-2 mb-2">
                            {medicinalNote.show ? (
                                <TextArea
                                  allowClear={{
                                    clearIcon: (
                                      <CloseCircleFilled onClick={() => setMedicinalNote({ show: false, note: "" })} />
                                    ),
                                  }}
                                  value={medicinalNote.note}
                                  onChange={(e) => setMedicinalNote((prev) => ({ ...prev, note: e.target.value }))}
                                  placeholder="Medicinal Note"
                                />
                              ) : null}
                          </div>
                          :
                          null
                        }
                      </div>
                    </div>
                  </div>
                )}

                {getEmrSetting('diagnostics', 'show') && (
                  <div id="investigations" ref={investigationsRef} className="section-container section-container-compact section-container-with-title">
                    <h4 className="section-title section-title-sub">Investigation</h4>
                    
                    <EMRInvestigationAccordion
                      isOpen={openSubSections.has("investigations")}
                      onToggle={() => toggleSubSection('investigations')}
                      onClose={(e) => closeSubSection(e, 'investigations')}
                      investigations={investigations}
                      onClearAll={() => {
                        setInvestigations([{
                          id: generateId(),
                          parameter: '',
                          result: '',
                          unit: '',
                          ref_range: '',
                          isNewParameter: true,
                          backendId: null
                        }]);
                      }}
                      searchValue={investigationSearchInput}
                      onSearchChange={(val) => {
                        setInvestigationSearchInput(val);
                        if (val.trim().length >= 2) searchInvestigationTemplates(val.trim());
                      }}
                      onSearchSubmit={() => {
                        if (investigationSearchInput.trim()) {
                          handleInvestigationEnterKey(investigations[investigations.length - 1]?.id);
                          setInvestigationSearchInput('');
                        }
                      }}
                      onPastInvestigations={() => {}}
                      onCreateGroup={() => openCreateGroupModal("Investigation")}
                      onSettingsClick={() => {}}
                      investigationLoading={false}
                      selectedGroup={selectedInvestigationGroups[0] || null}
                      onGroupChange={toggleInvestigationGroupSelection}
                      groupOptions={[...INVESTIGATION_GROUP_OPTIONS, ...customInvestigationGroups].map((g) => { const v = g?.name || g?.label || g?.value || g; return { value: v, label: v }; })}
                      renderInvestigationRows={renderInvestigationRows}
                      onAddRow={() => handleInvestigationEnterKey(investigations[investigations.length - 1]?.id)}
                      addInvestigation={handleInvestigationEnterKey}
                      removeInvestigation={removeInvestigation}
                      onOpenGroupModal={() => {}}
                    />
                  </div>
                )}

                {getEmrSetting('next_follow_up', 'show') && (
                  <div id="follow-up" ref={followUpRef} className="section-container section-container-compact section-container-with-title">
                    <EMRAccordion
                      sectionId="followup-date"
                      isOpen={openSubSections.has("followup-date")}
                      onToggle={() => toggleSubSection('followup-date')}
                      variant="investigation"
                      className="mb-4 w-100"
                      header={
                        <EMRAccordionHeader
                          title="Follow UP"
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
      <p className="follow-up-options-label">
        <InfoCircleOutlined /> Select one from the below option
      </p>

      {/* <div className="mb-2">
        <Button
                    type={selectedFollowUp === null ? "primary" : "default"}
          onClick={() => {
            setSelectedFollowUp(null);
            setSelectedDate(null);
            setDays(7);
          }}
          style={{ marginBottom: '10px' }}
        >
          No Follow Up
        </Button>
      </div> */}

      <div
  className="date-filters d-flex flex-wrap align-items-between "
>
  {followupOptions?.map(({ label, value }) => {
    let isDisabledOption = false;
    let disabledReason = "";

    const futureDate = dayjs().add(value, 'day');
    const dayName = futureDate.format('dddd');

    if (futureDate.day() === 0) {
      isDisabledOption = true;
      disabledReason = "Clinic is closed on Sundays";
    } else {
      const dayTiming = clinicTimings.find(timing => timing.day === dayName);
      if (dayTiming && dayTiming.is_open === false) {
        isDisabledOption = true;
        disabledReason = `Clinic is closed on ${dayName}s`;
      }
    }

    return (
      <div
        className={
          selectedFollowUp === value
            ? "date-filters__button-selected"
            : "date-filters__button bg-white"
        }
        key={value}
        onClick={() => !isDisabledOption && handleSelectFollowUp(value)}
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
          value={value}
        >
          {label}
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
    <div
      className="date-filters__button__content d-flex align-items-center"
    >
      <i className="fas fa-plus mr-1" style={{ fontSize: '10px' }}></i>
      {selectedFollowUp === -1 && selectedDate
        ? formatFollowUpDate(selectedDate)
        : "Custom date"}
    </div>
  </div>
</div>
      <div className="mt-2">
        <TextArea
          onChange={(e) => {
            setFollowupNote(e.target.value);
          }}
          value={followupNote}
          placeholder="Follow up notes"
          rows={3}
          size="large"
        />
      </div>
    </div>
  </EMRAccordion>

                    {getEmrSetting('advice', 'show') && (
                      <EMRAdviceAccordion
                        ref={adviceRef}
                        isOpen={openSubSections.has("advice")}
                        onToggle={() => toggleSubSection('advice')}
                        onClose={(e) => closeSubSection(e, 'advice')}
                        inputValue={adviceSearchField}
                        onInputChange={setAdviceSearchField}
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
                        onCreateGroup={() => openCreateGroupModal("Advice")}
                        selectedGroup={selectedAdviceGroups[0] || null}
                        onGroupChange={toggleAdviceGroupSelection}
                        groupOptions={[...ADVICE_GROUP_OPTIONS, ...customAdviceGroups].map((g) => { const v = g?.name || g?.label || g?.value || g; return { value: v, label: v }; })}
                        adviceOptions={Array.from(new Set([
                          "Avoid cold water or cool drink",
                          "Avoid exposure to dust and pollen",
                          "Have only homemade food",
                          "Avoid heavy, oily and spicy food",
                          ...customAdviceOptions
                        ]))}
                        onClearAll={() => setAdvice([])}
                        onPastInvestigation={() => {
                          autoSelectFromHistory('advice');
                        }}
                      />
                    )}
                    {getEmrSetting('instructions', 'show') && (
                      <div ref={instructionsRef} id="instructions" className={`mb-4 clinic-notes-accordion findings-accordion ${openSubSections.has("instructions") ? "is-open" : ""}`}>
                        <div
                          className="clinic-notes-accordion-header d-flex justify-content-between align-items-center mb-1"
                          style={{ cursor: 'pointer' }}
                          onClick={() => toggleSubSection('instructions')}
                        >
                          {!openSubSections.has("instructions") ? (
                            <SectionHeader
                              title={"Instructions"}
                              icon={<i className="far fa-clipboard" />}
                              iconBgColor={"#8B5CF6"}
                              iconColor={"#fff"}
                            />
                          ) : (
                            <div className="findings-open-heading d-flex align-items-center">
                              <span className="findings-open-heading-accent" style={{ backgroundColor: "#8B5CF6" }} aria-hidden />
                              <h5 className="findings-open-heading-title">Instructions</h5>
                            </div>
                          )}
                          <div
                            className="clinic-notes-accordion-header-right findings-open-top-actions ms-auto d-flex align-items-center"
                            onClick={(e) => e.stopPropagation()}
                          >
                            {openSubSections.has("instructions") ? (
                              <>
                                <Button
                                  className="findings-open-action-btn"
                                  icon={<FileTextOutlined />}
                                  onClick={() => {
                                    autoSelectFromHistory('instructions');
                                  }}
                                >
                                  Past Instructions
                                </Button>
                                <Button
                                  className="findings-open-action-btn"
                                  icon={<PlusOutlined />}
                                  onClick={() => {
                                    message.info("Instruction groups will be available soon");
                                  }}
                                >
                                  Create Group
                                </Button>
                                <Button
                                  className="findings-open-close-btn"
                                  shape="circle"
                                  icon={<MinusOutlined />}
                                  onClick={(e) => closeSubSection(e, 'instructions')}
                                  aria-label="Close instructions section"
                                />
                              </>
                            ) : (
                              renderAccordionToggle("instructions", "Close instructions section")
                            )}
                          </div>
                        </div>

                        {!openSubSections.has('instructions') ? (
                          <>
                            <div className="d-flex gap-3 flex-wrap my-2 rounded">
                              {instruction?.map((each, index) => (
                                <Tag
                                  key={index + each}
                                  className="th-pointer my-1 findings-open-chip-tag is-selected"
                                  style={{ cursor: "pointer", fontSize: "14px", display: "inline-flex", alignItems: "center" }}
                                  closable
                                  onClose={(e) => {
                                    e.preventDefault();
                                    let arr = [...instruction];
                                    arr.splice(index, 1);
                                    setInstruction(arr);
                                  }}
                                  color={""}
                                >
                                  {each}
                                </Tag>
                              ))}
                            </div>
                          </>
                        ) : (
                          <div className="findings-open-layout" onClick={(e) => e.stopPropagation()}>
                            <EMRAccordionSearchRow
                              value={instructionSearchField}
                              onChange={handleInstructionSearchChange}
                              onSearch={saveInstruction}
                              options={instructionSearchOptions}
                              onSelect={(value, _option) => {
                                if (!instruction.some(item => item.toLowerCase() === value.toLowerCase())) {
                                  setInstruction([...instruction, value]);
                                  setInstructionSearchField("");
                                  setInstructionSearchOptions([]);
                                  message.success('Instruction added!');
                                } else {
                                  message.info('This instruction is already added');
                                }
                              }}
                              placeholder="Search or type new instruction..."
                              loading={instructionSearchLoading}
                              extraButtons={[
                                <Button
                                  key="groups"
                                  className="findings-open-select-groups-btn"
                                  onClick={() => message.info("Instruction groups will be available soon")}
                                >
                                  <span>Select Groups</span>
                                  <DownOutlined className="findings-open-select-caret" />
                                </Button>
                              ]}
                            />

                            <div className="findings-open-chip-grid">
                              {instruction?.map((each, index) => (
                                <Tag
                                  key={index + each}
                                  className="mt-1 th-pointer findings-open-chip-tag is-selected"
                                  style={{ cursor: "pointer", display: "inline-flex", alignItems: "center" }}
                                  color={""}
                                  closable
                                  onClose={(e) => {
                                    e.preventDefault();
                                    let arr = [...instruction];
                                    arr.splice(index, 1);
                                    setInstruction(arr);
                                  }}
                                >
                                  {each}
                                </Tag>
                              ))}

                              {recentInstructions.length > 0 && (
                                <>
                                  <div style={{ width: "100%", marginTop: "10px", fontSize: "12px", color: "#64748b" }}>
                                    Recently used:
                                  </div>
                                  {recentInstructions
                                    .filter(item => item.instruction && !instruction.some(i => i.toLowerCase() === item.instruction.toLowerCase()))
                                    .slice(0, 10)
                                    .map((item, index) => (
                                      <Tag
                                        key={item.id || index}
                                        className="mt-1 th-pointer findings-open-chip-tag"
                                        style={{ cursor: "pointer", display: "inline-flex", alignItems: "center" }}
                                        color={""}
                                        onClick={() => {
                                          if (!instruction.some(i => i.toLowerCase() === item.instruction.toLowerCase())) {
                                            setInstruction([...instruction, item.instruction]);
                                            message.success('Instruction added!');
                                          } else {
                                            message.info('Instruction already added');
                                          }
                                        }}
                                      >
                                        {item.instruction}
                                      </Tag>
                                    ))}
                                </>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

{getEmrSetting('diagnostics', 'show') && (
  <div id="diagnostic" ref={diagnosticRef} className="section-container section-container-compact section-container-with-title">
    <h4 className="section-title section-title-sub">Diagnostic</h4>
    <EMRDiagnosticTestsAccordion
      ref={diagnosticTestsRef}
      isOpen={openSubSections.has("diagnostic-tests")}
      onToggle={() => toggleSubSection('diagnostic-tests')}
      onClose={(e) => closeSubSection(e, 'diagnostic-tests')}
      searchValue={diagnosticSearchField}
      onSearchChange={handleDiagnosticSearchChange}
      searchOptions={diagnosticSearchOptions}
      onSearchSelect={(value, option) => {
        const isDuplicate = labTest.some(
          test => test?.id === option.data?.id ||
          test?.name?.toLowerCase() === value?.toLowerCase()
        );

        if (isDuplicate) {
          message.info('This diagnostic test is already added');
          setDiagnosticSearchField("");
          return;
        }

        setLabTest(prev => [...prev, option.data]);
        setDiagnosticSearchField("");
        setDiagnosticSearchOptions([]);
        message.success('Diagnostic test added successfully!');
      }}
      selectedGroups={selectedDiagnosticGroups}
      onGroupsChange={(groups) => toggleDiagnosticGroupSelection(groups[0] || null)}
      groupOptions={[...(diagnosticGroups || []), ...customDiagnosticGroups].map(g => ({ value: g.name || g.value, label: g.name || g.label })) || []}
      testType={diagnosticTestType}
      onTestTypeChange={setDiagnosticTestType}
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
          setLabTest(prev => [...prev, test]);
          message.success('Diagnostic added!');
        } else {
          setLabTest(prev => prev.filter(t =>
            !(t.id === test.id || t.name?.toLowerCase() === test.name?.toLowerCase())
          ));
        }
      }}
      selectedTests={labTest}
      onPastHistory={() => {
        autoSelectFromHistory('diagnostics');
      }}
      onCreateGroup={() => openCreateGroupModal("Diagnostic Tests")}
      onClearAll={() => setLabTest([])}
      onRemoveTest={(test) => {
        setLabTest(prev => prev.filter(t =>
          !(t.id === test.id || t.name?.toLowerCase() === test.name?.toLowerCase())
        ));
      }}
    />
  </div>
)}

                <div style={{ height: "60vh" }}>
                  <div className="mt-4">
                    <Button
                      onClick={handleSubmit}
                      type="primary"
                      icon={<SendOutlined />}
                      block
                      disabled={areAllEmrSettingsDisabled()}
                    >
                      Preview & Submit
                    </Button>
                  </div>
                </div>
              </div>
              </div>
            </div>
          </div>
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

      {}
      <Modal
        open={pastMedsModal}
        onCancel={() => setPastMedsModal(false)}
        title={null}
        footer={null}
        width={720}
        closable={false}
        className="past-meds-modal"
      >
        {}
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

        {}
        <div className="past-meds-modal__body">
          {pastMedsLoading ? (
            <div className="past-meds-modal__loading">
              <Spin size="large" />
            </div>
          ) : pastMedsHistory.length === 0 ? (
            <Empty description="No past prescription records found" />
          ) : (
            pastMedsHistory.map((record, rIdx) => (
              <div key={rIdx} className="past-meds-modal__record">
                {}
                {}
                <div className="past-meds-modal__date-row">
                  <span className="past-meds-modal__date">
                    Date : {record.date}
                  </span>
                  <span className="past-meds-modal__doctor">
                    Doctor : {record.doctor || '—'}
                  </span>
                </div>

                {}
                <div className="prescription-preview-content">
                  {}
                  {record.complaints?.length > 0 && (
                    <div className="preview-section">
                      <h4 className="preview-section-title">Complaints</h4>
                      <div className="preview-tags">
                        {record.complaints.map((c, i) => (
                          <span key={i} className="preview-tag">{c}</span>
                        ))}
                      </div>
                    </div>
                  )}

                  {}
                  {record.diagnosis?.length > 0 && (
                    <div className="preview-section">
                      <h4 className="preview-section-title">Diagnosis</h4>
                      <div className="preview-tags">
                        {record.diagnosis.map((d, i) => (
                          <span key={i} className="preview-tag diagnosis">{d}</span>
                        ))}
                      </div>
                    </div>
                  )}

                  {}
                  {record.vitals && Object.keys(record.vitals).length > 0 && (
                    <div className="preview-section">
                      <h4 className="preview-section-title">Vitals</h4>
                      <div className="preview-vitals">
                        {record.vitals.pulse && <span>Pulse: {record.vitals.pulse}</span>}
                        {record.vitals.bp && <span>BP: {record.vitals.bp}</span>}
                        {record.vitals.temp && <span>Temp: {record.vitals.temp}°F</span>}
                        {record.vitals.weight && <span>Weight: {record.vitals.weight} kg</span>}
                      </div>
                    </div>
                  )}

                  {}
                  {record.notes && (
                    <div className="preview-section">
                      <h4 className="preview-section-title">Notes</h4>
                      <p className="preview-notes">{record.notes}</p>
                    </div>
                  )}

                  {}
                  {record.medicines?.length > 0 && (
                    <div className="preview-section">
                      <div className="preview-meds-header">
                        <h4 className="preview-section-title">Medicines</h4>
                        <Button
                          className="past-meds-modal__copy-btn"
                          icon={<CopyOutlined className="past-meds-modal__copy-icon" />}
                          onClick={() => {
                            const medsToAdd = record.medicines.filter(
                              (med) => !prescription.some(
                                (p) => p.drug_name === (med.drug_name || med.product_name)
                              )
                            );
                            if (medsToAdd.length === 0) {
                              message.info('All medicines from this visit are already added.');
                              return;
                            }
                            setPrescription(prev => [...prev, ...medsToAdd]);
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
                            </tr>
                          </thead>
                          <tbody>
                            {record.medicines.map((med, mIdx) => (
                              <tr key={mIdx}>
                                <td>{med.type || '—'}</td>
                                <td className="past-meds-modal__drug-name">
                                  {med.drug_name || med.product_name || '—'}
                                </td>
                                <td>{med.frequency || '—'}</td>
                                <td>{med.Intake || med.instruction || '—'}</td>
                                <td>{med.durationNumber || med.duration_number || '—'} {med.duration || ''}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </Modal>
      {}

      <Drawer
        title={"Add Drug"}
        closable={false}
        onClose={onAddNewDrugDrawerClose}
        open={openDrawer}
        maskClosable={false}
        footer={[
          <Button
            className="mr-2"
            onClick={onAddNewDrugDrawerClose}
          >
            Cancel
          </Button>,
          <Button type="primary" htmlType="submit" form="addDrugForm">
            Submit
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
            label="Product Name"
            name="product_name"
            rules={[{ required: true, message: "Please enter Product Name!" }]}
          >
            <AutoComplete
              placeholder="Search or enter product name..."
              options={medicineSearchResults.map(medicine => ({
                value: medicine.product_name,
                label: (
                  <div>
                    <div style={{ fontWeight: 'bold' }}>{medicine.product_name}</div>
                    {medicine.manufacturer && <div style={{ fontSize: '12px', color: '#666' }}>Manufacturer: {medicine.manufacturer}</div>}
                    {medicine.drug_form && <div style={{ fontSize: '12px', color: '#666' }}>Form: {medicine.drug_form}</div>}
                  </div>
                ),
                data: medicine
              }))}
              onSearch={handleMedicineSearch}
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
              notFoundContent={medicineSearchLoading ? <Spin  /> : "No medicines found"}
            />
          </Form.Item>
          <Form.Item
            label="Manufacturer"
            name="manufacturer"
            rules={[{ message: "Please enter Manufacturer !" }]}
          >
            <Input type="text" />
          </Form.Item>

          <Form.Item
  label="Drug Form"
  name="drug_form"
  rules={[{ required: true, message: "Please enter Drug Form!" }]}
>
  <Select
    placeholder="Select drug form..."
    showSearch
    optionFilterProp="children"
    filterOption={(input, option) =>
      (option?.children?.toLowerCase() ?? "").includes(input.toLowerCase())
    }
  >
    {medicineTypeOptions.map((form) => (
      <Select.Option key={form} value={form}>
        {form}
      </Select.Option>
    ))}
  </Select>
</Form.Item>

          <Form.Item
            label="Composition Name"
            name="composition_name"
            rules={[
              { required: true, message: "Please enter Composition Name!" },
            ]}
          >
            <AutoComplete
              placeholder="Search or enter composition name..."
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
              notFoundContent={compositionSearchLoading ? <Spin  /> : "No compositions found"}
            />
          </Form.Item>

          <Form.Item
            label="Schedule"
            name="shedule"
            rules={[{ message: "Please enter Schedule!" }]}
          >
            <Input type="text" />
          </Form.Item>

          <Form.Item
            label="Therapeutic Class"
            name="therapeutic_class"
            rules={[{ message: "Please enter Therapeutic Class!" }]}
          >
            <Input type="text" />
          </Form.Item>

          <Form.Item
            label="Prescription"
            name="prescription"
            rules={[{ message: "Please enter Prescription!" }]}
          >
            <Input type="text" />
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
            <Input type="text" />
          </Form.Item>

          <Form.Item
            label="Intake"
            name="intake"
            rules={[{ message: "Please enter Intake!" }]}
          >
            <Input type="text" />
          </Form.Item>

          <Form.Item
            label="Storage"
            name="storage"
            rules={[{ message: "Please enter Storage!" }]}
          >
            <Input type="text" />
          </Form.Item>
        </Form>
      </Drawer>
      <Modal
        open={vitalSettingsModalOpen}
        footer={null}
        closable={false}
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
                    <svg className="vital-config-modal__drag" width="8" height="14" viewBox="0 0 8 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <circle cx="2" cy="2" r="1.5" fill="#94a3b8"/>
                      <circle cx="6" cy="2" r="1.5" fill="#94a3b8"/>
                      <circle cx="2" cy="7" r="1.5" fill="#94a3b8"/>
                      <circle cx="6" cy="7" r="1.5" fill="#94a3b8"/>
                      <circle cx="2" cy="12" r="1.5" fill="#94a3b8"/>
                      <circle cx="6" cy="12" r="1.5" fill="#94a3b8"/>
                    </svg>
                    <span>{row.label}</span>
                  </div>

                  <div className="vital-config-modal__switch-cell">
                    <Switch
                      checked={row.visible}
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
                        options={row.unitOptions.map((option) => ({ value: option, label: option }))}
                        getPopupContainer={(node) => node.parentElement}
                        suffixIcon={
                          <svg width="10" height="6" viewBox="0 0 10 6" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M1 1L5 5L9 1" stroke="#94a3b8" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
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
                        options={row.modeOptions.map((option) => ({ value: option, label: option }))}
                        getPopupContainer={(node) => node.parentElement}
                        suffixIcon={
                          <svg width="10" height="6" viewBox="0 0 10 6" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M1 1L5 5L9 1" stroke="#94a3b8" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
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
              {calculatorConfigs.map((calc) => (
                <div key={calc.id} className="vital-config-modal__row vital-config-modal__row--calc">
                  <div className="vital-config-modal__param-cell">
                    <svg className="vital-config-modal__drag" width="8" height="14" viewBox="0 0 8 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <circle cx="2" cy="2" r="1.5" fill="#94a3b8"/>
                      <circle cx="6" cy="2" r="1.5" fill="#94a3b8"/>
                      <circle cx="2" cy="7" r="1.5" fill="#94a3b8"/>
                      <circle cx="6" cy="7" r="1.5" fill="#94a3b8"/>
                      <circle cx="2" cy="12" r="1.5" fill="#94a3b8"/>
                      <circle cx="6" cy="12" r="1.5" fill="#94a3b8"/>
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
              Save Configuration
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
            <h3 className="medicine-config-drawer__title">Medicine Settings</h3>
          </div>
          <Button
            className="medicine-config-drawer__close-btn"
            shape="circle"
            icon={<CloseOutlined />}
            onClick={closeMedicineSettingsModal}
            aria-label="Close medicine settings"
          />
        </div>

        <p className="medicine-config-drawer__subtitle">Drag the handle to change sequence.</p>

        <div className="medicine-config-drawer__table-body">
          {(medicineSettingsDraftColumns.length ? medicineSettingsDraftColumns : medicineColumns)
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
                <svg className="medicine-config-drawer__drag" width="8" height="14" viewBox="0 0 8 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="2" cy="2" r="1.5" fill="#94a3b8"/>
                  <circle cx="6" cy="2" r="1.5" fill="#94a3b8"/>
                  <circle cx="2" cy="7" r="1.5" fill="#94a3b8"/>
                  <circle cx="6" cy="7" r="1.5" fill="#94a3b8"/>
                  <circle cx="2" cy="12" r="1.5" fill="#94a3b8"/>
                  <circle cx="6" cy="12" r="1.5" fill="#94a3b8"/>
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
        open={emrSettingsDrawerOpen}
        onClose={closeEmrSettingsDrawer}
        placement="right"
        width={491}
        className="emr-settings-drawer"
        closable={false}
      >
        {/* Top Header with Close Button Only */}
        <div className="emr-settings-drawer__top-header">
          <div />
          <Button
            className="emr-settings-drawer__top-close-btn"
            shape="circle"
            icon={<CloseOutlined />}
            onClick={closeEmrSettingsDrawer}
            aria-label="Close EMR settings"
          />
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
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="12" cy="12" r="9" fill="#F3E8FF" stroke="#8B5CF6" strokeWidth="1.5"/>
                  <path d="M12 7V12L15 15" stroke="#8B5CF6" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M4 12H6" stroke="#8B5CF6" strokeWidth="1.5" strokeLinecap="round"/>
                  <path d="M18 12H20" stroke="#8B5CF6" strokeWidth="1.5" strokeLinecap="round"/>
                  <path d="M12 4V6" stroke="#8B5CF6" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
              </div>
              <div className="emr-settings-drawer__card-info">
                <div className="emr-settings-drawer__card-label">Medical History</div>
                <div className="emr-settings-drawer__card-desc">Display medical history section in EMR</div>
              </div>
            </div>
            <div className="emr-settings-drawer__card-right">
              <span className="emr-settings-drawer__card-status">{getEmrSetting('medical_history', 'show') ? '' : 'OFF'}</span>
              <Switch
                                checked={getEmrSetting('medical_history', 'show')}
                onChange={(checked) => {
                  setEmrSettings(prev => ({ ...prev, medical_history: { ...prev.medical_history, show: checked } }));
                  axios.put(`/apiV1/emr-settings/${selectedDoctor}/`, {
                    medical_history: { show: checked }
                  }).then(() => message.success('Medical History setting updated')).catch(() => message.error('Failed to update'));
                }}
              />
            </div>
          </div>

          {/* Symptoms */}
          <div className="emr-settings-drawer__card">
            <div className="emr-settings-drawer__card-left">
              <div className="emr-settings-drawer__card-icon emr-settings-drawer__card-icon--symptoms">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <rect x="4" y="4" width="16" height="16" rx="2" fill="#E0F2FE" stroke="#0EA5E9" strokeWidth="1.5"/>
                  <line x1="8" y1="8" x2="16" y2="8" stroke="#0EA5E9" strokeWidth="1.5"/>
                  <line x1="8" y1="12" x2="14" y2="12" stroke="#0EA5E9" strokeWidth="1.5"/>
                  <circle cx="17" cy="16" r="4" fill="#22C55E"/>
                  <path d="M15.5 16L16.5 17L18.5 15" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <div className="emr-settings-drawer__card-info">
                <div className="emr-settings-drawer__card-label">Complaint/Symptoms</div>
                <div className="emr-settings-drawer__card-desc">Display symptoms section in EMR</div>
              </div>
            </div>
            <div className="emr-settings-drawer__card-right">
              <span className="emr-settings-drawer__card-status">{getEmrSetting('symptoms', 'show') ? '' : 'OFF'}</span>
              <Switch
                                checked={getEmrSetting('symptoms', 'show')}
                onChange={(checked) => {
                  setEmrSettings(prev => ({ ...prev, symptoms: { ...prev.symptoms, show: checked } }));
                  axios.put(`/apiV1/emr-settings/${selectedDoctor}/`, {
                    symptoms: { show: checked }
                  }).then(() => message.success('Symptoms setting updated')).catch(() => message.error('Failed to update'));
                }}
              />
            </div>
          </div>

          {/* Findings */}
          <div className="emr-settings-drawer__card">
            <div className="emr-settings-drawer__card-left">
              <div className="emr-settings-drawer__card-icon emr-settings-drawer__card-icon--findings">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="12" cy="12" r="9" fill="#DBEAFE" stroke="#3B82F6" strokeWidth="1.5"/>
                  <circle cx="12" cy="12" r="4" fill="#3B82F6"/>
                  <path d="M12 2V6M12 18V22M2 12H6M18 12H22" stroke="#3B82F6" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
              </div>
              <div className="emr-settings-drawer__card-info">
                <div className="emr-settings-drawer__card-label">Findings</div>
                <div className="emr-settings-drawer__card-desc">Display clinical findings section in EMR</div>
              </div>
            </div>
            <div className="emr-settings-drawer__card-right">
              <span className="emr-settings-drawer__card-status">{getEmrSetting('findings', 'show') ? '' : 'OFF'}</span>
              <Switch
                                checked={getEmrSetting('findings', 'show')}
                onChange={(checked) => {
                  setEmrSettings(prev => ({ ...prev, findings: { ...prev.findings, show: checked } }));
                  axios.put(`/apiV1/emr-settings/${selectedDoctor}/`, {
                    findings: { show: checked }
                  }).then(() => message.success('Findings setting updated')).catch(() => message.error('Failed to update'));
                }}
              />
            </div>
          </div>

          {/* Observations */}
          <div className="emr-settings-drawer__card">
            <div className="emr-settings-drawer__card-left">
              <div className="emr-settings-drawer__card-icon emr-settings-drawer__card-icon--observations">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="12" cy="12" r="9" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="1.5"/>
                  <circle cx="12" cy="12" r="5" fill="#F59E0B"/>
                  <circle cx="12" cy="12" r="2" fill="white"/>
                  <path d="M12 5V3M12 21V19M5 12H3M21 12H19" stroke="#F59E0B" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
              </div>
              <div className="emr-settings-drawer__card-info">
                <div className="emr-settings-drawer__card-label">Observations</div>
                <div className="emr-settings-drawer__card-desc">Display observations subsection in EMR</div>
              </div>
            </div>
            <div className="emr-settings-drawer__card-right">
              <span className="emr-settings-drawer__card-status">{getEmrSetting('observations', 'show') ? '' : 'OFF'}</span>
              <Switch
                                checked={getEmrSetting('observations', 'show')}
                onChange={(checked) => {
                  setEmrSettings(prev => ({ ...prev, observations: { ...prev.observations, show: checked } }));
                  axios.put(`/apiV1/emr-settings/${selectedDoctor}/`, {
                    observations: { show: checked }
                  }).then(() => message.success('Observations setting updated')).catch(() => message.error('Failed to update'));
                }}
              />
            </div>
          </div>

          {/* Diagnosis */}
          <div className="emr-settings-drawer__card">
            <div className="emr-settings-drawer__card-left">
              <div className="emr-settings-drawer__card-icon emr-settings-drawer__card-icon--diagnosis">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <rect x="4" y="6" width="16" height="14" rx="2" fill="#FCE7F3" stroke="#EC4899" strokeWidth="1.5"/>
                  <line x1="7" y1="10" x2="17" y2="10" stroke="#EC4899" strokeWidth="1.5"/>
                  <line x1="7" y1="14" x2="13" y2="14" stroke="#EC4899" strokeWidth="1.5"/>
                  <path d="M16 16L18 18L21 15" stroke="#22C55E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <div className="emr-settings-drawer__card-info">
                <div className="emr-settings-drawer__card-label">Diagnosis</div>
                <div className="emr-settings-drawer__card-desc">Display diagnosis section in EMR</div>
              </div>
            </div>
            <div className="emr-settings-drawer__card-right">
              <span className="emr-settings-drawer__card-status">{getEmrSetting('diagnosis', 'show') ? '' : 'OFF'}</span>
              <Switch
                                checked={getEmrSetting('diagnosis', 'show')}
                onChange={(checked) => {
                  setEmrSettings(prev => ({ ...prev, diagnosis: { ...prev.diagnosis, show: checked } }));
                  axios.put(`/apiV1/emr-settings/${selectedDoctor}/`, {
                    diagnosis: { show: checked }
                  }).then(() => message.success('Diagnosis setting updated')).catch(() => message.error('Failed to update'));
                }}
              />
            </div>
          </div>

          {/* Summary */}
          <div className="emr-settings-drawer__card">
            <div className="emr-settings-drawer__card-left">
              <div className="emr-settings-drawer__card-icon emr-settings-drawer__card-icon--summary">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <rect x="4" y="4" width="16" height="18" rx="2" fill="#F3E8FF" stroke="#8B5CF6" strokeWidth="1.5"/>
                  <line x1="8" y1="9" x2="16" y2="9" stroke="#8B5CF6" strokeWidth="1.5"/>
                  <line x1="8" y1="13" x2="14" y2="13" stroke="#8B5CF6" strokeWidth="1.5"/>
                  <line x1="8" y1="17" x2="12" y2="17" stroke="#8B5CF6" strokeWidth="1.5"/>
                  <circle cx="17" cy="17" r="3" fill="#22C55E"/>
                  <path d="M16 17L17 18L18.5 16.5" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <div className="emr-settings-drawer__card-info">
                <div className="emr-settings-drawer__card-label">Summary</div>
                <div className="emr-settings-drawer__card-desc">Display summary section in EMR</div>
              </div>
            </div>
            <div className="emr-settings-drawer__card-right">
              <span className="emr-settings-drawer__card-status">{getEmrSetting('summary', 'show') ? '' : 'OFF'}</span>
              <Switch
                                checked={getEmrSetting('summary', 'show')}
                onChange={(checked) => {
                  setEmrSettings(prev => ({ ...prev, summary: { ...prev.summary, show: checked } }));
                  axios.put(`/apiV1/emr-settings/${selectedDoctor}/`, {
                    summary: { show: checked }
                  }).then(() => message.success('Summary setting updated')).catch(() => message.error('Failed to update'));
                }}
              />
            </div>
          </div>

          {/* Medicines */}
          <div className="emr-settings-drawer__card">
            <div className="emr-settings-drawer__card-left">
              <div className="emr-settings-drawer__card-icon emr-settings-drawer__card-icon--medicines">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <rect x="6" y="3" width="12" height="18" rx="2" fill="#DCFCE7" stroke="#22C55E" strokeWidth="1.5"/>
                  <line x1="10" y1="8" x2="14" y2="8" stroke="#22C55E" strokeWidth="1.5"/>
                  <line x1="10" y1="12" x2="14" y2="12" stroke="#22C55E" strokeWidth="1.5"/>
                  <line x1="10" y1="16" x2="12" y2="16" stroke="#22C55E" strokeWidth="1.5"/>
                  <path d="M15 3V5C15 6.65685 16.3431 8 18 8H20" stroke="#22C55E" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
              </div>
              <div className="emr-settings-drawer__card-info">
                <div className="emr-settings-drawer__card-label">Medicines</div>
                <div className="emr-settings-drawer__card-desc">Display medicines section in EMR</div>
              </div>
            </div>
            <div className="emr-settings-drawer__card-right">
              <span className="emr-settings-drawer__card-status">{getEmrSetting('medicines', 'show') ? '' : 'OFF'}</span>
              <Switch
                                checked={getEmrSetting('medicines', 'show')}
                onChange={(checked) => {
                  setEmrSettings(prev => ({ ...prev, medicines: { ...prev.medicines, show: checked } }));
                  axios.put(`/apiV1/emr-settings/${selectedDoctor}/`, {
                    medicines: { show: checked }
                  }).then(() => message.success('Medicines setting updated')).catch(() => message.error('Failed to update'));
                }}
              />
            </div>
          </div>

          {/* Diagnostics */}
          <div className="emr-settings-drawer__card">
            <div className="emr-settings-drawer__card-left">
              <div className="emr-settings-drawer__card-icon emr-settings-drawer__card-icon--diagnostics">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="12" cy="12" r="8" fill="#E0E7FF" stroke="#6366F1" strokeWidth="1.5"/>
                  <circle cx="12" cy="12" r="4" fill="#6366F1"/>
                  <path d="M12 4V2M12 22V20M4 12H2M22 12H20" stroke="#6366F1" strokeWidth="1.5" strokeLinecap="round"/>
                  <circle cx="12" cy="12" r="2" fill="white"/>
                </svg>
              </div>
              <div className="emr-settings-drawer__card-info">
                <div className="emr-settings-drawer__card-label">Diagnostics</div>
                <div className="emr-settings-drawer__card-desc">Display diagnostics section in EMR</div>
              </div>
            </div>
            <div className="emr-settings-drawer__card-right">
              <span className="emr-settings-drawer__card-status">{getEmrSetting('diagnostics', 'show') ? '' : 'OFF'}</span>
              <Switch
                                checked={getEmrSetting('diagnostics', 'show')}
                onChange={(checked) => {
                  setEmrSettings(prev => ({ ...prev, diagnostics: { ...prev.diagnostics, show: checked } }));
                  axios.put(`/apiV1/emr-settings/${selectedDoctor}/`, {
                    diagnostics: { show: checked }
                  }).then(() => message.success('Diagnostics setting updated')).catch(() => message.error('Failed to update'));
                }}
              />
            </div>
          </div>

          {/* Next Follow-Up */}
          <div className="emr-settings-drawer__card">
            <div className="emr-settings-drawer__card-left">
              <div className="emr-settings-drawer__card-icon emr-settings-drawer__card-icon--followup">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <rect x="4" y="5" width="16" height="16" rx="2" fill="#FEF9C3" stroke="#EAB308" strokeWidth="1.5"/>
                  <path d="M8 11L12 15L16 11" stroke="#EAB308" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  <line x1="12" y1="15" x2="12" y2="3" stroke="#EAB308" strokeWidth="1.5"/>
                  <path d="M16 17H8" stroke="#EAB308" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
              </div>
              <div className="emr-settings-drawer__card-info">
                <div className="emr-settings-drawer__card-label">Next Follow-Up</div>
                <div className="emr-settings-drawer__card-desc">Display next follow-up section in EMR</div>
              </div>
            </div>
            <div className="emr-settings-drawer__card-right">
              <span className="emr-settings-drawer__card-status">{getEmrSetting('next_follow_up', 'show') ? '' : 'OFF'}</span>
              <Switch
                                checked={getEmrSetting('next_follow_up', 'show')}
                onChange={(checked) => {
                  setEmrSettings(prev => ({ ...prev, next_follow_up: { ...prev.next_follow_up, show: checked } }));
                  axios.put(`/apiV1/emr-settings/${selectedDoctor}/`, {
                    next_follow_up: { show: checked }
                  }).then(() => message.success('Next Follow-Up setting updated')).catch(() => message.error('Failed to update'));
                }}
              />
            </div>
          </div>

          {/* Advice */}
          <div className="emr-settings-drawer__card">
            <div className="emr-settings-drawer__card-left">
              <div className="emr-settings-drawer__card-icon emr-settings-drawer__card-icon--advice">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <rect x="4" y="6" width="16" height="14" rx="2" fill="#FED7AA" stroke="#F97316" strokeWidth="1.5"/>
                  <path d="M8 10H16" stroke="#F97316" strokeWidth="1.5" strokeLinecap="round"/>
                  <path d="M8 14H12" stroke="#F97316" strokeWidth="1.5" strokeLinecap="round"/>
                  <circle cx="17" cy="10" r="4" fill="#22C55E"/>
                  <path d="M15.5 10L16.5 11L18.5 9" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <div className="emr-settings-drawer__card-info">
                <div className="emr-settings-drawer__card-label">Advice</div>
                <div className="emr-settings-drawer__card-desc">Display advice section in EMR</div>
              </div>
            </div>
            <div className="emr-settings-drawer__card-right">
              <span className="emr-settings-drawer__card-status">{getEmrSetting('advice', 'show') ? '' : 'OFF'}</span>
              <Switch
                                checked={getEmrSetting('advice', 'show')}
                onChange={(checked) => {
                  setEmrSettings(prev => ({ ...prev, advice: { ...prev.advice, show: checked } }));
                  axios.put(`/apiV1/emr-settings/${selectedDoctor}/`, {
                    advice: { show: checked }
                  }).then(() => message.success('Advice setting updated')).catch(() => message.error('Failed to update'));
                }}
              />
            </div>
          </div>

          {/* Instructions */}
          <div className="emr-settings-drawer__card">
            <div className="emr-settings-drawer__card-left">
              <div className="emr-settings-drawer__card-icon emr-settings-drawer__card-icon--instructions">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <rect x="5" y="4" width="14" height="16" rx="2" fill="#E0F2FE" stroke="#0EA5E9" strokeWidth="1.5"/>
                  <path d="M9 9L11 11L15 7" stroke="#0EA5E9" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M9 14H15" stroke="#0EA5E9" strokeWidth="1.5" strokeLinecap="round"/>
                  <path d="M9 17H13" stroke="#0EA5E9" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
              </div>
              <div className="emr-settings-drawer__card-info">
                <div className="emr-settings-drawer__card-label">Instructions</div>
                <div className="emr-settings-drawer__card-desc">Display instructions section in EMR</div>
              </div>
            </div>
            <div className="emr-settings-drawer__card-right">
              <span className="emr-settings-drawer__card-status">{getEmrSetting('instructions', 'show') ? '' : 'OFF'}</span>
              <Switch
                                checked={getEmrSetting('instructions', 'show')}
                onChange={(checked) => {
                  setEmrSettings(prev => ({ ...prev, instructions: { ...prev.instructions, show: checked } }));
                  axios.put(`/apiV1/emr-settings/${selectedDoctor}/`, {
                    instructions: { show: checked }
                  }).then(() => message.success('Instructions setting updated')).catch(() => message.error('Failed to update'));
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
          <Button type="primary" className="emr-settings-drawer__save-btn" onClick={closeEmrSettingsDrawer}>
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
                <h6 className="m-0 text-capitalize" style={{fontWeight: "bold"}}>
                  {[
                    patient?.prefix ? mapPatientPrefix[patient?.prefix] : "",
                    patient?.first_name ?? "",
                    patient?.last_name ?? "",
                  ]?.join(" ")}
                </h6>
                <div className="d-flex flex-column  alilgn-items-center ">
                  <p className="m-0">
                    Age :{" "}
                    {patient?.dob ? calculateAge(patient?.dob) : patient?.age}{" "}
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
    <Select className="w-100" defaultValue="kg">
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
    <Select className="w-100" defaultValue="cm">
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
                <Select allowClear placeholder="Blood Group" className="w-100">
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
            <div className="col-md-6">
              <Form.Item label="Allergy" name="allergy">
                <Input className="w-100" placeholder="Allergy" />
              </Form.Item>
            </div>

            <div className="col-md-6">
              <Form.Item name="medical_history" label="Medical History">
                <Space.Compact className="w-100">
                  <Input
                    value={medicalHistoryInput}
                    onChange={(e) => {
                      setMedicalHistoryInput(e.target.value);
                    }}
                  />
                  <Button
                    onClick={() => {
                      if (!medicalHistoryInput) {
                        return;
                      }
                      setVitalSign({
                        ...vitalSign,
                        medical_history:
                          vitalSign?.medical_history === null || vitalSign?.medical_history === undefined
                            ? `${medicalHistoryInput}`
                            : `${vitalSign?.medical_history},${medicalHistoryInput}`,
                      });
                      setMedicalHistoryInput("");
                    }}
                    type="primary"
                  >
                    Add
                  </Button>
                </Space.Compact>
                <div className="d-flex flex-wrap gap-3">
                  {vitalSign?.medical_history
                    ?.split(",")
                    ?.map((item, _index) => {
                      return (
                        <Tag
                          key={item}
                          color="#7594D1"
                          closable
                          className="my-2"
                          onClose={(_e) => {
                            let updatedMedicalHistoryList =
                              vitalSign?.medical_history
                                ?.split(",")
                                ?.filter((each) => each !== item);

                            setVitalSign({
                              ...vitalSign,
                              medical_history:
                                updatedMedicalHistoryList?.length > 0
                                  ? updatedMedicalHistoryList?.join(",")
                                  : null,
                            });
                          }}
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                          }}
                        >
                          {item}
                        </Tag>
                      );
                    })}
                </div>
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
                  value={selectedDate && dayjs(selectedDate).isValid() ? dayjs(selectedDate) : dayjs()}
                  onChange={(date) => {
                    if (!date || !date.isValid()) return;

                    const selectedDay = dayjs(date);
                    const dayName = selectedDay.format('dddd');
                    const isSunday = selectedDay.day() === 0;

                    if (isSunday) {
                      message.error("Clinic is closed on Sundays");
                      return;
                    }

                    if (!isDayOpen(selectedDay)) {
                      message.error(`Clinic is closed on ${dayName}s`);
                      return;
                    }

                    if (selectedDay.isAfter(dayjs().startOf('day'))) {
                      setSelectedDate(selectedDay);
                      setSelectedFollowUp(-1);
                      setFollowUpDateModal(false);
                      message.success(`Follow-up set for ${selectedDay.format('DD MMM YYYY (dddd)')}`);
                    } else {
                      message.error("Please select a future date");
                    }
                  }}
                  disabledDate={(current) => {
                    if (!current || !current.isValid()) return true;

                    const currentDate = dayjs(current);
                    const isPastDate = currentDate.isBefore(dayjs().startOf('day'));
                    const isSunday = currentDate.day() === 0;
                    const isClinicClosed = !isDayOpen(currentDate);

                    return isPastDate || isSunday || isClinicClosed;
                  }}
                  allowClear={false}
                  format="DD MMM YYYY - dddd"
                  suffixIcon={<i className="fas fa-calendar-alt" style={{ color: '#6B7280' }}></i>}
                />
              </div>
            </div>
          </Modal>
      {limitExceedModal && (
        <LimitExceedModal
          open={limitExceedModal}
          onClose={() => {
            setLimitExceedModal(false);
          }}
        />
      )}
      {paymentModal && (
        <PaymentModal
          open={paymentModal}
          onClose={() => setPaymentModal(false)}
          appointment={safeJsonParse(sessionStorage.getItem("appointmentDetails")) || location?.state?.appointmentDetails}
          successCallBack={() => { }}
        />
      )}
      <PostPrescriptionGenerationModal
        open={prescriptionGeneratedModal}
        handleNavigatePostCompletion={handleNavigatePostCompletion}
      />
      <SymptomSeverityModal
        modalData={symptomSeverityModalData}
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
          setPrefilledObservations(
            prefilledObservations?.filter(
              (e) =>
                e?.data?.symptomes_fk !==
                symptomSeverityModalData?.symptom?.id
            )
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
              onPressEnter={(e) => {
                e.preventDefault();
                medicineTemplateForm.submit();
              }}
            />
          </Form.Item>
        </Form>

      </Modal>

      {}
      <EMRCreateGroupModal
        open={createGroupModal.open}
        onClose={closeCreateGroupModal}
        onSave={handleCreateGroupSave}
        title={`Create ${createGroupModal.section || ""} Group`.trim()}
      />
    </div>
  );
}

export default PrescriptionModel;

