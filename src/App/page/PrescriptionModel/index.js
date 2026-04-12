import {
  CloseCircleFilled,
  CloseOutlined,
  DeleteOutlined,
  DollarCircleOutlined,
  EditOutlined,
  EnterOutlined,
  FilePdfOutlined,
  HistoryOutlined,
  InfoCircleOutlined,
  LogoutOutlined,
  PlusOutlined,
  RightOutlined,
  SearchOutlined,
  SendOutlined,
  PhoneOutlined,
  MailOutlined,
  SettingOutlined,
  BulbOutlined,
  HolderOutlined,
  UserOutlined,
  CopyOutlined,
  FileTextOutlined,
  DownOutlined,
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
import { useEffect, useState, useRef, useCallback } from "react";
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
import MedicineTemplateDrawer from "../../component/MedicineTemplateDrawer";
import { DragDropContext, Droppable, Draggable } from "react-beautiful-dnd";
import MedicineTableHeader from "./components/MedicineTableHeader";
import { getPrescriptionDraft, createPrescriptionDraft, updatePrescriptionDraft } from "../../services/prescriptionDraft";
import AddNewQuestionModal from "../../component/MedicalHistoryModal";
import MedicalHistoryT2DMModal from "./components/MedicalHistoryT2DMModal";
import MedicalHistoryHypertensionModal from "./components/MedicalHistoryHypertensionModal";
import MedicalHistoryDrinkingWaterModal from "./components/MedicalHistoryDrinkingWaterModal";
import MedicalHistoryDiabetesMellitusModal from "./components/MedicalHistoryDiabetesMellitusModal";
import MedicalHistoryStomachPainModal from "./components/MedicalHistoryStomachPainModal";
import MedicalHistoryAllergicInformationModal from "./components/MedicalHistoryAllergicInformationModal";
import VitalSignsInlineForm from "./components/VitalSignsInlineForm";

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

const getComplaintChipKey = (label) =>
  formatComplaintChipLabel(label).toLowerCase();

const MEDICAL_HISTORY_MOST_USED = [
  "No Personal Medical History",
  "Heart Disease",
  "Asthma",
  "Diabetes",
  "Surgical History",
  "Allergic Information",
  "Risk factor",
  "Travel History",
  "Other",
  "Custom",
];

const MEDICAL_HISTORY_GROUPS = [
  "T2DM",
  "Hypertension",
  "Drinking water",
  "Diabetes Mellitus",
  "Stomach pain",
  "Allergic Information",
  "Risk factor",
  "Travel History",
  "Other",
  "Custom",
];

const COMPLAINT_GROUP_OPTIONS = ["Group 1", "Group 2", "Group 3", "Group 4"];

const DEFAULT_VITAL_SETTING_ROWS = [
  {
    id: "weight",
    label: "Weight",
    type: "Number",
    unit: "kg",
    unitOptions: ["kg", "lb"],
    mode: "BMI",
    modeOptions: ["BMI", "Manual", "Auto"],
    visible: true,
  },
  {
    id: "height",
    label: "Height",
    type: "Number",
    unit: "Feet",
    unitOptions: ["Feet", "cm", "m"],
    mode: "BMI",
    modeOptions: ["BMI", "Manual", "Auto"],
    visible: true,
  },
  {
    id: "temperature",
    label: "Temperature",
    type: "Number",
    unit: "*F",
    unitOptions: ["*F", "*C"],
    mode: "BMI",
    modeOptions: ["BMI", "Manual", "Auto"],
    visible: true,
  },
  {
    id: "bp",
    label: "Blood Pressure",
    type: "Number",
    unit: "BMI",
    unitOptions: ["BMI", "MMHG", "kPa"],
    mode: "Standing",
    modeOptions: ["Standing", "BMI", "Manual", "Auto"],
    visible: true,
  },
  {
    id: "pulse",
    label: "Pulse",
    type: "Number",
    unit: "BMI",
    unitOptions: ["BMI", "Min", "bpm"],
    mode: "BMI",
    modeOptions: ["BMI", "Manual", "Auto"],
    visible: true,
  },
  {
    id: "spo2",
    label: "SPO2",
    type: "Number",
    unit: "BMI",
    unitOptions: ["BMI", "%"],
    mode: "BMI",
    modeOptions: ["BMI", "Manual", "Auto"],
    visible: true,
  },
  {
    id: "waist",
    label: "Waist",
    type: "Number",
    unit: "BMI",
    unitOptions: ["BMI", "cm", "inch"],
    mode: "BMI",
    modeOptions: ["BMI", "Manual", "Auto"],
    visible: true,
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
  const [showMedicineGroup, setShowMedicineGroup] = useState(false);
  const [selectedMedicineGroup, setSelectedMedicineGroup] = useState([]);
  const [emrSettings, setEmrSettings] = useState({});
  const [emrSettingsLoading, setEmrSettingsLoading] = useState(true);
  const [_emrSettingsError, setEmrSettingsError] = useState(false);

  const [adviceSuggestionsEnabled] = useState(true);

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
  // Debounce timer ref for EMR smart suggestions
  const smartSuggestDebounceRef = useRef(null);

  const [findingsSearchField, setFindingsSearchField] = useState("");
  const [findingsSearchOptions, setFindingsSearchOptions] = useState([]);
  const [findingsSearchLoading, setFindingsSearchLoading] = useState(false);
  const [medicalHistorySearch, setMedicalHistorySearch] = useState("");
  const [selectedMedicalHistoryMostUsed, setSelectedMedicalHistoryMostUsed] = useState([]);
  const [selectedMedicalHistoryGroups, setSelectedMedicalHistoryGroups] = useState([]);
  const [showAddQuestionModal, setShowAddQuestionModal] = useState(false);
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
  const [diagnosticSearchLoading, setDiagnosticSearchLoading] = useState(false);
  const [diagnosticSearchTimeout, setDiagnosticSearchTimeout] = useState(null);
  const [savingDiagnostic, setSavingDiagnostic] = useState(false);

  const [adviceSearchField, setAdviceSearchField] = useState("");
  const [adviceSearchOptions, setAdviceSearchOptions] = useState([]);
  const [adviceSearchLoading, setAdviceSearchLoading] = useState(false);
  const [recentAdvice, setRecentAdvice] = useState([]);
  
  const [instructionSearchField, setInstructionSearchField] = useState("");
  const [instructionSearchOptions, setInstructionSearchOptions] = useState([]);
  const [instructionSearchLoading, setInstructionSearchLoading] = useState(false);
  const [recentInstructions, setRecentInstructions] = useState([]);

  const [adviceSearchTimeout, setAdviceSearchTimeout] = useState(null);
  const [instructionSearchTimeout, setInstructionSearchTimeout] = useState(null);
  // const [savingAdvice, setSavingAdvice] = useState(false);
  // const [savingInstruction, setSavingInstruction] = useState(false);

  const [_medicineSearchTerm, _setMedicineSearchTerm] = useState("");
  const [medicineSearchResults, setMedicineSearchResults] = useState([]);
  const [medicineSearchLoading, setMedicineSearchLoading] = useState(false);

  const [compositionSearchField, setCompositionSearchField] = useState("");
  const [compositionSearchResults, setCompositionSearchResults] = useState([]);
  const [compositionSearchLoading, setCompositionSearchLoading] = useState(false);

  const [clinicTimings, setClinicTimings] = useState([]);
  const [_loadingTimings, setLoadingTimings] = useState(false);


const [_lastPrescriptionData, setLastPrescriptionData] = useState(null);
const [dataSource, setDataSource] = useState(null);
const [_loadingLastCase, setLoadingLastCase] = useState(false);

  const validateSymptomInput = (input) => {
    // const validRegex = /^[a-zA-Z0-9\s.,!?()-]*$/;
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
      const response = await axios.get(`https://apidemo.welldonehealth.in/apiV1/timings/?branch=${branchId}`);
      console.log('Full response:', response.data);
    
      if (response.data && response.data.length > 0) {
        const timings = response.data[0].timing_json || [];
      setClinicTimings(timings);
      
        console.log('Clinic timings loaded:', timings);
        
         const sundayTiming = timings.find(timing => timing.day === 'Sunday');
        if (sundayTiming) {
        console.log('Sunday timing found:', sundayTiming);
        if (sundayTiming.is_open === false) {
          console.log('Clinic is closed on Sundays');
        } else {
          console.log('Clinic is open on Sundays');
        }
      } else {
        console.log('No Sunday timing found');
      }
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

useEffect(() => {
  console.log('=== CLINIC TIMINGS DEBUG ===');
  console.log('Clinic timings array:', clinicTimings);
  if (clinicTimings && clinicTimings.length > 0) {
    clinicTimings.forEach(timing => {
      console.log(`Day: ${timing.day}, is_open: ${timing.is_open}, isOpen: ${timing.isOpen}`);
    });
    
    const sundayTiming = clinicTimings.find(timing => timing.day === 'Sunday');
    console.log('Sunday timing details:', sundayTiming);
    if (sundayTiming) {
      console.log('Is Sunday closed?', sundayTiming.is_open === false || sundayTiming.isOpen === false);
    }
  }
  console.log('=== END DEBUG ===');
}, [clinicTimings]);

  const isDayOpen = useCallback((date) => {
     if (!clinicTimings || clinicTimings.length === 0) {
    console.log('No clinic timings available, assuming open');
    return true;
  }
  
    
    const dayName = date.format('dddd');
    const dayTiming = clinicTimings.find(timing => timing.day === dayName);
     console.log(`Checking ${dayName}:`, dayTiming);
  
  if (!dayTiming) {
    console.log(`No timing found for ${dayName}, assuming open`);
    return true;
  }
  
 
const isClosed = dayTiming.is_open === false || dayTiming.isOpen === false;
  console.log(`Clinic is ${isClosed ? 'CLOSED' : 'OPEN'} on ${dayName}`);
  
  return !isClosed;
}, [clinicTimings]);

  const fetchEMRSettings = async () => {
    setEmrSettingsLoading(true);
    setEmrSettingsError(false);
    try {
      const response = await axios.get(`https://apidemo.welldonehealth.in/apiV1/emr-settings/${selectedDoctor}/`);
      setEmrSettings(response.data);
      return response.data;
    } catch (error) {
      console.error("Error fetching EMR settings:", error);
      setEmrSettingsError(true);
      if (error?.response?.status !== 404) {
        message.error("Failed to fetch EMR settings");
      }

      const defaultSettings = {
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
  }

  useEffect(() => {
    if (selectedDoctor) {
      fetchEMRSettings()
        .then(settings => {
          console.log("EMR settings loaded:", settings);
        })
        .catch(error => {
          console.error("Failed to load EMR settings:", error);
        });
    }
  }, [selectedDoctor]);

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
    weight_unit: "kg",
    high_bp: "",
    low_bp: "",
    temperature: "",
    temperature_unit: "f",
    pulse: "",
    respiratory_rate: "",
    height: "",
    height_unit: "cm",
    menstrual: "",
    glucose_level: "",
    blood_group: "",
    referred_by: "",
    medical_history: "",
    allergy: "",
    spo2: "",
    bp_unit: "MMHG",
    bp_position: "Standing",
    head_circumference: "",
    waist: "",
    hip: "",
    bmi: "",
    bmi_unit: "KG./2",
    bsa: "",
    bsa_unit: "M2",
    lmp: null,
    edo: null,
  });
  const [_medicineTemplates, _setMedicineTemplates] = useState([]);
  const [templateSelected, setTemplateSelected] = useState(false);
  const [medicalHistoryInput, setMedicalHistoryInput] = useState("");
  const [_newSymptom, setNewSymptom] = useState();
  const [symptomFieldValue, setSymptomFieldValue] = useState("");
  const [symptomLoading, setSymptomLoading] = useState(false);
  const [symptomOptions, setSymptomOptions] = useState([]);
  const [symptoms, setSymptoms] = useState([]);
  const [_symptomsTagList, setSymptomsTagList] = useState([]);
  const [prefilledDiagnosis, setPrefilledDiagnosis] = useState([]);
  const [prefilledObservations, setPrefilledObservations] = useState([]);

  const [symptomFile, setSymptomsFile] = useState([]);

  const [summaryField, setSummaryField] = useState("");
  const [summaries, setSummaries] = useState([]);
  const [summaryTagList, setSummaryTagList] = useState([]);
  const [summaryFile, setSummaryFile] = useState([]);

  useEffect(() => {
    if (location?.state?.extracted_text) {
      setSummaries((prev) => {
        if (!prev.includes(location.state.extracted_text)) {
          return [...prev, location.state.extracted_text];
        }
        return prev;
      });
    }
  }, [location?.state?.extracted_text]);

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
  


  const [prescription, setPrescription] = useState([]);
  const [prescriptionIds, setPrescriptionIds] = useState([]);
  const [options, setOptions] = useState([]);
  const [preLoadedPresMedicineList, setPreLoadedPresMedicineList] = useState(
    []
  );
  const [value, setValue] = useState("");
  const [firstSuggestion, setFirstSuggestion] = useState(null);
  // const [medicineSearching, setMedicineSearching] = useState(false);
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

  const [symptomSeverityData, setSymptomSeverityData] = useState({});
  const [symptomSeverityModalData, setSymptomSeverityModalData] = useState({
    open: false,
    symptom: null,
    symptomData: {
      label: "",
    },
  });
  const [enableSymptomPopup, setEnableSymptomPopup] = useState(true);

  const [selectedDate, setSelectedDate] = useState(dayjs());
  const [selectedFollowUp, setSelectedFollowUp] = useState(null);
  const [days, setDays] = useState(7);
  const [followupNote, setFollowupNote] = useState("");

  const [investigations, setInvestigations] = useState([{
    id: Date.now(),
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
  const [allInvestigationTemplates, setAllInvestigationTemplates] = useState([]);
  const [investigationOptions, setInvestigationOptions] = useState([]);

  const [openDrawer, setOpenDrawer] = useState(false);

  const [mostUsedSymptoms, setMostUsedSymptoms] = useState([]);
  const [complaintsGroupsMenuOpen, setComplaintsGroupsMenuOpen] = useState(false);
  const [selectedComplaintGroups, setSelectedComplaintGroups] = useState([]);
  const [mostUsedLabTests, setMostUsedLabTests] = useState([]);
  // Smart AI suggestions returned by the backend ML engine
  const [_smartSuggestions, _setSmartSuggestions] = useState(null);

  const [medicineSerchValue, setMedicineSerchValue] = useState("");

  const [showAnatomyDrawer, setShowAnatomyDrawer] = useState(false);
  const [vitalSettingsModalOpen, setVitalSettingsModalOpen] = useState(false);
  const [vitalSettingsActiveTab, setVitalSettingsActiveTab] = useState("configure");
  const [vitalSettingRows, setVitalSettingRows] = useState(() =>
    DEFAULT_VITAL_SETTING_ROWS.map((row) => ({ ...row }))
  );
  const [vitalSettingsDraftRows, setVitalSettingsDraftRows] = useState([]);
  const [nameModal, setNameModal] = useState(false);
  const [medicineNameModal, setMedicineNameModal] = useState(false);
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
  const patientId = patient?.id || JSON.parse(sessionStorage.getItem('patientData'))?.id;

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
    setSelectedComplaintGroups((prev) =>
      prev[0] === group ? [] : [group]
    );
    setComplaintsGroupsMenuOpen(false);
  }, []);

  const openVitalSettingsModal = useCallback(() => {
    setVitalSettingsDraftRows(vitalSettingRows.map((row) => ({ ...row })));
    setVitalSettingsActiveTab("vitals");
    setVitalSettingsModalOpen(true);
  }, [vitalSettingRows]);

  const closeVitalSettingsModal = useCallback(() => {
    setVitalSettingsModalOpen(false);
  }, []);

  const updateVitalDraftRow = useCallback((rowId, patch) => {
    setVitalSettingsDraftRows((prev) =>
      prev.map((row) => (row.id === rowId ? { ...row, ...patch } : row))
    );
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

  const saveVitalSettingsDraft = useCallback(() => {
    if (vitalSettingsDraftRows.length) {
      setVitalSettingRows(vitalSettingsDraftRows.map((row) => ({ ...row })));
    }
    setVitalSettingsModalOpen(false);
  }, [vitalSettingsDraftRows]);

  // Ã¢â€â‚¬Ã¢â€â‚¬ Predictive EMR Autosuggestion Engine Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
  // Called whenever the doctor adds/removes any item across all 7 EMR fields.
  // Debounced at 400ms so rapid chip clicks don't spam the server.
  const fetchSmartSuggestions = useCallback(() => {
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

          // Override symptom chips: convert suggested_symptoms strings Ã¢â€ â€™ mostUsedSymptoms format
          if (Array.isArray(response.data.suggested_symptoms) && response.data.suggested_symptoms.length > 0) {
            const newSymptomChips = response.data.suggested_symptoms.map((name, idx) => ({
              value: name,
              label: name,
              data: { id: `smart-sym-${idx}`, symptomes: name, _isSmart: true },
            }));
            setMostUsedSymptoms(newSymptomChips);
          }

          // Override lab test chips: convert suggested_lab_test strings Ã¢â€ â€™ mostUsedLabTests format
          if (Array.isArray(response.data.suggested_lab_test) && response.data.suggested_lab_test.length > 0) {
            const newLabChips = response.data.suggested_lab_test.map((name, idx) => ({
              value: name,
              label: name,
              data: { id: `smart-lab-${idx}`, name, _isSmart: true },
            }));
            setMostUsedLabTests(newLabChips);
          }

          // Override advice chips: convert suggested_advice strings Ã¢â€ â€™ recentAdvice format
          if (Array.isArray(response.data.suggested_advice) && response.data.suggested_advice.length > 0) {
            const newAdviceChips = response.data.suggested_advice.map((text, idx) => ({
              id: `smart-adv-${idx}`,
              advice: text,
            }));
            setRecentAdvice(newAdviceChips);
          }

          // Override instruction chips: convert suggested_instructions strings Ã¢â€ â€™ recentInstructions format
          if (Array.isArray(response.data.suggested_instructions) && response.data.suggested_instructions.length > 0) {
            const newInstrChips = response.data.suggested_instructions.map((text, idx) => ({
              id: `smart-instr-${idx}`,
              instruction: text,
            }));
            setRecentInstructions(newInstrChips);
          }

          // Inject suggested_observation strings into prefilledObservations so
          // the existing renderObservationSuggestionTags picks them up automatically.
          if (Array.isArray(response.data.suggested_observation) && response.data.suggested_observation.length > 0) {
            const newObsOptions = response.data.suggested_observation.map((name, idx) => ({
              value: name,
              data: { id: `smart-obs-${idx}`, symptomes: name, _isSmart: true },
            }));
            setPrefilledObservations(prev => {
              // Remove previous smart entries, then prepend fresh ones
              const nonSmart = (prev || []).filter(o => !o?.data?._isSmart);
              return [...newObsOptions, ...nonSmart];
            });
          }

          // Inject suggested_diagnosis strings into prefilledDiagnosis so
          // the existing renderDiagnosisSuggestionTags picks them up automatically.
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

          // Override medicine chips: convert suggested_medicines strings Ã¢â€ â€™ preLoadedPresMedicineList format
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
        // Silently fail Ã¢â‚¬â€ suggestions are non-critical; don't disrupt the doctor's workflow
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

  // Trigger smart suggestions whenever any EMR field changes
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
  // Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬

  const todayKey = dayjs().format('YYYY-MM-DD');
  const draftStorageKey = doctorId && patientId
    ? `prescription_draft_${doctorId}_${patientId}_${todayKey}`
    : null;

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
        symptoms: (selectedSymptoms || []).map(e => e?.id).filter(Boolean),
        symptom_ids: (selectedSymptoms || []).map(e => e?.id).filter(Boolean),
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
        })).filter(s => s.id),
        diagnosis_data: (selectedDiagnosis || []).map(each => ({
          id: each?.id,
          symptoms: each?.symptomes || each?.label || each?.name || ''
        })).filter(s => s.id),
      observation: [],
      observation_str: [findings || []],
     
      findings: findings || [],
      findings_data: findings || [],
      observations: observations || [],
      //observations_data: observations || [],
      //observations_data: [observations] || [[]],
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
      console.debug('[Draft] buildDraftPayload', payload);
      return payload;
    } catch (e) {
      console.warn('Failed to build draft payload', e);
      return null;
    }
  }, [doctorId, patientId, patient, prescriptionIds, medicinalNote, prescription, selectedSymptoms, selectedDiagnosis, findings, observations, summaries, labTest, advice, instruction, days, selectedDate, followupNote, symptomSeverityData, symptomFile, getFollowUpDisplayText]); // Added getFollowUpDisplayText to dependencies

  const hydrateFromDraft = useCallback((draft) => {
    if (!draft) return;
    try {
      console.info('[Draft] hydrateFromDraft -> incoming draft', draft);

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
        // Also set IDs for any logic relying on them
        setPrescriptionIds(details.map(m => m?.id).filter(Boolean));
        console.info(`[Draft] hydrateFromDraft -> restored ${details.length} medicine rows`);
      } else if (Array.isArray(draft.medicine)) {
        // Fallback: only IDs available
        setPrescriptionIds(draft.medicine);
        console.info(`[Draft] hydrateFromDraft -> restored ${draft.medicine.length} medicine IDs (no details)`);
      }
      if (draft.medicine_json?.notes !== undefined) {
        setMedicinalNote(prev => ({ ...prev, note: draft.medicine_json?.notes || "" }));
      }

      if (Array.isArray(draft.symptoms)) {
        const existing = (selectedSymptoms || []);
        const merged = draft.symptoms.map(id => existing.find(e => e?.id === id) || { id });
        setSelectedSymptoms(merged);
      }
      if (Array.isArray(draft.symptoms_data) && draft.symptoms_data.length) {
        // Normalize backend shape {id, symptoms} to our UI shape {id, symptomes}
        const normalizedSymptoms = draft.symptoms_data
          .map(s => ({
            id: s?.id,
            symptomes: s?.symptoms || s?.symptomes || s?.label || s?.name || ''
          }))
          .filter(s => s.id);
        if (normalizedSymptoms.length) setSelectedSymptoms(normalizedSymptoms);
      }
      // Hydrate severity map either from compact array or object map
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

      // Findings and summary
      // if (Array.isArray(draft.observation_str)) {
      //   const flat = draft.observation_str.flat().filter(Boolean);
      //   setFindings(flat); // Updated from setObservations
      if (Array.isArray(draft.observation_str)) {
      const flat = draft.observation_str.flat().filter(Boolean);
      setFindings(flat);
    }
    // Also try direct findings field
    else if (Array.isArray(draft.findings)) {
      setFindings(draft.findings);
    }
    else if (Array.isArray(draft.findings_data)) {
      setFindings(draft.findings_data);
    }

    // Hydrate Observations (separate section)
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

      // Lab tests (support aliases diagnostics/diagnostics_data)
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

      // Advice & Instructions (stored as comma-separated strings)
      if (typeof draft.advice === 'string') {
        setAdvice(draft.advice ? draft.advice.split(',').map(s => s.trim()).filter(Boolean) : []);
      }
      if (typeof draft.instruction === 'string') {
        setInstruction(draft.instruction ? draft.instruction.split(',').map(s => s.trim()).filter(Boolean) : []);
      }

      // Follow up: accept multiple keys for compatibility
      // Prefer structured selection if present
      const fuSel = draft.follow_up_selection;
      if (fuSel && typeof fuSel === 'object') {
        if (fuSel.type === 'date' && fuSel.date) {
          const parsed = dayjs(fuSel.date);
          if (parsed.isValid()) {
            setSelectedDate(parsed);
            setSelectedFollowUp(-1);
          }
        } else if (fuSel.type === 'preset') {
          // Trust value from draft (should be one of followupOptions.value)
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
            // Match units: Days, Weeks, Months
            const unitMatch = followUpStr.match(/^After\s+(\d+)\s+(Day|Days|Week|Weeks|Month|Months)$/i);
            if (unitMatch) {
              const num = parseInt(unitMatch[1], 10);
              const unitRaw = unitMatch[2].toLowerCase();
              const unit = unitRaw.endsWith('s') ? unitRaw : `${unitRaw}s`;
              const label = `${num} ${unit.charAt(0).toUpperCase()}${unit.slice(1)}`; // e.g., "3 Months"
              const opt = (followupOptions || []).find(o => o?.label?.toLowerCase() === label.toLowerCase());
              if (opt) {
                setSelectedFollowUp(opt.value);
              }
              if (unit.startsWith('day') && !isNaN(num)) setDays(num);
            } else {
              // Legacy: only days present (e.g., "After 7 days")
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

      // Investigations (prefer 'investigation' from backend; fallback to 'investigations' if present)
      const invArray = Array.isArray(draft.investigation)
        ? draft.investigation
        : (Array.isArray(draft.investigations) ? draft.investigations : null);
      if (Array.isArray(invArray)) {
        if (!Array.isArray(draft.investigation) && Array.isArray(draft.investigations)) {
          console.info('[Draft] hydrateFromDraft -> using legacy key \'investigations\'');
        }
        const restored = invArray.map(item => ({
          id: Date.now() + Math.random(),
          parameter: item.parameter || '',
          result: item.result || '',
          unit: item.unit || '',
          ref_range: item.ref_range || '',
          isNewParameter: false,
          backendId: null
        }));
        // Ensure there is one empty row at the end for UX
        restored.push({
          id: Date.now() + Math.random(),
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
  }, [labTest, selectedDiagnosis, selectedSymptoms]); // Updated from observations

  // Load draft from backend or localStorage on mount/patient change
  const load = async (source = 'auto') => {
    if (!doctorId || !patientId) return;

    // If explicitly loading last case, clear any draft first
  if (source === 'last-case') {
    clearLocalDraft();
    await loadLastCaseData();
    return;
  }

  // Auto-load logic: try draft first, don't auto-load last case
  if (source === 'auto') {
    

    // Try backend first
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
      // ignore
    }

    // Fallback to localStorage
    if (draftStorageKey) {
      try {
        const raw = localStorage.getItem(draftStorageKey);
        if (raw) {
          const localDraft = JSON.parse(raw);
          console.info('[Draft] load -> local draft found', localDraft);
          hydrateFromDraft(localDraft);
        }
      } catch (e) {
        // Ignore local draft parse/read failures
      }
    }
  }
  };

  useEffect(() => {
    if (doctorId && patientId) {
      load('auto');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [doctorId, patientId]);

  // Save draft (POST/PUT) with offline fallback
  const saveDraft = useCallback(async () => {
    const payload = buildDraftPayload();
    if (!payload?.doctor || !payload?.patient) {
      message.warning('Cannot save draft: missing doctor/patient');
      return { ok: false };
    }

    // Cache locally (offline support)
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

  // After successful final submit, clear local draft cache
  const clearLocalDraft = useCallback(() => {
    if (draftStorageKey) {
      try { localStorage.removeItem(draftStorageKey); } catch (e) {}
    }
    setHasRemoteDraft(false);
  }, [draftStorageKey]);

  // Manual save (UI) lock and handler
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

  // Save advice to backend with error handling
  const saveAdviceToBackend = useCallback(async (adviceText) => {
    try {
      // Get branch ID and doctor ID from localStorage
      const branchId = localStorage.getItem('selectedBranch') || dataValue?.dataState?.selectedBranch;
      const doctorId = localStorage.getItem('selectedDoctor') || dataValue?.dataState?.selectedDoctor;
      
      if (!branchId || !doctorId) {
        message.error("Branch ID or Doctor ID not found");
        return false;
      }
      
      const payload = {
        advice: adviceText,
        description: "", // We don't have a description in the input, so send empty
        branch: parseInt(branchId),
        doctor: parseInt(doctorId)
      };
      
      await axios.post('https://apidemo.welldonehealth.in/apiV1/advice-catlog/', payload);
      return true;
    } catch (error) {
      console.error("Error saving advice:", error);
      return false;
    }
  }, [dataValue?.dataState]);

  // Save instruction to backend with error handling
  const saveInstructionToBackend = useCallback(async (instructionText) => {
    try {
      // Get branch ID and doctor ID from localStorage
      const branchId = localStorage.getItem('selectedBranch') || dataValue?.dataState?.selectedBranch;
      const doctorId = localStorage.getItem('selectedDoctor') || dataValue?.dataState?.selectedDoctor;
      
      if (!branchId || !doctorId) {
        message.error("Branch ID or Doctor ID not found");
        return false;
      }
      
      const payload = {
        instruction: instructionText,
        description: "", // We don't have a description in the input, so send empty
        branch: parseInt(branchId),
        doctor: parseInt(doctorId)
      };
      
      await axios.post('https://apidemo.welldonehealth.in/apiV1/instruction-catlog/', payload);
      return true;
    } catch (error) {
      console.error("Error saving instruction:", error);
      return false;
    }
  }, [dataValue?.dataState]);

  // Function to save new finding to backend with duplicate check
  const saveFindingToBackend = useCallback(async (findingText) => {
    try {
      // Get branch ID from localStorage
      const branchId = localStorage.getItem('selectedBranch') || dataValue?.dataState?.selectedBranch;
      
      if (!branchId) {
        console.error('Branch ID not found in localStorage');
        return;
      }

      // Check if this finding already exists in the backend
      try {
        const existingResponse = await axios.get(`https://apidemo.welldonehealth.in/apiV1/symptomes-catlog/`, {
          params: {
            branch: parseInt(branchId),
            is_observation: true,
            search: findingText
          }
        });
        
        // If we find an exact match, don't create a duplicate
        if (existingResponse.data && existingResponse.data.length > 0) {
          const exactMatch = existingResponse.data.find(
            item => item.symptomes.trim().toLowerCase() === findingText.trim().toLowerCase()
          );
          
          if (exactMatch) {
            console.log('Finding already exists in backend:', exactMatch);
            return exactMatch; // Return the existing finding
          }
        }
      } catch (searchError) {
        console.error('Error checking for existing finding:', searchError);
        // Continue with saving even if the check fails
      }

      const payload = {
        symptomes: findingText,
        branch: parseInt(branchId),
        is_observation: true
      };

      const response = await axios.post('https://apidemo.welldonehealth.in/apiV1/symptomes-catlog/', payload);
      console.log('Finding saved to backend successfully');
      return response.data;
    } catch (error) {
      console.error('Failed to save finding to backend:', error);
      // Don't show error to user as it's not critical
      throw error; // Re-throw to handle in the calling function
    }
  }, [dataValue?.dataState?.selectedBranch]);

  // Function to save new observations to backend
  const saveObservationToBackend = useCallback(async (observationText) => {
    try {
      // Get branch ID from localStorage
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

      await axios.post('https://apidemo.welldonehealth.in/apiV1/symptomes-catlog/', payload);
      console.log('Observation saved to backend successfully');
    } catch (error) {
      console.error('Failed to save observation to backend:', error);
      // Don't show error to user as it's not critical
    }
  }, [dataValue?.dataState?.selectedBranch]);


// Function to save new diagnostic to backend
const saveDiagnosticToBackend = useCallback(async (diagnosticText) => {
  try {
    // Check if diagnostic test is already added in the current prescription
    const existingByName = labTest.some(
      test => test.name && diagnosticText && 
              test.name.toLowerCase() === diagnosticText.toLowerCase()
    );
    
    if (existingByName) {
      message.info('This diagnostic test is already added');
      return false;
    }

    // Get branch ID from localStorage
    const branchId = localStorage.getItem('selectedBranch') || dataValue?.dataState?.selectedBranch;
    
    if (!branchId) {
      message.error('Branch ID not found');
      return false;
    }

    const payload = {
      name: diagnosticText,
      branch: parseInt(branchId)
    };

    const response = await axios.post('https://apidemo.welldonehealth.in/apiV1/lab-test-catlog/', payload);
    
    // Add the new diagnostic to the list immediately
    if (response.data) {
      setLabTest(prev => [...prev, response.data]);
      
      // Also add to search options and mostUsedLabTests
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

// Enhanced save new diagnostic function
const handleSaveNewDiagnostic = useCallback(async () => {
  const diagnosticText = diagnosticSearchField.trim();
  if (!diagnosticText) {
    message.warning('Please enter diagnostic text');
    return;
  }

  // Enhanced duplicate check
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
    // Error message is handled in saveDiagnosticToBackend
  } finally {
    setSavingDiagnostic(false);
  }
}, [diagnosticSearchField, labTest, saveDiagnosticToBackend]);


// Enhanced diagnostic search handler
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

    const response = await axios.get(`https://apidemo.welldonehealth.in/apiV1/lab-test-catlog/`, {
      params: {
        search: searchText.trim(),
        branch: parseInt(branchId)
      }
    });

    if (response.data && Array.isArray(response.data)) {
      // Filter out already added diagnostics by ID and name
      const existingIds = new Set(labTest.map(test => test?.id));
      const existingNames = new Set(labTest.map(test => test?.name?.toLowerCase()));

      const options = response.data
        .filter(each => {
          if (!each) return false;
          // Check both by ID and by name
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

// Enhanced diagnostic search with debouncing
const handleDiagnosticSearchChange = useCallback((value) => {
  setDiagnosticSearchField(value);
  
  // Clear existing timeout
  if (diagnosticSearchTimeout) {
    clearTimeout(diagnosticSearchTimeout);
  }
  
  // Set new timeout for search
  if (value && value.trim().length >= 2) {
    const newTimeout = setTimeout(() => {
      handleDiagnosticSearch(value);
    }, 500);
    
    setDiagnosticSearchTimeout(newTimeout);
  } else {
    setDiagnosticSearchOptions([]);
  }
}, [diagnosticSearchTimeout, handleDiagnosticSearch]);
  // Fetch recent advice and instructions with error handling
  useEffect(() => {
    const fetchRecentAdvice = async () => {
      try {
        const doctorId = localStorage.getItem('selectedDoctor') || dataValue?.dataState?.selectedDoctor;
        const branchId = localStorage.getItem('selectedBranch') || dataValue?.dataState?.selectedBranch;
        
        if (!doctorId || !branchId) return;
        
        const response = await axios.get(`https://apidemo.welldonehealth.in/apiV1/advice-catlog/`, {
          params: {
            frequent: true,
            doctor_id: doctorId,
            branch: branchId  // Add branch parameter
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
        
        const response = await axios.get(`https://apidemo.welldonehealth.in/apiV1/instruction-catlog/`, {
          params: {
            frequent: true,
            doctor_id: doctorId,
            branch: branchId  // Add branch parameter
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

  // Enhanced advice search handler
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
      
      const response = await axios.get(`https://apidemo.welldonehealth.in/apiV1/advice-catlog/`, {
        params: {
          search: searchText.trim(),
          doctor_id: doctorId,
          branch: branchId  // Add branch parameter
        }
      });
      
      if (response.data && Array.isArray(response.data)) {
        // Filter out already added advice and create options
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
      // Don't show error message for search failures
    } finally {
      setAdviceSearchLoading(false);
    }
  }, [advice, dataValue?.dataState?.selectedBranch]);

  // Enhanced instruction search handler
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
      
      const response = await axios.get(`https://apidemo.welldonehealth.in/apiV1/instruction-catlog/`, {
        params: {
          search: searchText.trim(),
          doctor_id: doctorId,
          branch: branchId  // Add branch parameter
        }
      });
      
      if (response.data && Array.isArray(response.data)) {
        // Filter out already added instructions and create options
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

  // Enhanced save advice function
  const saveAdvice = useCallback(async (e) => {
    if (e) e.preventDefault();
    
    const adviceText = adviceSearchField.trim();
    if (!adviceText) {
      message.warning('Please enter advice text');
      return;
    }

    // Check if already in the current advice list
    if (advice.some(item => item.toLowerCase() === adviceText.toLowerCase())) {
      message.info('This advice is already added');
      setAdviceSearchField("");
      return;
    }

    // setSavingAdvice(true);
    try {
      const success = await saveAdviceToBackend(adviceText);
      if (success) {
        // Add to current advice list
        setAdvice(prev => [...prev, adviceText]);
        setAdviceSearchField("");
        setAdviceSearchOptions([]);
        message.success('Advice added successfully!');
      }
    } catch (error) {
      console.error('Error saving advice:', error);
      message.error('Failed to save advice');
    } finally {
      // setSavingAdvice(false);
    }
  }, [adviceSearchField, advice, saveAdviceToBackend]);

  // Enhanced save instruction function
  const saveInstruction = useCallback(async (e) => {
    if (e) e.preventDefault();
    
    const instructionText = instructionSearchField.trim();
    if (!instructionText) {
      message.warning('Please enter instruction text');
      return;
    }

    // Check if already in the current instruction list
    if (instruction.some(item => item.toLowerCase() === instructionText.toLowerCase())) {
      message.info('This instruction is already added');
      setInstructionSearchField("");
      return;
    }

    // setSavingInstruction(true);
    try {
      const success = await saveInstructionToBackend(instructionText);
      if (success) {
        // Add to current instruction list
        setInstruction(prev => [...prev, instructionText]);
        setInstructionSearchField("");
        setInstructionSearchOptions([]);
        message.success('Instruction added successfully!');
      }
    } catch (error) {
      console.error('Error saving instruction:', error);
      message.error('Failed to save instruction');
    } finally {
      // setSavingInstruction(false);
    }
  }, [instructionSearchField, instruction, saveInstructionToBackend]);

  // Enhanced advice search with better debouncing
  const handleAdviceSearchChange = useCallback((value) => {
    setAdviceSearchField(value);
    
    // Clear existing timeout
    if (adviceSearchTimeout) {
      clearTimeout(adviceSearchTimeout);
    }
    
    // Set new timeout for search
    if (value && value.trim().length >= 2) {
      const newTimeout = setTimeout(() => {
        handleAdviceSearch(value);
      }, 500); // Increased debounce time to 500ms
      
      setAdviceSearchTimeout(newTimeout);
    } else {
      setAdviceSearchOptions([]);
    }
  }, [adviceSearchTimeout, handleAdviceSearch]);

  // Enhanced instruction search with better debouncing
  const handleInstructionSearchChange = useCallback((value) => {
    setInstructionSearchField(value);
    
    // Clear existing timeout
    if (instructionSearchTimeout) {
      clearTimeout(instructionSearchTimeout);
    }
    
    // Set new timeout for search
    if (value && value.trim().length >= 2) {
      const newTimeout = setTimeout(() => {
        handleInstructionSearch(value);
      }, 500); // Increased debounce time to 500ms
      
      setInstructionSearchTimeout(newTimeout);
    } else {
      setInstructionSearchOptions([]);
    }
  }, [instructionSearchTimeout, handleInstructionSearch]);

  // Cleanup timeouts on component unmount
  useEffect(() => {
    return () => {
      if (adviceSearchTimeout) {
        clearTimeout(adviceSearchTimeout);
      }
      if (instructionSearchTimeout) {
        clearTimeout(instructionSearchTimeout);
      }
    };
  }, [adviceSearchTimeout, instructionSearchTimeout]);

  useEffect(() => {
    const storedPatient = JSON.parse(sessionStorage.getItem("patientData")) || location?.state?.patient;
    if (storedPatient) {
      setPatient(storedPatient);
      if (storedPatient?.template) {
        let template = storedPatient?.template;
        handleSelectTemplate(template);
      }
      fetchVitals();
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

  const toggleSubSection = (sectionName) => {
    setOpenSubSections((prev) => {
      const next = new Set(prev);
      if (next.has(sectionName)) {
        next.delete(sectionName);
      } else {
        next.add(sectionName);
      }
      return next;
    });
  };

  const closeSubSection = (e, sectionName) => {
    if (e) e.stopPropagation();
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
          icon={<CloseOutlined />}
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

  const toggleMedicalHistoryMostUsed = (item) => {
    setSelectedMedicalHistoryMostUsed((prev) =>
      prev.includes(item) ? prev.filter((v) => v !== item) : [...prev, item]
    );
  };

  const toggleMedicalHistoryGroup = (item) => {
    setSelectedMedicalHistoryGroups((prev) =>
      prev.includes(item) ? prev.filter((v) => v !== item) : [...prev, item]
    );
  };

  const handleMedicalHistoryGroupClick = (item) => {
    if (item === "T2DM") {
      setT2dmModalOpen(true);
      return;
    }
    if (item === "Hypertension") {
      setHypertensionModalOpen(true);
      return;
    }
    if (item === "Drinking water") {
      setDrinkingWaterModalOpen(true);
      return;
    }
    if (item === "Diabetes mellitus" || item === "Diabetes Mellitus") {
      setDiabetesMellitusModalOpen(true);
      return;
    }
    if (item === "Stomach pain" || item === "Stomach Pain") {
      setStomachPainModalOpen(true);
      return;
    }
    if (item === "Allergic Information" || item === "Allergic information") {
      setAllergicInformationModalOpen(true);
      return;
    }
    toggleMedicalHistoryGroup(item);
  };

  const handleAllergicInformationModalSave = (detail) => {
    setMedicalHistoryAllergicInformationDetail(detail);
    setSelectedMedicalHistoryGroups((prev) =>
      prev.includes("Allergic Information") ? prev : [...prev, "Allergic Information"]
    );
  };

  const handleAllergicInformationModalDelete = () => {
    setMedicalHistoryAllergicInformationDetail({
      severity: null,
      notes: "",
    });
    setSelectedMedicalHistoryGroups((prev) => prev.filter((v) => v !== "Allergic Information"));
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
    //let observationValues = template?.observation_str?.flat();
     // FIX: Safely handle observation_str data
  let observationValues = [];
  if (template?.observation_str) {
    try {
      // Handle different possible formats for observation_str
      if (Array.isArray(template.observation_str)) {
        // If it's already an array, flatten it safely
        observationValues = template.observation_str.flat().filter(Boolean);
      } else if (typeof template.observation_str === 'string') {
        // If it's a string, try to parse it or use as single value
        observationValues = [template.observation_str];
      }
    } catch (error) {
      console.warn('Error processing observation_str:', error);
      observationValues = [];
    }
  }
  
  // FIX: Also check for findings data as fallback
  if (observationValues.length === 0 && template?.findings) {
    if (Array.isArray(template.findings)) {
      observationValues = [...template.findings];
    } else if (typeof template.findings === 'string') {
      observationValues = [template.findings];
    }
  }
    setSelectedSymptoms([...selectedSymptoms, ...symptomValues]);
    setSymptomSeverityData(symptom_severity_data);
    setFindings([...findings, ...observationValues]); // Updated from setObservations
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
        frequency: each?.additional?.frequency_obj?.title || "", // Use title
        frequency_obj: each?.additional?.frequency_obj,
        Intake: each?.additional?.Intake_obj?.title || "", // Use title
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
    // Filter out medicines already present by id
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
        frequency: each?.additional?.frequency_obj?.title || "", // Use title
        frequency_obj: each?.additional?.frequency_obj,
        Intake: each?.additional?.Intake_obj?.title || "", // Use title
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
    // Filter out medicines already present by id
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

  function fetchVitals() {
    axios.get(`https://apidemo.welldonehealth.in/apiV1/patient/${JSON.parse(sessionStorage.getItem('patientData'))?.id}/`).then((res) => {
      const d = res.data;
      setVitalSign((prev) => ({
        ...prev,
        weight: d?.weight ?? prev.weight,
        weight_unit: d?.weight_unit || prev.weight_unit || "kg",
        high_bp: d?.high_bp ?? prev.high_bp,
        low_bp: d?.low_bp ?? prev.low_bp,
        temperature: d?.temperature ?? prev.temperature,
        temperature_unit: d?.temperature_unit || prev.temperature_unit || "f",
        pulse: d?.pulse ?? prev.pulse,
        respiratory_rate: d?.respiratory_rate ?? prev.respiratory_rate,
        height: d?.height ?? prev.height,
        height_unit: d?.height_unit || prev.height_unit || "cm",
        menstrual: d?.menstrual ?? prev.menstrual,
        glucose_level: d?.glucose_level ?? prev.glucose_level,
        blood_group: d?.blood_group ?? prev.blood_group,
        referred_by: d?.referred_by ?? prev.referred_by ?? null,
        medical_history: d?.medical_history ?? prev.medical_history ?? null,
        allergy: d?.allergy ?? prev.allergy ?? null,
        spo2: d?.spo2 ?? prev.spo2,
        bp_unit: d?.bp_unit || prev.bp_unit || "MMHG",
        bp_position: d?.bp_position || prev.bp_position || "Standing",
        head_circumference: d?.head_circumference ?? prev.head_circumference,
        waist: d?.waist ?? prev.waist,
        hip: d?.hip ?? prev.hip,
        bmi: d?.bmi ?? prev.bmi,
        bmi_unit: d?.bmi_unit || prev.bmi_unit || "KG./2",
        bsa: d?.bsa ?? prev.bsa,
        bsa_unit: d?.bsa_unit || prev.bsa_unit || "M2",
        lmp: d?.lmp ?? prev.lmp,
        edo: d?.edo ?? prev.edo,
      }));
    });
  }
  
  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      if (value?.length > 2) {
        handleSearch(value);
      }
    }, 300);

    return () => clearTimeout(debounceTimer); // Clear the timer on unmount or when value changes
  }, [value]);

  const handleSearch = useCallback((searchText) => {
    // setMedicineSearching(true);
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
        // setMedicineSearching(false);
      });
  }, [dataValue?.dataState?.selectedDoctor]);

  // Update first suggestion when medicine options change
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
        // Sort alphabetically by symptom name
        // ?.sort((a, b) => a.symptomes.localeCompare(b.symptomes))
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

  // Helper function to check if a drug is a duplicate
  const isDrugDuplicate = useCallback((newDrug, existingDrugs) => {
    return existingDrugs.some(drug => {
      const sameName = (drug.drug_name || '').toLowerCase() === (newDrug.drug_name || '').toLowerCase();
      const sameType = (drug.type || '').toLowerCase() === (newDrug.type || '').toLowerCase();
      const sameComposition = (drug.composition_name || '').toLowerCase() === (newDrug.composition_name || '').toLowerCase();
      return sameName && sameType && sameComposition;
    });
  }, []);

  // Update the onMedicineSelect function
  const onMedicineSelect = useCallback((selectedValue, selectedDrug) => {
    setMedicineSerchValue("");
    setValue(selectedValue);
    const selId = selectedDrug?.data?.id;

    // Extract the frequency title from frequency_obj, not the ID
    const frequencyTitle = selectedDrug?.data?.additional?.frequency_obj?.title || "";
    
    // Create the new drug object
    const newDrug = {
      id: selId,
      drug_name: selectedValue,
      type: selectedDrug?.data?.drug_form,
      composition_name: selectedDrug?.data?.composition_name,
      number_of_tablets: null,
      frequency: frequencyTitle, // Use the title here, not the ID
      frequency_obj: selectedDrug?.data?.additional?.frequency_obj,
      Intake: selectedDrug?.data?.additional?.Intake_obj?.title || "", // Also use title for Intake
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

    // Check for duplicate drug by name, type, and composition
    if (isDrugDuplicate(newDrug, prescription)) {
      message.info("This drug with the same details is already added.");
      setValue("");
      setOptions([]);
      return;
    }

    // Also check by ID for additional safety
    const existsById = prescription.some(m => m?.id === selId);
    if (existsById) {
      message.info('Medicine already added');
      setValue("");
      setOptions([]);
      return;
    }

    // Add the drug if no duplicates found
    setPrescription([...prescription, newDrug]);
    const nextIds = new Set([...prescriptionIds, selId]);
    setPrescriptionIds(Array.from(nextIds));
    setValue("");
    setOptions([]);

    // Auto-advance: open Investigations accordion as next step
    setOpenSubSections(prev => new Set([...prev, 'investigations']));
  }, [isDrugDuplicate, prescription, prescriptionIds]);

  // Update the addDrugHandler function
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
      
      // Create the new drug object
      const newDrug = {
        id: res?.data?.id,
        drug_name: res?.data?.product_name,
        type: res?.data?.drug_form,
        composition_name: res?.data?.composition_name,
        number_of_tablets: null,
        frequency: res?.data?.additional?.frequency_obj?.title || "", // Use title, not ID
        frequency_obj: res?.data?.additional?.frequency_obj,
        Intake: res?.data?.additional?.Intake_obj?.title || "", // Use title, not ID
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

      // Check for duplicate drug by name, type, and composition
      if (isDrugDuplicate(newDrug, prescription)) {
        message.info("This drug with the same details is already added.");
        onAddNewDrugDrawerClose();
        return;
      }

      // Add the drug if no duplicates found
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

  useEffect(() => {
    handleSearch();
  }, [handleSearch]);
  
  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      if (symptomFieldValue?.length > 2) {
        handleSymptomSearch(symptomFieldValue);
      }
    }, 300);

    return () => clearTimeout(debounceTimer); // Clear the timer on unmount or when symptomFieldValue changes
  }, [symptomFieldValue]);

  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      if (diagnosisField?.length > 2) {
        handleDiagnosisSearch({
          search: diagnosisField,
          branch: dataValue?.dataState?.selectedBranch,
          is_diagnosis: true,
        });
      }
    }, 300);

    return () => clearTimeout(debounceTimer); // Clear the timer on unmount or when symptomFieldValue changes
  }, [diagnosisField]);

  // Handle findings search
  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      if (findingsSearchField?.length > 2) {
        handleFindingsSearch(findingsSearchField);
      }
    }, 300);

    return () => clearTimeout(debounceTimer);
  }, [findingsSearchField]);

  const handleFindingsSearch = useCallback(async (searchText) => {
  if (!searchText || searchText.length < 2) {
    setFindingsSearchOptions([]);
    return;
  }

  setFindingsSearchLoading(true);
  try {
    // Get branch ID from localStorage
    const branchId = localStorage.getItem('selectedBranch') || dataValue?.dataState?.selectedBranch;
    
    if (!branchId) {
      console.error('Branch ID not found in localStorage');
      setFindingsSearchOptions([]);
      return;
    }

    // Updated API endpoint with branch ID and is_observation parameter
    const response = await axios.get(`https://apidemo.welldonehealth.in/apiV1/symptomes-catlog/`, {
      params: {
        branch: parseInt(branchId),
        is_observation: true,
        search: searchText
      }
    });
    
    // Map the response directly to options, preserving the order from the API
    const options = response?.data?.map((each, index) => ({
      key: `finding-${index}`, // Add a key to preserve order
      value: each?.symptomes,
      label: each?.symptomes, // Explicitly set label
      data: each,
    }));
    
    setFindingsSearchOptions(options);
  } catch (err) {
    console.error("Error fetching findings search results:", err);
    setFindingsSearchOptions([]);
  } finally {
    setFindingsSearchLoading(false);
  }
}, [dataValue?.dataState?.selectedBranch]);

  // Function to save new finding to backend with duplicate check
  const saveNewFinding = useCallback(async () => {
    const findingText = findingsSearchField.trim();
    if (!findingText) return;

    // Check for duplicates in a case-insensitive manner
    const isDuplicate = findings.some(
      existingFinding => existingFinding.trim().toLowerCase() === findingText.toLowerCase()
    );
    
    if (isDuplicate) {
      message.warning("This finding already exists in the list");
      return;
    }

    try {
      // Save to backend
      await saveFindingToBackend(findingText);

      // Add to the findings list
      setFindings([...findings, findingText]);

      // Clear the search field and options
      setFindingsSearchField("");
      setFindingsSearchOptions([]);

      message.success("Finding saved successfully!");
    } catch (error) {
      message.error("Failed to save finding");
    }
  }, [findings, findingsSearchField, saveFindingToBackend]);

  const onFindingsSearchSelect = useCallback((selectedValue, selectedObj) => {
  // Check if finding already exists by ID
  const findingExistsById = findings.some(
    finding => finding.id === selectedObj?.data?.id
  );
  
  // Check if finding already exists by name (case-insensitive)
  const findingNameExists = findings.some(
    finding => finding.trim().toLowerCase() === selectedValue.trim().toLowerCase()
  );
  
  if (findingExistsById || findingNameExists) {
    message.warning('This finding already exists in the list');
    setFindingsSearchField("");
    setFindingsSearchOptions([]);
    return;
  }
  
  // Add the finding if it's not a duplicate
  setFindings([...findings, selectedValue]);
  setFindingsSearchField("");
  setFindingsSearchOptions([]);
}, [findings]);

  const handleSymptomSearch = useCallback((searchText) => {
  setSymptomLoading(true);
  axios
    .get(
      `apiV1/symptomes-catlog/?search=${searchText}&branch=${dataValue?.dataState?.selectedBranch}`
    )
    .then((res) => {
      // Get all symptoms from API response - API already returns them alphabetically
      const apiSymptoms = res?.data
        ?.filter((e) => !e.is_diagnosis && !e.is_observation)
        ?.map((each) => {
          return {
            value: each?.symptomes,
            data: each,
          };
        });

      // Mark which symptoms are already selected
      const selectedSymptomIds = new Set(selectedSymptoms.map(s => s.id));
      
      const options = apiSymptoms.map(symptom => ({
        ...symptom,
        isSelected: selectedSymptomIds.has(symptom.data.id),
        isExactMatch: symptom.value.toLowerCase() === searchText.toLowerCase()
      }));

      setSymptomOptions(options);
    })
    .catch((err) => console.log(err))
    .finally(() => {
      setSymptomLoading(false);
    });
}, [dataValue?.dataState?.selectedBranch, selectedSymptoms]);

  const onSymptomSelect = useCallback((selectedValue, selectedObj) => {
    // If the selected option is marked as already selected, show message and return
    if (selectedObj?.isSelected) {
      message.info('This symptom is already added');
      setSymptomFieldValue("");
      setSymptomOptions([]);
      return;
    }

    // Check if symptom already exists by ID
    const symptomExists = selectedSymptoms.some(
      symptom => symptom.id === selectedObj?.data?.id
    );
    
    if (symptomExists) {
      message.info('Symptom already added');
      setSymptomFieldValue("");
      setSymptomOptions([]);
      return;
    }
    
    // Check if symptom already exists by name (case-insensitive)
    const symptomNameExists = selectedSymptoms.some(
      symptom => symptom.symptomes.toLowerCase() === selectedValue.toLowerCase()
    );
    
    if (symptomNameExists) {
      message.info('Symptom already added');
      setSymptomFieldValue("");
      setSymptomOptions([]);
      return;
    }
    
    // Add the symptom if it's not a duplicate
    setSymptomFieldValue(selectedValue);
    setSymptoms([...symptoms, selectedValue]);
    setSelectedSymptoms([...selectedSymptoms, selectedObj?.data]);
    setSymptomFieldValue("");
    setSymptomOptions([]);

    // Auto-advance: open Findings accordion as next step
    setOpenSubSections(prev => new Set([...prev, 'findings']));

    // Fetch related diagnosis and observations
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

  //   // ==========================================
  // // AI MODEL PREDICTION INTEGRATION
  // // ==========================================

  // // 1. HELPER FUNCTION (Must be defined BEFORE fetchAIRecommendations)
  // const getDoctorSpecialtyText = async (doctorDetails) => {
  //   if (!doctorDetails) return "";

  //   // If we already have the string name, return it
  //   if (typeof doctorDetails.practice_specialty === 'string') {
  //     return doctorDetails.practice_specialty;
  //   }

  //   // If we have an ID, fetch name from catalog
  //   const specialtyId = doctorDetails.practice_specialty;
  //   if (specialtyId && typeof specialtyId === 'number') {
  //     try {
  //       const res = await axios.get(`https://apidemo.welldonehealth.in/apiV1/practice-specialty/`);
  //       const specialtyObj = res.data.find(s => s.id === specialtyId);
  //       return specialtyObj ? specialtyObj.specialty : "";
  //     } catch (error) {
  //       console.warn("Failed to fetch doctor specialty:", error);
  //       return "";
  //     }
  //   }
  //   return "";
  // };

  // // 2. MAIN FUNCTION
  // const fetchAIRecommendations = useCallback(async () => {
  //   if (!patient?.id || !selectedDoctor) return;

  //   try {
  //     // -----------------------------------------------------
  //     // 1. FETCH PATIENT DATA
  //     // -----------------------------------------------------
  //     const patientRes = await axios.get(`https://apidemo.welldonehealth.in/apiV1/patient/${patient.id}/`);
  //     const pData = patientRes.data;

  //     // --- FIX: patient_blood_group ---
  //     const patientBloodGroup = (pData?.blood_group && pData.blood_group.trim() !== "") 
  //       ? pData.blood_group 
  //       : "o+";

  //     const patientGender = (pData?.gender?.toLowerCase() === 'female') ? 'female' : 'male';
  //     const patientAge = parseInt(pData?.age) || 20;
  //     const patientCity = pData?.city || "";

  //     // -----------------------------------------------------
  //     // 2. PREPARE DOCTOR DATA
  //     // -----------------------------------------------------
  //     const docDetails = selectedDoctorDetails || {};
      
  //     // --- FIX: doctor_practice_specialty ---
  //     let specialtyText = await getDoctorSpecialtyText(docDetails);
  //     if (!specialtyText || specialtyText.trim() === "") {
  //       specialtyText = "General practitioner";
  //     }

  //     const doctorExperience = parseInt(docDetails?.total_experience) || 0;

  //     // --- FIX: doctor_state ---
  //     // const doctorState = (docDetails?.state && docDetails.state.trim() !== "") 
  //     //   ? docDetails.state 
  //     //   : "MAHARASHTRA";

  //     const doctorState = docDetails?.state || "MAHARASHTRA";

  //     const doctorCountry = docDetails?.country || "india";

  //     // -----------------------------------------------------
  //     // 3. PREPARE DATE DATA
  //     // -----------------------------------------------------
  //     const today = dayjs();
  //     const monthStr = String(today.month() + 1);
  //     const yearInt = today.year();
  //     const dayOfWeekStr = String((today.day() + 6) % 7);

  //     // -----------------------------------------------------
  //     // 4. CONSTRUCT PAYLOAD
  //     // -----------------------------------------------------
  //     const payload = {
  //       top_n: 10,
  //       patient_gender: patientGender,
  //       patient_age: patientAge,
  //       patient_city: patientCity,
  //       patient_blood_group: patientBloodGroup,
  //       doctor_practice_specialty: specialtyText,
  //       doctor_total_experience: doctorExperience,
  //       doctor_state: doctorState,
  //       doctor_country: doctorCountry,
  //       month: monthStr,
  //       year: yearInt,
  //       dayofweek: dayOfWeekStr
  //     };

  //     console.log("Ã°Å¸Â¤â€“ Fetching AI Recommendations with payload:", payload);

  //     // -----------------------------------------------------
  //     // 5. POST REQUEST
  //     // -----------------------------------------------------
  //     const response = await axios.post(
  //       'https://apidemo.welldonehealth.in/apiV1/emr-predictions/', 
  //       payload, 
  //       { timeout: 15000 }
  //     );

  //     const data = response.data;

  //     // -----------------------------------------------------
  //     // 6. MAP RESPONSE TO STATE VARIABLES
  //     // -----------------------------------------------------
      
  //     // SYMPTOMS
  //     if (data.symptoms && Array.isArray(data.symptoms)) {
  //       const symptomOptions = data.symptoms.map(s => ({
  //         value: s,
  //         data: { symptomes: s, is_diagnosis: false, is_observation: false }
  //       }));
  //       setMostUsedSymptoms(symptomOptions);
  //     }

  //     // DIAGNOSIS
  //     if (data.diagnosis && Array.isArray(data.diagnosis)) {
  //       const diagnosisOptions = data.diagnosis.map(d => ({
  //         value: d,
  //         data: { symptomes: d, is_diagnosis: true }
  //       }));
  //       setPrefilledDiagnosis(diagnosisOptions);
  //     }

  //     // MEDICINES
  //     if (data.medicines && Array.isArray(data.medicines)) {
  //       const medOptions = data.medicines.map(m => ({
  //         value: m,
  //         label: m,
  //         data: { product_name: m, id: null }
  //       }));
  //       setPreLoadedPresMedicineList(medOptions);
  //       setOptions(medOptions);
  //     }

  //     // OBSERVATIONS / FINDINGS
  //     if (data.observation && Array.isArray(data.observation)) {
  //       const obsOptions = data.observation.map(o => ({
  //         value: o,
  //         data: { symptomes: o, is_observation: true }
  //       }));
  //       setPrefilledObservations(obsOptions);
  //     }

  //     // SUMMARY
  //     if (data.summary && Array.isArray(data.summary)) {
  //       const validSummaries = data.summary.filter(s => s && s.trim().length > 0);
  //       if (validSummaries.length > 0) {
  //           setSummaryTagList(validSummaries);
  //       }
  //     }

  //     // ADVICE
  //     if (data.advice && Array.isArray(data.advice)) {
  //       const adviceData = data.advice.map(a => ({ advice: a }));
  //       setRecentAdvice(adviceData);
  //     }

  //     // INSTRUCTIONS
  //     if (data.instructions && Array.isArray(data.instructions)) {
  //       const instructionData = data.instructions.map(i => ({ instruction: i }));
  //       setRecentInstructions(instructionData);
  //     }

  //     // LAB TESTS
  //     if (data.lab_test && Array.isArray(data.lab_test)) {
  //       const labOptions = data.lab_test.map(l => ({
  //         value: l,
  //         data: { name: l, id: null }
  //       }));
  //       setMostUsedLabTests(labOptions);
  //     }

  //     console.log("Ã¢Å“â€¦ AI Recommendations loaded successfully.");

  //   } catch (error) {
  //     console.warn("Ã¢Å¡Â Ã¯Â¸Â AI Prediction failed or timed out, falling back to Catalog APIs.");
      
  //     // -----------------------------------------------------
  //     // 7. FALLBACK LOGIC
  //     // -----------------------------------------------------
  //     if (patient?.id) {
  //       fetchMostUsedSymptom({
  //         frequent: true,
  //         doctor_id: dataValue?.dataState?.selectedDoctor,
  //       });
  //       fetchMostUsedLabTests({
  //         frequent: true,
  //         doctor_id: dataValue?.dataState?.selectedDoctor,
  //       });
  //     }

  //     const branchId = dataValue?.dataState?.selectedBranch;
  //     const docId = dataValue?.dataState?.selectedDoctor;
      
  //     if (branchId && docId) {
  //         axios.get(`https://apidemo.welldonehealth.in/apiV1/advice-catlog/`, {
  //            params: { frequent: true, doctor_id: docId, branch: branchId }
  //         }).then(res => { if(res.data) setRecentAdvice(res.data); }).catch(() => {});

  //         axios.get(`https://apidemo.welldonehealth.in/apiV1/instruction-catlog/`, {
  //            params: { frequent: true, doctor_id: docId, branch: branchId }
  //         }).then(res => { if(res.data) setRecentInstructions(res.data); }).catch(() => {});
  //     }
  //   }
  // }, [patient?.id, selectedDoctor, selectedDoctorDetails, dataValue?.dataState]);



    // ==========================================
  // AI MODEL PREDICTION INTEGRATION
  // ==========================================

  // 1. HELPER FUNCTION (Must be defined BEFORE fetchAIRecommendations)
  const getDoctorSpecialtyText = async (doctorDetails) => {
    if (!doctorDetails) return "";

    // If we already have the string name, return it
    if (typeof doctorDetails.practice_specialty === 'string') {
      return doctorDetails.practice_specialty;
    }

    // If we have an ID, fetch name from catalog
    const specialtyId = doctorDetails.practice_specialty;
    if (specialtyId && typeof specialtyId === 'number') {
      try {
        const res = await axios.get(`https://apidemo.welldonehealth.in/apiV1/practice-specialty/`);
        const specialtyObj = res.data.find(s => s.id === specialtyId);
        return specialtyObj ? specialtyObj.specialty : "";
      } catch (error) {
        console.warn("Failed to fetch doctor specialty:", error);
        return "";
      }
    }
    return "";
  };

  // 2. MAIN FUNCTION
  const fetchAIRecommendations = useCallback(async () => {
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
          .get(`apiV1/advice-catlog/`, {
            params: { frequent: true, doctor_id: docId, branch: branchRaw },
          })
          .then((res) => {
            if (res.data) setRecentAdvice(res.data);
          })
          .catch(() => {});

        axios
          .get(`apiV1/instruction-catlog/`, {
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
      // -----------------------------------------------------
      // 1. FETCH PATIENT DATA
      // -----------------------------------------------------
      const patientRes = await axios.get(`apiV1/patient/${patient.id}/`);
      const pData = patientRes.data;

      // --- FIX: patient_blood_group ---
      const patientBloodGroup = (pData?.blood_group && pData.blood_group.trim() !== "") 
        ? pData.blood_group 
        : "o+";

      const patientGender = (pData?.gender?.toLowerCase() === 'female') ? 'female' : 'male';
      const patientAge = parseInt(pData?.age, 10) || 20;
      const patientCity = pData?.city || "";

      // -----------------------------------------------------
      // 2. PREPARE DOCTOR DATA
      // -----------------------------------------------------
      const docDetails = selectedDoctorDetails || {};
      
      // --- FIX: doctor_practice_specialty ---
      let specialtyText = await getDoctorSpecialtyText(docDetails);
      if (!specialtyText || specialtyText.trim() === "") {
        specialtyText = "General practitioner";
      }

      const doctorExperience = parseInt(docDetails?.total_experience, 10) || 0;
      const doctorState = docDetails?.state || "MAHARASHTRA";
      const doctorCountry = docDetails?.country || "india";

      // -----------------------------------------------------
      // 3. PREPARE DATE DATA
      // -----------------------------------------------------
      const today = dayjs();
      const _monthStr = String(today.month() + 1);
      const yearInt = today.year();
      // Day.js day(): Sun=0, Mon=1, Tue=2, Wed=3, Thu=4, Fri=5, Sat=6
      const dayOfWeekInt = today.day();
      const monthInt = today.month() + 1;

      // -----------------------------------------------------
      // 4. CONSTRUCT PAYLOAD
      // -----------------------------------------------------
      const payload = {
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

      if (process.env.NODE_ENV === "development") {
        console.debug("EMR predictions request:", payload);
      }

      // -----------------------------------------------------
      // 5. POST REQUEST
      // -----------------------------------------------------
      const response = await axios.post(
        `apiV1/emr-predictions/`,
        payload,
        { timeout: 15000 }
      );

      const data = response.data;

      // -----------------------------------------------------
      // 6. MAP RESPONSE TO STATE VARIABLES
      // -----------------------------------------------------
      
      // SYMPTOMS
      if (data.symptoms && Array.isArray(data.symptoms)) {
        const symptomOptions = data.symptoms.map(s => ({
          value: s.symptomes,
          data: s
        }));
        setMostUsedSymptoms(symptomOptions);
      }

      // DIAGNOSIS
      if (data.diagnosis && Array.isArray(data.diagnosis)) {
        const diagnosisOptions = data.diagnosis.map(d => ({
          value: d.symptomes,
          data: d
        }));
        setPrefilledDiagnosis(diagnosisOptions);
      }

      // MEDICINES
      if (data.medicines && Array.isArray(data.medicines)) {
        const medOptions = data.medicines.map(m => ({
          value: m.product_name,
          label: m.product_name,
          data: m
        }));
        setPreLoadedPresMedicineList(medOptions);
        setOptions(medOptions);
      }

      // OBSERVATIONS / FINDINGS
      if (data.observation && Array.isArray(data.observation)) {
        const obsOptions = data.observation.map(o => ({
          value: o.symptomes,
          data: o
        }));
        setPrefilledObservations(obsOptions);
      }

      // SUMMARY
      if (data.summary && Array.isArray(data.summary)) {
        // Map object array to string array
        const validSummaries = data.summary.map(s => s.summary).filter(s => s && s.trim().length > 0);
        if (validSummaries.length > 0) {
            setSummaryTagList(validSummaries);
        }
      }

      // ADVICE
      if (data.advice && Array.isArray(data.advice)) {
        const adviceData = data.advice.map(a => ({ ...a }));
        setRecentAdvice(adviceData);
      }

      // INSTRUCTIONS
      if (data.instructions && Array.isArray(data.instructions)) {
        const instructionData = data.instructions.map(i => ({ ...i }));
        setRecentInstructions(instructionData);
      }

      // LAB TESTS
      if (data.lab_test && Array.isArray(data.lab_test)) {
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

  // Trigger AI Prediction when Patient or Doctor data is loaded
  useEffect(() => {
    if (patient?.id && selectedDoctor) {
       fetchAIRecommendations();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [patient?.id, selectedDoctor]);

  const handleRemoveSymptoms = useCallback((id) => {
    setSelectedSymptoms(selectedSymptoms?.filter((each) => each?.id !== id));
  }, [selectedSymptoms]);

  const handleRemoveDiagnosis = useCallback((index) => {
    const updatedRowStates = selectedDiagnosis;
    setSelectedDiagnosis(updatedRowStates?.filter((e) => e.id !== index));
  }, [selectedDiagnosis]);

  const handleDiagnosisSearch = useCallback((params = {}) => {
  setDiagnosisLoading(true);
  axios
    .get(`apiV1/symptomes-catlog/`, { params: { ...params } })
    .then((res) => {
      // Map the response directly to options, preserving the order from the API
      const options = res?.data?.map((each, index) => ({
        key: `diagnosis-${index}`, // Add a key to preserve order
        value: each?.symptomes,
        label: each?.symptomes, // Explicitly set label
        data: each,
      }));
      setDiagnosisOptions(options);
    })
    .catch((err) => console.log(err))
    .finally(() => {
      setDiagnosisLoading(false);
    });
}, []);
const onDiagnosisSelect = useCallback((selectedValue, selectedObj) => {
  // Check if diagnosis already exists by ID
  const diagnosisExistsById = selectedDiagnosis.some(
    diagnosis => diagnosis.id === selectedObj?.data?.id
  );
  
  // Check if diagnosis already exists by name (case-insensitive)
  const diagnosisExistsByName = selectedDiagnosis.some(
    diagnosis => diagnosis.symptomes?.toLowerCase() === selectedValue.toLowerCase()
  );
  
  if (diagnosisExistsById || diagnosisExistsByName) {
    message.info('Diagnosis already added');
    setDiagnosisField("");
    setDiagnosisOptions([]);
    return;
  }
  
  // Add the diagnosis if it's not a duplicate
  setSelectedDiagnosis([...selectedDiagnosis, selectedObj?.data]);
  setDiagnosisField("");
  setDiagnosisOptions([]);

  // Auto-advance: open Medicine List accordion as next step
  setOpenSubSections(prev => new Set([...prev, 'medicine-list']));
}, [selectedDiagnosis]);

  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      if (labTestFieldValue?.length > 2) {
        handleLabTestSearch({ search: labTestFieldValue });
      }
    }, 300);

    return () => clearTimeout(debounceTimer); // Clear the timer on unmount or when labTestFieldValue changes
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
  
  // Updated onLabTestSelect function with duplicate check
  const _onLabTestSelect = useCallback((_selectedValue, selectedOption) => {
    // Check if selectedOption or selectedOption.data is undefined
    if (!selectedOption?.data) {
      console.error('Invalid lab test selection:', selectedOption);
      return;
    }

    // Check if lab test already exists by ID
    const labTestExists = labTest.some(
      test => test?.id === selectedOption.data?.id
    );
    
    // Check if lab test already exists by name (case-insensitive)
    const labTestNameExists = labTest.some(
      test => test?.name && selectedOption.value && 
              test.name.toLowerCase() === selectedOption.value.toLowerCase()
    );
    
    if (labTestExists || labTestNameExists) {
      message.info('This diagnostic test is already added');
      setLabTestFieldValue("");
      return;
    }
    
    // Add the lab test if it's not a duplicate
    setLabTest(prev => [...prev, selectedOption.data].filter(Boolean));
    setLabTestFieldValue("");

    // Auto-advance: open Advice accordion as next step
    setOpenSubSections(prev => new Set([...prev, 'advice']));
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
      const adviceTagList = JSON.parse(localStorage.getItem("advice-taglist"));
      const newAdviceTagList = [...new Set(adviceTagList)];

      setAdviceTagList(newAdviceTagList);
      localStorage.setItem("advice-taglist", JSON.stringify(newAdviceTagList));
    }
    if (instruction?.length === 0) {
      const instructionTagList = JSON.parse(
        localStorage.getItem("instruction-taglist")
      );
      const newInstructionTafList = [...new Set(instructionTagList)];

      setInstructionTagList(newInstructionTafList);
      localStorage.setItem(
        "instruction-taglist",
        JSON.stringify(newInstructionTafList)
      );
    }
  }, []);

  // ==================== INVESTIGATION USEEFFECTS ====================

  // Load investigation templates when branch changes
  useEffect(() => {
    if (dataValue?.dataState?.selectedBranch) {
      loadAllInvestigationTemplates();
    }
  }, [dataValue?.dataState?.selectedBranch]);

  // Ensure there's always at least one empty row available
  useEffect(() => {
    const hasEmptyRow = investigations.some(inv =>
      !inv.parameter || inv.parameter.trim() === ''
    );

    if (investigations.length === 0 || !hasEmptyRow) {
      const newInvestigation = {
        id: Date.now() + Math.random(),
        parameter: '',
        result: '',
        unit: '',
        ref_range: '',
        isNewParameter: true,
        backendId: null
      };

      if (investigations.length === 0) {
        // First row
        setInvestigations([newInvestigation]);
      } else if (!hasEmptyRow) {
        // Add another empty row
        setInvestigations(prev => [...prev, newInvestigation]);
      }
    }
  }, [investigations.length]);

  // ==================== END INVESTIGATION USEEFFECTS ====================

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

  // Updated saveNewInvestigationsToCatalog function
  const saveNewInvestigationsToCatalog = useCallback(async () => {
    const branchId = localStorage.getItem('selectedBranch') || dataValue?.dataState?.selectedBranch;
    if (!branchId) {
      console.error('Ã¢ÂÅ’ No branch ID found for saving investigations');
      return;
    }

    // Filter only new and complete investigations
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
        result: inv.result || ""  // Ensure result is always a string
      }));

    if (newInvestigations.length === 0) {
      console.log('No new investigations to save');
      return;
    }

    console.log('Ã°Å¸â€œÂ¤ Attempting to save new investigations:', newInvestigations);

    try {
      const response = await axios.post(
        'https://apidemo.welldonehealth.in/apiV1/investigation-catalog/',
        newInvestigations,
        {
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          }
        }
      );

      console.log('Successfully saved new investigations:', response.data);
      await loadAllInvestigationTemplates(); // Refresh the list
      return response.data;
    } catch (error) {
      console.error('Failed to save investigations:', {
        status: error.response?.status,
        data: error.response?.data,
        message: error.message
      });
      throw error; // Re-throw to handle in the calling function
    }
  }, [investigations, dataValue?.dataState?.selectedBranch]);

  // Check if prescription is valid - MOVED BEFORE handleSubmit
  const isPrescriptionValid = useCallback(() => {
    let res = true;

    // Check if there are incomplete investigations but don't block preview
    const incompleteInvestigations = investigations.filter(inv => isInvestigationRowIncomplete(inv));
    if (incompleteInvestigations.length > 0) {
      console.log(`Ã¢Å¡Â Ã¯Â¸Â Preview: Found ${incompleteInvestigations.length} incomplete investigation rows - these will be ignored`);
      // Show info message but continue with preview
      message.info(
        `Some investigations are incomplete`,
        4
      );
    }

    // Check if medicines are empty
    if (prescription.length === 0) {
      message.error(<><i className="fas fa-pills"></i>{" "}You have not added any medicine to the prescription.</>, 10);
      res = false;
    }
    else {
      // Check if all medicines have their required fields filled
      const incompleteMedicines = prescription.filter(med => {
        // Check if any required field is missing or empty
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

  // Handle submit - MOVED AFTER isPrescriptionValid
  const handleSubmit = useCallback(() => {
    if (!isPrescriptionValid()) {
      message.error("Cannot Preview prescription. Please check all fields.");
    } else {
      setPreviewModal(true)
    }
  }, [isPrescriptionValid]);

  const onSubmit = useCallback(async (print = false, addTranslation = false) => {
    // Validate investigations before submission
    const incompleteInvestigations = investigations.filter(inv => isInvestigationRowIncomplete(inv));
    if (incompleteInvestigations.length > 0) {
      console.log(`Found ${incompleteInvestigations.length} incomplete investigation rows - these will be ignored`);
      
      // Show info message but continue with submission
      message.info(`Some investigations are incomplete`, 4);
    }

    // Validate medicine fields before submission
    const incompleteMedicines = prescription.filter(med => {
      return !med.drug_name || !med.frequency || !med.Intake || 
             !med.durationNumber || !med.duration;
    });

    if (incompleteMedicines.length > 0) {
      message.error("Cannot submit prescription. Please complete all medicine fields.");
      setSubmitLoading(false);
      return;
    }

    // Save new investigations to catalog before submitting prescription
    try {
      await saveNewInvestigationsToCatalog();
    } catch (error) {
      console.error('Failed to save investigations to catalog:', error);
      // Continue with prescription submission even if saving investigations fails
    }

    const prescriptionDetails = getMinimisedPrescription();
    setSubmitLoading(true);
    let translatedPrescription = prescriptionDetails.prescription;
    let translatedAdvice = prescriptionDetails.advice;
    let translatedInstruction = prescriptionDetails.instruction;

    // Only perform translation if addTranslation is true
    if (addTranslation) {
      console.log("Translation enabled, attempting to translate content...");

      // Enhanced error handling for translation with network error handling
      try {
        const translated = await getAllTranslated(
          prescriptionDetails.prescription,
          prescriptionDetails?.instruction,
          prescriptionDetails?.advice,
          settings?.language ?? "en"
        );

        // More robust validation of translated response
        if (translated && typeof translated === 'object') {
          // Only update if the translated values exist and are valid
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
        console.log("Translation completed successfully");
      } catch (err) {
        // Enhanced error logging and graceful fallback for network issues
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

        // Show user-friendly message for network issues
        if (isNetworkError || isCorsError) {
          console.info("Translation service is temporarily unavailable, using original content");
        }
      }
    } else {
      console.log("Translation disabled, using original content");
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
      // Fixed version - only add brackets when there's actual severity data
      symptom_with_severity: selectedSymptoms?.map((each) => {
        const severityData = symptomSeverityData[each?.id];
        const symptomName = each?.symptomes || "";
        
        // If no severity data at all, return just the symptom name
        if (!severityData || Object.keys(severityData).length === 0) {
          return symptomName;
        }
        
        // Check if severity data has any meaningful (non-empty) values
        const hasValidSeverityData = 
          (severityData?.facing_since !== undefined && severityData.facing_since.toString().trim() !== '') ||
          (severityData?.severity && severityData.severity.trim() !== '') ||
          (severityData?.note && severityData.note.trim() !== '');
        
        // If no valid severity data, return just the symptom name
        if (!hasValidSeverityData) {
          return symptomName;
        }
        
        // Build parts array only for non-empty values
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
        
        // Only add parentheses if there are actual severity parts to show
        return severityParts.length > 0 
          ? `${symptomName} (${severityParts.join(", ")})`
          : symptomName;
      }),
      symptom_severity_data: symptomSeverityData,
      // Structured params per symptom for backend consumption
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

       // FINDINGS SECTION (separate from observations)
//   findings: findings || [],
//   findings_file: findingsFile,
  
//   // OBSERVATIONS SECTION (separate from findings)
//   observations: observations || [],
//   observation_file: [], // Keep for backward compatibility
  
//   // Backward compatibility - map findings to observation_str
//   observation_str: [findings || []],

     // Ã°Å¸â€Â¥ CRITICAL FIX: Properly include findings and observations
    findings: Array.isArray(prescriptionDetails.findings) ? prescriptionDetails.findings : [],
    findings_file: findingsFile,
    observations: Array.isArray(prescriptionDetails.observations) ? prescriptionDetails.observations : [],
    observation_file: observationFile || [],
    
    // Keep backward compatibility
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
        // ref_range excluded from save
      })),
      vital_sign: vitalSign,
      followup_note: followupNote,
      medicinalNote: prescriptionDetails.medicinalNote,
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
    formValue.prescription = prescriptionData;

    try {
      console.log('Ã°Å¸â€œÂ¤ Submitting prescription with POST request...');
      const res = await axios.post(`https://apidemo.welldonehealth.in/apiV1/prescription/`, formValue);
      console.log('Prescription POST request successful:', res.status);
      
      // Clear draft after successful submission
      clearLocalDraft();
      
      try {
        await axios.put(`https://apidemo.welldonehealth.in/apiV1/appointment/${patient?.appointment_id}/`, {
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
        
        // Show success message after all operations are complete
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
      // Enhanced error handling for prescription creation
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

  
// Function to fetch the last prescription
const fetchLastPrescription = useCallback(async () => {
  if (!patient?.id || !doctorId) return null;
  
  setLoadingLastCase(true);
  try {
    const response = await axios.get(`https://apidemo.welldonehealth.in/apiV1/prescription/`, {
      params: {
        patient: patient.id,
        doctor: doctorId,
        ordering: '-created_at', // Get most recent first
        limit: 1 // Only get the latest one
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

// Function to hydrate UI from last prescription (separate from draft hydration)
const hydrateFromLastPrescription = useCallback((prescription) => {
  if (!prescription) return;
  
  try {
    console.info('[LastCase] hydrateFromLastPrescription -> incoming prescription', prescription);
    
    const presData = prescription.prescription;
    
    // Clear current state first
    setPrescription([]);
    setPrescriptionIds([]);
    setSelectedSymptoms([]);
    setSelectedDiagnosis([]);
    setFindings([]);
    setObservations([]);
    setSummaries([]);
    setLabTest([]);
    setAdvice([]);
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
    
    // Medicines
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
    
    // Symptoms with severity
    if (Array.isArray(presData?.symptoms_data)) {
      setSelectedSymptoms(presData.symptoms_data);
    }
    if (presData?.symptom_severity_data) {
      setSymptomSeverityData(presData.symptom_severity_data);
    }
    
    // Diagnosis
    if (Array.isArray(presData?.diagnosis_data)) {
      setSelectedDiagnosis(presData.diagnosis_data);
    }
    
    // Findings and Observations
    if (Array.isArray(presData?.findings)) {
      setFindings(presData.findings);
    }
    if (Array.isArray(presData?.observations)) {
      setObservations(presData.observations);
    }
    
    // Summary
    if (presData?.summary) {
      setSummaries([presData.summary]);
    }
    
    // Lab Tests
    if (Array.isArray(presData?.lab_test_data)) {
      setLabTest(presData.lab_test_data);
    }
    
    // Advice & Instructions
    if (presData?.advice) {
      setAdvice(Array.isArray(presData.advice) ? presData.advice : [presData.advice]);
    }
    if (presData?.instruction) {
      setInstruction(Array.isArray(presData.instruction) ? presData.instruction : [presData.instruction]);
    }
    
    // Investigations
    if (Array.isArray(presData?.investigations)) {
      const investigationRows = presData.investigations.map(inv => ({
        id: Date.now() + Math.random(),
        parameter: inv.parameter || '',
        result: inv.result || '',
        unit: inv.unit || '',
        ref_range: inv.ref_range || '',
        isNewParameter: false,
        backendId: null
      }));
      // Add empty row
      investigationRows.push({
        id: Date.now() + Math.random(),
        parameter: '',
        result: '',
        unit: '',
        ref_range: '',
        isNewParameter: true,
        backendId: null
      });
      setInvestigations(investigationRows);
    }
    
    // Follow Up
    if (presData?.next_follow_up) {
      // Parse follow up date if it exists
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
    
    // Medicinal Note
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

// Function to load last case data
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
      observation_str: [findings], // Updated from observations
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
      // First check if group name already exists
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

      // Proceed with saving if no duplicates found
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

  // ==================== INVESTIGATION SYSTEM ====================

  // Load all investigation templates from backend
  const loadAllInvestigationTemplates = useCallback(async () => {
    try {
      const branchId = dataValue?.dataState?.selectedBranch;
      if (!branchId) {
        setAllInvestigationTemplates([]);
        return;
      }

      console.log(`Ã°Å¸â€Â Loading investigation templates from backend for branch: ${branchId}`);

      const response = await axios.get('https://apidemo.welldonehealth.in/apiV1/investigation-catalog/', {
        params: {
          branch: branchId  // Branch in query params for GET
        }
      });

      if (response.data && Array.isArray(response.data)) {
        // Capitalize parameter names in templates
        const capitalizedTemplates = response.data.map(template => ({
          ...template,
          parameter: capitalizeFirstLetter(template.parameter)
        }));
        setAllInvestigationTemplates(capitalizedTemplates);
        console.log(`Ã¢Å“â€¦ Loaded ${capitalizedTemplates.length} investigation templates from backend`);
      } else {
        setAllInvestigationTemplates([]);
        console.log(`Ã¢Å¡Â Ã¯Â¸Â No investigation templates found in backend response`);
      }
    } catch (error) {
      // Set empty array to prevent UI errors
      setAllInvestigationTemplates([]);
      console.log(`Ã¢ÂÅ’ Failed to load investigation templates from backend:`, error.message);

      // Silently handle the error - don't show UI message
    }
  }, [dataValue?.dataState?.selectedBranch]);

  const searchInvestigationTemplates = useCallback(async (searchTerm) => {
    if (!searchTerm || searchTerm.length < 2) {
      setInvestigationOptions([]);
      return;
    }

    const branchId = dataValue?.dataState?.selectedBranch;
    if (!branchId) {
      console.error('Ã¢ÂÅ’ No branch ID for investigation search');
      return [];
    }

    console.log(`Ã°Å¸â€Â Searching investigations: "${searchTerm}" for branch ${branchId}`);

    try {
      const response = await axios.get('https://apidemo.welldonehealth.in/apiV1/investigation-catalog/', {
        params: {
          branch: branchId,  // Branch in query params for GET
          search: searchTerm
        }
      });

      console.log('Ã°Å¸â€Â Search results:', response.data);

      const data = response.data || [];
      if (Array.isArray(data)) {
        // Create dropdown options
        const options = data.map((item) => ({
          value: capitalizeFirstLetter(item.parameter),
          label: `${capitalizeFirstLetter(item.parameter)}${item.unit ? ` (${item.unit})` : ''}${item.ref_range ? ` [${item.ref_range}]` : ''}`,
          data: { ...item, parameter: capitalizeFirstLetter(item.parameter) }
        }));
        setInvestigationOptions(options);
        console.log(`Ã¢Å“â€¦ Found ${options.length} investigations from backend for "${searchTerm}"`);
      }
      return data;
    } catch (error) {
      console.error('Ã¢ÂÅ’ Search failed:', {
        status: error.response?.status,
        data: error.response?.data,
        url: error.config?.url
      });

      // Fallback to local search
      const filtered = allInvestigationTemplates.filter(item =>
        item.parameter.toLowerCase().includes(searchTerm.toLowerCase())
      );

      const options = filtered.map((item) => ({
        value: capitalizeFirstLetter(item.parameter),
        label: `${capitalizeFirstLetter(item.parameter)}${item.unit ? ` (${item.unit})` : ''}${item.ref_range ? ` [${item.ref_range}]` : ''}`,
        data: { ...item, parameter: capitalizeFirstLetter(item.parameter) }
      }));

      setInvestigationOptions(options);
      console.log(`Ã°Å¸â€œâ€¹ Found ${options.length} investigations from local cache for "${searchTerm}"`);
      return []; // Return empty array on error
    }
  }, [dataValue?.dataState?.selectedBranch, allInvestigationTemplates]);

  // Find existing template by parameter name
  const findExistingTemplate = useCallback((parameterName) => {
    return allInvestigationTemplates.find(template =>
      template.parameter.toLowerCase() === parameterName.toLowerCase()
    );
  }, [allInvestigationTemplates]);

  // Update investigation field with smart backend integration
  const updateInvestigation = useCallback((id, field, value) => {
    // Capitalize parameter names
    const processedValue = field === 'parameter' ? capitalizeFirstLetter(value) : value;

    setInvestigations(prev => prev.map(inv =>
      inv.id === id ? { ...inv, [field]: processedValue } : inv
    ));

    // Smart template detection when parameter is typed
    if (field === 'parameter' && value.trim()) {
      const existingTemplate = findExistingTemplate(value.trim());
      if (existingTemplate) {
        // Mark as existing and populate template data (except result)
        setInvestigations(prev => prev.map(inv =>
          inv.id === id ? {
            ...inv,
            parameter: existingTemplate.parameter,
            result: inv.result || '', // Keep current result, don't overwrite
            unit: existingTemplate.unit || '',
            ref_range: existingTemplate.ref_range || '',
            isNewParameter: false,
            templateId: existingTemplate.id
          } : inv
        ));
      } else {
        // Mark as new parameter
        setInvestigations(prev => prev.map(inv =>
          inv.id === id ? { ...inv, isNewParameter: true, templateId: null } : inv
        ));
      }
    }

    // Only ensure empty row when parameter field is being filled (not on every field update)
    if (field === 'parameter' && value.trim()) {
      setTimeout(() => ensureEmptyRow(), 100);
    }
  }, [findExistingTemplate]);

  // Ensure there's always exactly one empty row available
  const ensureEmptyRow = useCallback(() => {
    setInvestigations(prev => {
      // Count completely empty rows
      const emptyRows = prev.filter(inv =>
        (!inv.parameter || inv.parameter.trim() === '') &&
        (!inv.result || inv.result.trim() === '') &&
        (!inv.unit || inv.unit.trim() === '') &&
        (!inv.ref_range || inv.ref_range.trim() === '')
      );

      // If no empty rows, add exactly one
      if (emptyRows.length === 0) {
        const newInvestigation = {
          id: Date.now() + Math.random(),
          parameter: '',
          result: '',
          unit: '',
          ref_range: '',
          isNewParameter: true,
          backendId: null
        };
        return [...prev, newInvestigation];
      }

      // If more than one empty row, keep only one
      if (emptyRows.length > 1) {
        const nonEmptyRows = prev.filter(inv =>
          (inv.parameter && inv.parameter.trim() !== '') ||
          (inv.result && inv.result.trim() !== '') ||
          (inv.unit && inv.unit.trim() !== '') ||
          (inv.ref_range && inv.ref_range.trim() !== '')
        );
        return [...nonEmptyRows, emptyRows[0]]; // Keep only first empty row
      }

      // Exactly one empty row exists - perfect
      return prev;
    });
  }, []);

  // Handle Enter key press to add new investigation row
  const handleInvestigationEnterKey = useCallback((currentId) => {
    const currentInvestigation = investigations.find(inv => inv.id === currentId);

    // Only ensure empty row if current row has some content
    if (currentInvestigation && currentInvestigation.parameter && currentInvestigation.parameter.trim()) {
      setTimeout(() => ensureEmptyRow(), 100);
    }
  }, [investigations, ensureEmptyRow]);

  // Handle dropdown selection
  const handleInvestigationSelect = useCallback((investigationId, selectedOption) => {
    const templateData = selectedOption.data;

    setInvestigations(prev => prev.map(inv =>
      inv.id === investigationId ? {
        ...inv,
        parameter: capitalizeFirstLetter(templateData.parameter),
        result: '', // Always empty - user enters current patient's result
        unit: templateData.unit || '',
        ref_range: templateData.ref_range || '',
        isNewParameter: false,
        templateId: templateData.id
      } : inv
    ));

    // Ensure there's always an empty row available after template selection
    setTimeout(() => ensureEmptyRow(), 100);

    message.success(`Loaded template: ${templateData.parameter}`);
  }, [ensureEmptyRow]);

  // Remove investigation
  const removeInvestigation = useCallback((id) => {
    setInvestigations(prev => {
      // Don't remove if it's the last one
      if (prev.length <= 1) {
        // Reset the last one instead of removing
        return [{
          id: Date.now(),
          parameter: '',
          result: '',
          unit: '',
          ref_range: '',
          isNewParameter: true,
          backendId: null
        }];
      }
      return prev.filter(inv => inv.id !== id);
    });
  }, []);

  
  // ==================== END INVESTIGATION SYSTEM ====================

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
      .put(`apiV1/patient/${patient?.id}/`, newValues)
      .then(() => {
        message.success("Vitals updated successfully!");
        setShowDetails(false);
        fetchVitals();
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

  const fetchPastMedicines = useCallback(async () => {
    if (!patient?.id) return;
    setPastMedsLoading(true);
    try {
      const res = await axios.get('apiV1/prescription/', {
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

  const onAddNewDrugDrawerClose = useCallback(() => {
    setOpenDrawer(false);
    addNewDrugForm.resetFields();
    setMedicineSearchResults([]);
    setCompositionSearchField("");
    setCompositionSearchResults([]);
  }, [addNewDrugForm]);

  // Validate a specific section of the form
  const validateSection = useCallback((section) => {
    // Get current form state
    const formState = {
      summaryField,
      findingsField, // Updated from observationField
      observationField, // Added for backwards compatibility
      diagnosisField,
      symptomFieldValue,
      prescription,
      selectedDate,
      selectedFollowUp,
      days,
      adviceField,
      instructionField
    };

    // Use imported validation module
    return validateSectionModule(section, formState);
  }, [summaryField, findingsField, observationField, diagnosisField, symptomFieldValue, prescription, selectedDate, selectedFollowUp, days, adviceField, instructionField]);

  // For backwards compatibility with older code
  const _validateStep = useCallback(() => {
    // Use imported validateAllSections function
    const formState = {
      summaryField,
      findingsField, // Updated from observationField
      observationField, // Added for backwards compatibility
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
  
  // For diagnosis, check if it already exists before adding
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
      weight_unit: vitalSign.weight_unit || "kg" // Ensure unit is included
    },
      diagnosis: selectedDiagnosis?.map((e) => e?.symptomes),
      summary: summaries,
      prescription: prescription,
      instruction: instruction,
      lab_test: labTest,
      investigations: investigations?.filter(inv => inv.parameter && inv.parameter.trim()).map(inv => ({
        parameter: capitalizeFirstLetter(inv.parameter),
        result: inv.result,
        unit: inv.unit,
       // ref_range: inv.ref_range,
      })),
      next_follow_up: days
        ? `After ${days} days`
        : `On ${selectedDate?.format("DD MMM YYYY")}`,
      //advice: advice,
      advice: advice,
      findings: findings, 
      observations:observations, // Updated from observations
      // Fixed version - only add brackets when there's actual severity data
      symptoms: selectedSymptoms?.map((each) => {
        const severityData = symptomSeverityData[each?.id];
        const symptomName = each?.symptomes || "";
        
        // If no severity data at all, return just the symptom name
        if (!severityData || Object.keys(severityData).length === 0) {
          return symptomName;
        }
        
        // Check if severity data has any meaningful (non-empty) values
        const hasValidSeverityData = 
          (severityData?.facing_since !== undefined && severityData.facing_since.toString().trim() !== '') ||
          (severityData?.severity && severityData.severity.trim() !== '') ||
          (severityData?.note && severityData.note.trim() !== '');
        
        // If no valid severity data, return just the symptom name
        if (!hasValidSeverityData) {
          return symptomName;
        }
        
        // Build parts array only for non-empty values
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
        
        // Only add parentheses if there are actual severity parts to show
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
  

function handleSelectFollowUp(value) {
  setSelectedFollowUp(value);
  if (value === -1) {
    // Ensure we always have a valid date
    const currentDate = selectedDate && dayjs(selectedDate).isValid() 
      ? dayjs(selectedDate) 
      : dayjs();
    
    setSelectedDate(currentDate);
    setFollowUpDateModal(true);
  }
}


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
    // Add unique observation
    const nextObservations = [...observations, val];
    setObservations(nextObservations);
    
    // Save to backend
    saveObservationToBackend(val);
    
    // Persist merged unique tag list (if taglist provided)
    const merged = [...nextObservations, ...((observationTagList || []))].map(s => (s || '').trim()).filter(Boolean);
    const uniqueMerged = Array.from(new Set(merged));
    localStorage.setItem("observation-taglist", JSON.stringify(uniqueMerged));
    setObservationField("");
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
    // Add unique summary
    const nextSummaries = [...summaries, val];
    setSummaries(nextSummaries);
    // Persist merged unique tag list (if taglist provided)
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

 // Move getSeverityText function outside so it can be used in multiple places
const getSeverityText = useCallback((data) => {
  if (!data || Object.keys(data).length === 0) return "";
  
  // Check if severity data has any meaningful values
  const hasValidSeverityData = 
    (data?.facing_since !== undefined && data.facing_since !== null && data.facing_since !== '') ||
    (data?.severity && data.severity.trim() !== '') ||
    (data?.note && data.note.trim() !== '');
  
  if (!hasValidSeverityData) return "";
  
  // Build parts only for non-empty values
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

// Update the renderSymptomTags function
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
  getSeverityText, // Add getSeverityText to dependencies
  enableSymptomPopup, // Add enableSymptomPopup to dependencies
]);


  const renderFindingsTags = useCallback(() => {
    // exclude findingsTagList and observationSuggestions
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

    // Map the filtered findings to Tag components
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

  const renderFindingsSuggestionTags = useCallback(() => {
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
                  // add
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
    // Create a Set of IDs from the second array
    const idsToExclude = new Set(
      diagnosisTagList.map(item => item)
    );
    const diagnosisSuggestionsSet = new Set(
      Object.values(diagnosisSuggestions).flatMap((items) =>
        items.map((item) => item.value)
      )
    );

    // Filter out diagnosisTagList and diagnosisSuggestions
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
                      // remove
                      setSelectedDiagnosis(
                        selectedDiagnosis.filter(
                          (item) =>
                            item?.symptomes !== valueToToggle &&
                            item?.value !== valueToToggle
                        )
                      );
                    } else {
                      // add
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
    // Filter out labTest that are already selected in mostUsedLabTests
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
    // Use our section-based validation for all sections
    return (
      validateSection('clinic-notes') &&
      validateSection('medicines') &&
      validateSection('follow-up')
    );
  }, [validateSection]);

  // Function to handle reordering
  const handleOnDragEnd = useCallback((result) => {
    if (!result.destination) return;
    const items = Array.from(prescription);
    const [movedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, movedItem);
    setPrescription(items);
  }, [prescription]);

  // Function to highlight matched text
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

  // Transform options to include highlighted label
  const medicineOptions = options.map((opt) => ({
    value: opt.value,
    label: highlightMatch(opt.value, value),
    data: opt.data,
  }));

  // Function to check if all EMR settings are disabled
  const areAllEmrSettingsDisabled = useCallback(() => {
    if (emrSettingsLoading || !emrSettings || Object.keys(emrSettings).length === 0) {
      return false; // Don't disable during loading or if no settings
    }

    // Check if every section has show: false
    return Object.keys(emrSettings).every(key => 
      emrSettings[key]?.show === false
    );
  }, [emrSettings, emrSettingsLoading]);

  // Handle exit without saving - Updated to preserve patient context
  const handleExitWithoutSaving = useCallback(() => {
    // Get patient ID from current patient or sessionStorage
    const currentPatientId = patient?.id || JSON.parse(sessionStorage.getItem('patientData'))?.id;
    
    // Get filter date from sessionStorage or location state
    const storedDate = sessionStorage.getItem("filterDate") || location?.state?.filter_date;
    
    // Navigate back to patient profile with preserved context
    navigate(`/patient-profile`, {
      state: {
        filter_date: storedDate,
        patientId: currentPatientId,
        selectedTab: 'Queue' // Ensure we go back to the queue tab
      }
    });
  }, [navigate, patient, location?.state?.filter_date]);

  // Effect for diagnostic search with debounce
  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      if (diagnosticSearchField?.length > 2) {
        handleDiagnosticSearch(diagnosticSearchField);
      }
    }, 300);

    return () => clearTimeout(debounceTimer);
  }, [diagnosticSearchField, handleDiagnosticSearch]);

// Medicine search handler for Add Drug drawer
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

    // Use the same API endpoint format as the main search
    const params = {
      doctor_id: doctorId,
    };
    if (searchTerm?.length) {
      params["search"] = searchTerm;
    }

    const response = await axios.get(`apiV1/medicine-catlog/`, { params });

    // The API returns data directly as an array, not with a results property
    if (response.data && Array.isArray(response.data)) {
      setMedicineSearchResults(response.data);
      console.log('Medicine search results:', response.data); // Debug log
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

  // Composition search handler for Add Drug drawer
  const handleCompositionSearch = async (searchTerm) => {
    if (!searchTerm || searchTerm.length < 2) {
      setCompositionSearchResults([]);
      return;
    }

    setCompositionSearchLoading(true);
    try {
      const response = await axios.get(
        `https://apidemo.welldonehealth.in/apiV1/medicine-composition/?search=${searchTerm}`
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

  // Save new composition to backend
  const saveNewComposition = async (compositionName) => {
    try {
      const payload = {
        composition_name: compositionName
      };

      const response = await axios.post(
        'https://apidemo.welldonehealth.in/apiV1/medicine-composition/',
        payload
      );

      return response.data;
    } catch (error) {
      console.error("Error saving composition:", error);
      throw error;
    }
  };

  // Handle selection of a medicine from search results
  const _handleSelectMedicineFromSearch = (medicine) => {
    // Populate form fields with the selected medicine data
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
    
    // Clear search results and term
    setMedicineSearchResults([]);
  };

  // Handle selection of a composition from search results
  const _handleSelectCompositionFromSearch = (composition) => {
    // Populate composition field with the selected composition
    addNewDrugForm.setFieldsValue({
      composition_name: composition.composition_name || ""
    });
    
    // Clear search results and term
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
    // First ensure we have an array
    const invArray = Array.isArray(investigations) ? investigations : [];

    // Filter to only include COMPLETE investigations (all 4 fields filled)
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
    
    // If no severity data at all, return just the symptom name
    if (!severityData || Object.keys(severityData).length === 0) {
      return symptomName;
    }
    
    // Check if severity data has any meaningful (non-empty) values
    const hasValidSeverityData = 
      (severityData?.facing_since !== undefined && severityData.facing_since.toString().trim() !== '') ||
      (severityData?.severity && severityData.severity.trim() !== '') ||
      (severityData?.note && severityData.note.trim() !== '');
    
    // If no valid severity data, return just the symptom name
    if (!hasValidSeverityData) {
      return symptomName;
    }
    
    // Build parts array only for non-empty values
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
    
    // Only add parentheses if there are actual severity parts to show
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
            <div
              className="position-absolute details_card__edit"
              style={{ zIndex: 2 }}
            >
              <Button
                shape="circle"
                type="primary"
                size="large"
                icon={<EditOutlined />}
                onClick={editVitals}
              />
            </div>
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
                    <br />
                    {vitalSign?.weight && (
                      <Tag
                        color="white"
                        style={{ color: "#747474" }}
                        className="mt-1 py-1"
                      >
                        <span>
                          <i className="th-grey fas fa-weight mx-2"></i>
                          {vitalSign?.weight} {vitalSign?.weight_unit || "kg"}
                        </span>
                      </Tag>
                    )}
                    {vitalSign?.blood_group && (
                      <Tag
                        color="white"
                        style={{ color: "#747474" }}
                        className="mt-1 py-1"
                      >
                        <span>
                          <i className="th-grey far fa-heart mx-2"></i>
                          {vitalSign?.blood_group}
                        </span>
                      </Tag>
                    )}
                    {vitalSign?.temperature && (
                      <Tag
                        color="white"
                        style={{ color: "#747474" }}
                        className="mt-1 py-1"
                      >
                        <span>
                          <i className="th-grey fas fa-temperature-high mx-2"></i>
                          {vitalSign?.temperature}Ã‚Â° F
                        </span>
                      </Tag>
                    )}
                    {vitalSign?.menstrual && (
                      <Tag
                        color="white"
                        style={{ color: "#747474" }}
                        className="mt-1 py-1"
                      >
                        <span>
                          <img
                            src="https://cdn-icons-png.flaticon.com/128/4080/4080345.png"
                            height={20}
                            className="mx-2"
                            alt="periods"
                          />
                          {vitalSign?.menstrual}M/c
                        </span>
                      </Tag>
                    )}
                    {vitalSign?.low_bp && vitalSign?.high_bp && (
                      <Tag
                        color="white"
                        style={{ color: "#747474" }}
                        className="mt-1 py-1"
                      >
                        <span>
                          <i className="th-grey fas fa-heartbeat mx-2"></i>
                          {vitalSign?.high_bp}/{vitalSign?.low_bp} mmHg
                        </span>
                      </Tag>
                    )}
                    {vitalSign?.glucose_level && (
                      <Tag
                        color="white"
                        style={{ color: "#747474" }}
                        className="mt-1 py-1"
                      >
                        <span>
                          <img
                            src="https://cdn-icons-png.flaticon.com/128/3209/3209174.png"
                            height={20}
                            className="mx-2"
                            alt="periods"
                          />
                          {vitalSign?.glucose_level} mg/DL
                        </span>
                      </Tag>
                    )}
                    {vitalSign?.pulse && (
                      <Tag
                        color="white"
                        style={{ color: "#747474" }}
                        className="mt-1 py-1"
                      >
                        <span>
                          <img
                            src="https://cdn-icons-png.flaticon.com/128/8226/8226674.png"
                            height={20}
                            className="mx-2"
                            alt="periods"
                          />
                          {vitalSign?.pulse}/min
                        </span>
                      </Tag>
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
                // color="green"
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
                onClick={() => {
                  navigate('/config/emr')
                }}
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
                  {getEmrSetting('history', 'show') && (
                    <div
                      className={`sidebar-nav-child-item ${activeSection === 'vital-signs' ? 'active' : ''}`}
                      onClick={() => scrollToSection('clinic-notes', 'vital-signs')}
                    >
                      <i className="fas fa-heartbeat sidebar-nav-child-icon"></i>
                      Vital Signs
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

            <div className="scrollable-content-container">
              <div
                ref={scrollContainerRef}
                className="scroll-spy-container"
              >
                <div id="clinic-notes" ref={clinicNotesRef} className="section-container">
                  <h4 className="section-title">Clinic Notes</h4>

                 {getEmrSetting('history', 'show') && (
  <div
    ref={medicalHistoryRef}
    id="medical-history"
    className={`clinic-notes-accordion medical-history-accordion ${openSubSections.has("medical-history") ? "is-open" : ""}`}
  >
    <div
      className="clinic-notes-accordion-header d-flex justify-content-between align-items-center"
      onClick={() => toggleSubSection('medical-history')}
      style={{ cursor: 'pointer' }}
    >
      <SectionHeader
        title={"Medical History"}
        icon={<i className="fas fa-notes-medical"></i>}
        iconBgColor={"#6c757d"}
        iconColor={"#fff"}
      />
      <div className="clinic-notes-accordion-header-right medical-history-header-actions ms-auto d-flex align-items-center" onClick={(e) => e.stopPropagation()}>
        {openSubSections.has("medical-history") ? (
          <>
            <Button className="medical-history-action-btn" icon={<i className="fas fa-eraser"></i>} onClick={() => {
              setSelectedMedicalHistoryMostUsed([]);
              setSelectedMedicalHistoryGroups([]);
              setMedicalHistorySearch("");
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
            }}>
              Clear all
            </Button>
            <Button
              className="medical-history-past-btn"
              onClick={() => {
                setPastMedsModal(true);
                fetchPastMedicines();
              }}
            >
              Past
            </Button>
            <Button
              className="medical-history-close-btn"
              shape="circle"
              icon={<CloseOutlined />}
              onClick={(e) => closeSubSection(e, 'medical-history')}
            />
          </>
        ) : (
          <img
            src={AccordionTriangleArrow}
            alt="toggle"
            className={`clinic-notes-arrow-icon ${openSubSections.has("medical-history") ? "open" : ""}`}
          />
        )}
      </div>
    </div>

    {!openSubSections.has("medical-history") ? (
      <div className="d-flex gap-2 flex-wrap">
        {[...selectedMedicalHistoryMostUsed, ...selectedMedicalHistoryGroups].map((item, index) => (
          <Tag key={`${item}-${index}`} className="medical-history-pill">
            {item}
          </Tag>
        ))}
      </div>
    ) : (
      <div className="medical-history-open-panel">
        <div className="medical-history-open-panel-main">
          <div className="medical-history-search-actions">
            <Input
              className="medical-history-open-search"
              prefix={<SearchOutlined />}
              placeholder="Search patient history"
              value={medicalHistorySearch}
              onChange={(e) => setMedicalHistorySearch(e.target.value)}
              allowClear
            />
            <Button className="medical-history-add-btn" onClick={() => setShowAddQuestionModal(true)}>
              + Add new questions
            </Button>
          </div>

          <div className="medical-history-most-used-wrap">
            <div className="medical-history-most-used-heading">
              <BulbOutlined className="medical-history-most-used-bulb" aria-hidden />
              Most used
            </div>
            <div className="medical-history-chip-grid medical-history-most-used-grid">
              {MEDICAL_HISTORY_MOST_USED.filter(
                (item) =>
                  !medicalHistorySearch?.trim() ||
                  item.toLowerCase().includes(medicalHistorySearch.trim().toLowerCase())
              ).map((item) => (
                <button
                  key={item}
                  type="button"
                  className={`medical-history-chip-btn medical-history-chip-most ${selectedMedicalHistoryMostUsed.includes(item) ? "selected" : ""}`}
                  onClick={() => toggleMedicalHistoryMostUsed(item)}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="medical-history-quick-add-footer">
          <div className="medical-history-chip-grid medical-history-group-grid">
            {MEDICAL_HISTORY_GROUPS.map((item) => (
              <button
                key={item}
                type="button"
                className={`medical-history-chip-btn medical-history-chip-quick with-plus ${selectedMedicalHistoryGroups.includes(item) ? "selected" : ""}`}
                onClick={() => handleMedicalHistoryGroupClick(item)}
              >
                <span className="medical-history-chip-quick-label">{item}</span>
                <PlusOutlined className="medical-history-chip-quick-plus" />
              </button>
            ))}
          </div>
        </div>

        <AddNewQuestionModal
          open={showAddQuestionModal}
          onClose={() => setShowAddQuestionModal(false)}
          onSubmit={() => setShowAddQuestionModal(false)}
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
    )}
  </div>
)}

                 {getEmrSetting('history', 'show') && (
  <div
    ref={vitalSignsRef}
    id="vital-signs"
    className={`clinic-notes-accordion vital-signs-accordion ${openSubSections.has("vital-signs") ? "is-open" : ""}`}
  >
    <div
      className="clinic-notes-accordion-header d-flex justify-content-between align-items-center"
      onClick={() => toggleSubSection("vital-signs")}
      style={{ cursor: "pointer" }}
    >
      <SectionHeader
        title="Vital Signs"
        icon={<i className="fas fa-heartbeat"></i>}
        iconBgColor={"#6c757d"}
        iconColor={"#fff"}
      />
      <div
        className="clinic-notes-accordion-header-right medical-history-header-actions ms-auto d-flex align-items-center"
        onClick={(e) => e.stopPropagation()}
      >
        {openSubSections.has("vital-signs") ? (
          <>
            <Button
              type="default"
              className="vital-signs-settings-btn"
              shape="circle"
              icon={<SettingOutlined />}
              onClick={openVitalSettingsModal}
              aria-label="Vitals settings"
            />
            <Button
              className="medical-history-close-btn"
              shape="circle"
              icon={<CloseOutlined />}
              onClick={(e) => closeSubSection(e, 'vital-signs')}
              aria-label="Close vitals section"
            />
          </>
        ) : (
          <img
            src={AccordionTriangleArrow}
            alt="toggle"
            className={`clinic-notes-arrow-icon ${openSubSections.has("vital-signs") ? "open" : ""}`}
          />
        )}
      </div>
    </div>

    {!openSubSections.has("vital-signs") ? (
      (() => {
        const vitalSummary = [
          vitalSign.weight !== "" && vitalSign.weight != null && `Weight ${vitalSign.weight} ${vitalSign.weight_unit || "kg"}`,
          vitalSign.pulse !== "" && vitalSign.pulse != null && `Pulse ${vitalSign.pulse}`,
          vitalSign.low_bp !== "" &&
            vitalSign.low_bp != null &&
            vitalSign.high_bp !== "" &&
            vitalSign.high_bp != null &&
            `BP ${vitalSign.low_bp}/${vitalSign.high_bp}`,
        ]
          .filter(Boolean)
          .join(" Ã‚Â· ");

        return vitalSummary ? <div className="vs-collapsed-summary">{vitalSummary}</div> : null;
      })()
    ) : (
      <VitalSignsInlineForm vitalSign={vitalSign} setVitalSign={setVitalSign} />
    )}
  </div>
)}

                 {getEmrSetting('symptoms', 'show') && (
  <div
    ref={complaintsRef}
    id="complaints"
    className={`clinic-notes-accordion ${openSubSections.has("complaints") ? "is-open" : ""}`}
  >
    <div
      className="clinic-notes-accordion-header d-flex justify-content-between align-items-center"
      onClick={() => toggleSubSection('complaints')}
      style={{ cursor: 'pointer' }}
    >
      <SectionHeader
        title={"Complaints"}
        icon={<i className="fas fa-cog"></i>}
        iconBgColor={"#7698D6"}
        iconColor={"#fff"}
      />
      <div
        className="clinic-notes-accordion-header-right complaints-open-top-actions ms-auto d-flex align-items-center"
        onClick={(e) => e.stopPropagation()}
      >
        {openSubSections.has("complaints") && (
          <>
            <Button
              className="complaints-open-action-btn"
              icon={<HistoryOutlined />}
              onClick={() => {
                setHistoryModal(true);
                fetchPrescriptionHistory({
                  patient: patient?.id,
                  doctor: dataValue?.dataState?.selectedDoctor,
                });
              }}
            >
              Past Complaints
            </Button>
            <Button
              className="complaints-open-action-btn"
              icon={<PlusOutlined />}
              onClick={() => {
                message.info("Complaint groups will be available soon");
              }}
            >
              Create Group
            </Button>
            <Button
              type="default"
              className={`complaints-open-settings-btn ${enableSymptomPopup ? "active" : ""}`}
              shape="circle"
              icon={<SettingOutlined />}
              onClick={() => {
                const checked = !enableSymptomPopup;
                setEnableSymptomPopup(checked);
                message.info(`Severity popup ${checked ? "enabled" : "disabled"}`);
              }}
              aria-label="Toggle severity popup"
            />
          </>
        )}
        {renderAccordionToggle("complaints", "Close complaints section")}
      </div>
    </div>

    {!openSubSections.has('complaints') ? (
      <>
        <div className="d-flex gap-3 flex-wrap">
          {selectedSymptoms.map((each, index) => {
            const severityData = symptomSeverityData[each?.id];
            const label = each?.symptomes || each?.label || each?.name || '';
            const severityText = getSeverityText(severityData);

            return (
              <Tag
                key={`${each?.id || label}-${index}`}
                color={""}
                className="th-pointer my-1"
                closable
                style={{ cursor: "pointer", fontSize: "16px" }}
                onClick={() => {
                  if (enableSymptomPopup) {
                    setSymptomSeverityModalData({
                      open: true,
                      symptom: each?.id,
                      symptomData: { label },
                      severityData: severityData,
                    });
                  } else {
                    // If popup disabled, remove symptom on click
                    handleRemoveSymptoms(each?.id);
                    setPrefilledObservations(
                      prefilledObservations?.filter(
                        (e) => e?.data?.symptomes_fk !== each?.id
                      )
                    );
                    setPrefilledDiagnosis(
                      prefilledDiagnosis?.filter(
                        (e) => e?.data?.symptomes_fk !== each?.id
                      )
                    );
                  }
                }}
                onClose={() => {
                  handleRemoveSymptoms(each?.id);
                  setPrefilledObservations(
                    prefilledObservations?.filter(
                      (e) => e?.data?.symptomes_fk !== each?.id
                    )
                  );
                  setPrefilledDiagnosis(
                    prefilledDiagnosis?.filter(
                      (e) => e?.data?.symptomes_fk !== each?.id
                    )
                  );
                }}
              >
                {label} {severityText}
              </Tag>
            );
          })}
        </div>
      </>
    ) : (
      <div className="complaints-open-layout" onClick={(e) => e.stopPropagation()}>
        <div className="complaints-open-search-row">
          <AutoComplete
            className="complaints-open-search"
            value={symptomFieldValue}
            options={symptomOptions}
            onSelect={onSymptomSelect}
            placeholder={
              <div>
                <SearchOutlined /> Search Complaints or enter new one
              </div>
            }
            onChange={(newValue) => {
              if (validateSymptomInput(newValue) || newValue === "") {
                setSymptomFieldValue(newValue);
              } else {
                message.error("Invalid characters. Only letters, numbers, spaces, and basic punctuation are allowed.");
              }
            }}
            size="large"
            onKeyPress={(e) => {
              if (
                e.key === "Enter" &&
                !symptomLoading &&
                symptomFieldValue &&
                symptomFieldValue?.length > 3 &&
                validateSymptomInput(symptomFieldValue)
              ) {
                handleAddSymptom("Symptom", symptomFieldValue);
              } else if (e.key === "Enter" && !validateSymptomInput(symptomFieldValue)) {
                message.error("Invalid characters in symptom description");
              }
            }}
            suffixIcon={
              symptomLoading ? (
                <Spin />
              ) : symptomFieldValue && symptomFieldValue?.length > 3 ? (
                <div
                  onClick={() => {
                    handleAddSymptom("Symptom", symptomFieldValue);
                  }}
                  style={{ pointerEvents: "auto" }}
                  className="complaints-open-enter-btn"
                >
                  <EnterOutlined />
                </div>
              ) : (
                ""
              )
            }
          />

          <div className="complaints-open-groups-flow" ref={complaintsGroupsRef}>
            {selectedComplaintGroups.length === 0 ? (
              <Button
                className="complaints-open-select-groups-btn"
                onClick={() => setComplaintsGroupsMenuOpen((prev) => !prev)}
                aria-haspopup="menu"
                aria-expanded={complaintsGroupsMenuOpen}
              >
                <span>Select Groups</span>
                <img
                  src={AccordionTriangleArrow}
                  alt=""
                  aria-hidden="true"
                  className={`complaints-open-select-caret ${complaintsGroupsMenuOpen ? "open" : ""}`}
                />
              </Button>
            ) : (
              <div className="complaints-open-groups-selected-wrap">
                {selectedComplaintGroups.map((group) => (
                  <button
                    key={group}
                    type="button"
                    className="complaints-open-selected-group-pill"
                    onClick={() => setComplaintsGroupsMenuOpen((prev) => !prev)}
                    aria-haspopup="menu"
                    aria-expanded={complaintsGroupsMenuOpen}
                  >
                    <span>{group}</span>
                    <img
                      src={AccordionTriangleArrow}
                      alt=""
                      aria-hidden="true"
                      className={`complaints-open-selected-group-caret ${complaintsGroupsMenuOpen ? "open" : ""}`}
                    />
                  </button>
                ))}
              </div>
            )}

            {complaintsGroupsMenuOpen && (
              <div className="complaints-open-groups-menu" role="menu">
                {COMPLAINT_GROUP_OPTIONS.map((group) => (
                  <button
                    key={group}
                    type="button"
                    role="menuitemcheckbox"
                    aria-checked={selectedComplaintGroups.includes(group)}
                    className={`complaints-open-groups-menu-item ${selectedComplaintGroups.includes(group) ? "selected" : ""}`}
                    onClick={() => toggleComplaintGroupSelection(group)}
                  >
                    {group}
                  </button>
                ))}
              </div>
            )}

          </div>
        </div>

        <div className="complaints-open-chip-grid">
          {(() => {
            const seenComplaintChipKeys = new Set();

            const dedupedMostUsedSymptoms = mostUsedSymptoms.filter((symptom) => {
              const key = getComplaintChipKey(symptom?.value || symptom?.data?.symptomes);
              if (!key || seenComplaintChipKeys.has(key)) {
                return false;
              }
              seenComplaintChipKeys.add(key);
              return true;
            });

            const dedupedSelectedSymptoms = selectedSymptoms
              .filter((symptom) => !mostUsedSymptoms.some((item) => item.data.id === symptom.id))
              .filter((symptom) => {
                const key = getComplaintChipKey(symptom?.symptomes || symptom?.label || symptom?.name);
                if (!key || seenComplaintChipKeys.has(key)) {
                  return false;
                }
                seenComplaintChipKeys.add(key);
                return true;
              });

            return (
              <>
          {dedupedMostUsedSymptoms.map((symptom) => {
            const isSelected = selectedSymptoms.some((item) => item.id === symptom.data.id);
            const label = formatComplaintChipLabel(symptom.value);
            const severityText = getSeverityText(symptomSeverityData[symptom.data.id]);

            return (
              <button
                type="button"
                key={`most-${symptom.data.id}`}
                className={`complaints-open-chip ${isSelected ? "selected" : ""}`}
                title={severityText ? `${label} ${severityText}` : label}
                onClick={() => {
                  if (!isSelected) {
                    onSymptomSelect(symptom.value, symptom);
                    if (enableSymptomPopup) {
                      setTimeout(() => {
                        setSymptomSeverityModalData({
                          open: true,
                          symptom: symptom.data.id,
                          symptomData: { label: symptom.value },
                        });
                      }, 100);
                    }
                    return;
                  }

                  if (enableSymptomPopup) {
                    setSymptomSeverityModalData({
                      open: true,
                      symptom: symptom.data.id,
                      symptomData: { label: symptom.data.symptomes },
                      severityData: symptomSeverityData[symptom.data.id],
                    });
                  } else {
                    handleRemoveSymptoms(symptom.data.id);
                    setPrefilledObservations(
                      prefilledObservations?.filter(
                        (e) => e?.data?.symptomes_fk !== symptom.data.id
                      )
                    );
                    setPrefilledDiagnosis(
                      prefilledDiagnosis?.filter(
                        (e) => e?.data?.symptomes_fk !== symptom.data.id
                      )
                    );
                  }
                }}
              >
                {label}
              </button>
            );
          })}

          {dedupedSelectedSymptoms.map((symptom) => {
              const label = formatComplaintChipLabel(symptom.symptomes);
              const severityText = getSeverityText(symptomSeverityData[symptom.id]);

              return (
                <button
                  type="button"
                  key={`selected-${symptom.id}`}
                  className="complaints-open-chip selected"
                  title={severityText ? `${label} ${severityText}` : label}
                  onClick={() => {
                    if (enableSymptomPopup) {
                      setSymptomSeverityModalData({
                        open: true,
                        symptom: symptom.id,
                        symptomData: { label: symptom.symptomes },
                        severityData: symptomSeverityData[symptom.id],
                      });
                    } else {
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
                    }
                  }}
                >
                  {label}
                </button>
              );
            })}
              </>
            );
          })()}
        </div>
      </div>
    )}
  </div>
)}
                  {getEmrSetting('findings', 'show') && (
                    <div ref={findingsRef} id="findings" className={`clinic-notes-accordion findings-accordion ${openSubSections.has("findings") ? "is-open" : ""}`}>
                      <div
                        className="clinic-notes-accordion-header d-flex justify-content-between align-items-center"
                        style={{ cursor: 'pointer' }}
                        onClick={() => toggleSubSection('findings')}
                      >
                        {!openSubSections.has("findings") ? (
                          <SectionHeader
                            title={"Findings"}
                            icon={<i className="fas fa-search" />}
                            iconBgColor={"#01549a"}
                            iconColor={"#fff"}
                          />
                        ) : (
                          <div className="findings-open-heading d-flex align-items-center">
                            <span className="findings-open-heading-accent" aria-hidden />
                            <h5 className="findings-open-heading-title">Findings</h5>
                          </div>
                        )}
                        <div
                          className="clinic-notes-accordion-header-right findings-open-top-actions ms-auto d-flex align-items-center"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {openSubSections.has("findings") ? (
                            <>
                              <Button
                                className="findings-open-action-btn"
                                icon={<FileTextOutlined />}
                                onClick={() => {
                                  setHistoryModal(true);
                                  fetchPrescriptionHistory({
                                    patient: patient?.id,
                                    doctor: dataValue?.dataState?.selectedDoctor,
                                  });
                                }}
                              >
                                Past Complaints
                              </Button>
                              <Button
                                className="findings-open-action-btn"
                                icon={<PlusOutlined />}
                                onClick={() => {
                                  message.info("Finding groups will be available soon");
                                }}
                              >
                                Create Group
                              </Button>
                              <Button
                                className="findings-open-close-btn"
                                shape="circle"
                                icon={<CloseOutlined />}
                                onClick={(e) => closeSubSection(e, 'findings')}
                                aria-label="Close findings section"
                              />
                            </>
                          ) : (
                            renderAccordionToggle("findings", "Close findings section")
                          )}
                        </div>
                      </div>

                      {!openSubSections.has('findings') ? (
                        <>
                          <div className="d-flex gap-3 flex-wrap">
                            {findings?.map((each, index) => (
                              <Tag
                                key={index + each}
                                className="th-pointer my-1 findings-open-chip-tag is-selected"
                                style={{ cursor: "pointer", fontSize: "14px", display: "inline-flex", alignItems: "center" }}
                                closable={findings?.some(
                                  (item) => item === each || item?.value === each
                                )}
                                onClose={(e) => {
                                  e.preventDefault();
                                  const valueToRemove = each?.value || each;
                                  setFindings(findings.filter(
                                    (item) => item !== valueToRemove && item?.value !== valueToRemove
                                  ));
                                }}
                                color={""}
                                onClick={() => {
                                  if (
                                    !findings?.some(
                                      (item) =>
                                        item === each?.value ||
                                        item === each
                                    )
                                  ) {
                                    setFindings([...findings, each]);
                                  }
                                }}
                              >
                                {each}
                              </Tag>
                            ))}
                          </div>
                        </>
                      ) : (
                        <div className="findings-open-layout" onClick={(e) => e.stopPropagation()}>
                          <div className="findings-open-search-row">
                            <AutoComplete
                              className="findings-open-search"
                              value={findingsSearchField}
                              options={findingsSearchOptions}
                              style={{ width: '100%' }}
                              onSelect={onFindingsSearchSelect}
                              placeholder={
                                <div>
                                  <SearchOutlined /> Findings
                                </div>
                              }
                              onChange={(newValue) => {
                                setFindingsSearchField(newValue);
                              }}
                              size="large"
                              notFoundContent={findingsSearchLoading ? "Searching..." : "No findings found"}
                              onPressEnter={(e) => {
                                e.preventDefault();
                                if (findingsSearchField && findingsSearchField.trim()) {
                                  saveNewFinding();
                                }
                              }}
                            />

                            <Button
                              className="findings-open-select-groups-btn"
                              onClick={() => {
                                message.info("Finding groups will be available soon");
                              }}
                            >
                              <span>Select Groups</span>
                              <DownOutlined className="findings-open-select-caret" />
                            </Button>
                          </div>

                          <div className="findings-open-chip-grid">
                            {renderFindingsTags()}
                            {findingsTagList?.map((each, index) => {
                              const valueToToggle = each?.value || each;
                              const isSelected = findings?.some(
                                (item) => item === valueToToggle || item?.value === valueToToggle
                              );

                              return (
                                <Tag
                                  key={index + valueToToggle}
                                  className={`mt-1 th-pointer findings-open-chip-tag ${isSelected ? "is-selected" : ""}`}
                                  style={{ cursor: "pointer", display: "inline-flex", alignItems: "center" }}
                                  color={""}
                                  closable={isSelected}
                                  onClose={(e) => {
                                    e.preventDefault();
                                    if (isSelected) {
                                      setFindings((findings || []).filter(
                                        (item) => item !== valueToToggle && item?.value !== valueToToggle
                                      ));
                                    }
                                  }}
                                  onClick={() => {
                                    if (!isSelected) {
                                      setFindings([
                                        ...(findings || []),
                                        valueToToggle,
                                      ]);
                                    }
                                  }}
                                >
                                  {valueToToggle}
                                </Tag>
                              );
                            })}
                             {renderFindingsSuggestionTags()}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {getEmrSetting('diagnosis', 'show') && (
                    <div ref={diagnosisRef} id="diagnosis" className={`clinic-notes-accordion findings-accordion ${openSubSections.has("diagnosis") ? "is-open" : ""}`}>
                      <div
                        className="clinic-notes-accordion-header d-flex justify-content-between align-items-center"
                        style={{ cursor: 'pointer' }}
                        onClick={() => toggleSubSection('diagnosis')}
                      >
                        {!openSubSections.has("diagnosis") ? (
                          <SectionHeader
                            title={"Diagnosis"}
                            icon={<i className="fas fa-stethoscope" />}
                            iconBgColor={"#908BD2"}
                            iconColor={"#fff"}
                          />
                        ) : (
                          <div className="findings-open-heading d-flex align-items-center">
                            <span className="findings-open-heading-accent" aria-hidden />
                            <h5 className="findings-open-heading-title">Diagnosis</h5>
                          </div>
                        )}
                        <div
                          className="clinic-notes-accordion-header-right findings-open-top-actions ms-auto d-flex align-items-center"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {openSubSections.has("diagnosis") ? (
                            <>
                              <Button
                                className="findings-open-action-btn"
                                icon={<FileTextOutlined />}
                                onClick={() => {
                                  setHistoryModal(true);
                                  fetchPrescriptionHistory({
                                    patient: patient?.id,
                                    doctor: dataValue?.dataState?.selectedDoctor,
                                  });
                                }}
                              >
                                Past Complaints
                              </Button>
                              <Button
                                className="findings-open-action-btn"
                                icon={<PlusOutlined />}
                                onClick={() => {
                                  message.info("Diagnosis groups will be available soon");
                                }}
                              >
                                Create Group
                              </Button>
                              <Button
                                className="findings-open-close-btn"
                                shape="circle"
                                icon={<CloseOutlined />}
                                onClick={(e) => closeSubSection(e, 'diagnosis')}
                                aria-label="Close diagnosis section"
                              />
                            </>
                          ) : (
                            renderAccordionToggle("diagnosis", "Close diagnosis section")
                          )}
                        </div>
                      </div>
                      {!openSubSections.has('diagnosis') ?
                        <>
                          <div className="d-flex gap-3 flex-wrap">
                            {selectedDiagnosis?.map((each, index) => {
                              const label = each?.symptomes || each?.value || each?.name || each?.label || '';
                              const id = each?.id ?? label;
                              return (
                                <Tag
                                  key={`${id}-${index}`}
                                  className="th-pointer my-1 findings-open-chip-tag is-selected"
                                  style={{ cursor: "pointer", fontSize: "14px", display: "inline-flex", alignItems: "center" }}
                                  closable
                                  onClose={(e) => {
                                    e.preventDefault();
                                    setSelectedDiagnosis(selectedDiagnosis.filter((item) => {
                                      const itemLabel = item?.symptomes || item?.value || item?.name || item?.label || '';
                                      const itemId = item?.id ?? itemLabel;
                                      return itemId !== id;
                                    }));
                                  }}
                                  color={""}
                                >
                                  {label || 'Unknown'}
                                </Tag>
                              );
                            })}

                          </div>
                        </>
                        :
                        <>
                          <div className="complaints-open-layout" onClick={(e) => e.stopPropagation()}>
                            <div className="complaints-open-search-row">
                              <AutoComplete
                                size="large"
                                className="complaints-open-search"
                                value={diagnosisField}
                                options={diagnosisOptions}
                                onSelect={(value, option) => {
                                  onDiagnosisSelect(value, option);
                                }}
                                placeholder={
                                  <div>
                                    <SearchOutlined /> Search by name/number
                                  </div>
                                }
                                onChange={(newValue) => {
                                  setDiagnosisField(newValue);
                                }}
                                onKeyPress={(e) => {
                                  if (
                                    e.key === "Enter" &&
                                    !diagnosisLoading &&
                                    diagnosisField &&
                                    diagnosisField?.length > 3
                                  ) {
                                    handleAddSymptom(
                                      "Diagnosis",
                                      diagnosisField
                                    );
                                  }
                                }}
                                suffixIcon={
                                  diagnosisLoading ? (
                                    <Spin />
                                  ) : diagnosisField && diagnosisField?.length ? (
                                    <div
                                      style={{
                                        pointerEvents: "auto",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                      }}
                                    >
                                      <Button
                                        type="primary"
                                        size="small"
                                        onClick={() => handleAddSymptom("Diagnosis", diagnosisField)}
                                        style={{
                                          border: "none",
                                          display: "flex",
                                          alignItems: "center",
                                          justifyContent: "center",
                                          padding: "0 8px",
                                        }}
                                      >
                                        <EnterOutlined />
                                      </Button>
                                    </div>
                                  ) : (
                                    ""
                                  )
                                }
                              />
                              <Button className="complaints-open-select-groups-btn">
                                <span>Select Groups</span>
                                <DownOutlined className="findings-open-select-caret" />
                              </Button>
                            </div>
                            <div className="complaints-open-groups-flow d-flex flex-wrap mt-3 gap-2">
                              {renderDiagnosisTags()}
                              {renderDiagnosisSuggestionTags()}
                            </div>
                          </div>
                        </>
                      }
                    </div>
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
                                  setHistoryModal(true);
                                  fetchPrescriptionHistory({
                                    patient: patient?.id,
                                    doctor: dataValue?.dataState?.selectedDoctor,
                                  });
                                }}
                              >
                                Past Complaints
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
                                icon={<CloseOutlined />}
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
                            <div className="findings-open-search-row">
                              <Input
                                className="findings-open-search"
                                onChange={(e) => setSummaryField(e.target.value)}
                                size="large"
                                onKeyDown={(e) => {
                                  if (e.key === "Enter" && summaryField?.trim().length > 0) {
                                    saveSummary(e);
                                  }
                                }}
                                value={summaryField}
                                placeholder="Write Summary here..."
                                suffix={
                                  summaryField?.trim().length > 0 ? (
                                    <Button
                                      type="primary"
                                      size="small"
                                      onClick={(e) => saveSummary(e)}
                                      style={{
                                        border: "none",
                                        padding: "0 8px",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                      }}
                                    >
                                      <EnterOutlined />
                                    </Button>
                                  ) : (
                                    <span style={{ fontSize: "12px", color: "#94a3b8" }}>
                                      Press Enter
                                    </span>
                                  )
                                }
                              />
                            </div>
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
                                  setHistoryModal(true);
                                  fetchPrescriptionHistory({
                                    patient: patient?.id,
                                    doctor: dataValue?.dataState?.selectedDoctor,
                                  });
                                }}
                              >
                                Past Complaints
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
                                icon={<CloseOutlined />}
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
                            <div className="findings-open-search-row">
                              <Input
                                className="findings-open-search"
                                size="large"
                                onChange={(e) => setObservationField(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter" && observationField?.length > 0) {
                                    saveObservation(e);
                                  }
                                }}
                                value={observationField}
                                placeholder="Write Observation here..."
                                suffix={
                                  observationField?.length > 0 ? (
                                    <Button
                                      type="primary"
                                      size="small"
                                      icon={<EnterOutlined />}
                                      onClick={saveObservation}
                                      style={{
                                        border: "none",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        padding: "0 8px",
                                        pointerEvents: "auto",
                                      }}
                                    />
                                  ) : (
                                    <span style={{ fontSize: "12px", color: "#94a3b8" }}>
                                      Press Enter
                                    </span>
                                  )
                                }
                              />
                            </div>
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
                      className={`clinic-notes-accordion w-100 ${openSubSections.has("medicine-list") ? "is-open" : ""}`}
                      style={{
                        ...(prescription.some(med => isMedicineIncomplete(med)) ? {
                          border: '2px solid #ff4d4f',
                          borderRadius: '10px',
                          boxShadow: '0 0 0 2px rgba(255, 77, 79, 0.2)'
                        } : {})
                      }}
                    >
                      <div
                        className="clinic-notes-accordion-header d-flex justify-content-between align-items-center"
                        style={{ cursor: 'pointer' }}
                        onClick={() => toggleSubSection('medicine-list')}
                      >
                        {!openSubSections.has("medicine-list") ? (
                          <SectionHeader
                            title={"Medicines"}
                            icon={<i className="fas fa-pills"></i>}
                            iconBgColor={"#D43B15"}
                            iconColor={"#fff"}
                          />
                        ) : (
                          <div className="complaints-open-heading d-flex align-items-center">
                            <span className="findings-open-heading-accent" style={{ backgroundColor: "#ca2a84" }} aria-hidden />
                            <h5 className="complaints-open-heading-title" style={{ margin: 0, fontSize: "18px", fontWeight: "600", color: "#1e293b" }}>Medicines</h5>
                          </div>
                        )}
                        <div
                          className="clinic-notes-accordion-header-right complaints-open-top-actions ms-auto d-flex align-items-center"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {openSubSections.has("medicine-list") ? (
                            <>
                              <Button
                                className="complaints-open-action-btn"
                                icon={<i className="fas fa-link" style={{ transform: "rotate(-45deg)", marginRight: 4 }} />}
                                onClick={() => setOpenDrawer(true)}
                              >
                                Add Drug
                              </Button>
                              <Button
                                className="complaints-open-action-btn"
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
                                className="complaints-open-action-btn"
                                icon={<PlusOutlined />}
                                onClick={() => setMedicineNameModal(true)}
                              >
                                Create Group
                              </Button>
                              <Button
                                className="complaints-open-settings-btn"
                                shape="circle"
                                icon={<SettingOutlined />}
                                onClick={() => message.info("Medicine settings will be available soon")}
                              />
                              <Button
                                className="complaints-open-close-btn"
                                shape="circle"
                                icon={<CloseOutlined />}
                                onClick={(e) => closeSubSection(e, 'medicine-list')}
                                aria-label="Close medicines section"
                                style={{ backgroundColor: "#4285f4", color: "white", border: "none" }}
                              />
                            </>
                          ) : (
                            renderAccordionToggle("medicine-list", "Close medicines section")
                          )}
                        </div>
                      </div>
                      <div
                        style={{
                          overflowX: "auto",
                        }}
                      >
                        {openSubSections.has('medicine-list') ? (
                          <div className="complaints-open-layout" onClick={(e) => e.stopPropagation()}>
                            <div className="complaints-open-search-row">
                              <AutoComplete
                                ref={medicineSearchRef}
                                className="complaints-open-search"
                                options={medicineOptions}
                                onSelect={onMedicineSelect}
                                placeholder={<div><SearchOutlined style={{ color: "#3b82f6" }} /> Add Medicines</div>}
                                backfill={true}
                                value={medicineSerchValue}
                                defaultActiveFirstOption={true}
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
                              />
                              <Button 
                                className="complaints-open-select-groups-btn"
                                onClick={() => setShowMedicineGroup(true)}
                              >
                                <span>Select Groups</span>
                                <DownOutlined className="findings-open-select-caret" />
                              </Button>
                            </div>
                            
                            {preLoadedPresMedicineList?.length > 0 && (
                              <div className="complaints-open-groups-flow d-flex flex-wrap mt-3 gap-2">
                                {preLoadedPresMedicineList.map((each, index) => {
                                  const isSmart = !!each?.data?._isSmart;
                                  return (
                                    <button
                                      type="button"
                                      key={each + index}
                                      className={`complaints-open-chip${isSmart ? ' emr-smart-chip' : ''}`}
                                      onClick={() => onMedicineSelect(each?.value, each)}
                                    >
                                      {isSmart && <span className="emr-smart-badge">âœ¦</span>}
                                      {each?.data?.product_name}
                                    </button>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        ) : null}
                        {openSubSections.has('medicine-list') && prescription?.length > 0 && (
                          <DragDropContext onDragEnd={handleOnDragEnd}>
                            <Droppable droppableId="prescriptionTable">
                              {(provided) => (
                                <table
                                  className="w-100 mt-2"
                                  style={{
                                    width: "100%",
                                    whiteSpace: "nowrap",
                                  }}
                                  {...provided.droppableProps}
                                  ref={provided.innerRef}
                                >
                                  <MedicineTableHeader
                                    setPrescription={setPrescription}
                                    prescription={prescription}
                                    setRefreshMedicineCounter={
                                      setRefreshMedicineCounter
                                    }
                                  />
                                  <tbody>
                                    {prescription?.map((each, index) => (
                                      <Draggable
                                        key={index}
                                        draggableId={`${index}`}
                                        index={index}
                                      >
                                        {(provided) => (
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
                                            providedProps={provided}
                                          />
                                        )}
                                      </Draggable>
                                    ))}
                                  </tbody>
                                </table>
                              )}
                            </Droppable>
                          </DragDropContext>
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
                              ) : (
                                <Tag
                                  onClick={() => setMedicinalNote({ show: true, note: medicinalNote.note || "" })}
                                  color="purple"
                                  className="th-14 py-1 th-br-5 th-pointer"
                                  icon={<i className="far fa-file pr-2"></i>}
                                >
                                  Add Notes
                                </Tag>
                              )}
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
                    <div className={`mb-4 clinic-notes-accordion w-100 ${openSubSections.has("investigations") ? "is-open" : ""}`}>
                    <div
                      className="clinic-notes-accordion-header d-flex mb-1 justify-content-between align-items-center"
                      onClick={() => toggleSubSection('investigations')}
                      style={{ cursor: 'pointer' }}
                    >
                      <SectionHeader
                        title={"Investigation"}
                        icon={<i className="fas fa-flask"></i>}
                        iconBgColor={"#7C3AED"}
                        iconColor={"#fff"}
                      />
                      {renderAccordionToggle("investigations", "Close investigations section")}
                    </div>

                    {!openSubSections.has('investigations') ? (
                      <>
                        <div className="mt-2 d-flex gap-3 flex-wrap">
                          {investigations
                            .filter(inv => inv.parameter?.trim())
                            .map((inv, _index) => {
                              const isComplete = inv.parameter?.trim() && inv.result?.trim() && inv.unit?.trim();
                              // Build display text with parameter, unit, and ref_range
                              let displayText = capitalizeFirstLetter(inv.parameter);
                               if (inv.result && inv.result.trim()) {
                                displayText += `: ${inv.result.trim()}`;
                              }
                              if (inv.unit && inv.unit.trim()) {
                                displayText += ` (${inv.unit.trim()})`;
                              }
                              if (inv.ref_range && inv.ref_range.trim()) {
                                displayText += ` [${inv.ref_range.trim()}]`;
                              }
                              const tooltip = `${capitalizeFirstLetter(inv.parameter)}${inv.result ? `: ${inv.result}` : ''}${inv.unit ? ` ${inv.unit}` : ''}${inv.ref_range ? ` (${inv.ref_range})` : ''}`;

                              return (
                                <Tooltip key={inv.id} title={tooltip}>
                                  <Tag
                                    color={isComplete ? 'purple' : 'blue'}
                                    style={{ cursor: 'pointer', fontSize: '14px' }}
                                    closable
                                    onClose={(e) => {
                                      e.preventDefault();
                                      removeInvestigation(inv.id);
                                    }}
                                    onClick={() => toggleSubSection('investigations')}
                                  >
                                    {displayText}
                                  </Tag>
                                </Tooltip>
                              );
                            })}
                        </div>
                      </>
                    ) : (
                      <>
                        {investigations.map((investigation, _index) => {
                          const isIncomplete = isInvestigationIncomplete(investigation);
                          const errorStyle = isIncomplete ? { borderColor: '#ffb3b3', boxShadow: '0 0 0 2px rgba(255, 179, 179, 0.15)' } : {};
                          const hasAnyValue = investigation.parameter?.trim() || investigation.result?.trim() || investigation.unit?.trim() || investigation.ref_range?.trim();

                          return (
                            <div key={investigation.id} className="mb-3">
                              {!hasAnyValue ? (
                                // Show simple red-bordered input box when empty
                                <div className="row align-items-center">
                                  <div className="col-md-10">
                                    <AutoComplete
                                      value={investigation.parameter}
                                      options={investigationOptions}
                                      onSearch={(value) => {
                                        updateInvestigation(investigation.id, 'parameter', value);
                                        if (value.length >= 2) {
                                          searchInvestigationTemplates(value);
                                        }
                                      }}
                                      onSelect={(_value, option) => {
                                        handleInvestigationSelect(investigation.id, option);
                                      }}
                                      onChange={(value) => {
                                        updateInvestigation(investigation.id, 'parameter', value);
                                      }}
                                      onKeyPress={(e) => {
                                        if (e.key === 'Enter') {
                                          handleInvestigationEnterKey(investigation.id);
                                        }
                                      }}
                                      placeholder="Enter investigation parameter..."
                                      size="large"
                                      className="w-100"
                                      style={{
                                        border: '2px solid #ffb3b3',
                                        borderRadius: '6px',
                                        boxShadow: '0 0 0 2px rgba(255, 179, 179, 0.15)'
                                      }}
                                    />
                                  </div>
                                  <div className="col-md-2">
                                    {investigations.length > 1 && (
                                      <Button
                                        type="text"
                                        danger
                                        icon={<i className="fas fa-times"></i>}
                                        onClick={() => removeInvestigation(investigation.id)}
                                        size="large"
                                      />
                                    )}
                                  </div>
                                </div>
                              ) : (
                                // Show full row when user has entered any value
                                <div className="row align-items-center">
                                  <div className="col-md-3">
                                    <AutoComplete
                                      value={investigation.parameter}
                                      options={investigationOptions}
                                      onSearch={(value) => {
                                        updateInvestigation(investigation.id, 'parameter', value);
                                        if (value.length >= 2) {
                                          searchInvestigationTemplates(value);
                                        }
                                      }}
                                      onSelect={(_value, option) => {
                                        handleInvestigationSelect(investigation.id, option);
                                      }}
                                      onChange={(value) => {
                                        updateInvestigation(investigation.id, 'parameter', value);
                                      }}
                                      onKeyPress={(e) => {
                                        if (e.key === 'Enter') {
                                          handleInvestigationEnterKey(investigation.id);
                                        }
                                      }}
                                      placeholder="Parameter"
                                      size="large"
                                      className="w-100"
                                      style={isIncomplete && !investigation.parameter?.trim() ? errorStyle : {}}
                                    />
                                  </div>
                                  <div className="col-md-2">
                                    <Input
                                      value={investigation.result}
                                      onChange={(e) => updateInvestigation(investigation.id, 'result', e.target.value)}
                                      onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                          handleInvestigationEnterKey(investigation.id);
                                        }
                                      }}
                                      placeholder="Result"
                                      size="large"
                                      style={isIncomplete && !investigation.result?.trim() ? errorStyle : {}}
                                    />
                                  </div>
                                  <div className="col-md-2">
                                    <Input
                                      value={investigation.unit}
                                      onChange={(e) => updateInvestigation(investigation.id, 'unit', e.target.value)}
                                      onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                          handleInvestigationEnterKey(investigation.id);
                                        }
                                      }}
                                      placeholder="Unit"
                                      size="large"
                                      style={isIncomplete && !investigation.unit?.trim() ? errorStyle : {}}
                                    />
                                  </div>
                                  <div className="col-md-3">
                                    <Input
                                      value={investigation.ref_range}
                                      onChange={(e) => updateInvestigation(investigation.id, 'ref_range', e.target.value)}
                                      onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                          handleInvestigationEnterKey(investigation.id);
                                        }
                                      }}
                                      placeholder="Reference Range"
                                      size="large"
                                      style={isIncomplete && !investigation.ref_range?.trim() ? errorStyle : {}}
                                    />
                                  </div>
                                  <div className="col-md-2">
                                    {investigations.length > 1 && (
                                      <Button
                                        type="text"
                                        danger
                                        icon={<i className="fas fa-times"></i>}
                                        onClick={() => removeInvestigation(investigation.id)}
                                        size="large"
                                      />
                                    )}
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })}

                        {investigations.some(inv => isInvestigationIncomplete(inv)) && (
                          <div className="mt-2 mb-3">
                            <div className="alert alert-warning d-flex align-items-center" style={{
                              backgroundColor: '#fff3cd',
                              borderColor: '#ffeaa7',
                              color: '#856404',
                              fontSize: '14px',
                              padding: '8px 12px'
                            }}>
                              <i className="fas fa-exclamation-triangle me-2" style={{ color: '#f39c12' }}></i>
                              <span>Please complete all fields for each investigation row (Parameter, Result, Unit, Reference Range)</span>
                            </div>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                  </div>
                )}

                {getEmrSetting('next_follow_up', 'show') && (
                  <div id="follow-up" ref={followUpRef} className="section-container section-container-compact section-container-with-title">
                    <h4 className="section-title section-title-sub">Follow Up</h4>
                    <div ref={followUpDateRef} id="followup-date" className={`mb-4 clinic-notes-accordion w-100 ${openSubSections.has("follow-up-date") ? "is-open" : ""}`}>
                     <div className="clinic-notes-accordion-header d-flex justify-content-between align-items-center"
    onClick={() => toggleSubSection('follow-up-date')}
    style={{ cursor: 'pointer' }}
  >
    <SectionHeader
      title={"Next follow up"}
      icon={<i className="fas fa-calendar-check"></i>}
      iconBgColor={"#2563EB"}
      iconColor={"#fff"}
    />
    {renderAccordionToggle("follow-up-date", "Close follow up section")}
  </div>
  {!openSubSections.has('follow-up-date') ?
  ((selectedFollowUp !== null && selectedFollowUp !== undefined) || Boolean((followupNote || "").trim())) ?
  <div onClick={() => toggleSubSection('follow-up-date')} style={{ cursor: "pointer" }}>
    {(selectedFollowUp !== null && selectedFollowUp !== undefined) && (
      <p>Follow Up After: {selectedFollowUp === -1
        ? (selectedDate && dayjs(selectedDate).isValid() ? formatFollowUpDate(selectedDate) : "Select Date")
        : getFollowUpDisplayText(selectedFollowUp, selectedDate)
      }</p>
    )}

    {Boolean((followupNote || "").trim()) && (
      <p>Follow Up Note: {followupNote}</p>
    )}
  </div>
  : null
    :
    <>
      <p className="mb-2 mt-2 th-12"> 
        <InfoCircleOutlined /> Select one from the below options
      </p>
      
      {/* <div className="mb-2">
        <Button 
          size="small" 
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
  onClick={(e) => {
    //USING EVENT DELEGATION
    if (e?.target?.attributes["1"]?.value) {
      handleSelectFollowUp(
        e?.target?.attributes["1"]?.value
      );
    }
  }}
  className="date-filters d-flex flex-wrap align-items-between "
>
  {followupOptions?.map(({ label, value }) => {
    // Check if this option would fall on a Sunday or closed day
    let isDisabledOption = false;
    let disabledReason = "";
    
    if (value !== -1) {
      const futureDate = dayjs().add(value, 'day');
      const dayName = futureDate.format('dddd');
      
      // Check if it's Sunday
      if (futureDate.day() === 0) { // 0 is Sunday in dayjs
        isDisabledOption = true;
        disabledReason = "Clinic is closed on Sundays";
      } else {
        // Check if clinic is closed on this day
        const dayTiming = clinicTimings.find(timing => timing.day === dayName);
        if (dayTiming && dayTiming.is_open === false) {
          isDisabledOption = true;
          disabledReason = `Clinic is closed on ${dayName}s`;
        }
      }
    }

    const _DataSourceIndicator = () => {
  if (!dataSource) return null;
  
  const getDataSourceInfo = () => {
    switch (dataSource) {
      case 'draft':
        return {
          text: 'Editing Draft',
          color: 'orange',
          icon: 'edit'
        };
      case 'last-case':
        return {
          text: 'Last Case Data',
          color: 'blue',
          icon: 'history'
        };
      default:
        return null;
    }
  };
  
  const info = getDataSourceInfo();
  if (!info) return null;
  
  return (
    <div className="data-source-indicator" style={{
      position: 'fixed',
      top: '70px',
      right: '20px',
      zIndex: 1000
    }}>
      <Tag 
        color={info.color} 
        icon={<i className={`fas fa-${info.icon}`} />}
        style={{ fontSize: '14px', padding: '6px 12px' }}
      >
        {info.text}
      </Tag>
    </div>
  );
};
    
    return (
      <div
        className={
          selectedFollowUp === value
            ? "date-filters__button-selected"
            : "date-filters__button bg-white"
        }
        key={value}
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
            fontSize: '16px',
            textDecoration: isDisabledOption ? 'line-through' : 'none'
          }}
          value={value}
        >
          {value === -1
            ? selectedDate
              ? formatFollowUpDate(selectedDate)
              : label
            : getFollowUpDisplayText(value, selectedDate)}{" "}
          {value === -1 && (
            <i className="mx-2 fas fa-calendar-week"></i>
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
</div>
      <div className="mt-2">
        <TextArea
          onChange={(e) => {
            setFollowupNote(e.target.value);
          }}
          value={followupNote}
          placeholder="Follow Up Note"
          rows={3}
          size="large"
        />
      </div>
    </>
  }
</div>

                    {getEmrSetting('advice', 'show') && (
                      <div ref={adviceRef} id="advice" className={`mb-4 clinic-notes-accordion findings-accordion ${openSubSections.has("advice") ? "is-open" : ""}`}>
                        <div
                          className="clinic-notes-accordion-header d-flex justify-content-between align-items-center mb-1"
                          style={{ cursor: 'pointer' }}
                          onClick={() => toggleSubSection('advice')}
                        >
                          {!openSubSections.has("advice") ? (
                            <SectionHeader
                              title={"Advice"}
                              icon={<i className="fas fa-comment-medical" />}
                              iconBgColor={"#15803D"}
                              iconColor={"#fff"}
                            />
                          ) : (
                            <div className="findings-open-heading d-flex align-items-center">
                              <span className="findings-open-heading-accent" style={{ backgroundColor: "#15803D" }} aria-hidden />
                              <h5 className="findings-open-heading-title">Advice</h5>
                            </div>
                          )}
                          <div
                            className="clinic-notes-accordion-header-right findings-open-top-actions ms-auto d-flex align-items-center"
                            onClick={(e) => e.stopPropagation()}
                          >
                            {openSubSections.has("advice") ? (
                              <>
                                <Button
                                  className="findings-open-action-btn"
                                  icon={<FileTextOutlined />}
                                  onClick={() => {
                                    setHistoryModal(true);
                                    fetchPrescriptionHistory({
                                      patient: patient?.id,
                                      doctor: dataValue?.dataState?.selectedDoctor,
                                    });
                                  }}
                                >
                                  Past Advice
                                </Button>
                                <Button
                                  className="findings-open-action-btn"
                                  icon={<PlusOutlined />}
                                  onClick={() => {
                                    message.info("Advice groups will be available soon");
                                  }}
                                >
                                  Create Group
                                </Button>
                                <Button
                                  className="findings-open-close-btn"
                                  shape="circle"
                                  icon={<CloseOutlined />}
                                  onClick={(e) => closeSubSection(e, 'advice')}
                                  aria-label="Close advice section"
                                />
                              </>
                            ) : (
                              renderAccordionToggle("advice", "Close advice section")
                            )}
                          </div>
                        </div>

                        {!openSubSections.has('advice') ? (
                          <>
                            <div className="d-flex gap-3 flex-wrap my-2 rounded">
                              {advice?.map((each, index) => (
                                <Tag
                                  key={index + each}
                                  className="th-pointer my-1 findings-open-chip-tag is-selected"
                                  style={{ cursor: "pointer", fontSize: "14px", display: "inline-flex", alignItems: "center" }}
                                  closable
                                  onClose={(e) => {
                                    e.preventDefault();
                                    let arr = [...advice];
                                    arr.splice(index, 1);
                                    setAdvice(arr);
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
                            <div className="findings-open-search-row">
                              <AutoComplete
                                className="findings-open-search"
                                value={adviceSearchField}
                                options={adviceSearchOptions}
                                style={{ width: '100%' }}
                                onSelect={(value, _option) => {
                                  if (!advice.some(item => item.toLowerCase() === value.toLowerCase())) {
                                    setAdvice([...advice, value]);
                                    setAdviceSearchField("");
                                    setAdviceSearchOptions([]);
                                    message.success('Advice added!');
                                  } else {
                                    message.info('This advice is already added');
                                  }
                                }}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter' && adviceSearchField?.trim()) {
                                    e.preventDefault();
                                    saveAdvice();
                                  }
                                }}
                                placeholder={
                                  <div>
                                    <SearchOutlined /> Search or type new advice...
                                  </div>
                                }
                                onChange={handleAdviceSearchChange}
                                size="large"
                                notFoundContent={adviceSearchLoading ? "Searching..." : "No advice found"}
                              />

                              <Button
                                className="findings-open-select-groups-btn"
                                onClick={() => {
                                  message.info("Advice groups will be available soon");
                                }}
                              >
                                <span>Select Groups</span>
                                <DownOutlined className="findings-open-select-caret" />
                              </Button>
                            </div>

                            <div className="findings-open-chip-grid">
                              {advice?.map((each, index) => (
                                <Tag
                                  key={index + each}
                                  className="mt-1 th-pointer findings-open-chip-tag is-selected"
                                  style={{ cursor: "pointer", display: "inline-flex", alignItems: "center" }}
                                  color={""}
                                  closable
                                  onClose={(e) => {
                                    e.preventDefault();
                                    let arr = [...advice];
                                    arr.splice(index, 1);
                                    setAdvice(arr);
                                  }}
                                >
                                  {each}
                                </Tag>
                              ))}

                              {adviceSuggestionsEnabled && recentAdvice.length > 0 && (
                                <>
                                  <div style={{ width: "100%", marginTop: "10px", fontSize: "12px", color: "#64748b" }}>
                                    Recently used:
                                  </div>
                                  {recentAdvice
                                    .filter(item => item.advice && !advice.some(a => a.toLowerCase() === item.advice.toLowerCase()))
                                    .slice(0, 10)
                                    .map((item, index) => (
                                      <Tag
                                        key={item.id || index}
                                        className="mt-1 th-pointer findings-open-chip-tag"
                                        style={{ cursor: "pointer", display: "inline-flex", alignItems: "center" }}
                                        color={""}
                                        onClick={() => {
                                          if (!advice.some(a => a.toLowerCase() === item.advice.toLowerCase())) {
                                            setAdvice([...advice, item.advice]);
                                            message.success('Advice added!');
                                          } else {
                                            message.info('Advice already added');
                                          }
                                        }}
                                      >
                                        {item.advice}
                                      </Tag>
                                    ))}
                                </>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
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
                                    setHistoryModal(true);
                                    fetchPrescriptionHistory({
                                      patient: patient?.id,
                                      doctor: dataValue?.dataState?.selectedDoctor,
                                    });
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
                                  icon={<CloseOutlined />}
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
                            <div className="findings-open-search-row">
                              <AutoComplete
                                className="findings-open-search"
                                value={instructionSearchField}
                                options={instructionSearchOptions}
                                style={{ width: '100%' }}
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
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter' && instructionSearchField?.trim()) {
                                    e.preventDefault();
                                    saveInstruction();
                                  }
                                }}
                                placeholder={
                                  <div>
                                    <SearchOutlined /> Search or type new instruction...
                                  </div>
                                }
                                onChange={handleInstructionSearchChange}
                                size="large"
                                notFoundContent={instructionSearchLoading ? "Searching..." : "No instructions found"}
                              />

                              <Button
                                className="findings-open-select-groups-btn"
                                onClick={() => {
                                  message.info("Instruction groups will be available soon");
                                }}
                              >
                                <span>Select Groups</span>
                                <DownOutlined className="findings-open-select-caret" />
                              </Button>
                            </div>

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
    <div ref={diagnosticTestsRef} id="diagnostic-tests" className={`mb-4 clinic-notes-accordion findings-accordion w-100 ${openSubSections.has("diagnostic-tests") ? "is-open" : ""}`}>
      <div
        className="clinic-notes-accordion-header d-flex justify-content-between align-items-center mb-1"
        style={{ cursor: 'pointer' }}
        onClick={() => toggleSubSection('diagnostic-tests')}
      >
        {!openSubSections.has("diagnostic-tests") ? (
          <SectionHeader
            title={"Diagnostics"}
            icon={<i className="fas fa-vial"></i>}
            iconBgColor={"#0369A1"}
            iconColor={"#fff"}
          />
        ) : (
          <div className="findings-open-heading d-flex align-items-center">
            <span className="findings-open-heading-accent" style={{ backgroundColor: "#0369A1" }} aria-hidden />
            <h5 className="findings-open-heading-title">Diagnostics</h5>
          </div>
        )}
        <div
          className="clinic-notes-accordion-header-right findings-open-top-actions ms-auto d-flex align-items-center"
          onClick={(e) => e.stopPropagation()}
        >
          {openSubSections.has("diagnostic-tests") ? (
            <>
              <Button
                className="findings-open-action-btn"
                icon={<FileTextOutlined />}
                onClick={() => {
                  setHistoryModal(true);
                  fetchPrescriptionHistory({
                    patient: patient?.id,
                    doctor: dataValue?.dataState?.selectedDoctor,
                  });
                }}
              >
                Past Diagnostics
              </Button>
              <Button
                className="findings-open-action-btn"
                icon={<PlusOutlined />}
                onClick={() => {
                  message.info("Diagnostic groups will be available soon");
                }}
              >
                Create Group
              </Button>
              <Button
                className="findings-open-close-btn"
                shape="circle"
                icon={<CloseOutlined />}
                onClick={(e) => closeSubSection(e, 'diagnostic-tests')}
                aria-label="Close diagnostics section"
              />
            </>
          ) : (
            renderAccordionToggle("diagnostic-tests", "Close diagnostics section")
          )}
        </div>
      </div>

      {!openSubSections.has('diagnostic-tests') ? (
        <>
          {labTest && labTest.length > 0 && labTest.some(test => test?.name?.trim()) ? (
            <div className="mt-2 d-flex gap-3 flex-wrap">
              {labTest
                .filter(test => test?.name?.trim())
                .map((test, index) => (
                  <Tag
                    key={test?.id || index}
                    color={getRandomColor(index)}
                    className="th-pointer my-1"
                    style={{ cursor: "pointer", fontSize: "16px" }}
                    closable
                    onClose={(e) => {
                      e.preventDefault();
                      handleRemoveLabTest(test?.id);
                    }}
                    onClick={() => toggleSubSection('diagnostic-tests')}
                  >
                    {test?.name}
                  </Tag>
                ))}
            </div>
          ) : null}
        </>
      ) : (
        <>
          <div className="d-flex align-items-center gap-2 mb-2">
            <AutoComplete
              className="flex-grow-1"
              value={diagnosticSearchField}
              options={diagnosticSearchOptions}
              style={{ width: '100%' }}
              onSelect={(value, option) => {
                // Enhanced duplicate check
                const isDuplicate = labTest.some(
                  test => test?.id === option.data?.id || 
                  test?.name?.toLowerCase() === value?.toLowerCase()
                );
                
                if (isDuplicate) {
                  message.info('This diagnostic test is already added');
                  setDiagnosticSearchField("");
                  return;
                }
                
                // Add to labTest state
                setLabTest(prev => [...prev, option.data]);
                setDiagnosticSearchField("");
                setDiagnosticSearchOptions([]);
                message.success('Diagnostic test added successfully!');
              }}
              placeholder="Search diagnostic tests..."
              onChange={handleDiagnosticSearchChange}
              onKeyPress={(e) => {
                if (e.key === 'Enter' && diagnosticSearchField?.trim()) {
                  // If no search results and user presses Enter, save as new diagnostic
                  if (diagnosticSearchOptions.length === 0) {
                    handleSaveNewDiagnostic();
                  }
                }
              }}
              size="large"
              notFoundContent={diagnosticSearchLoading ? "Searching..." : "No diagnostics found"}
            />
            
            <Button
            type="primary"
            size="large"
            onClick={handleSaveNewDiagnostic}
            loading={savingDiagnostic}
            disabled={!diagnosticSearchField?.trim()}
            className="th-12 px-3 py-2 th-br-4 th-pointer flex items-center justify-center"
          >
            <EnterOutlined className="text-white" />
          </Button>

          </div>
          
          <div className="th-12 text-muted mb-2">
            Search and select from existing diagnostics or type a new one to add.
          </div>

          {labTest.length > 0 && (
            <div className="mt-3">
              <p className="th-12 text-muted mb-1">Selected diagnostics:</p>
              <div className="d-flex flex-wrap gap-2">
                {labTest.map((test, index) => (
                  <Tag
                    key={test.id}
                    color={getRandomColor(index)}
                    className="th-pointer my-1"
                    style={{ cursor: "pointer", fontSize: "16px" }}
                    closable
                    onClose={(e) => {
                      e.preventDefault();
                      handleRemoveLabTest(test.id);
                    }}
                    onClick={() => {
                      // Optional: Add click behavior if needed
                    }}
                  >
                    {test.name}
                  </Tag>
                ))}
              </div>
            </div>
          )}

          {mostUsedLabTests.length > 0 && (
            <div className="mt-3">
              <p className="th-12 text-muted mb-1">Frequently used diagnostics:</p>
              <div className="d-flex flex-wrap gap-2">
                {mostUsedLabTests
                  .filter(item => item.data && !labTest.some(test => test.id === item.data.id))
                  .map((item, index) => (
                    <Tag
                      key={item.data.id}
                      color={getRandomColor(index)}
                      style={{ cursor: "pointer", fontSize: "14px" }}
                      onClick={() => {
                        const isDuplicate = labTest.some(
                          test => test.id === item.data.id || 
                          test.name?.toLowerCase() === item.data.name?.toLowerCase()
                        );
                        
                        if (!isDuplicate) {
                          setLabTest(prev => [...prev, item.data]);
                          message.success('Diagnostic added!');
                        } else {
                          message.info('Diagnostic already added');
                        }
                      }}
                    >
                      {item.data.name}
                    </Tag>
                  ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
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

      {/* â”€â”€ Past Medicines Records Modal â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <Modal
        open={pastMedsModal}
        onCancel={() => setPastMedsModal(false)}
        title={null}
        footer={null}
        width={720}
        closable={false}
        className="past-meds-modal"
      >
        {/* Header */}
        <div className="past-meds-modal__header">
          <div className="past-meds-modal__title-row">
            <span className="past-meds-modal__accent" />
            <h3 className="past-meds-modal__title">Past Medicines Records</h3>
          </div>
          <div className="past-meds-modal__header-actions">
            <Button
              shape="circle"
              className="past-meds-modal__calendar-btn"
              icon={<span style={{ fontSize: 18 }}>ðŸ“…</span>}
            />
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

        {/* Body */}
        <div className="past-meds-modal__body">
          {pastMedsLoading ? (
            <div className="past-meds-modal__loading">
              <Spin size="large" />
            </div>
          ) : pastMedsHistory.length === 0 ? (
            <Empty description="No past medicine records found" />
          ) : (
            pastMedsHistory.map((record, rIdx) => (
              <div key={rIdx} className="past-meds-modal__record">
                {/* Date row */}
                <div className="past-meds-modal__date-row">
                  <span className="past-meds-modal__date">
                    Date : {record.date}
                  </span>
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
                    Copy
                  </Button>
                </div>

                {/* Medicine Table */}
                <div className="past-meds-modal__table-wrap">
                  <table className="past-meds-modal__table">
                    <thead>
                      <tr>
                        <th>Type</th>
                        <th>Drug &amp; Composition</th>
                        <th>Dosage Frequency</th>
                        <th>Instruction</th>
                        <th>Duration</th>
                        <th>Type</th>
                      </tr>
                    </thead>
                    <tbody>
                      {record.medicines.map((med, mIdx) => (
                        <tr key={mIdx}>
                          <td>{med.type || 'â€”'}</td>
                          <td className="past-meds-modal__drug-name">
                            {med.drug_name || med.product_name || 'â€”'}
                          </td>
                          <td>{med.frequency || 'â€”'}</td>
                          <td>{med.Intake || med.instruction || 'â€”'}</td>
                          <td>{med.durationNumber || med.duration_number || 'â€”'}</td>
                          <td>{med.duration || 'â€”'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))
          )}
        </div>
      </Modal>
      {/* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}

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
                // When a medicine is selected, populate all form fields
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
              notFoundContent={medicineSearchLoading ? <Spin size="small" /> : "No medicines found"}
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
              notFoundContent={compositionSearchLoading ? <Spin size="small" /> : "No compositions found"}
            />
          </Form.Item>

          <Form.Item
            label="Shedule"
            name="shedule"
            rules={[{ message: "Please enter Shedule!" }]}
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
        width={481}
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
              <span>Unite</span>
              <span>Mode</span>
            </div>

            <div className="vital-config-modal__table-body">
              {(vitalSettingsDraftRows.length ? vitalSettingsDraftRows : vitalSettingRows).map((row) => (
                <div key={row.id} className="vital-config-modal__row">
                  <div className="vital-config-modal__param-cell">
                    <HolderOutlined className="vital-config-modal__drag" />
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
                        size="small"
                        value={row.unit}
                        className="vital-config-modal__select"
                        onChange={(value) => updateVitalDraftRow(row.id, { unit: value })}
                        options={row.unitOptions.map((option) => ({ value: option, label: option }))}
                        getPopupContainer={(node) => node.parentElement}
                      />
                    ) : (
                      <span>{row.unit}</span>
                    )}
                  </div>

                  <div className="vital-config-modal__mode-cell">
                    {row.modeOptions?.length > 1 ? (
                      <Select
                        size="small"
                        value={row.mode}
                        className="vital-config-modal__select"
                        onChange={(value) => updateVitalDraftRow(row.id, { mode: value })}
                        options={row.modeOptions.map((option) => ({ value: option, label: option }))}
                        getPopupContainer={(node) => node.parentElement}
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
              {[
                { id: "bmi", label: "BMI", visible: true },
                { id: "bsa", label: "BSA", visible: true },
                { id: "edo", label: "EDO", visible: true },
                { id: "waist_hip", label: "Waist-hip-ratio", visible: true },
                { id: "quicki", label: "Quicki", visible: true },
                { id: "child", label: "Child", visible: true },
                { id: "meld", label: "Meld", visible: true },
                { id: "egfr", label: "eGFR (CKD-EPI 2021)", visible: true },
              ].map((calc) => (
                <div key={calc.id} className="vital-config-modal__row vital-config-modal__row--calc">
                  <div className="vital-config-modal__param-cell">
                    <HolderOutlined className="vital-config-modal__drag" />
                    <span>{calc.label}</span>
                  </div>
                  <div className="vital-config-modal__switch-cell">
                    <Switch defaultChecked={calc.visible} />
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        <div className="vital-config-modal__footer">
          <Button className="vital-config-modal__add-btn" onClick={addNewVitalSettingRow}>
            <PlusOutlined /> Add new vital
          </Button>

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
                    // size="large"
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
              <div className="d-flex justify-content-between align-items-center">
                <div>Select Follow Up Date</div>
                <CloseOutlined 
                  onClick={() => setFollowUpDateModal(false)}
                  style={{ cursor: 'pointer' }}
                />
              </div>
            }
            closable={false}
            footer={null}
          >
          
<DatePicker
  style={{ width: '100%' }}
  size="large"
  value={selectedDate && dayjs(selectedDate).isValid() ? dayjs(selectedDate) : dayjs()}
  onChange={(date) => {
    if (!date || !date.isValid()) return;
    
    const selectedDay = dayjs(date);
    const dayName = selectedDay.format('dddd');
    const isSunday = selectedDay.day() === 0;
    
    console.log(`Selected date: ${selectedDay.format('YYYY-MM-DD')}, Day: ${dayName}, isSunday: ${isSunday}`);
    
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
    
    console.log(`Date: ${currentDate.format('YYYY-MM-DD')}, Past: ${isPastDate}, Sunday: ${isSunday}, Closed: ${isClinicClosed}`);
    
    return isPastDate || isSunday || isClinicClosed;
  }}
  allowClear={false}
  format="DD MMM YYYY - dddd"
  renderExtraFooter={() => (
    <div style={{ padding: '10px', fontSize: '12px', color: '#666' }}>
      <div>Ã¢â‚¬Â¢ Sundays are automatically disabled</div>
      <div>Ã¢â‚¬Â¢ Clinic closed days are disabled</div>
      <div>Ã¢â‚¬Â¢ Past dates are disabled</div>
    </div>
  )}
/>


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
          appointment={JSON.parse(sessionStorage.getItem("appointmentDetails")) || location?.state?.appointmentDetails}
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
      {showMedicineGroup && (
        <MedicineTemplateDrawer
          open={showMedicineGroup}
          onClose={() => setShowMedicineGroup(false)}
          handleSelectTemplate={handleSelectMedicineTemplate}
          selectedMedicineGroups={selectedMedicineGroup}
        />
      )}
    </div>
  );
}

export default PrescriptionModel;

