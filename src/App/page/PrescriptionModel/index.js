// import {
//   CalendarOutlined,
//   CaretRightOutlined,
//   CloseCircleFilled,
//   CloseOutlined,
//   DeleteOutlined,
//   DollarCircleOutlined,
//   EditOutlined,
//   EnterOutlined,
//   FilePdfOutlined,
//   HistoryOutlined,
//   InfoCircleOutlined,
//   LeftOutlined,
//   LogoutOutlined,
//   PlusOutlined,
//   RightOutlined,
//   SearchOutlined,
//   SendOutlined,
//   YoutubeFilled,
//   PhoneOutlined,
//   MailOutlined,
//   ArrowRightOutlined,
//   RightCircleFilled,
//   DownOutlined,
//   SettingOutlined
// } from "@ant-design/icons";
// import {
//   Input,
//   Button,
//   Select,
//   Tag,
//   Divider,
//   AutoComplete,
//   Upload,
//   message,
//   InputNumber,
//   Form,
//   Modal,
//   Table,
//   Space,
//   Image,
//   Collapse,
//   Empty,
//   Drawer,
//   Tooltip,
//   Spin,
//   Card,
//   Calendar,
//   Popconfirm,
//   Steps,
//   Col,
//   Switch,
// } from "antd";  ``

// import { UploadOutlined, UserOutlined } from "@ant-design/icons";
// import axios from "axios";
// import React, { useEffect, useState, useRef, useCallback } from "react";
// import dayjs from "dayjs";
// import { now, add, format } from "../../utils/timeProvider";
// import { Avatar } from "antd";
// import { useData } from "../../../context/data-context";
// import PrescriptionPreview from "./PrescriptionPreview/index";

// import PdfImg from "../../assest/images/pdf.png";
// import { useLocation, useNavigate } from "react-router-dom";
// import moment from "moment";
// import { validateSection as validateSectionModule, validateAllSections, validateStep as validateStepModule } from "./validateSection";
// import TextArea from "antd/es/input/TextArea";
// import MedicineMetrics from "./MedicineMetrics";
// import MyDesktop from "../../component/UtilComponents/MyDesktop";
// import getRandomColor from "../../component/UtilComponents/getRandomColor";
// import _ from "lodash";
// import AnatomyDrawer from "../../component/AnatomyDrawer";
// import "./index.css";
// import "../Dashboard/index.css";
// import PrescriptionViewStep from "./PrescriptionViewStep";
// import TemplateDrawer from "../../component/TemplateDrawer";
// import printPrescription from "../../utils/printPrescription";
// import getPrescriptionBody from "./getPrescriptionBody";
// import LimitExceedModal from "./LimitExceedModal";
// import PaymentModal from "../../component/PaymentModal";
// import PostPrescriptionGenerationModal from "./PostPrescriptionGenerationModal";
// import { getAllTranslated } from "../../utils/getTranslations";
// import SymptomSeverityModal from "./SymptomSeverityModal/index";
// import { followupOptions, mapPatientPrefix } from "../../utils/constants";
// import calculateAge from "../../utils/calculateAge";
// import SectionHeader from "./components/SectionHeader";
// import PrescriptionStep from "./components/PrescriptionStep";
// import MedicineTemplateDrawer from "../../component/MedicineTemplateDrawer";
// import { DragDropContext, Droppable, Draggable } from "react-beautiful-dnd";
// import MedicineTableHeader from "./components/MedicineTableHeader";
// import { getPrescriptionDraft, createPrescriptionDraft, updatePrescriptionDraft } from "../../services/prescriptionDraft";

// function PrescriptionModel() {
//   const [form] = Form.useForm();
//   const [addNewDrugForm] = Form.useForm();
//   const [medicineTemplateForm] = Form.useForm();
//   const [vitalsForm] = Form.useForm();
//   // Ref to avoid TDZ when building payload before state is declared
//   const investigationsStateRef = useRef([]);

//   const [selectedSymptoms, setSelectedSymptoms] = useState([]);
//   const navigate = useNavigate();
//   const location = useLocation();
//   const dataValue = useData();
//   const [refreshMedicineCounter, setRefreshMedicineCounter] = useState(1);
//   const {
//     selectedBranchDetails,
//     selectedDoctorDetails,
//     selectedDoctor,
//     settings,
//   } = dataValue?.dataState;
//   const [paymentModal, setPaymentModal] = useState(false);
//   const [noData, setNoData] = useState(false);
//   const [patient, setPatient] = useState(null);
//   const [activeSection, setActiveSection] = useState('clinic-notes'); // Track active section for nav highlighting
//   const [activeSubSection, setActiveSubSection] = useState('complaints');
//   const [patientModal, setPatientModal] = useState(false);
//   const [search, setSearch] = useState();
//   const [patientList, setPatientList] = useState([]);
//   const [patientLoading, setPatientLoading] = useState();
//   const [submitLoading, setSubmitLoading] = useState(false);
//   const [previewModal, setPreviewModal] = useState(false);
//   const [showDetails, setShowDetails] = useState(false);
//   const [historyModal, setHistoryModal] = useState(false);
//   const [history, setHistory] = useState([]);
//   const [templateDrawer, setTemplateDrawer] = useState(false);
//   const [referredDoctor, setReferredDoctor] = useState();
//   const [medicinalNote, setMedicinalNote] = useState({
//     note: "",
//     show: false,
//   });
//   const [showMedicineGroup, setShowMedicineGroup] = useState(false);
//   const [selectedMedicineGroup, setSelectedMedicineGroup] = useState([]);
//   const [emrSettings, setEmrSettings] = useState({});
//   const [emrSettingsLoading, setEmrSettingsLoading] = useState(true);
//   const [emrSettingsError, setEmrSettingsError] = useState(false);

//   const [adviceSuggestionsEnabled, setAdviceSuggestionsEnabled] = useState(true);

//   // Ref for scroll container
//   const scrollContainerRef = useRef(null);

//   // Section refs
//   const clinicNotesRef = useRef(null);
//   const medicinesRef = useRef(null);
//   const followUpRef = useRef(null);
//   const diagnosticRef = useRef(null);
//   const investigationsRef = useRef(null);
//   const observationsRef = useRef(null); // New observations section ref

//   // Subsection refs for Clinic Notes
//   const complaintsRef = useRef(null);
//   const summaryRef = useRef(null);
//   const diagnosisRef = useRef(null);
//   const findingsRef = useRef(null); // Renamed from observationRef

//   // Subsection refs for Medicines
//   const medicineListRef = useRef(null);
//   const medicineNotesRef = useRef(null);
//   const medicineSearchRef = useRef(null);

//   // Subsection refs for Follow Up
//   const followUpDateRef = useRef(null);
//   const adviceRef = useRef(null);
//   const instructionsRef = useRef(null);

//   // Subsection refs for Diagnostic
//   const diagnosticTestsRef = useRef(null);

//   // Findings search state
//   const [findingsSearchField, setFindingsSearchField] = useState("");
//   const [findingsSearchOptions, setFindingsSearchOptions] = useState([]);
//   const [findingsSearchLoading, setFindingsSearchLoading] = useState(false);

//   // Observations state
//   const [observationField, setObservationField] = useState("");
//   const [observations, setObservations] = useState([]);
//   const [observationFile, setObservationFile] = useState([]);
//   const [observationTagList, setObservationTagList] = useState([]);

//   const validateSymptomInput = (input) => {
//     // Allow alphanumeric, spaces, commas, periods, and basic punctuation
//     const validRegex = /^[a-zA-Z0-9\s.,!?()-]*$/;
//     return validRegex.test(input);
//   };

//   // Helper function to safely check EMR settings
//   const getEmrSetting = (section, property = 'show', defaultValue = true) => {
//     if (emrSettingsLoading) return defaultValue;
//     return emrSettings?.[section]?.[property] ?? defaultValue;
//   };

//   // Function to scroll to section
//   const scrollToSection = (sectionId, subsectionId = null) => {
//     setActiveSection(subsectionId || sectionId);

//     // Map section IDs to their corresponding refs
//     const sectionRef = {
//       'clinic-notes': clinicNotesRef,
//       'medicines': medicinesRef,
//       'investigations': investigationsRef,
//       'follow-up': followUpRef,
//       'diagnostic': diagnosticRef,
//       'observations': observationsRef, // Add new section ref
//       // Subsections under Clinic Notes
//       'complaints': complaintsRef,
//       'summary': summaryRef,
//       'diagnosis': diagnosisRef,
//       'findings': findingsRef, // Updated from observationRef
//       // Subsections under Medicines
//       'medicine-list': medicineListRef,
//       'medicine-notes': medicineNotesRef,
//       // Subsections under Follow Up
//       'followup-date': followUpDateRef,
//       'advice': adviceRef,
//       'instructions': instructionsRef,
//       // Subsections under Diagnostic
//       'diagnostic-tests': diagnosticTestsRef
//     }[subsectionId || sectionId];

//     if (sectionRef && sectionRef.current) {
//       sectionRef.current.scrollIntoView({ behavior: 'smooth' });
//     }
//   };

//   const fetchEMRSettings = async () => {
//     setEmrSettingsLoading(true);
//     setEmrSettingsError(false);
//     try {
//       const response = await axios.get(`https://apidemo.welldonehealth.in/apiV1/emr-settings/${selectedDoctor}/`);
//       setEmrSettings(response.data);
//       return response.data;
//     } catch (error) {
//       console.error("Error fetching EMR settings:", error);
//       setEmrSettingsError(true);

//       // Don't show error message for 404 (settings not found) as it's expected for new doctors
//       if (error?.response?.status !== 404) {
//         message.error("Failed to fetch EMR settings");
//       }

//       // Set default EMR settings if fetch fails
//       const defaultSettings = {
//         symptoms: { show: true, mode: 'physician' },
//         observations: { show: true },
//         diagnosis: { show: true },
//         summary: { show: true },
//         medicines: { show: true },
//         advice: { show: true },
//         diagnostics: { show: true },
//         instructions: { show: true },
//         next_follow_up: { show: true }
//       };
//       setEmrSettings(defaultSettings);
//       return defaultSettings;
//     } finally {
//       setEmrSettingsLoading(false);
//     }
//   }

//   // Fetch EMR settings on component mount
//   useEffect(() => {
//     if (selectedDoctor) {
//       fetchEMRSettings()
//         .then(settings => {
//           console.log("EMR settings loaded:", settings);
//         })
//         .catch(error => {
//           console.error("Failed to load EMR settings:", error);
//         });
//     }
//   }, [selectedDoctor]);

//   // Intersection Observer to update active section based on scroll position
//   useEffect(() => {
//     const observer = new IntersectionObserver(
//       (entries) => {
//         // Find the first visible section - top-most in viewport
//         const visibleEntry = entries.find(entry => entry.isIntersecting);

//         if (visibleEntry) {
//           setActiveSection(visibleEntry.target.id);
//         }
//       },
//       {
//         root: scrollContainerRef.current,
//         rootMargin: '-5px 0px -95% 0px', // Heavily biased toward the top of viewport
//         threshold: 0.01 // Trigger with minimal visibility
//       }
//     );

//     // Observe all section elements
//     const sections = [
//       clinicNotesRef.current,
//       medicinesRef.current,
//       investigationsRef.current,
//       followUpRef.current,
//       diagnosticRef.current,
//       observationsRef.current, // Add new section ref
//       // Subsections under Clinic Notes
//       complaintsRef.current,
//       summaryRef.current,
//       diagnosisRef.current,
//       findingsRef.current, // Updated from observationRef
//       // Subsections under Medicines
//       medicineListRef.current,
//       medicineNotesRef.current,
//       // Subsections under Follow Up
//       followUpDateRef.current,
//       adviceRef.current,
//       instructionsRef.current,
//       // Subsections under Diagnostic
//       diagnosticTestsRef.current
//     ];

//     sections.forEach((section) => {
//       if (section) observer.observe(section);
//     });

//     return () => {
//       sections.forEach((section) => {
//         if (section) observer.unobserve(section);
//       });
//     };
//   }, [patient]); // Add dependencies as needed

//   // Rest of the existing state variables
//   const [vitalSign, setVitalSign] = useState({
//     weight: "",
//     high_bp: "",
//     low_bp: "",
//     temperature: "",
//     pulse: "",
//     respiratory_rate: "",
//     height: "",
//     height_unit: "feet",
//     menstrual: "",
//     glucose_level: "",
//     blood_group: "",
//     referred_by: "",
//     medical_history: "",
//     allergy: "",
//     spo2: "",
//   });
//   const [medicineTemplates, setMedicineTemplates] = useState([]);
//   const [templateSelected, setTemplateSelected] = useState(false);
//   const [medicalHistoryInput, setMedicalHistoryInput] = useState("");
//   const [newSymptom, setNewSymptom] = useState();
//   const [symptomFieldValue, setSymptomFieldValue] = useState("");
//   const [symptomLoading, setSymptomLoading] = useState(false);
//   const [symptomOptions, setSymptomOptions] = useState([]);
//   const [symptoms, setSymptoms] = useState([]);
//   const [symptomsTagList, setSymptomsTagList] = useState([]);
//   const [prefilledDiagnosis, setPrefilledDiagnosis] = useState([]);
//   const [prefilledObservations, setPrefilledObservations] = useState([]);

//   const [symptomFile, setSymptomsFile] = useState([]);

//   const [summaryField, setSummaryField] = useState("");
//   const [summaries, setSummaries] = useState([]);
//   const [summaryTagList, setSummaryTagList] = useState([]);
//   const [summaryFile, setSummaryFile] = useState([]);

//   const [findingsField, setFindingsField] = useState(""); // Renamed from observationField
//   const [findings, setFindings] = useState([]); // Renamed from observations
//   const [findingsTagList, setFindingsTagList] = useState([]); // Renamed from observationTagList
//   const [findingsFile, setFindingsFile] = useState([]); // Renamed from observationFile

//   const [newDiagnosis, setNewDiagnosis] = useState();
//   const [diagnosisField, setDiagnosisField] = useState("");
//   const [diagnosisLoading, setDiagnosisLoading] = useState(false);
//   const [diagnosis, setDiagnosis] = useState([]);
//   const [diagnosisOptions, setDiagnosisOptions] = useState([]);
//   const [diagnosisTagList, setDiagnosisTagList] = useState([]);
//   const [diagnosisFile, setDiagnosisFile] = useState([]);
//   const [selectedDiagnosis, setSelectedDiagnosis] = useState([]);

//   const [prescription, setPrescription] = useState([]);
//   const [prescriptionIds, setPrescriptionIds] = useState([]);
//   const [options, setOptions] = useState([]);
//   const [preLoadedPresMedicineList, setPreLoadedPresMedicineList] = useState(
//     []
//   );
//   const [value, setValue] = useState("");
//   const [firstSuggestion, setFirstSuggestion] = useState(null);
//   const [medicineSearching, setMedicineSearching] = useState(false);
//   const [rowCount, setRowCount] = useState(0);

//   const [files, setFiles] = useState([]);

//   const [adviceField, setAdviceField] = useState("");
//   const [advice, setAdvice] = useState([]);
//   const [adviceTagList, setAdviceTagList] = useState([]);
//   const [adviceFile, setAdviceFile] = useState([]);

//   const [instructionField, setInstructionField] = useState("");
//   const [instruction, setInstruction] = useState([]);
//   const [instructionTagList, setInstructionTagList] = useState([]);
//   const [instructionFile, setInstructionFile] = useState([]);

//   const [labTestRowCount, setLabTestRowCount] = useState(0);
//   const [labTestFieldValue, setLabTestFieldValue] = useState("");
//   const [labTestOptions, setLabTestOptions] = useState([]);
//   const [labTest, setLabTest] = useState([]);

//   // Symptom severity modal state (must be declared before buildDraftPayload uses it)
//   const [symptomSeverityData, setSymptomSeverityData] = useState({});
//   const [symptomSeverityModalData, setSymptomSeverityModalData] = useState({
//     open: false,
//     symptom: null,
//     symptomData: {
//       label: "",
//     },
//   });
//   // Toggle to enable/disable symptom severity popup
//   const [enableSymptomPopup, setEnableSymptomPopup] = useState(true);

//   // Follow-up state (must be declared before buildDraftPayload uses them)
//   const [selectedDate, setSelectedDate] = useState(null);
//   const [selectedFollowUp, setSelectedFollowUp] = useState(null);
//   const [days, setDays] = useState(7);
//   const [followupNote, setFollowupNote] = useState("");

//   // ---------------- Draft state & helpers ----------------
//   // Lightweight flags for draft lifecycle
//   const [hasRemoteDraft, setHasRemoteDraft] = useState(false);

//   const doctorId = dataValue?.dataState?.selectedDoctor;
//   const patientId = patient?.id || JSON.parse(sessionStorage.getItem('patientData'))?.id;

//   const todayKey = dayjs().format('YYYY-MM-DD');
//   const draftStorageKey = doctorId && patientId
//     ? `prescription_draft_${doctorId}_${patientId}_${todayKey}`
//     : null;

//   // Build payload matching backend shape
//   const buildDraftPayload = useCallback(() => {
//     try {
//       const medicineIdsFromState = Array.isArray(prescriptionIds) && prescriptionIds.length
//         ? prescriptionIds.filter(Boolean)
//         : (Array.isArray(prescription) ? prescription.map(m => m?.id).filter(Boolean) : []);

//       const selectedFUOption = Array.isArray(followupOptions)
//         ? followupOptions.find(o => String(o?.value) === String(selectedFollowUp))
//         : null;
//       const nextFollowUpStr = (selectedFollowUp === -1 && selectedDate)
//         ? `On ${dayjs(selectedDate).format("DD MMM YYYY")}`
//         : (selectedFUOption?.label
//           ? `After ${selectedFUOption.label}`
//           : (typeof days === 'number' && days > 0 ? `After ${days} days` : ''));

//       const payload = {
//         doctor: doctorId,
//         patient: patientId,
//         // Include appointment context for backend linkage
//         appointment: patient?.appointment_id,
//         appointment_number: patient?.appointment_number,
//         // Medicines
//         medicine: medicineIdsFromState,
//         prescription_ids: medicineIdsFromState, // mirror for frontend
//         // Backend-expectation: medicine_json is an array of lightweight rows
//         medicine_json: (Array.isArray(prescription)
//           ? prescription.map(m => ({
//               name: m?.drug_name || m?.product_name || '',
//               composition_name: m?.composition_name || '',
//               duration: `${m?.durationNumber ?? ''} ${m?.duration ?? ''}`.trim()
//             }))
//           : []),
//         // Compatibility: also send full medicine rows at top level aliases some backends expect
//         medicine_details: (Array.isArray(prescription) ? prescription : []),
//         medicine_data: (Array.isArray(prescription) ? prescription : []),
//         // Symptoms & Diagnosis
//         symptoms: (selectedSymptoms || []).map(e => e?.id).filter(Boolean),
//         // Additional symptom fields for backend compatibility and draft restore
//         symptom_ids: (selectedSymptoms || []).map(e => e?.id).filter(Boolean),
//         symptom_file: (symptomFile || []),
//         // Human-readable with severity (used for preview/printing)
//         symptom_with_severity: (selectedSymptoms || []).map(each => {
//           const id = each?.id;
//           const severityData = id != null ? symptomSeverityData?.[id] : undefined;
//           const name = each?.symptomes || each?.label || each?.name || '';
//           if (!severityData) return name;
//           const sinceStr = severityData?.facing_since
//             ? `Suffering since ${severityData.facing_since} days`
//             : '';
//           const sev = severityData?.severity || '';
//           const note = severityData?.note ? `Note: ${severityData.note}` : '';
//           const parts = [sinceStr, sev, note].filter(Boolean).join(', ');
//           return parts ? `${name} (${parts})` : name;
//         }),
//         // Backend contract: send compact severity array too
//         symptoms_json: (selectedSymptoms || [])
//           .map(each => {
//             const id = each?.id;
//             if (!id) return null;
//             const sev = symptomSeverityData?.[id] || {};
//             return {
//               id,
//               note: sev?.note || '',
//               severity: sev?.severity || '',
//               facing_since: sev?.facing_since || ''
//             };
//           })
//           .filter(Boolean),
//         // Keep full map as well for internal use/hydration
//         symptom_severity_data: symptomSeverityData || {},
//         diagnosis: (selectedDiagnosis || []).map(e => e?.id).filter(Boolean),
//         diagnosis_ids: (selectedDiagnosis || []).map(e => e?.id).filter(Boolean),
//         diagnosis_names: (selectedDiagnosis || []).map(e => e?.symptomes || e?.value || e?.name || e?.label || '').filter(Boolean),
//         // Frontend mirrors (normalized for backend and reliable hydration)
//         symptoms_data: (selectedSymptoms || []).map(each => ({
//           id: each?.id,
//           symptoms: each?.symptomes || each?.label || each?.name || ''
//         })).filter(s => s.id),
//         diagnosis_data: (selectedDiagnosis || []).map(each => ({
//           id: each?.id,
//           symptoms: each?.symptomes || each?.label || each?.name || ''
//         })).filter(s => s.id),
//         observation: [],
//         observation_str: [findings || []], // Updated from observations
//         summary: (summaries || []).join(" "),
//         // Lab tests (and diagnostics alias for backend compatibility)
//         lab_test: (labTest || []).map(e => e?.id).filter(Boolean),
//         lab_test_data: (labTest || []),
//         diagnostics: (labTest || []).map(e => e?.id).filter(Boolean),
//         diagnostics_data: (labTest || []),
//         // Advice & Instructions
//         advice: (advice || []).join(", "),
//         advice_list: (advice || []),
//         instruction: (instruction || []).join(", "),
//         instruction_list: (instruction || []),
//         // Follow up fields
//         next_follow_up: nextFollowUpStr,
//         // Structured follow-up for accurate hydration
//         follow_up_selection: {
//           type: selectedFollowUp === -1 ? 'date' : 'preset',
//           value: selectedFollowUp,
//           label: selectedFollowUp === -1 && selectedDate
//             ? dayjs(selectedDate).format("DD MMM YYYY")
//             : (selectedFUOption?.label || (typeof days === 'number' ? `${days} days` : '')),
//           date: selectedFollowUp === -1 && selectedDate ? dayjs(selectedDate).toISOString() : null,
//           days: typeof days === 'number' ? days : null
//         },
//         followup_note: followupNote || '',
//         // Persist investigations (only rows with a parameter) - backend may expect 'investigation' or other alias
//         investigation: (investigationsStateRef.current || [])
//           .filter(inv => inv?.parameter && inv.parameter.trim())
//           .map(inv => ({
//             parameter: typeof capitalizeFirstLetter === 'function' ? capitalizeFirstLetter(inv.parameter) : inv.parameter,
//             result: inv.result || '',
//             unit: inv.unit || '',
//             ref_range: inv.ref_range || ''
//           })),
//         investigations: (investigationsStateRef.current || [])
//           .filter(inv => inv?.parameter && inv.parameter.trim())
//           .map(inv => ({
//             parameter: typeof capitalizeFirstLetter === 'function' ? capitalizeFirstLetter(inv.parameter) : inv.parameter,
//             result: inv.result || '',
//             unit: inv.unit || '',
//             ref_range: inv.ref_range || ''
//           })),
//         investigation_json: (investigationsStateRef.current || [])
//           .filter(inv => inv?.parameter && inv.parameter.trim())
//           .map(inv => ({
//             parameter: typeof capitalizeFirstLetter === 'function' ? capitalizeFirstLetter(inv.parameter) : inv.parameter,
//             result: inv.result || '',
//             unit: inv.unit || '',
//             ref_range: inv.ref_range || ''
//           })),
//         // Frontend mirror for investigations to hydrate as-is
//         investigations_data: (investigationsStateRef.current || []),
//       };
//       console.debug('[Draft] buildDraftPayload', payload);
//       return payload;
//     } catch (e) {
//       console.warn('Failed to build draft payload', e);
//       return null;
//     }
//   }, [doctorId, patientId, patient, prescriptionIds, medicinalNote, prescription, selectedSymptoms, selectedDiagnosis, findings, summaries, labTest, advice, instruction, days, selectedDate, followupNote, symptomSeverityData, symptomFile]); // Updated from observations

//   // Hydrate UI state from a draft object (best-effort)
//   const hydrateFromDraft = useCallback((draft) => {
//     if (!draft) return;
//     try {
//       console.info('[Draft] hydrateFromDraft -> incoming draft', draft);
//       // Medicines (prefer full rows if present: medicine_json.details, medicine_details, medicine_data; then IDs)
//       const details = (Array.isArray(draft?.medicine_json?.details) && draft.medicine_json.details.length)
//         ? draft.medicine_json.details
//         : (Array.isArray(draft.medicine_details) && draft.medicine_details.length)
//           ? draft.medicine_details
//           : (Array.isArray(draft.medicine_data) && draft.medicine_data.length)
//             ? draft.medicine_data
//             : null;
//       if (Array.isArray(details)) {
//         // Prefer exact restore of prescription rows
//         setPrescription(details.map(m => ({
//           // Support both our client row shape and backend medicine_data shape
//           id: m?.id ?? null,
//           drug_name: m?.drug_name ?? m?.product_name ?? '',
//           type: m?.type ?? m?.drug_form ?? '',
//           composition_name: m?.composition_name ?? '',
//           number_of_tablets: m?.number_of_tablets ?? null,
//           frequency: m?.frequency ?? m?.additional?.frequency ?? '',
//           frequency_obj: m?.frequency_obj ?? m?.additional?.frequency_obj ?? null,
//           Intake: m?.Intake ?? m?.additional?.Intake ?? '',
//           Intake_obj: m?.Intake_obj ?? m?.additional?.Intake_obj ?? null,
//           durationNumber: m?.durationNumber ?? m?.additional?.durationNumber ?? '',
//           duration: m?.duration ?? m?.additional?.duration ?? "Days(s)",
//           new_dosage: m?.new_dosage ?? '',
//           new_route: m?.new_route ?? '',
//           new_route_type: m?.new_route_type ?? '',
//           new_route_sub_type: m?.new_route_sub_type ?? '',
//           new_instruction: m?.new_instruction ?? '',
//           route_of_administration: m?.route_of_administration ?? '',
//           route_obj: m?.route_obj ?? ''
//         })));
//         // Also set IDs for any logic relying on them
//         setPrescriptionIds(details.map(m => m?.id).filter(Boolean));
//         console.info(`[Draft] hydrateFromDraft -> restored ${details.length} medicine rows`);
//       } else if (Array.isArray(draft.medicine)) {
//         // Fallback: only IDs available
//         setPrescriptionIds(draft.medicine);
//         console.info(`[Draft] hydrateFromDraft -> restored ${draft.medicine.length} medicine IDs (no details)`);
//       }
//       if (draft.medicine_json?.notes !== undefined) {
//         setMedicinalNote(prev => ({ ...prev, note: draft.medicine_json?.notes || "" }));
//       }

//       // Symptoms and diagnosis: hydrate from full data when available, else fallback to ids
//       if (Array.isArray(draft.symptoms)) {
//         const existing = (selectedSymptoms || []);
//         const merged = draft.symptoms.map(id => existing.find(e => e?.id === id) || { id });
//         setSelectedSymptoms(merged);
//       }
//       if (Array.isArray(draft.symptoms_data) && draft.symptoms_data.length) {
//         // Normalize backend shape {id, symptoms} to our UI shape {id, symptomes}
//         const normalizedSymptoms = draft.symptoms_data
//           .map(s => ({
//             id: s?.id,
//             symptomes: s?.symptoms || s?.symptomes || s?.label || s?.name || ''
//           }))
//           .filter(s => s.id);
//         if (normalizedSymptoms.length) setSelectedSymptoms(normalizedSymptoms);
//       }
//       // Hydrate severity map either from compact array or object map
//       if (Array.isArray(draft.symptoms_json) && draft.symptoms_json.length) {
//         const sevMap = {};
//         draft.symptoms_json.forEach(item => {
//           if (item && item.id != null) {
//             sevMap[item.id] = {
//               note: item.note || '',
//               severity: item.severity || '',
//               facing_since: item.facing_since || ''
//             };
//           }
//         });
//         setSymptomSeverityData(sevMap);
//       } else if (draft.symptom_severity_data && typeof draft.symptom_severity_data === 'object') {
//         setSymptomSeverityData(draft.symptom_severity_data);
//       }

//       if (Array.isArray(draft.diagnosis_data) && draft.diagnosis_data.length) {
//         const normalizedDx = draft.diagnosis_data
//           .map(d => ({
//             id: d?.id,
//             symptomes: d?.symptoms || d?.symptomes || d?.label || d?.name || ''
//           }))
//           .filter(d => d.id);
//         setSelectedDiagnosis(normalizedDx);
//       } else if (Array.isArray(draft.diagnosis_ids) && draft.diagnosis_ids.length) {
//         const existingDx = (selectedDiagnosis || []);
//         const mergedDx = draft.diagnosis_ids.map(id => existingDx.find(e => e?.id === id) || { id });
//         setSelectedDiagnosis(mergedDx);
//       } else if (Array.isArray(draft.diagnosis) && draft.diagnosis.length) {
//         const existingDx = (selectedDiagnosis || []);
//         const mergedDx = draft.diagnosis.map(id => existingDx.find(e => e?.id === id) || { id });
//         setSelectedDiagnosis(mergedDx);
//       }

//       // Findings and summary
//       if (Array.isArray(draft.observation_str)) {
//         const flat = draft.observation_str.flat().filter(Boolean);
//         setFindings(flat); // Updated from setObservations
//       }
//       if (typeof draft.summary === 'string') {
//         const parts = draft.summary?.length ? [draft.summary] : [];
//         setSummaries(parts);
//       }

//       // Lab tests (support aliases diagnostics/diagnostics_data)
//       if (Array.isArray(draft.diagnostics_data) && draft.diagnostics_data.length) {
//         setLabTest(draft.diagnostics_data);
//       } else if (Array.isArray(draft.diagnostics) && draft.diagnostics.length) {
//         const existingDiag = (labTest || []);
//         const mergedDiag = draft.diagnostics.map(id => existingDiag.find(e => e?.id === id) || { id, name: '' });
//         setLabTest(mergedDiag);
//       } else if (Array.isArray(draft.lab_test)) {
//         const existing = (labTest || []);
//         const merged = draft.lab_test.map(id => existing.find(e => e?.id === id) || { id, name: '' });
//         setLabTest(merged);
//       }

//       // Advice & Instructions (stored as comma-separated strings)
//       if (typeof draft.advice === 'string') {
//         setAdvice(draft.advice ? draft.advice.split(',').map(s => s.trim()).filter(Boolean) : []);
//       }
//       if (typeof draft.instruction === 'string') {
//         setInstruction(draft.instruction ? draft.instruction.split(',').map(s => s.trim()).filter(Boolean) : []);
//       }

//       // Follow up: accept multiple keys for compatibility
//       // Prefer structured selection if present
//       const fuSel = draft.follow_up_selection;
//       if (fuSel && typeof fuSel === 'object') {
//         if (fuSel.type === 'date' && fuSel.date) {
//           const parsed = dayjs(fuSel.date);
//           if (parsed.isValid()) {
//             setSelectedDate(parsed);
//             setSelectedFollowUp(-1);
//           }
//         } else if (fuSel.type === 'preset') {
//           // Trust value from draft (should be one of followupOptions.value)
//           if (fuSel.value !== undefined && fuSel.value !== null) {
//             setSelectedFollowUp(fuSel.value);
//           }
//           if (typeof fuSel.days === 'number') setDays(fuSel.days);
//         }
//       } else {
//         const followUpStr = [draft.next_follow_up, draft.next_followup, draft.followup, draft.follow_up]
//           .find(v => typeof v === 'string' && v.length);
//         if (followUpStr) {
//           const onMatch = followUpStr.match(/^On\s+(.+)$/i);
//           if (onMatch) {
//             const parsed = dayjs(onMatch[1]);
//             if (parsed.isValid()) {
//               setSelectedDate(parsed);
//               setSelectedFollowUp(-1);
//             }
//           } else {
//             // Match units: Days, Weeks, Months
//             const unitMatch = followUpStr.match(/^After\s+(\d+)\s+(Day|Days|Week|Weeks|Month|Months)$/i);
//             if (unitMatch) {
//               const num = parseInt(unitMatch[1], 10);
//               const unitRaw = unitMatch[2].toLowerCase();
//               const unit = unitRaw.endsWith('s') ? unitRaw : `${unitRaw}s`;
//               const label = `${num} ${unit.charAt(0).toUpperCase()}${unit.slice(1)}`; // e.g., "3 Months"
//               const opt = (followupOptions || []).find(o => o?.label?.toLowerCase() === label.toLowerCase());
//               if (opt) {
//                 setSelectedFollowUp(opt.value);
//               }
//               if (unit.startsWith('day') && !isNaN(num)) setDays(num);
//             } else {
//               // Legacy: only days present (e.g., "After 7 days")
//               const daysOnly = followUpStr.match(/^After\s+(\d+)\s+days$/i);
//               if (daysOnly) {
//                 const d = parseInt(daysOnly[1], 10);
//                 if (!isNaN(d)) setDays(d);
//               }
//             }
//           }
//         }
//       }
//       const noteStr = typeof draft.followup_note === 'string' ? draft.followup_note
//         : (typeof draft.follow_up_note === 'string' ? draft.follow_up_note : null);
//       if (noteStr !== null) setFollowupNote(noteStr);

//       // Investigations (prefer 'investigation' from backend; fallback to 'investigations' if present)
//       const invArray = Array.isArray(draft.investigation)
//         ? draft.investigation
//         : (Array.isArray(draft.investigations) ? draft.investigations : null);
//       if (Array.isArray(invArray)) {
//         if (!Array.isArray(draft.investigation) && Array.isArray(draft.investigations)) {
//           console.info('[Draft] hydrateFromDraft -> using legacy key \'investigations\'');
//         }
//         const restored = invArray.map(item => ({
//           id: Date.now() + Math.random(),
//           parameter: item.parameter || '',
//           result: item.result || '',
//           unit: item.unit || '',
//           ref_range: item.ref_range || '',
//           isNewParameter: false,
//           backendId: null
//         }));
//         // Ensure there is one empty row at the end for UX
//         restored.push({
//           id: Date.now() + Math.random(),
//           parameter: '',
//           result: '',
//           unit: '',
//           ref_range: '',
//           isNewParameter: true,
//           backendId: null
//         });
//         setInvestigations(restored);
//       }
//     } catch (e) {
//       console.warn('Failed to hydrate from draft', e);
//     }
//   }, [labTest, selectedDiagnosis, selectedSymptoms]); // Updated from observations

//   // Load draft from backend or localStorage on mount/patient change
//   const load = async () => {
//     if (!doctorId || !patientId) return;

//     // Try backend first
//     try {
//       const res = await getPrescriptionDraft(doctorId, patientId);
//       if (Array.isArray(res) ? res.length : res) {
//         const draft = Array.isArray(res) ? res[0] : res;
//         console.info('[Draft] load -> backend draft found', draft);
//         hydrateFromDraft(draft);
//         setHasRemoteDraft(true);
//         return;
//       }
//     } catch (e) {
//       // ignore
//     }

//     // Fallback to localStorage
//     if (draftStorageKey) {
//       try {
//         const raw = localStorage.getItem(draftStorageKey);
//         if (raw) {
//           const localDraft = JSON.parse(raw);
//           console.info('[Draft] load -> local draft found', localDraft);
//           hydrateFromDraft(localDraft);
//         }
//       } catch { /* noop */ }
//     }
//   };

//   useEffect(() => {
//     if (doctorId && patientId) {
//       load();
//     }
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [doctorId, patientId]);

//   // Save draft (POST/PUT) with offline fallback
//   const saveDraft = useCallback(async () => {
//     const payload = buildDraftPayload();
//     if (!payload?.doctor || !payload?.patient) {
//       message.warning('Cannot save draft: missing doctor/patient');
//       return { ok: false };
//     }

//     // Cache locally (offline support)
//     if (draftStorageKey) {
//       try { localStorage.setItem(draftStorageKey, JSON.stringify(payload)); } catch {}
//     }

//     if (!navigator.onLine) {
//       message.info('Offline: Draft saved locally');
//       console.info('[Draft] save (offline) -> payload cached locally', payload);
//       return { ok: true, offline: true };
//     }

//     try {
//       console.info('[Draft] save -> sending payload', payload);
//       let responseData;
//       if (hasRemoteDraft) {
//         responseData = await updatePrescriptionDraft(payload.doctor, payload.patient, payload);
//       } else {
//         responseData = await createPrescriptionDraft(payload);
//         setHasRemoteDraft(true);
//       }
//       message.success('Draft saved');
//       console.info('[Draft] save -> success', responseData);
//       return { ok: true };
//     } catch (e) {
//       message.error('Failed to save draft');
//       console.error('[Draft] save -> error', e);
//       return { ok: false, error: e };
//     }
//   }, [buildDraftPayload, draftStorageKey, hasRemoteDraft]);

//   // After successful final submit, clear local draft cache
//   const clearLocalDraft = useCallback(() => {
//     if (draftStorageKey) {
//       try { localStorage.removeItem(draftStorageKey); } catch {}
//     }
//     setHasRemoteDraft(false);
//   }, [draftStorageKey]);

//   // Manual save (UI) lock and handler
//   const [savingDraft, setSavingDraft] = useState(false);
//   const savingDraftRef = useRef(false);
//   const handleSaveDraftClick = useCallback(async () => {
//     if (savingDraftRef.current) return;
//     savingDraftRef.current = true;
//     setSavingDraft(true);
//     try {
//       await saveDraft();
//     } finally {
//       savingDraftRef.current = false;
//       setSavingDraft(false);
//     }
//   }, [saveDraft]);

//   // Investigation System State
//   const [investigations, setInvestigations] = useState([{
//     id: Date.now(),
//     parameter: '',
//     result: '',
//     unit: '',
//     ref_range: '',
//     isNewParameter: true,
//     backendId: null
//   }]);

//   // Keep ref in sync
//   useEffect(() => {
//     investigationsStateRef.current = investigations;
//   }, [investigations]);
//   const [allInvestigationTemplates, setAllInvestigationTemplates] = useState([]);
//   const [investigationOptions, setInvestigationOptions] = useState([]);

//   const [openDrawer, setOpenDrawer] = useState(false);

//   const [mostUsedSymptoms, setMostUsedSymptoms] = useState([]);
//   const [mostUsedLabTests, setMostUsedLabTests] = useState([]);

//   const [medicineSerchValue, setMedicineSerchValue] = useState("");

//   const [showAnatomyDrawer, setShowAnatomyDrawer] = useState(false);
//   const [nameModal, setNameModal] = useState(false);
//   const [medicineNameModal, setMedicineNameModal] = useState(false);
//   const [templateLoading, setTemplateLoading] = useState(false);
//   const [templateAdded, setTemplateAdded] = useState(false);

//   const [limitExceedModal, setLimitExceedModal] = useState(false);
//   const [prescriptionGeneratedModal, setPrescriptionGeneratedModal] =
//     useState(false);

//   useEffect(() => {
//     const storedPatient = JSON.parse(sessionStorage.getItem("patientData")) || location?.state?.patient;
//     if (storedPatient) {
//       setPatient(storedPatient);
//       if (storedPatient?.template) {
//         let template = storedPatient?.template;
//         handleSelectTemplate(template);
//       }
//       fetchVitals();
//       fetchMostUsedSymptom({
//         frequent: true,
//         doctor_id: dataValue?.dataState?.selectedDoctor,
//       });
//       fetchMostUsedLabTests({
//         frequent: true,
//         doctor_id: dataValue?.dataState?.selectedDoctor,
//       });

//       setPatientModal(false);
//     } else {
//       setPatientModal(true);
//     }
//   }, []);

//   const toggleSubSection = (sectionName) => {
//     setActiveSubSection(prev => prev === sectionName ? null : sectionName);
//   };

//   function handleSelectTemplate(template) {
//     setTemplateSelected(true);
//     setTemplateDrawer(false);
//     let symptomValues = template?.symptoms_data?.map((each) => {
//       return { id: each?.id, symptomes: each?.symptoms };
//     });
//     let diagnosisValues = template?.diagnosis_data?.map((each) => {
//       return { id: each?.id, symptomes: each?.symptoms };
//     });
//     const symptom_severity_data = template?.symptom_severity_data ?? [];
//     let observationValues = template?.observation_str?.flat();
//     setSelectedSymptoms([...selectedSymptoms, ...symptomValues]);
//     setSymptomSeverityData(symptom_severity_data);
//     setFindings([...findings, ...observationValues]); // Updated from setObservations
//     setSelectedDiagnosis([...diagnosisValues]);
//     if (template?.summary?.trim()?.length > 0) {
//       setSummaries([...summaries, template?.summary]);
//     }
//     if (template?.advice?.trim()?.length > 0) {
//       setAdvice([...advice, template?.advice]);
//     }
//     if (template?.instruction?.trim()?.length > 0) {
//       setInstruction([...instruction, template?.instruction]);
//     }
//     setLabTest([...template?.lab_test_data]);
//     if (symptomValues?.length > 0) {
//       fetchPrefilledDiagnosis({
//         is_diagnosis: true,
//         symptomes_fk: symptomValues?.map((e) => e?.id)?.toString(),
//         branch: dataValue?.dataState?.selectedBranch,
//       });
//       fetchPrefilledObservation({
//         is_observation: true,
//         symptomes_fk: symptomValues?.map((e) => e?.id)?.toString(),
//         branch: dataValue?.dataState?.selectedBranch,
//       });
//     }
//     let medicineValues = template?.medicine_data?.map((each) => {
//       return {
//         id: each?.id,
//         drug_name: each?.product_name,
//         type: each?.drug_form,
//         composition_name: each?.composition_name,
//         number_of_tablets: null,
//         frequency: each?.additional?.frequency,
//         frequency_obj: each?.additional?.frequency_obj,
//         Intake: each?.additional?.Intake,
//         Intake_obj: each?.additional?.Intake_obj,
//         durationNumber: each?.additional?.durationNumber,
//         duration: each?.additional?.duration ?? "Days(s)",
//         new_dosage: "",
//         new_route: "",
//         new_route_type: "",
//         new_route_sub_type: "",
//         new_instruction: "",
//         route_of_administration: "",
//         route_obj: "",
//       };
//     });
//     // Filter out medicines already present by id
//     const existingIds = new Set((prescription || []).map((m) => m?.id));
//     const newValues = (medicineValues || []).filter((m) => !existingIds.has(m?.id));
//     if (newValues.length === 0) {
//       message.info('All medicines from template already added');
//     } else {
//       setPrescription([...(prescription || []), ...newValues]);
//       const nextIds = new Set([...(prescriptionIds || []), ...newValues.map((e) => e.id)]);
//       setPrescriptionIds(Array.from(nextIds));
//       setSelectedMedicineGroup((prev) => [...prev, template?.id]);
//       message.success("Template parsed successfully!");
//     }
//   }

//   function handleSelectMedicineTemplate(template) {
//     let medicineValues = template?.medicine_data?.map((each) => {
//       return {
//         id: each?.id,
//         drug_name: each?.product_name,
//         type: each?.drug_form,
//         composition_name: each?.composition_name,
//         number_of_tablets: null,
//         frequency: each?.additional?.frequency,
//         frequency_obj: each?.additional?.frequency_obj,
//         Intake: each?.additional?.Intake,
//         Intake_obj: each?.additional?.Intake_obj,
//         durationNumber: each?.additional?.durationNumber,
//         duration: each?.additional?.duration ?? "Days(s)",
//         new_dosage: "",
//         new_route: "",
//         new_route_type: "",
//         new_route_sub_type: "",
//         new_instruction: "",
//         route_of_administration: "",
//         route_obj: "",
//       };
//     });
//     // Filter out medicines already present by id
//     const existingIds = new Set((prescription || []).map((m) => m?.id));
//     const newValues = (medicineValues || []).filter((m) => !existingIds.has(m?.id));
//     if (newValues.length === 0) {
//       message.info('All medicines from template already added');
//     } else {
//       setPrescription([...(prescription || []), ...newValues]);
//       const nextIds = new Set([...(prescriptionIds || []), ...newValues.map((e) => e.id)]);
//       setPrescriptionIds(Array.from(nextIds));
//       setSelectedMedicineGroup((prev) => [...prev, template?.id]);
//       message.success("Template parsed successfully!");
//     }
//   }

//   function fetchVitals() {
//     axios.get(`https://apidemo.welldonehealth.in/apiV1/patient/${JSON.parse(sessionStorage.getItem('patientData'))?.id}/`).then((res) => {
//       setVitalSign({
//         weight: res.data?.weight,
//         high_bp: res.data?.high_bp,
//         low_bp: res.data?.low_bp,
//         temperature: res.data?.temperature,
//         pulse: res.data?.pulse,
//         respiratory_rate: res.data?.respiratory_rate,
//         height: res.data?.height,
//         height_unit: res.data?.height_unit || "feet",
//         menstrual: res.data?.menstrual,
//         glucose_level: res.data?.glucose_level,
//         blood_group: res.data?.blood_group,
//         referred_by: res.data?.referred_by ?? null,
//         medical_history: res.data?.medical_history ?? null,
//         allergy: res.data?.allergy ?? null,
//         spo2: res.data?.spo2 ?? null,
//       });
//     });
//   }
//   useEffect(() => {
//     const debounceTimer = setTimeout(() => {
//       if (value?.length > 2) {
//         handleSearch(value);
//       }
//     }, 300);

//     return () => clearTimeout(debounceTimer); // Clear the timer on unmount or when value changes
//   }, [value]);

//   const handleSearch = (searchText) => {
//     setMedicineSearching(true);
//     const params = {
//       doctor_id: dataValue?.dataState?.selectedDoctor,
//     };
//     if (searchText?.length) {
//       params["search"] = searchText;
//     }
//     axios
//       .get(`apiV1/medicine-catlog/`, { params: { ...params } })
//       .then((res) => {
//         const options = res?.data?.map((each) => {
//           return {
//             value: each?.product_name,
//             data: each,
//           };
//         });
//         setOptions(options);
//         if (!searchText?.length) {
//           setPreLoadedPresMedicineList(options);
//         }
//       })
//       .catch((err) => console.log(err))
//       .finally(() => {
//         setMedicineSearching(false);
//       });
//   };

//   // Update first suggestion when medicine options change
//   useEffect(() => {
//     if (options && options.length > 0 && value && value.length > 0) {
//       const firstMatch = options.find(option =>
//         option.value.toLowerCase().startsWith(value.toLowerCase())
//       );
//       setFirstSuggestion(firstMatch || options[0]);
//     } else {
//       setFirstSuggestion(null);
//     }
//   }, [options, value]);

//   function fetchMostUsedSymptom(params = {}) {
//     axios
//       .get(`apiV1/symptomes-catlog/`, {
//         params: { ...params },
//       })
//       .then((res) => {
//         const options = res?.data
//           ?.filter((e) => !e.is_diagnosis && !e.is_observation)
//           ?.map((each) => {
//             return {
//               value: each?.symptomes,
//               data: each,
//             };
//           });
//         setMostUsedSymptoms(options);
//       })
//       .catch((err) => console.log(err));
//   }
//   function fetchMostUsedLabTests(params = {}) {
//     axios
//       .get(`apiV1/lab-test-catlog/`, {
//         params: { ...params },
//       })
//       .then((res) => {
//         const options = res?.data?.map((each) => {
//           return {
//             value: each?.name,
//             data: each,
//           };
//         });
//         setMostUsedLabTests(options);
//       })
//       .catch((err) => console.log(err));
//   }

//   // Helper function to check if a drug is a duplicate
// const isDrugDuplicate = (newDrug, existingDrugs) => {
//   return existingDrugs.some(drug => {
//     const sameName = (drug.drug_name || '').toLowerCase() === (newDrug.drug_name || '').toLowerCase();
//     const sameType = (drug.type || '').toLowerCase() === (newDrug.type || '').toLowerCase();
//     const sameComposition = (drug.composition_name || '').toLowerCase() === (newDrug.composition_name || '').toLowerCase();
//     return sameName && sameType && sameComposition;
//   });
// };

// // Update the onMedicineSelect function
// const onMedicineSelect = (selectedValue, selectedDrug) => {
//   setMedicineSerchValue("");
//   setValue(selectedValue);
//   const selId = selectedDrug?.data?.id;
  
//   // Create the new drug object
//   const newDrug = {
//     id: selId,
//     drug_name: selectedValue,
//     type: selectedDrug?.data?.drug_form,
//     composition_name: selectedDrug?.data?.composition_name,
//     number_of_tablets: null,
//     frequency: selectedDrug?.data?.additional?.frequency,
//     frequency_obj: selectedDrug?.data?.additional?.frequency_obj,
//     Intake: selectedDrug?.data?.additional?.Intake,
//     Intake_obj: selectedDrug?.data?.additional?.Intake_obj,
//     durationNumber: selectedDrug?.data?.additional?.durationNumber,
//     duration: selectedDrug?.data?.additional?.duration ?? "Days(s)",
//     new_dosage: "",
//     new_route: "",
//     new_route_type: "",
//     new_route_sub_type: "",
//     new_instruction: "",
//     route_of_administration: "",
//     route_obj: "",
//   };

//   // Check for duplicate drug by name, type, and composition
//   if (isDrugDuplicate(newDrug, prescription)) {
//     message.info("This drug with the same details is already added.");
//     setValue("");
//     setOptions([]);
//     return;
//   }

//   // Also check by ID for additional safety
//   const existsById = prescription.some(m => m?.id === selId);
//   if (existsById) {
//     message.info('Medicine already added');
//     setValue("");
//     setOptions([]);
//     return;
//   }

//   // Add the drug if no duplicates found
//   setPrescription([...prescription, newDrug]);
//   const nextIds = new Set([...prescriptionIds, selId]);
//   setPrescriptionIds(Array.from(nextIds));
//   setValue("");
//   setOptions([]);
// };

// // Update the addDrugHandler function
// const addDrugHandler = async (values) => {
//   const { selectedBranch } = dataValue?.dataState;
//   const formData = new FormData();
//   Object.keys(values)?.map((key, index) => {
//     if (values[key] === undefined) {
//       values[key] = null;
//     } else {
//       if (key == "product_name" || key == "drug_form")
//         formData.append(key, values[key].toUpperCase());
//       else
//         formData.append(key, values[key]);
//     }
//   });

//   formData.append("branch", selectedBranch);
//   formData.append("doctor", selectedDoctor);
//   formData.append("status", true);

//   try {
//     const res = await axios.post("apiV1/branch-medicine-catlog/", formData);
    
//     // Create the new drug object
//     const newDrug = {
//       id: res?.data?.id,
//       drug_name: res?.data?.product_name,
//       type: res?.data?.drug_form,
//       composition_name: res?.data?.composition_name,
//       number_of_tablets: null,
//       frequency: res?.data?.additional?.frequency,
//       frequency_obj: res?.data?.additional?.frequency_obj,
//       Intake: res?.data?.additional?.Intake,
//       Intake_obj: res?.data?.additional?.Intake_obj,
//       durationNumber: res?.data?.additional?.durationNumber,
//       duration: res?.data?.additional?.duration ?? "Days(s)",
//       new_dosage: "",
//       new_route: "",
//       new_route_type: "",
//       new_route_sub_type: "",
//       new_instruction: "",
//       route_of_administration: "",
//       route_obj: "",
//     };

//     // Check for duplicate drug by name, type, and composition
//     if (isDrugDuplicate(newDrug, prescription)) {
//       message.info("This drug with the same details is already added.");
//       onAddNewDrugDrawerClose();
//       return;
//     }

//     // Add the drug if no duplicates found
//     setPrescription([...prescription, newDrug]);
//     const nextIds = new Set([...prescriptionIds, res?.data?.id]);
//     setPrescriptionIds(Array.from(nextIds));
    
//     message.success("Drug added successfully!");
//     onAddNewDrugDrawerClose();
//   } catch (error) {
//     message.error(error?.response?.data?.message ?? "Something went wrong!");
//   }
// };

//   const handleRemovePrescrip = (index) => {
//     const updatedRowStates = [...prescription];
//     updatedRowStates.splice(index, 1);
//     setPrescription(updatedRowStates);
//     setSelectedMedicineGroup([]);
//     const updatedPresId = [...prescriptionIds];
//     updatedPresId.splice(index, 1);
//     setPrescriptionIds(updatedPresId);
//     setRowCount(rowCount - 1);
//   };

//   useEffect(() => {
//     handleSearch();
//   }, []);
//   useEffect(() => {
//     const debounceTimer = setTimeout(() => {
//       if (symptomFieldValue?.length > 2) {
//         handleSymptomSearch(symptomFieldValue);
//       }
//     }, 300);

//     return () => clearTimeout(debounceTimer); // Clear the timer on unmount or when symptomFieldValue changes
//   }, [symptomFieldValue]);

//   useEffect(() => {
//     const debounceTimer = setTimeout(() => {
//       if (diagnosisField?.length > 2) {
//         handleDiagnosisSearch({
//           search: diagnosisField,
//           branch: dataValue?.dataState?.selectedBranch,
//           is_diagnosis: true,
//         });
//       }
//     }, 300);

//     return () => clearTimeout(debounceTimer); // Clear the timer on unmount or when symptomFieldValue changes
//   }, [diagnosisField]);

//   // Handle findings search
//   useEffect(() => {
//     const debounceTimer = setTimeout(() => {
//       if (findingsSearchField?.length > 2) {
//         handleFindingsSearch(findingsSearchField);
//       }
//     }, 300);

//     return () => clearTimeout(debounceTimer);
//   }, [findingsSearchField]);

//   const handleFindingsSearch = async (searchText) => {
//     if (!selectedDoctor) return;
    
//     setFindingsSearchLoading(true);
//     try {
//       const response = await axios.get(`https://apidemo.welldonehealth.in/apiV1/symptomes-catlog/`, {
//         params: {
//           frequent: true,
//           doctor_id: selectedDoctor,
//           is_observation: true,
//           search: searchText
//         }
//       });
      
//       const options = response?.data?.map((each) => ({
//         value: each?.symptomes,
//         data: each,
//       }));
      
//       setFindingsSearchOptions(options);
//     } catch (err) {
//       console.error("Error fetching findings search results:", err);
//       setFindingsSearchOptions([]);
//     } finally {
//       setFindingsSearchLoading(false);
//     }
//   };

//   const onFindingsSearchSelect = (selectedValue, selectedObj) => {
//     // Check if finding already exists by ID
//     const findingExists = findings.some(
//       finding => finding.id === selectedObj?.data?.id
//     );
    
//     // Check if finding already exists by name (case-insensitive)
//     const findingNameExists = findings.some(
//       finding => finding.toLowerCase() === selectedValue.toLowerCase()
//     );
    
//     if (findingExists || findingNameExists) {
//       message.info('Finding already added');
//       setFindingsSearchField("");
//       setFindingsSearchOptions([]);
//       return;
//     }
    
//     // Add the finding if it's not a duplicate
//     setFindings([...findings, selectedValue]);
//     setFindingsSearchField("");
//     setFindingsSearchOptions([]);
//   };

// const handleSymptomSearch = (searchText) => {
//   setSymptomLoading(true);
//   axios
//     .get(
//       `apiV1/symptomes-catlog/?search=${searchText}&branch=${dataValue?.dataState?.selectedBranch}`
//     )
//     .then((res) => {
//       // Get all symptoms from API response
//       const apiSymptoms = res?.data
//         ?.filter((e) => !e.is_diagnosis && !e.is_observation)
//         ?.map((each) => {
//           return {
//             value: each?.symptomes,
//             data: each,
//           };
//         });

//       // Check if search text exactly matches any already selected symptom
//       const exactSelectedMatch = selectedSymptoms.find(
//         s => s.symptomes.toLowerCase() === searchText.toLowerCase()
//       );

//       // Check if search text exactly matches any API symptom
//       const exactApiMatch = apiSymptoms.find(
//         s => s.value.toLowerCase() === searchText.toLowerCase()
//       );

//       let options = [];

//       // If there's an exact match in selected symptoms, add it as first option
//       if (exactSelectedMatch) {
//         options.push({
//           value: exactSelectedMatch.symptomes,
//           data: exactSelectedMatch,
//           isSelected: true,
//           isExactMatch: true
//         });
//       }
//       // If there's an exact match in API but not selected, add it as first option
//       else if (exactApiMatch) {
//         options.push({
//           ...exactApiMatch,
//           isExactMatch: true
//         });
//       }

//       // Add all API symptoms that are not already selected and not the exact match
//       const filteredApiSymptoms = apiSymptoms.filter(s => {
//         // Skip if this symptom is already selected
//         if (selectedSymptoms.some(sel => sel.id === s.data.id)) {
//           return false;
//         }
//         // Skip if this is the exact match we already added
//         if (exactApiMatch && s.data.id === exactApiMatch.data.id) {
//           return false;
//         }
//         return true;
//       });

//       options = [...options, ...filteredApiSymptoms];
//       setSymptomOptions(options);
//     })
//     .catch((err) => console.log(err))
//     .finally(() => {
//       setSymptomLoading(false);
//     });
// };

// const onSymptomSelect = (selectedValue, selectedObj) => {
//   // If the selected option is marked as already selected, show message and return
//   if (selectedObj?.isSelected) {
//     message.info('This symptom is already added');
//     setSymptomFieldValue("");
//     setSymptomOptions([]);
//     return;
//   }

//   // Check if symptom already exists by ID
//   const symptomExists = selectedSymptoms.some(
//     symptom => symptom.id === selectedObj?.data?.id
//   );
  
//   if (symptomExists) {
//     message.info('Symptom already added');
//     setSymptomFieldValue("");
//     setSymptomOptions([]);
//     return;
//   }
  
//   // Check if symptom already exists by name (case-insensitive)
//   const symptomNameExists = selectedSymptoms.some(
//     symptom => symptom.symptomes.toLowerCase() === selectedValue.toLowerCase()
//   );
  
//   if (symptomNameExists) {
//     message.info('Symptom already added');
//     setSymptomFieldValue("");
//     setSymptomOptions([]);
//     return;
//   }
  
//   // Add the symptom if it's not a duplicate
//   setSymptomFieldValue(selectedValue);
//   setSymptoms([...symptoms, selectedValue]);
//   setSelectedSymptoms([...selectedSymptoms, selectedObj?.data]);
//   setSymptomFieldValue("");
//   setSymptomOptions([]);
  
//   // Fetch related diagnosis and observations
//   fetchPrefilledDiagnosis({
//     is_diagnosis: true,
//     symptomes_fk: selectedObj?.data?.id,
//     branch: dataValue?.dataState?.selectedBranch,
//   });
//   fetchPrefilledObservation({
//     is_observation: true,
//     symptomes_fk: selectedObj?.data?.id,
//     branch: dataValue?.dataState?.selectedBranch,
//   });
// };
//   function fetchPrefilledDiagnosis(params = {}) {
//     axios
//       .get(`apiV1/symptomes-catlog/`, { params: { ...params } })
//       .then((res) => {
//         const diagnosisOptions = res?.data?.map((each) => {
//           return {
//             value: each?.symptomes,
//             data: each,
//           };
//         });
//         setPrefilledDiagnosis([...diagnosisOptions, ...prefilledDiagnosis]);
//       })
//       .catch((err) => console.log(err))
//       .finally(() => { });
//   }

//   function fetchPrefilledObservation(params = {}) {
//     axios
//       .get(`apiV1/symptomes-catlog/`, { params: { ...params } })
//       .then((res) => {
//         const observationOptions = res?.data?.map((each) => {
//           return {
//             value: each?.symptomes,
//             data: each,
//           };
//         });
//         setPrefilledObservations([
//           ...prefilledObservations,
//           ...observationOptions,
//         ]);
//       })
//       .catch((err) => console.log(err))
//       .finally(() => { });
//   }

//   const handleRemoveSymptoms = (id) => {
//     setSelectedSymptoms(selectedSymptoms?.filter((each) => each?.id != id));
//   };

//   const handleRemoveDiagnosis = (index) => {
//     const updatedRowStates = selectedDiagnosis;
//     setSelectedDiagnosis(updatedRowStates?.filter((e) => e.id != index));
//   };
//   const handleDiagnosisSearch = (params = {}) => {
//     setDiagnosisLoading(true);
//     axios
//       .get(`apiV1/symptomes-catlog/`, { params: { ...params } })
//       .then((res) => {
//         const options = res?.data?.map((each) => {
//           return {
//             value: each?.symptomes,
//             data: each,
//           };
//         });
//         setDiagnosisOptions(options);
//       })
//       .catch((err) => console.log(err))
//       .finally(() => {
//         setDiagnosisLoading(false);
//       });
//   };

//   const onDiagnosisSelect = (selectedValue) => {
//     if (selectedDiagnosis?.filter((item) => item?.id != selectedValue?.id)) {
//       setSelectedDiagnosis([...selectedDiagnosis, selectedValue]);
//     }
//     setDiagnosisField("");
//     setDiagnosisOptions([]);
//   };

//   useEffect(() => {
//     const debounceTimer = setTimeout(() => {
//       if (labTestFieldValue?.length > 2) {
//         handleLabTestSearch({ search: labTestFieldValue });
//       }
//     }, 300);

//     return () => clearTimeout(debounceTimer); // Clear the timer on unmount or when labTestFieldValue changes
//   }, [labTestFieldValue]);

//   const handleLabTestSearch = (params = {}) => {
//     axios
//       .get(`apiV1/lab-test-catlog/`, { params: { ...params } })
//       .then((res) => {
//         const options = res?.data?.map((each) => {
//           return {
//             value: each?.name,
//             data: each,
//           };
//         });
//         setLabTestOptions(options);
//       })
//       .catch((err) => console.log(err));
//   };
//   const onLabTestSelect = (selectedValue) => {
//   // Check if selectedValue or selectedValue.data is undefined
//   if (!selectedValue?.data) {
//     console.error('Invalid lab test selection:', selectedValue);
//     return;
//   }

//   // Check if lab test already exists by ID
//   const labTestExists = labTest.some(
//     test => test.id === selectedValue.data.id
//   );
  
//   // Check if lab test already exists by name (case-insensitive)
//   const labTestNameExists = labTest.some(
//     test => test.name && selectedValue.value && 
//             test.name.toLowerCase() === selectedValue.value.toLowerCase()
//   );
  
//   if (labTestExists || labTestNameExists) {
//     message.info('This diagnostic test is already added');
//     setLabTestFieldValue("");
//     return;
//   }
  
//   setLabTest([...labTest, selectedValue.data]);
//   setLabTestFieldValue("");
// };
//   const handleRemoveLabTest = (id) => {
//     setLabTest(labTest?.filter((e) => e?.id !== id));
//   };

//   const [fileLoading, setFileLoading] = useState(false);
//   const [followUpDateModal, setFollowUpDateModal] = useState(false);
//   const props = {
//     name: "file",
//     customRequest: (props) => {
//       const { file, onSuccess, onError, data } = props;
//       const key = data?.key;
//       if (file.size > 2 * 1024 * 1024) {
//         message.error("Enter file with size less than 2MB");
//         return; 
//       }
//       const formData = new FormData();
//       formData.append("file", file);
//       formData.append("folder", "prescription");
//       setFileLoading(true);
//       axios
//         .post("apiV1/upload-to-aws/", formData)
//         .then((response) => {
//           if (key == "symptom") {
//             setSymptomsFile([...symptomFile, response?.data]);
//           } else if (key == "summary") {
//             setSummaryFile([...summaryFile, response?.data]);
//           } else if (key == "findings") {
//             setFindingsFile([...findingsFile, response?.data]);
//           } else if (key == "diagnosis") {
//             setDiagnosisFile([...diagnosisFile, response?.data]);
//           } else if (key == "files") {
//             setFiles([...files, response?.data]);
//           } else if (key == "advice") {
//             setAdviceFile([...adviceFile, response?.data]);
//           } else if (key == "instruction") {
//             setInstructionFile([...instructionFile, response?.data]);
//           }
//           message.success(`${file.name} file uploaded successfully`);
//           onSuccess();
//         })
//         .catch((error) => {
//           message.error(`${file.name} file upload failed.`);
//           onError(error);
//         })
//         .finally(() => setFileLoading(false));
//     },
//   };

//   useEffect(() => {
//     if (symptoms?.length === 0) {
//       const symptomsTagList = JSON.parse(
//         localStorage.getItem("symptoms-taglist")
//       );
//       const newSymptomsTagList = [...new Set(symptomsTagList)];
//       setSymptomsTagList(newSymptomsTagList);
//       localStorage.setItem(
//         "symptoms-taglist",
//         JSON.stringify(newSymptomsTagList)
//       );
//     }
//     if (summaries?.length === 0) {
//       const summaryTagList = JSON.parse(
//         localStorage.getItem("summary-taglist")
//       );
//       const newSummaryTagList = [...new Set(summaryTagList)];
//       if (newSummaryTagList?.length > 5) {
//         newSummaryTagList.shift();
//       }

//       setSummaryTagList(newSummaryTagList);
//       localStorage.setItem(
//         "summary-taglist",
//         JSON.stringify(newSummaryTagList)
//       );
//     }

//     if (findings?.length === 0) {
//       const findingsTagList = JSON.parse(
//         localStorage.getItem("findings-taglist")
//       );
//       const newFindingsTagList = [...new Set(findingsTagList)];

//       if (newFindingsTagList?.length > 5) {
//         newFindingsTagList.shift();
//       }

//       setFindingsTagList(newFindingsTagList);
//       localStorage.setItem(
//         "findings-taglist",
//         JSON.stringify(newFindingsTagList)
//       );
//     }
//     if (diagnosis?.length === 0) {
//       const diagnosisTagList = JSON.parse(
//         localStorage.getItem("diagnosis-taglist")
//       );
//       const newDiagnosisTagList = [...new Set(diagnosisTagList)];

//       setDiagnosisTagList(newDiagnosisTagList);
//       localStorage.setItem(
//         "diagnosis-taglist",
//         JSON.stringify(newDiagnosisTagList)
//       );
//     }
//     if (advice?.length === 0) {
//       const adviceTagList = JSON.parse(localStorage.getItem("advice-taglist"));
//       const newAdviceTagList = [...new Set(adviceTagList)];

//       setAdviceTagList(newAdviceTagList);
//       localStorage.setItem("advice-taglist", JSON.stringify(newAdviceTagList));
//     }
//     if (instruction?.length === 0) {
//       const instructionTagList = JSON.parse(
//         localStorage.getItem("instruction-taglist")
//       );
//       const newInstructionTafList = [...new Set(instructionTagList)];

//       setInstructionTagList(newInstructionTafList);
//       localStorage.setItem(
//         "instruction-taglist",
//         JSON.stringify(newInstructionTafList)
//       );
//     }
//   }, []);

//   // ==================== INVESTIGATION USEEFFECTS ====================

//   // Load investigation templates when branch changes
//   useEffect(() => {
//     if (dataValue?.dataState?.selectedBranch) {
//       loadAllInvestigationTemplates();
//     }
//   }, [dataValue?.dataState?.selectedBranch]);

//   // Ensure there's always at least one empty row available
//   useEffect(() => {
//     const hasEmptyRow = investigations.some(inv =>
//       !inv.parameter || inv.parameter.trim() === ''
//     );

//     if (investigations.length === 0 || !hasEmptyRow) {
//       const newInvestigation = {
//         id: Date.now() + Math.random(),
//         parameter: '',
//         result: '',
//         unit: '',
//         ref_range: '',
//         isNewParameter: true,
//         backendId: null
//       };

//       if (investigations.length === 0) {
//         // First row
//         setInvestigations([newInvestigation]);
//       } else if (!hasEmptyRow) {
//         // Add another empty row
//         setInvestigations(prev => [...prev, newInvestigation]);
//       }
//     }
//   }, [investigations.length]);

//   // Investigations will be saved only when prescription is submitted
//   // No auto-save, just like medicines

//   // ==================== END INVESTIGATION USEEFFECTS ====================

//   // Investigation validation function (ref_range is optional)
//   const isInvestigationRowIncomplete = (investigation) => {
//     const { parameter, result, unit } = investigation;
//     const filledFields = [parameter, result, unit].filter(field => field && field.trim());

//     // If some fields are filled but not all required fields, it's incomplete
//     // ref_range is optional and not required for completion
//     return filledFields.length > 0 && filledFields.length < 3;
//   };

//   // Medicine validation function
//   const isMedicineIncomplete = (medicine) => {
//     const requiredFields = [
//       medicine?.drug_name,
//       medicine?.type,
//       medicine?.frequency,
//       medicine?.Intake,
//       medicine?.durationNumber,
//       medicine?.duration
//     ];

//     const filledFields = requiredFields.filter(field => {
//       if (field === null || field === undefined) return false;
//       const stringValue = field.toString().trim();
//       return stringValue.length > 0;
//     });

//     // If some fields are filled but not all required fields, it's incomplete
//     return filledFields.length > 0 && filledFields.length < requiredFields.length;
//   };

//   const referDoctor = () => {
//     const doctor = dataValue?.dataState?.selectedDoctorDetails;
//     const formValue = {
//       patient_name: patient?.first_name,
//       patient_contact: patient?.contact,
//       referred_doctor_name: referredDoctor?.name,
//       clinic_address: referredDoctor?.clinic_address,
//       specialty: referredDoctor?.specialty,
//       doctor_name: `Dr. ${[
//         doctor?.first_name || "",
//         doctor?.middle_name || "",
//         doctor?.last_name || "",
//       ]
//         .filter(Boolean)
//         .join(" ")}`,
//     };
//     axios
//       .post(`/apiV1/doctor-referral-message/`, formValue)
//       .then((res) => {
//         message.success(`Doctor referred successfully!`);
//       })
//       .catch((error) => {
//         message.error(
//           error?.response?.data?.message ?? "Error in referring doctor!"
//         );
//       });
//   };

//   const saveNewInvestigationsToCatalog = async () => {
//     const branchId = dataValue?.dataState?.selectedBranch;
//     if (!branchId) {
//       console.error('❌ No branch ID found for saving investigations');
//       return;
//     }

//     // Filter only new and complete investigations
//     const newInvestigations = investigations
//       .filter(inv =>
//         inv.isNewParameter &&
//         inv.parameter?.trim() &&
//         inv.unit?.trim() &&
//         inv.ref_range?.trim()
//       )
//       .map(inv => ({
//         parameter: capitalizeFirstLetter(inv.parameter),
//         unit: inv.unit,
//         ref_range: inv.ref_range,
//         branch: branchId,
//         result: inv.result || ""  // Ensure result is always a string
//       }));

//     if (newInvestigations.length === 0) {
//       console.log('No new investigations to save');
//       return;
//     }

//     console.log('📤 Attempting to save new investigations:', newInvestigations);

//     try {
//       const response = await axios.post(
//         'https://apidemo.welldonehealth.in/apiV1/investigation-catalog/',
//         newInvestigations,
//         {
//           headers: {
//             'Content-Type': 'application/json',
//             'Accept': 'application/json'
//           }
//         }
//       );

//       console.log('Successfully saved new investigations:', response.data);
//       await loadAllInvestigationTemplates(); // Refresh the list
//       return response.data;
//     } catch (error) {
//       console.error('Failed to save investigations:', {
//         status: error.response?.status,
//         data: error.response?.data,
//         message: error.message
//       });
//       throw error; // Re-throw to handle in the calling function
//     }
//   };

//   const onSubmit = async (print = false, addTranslation = false) => {
//     // Validate investigations before submission
//     const incompleteInvestigations = investigations.filter(inv => isInvestigationRowIncomplete(inv));
//     if (incompleteInvestigations.length > 0) {
//       console.log(`Found ${incompleteInvestigations.length} incomplete investigation rows - these will be ignored`);
      
//       // Show info message but continue with submission
//       message.info(`Some investigations are incomplete`, 4);
//     }

//     // Validate medicine fields before submission
//     const incompleteMedicines = prescription.filter(med => {
//       return !med.drug_name || !med.frequency || !med.Intake || 
//              !med.durationNumber || !med.duration;
//     });

//     if (incompleteMedicines.length > 0) {
//       message.error("Cannot submit prescription. Please complete all medicine fields.");
//       setSubmitLoading(false);
//       return;
//     }

//     const prescriptionDetails = getMinimisedPrescription();
//     setSubmitLoading(true);
//     let translatedPrescription = prescriptionDetails.prescription;
//     let translatedAdvice = prescriptionDetails.advice;
//     let translatedInstruction = prescriptionDetails.instruction;

//     // Only perform translation if addTranslation is true
//     if (addTranslation) {
//       console.log("Translation enabled, attempting to translate content...");

//       // Enhanced error handling for translation with network error handling
//       try {
//         const translated = await getAllTranslated(
//           prescriptionDetails.prescription,
//           prescriptionDetails?.instruction,
//           prescriptionDetails?.advice,
//           settings?.language ?? "en"
//         );

//         // More robust validation of translated response
//         if (translated && typeof translated === 'object') {
//           // Only update if the translated values exist and are valid
//           if (translated.prescription !== undefined && translated.prescription !== null) {
//             translatedPrescription = translated.prescription;
//           }
//           if (translated.advice !== undefined && translated.advice !== null) {
//             translatedAdvice = translated.advice;
//           }
//           if (translated.instruction !== undefined && translated.instruction !== null) {
//             translatedInstruction = translated.instruction;
//           }
//         }
//         console.log("Translation completed successfully");
//       } catch (err) {
//         // Enhanced error logging and graceful fallback for network issues
//         const isNetworkError = err.code === 'ERR_NETWORK' || err.message === 'Network Error';
//         const isCorsError = err.message?.includes('CORS') || err.config?.url?.includes('prescription-translator');

//         console.warn("Translation failed, proceeding with original content:", {
//           error: err.message || err,
//           errorCode: err.code,
//           isNetworkError,
//           isCorsError,
//           language: settings?.language,
//           hasOriginalPrescription: !!prescriptionDetails.prescription,
//           hasOriginalAdvice: !!prescriptionDetails.advice,
//           hasOriginalInstruction: !!prescriptionDetails.instruction
//         });

//         // Show user-friendly message for network issues
//         if (isNetworkError || isCorsError) {
//           console.info("Translation service is temporarily unavailable, using original content");
//         }
//       }
//     } else {
//       console.log("Translation disabled, using original content");
//     }

//     const body = getPrescriptionBody({
//       appointment_number: patient?.appointment_number,
//       patient: patient,
//       prescriptionDetails: {
//         ...prescriptionDetails,
//         prescription: translatedPrescription,
//         advice: translatedAdvice,
//         instruction: translatedInstruction,
//       },
//       date: format("D MMMM, YYYY"),
//       selectedDoctorDetails: selectedDoctorDetails,
//       selectedBranchDetails: selectedBranchDetails,
//       setting: settings,
//     });

//     const { selectedDoctor } = dataValue?.dataState;
//     let formValue = {
//       doctor: selectedDoctor,
//       patient: patient?.id,
//       medicine_ids: prescriptionIds,
//       symptoms_ids: selectedSymptoms?.map((each) => each?.id),
//       lab_test_ids: labTest?.map((each) => each?.id),
//       appointment: patient?.appointment_id,
//       appointment_number: patient?.appointment_number,
//       prescription_source_code: body,
//     };
//     let prescriptionData = {
//       symptoms: selectedSymptoms?.map((each) => each?.symptomes),
//       symptom_ids: selectedSymptoms?.map((each) => each?.id),
//       symptom_file: symptomFile,
//       symptom_with_severity: selectedSymptoms?.map((each) => {
//         const severityData = symptomSeverityData[each?.id];
//         return `${each?.symptomes || ""} ${severityData
//           ? `(${severityData?.facing_since
//             ? `Suffering since ${severityData.facing_since} days`
//             : ""
//           }${severityData?.note ? `, ${severityData.note}` : ""}${severityData?.severity ? `, ${severityData.severity}` : ""
//           })`
//           : ""
//           }`;
//       }),
//       symptom_severity_data: symptomSeverityData,
//       // Structured params per symptom for backend consumption
//       symptoms_params: (selectedSymptoms || []).map((each) => {
//         const id = each?.id;
//         const data = id != null ? symptomSeverityData?.[id] : undefined;
//         return {
//           id,
//           note: data?.note ?? "",
//           severity: data?.severity ?? "",
//           facing_since: data?.facing_since ?? null,
//           name: each?.symptomes || each?.label || each?.name || "",
//         };
//       }),
//       summary: summaries,
//       summary_file: summaryFile,
//       observation: findings, // Updated from observations
//       observation_file: findingsFile, // Updated from observationFile
//       diagnosis: selectedDiagnosis?.map((each) => each?.symptomes),
//       diagnosis_ids: selectedDiagnosis?.map((each) => each?.id),
//       diagnosis_file: diagnosisFile,
//       prescription: prescriptionDetails.prescription,
//       files: files,
//       advice: prescriptionDetails.advice,
//       advice_file: adviceFile,
//       instruction: prescriptionDetails.instruction,
//       instruction_file: instructionFile,
//       lab_test: labTest,
//       investigations: investigations?.filter(inv => inv.parameter && inv.parameter.trim()).map(inv => ({
//         parameter: capitalizeFirstLetter(inv.parameter),
//         result: inv.result,
//         unit: inv.unit
//         // ref_range excluded from save
//       })),
//       vital_sign: vitalSign,
//       followup_note: followupNote,
//       medicinalNote: prescriptionDetails.medicinalNote,
//     };

//     if (!selectedFollowUp) {
//       prescriptionData["next_follow_up"] = null;
//     }
//     else if (selectedFollowUp !== -1) {
//       prescriptionData["next_follow_up"] = add(selectedFollowUp, "day")
//         .format("YYYY-MM-DD");
//     } else {
//       prescriptionData["next_follow_up"] = selectedDate.format("YYYY-MM-DD");
//     }
//     formValue.prescription = prescriptionData;

//     try {
//       console.log('📤 Submitting prescription with POST request...');
//       const res = await axios.post(`https://apidemo.welldonehealth.in/apiV1/prescription/`, formValue);
//       console.log('Prescription POST request successful:', res.status);
      
//       // Clear draft after successful submission
//       clearLocalDraft();
      
//       try {
//         await axios.put(`https://apidemo.welldonehealth.in/apiV1/appointment/${patient?.appointment_id}/`, {
//           is_prescription_generated: true,
//           is_accepted: true,
//         });

//         if (print) {
//           handlePrint(prescriptionDetails, {
//             translatedPrescription,
//             translatedAdvice,
//             translatedInstruction,
//           });
//         }
//         if (referredDoctor) {
//           referDoctor();
//         }
        
//         // Show success message after all operations are complete
//         message.success("Prescription Created Successfully!");
        
//         setPreviewModal(false);
//         setPrescriptionGeneratedModal(true);
//       } catch (err) {
//         console.error("Error updating appointment:", err);
//         message.error(
//           err?.response?.data?.message ?? "Failed to update appointment status"
//         );
//       }
//     } catch (err) {
//       // Enhanced error handling for prescription creation
//       const isNetworkError = err.code === 'ERR_NETWORK' || err.message === 'Network Error';
//       const isCorsError = err.message?.includes('CORS');

//       console.error("Prescription creation failed:", {
//         error: err.message || err,
//         errorCode: err.code,
//         isNetworkError,
//         isCorsError,
//         responseStatus: err.response?.status,
//         responseData: err.response?.data
//       });

//       if (err.response?.data?.message?.includes("limit")) {
//         setLimitExceedModal(true);
//       } else if (isNetworkError || isCorsError) {
//         message.error("Network connection issue. Please check your connection and try again.");
//       } else {
//         message.error(
//           err?.response?.data?.message ?? "Something went wrong while creating prescription!"
//         );
//       }
//     } finally {
//       setSubmitLoading(false);
//     }
//   };
//   const saveAsTemplate = (title) => {
//     setTemplateLoading(true);
//     const formData = {
//       template_name: title,
//       doctor: selectedDoctor,
//       medicine: prescriptionIds,
//       symptoms: selectedSymptoms?.map((each) => each?.id),
//       diagnosis: selectedDiagnosis?.map((each) => each?.id),
//       summary: summaries?.toString(),
//       lab_test: labTest?.map((each) => each?.id),
//       advice: advice?.toString(),
//       instruction: instruction?.toString(),
//       observation_str: [findings], // Updated from observations
//     };
//     axios
//       .post(`/apiV1/prescription-template/`, formData)
//       .then(() => {
//         message.success("Template saved successfully!");
//         setTemplateAdded(true);
//         setNameModal(false);
//       })
//       .catch((err) => {
//         message.error(err?.response?.data?.message ?? "Something went wrong!");
//       })
//       .finally(() => {
//         setTemplateLoading(false);
//       });
//   };

//   const [medicineTemplateLoading, setMedicineTemplateLoading] = useState(false);

//   const saveAsMedicineTemplate = async (title) => {
//   setMedicineTemplateLoading(true);
//   try {
//     // First check if group name already exists
//     const existingTemplates = await axios.get(`/apiV1/prescription-template/`, {
//       params: {
//         doctor: selectedDoctor,
//         is_medicine_template: true
//       }
//     });
    
//     const isDuplicate = existingTemplates.data.some(
//       template => template.template_name.toLowerCase() === title.toLowerCase()
//     );
    
//     if (isDuplicate) {
//       message.error("Group name already exists. Please use a different name.");
//       setMedicineTemplateLoading(false);
//       return;
//     }

//     // Proceed with saving if no duplicates found
//     const formData = {
//       template_name: title,
//       doctor: selectedDoctor,
//       medicine: prescriptionIds,
//       is_medicine_template: true,
//     };
    
//     await axios.post(`/apiV1/prescription-template/`, formData);
//     message.success("Template saved successfully!");
//     setMedicineNameModal(false);
//   } catch (err) {
//     message.error(err?.response?.data?.message ?? "Something went wrong!");
//   } finally {
//     setMedicineTemplateLoading(false);
//   }
// };

//   // ==================== INVESTIGATION SYSTEM ====================

//   // Load all investigation templates from backend
//   const loadAllInvestigationTemplates = async () => {
//     try {
//       const branchId = dataValue?.dataState?.selectedBranch;
//       if (!branchId) {
//         setAllInvestigationTemplates([]);
//         return;
//       }

//       console.log(`🔍 Loading investigation templates from backend for branch: ${branchId}`);

//       const response = await axios.get('https://apidemo.welldonehealth.in/apiV1/investigation-catalog/', {
//         params: {
//           branch: branchId  // Branch in query params for GET
//         }
//       });

//       if (response.data && Array.isArray(response.data)) {
//         // Capitalize parameter names in templates
//         const capitalizedTemplates = response.data.map(template => ({
//           ...template,
//           parameter: capitalizeFirstLetter(template.parameter)
//         }));
//         setAllInvestigationTemplates(capitalizedTemplates);
//         console.log(`✅ Loaded ${capitalizedTemplates.length} investigation templates from backend`);
//       } else {
//         setAllInvestigationTemplates([]);
//         console.log(`⚠️ No investigation templates found in backend response`);
//       }
//     } catch (error) {
//       // Set empty array to prevent UI errors
//       setAllInvestigationTemplates([]);
//       console.log(`❌ Failed to load investigation templates from backend:`, error.message);

//       // Silently handle the error - don't show UI message
//     }
//   };

//   const searchInvestigationTemplates = async (searchTerm) => {
//     if (!searchTerm || searchTerm.length < 2) {
//       setInvestigationOptions([]);
//       return;
//     }

//     const branchId = dataValue?.dataState?.selectedBranch;
//     if (!branchId) {
//       console.error('❌ No branch ID for investigation search');
//       return [];
//     }

//     console.log(`🔍 Searching investigations: "${searchTerm}" for branch ${branchId}`);

//     try {
//       const response = await axios.get('https://apidemo.welldonehealth.in/apiV1/investigation-catalog/', {
//         params: {
//           branch: branchId,  // Branch in query params for GET
//           search: searchTerm
//         }
//       });

//       console.log('🔍 Search results:', response.data);

//       const data = response.data || [];
//       if (Array.isArray(data)) {
//         // Create dropdown options
//         const options = data.map((item) => ({
//           value: capitalizeFirstLetter(item.parameter),
//           label: `${capitalizeFirstLetter(item.parameter)}${item.unit ? ` (${item.unit})` : ''}${item.ref_range ? ` [${item.ref_range}]` : ''}`,
//           data: { ...item, parameter: capitalizeFirstLetter(item.parameter) }
//         }));
//         setInvestigationOptions(options);
//         console.log(`✅ Found ${options.length} investigations from backend for "${searchTerm}"`);
//       }
//       return data;
//     } catch (error) {
//       console.error('❌ Search failed:', {
//         status: error.response?.status,
//         data: error.response?.data,
//         url: error.config?.url
//       });

//       // Fallback to local search
//       const filtered = allInvestigationTemplates.filter(item =>
//         item.parameter.toLowerCase().includes(searchTerm.toLowerCase())
//       );

//       const options = filtered.map((item) => ({
//         value: capitalizeFirstLetter(item.parameter),
//         label: `${capitalizeFirstLetter(item.parameter)}${item.unit ? ` (${item.unit})` : ''}${item.ref_range ? ` [${item.ref_range}]` : ''}`,
//         data: { ...item, parameter: capitalizeFirstLetter(item.parameter) }
//       }));

//       setInvestigationOptions(options);
//       console.log(`📋 Found ${options.length} investigations from local cache for "${searchTerm}"`);
//       return []; // Return empty array on error
//     }
//   };

//   // Find existing template by parameter name
//   const findExistingTemplate = (parameterName) => {
//     return allInvestigationTemplates.find(template =>
//       template.parameter.toLowerCase() === parameterName.toLowerCase()
//     );
//   };

//   // Helper function to check if investigation row is incomplete
//   const isInvestigationIncomplete = (investigation) => {
//     const hasAnyValue = investigation.parameter?.trim() ||
//       investigation.result?.trim() ||
//       investigation.unit?.trim() ||
//       investigation.ref_range?.trim();

//     if (!hasAnyValue) return false; // Empty row is OK

//     // If any field has value, all fields must be filled
//     return !(investigation.parameter?.trim() &&
//       investigation.result?.trim() &&
//       investigation.unit?.trim() &&
//       investigation.ref_range?.trim());
//   };

//   // Helper function to capitalize first letter
//   const capitalizeFirstLetter = (str) => {
//     if (!str) return str;
//     return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
//   };

//   // Update investigation field with smart backend integration
//   const updateInvestigation = (id, field, value) => {
//     // Capitalize parameter names
//     const processedValue = field === 'parameter' ? capitalizeFirstLetter(value) : value;

//     setInvestigations(prev => prev.map(inv =>
//       inv.id === id ? { ...inv, [field]: processedValue } : inv
//     ));

//     // Smart template detection when parameter is typed
//     if (field === 'parameter' && value.trim()) {
//       const existingTemplate = findExistingTemplate(value.trim());
//       if (existingTemplate) {
//         // Mark as existing and populate template data (except result)
//         setInvestigations(prev => prev.map(inv =>
//           inv.id === id ? {
//             ...inv,
//             parameter: existingTemplate.parameter,
//             result: inv.result || '', // Keep current result, don't overwrite
//             unit: existingTemplate.unit || '',
//             ref_range: existingTemplate.ref_range || '',
//             isNewParameter: false,
//             templateId: existingTemplate.id
//           } : inv
//         ));
//       } else {
//         // Mark as new parameter
//         setInvestigations(prev => prev.map(inv =>
//           inv.id === id ? { ...inv, isNewParameter: true, templateId: null } : inv
//         ));
//       }
//     }

//     // Only ensure empty row when parameter field is being filled (not on every field update)
//     if (field === 'parameter' && value.trim()) {
//       setTimeout(() => ensureEmptyRow(), 100);
//     }
//   };

//   // Ensure there's always exactly one empty row available
//   const ensureEmptyRow = () => {
//     setInvestigations(prev => {
//       // Count completely empty rows
//       const emptyRows = prev.filter(inv =>
//         (!inv.parameter || inv.parameter.trim() === '') &&
//         (!inv.result || inv.result.trim() === '') &&
//         (!inv.unit || inv.unit.trim() === '') &&
//         (!inv.ref_range || inv.ref_range.trim() === '')
//       );

//       // If no empty rows, add exactly one
//       if (emptyRows.length === 0) {
//         const newInvestigation = {
//           id: Date.now() + Math.random(),
//           parameter: '',
//           result: '',
//           unit: '',
//           ref_range: '',
//           isNewParameter: true,
//           backendId: null
//         };
//         return [...prev, newInvestigation];
//       }

//       // If more than one empty row, keep only one
//       if (emptyRows.length > 1) {
//         const nonEmptyRows = prev.filter(inv =>
//           (inv.parameter && inv.parameter.trim() !== '') ||
//           (inv.result && inv.result.trim() !== '') ||
//           (inv.unit && inv.unit.trim() !== '') ||
//           (inv.ref_range && inv.ref_range.trim() !== '')
//         );
//         return [...nonEmptyRows, emptyRows[0]]; // Keep only first empty row
//       }

//       // Exactly one empty row exists - perfect
//       return prev;
//     });
//   };

//   // Handle Enter key press to add new investigation row
//   const handleInvestigationEnterKey = (currentId) => {
//     const currentInvestigation = investigations.find(inv => inv.id === currentId);

//     // Only ensure empty row if current row has some content
//     if (currentInvestigation && currentInvestigation.parameter && currentInvestigation.parameter.trim()) {
//       setTimeout(() => ensureEmptyRow(), 100);
//     }
//   };

//   // Handle dropdown selection
//   const handleInvestigationSelect = (investigationId, selectedOption) => {
//     const templateData = selectedOption.data;

//     setInvestigations(prev => prev.map(inv =>
//       inv.id === investigationId ? {
//         ...inv,
//         parameter: capitalizeFirstLetter(templateData.parameter),
//         result: '', // Always empty - user enters current patient's result
//         unit: templateData.unit || '',
//         ref_range: templateData.ref_range || '',
//         isNewParameter: false,
//         templateId: templateData.id
//       } : inv
//     ));

//     // Ensure there's always an empty row available after template selection
//     setTimeout(() => ensureEmptyRow(), 100);

//     message.success(`Loaded template: ${templateData.parameter}`);
//   };

//   // Remove investigation
//   const removeInvestigation = (id) => {
//     setInvestigations(prev => {
//       // Don't remove if it's the last one
//       if (prev.length <= 1) {
//         // Reset the last one instead of removing
//         return [{
//           id: Date.now(),
//           parameter: '',
//           result: '',
//           unit: '',
//           ref_range: '',
//           isNewParameter: true,
//           backendId: null
//         }];
//       }
//       return prev.filter(inv => inv.id !== id);
//     });
//   };

//   // Investigations are saved as part of main prescription data
//   // No separate API save needed, just like medicines

//   // ==================== END INVESTIGATION SYSTEM ====================

//   const handleSearchPatient = (params = {}) => {
//     setPatientLoading(true);
//     axios
//       .get(`/apiV1/patient-basic-info/`, { params: { ...params } })
//       .then((res) => {
//         setPatientList(res?.data?.result);
//       })
//       .catch((err) => {
//         message.error(err?.response?.data?.message ?? "Something went wrong!");
//       })
//       .finally(() => {
//         setPatientLoading(false);
//       });
//   };

//   function updateVitals(values) {
//     let newValues = {
//       ...values,
//       referred_by: vitalSign?.referred_by,
//       medical_history: vitalSign?.medical_history,
//     };
//     setVitalSign({ ...newValues });
//     axios
//       .put(`apiV1/patient/${patient?.id}/`, newValues)
//       .then((response) => {
//         message.success("Vitals updated successfully!");
//         setShowDetails(false);
//         fetchVitals();
//       })
//       .catch((error) => {
//         message.error(
//           error?.response?.data?.message ?? "Something went wrong!"
//         );
//       });
//   }

//   function editVitals() {
//     setShowDetails(true);
//     vitalsForm.setFieldsValue({
//       ...vitalSign,
//     });
//   }

//   const columns = [
//     {
//       title: "Name",
//       key: "Name",
//       render: (data) => (
//         <span>
//           <Avatar>{data?.first_name?.substring(0, 1)}</Avatar>
//           <span className="pl-2">
//             {" "}
//             {data?.first_name ?? "" + " " + data?.last_name ?? ""}
//           </span>
//         </span>
//       ),
//     },
//     {
//       title: "Gender",
//       key: "gender",
//       dataIndex: "gender",
//       render: (data) => <span className="text-capitalize">{data}</span>,
//     },
//     {
//       title: "Age",
//       key: "age",
//       dataIndex: "age",
//     },
//     {
//       title: " ",
//       key: "action",
//       render: (data) => (
//         <Button
//           onClick={() => {
//             setPatient(data);
//             setPatientModal(false);
//           }}
//           type="primary"
//           shape="circle"
//           icon={<RightOutlined />}
//         />
//       ),
//     },
//   ];

//   const getHistoryItems = () => {
//     const arr = [];
//     for (let i = 0; i < history?.length; i++) {
//       let obj = {
//         key: i + 1,
//         label: moment(history[i]?.created_at).format("Do MMMM, YYYY"),
//         style: {
//           marginBottom: 24,
//           borderRadius: 10,
//           border: "none",
//         },
//       };
//       let children = null;
//       let { prescription } = history[i];
//       if (
//         history[i]?.prescription &&
//         typeof history[i]?.prescription === "object"
//       ) {
//         children = (
//           <PrescriptionPreview
//             patient={patient}
//             doctor={dataValue?.dataState?.selectedDoctorDetails}
//             vitalSigns={prescription?.vital_sign}
//             diagnosis={prescription?.diagnosis}
//             summary={prescription?.summary}
//             prescription={prescription?.prescription ?? []}
//             clinicDetails={dataValue?.dataState?.selectedBranchDetails}
//             instruction={prescription?.instruction}
//             tests={prescription?.lab_test?.map((e) => e?.name)}
//             investigations={prescription?.investigations || []}
//             revisit={prescription?.next_follow_up || "No Follow Up"}
//             advice={prescription?.advice}
//             followupNote={prescription?.followup_note}
//             date={dayjs(history[i]?.created_at).format("D MMMM, YYYY")}
//             {...settings}
//           />
//         );
//       } else {
//         children = <span>No Data Found</span>;
//       }
//       obj.children = children;
//       arr.push(obj);
//     }
//     return arr;
//   };

//   const fetchPrescriptionHistory = (params = {}) => {
//     axios
//       .get(`apiV1/prescription/`, { params: { ...params } })
//       .then((res) => {
//         if (res.data.length > 0) {
//           setHistory(res?.data);
//         } else {
//           setNoData(true);
//         }
//       })
//       .catch((err) => {
//         message.error(err?.response?.data?.message ?? "Something Went Wrong!");
//       });
//   };

//   const onAddNewDrugDrawerClose = () => {
//     setOpenDrawer(false);
//     addNewDrugForm.resetFields();
//   };

//   // Validate a specific section of the form
//   const validateSection = (section) => {
//     // Get current form state
//     const formState = {
//       summaryField,
//       findingsField, // Updated from observationField
//       diagnosisField,
//       symptomFieldValue,
//       prescription,
//       selectedDate,
//       selectedFollowUp,
//       days,
//       adviceField,
//       instructionField
//     };

//     // Use imported validation module
//     return validateSectionModule(section, formState);
//   };

//   // For backwards compatibility with older code
//   const validateStep = () => {
//     // Use imported validateAllSections function
//     const formState = {
//       summaryField,
//       findingsField, // Updated from observationField
//       diagnosisField,
//       symptomFieldValue,
//       prescription,
//       selectedDate,
//       selectedFollowUp,
//       days,
//       adviceField,
//       instructionField
//     };

//     return validateAllSections(formState);
//   };

//   const handleAddSymptom = (source, symptomText = null) => {
//     let formData = new FormData();
//     formData.append("status", true);
//     formData.append("branch", dataValue?.dataState?.selectedBranch);
//     formData.append("symptomes", symptomText);
//     formData.append("is_diagnosis", source !== "Symptom");
//     axios
//       .post(`/apiV1/symptomes-catlog/`, formData)
//       .then((response) => {
//         message.success(`${source} added successfully!`);
//         setNewSymptom("");
//         setNewDiagnosis("");
//         if (source === "Symptom") {
//           onSymptomSelect(response?.data?.symptomes, { data: response?.data });
//         } else {
//           onDiagnosisSelect(response?.data, { data: response?.data });
//         }
//       })
//       .catch((error) => {
//         message.error(
//           error?.response?.data?.message ?? "Something went wrong!"
//         );
//       });
//   };
//   let observationSuggestions = _.groupBy(
//     prefilledObservations ?? [],
//     (e) => e.data.symptomes_fk
//   );
//   let diagnosisSuggestions = _.groupBy(
//     prefilledDiagnosis ?? [],
//     (e) => e.data.symptomes_fk
//   );

//   function getMinimisedPrescription() {
//     return {
//       vital_sign: vitalSign,
//       diagnosis: selectedDiagnosis?.map((each) => each?.symptomes),
//       summary: summaries,
//       prescription: prescription,
//       instruction: instruction,
//       lab_test: labTest,
//       investigations: investigations?.filter(inv => inv.parameter && inv.parameter.trim()).map(inv => ({
//         parameter: capitalizeFirstLetter(inv.parameter),
//         result: inv.result,
//         unit: inv.unit
//         // ref_range excluded from preview
//       })),
//       next_follow_up: days
//         ? `After ${days} days`
//         : `On ${selectedDate?.format("DD MMM YYYY")}`,
//       advice: advice,
//       observation: findings, // Updated from observations
//       symptoms: selectedSymptoms?.map((each) => {
//         const severityData = symptomSeverityData[each?.id];
//         return `${each?.symptomes || ""} ${severityData
//           ? `(${severityData?.facing_since
//             ? `Suffering since ${severityData.facing_since} days`
//             : ""
//           }${severityData?.note ? `, ${severityData.note}` : ""}${severityData?.severity ? `, ${severityData.severity}` : ""
//           })`
//           : ""
//           }`;
//       }),
//       followup_note: followupNote,
//       medicinalNote: medicinalNote.note,
//     };
//   }

//   function handlePrintAndSave() {
//     onSubmit(true, false);
//   }
//   async function handlePrint(prescriptionDetails, translations) {
//     const { translatedPrescription, translatedAdvice, translatedInstruction } =
//       translations;
//     printPrescription({
//       appointment_number: patient?.appointment_number,
//       patient: patient,
//       prescriptionDetails: {
//         ...prescriptionDetails,
//         prescription: translatedPrescription,
//         advice: translatedAdvice,
//         instruction: translatedInstruction,
//       },
//       date: format("D MMMM, YYYY"),
//       selectedDoctorDetails: selectedDoctorDetails,
//       selectedBranchDetails: selectedBranchDetails,
//       settings: settings,
//     });
//   }
//   function handleSelectFollowUp(value) {
//     setSelectedFollowUp(value);
//     if (value == -1) {
//       setFollowUpDateModal(true);
//     }
//   }

//   // Function to save new findings to backend
//   const saveFindingToBackend = async (findingText) => {
//     try {
//       // Get branch ID from localStorage
//       const branchId = localStorage.getItem('selectedBranch') || dataValue?.dataState?.selectedBranch;
      
//       if (!branchId) {
//         console.error('Branch ID not found in localStorage');
//         return;
//       }

//       const payload = {
//         symptomes: findingText,
//         branch: parseInt(branchId),
//         is_observation: true
//       };

//       await axios.post('https://apidemo.welldonehealth.in/apiV1/symptomes-catlog/', payload);
//       console.log('Finding saved to backend successfully');
//     } catch (error) {
//       console.error('Failed to save finding to backend:', error);
//       // Don't show error to user as it's not critical
//     }
//   };

//   const saveFindings = (e) => {
//     e.preventDefault();
//     const val = (findingsField || '').trim();
//     if (!val) return;
//     const exists = (findings || []).some((s) => (s || '').trim().toLowerCase() === val.toLowerCase());
//     if (exists) {
//       message.info('Finding already added');
//       setFindingsField("");
//       return;
//     }
//     // Add unique finding
//     const nextFindings = [...findings, val];
//     setFindings(nextFindings);
    
//     // Save to backend
//     saveFindingToBackend(val);
    
//     // Persist merged unique tag list (if taglist provided)
//     const merged = [...nextFindings, ...((findingsTagList || []))].map(s => (s || '').trim()).filter(Boolean);
//     const uniqueMerged = Array.from(new Set(merged));
//     localStorage.setItem("findings-taglist", JSON.stringify(uniqueMerged));
//     setFindingsField("");
//   };

//   // Function to save new observations to backend
//   const saveObservationToBackend = async (observationText) => {
//     try {
//       // Get branch ID from localStorage
//       const branchId = localStorage.getItem('selectedBranch') || dataValue?.dataState?.selectedBranch;
      
//       if (!branchId) {
//         console.error('Branch ID not found in localStorage');
//         return;
//       }

//       const payload = {
//         symptomes: observationText,
//         branch: parseInt(branchId),
//         is_observation: true
//       };

//       await axios.post('https://apidemo.welldonehealth.in/apiV1/symptomes-catlog/', payload);
//       console.log('Observation saved to backend successfully');
//     } catch (error) {
//       console.error('Failed to save observation to backend:', error);
//       // Don't show error to user as it's not critical
//     }
//   };

//   const saveObservation = (e) => {
//     e.preventDefault();
//     const val = (observationField || '').trim();
//     if (!val) return;
//     const exists = (observations || []).some((s) => (s || '').trim().toLowerCase() === val.toLowerCase());
//     if (exists) {
//       message.info('Observation already added');
//       setObservationField("");
//       return;
//     }
//     // Add unique observation
//     const nextObservations = [...observations, val];
//     setObservations(nextObservations);
    
//     // Save to backend
//     saveObservationToBackend(val);
    
//     // Persist merged unique tag list (if taglist provided)
//     const merged = [...nextObservations, ...((observationTagList || []))].map(s => (s || '').trim()).filter(Boolean);
//     const uniqueMerged = Array.from(new Set(merged));
//     localStorage.setItem("observation-taglist", JSON.stringify(uniqueMerged));
//     setObservationField("");
//   };

//   const saveSummary = (e) => {
//     e.preventDefault();
//     const val = (summaryField || '').trim();
//     if (!val) return;
//     const exists = (summaries || []).some((s) => (s || '').trim().toLowerCase() === val.toLowerCase());
//     if (exists) {
//       message.info('Summary already added');
//       setSummaryField("");
//       return;
//     }
//     // Add unique summary
//     const nextSummaries = [...summaries, val];
//     setSummaries(nextSummaries);
//     // Persist merged unique tag list (if taglist provided)
//     const merged = [...nextSummaries, ...((summaryTagList || []))].map(s => (s || '').trim()).filter(Boolean);
//     const uniqueMerged = Array.from(new Set(merged));
//     localStorage.setItem("summary-taglist", JSON.stringify(uniqueMerged));
//     setSummaryField("");
//   };

//   const saveAdvice = (e) => {
//     e.preventDefault();
//     setAdvice([...advice, adviceField.trim()]);
//     adviceTagList?.length > 0
//       ? localStorage.setItem(
//         "advice-taglist",
//         JSON.stringify([...advice, ...adviceTagList, adviceField.trim()])
//       )
//       : localStorage.setItem("advice-taglist", JSON.stringify([...advice, adviceField.trim()]));
//     setAdviceField("");
//   };

//   const saveInstruction = (e) => {
//     e.preventDefault();
//     setInstruction([...instruction, instructionField.trim()]);
//     instructionTagList?.length > 0
//       ? localStorage.setItem(
//         "instruction-taglist",
//         JSON.stringify([
//           ...instruction,
//           ...instructionTagList,
//           instructionField.trim(),
//         ])
//       )
//       : localStorage.setItem(
//         "instruction-taglist",
//         JSON.stringify([...instruction, instructionField.trim()])
//       );
//     setInstructionField("");
//   };

//   const handleNavigatePostCompletion = (next = true) => {
//     const storedDate = sessionStorage.getItem("filterDate") || location?.state?.filter_date;
//     if (next) {
//       navigate(`/patient-profile`, {
//         state: {
//           filter_date: storedDate,
//         },
//       });
//     } else {
//       navigate(`/patient-profile`, {
//         state: {
//           filter_date: storedDate,
//           selectedTab: "Recent",
//           patientId: patient?.id,
//         },
//       });
//     }
//   };

//   const renderSymptomTags = useCallback(() => {
//     const idsInMostUsed = new Set(mostUsedSymptoms.map(item => item.data.id));

//     const getSeverityText = (data) => {
//       if (!data) return "";
//       const parts = [];
//       if (data.facing_since) parts.push(`Suffering since ${data.facing_since} days`);
//       if (data.note) parts.push(`Note : ${data.note}`);
//       if (data.severity) parts.push(`Severity : ${data.severity}`);
//       return `(${parts.join(" | ")})`;
//     };

//     const handleTagClick = (symptom, isSelected, value) => {
//       if (!isSelected) {
//         onSymptomSelect(value, symptom);
//         if (enableSymptomPopup) {
//           setSymptomSeverityModalData({
//             open: true,
//             symptom: symptom.data.id,
//             symptomData: { label: value },
//           });
//         }
//       } else {
//         if (enableSymptomPopup) {
//           setSymptomSeverityModalData({
//             open: true,
//             symptom: symptom.data.id,
//             symptomData: { label: symptom.data.symptomes },
//             severityData: symptomSeverityData[symptom.data.id],
//           });
//         }
//       }
//     };

//     const mostUsedTags = mostUsedSymptoms.map((symptom, index) => {
//       const isSelected = selectedSymptoms.some(item => item.id === symptom.data.id);
//       const severityText = getSeverityText(symptomSeverityData[symptom.data.id]);

//       return (
//         <Tag
//           key={`most-${symptom.data.id}`}
//           className="m-1 th-pointer"
//           style={{ cursor: "pointer", fontSize: "16px" }}
//           color={!isSelected ? getRandomColor(index) : ""}
//           onClick={() => handleTagClick(symptom, isSelected, symptom.value)}
//         >
//           {symptom.value} {severityText}
//         </Tag>
//       );
//     });

//     const selectedOnlyTags = selectedSymptoms
//       .filter(symptom => !idsInMostUsed.has(symptom.id))
//       .map((symptom, index) => {
//         const severityText = getSeverityText(symptomSeverityData[symptom.id]);

//         return (
//           <Tag
//             key={`selected-${symptom.id}`}
//             color=""
//             closable
//             style={{ cursor: "pointer", fontSize: "16px" }}
//             onClick={() => {
//               if (enableSymptomPopup) {
//                 setSymptomSeverityModalData({
//                   open: true,
//                   symptom: symptom.id,
//                   symptomData: { label: symptom.symptomes },
//                   severityData: symptomSeverityData[symptom.id],
//                 });
//               }
//             }}
//             onClose={() => {
//               handleRemoveSymptoms(symptom.id);
//               setPrefilledObservations(
//                 prefilledObservations?.filter(
//                   (e) => e?.data?.symptomes_fk !== symptom.id
//                 )
//               );
//               setPrefilledDiagnosis(
//                 prefilledDiagnosis?.filter(
//                   (e) => e?.data?.symptomes_fk !== symptom.id
//                 )
//               );
//             }}
//           >
//             {symptom.symptomes} {severityText}
//           </Tag>
//         );
//       });

//     return [...mostUsedTags, ...selectedOnlyTags];
//   }, [
//     mostUsedSymptoms,
//     selectedSymptoms,
//     symptomSeverityData,
//     onSymptomSelect,
//     handleRemoveSymptoms,
//     setPrefilledObservations,
//     setPrefilledDiagnosis,
//     setSymptomSeverityModalData,
//   ]);

//   const renderFindingsTags = useCallback(() => {
//     // exclude findingsTagList and observationSuggestions
//     const idsToExclude = new Set(
//       findingsTagList.map(item => item)
//     );

//     const observationSuggestionsSet = new Set(
//       Object.values(observationSuggestions).flatMap((items) =>
//         items.map((item) => item.value)
//       )
//     );

//     const filteredFindings = findings.filter(
//       (finding) =>
//         !idsToExclude.has(finding) &&
//         !observationSuggestionsSet.has(finding)
//     );

//     // Map the filtered findings to Tag components
//     const result = filteredFindings
//       .map((each, index) => (
//         <Tag
//           key={index + each}
//           color={""}
//           className="th-pointer"
//           style={{ cursor: "pointer", fontSize: "16px" }}
//           onClick={(e) => {
//             e.preventDefault(); // prevents click bubbling to `onClose`
//             const valueToRemove = each?.value || each;
//             setFindings(findings.filter(
//               (item) => item !== valueToRemove && item?.value !== valueToRemove
//             ));
//           }}
//         >
//           {each}
//         </Tag>
//       ));
//     return result;
//   }, [findings, findingsTagList, observationSuggestions]);

//   const renderFindingsSuggestionTags = useCallback(() => {
//     const result = [];

//     Object.keys(observationSuggestions)?.forEach((key, index) => {
//       const filteredSuggestions = observationSuggestions[key]?.filter(
//         (each) =>
//           !findingsTagList?.some(
//             (tag) => tag === each?.value || tag?.value === each?.value
//           )
//       );

//       if (filteredSuggestions.length > 0) {
//         result.push(
//           <div key={key} className="mb-3">
//             {filteredSuggestions.map((each) => (
//               <Tag
//                 key={each?.value}
//                 style={{ cursor: "pointer", fontSize: "16px" }}
//                 color={
//                   !findings?.some((item) => item === each?.value)
//                     ? "blue"
//                     : ""
//                 }
//                 className="mt-1 th-pointer"
//                 onClick={() => {
//                   const valueToToggle = each?.value;
//                   if (
//                     findings?.some((item) => item === valueToToggle)
//                   ) {
//                     // remove
//                     setFindings(
//                       findings.filter((item) => item !== valueToToggle)
//                     );
//                   } else {
//                     // add
//                     setFindings([...findings, valueToToggle]);
//                   }
//                 }}
//               >
//                 {each?.value}
//               </Tag>
//             ))}
//           </div>
//         );
//       }
//     });

//     return result;
//   }, [findings, observationSuggestions, findingsTagList]);

//   const renderDiagnosisTags = useCallback(() => {
//     // Create a Set of IDs from the second array
//     const idsToExclude = new Set(
//       diagnosisTagList.map(item => item)
//     );
//     const diagnosisSuggestionsSet = new Set(
//       Object.values(diagnosisSuggestions).flatMap((items) =>
//         items.map((item) => item.value)
//       )
//     );

//     // Filter out diagnosisTagList and diagnosisSuggestions
//     const filteredDiagnosis = selectedDiagnosis?.filter(
//       (each) =>
//         !idsToExclude.has(each?.symptomes) &&
//         !diagnosisSuggestionsSet.has(each?.symptomes)
//     );

//     const result = filteredDiagnosis?.map((each, index) => (
//       <Tag
//         key={index + each}
//         className="th-pointer"
//         style={{ cursor: "pointer", fontSize: "16px" }}
//         color={""}
//         onClick={(e) => {
//           e.preventDefault(); // prevents click bubbling to `onClose`
//           if (selectedDiagnosis?.some(
//             (item) => item?.symptomes === each?.symptomes || item?.value === each?.value
//           )) {
//             setSelectedDiagnosis(
//               selectedDiagnosis.filter(
//                 (item) =>
//                   item?.symptomes !== each?.symptomes &&
//                   item?.value !== each?.value
//               )
//             );
//           } else {
//             handleRemoveDiagnosis(each?.id)
//           }
//         }}
//       >
//         {each?.symptomes}
//       </Tag>
//     ));

//     return result;
//   }, [selectedDiagnosis]);

//   const renderDiagnosisSuggestionTags = useCallback(() => {
//     const result = [];
//     Object.keys(diagnosisSuggestions)?.forEach((key, index) => {
//       const filteredSuggestions = diagnosisSuggestions[key]?.filter(
//         (each) =>
//           !diagnosisTagList?.some(
//             (tag) => tag === each?.value || tag?.value === each?.value
//           )
//       );
//       if (filteredSuggestions.length > 0) {
//         result.push(
//           <div key={key} className="mb-3">
//             {filteredSuggestions.map((each) => (
//               <Tag
//                 key={each?.value}
//                 style={{ cursor: "pointer", fontSize: "16px" }}
//                 color={
//                   !selectedDiagnosis?.some(
//                     (item) =>
//                       item?.symptomes === each?.value ||
//                       item?.value === each?.value
//                   )
//                     ? "blue"
//                     : ""
//                 }
//                 className="mt-1 th-pointer"
//                 onClick={() => {
//                   const valueToToggle = each?.value;
//                   if (
//                     selectedDiagnosis?.some(
//                       (item) =>
//                         item?.symptomes === valueToToggle ||
//                         item?.value === valueToToggle
//                     )
//                   ) {
//                     // remove
//                     setSelectedDiagnosis(
//                       selectedDiagnosis.filter(
//                         (item) =>
//                           item?.symptomes !== valueToToggle &&
//                           item?.value !== valueToToggle
//                       )
//                     );
//                   } else {
//                     // add
//                     setSelectedDiagnosis([
//                       ...selectedDiagnosis,
//                       {
//                         symptomes: valueToToggle,
//                         id: each?.id,
//                         value: each?.value,
//                       },
//                     ]);
//                   }
//                 }}
//               >
//                 {each?.value}
//               </Tag>
//             ))}
//           </div>
//         );
//       }
//     });
//     return result;
//   }, [selectedDiagnosis, diagnosisSuggestions, diagnosisTagList]);

//   const renderLabTestTags = useCallback(() => {
//     // Filter out labTest that are already selected in mostUsedLabTests
//     const idsToExclude = new Set(
//       mostUsedLabTests.map(item => item.data.id)
//     );
//     const filteredLabTests = labTest?.filter(
//       (each) => !idsToExclude.has(each?.id)
//     );

//     return filteredLabTests?.map((each, index) => (
//       <Tag
//         key={index + each?.id}
//         style={{ cursor: "pointer", fontSize: "16px" }}
//         className="m-1 "
//         color={""}
//         value={each?.name}
//         onClick={() => {
//           if (labTest?.some(item => item.id === each?.id)) {
//             handleRemoveLabTest(each?.id);
//           } else {
//             setLabTest([...labTest, each]);
//           }
//         }}
//       >
//         {each?.name}
//       </Tag>
//     ));
//   }, [labTest, mostUsedLabTests]);

//   const isAllStepValid = () => {
//     // Use our section-based validation for all sections
//     return (
//       validateSection('clinic-notes') &&
//       validateSection('medicines') &&
//       validateSection('follow-up')
//     );
//   };

//   // Function to handle reordering
//   const handleOnDragEnd = (result) => {
//     if (!result.destination) return;
//     const items = Array.from(prescription);
//     const [movedItem] = items.splice(result.source.index, 1);
//     items.splice(result.destination.index, 0, movedItem);
//     setPrescription(items);
//   };

//   // Function to highlight matched text
//   function highlightMatch(text, query) {
//     const regex = new RegExp(`(${query})`, "gi");
//     const parts = text.split(regex);
//     return (
//       <span>
//         {parts.map((part, i) =>
//           part.toLowerCase() === query.toLowerCase() ? (
//             <span key={i} style={{ fontWeight: '800' }}>{part}</span>
//           ) : (
//             part
//           )
//         )}
//       </span>
//     );
//   }

//   // Transform options to include highlighted label
//   const medicineOptions = options.map((opt) => ({
//     value: opt.value,
//     label: highlightMatch(opt.value, value),
//     data: opt.data,
//   }));

//   // handle Submit and Preview Modal
//   const handleSubmit = () => {
//     if (!isPrescriptionValid()) {
//       message.error("Cannot Preview prescription. Please check all fields.");
//     } else {
//       setPreviewModal(true)
//     }
//   }

//   // // check the prescription is valid
// const isPrescriptionValid = () => {
//   let res = true;

//   // Check if there are incomplete investigations but don't block preview
//   const incompleteInvestigations = investigations.filter(inv => isInvestigationIncomplete(inv));
//   if (incompleteInvestigations.length > 0) {
//     console.log(`⚠️ Preview: Found ${incompleteInvestigations.length} incomplete investigation rows - these will be ignored`);
//     // Show info message but continue with preview
//     message.info(
//       `Some investigations are incomplete`,
//       4
//     );
//   }

//   // Check if medicines are empty
//   if (prescription.length === 0) {
//     message.error(<><i className="fas fa-pills"></i>{" "}You have not added any medicine to the prescription.</>, 10);
//     res = false;
//   }
//   else {
//     // Check if all medicines have their required fields filled
//     const incompleteMedicines = prescription.filter(med => {
//       // Check if any required field is missing or empty
//       return !med.drug_name || !med.frequency || !med.Intake || 
//              !med.durationNumber || !med.duration;
//     });

//     if (incompleteMedicines.length > 0) {
//       message.error(
//         <><i className="fas fa-pills"></i>{" "}
//         Some medicines are missing required information (name, frequency, intake, or duration).
//         </>, 
//         10
//       );
//       res = false;
//     } else {
//       res = true;
//     }
//   }
//   return res;
// };

//   // Function to check if all EMR settings are disabled
//   const areAllEmrSettingsDisabled = useCallback(() => {
//     if (emrSettingsLoading || !emrSettings || Object.keys(emrSettings).length === 0) {
//       return false; // Don't disable during loading or if no settings
//     }

//     // Check if every section has show: false
//     return Object.keys(emrSettings).every(key => 
//       emrSettings[key]?.show === false
//     );
//   }, [emrSettings, emrSettingsLoading]);

//   // Handle exit without saving
//   const handleExitWithoutSaving = useCallback(() => {
//     navigate('/patient-profile', {
//       state: {
//         selectedTab: 'Queue',
//         patientId: patient?.id || JSON.parse(sessionStorage.getItem('patientData'))?.id,
//       }
//     });
//   }, [navigate, patient]);

//   return (
//     <div className="">
//       {previewModal ? (
//         <PrescriptionViewStep
//           appointment_number={patient?.appointment_number}
//           patient={patient}
//           doctor={dataValue?.dataState?.selectedDoctorDetails}
//           vitalSigns={vitalSign}
//           diagnosis={selectedDiagnosis?.map((e) => e?.symptomes)}
//           summary={summaries}
//           prescription={prescription}
//           clinicDetails={dataValue?.dataState?.selectedBranchDetails}
//           instruction={instruction}
//           tests={labTest?.map((each) => each?.name)}
//           investigations={(() => {
//             // First ensure we have an array
//             const invArray = Array.isArray(investigations) ? investigations : [];

//             // Filter to only include COMPLETE investigations (all 4 fields filled)
//             const completeInvestigations = invArray.filter(inv => {
//               return inv &&
//                 typeof inv === 'object' &&
//                 inv.parameter && inv.parameter.trim() !== '' &&
//                 inv.result && inv.result.trim() !== '' &&
//                 inv.unit && inv.unit.trim() !== '' &&
//                 inv.ref_range && inv.ref_range.trim() !== '';
//             });

//             return completeInvestigations;
//           })()}
//           observation={findings} // Updated from observations
//           medicinalNote={medicinalNote.show ? medicinalNote.note : null}
//           symptoms={selectedSymptoms?.map((each) => {
//             const severityData = symptomSeverityData[each?.id];
//             return `${each?.symptomes || ""} ${severityData
//               ? `(${severityData?.facing_since
//                 ? `Suffering since ${severityData.facing_since} days`
//                 : ""
//               }${severityData?.note ? `, ${severityData.note}` : ""}${severityData?.severity ? `, ${severityData.severity}` : ""
//               })`
//               : ""
//               }`;
//           })}
//           revisit={
//             selectedFollowUp ?
//               `${selectedFollowUp != -1 ?
//                 `After ${(followupOptions || []).find(o => String(o.value)===String(selectedFollowUp))?.label || `${days} days`}`
//                 : `On ${selectedDate?.format("DD MMM YYYY")}`
//               }` :
//               "No Follow Up"
//           }
//           settings={settings}
//           followupNote={followupNote}
//           date={format("D MMMM, YYYY")}
//           editAgain={() => {
//             setPreviewModal(false);
//           }}
//           onSubmit={onSubmit}
//           handlePrintAndSave={handlePrintAndSave}
//           saveAsTemplate={saveAsTemplate}
//           nameModal={nameModal}
//           setNameModal={setNameModal}
//           templateLoading={templateLoading}
//           templateAdded={templateAdded}
//           submitLoading={submitLoading}
//           referredDoctor={referredDoctor}
//           setReferredDoctor={setReferredDoctor}
//         />
//       ) : (
//         <div className="position-relative">
//           {/* .......Patient Info....... */}
//           <div className="th-br-8 py-2 px-3 details_card  mb-2 th-bg-grey-1 position-relative">
//             <div
//               className="position-absolute details_card__edit"
//               style={{ zIndex: 2 }}
//             >
//               <Button
//                 shape="circle"
//                 type="primary"
//                 size="large"
//                 icon={<EditOutlined />}
//                 onClick={editVitals}
//               />
//             </div>
//             <div className="d-flex">
//               <div className="">
//                 <div style={{ width: "max-content" }}>
//                   <Space>
//                     {patient?.avatar ? (
//                       <Avatar size={40} src={patient?.avatar} />
//                     ) : (
//                       <Avatar size={40} icon={<UserOutlined />} />
//                     )}
//                     <div>
//                       <h5 className="mt-1 text-capitalize">
//                         {[
//                           patient?.prefix
//                             ? mapPatientPrefix[patient?.prefix]
//                             : "",
//                           patient?.first_name ?? "",
//                           patient?.last_name ?? "",
//                         ]?.join(" ")}
//                       </h5>
//                     </div>
//                   </Space>
//                 </div>
//                 <MyDesktop>
//                   <Space>
//                     {patient?.gender && (
//                       <Tag
//                         color="green"
//                         className="mt-1 py-1"
//                         style={{ textTransform: "capitalize" }}
//                       >
//                         {patient?.gender}
//                       </Tag>
//                     )}
//                     {patient?.age && (
//                       <Tag color="blue" className="mt-1 py-1">
//                         {patient?.date_of_birth
//                           ? calculateAge(patient?.date_of_birth)
//                           : patient?.age}
//                         {" Yrs"}
//                       </Tag>
//                     )}
//                     {patient?.contact && (
//                       <Tooltip title={"Click to call"}>
//                         <a href={`tel:${patient?.contact}`}>
//                           <Tag color="red" className="mt-1 py-1">
//                             <PhoneOutlined /> {patient?.contact}
//                           </Tag>
//                         </a>
//                       </Tooltip>
//                     )}
//                     {patient?.email && (
//                       <Tooltip title={"Email Patient"}>
//                         <a href={`mailto:${patient?.email}`}>
//                           <Tag color="cyan" className="mt-1 py-1">
//                             <MailOutlined /> {patient?.email}
//                           </Tag>
//                         </a>
//                       </Tooltip>
//                     )}
//                     <br />
//                     {vitalSign?.weight && (
//                       <Tag
//                         color="white"
//                         style={{ color: "#747474" }}
//                         className="mt-1 py-1"
//                       >
//                         <span>
//                           <i className="th-grey fas fa-weight mx-2"></i>
//                           {vitalSign?.weight} Kg
//                         </span>
//                       </Tag>
//                     )}
//                     {vitalSign?.blood_group && (
//                       <Tag
//                         color="white"
//                         style={{ color: "#747474" }}
//                         className="mt-1 py-1"
//                       >
//                         <span>
//                           <i className="th-grey far fa-heart mx-2"></i>
//                           {vitalSign?.blood_group}
//                         </span>
//                       </Tag>
//                     )}
//                     {vitalSign?.temperature && (
//                       <Tag
//                         color="white"
//                         style={{ color: "#747474" }}
//                         className="mt-1 py-1"
//                       >
//                         <span>
//                           <i className="th-grey fas fa-temperature-high mx-2"></i>
//                           {vitalSign?.temperature}° F
//                         </span>
//                       </Tag>
//                     )}
//                     {vitalSign?.menstrual && (
//                       <Tag
//                         color="white"
//                         style={{ color: "#747474" }}
//                         className="mt-1 py-1"
//                       >
//                         <span>
//                           <img
//                             src="https://cdn-icons-png.flaticon.com/128/4080/4080345.png"
//                             height={20}
//                             className="mx-2"
//                             alt="periods"
//                           />
//                           {vitalSign?.menstrual}M/c
//                         </span>
//                       </Tag>
//                     )}
//                     {vitalSign?.low_bp && vitalSign?.high_bp && (
//                       <Tag
//                         color="white"
//                         style={{ color: "#747474" }}
//                         className="mt-1 py-1"
//                       >
//                         <span>
//                           <i className="th-grey fas fa-heartbeat mx-2"></i>
//                           {vitalSign?.high_bp}/{vitalSign?.low_bp} mmHg
//                         </span>
//                       </Tag>
//                     )}
//                     {vitalSign?.glucose_level && (
//                       <Tag
//                         color="white"
//                         style={{ color: "#747474" }}
//                         className="mt-1 py-1"
//                       >
//                         <span>
//                           <img
//                             src="https://cdn-icons-png.flaticon.com/128/3209/3209174.png"
//                             height={20}
//                             className="mx-2"
//                             alt="periods"
//                           />
//                           {vitalSign?.glucose_level} mg/DL
//                         </span>
//                       </Tag>
//                     )}
//                     {vitalSign?.pulse && (
//                       <Tag
//                         color="white"
//                         style={{ color: "#747474" }}
//                         className="mt-1 py-1"
//                       >
//                         <span>
//                           <img
//                             src="https://cdn-icons-png.flaticon.com/128/8226/8226674.png"
//                             height={20}
//                             className="mx-2"
//                             alt="periods"
//                           />
//                           {vitalSign?.pulse}/min
//                         </span>
//                       </Tag>
//                     )}

//                     {vitalSign?.medical_history && (
//                       <Tooltip title="Medical History">
//                         <Tag
//                           color="white"
//                           style={{ color: "#747474" }}
//                           className="mt-1 py-1"
//                         >
//                           {vitalSign?.medical_history}
//                         </Tag>
//                       </Tooltip>
//                     )}
//                     {vitalSign?.allergy && (
//                       <Tooltip title="Allergy">
//                         <Tag
//                           color="white"
//                           style={{ color: "#747474" }}
//                           className="mt-1 py-1"
//                         >
//                           {vitalSign?.allergy}
//                         </Tag>
//                       </Tooltip>
//                     )}
//                   </Space>
//                 </MyDesktop>
//               </div>
//             </div>
//           </div>
//           {/*---- QUICK ACTIONS ----*/}
//           <div className="quick-actions-container d-flex justify-content-between align-items-center flex-wrap mb-2">
//             <Space wrap>
//               {!templateSelected && (
//                 <Tag
//                   className="th-14 py-1 th-br-5 th-pointer"
//                   color="volcano"
//                   icon={<FilePdfOutlined />}
//                   onClick={() => {
//                     setTemplateDrawer(true);
//                   }}
//                 >
//                   Use Template
//                 </Tag>
//               )}
//               <Tag
//                 className="th-14 py-1 th-br-5 th-pointer"
//                 // color="green"
//                 onClick={() => setPaymentModal(true)}
//                 icon={<DollarCircleOutlined />}
//               >
//                 View Payment
//               </Tag>
//               <Tag
//                 className="th-14 py-1 th-br-5 th-pointer"
//                 color="purple"
//                 icon={<i className="fas fa-skull-crossbones pr-2"></i>}
//                 onClick={() => {
//                   setShowAnatomyDrawer(true);
//                 }}
//               >
//                 Anatomy
//               </Tag>
//               <Tag
//                 onClick={() => {
//                   setHistoryModal(true);
//                   fetchPrescriptionHistory({
//                     patient: patient?.id,
//                     doctor: dataValue?.dataState?.selectedDoctor,
//                   });
//                 }}
//                 color="cyan"
//                 className="th-14 py-1 th-br-5 th-pointer"
//                 icon={<HistoryOutlined />}
//               >
//                 History
//               </Tag>
//             </Space>
//             <Space>
//               <Button
//                 className="mt-2"
//                 icon={<SettingOutlined />}
//                 onClick={() => {
//                   navigate('/config/emr')
//                 }}
//               >
//                 EMR Settings
//               </Button>
//               <Button
//                 className="mt-2"
//                 onClick={handleSaveDraftClick}
//                 loading={savingDraft}
//               >
//                 Save Draft
//               </Button>
//               <Popconfirm
//                 title="Save changes as draft before exiting?"
//                 okText="Yes, Save Draft"
//                 cancelText="No, Exit Without Saving"
//                 onConfirm={async () => {
//                   await saveDraft();
//                   handleExitWithoutSaving();
//                 }}
//                 onCancel={handleExitWithoutSaving}
//               >
//                 <Button className="mt-2" icon={<LogoutOutlined />} danger>
//                   Exit
//                 </Button>
//               </Popconfirm>
//             </Space>
//           </div>

//           {/* Main content with sidebar navigation and scrollable sections */}
//           <div className="d-flex" style={{ height: "calc(100vh - 244px)" }}>
//             {/* Sidebar navigation */}
//             <div className="pr-2 sidebar-nav-container">
//               <div className="sidebar-nav">
//                 <div
//                   className={`sidebar-nav-item ${activeSection === 'clinic-notes' || ['complaints', 'summary', 'diagnosis', 'findings'].includes(activeSection) ? 'active' : ''}`}
//                   onClick={() => scrollToSection('clinic-notes')}
//                 >
//                   <p><i className="fas fa-notes-medical sidebar-nav-icon"></i></p>
//                   <p>Clinic Notes</p>
//                 </div>

//                 {/* Clinic Notes Subsections */}
//                 <div className={`sidebar-nav-child-container ${activeSection === 'clinic-notes' || ['complaints', 'summary', 'diagnosis', 'findings'].includes(activeSection) ? 'expanded' : ''}`}>
//                   {getEmrSetting('symptoms', 'show') &&
//                     <div
//                       className={`sidebar-nav-child-item ${activeSection === 'complaints' ? 'active' : ''}`}
//                       onClick={() => scrollToSection('clinic-notes', 'complaints')}
//                     >
//                       <p><i className="fas fa-file-medical sidebar-nav-child-icon"></i></p>
//                       <p>Complaint / Symptoms</p>
//                     </div>
//                   }
//                   {getEmrSetting('observations', 'show') && (
//                     <div
//                       className={`sidebar-nav-child-item ${activeSection === 'findings' ? 'active' : ''}`}
//                       onClick={() => scrollToSection('clinic-notes', 'findings')}
//                     >
//                       <i className="fas fa-binoculars sidebar-nav-child-icon"></i>
//                       Findings
//                     </div>
//                   )}
//                   {getEmrSetting('diagnosis', 'show') && (
//                     <div
//                       className={`sidebar-nav-child-item ${activeSection === 'diagnosis' ? 'active' : ''}`}
//                       onClick={() => scrollToSection('clinic-notes', 'diagnosis')}
//                     >
//                       <i className="fas fa-stethoscope sidebar-nav-child-icon"></i>
//                       Diagnosis
//                     </div>
//                   )}

//                   {getEmrSetting('summary', 'show') && (
//                     <div
//                       className={`sidebar-nav-child-item ${activeSection === 'summary' ? 'active' : ''}`}
//                       onClick={() => scrollToSection('clinic-notes', 'summary')}
//                     >
//                       <i className="fas fa-notes-medical sidebar-nav-child-icon"></i>
//                       Summary
//                     </div>
//                   )}
//                 </div>

//                 {getEmrSetting('medicines', 'show') && (
//                   <div
//                     className={`sidebar-nav-item ${activeSection === 'medicines' || ['medicine-list', 'medicine-notes'].includes(activeSection) ? 'active' : ''}`}
//                     onClick={() => scrollToSection('medicines')}
//                   >
//                     <i className="fas fa-pills sidebar-nav-icon"></i>
//                     Medicines
//                     {prescription.some(med => isMedicineIncomplete(med)) && (
//                       <i
//                         className="fas fa-exclamation-triangle"
//                         style={{
//                           color: '#f39c12',
//                           fontSize: '12px',
//                           marginLeft: '8px',
//                           animation: 'pulse 2s infinite'
//                         }}
//                         title="Some medicines are incomplete"
//                       ></i>
//                     )}
//                   </div>
//                 )}

//                 {/* Medicines Subsections */}
//                 {getEmrSetting('medicines', 'show') && (
//                   <div className={`sidebar-nav-child-container ${activeSection === 'medicines' || ['medicine-list', 'medicine-notes'].includes(activeSection) ? 'expanded' : ''}`}>
//                     <div
//                       className={`sidebar-nav-child-item ${activeSection === 'medicine-list' ? 'active' : ''}`}
//                       onClick={() => scrollToSection('medicines', 'medicine-list')}
//                     >
//                       <i className="fas fa-list-ul sidebar-nav-child-icon"></i>
//                       Medicine List
//                     </div>
//                   </div>
//                 )}

//                 {getEmrSetting('diagnostics', 'show') && (
//                   <div
//                     className={`sidebar-nav-item ${activeSection === 'investigations' ? 'active' : ''}`}
//                     onClick={() => scrollToSection('investigations')}
//                   >
//                     <i className="fas fa-flask sidebar-nav-icon"></i>
//                     Investigation
//                     {investigations.some(inv => isInvestigationIncomplete(inv)) && (
//                       <i
//                         className="fas fa-exclamation-triangle"
//                         style={{
//                           color: '#f39c12',
//                           fontSize: '12px',
//                           marginLeft: '8px',
//                           animation: 'pulse 2s infinite'
//                         }}
//                         title="Some investigations are incomplete"
//                       ></i>
//                     )}
//                   </div>
//                 )}

//                 {getEmrSetting('next_follow_up', 'show') && (
//                   <div
//                     className={`sidebar-nav-item ${activeSection === 'follow-up' || ['followup-date', 'advice', 'instructions'].includes(activeSection) ? 'active' : ''}`}
//                     onClick={() => scrollToSection('follow-up')}
//                   >
//                     <i className="fas fa-calendar-check sidebar-nav-icon"></i>
//                     Follow Up
//                   </div>
//                 )}

//                 {/* Follow Up Subsections */}
//                 {getEmrSetting('next_follow_up', 'show') && (
//                   <div className={`sidebar-nav-child-container ${activeSection === 'follow-up' || ['followup-date', 'advice', 'instructions'].includes(activeSection) ? 'expanded' : ''}`}>
//                     <div
//                       className={`sidebar-nav-child-item ${activeSection === 'followup-date' ? 'active' : ''}`}
//                       onClick={() => scrollToSection('follow-up', 'followup-date')}
//                     >
//                       <i className="fas fa-calendar-day sidebar-nav-child-icon"></i>
//                       Next Visit Date
//                     </div>
//                     {getEmrSetting('advice', 'show') && (
//                       <div
//                         className={`sidebar-nav-child-item ${activeSection === 'advice' ? 'active' : ''}`}
//                         onClick={() => scrollToSection('follow-up', 'advice')}
//                       >
//                         <i className="fas fa-comment-medical sidebar-nav-child-icon"></i>
//                         Advice
//                       </div>
//                     )}
//                     {getEmrSetting('instructions', 'show') && (
//                       <div
//                         className={`sidebar-nav-child-item ${activeSection === 'instructions' ? 'active' : ''}`}
//                         onClick={() => scrollToSection('follow-up', 'instructions')}
//                       >
//                         <i className="fas fa-clipboard-list sidebar-nav-child-icon"></i>
//                         Instructions
//                       </div>
//                     )}
//                   </div>
//                 )}

//                 {getEmrSetting('diagnostics', 'show') && (
//                   <div
//                     className={`sidebar-nav-item ${activeSection === 'diagnostic' || ['diagnostic-tests'].includes(activeSection) ? 'active' : ''}`}
//                     onClick={() => scrollToSection('diagnostic')}
//                   >
//                     <i className="fas fa-vial sidebar-nav-icon"></i>
//                     Diagnostic
//                   </div>
//                 )}

//                 {/* Diagnostic Subsections */}
//                 {getEmrSetting('diagnostics', 'show') && (
//                   <div className={`sidebar-nav-child-container ${activeSection === 'diagnostic' || ['diagnostic-tests'].includes(activeSection) ? 'expanded' : ''}`}>
//                     <div
//                       className={`sidebar-nav-child-item ${activeSection === 'diagnostic-tests' ? 'active' : ''}`}
//                       onClick={() => scrollToSection('diagnostic', 'diagnostic-tests')}
//                     >
//                       <i className="fas fa-microscope sidebar-nav-child-icon"></i>
//                       Medical Tests
//                     </div>
//                   </div>
//                 )}
                
//                 {/* New Observations Section */}
//                 <div
//                   className={`sidebar-nav-item ${activeSection === 'observations' ? 'active' : ''}`}
//                   onClick={() => scrollToSection('observations')}
//                 >
//                   <i className="fas fa-eye sidebar-nav-icon"></i>
//                   Observations
//                 </div>
                
//                 <div className="mt-4">
//                   <Button
//                     onClick={handleSubmit}
//                     type="primary"
//                     icon={<SendOutlined />}
//                     block
//                     disabled={areAllEmrSettingsDisabled()}
//                   >
//                     Preview & Submit
//                   </Button>
//                 </div>
//               </div>
//             </div>

//             {/* Scrollable content */}
//             <div className="scrollable-content-container">
//               <div
//                 ref={scrollContainerRef}
//                 className="scroll-spy-container"
//               >
//                 {/* Clinic Notes Section */}
//                 <div id="clinic-notes" ref={clinicNotesRef} className="section-container">
//                   <h4 className="section-title">Clinic Notes</h4>

//                   {/* Complaint / Symptoms */}
//                   {getEmrSetting('symptoms', 'show') && (
//                     <div
//                       ref={complaintsRef}
//                       id="complaints"
//                       className="mb-4 border th-br-10  px-2 pb-2 w-100 shadow-sm"
//                     >
//                       <div
//                         className="d-flex mb-1 justify-content-between align-items-center"
//                         onClick={() => toggleSubSection('complaints')}
//                         style={{ cursor: 'pointer' }}
//                       >
//                         <SectionHeader
//                           title={"Complaint / Symptoms"}
//                           icon={<i className="fas fa-cog"></i>}
//                           iconBgColor={"#7698D6"}
//                           iconColor={"#fff"}
//                         />
//                         <div className="ms-auto d-flex align-items-center">
//                           <DownOutlined
//                             className={`rotate-icon ${activeSubSection === "complaints" ? "open" : ""}`}
//                             style={{
//                               fontSize: "16px",
//                               marginRight: "8px",
//                             }}
//                           />
//                           <span
//                             className="d-flex align-items-center gap-2"
//                             onClick={(e) => e.stopPropagation()}
//                           >
//                             <span className="th-12 text-muted">Severity popup</span>
//                             <Switch
//                               size="small"
//                               checked={enableSymptomPopup}
//                               onChange={(val) => setEnableSymptomPopup(val)}
//                             />
//                           </span>
//                         </div>
//                       </div>
//                       {activeSubSection !== 'complaints' ?
//                         <>
//                           {/* Closed View: show only selected symptom chips */}
//                           <div className="d-flex gap-3 flex-wrap">
//                             {selectedSymptoms.map((each, index) => {
//                               const severityData = symptomSeverityData[each?.id] || {};
//                               const label = each?.symptomes || each?.label || each?.name || '';
//                               return (
//                                 <Tag
//                                   key={`${each?.id || label}-${index}`}
//                                   color={""}
//                                   className="th-pointer my-1"
//                                   closable
//                                   style={{ cursor: "pointer", fontSize: "16px" }}
//                                   onClick={() => {
//                                     if (enableSymptomPopup) {
//                                       setSymptomSeverityModalData({
//                                         open: true,
//                                         symptom: each?.id,
//                                         symptomData: { label },
//                                         severityData: {
//                                           note: severityData?.note,
//                                           facing_since: severityData?.facing_since,
//                                           severity: severityData?.severity,
//                                         },
//                                       });
//                                     }
//                                   }}
//                                   onClose={() => {
//                                     handleRemoveSymptoms(each?.id);
//                                     setPrefilledObservations(
//                                       prefilledObservations?.filter(
//                                         (e) => e?.data?.symptomes_fk !== each?.id
//                                       )
//                                     );
//                                     setPrefilledDiagnosis(
//                                       prefilledDiagnosis?.filter(
//                                         (e) => e?.data?.symptomes_fk !== each?.id
//                                       )
//                                     );
//                                   }}
//                                 >
//                                   {label}{" "}
//                                   {(
//                                     severityData?.facing_since ||
//                                     severityData?.note ||
//                                     severityData?.severity
//                                   ) && (
//                                     `(${severityData?.facing_since ? `Suffering since ${severityData.facing_since} days` : ''}${severityData?.note ? `${severityData?.facing_since ? ' | ' : ''}Note : ${severityData.note}` : ''}${severityData?.severity ? `${(severityData?.facing_since || severityData?.note) ? ' | ' : ''}Severity : ${severityData.severity}` : ''} )`
//                                   )}
//                                 </Tag>
//                               );
//                             })}
//                           </div>
//                         </>
//                         :
//                         <>
//                           {/* Open View */}
//                           <div>
//                             <AutoComplete
//                                 className="w-100 my-2"
//                                 value={symptomFieldValue}
//                                 options={symptomOptions}
//                                 style={{ width: 200 }}
//                                 onSelect={onSymptomSelect}
//                                 placeholder={
//                                   <div>
//                                     <SearchOutlined /> Search Symptoms...
//                                   </div>
//                                 }
//                                 onChange={(newValue) => {
//                                   if (validateSymptomInput(newValue) || newValue === "") {
//                                     setSymptomFieldValue(newValue);
//                                   } else {
//                                     message.error("Invalid characters. Only letters, numbers, spaces, and basic punctuation are allowed.");
//                                   }
//                                 }}
//                                 size="large"
//                                 onKeyPress={(e) => {
//                                   if (
//                                     e.key === "Enter" &&
//                                     !symptomLoading &&
//                                     symptomFieldValue &&
//                                     symptomFieldValue?.length > 3 &&
//                                     validateSymptomInput(symptomFieldValue)
//                                   ) {
//                                     handleAddSymptom("Symptom", symptomFieldValue);
//                                   } else if (e.key === "Enter" && !validateSymptomInput(symptomFieldValue)) {
//                                     message.error("Invalid characters in symptom description");
//                                   }
//                                 }}
//                               suffixIcon={
//                                 symptomLoading ? (
//                                   <Spin />
//                                 ) : symptomFieldValue &&
//                                   symptomFieldValue?.length > 3 ? (
//                                   <div
//                                     onClick={() => {
//                                       handleAddSymptom(
//                                         "Symptom",
//                                         symptomFieldValue
//                                       );
//                                     }}
//                                     style={{ pointerEvents: "auto" }}
//                                     className="th-12 th-bg-primary text-white px-3 py-2 th-br-4 th-pointer"
//                                   >
//                                     <EnterOutlined />
//                                   </div>
//                                 ) : (
//                                   ""
//                                 )
//                               }
//                             />
//                           </div>
//                           <div className="d-flex gap-3 flex-wrap">
//                             {renderSymptomTags()}
//                           </div>
//                         </>
//                       }
//                     </div>
//                   )}

//                   {/* Findings (formerly Observation) */}
//                   {getEmrSetting('observations', 'show') && (
//                     <div ref={findingsRef} id="findings" className="mb-4 border th-br-10  px-2 pb-2 w-100 shadow-sm">
//                       <div
//                         className="d-flex mb-1 justify-content-between align-items-center "
//                         style={{ cursor: 'pointer' }}
//                         onClick={() => toggleSubSection('findings')}
//                       >
//                         <SectionHeader
//                           title={"Findings"}  
//                           icon={<i className="fas fa-binoculars"></i>}
//                           iconBgColor={"#F0B400"}
//                           iconColor={"#fff"}
//                         />
//                         <DownOutlined
//                           className={`rotate-icon ${activeSubSection === "findings" ? "open" : ""}`}
//                           style={{
//                             fontSize: "16px",
//                             marginRight: "8px",
//                           }}
//                         />
//                       </div>
//                       {activeSubSection !== 'findings' ?
//                         <>
//                           {/* Closed View */}
//                           <div className="d-flex gap-3 flex-wrap">
//                             {findings?.map((each, index) => (
//                               <Tag
//                                 key={index + each}
//                                 className="th-pointer my-1"
//                                 style={{ cursor: "pointer", fontSize: "16px" }}
//                                 closable={findings?.some(
//                                   (item) => item == each || item?.value === each
//                                 )}
//                                 onClose={(e) => {
//                                   e.preventDefault(); // prevents click bubbling to `onClick`
//                                   const valueToRemove = each?.value || each;
//                                   setFindings(findings.filter(
//                                     (item) => item !== valueToRemove && item?.value !== valueToRemove
//                                   ));
//                                 }}
//                                 color={
//                                   !findings?.some(
//                                     (item) =>
//                                       item == each?.value || item === each
//                                   )
//                                     ? getRandomColor(index)
//                                     : ""
//                                 }
//                                 onClick={() => {
//                                   if (
//                                     !findings?.some(
//                                       (item) =>
//                                         item == each?.value ||
//                                         item === each
//                                     )
//                                   )
//                                     setFindings([...findings, each]);
//                                 }}
//                               >
//                                 {each}
//                               </Tag>
//                             ))}
//                           </div>
//                         </>
//                         :
//                         <>
//                           {/* Open View */}
//                           <div>
//                             <Input
//                               size="large"
//                               onChange={(e) => {
//                                 setFindingsField(e.target.value);
//                               }}
//                               onKeyPress={(e) => {
//                                 if (
//                                   e.key === "Enter" &&
//                                   findingsField?.length > 0
//                                 ) {
//                                   saveFindings(e);
//                                 }
//                               }}
//                               value={findingsField}
//                               placeholder="Write Finding here..."
//                               suffix={
//                                 <Button
//                                   type="primary"
//                                   icon={<EnterOutlined />}
//                                   className="th-12"
//                                   size="small"
//                                   onClick={saveFindings}
//                                   hidden={findingsField?.length == 0}
//                                   style={{ pointerEvents: "auto" }}
//                                 >
//                                   Save
//                                 </Button>
//                               }
//                             />
//                             <div className="th-12">
//                               Press enter to save!
//                             </div>
//                             <div className="d-flex gap-3 flex-wrap">
//                               {renderFindingsTags()}
//                               {findingsTagList?.map((each, index) => (
//                                 <Tag
//                                   key={index + each}
//                                   className="mt-1 th-pointer"
//                                   style={{ cursor: "pointer", fontSize: "16px" }}
//                                   color={
//                                     !findings?.some(
//                                       (item) =>
//                                         item == each?.value || item === each
//                                     )
//                                       ? "blue"
//                                       : ""
//                                   }
//                                   onClick={() => {
//                                     if (
//                                       !findings?.some(
//                                         (item) =>
//                                           item == each?.value ||
//                                           item === each
//                                       )
//                                     ) {
//                                       setFindings([
//                                         ...findings,
//                                         each,
//                                       ]);
//                                     } else {
//                                       const valueToRemove = each?.value || each;
//                                       setFindings(findings.filter(
//                                         (item) => item !== valueToRemove && item?.value !== valueToRemove
//                                       ));
//                                     }
//                                   }}
//                                 >
//                                   {each}
//                                 </Tag>
//                               ))}
//                               {renderFindingsSuggestionTags()}
//                             </div>
//                           </div>
                          
//                           {/* Findings Search Field */}
//                           <div className="mt-3">
//                             <AutoComplete
//                               className="w-100"
//                               value={findingsSearchField}
//                               options={findingsSearchOptions}
//                               style={{ width: '100%' }}
//                               onSelect={onFindingsSearchSelect}
//                               placeholder={
//                                 <div>
//                                   <SearchOutlined /> Search Findings...
//                                 </div>
//                               }
//                               onChange={(newValue) => {
//                                 setFindingsSearchField(newValue);
//                               }}
//                               size="large"
//                               suffixIcon={
//                                 findingsSearchLoading ? (
//                                   <Spin />
//                                 ) : (
//                                   ""
//                                 )
//                               }
//                             />
//                           </div>
//                         </>
//                       }
//                     </div>
//                   )}

//                   {/* Diagnosis */}
//                   {getEmrSetting('diagnosis', 'show') && (
//                     <div ref={diagnosisRef} id="diagnosis" className="mb-4 border th-br-10  px-2 pb-2 w-100 shadow-sm">
//                       <div
//                         className="d-flex mb-1 justify-content-between align-items-center "
//                         style={{ cursor: 'pointer' }}
//                         onClick={() => toggleSubSection('diagnosis')}
//                       >
//                         <SectionHeader
//                           title={"Diagnosis"}
//                           icon={<i className="fas fa-stethoscope"></i>}
//                           iconBgColor={"#908BD2"}
//                           iconColor={"#fff"}
//                         />
//                         <DownOutlined
//                           className={`rotate-icon ${activeSubSection === "diagnosis" ? "open" : ""}`}
//                           style={{
//                             fontSize: "16px",
//                             marginRight: "8px",
//                           }}
//                         />
//                       </div>
//                       {activeSubSection !== 'diagnosis' ?
//                         <>
//                           {/* Closed View */}
//                           <div className="d-flex gap-3 flex-wrap">
//                             {selectedDiagnosis?.map((each, index) => {
//                               const label = each?.symptomes || each?.value || each?.name || each?.label || '';
//                               const id = each?.id ?? label;
//                               return (
//                                 <Tag
//                                   key={`${id}-${index}`}
//                                   className="th-pointer my-1"
//                                   style={{ cursor: "pointer", fontSize: "16px" }}
//                                   closable
//                                   onClose={(e) => {
//                                     e.preventDefault();
//                                     setSelectedDiagnosis(selectedDiagnosis.filter((item) => {
//                                       const itemLabel = item?.symptomes || item?.value || item?.name || item?.label || '';
//                                       const itemId = item?.id ?? itemLabel;
//                                       return itemId !== id;
//                                     }));
//                                   }}
//                                   color={getRandomColor(index)}
//                                 >
//                                   {label || 'Unknown'}
//                                 </Tag>
//                               );
//                             })}

//                           </div>
//                         </>
//                         :
//                         <>
//                           <div>
//                             <AutoComplete
//                               size="large"
//                               className="w-100 my-2"
//                               value={diagnosisField}
//                               options={diagnosisOptions}
//                               style={{ width: 200 }}
//                               onSelect={(e, value) => {
//                                 onDiagnosisSelect(value?.data);
//                               }}
//                               placeholder={
//                                 <div>
//                                   <SearchOutlined /> Search Diagnosis...
//                                 </div>
//                               }
//                               onChange={(newValue) => {
//                                 setDiagnosisField(newValue);
//                               }}
//                               onKeyPress={(e) => {
//                                 if (
//                                   e.key === "Enter" &&
//                                   !diagnosisLoading &&
//                                   diagnosisField &&
//                                   diagnosisField?.length > 3
//                                 ) {
//                                   handleAddSymptom(
//                                     "Diagnosis",
//                                     diagnosisField
//                                   );
//                                 }
//                               }}
//                               suffixIcon={
//                                 diagnosisLoading ? (
//                                   <Spin />
//                                 ) : diagnosisField &&
//                                   diagnosisField?.length > 3 ? (
//                                   <div
//                                     onClick={() => {
//                                       handleAddSymptom(
//                                         "Diagnosis",
//                                         diagnosisField
//                                       );
//                                     }}
//                                     className="th-12 th-bg-primary text-white px-3 py-2 th-br-4 th-pointer"
//                                   >
//                                     <EnterOutlined />
//                                   </div>
//                                 ) : (
//                                   ""
//                                 )
//                               }
//                             />
//                             <div className="d-flex flex-wrap gap-3">
//                               {renderDiagnosisTags()}
//                               {renderDiagnosisSuggestionTags()}
//                             </div>
//                           </div>
//                         </>
//                       }
//                     </div>
//                   )}

//                   {/* Summary */}
//                   {getEmrSetting('summary', 'show') && (
//                     <div ref={summaryRef} id="summary" className="mb-4 border th-br-10  px-2 pb-2 w-100 shadow-sm">
//                       <div
//                         className="d-flex mb-1 justify-content-between align-items-center "
//                         style={{ cursor: 'pointer' }}
//                         onClick={() => toggleSubSection('summary')}
//                       >
//                         <SectionHeader
//                           title={"Summary"}
//                           icon={<i className="fas fa-notes-medical"></i>}
//                           iconBgColor={"#CBB268"}
//                           iconColor={"#fff"}
//                         />
//                         <DownOutlined
//                           className={`rotate-icon ${activeSubSection === "summary" ? "open" : ""}`}
//                           style={{
//                             fontSize: "16px",
//                             marginRight: "8px",
//                           }}
//                         />
//                       </div>
//                       {activeSubSection !== 'summary' ?
//                         <>
//                           {/* Closed View */}
//                           <div className="d-flex gap-3 flex-wrap">
//                             {summaries?.map((each, index) => (
//                               <Tag
//                                 key={index + each}
//                                 color={""}
//                                 className="my-1"
//                                 style={{ cursor: "pointer", fontSize: "16px" }}
//                                 closable
//                                 onClose={() => {
//                                   let arr = summaries;
//                                   arr.splice(index, 1);
//                                   setSummaries([...arr]);
//                                 }}
//                               >
//                                 {each}
//                               </Tag>
//                             ))}
//                           </div>
//                         </>
//                         :
//                         <>
//                           <div>
//                             <Input
//                               onChange={(e) => {
//                                 setSummaryField(e.target.value);
//                               }}
//                               size="large"
//                               onKeyPress={(e) => {
//                                 if (
//                                   e.key === "Enter" &&
//                                   summaryField?.length > 0
//                                 ) {
//                                   saveSummary(e);
//                                 }
//                               }}
//                               value={summaryField}
//                               placeholder="Write Summary here..."
//                               suffix={
//                                 <Button
//                                   type="primary"
//                                   icon={<EnterOutlined />}
//                                   className="th-12"
//                                   size="small"
//                                   onClick={saveSummary}
//                                   hidden={summaryField?.length == 0}
//                                 >
//                                   Save
//                                 </Button>
//                               }
//                             />
//                             <div className="th-12">
//                               Press enter to save!
//                             </div>
//                             {summaries?.map((each, index) => (
//                               <Tag
//                                 key={index}
//                                 color={getRandomColor(index)}
//                                 style={{ cursor: "pointer", fontSize: "16px" }}
//                                 closable
//                                 onClose={() => {
//                                   let arr = summaries;
//                                   arr.splice(index, 1);
//                                   setSummaries([...arr]);
//                                 }}
//                               >
//                                 {each}
//                               </Tag>
//                             ))}
//                             {summaryTagList?.map((each) => (
//                               <Tag
//                                 color="blue"
//                                 style={{ cursor: "pointer", fontSize: "16px" }}
//                                 className="mt-1"
//                                 onClick={() => {
//                                   const val = (each || '').trim();
//                                   const exists = (summaries || []).some((s) => (s || '').trim().toLowerCase() === val.toLowerCase());
//                                   if (exists) {
//                                     message.info('Summary already added');
//                                     return;
//                                   }
//                                   setSummaries([...(summaries || []), each]);
//                                 }}
//                               >
//                                 {each}
//                               </Tag>
//                             ))}
//                           </div>
//                         </>
//                       }
//                     </div>
//                   )}
//                 </div>

//                 {/* Medicines Section */}
//                 {getEmrSetting('medicines', 'show') && (
//                   <div id="medicines" ref={medicinesRef} className="section-container">
//                     <h4 className="section-title">Medicines</h4>
//                     <div
//                       ref={medicineListRef}
//                       id="medicine-list"
//                       className="border th-br-10  px-2 pb-2 w-100 shadow-sm"
//                       style={{
//                         ...(prescription.some(med => isMedicineIncomplete(med)) ? {
//                           border: '2px solid #ff4d4f',
//                           borderRadius: '10px',
//                           boxShadow: '0 0 0 2px rgba(255, 77, 79, 0.2)'
//                         } : {})
//                       }}
//                     >
//                       <div
//                         className="d-flex justify-content-between "
//                         onClick={() => toggleSubSection('medicine-list')}
//                         style={{ cursor: 'pointer' }}
//                       >
//                         <SectionHeader
//                           title={"Medicines"}
//                           icon={<i className="fas fa-pills"></i>}
//                           iconBgColor={"#D43B15"}
//                           iconColor={"#fff"}
//                         />
//                         <DownOutlined
//                           className={`rotate-icon ${activeSubSection === "medicines" ? "open" : ""}`}
//                           style={{
//                             fontSize: "16px",
//                             marginRight: "8px",
//                           }}
//                         />
//                       </div>
//                       <div
//                         style={{
//                           overflowX: "auto",
//                         }}
//                       >
//                         {activeSubSection === 'medicine-list' ? (
//                           <>
//                             {/* Open View */}
//                             <div
//                               className={`my-2 rounded`}
//                               style={{ flexWrap: "wrap" }}
//                             >
//                               {preLoadedPresMedicineList?.map((each, index) => (
//                                 <Tag
//                                   key={each + index}
//                                   className="my-1"
//                                   style={{ cursor: "pointer", fontSize: "16px" }}
//                                   color={getRandomColor(index)}
//                                   onClick={() => {
//                                     onMedicineSelect(each?.value, each);
//                                   }}
//                                 >
//                                   {each?.data?.product_name}
//                                 </Tag>
//                               ))}
//                             </div>

//                             <div
//                               className="d-flex justify-content-end"
//                               style={{ gap: 2 }}
//                             >
//                               {prescription.length > 0 && (
//                                 <div className="">
//                                   <Tag
//                                     onClick={() => {
//                                       setMedicineNameModal(true);
//                                     }}
//                                     color="red"
//                                     className="th-14 py-1 th-br-5 th-pointer"
//                                     icon={<PlusOutlined />}
//                                   >
//                                     Group Selected Medicines
//                                   </Tag>
//                                 </div>
//                               )}
//                               <Tag
//                                 onClick={() => {
//                                   setShowMedicineGroup(true);
//                                 }}
//                                 className="py-1 th-14 th-pointer"
//                                 icon={<i className="fas fa-tablets pr-2"></i>}
//                               >
//                                 Select Medicine Group
//                               </Tag>
//                             </div>
//                           </>
//                         ) : null}
//                         {prescription?.length > 0 && (
//                           <DragDropContext onDragEnd={handleOnDragEnd}>
//                             <Droppable droppableId="prescriptionTable">
//                               {(provided) => (
//                                 <table
//                                   className="w-100 mt-2"
//                                   style={{
//                                     width: "100%",
//                                     whiteSpace: "nowrap",
//                                   }}
//                                   {...provided.droppableProps}
//                                   ref={provided.innerRef}
//                                 >
//                                   <MedicineTableHeader
//                                     setPrescription={setPrescription}
//                                     prescription={prescription}
//                                     setRefreshMedicineCounter={
//                                       setRefreshMedicineCounter
//                                     }
//                                   />
//                                   <tbody>
//                                     {prescription?.map((each, index) => (
//                                       <Draggable
//                                         key={index}
//                                         draggableId={`${index}`}
//                                         index={index}
//                                       >
//                                         {(provided) => (
//                                           <MedicineMetrics
//                                             setPrescription={setPrescription}
//                                             prescription={prescription}
//                                             key={index}
//                                             medicine={each}
//                                             index={index}
//                                             handleRemovePrescrip={
//                                               handleRemovePrescrip
//                                             }
//                                             refreshMedicineCounter={
//                                               refreshMedicineCounter
//                                             }
//                                             focusOnMedicineSearch={() => medicineSearchRef.current?.focus()}
//                                             providedProps={provided}
//                                           />
//                                         )}
//                                       </Draggable>
//                                     ))}
//                                   </tbody>
//                                 </table>
//                               )}
//                             </Droppable>
//                           </DragDropContext>
//                         )}
//                         {activeSubSection === 'medicine-list' ?
//                           <>
//                             <AutoComplete
//                               ref={medicineSearchRef}
//                               className="w-100 my-2"
//                               options={medicineOptions}
//                               style={{ width: 200 }}
//                               onSelect={onMedicineSelect}
//                               placeholder="Search Drug... (Press Tab or → to autocomplete)"
//                               backfill={true}
//                               value={medicineSerchValue}
//                               defaultActiveFirstOption={true}
//                               onChange={(newValue) => {
//                                 setMedicineSerchValue(newValue);
//                                 setValue(newValue.trim());
//                                 // Update first suggestion when search results change
//                                 if (medicineOptions && medicineOptions.length > 0) {
//                                   setFirstSuggestion(medicineOptions[0]);
//                                 } else {
//                                   setFirstSuggestion(null);
//                                 }
//                               }}
//                               onKeyDown={(e) => {
//                                 if ((e.key === "Tab" || e.key === "ArrowRight") && firstSuggestion && value && value.length > 0) {
//                                   e.preventDefault();
//                                   const suggestionText = firstSuggestion.value || firstSuggestion.label;
//                                   if (suggestionText && suggestionText.toLowerCase().startsWith(value.toLowerCase())) {
//                                     setValue(suggestionText);
//                                     setMedicineSerchValue(suggestionText);
//                                     // Don't auto-select, just fill the input
//                                   }
//                                 }
//                               }}
//                               onKeyPress={(e) => {
//                                 if (
//                                   e.key === "Enter" &&
//                                   value.length > 0 &&
//                                   medicineOptions.length === 0
//                                 ) {
//                                   setOpenDrawer(true);
//                                   addNewDrugForm.setFieldValue("product_name", value);
//                                   setMedicineSerchValue("");
//                                 }
//                               }}
//                               suffixIcon={
//                                 medicineSearching ? (
//                                   <Spin />
//                                 ) : (
//                                   <Button
//                                     type="primary"
//                                     size="small"
//                                     hidden={
//                                       medicineOptions.length !== 0 || value.length === 0
//                                     }
//                                     onClick={() => {
//                                       setOpenDrawer(true);
//                                       addNewDrugForm.setFieldValue("product_name", value);
//                                       setMedicineSerchValue("");
//                                     }}
//                                     style={{ pointerEvents: "auto" }}
//                                   >
//                                     Save
//                                   </Button>
//                                 )
//                               }
//                             >
//                             </AutoComplete>

//                             {/* Quick add drug button */}
//                             <div className="d-flex justify-content-end mb-2">
//                               <Button
//                                 type="primary"
//                                 icon={<PlusOutlined />}
//                                 onClick={() => {
//                                   setOpenDrawer(true);
//                                   addNewDrugForm.setFieldValue("product_name", medicineSerchValue || "");
//                                 }}
//                               >
//                                 Add Drug
//                               </Button>
//                             </div>

//                             {medicinalNote.show ? (
//                               <TextArea
//                                 allowClear={{
//                                   clearIcon: (
//                                     <CloseCircleFilled
//                                       onClick={() => {
//                                         setMedicinalNote({
//                                           show: false,
//                                           note: "",
//                                         });
//                                       }}
//                                     />
//                                   ),
//                                 }}
//                                 value={medicinalNote.note}
//                                 onChange={(e) =>
//                                   setMedicinalNote((prev) => ({
//                                     ...prev,
//                                     note: e.target.value,
//                                   }))
//                                 }
//                                 placeholder="Medicinal Note"
//                               />
//                             ) : (
//                               <Tag
//                                 onClick={() => {
//                                   setMedicinalNote({
//                                     show: true,
//                                     note: medicinalNote.note || "",
//                                   });
//                                 }}
//                                 color="purple"
//                                 className="th-14 py-1 th-br-5 th-pointer"
//                                 icon={<i className="far fa-file pr-2"></i>}
//                               >
//                                 Add Notes
//                               </Tag>
//                             )}
//                           </>
//                           :
//                           <>
//                             <p>Medical Note: {medicinalNote.note === "" ? "NA" : medicinalNote.note}</p>
//                             <div
//                               className="d-flex justify-content-center align-items-center py-5"
//                               onClick={() => toggleSubSection('medicine-list')}
//                               style={{ cursor: 'pointer' }}
//                             >
//                               <h5 className="text-muted">Click to add medicines</h5>
//                             </div>
//                           </>
//                         }
//                       </div>
//                     </div>
//                   </div>
//                 )}

//                 {/* Investigation Section */}
//                 {getEmrSetting('diagnostics', 'show') && (
//                   <div ref={investigationsRef} id="investigations" className="mb-4 border th-br-10 px-2 pb-2 w-100 shadow-sm">
//                     <div
//                       className="d-flex mb-1 justify-content-between align-items-center"
//                       onClick={() => toggleSubSection('investigations')}
//                       style={{ cursor: 'pointer' }}
//                     >
//                       <SectionHeader
//                         title={"Investigation"}
//                         icon={<i className="fas fa-flask"></i>}
//                         iconBgColor={"#7C3AED"}
//                         iconColor={"#fff"}
//                       />
//                       <DownOutlined
//                         className={`rotate-icon ${activeSubSection === "investigations" ? "open" : ""}`}
//                         style={{
//                           fontSize: "16px",
//                           marginRight: "8px",
//                         }}
//                       />
//                     </div>

//                     {activeSubSection !== 'investigations' ? (
//                       <>
//                         {/* Closed View */}
//                         <div className="mt-2 d-flex gap-3 flex-wrap">
//                           {investigations
//                             .filter(inv => inv.parameter?.trim())
//                             .map((inv, index) => {
//                               const isComplete = inv.parameter?.trim() && inv.result?.trim() && inv.unit?.trim();
//                               // Build display text with parameter, unit, and ref_range
//                               let displayText = capitalizeFirstLetter(inv.parameter);
//                               if (inv.unit && inv.unit.trim()) {
//                                 displayText += ` (${inv.unit.trim()})`;
//                               }
//                               if (inv.ref_range && inv.ref_range.trim()) {
//                                 displayText += ` [${inv.ref_range.trim()}]`;
//                               }
//                               const tooltip = `${capitalizeFirstLetter(inv.parameter)}${inv.result ? `: ${inv.result}` : ''}${inv.unit ? ` ${inv.unit}` : ''}${inv.ref_range ? ` (${inv.ref_range})` : ''}`;

//                               return (
//                                 <Tooltip key={inv.id} title={tooltip}>
//                                   <Tag
//                                     color={isComplete ? 'purple' : 'blue'}
//                                     style={{ cursor: 'pointer', fontSize: '14px' }}
//                                     closable
//                                     onClose={(e) => {
//                                       e.preventDefault();
//                                       removeInvestigation(inv.id);
//                                     }}
//                                     onClick={() => toggleSubSection('investigations')}
//                                   >
//                                     {displayText}
//                                   </Tag>
//                                 </Tooltip>
//                               );
//                             })}
//                         </div>
//                       </>
//                     ) : (
//                       <>
//                         {/* Open View */}
//                         {investigations.map((investigation, index) => {
//                           const isIncomplete = isInvestigationIncomplete(investigation);
//                           const errorStyle = isIncomplete ? { borderColor: '#ffb3b3', boxShadow: '0 0 0 2px rgba(255, 179, 179, 0.15)' } : {};
//                           const hasAnyValue = investigation.parameter?.trim() || investigation.result?.trim() || investigation.unit?.trim() || investigation.ref_range?.trim();

//                           return (
//                             <div key={investigation.id} className="mb-3">
//                               {!hasAnyValue ? (
//                                 // Show simple red-bordered input box when empty
//                                 <div className="row align-items-center">
//                                   <div className="col-md-10">
//                                     <AutoComplete
//                                       value={investigation.parameter}
//                                       options={investigationOptions}
//                                       onSearch={(value) => {
//                                         updateInvestigation(investigation.id, 'parameter', value);
//                                         if (value.length >= 2) {
//                                           searchInvestigationTemplates(value);
//                                         }
//                                       }}
//                                       onSelect={(value, option) => {
//                                         handleInvestigationSelect(investigation.id, option);
//                                       }}
//                                       onChange={(value) => {
//                                         updateInvestigation(investigation.id, 'parameter', value);
//                                       }}
//                                       onKeyPress={(e) => {
//                                         if (e.key === 'Enter') {
//                                           handleInvestigationEnterKey(investigation.id);
//                                         }
//                                       }}
//                                       placeholder="Enter investigation parameter..."
//                                       size="large"
//                                       className="w-100"
//                                       style={{
//                                         border: '2px solid #ffb3b3',
//                                         borderRadius: '6px',
//                                         boxShadow: '0 0 0 2px rgba(255, 179, 179, 0.15)'
//                                       }}
//                                     />
//                                   </div>
//                                   <div className="col-md-2">
//                                     {investigations.length > 1 && (
//                                       <Button
//                                         type="text"
//                                         danger
//                                         icon={<i className="fas fa-times"></i>}
//                                         onClick={() => removeInvestigation(investigation.id)}
//                                         size="large"
//                                       />
//                                     )}
//                                   </div>
//                                 </div>
//                               ) : (
//                                 // Show full row when user has entered any value
//                                 <div className="row align-items-center">
//                                   <div className="col-md-3">
//                                     <AutoComplete
//                                       value={investigation.parameter}
//                                       options={investigationOptions}
//                                       onSearch={(value) => {
//                                         updateInvestigation(investigation.id, 'parameter', value);
//                                         if (value.length >= 2) {
//                                           searchInvestigationTemplates(value);
//                                         }
//                                       }}
//                                       onSelect={(value, option) => {
//                                         handleInvestigationSelect(investigation.id, option);
//                                       }}
//                                       onChange={(value) => {
//                                         updateInvestigation(investigation.id, 'parameter', value);
//                                       }}
//                                       onKeyPress={(e) => {
//                                         if (e.key === 'Enter') {
//                                           handleInvestigationEnterKey(investigation.id);
//                                         }
//                                       }}
//                                       placeholder="Parameter"
//                                       size="large"
//                                       className="w-100"
//                                       style={isIncomplete && !investigation.parameter?.trim() ? errorStyle : {}}
//                                     />
//                                   </div>
//                                   <div className="col-md-2">
//                                     <Input
//                                       value={investigation.result}
//                                       onChange={(e) => updateInvestigation(investigation.id, 'result', e.target.value)}
//                                       onKeyPress={(e) => {
//                                         if (e.key === 'Enter') {
//                                           handleInvestigationEnterKey(investigation.id);
//                                         }
//                                       }}
//                                       placeholder="Result"
//                                       size="large"
//                                       style={isIncomplete && !investigation.result?.trim() ? errorStyle : {}}
//                                     />
//                                   </div>
//                                   <div className="col-md-2">
//                                     <Input
//                                       value={investigation.unit}
//                                       onChange={(e) => updateInvestigation(investigation.id, 'unit', e.target.value)}
//                                       onKeyPress={(e) => {
//                                         if (e.key === 'Enter') {
//                                           handleInvestigationEnterKey(investigation.id);
//                                         }
//                                       }}
//                                       placeholder="Unit"
//                                       size="large"
//                                       style={isIncomplete && !investigation.unit?.trim() ? errorStyle : {}}
//                                     />
//                                   </div>
//                                   <div className="col-md-3">
//                                     <Input
//                                       value={investigation.ref_range}
//                                       onChange={(e) => updateInvestigation(investigation.id, 'ref_range', e.target.value)}
//                                       onKeyPress={(e) => {
//                                         if (e.key === 'Enter') {
//                                           handleInvestigationEnterKey(investigation.id);
//                                         }
//                                       }}
//                                       placeholder="Reference Range"
//                                       size="large"
//                                       style={isIncomplete && !investigation.ref_range?.trim() ? errorStyle : {}}
//                                     />
//                                   </div>
//                                   <div className="col-md-2">
//                                     {investigations.length > 1 && (
//                                       <Button
//                                         type="text"
//                                         danger
//                                         icon={<i className="fas fa-times"></i>}
//                                         onClick={() => removeInvestigation(investigation.id)}
//                                         size="large"
//                                       />
//                                     )}
//                                   </div>
//                                 </div>
//                               )}
//                             </div>
//                           );
//                         })}

//                         {/* Warning for incomplete investigations */}
//                         {investigations.some(inv => isInvestigationIncomplete(inv)) && (
//                           <div className="mt-2 mb-3">
//                             <div className="alert alert-warning d-flex align-items-center" style={{
//                               backgroundColor: '#fff3cd',
//                               borderColor: '#ffeaa7',
//                               color: '#856404',
//                               fontSize: '14px',
//                               padding: '8px 12px'
//                             }}>
//                               <i className="fas fa-exclamation-triangle me-2" style={{ color: '#f39c12' }}></i>
//                               <span>Please complete all fields for each investigation row (Parameter, Result, Unit, Reference Range)</span>
//                             </div>
//                           </div>
//                         )}
//                       </>
//                     )}
//                   </div>
//                 )}

//                 {/* Follow Up Section */}
//                 {getEmrSetting('next_follow_up', 'show') && (
//                   <div id="follow-up" ref={followUpRef} className="section-container">
//                     <h4 className="section-title">Follow Up</h4>
//                     <div ref={followUpDateRef} id="followup-date" className="mb-4 border th-br-10  px-2 pb-2 w-100 shadow-sm">
//                      <div className="d-flex justify-content-between "
//     onClick={() => toggleSubSection('follow-up-date')}
//     style={{ cursor: 'pointer' }}
//   >
//     <SectionHeader
//       title={"Next follow up"}
//       icon={<i className="fas fa-calendar-check"></i>}
//       iconBgColor={"#2563EB"}
//       iconColor={"#fff"}
//     />
//     <DownOutlined
//       className={`rotate-icon ${activeSubSection === "follow-up-date" ? "open" : ""}`}
//       style={{
//         fontSize: "16px",
//         marginRight: "8px",
//       }}
//     />
//   </div>
//   {activeSubSection !== 'follow-up-date' ?
//     <div onClick={() => toggleSubSection('follow-up-date')} style={{ cursor: "pointer" }}>
//       <p>Follow Up After: {selectedFollowUp === null || selectedFollowUp === undefined ? "Not set" : 
//         (selectedFollowUp === -1 ? 
//           (selectedDate ? `${dayjs(selectedDate).format("DD MMM YYYY")}` : "No date selected") : 
//           ((followupOptions || []).find(o => String(o.value)===String(selectedFollowUp))?.label || `${days} days`)
//         )
//       }</p>

//       <p>Follow Up Note: {followupNote === "" ? "NA" : followupNote}</p>
      
//       {/* Add Clear/Reset button when a follow-up is selected */}
//       {(selectedFollowUp !== null && selectedFollowUp !== undefined) && (
//         <Button 
//           size="small" 
//           type="link" 
//           danger 
//           onClick={(e) => {
//             e.stopPropagation();
//             setSelectedFollowUp(null);
//             setSelectedDate(null);
//             setDays(7);
//             setFollowupNote("");
//           }}
//         >
//           Clear Selection
//         </Button>
//       )}
//     </div>
//     :
//     <>
//       <p className="mb-2 mt-2 th-12"> 
//         <InfoCircleOutlined /> Select one from the below options
//       </p>
      
//       {/* Add Clear/Reset option to the follow-up options */}
//       <div className="mb-2">
//         <Button 
//           size="small" 
//           type={selectedFollowUp === null ? "primary" : "default"}
//           onClick={() => {
//             setSelectedFollowUp(null);
//             setSelectedDate(null);
//             setDays(7);
//           }}
//           style={{ marginBottom: '10px' }}
//         >
//           No Follow Up
//         </Button>
//       </div>
      
//       <div
//         onClick={(e) => {
//           //USING EVENT DELEGATION
//           if (e?.target?.attributes["1"]?.value) {
//             handleSelectFollowUp(
//               e?.target?.attributes["1"]?.value
//             );
//           }
//         }}
//         className="date-filters d-flex flex-wrap align-items-between "
//       >
//         {followupOptions?.map(({ label, value }) => (
//           <div
//             className={
//               selectedFollowUp == value
//                 ? "date-filters__button-selected"
//                 : "date-filters__button bg-white"
//             }
//             key={value}
//           >
//             <div
//               className="date-filters__button__content d-flex align-items-center"
//               style={{ cursor: 'pointer', fontSize: '16px' }}
//               value={value}
//             >
//               {value == -1
//                 ? selectedDate
//                   ? `${dayjs(selectedDate).format(
//                     "DD MMM YY"
//                   )}`
//                   : label
//                 : label}{" "}
//               {value == -1 && (
//                 <i className="mx-2 fas fa-calendar-week"></i>
//               )}
//             </div>
//           </div>
//         ))}
//       </div>
//       <div className="mt-2">
//         <TextArea
//           onChange={(e) => {
//             setFollowupNote(e.target.value);
//           }}
//           value={followupNote}
//           placeholder="Follow Up Note"
//           rows={3}
//           size="large"
//         />
//       </div>
//     </>
//   }
// </div>

//                     {/* Advice */}
//                     {getEmrSetting('advice', 'show') && (
//                     <div ref={adviceRef} id="advice" className="mb-4 border th-br-10  px-2 pb-2 w-100 shadow-sm">
//   <div className="d-flex mb-1 justify-content-between align-items-center"
//     onClick={() => toggleSubSection('advice')}
//     style={{ cursor: 'pointer' }}
//   >
//     <SectionHeader
//       title={"Advice"}
//       icon={<i className="fas fa-comment-medical"></i>}
//       iconBgColor={"#15803D"}
//       iconColor={"#fff"}
//     />
//     <div className="ms-auto d-flex align-items-center">
//       <DownOutlined
//         className={`rotate-icon ${activeSubSection === "advice" ? "open" : ""}`}
//         style={{
//           fontSize: "16px",
//           marginRight: "8px",
//         }}
//       />
//       <Tooltip title="Toggle advice suggestions">
//         <span
//           className="d-flex align-items-center gap-2"
//           onClick={(e) => e.stopPropagation()}
//         >
//           <span className="th-12 text-muted">Suggestions</span>
//           <Switch
//             size="small"
//             checked={adviceSuggestionsEnabled}
//             onChange={(val) => setAdviceSuggestionsEnabled(val)}
//           />
//         </span>
//       </Tooltip>
//     </div>
//   </div>
//   <div>
//     <div
//       className={`my-2 rounded`}
//       style={{ flexWrap: "wrap" }}
//     >
//       {advice?.map((each, index) => (
//         <Tag
//           key={each + index}
//           color={""}
//           style={{ cursor: "pointer", fontSize: "16px" }}
//           closable
//           onClose={() => {
//             let arr = advice;
//             arr.splice(index, 1);
//             setAdvice([...arr]);
//           }}
//         >
//           {each}
//         </Tag>
//       ))}
//     </div>
//     {activeSubSection === 'advice' &&
//       <>
//         <Input
//           onChange={(e) => {
//             setAdviceField(e.target.value);
//           }}
//           size="large"
//           onKeyPress={(e) => {
//             if (
//               e.key === "Enter" &&
//               adviceField?.length > 0
//             ) {
//               saveAdvice(e);
//             }
//           }}
//           value={adviceField}
//           placeholder="Write Advice here..."
//           suffix={
//             <Button
//               type="primary"
//               icon={<EnterOutlined />}
//               className="th-12"
//               size="small"
//               onClick={saveAdvice}
//               hidden={adviceField?.length == 0}
//             >
//               Save
//             </Button>
//           }
//         />
//         <div className="th-12">Press enter to save!</div>

//         {/* Conditionally show advice suggestions based on toggle state */}
//         {adviceSuggestionsEnabled && (
//           <div className="mt-2">
//             <p className="th-12 text-muted mb-1">Suggestions:</p>
//             {adviceTagList?.map((each, index) => (
//               <Tag
//                 key={index}
//                 color="blue"
//                 style={{ cursor: "pointer", fontSize: "16px" }}
//                 className="mt-1 mr-1"
//                 onClick={(e) => {
//                   e.preventDefault();
//                   setAdvice([...advice, each]);
//                 }}
//               >
//                 {each}
//               </Tag>
//             ))}
//           </div>
//         )}
//       </>
//     }
//   </div>
// </div>
//                     )}  
//                     {/* Instructions */}
//                     {getEmrSetting('instructions', 'show') && (
//                       <div ref={instructionsRef} id="instructions" className="mb-4 border th-br-10  px-2 pb-2 w-100 shadow-sm">
//                         <div
//                           className="d-flex mb-1 justify-content-between align-items-center "
//                           style={{ cursor: 'pointer' }}
//                           onClick={() => toggleSubSection('instructions')}
//                         >
//                           <SectionHeader
//                             title={"Instructions"}
//                             icon={<i className="far fa-clipboard"></i>}
//                             iconBgColor={"#8B5CF6"}
//                             iconColor={"#fff"}
//                           />
//                           <DownOutlined
//                             className={`rotate-icon ${activeSubSection === "instructions" ? "open" : ""}`}
//                             style={{
//                               fontSize: "16px",
//                               marginRight: "8px",
//                             }}
//                           />
//                         </div>
//                         <div>
//                           <div
//                             className={`  my-2 rounded`}
//                             style={{ flexWrap: "wrap" }}
//                           >
//                             {instruction?.map((each, index) => (
//                               <Tag
//                                 key={each + index}
//                                 color={""}
//                                 style={{ cursor: "pointer", fontSize: "16px" }}
//                                 closable
//                                 onClose={() => {
//                                   let arr = instruction;
//                                   arr.splice(index, 1);
//                                   setInstruction([...arr]);
//                                 }}
//                               >
//                                 {each}
//                               </Tag>
//                             ))}
//                           </div>
//                           {activeSubSection === 'instructions' &&
//                             <>
//                               <div className="position-relative">
//                                 <TextArea
//                                   size="large"
//                                   rows={4}
//                                   onChange={(e) => {
//                                     setInstructionField(e.target.value);
//                                   }}
//                                   onKeyPress={(e) => {
//                                     if (
//                                       e.key === "Enter" &&
//                                       instructionField?.length > 0
//                                     ) {
//                                       saveInstruction(e);
//                                     }
//                                   }}
//                                   value={instructionField}
//                                   placeholder="Write Instruction here..."
//                                 />
//                                 <Button
//                                   type="primary"
//                                   icon={<EnterOutlined />}
//                                   className="th-12 position-absolute"
//                                   size="small"
//                                   onClick={saveInstruction}
//                                   style={{
//                                     top: "10px",
//                                     right: "11px",
//                                   }}
//                                   hidden={instructionField?.length == 0}
//                                 >
//                                   Save
//                                 </Button>
//                               </div>
//                               <div className="th-12">Press enter to save!</div>

//                               {instructionTagList?.map((each) => (
//                                 <Tag
//                                   color="blue"
//                                   style={{ cursor: "pointer", fontSize: "16px" }}
//                                   onClick={() => {
//                                     setInstruction([...instruction, each]);
//                                   }}
//                                 >
//                                   {each}
//                                 </Tag>
//                               ))}
//                             </>
//                           }
//                         </div>
//                       </div>
//                     )}
//                   </div>
//                 )}

//                 {/* Diagnostic Section */}
//                 {getEmrSetting('diagnostics', 'show') && (
//                   <div id="diagnostic" ref={diagnosticRef} className="section-container">
//                     <h4 className="section-title">Diagnostic</h4>
//                     <div ref={diagnosticTestsRef} id="diagnostic-tests" className="mb-4 border th-br-10  px-2 pb-2 w-100 shadow-sm">
//                       <div
//                         className="d-flex mb-1 justify-content-between align-items-center"
//                         onClick={() => toggleSubSection('diagnostic-tests')}
//                         style={{ cursor: 'pointer' }}
//                       >
//                         <SectionHeader
//                           title={"Diagnostics"}
//                           icon={<i className="fas fa-vial"></i>}
//                           iconBgColor={"#0369A1"}
//                           iconColor={"#fff"}
//                         />
//                         <DownOutlined
//                           className={`rotate-icon ${activeSubSection === "diagnostic-tests" ? "open" : ""}`}
//                           style={{
//                             fontSize: "16px",
//                             marginRight: "8px",
//                           }}
//                         />
//                       </div>

//                       {activeSubSection !== 'diagnostic-tests' ?
//                         <>
//                           {/*  Closed View */}
//                           {((labTest || []).some(e => (e?.name || '').trim().length > 0)) ? (
//                             <div className="mt-2 d-flex gap-3 flex-wrap">
//                               {(labTest || []).filter(e => (e?.name || '').trim().length > 0).map((each, index) => (
//                                 <Tooltip title={each?.synonyms}>
//                                   <Tag
//                                     color={""}
//                                     style={{ cursor: 'pointer', fontSize: '16px' }}
//                                     key={each?.id}
//                                     closable
//                                     onClose={() => {
//                                       handleRemoveLabTest(each?.id);
//                                     }}
//                                   >
//                                     {each?.name}
//                                   </Tag>
//                                 </Tooltip>
//                               ))}
//                             </div>
//                           ) : (
//                             <div
//                               className="d-flex justify-content-center align-items-center py-5"
//                               onClick={() => toggleSubSection('diagnostic-tests')}
//                               style={{ cursor: 'pointer' }}
//                             >
//                               <h5 className="text-muted">Click to add diagnostics</h5>
//                             </div>
//                           )}
//                         </>
//                         :
//                         <>
//                           {/* Open View */}
//                           {activeSubSection === 'diagnostic-tests' &&
//                             <>
//                               <AutoComplete
//                                 className="w-100 my-2"
//                                 value={labTestFieldValue}
//                                 options={labTestOptions}
//                                 style={{ width: 200 }}
//                                 size="large"
//                                 onSelect={(e, val) => {
//                                   onLabTestSelect(val);
//                                 }}
//                                 placeholder="Search Labtest Name..."
//                                 onChange={(newValue) => {
//                                   setLabTestFieldValue(newValue);
//                                 }}
//                                 // Add filter to exclude already selected options
//                                 filterOption={(inputValue, option) => {
//                                   if (!option || !option.data || !option.value) return false;
                                  
//                                   const isAlreadySelected = labTest.some(
//                                     test => test.id === option.data.id || 
//                                             (test.name && option.value && 
//                                             test.name.toLowerCase() === option.value.toLowerCase())
//                                   );
//                                   return !isAlreadySelected && option.value.toLowerCase().includes(inputValue.toLowerCase());
//                                 }}
//                               />
//                               <div>
//                                 {mostUsedLabTests?.map((each) => {
//                                     if (!each?.data) return null;
                                    
//                                     let selected = labTest?.some((e) => e.id === each.data.id);
                                    
//                                     // Also check by name for additional safety
//                                     const nameSelected = labTest?.some(
//                                       (e) => e.name && each.data.name && 
//                                               e.name.toLowerCase() === each.data.name.toLowerCase()
//                                     );
                                    
//                                     selected = selected || nameSelected;
                                    
//                                     return (
//                                       <Tooltip key={each.data.id} title={each.data.synonyms || each.data.name}>
//                                         <Tag
//                                           className="m-1"
//                                           style={{ cursor: "pointer", fontSize: "16px" }}
//                                           color={selected ? "" : "blue"}
//                                           onClick={() => {
//                                             if (!selected) {
//                                               onLabTestSelect(each);
//                                             } else {
//                                               handleRemoveLabTest(each.data.id);
//                                             }
//                                           }}
//                                         >
//                                           {each.data.name}
//                                         </Tag>
//                                       </Tooltip>
//                                     );
//                                   })}
//                                 {renderLabTestTags()}
//                               </div>
//                             </>
//                           }
//                         </>
//                       }
//                     </div>
//                   </div>
//                 )}

//                 {/* New Observations Section */}
//                 <div id="observations" ref={observationsRef} className="mb-4 border th-br-10 px-2 pb-2 w-100 shadow-sm">
//                   <div
//                     className="d-flex mb-1 justify-content-between align-items-center"
//                     onClick={() => toggleSubSection('observations')}
//                     style={{ cursor: 'pointer' }}
//                   >
//                     <SectionHeader
//                       title={"Observations"}
//                       icon={<i className="fas fa-eye"></i>}
//                       iconBgColor={"#6366F1"}
//                       iconColor={"#fff"}
//                     />
//                     <DownOutlined
//                       className={`rotate-icon ${activeSubSection === "observations" ? "open" : ""}`}
//                       style={{
//                         fontSize: "16px",
//                         marginRight: "8px",
//                       }}
//                     />
//                   </div>
//                   {activeSubSection !== 'observations' ?
//                     <>
//                       {/* Closed View */}
//                       <div className="d-flex gap-3 flex-wrap">
//                         {observations?.map((each, index) => (
//                           <Tag
//                             key={index + each}
//                             className="th-pointer my-1"
//                             style={{ cursor: "pointer", fontSize: "16px" }}
//                             closable={observations?.some(
//                               (item) => item == each || item?.value === each
//                             )}
//                             onClose={(e) => {
//                               e.preventDefault(); // prevents click bubbling to `onClick`
//                               const valueToRemove = each?.value || each;
//                               setObservations(observations.filter(
//                                 (item) => item !== valueToRemove && item?.value !== valueToRemove
//                               ));
//                             }}
//                             color={
//                               !observations?.some(
//                                 (item) =>
//                                   item == each?.value || item === each
//                               )
//                                 ? getRandomColor(index)
//                                 : ""
//                             }
//                             onClick={() => {
//                               if (
//                                 !observations?.some(
//                                   (item) =>
//                                     item == each?.value ||
//                                     item === each
//                                 )
//                               )
//                                 setObservations([...observations, each]);
//                             }}
//                           >
//                             {each}
//                           </Tag>
//                         ))}
//                       </div>
//                     </>
//                     :
//                     <>
//                       {/* Open View */}
//                       <div>
//                         <Input
//                           size="large"
//                           onChange={(e) => {
//                             setObservationField(e.target.value);
//                           }}
//                           onKeyPress={(e) => {
//                             if (
//                               e.key === "Enter" &&
//                               observationField?.length > 0
//                             ) {
//                               saveObservation(e);
//                             }
//                           }}
//                           value={observationField}
//                           placeholder="Write Observation here..."
//                           suffix={
//                             <Button
//                               type="primary"
//                               icon={<EnterOutlined />}
//                               className="th-12"
//                               size="small"
//                               onClick={saveObservation}
//                               hidden={observationField?.length == 0}
//                               style={{ pointerEvents: "auto" }}
//                             >
//                               Save
//                             </Button>
//                           }
//                         />
//                         <div className="th-12">
//                           Press enter to save!
//                         </div>
//                         <div className="d-flex gap-3 flex-wrap">
//                           {observations?.map((each, index) => (
//                             <Tag
//                               key={index}
//                               color={getRandomColor(index)}
//                               style={{ cursor: "pointer", fontSize: "16px" }}
//                               closable
//                               onClose={() => {
//                                 let arr = observations;
//                                 arr.splice(index, 1);
//                                 setObservations([...arr]);
//                               }}
//                             >
//                               {each}
//                             </Tag>
//                           ))}
//                           {observationTagList?.map((each) => (
//                             <Tag
//                               color="blue"
//                               style={{ cursor: "pointer", fontSize: "16px" }}
//                               className="mt-1"
//                               onClick={() => {
//                                 setObservations([...observations, each]);
//                               }}
//                             >
//                               {each}
//                             </Tag>
//                           ))}
//                         </div>
//                       </div>
//                     </>
//                   }
//                 </div>

//                 {/* Empty box */}
//                 <div style={{ height: "60vh" }}>
//                   <div className="mt-4">
//                     <Button
//                       onClick={handleSubmit}
//                       type="primary"
//                       icon={<SendOutlined />}
//                       block
//                       disabled={areAllEmrSettingsDisabled()}
//                     >
//                       Preview & Submit
//                     </Button>
//                   </div>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//       )}
//       <Modal
//         open={patientModal}
//         onCancel={() => {
//           if (!patient) {
//             navigate("/");
//           }
//           setPatientModal(false);
//         }}
//         style={{ top: "20px" }}
//         title={<h5>Select Patient</h5>}
//         footer={null}
//         centered={false}
//         className="th-full-screen-modal"
//         width={window.innerWidth > 1000 ? 700 : window.innerWidth - 10}
//       >
//         <div className="my-3">
//           <Input
//             onChange={(e) => {
//               setSearch(e.target.value);
//             }}
//             size="large"
//             placeholder="Search by contact"
//             suffix={
//               <Button
//                 className=""
//                 icon={<SearchOutlined />}
//                 onClick={() => handleSearchPatient({ contact: search })}
//                 type="primary"
//               >
//                 Search
//               </Button>
//             }
//           />
//         </div>
//         <Table
//           dataSource={patientList}
//           loading={patientLoading}
//           columns={columns}
//           pagination={{ pageSize: 6 }}
//         />
//       </Modal>
//       <Modal
//         open={historyModal}
//         onCancel={() => {
//           setHistoryModal(false);
//         }}
//         title={"Prescription History"}
//         width={window.innerWidth}
//         className="th-full-screen-modal"
//         footer={null}
//       >
//         {noData ? (
//           <Empty />
//         ) : (
//           <Collapse
//             bordered={false}
//             defaultActiveKey={[]}
//             expandIcon={({ isActive }) => (
//               <CaretRightOutlined rotate={isActive ? 90 : 0} />
//             )}
//             items={getHistoryItems(history)}
//           />
//         )}
//       </Modal>
//       <Drawer
//         title={"Add Drug"}
//         closable={false}
//         onClose={onAddNewDrugDrawerClose}
//         open={openDrawer}
//         maskClosable={false}
//         footer={[
//           <Button
//             className="mr-2"
//             onClick={onAddNewDrugDrawerClose}
//           >
//             Cancel
//           </Button>,
//           <Button type="primary" htmlType="submit" form="addDrugForm">
//             Submit
//           </Button>,
//         ]}
//       >
//         <Form
//           name="addDrugForm"
//           form={addNewDrugForm}
//           onFinish={addDrugHandler}
//           layout="vertical"
//         >
//           <Form.Item
//             label="Product Name"
//             placeholder="Product Name"
//             name="product_name"
//             rules={[{ required: true, message: "Please enter Product Name!" }]}
//           >
//             <Input type="text" />
//           </Form.Item>
//           <Form.Item
//             label="Manufacturer"
//             placeholder="Manufacturer"
//             name="manufacturer"
//             rules={[{ message: "Please enter Manufacturer !" }]}
//           >
//             <Input type="text" />
//           </Form.Item>
//           <Form.Item
//             label="Drug Form"
//             placeholder="Drug Form"
//             name="drug_form"
//             rules={[{ required: true, message: "Please enter Drug Form!" }]}
//           >
//             <Input type="text" />
//           </Form.Item>
//           <Form.Item
//             label="Composition Name"
//             placeholder="Composition Name"
//             name="composition_name"
//             rules={[
//               { required: true, message: "Please enter Composition Name!" },
//             ]}
//           >
//             <TextArea rows={3} />
//           </Form.Item>

//           <Form.Item
//             label="Shedule"
//             name="shedule"
//             rules={[{ message: "Please enter Shedule!" }]}
//           >
//             <Input type="text" />
//           </Form.Item>

//           <Form.Item
//             label="Therapeutic Class"
//             name="therapeutic_class"
//             rules={[{ message: "Please enter Therapeutic Class!" }]}
//           >
//             <Input type="text" />
//           </Form.Item>

//           <Form.Item
//             label="Prescription"
//             name="prescription"
//             rules={[{ message: "Please enter Prescription!" }]}
//           >
//             <Input type="text" />
//           </Form.Item>

//           <Form.Item
//             label="Route Of Administration"
//             name="route_of_administration"
//             rules={[
//               {
//                 message: "Please enter Route Of Administration!",
//               },
//             ]}
//           >
//             <Input type="text" />
//           </Form.Item>

//           <Form.Item
//             label="Intake"
//             name="intake"
//             rules={[{ message: "Please enter Intake!" }]}
//           >
//             <Input type="text" />
//           </Form.Item>

//           <Form.Item
//             label="Storage"
//             name="storage"
//             rules={[{ message: "Please enter Storage!" }]}
//           >
//             <Input type="text" />
//           </Form.Item>
//           {/*  */}
//         </Form>
//       </Drawer>
//       <Modal
//         open={showDetails}
//         title={null}
//         closeIcon={null}
//         onCancel={() => {
//           setShowDetails(false);
//         }}
//         footer={[
//           <Button
//             onClick={() => {
//               setShowDetails(false);
//             }}
//           >
//             Cancel
//           </Button>,
//           <Button
//             danger
//             onClick={() => {
//               vitalsForm.resetFields();
//             }}
//             icon={<DeleteOutlined />}
//           >
//             Clear
//           </Button>,
//           <Button htmlType="submit" form="vitalForm" type="primary">
//             Submit
//           </Button>,
//         ]}
//       >
//         <Form
//           id={"vitalForm"}
//           onFinish={updateVitals}
//           form={vitalsForm}
//           layout="vertical"
//         >
//           <div className="d-flex w-100 th-bg-grey-1 th-br-10 p-2">
//             <div className="">
//               {patient?.avatar ? (
//                 <Avatar size={60} src={patient?.avatar} />
//               ) : (
//                 <Avatar size={60} icon={<UserOutlined />} />
//               )}
//             </div>
//             <div className="d-flex justify-content-between">
//               <div className="px-3">
//                 <h6 className="m-0 text-capitalize">
//                   {[
//                     patient?.prefix ? mapPatientPrefix[patient?.prefix] : "",
//                     patient?.first_name ?? "",
//                     patient?.last_name ?? "",
//                   ]?.join(" ")}
//                 </h6>
//                 <div className="d-flex flex-column  alilgn-items-center ">
//                   <p className="m-0">
//                     Age :{" "}
//                     {patient?.dob ? calculateAge(patient?.dob) : patient?.age}{" "}
//                   </p>
//                   <p className="m-0 text-capitalize">Sex : {patient?.gender}</p>
//                 </div>
//               </div>
//               <div className="col-md-8">
//                 <Input
//                   className="w-100"
//                   value={vitalSign?.referred_by}
//                   onChange={(e) =>
//                     setVitalSign({ ...vitalSign, referred_by: e.target.value })
//                   }
//                   placeholder="Referred By"
//                 />
//               </div>
//             </div>
//           </div>

//           <div
//             style={{
//               maxHeight: "300px",
//               overflowY: "scroll",
//             }}
//             className="row align-items-center mt-3"
//           >
//             <div className="col-md-12">
//               <p className=" th-16 th-fw-500">Primary Sign</p>
//             </div>
            


//             <div className="col-md-6">
//   <Form.Item
//     label="Weight (Kg)"
//     name="weight"
//     rules={[
//       {
//         required: true,
//         message: "Please enter a valid positive number",
//       },
//       {
//         validator(_, value) {
//           if (value && value <= 0) {
//             return Promise.reject("Weight must be a positive number");
//           }
//           if (value && value > 700) {
//             return Promise.reject("Weight cannot be greater than 700");
//           }
//           return Promise.resolve();
//         },
//       },
//     ]}
//   >
//     <InputNumber className="w-100" min={1} max={700} />
//   </Form.Item>
// </div>

//             <div className="col-md-6">
//               <Form.Item
//                 name={"pulse"}
//                 label="Pulse(Heart beat / min)"
//                 rules={[
//                   {
//                     validator(_, value) {
//                       if (value && (value < 10 || value > 200)) {
//                         return Promise.reject(
//                           "Pulse should be between 10 & 200"
//                         );
//                       }
//                       return Promise.resolve();
//                     },
//                   },
//                 ]}
//               >
//                 <InputNumber className="w-100" />
//               </Form.Item>
//             </div>
//             <div className="col-md-6">
//               <Form.Item
//                 label="Systolic BP"
//                 name={"low_bp"}
//                 rules={[
//                   {
//                     validator(_, value) {
//                       if (value && (value < 50 || value > 300)) {
//                         return Promise.reject(
//                           "Systolic BP should be between 50 & 300"
//                         );
//                       }
//                       return Promise.resolve();
//                     },
//                   },
//                 ]}
//               >
//                 <InputNumber className="w-100" />
//               </Form.Item>
//             </div>
//             <div className="col-md-6">
//               <Form.Item
//                 label="Diastolic BP"
//                 name={"high_bp"}
//                 rules={[
//                   {
//                     validator(_, value) {
//                       if (value && (value < 25 || value > 200)) {
//                         return Promise.reject(
//                           "Diastolic BP should be between 25 & 200"
//                         );
//                       }
//                       return Promise.resolve();
//                     },
//                   },
//                 ]}
//               >
//                 <InputNumber className="w-100" />
//               </Form.Item>
//             </div>

//             <div className="col-md-6">
//               <Form.Item name={"temperature"} label="Body Temperature(°F)">
//                 <InputNumber className="w-100" />
//               </Form.Item>
//             </div>
//             <div className="col-md-6">
//               <Form.Item
//                 label="Respiratory Rate (Breaths/min)"
//                 name={"respiratory_rate"}
//                 rules={[
//                   {
//                     validator(_, value) {
//                       if (value && (value < 10 || value > 70)) {
//                         return Promise.reject(
//                           "Respiration rate should be between 10 & 70"
//                         );
//                       }
//                       return Promise.resolve();
//                     },
//                   },
//                 ]}
//               >
//                 <InputNumber className="w-100" />
//               </Form.Item>
//             </div>
           
//             <div className="col-md-6">
//   <Form.Item
//     label="Height"
//     name="height"
//     rules={[
//       {
//         validator: (_, value) => {
//           if (value === undefined || value === null || value === "") {
//             return Promise.reject("Please enter a valid positive number");
//           }
//           if (value <= 0) {
//             return Promise.reject("Height must be a positive number");
//           }
//           return Promise.resolve();
//         },
//       },
//     ]}
//   >
//     <InputNumber className="w-100" min={1} />
//   </Form.Item>
// </div>


// <div className="col-md-6">
//   <Form.Item
//     label="Height Unit"
//     name="height_unit"
//     initialValue="feet"
//   >
//     <Select className="w-100" defaultValue="feet">
//       <Select.Option value="feet">feet</Select.Option>
//       <Select.Option value="cm">cm</Select.Option>
//       <Select.Option value="m">m</Select.Option>
//     </Select>
//   </Form.Item>
// </div>

//             <div className="col-md-6">
//               <Form.Item name={"menstrual"} label="Menstrual cycle(/MC)">
//                 <InputNumber className="w-100" />
//               </Form.Item>
//             </div>
//             <div className="col-md-6">
//               <Form.Item
//                 name={"glucose_level"}
//                 label="Blood Glucose level(mg/dL)"
//               >
//                 <InputNumber className="w-100" />
//               </Form.Item>
//             </div>
//             <div className="col-md-6">
//               <Form.Item name={"blood_group"} label="Blood Group">
//                 <Select allowClear placeholder="Blood Group" className="w-100">
//                   <Select.Option value="a+">A+</Select.Option>
//                   <Select.Option value="a-">A-</Select.Option>
//                   <Select.Option value="b+">B+</Select.Option>
//                   <Select.Option value="b-">B-</Select.Option>
//                   <Select.Option value="o+">O+</Select.Option>
//                   <Select.Option value="o-">O-</Select.Option>
//                   <Select.Option value="ab+">AB+</Select.Option>
//                   <Select.Option value="ab-">AB-</Select.Option>
//                 </Select>
//               </Form.Item>
//             </div>
//             <div className="col-md-6">
//               <Form.Item label="Allergy" name="allergy">
//                 <Input className="w-100" placeholder="Allergy" />
//               </Form.Item>
//             </div>

//             <div className="col-md-6">
//               <Form.Item name="medical_history" label="Medical History">
//                 <Space.Compact className="w-100">
//                   <Input
//                     value={medicalHistoryInput}
//                     onChange={(e) => {
//                       setMedicalHistoryInput(e.target.value);
//                     }}
//                   />
//                   <Button
//                     onClick={() => {
//                       if (!medicalHistoryInput) {
//                         return;
//                       }
//                       setVitalSign({
//                         ...vitalSign,
//                         medical_history:
//                           vitalSign?.medical_history == null
//                             ? `${medicalHistoryInput}`
//                             : `${vitalSign?.medical_history},${medicalHistoryInput}`,
//                       });
//                       setMedicalHistoryInput("");
//                     }}
//                     // size="large"
//                     type="primary"
//                   >
//                     Add
//                   </Button>
//                 </Space.Compact>
//                 <div className="d-flex flex-wrap gap-3">
//                   {vitalSign?.medical_history
//                     ?.split(",")
//                     ?.map((item, index) => {
//                       return (
//                         <Tag
//                           key={item}
//                           color="#7594D1"
//                           closable
//                           className="my-2"
//                           onClose={(e) => {
//                             let updatedMedicalHistoryList =
//                               vitalSign?.medical_history
//                                 ?.split(",")
//                                 ?.filter((each) => each != item);

//                             setVitalSign({
//                               ...vitalSign,
//                               medical_history:
//                                 updatedMedicalHistoryList?.length > 0
//                                   ? updatedMedicalHistoryList?.join(",")
//                                   : null,
//                             });
//                           }}
//                           style={{
//                             display: "flex",
//                             justifyContent: "space-between",
//                             alignItems: "center",
//                           }}
//                         >
//                           {item}
//                         </Tag>
//                       );
//                     })}
//                 </div>
//               </Form.Item>
//             </div>
//           </div>
//         </Form>
//       </Modal>


//       <AnatomyDrawer
//         showAnatomyDrawer={showAnatomyDrawer}
//         setShowAnatomyDrawer={setShowAnatomyDrawer}
//       />
//       <TemplateDrawer
//         open={templateDrawer}
//         onClose={() => {
//           setTemplateDrawer(false);
//         }}
//         handleSelectTemplate={handleSelectTemplate}
//       />
    
//                 <Modal
//             open={followUpDateModal}
//             title={
//               <div className="d-flex justify-content-between align-items-center">
//                 <div>Select Follow Up Date</div>
//                 <CloseOutlined 
//                   onClick={() => setFollowUpDateModal(false)}
//                   style={{ cursor: 'pointer' }}
//                 />
//               </div>
//             }
//             closable={false}
//             footer={null}
//           >
//             <Calendar
//   onChange={(e) => {
//     // Only allow future dates
//     if (e.isAfter(dayjs())) {
//       setSelectedDate(e);
//       setFollowUpDateModal(false);
//     } else {
//       message.error("Please select a future date");
//     }
//   }}
//   fullscreen={false}
//   disabledDate={(current) => {
//     // Disable past dates
//     return current && current < dayjs().startOf('day');
//   }}
// />
//           </Modal>
//       {limitExceedModal && (
//         <LimitExceedModal
//           open={limitExceedModal}
//           onClose={() => {
//             setLimitExceedModal(false);
//           }}
//         />
//       )}
//       {paymentModal && (
//         <PaymentModal
//           open={paymentModal}
//           onClose={() => setPaymentModal(false)}
//           appointment={JSON.parse(sessionStorage.getItem("appointmentDetails")) || location?.state?.appointmentDetails}
//           successCallBack={() => { }}
//         // showAppointmentType={details?.is_clinic_booking}
//         />
//       )}
//       <PostPrescriptionGenerationModal
//         open={prescriptionGeneratedModal}
//         handleNavigatePostCompletion={handleNavigatePostCompletion}
//       />
//       <SymptomSeverityModal
//         modalData={symptomSeverityModalData}
//         onClose={() => {
//           setSymptomSeverityModalData((prev) => ({
//             open: false,
//             symptom: null,
//             symptomData: null,
//             severityData: {
//               note: "",
//               facing_since: "",
//               severity: "",
//             },
//           }));
//         }}
//         setSymptomSeverityData={setSymptomSeverityData}
//         onDeleteSymptom={() => {
//           handleRemoveSymptoms(
//             symptomSeverityModalData?.symptom
//           );
//           setPrefilledObservations(
//             prefilledObservations?.filter(
//               (e) =>
//                 e?.data?.symptomes_fk !==
//                 symptomSeverityModalData?.symptom?.id
//             )
//           );
//           setPrefilledDiagnosis(
//             prefilledDiagnosis?.filter(
//               (e) =>
//                 e?.data?.symptomes_fk !==
//                 symptomSeverityModalData?.symptom?.id
//             )
//           );
//         }}
//       />
//       <Modal
//         open={medicineNameModal}
//         onCancel={() => {
//           setMedicineNameModal(false);
//         }}
//         title={
//           <div className="pr-5 d-flex justify-content-between align-items-center">
//             <div className="mr-3">Save Medicine Template</div>
//           </div>
//         }
//         okText="Save"
//         okButtonProps={{
//           htmlType: "submit",
//           form: "templateForm",
//           type: "primary",
//           loading: medicineTemplateLoading,
//         }}
//       >
//         <Form
//           layout="vertical"
//           form={medicineTemplateForm}
//           id="templateForm"
//           onFinish={({ title }) => {
//             console.log("OnFinish called with title:", title);
//             console.log("Form values:", medicineTemplateForm.getFieldsValue());
//             saveAsMedicineTemplate(title);
//           }}
//           onFinishFailed={(errorInfo) => {
//             console.log("Form validation failed:", errorInfo);
//             console.log("Form values on failure:", medicineTemplateForm.getFieldsValue());
//           }}
//           onValuesChange={(changedValues, allValues) => {
//             console.log("Form values changed:", changedValues, allValues);
//             console.log("Form values:", medicineTemplateForm.getFieldsValue());
//           }}
//         >
//           <Form.Item
//             name="title"
//             label="Save As"
//             rules={[{ required: true, message: "Title is required" }]}
//           >
//             <Input 
//               placeholder="Name of the Complaint, Symptoms, Disease, Disorder" 
//               className="w-100"
//               onPressEnter={(e) => {
//                 e.preventDefault();
//                 medicineTemplateForm.submit();
//               }}
//             />
//           </Form.Item>
//         </Form>
  
//       </Modal>
//       {showMedicineGroup && (
//         <MedicineTemplateDrawer
//           open={showMedicineGroup}
//           onClose={() => setShowMedicineGroup(false)}
//           handleSelectTemplate={handleSelectMedicineTemplate}
//           selectedMedicineGroups={selectedMedicineGroup}
//         />
//       )}
//     </div>
//   );
// }
// export default PrescriptionModel;


// import {
//   CalendarOutlined,
//   CaretRightOutlined,
//   CloseCircleFilled,
//   CloseOutlined,
//   DeleteOutlined,
//   DollarCircleOutlined,
//   EditOutlined,
//   EnterOutlined,
//   FilePdfOutlined,
//   HistoryOutlined,
//   InfoCircleOutlined,
//   LeftOutlined,
//   LogoutOutlined,
//   PlusOutlined,
//   RightOutlined,
//   SearchOutlined,
//   SendOutlined,
//   YoutubeFilled,
//   PhoneOutlined,
//   MailOutlined,
//   ArrowRightOutlined,
//   RightCircleFilled,
//   DownOutlined,
//   SettingOutlined
// } from "@ant-design/icons";

// import {
//   Input,
//   Button,
//   Select,
//   Tag,
//   Divider,
//   AutoComplete,
//   Upload,
//   message,
//   InputNumber,
//   Form,
//   Modal,
//   Table,
//   Space,
//   Image,
//   Collapse,
//   Empty,
//   Drawer,
//   Tooltip,
//   Spin,
//   Card,
//   Calendar,
//   Popconfirm,
//   Steps,
//   Col,
//   Switch,
// } from "antd";

// import { UploadOutlined, UserOutlined } from "@ant-design/icons";
// import axios from "axios";
// import React, { useEffect, useState, useRef, useCallback } from "react";
// import dayjs from "dayjs";
// import { now, add, format } from "../../utils/timeProvider";
// import { Avatar } from "antd";
// import { useData } from "../../../context/data-context";
// import PrescriptionPreview from "./PrescriptionPreview/index";

// import PdfImg from "../../assest/images/pdf.png";
// import { useLocation, useNavigate } from "react-router-dom";
// import moment from "moment";
// import { validateSection as validateSectionModule, validateAllSections, validateStep as validateStepModule } from "./validateSection";
// import TextArea from "antd/es/input/TextArea";
// import MedicineMetrics from "./MedicineMetrics";
// import MyDesktop from "../../component/UtilComponents/MyDesktop";
// import getRandomColor from "../../component/UtilComponents/getRandomColor";
// import _ from "lodash";
// import AnatomyDrawer from "../../component/AnatomyDrawer";
// import "./index.css";
// import "../Dashboard/index.css";
// import PrescriptionViewStep from "./PrescriptionViewStep";
// import TemplateDrawer from "../../component/TemplateDrawer";
// import printPrescription from "../../utils/printPrescription";
// import getPrescriptionBody from "./getPrescriptionBody";
// import LimitExceedModal from "./LimitExceedModal";
// import PaymentModal from "../../component/PaymentModal";
// import PostPrescriptionGenerationModal from "./PostPrescriptionGenerationModal";
// import { getAllTranslated } from "../../utils/getTranslations";
// import SymptomSeverityModal from "./SymptomSeverityModal/index";
// import { followupOptions, mapPatientPrefix } from "../../utils/constants";
// import calculateAge from "../../utils/calculateAge";
// import SectionHeader from "./components/SectionHeader";
// import PrescriptionStep from "./components/PrescriptionStep";
// import MedicineTemplateDrawer from "../../component/MedicineTemplateDrawer";
// import { DragDropContext, Droppable, Draggable } from "react-beautiful-dnd";
// import MedicineTableHeader from "./components/MedicineTableHeader";
// import { getPrescriptionDraft, createPrescriptionDraft, updatePrescriptionDraft } from "../../services/prescriptionDraft";

// function PrescriptionModel() {
//   const [form] = Form.useForm();
//   const [addNewDrugForm] = Form.useForm();
//   const [medicineTemplateForm] = Form.useForm();
//   const [vitalsForm] = Form.useForm();
//   // Ref to avoid TDZ when building payload before state is declared
//   const investigationsStateRef = useRef([]);

//   const [selectedSymptoms, setSelectedSymptoms] = useState([]);
//   const navigate = useNavigate();
//   const location = useLocation();
//   const dataValue = useData();
//   const [refreshMedicineCounter, setRefreshMedicineCounter] = useState(1);
//   const {
//     selectedBranchDetails,
//     selectedDoctorDetails,
//     selectedDoctor,
//     settings,
//   } = dataValue?.dataState;
//   const [paymentModal, setPaymentModal] = useState(false);
//   const [noData, setNoData] = useState(false);
//   const [patient, setPatient] = useState(null);
//   const [activeSection, setActiveSection] = useState('clinic-notes'); // Track active section for nav highlighting
//   const [activeSubSection, setActiveSubSection] = useState('complaints');
//   const [patientModal, setPatientModal] = useState(false);
//   const [search, setSearch] = useState();
//   const [patientList, setPatientList] = useState([]);
//   const [patientLoading, setPatientLoading] = useState();
//   const [submitLoading, setSubmitLoading] = useState(false);
//   const [previewModal, setPreviewModal] = useState(false);
//   const [showDetails, setShowDetails] = useState(false);
//   const [historyModal, setHistoryModal] = useState(false);
//   const [history, setHistory] = useState([]);
//   const [templateDrawer, setTemplateDrawer] = useState(false);
//   const [referredDoctor, setReferredDoctor] = useState();
//   const [medicinalNote, setMedicinalNote] = useState({
//     note: "",
//     show: false,
//   });
//   const [showMedicineGroup, setShowMedicineGroup] = useState(false);
//   const [selectedMedicineGroup, setSelectedMedicineGroup] = useState([]);
//   const [emrSettings, setEmrSettings] = useState({});
//   const [emrSettingsLoading, setEmrSettingsLoading] = useState(true);
//   const [emrSettingsError, setEmrSettingsError] = useState(false);

//   const [adviceSuggestionsEnabled, setAdviceSuggestionsEnabled] = useState(true);

//   // Ref for scroll container
//   const scrollContainerRef = useRef(null);

//   // Section refs
//   const clinicNotesRef = useRef(null);
//   const medicinesRef = useRef(null);
//   const followUpRef = useRef(null);
//   const diagnosticRef = useRef(null);
//   const investigationsRef = useRef(null);
//   const observationsRef = useRef(null); // New observations section ref

//   // Subsection refs for Clinic Notes
//   const complaintsRef = useRef(null);
//   const summaryRef = useRef(null);
//   const diagnosisRef = useRef(null);
//   const findingsRef = useRef(null); // Renamed from observationRef

//   // Subsection refs for Medicines
//   const medicineListRef = useRef(null);
//   const medicineNotesRef = useRef(null);
//   const medicineSearchRef = useRef(null);

//   // Subsection refs for Follow Up
//   const followUpDateRef = useRef(null);
//   const adviceRef = useRef(null);
//   const instructionsRef = useRef(null);

//   // Subsection refs for Diagnostic
//   const diagnosticTestsRef = useRef(null);

//   // Findings search state
//   const [findingsSearchField, setFindingsSearchField] = useState("");
//   const [findingsSearchOptions, setFindingsSearchOptions] = useState([]);
//   const [findingsSearchLoading, setFindingsSearchLoading] = useState(false);

//   // Observations state
//   const [observationField, setObservationField] = useState("");
//   const [observations, setObservations] = useState([]);
//   const [observationFile, setObservationFile] = useState([]);
//   const [observationTagList, setObservationTagList] = useState([]);

//   const validateSymptomInput = (input) => {
//     // Allow alphanumeric, spaces, commas, periods, and basic punctuation
//     const validRegex = /^[a-zA-Z0-9\s.,!?()-]*$/;
//     return validRegex.test(input);
//   };

//   // Helper function to safely check EMR settings
//   const getEmrSetting = (section, property = 'show', defaultValue = true) => {
//     if (emrSettingsLoading) return defaultValue;
//     return emrSettings?.[section]?.[property] ?? defaultValue;
//   };

//   // Function to scroll to section
//   const scrollToSection = (sectionId, subsectionId = null) => {
//     setActiveSection(subsectionId || sectionId);

//     // Map section IDs to their corresponding refs
//     const sectionRef = {
//       'clinic-notes': clinicNotesRef,
//       'medicines': medicinesRef,
//       'investigations': investigationsRef,
//       'follow-up': followUpRef,
//       'diagnostic': diagnosticRef,
//       'observations': observationsRef, // Add new section ref
//       // Subsections under Clinic Notes
//       'complaints': complaintsRef,
//       'summary': summaryRef,
//       'diagnosis': diagnosisRef,
//       'findings': findingsRef, // Updated from observationRef
//       // Subsections under Medicines
//       'medicine-list': medicineListRef,
//       'medicine-notes': medicineNotesRef,
//       // Subsections under Follow Up
//       'followup-date': followUpDateRef,
//       'advice': adviceRef,
//       'instructions': instructionsRef,
//       // Subsections under Diagnostic
//       'diagnostic-tests': diagnosticTestsRef
//     }[subsectionId || sectionId];

//     if (sectionRef && sectionRef.current) {
//       sectionRef.current.scrollIntoView({ behavior: 'smooth' });
//     }
//   };

//   const fetchEMRSettings = async () => {
//     setEmrSettingsLoading(true);
//     setEmrSettingsError(false);
//     try {
//       const response = await axios.get(`https://apidemo.welldonehealth.in/apiV1/emr-settings/${selectedDoctor}/`);
//       setEmrSettings(response.data);
//       return response.data;
//     } catch (error) {
//       console.error("Error fetching EMR settings:", error);
//       setEmrSettingsError(true);

//       // Don't show error message for 404 (settings not found) as it's expected for new doctors
//       if (error?.response?.status !== 404) {
//         message.error("Failed to fetch EMR settings");
//       }

//       // Set default EMR settings if fetch fails
//       const defaultSettings = {
//         symptoms: { show: true, mode: 'physician' },
//         observations: { show: true },
//         diagnosis: { show: true },
//         summary: { show: true },
//         medicines: { show: true },
//         advice: { show: true },
//         diagnostics: { show: true },
//         instructions: { show: true },
//         next_follow_up: { show: true }
//       };
//       setEmrSettings(defaultSettings);
//       return defaultSettings;
//     } finally {
//       setEmrSettingsLoading(false);
//     }
//   }

//   // Fetch EMR settings on component mount
//   useEffect(() => {
//     if (selectedDoctor) {
//       fetchEMRSettings()
//         .then(settings => {
//           console.log("EMR settings loaded:", settings);
//         })
//         .catch(error => {
//           console.error("Failed to load EMR settings:", error);
//         });
//     }
//   }, [selectedDoctor]);

//   // Intersection Observer to update active section based on scroll position
//   useEffect(() => {
//     const observer = new IntersectionObserver(
//       (entries) => {
//         // Find the first visible section - top-most in viewport
//         const visibleEntry = entries.find(entry => entry.isIntersecting);

//         if (visibleEntry) {
//           setActiveSection(visibleEntry.target.id);
//         }
//       },
//       {
//         root: scrollContainerRef.current,
//         rootMargin: '-5px 0px -95% 0px', // Heavily biased toward the top of viewport
//         threshold: 0.01 // Trigger with minimal visibility
//       }
//     );

//     // Observe all section elements
//     const sections = [
//       clinicNotesRef.current,
//       medicinesRef.current,
//       investigationsRef.current,
//       followUpRef.current,
//       diagnosticRef.current,
//       observationsRef.current, // Add new section ref
//       // Subsections under Clinic Notes
//       complaintsRef.current,
//       summaryRef.current,
//       diagnosisRef.current,
//       findingsRef.current, // Updated from observationRef
//       // Subsections under Medicines
//       medicineListRef.current,
//       medicineNotesRef.current,
//       // Subsections under Follow Up
//       followUpDateRef.current,
//       adviceRef.current,
//       instructionsRef.current,
//       // Subsections under Diagnostic
//       diagnosticTestsRef.current
//     ];

//     sections.forEach((section) => {
//       if (section) observer.observe(section);
//     });

//     return () => {
//       sections.forEach((section) => {
//         if (section) observer.unobserve(section);
//       });
//     };
//   }, [patient]); // Add dependencies as needed

//   // Rest of the existing state variables
//   const [vitalSign, setVitalSign] = useState({
//     weight: "",
//     high_bp: "",
//     low_bp: "",
//     temperature: "",
//     pulse: "",
//     respiratory_rate: "",
//     height: "",
//     height_unit: "feet",
//     menstrual: "",
//     glucose_level: "",
//     blood_group: "",
//     referred_by: "",
//     medical_history: "",
//     allergy: "",
//     spo2: "",
//   });
//   const [medicineTemplates, setMedicineTemplates] = useState([]);
//   const [templateSelected, setTemplateSelected] = useState(false);
//   const [medicalHistoryInput, setMedicalHistoryInput] = useState("");
//   const [newSymptom, setNewSymptom] = useState();
//   const [symptomFieldValue, setSymptomFieldValue] = useState("");
//   const [symptomLoading, setSymptomLoading] = useState(false);
//   const [symptomOptions, setSymptomOptions] = useState([]);
//   const [symptoms, setSymptoms] = useState([]);
//   const [symptomsTagList, setSymptomsTagList] = useState([]);
//   const [prefilledDiagnosis, setPrefilledDiagnosis] = useState([]);
//   const [prefilledObservations, setPrefilledObservations] = useState([]);

//   const [symptomFile, setSymptomsFile] = useState([]);

//   const [summaryField, setSummaryField] = useState("");
//   const [summaries, setSummaries] = useState([]);
//   const [summaryTagList, setSummaryTagList] = useState([]);
//   const [summaryFile, setSummaryFile] = useState([]);

//   const [findingsField, setFindingsField] = useState(""); // Renamed from observationField
//   const [findings, setFindings] = useState([]); // Renamed from observations
//   const [findingsTagList, setFindingsTagList] = useState([]); // Renamed from observationTagList
//   const [findingsFile, setFindingsFile] = useState([]); // Renamed from observationFile

//   const [newDiagnosis, setNewDiagnosis] = useState();
//   const [diagnosisField, setDiagnosisField] = useState("");
//   const [diagnosisLoading, setDiagnosisLoading] = useState(false);
//   const [diagnosis, setDiagnosis] = useState([]);
//   const [diagnosisOptions, setDiagnosisOptions] = useState([]);
//   const [diagnosisTagList, setDiagnosisTagList] = useState([]);
//   const [diagnosisFile, setDiagnosisFile] = useState([]);
//   const [selectedDiagnosis, setSelectedDiagnosis] = useState([]);

//   const [prescription, setPrescription] = useState([]);
//   const [prescriptionIds, setPrescriptionIds] = useState([]);
//   const [options, setOptions] = useState([]);
//   const [preLoadedPresMedicineList, setPreLoadedPresMedicineList] = useState(
//     []
//   );
//   const [value, setValue] = useState("");
//   const [firstSuggestion, setFirstSuggestion] = useState(null);
//   const [medicineSearching, setMedicineSearching] = useState(false);
//   const [rowCount, setRowCount] = useState(0);

//   const [files, setFiles] = useState([]);

//   const [adviceField, setAdviceField] = useState("");
//   const [advice, setAdvice] = useState([]);
//   const [adviceTagList, setAdviceTagList] = useState([]);
//   const [adviceFile, setAdviceFile] = useState([]);

//   const [instructionField, setInstructionField] = useState("");
//   const [instruction, setInstruction] = useState([]);
//   const [instructionTagList, setInstructionTagList] = useState([]);
//   const [instructionFile, setInstructionFile] = useState([]);

//   const [labTestRowCount, setLabTestRowCount] = useState(0);
//   const [labTestFieldValue, setLabTestFieldValue] = useState("");
//   const [labTestOptions, setLabTestOptions] = useState([]);
//   const [labTest, setLabTest] = useState([]);

//   // Symptom severity modal state (must be declared before buildDraftPayload uses it)
//   const [symptomSeverityData, setSymptomSeverityData] = useState({});
//   const [symptomSeverityModalData, setSymptomSeverityModalData] = useState({
//     open: false,
//     symptom: null,
//     symptomData: {
//       label: "",
//     },
//   });
//   // Toggle to enable/disable symptom severity popup
//   const [enableSymptomPopup, setEnableSymptomPopup] = useState(true);

//   // Follow-up state (must be declared before buildDraftPayload uses them)
//   const [selectedDate, setSelectedDate] = useState(null);
//   const [selectedFollowUp, setSelectedFollowUp] = useState(null);
//   const [days, setDays] = useState(7);
//   const [followupNote, setFollowupNote] = useState("");

//   // ---------------- Draft state & helpers ----------------
//   // Lightweight flags for draft lifecycle
//   const [hasRemoteDraft, setHasRemoteDraft] = useState(false);

//   const doctorId = dataValue?.dataState?.selectedDoctor;
//   const patientId = patient?.id || JSON.parse(sessionStorage.getItem('patientData'))?.id;

//   const todayKey = dayjs().format('YYYY-MM-DD');
//   const draftStorageKey = doctorId && patientId
//     ? `prescription_draft_${doctorId}_${patientId}_${todayKey}`
//     : null;

//   // Build payload matching backend shape
//   const buildDraftPayload = useCallback(() => {
//     try {
//       const medicineIdsFromState = Array.isArray(prescriptionIds) && prescriptionIds.length
//         ? prescriptionIds.filter(Boolean)
//         : (Array.isArray(prescription) ? prescription.map(m => m?.id).filter(Boolean) : []);

//       const selectedFUOption = Array.isArray(followupOptions)
//         ? followupOptions.find(o => String(o?.value) === String(selectedFollowUp))
//         : null;
//       const nextFollowUpStr = (selectedFollowUp === -1 && selectedDate)
//         ? `On ${dayjs(selectedDate).format("DD MMM YYYY")}`
//         : (selectedFUOption?.label
//           ? `After ${selectedFUOption.label}`
//           : (typeof days === 'number' && days > 0 ? `After ${days} days` : ''));

//       const payload = {
//         doctor: doctorId,
//         patient: patientId,
//         // Include appointment context for backend linkage
//         appointment: patient?.appointment_id,
//         appointment_number: patient?.appointment_number,
//         // Medicines
//         medicine: medicineIdsFromState,
//         prescription_ids: medicineIdsFromState, // mirror for frontend
//         // Backend-expectation: medicine_json is an array of lightweight rows
//         medicine_json: (Array.isArray(prescription)
//           ? prescription.map(m => ({
//               name: m?.drug_name || m?.product_name || '',
//               composition_name: m?.composition_name || '',
//               duration: `${m?.durationNumber ?? ''} ${m?.duration ?? ''}`.trim()
//             }))
//           : []),
//         // Compatibility: also send full medicine rows at top level aliases some backends expect
//         medicine_details: (Array.isArray(prescription) ? prescription : []),
//         medicine_data: (Array.isArray(prescription) ? prescription : []),
//         // Symptoms & Diagnosis
//         symptoms: (selectedSymptoms || []).map(e => e?.id).filter(Boolean),
//         // Additional symptom fields for backend compatibility and draft restore
//         symptom_ids: (selectedSymptoms || []).map(e => e?.id).filter(Boolean),
//         symptom_file: (symptomFile || []),
//         // Human-readable with severity (used for preview/printing)
//         symptom_with_severity: (selectedSymptoms || []).map(each => {
//           const id = each?.id;
//           const severityData = id != null ? symptomSeverityData?.[id] : undefined;
//           const name = each?.symptomes || each?.label || each?.name || '';
//           if (!severityData) return name;
//           const sinceStr = severityData?.facing_since
//             ? `Suffering since ${severityData.facing_since} days`
//             : '';
//           const sev = severityData?.severity || '';
//           const note = severityData?.note ? `Note: ${severityData.note}` : '';
//           const parts = [sinceStr, sev, note].filter(Boolean).join(', ');
//           return parts ? `${name} (${parts})` : name;
//         }),
//         // Backend contract: send compact severity array too
//         symptoms_json: (selectedSymptoms || [])
//           .map(each => {
//             const id = each?.id;
//             if (!id) return null;
//             const sev = symptomSeverityData?.[id] || {};
//             return {
//               id,
//               note: sev?.note || '',
//               severity: sev?.severity || '',
//               facing_since: sev?.facing_since || ''
//             };
//           })
//           .filter(Boolean),
//         // Keep full map as well for internal use/hydration
//         symptom_severity_data: symptomSeverityData || {},
//         diagnosis: (selectedDiagnosis || []).map(e => e?.id).filter(Boolean),
//         diagnosis_ids: (selectedDiagnosis || []).map(e => e?.id).filter(Boolean),
//         diagnosis_names: (selectedDiagnosis || []).map(e => e?.symptomes || e?.value || e?.name || e?.label || '').filter(Boolean),
//         // Frontend mirrors (normalized for backend and reliable hydration)
//         symptoms_data: (selectedSymptoms || []).map(each => ({
//           id: each?.id,
//           symptoms: each?.symptomes || each?.label || each?.name || ''
//         })).filter(s => s.id),
//         diagnosis_data: (selectedDiagnosis || []).map(each => ({
//           id: each?.id,
//           symptoms: each?.symptomes || each?.label || each?.name || ''
//         })).filter(s => s.id),
//         observation: [],
//         observation_str: [findings || []], // Updated from observations
//         summary: (summaries || []).join(" "),
//         // Lab tests (and diagnostics alias for backend compatibility)
//         lab_test: (labTest || []).map(e => e?.id).filter(Boolean),
//         lab_test_data: (labTest || []),
//         diagnostics: (labTest || []).map(e => e?.id).filter(Boolean),
//         diagnostics_data: (labTest || []),
//         // Advice & Instructions
//         advice: (advice || []).join(", "),
//         advice_list: (advice || []),
//         instruction: (instruction || []).join(", "),
//         instruction_list: (instruction || []),
//         // Follow up fields
//         next_follow_up: nextFollowUpStr,
//         // Structured follow-up for accurate hydration
//         follow_up_selection: {
//           type: selectedFollowUp === -1 ? 'date' : 'preset',
//           value: selectedFollowUp,
//           label: selectedFollowUp === -1 && selectedDate
//             ? dayjs(selectedDate).format("DD MMM YYYY")
//             : (selectedFUOption?.label || (typeof days === 'number' ? `${days} days` : '')),
//           date: selectedFollowUp === -1 && selectedDate ? dayjs(selectedDate).toISOString() : null,
//           days: typeof days === 'number' ? days : null
//         },
//         followup_note: followupNote || '',
//         // Persist investigations (only rows with a parameter) - backend may expect 'investigation' or other alias
//         investigation: (investigationsStateRef.current || [])
//           .filter(inv => inv?.parameter && inv.parameter.trim())
//           .map(inv => ({
//             parameter: typeof capitalizeFirstLetter === 'function' ? capitalizeFirstLetter(inv.parameter) : inv.parameter,
//             result: inv.result || '',
//             unit: inv.unit || '',
//             ref_range: inv.ref_range || ''
//           })),
//         investigations: (investigationsStateRef.current || [])
//           .filter(inv => inv?.parameter && inv.parameter.trim())
//           .map(inv => ({
//             parameter: typeof capitalizeFirstLetter === 'function' ? capitalizeFirstLetter(inv.parameter) : inv.parameter,
//             result: inv.result || '',
//             unit: inv.unit || '',
//             ref_range: inv.ref_range || ''
//           })),
//         investigation_json: (investigationsStateRef.current || [])
//           .filter(inv => inv?.parameter && inv.parameter.trim())
//           .map(inv => ({
//             parameter: typeof capitalizeFirstLetter === 'function' ? capitalizeFirstLetter(inv.parameter) : inv.parameter,
//             result: inv.result || '',
//             unit: inv.unit || '',
//             ref_range: inv.ref_range || ''
//           })),
//         // Frontend mirror for investigations to hydrate as-is
//         investigations_data: (investigationsStateRef.current || []),
//       };
//       console.debug('[Draft] buildDraftPayload', payload);
//       return payload;
//     } catch (e) {
//       console.warn('Failed to build draft payload', e);
//       return null;
//     }
//   }, [doctorId, patientId, patient, prescriptionIds, medicinalNote, prescription, selectedSymptoms, selectedDiagnosis, findings, summaries, labTest, advice, instruction, days, selectedDate, followupNote, symptomSeverityData, symptomFile]); // Updated from observations

//   // Hydrate UI state from a draft object (best-effort)
//   const hydrateFromDraft = useCallback((draft) => {
//     if (!draft) return;
//     try {
//       console.info('[Draft] hydrateFromDraft -> incoming draft', draft);
//       // Medicines (prefer full rows if present: medicine_json.details, medicine_details, medicine_data; then IDs)
//       const details = (Array.isArray(draft?.medicine_json?.details) && draft.medicine_json.details.length)
//         ? draft.medicine_json.details
//         : (Array.isArray(draft.medicine_details) && draft.medicine_details.length)
//           ? draft.medicine_details
//           : (Array.isArray(draft.medicine_data) && draft.medicine_data.length)
//             ? draft.medicine_data
//             : null;
//       if (Array.isArray(details)) {
//         // Prefer exact restore of prescription rows
//         setPrescription(details.map(m => ({
//           // Support both our client row shape and backend medicine_data shape
//           id: m?.id ?? null,
//           drug_name: m?.drug_name ?? m?.product_name ?? '',
//           type: m?.type ?? m?.drug_form ?? '',
//           composition_name: m?.composition_name ?? '',
//           number_of_tablets: m?.number_of_tablets ?? null,
//           frequency: m?.frequency ?? m?.additional?.frequency ?? '',
//           frequency_obj: m?.frequency_obj ?? m?.additional?.frequency_obj ?? null,
//           Intake: m?.Intake ?? m?.additional?.Intake ?? '',
//           Intake_obj: m?.Intake_obj ?? m?.additional?.Intake_obj ?? null,
//           durationNumber: m?.durationNumber ?? m?.additional?.durationNumber ?? '',
//           duration: m?.duration ?? m?.additional?.duration ?? "Days(s)",
//           new_dosage: m?.new_dosage ?? '',
//           new_route: m?.new_route ?? '',
//           new_route_type: m?.new_route_type ?? '',
//           new_route_sub_type: m?.new_route_sub_type ?? '',
//           new_instruction: m?.new_instruction ?? '',
//           route_of_administration: m?.route_of_administration ?? '',
//           route_obj: m?.route_obj ?? ''
//         })));
//         // Also set IDs for any logic relying on them
//         setPrescriptionIds(details.map(m => m?.id).filter(Boolean));
//         console.info(`[Draft] hydrateFromDraft -> restored ${details.length} medicine rows`);
//       } else if (Array.isArray(draft.medicine)) {
//         // Fallback: only IDs available
//         setPrescriptionIds(draft.medicine);
//         console.info(`[Draft] hydrateFromDraft -> restored ${draft.medicine.length} medicine IDs (no details)`);
//       }
//       if (draft.medicine_json?.notes !== undefined) {
//         setMedicinalNote(prev => ({ ...prev, note: draft.medicine_json?.notes || "" }));
//       }

//       // Symptoms and diagnosis: hydrate from full data when available, else fallback to ids
//       if (Array.isArray(draft.symptoms)) {
//         const existing = (selectedSymptoms || []);
//         const merged = draft.symptoms.map(id => existing.find(e => e?.id === id) || { id });
//         setSelectedSymptoms(merged);
//       }
//       if (Array.isArray(draft.symptoms_data) && draft.symptoms_data.length) {
//         // Normalize backend shape {id, symptoms} to our UI shape {id, symptomes}
//         const normalizedSymptoms = draft.symptoms_data
//           .map(s => ({
//             id: s?.id,
//             symptomes: s?.symptoms || s?.symptomes || s?.label || s?.name || ''
//           }))
//           .filter(s => s.id);
//         if (normalizedSymptoms.length) setSelectedSymptoms(normalizedSymptoms);
//       }
//       // Hydrate severity map either from compact array or object map
//       if (Array.isArray(draft.symptoms_json) && draft.symptoms_json.length) {
//         const sevMap = {};
//         draft.symptoms_json.forEach(item => {
//           if (item && item.id != null) {
//             sevMap[item.id] = {
//               note: item.note || '',
//               severity: item.severity || '',
//               facing_since: item.facing_since || ''
//             };
//           }
//         });
//         setSymptomSeverityData(sevMap);
//       } else if (draft.symptom_severity_data && typeof draft.symptom_severity_data === 'object') {
//         setSymptomSeverityData(draft.symptom_severity_data);
//       }

//       if (Array.isArray(draft.diagnosis_data) && draft.diagnosis_data.length) {
//         const normalizedDx = draft.diagnosis_data
//           .map(d => ({
//             id: d?.id,
//             symptomes: d?.symptoms || d?.symptomes || d?.label || d?.name || ''
//           }))
//           .filter(d => d.id);
//         setSelectedDiagnosis(normalizedDx);
//       } else if (Array.isArray(draft.diagnosis_ids) && draft.diagnosis_ids.length) {
//         const existingDx = (selectedDiagnosis || []);
//         const mergedDx = draft.diagnosis_ids.map(id => existingDx.find(e => e?.id === id) || { id });
//         setSelectedDiagnosis(mergedDx);
//       } else if (Array.isArray(draft.diagnosis) && draft.diagnosis.length) {
//         const existingDx = (selectedDiagnosis || []);
//         const mergedDx = draft.diagnosis.map(id => existingDx.find(e => e?.id === id) || { id });
//         setSelectedDiagnosis(mergedDx);
//       }

//       // Findings and summary
//       if (Array.isArray(draft.observation_str)) {
//         const flat = draft.observation_str.flat().filter(Boolean);
//         setFindings(flat); // Updated from setObservations
//       }
//       if (typeof draft.summary === 'string') {
//         const parts = draft.summary?.length ? [draft.summary] : [];
//         setSummaries(parts);
//       }

//       // Lab tests (support aliases diagnostics/diagnostics_data)
//       if (Array.isArray(draft.diagnostics_data) && draft.diagnostics_data.length) {
//         setLabTest(draft.diagnostics_data);
//       } else if (Array.isArray(draft.diagnostics) && draft.diagnostics.length) {
//         const existingDiag = (labTest || []);
//         const mergedDiag = draft.diagnostics.map(id => existingDiag.find(e => e?.id === id) || { id, name: '' });
//         setLabTest(mergedDiag);
//       } else if (Array.isArray(draft.lab_test)) {
//         const existing = (labTest || []);
//         const merged = draft.lab_test.map(id => existing.find(e => e?.id === id) || { id, name: '' });
//         setLabTest(merged);
//       }

//       // Advice & Instructions (stored as comma-separated strings)
//       if (typeof draft.advice === 'string') {
//         setAdvice(draft.advice ? draft.advice.split(',').map(s => s.trim()).filter(Boolean) : []);
//       }
//       if (typeof draft.instruction === 'string') {
//         setInstruction(draft.instruction ? draft.instruction.split(',').map(s => s.trim()).filter(Boolean) : []);
//       }

//       // Follow up: accept multiple keys for compatibility
//       // Prefer structured selection if present
//       const fuSel = draft.follow_up_selection;
//       if (fuSel && typeof fuSel === 'object') {
//         if (fuSel.type === 'date' && fuSel.date) {
//           const parsed = dayjs(fuSel.date);
//           if (parsed.isValid()) {
//             setSelectedDate(parsed);
//             setSelectedFollowUp(-1);
//           }
//         } else if (fuSel.type === 'preset') {
//           // Trust value from draft (should be one of followupOptions.value)
//           if (fuSel.value !== undefined && fuSel.value !== null) {
//             setSelectedFollowUp(fuSel.value);
//           }
//           if (typeof fuSel.days === 'number') setDays(fuSel.days);
//         }
//       } else {
//         const followUpStr = [draft.next_follow_up, draft.next_followup, draft.followup, draft.follow_up]
//           .find(v => typeof v === 'string' && v.length);
//         if (followUpStr) {
//           const onMatch = followUpStr.match(/^On\s+(.+)$/i);
//           if (onMatch) {
//             const parsed = dayjs(onMatch[1]);
//             if (parsed.isValid()) {
//               setSelectedDate(parsed);
//               setSelectedFollowUp(-1);
//             }
//           } else {
//             // Match units: Days, Weeks, Months
//             const unitMatch = followUpStr.match(/^After\s+(\d+)\s+(Day|Days|Week|Weeks|Month|Months)$/i);
//             if (unitMatch) {
//               const num = parseInt(unitMatch[1], 10);
//               const unitRaw = unitMatch[2].toLowerCase();
//               const unit = unitRaw.endsWith('s') ? unitRaw : `${unitRaw}s`;
//               const label = `${num} ${unit.charAt(0).toUpperCase()}${unit.slice(1)}`; // e.g., "3 Months"
//               const opt = (followupOptions || []).find(o => o?.label?.toLowerCase() === label.toLowerCase());
//               if (opt) {
//                 setSelectedFollowUp(opt.value);
//               }
//               if (unit.startsWith('day') && !isNaN(num)) setDays(num);
//             } else {
//               // Legacy: only days present (e.g., "After 7 days")
//               const daysOnly = followUpStr.match(/^After\s+(\d+)\s+days$/i);
//               if (daysOnly) {
//                 const d = parseInt(daysOnly[1], 10);
//                 if (!isNaN(d)) setDays(d);
//               }
//             }
//           }
//         }
//       }
//       const noteStr = typeof draft.followup_note === 'string' ? draft.followup_note
//         : (typeof draft.follow_up_note === 'string' ? draft.follow_up_note : null);
//       if (noteStr !== null) setFollowupNote(noteStr);

//       // Investigations (prefer 'investigation' from backend; fallback to 'investigations' if present)
//       const invArray = Array.isArray(draft.investigation)
//         ? draft.investigation
//         : (Array.isArray(draft.investigations) ? draft.investigations : null);
//       if (Array.isArray(invArray)) {
//         if (!Array.isArray(draft.investigation) && Array.isArray(draft.investigations)) {
//           console.info('[Draft] hydrateFromDraft -> using legacy key \'investigations\'');
//         }
//         const restored = invArray.map(item => ({
//           id: Date.now() + Math.random(),
//           parameter: item.parameter || '',
//           result: item.result || '',
//           unit: item.unit || '',
//           ref_range: item.ref_range || '',
//           isNewParameter: false,
//           backendId: null
//         }));
//         // Ensure there is one empty row at the end for UX
//         restored.push({
//           id: Date.now() + Math.random(),
//           parameter: '',
//           result: '',
//           unit: '',
//           ref_range: '',
//           isNewParameter: true,
//           backendId: null
//         });
//         setInvestigations(restored);
//       }
//     } catch (e) {
//       console.warn('Failed to hydrate from draft', e);
//     }
//   }, [labTest, selectedDiagnosis, selectedSymptoms]); // Updated from observations

//   // Load draft from backend or localStorage on mount/patient change
//   const load = async () => {
//     if (!doctorId || !patientId) return;

//     // Try backend first
//     try {
//       const res = await getPrescriptionDraft(doctorId, patientId);
//       if (Array.isArray(res) ? res.length : res) {
//         const draft = Array.isArray(res) ? res[0] : res;
//         console.info('[Draft] load -> backend draft found', draft);
//         hydrateFromDraft(draft);
//         setHasRemoteDraft(true);
//         return;
//       }
//     } catch (e) {
//       // ignore
//     }

//     // Fallback to localStorage
//     if (draftStorageKey) {
//       try {
//         const raw = localStorage.getItem(draftStorageKey);
//         if (raw) {
//           const localDraft = JSON.parse(raw);
//           console.info('[Draft] load -> local draft found', localDraft);
//           hydrateFromDraft(localDraft);
//         }
//       } catch { /* noop */ }
//     }
//   };

//   useEffect(() => {
//     if (doctorId && patientId) {
//       load();
//     }
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [doctorId, patientId]);

//   // Save draft (POST/PUT) with offline fallback
//   const saveDraft = useCallback(async () => {
//     const payload = buildDraftPayload();
//     if (!payload?.doctor || !payload?.patient) {
//       message.warning('Cannot save draft: missing doctor/patient');
//       return { ok: false };
//     }

//     // Cache locally (offline support)
//     if (draftStorageKey) {
//       try { localStorage.setItem(draftStorageKey, JSON.stringify(payload)); } catch {}
//     }

//     if (!navigator.onLine) {
//       message.info('Offline: Draft saved locally');
//       console.info('[Draft] save (offline) -> payload cached locally', payload);
//       return { ok: true, offline: true };
//     }

//     try {
//       console.info('[Draft] save -> sending payload', payload);
//       let responseData;
//       if (hasRemoteDraft) {
//         responseData = await updatePrescriptionDraft(payload.doctor, payload.patient, payload);
//       } else {
//         responseData = await createPrescriptionDraft(payload);
//         setHasRemoteDraft(true);
//       }
//       message.success('Draft saved');
//       console.info('[Draft] save -> success', responseData);
//       return { ok: true };
//     } catch (e) {
//       message.error('Failed to save draft');
//       console.error('[Draft] save -> error', e);
//       return { ok: false, error: e };
//     }
//   }, [buildDraftPayload, draftStorageKey, hasRemoteDraft]);

//   // After successful final submit, clear local draft cache
//   const clearLocalDraft = useCallback(() => {
//     if (draftStorageKey) {
//       try { localStorage.removeItem(draftStorageKey); } catch {}
//     }
//     setHasRemoteDraft(false);
//   }, [draftStorageKey]);

//   // Manual save (UI) lock and handler
//   const [savingDraft, setSavingDraft] = useState(false);
//   const savingDraftRef = useRef(false);
//   const handleSaveDraftClick = useCallback(async () => {
//     if (savingDraftRef.current) return;
//     savingDraftRef.current = true;
//     setSavingDraft(true);
//     try {
//       await saveDraft();
//     } finally {
//       savingDraftRef.current = false;
//       setSavingDraft(false);
//     }
//   }, [saveDraft]);

//   // Investigation System State
//   const [investigations, setInvestigations] = useState([{
//     id: Date.now(),
//     parameter: '',
//     result: '',
//     unit: '',
//     ref_range: '',
//     isNewParameter: true,
//     backendId: null
//   }]);

//   // Keep ref in sync
//   useEffect(() => {
//     investigationsStateRef.current = investigations;
//   }, [investigations]);
//   const [allInvestigationTemplates, setAllInvestigationTemplates] = useState([]);
//   const [investigationOptions, setInvestigationOptions] = useState([]);

//   const [openDrawer, setOpenDrawer] = useState(false);

//   const [mostUsedSymptoms, setMostUsedSymptoms] = useState([]);
//   const [mostUsedLabTests, setMostUsedLabTests] = useState([]);

//   const [medicineSerchValue, setMedicineSerchValue] = useState("");

//   const [showAnatomyDrawer, setShowAnatomyDrawer] = useState(false);
//   const [nameModal, setNameModal] = useState(false);
//   const [medicineNameModal, setMedicineNameModal] = useState(false);
//   const [templateLoading, setTemplateLoading] = useState(false);
//   const [templateAdded, setTemplateAdded] = useState(false);

//   const [limitExceedModal, setLimitExceedModal] = useState(false);
//   const [prescriptionGeneratedModal, setPrescriptionGeneratedModal] =
//     useState(false);

//   useEffect(() => {
//     const storedPatient = JSON.parse(sessionStorage.getItem("patientData")) || location?.state?.patient;
//     if (storedPatient) {
//       setPatient(storedPatient);
//       if (storedPatient?.template) {
//         let template = storedPatient?.template;
//         handleSelectTemplate(template);
//       }
//       fetchVitals();
//       fetchMostUsedSymptom({
//         frequent: true,
//         doctor_id: dataValue?.dataState?.selectedDoctor,
//       });
//       fetchMostUsedLabTests({
//         frequent: true,
//         doctor_id: dataValue?.dataState?.selectedDoctor,
//       });

//       setPatientModal(false);
//     } else {
//       setPatientModal(true);
//     }
//   }, []);

//   const toggleSubSection = (sectionName) => {
//     setActiveSubSection(prev => prev === sectionName ? null : sectionName);
//   };

//   function handleSelectTemplate(template) {
//     setTemplateSelected(true);
//     setTemplateDrawer(false);
//     let symptomValues = template?.symptoms_data?.map((each) => {
//       return { id: each?.id, symptomes: each?.symptoms };
//     });
//     let diagnosisValues = template?.diagnosis_data?.map((each) => {
//       return { id: each?.id, symptomes: each?.symptoms };
//     });
//     const symptom_severity_data = template?.symptom_severity_data ?? [];
//     let observationValues = template?.observation_str?.flat();
//     setSelectedSymptoms([...selectedSymptoms, ...symptomValues]);
//     setSymptomSeverityData(symptom_severity_data);
//     setFindings([...findings, ...observationValues]); // Updated from setObservations
//     setSelectedDiagnosis([...diagnosisValues]);
//     if (template?.summary?.trim()?.length > 0) {
//       setSummaries([...summaries, template?.summary]);
//     }
//     if (template?.advice?.trim()?.length > 0) {
//       setAdvice([...advice, template?.advice]);
//     }
//     if (template?.instruction?.trim()?.length > 0) {
//       setInstruction([...instruction, template?.instruction]);
//     }
//     setLabTest([...template?.lab_test_data]);
//     if (symptomValues?.length > 0) {
//       fetchPrefilledDiagnosis({
//         is_diagnosis: true,
//         symptomes_fk: symptomValues?.map((e) => e?.id)?.toString(),
//         branch: dataValue?.dataState?.selectedBranch,
//       });
//       fetchPrefilledObservation({
//         is_observation: true,
//         symptomes_fk: symptomValues?.map((e) => e?.id)?.toString(),
//         branch: dataValue?.dataState?.selectedBranch,
//       });
//     }
//     let medicineValues = template?.medicine_data?.map((each) => {
//       return {
//         id: each?.id,
//         drug_name: each?.product_name,
//         type: each?.drug_form,
//         composition_name: each?.composition_name,
//         number_of_tablets: null,
//         frequency: each?.additional?.frequency,
//         frequency_obj: each?.additional?.frequency_obj,
//         Intake: each?.additional?.Intake,
//         Intake_obj: each?.additional?.Intake_obj,
//         durationNumber: each?.additional?.durationNumber,
//         duration: each?.additional?.duration ?? "Days(s)",
//         new_dosage: "",
//         new_route: "",
//         new_route_type: "",
//         new_route_sub_type: "",
//         new_instruction: "",
//         route_of_administration: "",
//         route_obj: "",
//       };
//     });
//     // Filter out medicines already present by id
//     const existingIds = new Set((prescription || []).map((m) => m?.id));
//     const newValues = (medicineValues || []).filter((m) => !existingIds.has(m?.id));
//     if (newValues.length === 0) {
//       message.info('All medicines from template already added');
//     } else {
//       setPrescription([...(prescription || []), ...newValues]);
//       const nextIds = new Set([...(prescriptionIds || []), ...newValues.map((e) => e.id)]);
//       setPrescriptionIds(Array.from(nextIds));
//       setSelectedMedicineGroup((prev) => [...prev, template?.id]);
//       message.success("Template parsed successfully!");
//     }
//   }

//   function handleSelectMedicineTemplate(template) {
//     let medicineValues = template?.medicine_data?.map((each) => {
//       return {
//         id: each?.id,
//         drug_name: each?.product_name,
//         type: each?.drug_form,
//         composition_name: each?.composition_name,
//         number_of_tablets: null,
//         frequency: each?.additional?.frequency,
//         frequency_obj: each?.additional?.frequency_obj,
//         Intake: each?.additional?.Intake,
//         Intake_obj: each?.additional?.Intake_obj,
//         durationNumber: each?.additional?.durationNumber,
//         duration: each?.additional?.duration ?? "Days(s)",
//         new_dosage: "",
//         new_route: "",
//         new_route_type: "",
//         new_route_sub_type: "",
//         new_instruction: "",
//         route_of_administration: "",
//         route_obj: "",
//       };
//     });
//     // Filter out medicines already present by id
//     const existingIds = new Set((prescription || []).map((m) => m?.id));
//     const newValues = (medicineValues || []).filter((m) => !existingIds.has(m?.id));
//     if (newValues.length === 0) {
//       message.info('All medicines from template already added');
//     } else {
//       setPrescription([...(prescription || []), ...newValues]);
//       const nextIds = new Set([...(prescriptionIds || []), ...newValues.map((e) => e.id)]);
//       setPrescriptionIds(Array.from(nextIds));
//       setSelectedMedicineGroup((prev) => [...prev, template?.id]);
//       message.success("Template parsed successfully!");
//     }
//   }

//   function fetchVitals() {
//     axios.get(`https://apidemo.welldonehealth.in/apiV1/patient/${JSON.parse(sessionStorage.getItem('patientData'))?.id}/`).then((res) => {
//       setVitalSign({
//         weight: res.data?.weight,
//         high_bp: res.data?.high_bp,
//         low_bp: res.data?.low_bp,
//         temperature: res.data?.temperature,
//         pulse: res.data?.pulse,
//         respiratory_rate: res.data?.respiratory_rate,
//         height: res.data?.height,
//         height_unit: res.data?.height_unit || "feet",
//         menstrual: res.data?.menstrual,
//         glucose_level: res.data?.glucose_level,
//         blood_group: res.data?.blood_group,
//         referred_by: res.data?.referred_by ?? null,
//         medical_history: res.data?.medical_history ?? null,
//         allergy: res.data?.allergy ?? null,
//         spo2: res.data?.spo2 ?? null,
//       });
//     });
//   }
//   useEffect(() => {
//     const debounceTimer = setTimeout(() => {
//       if (value?.length > 2) {
//         handleSearch(value);
//       }
//     }, 300);

//     return () => clearTimeout(debounceTimer); // Clear the timer on unmount or when value changes
//   }, [value]);

//   const handleSearch = (searchText) => {
//     setMedicineSearching(true);
//     const params = {
//       doctor_id: dataValue?.dataState?.selectedDoctor,
//     };
//     if (searchText?.length) {
//       params["search"] = searchText;
//     }
//     axios
//       .get(`apiV1/medicine-catlog/`, { params: { ...params } })
//       .then((res) => {
//         const options = res?.data?.map((each) => {
//           return {
//             value: each?.product_name,
//             data: each,
//           };
//         });
//         setOptions(options);
//         if (!searchText?.length) {
//           setPreLoadedPresMedicineList(options);
//         }
//       })
//       .catch((err) => console.log(err))
//       .finally(() => {
//         setMedicineSearching(false);
//       });
//   };

//   // Update first suggestion when medicine options change
//   useEffect(() => {
//     if (options && options.length > 0 && value && value.length > 0) {
//       const firstMatch = options.find(option =>
//         option.value.toLowerCase().startsWith(value.toLowerCase())
//       );
//       setFirstSuggestion(firstMatch || options[0]);
//     } else {
//       setFirstSuggestion(null);
//     }
//   }, [options, value]);

//   function fetchMostUsedSymptom(params = {}) {
//     axios
//       .get(`apiV1/symptomes-catlog/`, {
//         params: { ...params },
//       })
//       .then((res) => {
//         const options = res?.data
//           ?.filter((e) => !e.is_diagnosis && !e.is_observation)
//           ?.map((each) => {
//             return {
//               value: each?.symptomes,
//               data: each,
//             };
//           });
//         setMostUsedSymptoms(options);
//       })
//       .catch((err) => console.log(err));
//   }
//   function fetchMostUsedLabTests(params = {}) {
//     axios
//       .get(`apiV1/lab-test-catlog/`, {
//         params: { ...params },
//       })
//       .then((res) => {
//         const options = res?.data?.map((each) => {
//           return {
//             value: each?.name,
//             data: each,
//           };
//         });
//         setMostUsedLabTests(options);
//       })
//       .catch((err) => console.log(err));
//   }

//   // Helper function to check if a drug is a duplicate
// const isDrugDuplicate = (newDrug, existingDrugs) => {
//   return existingDrugs.some(drug => {
//     const sameName = (drug.drug_name || '').toLowerCase() === (newDrug.drug_name || '').toLowerCase();
//     const sameType = (drug.type || '').toLowerCase() === (newDrug.type || '').toLowerCase();
//     const sameComposition = (drug.composition_name || '').toLowerCase() === (newDrug.composition_name || '').toLowerCase();
//     return sameName && sameType && sameComposition;
//   });
// };

// // Update the onMedicineSelect function
// const onMedicineSelect = (selectedValue, selectedDrug) => {
//   setMedicineSerchValue("");
//   setValue(selectedValue);
//   const selId = selectedDrug?.data?.id;
  
//   // Create the new drug object
//   const newDrug = {
//     id: selId,
//     drug_name: selectedValue,
//     type: selectedDrug?.data?.drug_form,
//     composition_name: selectedDrug?.data?.composition_name,
//     number_of_tablets: null,
//     frequency: selectedDrug?.data?.additional?.frequency,
//     frequency_obj: selectedDrug?.data?.additional?.frequency_obj,
//     Intake: selectedDrug?.data?.additional?.Intake,
//     Intake_obj: selectedDrug?.data?.additional?.Intake_obj,
//     durationNumber: selectedDrug?.data?.additional?.durationNumber,
//     duration: selectedDrug?.data?.additional?.duration ?? "Days(s)",
//     new_dosage: "",
//     new_route: "",
//     new_route_type: "",
//     new_route_sub_type: "",
//     new_instruction: "",
//     route_of_administration: "",
//     route_obj: "",
//   };

//   // Check for duplicate drug by name, type, and composition
//   if (isDrugDuplicate(newDrug, prescription)) {
//     message.info("This drug with the same details is already added.");
//     setValue("");
//     setOptions([]);
//     return;
//   }

//   // Also check by ID for additional safety
//   const existsById = prescription.some(m => m?.id === selId);
//   if (existsById) {
//     message.info('Medicine already added');
//     setValue("");
//     setOptions([]);
//     return;
//   }

//   // Add the drug if no duplicates found
//   setPrescription([...prescription, newDrug]);
//   const nextIds = new Set([...prescriptionIds, selId]);
//   setPrescriptionIds(Array.from(nextIds));
//   setValue("");
//   setOptions([]);
// };

// // Update the addDrugHandler function
// const addDrugHandler = async (values) => {
//   const { selectedBranch } = dataValue?.dataState;
//   const formData = new FormData();
//   Object.keys(values)?.map((key, index) => {
//     if (values[key] === undefined) {
//       values[key] = null;
//     } else {
//       if (key == "product_name" || key == "drug_form")
//         formData.append(key, values[key].toUpperCase());
//       else
//         formData.append(key, values[key]);
//     }
//   });

//   formData.append("branch", selectedBranch);
//   formData.append("doctor", selectedDoctor);
//   formData.append("status", true);

//   try {
//     const res = await axios.post("apiV1/branch-medicine-catlog/", formData);
    
//     // Create the new drug object
//     const newDrug = {
//       id: res?.data?.id,
//       drug_name: res?.data?.product_name,
//       type: res?.data?.drug_form,
//       composition_name: res?.data?.composition_name,
//       number_of_tablets: null,
//       frequency: res?.data?.additional?.frequency,
//       frequency_obj: res?.data?.additional?.frequency_obj,
//       Intake: res?.data?.additional?.Intake,
//       Intake_obj: res?.data?.additional?.Intake_obj,
//       durationNumber: res?.data?.additional?.durationNumber,
//       duration: res?.data?.additional?.duration ?? "Days(s)",
//       new_dosage: "",
//       new_route: "",
//       new_route_type: "",
//       new_route_sub_type: "",
//       new_instruction: "",
//       route_of_administration: "",
//       route_obj: "",
//     };

//     // Check for duplicate drug by name, type, and composition
//     if (isDrugDuplicate(newDrug, prescription)) {
//       message.info("This drug with the same details is already added.");
//       onAddNewDrugDrawerClose();
//       return;
//     }

//     // Add the drug if no duplicates found
//     setPrescription([...prescription, newDrug]);
//     const nextIds = new Set([...prescriptionIds, res?.data?.id]);
//     setPrescriptionIds(Array.from(nextIds));
    
//     message.success("Drug added successfully!");
//     onAddNewDrugDrawerClose();
//   } catch (error) {
//     message.error(error?.response?.data?.message ?? "Something went wrong!");
//   }
// };

//   const handleRemovePrescrip = (index) => {
//     const updatedRowStates = [...prescription];
//     updatedRowStates.splice(index, 1);
//     setPrescription(updatedRowStates);
//     setSelectedMedicineGroup([]);
//     const updatedPresId = [...prescriptionIds];
//     updatedPresId.splice(index, 1);
//     setPrescriptionIds(updatedPresId);
//     setRowCount(rowCount - 1);
//   };

//   useEffect(() => {
//     handleSearch();
//   }, []);
//   useEffect(() => {
//     const debounceTimer = setTimeout(() => {
//       if (symptomFieldValue?.length > 2) {
//         handleSymptomSearch(symptomFieldValue);
//       }
//     }, 300);

//     return () => clearTimeout(debounceTimer); // Clear the timer on unmount or when symptomFieldValue changes
//   }, [symptomFieldValue]);

//   useEffect(() => {
//     const debounceTimer = setTimeout(() => {
//       if (diagnosisField?.length > 2) {
//         handleDiagnosisSearch({
//           search: diagnosisField,
//           branch: dataValue?.dataState?.selectedBranch,
//           is_diagnosis: true,
//         });
//       }
//     }, 300);

//     return () => clearTimeout(debounceTimer); // Clear the timer on unmount or when symptomFieldValue changes
//   }, [diagnosisField]);

//   // Handle findings search
//   useEffect(() => {
//     const debounceTimer = setTimeout(() => {
//       if (findingsSearchField?.length > 2) {
//         handleFindingsSearch(findingsSearchField);
//       }
//     }, 300);

//     return () => clearTimeout(debounceTimer);
//   }, [findingsSearchField]);

//   const handleFindingsSearch = async (searchText) => {
//     if (!selectedDoctor) return;
    
//     setFindingsSearchLoading(true);
//     try {
//       const response = await axios.get(`https://apidemo.welldonehealth.in/apiV1/symptomes-catlog/`, {
//         params: {
//           frequent: true,
//           doctor_id: selectedDoctor,
//           is_observation: true,
//           search: searchText
//         }
//       });
      
//       const options = response?.data?.map((each) => ({
//         value: each?.symptomes,
//         data: each,
//       }));
      
//       setFindingsSearchOptions(options);
//     } catch (err) {
//       console.error("Error fetching findings search results:", err);
//       setFindingsSearchOptions([]);
//     } finally {
//       setFindingsSearchLoading(false);
//     }
//   };

//   const onFindingsSearchSelect = (selectedValue, selectedObj) => {
//     // Check if finding already exists by ID
//     const findingExists = findings.some(
//       finding => finding.id === selectedObj?.data?.id
//     );
    
//     // Check if finding already exists by name (case-insensitive)
//     const findingNameExists = findings.some(
//       finding => finding.toLowerCase() === selectedValue.toLowerCase()
//     );
    
//     if (findingExists || findingNameExists) {
//       message.info('Finding already added');
//       setFindingsSearchField("");
//       setFindingsSearchOptions([]);
//       return;
//     }
    
//     // Add the finding if it's not a duplicate
//     setFindings([...findings, selectedValue]);
//     setFindingsSearchField("");
//     setFindingsSearchOptions([]);
//   };

// const handleSymptomSearch = (searchText) => {
//   setSymptomLoading(true);
//   axios
//     .get(
//       `apiV1/symptomes-catlog/?search=${searchText}&branch=${dataValue?.dataState?.selectedBranch}`
//     )
//     .then((res) => {
//       // Get all symptoms from API response
//       const apiSymptoms = res?.data
//         ?.filter((e) => !e.is_diagnosis && !e.is_observation)
//         ?.map((each) => {
//           return {
//             value: each?.symptomes,
//             data: each,
//           };
//         });

//       // Check if search text exactly matches any already selected symptom
//       const exactSelectedMatch = selectedSymptoms.find(
//         s => s.symptomes.toLowerCase() === searchText.toLowerCase()
//       );

//       // Check if search text exactly matches any API symptom
//       const exactApiMatch = apiSymptoms.find(
//         s => s.value.toLowerCase() === searchText.toLowerCase()
//       );

//       let options = [];

//       // If there's an exact match in selected symptoms, add it as first option
//       if (exactSelectedMatch) {
//         options.push({
//           value: exactSelectedMatch.symptomes,
//           data: exactSelectedMatch,
//           isSelected: true,
//           isExactMatch: true
//         });
//       }
//       // If there's an exact match in API but not selected, add it as first option
//       else if (exactApiMatch) {
//         options.push({
//           ...exactApiMatch,
//           isExactMatch: true
//         });
//       }

//       // Add all API symptoms that are not already selected and not the exact match
//       const filteredApiSymptoms = apiSymptoms.filter(s => {
//         // Skip if this symptom is already selected
//         if (selectedSymptoms.some(sel => sel.id === s.data.id)) {
//           return false;
//         }
//         // Skip if this is the exact match we already added
//         if (exactApiMatch && s.data.id === exactApiMatch.data.id) {
//           return false;
//         }
//         return true;
//       });

//       options = [...options, ...filteredApiSymptoms];
//       setSymptomOptions(options);
//     })
//     .catch((err) => console.log(err))
//     .finally(() => {
//       setSymptomLoading(false);
//     });
// };

// const onSymptomSelect = (selectedValue, selectedObj) => {
//   // If the selected option is marked as already selected, show message and return
//   if (selectedObj?.isSelected) {
//     message.info('This symptom is already added');
//     setSymptomFieldValue("");
//     setSymptomOptions([]);
//     return;
//   }

//   // Check if symptom already exists by ID
//   const symptomExists = selectedSymptoms.some(
//     symptom => symptom.id === selectedObj?.data?.id
//   );
  
//   if (symptomExists) {
//     message.info('Symptom already added');
//     setSymptomFieldValue("");
//     setSymptomOptions([]);
//     return;
//   }
  
//   // Check if symptom already exists by name (case-insensitive)
//   const symptomNameExists = selectedSymptoms.some(
//     symptom => symptom.symptomes.toLowerCase() === selectedValue.toLowerCase()
//   );
  
//   if (symptomNameExists) {
//     message.info('Symptom already added');
//     setSymptomFieldValue("");
//     setSymptomOptions([]);
//     return;
//   }
  
//   // Add the symptom if it's not a duplicate
//   setSymptomFieldValue(selectedValue);
//   setSymptoms([...symptoms, selectedValue]);
//   setSelectedSymptoms([...selectedSymptoms, selectedObj?.data]);
//   setSymptomFieldValue("");
//   setSymptomOptions([]);
  
//   // Fetch related diagnosis and observations
//   fetchPrefilledDiagnosis({
//     is_diagnosis: true,
//     symptomes_fk: selectedObj?.data?.id,
//     branch: dataValue?.dataState?.selectedBranch,
//   });
//   fetchPrefilledObservation({
//     is_observation: true,
//     symptomes_fk: selectedObj?.data?.id,
//     branch: dataValue?.dataState?.selectedBranch,
//   });
// };
//   function fetchPrefilledDiagnosis(params = {}) {
//     axios
//       .get(`apiV1/symptomes-catlog/`, { params: { ...params } })
//       .then((res) => {
//         const diagnosisOptions = res?.data?.map((each) => {
//           return {
//             value: each?.symptomes,
//             data: each,
//           };
//         });
//         setPrefilledDiagnosis([...diagnosisOptions, ...prefilledDiagnosis]);
//       })
//       .catch((err) => console.log(err))
//       .finally(() => { });
//   }

//   function fetchPrefilledObservation(params = {}) {
//     axios
//       .get(`apiV1/symptomes-catlog/`, { params: { ...params } })
//       .then((res) => {
//         const observationOptions = res?.data?.map((each) => {
//           return {
//             value: each?.symptomes,
//             data: each,
//           };
//         });
//         setPrefilledObservations([
//           ...prefilledObservations,
//           ...observationOptions,
//         ]);
//       })
//       .catch((err) => console.log(err))
//       .finally(() => { });
//   }

//   const handleRemoveSymptoms = (id) => {
//     setSelectedSymptoms(selectedSymptoms?.filter((each) => each?.id != id));
//   };

//   const handleRemoveDiagnosis = (index) => {
//     const updatedRowStates = selectedDiagnosis;
//     setSelectedDiagnosis(updatedRowStates?.filter((e) => e.id != index));
//   };
//   const handleDiagnosisSearch = (params = {}) => {
//     setDiagnosisLoading(true);
//     axios
//       .get(`apiV1/symptomes-catlog/`, { params: { ...params } })
//       .then((res) => {
//         const options = res?.data?.map((each) => {
//           return {
//             value: each?.symptomes,
//             data: each,
//           };
//         });
//         setDiagnosisOptions(options);
//       })
//       .catch((err) => console.log(err))
//       .finally(() => {
//         setDiagnosisLoading(false);
//       });
//   };

//   const onDiagnosisSelect = (selectedValue) => {
//     if (selectedDiagnosis?.filter((item) => item?.id != selectedValue?.id)) {
//       setSelectedDiagnosis([...selectedDiagnosis, selectedValue]);
//     }
//     setDiagnosisField("");
//     setDiagnosisOptions([]);
//   };

//   useEffect(() => {
//     const debounceTimer = setTimeout(() => {
//       if (labTestFieldValue?.length > 2) {
//         handleLabTestSearch({ search: labTestFieldValue });
//       }
//     }, 300);

//     return () => clearTimeout(debounceTimer); // Clear the timer on unmount or when labTestFieldValue changes
//   }, [labTestFieldValue]);

//   const handleLabTestSearch = (params = {}) => {
//     axios
//       .get(`apiV1/lab-test-catlog/`, { params: { ...params } })
//       .then((res) => {
//         const options = res?.data?.map((each) => {
//           return {
//             value: each?.name,
//             data: each,
//           };
//         });
//         setLabTestOptions(options);
//       })
//       .catch((err) => console.log(err));
//   };
//   const onLabTestSelect = (selectedValue) => {
//   // Check if selectedValue or selectedValue.data is undefined
//   if (!selectedValue?.data) {
//     console.error('Invalid lab test selection:', selectedValue);
//     return;
//   }

//   // Check if lab test already exists by ID
//   const labTestExists = labTest.some(
//     test => test.id === selectedValue.data.id
//   );
  
//   // Check if lab test already exists by name (case-insensitive)
//   const labTestNameExists = labTest.some(
//     test => test.name && selectedValue.value && 
//             test.name.toLowerCase() === selectedValue.value.toLowerCase()
//   );
  
//   if (labTestExists || labTestNameExists) {
//     message.info('This diagnostic test is already added');
//     setLabTestFieldValue("");
//     return;
//   }
  
//   setLabTest([...labTest, selectedValue.data]);
//   setLabTestFieldValue("");
// };
//   const handleRemoveLabTest = (id) => {
//     setLabTest(labTest?.filter((e) => e?.id !== id));
//   };

//   const [fileLoading, setFileLoading] = useState(false);
//   const [followUpDateModal, setFollowUpDateModal] = useState(false);
//   const props = {
//     name: "file",
//     customRequest: (props) => {
//       const { file, onSuccess, onError, data } = props;
//       const key = data?.key;
//       if (file.size > 2 * 1024 * 1024) {
//         message.error("Enter file with size less than 2MB");
//         return; 
//       }
//       const formData = new FormData();
//       formData.append("file", file);
//       formData.append("folder", "prescription");
//       setFileLoading(true);
//       axios
//         .post("apiV1/upload-to-aws/", formData)
//         .then((response) => {
//           if (key == "symptom") {
//             setSymptomsFile([...symptomFile, response?.data]);
//           } else if (key == "summary") {
//             setSummaryFile([...summaryFile, response?.data]);
//           } else if (key == "findings") {
//             setFindingsFile([...findingsFile, response?.data]);
//           } else if (key == "diagnosis") {
//             setDiagnosisFile([...diagnosisFile, response?.data]);
//           } else if (key == "files") {
//             setFiles([...files, response?.data]);
//           } else if (key == "advice") {
//             setAdviceFile([...adviceFile, response?.data]);
//           } else if (key == "instruction") {
//             setInstructionFile([...instructionFile, response?.data]);
//           }
//           message.success(`${file.name} file uploaded successfully`);
//           onSuccess();
//         })
//         .catch((error) => {
//           message.error(`${file.name} file upload failed.`);
//           onError(error);
//         })
//         .finally(() => setFileLoading(false));
//     },
//   };

//   useEffect(() => {
//     if (symptoms?.length === 0) {
//       const symptomsTagList = JSON.parse(
//         localStorage.getItem("symptoms-taglist")
//       );
//       const newSymptomsTagList = [...new Set(symptomsTagList)];
//       setSymptomsTagList(newSymptomsTagList);
//       localStorage.setItem(
//         "symptoms-taglist",
//         JSON.stringify(newSymptomsTagList)
//       );
//     }
//     if (summaries?.length === 0) {
//       const summaryTagList = JSON.parse(
//         localStorage.getItem("summary-taglist")
//       );
//       const newSummaryTagList = [...new Set(summaryTagList)];
//       if (newSummaryTagList?.length > 5) {
//         newSummaryTagList.shift();
//       }

//       setSummaryTagList(newSummaryTagList);
//       localStorage.setItem(
//         "summary-taglist",
//         JSON.stringify(newSummaryTagList)
//       );
//     }

//     if (findings?.length === 0) {
//       const findingsTagList = JSON.parse(
//         localStorage.getItem("findings-taglist")
//       );
//       const newFindingsTagList = [...new Set(findingsTagList)];

//       if (newFindingsTagList?.length > 5) {
//         newFindingsTagList.shift();
//       }

//       setFindingsTagList(newFindingsTagList);
//       localStorage.setItem(
//         "findings-taglist",
//         JSON.stringify(newFindingsTagList)
//       );
//     }
//     if (diagnosis?.length === 0) {
//       const diagnosisTagList = JSON.parse(
//         localStorage.getItem("diagnosis-taglist")
//       );
//       const newDiagnosisTagList = [...new Set(diagnosisTagList)];

//       setDiagnosisTagList(newDiagnosisTagList);
//       localStorage.setItem(
//         "diagnosis-taglist",
//         JSON.stringify(newDiagnosisTagList)
//       );
//     }
//     if (advice?.length === 0) {
//       const adviceTagList = JSON.parse(localStorage.getItem("advice-taglist"));
//       const newAdviceTagList = [...new Set(adviceTagList)];

//       setAdviceTagList(newAdviceTagList);
//       localStorage.setItem("advice-taglist", JSON.stringify(newAdviceTagList));
//     }
//     if (instruction?.length === 0) {
//       const instructionTagList = JSON.parse(
//         localStorage.getItem("instruction-taglist")
//       );
//       const newInstructionTafList = [...new Set(instructionTagList)];

//       setInstructionTagList(newInstructionTafList);
//       localStorage.setItem(
//         "instruction-taglist",
//         JSON.stringify(newInstructionTafList)
//       );
//     }
//   }, []);

//   // ==================== INVESTIGATION USEEFFECTS ====================

//   // Load investigation templates when branch changes
//   useEffect(() => {
//     if (dataValue?.dataState?.selectedBranch) {
//       loadAllInvestigationTemplates();
//     }
//   }, [dataValue?.dataState?.selectedBranch]);

//   // Ensure there's always at least one empty row available
//   useEffect(() => {
//     const hasEmptyRow = investigations.some(inv =>
//       !inv.parameter || inv.parameter.trim() === ''
//     );

//     if (investigations.length === 0 || !hasEmptyRow) {
//       const newInvestigation = {
//         id: Date.now() + Math.random(),
//         parameter: '',
//         result: '',
//         unit: '',
//         ref_range: '',
//         isNewParameter: true,
//         backendId: null
//       };

//       if (investigations.length === 0) {
//         // First row
//         setInvestigations([newInvestigation]);
//       } else if (!hasEmptyRow) {
//         // Add another empty row
//         setInvestigations(prev => [...prev, newInvestigation]);
//       }
//     }
//   }, [investigations.length]);

//   // Investigations will be saved only when prescription is submitted
//   // No auto-save, just like medicines

//   // ==================== END INVESTIGATION USEEFFECTS ====================

//   // Investigation validation function (ref_range is optional)
//   const isInvestigationRowIncomplete = (investigation) => {
//     const { parameter, result, unit } = investigation;
//     const filledFields = [parameter, result, unit].filter(field => field && field.trim());

//     // If some fields are filled but not all required fields, it's incomplete
//     // ref_range is optional and not required for completion
//     return filledFields.length > 0 && filledFields.length < 3;
//   };

//   // Medicine validation function
//   const isMedicineIncomplete = (medicine) => {
//     const requiredFields = [
//       medicine?.drug_name,
//       medicine?.type,
//       medicine?.frequency,
//       medicine?.Intake,
//       medicine?.durationNumber,
//       medicine?.duration
//     ];

//     const filledFields = requiredFields.filter(field => {
//       if (field === null || field === undefined) return false;
//       const stringValue = field.toString().trim();
//       return stringValue.length > 0;
//     });

//     // If some fields are filled but not all required fields, it's incomplete
//     return filledFields.length > 0 && filledFields.length < requiredFields.length;
//   };

//   const referDoctor = () => {
//     const doctor = dataValue?.dataState?.selectedDoctorDetails;
//     const formValue = {
//       patient_name: patient?.first_name,
//       patient_contact: patient?.contact,
//       referred_doctor_name: referredDoctor?.name,
//       clinic_address: referredDoctor?.clinic_address,
//       specialty: referredDoctor?.specialty,
//       doctor_name: `Dr. ${[
//         doctor?.first_name || "",
//         doctor?.middle_name || "",
//         doctor?.last_name || "",
//       ]
//         .filter(Boolean)
//         .join(" ")}`,
//     };
//     axios
//       .post(`/apiV1/doctor-referral-message/`, formValue)
//       .then((res) => {
//         message.success(`Doctor referred successfully!`);
//       })
//       .catch((error) => {
//         message.error(
//           error?.response?.data?.message ?? "Error in referring doctor!"
//         );
//       });
//   };

//   const saveNewInvestigationsToCatalog = async () => {
//     const branchId = dataValue?.dataState?.selectedBranch;
//     if (!branchId) {
//       console.error('❌ No branch ID found for saving investigations');
//       return;
//     }

//     // Filter only new and complete investigations
//     const newInvestigations = investigations
//       .filter(inv =>
//         inv.isNewParameter &&
//         inv.parameter?.trim() &&
//         inv.unit?.trim() &&
//         inv.ref_range?.trim()
//       )
//       .map(inv => ({
//         parameter: capitalizeFirstLetter(inv.parameter),
//         unit: inv.unit,
//         ref_range: inv.ref_range,
//         branch: branchId,
//         result: inv.result || ""  // Ensure result is always a string
//       }));

//     if (newInvestigations.length === 0) {
//       console.log('No new investigations to save');
//       return;
//     }

//     console.log('📤 Attempting to save new investigations:', newInvestigations);

//     try {
//       const response = await axios.post(
//         'https://apidemo.welldonehealth.in/apiV1/investigation-catalog/',
//         newInvestigations,
//         {
//           headers: {
//             'Content-Type': 'application/json',
//             'Accept': 'application/json'
//           }
//         }
//       );

//       console.log('Successfully saved new investigations:', response.data);
//       await loadAllInvestigationTemplates(); // Refresh the list
//       return response.data;
//     } catch (error) {
//       console.error('Failed to save investigations:', {
//         status: error.response?.status,
//         data: error.response?.data,
//         message: error.message
//       });
//       throw error; // Re-throw to handle in the calling function
//     }
//   };

//   const onSubmit = async (print = false, addTranslation = false) => {
//     // Validate investigations before submission
//     const incompleteInvestigations = investigations.filter(inv => isInvestigationRowIncomplete(inv));
//     if (incompleteInvestigations.length > 0) {
//       console.log(`Found ${incompleteInvestigations.length} incomplete investigation rows - these will be ignored`);
      
//       // Show info message but continue with submission
//       message.info(`Some investigations are incomplete`, 4);
//     }

//     // Validate medicine fields before submission
//     const incompleteMedicines = prescription.filter(med => {
//       return !med.drug_name || !med.frequency || !med.Intake || 
//              !med.durationNumber || !med.duration;
//     });

//     if (incompleteMedicines.length > 0) {
//       message.error("Cannot submit prescription. Please complete all medicine fields.");
//       setSubmitLoading(false);
//       return;
//     }

//     const prescriptionDetails = getMinimisedPrescription();
//     setSubmitLoading(true);
//     let translatedPrescription = prescriptionDetails.prescription;
//     let translatedAdvice = prescriptionDetails.advice;
//     let translatedInstruction = prescriptionDetails.instruction;

//     // Only perform translation if addTranslation is true
//     if (addTranslation) {
//       console.log("Translation enabled, attempting to translate content...");

//       // Enhanced error handling for translation with network error handling
//       try {
//         const translated = await getAllTranslated(
//           prescriptionDetails.prescription,
//           prescriptionDetails?.instruction,
//           prescriptionDetails?.advice,
//           settings?.language ?? "en"
//         );

//         // More robust validation of translated response
//         if (translated && typeof translated === 'object') {
//           // Only update if the translated values exist and are valid
//           if (translated.prescription !== undefined && translated.prescription !== null) {
//             translatedPrescription = translated.prescription;
//           }
//           if (translated.advice !== undefined && translated.advice !== null) {
//             translatedAdvice = translated.advice;
//           }
//           if (translated.instruction !== undefined && translated.instruction !== null) {
//             translatedInstruction = translated.instruction;
//           }
//         }
//         console.log("Translation completed successfully");
//       } catch (err) {
//         // Enhanced error logging and graceful fallback for network issues
//         const isNetworkError = err.code === 'ERR_NETWORK' || err.message === 'Network Error';
//         const isCorsError = err.message?.includes('CORS') || err.config?.url?.includes('prescription-translator');

//         console.warn("Translation failed, proceeding with original content:", {
//           error: err.message || err,
//           errorCode: err.code,
//           isNetworkError,
//           isCorsError,
//           language: settings?.language,
//           hasOriginalPrescription: !!prescriptionDetails.prescription,
//           hasOriginalAdvice: !!prescriptionDetails.advice,
//           hasOriginalInstruction: !!prescriptionDetails.instruction
//         });

//         // Show user-friendly message for network issues
//         if (isNetworkError || isCorsError) {
//           console.info("Translation service is temporarily unavailable, using original content");
//         }
//       }
//     } else {
//       console.log("Translation disabled, using original content");
//     }

//     const body = getPrescriptionBody({
//       appointment_number: patient?.appointment_number,
//       patient: patient,
//       prescriptionDetails: {
//         ...prescriptionDetails,
//         prescription: translatedPrescription,
//         advice: translatedAdvice,
//         instruction: translatedInstruction,
//       },
//       date: format("D MMMM, YYYY"),
//       selectedDoctorDetails: selectedDoctorDetails,
//       selectedBranchDetails: selectedBranchDetails,
//       setting: settings,
//     });

//     const { selectedDoctor } = dataValue?.dataState;
//     let formValue = {
//       doctor: selectedDoctor,
//       patient: patient?.id,
//       medicine_ids: prescriptionIds,
//       symptoms_ids: selectedSymptoms?.map((each) => each?.id),
//       lab_test_ids: labTest?.map((each) => each?.id),
//       appointment: patient?.appointment_id,
//       appointment_number: patient?.appointment_number,
//       prescription_source_code: body,
//     };
//     let prescriptionData = {
//       symptoms: selectedSymptoms?.map((each) => each?.symptomes),
//       symptom_ids: selectedSymptoms?.map((each) => each?.id),
//       symptom_file: symptomFile,
//       symptom_with_severity: selectedSymptoms?.map((each) => {
//         const severityData = symptomSeverityData[each?.id];
//         return `${each?.symptomes || ""} ${severityData
//           ? `(${severityData?.facing_since
//             ? `Suffering since ${severityData.facing_since} days`
//             : ""
//           }${severityData?.note ? `, ${severityData.note}` : ""}${severityData?.severity ? `, ${severityData.severity}` : ""
//           })`
//           : ""
//           }`;
//       }),
//       symptom_severity_data: symptomSeverityData,
//       // Structured params per symptom for backend consumption
//       symptoms_params: (selectedSymptoms || []).map((each) => {
//         const id = each?.id;
//         const data = id != null ? symptomSeverityData?.[id] : undefined;
//         return {
//           id,
//           note: data?.note ?? "",
//           severity: data?.severity ?? "",
//           facing_since: data?.facing_since ?? null,
//           name: each?.symptomes || each?.label || each?.name || "",
//         };
//       }),
//       summary: summaries,
//       summary_file: summaryFile,
//       observation: findings, // Updated from observations
//       observation_file: findingsFile, // Updated from observationFile
//       diagnosis: selectedDiagnosis?.map((each) => each?.symptomes),
//       diagnosis_ids: selectedDiagnosis?.map((each) => each?.id),
//       diagnosis_file: diagnosisFile,
//       prescription: prescriptionDetails.prescription,
//       files: files,
//       advice: prescriptionDetails.advice,
//       advice_file: adviceFile,
//       instruction: prescriptionDetails.instruction,
//       instruction_file: instructionFile,
//       lab_test: labTest,
//       investigations: investigations?.filter(inv => inv.parameter && inv.parameter.trim()).map(inv => ({
//         parameter: capitalizeFirstLetter(inv.parameter),
//         result: inv.result,
//         unit: inv.unit
//         // ref_range excluded from save
//       })),
//       vital_sign: vitalSign,
//       followup_note: followupNote,
//       medicinalNote: prescriptionDetails.medicinalNote,
//     };

//     if (!selectedFollowUp) {
//       prescriptionData["next_follow_up"] = null;
//     }
//     else if (selectedFollowUp !== -1) {
//       prescriptionData["next_follow_up"] = add(selectedFollowUp, "day")
//         .format("YYYY-MM-DD");
//     } else {
//       prescriptionData["next_follow_up"] = selectedDate.format("YYYY-MM-DD");
//     }
//     formValue.prescription = prescriptionData;

//     try {
//       console.log('📤 Submitting prescription with POST request...');
//       const res = await axios.post(`https://apidemo.welldonehealth.in/apiV1/prescription/`, formValue);
//       console.log('Prescription POST request successful:', res.status);
      
//       // Clear draft after successful submission
//       clearLocalDraft();
      
//       try {
//         await axios.put(`https://apidemo.welldonehealth.in/apiV1/appointment/${patient?.appointment_id}/`, {
//           is_prescription_generated: true,
//           is_accepted: true,
//         });

//         if (print) {
//           handlePrint(prescriptionDetails, {
//             translatedPrescription,
//             translatedAdvice,
//             translatedInstruction,
//           });
//         }
//         if (referredDoctor) {
//           referDoctor();
//         }
        
//         // Show success message after all operations are complete
//         message.success("Prescription Created Successfully!");
        
//         setPreviewModal(false);
//         setPrescriptionGeneratedModal(true);
//       } catch (err) {
//         console.error("Error updating appointment:", err);
//         message.error(
//           err?.response?.data?.message ?? "Failed to update appointment status"
//         );
//       }
//     } catch (err) {
//       // Enhanced error handling for prescription creation
//       const isNetworkError = err.code === 'ERR_NETWORK' || err.message === 'Network Error';
//       const isCorsError = err.message?.includes('CORS');

//       console.error("Prescription creation failed:", {
//         error: err.message || err,
//         errorCode: err.code,
//         isNetworkError,
//         isCorsError,
//         responseStatus: err.response?.status,
//         responseData: err.response?.data
//       });

//       if (err.response?.data?.message?.includes("limit")) {
//         setLimitExceedModal(true);
//       } else if (isNetworkError || isCorsError) {
//         message.error("Network connection issue. Please check your connection and try again.");
//       } else {
//         message.error(
//           err?.response?.data?.message ?? "Something went wrong while creating prescription!"
//         );
//       }
//     } finally {
//       setSubmitLoading(false);
//     }
//   };
//   const saveAsTemplate = (title) => {
//     setTemplateLoading(true);
//     const formData = {
//       template_name: title,
//       doctor: selectedDoctor,
//       medicine: prescriptionIds,
//       symptoms: selectedSymptoms?.map((each) => each?.id),
//       diagnosis: selectedDiagnosis?.map((each) => each?.id),
//       summary: summaries?.toString(),
//       lab_test: labTest?.map((each) => each?.id),
//       advice: advice?.toString(),
//       instruction: instruction?.toString(),
//       observation_str: [findings], // Updated from observations
//     };
//     axios
//       .post(`/apiV1/prescription-template/`, formData)
//       .then(() => {
//         message.success("Template saved successfully!");
//         setTemplateAdded(true);
//         setNameModal(false);
//       })
//       .catch((err) => {
//         message.error(err?.response?.data?.message ?? "Something went wrong!");
//       })
//       .finally(() => {
//         setTemplateLoading(false);
//       });
//   };

//   const [medicineTemplateLoading, setMedicineTemplateLoading] = useState(false);

//   const saveAsMedicineTemplate = async (title) => {
//   setMedicineTemplateLoading(true);
//   try {
//     // First check if group name already exists
//     const existingTemplates = await axios.get(`/apiV1/prescription-template/`, {
//       params: {
//         doctor: selectedDoctor,
//         is_medicine_template: true
//       }
//     });
    
//     const isDuplicate = existingTemplates.data.some(
//       template => template.template_name.toLowerCase() === title.toLowerCase()
//     );
    
//     if (isDuplicate) {
//       message.error("Group name already exists. Please use a different name.");
//       setMedicineTemplateLoading(false);
//       return;
//     }

//     // Proceed with saving if no duplicates found
//     const formData = {
//       template_name: title,
//       doctor: selectedDoctor,
//       medicine: prescriptionIds,
//       is_medicine_template: true,
//     };
    
//     await axios.post(`/apiV1/prescription-template/`, formData);
//     message.success("Template saved successfully!");
//     setMedicineNameModal(false);
//   } catch (err) {
//     message.error(err?.response?.data?.message ?? "Something went wrong!");
//   } finally {
//     setMedicineTemplateLoading(false);
//   }
// };

//   // ==================== INVESTIGATION SYSTEM ====================

//   // Load all investigation templates from backend
//   const loadAllInvestigationTemplates = async () => {
//     try {
//       const branchId = dataValue?.dataState?.selectedBranch;
//       if (!branchId) {
//         setAllInvestigationTemplates([]);
//         return;
//       }

//       console.log(`🔍 Loading investigation templates from backend for branch: ${branchId}`);

//       const response = await axios.get('https://apidemo.welldonehealth.in/apiV1/investigation-catalog/', {
//         params: {
//           branch: branchId  // Branch in query params for GET
//         }
//       });

//       if (response.data && Array.isArray(response.data)) {
//         // Capitalize parameter names in templates
//         const capitalizedTemplates = response.data.map(template => ({
//           ...template,
//           parameter: capitalizeFirstLetter(template.parameter)
//         }));
//         setAllInvestigationTemplates(capitalizedTemplates);
//         console.log(`✅ Loaded ${capitalizedTemplates.length} investigation templates from backend`);
//       } else {
//         setAllInvestigationTemplates([]);
//         console.log(`⚠️ No investigation templates found in backend response`);
//       }
//     } catch (error) {
//       // Set empty array to prevent UI errors
//       setAllInvestigationTemplates([]);
//       console.log(`❌ Failed to load investigation templates from backend:`, error.message);

//       // Silently handle the error - don't show UI message
//     }
//   };

//   const searchInvestigationTemplates = async (searchTerm) => {
//     if (!searchTerm || searchTerm.length < 2) {
//       setInvestigationOptions([]);
//       return;
//     }

//     const branchId = dataValue?.dataState?.selectedBranch;
//     if (!branchId) {
//       console.error('❌ No branch ID for investigation search');
//       return [];
//     }

//     console.log(`🔍 Searching investigations: "${searchTerm}" for branch ${branchId}`);

//     try {
//       const response = await axios.get('https://apidemo.welldonehealth.in/apiV1/investigation-catalog/', {
//         params: {
//           branch: branchId,  // Branch in query params for GET
//           search: searchTerm
//         }
//       });

//       console.log('🔍 Search results:', response.data);

//       const data = response.data || [];
//       if (Array.isArray(data)) {
//         // Create dropdown options
//         const options = data.map((item) => ({
//           value: capitalizeFirstLetter(item.parameter),
//           label: `${capitalizeFirstLetter(item.parameter)}${item.unit ? ` (${item.unit})` : ''}${item.ref_range ? ` [${item.ref_range}]` : ''}`,
//           data: { ...item, parameter: capitalizeFirstLetter(item.parameter) }
//         }));
//         setInvestigationOptions(options);
//         console.log(`✅ Found ${options.length} investigations from backend for "${searchTerm}"`);
//       }
//       return data;
//     } catch (error) {
//       console.error('❌ Search failed:', {
//         status: error.response?.status,
//         data: error.response?.data,
//         url: error.config?.url
//       });

//       // Fallback to local search
//       const filtered = allInvestigationTemplates.filter(item =>
//         item.parameter.toLowerCase().includes(searchTerm.toLowerCase())
//       );

//       const options = filtered.map((item) => ({
//         value: capitalizeFirstLetter(item.parameter),
//         label: `${capitalizeFirstLetter(item.parameter)}${item.unit ? ` (${item.unit})` : ''}${item.ref_range ? ` [${item.ref_range}]` : ''}`,
//         data: { ...item, parameter: capitalizeFirstLetter(item.parameter) }
//       }));

//       setInvestigationOptions(options);
//       console.log(`📋 Found ${options.length} investigations from local cache for "${searchTerm}"`);
//       return []; // Return empty array on error
//     }
//   };

//   // Find existing template by parameter name
//   const findExistingTemplate = (parameterName) => {
//     return allInvestigationTemplates.find(template =>
//       template.parameter.toLowerCase() === parameterName.toLowerCase()
//     );
//   };

//   // Helper function to check if investigation row is incomplete
//   const isInvestigationIncomplete = (investigation) => {
//     const hasAnyValue = investigation.parameter?.trim() ||
//       investigation.result?.trim() ||
//       investigation.unit?.trim() ||
//       investigation.ref_range?.trim();

//     if (!hasAnyValue) return false; // Empty row is OK

//     // If any field has value, all fields must be filled
//     return !(investigation.parameter?.trim() &&
//       investigation.result?.trim() &&
//       investigation.unit?.trim() &&
//       investigation.ref_range?.trim());
//   };

//   // Helper function to capitalize first letter
//   const capitalizeFirstLetter = (str) => {
//     if (!str) return str;
//     return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
//   };

//   // Update investigation field with smart backend integration
//   const updateInvestigation = (id, field, value) => {
//     // Capitalize parameter names
//     const processedValue = field === 'parameter' ? capitalizeFirstLetter(value) : value;

//     setInvestigations(prev => prev.map(inv =>
//       inv.id === id ? { ...inv, [field]: processedValue } : inv
//     ));

//     // Smart template detection when parameter is typed
//     if (field === 'parameter' && value.trim()) {
//       const existingTemplate = findExistingTemplate(value.trim());
//       if (existingTemplate) {
//         // Mark as existing and populate template data (except result)
//         setInvestigations(prev => prev.map(inv =>
//           inv.id === id ? {
//             ...inv,
//             parameter: existingTemplate.parameter,
//             result: inv.result || '', // Keep current result, don't overwrite
//             unit: existingTemplate.unit || '',
//             ref_range: existingTemplate.ref_range || '',
//             isNewParameter: false,
//             templateId: existingTemplate.id
//           } : inv
//         ));
//       } else {
//         // Mark as new parameter
//         setInvestigations(prev => prev.map(inv =>
//           inv.id === id ? { ...inv, isNewParameter: true, templateId: null } : inv
//         ));
//       }
//     }

//     // Only ensure empty row when parameter field is being filled (not on every field update)
//     if (field === 'parameter' && value.trim()) {
//       setTimeout(() => ensureEmptyRow(), 100);
//     }
//   };

//   // Ensure there's always exactly one empty row available
//   const ensureEmptyRow = () => {
//     setInvestigations(prev => {
//       // Count completely empty rows
//       const emptyRows = prev.filter(inv =>
//         (!inv.parameter || inv.parameter.trim() === '') &&
//         (!inv.result || inv.result.trim() === '') &&
//         (!inv.unit || inv.unit.trim() === '') &&
//         (!inv.ref_range || inv.ref_range.trim() === '')
//       );

//       // If no empty rows, add exactly one
//       if (emptyRows.length === 0) {
//         const newInvestigation = {
//           id: Date.now() + Math.random(),
//           parameter: '',
//           result: '',
//           unit: '',
//           ref_range: '',
//           isNewParameter: true,
//           backendId: null
//         };
//         return [...prev, newInvestigation];
//       }

//       // If more than one empty row, keep only one
//       if (emptyRows.length > 1) {
//         const nonEmptyRows = prev.filter(inv =>
//           (inv.parameter && inv.parameter.trim() !== '') ||
//           (inv.result && inv.result.trim() !== '') ||
//           (inv.unit && inv.unit.trim() !== '') ||
//           (inv.ref_range && inv.ref_range.trim() !== '')
//         );
//         return [...nonEmptyRows, emptyRows[0]]; // Keep only first empty row
//       }

//       // Exactly one empty row exists - perfect
//       return prev;
//     });
//   };

//   // Handle Enter key press to add new investigation row
//   const handleInvestigationEnterKey = (currentId) => {
//     const currentInvestigation = investigations.find(inv => inv.id === currentId);

//     // Only ensure empty row if current row has some content
//     if (currentInvestigation && currentInvestigation.parameter && currentInvestigation.parameter.trim()) {
//       setTimeout(() => ensureEmptyRow(), 100);
//     }
//   };

//   // Handle dropdown selection
//   const handleInvestigationSelect = (investigationId, selectedOption) => {
//     const templateData = selectedOption.data;

//     setInvestigations(prev => prev.map(inv =>
//       inv.id === investigationId ? {
//         ...inv,
//         parameter: capitalizeFirstLetter(templateData.parameter),
//         result: '', // Always empty - user enters current patient's result
//         unit: templateData.unit || '',
//         ref_range: templateData.ref_range || '',
//         isNewParameter: false,
//         templateId: templateData.id
//       } : inv
//     ));

//     // Ensure there's always an empty row available after template selection
//     setTimeout(() => ensureEmptyRow(), 100);

//     message.success(`Loaded template: ${templateData.parameter}`);
//   };

//   // Remove investigation
//   const removeInvestigation = (id) => {
//     setInvestigations(prev => {
//       // Don't remove if it's the last one
//       if (prev.length <= 1) {
//         // Reset the last one instead of removing
//         return [{
//           id: Date.now(),
//           parameter: '',
//           result: '',
//           unit: '',
//           ref_range: '',
//           isNewParameter: true,
//           backendId: null
//         }];
//       }
//       return prev.filter(inv => inv.id !== id);
//     });
//   };

//   // Investigations are saved as part of main prescription data
//   // No separate API save needed, just like medicines

//   // ==================== END INVESTIGATION SYSTEM ====================

//   const handleSearchPatient = (params = {}) => {
//     setPatientLoading(true);
//     axios
//       .get(`/apiV1/patient-basic-info/`, { params: { ...params } })
//       .then((res) => {
//         setPatientList(res?.data?.result);
//       })
//       .catch((err) => {
//         message.error(err?.response?.data?.message ?? "Something went wrong!");
//       })
//       .finally(() => {
//         setPatientLoading(false);
//       });
//   };

//   function updateVitals(values) {
//     let newValues = {
//       ...values,
//       referred_by: vitalSign?.referred_by,
//       medical_history: vitalSign?.medical_history,
//     };
//     setVitalSign({ ...newValues });
//     axios
//       .put(`apiV1/patient/${patient?.id}/`, newValues)
//       .then((response) => {
//         message.success("Vitals updated successfully!");
//         setShowDetails(false);
//         fetchVitals();
//       })
//       .catch((error) => {
//         message.error(
//           error?.response?.data?.message ?? "Something went wrong!"
//         );
//       });
//   }

//   function editVitals() {
//     setShowDetails(true);
//     vitalsForm.setFieldsValue({
//       ...vitalSign,
//     });
//   }

//   const columns = [
//     {
//       title: "Name",
//       key: "Name",
//       render: (data) => (
//         <span>
//           <Avatar>{data?.first_name?.substring(0, 1)}</Avatar>
//           <span className="pl-2">
//             {" "}
//             {data?.first_name ?? "" + " " + data?.last_name ?? ""}
//           </span>
//         </span>
//       ),
//     },
//     {
//       title: "Gender",
//       key: "gender",
//       dataIndex: "gender",
//       render: (data) => <span className="text-capitalize">{data}</span>,
//     },
//     {
//       title: "Age",
//       key: "age",
//       dataIndex: "age",
//     },
//     {
//       title: " ",
//       key: "action",
//       render: (data) => (
//         <Button
//           onClick={() => {
//             setPatient(data);
//             setPatientModal(false);
//           }}
//           type="primary"
//           shape="circle"
//           icon={<RightOutlined />}
//         />
//       ),
//     },
//   ];

//   const getHistoryItems = () => {
//     const arr = [];
//     for (let i = 0; i < history?.length; i++) {
//       let obj = {
//         key: i + 1,
//         label: moment(history[i]?.created_at).format("Do MMMM, YYYY"),
//         style: {
//           marginBottom: 24,
//           borderRadius: 10,
//           border: "none",
//         },
//       };
//       let children = null;
//       let { prescription } = history[i];
//       if (
//         history[i]?.prescription &&
//         typeof history[i]?.prescription === "object"
//       ) {
//         children = (
//           <PrescriptionPreview
//             patient={patient}
//             doctor={dataValue?.dataState?.selectedDoctorDetails}
//             vitalSigns={prescription?.vital_sign}
//             diagnosis={prescription?.diagnosis}
//             summary={prescription?.summary}
//             prescription={prescription?.prescription ?? []}
//             clinicDetails={dataValue?.dataState?.selectedBranchDetails}
//             instruction={prescription?.instruction}
//             tests={prescription?.lab_test?.map((e) => e?.name)}
//             investigations={prescription?.investigations || []}
//             revisit={prescription?.next_follow_up || "No Follow Up"}
//             advice={prescription?.advice}
//             followupNote={prescription?.followup_note}
//             date={dayjs(history[i]?.created_at).format("D MMMM, YYYY")}
//             {...settings}
//           />
//         );
//       } else {
//         children = <span>No Data Found</span>;
//       }
//       obj.children = children;
//       arr.push(obj);
//     }
//     return arr;
//   };

//   const fetchPrescriptionHistory = (params = {}) => {
//     axios
//       .get(`apiV1/prescription/`, { params: { ...params } })
//       .then((res) => {
//         if (res.data.length > 0) {
//           setHistory(res?.data);
//         } else {
//           setNoData(true);
//         }
//       })
//       .catch((err) => {
//         message.error(err?.response?.data?.message ?? "Something Went Wrong!");
//       });
//   };

//   const onAddNewDrugDrawerClose = () => {
//     setOpenDrawer(false);
//     addNewDrugForm.resetFields();
//   };

//   // Validate a specific section of the form
//   const validateSection = (section) => {
//     // Get current form state
//     const formState = {
//       summaryField,
//       findingsField, // Updated from observationField
//       diagnosisField,
//       symptomFieldValue,
//       prescription,
//       selectedDate,
//       selectedFollowUp,
//       days,
//       adviceField,
//       instructionField
//     };

//     // Use imported validation module
//     return validateSectionModule(section, formState);
//   };

//   // For backwards compatibility with older code
//   const validateStep = () => {
//     // Use imported validateAllSections function
//     const formState = {
//       summaryField,
//       findingsField, // Updated from observationField
//       diagnosisField,
//       symptomFieldValue,
//       prescription,
//       selectedDate,
//       selectedFollowUp,
//       days,
//       adviceField,
//       instructionField
//     };

//     return validateAllSections(formState);
//   };

//   const handleAddSymptom = (source, symptomText = null) => {
//     let formData = new FormData();
//     formData.append("status", true);
//     formData.append("branch", dataValue?.dataState?.selectedBranch);
//     formData.append("symptomes", symptomText);
//     formData.append("is_diagnosis", source !== "Symptom");
//     axios
//       .post(`/apiV1/symptomes-catlog/`, formData)
//       .then((response) => {
//         message.success(`${source} added successfully!`);
//         setNewSymptom("");
//         setNewDiagnosis("");
//         if (source === "Symptom") {
//           onSymptomSelect(response?.data?.symptomes, { data: response?.data });
//         } else {
//           onDiagnosisSelect(response?.data, { data: response?.data });
//         }
//       })
//       .catch((error) => {
//         message.error(
//           error?.response?.data?.message ?? "Something went wrong!"
//         );
//       });
//   };
//   let observationSuggestions = _.groupBy(
//     prefilledObservations ?? [],
//     (e) => e.data.symptomes_fk
//   );
//   let diagnosisSuggestions = _.groupBy(
//     prefilledDiagnosis ?? [],
//     (e) => e.data.symptomes_fk
//   );

//   function getMinimisedPrescription() {
//     return {
//       vital_sign: vitalSign,
//       diagnosis: selectedDiagnosis?.map((each) => each?.symptomes),
//       summary: summaries,
//       prescription: prescription,
//       instruction: instruction,
//       lab_test: labTest,
//       investigations: investigations?.filter(inv => inv.parameter && inv.parameter.trim()).map(inv => ({
//         parameter: capitalizeFirstLetter(inv.parameter),
//         result: inv.result,
//         unit: inv.unit
//         // ref_range excluded from preview
//       })),
//       next_follow_up: days
//         ? `After ${days} days`
//         : `On ${selectedDate?.format("DD MMM YYYY")}`,
//       advice: advice,
//       observation: findings, // Updated from observations
//       symptoms: selectedSymptoms?.map((each) => {
//         const severityData = symptomSeverityData[each?.id];
//         return `${each?.symptomes || ""} ${severityData
//           ? `(${severityData?.facing_since
//             ? `Suffering since ${severityData.facing_since} days`
//             : ""
//           }${severityData?.note ? `, ${severityData.note}` : ""}${severityData?.severity ? `, ${severityData.severity}` : ""
//           })`
//           : ""
//           }`;
//       }),
//       followup_note: followupNote,
//       medicinalNote: medicinalNote.note,
//     };
//   }

//   function handlePrintAndSave() {
//     onSubmit(true, false);
//   }
//   async function handlePrint(prescriptionDetails, translations) {
//     const { translatedPrescription, translatedAdvice, translatedInstruction } =
//       translations;
//     printPrescription({
//       appointment_number: patient?.appointment_number,
//       patient: patient,
//       prescriptionDetails: {
//         ...prescriptionDetails,
//         prescription: translatedPrescription,
//         advice: translatedAdvice,
//         instruction: translatedInstruction,
//       },
//       date: format("D MMMM, YYYY"),
//       selectedDoctorDetails: selectedDoctorDetails,
//       selectedBranchDetails: selectedBranchDetails,
//       settings: settings,
//     });
//   }
//   function handleSelectFollowUp(value) {
//     setSelectedFollowUp(value);
//     if (value == -1) {
//       setFollowUpDateModal(true);
//     }
//   }

//   // Function to save new findings to backend
//   const saveFindingToBackend = async (findingText) => {
//     try {
//       // Get branch ID from localStorage
//       const branchId = localStorage.getItem('selectedBranch') || dataValue?.dataState?.selectedBranch;
      
//       if (!branchId) {
//         console.error('Branch ID not found in localStorage');
//         return;
//       }

//       const payload = {
//         symptomes: findingText,
//         branch: parseInt(branchId),
//         is_observation: true
//       };

//       await axios.post('https://apidemo.welldonehealth.in/apiV1/symptomes-catlog/', payload);
//       console.log('Finding saved to backend successfully');
//     } catch (error) {
//       console.error('Failed to save finding to backend:', error);
//       // Don't show error to user as it's not critical
//     }
//   };

//   const saveFindings = (e) => {
//     e.preventDefault();
//     const val = (findingsField || '').trim();
//     if (!val) return;
//     const exists = (findings || []).some((s) => (s || '').trim().toLowerCase() === val.toLowerCase());
//     if (exists) {
//       message.info('Finding already added');
//       setFindingsField("");
//       return;
//     }
//     // Add unique finding
//     const nextFindings = [...findings, val];
//     setFindings(nextFindings);
    
//     // Save to backend
//     saveFindingToBackend(val);
    
//     // Persist merged unique tag list (if taglist provided)
//     const merged = [...nextFindings, ...((findingsTagList || []))].map(s => (s || '').trim()).filter(Boolean);
//     const uniqueMerged = Array.from(new Set(merged));
//     localStorage.setItem("findings-taglist", JSON.stringify(uniqueMerged));
//     setFindingsField("");
//   };

//   // Function to save new observations to backend
//   const saveObservationToBackend = async (observationText) => {
//     try {
//       // Get branch ID from localStorage
//       const branchId = localStorage.getItem('selectedBranch') || dataValue?.dataState?.selectedBranch;
      
//       if (!branchId) {
//         console.error('Branch ID not found in localStorage');
//         return;
//       }

//       const payload = {
//         symptomes: observationText,
//         branch: parseInt(branchId),
//         is_observation: true
//       };

//       await axios.post('https://apidemo.welldonehealth.in/apiV1/symptomes-catlog/', payload);
//       console.log('Observation saved to backend successfully');
//     } catch (error) {
//       console.error('Failed to save observation to backend:', error);
//       // Don't show error to user as it's not critical
//     }
//   };

//   const saveObservation = (e) => {
//     e.preventDefault();
//     const val = (observationField || '').trim();
//     if (!val) return;
//     const exists = (observations || []).some((s) => (s || '').trim().toLowerCase() === val.toLowerCase());
//     if (exists) {
//       message.info('Observation already added');
//       setObservationField("");
//       return;
//     }
//     // Add unique observation
//     const nextObservations = [...observations, val];
//     setObservations(nextObservations);
    
//     // Save to backend
//     saveObservationToBackend(val);
    
//     // Persist merged unique tag list (if taglist provided)
//     const merged = [...nextObservations, ...((observationTagList || []))].map(s => (s || '').trim()).filter(Boolean);
//     const uniqueMerged = Array.from(new Set(merged));
//     localStorage.setItem("observation-taglist", JSON.stringify(uniqueMerged));
//     setObservationField("");
//   };

//   const saveSummary = (e) => {
//     e.preventDefault();
//     const val = (summaryField || '').trim();
//     if (!val) return;
//     const exists = (summaries || []).some((s) => (s || '').trim().toLowerCase() === val.toLowerCase());
//     if (exists) {
//       message.info('Summary already added');
//       setSummaryField("");
//       return;
//     }
//     // Add unique summary
//     const nextSummaries = [...summaries, val];
//     setSummaries(nextSummaries);
//     // Persist merged unique tag list (if taglist provided)
//     const merged = [...nextSummaries, ...((summaryTagList || []))].map(s => (s || '').trim()).filter(Boolean);
//     const uniqueMerged = Array.from(new Set(merged));
//     localStorage.setItem("summary-taglist", JSON.stringify(uniqueMerged));
//     setSummaryField("");
//   };

//   const saveAdvice = (e) => {
//     e.preventDefault();
//     setAdvice([...advice, adviceField.trim()]);
//     adviceTagList?.length > 0
//       ? localStorage.setItem(
//         "advice-taglist",
//         JSON.stringify([...advice, ...adviceTagList, adviceField.trim()])
//       )
//       : localStorage.setItem("advice-taglist", JSON.stringify([...advice, adviceField.trim()]));
//     setAdviceField("");
//   };

//   const saveInstruction = (e) => {
//     e.preventDefault();
//     setInstruction([...instruction, instructionField.trim()]);
//     instructionTagList?.length > 0
//       ? localStorage.setItem(
//         "instruction-taglist",
//         JSON.stringify([
//           ...instruction,
//           ...instructionTagList,
//           instructionField.trim(),
//         ])
//       )
//       : localStorage.setItem(
//         "instruction-taglist",
//         JSON.stringify([...instruction, instructionField.trim()])
//       );
//     setInstructionField("");
//   };

//   const handleNavigatePostCompletion = (next = true) => {
//     const storedDate = sessionStorage.getItem("filterDate") || location?.state?.filter_date;
//     if (next) {
//       navigate(`/patient-profile`, {
//         state: {
//           filter_date: storedDate,
//         },
//       });
//     } else {
//       navigate(`/patient-profile`, {
//         state: {
//           filter_date: storedDate,
//           selectedTab: "Recent",
//           patientId: patient?.id,
//         },
//       });
//     }
//   };

//   const renderSymptomTags = useCallback(() => {
//     const idsInMostUsed = new Set(mostUsedSymptoms.map(item => item.data.id));

//     const getSeverityText = (data) => {
//       if (!data) return "";
//       const parts = [];
//       if (data.facing_since) parts.push(`Suffering since ${data.facing_since} days`);
//       if (data.note) parts.push(`Note : ${data.note}`);
//       if (data.severity) parts.push(`Severity : ${data.severity}`);
//       return `(${parts.join(" | ")})`;
//     };

//     const handleTagClick = (symptom, isSelected, value) => {
//       if (!isSelected) {
//         onSymptomSelect(value, symptom);
//         if (enableSymptomPopup) {
//           setSymptomSeverityModalData({
//             open: true,
//             symptom: symptom.data.id,
//             symptomData: { label: value },
//           });
//         }
//       } else {
//         if (enableSymptomPopup) {
//           setSymptomSeverityModalData({
//             open: true,
//             symptom: symptom.data.id,
//             symptomData: { label: symptom.data.symptomes },
//             severityData: symptomSeverityData[symptom.data.id],
//           });
//         }
//       }
//     };

//     const mostUsedTags = mostUsedSymptoms.map((symptom, index) => {
//       const isSelected = selectedSymptoms.some(item => item.id === symptom.data.id);
//       const severityText = getSeverityText(symptomSeverityData[symptom.data.id]);

//       return (
//         <Tag
//           key={`most-${symptom.data.id}`}
//           className="m-1 th-pointer"
//           style={{ cursor: "pointer", fontSize: "16px" }}
//           color={!isSelected ? getRandomColor(index) : ""}
//           onClick={() => handleTagClick(symptom, isSelected, symptom.value)}
//         >
//           {symptom.value} {severityText}
//         </Tag>
//       );
//     });

//     const selectedOnlyTags = selectedSymptoms
//       .filter(symptom => !idsInMostUsed.has(symptom.id))
//       .map((symptom, index) => {
//         const severityText = getSeverityText(symptomSeverityData[symptom.id]);

//         return (
//           <Tag
//             key={`selected-${symptom.id}`}
//             color=""
//             closable
//             style={{ cursor: "pointer", fontSize: "16px" }}
//             onClick={() => {
//               if (enableSymptomPopup) {
//                 setSymptomSeverityModalData({
//                   open: true,
//                   symptom: symptom.id,
//                   symptomData: { label: symptom.symptomes },
//                   severityData: symptomSeverityData[symptom.id],
//                 });
//               }
//             }}
//             onClose={() => {
//               handleRemoveSymptoms(symptom.id);
//               setPrefilledObservations(
//                 prefilledObservations?.filter(
//                   (e) => e?.data?.symptomes_fk !== symptom.id
//                 )
//               );
//               setPrefilledDiagnosis(
//                 prefilledDiagnosis?.filter(
//                   (e) => e?.data?.symptomes_fk !== symptom.id
//                 )
//               );
//             }}
//           >
//             {symptom.symptomes} {severityText}
//           </Tag>
//         );
//       });

//     return [...mostUsedTags, ...selectedOnlyTags];
//   }, [
//     mostUsedSymptoms,
//     selectedSymptoms,
//     symptomSeverityData,
//     onSymptomSelect,
//     handleRemoveSymptoms,
//     setPrefilledObservations,
//     setPrefilledDiagnosis,
//     setSymptomSeverityModalData,
//   ]);

//   const renderFindingsTags = useCallback(() => {
//     // exclude findingsTagList and observationSuggestions
//     const idsToExclude = new Set(
//       findingsTagList.map(item => item)
//     );

//     const observationSuggestionsSet = new Set(
//       Object.values(observationSuggestions).flatMap((items) =>
//         items.map((item) => item.value)
//       )
//     );

//     const filteredFindings = findings.filter(
//       (finding) =>
//         !idsToExclude.has(finding) &&
//         !observationSuggestionsSet.has(finding)
//     );

//     // Map the filtered findings to Tag components
//     const result = filteredFindings
//       .map((each, index) => (
//         <Tag
//           key={index + each}
//           color={""}
//           className="th-pointer"
//           style={{ cursor: "pointer", fontSize: "16px" }}
//           onClick={(e) => {
//             e.preventDefault(); // prevents click bubbling to `onClose`
//             const valueToRemove = each?.value || each;
//             setFindings(findings.filter(
//               (item) => item !== valueToRemove && item?.value !== valueToRemove
//             ));
//           }}
//         >
//           {each}
//         </Tag>
//       ));
//     return result;
//   }, [findings, findingsTagList, observationSuggestions]);

//   const renderFindingsSuggestionTags = useCallback(() => {
//     const result = [];

//     Object.keys(observationSuggestions)?.forEach((key, index) => {
//       const filteredSuggestions = observationSuggestions[key]?.filter(
//         (each) =>
//           !findingsTagList?.some(
//             (tag) => tag === each?.value || tag?.value === each?.value
//           )
//       );

//       if (filteredSuggestions.length > 0) {
//         result.push(
//           <div key={key} className="mb-3">
//             {filteredSuggestions.map((each) => (
//               <Tag
//                 key={each?.value}
//                 style={{ cursor: "pointer", fontSize: "16px" }}
//                 color={
//                   !findings?.some((item) => item === each?.value)
//                     ? "blue"
//                     : ""
//                 }
//                 className="mt-1 th-pointer"
//                 onClick={() => {
//                   const valueToToggle = each?.value;
//                   if (
//                     findings?.some((item) => item === valueToToggle)
//                   ) {
//                     // remove
//                     setFindings(
//                       findings.filter((item) => item !== valueToToggle)
//                     );
//                   } else {
//                     // add
//                     setFindings([...findings, valueToToggle]);
//                   }
//                 }}
//               >
//                 {each?.value}
//               </Tag>
//             ))}
//           </div>
//         );
//       }
//     });

//     return result;
//   }, [findings, observationSuggestions, findingsTagList]);

//   const renderDiagnosisTags = useCallback(() => {
//     // Create a Set of IDs from the second array
//     const idsToExclude = new Set(
//       diagnosisTagList.map(item => item)
//     );
//     const diagnosisSuggestionsSet = new Set(
//       Object.values(diagnosisSuggestions).flatMap((items) =>
//         items.map((item) => item.value)
//       )
//     );

//     // Filter out diagnosisTagList and diagnosisSuggestions
//     const filteredDiagnosis = selectedDiagnosis?.filter(
//       (each) =>
//         !idsToExclude.has(each?.symptomes) &&
//         !diagnosisSuggestionsSet.has(each?.symptomes)
//     );

//     const result = filteredDiagnosis?.map((each, index) => (
//       <Tag
//         key={index + each}
//         className="th-pointer"
//         style={{ cursor: "pointer", fontSize: "16px" }}
//         color={""}
//         onClick={(e) => {
//           e.preventDefault(); // prevents click bubbling to `onClose`
//           if (selectedDiagnosis?.some(
//             (item) => item?.symptomes === each?.symptomes || item?.value === each?.value
//           )) {
//             setSelectedDiagnosis(
//               selectedDiagnosis.filter(
//                 (item) =>
//                   item?.symptomes !== each?.symptomes &&
//                   item?.value !== each?.value
//               )
//             );
//           } else {
//             handleRemoveDiagnosis(each?.id)
//           }
//         }}
//       >
//         {each?.symptomes}
//       </Tag>
//     ));

//     return result;
//   }, [selectedDiagnosis]);

//   const renderDiagnosisSuggestionTags = useCallback(() => {
//     const result = [];
//     Object.keys(diagnosisSuggestions)?.forEach((key, index) => {
//       const filteredSuggestions = diagnosisSuggestions[key]?.filter(
//         (each) =>
//           !diagnosisTagList?.some(
//             (tag) => tag === each?.value || tag?.value === each?.value
//           )
//       );
//       if (filteredSuggestions.length > 0) {
//         result.push(
//           <div key={key} className="mb-3">
//             {filteredSuggestions.map((each) => (
//               <Tag
//                 key={each?.value}
//                 style={{ cursor: "pointer", fontSize: "16px" }}
//                 color={
//                   !selectedDiagnosis?.some(
//                     (item) =>
//                       item?.symptomes === each?.value ||
//                       item?.value === each?.value
//                   )
//                     ? "blue"
//                     : ""
//                 }
//                 className="mt-1 th-pointer"
//                 onClick={() => {
//                   const valueToToggle = each?.value;
//                   if (
//                     selectedDiagnosis?.some(
//                       (item) =>
//                         item?.symptomes === valueToToggle ||
//                         item?.value === valueToToggle
//                     )
//                   ) {
//                     // remove
//                     setSelectedDiagnosis(
//                       selectedDiagnosis.filter(
//                         (item) =>
//                           item?.symptomes !== valueToToggle &&
//                           item?.value !== valueToToggle
//                       )
//                     );
//                   } else {
//                     // add
//                     setSelectedDiagnosis([
//                       ...selectedDiagnosis,
//                       {
//                         symptomes: valueToToggle,
//                         id: each?.id,
//                         value: each?.value,
//                       },
//                     ]);
//                   }
//                 }}
//               >
//                 {each?.value}
//               </Tag>
//             ))}
//           </div>
//         );
//       }
//     });
//     return result;
//   }, [selectedDiagnosis, diagnosisSuggestions, diagnosisTagList]);

//   const renderLabTestTags = useCallback(() => {
//     // Filter out labTest that are already selected in mostUsedLabTests
//     const idsToExclude = new Set(
//       mostUsedLabTests.map(item => item.data.id)
//     );
//     const filteredLabTests = labTest?.filter(
//       (each) => !idsToExclude.has(each?.id)
//     );

//     return filteredLabTests?.map((each, index) => (
//       <Tag
//         key={index + each?.id}
//         style={{ cursor: "pointer", fontSize: "16px" }}
//         className="m-1 "
//         color={""}
//         value={each?.name}
//         onClick={() => {
//           if (labTest?.some(item => item.id === each?.id)) {
//             handleRemoveLabTest(each?.id);
//           } else {
//             setLabTest([...labTest, each]);
//           }
//         }}
//       >
//         {each?.name}
//       </Tag>
//     ));
//   }, [labTest, mostUsedLabTests]);

//   const isAllStepValid = () => {
//     // Use our section-based validation for all sections
//     return (
//       validateSection('clinic-notes') &&
//       validateSection('medicines') &&
//       validateSection('follow-up')
//     );
//   };

//   // Function to handle reordering
//   const handleOnDragEnd = (result) => {
//     if (!result.destination) return;
//     const items = Array.from(prescription);
//     const [movedItem] = items.splice(result.source.index, 1);
//     items.splice(result.destination.index, 0, movedItem);
//     setPrescription(items);
//   };

//   // Function to highlight matched text
//   function highlightMatch(text, query) {
//     const regex = new RegExp(`(${query})`, "gi");
//     const parts = text.split(regex);
//     return (
//       <span>
//         {parts.map((part, i) =>
//           part.toLowerCase() === query.toLowerCase() ? (
//             <span key={i} style={{ fontWeight: '800' }}>{part}</span>
//           ) : (
//             part
//           )
//         )}
//       </span>
//     );
//   }

//   // Transform options to include highlighted label
//   const medicineOptions = options.map((opt) => ({
//     value: opt.value,
//     label: highlightMatch(opt.value, value),
//     data: opt.data,
//   }));

//   // handle Submit and Preview Modal
//   const handleSubmit = () => {
//     if (!isPrescriptionValid()) {
//       message.error("Cannot Preview prescription. Please check all fields.");
//     } else {
//       setPreviewModal(true)
//     }
//   }

//   // // check the prescription is valid
// const isPrescriptionValid = () => {
//   let res = true;

//   // Check if there are incomplete investigations but don't block preview
//   const incompleteInvestigations = investigations.filter(inv => isInvestigationIncomplete(inv));
//   if (incompleteInvestigations.length > 0) {
//     console.log(`⚠️ Preview: Found ${incompleteInvestigations.length} incomplete investigation rows - these will be ignored`);
//     // Show info message but continue with preview
//     message.info(
//       `Some investigations are incomplete`,
//       4
//     );
//   }

//   // Check if medicines are empty
//   if (prescription.length === 0) {
//     message.error(<><i className="fas fa-pills"></i>{" "}You have not added any medicine to the prescription.</>, 10);
//     res = false;
//   }
//   else {
//     // Check if all medicines have their required fields filled
//     const incompleteMedicines = prescription.filter(med => {
//       // Check if any required field is missing or empty
//       return !med.drug_name || !med.frequency || !med.Intake || 
//              !med.durationNumber || !med.duration;
//     });

//     if (incompleteMedicines.length > 0) {
//       message.error(
//         <><i className="fas fa-pills"></i>{" "}
//         Some medicines are missing required information (name, frequency, intake, or duration).
//         </>, 
//         10
//       );
//       res = false;
//     } else {
//       res = true;
//     }
//   }
//   return res;
// };

//   // Function to check if all EMR settings are disabled
//   const areAllEmrSettingsDisabled = useCallback(() => {
//     if (emrSettingsLoading || !emrSettings || Object.keys(emrSettings).length === 0) {
//       return false; // Don't disable during loading or if no settings
//     }

//     // Check if every section has show: false
//     return Object.keys(emrSettings).every(key => 
//       emrSettings[key]?.show === false
//     );
//   }, [emrSettings, emrSettingsLoading]);

//   // Handle exit without saving
//   const handleExitWithoutSaving = useCallback(() => {
//     navigate('/patient-profile', {
//       state: {
//         selectedTab: 'Queue',
//         patientId: patient?.id || JSON.parse(sessionStorage.getItem('patientData'))?.id,
//       }
//     });
//   }, [navigate, patient]);

//   return (
//     <div className="">
//       {previewModal ? (
//         <PrescriptionViewStep
//           appointment_number={patient?.appointment_number}
//           patient={patient}
//           doctor={dataValue?.dataState?.selectedDoctorDetails}
//           vitalSigns={vitalSign}
//           diagnosis={selectedDiagnosis?.map((e) => e?.symptomes)}
//           summary={summaries}
//           prescription={prescription}
//           clinicDetails={dataValue?.dataState?.selectedBranchDetails}
//           instruction={instruction}
//           tests={labTest?.map((each) => each?.name)}
//           investigations={(() => {
//             // First ensure we have an array
//             const invArray = Array.isArray(investigations) ? investigations : [];

//             // Filter to only include COMPLETE investigations (all 4 fields filled)
//             const completeInvestigations = invArray.filter(inv => {
//               return inv &&
//                 typeof inv === 'object' &&
//                 inv.parameter && inv.parameter.trim() !== '' &&
//                 inv.result && inv.result.trim() !== '' &&
//                 inv.unit && inv.unit.trim() !== '' &&
//                 inv.ref_range && inv.ref_range.trim() !== '';
//             });

//             return completeInvestigations;
//           })()}
//           observation={findings} // Updated from observations
//           medicinalNote={medicinalNote.show ? medicinalNote.note : null}
//           symptoms={selectedSymptoms?.map((each) => {
//             const severityData = symptomSeverityData[each?.id];
//             return `${each?.symptomes || ""} ${severityData
//               ? `(${severityData?.facing_since
//                 ? `Suffering since ${severityData.facing_since} days`
//                 : ""
//               }${severityData?.note ? `, ${severityData.note}` : ""}${severityData?.severity ? `, ${severityData.severity}` : ""
//               })`
//               : ""
//               }`;
//           })}
//           revisit={
//             selectedFollowUp ?
//               `${selectedFollowUp != -1 ?
//                 `After ${(followupOptions || []).find(o => String(o.value)===String(selectedFollowUp))?.label || `${days} days`}`
//                 : `On ${selectedDate?.format("DD MMM YYYY")}`
//               }` :
//               "No Follow Up"
//           }
//           settings={settings}
//           followupNote={followupNote}
//           date={format("D MMMM, YYYY")}
//           editAgain={() => {
//             setPreviewModal(false);
//           }}
//           onSubmit={onSubmit}
//           handlePrintAndSave={handlePrintAndSave}
//           saveAsTemplate={saveAsTemplate}
//           nameModal={nameModal}
//           setNameModal={setNameModal}
//           templateLoading={templateLoading}
//           templateAdded={templateAdded}
//           submitLoading={submitLoading}
//           referredDoctor={referredDoctor}
//           setReferredDoctor={setReferredDoctor}
//         />
//       ) : (
//         <div className="position-relative">
//           {/* .......Patient Info....... */}
//           <div className="th-br-8 py-2 px-3 details_card  mb-2 th-bg-grey-1 position-relative">
//             <div
//               className="position-absolute details_card__edit"
//               style={{ zIndex: 2 }}
//             >
//               <Button
//                 shape="circle"
//                 type="primary"
//                 size="large"
//                 icon={<EditOutlined />}
//                 onClick={editVitals}
//               />
//             </div>
//             <div className="d-flex">
//               <div className="">
//                 <div style={{ width: "max-content" }}>
//                   <Space>
//                     {patient?.avatar ? (
//                       <Avatar size={40} src={patient?.avatar} />
//                     ) : (
//                       <Avatar size={40} icon={<UserOutlined />} />
//                     )}
//                     <div>
//                       <h5 className="mt-1 text-capitalize">
//                         {[
//                           patient?.prefix
//                             ? mapPatientPrefix[patient?.prefix]
//                             : "",
//                           patient?.first_name ?? "",
//                           patient?.last_name ?? "",
//                         ]?.join(" ")}
//                       </h5>
//                     </div>
//                   </Space>
//                 </div>
//                 <MyDesktop>
//                   <Space>
//                     {patient?.gender && (
//                       <Tag
//                         color="green"
//                         className="mt-1 py-1"
//                         style={{ textTransform: "capitalize" }}
//                       >
//                         {patient?.gender}
//                       </Tag>
//                     )}
//                     {patient?.age && (
//                       <Tag color="blue" className="mt-1 py-1">
//                         {patient?.date_of_birth
//                           ? calculateAge(patient?.date_of_birth)
//                           : patient?.age}
//                         {" Yrs"}
//                       </Tag>
//                     )}
//                     {patient?.contact && (
//                       <Tooltip title={"Click to call"}>
//                         <a href={`tel:${patient?.contact}`}>
//                           <Tag color="red" className="mt-1 py-1">
//                             <PhoneOutlined /> {patient?.contact}
//                           </Tag>
//                         </a>
//                       </Tooltip>
//                     )}
//                     {patient?.email && (
//                       <Tooltip title={"Email Patient"}>
//                         <a href={`mailto:${patient?.email}`}>
//                           <Tag color="cyan" className="mt-1 py-1">
//                             <MailOutlined /> {patient?.email}
//                           </Tag>
//                         </a>
//                       </Tooltip>
//                     )}
//                     <br />
//                     {vitalSign?.weight && (
//                       <Tag
//                         color="white"
//                         style={{ color: "#747474" }}
//                         className="mt-1 py-1"
//                       >
//                         <span>
//                           <i className="th-grey fas fa-weight mx-2"></i>
//                           {vitalSign?.weight} Kg
//                         </span>
//                       </Tag>
//                     )}
//                     {vitalSign?.blood_group && (
//                       <Tag
//                         color="white"
//                         style={{ color: "#747474" }}
//                         className="mt-1 py-1"
//                       >
//                         <span>
//                           <i className="th-grey far fa-heart mx-2"></i>
//                           {vitalSign?.blood_group}
//                         </span>
//                       </Tag>
//                     )}
//                     {vitalSign?.temperature && (
//                       <Tag
//                         color="white"
//                         style={{ color: "#747474" }}
//                         className="mt-1 py-1"
//                       >
//                         <span>
//                           <i className="th-grey fas fa-temperature-high mx-2"></i>
//                           {vitalSign?.temperature}° F
//                         </span>
//                       </Tag>
//                     )}
//                     {vitalSign?.menstrual && (
//                       <Tag
//                         color="white"
//                         style={{ color: "#747474" }}
//                         className="mt-1 py-1"
//                       >
//                         <span>
//                           <img
//                             src="https://cdn-icons-png.flaticon.com/128/4080/4080345.png"
//                             height={20}
//                             className="mx-2"
//                             alt="periods"
//                           />
//                           {vitalSign?.menstrual}M/c
//                         </span>
//                       </Tag>
//                     )}
//                     {vitalSign?.low_bp && vitalSign?.high_bp && (
//                       <Tag
//                         color="white"
//                         style={{ color: "#747474" }}
//                         className="mt-1 py-1"
//                       >
//                         <span>
//                           <i className="th-grey fas fa-heartbeat mx-2"></i>
//                           {vitalSign?.high_bp}/{vitalSign?.low_bp} mmHg
//                         </span>
//                       </Tag>
//                     )}
//                     {vitalSign?.glucose_level && (
//                       <Tag
//                         color="white"
//                         style={{ color: "#747474" }}
//                         className="mt-1 py-1"
//                       >
//                         <span>
//                           <img
//                             src="https://cdn-icons-png.flaticon.com/128/3209/3209174.png"
//                             height={20}
//                             className="mx-2"
//                             alt="periods"
//                           />
//                           {vitalSign?.glucose_level} mg/DL
//                         </span>
//                       </Tag>
//                     )}
//                     {vitalSign?.pulse && (
//                       <Tag
//                         color="white"
//                         style={{ color: "#747474" }}
//                         className="mt-1 py-1"
//                       >
//                         <span>
//                           <img
//                             src="https://cdn-icons-png.flaticon.com/128/8226/8226674.png"
//                             height={20}
//                             className="mx-2"
//                             alt="periods"
//                           />
//                           {vitalSign?.pulse}/min
//                         </span>
//                       </Tag>
//                     )}

//                     {vitalSign?.medical_history && (
//                       <Tooltip title="Medical History">
//                         <Tag
//                           color="white"
//                           style={{ color: "#747474" }}
//                           className="mt-1 py-1"
//                         >
//                           {vitalSign?.medical_history}
//                         </Tag>
//                       </Tooltip>
//                     )}
//                     {vitalSign?.allergy && (
//                       <Tooltip title="Allergy">
//                         <Tag
//                           color="white"
//                           style={{ color: "#747474" }}
//                           className="mt-1 py-1"
//                         >
//                           {vitalSign?.allergy}
//                         </Tag>
//                       </Tooltip>
//                     )}
//                   </Space>
//                 </MyDesktop>
//               </div>
//             </div>
//           </div>
//           {/*---- QUICK ACTIONS ----*/}
//           <div className="quick-actions-container d-flex justify-content-between align-items-center flex-wrap mb-2">
//             <Space wrap>
//               {!templateSelected && (
//                 <Tag
//                   className="th-14 py-1 th-br-5 th-pointer"
//                   color="volcano"
//                   icon={<FilePdfOutlined />}
//                   onClick={() => {
//                     setTemplateDrawer(true);
//                   }}
//                 >
//                   Use Template
//                 </Tag>
//               )}
//               <Tag
//                 className="th-14 py-1 th-br-5 th-pointer"
//                 // color="green"
//                 onClick={() => setPaymentModal(true)}
//                 icon={<DollarCircleOutlined />}
//               >
//                 View Payment
//               </Tag>
//               <Tag
//                 className="th-14 py-1 th-br-5 th-pointer"
//                 color="purple"
//                 icon={<i className="fas fa-skull-crossbones pr-2"></i>}
//                 onClick={() => {
//                   setShowAnatomyDrawer(true);
//                 }}
//               >
//                 Anatomy
//               </Tag>
//               <Tag
//                 onClick={() => {
//                   setHistoryModal(true);
//                   fetchPrescriptionHistory({
//                     patient: patient?.id,
//                     doctor: dataValue?.dataState?.selectedDoctor,
//                   });
//                 }}
//                 color="cyan"
//                 className="th-14 py-1 th-br-5 th-pointer"
//                 icon={<HistoryOutlined />}
//               >
//                 History
//               </Tag>
//             </Space>
//             <Space>
//               <Button
//                 className="mt-2"
//                 icon={<SettingOutlined />}
//                 onClick={() => {
//                   navigate('/config/emr')
//                 }}
//               >
//                 EMR Settings
//               </Button>
//               <Button
//                 className="mt-2"
//                 onClick={handleSaveDraftClick}
//                 loading={savingDraft}
//               >
//                 Save Draft
//               </Button>
//               <Popconfirm
//                 title="Save changes as draft before exiting?"
//                 okText="Yes, Save Draft"
//                 cancelText="No, Exit Without Saving"
//                 onConfirm={async () => {
//                   await saveDraft();
//                   handleExitWithoutSaving();
//                 }}
//                 onCancel={handleExitWithoutSaving}
//               >
//                 <Button className="mt-2" icon={<LogoutOutlined />} danger>
//                   Exit
//                 </Button>
//               </Popconfirm>
//             </Space>
//           </div>

//           {/* Main content with sidebar navigation and scrollable sections */}
//           <div className="d-flex" style={{ height: "calc(100vh - 244px)" }}>
//             {/* Sidebar navigation */}
//             <div className="pr-2 sidebar-nav-container">
//               <div className="sidebar-nav">
//                 <div
//                   className={`sidebar-nav-item ${activeSection === 'clinic-notes' || ['complaints', 'summary', 'diagnosis', 'findings'].includes(activeSection) ? 'active' : ''}`}
//                   onClick={() => scrollToSection('clinic-notes')}
//                 >
//                   <p><i className="fas fa-notes-medical sidebar-nav-icon"></i></p>
//                   <p>Clinic Notes</p>
//                 </div>

//                 {/* Clinic Notes Subsections */}
//                 <div className={`sidebar-nav-child-container ${activeSection === 'clinic-notes' || ['complaints', 'summary', 'diagnosis', 'findings'].includes(activeSection) ? 'expanded' : ''}`}>
//                   {getEmrSetting('symptoms', 'show') &&
//                     <div
//                       className={`sidebar-nav-child-item ${activeSection === 'complaints' ? 'active' : ''}`}
//                       onClick={() => scrollToSection('clinic-notes', 'complaints')}
//                     >
//                       <p><i className="fas fa-file-medical sidebar-nav-child-icon"></i></p>
//                       <p>Complaint / Symptoms</p>
//                     </div>
//                   }
//                   {getEmrSetting('observations', 'show') && (
//                     <div
//                       className={`sidebar-nav-child-item ${activeSection === 'findings' ? 'active' : ''}`}
//                       onClick={() => scrollToSection('clinic-notes', 'findings')}
//                     >
//                       <i className="fas fa-binoculars sidebar-nav-child-icon"></i>
//                       Findings
//                     </div>
//                   )}
//                   {getEmrSetting('diagnosis', 'show') && (
//                     <div
//                       className={`sidebar-nav-child-item ${activeSection === 'diagnosis' ? 'active' : ''}`}
//                       onClick={() => scrollToSection('clinic-notes', 'diagnosis')}
//                     >
//                       <i className="fas fa-stethoscope sidebar-nav-child-icon"></i>
//                       Diagnosis
//                     </div>
//                   )}

//                   {getEmrSetting('summary', 'show') && (
//                     <div
//                       className={`sidebar-nav-child-item ${activeSection === 'summary' ? 'active' : ''}`}
//                       onClick={() => scrollToSection('clinic-notes', 'summary')}
//                     >
//                       <i className="fas fa-notes-medical sidebar-nav-child-icon"></i>
//                       Summary
//                     </div>
//                   )}
//                 </div>

//                 {getEmrSetting('medicines', 'show') && (
//                   <div
//                     className={`sidebar-nav-item ${activeSection === 'medicines' || ['medicine-list', 'medicine-notes'].includes(activeSection) ? 'active' : ''}`}
//                     onClick={() => scrollToSection('medicines')}
//                   >
//                     <i className="fas fa-pills sidebar-nav-icon"></i>
//                     Medicines
//                     {prescription.some(med => isMedicineIncomplete(med)) && (
//                       <i
//                         className="fas fa-exclamation-triangle"
//                         style={{
//                           color: '#f39c12',
//                           fontSize: '12px',
//                           marginLeft: '8px',
//                           animation: 'pulse 2s infinite'
//                         }}
//                         title="Some medicines are incomplete"
//                       ></i>
//                     )}
//                   </div>
//                 )}

//                 {/* Medicines Subsections */}
//                 {getEmrSetting('medicines', 'show') && (
//                   <div className={`sidebar-nav-child-container ${activeSection === 'medicines' || ['medicine-list', 'medicine-notes'].includes(activeSection) ? 'expanded' : ''}`}>
//                     <div
//                       className={`sidebar-nav-child-item ${activeSection === 'medicine-list' ? 'active' : ''}`}
//                       onClick={() => scrollToSection('medicines', 'medicine-list')}
//                     >
//                       <i className="fas fa-list-ul sidebar-nav-child-icon"></i>
//                       Medicine List
//                     </div>
//                   </div>
//                 )}

//                 {getEmrSetting('diagnostics', 'show') && (
//                   <div
//                     className={`sidebar-nav-item ${activeSection === 'investigations' ? 'active' : ''}`}
//                     onClick={() => scrollToSection('investigations')}
//                   >
//                     <i className="fas fa-flask sidebar-nav-icon"></i>
//                     Investigation
//                     {investigations.some(inv => isInvestigationIncomplete(inv)) && (
//                       <i
//                         className="fas fa-exclamation-triangle"
//                         style={{
//                           color: '#f39c12',
//                           fontSize: '12px',
//                           marginLeft: '8px',
//                           animation: 'pulse 2s infinite'
//                         }}
//                         title="Some investigations are incomplete"
//                       ></i>
//                     )}
//                   </div>
//                 )}

//                 {getEmrSetting('next_follow_up', 'show') && (
//                   <div
//                     className={`sidebar-nav-item ${activeSection === 'follow-up' || ['followup-date', 'advice', 'instructions'].includes(activeSection) ? 'active' : ''}`}
//                     onClick={() => scrollToSection('follow-up')}
//                   >
//                     <i className="fas fa-calendar-check sidebar-nav-icon"></i>
//                     Follow Up
//                   </div>
//                 )}

//                 {/* Follow Up Subsections */}
//                 {getEmrSetting('next_follow_up', 'show') && (
//                   <div className={`sidebar-nav-child-container ${activeSection === 'follow-up' || ['followup-date', 'advice', 'instructions'].includes(activeSection) ? 'expanded' : ''}`}>
//                     <div
//                       className={`sidebar-nav-child-item ${activeSection === 'followup-date' ? 'active' : ''}`}
//                       onClick={() => scrollToSection('follow-up', 'followup-date')}
//                     >
//                       <i className="fas fa-calendar-day sidebar-nav-child-icon"></i>
//                       Next Visit Date
//                     </div>
//                     {getEmrSetting('advice', 'show') && (
//                       <div
//                         className={`sidebar-nav-child-item ${activeSection === 'advice' ? 'active' : ''}`}
//                         onClick={() => scrollToSection('follow-up', 'advice')}
//                       >
//                         <i className="fas fa-comment-medical sidebar-nav-child-icon"></i>
//                         Advice
//                       </div>
//                     )}
//                     {getEmrSetting('instructions', 'show') && (
//                       <div
//                         className={`sidebar-nav-child-item ${activeSection === 'instructions' ? 'active' : ''}`}
//                         onClick={() => scrollToSection('follow-up', 'instructions')}
//                       >
//                         <i className="fas fa-clipboard-list sidebar-nav-child-icon"></i>
//                         Instructions
//                       </div>
//                     )}
//                   </div>
//                 )}

//                 {getEmrSetting('diagnostics', 'show') && (
//                   <div
//                     className={`sidebar-nav-item ${activeSection === 'diagnostic' || ['diagnostic-tests'].includes(activeSection) ? 'active' : ''}`}
//                     onClick={() => scrollToSection('diagnostic')}
//                   >
//                     <i className="fas fa-vial sidebar-nav-icon"></i>
//                     Diagnostic
//                   </div>
//                 )}

//                 {/* Diagnostic Subsections */}
//                 {getEmrSetting('diagnostics', 'show') && (
//                   <div className={`sidebar-nav-child-container ${activeSection === 'diagnostic' || ['diagnostic-tests'].includes(activeSection) ? 'expanded' : ''}`}>
//                     <div
//                       className={`sidebar-nav-child-item ${activeSection === 'diagnostic-tests' ? 'active' : ''}`}
//                       onClick={() => scrollToSection('diagnostic', 'diagnostic-tests')}
//                     >
//                       <i className="fas fa-microscope sidebar-nav-child-icon"></i>
//                       Medical Tests
//                     </div>
//                   </div>
//                 )}
                
//                 {/* New Observations Section */}
//                 <div
//                   className={`sidebar-nav-item ${activeSection === 'observations' ? 'active' : ''}`}
//                   onClick={() => scrollToSection('observations')}
//                 >
//                   <i className="fas fa-eye sidebar-nav-icon"></i>
//                   Observations
//                 </div>
                
//                 <div className="mt-4">
//                   <Button
//                     onClick={handleSubmit}
//                     type="primary"
//                     icon={<SendOutlined />}
//                     block
//                     disabled={areAllEmrSettingsDisabled()}
//                   >
//                     Preview & Submit
//                   </Button>
//                 </div>
//               </div>
//             </div>

//             {/* Scrollable content */}
//             <div className="scrollable-content-container">
//               <div
//                 ref={scrollContainerRef}
//                 className="scroll-spy-container"
//               >
//                 {/* Clinic Notes Section */}
//                 <div id="clinic-notes" ref={clinicNotesRef} className="section-container">
//                   <h4 className="section-title">Clinic Notes</h4>

//                   {/* Complaint / Symptoms */}
//                   {getEmrSetting('symptoms', 'show') && (
//                     <div
//                       ref={complaintsRef}
//                       id="complaints"
//                       className="mb-4 border th-br-10  px-2 pb-2 w-100 shadow-sm"
//                     >
//                       <div
//                         className="d-flex mb-1 justify-content-between align-items-center"
//                         onClick={() => toggleSubSection('complaints')}
//                         style={{ cursor: 'pointer' }}
//                       >
//                         <SectionHeader
//                           title={"Complaint / Symptoms"}
//                           icon={<i className="fas fa-cog"></i>}
//                           iconBgColor={"#7698D6"}
//                           iconColor={"#fff"}
//                         />
//                         <div className="ms-auto d-flex align-items-center">
//                           <DownOutlined
//                             className={`rotate-icon ${activeSubSection === "complaints" ? "open" : ""}`}
//                             style={{
//                               fontSize: "16px",
//                               marginRight: "8px",
//                             }}
//                           />
//                           <span
//                             className="d-flex align-items-center gap-2"
//                             onClick={(e) => e.stopPropagation()}
//                           >
//                             <span className="th-12 text-muted">Severity popup</span>
//                             <Switch
//                               size="small"
//                               checked={enableSymptomPopup}
//                               onChange={(val) => setEnableSymptomPopup(val)}
//                             />
//                           </span>
//                         </div>
//                       </div>
//                       {activeSubSection !== 'complaints' ?
//                         <>
//                           {/* Closed View: show only selected symptom chips */}
//                           <div className="d-flex gap-3 flex-wrap">
//                             {selectedSymptoms.map((each, index) => {
//                               const severityData = symptomSeverityData[each?.id] || {};
//                               const label = each?.symptomes || each?.label || each?.name || '';
//                               return (
//                                 <Tag
//                                   key={`${each?.id || label}-${index}`}
//                                   color={""}
//                                   className="th-pointer my-1"
//                                   closable
//                                   style={{ cursor: "pointer", fontSize: "16px" }}
//                                   onClick={() => {
//                                     if (enableSymptomPopup) {
//                                       setSymptomSeverityModalData({
//                                         open: true,
//                                         symptom: each?.id,
//                                         symptomData: { label },
//                                         severityData: {
//                                           note: severityData?.note,
//                                           facing_since: severityData?.facing_since,
//                                           severity: severityData?.severity,
//                                         },
//                                       });
//                                     }
//                                   }}
//                                   onClose={() => {
//                                     handleRemoveSymptoms(each?.id);
//                                     setPrefilledObservations(
//                                       prefilledObservations?.filter(
//                                         (e) => e?.data?.symptomes_fk !== each?.id
//                                       )
//                                     );
//                                     setPrefilledDiagnosis(
//                                       prefilledDiagnosis?.filter(
//                                         (e) => e?.data?.symptomes_fk !== each?.id
//                                       )
//                                     );
//                                   }}
//                                 >
//                                   {label}{" "}
//                                   {(
//                                     severityData?.facing_since ||
//                                     severityData?.note ||
//                                     severityData?.severity
//                                   ) && (
//                                     `(${severityData?.facing_since ? `Suffering since ${severityData.facing_since} days` : ''}${severityData?.note ? `${severityData?.facing_since ? ' | ' : ''}Note : ${severityData.note}` : ''}${severityData?.severity ? `${(severityData?.facing_since || severityData?.note) ? ' | ' : ''}Severity : ${severityData.severity}` : ''} )`
//                                   )}
//                                 </Tag>
//                               );
//                             })}
//                           </div>
//                         </>
//                         :
//                         <>
//                           {/* Open View */}
//                           <div>
//                             <AutoComplete
//                                 className="w-100 my-2"
//                                 value={symptomFieldValue}
//                                 options={symptomOptions}
//                                 style={{ width: 200 }}
//                                 onSelect={onSymptomSelect}
//                                 placeholder={
//                                   <div>
//                                     <SearchOutlined /> Search Symptoms...
//                                   </div>
//                                 }
//                                 onChange={(newValue) => {
//                                   if (validateSymptomInput(newValue) || newValue === "") {
//                                     setSymptomFieldValue(newValue);
//                                   } else {
//                                     message.error("Invalid characters. Only letters, numbers, spaces, and basic punctuation are allowed.");
//                                   }
//                                 }}
//                                 size="large"
//                                 onKeyPress={(e) => {
//                                   if (
//                                     e.key === "Enter" &&
//                                     !symptomLoading &&
//                                     symptomFieldValue &&
//                                     symptomFieldValue?.length > 3 &&
//                                     validateSymptomInput(symptomFieldValue)
//                                   ) {
//                                     handleAddSymptom("Symptom", symptomFieldValue);
//                                   } else if (e.key === "Enter" && !validateSymptomInput(symptomFieldValue)) {
//                                     message.error("Invalid characters in symptom description");
//                                   }
//                                 }}
//                               suffixIcon={
//                                 symptomLoading ? (
//                                   <Spin />
//                                 ) : symptomFieldValue &&
//                                   symptomFieldValue?.length > 3 ? (
//                                   <div
//                                     onClick={() => {
//                                       handleAddSymptom(
//                                         "Symptom",
//                                         symptomFieldValue
//                                       );
//                                     }}
//                                     style={{ pointerEvents: "auto" }}
//                                     className="th-12 th-bg-primary text-white px-3 py-2 th-br-4 th-pointer"
//                                   >
//                                     <EnterOutlined />
//                                   </div>
//                                 ) : (
//                                   ""
//                                 )
//                               }
//                             />
//                           </div>
//                           <div className="d-flex gap-3 flex-wrap">
//                             {renderSymptomTags()}
//                           </div>
//                         </>
//                       }
//                     </div>
//                   )}

//                   {/* Findings (formerly Observation) */}
//                   {getEmrSetting('observations', 'show') && (
//                     <div ref={findingsRef} id="findings" className="mb-4 border th-br-10  px-2 pb-2 w-100 shadow-sm">
//                       <div
//                         className="d-flex mb-1 justify-content-between align-items-center "
//                         style={{ cursor: 'pointer' }}
//                         onClick={() => toggleSubSection('findings')}
//                       >
//                         <SectionHeader
//                           title={"Findings"}  
//                           icon={<i className="fas fa-binoculars"></i>}
//                           iconBgColor={"#F0B400"}
//                           iconColor={"#fff"}
//                         />
//                         <DownOutlined
//                           className={`rotate-icon ${activeSubSection === "findings" ? "open" : ""}`}
//                           style={{
//                             fontSize: "16px",
//                             marginRight: "8px",
//                           }}
//                         />
//                       </div>
//                       {activeSubSection !== 'findings' ?
//                         <>
//                           {/* Closed View */}
//                           <div className="d-flex gap-3 flex-wrap">
//                             {findings?.map((each, index) => (
//                               <Tag
//                                 key={index + each}
//                                 className="th-pointer my-1"
//                                 style={{ cursor: "pointer", fontSize: "16px" }}
//                                 closable={findings?.some(
//                                   (item) => item == each || item?.value === each
//                                 )}
//                                 onClose={(e) => {
//                                   e.preventDefault(); // prevents click bubbling to `onClick`
//                                   const valueToRemove = each?.value || each;
//                                   setFindings(findings.filter(
//                                     (item) => item !== valueToRemove && item?.value !== valueToRemove
//                                   ));
//                                 }}
//                                 color={
//                                   !findings?.some(
//                                     (item) =>
//                                       item == each?.value || item === each
//                                   )
//                                     ? getRandomColor(index)
//                                     : ""
//                                 }
//                                 onClick={() => {
//                                   if (
//                                     !findings?.some(
//                                       (item) =>
//                                         item == each?.value ||
//                                         item === each
//                                     )
//                                   )
//                                     setFindings([...findings, each]);
//                                 }}
//                               >
//                                 {each}
//                               </Tag>
//                             ))}
//                           </div>
//                         </>
//                         :
//                         <>
//                           {/* Open View */}
//                           <div>
//                             <Input
//                               size="large"
//                               onChange={(e) => {
//                                 setFindingsField(e.target.value);
//                               }}
//                               onKeyPress={(e) => {
//                                 if (
//                                   e.key === "Enter" &&
//                                   findingsField?.length > 0
//                                 ) {
//                                   saveFindings(e);
//                                 }
//                               }}
//                               value={findingsField}
//                               placeholder="Write Finding here..."
//                               suffix={
//                                 <Button
//                                   type="primary"
//                                   icon={<EnterOutlined />}
//                                   className="th-12"
//                                   size="small"
//                                   onClick={saveFindings}
//                                   hidden={findingsField?.length == 0}
//                                   style={{ pointerEvents: "auto" }}
//                                 >
//                                   Save
//                                 </Button>
//                               }
//                             />
//                             <div className="th-12">
//                               Press enter to save!
//                             </div>
//                             <div className="d-flex gap-3 flex-wrap">
//                               {renderFindingsTags()}
//                               {findingsTagList?.map((each, index) => (
//                                 <Tag
//                                   key={index + each}
//                                   className="mt-1 th-pointer"
//                                   style={{ cursor: "pointer", fontSize: "16px" }}
//                                   color={
//                                     !findings?.some(
//                                       (item) =>
//                                         item == each?.value || item === each
//                                     )
//                                       ? "blue"
//                                       : ""
//                                   }
//                                   onClick={() => {
//                                     if (
//                                       !findings?.some(
//                                         (item) =>
//                                           item == each?.value ||
//                                           item === each
//                                       )
//                                     ) {
//                                       setFindings([
//                                         ...findings,
//                                         each,
//                                       ]);
//                                     } else {
//                                       const valueToRemove = each?.value || each;
//                                       setFindings(findings.filter(
//                                         (item) => item !== valueToRemove && item?.value !== valueToRemove
//                                       ));
//                                     }
//                                   }}
//                                 >
//                                   {each}
//                                 </Tag>
//                               ))}
//                               {renderFindingsSuggestionTags()}
//                             </div>
//                           </div>
                          
//                           {/* Findings Search Field */}
//                           <div className="mt-3">
//                             <AutoComplete
//                               className="w-100"
//                               value={findingsSearchField}
//                               options={findingsSearchOptions}
//                               style={{ width: '100%' }}
//                               onSelect={onFindingsSearchSelect}
//                               placeholder={
//                                 <div>
//                                   <SearchOutlined /> Search Findings...
//                                 </div>
//                               }
//                               onChange={(newValue) => {
//                                 setFindingsSearchField(newValue);
//                               }}
//                               size="large"
//                               suffixIcon={
//                                 findingsSearchLoading ? (
//                                   <Spin />
//                                 ) : (
//                                   ""
//                                 )
//                               }
//                             />
//                           </div>
//                         </>
//                       }
//                     </div>
//                   )}

//                   {/* Diagnosis */}
//                   {getEmrSetting('diagnosis', 'show') && (
//                     <div ref={diagnosisRef} id="diagnosis" className="mb-4 border th-br-10  px-2 pb-2 w-100 shadow-sm">
//                       <div
//                         className="d-flex mb-1 justify-content-between align-items-center "
//                         style={{ cursor: 'pointer' }}
//                         onClick={() => toggleSubSection('diagnosis')}
//                       >
//                         <SectionHeader
//                           title={"Diagnosis"}
//                           icon={<i className="fas fa-stethoscope"></i>}
//                           iconBgColor={"#908BD2"}
//                           iconColor={"#fff"}
//                         />
//                         <DownOutlined
//                           className={`rotate-icon ${activeSubSection === "diagnosis" ? "open" : ""}`}
//                           style={{
//                             fontSize: "16px",
//                             marginRight: "8px",
//                           }}
//                         />
//                       </div>
//                       {activeSubSection !== 'diagnosis' ?
//                         <>
//                           {/* Closed View */}
//                           <div className="d-flex gap-3 flex-wrap">
//                             {selectedDiagnosis?.map((each, index) => {
//                               const label = each?.symptomes || each?.value || each?.name || each?.label || '';
//                               const id = each?.id ?? label;
//                               return (
//                                 <Tag
//                                   key={`${id}-${index}`}
//                                   className="th-pointer my-1"
//                                   style={{ cursor: "pointer", fontSize: "16px" }}
//                                   closable
//                                   onClose={(e) => {
//                                     e.preventDefault();
//                                     setSelectedDiagnosis(selectedDiagnosis.filter((item) => {
//                                       const itemLabel = item?.symptomes || item?.value || item?.name || item?.label || '';
//                                       const itemId = item?.id ?? itemLabel;
//                                       return itemId !== id;
//                                     }));
//                                   }}
//                                   color={getRandomColor(index)}
//                                 >
//                                   {label || 'Unknown'}
//                                 </Tag>
//                               );
//                             })}

//                           </div>
//                         </>
//                         :
//                         <>
//                           <div>
//                             <AutoComplete
//                               size="large"
//                               className="w-100 my-2"
//                               value={diagnosisField}
//                               options={diagnosisOptions}
//                               style={{ width: 200 }}
//                               onSelect={(e, value) => {
//                                 onDiagnosisSelect(value?.data);
//                               }}
//                               placeholder={
//                                 <div>
//                                   <SearchOutlined /> Search Diagnosis...
//                                 </div>
//                               }
//                               onChange={(newValue) => {
//                                 setDiagnosisField(newValue);
//                               }}
//                               onKeyPress={(e) => {
//                                 if (
//                                   e.key === "Enter" &&
//                                   !diagnosisLoading &&
//                                   diagnosisField &&
//                                   diagnosisField?.length > 3
//                                 ) {
//                                   handleAddSymptom(
//                                     "Diagnosis",
//                                     diagnosisField
//                                   );
//                                 }
//                               }}
//                               suffixIcon={
//                                 diagnosisLoading ? (
//                                   <Spin />
//                                 ) : diagnosisField &&
//                                   diagnosisField?.length > 3 ? (
//                                   <div
//                                     onClick={() => {
//                                       handleAddSymptom(
//                                         "Diagnosis",
//                                         diagnosisField
//                                       );
//                                     }}
//                                     className="th-12 th-bg-primary text-white px-3 py-2 th-br-4 th-pointer"
//                                   >
//                                     <EnterOutlined />
//                                   </div>
//                                 ) : (
//                                   ""
//                                 )
//                               }
//                             />
//                             <div className="d-flex flex-wrap gap-3">
//                               {renderDiagnosisTags()}
//                               {renderDiagnosisSuggestionTags()}
//                             </div>
//                           </div>
//                         </>
//                       }
//                     </div>
//                   )}

//                   {/* Summary */}
//                   {getEmrSetting('summary', 'show') && (
//                     <div ref={summaryRef} id="summary" className="mb-4 border th-br-10  px-2 pb-2 w-100 shadow-sm">
//                       <div
//                         className="d-flex mb-1 justify-content-between align-items-center "
//                         style={{ cursor: 'pointer' }}
//                         onClick={() => toggleSubSection('summary')}
//                       >
//                         <SectionHeader
//                           title={"Summary"}
//                           icon={<i className="fas fa-notes-medical"></i>}
//                           iconBgColor={"#CBB268"}
//                           iconColor={"#fff"}
//                         />
//                         <DownOutlined
//                           className={`rotate-icon ${activeSubSection === "summary" ? "open" : ""}`}
//                           style={{
//                             fontSize: "16px",
//                             marginRight: "8px",
//                           }}
//                         />
//                       </div>
//                       {activeSubSection !== 'summary' ?
//                         <>
//                           {/* Closed View */}
//                           <div className="d-flex gap-3 flex-wrap">
//                             {summaries?.map((each, index) => (
//                               <Tag
//                                 key={index + each}
//                                 color={""}
//                                 className="my-1"
//                                 style={{ cursor: "pointer", fontSize: "16px" }}
//                                 closable
//                                 onClose={() => {
//                                   let arr = summaries;
//                                   arr.splice(index, 1);
//                                   setSummaries([...arr]);
//                                 }}
//                               >
//                                 {each}
//                               </Tag>
//                             ))}
//                           </div>
//                         </>
//                         :
//                         <>
//                           <div>
//                             <Input
//                               onChange={(e) => {
//                                 setSummaryField(e.target.value);
//                               }}
//                               size="large"
//                               onKeyPress={(e) => {
//                                 if (
//                                   e.key === "Enter" &&
//                                   summaryField?.length > 0
//                                 ) {
//                                   saveSummary(e);
//                                 }
//                               }}
//                               value={summaryField}
//                               placeholder="Write Summary here..."
//                               suffix={
//                                 <Button
//                                   type="primary"
//                                   icon={<EnterOutlined />}
//                                   className="th-12"
//                                   size="small"
//                                   onClick={saveSummary}
//                                   hidden={summaryField?.length == 0}
//                                 >
//                                   Save
//                                 </Button>
//                               }
//                             />
//                             <div className="th-12">
//                               Press enter to save!
//                             </div>
//                             {summaries?.map((each, index) => (
//                               <Tag
//                                 key={index}
//                                 color={getRandomColor(index)}
//                                 style={{ cursor: "pointer", fontSize: "16px" }}
//                                 closable
//                                 onClose={() => {
//                                   let arr = summaries;
//                                   arr.splice(index, 1);
//                                   setSummaries([...arr]);
//                                 }}
//                               >
//                                 {each}
//                               </Tag>
//                             ))}
//                             {summaryTagList?.map((each) => (
//                               <Tag
//                                 color="blue"
//                                 style={{ cursor: "pointer", fontSize: "16px" }}
//                                 className="mt-1"
//                                 onClick={() => {
//                                   const val = (each || '').trim();
//                                   const exists = (summaries || []).some((s) => (s || '').trim().toLowerCase() === val.toLowerCase());
//                                   if (exists) {
//                                     message.info('Summary already added');
//                                     return;
//                                   }
//                                   setSummaries([...(summaries || []), each]);
//                                 }}
//                               >
//                                 {each}
//                               </Tag>
//                             ))}
//                           </div>
//                         </>
//                       }
//                     </div>
//                   )}
//                 </div>

//                 {/* Medicines Section */}
//                 {getEmrSetting('medicines', 'show') && (
//                   <div id="medicines" ref={medicinesRef} className="section-container">
//                     <h4 className="section-title">Medicines</h4>
//                     <div
//                       ref={medicineListRef}
//                       id="medicine-list"
//                       className="border th-br-10  px-2 pb-2 w-100 shadow-sm"
//                       style={{
//                         ...(prescription.some(med => isMedicineIncomplete(med)) ? {
//                           border: '2px solid #ff4d4f',
//                           borderRadius: '10px',
//                           boxShadow: '0 0 0 2px rgba(255, 77, 79, 0.2)'
//                         } : {})
//                       }}
//                     >
//                       <div
//                         className="d-flex justify-content-between "
//                         onClick={() => toggleSubSection('medicine-list')}
//                         style={{ cursor: 'pointer' }}
//                       >
//                         <SectionHeader
//                           title={"Medicines"}
//                           icon={<i className="fas fa-pills"></i>}
//                           iconBgColor={"#D43B15"}
//                           iconColor={"#fff"}
//                         />
//                         <DownOutlined
//                           className={`rotate-icon ${activeSubSection === "medicines" ? "open" : ""}`}
//                           style={{
//                             fontSize: "16px",
//                             marginRight: "8px",
//                           }}
//                         />
//                       </div>
//                       <div
//                         style={{
//                           overflowX: "auto",
//                         }}
//                       >
//                         {activeSubSection === 'medicine-list' ? (
//                           <>
//                             {/* Open View */}
//                             <div
//                               className={`my-2 rounded`}
//                               style={{ flexWrap: "wrap" }}
//                             >
//                               {preLoadedPresMedicineList?.map((each, index) => (
//                                 <Tag
//                                   key={each + index}
//                                   className="my-1"
//                                   style={{ cursor: "pointer", fontSize: "16px" }}
//                                   color={getRandomColor(index)}
//                                   onClick={() => {
//                                     onMedicineSelect(each?.value, each);
//                                   }}
//                                 >
//                                   {each?.data?.product_name}
//                                 </Tag>
//                               ))}
//                             </div>

//                             <div
//                               className="d-flex justify-content-end"
//                               style={{ gap: 2 }}
//                             >
//                               {prescription.length > 0 && (
//                                 <div className="">
//                                   <Tag
//                                     onClick={() => {
//                                       setMedicineNameModal(true);
//                                     }}
//                                     color="red"
//                                     className="th-14 py-1 th-br-5 th-pointer"
//                                     icon={<PlusOutlined />}
//                                   >
//                                     Group Selected Medicines
//                                   </Tag>
//                                 </div>
//                               )}
//                               <Tag
//                                 onClick={() => {
//                                   setShowMedicineGroup(true);
//                                 }}
//                                 className="py-1 th-14 th-pointer"
//                                 icon={<i className="fas fa-tablets pr-2"></i>}
//                               >
//                                 Select Medicine Group
//                               </Tag>
//                             </div>
//                           </>
//                         ) : null}
//                         {prescription?.length > 0 && (
//                           <DragDropContext onDragEnd={handleOnDragEnd}>
//                             <Droppable droppableId="prescriptionTable">
//                               {(provided) => (
//                                 <table
//                                   className="w-100 mt-2"
//                                   style={{
//                                     width: "100%",
//                                     whiteSpace: "nowrap",
//                                   }}
//                                   {...provided.droppableProps}
//                                   ref={provided.innerRef}
//                                 >
//                                   <MedicineTableHeader
//                                     setPrescription={setPrescription}
//                                     prescription={prescription}
//                                     setRefreshMedicineCounter={
//                                       setRefreshMedicineCounter
//                                     }
//                                   />
//                                   <tbody>
//                                     {prescription?.map((each, index) => (
//                                       <Draggable
//                                         key={index}
//                                         draggableId={`${index}`}
//                                         index={index}
//                                       >
//                                         {(provided) => (
//                                           <MedicineMetrics
//                                             setPrescription={setPrescription}
//                                             prescription={prescription}
//                                             key={index}
//                                             medicine={each}
//                                             index={index}
//                                             handleRemovePrescrip={
//                                               handleRemovePrescrip
//                                             }
//                                             refreshMedicineCounter={
//                                               refreshMedicineCounter
//                                             }
//                                             focusOnMedicineSearch={() => medicineSearchRef.current?.focus()}
//                                             providedProps={provided}
//                                           />
//                                         )}
//                                       </Draggable>
//                                     ))}
//                                   </tbody>
//                                 </table>
//                               )}
//                             </Droppable>
//                           </DragDropContext>
//                         )}
//                         {activeSubSection === 'medicine-list' ?
//                           <>
//                             <AutoComplete
//                               ref={medicineSearchRef}
//                               className="w-100 my-2"
//                               options={medicineOptions}
//                               style={{ width: 200 }}
//                               onSelect={onMedicineSelect}
//                               placeholder="Search Drug... (Press Tab or → to autocomplete)"
//                               backfill={true}
//                               value={medicineSerchValue}
//                               defaultActiveFirstOption={true}
//                               onChange={(newValue) => {
//                                 setMedicineSerchValue(newValue);
//                                 setValue(newValue.trim());
//                                 // Update first suggestion when search results change
//                                 if (medicineOptions && medicineOptions.length > 0) {
//                                   setFirstSuggestion(medicineOptions[0]);
//                                 } else {
//                                   setFirstSuggestion(null);
//                                 }
//                               }}
//                               onKeyDown={(e) => {
//                                 if ((e.key === "Tab" || e.key === "ArrowRight") && firstSuggestion && value && value.length > 0) {
//                                   e.preventDefault();
//                                   const suggestionText = firstSuggestion.value || firstSuggestion.label;
//                                   if (suggestionText && suggestionText.toLowerCase().startsWith(value.toLowerCase())) {
//                                     setValue(suggestionText);
//                                     setMedicineSerchValue(suggestionText);
//                                     // Don't auto-select, just fill the input
//                                   }
//                                 }
//                               }}
//                               onKeyPress={(e) => {
//                                 if (
//                                   e.key === "Enter" &&
//                                   value.length > 0 &&
//                                   medicineOptions.length === 0
//                                 ) {
//                                   setOpenDrawer(true);
//                                   addNewDrugForm.setFieldValue("product_name", value);
//                                   setMedicineSerchValue("");
//                                 }
//                               }}
//                               suffixIcon={
//                                 medicineSearching ? (
//                                   <Spin />
//                                 ) : (
//                                   <Button
//                                     type="primary"
//                                     size="small"
//                                     hidden={
//                                       medicineOptions.length !== 0 || value.length === 0
//                                     }
//                                     onClick={() => {
//                                       setOpenDrawer(true);
//                                       addNewDrugForm.setFieldValue("product_name", value);
//                                       setMedicineSerchValue("");
//                                     }}
//                                     style={{ pointerEvents: "auto" }}
//                                   >
//                                     Save
//                                   </Button>
//                                 )
//                               }
//                             >
//                             </AutoComplete>

//                             {/* Quick add drug button */}
//                             <div className="d-flex justify-content-end mb-2">
//                               <Button
//                                 type="primary"
//                                 icon={<PlusOutlined />}
//                                 onClick={() => {
//                                   setOpenDrawer(true);
//                                   addNewDrugForm.setFieldValue("product_name", medicineSerchValue || "");
//                                 }}
//                               >
//                                 Add Drug
//                               </Button>
//                             </div>

//                             {medicinalNote.show ? (
//                               <TextArea
//                                 allowClear={{
//                                   clearIcon: (
//                                     <CloseCircleFilled
//                                       onClick={() => {
//                                         setMedicinalNote({
//                                           show: false,
//                                           note: "",
//                                         });
//                                       }}
//                                     />
//                                   ),
//                                 }}
//                                 value={medicinalNote.note}
//                                 onChange={(e) =>
//                                   setMedicinalNote((prev) => ({
//                                     ...prev,
//                                     note: e.target.value,
//                                   }))
//                                 }
//                                 placeholder="Medicinal Note"
//                               />
//                             ) : (
//                               <Tag
//                                 onClick={() => {
//                                   setMedicinalNote({
//                                     show: true,
//                                     note: medicinalNote.note || "",
//                                   });
//                                 }}
//                                 color="purple"
//                                 className="th-14 py-1 th-br-5 th-pointer"
//                                 icon={<i className="far fa-file pr-2"></i>}
//                               >
//                                 Add Notes
//                               </Tag>
//                             )}
//                           </>
//                           :
//                           <>
//                             <p>Medical Note: {medicinalNote.note === "" ? "NA" : medicinalNote.note}</p>
//                             <div
//                               className="d-flex justify-content-center align-items-center py-5"
//                               onClick={() => toggleSubSection('medicine-list')}
//                               style={{ cursor: 'pointer' }}
//                             >
//                               <h5 className="text-muted">Click to add medicines</h5>
//                             </div>
//                           </>
//                         }
//                       </div>
//                     </div>
//                   </div>
//                 )}

//                 {/* Investigation Section */}
//                 {getEmrSetting('diagnostics', 'show') && (
//                   <div ref={investigationsRef} id="investigations" className="mb-4 border th-br-10 px-2 pb-2 w-100 shadow-sm">
//                     <div
//                       className="d-flex mb-1 justify-content-between align-items-center"
//                       onClick={() => toggleSubSection('investigations')}
//                       style={{ cursor: 'pointer' }}
//                     >
//                       <SectionHeader
//                         title={"Investigation"}
//                         icon={<i className="fas fa-flask"></i>}
//                         iconBgColor={"#7C3AED"}
//                         iconColor={"#fff"}
//                       />
//                       <DownOutlined
//                         className={`rotate-icon ${activeSubSection === "investigations" ? "open" : ""}`}
//                         style={{
//                           fontSize: "16px",
//                           marginRight: "8px",
//                         }}
//                       />
//                     </div>

//                     {activeSubSection !== 'investigations' ? (
//                       <>
//                         {/* Closed View */}
//                         <div className="mt-2 d-flex gap-3 flex-wrap">
//                           {investigations
//                             .filter(inv => inv.parameter?.trim())
//                             .map((inv, index) => {
//                               const isComplete = inv.parameter?.trim() && inv.result?.trim() && inv.unit?.trim();
//                               // Build display text with parameter, unit, and ref_range
//                               let displayText = capitalizeFirstLetter(inv.parameter);
//                               if (inv.unit && inv.unit.trim()) {
//                                 displayText += ` (${inv.unit.trim()})`;
//                               }
//                               if (inv.ref_range && inv.ref_range.trim()) {
//                                 displayText += ` [${inv.ref_range.trim()}]`;
//                               }
//                               const tooltip = `${capitalizeFirstLetter(inv.parameter)}${inv.result ? `: ${inv.result}` : ''}${inv.unit ? ` ${inv.unit}` : ''}${inv.ref_range ? ` (${inv.ref_range})` : ''}`;

//                               return (
//                                 <Tooltip key={inv.id} title={tooltip}>
//                                   <Tag
//                                     color={isComplete ? 'purple' : 'blue'}
//                                     style={{ cursor: 'pointer', fontSize: '14px' }}
//                                     closable
//                                     onClose={(e) => {
//                                       e.preventDefault();
//                                       removeInvestigation(inv.id);
//                                     }}
//                                     onClick={() => toggleSubSection('investigations')}
//                                   >
//                                     {displayText}
//                                   </Tag>
//                                 </Tooltip>
//                               );
//                             })}
//                         </div>
//                       </>
//                     ) : (
//                       <>
//                         {/* Open View */}
//                         {investigations.map((investigation, index) => {
//                           const isIncomplete = isInvestigationIncomplete(investigation);
//                           const errorStyle = isIncomplete ? { borderColor: '#ffb3b3', boxShadow: '0 0 0 2px rgba(255, 179, 179, 0.15)' } : {};
//                           const hasAnyValue = investigation.parameter?.trim() || investigation.result?.trim() || investigation.unit?.trim() || investigation.ref_range?.trim();

//                           return (
//                             <div key={investigation.id} className="mb-3">
//                               {!hasAnyValue ? (
//                                 // Show simple red-bordered input box when empty
//                                 <div className="row align-items-center">
//                                   <div className="col-md-10">
//                                     <AutoComplete
//                                       value={investigation.parameter}
//                                       options={investigationOptions}
//                                       onSearch={(value) => {
//                                         updateInvestigation(investigation.id, 'parameter', value);
//                                         if (value.length >= 2) {
//                                           searchInvestigationTemplates(value);
//                                         }
//                                       }}
//                                       onSelect={(value, option) => {
//                                         handleInvestigationSelect(investigation.id, option);
//                                       }}
//                                       onChange={(value) => {
//                                         updateInvestigation(investigation.id, 'parameter', value);
//                                       }}
//                                       onKeyPress={(e) => {
//                                         if (e.key === 'Enter') {
//                                           handleInvestigationEnterKey(investigation.id);
//                                         }
//                                       }}
//                                       placeholder="Enter investigation parameter..."
//                                       size="large"
//                                       className="w-100"
//                                       style={{
//                                         border: '2px solid #ffb3b3',
//                                         borderRadius: '6px',
//                                         boxShadow: '0 0 0 2px rgba(255, 179, 179, 0.15)'
//                                       }}
//                                     />
//                                   </div>
//                                   <div className="col-md-2">
//                                     {investigations.length > 1 && (
//                                       <Button
//                                         type="text"
//                                         danger
//                                         icon={<i className="fas fa-times"></i>}
//                                         onClick={() => removeInvestigation(investigation.id)}
//                                         size="large"
//                                       />
//                                     )}
//                                   </div>
//                                 </div>
//                               ) : (
//                                 // Show full row when user has entered any value
//                                 <div className="row align-items-center">
//                                   <div className="col-md-3">
//                                     <AutoComplete
//                                       value={investigation.parameter}
//                                       options={investigationOptions}
//                                       onSearch={(value) => {
//                                         updateInvestigation(investigation.id, 'parameter', value);
//                                         if (value.length >= 2) {
//                                           searchInvestigationTemplates(value);
//                                         }
//                                       }}
//                                       onSelect={(value, option) => {
//                                         handleInvestigationSelect(investigation.id, option);
//                                       }}
//                                       onChange={(value) => {
//                                         updateInvestigation(investigation.id, 'parameter', value);
//                                       }}
//                                       onKeyPress={(e) => {
//                                         if (e.key === 'Enter') {
//                                           handleInvestigationEnterKey(investigation.id);
//                                         }
//                                       }}
//                                       placeholder="Parameter"
//                                       size="large"
//                                       className="w-100"
//                                       style={isIncomplete && !investigation.parameter?.trim() ? errorStyle : {}}
//                                     />
//                                   </div>
//                                   <div className="col-md-2">
//                                     <Input
//                                       value={investigation.result}
//                                       onChange={(e) => updateInvestigation(investigation.id, 'result', e.target.value)}
//                                       onKeyPress={(e) => {
//                                         if (e.key === 'Enter') {
//                                           handleInvestigationEnterKey(investigation.id);
//                                         }
//                                       }}
//                                       placeholder="Result"
//                                       size="large"
//                                       style={isIncomplete && !investigation.result?.trim() ? errorStyle : {}}
//                                     />
//                                   </div>
//                                   <div className="col-md-2">
//                                     <Input
//                                       value={investigation.unit}
//                                       onChange={(e) => updateInvestigation(investigation.id, 'unit', e.target.value)}
//                                       onKeyPress={(e) => {
//                                         if (e.key === 'Enter') {
//                                           handleInvestigationEnterKey(investigation.id);
//                                         }
//                                       }}
//                                       placeholder="Unit"
//                                       size="large"
//                                       style={isIncomplete && !investigation.unit?.trim() ? errorStyle : {}}
//                                     />
//                                   </div>
//                                   <div className="col-md-3">
//                                     <Input
//                                       value={investigation.ref_range}
//                                       onChange={(e) => updateInvestigation(investigation.id, 'ref_range', e.target.value)}
//                                       onKeyPress={(e) => {
//                                         if (e.key === 'Enter') {
//                                           handleInvestigationEnterKey(investigation.id);
//                                         }
//                                       }}
//                                       placeholder="Reference Range"
//                                       size="large"
//                                       style={isIncomplete && !investigation.ref_range?.trim() ? errorStyle : {}}
//                                     />
//                                   </div>
//                                   <div className="col-md-2">
//                                     {investigations.length > 1 && (
//                                       <Button
//                                         type="text"
//                                         danger
//                                         icon={<i className="fas fa-times"></i>}
//                                         onClick={() => removeInvestigation(investigation.id)}
//                                         size="large"
//                                       />
//                                     )}
//                                   </div>
//                                 </div>
//                               )}
//                             </div>
//                           );
//                         })}

//                         {/* Warning for incomplete investigations */}
//                         {investigations.some(inv => isInvestigationIncomplete(inv)) && (
//                           <div className="mt-2 mb-3">
//                             <div className="alert alert-warning d-flex align-items-center" style={{
//                               backgroundColor: '#fff3cd',
//                               borderColor: '#ffeaa7',
//                               color: '#856404',
//                               fontSize: '14px',
//                               padding: '8px 12px'
//                             }}>
//                               <i className="fas fa-exclamation-triangle me-2" style={{ color: '#f39c12' }}></i>
//                               <span>Please complete all fields for each investigation row (Parameter, Result, Unit, Reference Range)</span>
//                             </div>
//                           </div>
//                         )}
//                       </>
//                     )}
//                   </div>
//                 )}

//                 {/* Follow Up Section */}
//                 {getEmrSetting('next_follow_up', 'show') && (
//                   <div id="follow-up" ref={followUpRef} className="section-container">
//                     <h4 className="section-title">Follow Up</h4>
//                     <div ref={followUpDateRef} id="followup-date" className="mb-4 border th-br-10  px-2 pb-2 w-100 shadow-sm">
//                      <div className="d-flex justify-content-between "
//     onClick={() => toggleSubSection('follow-up-date')}
//     style={{ cursor: 'pointer' }}
//   >
//     <SectionHeader
//       title={"Next follow up"}
//       icon={<i className="fas fa-calendar-check"></i>}
//       iconBgColor={"#2563EB"}
//       iconColor={"#fff"}
//     />
//     <DownOutlined
//       className={`rotate-icon ${activeSubSection === "follow-up-date" ? "open" : ""}`}
//       style={{
//         fontSize: "16px",
//         marginRight: "8px",
//       }}
//     />
//   </div>
//   {activeSubSection !== 'follow-up-date' ?
//     <div onClick={() => toggleSubSection('follow-up-date')} style={{ cursor: "pointer" }}>
//       <p>Follow Up After: {selectedFollowUp === null || selectedFollowUp === undefined ? "Not set" : 
//         (selectedFollowUp === -1 ? 
//           (selectedDate ? `${dayjs(selectedDate).format("DD MMM YYYY")}` : "No date selected") : 
//           ((followupOptions || []).find(o => String(o.value)===String(selectedFollowUp))?.label || `${days} days`)
//         )
//       }</p>

//       <p>Follow Up Note: {followupNote === "" ? "NA" : followupNote}</p>
      
//       {/* Add Clear/Reset button when a follow-up is selected */}
//       {(selectedFollowUp !== null && selectedFollowUp !== undefined) && (
//         <Button 
//           size="small" 
//           type="link" 
//           danger 
//           onClick={(e) => {
//             e.stopPropagation();
//             setSelectedFollowUp(null);
//             setSelectedDate(null);
//             setDays(7);
//             setFollowupNote("");
//           }}
//         >
//           Clear Selection
//         </Button>
//       )}
//     </div>
//     :
//     <>
//       <p className="mb-2 mt-2 th-12"> 
//         <InfoCircleOutlined /> Select one from the below options
//       </p>
      
//       {/* Add Clear/Reset option to the follow-up options */}
//       <div className="mb-2">
//         <Button 
//           size="small" 
//           type={selectedFollowUp === null ? "primary" : "default"}
//           onClick={() => {
//             setSelectedFollowUp(null);
//             setSelectedDate(null);
//             setDays(7);
//           }}
//           style={{ marginBottom: '10px' }}
//         >
//           No Follow Up
//         </Button>
//       </div>
      
//       <div
//         onClick={(e) => {
//           //USING EVENT DELEGATION
//           if (e?.target?.attributes["1"]?.value) {
//             handleSelectFollowUp(
//               e?.target?.attributes["1"]?.value
//             );
//           }
//         }}
//         className="date-filters d-flex flex-wrap align-items-between "
//       >
//         {followupOptions?.map(({ label, value }) => (
//           <div
//             className={
//               selectedFollowUp == value
//                 ? "date-filters__button-selected"
//                 : "date-filters__button bg-white"
//             }
//             key={value}
//           >
//             <div
//               className="date-filters__button__content d-flex align-items-center"
//               style={{ cursor: 'pointer', fontSize: '16px' }}
//               value={value}
//             >
//               {value == -1
//                 ? selectedDate
//                   ? `${dayjs(selectedDate).format(
//                     "DD MMM YY"
//                   )}`
//                   : label
//                 : label}{" "}
//               {value == -1 && (
//                 <i className="mx-2 fas fa-calendar-week"></i>
//               )}
//             </div>
//           </div>
//         ))}
//       </div>
//       <div className="mt-2">
//         <TextArea
//           onChange={(e) => {
//             setFollowupNote(e.target.value);
//           }}
//           value={followupNote}
//           placeholder="Follow Up Note"
//           rows={3}
//           size="large"
//         />
//       </div>
//     </>
//   }
// </div>

//                     {/* Advice */}
//                     {getEmrSetting('advice', 'show') && (
//                     <div ref={adviceRef} id="advice" className="mb-4 border th-br-10  px-2 pb-2 w-100 shadow-sm">
//   <div className="d-flex mb-1 justify-content-between align-items-center"
//     onClick={() => toggleSubSection('advice')}
//     style={{ cursor: 'pointer' }}
//   >
//     <SectionHeader
//       title={"Advice"}
//       icon={<i className="fas fa-comment-medical"></i>}
//       iconBgColor={"#15803D"}
//       iconColor={"#fff"}
//     />
//     <div className="ms-auto d-flex align-items-center">
//       <DownOutlined
//         className={`rotate-icon ${activeSubSection === "advice" ? "open" : ""}`}
//         style={{
//           fontSize: "16px",
//           marginRight: "8px",
//         }}
//       />
//       <Tooltip title="Toggle advice suggestions">
//         <span
//           className="d-flex align-items-center gap-2"
//           onClick={(e) => e.stopPropagation()}
//         >
//           <span className="th-12 text-muted">Suggestions</span>
//           <Switch
//             size="small"
//             checked={adviceSuggestionsEnabled}
//             onChange={(val) => setAdviceSuggestionsEnabled(val)}
//           />
//         </span>
//       </Tooltip>
//     </div>
//   </div>
//   <div>
//     <div
//       className={`my-2 rounded`}
//       style={{ flexWrap: "wrap" }}
//     >
//       {advice?.map((each, index) => (
//         <Tag
//           key={each + index}
//           color={""}
//           style={{ cursor: "pointer", fontSize: "16px" }}
//           closable
//           onClose={() => {
//             let arr = advice;
//             arr.splice(index, 1);
//             setAdvice([...arr]);
//           }}
//         >
//           {each}
//         </Tag>
//       ))}
//     </div>
//     {activeSubSection === 'advice' &&
//       <>
//         <Input
//           onChange={(e) => {
//             setAdviceField(e.target.value);
//           }}
//           size="large"
//           onKeyPress={(e) => {
//             if (
//               e.key === "Enter" &&
//               adviceField?.length > 0
//             ) {
//               saveAdvice(e);
//             }
//           }}
//           value={adviceField}
//           placeholder="Write Advice here..."
//           suffix={
//             <Button
//               type="primary"
//               icon={<EnterOutlined />}
//               className="th-12"
//               size="small"
//               onClick={saveAdvice}
//               hidden={adviceField?.length == 0}
//             >
//               Save
//             </Button>
//           }
//         />
//         <div className="th-12">Press enter to save!</div>

//         {/* Conditionally show advice suggestions based on toggle state */}
//         {adviceSuggestionsEnabled && (
//           <div className="mt-2">
//             <p className="th-12 text-muted mb-1">Suggestions:</p>
//             {adviceTagList?.map((each, index) => (
//               <Tag
//                 key={index}
//                 color="blue"
//                 style={{ cursor: "pointer", fontSize: "16px" }}
//                 className="mt-1 mr-1"
//                 onClick={(e) => {
//                   e.preventDefault();
//                   setAdvice([...advice, each]);
//                 }}
//               >
//                 {each}
//               </Tag>
//             ))}
//           </div>
//         )}
//       </>
//     }
//   </div>
// </div>
//                     )}  
//                     {/* Instructions */}
//                     {getEmrSetting('instructions', 'show') && (
//                       <div ref={instructionsRef} id="instructions" className="mb-4 border th-br-10  px-2 pb-2 w-100 shadow-sm">
//                         <div
//                           className="d-flex mb-1 justify-content-between align-items-center "
//                           style={{ cursor: 'pointer' }}
//                           onClick={() => toggleSubSection('instructions')}
//                         >
//                           <SectionHeader
//                             title={"Instructions"}
//                             icon={<i className="far fa-clipboard"></i>}
//                             iconBgColor={"#8B5CF6"}
//                             iconColor={"#fff"}
//                           />
//                           <DownOutlined
//                             className={`rotate-icon ${activeSubSection === "instructions" ? "open" : ""}`}
//                             style={{
//                               fontSize: "16px",
//                               marginRight: "8px",
//                             }}
//                           />
//                         </div>
//                         <div>
//                           <div
//                             className={`  my-2 rounded`}
//                             style={{ flexWrap: "wrap" }}
//                           >
//                             {instruction?.map((each, index) => (
//                               <Tag
//                                 key={each + index}
//                                 color={""}
//                                 style={{ cursor: "pointer", fontSize: "16px" }}
//                                 closable
//                                 onClose={() => {
//                                   let arr = instruction;
//                                   arr.splice(index, 1);
//                                   setInstruction([...arr]);
//                                 }}
//                               >
//                                 {each}
//                               </Tag>
//                             ))}
//                           </div>
//                           {activeSubSection === 'instructions' &&
//                             <>
//                               <div className="position-relative">
//                                 <TextArea
//                                   size="large"
//                                   rows={4}
//                                   onChange={(e) => {
//                                     setInstructionField(e.target.value);
//                                   }}
//                                   onKeyPress={(e) => {
//                                     if (
//                                       e.key === "Enter" &&
//                                       instructionField?.length > 0
//                                     ) {
//                                       saveInstruction(e);
//                                     }
//                                   }}
//                                   value={instructionField}
//                                   placeholder="Write Instruction here..."
//                                 />
//                                 <Button
//                                   type="primary"
//                                   icon={<EnterOutlined />}
//                                   className="th-12 position-absolute"
//                                   size="small"
//                                   onClick={saveInstruction}
//                                   style={{
//                                     top: "10px",
//                                     right: "11px",
//                                   }}
//                                   hidden={instructionField?.length == 0}
//                                 >
//                                   Save
//                                 </Button>
//                               </div>
//                               <div className="th-12">Press enter to save!</div>

//                               {instructionTagList?.map((each) => (
//                                 <Tag
//                                   color="blue"
//                                   style={{ cursor: "pointer", fontSize: "16px" }}
//                                   onClick={() => {
//                                     setInstruction([...instruction, each]);
//                                   }}
//                                 >
//                                   {each}
//                                 </Tag>
//                               ))}
//                             </>
//                           }
//                         </div>
//                       </div>
//                     )}
//                   </div>
//                 )}

//                 {/* Diagnostic Section */}
//                 {getEmrSetting('diagnostics', 'show') && (
//                   <div id="diagnostic" ref={diagnosticRef} className="section-container">
//                     <h4 className="section-title">Diagnostic</h4>
//                     <div ref={diagnosticTestsRef} id="diagnostic-tests" className="mb-4 border th-br-10  px-2 pb-2 w-100 shadow-sm">
//                       <div
//                         className="d-flex mb-1 justify-content-between align-items-center"
//                         onClick={() => toggleSubSection('diagnostic-tests')}
//                         style={{ cursor: 'pointer' }}
//                       >
//                         <SectionHeader
//                           title={"Diagnostics"}
//                           icon={<i className="fas fa-vial"></i>}
//                           iconBgColor={"#0369A1"}
//                           iconColor={"#fff"}
//                         />
//                         <DownOutlined
//                           className={`rotate-icon ${activeSubSection === "diagnostic-tests" ? "open" : ""}`}
//                           style={{
//                             fontSize: "16px",
//                             marginRight: "8px",
//                           }}
//                         />
//                       </div>

//                       {activeSubSection !== 'diagnostic-tests' ?
//                         <>
//                           {/*  Closed View */}
//                           {((labTest || []).some(e => (e?.name || '').trim().length > 0)) ? (
//                             <div className="mt-2 d-flex gap-3 flex-wrap">
//                               {(labTest || []).filter(e => (e?.name || '').trim().length > 0).map((each, index) => (
//                                 <Tooltip title={each?.synonyms}>
//                                   <Tag
//                                     color={""}
//                                     style={{ cursor: 'pointer', fontSize: '16px' }}
//                                     key={each?.id}
//                                     closable
//                                     onClose={() => {
//                                       handleRemoveLabTest(each?.id);
//                                     }}
//                                   >
//                                     {each?.name}
//                                   </Tag>
//                                 </Tooltip>
//                               ))}
//                             </div>
//                           ) : (
//                             <div
//                               className="d-flex justify-content-center align-items-center py-5"
//                               onClick={() => toggleSubSection('diagnostic-tests')}
//                               style={{ cursor: 'pointer' }}
//                             >
//                               <h5 className="text-muted">Click to add diagnostics</h5>
//                             </div>
//                           )}
//                         </>
//                         :
//                         <>
//                           {/* Open View */}
//                           {activeSubSection === 'diagnostic-tests' &&
//                             <>
//                               <AutoComplete
//                                 className="w-100 my-2"
//                                 value={labTestFieldValue}
//                                 options={labTestOptions}
//                                 style={{ width: 200 }}
//                                 size="large"
//                                 onSelect={(e, val) => {
//                                   onLabTestSelect(val);
//                                 }}
//                                 placeholder="Search Labtest Name..."
//                                 onChange={(newValue) => {
//                                   setLabTestFieldValue(newValue);
//                                 }}
//                                 // Add filter to exclude already selected options
//                                 filterOption={(inputValue, option) => {
//                                   if (!option || !option.data || !option.value) return false;
                                  
//                                   const isAlreadySelected = labTest.some(
//                                     test => test.id === option.data.id || 
//                                             (test.name && option.value && 
//                                             test.name.toLowerCase() === option.value.toLowerCase())
//                                   );
//                                   return !isAlreadySelected && option.value.toLowerCase().includes(inputValue.toLowerCase());
//                                 }}
//                               />
//                               <div>
//                                 {mostUsedLabTests?.map((each) => {
//                                     if (!each?.data) return null;
                                    
//                                     let selected = labTest?.some((e) => e.id === each.data.id);
                                    
//                                     // Also check by name for additional safety
//                                     const nameSelected = labTest?.some(
//                                       (e) => e.name && each.data.name && 
//                                               e.name.toLowerCase() === each.data.name.toLowerCase()
//                                     );
                                    
//                                     selected = selected || nameSelected;
                                    
//                                     return (
//                                       <Tooltip key={each.data.id} title={each.data.synonyms || each.data.name}>
//                                         <Tag
//                                           className="m-1"
//                                           style={{ cursor: "pointer", fontSize: "16px" }}
//                                           color={selected ? "" : "blue"}
//                                           onClick={() => {
//                                             if (!selected) {
//                                               onLabTestSelect(each);
//                                             } else {
//                                               handleRemoveLabTest(each.data.id);
//                                             }
//                                           }}
//                                         >
//                                           {each.data.name}
//                                         </Tag>
//                                       </Tooltip>
//                                     );
//                                   })}
//                                 {renderLabTestTags()}
//                               </div>
//                             </>
//                           }
//                         </>
//                       }
//                     </div>
//                   </div>
//                 )}

//                 {/* New Observations Section */}
//                 <div id="observations" ref={observationsRef} className="mb-4 border th-br-10 px-2 pb-2 w-100 shadow-sm">
//                   <div
//                     className="d-flex mb-1 justify-content-between align-items-center"
//                     onClick={() => toggleSubSection('observations')}
//                     style={{ cursor: 'pointer' }}
//                   >
//                     <SectionHeader
//                       title={"Observations"}
//                       icon={<i className="fas fa-eye"></i>}
//                       iconBgColor={"#6366F1"}
//                       iconColor={"#fff"}
//                     />
//                     <DownOutlined
//                       className={`rotate-icon ${activeSubSection === "observations" ? "open" : ""}`}
//                       style={{
//                         fontSize: "16px",
//                         marginRight: "8px",
//                       }}
//                     />
//                   </div>
//                   {activeSubSection !== 'observations' ?
//                     <>
//                       {/* Closed View */}
//                       <div className="d-flex gap-3 flex-wrap">
//                         {observations?.map((each, index) => (
//                           <Tag
//                             key={index + each}
//                             className="th-pointer my-1"
//                             style={{ cursor: "pointer", fontSize: "16px" }}
//                             closable={observations?.some(
//                               (item) => item == each || item?.value === each
//                             )}
//                             onClose={(e) => {
//                               e.preventDefault(); // prevents click bubbling to `onClick`
//                               const valueToRemove = each?.value || each;
//                               setObservations(observations.filter(
//                                 (item) => item !== valueToRemove && item?.value !== valueToRemove
//                               ));
//                             }}
//                             color={
//                               !observations?.some(
//                                 (item) =>
//                                   item == each?.value ||
//                                   item === each
//                               )
//                                 ? getRandomColor(index)
//                                 : ""
//                             }
//                             onClick={() => {
//                               if (
//                                 !observations?.some(
//                                   (item) =>
//                                     item == each?.value ||
//                                     item === each
//                                 )
//                               )
//                                 setObservations([...observations, each]);
//                             }}
//                           >
//                             {each}
//                           </Tag>
//                         ))}
//                       </div>
//                     </>
//                     :
//                     <>
//                       {/* Open View */}
//                       <div>
//                         <Input
//                           size="large"
//                           onChange={(e) => {
//                             setObservationField(e.target.value);
//                           }}
//                           onKeyPress={(e) => {
//                             if (
//                               e.key === "Enter" &&
//                               observationField?.length > 0
//                             ) {
//                               saveObservation(e);
//                             }
//                           }}
//                           value={observationField}
//                           placeholder="Write Observation here..."
//                           suffix={
//                             <Button
//                               type="primary"
//                               icon={<EnterOutlined />}
//                               className="th-12"
//                               size="small"
//                               onClick={saveObservation}
//                               hidden={observationField?.length == 0}
//                               style={{ pointerEvents: "auto" }}
//                             >
//                               Save
//                             </Button>
//                           }
//                         />
//                         <div className="th-12">
//                           Press enter to save!
//                         </div>
//                         <div className="d-flex gap-3 flex-wrap">
//                           {observations?.map((each, index) => (
//                             <Tag
//                               key={index}
//                               color={getRandomColor(index)}
//                               style={{ cursor: "pointer", fontSize: "16px" }}
//                               closable
//                               onClose={() => {
//                                 let arr = observations;
//                                 arr.splice(index, 1);
//                                 setObservations([...arr]);
//                               }}
//                             >
//                               {each}
//                             </Tag>
//                           ))}
//                           {observationTagList?.map((each) => (
//                             <Tag
//                               color="blue"
//                               style={{ cursor: "pointer", fontSize: "16px" }}
//                               className="mt-1"
//                               onClick={() => {
//                                 setObservations([...observations, each]);
//                               }}
//                             >
//                               {each}
//                             </Tag>
//                           ))}
//                         </div>
//                       </div>
//                     </>
//                   }
//                 </div>

//                 {/* Empty box */}
//                 <div style={{ height: "60vh" }}>
//                   <div className="mt-4">
//                     <Button
//                       onClick={handleSubmit}
//                       type="primary"
//                       icon={<SendOutlined />}
//                       block
//                       disabled={areAllEmrSettingsDisabled()}
//                     >
//                       Preview & Submit
//                     </Button>
//                   </div>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//       )}
//       <Modal
//         open={patientModal}
//         onCancel={() => {
//           if (!patient) {
//             navigate("/");
//           }
//           setPatientModal(false);
//         }}
//         style={{ top: "20px" }}
//         title={<h5>Select Patient</h5>}
//         footer={null}
//         centered={false}
//         className="th-full-screen-modal"
//         width={window.innerWidth > 1000 ? 700 : window.innerWidth - 10}
//       >
//         <div className="my-3">
//           <Input
//             onChange={(e) => {
//               setSearch(e.target.value);
//             }}
//             size="large"
//             placeholder="Search by contact"
//             suffix={
//               <Button
//                 className=""
//                 icon={<SearchOutlined />}
//                 onClick={() => handleSearchPatient({ contact: search })}
//                 type="primary"
//               >
//                 Search
//               </Button>
//             }
//           />
//         </div>
//         <Table
//           dataSource={patientList}
//           loading={patientLoading}
//           columns={columns}
//           pagination={{ pageSize: 6 }}
//         />
//       </Modal>
//       <Modal
//         open={historyModal}
//         onCancel={() => {
//           setHistoryModal(false);
//         }}
//         title={"Prescription History"}
//         width={window.innerWidth}
//         className="th-full-screen-modal"
//         footer={null}
//       >
//         {noData ? (
//           <Empty />
//         ) : (
//           <Collapse
//             bordered={false}
//             defaultActiveKey={[]}
//             expandIcon={({ isActive }) => (
//               <CaretRightOutlined rotate={isActive ? 90 : 0} />
//             )}
//             items={getHistoryItems(history)}
//           />
//         )}
//       </Modal>
//       <Drawer
//         title={"Add Drug"}
//         closable={false}
//         onClose={onAddNewDrugDrawerClose}
//         open={openDrawer}
//         maskClosable={false}
//         footer={[
//           <Button
//             className="mr-2"
//             onClick={onAddNewDrugDrawerClose}
//           >
//             Cancel
//           </Button>,
//           <Button type="primary" htmlType="submit" form="addDrugForm">
//             Submit
//           </Button>,
//         ]}
//       >
//         <Form
//           name="addDrugForm"
//           form={addNewDrugForm}
//           onFinish={addDrugHandler}
//           layout="vertical"
//         >
//           <Form.Item
//             label="Product Name"
//             placeholder="Product Name"
//             name="product_name"
//             rules={[{ required: true, message: "Please enter Product Name!" }]}
//           >
//             <Input type="text" />
//           </Form.Item>
//           <Form.Item
//             label="Manufacturer"
//             placeholder="Manufacturer"
//             name="manufacturer"
//             rules={[{ message: "Please enter Manufacturer !" }]}
//           >
//             <Input type="text" />
//           </Form.Item>
//           <Form.Item
//             label="Drug Form"
//             placeholder="Drug Form"
//             name="drug_form"
//             rules={[{ required: true, message: "Please enter Drug Form!" }]}
//           >
//             <Input type="text" />
//           </Form.Item>
//           <Form.Item
//             label="Composition Name"
//             placeholder="Composition Name"
//             name="composition_name"
//             rules={[
//               { required: true, message: "Please enter Composition Name!" },
//             ]}
//           >
//             <TextArea rows={3} />
//           </Form.Item>

//           <Form.Item
//             label="Shedule"
//             name="shedule"
//             rules={[{ message: "Please enter Shedule!" }]}
//           >
//             <Input type="text" />
//           </Form.Item>

//           <Form.Item
//             label="Therapeutic Class"
//             name="therapeutic_class"
//             rules={[{ message: "Please enter Therapeutic Class!" }]}
//           >
//             <Input type="text" />
//           </Form.Item>

//           <Form.Item
//             label="Prescription"
//             name="prescription"
//             rules={[{ message: "Please enter Prescription!" }]}
//           >
//             <Input type="text" />
//           </Form.Item>

//           <Form.Item
//             label="Route Of Administration"
//             name="route_of_administration"
//             rules={[
//               {
//                 message: "Please enter Route Of Administration!",
//               },
//             ]}
//           >
//             <Input type="text" />
//           </Form.Item>

//           <Form.Item
//             label="Intake"
//             name="intake"
//             rules={[{ message: "Please enter Intake!" }]}
//           >
//             <Input type="text" />
//           </Form.Item>

//           <Form.Item
//             label="Storage"
//             name="storage"
//             rules={[{ message: "Please enter Storage!" }]}
//           >
//             <Input type="text" />
//           </Form.Item>
//           {/*  */}
//         </Form>
//       </Drawer>
//       <Modal
//         open={showDetails}
//         title={null}
//         closeIcon={null}
//         onCancel={() => {
//           setShowDetails(false);
//         }}
//         footer={[
//           <Button
//             onClick={() => {
//               setShowDetails(false);
//             }}
//           >
//             Cancel
//           </Button>,
//           <Button
//             danger
//             onClick={() => {
//               vitalsForm.resetFields();
//             }}
//             icon={<DeleteOutlined />}
//           >
//             Clear
//           </Button>,
//           <Button htmlType="submit" form="vitalForm" type="primary">
//             Submit
//           </Button>,
//         ]}
//       >
//         <Form
//           id={"vitalForm"}
//           onFinish={updateVitals}
//           form={vitalsForm}
//           layout="vertical"
//         >
//           <div className="d-flex w-100 th-bg-grey-1 th-br-10 p-2">
//             <div className="">
//               {patient?.avatar ? (
//                 <Avatar size={60} src={patient?.avatar} />
//               ) : (
//                 <Avatar size={60} icon={<UserOutlined />} />
//               )}
//             </div>
//             <div className="d-flex justify-content-between">
//               <div className="px-3">
//                 <h6 className="m-0 text-capitalize">
//                   {[
//                     patient?.prefix ? mapPatientPrefix[patient?.prefix] : "",
//                     patient?.first_name ?? "",
//                     patient?.last_name ?? "",
//                   ]?.join(" ")}
//                 </h6>
//                 <div className="d-flex flex-column  alilgn-items-center ">
//                   <p className="m-0">
//                     Age :{" "}
//                     {patient?.dob ? calculateAge(patient?.dob) : patient?.age}{" "}
//                   </p>
//                   <p className="m-0 text-capitalize">Sex : {patient?.gender}</p>
//                 </div>
//               </div>
//               <div className="col-md-8">
//                 <Input
//                   className="w-100"
//                   value={vitalSign?.referred_by}
//                   onChange={(e) =>
//                     setVitalSign({ ...vitalSign, referred_by: e.target.value })
//                   }
//                   placeholder="Referred By"
//                 />
//               </div>
//             </div>
//           </div>

//           <div
//             style={{
//               maxHeight: "300px",
//               overflowY: "scroll",
//             }}
//             className="row align-items-center mt-3"
//           >
//             <div className="col-md-12">
//               <p className=" th-16 th-fw-500">Primary Sign</p>
//             </div>
            


//             <div className="col-md-6">
//   <Form.Item
//     label="Weight (Kg)"
//     name="weight"
//     rules={[
//       {
//         required: true,
//         message: "Please enter a valid positive number",
//       },
//       {
//         validator(_, value) {
//           if (value && value <= 0) {
//             return Promise.reject("Weight must be a positive number");
//           }
//           if (value && value > 700) {
//             return Promise.reject("Weight cannot be greater than 700");
//           }
//           return Promise.resolve();
//         },
//       },
//     ]}
//   >
//     <InputNumber className="w-100" min={1} max={700} />
//   </Form.Item>
// </div>

//             <div className="col-md-6">
//               <Form.Item
//                 name={"pulse"}
//                 label="Pulse(Heart beat / min)"
//                 rules={[
//                   {
//                     validator(_, value) {
//                       if (value && (value < 10 || value > 200)) {
//                         return Promise.reject(
//                           "Pulse should be between 10 & 200"
//                         );
//                       }
//                       return Promise.resolve();
//                     },
//                   },
//                 ]}
//               >
//                 <InputNumber className="w-100" />
//               </Form.Item>
//             </div>
//             <div className="col-md-6">
//               <Form.Item
//                 label="Systolic BP"
//                 name={"low_bp"}
//                 rules={[
//                   {
//                     validator(_, value) {
//                       if (value && (value < 50 || value > 300)) {
//                         return Promise.reject(
//                           "Systolic BP should be between 50 & 300"
//                         );
//                       }
//                       return Promise.resolve();
//                     },
//                   },
//                 ]}
//               >
//                 <InputNumber className="w-100" />
//               </Form.Item>
//             </div>
//             <div className="col-md-6">
//               <Form.Item
//                 label="Diastolic BP"
//                 name={"high_bp"}
//                 rules={[
//                   {
//                     validator(_, value) {
//                       if (value && (value < 25 || value > 200)) {
//                         return Promise.reject(
//                           "Diastolic BP should be between 25 & 200"
//                         );
//                       }
//                       return Promise.resolve();
//                     },
//                   },
//                 ]}
//               >
//                 <InputNumber className="w-100" />
//               </Form.Item>
//             </div>

//             <div className="col-md-6">
//               <Form.Item name={"temperature"} label="Body Temperature(°F)">
//                 <InputNumber className="w-100" />
//               </Form.Item>
//             </div>
//             <div className="col-md-6">
//               <Form.Item
//                 label="Respiratory Rate (Breaths/min)"
//                 name={"respiratory_rate"}
//                 rules={[
//                   {
//                     validator(_, value) {
//                       if (value && (value < 10 || value > 70)) {
//                         return Promise.reject(
//                           "Respiration rate should be between 10 & 70"
//                         );
//                       }
//                       return Promise.resolve();
//                     },
//                   },
//                 ]}
//               >
//                 <InputNumber className="w-100" />
//               </Form.Item>
//             </div>
           
//             <div className="col-md-6">
//   <Form.Item
//     label="Height"
//     name="height"
//     rules={[
//       {
//         validator: (_, value) => {
//           if (value === undefined || value === null || value === "") {
//             return Promise.reject("Please enter a valid positive number");
//           }
//           if (value <= 0) {
//             return Promise.reject("Height must be a positive number");
//           }
//           return Promise.resolve();
//         },
//       },
//     ]}
//   >
//     <InputNumber className="w-100" min={1} />
//   </Form.Item>
// </div>


// <div className="col-md-6">
//   <Form.Item
//     label="Height Unit"
//     name="height_unit"
//     initialValue="feet"
//   >
//     <Select className="w-100" defaultValue="feet">
//       <Select.Option value="feet">feet</Select.Option>
//       <Select.Option value="cm">cm</Select.Option>
//       <Select.Option value="m">m</Select.Option>
//     </Select>
//   </Form.Item>
// </div>

//             <div className="col-md-6">
//               <Form.Item name={"menstrual"} label="Menstrual cycle(/MC)">
//                 <InputNumber className="w-100" />
//               </Form.Item>
//             </div>
//             <div className="col-md-6">
//               <Form.Item
//                 name={"glucose_level"}
//                 label="Blood Glucose level(mg/dL)"
//               >
//                 <InputNumber className="w-100" />
//               </Form.Item>
//             </div>
//             <div className="col-md-6">
//               <Form.Item name={"blood_group"} label="Blood Group">
//                 <Select allowClear placeholder="Blood Group" className="w-100">
//                   <Select.Option value="a+">A+</Select.Option>
//                   <Select.Option value="a-">A-</Select.Option>
//                   <Select.Option value="b+">B+</Select.Option>
//                   <Select.Option value="b-">B-</Select.Option>
//                   <Select.Option value="o+">O+</Select.Option>
//                   <Select.Option value="o-">O-</Select.Option>
//                   <Select.Option value="ab+">AB+</Select.Option>
//                   <Select.Option value="ab-">AB-</Select.Option>
//                 </Select>
//               </Form.Item>
//             </div>
//             <div className="col-md-6">
//               <Form.Item label="Allergy" name="allergy">
//                 <Input className="w-100" placeholder="Allergy" />
//               </Form.Item>
//             </div>

//             <div className="col-md-6">
//               <Form.Item name="medical_history" label="Medical History">
//                 <Space.Compact className="w-100">
//                   <Input
//                     value={medicalHistoryInput}
//                     onChange={(e) => {
//                       setMedicalHistoryInput(e.target.value);
//                     }}
//                   />
//                   <Button
//                     onClick={() => {
//                       if (!medicalHistoryInput) {
//                         return;
//                       }
//                       setVitalSign({
//                         ...vitalSign,
//                         medical_history:
//                           vitalSign?.medical_history == null
//                             ? `${medicalHistoryInput}`
//                             : `${vitalSign?.medical_history},${medicalHistoryInput}`,
//                       });
//                       setMedicalHistoryInput("");
//                     }}
//                     // size="large"
//                     type="primary"
//                   >
//                     Add
//                   </Button>
//                 </Space.Compact>
//                 <div className="d-flex flex-wrap gap-3">
//                   {vitalSign?.medical_history
//                     ?.split(",")
//                     ?.map((item, index) => {
//                       return (
//                         <Tag
//                           key={item}
//                           color="#7594D1"
//                           closable
//                           className="my-2"
//                           onClose={(e) => {
//                             let updatedMedicalHistoryList =
//                               vitalSign?.medical_history
//                                 ?.split(",")
//                                 ?.filter((each) => each != item);

//                             setVitalSign({
//                               ...vitalSign,
//                               medical_history:
//                                 updatedMedicalHistoryList?.length > 0
//                                   ? updatedMedicalHistoryList?.join(",")
//                                   : null,
//                             });
//                           }}
//                           style={{
//                             display: "flex",
//                             justifyContent: "space-between",
//                             alignItems: "center",
//                           }}
//                         >
//                           {item}
//                         </Tag>
//                       );
//                     })}
//                 </div>
//               </Form.Item>
//             </div>
//           </div>
//         </Form>
//       </Modal>


//       <AnatomyDrawer
//         showAnatomyDrawer={showAnatomyDrawer}
//         setShowAnatomyDrawer={setShowAnatomyDrawer}
//       />
//       <TemplateDrawer
//         open={templateDrawer}
//         onClose={() => {
//           setTemplateDrawer(false);
//         }}
//         handleSelectTemplate={handleSelectTemplate}
//       />
    
//                 <Modal
//             open={followUpDateModal}
//             title={
//               <div className="d-flex justify-content-between align-items-center">
//                 <div>Select Follow Up Date</div>
//                 <CloseOutlined 
//                   onClick={() => setFollowUpDateModal(false)}
//                   style={{ cursor: 'pointer' }}
//                 />
//               </div>
//             }
//             closable={false}
//             footer={null}
//           >
//             <Calendar
//   onChange={(e) => {
//     // Only allow future dates
//     if (e.isAfter(dayjs())) {
//       setSelectedDate(e);
//       setFollowUpDateModal(false);
//     } else {
//       message.error("Please select a future date");
//     }
//   }}
//   fullscreen={false}
//   disabledDate={(current) => {
//     // Disable past dates
//     return current && current < dayjs().startOf('day');
//   }}
// />
//           </Modal>
//       {limitExceedModal && (
//         <LimitExceedModal
//           open={limitExceedModal}
//           onClose={() => {
//             setLimitExceedModal(false);
//           }}
//         />
//       )}
//       {paymentModal && (
//         <PaymentModal
//           open={paymentModal}
//           onClose={() => setPaymentModal(false)}
//           appointment={JSON.parse(sessionStorage.getItem("appointmentDetails")) || location?.state?.appointmentDetails}
//           successCallBack={() => { }}
//         // showAppointmentType={details?.is_clinic_booking}
//         />
//       )}
//       <PostPrescriptionGenerationModal
//         open={prescriptionGeneratedModal}
//         handleNavigatePostCompletion={handleNavigatePostCompletion}
//       />
//       <SymptomSeverityModal
//         modalData={symptomSeverityModalData}
//         onClose={() => {
//           setSymptomSeverityModalData((prev) => ({
//             open: false,
//             symptom: null,
//             symptomData: null,
//             severityData: {
//               note: "",
//               facing_since: "",
//               severity: "",
//             },
//           }));
//         }}
//         setSymptomSeverityData={setSymptomSeverityData}
//         onDeleteSymptom={() => {
//           handleRemoveSymptoms(
//             symptomSeverityModalData?.symptom
//           );
//           setPrefilledObservations(
//             prefilledObservations?.filter(
//               (e) =>
//                 e?.data?.symptomes_fk !==
//                 symptomSeverityModalData?.symptom?.id
//             )
//           );
//           setPrefilledDiagnosis(
//             prefilledDiagnosis?.filter(
//               (e) =>
//                 e?.data?.symptomes_fk !==
//                 symptomSeverityModalData?.symptom?.id
//             )
//           );
//         }}
//       />
//       <Modal
//         open={medicineNameModal}
//         onCancel={() => {
//           setMedicineNameModal(false);
//         }}
//         title={
//           <div className="pr-5 d-flex justify-content-between align-items-center">
//             <div className="mr-3">Save Medicine Template</div>
//           </div>
//         }
//         okText="Save"
//         okButtonProps={{
//           htmlType: "submit",
//           form: "templateForm",
//           type: "primary",
//           loading: medicineTemplateLoading,
//         }}
//       >
//         <Form
//           layout="vertical"
//           form={medicineTemplateForm}
//           id="templateForm"
//           onFinish={({ title }) => {
//             console.log("OnFinish called with title:", title);
//             console.log("Form values:", medicineTemplateForm.getFieldsValue());
//             saveAsMedicineTemplate(title);
//           }}
//           onFinishFailed={(errorInfo) => {
//             console.log("Form validation failed:", errorInfo);
//             console.log("Form values on failure:", medicineTemplateForm.getFieldsValue());
//           }}
//           onValuesChange={(changedValues, allValues) => {
//             console.log("Form values changed:", changedValues, allValues);
//             console.log("Form values:", medicineTemplateForm.getFieldsValue());
//           }}
//         >
//           <Form.Item
//             name="title"
//             label="Save As"
//             rules={[{ required: true, message: "Title is required" }]}
//           >
//             <Input 
//               placeholder="Name of the Complaint, Symptoms, Disease, Disorder" 
//               className="w-100"
//               onPressEnter={(e) => {
//                 e.preventDefault();
//                 medicineTemplateForm.submit();
//               }}
//             />
//           </Form.Item>
//         </Form>
  
//       </Modal>
//       {showMedicineGroup && (
//         <MedicineTemplateDrawer
//           open={showMedicineGroup}
//           onClose={() => setShowMedicineGroup(false)}
//           handleSelectTemplate={handleSelectMedicineTemplate}
//           selectedMedicineGroups={selectedMedicineGroup}
//         />
//       )}
//     </div>
//   );
// }
// export default PrescriptionModel;






import {
  CalendarOutlined,
  CaretRightOutlined,
  CloseCircleFilled,
  CloseOutlined,
  DeleteOutlined,
  DollarCircleOutlined,
  EditOutlined,
  EnterOutlined,
  FilePdfOutlined,
  HistoryOutlined,
  InfoCircleOutlined,
  LeftOutlined,
  LogoutOutlined,
  PlusOutlined,
  RightOutlined,
  SearchOutlined,
  SendOutlined,
  YoutubeFilled,
  PhoneOutlined,
  MailOutlined,
  ArrowRightOutlined,
  RightCircleFilled,
  DownOutlined,
  SettingOutlined
} from "@ant-design/icons";

import {
  Input,
  Button,
  Select,
  Tag,
  Divider,
  AutoComplete,
  Upload,
  message,
  InputNumber,
  Form,
  Modal,
  Table,
  Space,
  Image,
  Collapse,
  Empty,
  Drawer,
  Tooltip,
  Spin,
  Card,
  Calendar,
  Popconfirm,
  Steps,
  Col,
  Switch,
} from "antd";

import { UploadOutlined, UserOutlined } from "@ant-design/icons";
import axios from "axios";
import React, { useEffect, useState, useRef, useCallback } from "react";
import dayjs from "dayjs";
import { now, add, format } from "../../utils/timeProvider";
import { Avatar } from "antd";
import { useData } from "../../../context/data-context";
import PrescriptionPreview from "./PrescriptionPreview/index";

import PdfImg from "../../assest/images/pdf.png";
import { useLocation, useNavigate } from "react-router-dom";
import moment from "moment";
import { validateSection as validateSectionModule, validateAllSections, validateStep as validateStepModule } from "./validateSection";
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
import { followupOptions, mapPatientPrefix } from "../../utils/constants";
import calculateAge from "../../utils/calculateAge";
import SectionHeader from "./components/SectionHeader";
import PrescriptionStep from "./components/PrescriptionStep";
import MedicineTemplateDrawer from "../../component/MedicineTemplateDrawer";
import { DragDropContext, Droppable, Draggable } from "react-beautiful-dnd";
import MedicineTableHeader from "./components/MedicineTableHeader";
import { getPrescriptionDraft, createPrescriptionDraft, updatePrescriptionDraft } from "../../services/prescriptionDraft";

function PrescriptionModel() {
  const [form] = Form.useForm();
  const [addNewDrugForm] = Form.useForm();
  const [medicineTemplateForm] = Form.useForm();
  const [vitalsForm] = Form.useForm();
  // Ref to avoid TDZ when building payload before state is declared
  const investigationsStateRef = useRef([]);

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
  const [activeSection, setActiveSection] = useState('clinic-notes'); // Track active section for nav highlighting
  const [activeSubSection, setActiveSubSection] = useState('complaints');
  const [patientModal, setPatientModal] = useState(false);
  const [search, setSearch] = useState();
  const [patientList, setPatientList] = useState([]);
  const [patientLoading, setPatientLoading] = useState();
  const [submitLoading, setSubmitLoading] = useState(false);
  const [previewModal, setPreviewModal] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [historyModal, setHistoryModal] = useState(false);
  const [history, setHistory] = useState([]);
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
  const [emrSettingsError, setEmrSettingsError] = useState(false);

  const [adviceSuggestionsEnabled, setAdviceSuggestionsEnabled] = useState(true);

  // Ref for scroll container
  const scrollContainerRef = useRef(null);

  // Section refs
  const clinicNotesRef = useRef(null);
  const medicinesRef = useRef(null);
  const followUpRef = useRef(null);
  const diagnosticRef = useRef(null);
  const investigationsRef = useRef(null);
  const observationsRef = useRef(null); // New observations section ref

  // Subsection refs for Clinic Notes
  const complaintsRef = useRef(null);
  const summaryRef = useRef(null);
  const diagnosisRef = useRef(null);
  const findingsRef = useRef(null); // Renamed from observationRef

  // Subsection refs for Medicines
  const medicineListRef = useRef(null);
  const medicineNotesRef = useRef(null);
  const medicineSearchRef = useRef(null);

  // Subsection refs for Follow Up
  const followUpDateRef = useRef(null);
  const adviceRef = useRef(null);
  const instructionsRef = useRef(null);

  // Subsection refs for Diagnostic
  const diagnosticTestsRef = useRef(null);

  // Findings search state
  const [findingsSearchField, setFindingsSearchField] = useState("");
  const [findingsSearchOptions, setFindingsSearchOptions] = useState([]);
  const [findingsSearchLoading, setFindingsSearchLoading] = useState(false);

  // Observations state
  const [observationField, setObservationField] = useState("");
  const [observations, setObservations] = useState([]);
  const [observationFile, setObservationFile] = useState([]);
  const [observationTagList, setObservationTagList] = useState([]);

  const validateSymptomInput = (input) => {
    // Allow alphanumeric, spaces, commas, periods, and basic punctuation
    const validRegex = /^[a-zA-Z0-9\s.,!?()-]*$/;
    return validRegex.test(input);
  };

  // Helper function to safely check EMR settings
  const getEmrSetting = (section, property = 'show', defaultValue = true) => {
    if (emrSettingsLoading) return defaultValue;
    return emrSettings?.[section]?.[property] ?? defaultValue;
  };

  // Function to scroll to section
  const scrollToSection = (sectionId, subsectionId = null) => {
    setActiveSection(subsectionId || sectionId);

    // Map section IDs to their corresponding refs
    const sectionRef = {
      'clinic-notes': clinicNotesRef,
      'medicines': medicinesRef,
      'investigations': investigationsRef,
      'follow-up': followUpRef,
      'diagnostic': diagnosticRef,
      'observations': observationsRef, // Add new section ref
      // Subsections under Clinic Notes
      'complaints': complaintsRef,
      'summary': summaryRef,
      'diagnosis': diagnosisRef,
      'findings': findingsRef, // Updated from observationRef
      // Subsections under Medicines
      'medicine-list': medicineListRef,
      'medicine-notes': medicineNotesRef,
      // Subsections under Follow Up
      'followup-date': followUpDateRef,
      'advice': adviceRef,
      'instructions': instructionsRef,
      // Subsections under Diagnostic
      'diagnostic-tests': diagnosticTestsRef
    }[subsectionId || sectionId];

    if (sectionRef && sectionRef.current) {
      sectionRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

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

      // Don't show error message for 404 (settings not found) as it's expected for new doctors
      if (error?.response?.status !== 404) {
        message.error("Failed to fetch EMR settings");
      }

      // Set default EMR settings if fetch fails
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

  // Fetch EMR settings on component mount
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

  // Intersection Observer to update active section based on scroll position
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        // Find the first visible section - top-most in viewport
        const visibleEntry = entries.find(entry => entry.isIntersecting);

        if (visibleEntry) {
          setActiveSection(visibleEntry.target.id);
        }
      },
      {
        root: scrollContainerRef.current,
        rootMargin: '-5px 0px -95% 0px', // Heavily biased toward the top of viewport
        threshold: 0.01 // Trigger with minimal visibility
      }
    );

    // Observe all section elements
    const sections = [
      clinicNotesRef.current,
      medicinesRef.current,
      investigationsRef.current,
      followUpRef.current,
      diagnosticRef.current,
      observationsRef.current, // Add new section ref
      // Subsections under Clinic Notes
      complaintsRef.current,
      summaryRef.current,
      diagnosisRef.current,
      findingsRef.current, // Updated from observationRef
      // Subsections under Medicines
      medicineListRef.current,
      medicineNotesRef.current,
      // Subsections under Follow Up
      followUpDateRef.current,
      adviceRef.current,
      instructionsRef.current,
      // Subsections under Diagnostic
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
  }, [patient]); // Add dependencies as needed

  // Rest of the existing state variables
  const [vitalSign, setVitalSign] = useState({
    weight: "",
    high_bp: "",
    low_bp: "",
    temperature: "",
    pulse: "",
    respiratory_rate: "",
    height: "",
    height_unit: "feet",
    menstrual: "",
    glucose_level: "",
    blood_group: "",
    referred_by: "",
    medical_history: "",
    allergy: "",
    spo2: "",
  });
  const [medicineTemplates, setMedicineTemplates] = useState([]);
  const [templateSelected, setTemplateSelected] = useState(false);
  const [medicalHistoryInput, setMedicalHistoryInput] = useState("");
  const [newSymptom, setNewSymptom] = useState();
  const [symptomFieldValue, setSymptomFieldValue] = useState("");
  const [symptomLoading, setSymptomLoading] = useState(false);
  const [symptomOptions, setSymptomOptions] = useState([]);
  const [symptoms, setSymptoms] = useState([]);
  const [symptomsTagList, setSymptomsTagList] = useState([]);
  const [prefilledDiagnosis, setPrefilledDiagnosis] = useState([]);
  const [prefilledObservations, setPrefilledObservations] = useState([]);

  const [symptomFile, setSymptomsFile] = useState([]);

  const [summaryField, setSummaryField] = useState("");
  const [summaries, setSummaries] = useState([]);
  const [summaryTagList, setSummaryTagList] = useState([]);
  const [summaryFile, setSummaryFile] = useState([]);

  const [findingsField, setFindingsField] = useState(""); // Renamed from observationField
  const [findings, setFindings] = useState([]); // Renamed from observations
  const [findingsTagList, setFindingsTagList] = useState([]); // Renamed from observationTagList
  const [findingsFile, setFindingsFile] = useState([]); // Renamed from observationFile

  const [newDiagnosis, setNewDiagnosis] = useState();
  const [diagnosisField, setDiagnosisField] = useState("");
  const [diagnosisLoading, setDiagnosisLoading] = useState(false);
  const [diagnosis, setDiagnosis] = useState([]);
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
  const [medicineSearching, setMedicineSearching] = useState(false);
  const [rowCount, setRowCount] = useState(0);

  const [files, setFiles] = useState([]);

  const [adviceField, setAdviceField] = useState("");
  const [advice, setAdvice] = useState([]);
  const [adviceTagList, setAdviceTagList] = useState([]);
  const [adviceFile, setAdviceFile] = useState([]);

  const [instructionField, setInstructionField] = useState("");
  const [instruction, setInstruction] = useState([]);
  const [instructionTagList, setInstructionTagList] = useState([]);
  const [instructionFile, setInstructionFile] = useState([]);

  const [labTestRowCount, setLabTestRowCount] = useState(0);
  const [labTestFieldValue, setLabTestFieldValue] = useState("");
  const [labTestOptions, setLabTestOptions] = useState([]);
  const [labTest, setLabTest] = useState([]);

  // Symptom severity modal state (must be declared before buildDraftPayload uses it)
  const [symptomSeverityData, setSymptomSeverityData] = useState({});
  const [symptomSeverityModalData, setSymptomSeverityModalData] = useState({
    open: false,
    symptom: null,
    symptomData: {
      label: "",
    },
  });
  // Toggle to enable/disable symptom severity popup
  const [enableSymptomPopup, setEnableSymptomPopup] = useState(true);

  // Follow-up state (must be declared before buildDraftPayload uses them)
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedFollowUp, setSelectedFollowUp] = useState(null);
  const [days, setDays] = useState(7);
  const [followupNote, setFollowupNote] = useState("");

  // ---------------- Draft state & helpers ----------------
  // Lightweight flags for draft lifecycle
  const [hasRemoteDraft, setHasRemoteDraft] = useState(false);

  const doctorId = dataValue?.dataState?.selectedDoctor;
  const patientId = patient?.id || JSON.parse(sessionStorage.getItem('patientData'))?.id;

  const todayKey = dayjs().format('YYYY-MM-DD');
  const draftStorageKey = doctorId && patientId
    ? `prescription_draft_${doctorId}_${patientId}_${todayKey}`
    : null;

  // Build payload matching backend shape
  const buildDraftPayload = useCallback(() => {
    try {
      const medicineIdsFromState = Array.isArray(prescriptionIds) && prescriptionIds.length
        ? prescriptionIds.filter(Boolean)
        : (Array.isArray(prescription) ? prescription.map(m => m?.id).filter(Boolean) : []);

      const selectedFUOption = Array.isArray(followupOptions)
        ? followupOptions.find(o => String(o?.value) === String(selectedFollowUp))
        : null;
      const nextFollowUpStr = (selectedFollowUp === -1 && selectedDate)
        ? `On ${dayjs(selectedDate).format("DD MMM YYYY")}`
        : (selectedFUOption?.label
          ? `After ${selectedFUOption.label}`
          : (typeof days === 'number' && days > 0 ? `After ${days} days` : ''));

      const payload = {
        doctor: doctorId,
        patient: patientId,
        // Include appointment context for backend linkage
        appointment: patient?.appointment_id,
        appointment_number: patient?.appointment_number,
        // Medicines
        medicine: medicineIdsFromState,
        prescription_ids: medicineIdsFromState, // mirror for frontend
        // Backend-expectation: medicine_json is an array of lightweight rows
        medicine_json: (Array.isArray(prescription)
          ? prescription.map(m => ({
              name: m?.drug_name || m?.product_name || '',
              composition_name: m?.composition_name || '',
              duration: `${m?.durationNumber ?? ''} ${m?.duration ?? ''}`.trim()
            }))
          : []),
        // Compatibility: also send full medicine rows at top level aliases some backends expect
        medicine_details: (Array.isArray(prescription) ? prescription : []),
        medicine_data: (Array.isArray(prescription) ? prescription : []),
        // Symptoms & Diagnosis
        symptoms: (selectedSymptoms || []).map(e => e?.id).filter(Boolean),
        // Additional symptom fields for backend compatibility and draft restore
        symptom_ids: (selectedSymptoms || []).map(e => e?.id).filter(Boolean),
        symptom_file: (symptomFile || []),
        // Human-readable with severity (used for preview/printing)
        symptom_with_severity: (selectedSymptoms || []).map(each => {
          const id = each?.id;
          const severityData = id != null ? symptomSeverityData?.[id] : undefined;
          const name = each?.symptomes || each?.label || each?.name || '';
          if (!severityData) return name;
          const sinceStr = severityData?.facing_since
            ? `Suffering since ${severityData.facing_since} days`
            : '';
          const sev = severityData?.severity || '';
          const note = severityData?.note ? `Note: ${severityData.note}` : '';
          const parts = [sinceStr, sev, note].filter(Boolean).join(', ');
          return parts ? `${name} (${parts})` : name;
        }),
        // Backend contract: send compact severity array too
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
        // Keep full map as well for internal use/hydration
        symptom_severity_data: symptomSeverityData || {},
        diagnosis: (selectedDiagnosis || []).map(e => e?.id).filter(Boolean),
        diagnosis_ids: (selectedDiagnosis || []).map(e => e?.id).filter(Boolean),
        diagnosis_names: (selectedDiagnosis || []).map(e => e?.symptomes || e?.value || e?.name || e?.label || '').filter(Boolean),
        // Frontend mirrors (normalized for backend and reliable hydration)
        symptoms_data: (selectedSymptoms || []).map(each => ({
          id: each?.id,
          symptoms: each?.symptomes || each?.label || each?.name || ''
        })).filter(s => s.id),
        diagnosis_data: (selectedDiagnosis || []).map(each => ({
          id: each?.id,
          symptoms: each?.symptomes || each?.label || each?.name || ''
        })).filter(s => s.id),
        observation: [],
        observation_str: [findings || []], // Updated from observations
        summary: (summaries || []).join(" "),
        // Lab tests (and diagnostics alias for backend compatibility)
        lab_test: (labTest || []).map(e => e?.id).filter(Boolean),
        lab_test_data: (labTest || []),
        diagnostics: (labTest || []).map(e => e?.id).filter(Boolean),
        diagnostics_data: (labTest || []),
        // Advice & Instructions
        advice: (advice || []).join(", "),
        advice_list: (advice || []),
        instruction: (instruction || []).join(", "),
        instruction_list: (instruction || []),
        // Follow up fields
        next_follow_up: nextFollowUpStr,
        // Structured follow-up for accurate hydration
        follow_up_selection: {
          type: selectedFollowUp === -1 ? 'date' : 'preset',
          value: selectedFollowUp,
          label: selectedFollowUp === -1 && selectedDate
            ? dayjs(selectedDate).format("DD MMM YYYY")
            : (selectedFUOption?.label || (typeof days === 'number' ? `${days} days` : '')),
          date: selectedFollowUp === -1 && selectedDate ? dayjs(selectedDate).toISOString() : null,
          days: typeof days === 'number' ? days : null
        },
        followup_note: followupNote || '',
        // Persist investigations (only rows with a parameter) - backend may expect 'investigation' or other alias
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
        // Frontend mirror for investigations to hydrate as-is
        investigations_data: (investigationsStateRef.current || []),
      };
      console.debug('[Draft] buildDraftPayload', payload);
      return payload;
    } catch (e) {
      console.warn('Failed to build draft payload', e);
      return null;
    }
  }, [doctorId, patientId, patient, prescriptionIds, medicinalNote, prescription, selectedSymptoms, selectedDiagnosis, findings, summaries, labTest, advice, instruction, days, selectedDate, followupNote, symptomSeverityData, symptomFile]); // Updated from observations

  // Hydrate UI state from a draft object (best-effort)
  const hydrateFromDraft = useCallback((draft) => {
    if (!draft) return;
    try {
      console.info('[Draft] hydrateFromDraft -> incoming draft', draft);
      // Medicines (prefer full rows if present: medicine_json.details, medicine_details, medicine_data; then IDs)
      const details = (Array.isArray(draft?.medicine_json?.details) && draft.medicine_json.details.length)
        ? draft.medicine_json.details
        : (Array.isArray(draft.medicine_details) && draft.medicine_details.length)
          ? draft.medicine_details
          : (Array.isArray(draft.medicine_data) && draft.medicine_data.length)
            ? draft.medicine_data
            : null;
      if (Array.isArray(details)) {
        // Prefer exact restore of prescription rows
        setPrescription(details.map(m => ({
          // Support both our client row shape and backend medicine_data shape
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

      // Symptoms and diagnosis: hydrate from full data when available, else fallback to ids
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
      if (Array.isArray(draft.observation_str)) {
        const flat = draft.observation_str.flat().filter(Boolean);
        setFindings(flat); // Updated from setObservations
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
      const noteStr = typeof draft.followup_note === 'string' ? draft.followup_note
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
  const load = async () => {
    if (!doctorId || !patientId) return;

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
      } catch { /* noop */ }
    }
  };

  useEffect(() => {
    if (doctorId && patientId) {
      load();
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
      try { localStorage.setItem(draftStorageKey, JSON.stringify(payload)); } catch {}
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
      try { localStorage.removeItem(draftStorageKey); } catch {}
    }
    setHasRemoteDraft(false);
  }, [draftStorageKey]);

  // Manual save (UI) lock and handler
  const [savingDraft, setSavingDraft] = useState(false);
  const savingDraftRef = useRef(false);
  const handleSaveDraftClick = useCallback(async () => {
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

  // Investigation System State
  const [investigations, setInvestigations] = useState([{
    id: Date.now(),
    parameter: '',
    result: '',
    unit: '',
    ref_range: '',
    isNewParameter: true,
    backendId: null
  }]);

  // Keep ref in sync
  useEffect(() => {
    investigationsStateRef.current = investigations;
  }, [investigations]);
  const [allInvestigationTemplates, setAllInvestigationTemplates] = useState([]);
  const [investigationOptions, setInvestigationOptions] = useState([]);

  const [openDrawer, setOpenDrawer] = useState(false);

  const [mostUsedSymptoms, setMostUsedSymptoms] = useState([]);
  const [mostUsedLabTests, setMostUsedLabTests] = useState([]);

  const [medicineSerchValue, setMedicineSerchValue] = useState("");

  const [showAnatomyDrawer, setShowAnatomyDrawer] = useState(false);
  const [nameModal, setNameModal] = useState(false);
  const [medicineNameModal, setMedicineNameModal] = useState(false);
  const [templateLoading, setTemplateLoading] = useState(false);
  const [templateAdded, setTemplateAdded] = useState(false);

  const [limitExceedModal, setLimitExceedModal] = useState(false);
  const [prescriptionGeneratedModal, setPrescriptionGeneratedModal] =
    useState(false);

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
    setActiveSubSection(prev => prev === sectionName ? null : sectionName);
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
    let observationValues = template?.observation_str?.flat();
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
        frequency: each?.additional?.frequency,
        frequency_obj: each?.additional?.frequency_obj,
        Intake: each?.additional?.Intake,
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
        frequency: each?.additional?.frequency,
        frequency_obj: each?.additional?.frequency_obj,
        Intake: each?.additional?.Intake,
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
      setVitalSign({
        weight: res.data?.weight,
        high_bp: res.data?.high_bp,
        low_bp: res.data?.low_bp,
        temperature: res.data?.temperature,
        pulse: res.data?.pulse,
        respiratory_rate: res.data?.respiratory_rate,
        height: res.data?.height,
        height_unit: res.data?.height_unit || "feet",
        menstrual: res.data?.menstrual,
        glucose_level: res.data?.glucose_level,
        blood_group: res.data?.blood_group,
        referred_by: res.data?.referred_by ?? null,
        medical_history: res.data?.medical_history ?? null,
        allergy: res.data?.allergy ?? null,
        spo2: res.data?.spo2 ?? null,
      });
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

  const handleSearch = (searchText) => {
    setMedicineSearching(true);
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
        setMedicineSearching(false);
      });
  };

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
const isDrugDuplicate = (newDrug, existingDrugs) => {
  return existingDrugs.some(drug => {
    const sameName = (drug.drug_name || '').toLowerCase() === (newDrug.drug_name || '').toLowerCase();
    const sameType = (drug.type || '').toLowerCase() === (newDrug.type || '').toLowerCase();
    const sameComposition = (drug.composition_name || '').toLowerCase() === (newDrug.composition_name || '').toLowerCase();
    return sameName && sameType && sameComposition;
  });
};

// Update the onMedicineSelect function
const onMedicineSelect = (selectedValue, selectedDrug) => {
  setMedicineSerchValue("");
  setValue(selectedValue);
  const selId = selectedDrug?.data?.id;
  
  // Create the new drug object
  const newDrug = {
    id: selId,
    drug_name: selectedValue,
    type: selectedDrug?.data?.drug_form,
    composition_name: selectedDrug?.data?.composition_name,
    number_of_tablets: null,
    frequency: selectedDrug?.data?.additional?.frequency,
    frequency_obj: selectedDrug?.data?.additional?.frequency_obj,
    Intake: selectedDrug?.data?.additional?.Intake,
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
};

// Update the addDrugHandler function
const addDrugHandler = async (values) => {
  const { selectedBranch } = dataValue?.dataState;
  const formData = new FormData();
  Object.keys(values)?.map((key, index) => {
    if (values[key] === undefined) {
      values[key] = null;
    } else {
      if (key == "product_name" || key == "drug_form")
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
      frequency: res?.data?.additional?.frequency,
      frequency_obj: res?.data?.additional?.frequency_obj,
      Intake: res?.data?.additional?.Intake,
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
};

  const handleRemovePrescrip = (index) => {
    const updatedRowStates = [...prescription];
    updatedRowStates.splice(index, 1);
    setPrescription(updatedRowStates);
    setSelectedMedicineGroup([]);
    const updatedPresId = [...prescriptionIds];
    updatedPresId.splice(index, 1);
    setPrescriptionIds(updatedPresId);
    setRowCount(rowCount - 1);
  };

  useEffect(() => {
    handleSearch();
  }, []);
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

  const handleFindingsSearch = async (searchText) => {
    if (!selectedDoctor) return;
    
    setFindingsSearchLoading(true);
    try {
      const response = await axios.get(`https://apidemo.welldonehealth.in/apiV1/symptomes-catlog/`, {
        params: {
          frequent: true,
          doctor_id: selectedDoctor,
          is_observation: true,
          search: searchText
        }
      });
      
      const options = response?.data?.map((each) => ({
        value: each?.symptomes,
        data: each,
      }));
      
      setFindingsSearchOptions(options);
    } catch (err) {
      console.error("Error fetching findings search results:", err);
      setFindingsSearchOptions([]);
    } finally {
      setFindingsSearchLoading(false);
    }
  };

  const onFindingsSearchSelect = (selectedValue, selectedObj) => {
    // Check if finding already exists by ID
    const findingExists = findings.some(
      finding => finding.id === selectedObj?.data?.id
    );
    
    // Check if finding already exists by name (case-insensitive)
    const findingNameExists = findings.some(
      finding => finding.toLowerCase() === selectedValue.toLowerCase()
    );
    
    if (findingExists || findingNameExists) {
      message.info('Finding already added');
      setFindingsSearchField("");
      setFindingsSearchOptions([]);
      return;
    }
    
    // Add the finding if it's not a duplicate
    setFindings([...findings, selectedValue]);
    setFindingsSearchField("");
    setFindingsSearchOptions([]);
  };

const handleSymptomSearch = (searchText) => {
  setSymptomLoading(true);
  axios
    .get(
      `apiV1/symptomes-catlog/?search=${searchText}&branch=${dataValue?.dataState?.selectedBranch}`
    )
    .then((res) => {
      // Get all symptoms from API response
      const apiSymptoms = res?.data
        ?.filter((e) => !e.is_diagnosis && !e.is_observation)
        ?.map((each) => {
          return {
            value: each?.symptomes,
            data: each,
          };
        });

      // Check if search text exactly matches any already selected symptom
      const exactSelectedMatch = selectedSymptoms.find(
        s => s.symptomes.toLowerCase() === searchText.toLowerCase()
      );

      // Check if search text exactly matches any API symptom
      const exactApiMatch = apiSymptoms.find(
        s => s.value.toLowerCase() === searchText.toLowerCase()
      );

      let options = [];

      // If there's an exact match in selected symptoms, add it as first option
      if (exactSelectedMatch) {
        options.push({
          value: exactSelectedMatch.symptomes,
          data: exactSelectedMatch,
          isSelected: true,
          isExactMatch: true
        });
      }
      // If there's an exact match in API but not selected, add it as first option
      else if (exactApiMatch) {
        options.push({
          ...exactApiMatch,
          isExactMatch: true
        });
      }

      // Add all API symptoms that are not already selected and not the exact match
      const filteredApiSymptoms = apiSymptoms.filter(s => {
        // Skip if this symptom is already selected
        if (selectedSymptoms.some(sel => sel.id === s.data.id)) {
          return false;
        }
        // Skip if this is the exact match we already added
        if (exactApiMatch && s.data.id === exactApiMatch.data.id) {
          return false;
        }
        return true;
      });

      options = [...options, ...filteredApiSymptoms];
      setSymptomOptions(options);
    })
    .catch((err) => console.log(err))
    .finally(() => {
      setSymptomLoading(false);
    });
};

const onSymptomSelect = (selectedValue, selectedObj) => {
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
};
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

  const handleRemoveSymptoms = (id) => {
    setSelectedSymptoms(selectedSymptoms?.filter((each) => each?.id != id));
  };

  const handleRemoveDiagnosis = (index) => {
    const updatedRowStates = selectedDiagnosis;
    setSelectedDiagnosis(updatedRowStates?.filter((e) => e.id != index));
  };
  const handleDiagnosisSearch = (params = {}) => {
    setDiagnosisLoading(true);
    axios
      .get(`apiV1/symptomes-catlog/`, { params: { ...params } })
      .then((res) => {
        const options = res?.data?.map((each) => {
          return {
            value: each?.symptomes,
            data: each,
          };
        });
        setDiagnosisOptions(options);
      })
      .catch((err) => console.log(err))
      .finally(() => {
        setDiagnosisLoading(false);
      });
  };

  const onDiagnosisSelect = (selectedValue) => {
    if (selectedDiagnosis?.filter((item) => item?.id != selectedValue?.id)) {
      setSelectedDiagnosis([...selectedDiagnosis, selectedValue]);
    }
    setDiagnosisField("");
    setDiagnosisOptions([]);
  };

  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      if (labTestFieldValue?.length > 2) {
        handleLabTestSearch({ search: labTestFieldValue });
      }
    }, 300);

    return () => clearTimeout(debounceTimer); // Clear the timer on unmount or when labTestFieldValue changes
  }, [labTestFieldValue]);

  const handleLabTestSearch = (params = {}) => {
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
  };
  const onLabTestSelect = (selectedValue) => {
  // Check if selectedValue or selectedValue.data is undefined
  if (!selectedValue?.data) {
    console.error('Invalid lab test selection:', selectedValue);
    return;
  }

  // Check if lab test already exists by ID
  const labTestExists = labTest.some(
    test => test.id === selectedValue.data.id
  );
  
  // Check if lab test already exists by name (case-insensitive)
  const labTestNameExists = labTest.some(
    test => test.name && selectedValue.value && 
            test.name.toLowerCase() === selectedValue.value.toLowerCase()
  );
  
  if (labTestExists || labTestNameExists) {
    message.info('This diagnostic test is already added');
    setLabTestFieldValue("");
    return;
  }
  
  setLabTest([...labTest, selectedValue.data]);
  setLabTestFieldValue("");
};
  const handleRemoveLabTest = (id) => {
    setLabTest(labTest?.filter((e) => e?.id !== id));
  };

  const [fileLoading, setFileLoading] = useState(false);
  const [followUpDateModal, setFollowUpDateModal] = useState(false);
  const props = {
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
          if (key == "symptom") {
            setSymptomsFile([...symptomFile, response?.data]);
          } else if (key == "summary") {
            setSummaryFile([...summaryFile, response?.data]);
          } else if (key == "findings") {
            setFindingsFile([...findingsFile, response?.data]);
          } else if (key == "diagnosis") {
            setDiagnosisFile([...diagnosisFile, response?.data]);
          } else if (key == "files") {
            setFiles([...files, response?.data]);
          } else if (key == "advice") {
            setAdviceFile([...adviceFile, response?.data]);
          } else if (key == "instruction") {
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

  // Investigations will be saved only when prescription is submitted
  // No auto-save, just like medicines

  // ==================== END INVESTIGATION USEEFFECTS ====================

  // Investigation validation function (ref_range is optional)
  const isInvestigationRowIncomplete = (investigation) => {
    const { parameter, result, unit } = investigation;
    const filledFields = [parameter, result, unit].filter(field => field && field.trim());

    // If some fields are filled but not all required fields, it's incomplete
    // ref_range is optional and not required for completion
    return filledFields.length > 0 && filledFields.length < 3;
  };

  // Medicine validation function
  const isMedicineIncomplete = (medicine) => {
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

    // If some fields are filled but not all required fields, it's incomplete
    return filledFields.length > 0 && filledFields.length < requiredFields.length;
  };

  const referDoctor = () => {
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
      .then((res) => {
        message.success(`Doctor referred successfully!`);
      })
      .catch((error) => {
        message.error(
          error?.response?.data?.message ?? "Error in referring doctor!"
        );
      });
  };

  const saveNewInvestigationsToCatalog = async () => {
    const branchId = dataValue?.dataState?.selectedBranch;
    if (!branchId) {
      console.error('❌ No branch ID found for saving investigations');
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
        branch: branchId,
        result: inv.result || ""  // Ensure result is always a string
      }));

    if (newInvestigations.length === 0) {
      console.log('No new investigations to save');
      return;
    }

    console.log('📤 Attempting to save new investigations:', newInvestigations);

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
  };

  const onSubmit = async (print = false, addTranslation = false) => {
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
      symptom_with_severity: selectedSymptoms?.map((each) => {
        const severityData = symptomSeverityData[each?.id];
        return `${each?.symptomes || ""} ${severityData
          ? `(${severityData?.facing_since
            ? `Suffering since ${severityData.facing_since} days`
            : ""
          }${severityData?.note ? `, ${severityData.note}` : ""}${severityData?.severity ? `, ${severityData.severity}` : ""
          })`
          : ""
          }`;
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
      observation: findings, // Updated from observations
      observation_file: findingsFile, // Updated from observationFile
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
      console.log('📤 Submitting prescription with POST request...');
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
  };
  const saveAsTemplate = (title) => {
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
  };

  const [medicineTemplateLoading, setMedicineTemplateLoading] = useState(false);

  const saveAsMedicineTemplate = async (title) => {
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
};

  // ==================== INVESTIGATION SYSTEM ====================

  // Load all investigation templates from backend
  const loadAllInvestigationTemplates = async () => {
    try {
      const branchId = dataValue?.dataState?.selectedBranch;
      if (!branchId) {
        setAllInvestigationTemplates([]);
        return;
      }

      console.log(`🔍 Loading investigation templates from backend for branch: ${branchId}`);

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
        console.log(`✅ Loaded ${capitalizedTemplates.length} investigation templates from backend`);
      } else {
        setAllInvestigationTemplates([]);
        console.log(`⚠️ No investigation templates found in backend response`);
      }
    } catch (error) {
      // Set empty array to prevent UI errors
      setAllInvestigationTemplates([]);
      console.log(`❌ Failed to load investigation templates from backend:`, error.message);

      // Silently handle the error - don't show UI message
    }
  };

  const searchInvestigationTemplates = async (searchTerm) => {
    if (!searchTerm || searchTerm.length < 2) {
      setInvestigationOptions([]);
      return;
    }

    const branchId = dataValue?.dataState?.selectedBranch;
    if (!branchId) {
      console.error('❌ No branch ID for investigation search');
      return [];
    }

    console.log(`🔍 Searching investigations: "${searchTerm}" for branch ${branchId}`);

    try {
      const response = await axios.get('https://apidemo.welldonehealth.in/apiV1/investigation-catalog/', {
        params: {
          branch: branchId,  // Branch in query params for GET
          search: searchTerm
        }
      });

      console.log('🔍 Search results:', response.data);

      const data = response.data || [];
      if (Array.isArray(data)) {
        // Create dropdown options
        const options = data.map((item) => ({
          value: capitalizeFirstLetter(item.parameter),
          label: `${capitalizeFirstLetter(item.parameter)}${item.unit ? ` (${item.unit})` : ''}${item.ref_range ? ` [${item.ref_range}]` : ''}`,
          data: { ...item, parameter: capitalizeFirstLetter(item.parameter) }
        }));
        setInvestigationOptions(options);
        console.log(`✅ Found ${options.length} investigations from backend for "${searchTerm}"`);
      }
      return data;
    } catch (error) {
      console.error('❌ Search failed:', {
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
      console.log(`📋 Found ${options.length} investigations from local cache for "${searchTerm}"`);
      return []; // Return empty array on error
    }
  };

  // Find existing template by parameter name
  const findExistingTemplate = (parameterName) => {
    return allInvestigationTemplates.find(template =>
      template.parameter.toLowerCase() === parameterName.toLowerCase()
    );
  };

  // Helper function to check if investigation row is incomplete
  const isInvestigationIncomplete = (investigation) => {
    const hasAnyValue = investigation.parameter?.trim() ||
      investigation.result?.trim() ||
      investigation.unit?.trim() ||
      investigation.ref_range?.trim();

    if (!hasAnyValue) return false; // Empty row is OK

    // If any field has value, all fields must be filled
    return !(investigation.parameter?.trim() &&
      investigation.result?.trim() &&
      investigation.unit?.trim() &&
      investigation.ref_range?.trim());
  };

  // Helper function to capitalize first letter
  const capitalizeFirstLetter = (str) => {
    if (!str) return str;
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
  };

  // Update investigation field with smart backend integration
  const updateInvestigation = (id, field, value) => {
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
  };

  // Ensure there's always exactly one empty row available
  const ensureEmptyRow = () => {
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
  };

  // Handle Enter key press to add new investigation row
  const handleInvestigationEnterKey = (currentId) => {
    const currentInvestigation = investigations.find(inv => inv.id === currentId);

    // Only ensure empty row if current row has some content
    if (currentInvestigation && currentInvestigation.parameter && currentInvestigation.parameter.trim()) {
      setTimeout(() => ensureEmptyRow(), 100);
    }
  };

  // Handle dropdown selection
  const handleInvestigationSelect = (investigationId, selectedOption) => {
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
  };

  // Remove investigation
  const removeInvestigation = (id) => {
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
  };

  // Investigations are saved as part of main prescription data
  // No separate API save needed, just like medicines

  // ==================== END INVESTIGATION SYSTEM ====================

  const handleSearchPatient = (params = {}) => {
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
  };

  function updateVitals(values) {
    let newValues = {
      ...values,
      referred_by: vitalSign?.referred_by,
      medical_history: vitalSign?.medical_history,
    };
    setVitalSign({ ...newValues });
    axios
      .put(`apiV1/patient/${patient?.id}/`, newValues)
      .then((response) => {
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
            {data?.first_name ?? "" + " " + data?.last_name ?? ""}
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

  const getHistoryItems = () => {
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
  };

  const fetchPrescriptionHistory = (params = {}) => {
    axios
      .get(`apiV1/prescription/`, { params: { ...params } })
      .then((res) => {
        if (res.data.length > 0) {
          setHistory(res?.data);
        } else {
          setNoData(true);
        }
      })
      .catch((err) => {
        message.error(err?.response?.data?.message ?? "Something Went Wrong!");
      });
  };

  const onAddNewDrugDrawerClose = () => {
    setOpenDrawer(false);
    addNewDrugForm.resetFields();
  };

  // Validate a specific section of the form
  const validateSection = (section) => {
    // Get current form state
    const formState = {
      summaryField,
      findingsField, // Updated from observationField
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
  };

  // For backwards compatibility with older code
  const validateStep = () => {
    // Use imported validateAllSections function
    const formState = {
      summaryField,
      findingsField, // Updated from observationField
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
  };

  const handleAddSymptom = (source, symptomText = null) => {
    let formData = new FormData();
    formData.append("status", true);
    formData.append("branch", dataValue?.dataState?.selectedBranch);
    formData.append("symptomes", symptomText);
    formData.append("is_diagnosis", source !== "Symptom");
    axios
      .post(`/apiV1/symptomes-catlog/`, formData)
      .then((response) => {
        message.success(`${source} added successfully!`);
        setNewSymptom("");
        setNewDiagnosis("");
        if (source === "Symptom") {
          onSymptomSelect(response?.data?.symptomes, { data: response?.data });
        } else {
          onDiagnosisSelect(response?.data, { data: response?.data });
        }
      })
      .catch((error) => {
        message.error(
          error?.response?.data?.message ?? "Something went wrong!"
        );
      });
  };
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
      vital_sign: vitalSign,
      diagnosis: selectedDiagnosis?.map((each) => each?.symptomes),
      summary: summaries,
      prescription: prescription,
      instruction: instruction,
      lab_test: labTest,
      investigations: investigations?.filter(inv => inv.parameter && inv.parameter.trim()).map(inv => ({
        parameter: capitalizeFirstLetter(inv.parameter),
        result: inv.result,
        unit: inv.unit
        // ref_range excluded from preview
      })),
      next_follow_up: days
        ? `After ${days} days`
        : `On ${selectedDate?.format("DD MMM YYYY")}`,
      advice: advice,
      observation: findings, // Updated from observations
      symptoms: selectedSymptoms?.map((each) => {
        const severityData = symptomSeverityData[each?.id];
        return `${each?.symptomes || ""} ${severityData
          ? `(${severityData?.facing_since
            ? `Suffering since ${severityData.facing_since} days`
            : ""
          }${severityData?.note ? `, ${severityData.note}` : ""}${severityData?.severity ? `, ${severityData.severity}` : ""
          })`
          : ""
          }`;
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
    if (value == -1) {
      setFollowUpDateModal(true);
    }
  }

  // Function to save new findings to backend
  const saveFindingToBackend = async (findingText) => {
    try {
      // Get branch ID from localStorage
      const branchId = localStorage.getItem('selectedBranch') || dataValue?.dataState?.selectedBranch;
      
      if (!branchId) {
        console.error('Branch ID not found in localStorage');
        return;
      }

      const payload = {
        symptomes: findingText,
        branch: parseInt(branchId),
        is_observation: true
      };

      await axios.post('https://apidemo.welldonehealth.in/apiV1/symptomes-catlog/', payload);
      console.log('Finding saved to backend successfully');
    } catch (error) {
      console.error('Failed to save finding to backend:', error);
      // Don't show error to user as it's not critical
    }
  };

  // Function to save new observations to backend
  const saveObservationToBackend = async (observationText) => {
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
  };

  const saveObservation = (e) => {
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
  };

  const saveSummary = (e) => {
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
  };

  const saveAdvice = (e) => {
    e.preventDefault();
    setAdvice([...advice, adviceField.trim()]);
    adviceTagList?.length > 0
      ? localStorage.setItem(
        "advice-taglist",
        JSON.stringify([...advice, ...adviceTagList, adviceField.trim()])
      )
      : localStorage.setItem("advice-taglist", JSON.stringify([...advice, adviceField.trim()]));
    setAdviceField("");
  };

  const saveInstruction = (e) => {
    e.preventDefault();
    setInstruction([...instruction, instructionField.trim()]);
    instructionTagList?.length > 0
      ? localStorage.setItem(
        "instruction-taglist",
        JSON.stringify([
          ...instruction,
          ...instructionTagList,
          instructionField.trim(),
        ])
      )
      : localStorage.setItem(
        "instruction-taglist",
        JSON.stringify([...instruction, instructionField.trim()])
      );
    setInstructionField("");
  };

  const handleNavigatePostCompletion = (next = true) => {
    const storedDate = sessionStorage.getItem("filterDate") || location?.state?.filter_date;
    if (next) {
      navigate(`/patient-profile`, {
        state: {
          filter_date: storedDate,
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
  };

  const renderSymptomTags = useCallback(() => {
    const idsInMostUsed = new Set(mostUsedSymptoms.map(item => item.data.id));

    const getSeverityText = (data) => {
      if (!data) return "";
      const parts = [];
      if (data.facing_since) parts.push(`Suffering since ${data.facing_since} days`);
      if (data.note) parts.push(`Note : ${data.note}`);
      if (data.severity) parts.push(`Severity : ${data.severity}`);
      return `(${parts.join(" | ")})`;
    };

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
      const severityText = getSeverityText(symptomSeverityData[symptom.data.id]);

      return (
        <Tag
          key={`most-${symptom.data.id}`}
          className="m-1 th-pointer"
          style={{ cursor: "pointer", fontSize: "16px" }}
          color={!isSelected ? getRandomColor(index) : ""}
          onClick={() => handleTagClick(symptom, isSelected, symptom.value)}
        >
          {symptom.value} {severityText}
        </Tag>
      );
    });

    const selectedOnlyTags = selectedSymptoms
      .filter(symptom => !idsInMostUsed.has(symptom.id))
      .map((symptom, index) => {
        const severityText = getSeverityText(symptomSeverityData[symptom.id]);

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
          className="th-pointer"
          style={{ cursor: "pointer", fontSize: "16px" }}
          onClick={(e) => {
            e.preventDefault(); // prevents click bubbling to `onClose`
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

    Object.keys(observationSuggestions)?.forEach((key, index) => {
      const filteredSuggestions = observationSuggestions[key]?.filter(
        (each) =>
          !findingsTagList?.some(
            (tag) => tag === each?.value || tag?.value === each?.value
          )
      );

      if (filteredSuggestions.length > 0) {
        result.push(
          <div key={key} className="mb-3">
            {filteredSuggestions.map((each) => (
              <Tag
                key={each?.value}
                style={{ cursor: "pointer", fontSize: "16px" }}
                color={
                  !findings?.some((item) => item === each?.value)
                    ? "blue"
                    : ""
                }
                className="mt-1 th-pointer"
                onClick={() => {
                  const valueToToggle = each?.value;
                  if (
                    findings?.some((item) => item === valueToToggle)
                  ) {
                    // remove
                    setFindings(
                      findings.filter((item) => item !== valueToToggle)
                    );
                  } else {
                    // add
                    setFindings([...findings, valueToToggle]);
                  }
                }}
              >
                {each?.value}
              </Tag>
            ))}
          </div>
        );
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
        className="th-pointer"
        style={{ cursor: "pointer", fontSize: "16px" }}
        color={""}
        onClick={(e) => {
          e.preventDefault(); // prevents click bubbling to `onClose`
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
  }, [selectedDiagnosis]);

  const renderDiagnosisSuggestionTags = useCallback(() => {
    const result = [];
    Object.keys(diagnosisSuggestions)?.forEach((key, index) => {
      const filteredSuggestions = diagnosisSuggestions[key]?.filter(
        (each) =>
          !diagnosisTagList?.some(
            (tag) => tag === each?.value || tag?.value === each?.value
          )
      );
      if (filteredSuggestions.length > 0) {
        result.push(
          <div key={key} className="mb-3">
            {filteredSuggestions.map((each) => (
              <Tag
                key={each?.value}
                style={{ cursor: "pointer", fontSize: "16px" }}
                color={
                  !selectedDiagnosis?.some(
                    (item) =>
                      item?.symptomes === each?.value ||
                      item?.value === each?.value
                  )
                    ? "blue"
                    : ""
                }
                className="mt-1 th-pointer"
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
            ))}
          </div>
        );
      }
    });
    return result;
  }, [selectedDiagnosis, diagnosisSuggestions, diagnosisTagList]);

  const renderLabTestTags = useCallback(() => {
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
            setLabTest([...labTest, each]);
          }
        }}
      >
        {each?.name}
      </Tag>
    ));
  }, [labTest, mostUsedLabTests]);

  const isAllStepValid = () => {
    // Use our section-based validation for all sections
    return (
      validateSection('clinic-notes') &&
      validateSection('medicines') &&
      validateSection('follow-up')
    );
  };

  // Function to handle reordering
  const handleOnDragEnd = (result) => {
    if (!result.destination) return;
    const items = Array.from(prescription);
    const [movedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, movedItem);
    setPrescription(items);
  };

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

  // handle Submit and Preview Modal
  const handleSubmit = () => {
    if (!isPrescriptionValid()) {
      message.error("Cannot Preview prescription. Please check all fields.");
    } else {
      setPreviewModal(true)
    }
  }

  // // check the prescription is valid
const isPrescriptionValid = () => {
  let res = true;

  // Check if there are incomplete investigations but don't block preview
  const incompleteInvestigations = investigations.filter(inv => isInvestigationIncomplete(inv));
  if (incompleteInvestigations.length > 0) {
    console.log(`⚠️ Preview: Found ${incompleteInvestigations.length} incomplete investigation rows - these will be ignored`);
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
};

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

  // Handle exit without saving
  const handleExitWithoutSaving = useCallback(() => {
    navigate('/patient-profile', {
      state: {
        selectedTab: 'Queue',
        patientId: patient?.id || JSON.parse(sessionStorage.getItem('patientData'))?.id,
      }
    });
  }, [navigate, patient]);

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
          observation={findings} // Updated from observations
          medicinalNote={medicinalNote.show ? medicinalNote.note : null}
          symptoms={selectedSymptoms?.map((each) => {
            const severityData = symptomSeverityData[each?.id];
            return `${each?.symptomes || ""} ${severityData
              ? `(${severityData?.facing_since
                ? `Suffering since ${severityData.facing_since} days`
                : ""
              }${severityData?.note ? `, ${severityData.note}` : ""}${severityData?.severity ? `, ${severityData.severity}` : ""
              })`
              : ""
              }`;
          })}
          revisit={
            selectedFollowUp ?
              `${selectedFollowUp != -1 ?
                `After ${(followupOptions || []).find(o => String(o.value)===String(selectedFollowUp))?.label || `${days} days`}`
                : `On ${selectedDate?.format("DD MMM YYYY")}`
              }` :
              "No Follow Up"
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
        />
      ) : (
        <div className="position-relative">
          {/* .......Patient Info....... */}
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
                      <Tooltip title={"Email Patient"}>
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
                          {vitalSign?.weight} Kg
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
                          {vitalSign?.temperature}° F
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
          {/*---- QUICK ACTIONS ----*/}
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
              <Button
                className="mt-2"
                onClick={handleSaveDraftClick}
                loading={savingDraft}
              >
                Save Draft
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

          {/* Main content with sidebar navigation and scrollable sections */}
          <div className="d-flex" style={{ height: "calc(100vh - 244px)" }}>
            {/* Sidebar navigation */}
            <div className="pr-2 sidebar-nav-container">
              <div className="sidebar-nav">
                <div
                  className={`sidebar-nav-item ${activeSection === 'clinic-notes' || ['complaints', 'summary', 'diagnosis', 'findings'].includes(activeSection) ? 'active' : ''}`}
                  onClick={() => scrollToSection('clinic-notes')}
                >
                  <p><i className="fas fa-notes-medical sidebar-nav-icon"></i></p>
                  <p>Clinic Notes</p>
                </div>

                {/* Clinic Notes Subsections */}
                <div className={`sidebar-nav-child-container ${activeSection === 'clinic-notes' || ['complaints', 'summary', 'diagnosis', 'findings'].includes(activeSection) ? 'expanded' : ''}`}>
                  {getEmrSetting('symptoms', 'show') &&
                    <div
                      className={`sidebar-nav-child-item ${activeSection === 'complaints' ? 'active' : ''}`}
                      onClick={() => scrollToSection('clinic-notes', 'complaints')}
                    >
                      <p><i className="fas fa-file-medical sidebar-nav-child-icon"></i></p>
                      <p>Complaint / Symptoms</p>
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

                {/* Medicines Subsections */}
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

                {/* Follow Up Subsections */}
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

                {/* Diagnostic Subsections */}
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
                
                {/* New Observations Section */}
                <div
                  className={`sidebar-nav-item ${activeSection === 'observations' ? 'active' : ''}`}
                  onClick={() => scrollToSection('observations')}
                >
                  <i className="fas fa-eye sidebar-nav-icon"></i>
                  Observations
                </div>
                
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

            {/* Scrollable content */}
            <div className="scrollable-content-container">
              <div
                ref={scrollContainerRef}
                className="scroll-spy-container"
              >
                {/* Clinic Notes Section */}
                <div id="clinic-notes" ref={clinicNotesRef} className="section-container">
                  <h4 className="section-title">Clinic Notes</h4>

                  {/* Complaint / Symptoms */}
                  {getEmrSetting('symptoms', 'show') && (
                    <div
                      ref={complaintsRef}
                      id="complaints"
                      className="mb-4 border th-br-10  px-2 pb-2 w-100 shadow-sm"
                    >
                      <div
                        className="d-flex mb-1 justify-content-between align-items-center"
                        onClick={() => toggleSubSection('complaints')}
                        style={{ cursor: 'pointer' }}
                      >
                        <SectionHeader
                          title={"Complaint / Symptoms"}
                          icon={<i className="fas fa-cog"></i>}
                          iconBgColor={"#7698D6"}
                          iconColor={"#fff"}
                        />
                        <div className="ms-auto d-flex align-items-center">
                          <DownOutlined
                            className={`rotate-icon ${activeSubSection === "complaints" ? "open" : ""}`}
                            style={{
                              fontSize: "16px",
                              marginRight: "8px",
                            }}
                          />
                          <span
                            className="d-flex align-items-center gap-2"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <span className="th-12 text-muted">Severity popup</span>
                            <Switch
                              size="small"
                              checked={enableSymptomPopup}
                              onChange={(val) => setEnableSymptomPopup(val)}
                            />
                          </span>
                        </div>
                      </div>
                      {activeSubSection !== 'complaints' ?
                        <>
                          {/* Closed View: show only selected symptom chips */}
                          <div className="d-flex gap-3 flex-wrap">
                            {selectedSymptoms.map((each, index) => {
                              const severityData = symptomSeverityData[each?.id] || {};
                              const label = each?.symptomes || each?.label || each?.name || '';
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
                                        severityData: {
                                          note: severityData?.note,
                                          facing_since: severityData?.facing_since,
                                          severity: severityData?.severity,
                                        },
                                      });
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
                                  {label}{" "}
                                  {(
                                    severityData?.facing_since ||
                                    severityData?.note ||
                                    severityData?.severity
                                  ) && (
                                    `(${severityData?.facing_since ? `Suffering since ${severityData.facing_since} days` : ''}${severityData?.note ? `${severityData?.facing_since ? ' | ' : ''}Note : ${severityData.note}` : ''}${severityData?.severity ? `${(severityData?.facing_since || severityData?.note) ? ' | ' : ''}Severity : ${severityData.severity}` : ''} )`
                                  )}
                                </Tag>
                              );
                            })}
                          </div>
                        </>
                        :
                        <>
                          {/* Open View */}
                          <div>
                            <AutoComplete
                                className="w-100 my-2"
                                value={symptomFieldValue}
                                options={symptomOptions}
                                style={{ width: 200 }}
                                onSelect={onSymptomSelect}
                                placeholder={
                                  <div>
                                    <SearchOutlined /> Search Symptoms...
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
                                ) : symptomFieldValue &&
                                  symptomFieldValue?.length > 3 ? (
                                  <div
                                    onClick={() => {
                                      handleAddSymptom(
                                        "Symptom",
                                        symptomFieldValue
                                      );
                                    }}
                                    style={{ pointerEvents: "auto" }}
                                    className="th-12 th-bg-primary text-white px-3 py-2 th-br-4 th-pointer"
                                  >
                                    <EnterOutlined />
                                  </div>
                                ) : (
                                  ""
                                )
                              }
                            />
                          </div>
                          <div className="d-flex gap-3 flex-wrap">
                            {renderSymptomTags()}
                          </div>
                        </>
                      }
                    </div>
                  )}

                  {/* Findings (formerly Observation) */}
                  {getEmrSetting('observations', 'show') && (
                    <div ref={findingsRef} id="findings" className="mb-4 border th-br-10  px-2 pb-2 w-100 shadow-sm">
                      <div
                        className="d-flex mb-1 justify-content-between align-items-center "
                        style={{ cursor: 'pointer' }}
                        onClick={() => toggleSubSection('findings')}
                      >
                        <SectionHeader
                          title={"Findings"}  
                          icon={<i className="fas fa-binoculars"></i>}
                          iconBgColor={"#F0B400"}
                          iconColor={"#fff"}
                        />
                        <DownOutlined
                          className={`rotate-icon ${activeSubSection === "findings" ? "open" : ""}`}
                          style={{
                            fontSize: "16px",
                            marginRight: "8px",
                          }}
                        />
                      </div>
                      {activeSubSection !== 'findings' ?
                        <>
                          {/* Closed View */}
                          <div className="d-flex gap-3 flex-wrap">
                            {findings?.map((each, index) => (
                              <Tag
                                key={index + each}
                                className="th-pointer my-1"
                                style={{ cursor: "pointer", fontSize: "16px" }}
                                closable={findings?.some(
                                  (item) => item == each || item?.value === each
                                )}
                                onClose={(e) => {
                                  e.preventDefault(); // prevents click bubbling to `onClick`
                                  const valueToRemove = each?.value || each;
                                  setFindings(findings.filter(
                                    (item) => item !== valueToRemove && item?.value !== valueToRemove
                                  ));
                                }}
                                color={
                                  !findings?.some(
                                    (item) =>
                                      item == each?.value || item === each
                                  )
                                    ? getRandomColor(index)
                                    : ""
                                }
                                onClick={() => {
                                  if (
                                    !findings?.some(
                                      (item) =>
                                        item == each?.value ||
                                        item === each
                                    )
                                  )
                                    setFindings([...findings, each]);
                                }}
                              >
                                {each}
                              </Tag>
                            ))}
                          </div>
                        </>
                        :
                        <>
                          {/* Open View - Only Search and Save */}
                          <div className="mt-3">
                            <AutoComplete
                              className="w-100"
                              value={findingsSearchField}
                              options={findingsSearchOptions}
                              style={{ width: '100%' }}
                              onSelect={onFindingsSearchSelect}
                              placeholder={
                                <div>
                                  <SearchOutlined /> Search Findings...
                                </div>
                              }
                              onChange={(newValue) => {
                                setFindingsSearchField(newValue);
                              }}
                              size="large"
                              suffixIcon={
                                findingsSearchLoading ? (
                                  <Spin />
                                ) : (
                                  ""
                                )
                              }
                            />
                          </div>
                          
                          <div className="d-flex gap-3 flex-wrap mt-3">
                            {renderFindingsTags()}
                            {findingsTagList?.map((each, index) => (
                              <Tag
                                key={index + each}
                                className="mt-1 th-pointer"
                                style={{ cursor: "pointer", fontSize: "16px" }}
                                color={
                                  !findings?.some(
                                    (item) =>
                                      item == each?.value || item === each
                                  )
                                    ? "blue"
                                    : ""
                                }
                                onClick={() => {
                                  if (
                                    !findings?.some(
                                      (item) =>
                                        item == each?.value ||
                                        item === each
                                    )
                                  ) {
                                    setFindings([
                                      ...findings,
                                      each,
                                    ]);
                                  } else {
                                    const valueToRemove = each?.value || each;
                                    setFindings(findings.filter(
                                      (item) => item !== valueToRemove && item?.value !== valueToRemove
                                    ));
                                  }
                                }}
                              >
                                {each}
                              </Tag>
                            ))}
                            {renderFindingsSuggestionTags()}
                          </div>
                        </>
                      }
                    </div>
                  )}

                  {/* Diagnosis */}
                  {getEmrSetting('diagnosis', 'show') && (
                    <div ref={diagnosisRef} id="diagnosis" className="mb-4 border th-br-10  px-2 pb-2 w-100 shadow-sm">
                      <div
                        className="d-flex mb-1 justify-content-between align-items-center "
                        style={{ cursor: 'pointer' }}
                        onClick={() => toggleSubSection('diagnosis')}
                      >
                        <SectionHeader
                          title={"Diagnosis"}
                          icon={<i className="fas fa-stethoscope"></i>}
                          iconBgColor={"#908BD2"}
                          iconColor={"#fff"}
                        />
                        <DownOutlined
                          className={`rotate-icon ${activeSubSection === "diagnosis" ? "open" : ""}`}
                          style={{
                            fontSize: "16px",
                            marginRight: "8px",
                          }}
                        />
                      </div>
                      {activeSubSection !== 'diagnosis' ?
                        <>
                          {/* Closed View */}
                          <div className="d-flex gap-3 flex-wrap">
                            {selectedDiagnosis?.map((each, index) => {
                              const label = each?.symptomes || each?.value || each?.name || each?.label || '';
                              const id = each?.id ?? label;
                              return (
                                <Tag
                                  key={`${id}-${index}`}
                                  className="th-pointer my-1"
                                  style={{ cursor: "pointer", fontSize: "16px" }}
                                  closable
                                  onClose={(e) => {
                                    e.preventDefault();
                                    setSelectedDiagnosis(selectedDiagnosis.filter((item) => {
                                      const itemLabel = item?.symptomes || item?.value || item?.name || item?.label || '';
                                      const itemId = item?.id ?? itemLabel;
                                      return itemId !== id;
                                    }));
                                  }}
                                  color={getRandomColor(index)}
                                >
                                  {label || 'Unknown'}
                                </Tag>
                              );
                            })}

                          </div>
                        </>
                        :
                        <>
                          <div>
                            <AutoComplete
                              size="large"
                              className="w-100 my-2"
                              value={diagnosisField}
                              options={diagnosisOptions}
                              style={{ width: 200 }}
                              onSelect={(e, value) => {
                                onDiagnosisSelect(value?.data);
                              }}
                              placeholder={
                                <div>
                                  <SearchOutlined /> Search Diagnosis...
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
                                ) : diagnosisField &&
                                  diagnosisField?.length > 3 ? (
                                  <div
                                    onClick={() => {
                                      handleAddSymptom(
                                        "Diagnosis",
                                        diagnosisField
                                      );
                                    }}
                                    className="th-12 th-bg-primary text-white px-3 py-2 th-br-4 th-pointer"
                                  >
                                    <EnterOutlined />
                                  </div>
                                ) : (
                                  ""
                                )
                              }
                            />
                            <div className="d-flex flex-wrap gap-3">
                              {renderDiagnosisTags()}
                              {renderDiagnosisSuggestionTags()}
                            </div>
                          </div>
                        </>
                      }
                    </div>
                  )}

                  {/* Summary */}
                  {getEmrSetting('summary', 'show') && (
                    <div ref={summaryRef} id="summary" className="mb-4 border th-br-10  px-2 pb-2 w-100 shadow-sm">
                      <div
                        className="d-flex mb-1 justify-content-between align-items-center "
                        style={{ cursor: 'pointer' }}
                        onClick={() => toggleSubSection('summary')}
                      >
                        <SectionHeader
                          title={"Summary"}
                          icon={<i className="fas fa-notes-medical"></i>}
                          iconBgColor={"#CBB268"}
                          iconColor={"#fff"}
                        />
                        <DownOutlined
                          className={`rotate-icon ${activeSubSection === "summary" ? "open" : ""}`}
                          style={{
                            fontSize: "16px",
                            marginRight: "8px",
                          }}
                        />
                      </div>
                      {activeSubSection !== 'summary' ?
                        <>
                          {/* Closed View */}
                          <div className="d-flex gap-3 flex-wrap">
                            {summaries?.map((each, index) => (
                              <Tag
                                key={index + each}
                                color={""}
                                className="my-1"
                                style={{ cursor: "pointer", fontSize: "16px" }}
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
                          <div>
                            <Input
                              onChange={(e) => {
                                setSummaryField(e.target.value);
                              }}
                              size="large"
                              onKeyPress={(e) => {
                                if (
                                  e.key === "Enter" &&
                                  summaryField?.length > 0
                                ) {
                                  saveSummary(e);
                                }
                              }}
                              value={summaryField}
                              placeholder="Write Summary here..."
                              suffix={
                                <Button
                                  type="primary"
                                  icon={<EnterOutlined />}
                                  className="th-12"
                                  size="small"
                                  onClick={saveSummary}
                                  hidden={summaryField?.length == 0}
                                >
                                  Save
                                </Button>
                              }
                            />
                            <div className="th-12">
                              Press enter to save!
                            </div>
                            {summaries?.map((each, index) => (
                              <Tag
                                key={index}
                                color={getRandomColor(index)}
                                style={{ cursor: "pointer", fontSize: "16px" }}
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
                            {summaryTagList?.map((each) => (
                              <Tag
                                color="blue"
                                style={{ cursor: "pointer", fontSize: "16px" }}
                                className="mt-1"
                                onClick={() => {
                                  const val = (each || '').trim();
                                  const exists = (summaries || []).some((s) => (s || '').trim().toLowerCase() === val.toLowerCase());
                                  if (exists) {
                                    message.info('Summary already added');
                                    return;
                                  }
                                  setSummaries([...(summaries || []), each]);
                                }}
                              >
                                {each}
                              </Tag>
                            ))}
                          </div>
                        </>
                      }
                    </div>
                  )}
                </div>

                {/* Medicines Section */}
                {getEmrSetting('medicines', 'show') && (
                  <div id="medicines" ref={medicinesRef} className="section-container">
                    <h4 className="section-title">Medicines</h4>
                    <div
                      ref={medicineListRef}
                      id="medicine-list"
                      className="border th-br-10  px-2 pb-2 w-100 shadow-sm"
                      style={{
                        ...(prescription.some(med => isMedicineIncomplete(med)) ? {
                          border: '2px solid #ff4d4f',
                          borderRadius: '10px',
                          boxShadow: '0 0 0 2px rgba(255, 77, 79, 0.2)'
                        } : {})
                      }}
                    >
                      <div
                        className="d-flex justify-content-between "
                        onClick={() => toggleSubSection('medicine-list')}
                        style={{ cursor: 'pointer' }}
                      >
                        <SectionHeader
                          title={"Medicines"}
                          icon={<i className="fas fa-pills"></i>}
                          iconBgColor={"#D43B15"}
                          iconColor={"#fff"}
                        />
                        <DownOutlined
                          className={`rotate-icon ${activeSubSection === "medicines" ? "open" : ""}`}
                          style={{
                            fontSize: "16px",
                            marginRight: "8px",
                          }}
                        />
                      </div>
                      <div
                        style={{
                          overflowX: "auto",
                        }}
                      >
                        {activeSubSection === 'medicine-list' ? (
                          <>
                            {/* Open View */}
                            <div
                              className={`my-2 rounded`}
                              style={{ flexWrap: "wrap" }}
                            >
                              {preLoadedPresMedicineList?.map((each, index) => (
                                <Tag
                                  key={each + index}
                                  className="my-1"
                                  style={{ cursor: "pointer", fontSize: "16px" }}
                                  color={getRandomColor(index)}
                                  onClick={() => {
                                    onMedicineSelect(each?.value, each);
                                  }}
                                >
                                  {each?.data?.product_name}
                                </Tag>
                              ))}
                            </div>

                            <div
                              className="d-flex justify-content-end"
                              style={{ gap: 2 }}
                            >
                              {prescription.length > 0 && (
                                <div className="">
                                  <Tag
                                    onClick={() => {
                                      setMedicineNameModal(true);
                                    }}
                                    color="red"
                                    className="th-14 py-1 th-br-5 th-pointer"
                                    icon={<PlusOutlined />}
                                  >
                                    Group Selected Medicines
                                  </Tag>
                                </div>
                              )}
                              <Tag
                                onClick={() => {
                                  setShowMedicineGroup(true);
                                }}
                                className="py-1 th-14 th-pointer"
                                icon={<i className="fas fa-tablets pr-2"></i>}
                              >
                                Select Medicine Group
                              </Tag>
                            </div>
                          </>
                        ) : null}
                        {prescription?.length > 0 && (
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
                        {activeSubSection === 'medicine-list' ?
                          <>
                            <AutoComplete
                              ref={medicineSearchRef}
                              className="w-100 my-2"
                              options={medicineOptions}
                              style={{ width: 200 }}
                              onSelect={onMedicineSelect}
                              placeholder="Search Drug... (Press Tab or → to autocomplete)"
                              backfill={true}
                              value={medicineSerchValue}
                              defaultActiveFirstOption={true}
                              onChange={(newValue) => {
                                setMedicineSerchValue(newValue);
                                setValue(newValue.trim());
                                // Update first suggestion when search results change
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
                                    // Don't auto-select, just fill the input
                                  }
                                }
                              }}
                              onKeyPress={(e) => {
                                if (
                                  e.key === "Enter" &&
                                  value.length > 0 &&
                                  medicineOptions.length === 0
                                ) {
                                  setOpenDrawer(true);
                                  addNewDrugForm.setFieldValue("product_name", value);
                                  setMedicineSerchValue("");
                                }
                              }}
                              suffixIcon={
                                medicineSearching ? (
                                  <Spin />
                                ) : (
                                  <Button
                                    type="primary"
                                    size="small"
                                    hidden={
                                      medicineOptions.length !== 0 || value.length === 0
                                    }
                                    onClick={() => {
                                      setOpenDrawer(true);
                                      addNewDrugForm.setFieldValue("product_name", value);
                                      setMedicineSerchValue("");
                                    }}
                                    style={{ pointerEvents: "auto" }}
                                  >
                                    Save
                                  </Button>
                                )
                              }
                            >
                            </AutoComplete>

                            {/* Quick add drug button */}
                            <div className="d-flex justify-content-end mb-2">
                              <Button
                                type="primary"
                                icon={<PlusOutlined />}
                                onClick={() => {
                                  setOpenDrawer(true);
                                  addNewDrugForm.setFieldValue("product_name", medicineSerchValue || "");
                                }}
                              >
                                Add Drug
                              </Button>
                            </div>

                            {medicinalNote.show ? (
                              <TextArea
                                allowClear={{
                                  clearIcon: (
                                    <CloseCircleFilled
                                      onClick={() => {
                                        setMedicinalNote({
                                          show: false,
                                          note: "",
                                        });
                                      }}
                                    />
                                  ),
                                }}
                                value={medicinalNote.note}
                                onChange={(e) =>
                                  setMedicinalNote((prev) => ({
                                    ...prev,
                                    note: e.target.value,
                                  }))
                                }
                                placeholder="Medicinal Note"
                              />
                            ) : (
                              <Tag
                                onClick={() => {
                                  setMedicinalNote({
                                    show: true,
                                    note: medicinalNote.note || "",
                                  });
                                }}
                                color="purple"
                                className="th-14 py-1 th-br-5 th-pointer"
                                icon={<i className="far fa-file pr-2"></i>}
                              >
                                Add Notes
                              </Tag>
                            )}
                          </>
                          :
                          <>
                            <p>Medical Note: {medicinalNote.note === "" ? "NA" : medicinalNote.note}</p>
                            <div
                              className="d-flex justify-content-center align-items-center py-5"
                              onClick={() => toggleSubSection('medicine-list')}
                              style={{ cursor: 'pointer' }}
                            >
                              <h5 className="text-muted">Click to add medicines</h5>
                            </div>
                          </>
                        }
                      </div>
                    </div>
                  </div>
                )}

                {/* Investigation Section */}
                {getEmrSetting('diagnostics', 'show') && (
                  <div ref={investigationsRef} id="investigations" className="mb-4 border th-br-10 px-2 pb-2 w-100 shadow-sm">
                    <div
                      className="d-flex mb-1 justify-content-between align-items-center"
                      onClick={() => toggleSubSection('investigations')}
                      style={{ cursor: 'pointer' }}
                    >
                      <SectionHeader
                        title={"Investigation"}
                        icon={<i className="fas fa-flask"></i>}
                        iconBgColor={"#7C3AED"}
                        iconColor={"#fff"}
                      />
                      <DownOutlined
                        className={`rotate-icon ${activeSubSection === "investigations" ? "open" : ""}`}
                        style={{
                          fontSize: "16px",
                          marginRight: "8px",
                        }}
                      />
                    </div>

                    {activeSubSection !== 'investigations' ? (
                      <>
                        {/* Closed View */}
                        <div className="mt-2 d-flex gap-3 flex-wrap">
                          {investigations
                            .filter(inv => inv.parameter?.trim())
                            .map((inv, index) => {
                              const isComplete = inv.parameter?.trim() && inv.result?.trim() && inv.unit?.trim();
                              // Build display text with parameter, unit, and ref_range
                              let displayText = capitalizeFirstLetter(inv.parameter);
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
                        {/* Open View */}
                        {investigations.map((investigation, index) => {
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
                                      onSelect={(value, option) => {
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
                                      onSelect={(value, option) => {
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
                                      onKeyPress={(e) => {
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
                                      onKeyPress={(e) => {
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
                                      onKeyPress={(e) => {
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

                        {/* Warning for incomplete investigations */}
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
                )}

                {/* Follow Up Section */}
                {getEmrSetting('next_follow_up', 'show') && (
                  <div id="follow-up" ref={followUpRef} className="section-container">
                    <h4 className="section-title">Follow Up</h4>
                    <div ref={followUpDateRef} id="followup-date" className="mb-4 border th-br-10  px-2 pb-2 w-100 shadow-sm">
                     <div className="d-flex justify-content-between "
    onClick={() => toggleSubSection('follow-up-date')}
    style={{ cursor: 'pointer' }}
  >
    <SectionHeader
      title={"Next follow up"}
      icon={<i className="fas fa-calendar-check"></i>}
      iconBgColor={"#2563EB"}
      iconColor={"#fff"}
    />
    <DownOutlined
      className={`rotate-icon ${activeSubSection === "follow-up-date" ? "open" : ""}`}
      style={{
        fontSize: "16px",
        marginRight: "8px",
      }}
    />
  </div>
  {activeSubSection !== 'follow-up-date' ?
    <div onClick={() => toggleSubSection('follow-up-date')} style={{ cursor: "pointer" }}>
      <p>Follow Up After: {selectedFollowUp === null || selectedFollowUp === undefined ? "Not set" : 
        (selectedFollowUp === -1 ? 
          (selectedDate ? `${dayjs(selectedDate).format("DD MMM YYYY")}` : "No date selected") : 
          ((followupOptions || []).find(o => String(o.value)===String(selectedFollowUp))?.label || `${days} days`)
        )
      }</p>

      <p>Follow Up Note: {followupNote === "" ? "NA" : followupNote}</p>
      
      {/* Add Clear/Reset button when a follow-up is selected */}
      {(selectedFollowUp !== null && selectedFollowUp !== undefined) && (
        <Button 
          size="small" 
          type="link" 
          danger 
          onClick={(e) => {
            e.stopPropagation();
            setSelectedFollowUp(null);
            setSelectedDate(null);
            setDays(7);
            setFollowupNote("");
          }}
        >
          Clear Selection
        </Button>
      )}
    </div>
    :
    <>
      <p className="mb-2 mt-2 th-12"> 
        <InfoCircleOutlined /> Select one from the below options
      </p>
      
      {/* Add Clear/Reset option to the follow-up options */}
      <div className="mb-2">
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
      </div>
      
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
        {followupOptions?.map(({ label, value }) => (
          <div
            className={
              selectedFollowUp == value
                ? "date-filters__button-selected"
                : "date-filters__button bg-white"
            }
            key={value}
          >
            <div
              className="date-filters__button__content d-flex align-items-center"
              style={{ cursor: 'pointer', fontSize: '16px' }}
              value={value}
            >
              {value == -1
                ? selectedDate
                  ? `${dayjs(selectedDate).format(
                    "DD MMM YY"
                  )}`
                  : label
                : label}{" "}
              {value == -1 && (
                <i className="mx-2 fas fa-calendar-week"></i>
              )}
            </div>
          </div>
        ))}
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

                    {/* Advice */}
                    {getEmrSetting('advice', 'show') && (
                    <div ref={adviceRef} id="advice" className="mb-4 border th-br-10  px-2 pb-2 w-100 shadow-sm">
  <div className="d-flex mb-1 justify-content-between align-items-center"
    onClick={() => toggleSubSection('advice')}
    style={{ cursor: 'pointer' }}
  >
    <SectionHeader
      title={"Advice"}
      icon={<i className="fas fa-comment-medical"></i>}
      iconBgColor={"#15803D"}
      iconColor={"#fff"}
    />
    <div className="ms-auto d-flex align-items-center">
      <DownOutlined
        className={`rotate-icon ${activeSubSection === "advice" ? "open" : ""}`}
        style={{
          fontSize: "16px",
          marginRight: "8px",
        }}
      />
      <Tooltip title="Toggle advice suggestions">
        <span
          className="d-flex align-items-center gap-2"
          onClick={(e) => e.stopPropagation()}
        >
          <span className="th-12 text-muted">Suggestions</span>
          <Switch
            size="small"
            checked={adviceSuggestionsEnabled}
            onChange={(val) => setAdviceSuggestionsEnabled(val)}
          />
        </span>
      </Tooltip>
    </div>
  </div>
  <div>
    <div
      className={`my-2 rounded`}
      style={{ flexWrap: "wrap" }}
    >
      {advice?.map((each, index) => (
        <Tag
          key={each + index}
          color={""}
          style={{ cursor: "pointer", fontSize: "16px" }}
          closable
          onClose={() => {
            let arr = advice;
            arr.splice(index, 1);
            setAdvice([...arr]);
          }}
        >
          {each}
        </Tag>
      ))}
    </div>
    {activeSubSection === 'advice' &&
      <>
        <Input
          onChange={(e) => {
            setAdviceField(e.target.value);
          }}
          size="large"
          onKeyPress={(e) => {
            if (
              e.key === "Enter" &&
              adviceField?.length > 0
            ) {
              saveAdvice(e);
            }
          }}
          value={adviceField}
          placeholder="Write Advice here..."
          suffix={
            <Button
              type="primary"
              icon={<EnterOutlined />}
              className="th-12"
              size="small"
              onClick={saveAdvice}
              hidden={adviceField?.length == 0}
            >
              Save
            </Button>
          }
        />
        <div className="th-12">Press enter to save!</div>

        {/* Conditionally show advice suggestions based on toggle state */}
        {adviceSuggestionsEnabled && (
          <div className="mt-2">
            <p className="th-12 text-muted mb-1">Suggestions:</p>
            {adviceTagList?.map((each, index) => (
              <Tag
                key={index}
                color="blue"
                style={{ cursor: "pointer", fontSize: "16px" }}
                className="mt-1 mr-1"
                onClick={(e) => {
                  e.preventDefault();
                  setAdvice([...advice, each]);
                }}
              >
                {each}
              </Tag>
            ))}
          </div>
        )}
      </>
    }
  </div>
</div>
                    )}  
                    {/* Instructions */}
                    {getEmrSetting('instructions', 'show') && (
                      <div ref={instructionsRef} id="instructions" className="mb-4 border th-br-10  px-2 pb-2 w-100 shadow-sm">
                        <div
                          className="d-flex mb-1 justify-content-between align-items-center "
                          style={{ cursor: 'pointer' }}
                          onClick={() => toggleSubSection('instructions')}
                        >
                          <SectionHeader
                            title={"Instructions"}
                            icon={<i className="far fa-clipboard"></i>}
                            iconBgColor={"#8B5CF6"}
                            iconColor={"#fff"}
                          />
                          <DownOutlined
                            className={`rotate-icon ${activeSubSection === "instructions" ? "open" : ""}`}
                            style={{
                              fontSize: "16px",
                              marginRight: "8px",
                            }}
                          />
                        </div>
                        <div>
                          <div
                            className={`  my-2 rounded`}
                            style={{ flexWrap: "wrap" }}
                          >
                            {instruction?.map((each, index) => (
                              <Tag
                                key={each + index}
                                color={""}
                                style={{ cursor: "pointer", fontSize: "16px" }}
                                closable
                                onClose={() => {
                                  let arr = instruction;
                                  arr.splice(index, 1);
                                  setInstruction([...arr]);
                                }}
                              >
                                {each}
                              </Tag>
                            ))}
                          </div>
                          {activeSubSection === 'instructions' &&
                            <>
                              <div className="position-relative">
                                <TextArea
                                  size="large"
                                  rows={4}
                                  onChange={(e) => {
                                    setInstructionField(e.target.value);
                                  }}
                                  onKeyPress={(e) => {
                                    if (
                                      e.key === "Enter" &&
                                      instructionField?.length > 0
                                    ) {
                                      saveInstruction(e);
                                    }
                                  }}
                                  value={instructionField}
                                  placeholder="Write Instruction here..."
                                />
                                <Button
                                  type="primary"
                                  icon={<EnterOutlined />}
                                  className="th-12 position-absolute"
                                  size="small"
                                  onClick={saveInstruction}
                                  style={{
                                    top: "10px",
                                    right: "11px",
                                  }}
                                  hidden={instructionField?.length == 0}
                                >
                                  Save
                                </Button>
                              </div>
                              <div className="th-12">Press enter to save!</div>

                              {instructionTagList?.map((each) => (
                                <Tag
                                  color="blue"
                                  style={{ cursor: "pointer", fontSize: "16px" }}
                                  onClick={() => {
                                    setInstruction([...instruction, each]);
                                  }}
                                >
                                  {each}
                                </Tag>
                              ))}
                            </>
                          }
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Diagnostic Section */}
                {getEmrSetting('diagnostics', 'show') && (
                  <div id="diagnostic" ref={diagnosticRef} className="section-container">
                    <h4 className="section-title">Diagnostic</h4>
                    <div ref={diagnosticTestsRef} id="diagnostic-tests" className="mb-4 border th-br-10  px-2 pb-2 w-100 shadow-sm">
                      <div
                        className="d-flex mb-1 justify-content-between align-items-center"
                        onClick={() => toggleSubSection('diagnostic-tests')}
                        style={{ cursor: 'pointer' }}
                      >
                        <SectionHeader
                          title={"Diagnostics"}
                          icon={<i className="fas fa-vial"></i>}
                          iconBgColor={"#0369A1"}
                          iconColor={"#fff"}
                        />
                        <DownOutlined
                          className={`rotate-icon ${activeSubSection === "diagnostic-tests" ? "open" : ""}`}
                          style={{
                            fontSize: "16px",
                            marginRight: "8px",
                          }}
                        />
                      </div>

                      {activeSubSection !== 'diagnostic-tests' ?
                        <>
                          {/*  Closed View */}
                          {((labTest || []).some(e => (e?.name || '').trim().length > 0)) ? (
                            <div className="mt-2 d-flex gap-3 flex-wrap">
                              {(labTest || []).filter(e => (e?.name || '').trim().length > 0).map((each, index) => (
                                <Tooltip title={each?.synonyms}>
                                  <Tag
                                    color={""}
                                    style={{ cursor: 'pointer', fontSize: '16px' }}
                                    key={each?.id}
                                    closable
                                    onClose={() => {
                                      handleRemoveLabTest(each?.id);
                                    }}
                                  >
                                    {each?.name}
                                  </Tag>
                                </Tooltip>
                              ))}
                            </div>
                          ) : (
                            <div
                              className="d-flex justify-content-center align-items-center py-5"
                              onClick={() => toggleSubSection('diagnostic-tests')}
                              style={{ cursor: 'pointer' }}
                            >
                              <h5 className="text-muted">Click to add diagnostics</h5>
                            </div>
                          )}
                        </>
                        :
                        <>
                          {/* Open View */}
                          {activeSubSection === 'diagnostic-tests' &&
                            <>
                              <AutoComplete
                                className="w-100 my-2"
                                value={labTestFieldValue}
                                options={labTestOptions}
                                style={{ width: 200 }}
                                size="large"
                                onSelect={(e, val) => {
                                  onLabTestSelect(val);
                                }}
                                placeholder="Search Labtest Name..."
                                onChange={(newValue) => {
                                  setLabTestFieldValue(newValue);
                                }}
                                // Add filter to exclude already selected options
                                filterOption={(inputValue, option) => {
                                  if (!option || !option.data || !option.value) return false;
                                  
                                  const isAlreadySelected = labTest.some(
                                    test => test.id === option.data.id || 
                                            (test.name && option.value && 
                                            test.name.toLowerCase() === option.value.toLowerCase())
                                  );
                                  return !isAlreadySelected && option.value.toLowerCase().includes(inputValue.toLowerCase());
                                }}
                              />
                              <div>
                                {mostUsedLabTests?.map((each) => {
                                    if (!each?.data) return null;
                                    
                                    let selected = labTest?.some((e) => e.id === each.data.id);
                                    
                                    // Also check by name for additional safety
                                    const nameSelected = labTest?.some(
                                      (e) => e.name && each.data.name && 
                                              e.name.toLowerCase() === each.data.name.toLowerCase()
                                    );
                                    
                                    selected = selected || nameSelected;
                                    
                                    return (
                                      <Tooltip key={each.data.id} title={each.data.synonyms || each.data.name}>
                                        <Tag
                                          className="m-1"
                                          style={{ cursor: "pointer", fontSize: "16px" }}
                                          color={selected ? "" : "blue"}
                                          onClick={() => {
                                            if (!selected) {
                                              onLabTestSelect(each);
                                            } else {
                                              handleRemoveLabTest(each.data.id);
                                            }
                                          }}
                                        >
                                          {each.data.name}
                                        </Tag>
                                      </Tooltip>
                                    );
                                  })}
                                {renderLabTestTags()}
                              </div>
                            </>
                          }
                        </>
                      }
                    </div>
                  </div>
                )}

                {/* New Observations Section */}
                <div id="observations" ref={observationsRef} className="mb-4 border th-br-10 px-2 pb-2 w-100 shadow-sm">
                  <div
                    className="d-flex mb-1 justify-content-between align-items-center"
                    onClick={() => toggleSubSection('observations')}
                    style={{ cursor: 'pointer' }}
                  >
                    <SectionHeader
                      title={"Observations"}
                      icon={<i className="fas fa-eye"></i>}
                      iconBgColor={"#6366F1"}
                      iconColor={"#fff"}
                    />
                    <DownOutlined
                      className={`rotate-icon ${activeSubSection === "observations" ? "open" : ""}`}
                      style={{
                        fontSize: "16px",
                        marginRight: "8px",
                      }}
                    />
                  </div>
                  {activeSubSection !== 'observations' ?
                    <>
                      {/* Closed View */}
                      <div className="d-flex gap-3 flex-wrap">
                        {observations?.map((each, index) => (
                          <Tag
                            key={index + each}
                            className="th-pointer my-1"
                            style={{ cursor: "pointer", fontSize: "16px" }}
                            closable={observations?.some(
                              (item) => item == each || item?.value === each
                            )}
                            onClose={(e) => {
                              e.preventDefault(); // prevents click bubbling to `onClick`
                              const valueToRemove = each?.value || each;
                              setObservations(observations.filter(
                                (item) => item !== valueToRemove && item?.value !== valueToRemove
                              ));
                            }}
                            color={
                              !observations?.some(
                                (item) =>
                                  item == each?.value ||
                                  item === each
                              )
                                ? getRandomColor(index)
                                : ""
                            }
                            onClick={() => {
                              if (
                                !observations?.some(
                                  (item) =>
                                    item == each?.value ||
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
                      {/* Open View */}
                      <div>
                        <Input
                          size="large"
                          onChange={(e) => {
                            setObservationField(e.target.value);
                          }}
                          onKeyPress={(e) => {
                            if (
                              e.key === "Enter" &&
                              observationField?.length > 0
                            ) {
                              saveObservation(e);
                            }
                          }}
                          value={observationField}
                          placeholder="Write Observation here..."
                          suffix={
                            <Button
                              type="primary"
                              icon={<EnterOutlined />}
                              className="th-12"
                              size="small"
                              onClick={saveObservation}
                              hidden={observationField?.length == 0}
                              style={{ pointerEvents: "auto" }}
                            >
                              Save
                            </Button>
                          }
                        />
                        <div className="th-12">
                          Press enter to save!
                        </div>
                        <div className="d-flex gap-3 flex-wrap">
                          {observations?.map((each, index) => (
                            <Tag
                              key={index}
                              color={getRandomColor(index)}
                              style={{ cursor: "pointer", fontSize: "16px" }}
                              closable
                              onClose={() => {
                                let arr = observations;
                                arr.splice(index, 1);
                                setObservations([...arr]);
                              }}
                            >
                              {each}
                            </Tag>
                          ))}
                          {observationTagList?.map((each) => (
                            <Tag
                              color="blue"
                              style={{ cursor: "pointer", fontSize: "16px" }}
                              className="mt-1"
                              onClick={() => {
                                setObservations([...observations, each]);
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

                {/* Empty box */}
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
              <CaretRightOutlined rotate={isActive ? 90 : 0} />
            )}
            items={getHistoryItems(history)}
          />
        )}
      </Modal>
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
      >
        <Form
          name="addDrugForm"
          form={addNewDrugForm}
          onFinish={addDrugHandler}
          layout="vertical"
        >
          <Form.Item
            label="Product Name"
            placeholder="Product Name"
            name="product_name"
            rules={[{ required: true, message: "Please enter Product Name!" }]}
          >
            <Input type="text" />
          </Form.Item>
          <Form.Item
            label="Manufacturer"
            placeholder="Manufacturer"
            name="manufacturer"
            rules={[{ message: "Please enter Manufacturer !" }]}
          >
            <Input type="text" />
          </Form.Item>
          <Form.Item
            label="Drug Form"
            placeholder="Drug Form"
            name="drug_form"
            rules={[{ required: true, message: "Please enter Drug Form!" }]}
          >
            <Input type="text" />
          </Form.Item>
          <Form.Item
            label="Composition Name"
            placeholder="Composition Name"
            name="composition_name"
            rules={[
              { required: true, message: "Please enter Composition Name!" },
            ]}
          >
            <TextArea rows={3} />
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
          {/*  */}
        </Form>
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
                <h6 className="m-0 text-capitalize">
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
    label="Weight (Kg)"
    name="weight"
    rules={[
      {
        required: true,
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
              <Form.Item name={"temperature"} label="Body Temperature(°F)">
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
            return Promise.reject("Please enter a valid positive number");
          }
          if (value <= 0) {
            return Promise.reject("Height must be a positive number");
          }
          return Promise.resolve();
        },
      },
    ]}
  >
    <InputNumber className="w-100" min={1} />
  </Form.Item>
</div>


<div className="col-md-6">
  <Form.Item
    label="Height Unit"
    name="height_unit"
    initialValue="feet"
  >
    <Select className="w-100" defaultValue="feet">
      <Select.Option value="feet">feet</Select.Option>
      <Select.Option value="cm">cm</Select.Option>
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
                          vitalSign?.medical_history == null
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
                    ?.map((item, index) => {
                      return (
                        <Tag
                          key={item}
                          color="#7594D1"
                          closable
                          className="my-2"
                          onClose={(e) => {
                            let updatedMedicalHistoryList =
                              vitalSign?.medical_history
                                ?.split(",")
                                ?.filter((each) => each != item);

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
            <Calendar
  onChange={(e) => {
    // Only allow future dates
    if (e.isAfter(dayjs())) {
      setSelectedDate(e);
      setFollowUpDateModal(false);
    } else {
      message.error("Please select a future date");
    }
  }}
  fullscreen={false}
  disabledDate={(current) => {
    // Disable past dates
    return current && current < dayjs().startOf('day');
  }}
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
        // showAppointmentType={details?.is_clinic_booking}
        />
      )}
      <PostPrescriptionGenerationModal
        open={prescriptionGeneratedModal}
        handleNavigatePostCompletion={handleNavigatePostCompletion}
      />
      <SymptomSeverityModal
        modalData={symptomSeverityModalData}
        onClose={() => {
          setSymptomSeverityModalData((prev) => ({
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