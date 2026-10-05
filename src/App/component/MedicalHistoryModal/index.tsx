import axios from "axios";
import "./index.css";
import {
  Dropdown,
  Button,
  Input,
  Modal,
  Radio,
  Select,
  Switch,
  Segmented,
  Spin,
  Checkbox,
  message,
} from "antd";
import {
  MoreOutlined,
  DeleteOutlined,
  PlusOutlined,
  CloseOutlined,
  CheckCircleFilled,
  EditOutlined,
  SaveOutlined,
  EyeOutlined,
  CheckOutlined,
  FormOutlined,
  FileTextOutlined,
} from "@ant-design/icons";
import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { fetchCommonSuggestions, searchMedicalHistory } from "../../components/EMR/MedicalHistory/api";
import { getConsistentConfidence } from "../../components/EMR/MedicalHistory/medicalHistoryFormatters";
import { addEmrTrainingData } from "../../services/emrTrainingDataService";
import medicalHistoryService from "../../services/medicalHistoryService";
import { useDebouncedValue } from "../../components/EMR/shared/useDebounce";
import "../../page/PrescriptionModel/components/Accordion/EMRSuggestionChips.css";
import { cleanMedicalHistoryLabel, isCustomItemOrQuestion, isSurgicalOrProcedureItem } from "../../utils/cleanMedicalHistory";

// ✅ FIX 3: Updated onCategorySelect to accept two arguments to match CategoryModal
interface AddNewQuestionModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (payload: any) => void | Promise<void>;
  onSearch?: (query: string, category: string) => Promise<any>;
  onCategorySelect?: (category: string, categoryObj?: any) => void; 
  initialCategory?: string;
  chipLabel?: string;
  categories?: any[] | null;
  loading?: boolean;
  doctorId?: string | number;
  branchId?: string | number;
  questionId?: string | number;
  patientId?: string | number;
  selectedSymptoms?: any[];
  selectedDiagnosis?: any[];
  previewItems?: any[];
  onRemoveChip?: (chip: any) => void;
}

const FALLBACK_CATEGORIES = [
  { key: "custom", label: "Custom", type: "custom" },
  {
    key: "medicalProblems",
    label: "Medical Problems",
    type: "chip_selection",
    title: "Add Illnesses",
    options: [
      "Chronic Kidney Disease",
      "Liver Cirrhosis",
      "CAD",
      "Stroke",
      "Diabetes Mellitus",
      "Hypertension",
      "Atrial Fibrillation",
      "COPD",
      "Asthma",
      "CHF",
      "Hypothyroidism",
      "Hyperthyroidism",
      "Dyslipidemia",
      "Fatty Liver Disease",
      "GERD",
      "Osteoarthritis",
      "Rheumatoid Arthritis",
      "Depression",
      "Anemia",
      "Gout",
      "Migraine",
      "PCOS",
      "Chronic Pancreatitis",
      "Epilepsy",
      "Peptic Ulcer Disease",
      "Allergic Rhinitis",
    ],
  },
  {
    key: "surgicalHistory",
    label: "Surgical History",
    type: "yes_no_question",
    question: "Have you undergone any Surgeries ?",
    answers: ["Yes", "No", "Don't know"],
    options: [
      "Appendectomy",
      "Cholecystectomy",
      "Cesarean Section",
      "Hernia Repair",
      "Hysterectomy",
      "CABG",
      "Knee Replacement",
      "Hip Replacement",
      "Tonsillectomy",
      "Cataract Surgery",
      "Thyroidectomy",
      "Laparoscopy",
      "Mastectomy",
      "Spinal Fusion",
      "Angioplasty",
      "Stent Placement",
      "Bariatric Surgery",
      "Prostatectomy",
      "Bowel Resection",
      "Carpal Tunnel Release",
      "Pacemaker Implantation",
    ],
  },
  {
    key: "familyHistory",
    label: "Family History",
    type: "chip_selection",
    title: "What are the illnesses that run in your family?",
    options: [
      "Hypertension",
      "Hypothyroidism",
      "Hyperthyroidism",
      "Diabetes Mellitus",
      "Heart Disease",
      "Stroke",
      "Cancer",
      "Asthma",
      "Obesity",
      "Mental Illness",
      "CAD",
      "Kidney Disease",
      "High Cholesterol",
      "Arthritis",
      "Colorectal Cancer",
      "Breast Cancer",
      "Alzheimer's Disease",
      "Autoimmune Disease",
      "Osteoporosis",
      "Sudden Cardiac Death",
    ],
  },
  {
    key: "riskFactor",
    label: "Risk Factor",
    type: "chip_selection",
    title: "Any high risk factors",
    options: [
      "Obesity",
      "Cardiovascular Disease Risk",
      "Dyslipidemia",
      "Smoking",
      "Physical Inactivity",
      "Stress",
      "Occupational Risk",
      "Previous DVT",
      "Immobility",
      "Hormone Therapy",
      "Advanced Age",
      "Alcohol Abuse",
      "Chronic Kidney Risk",
      "Family History of Premature CAD",
      "Metabolic Syndrome",
      "High Sodium Intake",
      "Sedentary Work",
      "Sleep Apnea",
    ],
  },
  {
    key: "lifestyle",
    label: "Lifestyle",
    type: "chip_selection",
    title: "Lifestyle details",
    options: [
      "Smoking",
      "Alcohol Consumption",
      "Sedentary Lifestyle",
      "Unhealthy Diet",
      "Stress",
      "Lack of Sleep",
      "Physical Inactivity",
      "Drug Abuse",
      "Occupational Hazards",
      "High Sodium Intake",
      "Tobacco Chewing",
      "Caffeine Overconsumption",
      "Irregular Meal Timing",
      "Shift Work",
      "Frequent Travel",
    ],
  },
  {
    key: "allergies",
    label: "Allergies",
    type: "chip_selection",
    title: "Allergic details",
    options: [
      "Penicillin",
      "Sulfonamides",
      "NSAIDs",
      "Aspirin",
      "Codeine",
      "Morphine",
      "Latex",
      "Pollen",
      "Dust Mites",
      "Animal Dander",
      "Food Allergy",
      "Peanuts",
      "Shellfish",
      "Contrast Dye",
      "Sulfa Drugs",
      "Cephalosporins",
      "Egg Allergy",
      "Milk / Lactose",
      "Soy",
      "Wheat / Gluten",
      "Insect Stings",
    ],
  },
  {
    key: "procedure",
    label: "Procedure",
    type: "yes_no_question",
    question: "Have you undergone any procedures ?",
    answers: ["Yes", "No", "Don't know"],
    options: [
      "Endoscopy",
      "Colonoscopy",
      "Biopsy",
      "Angiography",
      "Dialysis",
      "Bronchoscopy",
      "Lumbar Puncture",
      "CT Scan",
      "MRI",
      "Ultrasound",
      "Echocardiogram",
      "ECG / EKG",
      "Holter Monitoring",
      "Bone Marrow Aspiration",
      "Chemotherapy Session",
      "Radiation Session",
      "Blood Transfusion",
      "Upper GI Endoscopy",
      "Coronary Angiogram",
    ],
  },
  {
    key: "other",
    label: "Other",
    type: "text_input",
    title: "Other Medical History",
    options: [
      "Hospitalization",
      "Blood Transfusion",
      "Trauma / Injury",
      "ICU Admission",
      "Chemotherapy",
      "Radiation Therapy",
      "Organ Transplant",
      "Pacemaker Implant",
      "Central Line Insertion",
      "Intubation History",
      "Seizure Episode",
      "Major Burn",
    ],
  },
];

const FALLBACK_QUESTIONS = {
  surgicalHistory: { key: "undergone", question: "Have you undergone any Surgeries ?" },
  procedure: { key: "undergone", question: "Have you undergone any procedures ?" },
};

const validateBackendData = (data: any) => {
  if (!data || !Array.isArray(data)) {
    console.warn("[Medical History] Invalid backend data, using fallback");
    return [];
  }

  return data.filter((cat: any) => {
    if (!cat || typeof cat !== "object") return false;
    if (!cat.key || !cat.label) {
      console.warn("[Medical History] Skipping invalid category:", cat);
      return false;
    }
    return true;
  });
};

export const normalizeModalCategoryKey = (catIdOrKey: string): string => {
  if (!catIdOrKey) return "medicalProblems";
  const normalized = String(catIdOrKey).toLowerCase().replace(/[\s_-]+/g, "");
  const keyMap: Record<string, string> = {
    medicalproblem: "medicalProblems",
    medicalproblems: "medicalProblems",
    medicalhistory: "medicalProblems",
    illness: "medicalProblems",
    illnesses: "medicalProblems",
    disease: "medicalProblems",
    diseases: "medicalProblems",
    pastmedicalhistory: "medicalProblems",
    pasthistory: "medicalProblems",

    familyhistory: "familyHistory",
    family: "familyHistory",

    surgicalhistory: "surgicalHistory",
    surgery: "surgicalHistory",
    surgeries: "surgicalHistory",

    lifestyle: "lifestyle",
    life: "lifestyle",

    riskfactor: "riskFactor",
    riskfactors: "riskFactor",
    risk: "riskFactor",

    allergies: "allergies",
    allergy: "allergies",
    allergic: "allergies",
    allergicinformation: "allergies",

    procedure: "procedure",
    procedures: "procedure",

    other: "other",
    otherhistory: "other",
    othermedicalhistory: "other",
    hospitalization: "other",
    anyhospitalizationrecord: "other",
    anysignificantmedicalhistory: "other",

    custom: "custom",
    customquestion: "custom",
    customquestions: "custom",
  };
  return keyMap[normalized] || catIdOrKey;
};

export const buildInitialTabMap = (items: any[]): Record<string, string[]> => {
  const tabMap: Record<string, string[]> = {
    medicalProblems: [],
    familyHistory: [],
    surgicalHistory: [],
    lifestyle: [],
    riskFactor: [],
    allergies: [],
    procedure: [],
    other: [],
    custom: [],
  };

  (items || []).forEach((item: any) => {
    let { tabKey, cleanName, rawLabel } = parsePreviewItemForModal(item);
    if (cleanName) {
      if (tabKey === "medicalProblems" && (isSurgicalOrProcedureItem(cleanName) || isSurgicalOrProcedureItem(rawLabel) || isSurgicalOrProcedureItem(item))) {
        const isProc = /procedure/i.test(rawLabel) || /procedure/i.test(cleanName);
        tabKey = isProc ? "procedure" : "surgicalHistory";
      }
      if (!tabMap[tabKey]) tabMap[tabKey] = [];
      if (!tabMap[tabKey].some((s) => s.toLowerCase() === cleanName.toLowerCase())) {
        tabMap[tabKey].push(cleanName);
      }
    }
  });

  // Ensure medicalProblems NEVER contains any surgical or procedure item
  if (tabMap.medicalProblems) {
    tabMap.medicalProblems = tabMap.medicalProblems.filter((name) => !isSurgicalOrProcedureItem(name));
  }

  return tabMap;
};

export const parsePreviewItemForModal = (item: any): { tabKey: string; cleanName: string; rawLabel: string } => {
  const raw = typeof item === "string" ? item.trim() : (item?.label || item?.name || item?.medicalHistory || item?.text || "");
  const categoryRaw = typeof item === "object" && item !== null
    ? (item.category_id || item.category || item.category_name || item.tab || item.section || item.type || item.raw?.category_id || item.raw?.category || "")
    : "";

  let tabKey = categoryRaw ? normalizeModalCategoryKey(categoryRaw) : "";
  let clean = cleanMedicalHistoryLabel(raw);

  // 1. Surgical history and Procedure detection (takes priority over fallback)
  if (!tabKey) {
    if (isSurgicalOrProcedureItem(item) || isSurgicalOrProcedureItem(raw) || isSurgicalOrProcedureItem(clean)) {
      const isProc = /procedure/i.test(raw) || /procedure/i.test(clean) || (typeof item === "object" && (item?.category_id === "procedure" || item?.category_id === "procedures"));
      tabKey = isProc ? "procedure" : "surgicalHistory";
    }
  }

  // 2. Custom questions detection
  if (!tabKey) {
    if (isCustomItemOrQuestion(item) || isCustomItemOrQuestion(raw)) {
      tabKey = "custom";
    }
  }

  // 3. Category colon prefix matching (e.g. "Family History: Diabetes")
  if (!tabKey) {
    const colonMatch = raw.match(/^([^:]+):/);
    if (colonMatch) {
      const prefix = colonMatch[1].trim();
      tabKey = normalizeModalCategoryKey(prefix);
    }
  }

  // 4. Prefix without colon, with dash, or parens (e.g. "Family History - Diabetes", "Family History (Asthma)")
  if (!tabKey) {
    if (/^family\s*history/i.test(raw) || /^family/i.test(raw)) {
      tabKey = "familyHistory";
      clean = clean.replace(/^family\s*history\s*[-:(]?\s*/i, "").replace(/\)$/, "").trim();
    } else if (/^lifestyle/i.test(raw) || /^life\s*style/i.test(raw)) {
      tabKey = "lifestyle";
      clean = clean.replace(/^life\s*style\s*[-:(]?\s*/i, "").replace(/\)$/, "").trim();
    } else if (/^risk\s*factor/i.test(raw)) {
      tabKey = "riskFactor";
      clean = clean.replace(/^risk\s*factors?\s*[-:(]?\s*/i, "").replace(/\)$/, "").trim();
    } else if (/^allerg/i.test(raw)) {
      tabKey = "allergies";
      clean = clean.replace(/^allerg(?:ies|y|ic(?:\s*information)?)\s*[-:(]?\s*/i, "").replace(/\)$/, "").trim();
    } else if (/^other/i.test(raw) || /^hospitalization/i.test(raw)) {
      tabKey = "other";
    }
  }

  if (!tabKey) {
    tabKey = "medicalProblems";
  }

  return { tabKey, cleanName: clean, rawLabel: raw };
};

const AddNewQuestionModal: React.FC<AddNewQuestionModalProps> = ({
  open,
  onClose,
  onSubmit,
  onSearch,
  onCategorySelect,
  initialCategory = "medicalProblems",
  categories = null,
  doctorId,
  branchId,
  questionId,
  patientId,
  selectedSymptoms,
  selectedDiagnosis,
  previewItems,
  onRemoveChip,
}) => {
  const validBackendCategories = useMemo(
    () => validateBackendData(categories),
    [categories]
  );

  const categoryList = useMemo(() => {
    if (!validBackendCategories || validBackendCategories.length === 0) {
      return FALLBACK_CATEGORIES;
    }

    const backendMap = new Map(validBackendCategories.map((cat: any) => [cat.key, cat]));

    const merged = FALLBACK_CATEGORIES.map((fallbackCat: any) => {
      const backendCat = backendMap.get(fallbackCat.key);
      if (backendCat) {
        const backendOpts = (backendCat.options && backendCat.options.length > 0) ? backendCat.options : [];
        const fallbackOpts = fallbackCat.options || [];
        const mergedMap = new Map();
        [...backendOpts, ...fallbackOpts].forEach((o: any) => {
          const raw = typeof o === "string" ? o : o?.label || o?.name || "";
          const lbl = cleanMedicalHistoryLabel(raw);
          if (lbl && !mergedMap.has(lbl.toLowerCase())) {
            mergedMap.set(lbl.toLowerCase(), o);
          }
        });
        return {
          ...fallbackCat,
          ...backendCat,
          options: Array.from(mergedMap.values()),
        };
      }
      return fallbackCat;
    });

    return merged;
  }, [validBackendCategories]);

  const getCategoryConfig = useCallback((key: string) => {
    const normKey = normalizeModalCategoryKey(key);
    const category = categoryList?.find((c: any) => c.key === normKey || c.key === key);
    if (category) return category;
    return FALLBACK_CATEGORIES.find((c: any) => c.key === normKey || c.key === key);
  }, [categoryList]);

  const validatedCategories = categoryList;
  const selectedCategoryRef = useRef(initialCategory || "medicalProblems");
  const categoryOptionsCacheRef = useRef<Record<string, any[]>>({});

  const getCategoryImmediateOptions = useCallback((catKey: string) => {
    if (catKey === "custom") return ["", ""];
    if (categoryOptionsCacheRef.current[catKey]?.length > 0) {
      return categoryOptionsCacheRef.current[catKey];
    }
    const cfg = getCategoryConfig(catKey);
    const mapped = (cfg?.options || []).map((o: any) => {
      if (typeof o === 'string') {
        const cleanLbl = cleanMedicalHistoryLabel(o);
        return { label: cleanLbl, confidence: getConsistentConfidence(cleanLbl, null) };
      }
      const cleanLbl = cleanMedicalHistoryLabel(o?.label || o?.name || '');
      return { label: cleanLbl, confidence: getConsistentConfidence(cleanLbl, o?.confidence ?? null) };
    });
    return mapped;
  }, [getCategoryConfig]);

  const [selectedCategory, setSelectedCategory] = useState(initialCategory || "medicalProblems");
  const [questionText, setQuestionText] = useState("");
  const [answerType, setAnswerType] = useState("multi_select");
  const [options, setOptions] = useState<any[]>(() => {
    const cat = initialCategory || "medicalProblems";
    if (cat === "custom") return ["", ""];
    return getCategoryImmediateOptions(cat);
  });
 
  const [required, setRequired] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [selectedItemsByTab, setSelectedItemsByTab] = useState<Record<string, string[]>>(() => buildInitialTabMap(previewItems || []));
  const [selectedItems, setSelectedItems] = useState<string[]>(() => {
    const map = buildInitialTabMap(previewItems || []);
    return map[initialCategory || "medicalProblems"] || [];
  });
  const [surgicalAnswer, setSurgicalAnswer] = useState<string | null>(null);
  const [procedureAnswer, setProcedureAnswer] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [backendSearchResults, setBackendSearchResults] = useState<{label: string; confidence: number | null}[] | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);

  // Track tabs that the user explicitly activated or interacted with in this modal session
  const touchedTabsRef = useRef<Set<string>>(new Set([initialCategory]));

  // Saved Custom Questions state
  const [savedCustomQuestions, setSavedCustomQuestions] = useState<any[]>([]);
  const [selectedCustomQuestionIds, setSelectedCustomQuestionIds] = useState<any[]>([]);
  const [editingQuestionId, setEditingQuestionId] = useState<string | number | null>(null);
  const [isSavingQuestion, setIsSavingQuestion] = useState(false);
  const [previewAnswers, setPreviewAnswers] = useState<Record<string | number, any>>({});

  const handlePreviewAnswerChange = (questionKey: string | number, value: any, type: string) => {
    touchedTabsRef.current.add("custom");
    if (value !== undefined && value !== null && (Array.isArray(value) ? value.length > 0 : String(value).trim().length > 0)) {
      setSelectedCustomQuestionIds((prev) => {
        const sId = String(questionKey);
        if (!prev.some((id) => String(id) === sId)) {
          return [...prev, questionKey];
        }
        return prev;
      });
    }
    setPreviewAnswers((prev) => {
      let updated: Record<string | number, any>;
      if (type === "multi_select") {
        const currentList: string[] = Array.isArray(prev[questionKey]) ? prev[questionKey] : [];
        const updatedList = currentList.includes(value)
          ? currentList.filter((item) => item !== value)
          : [...currentList, value];
        updated = { ...prev, [questionKey]: updatedList, [String(questionKey)]: updatedList };
      } else {
        updated = { ...prev, [questionKey]: value, [String(questionKey)]: value };
      }
      const matchQ = savedCustomQuestions.find(q => String(q.id) === String(questionKey));
      if (matchQ) {
        const qText = (matchQ.question || matchQ.questionText || matchQ.label || "").trim();
        const qType = (matchQ.answer_type || matchQ.type || type || "").toLowerCase().trim();
        if (qText) {
          updated[`${qText.toLowerCase()}___${qType}`] = updated[questionKey];
          const hasConflict = savedCustomQuestions.some(
            (other) => String(other.id) !== String(questionKey) && 
              (other.question || other.questionText || other.label || '').trim().toLowerCase() === qText.toLowerCase()
          );
          if (!hasConflict) {
            updated[qText] = updated[questionKey];
            updated[qText.toLowerCase()] = updated[questionKey];
          }
        }
      }
      try {
        localStorage.setItem('emr_custom_answers', JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });
  };

  const searchInputRef = useRef<any>(null);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const dropdownListRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (highlightedIndex >= 0 && dropdownListRef.current) {
      const items = dropdownListRef.current.querySelectorAll('.mh-suggestion-item');
      if (items[highlightedIndex]) {
        (items[highlightedIndex] as HTMLElement).scrollIntoView({ block: 'nearest' });
      }
    }
  }, [highlightedIndex]);

  const debouncedSearchValue = useDebouncedValue(searchValue, 300);
  const debouncedSelectedItems = useDebouncedValue(selectedItems, 300);

  const searchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [hospitalizationValue, setHospitalizationValue] = useState("");
  const [medicalHistoryValue, setMedicalHistoryValue] = useState("");

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Fetch all saved custom questions
  const fetchSavedCustomQuestions = useCallback(async () => {
    const docId = doctorId || localStorage.getItem('selectedDoctor') || localStorage.getItem('doctorId') || localStorage.getItem('user_id') || '1';
    const brId = branchId || localStorage.getItem('selectedBranch') || localStorage.getItem('branchId') || '1';

    try {
      const token = localStorage.getItem('authToken') || '';
      const response = await axios.get('/apiV1/custom-questions/', {
        params: {
          doctor: docId,
          branch: brId,
        },
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      const data = response.data;
      const questionsList = Array.isArray(data) ? data : data?.results || data?.data || [];
      const normalized = questionsList.map((q: any) => {
        const rawType = (q.answer_type || q.type || "MULTI_SELECT").toLowerCase();
        const uiType = rawType === "paragraph" || rawType === "para" || rawType === "textarea" ? "paragraph" : rawType === "text" ? "short_answer" : rawType;
        return {
          ...q,
          answer_type: uiType,
          options: Array.isArray(q.options)
            ? q.options.map((opt: any) => typeof opt === "string" ? { option_text: opt } : opt)
            : [],
        };
      });

      // Merge with locally cached questions so created questions are never lost
      let localQuestions: any[] = [];
      try {
        const cached = localStorage.getItem('emr_custom_questions');
        if (cached) localQuestions = JSON.parse(cached) || [];
      } catch (e) {}

      const questionMap = new Map<string, any>();
      normalized.forEach((q: any) => questionMap.set(String(q.id), q));
      localQuestions.forEach((lq: any) => {
        const idKey = String(lq.id);
        const textKey = (lq.question || lq.questionText || lq.label || '').toLowerCase().trim();
        const typeKey = (lq.answer_type || lq.type || '').toLowerCase().trim();
        const alreadyExists = Array.from(questionMap.values()).some(
          (item: any) => String(item.id) === idKey || 
            ((item.question || item.questionText || item.label || '').toLowerCase().trim() === textKey && 
             (item.answer_type || item.type || '').toLowerCase().trim() === typeKey)
        );
        if (!alreadyExists) {
          questionMap.set(idKey, lq);
        }
      });

      const mergedQuestions = Array.from(questionMap.values());
      setSavedCustomQuestions(mergedQuestions);
      try {
        localStorage.setItem('emr_custom_questions', JSON.stringify(mergedQuestions));
      } catch (e) {}
      return;
    } catch (err) {
      console.warn("Could not fetch custom questions from API, loading local storage fallback:", err);
    }

    // Local storage fallback
    try {
      const cached = localStorage.getItem('emr_custom_questions');
      if (cached) {
        setSavedCustomQuestions(JSON.parse(cached));
      }
    } catch (e) {}
  }, [doctorId, branchId]);

  useEffect(() => {
    if (open) {
      const activeCat = initialCategory || "medicalProblems";
      touchedTabsRef.current = new Set([activeCat]);
      selectedCategoryRef.current = activeCat;
      setSelectedCategory(activeCat);
      setBackendSearchResults(null);
      setIsSearching(false);
      setShowDropdown(false);
      setHighlightedIndex(-1);
      
      // Update options immediately to prevent any Yes/No flash
      if (activeCat === "custom") {
        setOptions(["", ""]);
      } else {
        setOptions(getCategoryImmediateOptions(activeCat));
      }
      
      try {
        ["medical_problems", "surgical_history", "family_history", "risk_factors", "lifestyle", "allergies", "allergic_information", "procedure", "other_history"].forEach(k => {
          localStorage.removeItem(`emr_custom_items_${k}`);
        });
      } catch (e) {}

      fetchSavedCustomQuestions();

      // Initialize tab map with previously submitted/selected items from previewItems
      const tabMap = buildInitialTabMap(previewItems || []);

      let initialSurgicalAns: string | null = null;
      let initialProcedureAns: string | null = null;
      let initialHosp = "";
      let initialMedHist = "";
      const existingAnswers: Record<string | number, any> = {};

      (previewItems || []).forEach((item: any) => {
        let { tabKey, cleanName, rawLabel } = parsePreviewItemForModal(item);
        if (cleanName) {
          if (tabKey === "medicalProblems" && (isSurgicalOrProcedureItem(cleanName) || isSurgicalOrProcedureItem(rawLabel) || isSurgicalOrProcedureItem(item))) {
            const isProc = /procedure/i.test(rawLabel) || /procedure/i.test(cleanName);
            tabKey = isProc ? "procedure" : "surgicalHistory";
          }
          if (tabKey !== "medicalProblems" || !isSurgicalOrProcedureItem(cleanName)) {
            if (!tabMap[tabKey]) tabMap[tabKey] = [];
            if (!tabMap[tabKey].some((s) => s.toLowerCase() === cleanName.toLowerCase())) {
              tabMap[tabKey].push(cleanName);
            }
          }
        }

        const lowerRaw = (rawLabel || "").toLowerCase();

        // 1. Surgical History answer detection (check "don't know" before "no")
        const isSurg = tabKey === "surgicalHistory" || /surgical\s*history/i.test(rawLabel) || /surger(?:y|ies)/i.test(rawLabel) || (typeof item === "object" && (item?.category_id === "surgical_history" || item?.category === "surgicalHistory"));
        if (isSurg) {
          const sObjAns = typeof item === "object" && item !== null ? (item?.surgicalAnswer || item?.answer || item?.userAnswer || item?.selectedAnswer) : null;
          if (sObjAns) {
            const sVal = String(sObjAns).toLowerCase().replace(/\s+/g, "_");
            if (sVal.includes("don't_know") || sVal.includes("dont_know")) initialSurgicalAns = "don't_know";
            else if (sVal.includes("yes")) initialSurgicalAns = "yes";
            else if (sVal.includes("no")) initialSurgicalAns = "no";
          } else {
            if (lowerRaw.includes("don't know") || lowerRaw.includes("dont know")) initialSurgicalAns = "don't_know";
            else if (lowerRaw.includes("yes")) initialSurgicalAns = "yes";
            else if (lowerRaw.includes("no")) initialSurgicalAns = "no";
          }
        }

        // 2. Procedure answer detection (check "don't know" before "no")
        const isProc = tabKey === "procedure" || /procedure/i.test(rawLabel) || (typeof item === "object" && (item?.category_id === "procedures" || item?.category_id === "procedure" || item?.category === "procedure"));
        if (isProc) {
          const pObjAns = typeof item === "object" && item !== null ? (item?.procedureAnswer || item?.surgicalAnswer || item?.answer || item?.userAnswer || item?.selectedAnswer) : null;
          if (pObjAns) {
            const pVal = String(pObjAns).toLowerCase().replace(/\s+/g, "_");
            if (pVal.includes("don't_know") || pVal.includes("dont_know")) initialProcedureAns = "don't_know";
            else if (pVal.includes("yes")) initialProcedureAns = "yes";
            else if (pVal.includes("no")) initialProcedureAns = "no";
          } else {
            if (lowerRaw.includes("don't know") || lowerRaw.includes("dont know")) initialProcedureAns = "don't_know";
            else if (lowerRaw.includes("yes")) initialProcedureAns = "yes";
            else if (lowerRaw.includes("no")) initialProcedureAns = "no";
          }
        }
        if (tabKey === "other" || /hospitalization:/i.test(rawLabel) || /medical history:/i.test(rawLabel)) {
          if (/hospitalization:/i.test(rawLabel)) {
            initialHosp = rawLabel.replace(/.*hospitalization:\s*/i, "").trim();
          }
          if (/other medical history:/i.test(rawLabel)) {
            initialMedHist = rawLabel.replace(/.*other medical history:\s*/i, "").trim();
          } else if (/medical history:/i.test(rawLabel)) {
            initialMedHist = rawLabel.replace(/.*medical history:\s*/i, "").trim();
          }
        }
        if (tabKey === "custom" || isCustomItemOrQuestion(item) || isCustomItemOrQuestion(rawLabel)) {
          const id = typeof item === "object" && item !== null ? (item.questionId || item.question_id || item.customQuestionId || item.id) : null;
          const ans = typeof item === "object" && item !== null ? (item.userAnswer ?? item.answer ?? item.selectedAnswer) : null;
          const itemType = typeof item === "object" && item !== null ? (item.answer_type || item.type || "") : "";

          if (id && ans) {
            existingAnswers[id] = ans;
            existingAnswers[String(id)] = ans;
          }

          // Extract question title and answer from label like "Question: Answer"
          const colonIdx = rawLabel.indexOf(":");
          if (colonIdx > 0) {
            const qTitle = cleanMedicalHistoryLabel(rawLabel.substring(0, colonIdx)).trim();
            const qVal = rawLabel.substring(colonIdx + 1).trim();
            const effectiveAns = (ans !== null && ans !== undefined && String(ans).trim()) ? ans : qVal;

            if (itemType) {
              existingAnswers[`${qTitle.toLowerCase()}___${itemType.toLowerCase()}`] = effectiveAns;
            }
            if (id) {
              existingAnswers[id] = effectiveAns;
              existingAnswers[String(id)] = effectiveAns;
            }
            existingAnswers[qTitle] = effectiveAns;
            existingAnswers[qTitle.toLowerCase()] = effectiveAns;
          }
        }
        if (typeof item === "object" && item !== null && item.allSelectedQuestions && Array.isArray(item.allSelectedQuestions)) {
          item.allSelectedQuestions.forEach((sq: any) => {
            if (sq && (sq.userAnswer !== undefined || sq.answer !== undefined || sq.selectedAnswer !== undefined)) {
              const sqAns = sq.userAnswer ?? sq.answer ?? sq.selectedAnswer;
              const sqId = sq.questionId || sq.question_id || sq.customQuestionId || sq.id;
              const sqType = (sq.answer_type || sq.type || "").toLowerCase().trim();
              const sqTitle = (sq.question || sq.questionText || sq.label || "").trim();
              if (sqId) {
                existingAnswers[sqId] = sqAns;
                existingAnswers[String(sqId)] = sqAns;
              }
              if (sqTitle) {
                if (sqType) {
                  existingAnswers[`${sqTitle.toLowerCase()}___${sqType}`] = sqAns;
                }
                existingAnswers[sqTitle] = sqAns;
                existingAnswers[sqTitle.toLowerCase()] = sqAns;
              }
            }
          });
        }
      });

      setSelectedItemsByTab(tabMap);
      setSelectedItems(tabMap[initialCategory] || []);
      setSurgicalAnswer(initialSurgicalAns);
      setProcedureAnswer(initialProcedureAns);
      if (initialHosp) setHospitalizationValue(initialHosp);
      if (initialMedHist) setMedicalHistoryValue(initialMedHist);
      try {
        const cachedAns = localStorage.getItem('emr_custom_answers');
        if (cachedAns) {
          const parsed = JSON.parse(cachedAns);
          if (parsed && typeof parsed === 'object') {
            Object.assign(existingAnswers, parsed);
          }
        }
        const cachedIds = localStorage.getItem('emr_custom_selected_ids');
        if (cachedIds) {
          const parsedIds = JSON.parse(cachedIds);
          if (Array.isArray(parsedIds)) {
            setSelectedCustomQuestionIds(parsedIds);
          }
        }
      } catch (e) {}

      if (Object.keys(existingAnswers).length > 0) {
        setPreviewAnswers((prev) => ({ ...prev, ...existingAnswers }));
      }

      if (initialCategory === "custom" && questionId) {
        const fetchQuestion = async () => {
          try {
            const token = localStorage.getItem('authToken') || '';
            const response = await axios.get(`/apiV1/custom-questions/${questionId}/`, {
              headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
              }
            });
            const data = response.data;
            setEditingQuestionId(questionId ? String(questionId) : null);
            setQuestionText(data.question || "");
            const normalizedType = (data.answer_type || data.type || "multi_select").toLowerCase();
            const uiType = normalizedType === "paragraph" || normalizedType === "para" || normalizedType === "textarea" ? "paragraph" : normalizedType === "text" ? "short_answer" : normalizedType;
            setAnswerType(uiType);
            setRequired(data.required || false);
            if (data.options && Array.isArray(data.options)) {
              setOptions(data.options.map((opt: any) => typeof opt === "string" ? opt : opt.option_text || opt.label || ""));
            } else {
              setOptions(["Yes", "No"]);
            }
          } catch (error) {
            console.error("Failed to fetch question:", error);
          }
        };
        fetchQuestion();
      }
    } else {
      setSelectedCategory("medicalProblems");
      setQuestionText("");
      setAnswerType("multi_select");
      setOptions(["", ""]);
      setRequired(false);
      setSearchValue("");
      setSelectedItems([]);
      setSelectedItemsByTab({});
      setSurgicalAnswer(null);
      setProcedureAnswer(null);
      setBackendSearchResults(null);
      setIsSearching(false);
      setShowDropdown(false);
      setHighlightedIndex(-1);
      setEditingQuestionId(null);
      if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    }
  }, [open, initialCategory, questionId, fetchSavedCustomQuestions, previewItems]);

  // Intelligent Search against real emr_training_data
  useEffect(() => {
    const term = debouncedSearchValue.trim();
    if (!term || term.length < 2 || !doctorId) {
      setBackendSearchResults(null);
      setIsSearching(false);
      return;
    }
    const mapping: Record<string, string> = {
      medicalProblems: "medical_problems",
      surgicalHistory: "surgical_history",
      familyHistory: "family_history",
      riskFactor: "risk_factors",
      lifestyle: "lifestyle",
      allergies: "allergies",
      procedure: "procedure",
      other: "other_history",
    };
    const tabKey = mapping[selectedCategory];
    if (!tabKey) {
      setIsSearching(false);
      return;
    }

    let cancelled = false;
    setIsSearching(true);
    searchMedicalHistory(String(doctorId), {
      query: term,
      tab: tabKey,
      patient_id: patientId ? Number(patientId) : undefined,
      limit: 10,
    })
      .then((res) => {
        if (cancelled) return;
        let results: any[] = [];
        if (Array.isArray(res?.results)) {
          results = res.results;
        } else if (res?.results && typeof res.results === "object") {
          results = (res.results[tabKey] as any[]) || ((res.results as any).results as any[]) || (Object.values(res.results).flat() as any[]);
        } else if ((res as any)?.results_by_category && (res as any).results_by_category[tabKey]) {
          results = (res as any).results_by_category[tabKey];
        } else if (Array.isArray(res?.data?.results)) {
          results = res.data.results;
        }
        const mapped = (results || []).map((r: any) => {
          const cleanLbl = cleanMedicalHistoryLabel(r.chip_label || r.label || r.name);
          const rawC = r.confidence ?? r.ml_score ?? r.relevance ?? null;
          return {
            label: cleanLbl,
            confidence: getConsistentConfidence(cleanLbl, rawC),
            raw: r,
          };
        }).filter((item: any) => {
          if (!item.label) return false;
          if (selectedCategory === "medicalProblems") {
            if (isCustomItemOrQuestion(item.raw, savedCustomQuestions) || isCustomItemOrQuestion(item.label, savedCustomQuestions)) {
              return false;
            }
            if (isSurgicalOrProcedureItem(item.raw) || isSurgicalOrProcedureItem(item.label)) {
              return false;
            }
          }
          return true;
        });
        // Sort descending by confidence score
        mapped.sort((a: any, b: any) => (b.confidence ?? 0) - (a.confidence ?? 0));
        setBackendSearchResults(mapped.slice(0, 10));
      })
      .catch((e) => {
        console.error("Medical history intelligent search failed:", e);
        if (!cancelled) setBackendSearchResults(null);
      })
      .finally(() => {
        if (!cancelled) {
          setIsSearching(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [debouncedSearchValue, selectedCategory, doctorId, patientId]);

  const debouncedSearch = useCallback((query: string, category: string) => {
    if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    if (!query || query.trim().length < 2 || !onSearch) {
      return;
    }
    searchTimerRef.current = setTimeout(async () => {
      try {
        const results = await onSearch(query.trim(), category);
        const extractLabel = (r: any) => {
          if (typeof r === 'string') return r;
          if (typeof r?.label === 'string') return r.label;
          if (typeof r?.name === 'string') return r.name;
          if (typeof r?.value === 'string') return r.value;
          return '';
        };
        const extractConfidence = (r: any) => {
          if (typeof r === 'object' && r?.confidence !== undefined) return r.confidence;
          return null;
        };

        if (results?.results_by_category) {
          const allResults = Object.values(results.results_by_category)
            .flatMap((cat: any) => (cat.results || cat || []).map((r: any) => ({ label: extractLabel(r), confidence: extractConfidence(r) })));
        } else if (Array.isArray(results)) {
        } else if (results && typeof results === 'object') {
          const allResults = Object.values(results)
            .flatMap((arr: any) => Array.isArray(arr) ? arr.map((r: any) => ({ label: extractLabel(r), confidence: extractConfidence(r) })) : []);
        }
      } catch (err) {
        console.error('[Medical History Modal] Search error:', err);
      }
    }, 400);
  }, [onSearch]);

  const handleCategorySelect = (newCategoryKey: string, catObj?: any) => {
    // 1. Sync current tab selections into selectedItemsByTab
    setSelectedItemsByTab((prev) => {
      const updated = {
        ...prev,
        [selectedCategory]: selectedItems,
      };
      // 2. Set new tab selections
      const rawNext = updated[newCategoryKey] || [];
      const nextItems = newCategoryKey === "medicalProblems"
        ? rawNext.filter((i: string) => !isSurgicalOrProcedureItem(i))
        : rawNext;
      setSelectedItems(nextItems);
      return updated;
    });

    touchedTabsRef.current.add(newCategoryKey);
    selectedCategoryRef.current = newCategoryKey;
    setSelectedCategory(newCategoryKey);
    setSearchValue("");
    setBackendSearchResults(null);
    setShowDropdown(false);
    setHighlightedIndex(-1);

    // INSTANTLY update options to the target tab synchronously — eliminating delay, lag, and cross-tab bleeding
    if (newCategoryKey === "custom") {
      setOptions(["", ""]);
    } else {
      const immediate = getCategoryImmediateOptions(newCategoryKey);
      setOptions(immediate);
    }

    if (newCategoryKey === "custom") {
      try {
        const cachedQuestions = localStorage.getItem('emr_custom_questions');
        if (cachedQuestions) {
          const parsed = JSON.parse(cachedQuestions);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setSavedCustomQuestions((prev) => {
              const map = new Map<string, any>();
              parsed.forEach((q: any) => map.set(String(q.id), q));
              prev.forEach((q: any) => {
                if (!map.has(String(q.id))) map.set(String(q.id), q);
              });
              return Array.from(map.values());
            });
          }
        }
        const cachedAns = localStorage.getItem('emr_custom_answers');
        if (cachedAns) {
          const parsed = JSON.parse(cachedAns);
          if (parsed && typeof parsed === 'object') {
            setPreviewAnswers((prev) => ({ ...prev, ...parsed }));
          }
        }
      } catch (e) {}
    }

    if (onCategorySelect) {
      onCategorySelect(newCategoryKey, catObj);
    }
  };

  // Prefetch suggestions for all tabs on mount so switching between tabs is 100% instant
  useEffect(() => {
    if (!doctorId || !patientId) return;
    const dynamicTabs = [
      { key: "medicalProblems", tab: "medical_problems" },
      { key: "surgicalHistory", tab: "surgical_history" },
      { key: "familyHistory", tab: "family_history" },
      { key: "riskFactor", tab: "risk_factors" },
      { key: "lifestyle", tab: "lifestyle" },
      { key: "allergies", tab: "allergies" },
      { key: "procedure", tab: "procedure" },
      { key: "other", tab: "other_history" },
    ];

    dynamicTabs.forEach(({ key, tab }) => {
      if (categoryOptionsCacheRef.current[key]?.length > 0) return;
      fetchCommonSuggestions(String(doctorId), {
        tab,
        patient_id: Number(patientId),
        patient_context: {
          complaints: selectedSymptoms?.map((s: any) => s.name || s.label || s) || [],
          diagnosis: selectedDiagnosis?.map((d: any) => d.name || d.label || d) || [],
          [tab]: [],
          selected_items: [],
        },
        limit: 10,
      }).then((response) => {
        const suggestions = Array.isArray(response) ? response : (response as any)?.suggestions;
        if (suggestions && suggestions.length > 0) {
          const optsWithConf = suggestions.map((s: any) => {
            const rawLabel = typeof s === "object" ? (s.chip_label || s.label || s.name || s.id) : s;
            const cleanLbl = cleanMedicalHistoryLabel(rawLabel);
            const rawC = typeof s === "object" ? (s.confidence ?? s.relevance_score ?? s.ml_score ?? null) : null;
            return {
              label: cleanLbl,
              confidence: getConsistentConfidence(cleanLbl, rawC),
              raw: s,
            };
          }).filter((item: any) => {
            if (!item.label) return false;
            if (key === "medicalProblems") {
              if (isCustomItemOrQuestion(item.raw, savedCustomQuestions) || isCustomItemOrQuestion(item.label, savedCustomQuestions)) {
                return false;
              }
              if (isSurgicalOrProcedureItem(item.raw) || isSurgicalOrProcedureItem(item.label)) {
                return false;
              }
            }
            return true;
          });
          categoryOptionsCacheRef.current[key] = optsWithConf;
          if (selectedCategoryRef.current === key) {
            setOptions(optsWithConf);
          }
        }
      }).catch(() => {});
    });
  }, [doctorId, patientId, selectedSymptoms, selectedDiagnosis, savedCustomQuestions]);

  useEffect(() => {
    selectedCategoryRef.current = selectedCategory;
    if (selectedCategory && selectedCategory !== "custom") {
      // If options are already in cache for this category, load immediately without network wait
      if (categoryOptionsCacheRef.current[selectedCategory]?.length > 0) {
        setOptions(categoryOptionsCacheRef.current[selectedCategory]);
        return;
      }

      const fetchDynamicOptions = async () => {
        if (!doctorId || !patientId) return false;

        const validDynamicTabs = ["medical_problems", "surgical_history", "family_history", "risk_factors", "lifestyle", "allergies", "procedure", "other_history"];
        const mapping: Record<string, string> = {
          medicalProblems: "medical_problems",
          surgicalHistory: "surgical_history",
          familyHistory: "family_history",
          riskFactor: "risk_factors",
          lifestyle: "lifestyle",
          allergies: "allergies",
          procedure: "procedure",
          other: "other_history",
        };
        const tabKey = mapping[selectedCategory];

        if (!tabKey || !validDynamicTabs.includes(tabKey)) return false;
        try {
          const response = await fetchCommonSuggestions(String(doctorId), {
            tab: tabKey,
            patient_id: Number(patientId),
            patient_context: {
              complaints: selectedSymptoms?.map(s => s.name || s.label || s) || [],
              diagnosis: selectedDiagnosis?.map(d => d.name || d.label || d) || [],
              [tabKey]: [],
              selected_items: [],
            }
          });

          const suggestions = Array.isArray(response) ? response : (response as any)?.suggestions;

          if (suggestions && suggestions.length > 0) {
            const optionsWithConfidence = suggestions.map((s: any) => {
              if (typeof s === "object") {
                const cleanLbl = cleanMedicalHistoryLabel(s.chip_label || s.label || s.name || s.id);
                const rawC = s.confidence ?? s.relevance_score ?? s.ml_score ?? null;
                return {
                  label: cleanLbl,
                  confidence: getConsistentConfidence(cleanLbl, rawC),
                  raw: s,
                };
              }
              const cleanLbl = cleanMedicalHistoryLabel(s);
              return { label: cleanLbl, confidence: getConsistentConfidence(cleanLbl, null), raw: s };
            }).filter((item: any) => {
              if (!item.label) return false;
              if (selectedCategory === "medicalProblems") {
                if (isCustomItemOrQuestion(item.raw, savedCustomQuestions) || isCustomItemOrQuestion(item.label, savedCustomQuestions)) {
                  return false;
                }
                if (isSurgicalOrProcedureItem(item.raw) || isSurgicalOrProcedureItem(item.label)) {
                  return false;
                }
              }
              return true;
            });
            categoryOptionsCacheRef.current[selectedCategory] = optionsWithConfidence;
            // Only update options if user is still on this category!
            if (selectedCategoryRef.current === selectedCategory) {
              setOptions(optionsWithConfidence);
            }
            return true;
          }
        } catch (e) {
          console.error("Failed to fetch common suggestions:", e);
        }
        return false;
      };

      fetchDynamicOptions().then(fetched => {
        if (!fetched && selectedCategoryRef.current === selectedCategory) {
          const config = getCategoryConfig(selectedCategory);
          if (config?.options && config.options.length > 0) {
            const fallbackOpts = config.options.map((o: any) => {
              if (typeof o === 'string') {
                const cleanLbl = cleanMedicalHistoryLabel(o);
                return { label: cleanLbl, confidence: getConsistentConfidence(cleanLbl, null) };
              }
              const cleanLbl = cleanMedicalHistoryLabel(o.label || o.name);
              return { label: cleanLbl, confidence: getConsistentConfidence(cleanLbl, o.confidence ?? null) };
            });
            categoryOptionsCacheRef.current[selectedCategory] = fallbackOpts;
            setOptions(fallbackOpts);
          } else {
            setOptions([]);
          }
        }
      });
    }
  }, [selectedCategory, doctorId, patientId, selectedSymptoms, selectedDiagnosis, getCategoryConfig]);

  const handleAddOption = () => {
    setOptions([...options, ""]);
  };

  const handleRemoveOption = (index: number) => {
    if (options.length > 1) {
      const newOptions = options.filter((_, i) => i !== index);
      setOptions(newOptions);
    }
  };


  const handleSaveCustomQuestion = async () => {
    touchedTabsRef.current.add("custom");
    const trimmedQuestion = questionText.trim();
    if (!trimmedQuestion) {
      message.warning("Please enter question text before saving");
      return;
    }

    if (["yes_no", "single_select", "multi_select"].includes(answerType)) {
      const validOptions = options.filter((opt) => opt && opt.trim());
      if (validOptions.length === 0) {
        message.warning("Please add at least one option");
        return;
      }
      if (hasDuplicateOptions()) {
        message.warning("Duplicate options detected. Please make all options unique.");
        return;
      }

      // Distinguish Multiple Choice vs dedicated Yes/No
      if (["single_select", "multi_select"].includes(answerType)) {
        const normalizedOpts = validOptions.map((o) => (typeof o === "string" ? o.trim().toLowerCase() : (o.option_text || "").trim().toLowerCase()));
        if (normalizedOpts.length === 2 && normalizedOpts.includes("yes") && normalizedOpts.includes("no")) {
          message.info("For Yes/No questions, please use the dedicated 'Yes / No' question type.");
          setAnswerType("yes_no");
          return;
        }
      }
    }

    setIsSavingQuestion(true);

    const docId = doctorId || localStorage.getItem('selectedDoctor') || localStorage.getItem('doctorId') || localStorage.getItem('user_id') || '1';
    const brId = branchId || localStorage.getItem('selectedBranch') || localStorage.getItem('branchId') || '1';

    const apiAnswerType = answerType;
    const payload: any = {
      doctor: docId,
      branch: brId,
      question: trimmedQuestion,
      questionText: trimmedQuestion,
      label: trimmedQuestion,
      answer_type: apiAnswerType,
      category: "custom",
      categoryLabel: "Custom",
      required: required,
    };

    if (["multi_select", "single_select", "yes_no"].includes(apiAnswerType)) {
      payload.options = options.filter(Boolean).map((opt) => ({ option_text: typeof opt === "string" ? opt : opt.option_text || opt.label }));
    }

    let savedItem: any = null;
    try {
      const token = localStorage.getItem('authToken') || '';
      const url = editingQuestionId 
        ? `/apiV1/custom-questions/${editingQuestionId}/` 
        : `/apiV1/custom-questions/`;
      
      const response = await axios({
        method: editingQuestionId ? 'patch' : 'post',
        url: url,
        data: payload,
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      savedItem = response.data;
    } catch (error: any) {
      console.warn("Custom questions API error, saving locally:", error.response?.data || error.message);
    }

    const finalQuestion = {
      ...(savedItem || {}),
      ...payload,
      id: savedItem?.id || editingQuestionId || `custom-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      options: (["multi_select", "single_select", "yes_no"].includes(apiAnswerType))
        ? options.filter(Boolean).map((opt) => typeof opt === "string" ? { option_text: opt } : opt)
        : [],
    };

    setSavedCustomQuestions((prev) => {
      let updated;
      if (editingQuestionId) {
        updated = prev.map((q) => (String(q.id) === String(editingQuestionId) ? finalQuestion : q));
      } else {
        const normFinalType = (finalQuestion.answer_type || finalQuestion.type || '').toLowerCase().trim();
        const normFinalText = (finalQuestion.question || finalQuestion.questionText || finalQuestion.label || '').toLowerCase().trim();
        const exists = prev.some((q) => 
          String(q.id) === String(finalQuestion.id) || 
          ((q.question || q.questionText || q.label || '').toLowerCase().trim() === normFinalText && 
           (q.answer_type || q.type || '').toLowerCase().trim() === normFinalType)
        );
        updated = exists 
          ? prev.map((q) => ((q.question || q.questionText || q.label || '').toLowerCase().trim() === normFinalText && 
                             (q.answer_type || q.type || '').toLowerCase().trim() === normFinalType ? finalQuestion : q))
          : [finalQuestion, ...prev];
      }
      try {
        localStorage.setItem('emr_custom_questions', JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });

    // Auto-select this question
    setSelectedCustomQuestionIds((prev) => Array.from(new Set([...prev, finalQuestion.id])));

    message.success(editingQuestionId ? "Question updated successfully!" : "Question saved to custom questions!");

    // Reset builder form for adding another question
    setQuestionText("");
    setAnswerType("multi_select");
    setOptions(["", ""]);
    setRequired(false);
    setEditingQuestionId(null);
    setIsSavingQuestion(false);
  };

  const handleAddNewQuestionClick = () => {
    setEditingQuestionId(null);
    setQuestionText("");
    setAnswerType("multi_select");
    setOptions(["", ""]);
    setRequired(false);
    setTimeout(() => {
      const panel = document.querySelector(".mh-panel");
      const formEl = document.getElementById("gf-builder-form-card");
      if (panel && formEl) {
        panel.scrollTo({
          top: formEl.offsetTop - 15,
          behavior: "smooth",
        });
      } else if (formEl) {
        formEl.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      const inputEl = document.getElementById("gf-question-textarea");
      if (inputEl) inputEl.focus();
    }, 60);
  };

  const handleEditSavedQuestion = (q: any) => {
    setEditingQuestionId(q.id);
    setQuestionText(q.question || q.questionText || q.label || "");
    const normalizedType = (q.answer_type || q.type || "multi_select").toLowerCase();
    const uiType = normalizedType === "paragraph" || normalizedType === "para" || normalizedType === "textarea" ? "paragraph" : normalizedType === "text" ? "short_answer" : normalizedType;
    setAnswerType(uiType);
    setRequired(q.required || false);
    if (q.options && Array.isArray(q.options)) {
      setOptions(q.options.map((opt: any) => (typeof opt === "string" ? opt : opt.option_text || opt.label || "")));
    } else {
      setOptions(["Yes", "No"]);
    }
    setTimeout(() => {
      const panel = document.querySelector(".mh-panel");
      const formEl = document.getElementById("gf-builder-form-card");
      if (panel && formEl) {
        panel.scrollTo({
          top: formEl.offsetTop - 15,
          behavior: "smooth",
        });
      } else if (formEl) {
        formEl.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      const inputEl = document.getElementById("gf-question-textarea");
      if (inputEl) inputEl.focus();
    }, 80);
  };

  const handleDeleteSavedQuestion = async (id: any, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const docId = doctorId || localStorage.getItem('selectedDoctor') || localStorage.getItem('doctorId') || localStorage.getItem('user_id') || '1';
    const brId = branchId || localStorage.getItem('selectedBranch') || localStorage.getItem('branchId') || '1';

    try {
      const token = localStorage.getItem('authToken') || '';
      await axios.delete(`/apiV1/custom-questions/${id}/`, {
        params: { doctor: docId, branch: brId },
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
    } catch (err: any) {
      if (err?.response?.status === 404) {
        try {
          const token = localStorage.getItem('authToken') || '';
          await axios.delete(`/apiV1/custom-questions/${id}/`, {
            headers: {
              "Authorization": `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          });
        } catch (_e) {
          // Silently handle if question was already removed or endpoint not registered
        }
      } else {
        console.warn("Delete custom question notice:", err?.message || err);
      }
    }

    setSavedCustomQuestions((prev) => {
      const updated = prev.filter((q) => String(q.id) !== String(id));
      try {
        localStorage.setItem('emr_custom_questions', JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });
    setSelectedCustomQuestionIds((prev) => prev.filter((item) => String(item) !== String(id)));
    setPreviewAnswers((prev) => {
      const next = { ...prev };
      delete next[id];
      delete next[String(id)];
      const targetQ = savedCustomQuestions.find(q => String(q.id) === String(id));
      if (targetQ) {
        const qText = targetQ.question || targetQ.questionText || targetQ.label;
        if (qText) {
          delete next[qText];
          delete next[qText.toLowerCase()];
        }
      }
      try {
        localStorage.setItem('emr_custom_answers', JSON.stringify(next));
      } catch (e) {}
      return next;
    });
    if (editingQuestionId && String(editingQuestionId) === String(id)) {
      handleAddNewQuestionClick();
    }

    // Immediately remove corresponding chips from the medical history preview
    if (previewItems && previewItems.length > 0 && onRemoveChip) {
      const targetQ = savedCustomQuestions.find((q) => String(q.id) === String(id));
      const qText = (targetQ?.question || targetQ?.questionText || targetQ?.label || "").trim().toLowerCase();
      previewItems.forEach((item: any) => {
        const itemId = typeof item === "object" && item !== null ? (item.questionId || item.question_id || item.customQuestionId || item.id) : null;
        const itemRaw = typeof item === "string" ? item : (item?.label || item?.name || "");
        const itemColon = itemRaw.indexOf(":");
        const itemTitle = (itemColon > 0 ? itemRaw.substring(0, itemColon) : itemRaw).trim().toLowerCase();
        if ((itemId && String(itemId) === String(id)) || (qText && itemTitle === qText)) {
          onRemoveChip(item);
        }
      });
    }

    message.info("Question deleted");
  };

  const handleToggleSelectCustomQuestion = (id: string | number) => {
    touchedTabsRef.current.add("custom");
    setSelectedCustomQuestionIds((prev) => {
      const sId = String(id);
      return prev.some((item) => String(item) === sId)
        ? prev.filter((item) => String(item) !== sId)
        : [...prev, id];
    });
  };

  const handleOptionChange = (index: number, value: string) => {
    const newOptions = [...options];
    newOptions[index] = value;
    setOptions(newOptions);
  };

  const handleChipToggle = (item: string) => {
    const trimmed = (item || "").trim();
    if (!trimmed) return;
    const cleanItem = cleanMedicalHistoryLabel(trimmed);
    if (!cleanItem) return;

    setSelectedItems((prev) => {
      const exists = prev.some((i) => i.toLowerCase().trim() === cleanItem.toLowerCase());
      const next = exists
        ? prev.filter((i) => i.toLowerCase().trim() !== cleanItem.toLowerCase())
        : [...prev, cleanItem];
      setSelectedItemsByTab((byTab) => ({
        ...byTab,
        [selectedCategory]: next,
      }));
      return next;
    });
  };
  const getCategoryTitle = () => {
    const category = getCategoryConfig(selectedCategory);
    return category?.label || "Add new question";
  };
  const handleSubmit = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);

    const category = getCategoryConfig(selectedCategory);

    // 1. Sync current tab items
    const currentTabCleanItems = selectedItems.map((item) => cleanMedicalHistoryLabel(item)).filter(Boolean);
    if (searchValue.trim()) {
      const cleanSearch = cleanMedicalHistoryLabel(searchValue.trim());
      if (cleanSearch && !currentTabCleanItems.some((i) => i.toLowerCase() === cleanSearch.toLowerCase())) {
        currentTabCleanItems.push(cleanSearch);
      }
    }

    const allTabsSelected: Record<string, string[]> = {
      ...selectedItemsByTab,
      [selectedCategory]: currentTabCleanItems,
    };

    const bulkSubmissions: Array<{ categoryId: string; payload: any }> = [];

    // Category mapping: modal category key -> CategoryModal category ID
    const modalKeyToCategoryId: Record<string, string> = {
      medicalProblems: "medical_problems",
      surgicalHistory: "surgical_history",
      familyHistory: "family_history",
      riskFactor: "risk_factors",
      lifestyle: "lifestyle",
      allergies: "allergies",
      procedure: "procedures",
      other: "other_history",
      custom: "custom_questions",
    };

    // 2. Chip selection tabs
    const chipTabs = ["medicalProblems", "familyHistory", "riskFactor", "lifestyle", "allergies"];
    chipTabs.forEach((tabKey) => {
      // Only include tabs that were actually active/touched in this modal session
      if (selectedCategory !== tabKey && !touchedTabsRef.current.has(tabKey)) return;
      let items = (allTabsSelected[tabKey] || []).map(cleanMedicalHistoryLabel).filter(Boolean);
      if (tabKey === "medicalProblems") {
        items = items.filter((item: string) => !isSurgicalOrProcedureItem(item));
      }
      const catConfig = getCategoryConfig(tabKey);
      const catId = modalKeyToCategoryId[tabKey] || tabKey;
      if (items.length > 0) {
        bulkSubmissions.push({
          categoryId: catId,
          payload: {
            category: tabKey,
            categoryLabel: catConfig?.label,
            selectedItems: items,
          },
        });
      }
    });

    // 3. Surgical History
    if (surgicalAnswer && (selectedCategory === "surgicalHistory" || touchedTabsRef.current.has("surgicalHistory"))) {
      const config = getCategoryConfig("surgicalHistory");
      const fallback = FALLBACK_QUESTIONS.surgicalHistory;
      const displayLabel = `Surgical History (${String(surgicalAnswer).replace(/_/g, " ").replace(/^./, (c: string) => c.toUpperCase())})`;
      bulkSubmissions.push({
        categoryId: "surgical_history",
        payload: {
          category: "surgicalHistory",
          categoryLabel: config?.label || "Surgical History",
          label: displayLabel,
          displayLabel,
          question: config?.question || fallback?.question || "Have you undergone any Surgeries ?",
          surgicalAnswer,
        },
      });
    }

    // 4. Procedure
    if (procedureAnswer && (selectedCategory === "procedure" || touchedTabsRef.current.has("procedure"))) {
      const config = getCategoryConfig("procedure");
      const fallback = FALLBACK_QUESTIONS.procedure;
      const displayLabel = `Procedure (${String(procedureAnswer).replace(/_/g, " ").replace(/^./, (c: string) => c.toUpperCase())})`;
      bulkSubmissions.push({
        categoryId: "procedures",
        payload: {
          category: "procedure",
          categoryLabel: config?.label || "Procedure",
          label: displayLabel,
          displayLabel,
          question: config?.question || fallback?.question || "Have you undergone any procedures ?",
          surgicalAnswer: procedureAnswer,
          procedureAnswer,
        },
      });
    }

    // 5. Other
    if (selectedCategory === "other" || touchedTabsRef.current.has("other")) {
      const otherItems = [...(allTabsSelected["other"] || [])].filter(Boolean);
      if (hospitalizationValue.trim()) otherItems.push(`Hospitalization: ${hospitalizationValue.trim()}`);
      if (medicalHistoryValue.trim()) otherItems.push(`Other Medical History: ${medicalHistoryValue.trim()}`);

      if (otherItems.length > 0) {
        bulkSubmissions.push({
          categoryId: "other_history",
          payload: {
            category: "other",
            categoryLabel: "Other Medical History",
            selectedItems: otherItems,
            hospitalizationValue,
            medicalHistoryValue,
          },
        });
      }
    }

    // 6. Custom questions validation and collection
    // ONLY validate and submit custom questions if the custom tab was actually opened or touched!
    const isCustomTabTouched = selectedCategory === "custom" || touchedTabsRef.current.has("custom");

    if (isCustomTabTouched) {
      // Check if any required question is missing an answer
      const missingRequired = savedCustomQuestions.filter((q) => {
        if (!q.required && !q.is_required) return false;
        const isSelected = selectedCustomQuestionIds.some((id) => String(id) === String(q.id));
        if (selectedCategory !== "custom" && !isSelected) return false;
        const qText = (q.question || q.questionText || q.label || "").trim();
        const qType = (q.answer_type || q.type || "").toLowerCase().trim();
        const qCompoundKey = `${qText.toLowerCase()}___${qType}`;
        const ans = previewAnswers[q.id] ?? previewAnswers[String(q.id)] ?? previewAnswers[qCompoundKey] ?? previewAnswers[qText] ?? previewAnswers[qText.toLowerCase()];
        const hasAnswer = Array.isArray(ans) ? ans.length > 0 : (ans !== undefined && ans !== null && String(ans).trim().length > 0);
        return !hasAnswer;
      });

      if (missingRequired.length > 0) {
        const missingNames = missingRequired.map((q) => `"${q.question || q.questionText || q.label || 'Required question'}"`).join(", ");
        message.error(`Please answer the required question(s) before submitting: ${missingNames}`);
        setIsSubmitting(false);
        return;
      }

      // Collect all custom questions that have answers provided
      const answeredCustomQuestions = savedCustomQuestions.filter((q) => {
        const qText = (q.question || q.questionText || q.label || "").trim();
        const qType = (q.answer_type || q.type || "").toLowerCase().trim();
        const qCompoundKey = `${qText.toLowerCase()}___${qType}`;
        const ans = previewAnswers[q.id] ?? previewAnswers[String(q.id)] ?? previewAnswers[qCompoundKey] ?? previewAnswers[qText] ?? previewAnswers[qText.toLowerCase()];
        const hasAnswer = Array.isArray(ans) ? ans.length > 0 : (ans !== undefined && ans !== null && String(ans).trim().length > 0);
        return hasAnswer;
      });

      const draftAns = previewAnswers["draft"];
      const hasDraftAnswer = Array.isArray(draftAns) ? draftAns.length > 0 : (draftAns !== undefined && draftAns !== null && String(draftAns).trim().length > 0);

      // If on custom tab, prevent submitting if no question has an answer
      if (selectedCategory === "custom") {
        if (answeredCustomQuestions.length === 0 && (!questionText.trim() || !hasDraftAnswer)) {
          setIsSubmitting(false);
          message.warning("No question can be submitted without filling it. Please provide an answer.");
          return;
        }
      }

      if (answeredCustomQuestions.length > 0 || (selectedCategory === "custom" && questionText.trim() && hasDraftAnswer)) {
        const questionsToSubmit = answeredCustomQuestions.map((q) => {
          const qText = q.question || q.questionText || q.label || "Untitled Question";
          const qType = (q.answer_type || q.type || "").toLowerCase().trim();
          const qCompoundKey = `${qText.toLowerCase()}___${qType}`;
          const rawAns = previewAnswers[q.id] ?? previewAnswers[String(q.id)] ?? previewAnswers[qCompoundKey] ?? previewAnswers[qText] ?? previewAnswers[qText.toLowerCase()];
          let formattedAns = "";
          if (Array.isArray(rawAns)) {
            formattedAns = rawAns.filter(Boolean).join(", ");
          } else if (rawAns !== undefined && rawAns !== null && String(rawAns).trim()) {
            formattedAns = String(rawAns).trim();
          }
          const finalLabel = formattedAns ? `${qText}: ${formattedAns}` : qText;
          return {
            ...q,
            id: q.id,
            questionId: q.id,
            label: finalLabel,
            name: finalLabel,
            displayLabel: finalLabel,
            questionText: qText,
            question: qText,
            userAnswer: formattedAns,
            answer: formattedAns,
            selectedAnswer: formattedAns,
            answer_type: q.answer_type || q.type,
            category: "custom",
            categoryLabel: "Custom",
            required: !!(q.required || q.is_required),
          };
        });

        let currentDraftPayload: any = null;
        if (selectedCategory === "custom" && questionText.trim() && hasDraftAnswer) {
          let formattedDraftAns = "";
          if (Array.isArray(draftAns)) {
            formattedDraftAns = draftAns.filter(Boolean).join(", ");
          } else if (draftAns !== undefined && draftAns !== null && String(draftAns).trim()) {
            formattedDraftAns = String(draftAns).trim();
          }
          const draftLabel = formattedDraftAns ? `${questionText.trim()}: ${formattedDraftAns}` : questionText.trim();
          currentDraftPayload = {
            id: editingQuestionId || `custom-${Date.now()}`,
            questionId: editingQuestionId || `custom-${Date.now()}`,
            label: draftLabel,
            name: draftLabel,
            displayLabel: draftLabel,
            questionText: questionText.trim(),
            question: questionText.trim(),
            userAnswer: formattedDraftAns,
            answer: formattedDraftAns,
            selectedAnswer: formattedDraftAns,
            answer_type: answerType,
            category: "custom",
            categoryLabel: "Custom",
            required,
          };
        }

        const allCustom = currentDraftPayload
          ? [
              currentDraftPayload,
              ...questionsToSubmit.filter((q) => {
                const sameText = (q.question || q.label)?.toLowerCase().trim() === (currentDraftPayload.question || currentDraftPayload.label)?.toLowerCase().trim();
                const sameType = (q.answer_type || q.type || '').toLowerCase().trim() === (currentDraftPayload.answer_type || '').toLowerCase().trim();
                return !(sameText && sameType);
              })
            ]
          : questionsToSubmit;

        if (allCustom.length > 0) {
          const mainItem = allCustom[0];
          bulkSubmissions.push({
            categoryId: "custom_questions",
            payload: {
              ...mainItem,
              id: mainItem.id || `custom-${Date.now()}`,
              label: mainItem.label,
              name: mainItem.label,
              category: "custom",
              categoryLabel: "Custom",
              allSelectedQuestions: allCustom,
            },
          });
        }
      }
    }

    if (bulkSubmissions.length === 0) {
      setIsSubmitting(false);
      message.warning("Please select or enter at least one medical history item before submitting.");
      return;
    }

    try {
      try {
        localStorage.setItem('emr_custom_answers', JSON.stringify(previewAnswers));
        localStorage.setItem('emr_custom_selected_ids', JSON.stringify(selectedCustomQuestionIds));
      } catch (e) {}

      if (onSubmit) {
        const primarySub = bulkSubmissions.find(s => s.payload.category === selectedCategory) || bulkSubmissions[0];
        await onSubmit({
          ...primarySub.payload,
          bulkSubmissions,
        });
      }
      setIsSubmitting(false);
      onClose();
    } catch (error) {
      console.error("Error submitting medical history:", error);
      setIsSubmitting(false);
    }
  };

  const ANSWER_TYPE_OPTIONS = [
    { label: "Multiple choice", value: "multi_select", icon: "☐" },
    { label: "Single choice", value: "single_select", icon: "◯" },
    { label: "Yes / No", value: "yes_no", icon: "✓" },
    { label: "Short answer", value: "short_answer", icon: "▭" },
    { label: "Paragraph", value: "paragraph", icon: "▯" },
  ];

  const handleAnswerTypeChange = (newType: string) => {
    setAnswerType(newType);

    if (newType === "yes_no") {
      // Yes / No is exclusively for Yes and No
      setOptions(["Yes", "No"]);
    } else if (newType === "single_select") {
      // Single choice should have distinct options, not Yes/No
      const nonYesNo = options
        .map((opt) => (typeof opt === "string" ? opt.trim() : opt.option_text?.trim() || ""))
        .filter((opt) => opt && opt.toLowerCase() !== "yes" && opt.toLowerCase() !== "no");
      if (nonYesNo.length > 0) {
        setOptions(nonYesNo);
      } else {
        setOptions(["", ""]);
      }
    } else if (newType === "multi_select") {
      // Multiple choice should have distinct options, not Yes/No
      const nonYesNo = options
        .map((opt) => (typeof opt === "string" ? opt.trim() : opt.option_text?.trim() || ""))
        .filter((opt) => opt && opt.toLowerCase() !== "yes" && opt.toLowerCase() !== "no");
      if (nonYesNo.length >= 2) {
        setOptions(nonYesNo.slice(0, 10));
      } else if (nonYesNo.length === 1) {
        setOptions([nonYesNo[0], ""]);
      } else {
        setOptions(["", ""]);
      }
    } else {
      setOptions([]);
    }
  };

  const sanitizeInput = (input: string) => {
    if (!input) return "";
    return input.replace(/<[^>]*>/g, "").replace(/[<>"'&]/g, "").trim().substring(0, 500);
  };

  const handleQuestionChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    if (value.length <= 500) {
      setQuestionText(value);
    }
  };

  const validateOption = (value: string) => {
    if (!value) return "";
    return value.replace(/<[^>]*>/g, "").replace(/[<>"'&]/g, "").trim().substring(0, 100);
  };

  const hasDuplicateOptions = () => {
    const validOptions = options.filter((opt) => opt && (typeof opt === "string" ? opt.trim() : opt.option_text?.trim()));
    const uniqueOptions = new Set(validOptions.map((opt) => (typeof opt === "string" ? opt.toLowerCase() : opt.option_text?.toLowerCase())));
    return uniqueOptions.size !== validOptions.length;
  };

  const isSubmitDisabled = () => {
    if (selectedCategory === "surgicalHistory") {
      if (surgicalAnswer) return false;
    } else if (selectedCategory === "procedure") {
      if (procedureAnswer) return false;
    } else if (selectedCategory === "other") {
      if (hospitalizationValue.trim() || medicalHistoryValue.trim()) return false;
    } else if (selectedCategory !== "custom") {
      if (selectedItems.length > 0 || Boolean(searchValue.trim())) return false;
    }

    for (const items of Object.values(selectedItemsByTab)) {
      if (Array.isArray(items) && items.length > 0) return false;
    }
    if (surgicalAnswer) return false;
    if (procedureAnswer) return false;
    if (hospitalizationValue.trim() || medicalHistoryValue.trim()) return false;

    const hasAnyCustomAnswer = Object.values(previewAnswers).some((ans) =>
      Array.isArray(ans) ? ans.length > 0 : Boolean(ans && String(ans).trim())
    );
    if (hasAnyCustomAnswer) return false;

    if (selectedCategory === "custom") {
      if (savedCustomQuestions.length > 0) return false;
      if (questionText.trim()) return false;
    }

    return true;
  };

  const renderGoogleFormCustomContent = () => (
    <div className="google-form-custom">
      {/* ── 1. Live Preview of ALL Questions (Top of tab with Add New Question button) ── */}
      <div className="gf-preview-section" style={{ marginTop: 0 }}>
        <div
          className="gf-preview-header"
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 14,
          }}
        >
          <div
            className="gf-preview-label"
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              fontSize: 14,
              fontWeight: 600,
              color: "#01549A",
              margin: 0,
            }}
          >
            <EyeOutlined style={{ color: "#01549A", fontSize: 16 }} />
            <span>Custom Questions ({savedCustomQuestions.length})</span>
          </div>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleAddNewQuestionClick}
            className="gf-top-add-btn"
            style={{
              background: "#01549A",
              borderColor: "#01549A",
              borderRadius: 6,
              fontWeight: 500,
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
            }}
          >
            Add New Question
          </Button>
        </div>

        {savedCustomQuestions.length === 0 ? (
          <div className="gf-preview-empty">
            <FormOutlined style={{ fontSize: 24, color: "#94a3b8", marginBottom: 6 }} />
            <div>No custom questions yet. Click &quot;Add New Question&quot; below to create one.</div>
          </div>
        ) : (
          <div className="gf-preview-cards-container">
            {savedCustomQuestions.map((q: any, qIdx: number) => {
              const qText = q.question || q.questionText || q.label || "Untitled Question";
              const qType =
                q.answer_type === "paragraph" || q.answer_type === "para" || q.answer_type === "textarea"
                  ? "paragraph"
                  : q.answer_type === "text"
                  ? "short_answer"
                  : q.answer_type || "multi_select";
              const opts = Array.isArray(q.options)
                ? q.options.map((o: any) => (typeof o === "string" ? o : o.option_text || o.label || ""))
                : [];
              const qCompoundKey = `${qText.toLowerCase().trim()}___${qType.toLowerCase().trim()}`;
              const currentAnswer =
                previewAnswers[q.id] ??
                previewAnswers[String(q.id)] ??
                previewAnswers[qCompoundKey] ??
                previewAnswers[qText] ??
                previewAnswers[qText.toLowerCase()] ??
                "";

              return (
                <div key={`preview-sel-${q.id}-${qIdx}`} className="gf-preview-card" style={{ maxWidth: "100%", overflowWrap: "break-word", wordBreak: "break-word" }}>
                  <div
                    className="gf-preview-card-header"
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                      marginBottom: 12,
                      gap: 12,
                    }}
                  >
                    <div
                      className="gf-preview-question"
                      style={{
                        flex: 1,
                        minWidth: 0,
                        display: "flex",
                        alignItems: "flex-start",
                        gap: 8,
                        flexWrap: "wrap",
                        overflowWrap: "break-word",
                        wordBreak: "break-word",
                      }}
                    >
                      <span
                        style={{
                          flex: 1,
                          minWidth: 0,
                          wordBreak: "break-word",
                          overflowWrap: "break-word",
                          whiteSpace: "normal",
                          lineHeight: 1.4,
                        }}
                      >
                        <span className="gf-preview-num">Q{qIdx + 1}.</span> {qText}
                      </span>
                      {q.required && <span className="gf-required-star" style={{ flexShrink: 0 }}>*</span>}
                      <span
                        style={{
                          fontSize: 11,
                          background: "#f1f5f9",
                          color: "#475569",
                          padding: "2px 8px",
                          borderRadius: 10,
                          fontWeight: 500,
                          flexShrink: 0,
                          alignSelf: "flex-start",
                        }}
                      >
                        {qType === "paragraph" ? "Paragraph" : qType === "short_answer" ? "Short Answer" : qType === "yes_no" ? "Yes / No" : qType === "single_select" ? "Single Choice" : "Multiple Choice"}
                      </span>
                    </div>

                    {/* Three dots action dropdown containing Edit and Delete */}
                    <div className="gf-preview-card-actions" style={{ display: "flex", alignItems: "center", flexShrink: 0 }} onClick={(e) => e.stopPropagation()}>
                      <Dropdown
                        trigger={["click"]}
                        placement="bottomRight"
                        menu={{
                          items: [
                            {
                              key: "edit",
                              icon: <EditOutlined style={{ color: "#01549A" }} />,
                              label: <span style={{ color: "#01549A", fontWeight: 500 }}>Edit</span>,
                              onClick: () => handleEditSavedQuestion(q),
                            },
                            {
                              key: "delete",
                              icon: <DeleteOutlined style={{ color: "#ef4444" }} />,
                              label: <span style={{ color: "#ef4444", fontWeight: 500 }}>Delete</span>,
                              danger: true,
                              onClick: (info) => {
                                if (info?.domEvent) info.domEvent.stopPropagation();
                                handleDeleteSavedQuestion(q.id);
                              },
                            },
                          ],
                        }}
                      >
                        <Button
                          type="text"
                          shape="circle"
                          size="small"
                          icon={<MoreOutlined style={{ fontSize: 18, color: "#64748b" }} />}
                          onClick={(e) => e.stopPropagation()}
                          style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 32, height: 32 }}
                        />
                      </Dropdown>
                    </div>
                  </div>

                  <div className="gf-preview-answers">
                    {(qType === "yes_no" || qType === "single_select") && (
                      <Radio.Group
                        value={currentAnswer || ""}
                        onChange={(e) => handlePreviewAnswerChange(q.id, e.target.value, qType)}
                        className="gf-preview-radio-group-live"
                        style={{ display: "flex", flexDirection: "column", gap: 10 }}
                      >
                        {opts.filter(Boolean).map((val: string, i: number) => (
                          <Radio key={i} value={val} className="gf-preview-radio-live">
                            {val}
                          </Radio>
                        ))}
                      </Radio.Group>
                    )}
                    {qType === "multi_select" && (
                      <div className="gf-preview-checkbox-group-live" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                        {opts.filter(Boolean).map((val: string, i: number) => {
                          const isChecked = Array.isArray(currentAnswer) && currentAnswer.includes(val);
                          return (
                            <label
                              key={i}
                              className="gf-preview-checkbox-live"
                              style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer", fontSize: 14 }}
                            >
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => handlePreviewAnswerChange(q.id, val, "multi_select")}
                                style={{ width: 18, height: 18, accentColor: "#01549A", cursor: "pointer" }}
                              />
                              <span>{val}</span>
                            </label>
                          );
                        })}
                      </div>
                    )}
                    {qType === "short_answer" && (
                      <Input
                        className="gf-preview-short-input"
                        placeholder="Your answer"
                        value={currentAnswer || ""}
                        maxLength={60}
                        onChange={(e) => handlePreviewAnswerChange(q.id, e.target.value, "short_answer")}
                        style={{
                          maxWidth: "100%",
                          borderTop: "none",
                          borderLeft: "none",
                          borderRight: "none",
                          borderRadius: 0,
                          borderBottom: "1px solid #94a3b8",
                          fontSize: 14,
                        }}
                      />
                    )}
                    {qType === "paragraph" && (
                      <Input.TextArea
                        className="gf-preview-paragraph-input"
                        placeholder="Your detailed answer"
                        value={currentAnswer || ""}
                        maxLength={60}
                        onChange={(e) => handlePreviewAnswerChange(q.id, e.target.value, "paragraph")}
                        autoSize={{ minRows: 2, maxRows: 5 }}
                        style={{ maxWidth: "100%", fontSize: 14 }}
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ── 2. The Form for Creating / Editing Custom Questions (Builder Card) ── */}
      <div id="gf-builder-form-card" className="gf-builder-card" style={{ marginTop: 20 }}>
        <div className="gf-builder-stripe" />
        
        <div className="gf-builder-header">
          <div className="gf-builder-title">
            <FormOutlined style={{ color: "#673ab7" }} />
            <span>{editingQuestionId ? "Edit Custom Question" : "Create New Custom Question"}</span>
          </div>
          {editingQuestionId && (
            <Button
              type="text"
              size="small"
              onClick={handleAddNewQuestionClick}
              className="gf-cancel-edit-btn"
            >
              Cancel Edit
            </Button>
          )}
        </div>

        <div className="gf-question-section">
          <div className="gf-question-label">Question</div>
          <Input.TextArea
            id="gf-question-textarea"
            className="gf-question-input"
            placeholder="Enter your question here..."
            value={questionText}
            onChange={handleQuestionChange}
            autoSize={{ minRows: 2, maxRows: 4 }}
            maxLength={60}
          />
          <div className="gf-char-counter">{questionText.length}/60</div>
        </div>

        <div className="gf-answer-type-section">
          <div className="gf-section-label">Answer type</div>
          <Select
            className="gf-answer-type-select"
            value={answerType}
            onChange={handleAnswerTypeChange}
            options={ANSWER_TYPE_OPTIONS.map((opt) => ({
              label: (
                <span className="gf-option-item">
                  <span className="gf-option-icon">{opt.icon}</span>
                  {opt.label}
                </span>
              ),
              value: opt.value,
            }))}
          />
        </div>

        {(answerType === "yes_no" || answerType === "single_select" || answerType === "multi_select") && (
          <div className="gf-options-section">
            <div className="gf-section-label">Options</div>
            <div className="gf-options-list">
              {options.map((opt, index) => {
                const optVal = typeof opt === "string" ? opt : opt.option_text || "";
                return (
                  <div key={index} className="gf-option-row">
                    <span className="gf-option-bullet">
                      {answerType === "multi_select" ? "☐" : "◯"}
                    </span>
                    <Input
                      className="gf-option-input"
                      value={optVal}
                      placeholder={`Enter option ${index + 1}`}
                      onChange={(e) => handleOptionChange(index, e.target.value)}
                      maxLength={60}
                      disabled={answerType === "yes_no"}
                      readOnly={answerType === "yes_no"}
                    />
                    {options.length > 1 && answerType !== "yes_no" && (
                      <Button
                        type="text"
                        size="small"
                        icon={<CloseOutlined />}
                        className="gf-remove-option-btn"
                        onClick={() => handleRemoveOption(index)}
                      />
                    )}
                  </div>
                );
              })}
            </div>

            {options.length < 10 && answerType !== "yes_no" && (
              <Button
                type="dashed"
                icon={<PlusOutlined />}
                onClick={handleAddOption}
                className="gf-add-option-btn"
              >
                Add Option
              </Button>
            )}
          </div>
        )}

        <div className="gf-builder-footer">
          <div
            className={`gf-required-toggle ${required ? "active" : ""}`}
            onClick={() => setRequired(!required)}
          >
            <span className="gf-required-toggle-label">Required</span>
            <Switch
              size="small"
              checked={required}
              onChange={(checked) => setRequired(checked)}
              className="gf-switch"
            />
          </div>

          <div className="gf-builder-actions">
            <Button
              type="primary"
              onClick={handleSaveCustomQuestion}
              loading={isSavingQuestion}
              className="gf-save-question-btn"
              style={{
                backgroundColor: "#01549A",
                borderColor: "#01549A",
                color: "#ffffff",
                fontWeight: 600,
              }}
            >
              {editingQuestionId ? "Update Question" : "Save Question"}
            </Button>
            {editingQuestionId && (
              <Button onClick={handleAddNewQuestionClick} className="gf-cancel-btn">
                Cancel
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  const renderSurgicalHistoryContent = () => {
    const config = getCategoryConfig("surgicalHistory");
    const fallback = FALLBACK_QUESTIONS.surgicalHistory;
    const answers = config?.answers || ["Yes", "No", "Don't know"];
    const surgicalOptions = [
      "Appendectomy", "Cholecystectomy", "Cesarean Section", "Hernia Repair",
      "Hysterectomy", "CABG", "Knee Replacement", "Hip Replacement", "Tonsillectomy", "Cataract Surgery",
      "Thyroidectomy", "Laparoscopy", "Mastectomy", "Spinal Fusion", "Angioplasty", "Stent Placement",
      "Bariatric Surgery", "Prostatectomy", "Bowel Resection", "Carpal Tunnel Release", "Pacemaker Implantation"
    ];
    const cachedSurg = categoryOptionsCacheRef.current["surgicalHistory"] || [];
    const categoryOptions = [...cachedSurg, ...(config?.options || []), ...surgicalOptions];

    return (
      <div className="surgical-history-content">
        <div className="surgical-question">
          {config?.question || fallback?.question || "Have you undergone any Surgeries ?"}
        </div>
        <Segmented
          key="surgical-segmented"
          className="surgical-segmented no-slide"
          options={answers.map((a: string) => ({ label: a, value: a.toLowerCase().replace(/\s+/g, "_") }))}
          value={surgicalAnswer}
          onChange={setSurgicalAnswer}
        />
        {surgicalAnswer === "yes" && (
          <div style={{ marginTop: 16 }}>
            {renderChipSelectionContent("Add Surgeries", categoryOptions)}
          </div>
        )}
      </div>
    );
  };

  const renderProcedureContent = () => {
    const config = getCategoryConfig("procedure");
    const fallback = FALLBACK_QUESTIONS.procedure;
    const answers = config?.answers || ["Yes", "No", "Don't know"];
    const procedureOptions = [
      "Endoscopy", "Colonoscopy", "Biopsy", "Angiography", "Dialysis",
      "Bronchoscopy", "Lumbar Puncture", "CT Scan", "MRI", "Ultrasound",
      "Echocardiogram", "ECG / EKG", "Holter Monitoring", "Bone Marrow Aspiration", "Chemotherapy Session",
      "Radiation Session", "Blood Transfusion", "Upper GI Endoscopy", "Coronary Angiogram"
    ];
    const cachedProc = categoryOptionsCacheRef.current["procedure"] || [];
    const categoryOptions = [...cachedProc, ...(config?.options || []), ...procedureOptions];

    return (
      <div className="surgical-history-content">
        <div className="surgical-question">
          {config?.question || fallback?.question || "Have you undergone any procedures ?"}
        </div>
        <Segmented
          key="procedure-segmented"
          className="surgical-segmented no-slide"
          options={answers.map((a: string) => ({ label: a, value: a.toLowerCase().replace(/\s+/g, "_") }))}
          value={procedureAnswer}
          onChange={setProcedureAnswer}
        />
        {procedureAnswer === "yes" && (
          <div style={{ marginTop: 16 }}>
            {renderChipSelectionContent("Add Procedures", categoryOptions)}
          </div>
        )}
      </div>
    );
  };

  const renderChipSelectionContent = (title: string, defaultOptions: any[]) => {
    const mapping: Record<string, string> = {
      medicalProblems: "medical_problems",
      surgicalHistory: "surgical_history",
      familyHistory: "family_history",
      riskFactor: "risk_factors",
      lifestyle: "lifestyle",
      allergies: "allergies",
      allergic_information: "allergies",
      procedure: "procedure",
      other: "other_history",
      custom: "custom_questions",
    };
    const tabKey = mapping[selectedCategory] || selectedCategory;

    const rawOptions = (searchValue.trim()
      ? (backendSearchResults ?? defaultOptions.filter((opt: any) => {
          const raw = typeof opt === "string" ? opt : opt?.label || opt?.name;
          const label = cleanMedicalHistoryLabel(raw);
          return label?.toLowerCase().includes(searchValue.trim().toLowerCase());
        }))
      : defaultOptions
    ).filter((opt: any) => {
      const raw = typeof opt === "string" ? opt : opt?.label || opt?.name || "";
      const label = cleanMedicalHistoryLabel(raw);
      if (!label) return false;

      // Filter for medicalProblems: strictly no custom, surgical, or procedure
      if (selectedCategory === "medicalProblems") {
        if (isCustomItemOrQuestion(opt, savedCustomQuestions) || isCustomItemOrQuestion(raw, savedCustomQuestions) || isCustomItemOrQuestion(label, savedCustomQuestions)) {
          return false;
        }
        if (isSurgicalOrProcedureItem(opt) || isSurgicalOrProcedureItem(raw) || isSurgicalOrProcedureItem(label)) {
          return false;
        }
      }

      // Filter for riskFactor: strictly no family history items
      if (selectedCategory === "riskFactor") {
        if (/^family\s*history/i.test(label) || /^family/i.test(label) || (typeof opt === "object" && (opt?.category_id === "family_history" || opt?.category === "familyHistory"))) {
          return false;
        }
      }

      // Filter for familyHistory: strictly no surgical or procedure
      if (selectedCategory === "familyHistory") {
        if (isSurgicalOrProcedureItem(opt) || isSurgicalOrProcedureItem(raw) || isSurgicalOrProcedureItem(label)) {
          return false;
        }
      }

      return true;
    });

    // Deduplicate options by lowercase trimmed label, keeping highest confidence
    const deduplicatedOptionsMap = new Map<string, any>();
    (rawOptions || []).forEach((opt: any) => {
      const rawLabel = (typeof opt === "string" ? opt : opt?.label || opt?.name || "").trim();
      const label = cleanMedicalHistoryLabel(rawLabel);
      if (!label) return;
      if (selectedCategory === "medicalProblems") {
        if (isCustomItemOrQuestion(opt, savedCustomQuestions) || isCustomItemOrQuestion(rawLabel, savedCustomQuestions) || isCustomItemOrQuestion(label, savedCustomQuestions)) {
          return;
        }
        if (isSurgicalOrProcedureItem(opt) || isSurgicalOrProcedureItem(rawLabel) || isSurgicalOrProcedureItem(label)) {
          return;
        }
      }
      if (selectedCategory === "riskFactor") {
        if (/^family\s*history/i.test(label) || /^family/i.test(label) || (typeof opt === "object" && (opt?.category_id === "family_history" || opt?.category === "familyHistory"))) {
          return;
        }
      }
      if (selectedCategory === "familyHistory") {
        if (isSurgicalOrProcedureItem(opt) || isSurgicalOrProcedureItem(rawLabel) || isSurgicalOrProcedureItem(label)) {
          return;
        }
      }
      const key = label.toLowerCase();
      const rawConfidence = typeof opt === "object" && opt !== null ? (opt.confidence ?? null) : null;
      const confidence = getConsistentConfidence(label, rawConfidence);

      const existing = deduplicatedOptionsMap.get(key);
      if (!existing) {
        deduplicatedOptionsMap.set(key, { label, confidence });
      } else {
        const existingConf = existing.confidence != null ? Number(existing.confidence) : -1;
        const newConf = confidence != null ? Number(confidence) : -1;
        if (newConf > existingConf) {
          deduplicatedOptionsMap.set(key, { label, confidence });
        }
      }
    });

    const sortedOptions = Array.from(deduplicatedOptionsMap.values());
    sortedOptions.sort((a: any, b: any) => (b.confidence ?? 0) - (a.confidence ?? 0));

    // Visible selected items for this tab
    const visibleSelectedItems = selectedCategory === "medicalProblems"
      ? selectedItems.filter((item: string) => !isSurgicalOrProcedureItem(item))
      : selectedItems;

    // Fast lookup set of all currently selected items in this tab (normalized lowercase)
    const selectedNormalizedSet = new Set(
      visibleSelectedItems
        .map((item: string) => cleanMedicalHistoryLabel(item || "").toLowerCase().trim())
        .filter(Boolean)
    );

    // CRITICAL: Filter out already selected items so the suggested tags get removed,
    // and new unselected suggestions bubble up based on confidence score!
    const availableOptions = sortedOptions.filter(
      (opt: any) => !selectedNormalizedSet.has((opt.label || "").toLowerCase().trim())
    );

    // Cap at top 10 suggestions max among UNSELECTED items, sorted by highest confidence!
    const filtered = availableOptions.slice(0, 10);

    const queryTrimmed = searchValue.trim();
    const hasExactMatch = availableOptions.some(
      (opt: any) => opt.label.toLowerCase() === queryTrimmed.toLowerCase()
    ) || selectedItems.some((s) => s.toLowerCase() === queryTrimmed.toLowerCase());

    const showAddNew = queryTrimmed.length > 0 && !hasExactMatch;
    const totalDropdownItems = filtered.length + (showAddNew ? 1 : 0);

    const handleSelectOption = (label: string) => {
      handleChipToggle(label);
      setSearchValue("");
      setShowDropdown(false);
      setHighlightedIndex(-1);
    };

    const handleAddNew = async (val: string) => {
      if (!val) return;
      handleChipToggle(val);

      // 1. Train ML backend for general medical history AND this specific tab
      try {
        await addEmrTrainingData("medical_history", val);
        if (tabKey !== "medical_history") {
          await addEmrTrainingData(tabKey, val);
        }
      } catch (err) {}

      // 2. Create item in backend catalog via medicalHistoryService
      try {
        if (doctorId) {
          await medicalHistoryService.createItem(String(doctorId), {
            name: val,
            chip_label: val,
            category_id: tabKey,
            patient_id: patientId ? String(patientId) : undefined,
          });
        }
      } catch (e) {}

      setSearchValue("");
      setShowDropdown(false);
      setHighlightedIndex(-1);
    };

    return (
      <div className="chip-selection-content">
        <div className="chip-section-title">{title}</div>
        
        {visibleSelectedItems.length > 0 && (
          <div className="mh-selected-section" style={{ marginBottom: 14 }}>
            <div className="mh-selected-header" style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8, fontSize: 13, fontWeight: 600, color: '#01549A' }}>
              <CheckCircleFilled style={{ color: '#01549A' }} />
              <span>Selected ({visibleSelectedItems.length})</span>
            </div>
            <div className="mh-chip-container mh-selected-chip-list">
              {visibleSelectedItems.map((item: string, idx: number) => (
                <div
                  key={`selected-${item}-${idx}`}
                  className="mh-chip mh-selected-chip"
                  onMouseDown={(e) => e.preventDefault()}
                  style={{
                    background: '#E7F2FF',
                    borderColor: '#C3D4EA',
                    color: '#01549A',
                    cursor: 'default',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                  }}
                >
                  <span>{item}</span>
                  <CloseOutlined
                    style={{ fontSize: 11, color: '#01549A', cursor: 'pointer' }}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleChipToggle(item);
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        <div ref={searchContainerRef} className="mh-search-wrapper" style={{ position: "relative", width: "100%" }}>
          <div style={{ position: "relative", width: "100%" }}>
            <input
              ref={searchInputRef}
              type="text"
              className="ant-input chip-search-input"
              placeholder="Type & Search Press enter to add"
              value={searchValue}
              maxLength={60}
              onChange={(e) => {
                const val = e.target.value;
                setSearchValue(val);
                setShowDropdown(Boolean(val.trim()));
                setHighlightedIndex(-1);
              }}
              onClick={() => {
                setShowDropdown(true);
                setHighlightedIndex(-1);
              }}
              onFocus={() => {
                if (searchValue.trim().length > 0) {
                  setShowDropdown(true);
                  setHighlightedIndex(-1);
                }
              }}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  if (totalDropdownItems > 0) {
                    setHighlightedIndex((i) => (i + 1) % totalDropdownItems);
                  }
                } else if (e.key === "ArrowUp") {
                  e.preventDefault();
                  if (totalDropdownItems > 0) {
                    setHighlightedIndex((i) => (i <= 0 ? totalDropdownItems - 1 : i - 1));
                  }
                } else if (e.key === "Enter") {
                  e.preventDefault();
                  if (highlightedIndex >= 0 && highlightedIndex < filtered.length) {
                    handleSelectOption(filtered[highlightedIndex].label);
                  } else if (showAddNew && highlightedIndex === filtered.length) {
                    handleAddNew(queryTrimmed);
                  } else if (filtered.length > 0) {
                    handleSelectOption(filtered[0].label);
                  } else if (queryTrimmed) {
                    handleAddNew(queryTrimmed);
                  }
                } else if (e.key === "Escape") {
                  setShowDropdown(false);
                  setHighlightedIndex(-1);
                }
              }}
              style={{
                width: "100%",
                paddingRight: isSearching ? "36px" : "12px",
                borderRadius: "8px",
                border: "1px solid #bfdbfe",
                height: "40px",
                fontSize: "14px",
                boxSizing: "border-box",
                outline: "none",
              }}
            />
            {isSearching && (
              <div
                style={{
                  position: "absolute",
                  right: "12px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  pointerEvents: "none",
                  display: "flex",
                  alignItems: "center",
                }}
              >
                <Spin size="small" style={{ color: "#0B57D0" }} />
              </div>
            )}
          </div>

          {/* Search Dropdown for Top 10 Confidence Score Suggestions & Add New Button */}
          {showDropdown && (filtered.length > 0 || queryTrimmed.length > 0) && (
            <div ref={dropdownListRef} className="mh-search-suggestions">
              {filtered.map((opt: any, idx: number) => {
                const isSelected = selectedItems.some((s) => s.toLowerCase().trim() === opt.label.toLowerCase().trim());
                const conf = getConsistentConfidence(opt.label, opt.confidence);
                return (
                  <div
                    key={`dropdown-sugg-${opt.label}-${idx}`}
                    className={`mh-suggestion-item${idx === highlightedIndex ? " selected" : ""}${isSelected ? " mh-already-selected" : ""}`}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => handleSelectOption(opt.label)}
                    onMouseEnter={() => setHighlightedIndex(idx)}
                  >
                    <span className="mh-suggestion-label">{opt.label}</span>
                    {conf != null && (
                      <span className="emr-suggestion-confidence">
                        {Math.round(conf > 1 ? conf : conf * 100)}%
                      </span>
                    )}
                  </div>
                );
              })}

              {/* Add As New option if search does not match existing suggestions */}
              {showAddNew && (
                <div
                  className={`mh-suggestion-item mh-add-new-suggestion${highlightedIndex === filtered.length ? " selected" : ""}`}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => handleAddNew(queryTrimmed)}
                  onMouseEnter={() => setHighlightedIndex(filtered.length)}
                >
                  <span className="mh-add-new-text">Add "{queryTrimmed}" as new</span>
                </div>
              )}
            </div>
          )}
        </div>

        {isSearching && (
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 8, fontSize: 12, color: "#64748B" }}>
            <Spin size="small" /> Searching training data...
          </div>
        )}

        {/* Suggestion Chips Below Search Box (Max 10 with Confidence Scores) */}
        <div className="mh-chip-container" style={{ marginTop: 14 }}>
          {filtered.map((opt: any, i: number) => {
            const conf = getConsistentConfidence(opt.label, opt.confidence);
            return (
              <div
                key={`${opt.label}-${i}`}
                className="mh-chip"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  handleChipToggle(opt.label);
                  setShowDropdown(false);
                }}
              >
                <span>{opt.label}</span>
                {conf != null && (
                  <span className="emr-suggestion-confidence" style={{ marginLeft: 6 }}>
                    {Math.round(conf > 1 ? conf : conf * 100)}%
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderAllergiesContent = () => {
    const { title, options: categoryOptions } = getOptionsForCategory();
    return renderChipSelectionContent(title, categoryOptions);
  };

  const renderOtherContent = () => {
    const config = getCategoryConfig("other");
    const otherOptions = [
      "Hospitalization", "Blood Transfusion", "Trauma / Injury",
      "ICU Admission", "Chemotherapy", "Radiation Therapy",
      "Previous Surgery", "Organ Donor Status", "Tuberculosis Contact",
      "COVID-19 Hospitalization", "Occupational Hazard Exposure", "Animal Bite / Rabies"
    ];
    const cachedOther = categoryOptionsCacheRef.current["other"] || [];
    const categoryOptions = [...cachedOther, ...(config?.options || []), ...otherOptions];

    return (
      <div className="other-options-content">
        <div className="other-input-section">
          <div className="other-input-label">Any hospitalization record</div>
          <Input
            placeholder="Type hospitalization details"
            className="chip-search-input"
            value={hospitalizationValue}
            onChange={(e) => setHospitalizationValue(e.target.value)}
          />
        </div>
        <div className="other-input-section" style={{ marginBottom: 16 }}>
          <div className="other-input-label">Any significant medical history?</div>
          <Input
            placeholder="Type medical history details"
            className="chip-search-input"
            value={medicalHistoryValue}
            onChange={(e) => setMedicalHistoryValue(e.target.value)}
          />
        </div>
        {renderChipSelectionContent("Other Medical History", categoryOptions)}
      </div>
    );
  };

  const getOptionsForCategory = () => {
    const config = getCategoryConfig(selectedCategory);
    const defaultTitles: Record<string, string> = {
      medicalProblems: "Add Illnesses",
      familyHistory: "What are the illnesses that run in your family?",
      lifestyle: "Lifestyle details",
      riskFactor: "Any high risk factors",
      allergies: "Allergic details",
      surgicalHistory: "Add Surgeries",
      procedure: "Add Procedures",
      other: "Other Medical History",
    };
    const cached = categoryOptionsCacheRef.current[selectedCategory];
    const fallbackCategory = FALLBACK_CATEGORIES.find((c) => c.key === selectedCategory);
    const fallbackList = fallbackCategory?.options || [];
    const sourceList = (cached && cached.length > 0)
      ? cached
      : (config?.options && config.options.length > 0 ? config.options : []);
    const categoryOptions = [...sourceList, ...fallbackList];

    switch (selectedCategory) {
      case "medicalProblems": return { title: config?.title || defaultTitles.medicalProblems, options: categoryOptions };
      case "familyHistory": return { title: config?.title || defaultTitles.familyHistory, options: categoryOptions };
      case "lifestyle": return { title: config?.title || defaultTitles.lifestyle, options: categoryOptions };
      case "riskFactor": return { title: config?.title || defaultTitles.riskFactor, options: categoryOptions };
      case "allergies": return { title: config?.title || defaultTitles.allergies, options: categoryOptions };
      case "surgicalHistory": return { title: config?.title || defaultTitles.surgicalHistory, options: categoryOptions };
      case "procedure": return { title: config?.title || defaultTitles.procedure, options: categoryOptions };
      case "other": return { title: config?.title || defaultTitles.other, options: categoryOptions };
      default: return { title: config?.title || "Add new question", options: categoryOptions };
    }
  };

  const renderContent = () => {
    if (selectedCategory === "custom") return renderGoogleFormCustomContent();
    if (selectedCategory === "surgicalHistory") return renderSurgicalHistoryContent();
    if (selectedCategory === "procedure") return renderProcedureContent();
    if (selectedCategory === "allergies") return renderAllergiesContent();
    if (selectedCategory === "other") return renderOtherContent();
    const { title, options: categoryOptions } = getOptionsForCategory();
    return renderChipSelectionContent(title, categoryOptions);
  };

  return (
    <Modal
      open={open}
      onCancel={onClose}
      width="min(95vw, 760px)"
      footer={null}
      closable={false}
      centered
      className="add-question-modal"
      maskClosable={false}
      styles={{
        content: { borderRadius: 12, overflow: "hidden", padding: 0, maxHeight: "90vh", display: "flex", flexDirection: "column" },
        body: { padding: 0, flex: 1, overflow: "hidden", display: "flex", flexDirection: "column" },
      }}
    >
      <div className="mh-modal-header">
        <div style={{ width: 32 }} />
        <h3 className="mh-modal-title">{getCategoryTitle()}</h3>
        <Button type="text" icon={<CloseOutlined />} onClick={onClose} className="mh-modal-close-x-btn" />
      </div>

      <div className="mh-modal-body" style={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        <div className="mh-layout" style={{ flex: 1, minHeight: 0, display: "flex", height: "100%", overflow: "hidden" }}>
          <div className="mh-sidebar">
            {validatedCategories.map((cat: any) => (
              <div
                key={cat.key}
                className={`mh-sidebar-item ${selectedCategory === cat.key ? "mh-active" : ""}`}
                onClick={() => handleCategorySelect(cat.key, cat)}
              >
                {cat.label}
              </div>
            ))}
          </div>
          <div className="mh-panel" style={{ flex: 1, minWidth: 0, minHeight: 0, overflowY: "auto", maxHeight: "calc(90vh - 130px)", WebkitOverflowScrolling: "touch" }}>{renderContent()}</div>
        </div>
      </div>

      <div className="mh-modal-footer">
        <Button
          type="primary"
          shape="round"
          onClick={handleSubmit}
          disabled={isSubmitDisabled() || isSubmitting}
          loading={isSubmitting}
          className="mh-submit-btn"
        >
          {isSubmitting ? "Saving..." : "Submit"}
        </Button>
      </div>
    </Modal>
  );
};

export default AddNewQuestionModal;