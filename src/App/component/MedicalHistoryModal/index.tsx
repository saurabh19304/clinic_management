import axios from "axios";
import "./index.css";
import {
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
import { addEmrTrainingData } from "../../services/emrTrainingDataService";
import medicalHistoryService from "../../services/medicalHistoryService";
import { useDebouncedValue } from "../../components/EMR/shared/useDebounce";
import "../../page/PrescriptionModel/components/Accordion/EMRSuggestionChips.css";
import { cleanMedicalHistoryLabel } from "../../utils/cleanMedicalHistory";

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
}

const FALLBACK_CATEGORIES = [
  { key: "custom", label: "Custom", type: "custom" },
  {
    key: "medicalProblems",
    label: "Medical Problems",
    type: "chip_selection",
    title: "Add Illnesses",
    options: [
      "Diabetes Mellitus",
      "Hypertension",
      "Asthma",
      "COPD",
      "CAD",
      "CHF",
      "Atrial Fibrillation",
      "Stroke",
      "Chronic Kidney Disease",
      "Liver Cirrhosis",
      "Hypothyroidism",
    ],
  },
  {
    key: "surgicalHistory",
    label: "Surgical History",
    type: "yes_no_question",
    question: "Have you undergone any Surgeries ?",
    answers: ["Yes", "No", "Don't know"],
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
      "Diabetes",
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
    ],
  },
  {
    key: "riskFactor",
    label: "Risk Factor",
    type: "chip_selection",
    title: "Any high risk factors",
    options: [
      "Obesity",
      "Family History CAD",
      "Dyslipidemia",
      "Smoking",
      "Physical Inactivity",
      "Stress",
      "Occupational Risk",
      "Previous DVT",
      "Immobility",
      "Hormone Therapy",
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
    ],
  },
  {
    key: "procedure",
    label: "Procedure",
    type: "yes_no_question",
    question: "Have you undergone any procedures ?",
    answers: ["Yes", "No", "Don't know"],
  },
  {
    key: "other",
    label: "Other",
    type: "text_input",
    title: "Other Medical History",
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
    const { tabKey, cleanName } = parsePreviewItemForModal(item);
    if (cleanName) {
      if (!tabMap[tabKey]) tabMap[tabKey] = [];
      if (!tabMap[tabKey].some((s) => s.toLowerCase() === cleanName.toLowerCase())) {
        tabMap[tabKey].push(cleanName);
      }
    }
  });

  return tabMap;
};

export const parsePreviewItemForModal = (item: any): { tabKey: string; cleanName: string; rawLabel: string } => {
  const raw = typeof item === "string" ? item.trim() : (item?.label || item?.name || item?.medicalHistory || item?.text || "");
  const categoryRaw = typeof item === "object" && item !== null ? (item.category_id || item.category || "") : "";

  let tabKey = categoryRaw ? normalizeModalCategoryKey(categoryRaw) : "";
  let clean = cleanMedicalHistoryLabel(raw);

  if (!tabKey) {
    const colonMatch = raw.match(/^([^:]+):/);
    if (colonMatch) {
      const prefix = colonMatch[1].trim();
      tabKey = normalizeModalCategoryKey(prefix);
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
  initialCategory = "custom",
  categories = null,
  doctorId,
  branchId,
  questionId,
  patientId,
  selectedSymptoms,
  selectedDiagnosis,
  previewItems,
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
        return {
          ...fallbackCat,
          ...backendCat,
          options: (backendCat.options && backendCat.options.length > 0)
            ? backendCat.options
            : (fallbackCat.options || []),
        };
      }
      return fallbackCat;
    });

    return merged;
  }, [validBackendCategories]);

  const getCategoryConfig = useCallback((key: string) => {
  const category = categoryList?.find((c: any) => c.key === key);
  if (category) return category;
  return FALLBACK_CATEGORIES.find((c: any) => c.key === key);
}, [categoryList]);

  const validatedCategories = categoryList;
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [questionText, setQuestionText] = useState("");
  const [answerType, setAnswerType] = useState("multi_select");
  const [options, setOptions] = useState<any[]>(["Yes", "No"]);
 
  const [required, setRequired] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [selectedItemsByTab, setSelectedItemsByTab] = useState<Record<string, string[]>>(() => buildInitialTabMap(previewItems || []));
  const [selectedItems, setSelectedItems] = useState<string[]>(() => {
    const map = buildInitialTabMap(previewItems || []);
    return map[initialCategory] || [];
  });
  const [surgicalAnswer, setSurgicalAnswer] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [backendSearchResults, setBackendSearchResults] = useState<{label: string; confidence: number | null}[] | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);

  // Saved Custom Questions state
  const [savedCustomQuestions, setSavedCustomQuestions] = useState<any[]>([]);
  const [selectedCustomQuestionIds, setSelectedCustomQuestionIds] = useState<any[]>([]);
  const [editingQuestionId, setEditingQuestionId] = useState<string | number | null>(null);
  const [isSavingQuestion, setIsSavingQuestion] = useState(false);
  const [previewAnswers, setPreviewAnswers] = useState<Record<string | number, any>>({});

  const handlePreviewAnswerChange = (questionKey: string | number, value: any, type: string) => {
    setPreviewAnswers((prev) => {
      if (type === "multi_select") {
        const currentList: string[] = Array.isArray(prev[questionKey]) ? prev[questionKey] : [];
        const updatedList = currentList.includes(value)
          ? currentList.filter((item) => item !== value)
          : [...currentList, value];
        return { ...prev, [questionKey]: updatedList };
      }
      return { ...prev, [questionKey]: value };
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
      if (questionsList.length > 0) {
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
        setSavedCustomQuestions(normalized);
        try {
          localStorage.setItem('emr_custom_questions', JSON.stringify(normalized));
        } catch (e) {}
        return;
      }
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
      setSelectedCategory(initialCategory);
      setBackendSearchResults(null);
      setIsSearching(false);
      setShowDropdown(false);
      setHighlightedIndex(-1);
      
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
        const { tabKey, cleanName, rawLabel } = parsePreviewItemForModal(item);
        if (cleanName) {
          if (!tabMap[tabKey]) tabMap[tabKey] = [];
          if (!tabMap[tabKey].some((s) => s.toLowerCase() === cleanName.toLowerCase())) {
            tabMap[tabKey].push(cleanName);
          }
        }

        if (tabKey === "surgicalHistory") {
          const lower = rawLabel.toLowerCase();
          if (lower.includes("yes")) initialSurgicalAns = "yes";
          else if (lower.includes("no")) initialSurgicalAns = "no";
          else if (lower.includes("don't know") || lower.includes("dont know")) initialSurgicalAns = "don't_know";
        }
        if (tabKey === "procedure") {
          const lower = rawLabel.toLowerCase();
          if (lower.includes("yes")) initialProcedureAns = "yes";
          else if (lower.includes("no")) initialProcedureAns = "no";
          else if (lower.includes("don't know") || lower.includes("dont know")) initialProcedureAns = "don't_know";
        }
        if (tabKey === "other") {
          if (/hospitalization:/i.test(rawLabel)) {
            initialHosp = rawLabel.replace(/.*hospitalization:\s*/i, "").trim();
          }
          if (/medical history:/i.test(rawLabel)) {
            initialMedHist = rawLabel.replace(/.*medical history:\s*/i, "").trim();
          }
        }
        if (tabKey === "custom") {
          const id = typeof item === "object" && item !== null ? item.id : null;
          const ans = typeof item === "object" && item !== null ? (item.userAnswer ?? item.answer ?? item.selectedAnswer) : null;
          if (id && ans) {
            existingAnswers[id] = ans;
          }
        }
      });

      setSelectedItemsByTab(tabMap);
      setSelectedItems(tabMap[initialCategory] || []);
      setSurgicalAnswer(initialCategory === "surgicalHistory" ? initialSurgicalAns : initialCategory === "procedure" ? initialProcedureAns : null);
      if (initialHosp) setHospitalizationValue(initialHosp);
      if (initialMedHist) setMedicalHistoryValue(initialMedHist);
      if (Object.keys(existingAnswers).length > 0) {
        setPreviewAnswers((prev) => ({ ...existingAnswers, ...prev }));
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
      setSelectedCategory("custom");
      setQuestionText("");
      setAnswerType("multi_select");
      setOptions(["Yes", "No"]);
      setRequired(false);
      setSearchValue("");
      setSelectedItems([]);
      setSelectedItemsByTab({});
      setSurgicalAnswer(null);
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
        const results = res?.results || [];
        const mapped = results.map((r: any) => ({
          label: cleanMedicalHistoryLabel(r.chip_label || r.label || r.name),
          confidence: r.ml_score ?? r.relevance ?? r.confidence ?? null,
        })).filter((item: any) => Boolean(item.label));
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
      const nextItems = updated[newCategoryKey] || [];
      setSelectedItems(nextItems);
      return updated;
    });

    setSelectedCategory(newCategoryKey);
    setSearchValue("");
    setBackendSearchResults(null);
    setShowDropdown(false);
    setHighlightedIndex(-1);

    if (newCategoryKey === "custom") {
      setOptions(["Yes", "No"]);
    }

    if (onCategorySelect) {
      onCategorySelect(newCategoryKey, catObj);
    }
  };

  useEffect(() => {
    if (selectedCategory && selectedCategory !== "custom") {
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
                return {
                  label: cleanMedicalHistoryLabel(s.chip_label || s.label || s.name || s.id),
                  confidence: s.confidence ?? s.relevance_score ?? s.ml_score ?? null,
                };
              }
              return { label: cleanMedicalHistoryLabel(s), confidence: null };
            }).filter((item: any) => Boolean(item.label));
            setOptions(optionsWithConfidence);
            return true;
          }
        } catch (e) {
          console.error("Failed to fetch common suggestions:", e);
        }
        return false;
      };
      fetchDynamicOptions().then(fetched => {
        if (!fetched) {
          const config = getCategoryConfig(selectedCategory);
          if (config?.options && config.options.length > 0) {
            setOptions(config.options.map((o: any) => {
              if (typeof o === 'string') return { label: o, confidence: null };
              return { label: o.label || o.name, confidence: o.confidence ?? null };
            }));
          } else {
            setOptions([]);
          }
        }
      });
    }
  }, [selectedCategory, doctorId, patientId, selectedSymptoms, selectedDiagnosis, getCategoryConfig]);

  const handleAddOption = () => {
    setOptions([...options, `Option ${options.length + 1}`]);
  };

  const handleRemoveOption = (index: number) => {
    if (options.length > 1) {
      const newOptions = options.filter((_, i) => i !== index);
      setOptions(newOptions);
    }
  };


  const handleSaveCustomQuestion = async () => {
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
      id: savedItem?.id || editingQuestionId || `custom-${Date.now()}`,
      options: (["multi_select", "single_select", "yes_no"].includes(apiAnswerType))
        ? options.filter(Boolean).map((opt) => typeof opt === "string" ? { option_text: opt } : opt)
        : [],
    };

    setSavedCustomQuestions((prev) => {
      let updated;
      if (editingQuestionId) {
        updated = prev.map((q) => (String(q.id) === String(editingQuestionId) ? finalQuestion : q));
      } else {
        const exists = prev.some((q) => String(q.id) === String(finalQuestion.id) || (q.question && q.question.toLowerCase() === finalQuestion.question.toLowerCase()));
        updated = exists 
          ? prev.map((q) => (q.question && q.question.toLowerCase() === finalQuestion.question.toLowerCase() ? finalQuestion : q))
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
    setOptions(["Yes", "No"]);
    setRequired(false);
    setEditingQuestionId(null);
    setIsSavingQuestion(false);
  };

  const handleAddNewQuestionClick = () => {
    setEditingQuestionId(null);
    setQuestionText("");
    setAnswerType("multi_select");
    setOptions(["Yes", "No"]);
    setRequired(false);
    setTimeout(() => {
      const inputEl = document.getElementById("gf-question-textarea");
      if (inputEl) {
        inputEl.focus();
        inputEl.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }, 50);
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
      const formEl = document.getElementById("gf-builder-form-card");
      if (formEl) formEl.scrollIntoView({ behavior: "smooth", block: "center" });
      const inputEl = document.getElementById("gf-question-textarea");
      if (inputEl) inputEl.focus();
    }, 100);
  };

  const handleDeleteSavedQuestion = async (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    try {
      const token = localStorage.getItem('authToken') || '';
      await axios.delete(`/apiV1/custom-questions/${id}/`, {
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
    } catch (err) {
      console.warn("Delete custom question API failed, removing locally:", err);
    }

    setSavedCustomQuestions((prev) => {
      const updated = prev.filter((q) => q.id !== id);
      try {
        localStorage.setItem('emr_custom_questions', JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });
    setSelectedCustomQuestionIds((prev) => prev.filter((item) => item !== id));
    if (editingQuestionId === id) {
      handleAddNewQuestionClick();
    }
    message.info("Question deleted");
  };

  const handleToggleSelectCustomQuestion = (id: string) => {
    setSelectedCustomQuestionIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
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
    
    if (selectedCategory === "custom") {
      // 1. Mandatory validation: check all required questions in savedCustomQuestions
      for (const q of savedCustomQuestions) {
        if (q.required) {
          const ans = previewAnswers[q.id];
          const hasAnswer = Array.isArray(ans)
            ? ans.length > 0
            : (ans !== undefined && ans !== null && String(ans).trim().length > 0);
          if (!hasAnswer) {
            setIsSubmitting(false);
            const qTitle = q.question || q.questionText || q.label || "Question";
            message.error(`"${qTitle}" is mandatory. Please provide an answer in the live preview before submitting.`);
            return;
          }
        }
      }

      // Check active draft if required
      if (questionText.trim() && required) {
        const draftAns = previewAnswers["draft"];
        const hasDraftAnswer = Array.isArray(draftAns)
          ? draftAns.length > 0
          : (draftAns !== undefined && draftAns !== null && String(draftAns).trim().length > 0);
        if (!hasDraftAnswer) {
          setIsSubmitting(false);
          message.error(`"${questionText.trim()}" is mandatory. Please provide an answer in the live preview before submitting.`);
          return;
        }
      }

      // 2. Collect all answered, required, or selected questions
      const questionsToSubmit = savedCustomQuestions
        .filter((q) => {
          const ans = previewAnswers[q.id];
          const hasAnswer = Array.isArray(ans) ? ans.length > 0 : (ans !== undefined && ans !== null && String(ans).trim().length > 0);
          return hasAnswer || q.required || selectedCustomQuestionIds.includes(q.id);
        })
        .map((q) => {
          const qText = q.question || q.questionText || q.label || "Untitled Question";
          const rawAns = previewAnswers[q.id];
          let formattedAns = "";
          if (Array.isArray(rawAns)) {
            formattedAns = rawAns.filter(Boolean).join(", ");
          } else if (rawAns !== undefined && rawAns !== null && String(rawAns).trim()) {
            formattedAns = String(rawAns).trim();
          }

          const finalLabel = formattedAns ? `${qText}: ${formattedAns}` : qText;

          return {
            ...q,
            label: finalLabel,
            name: finalLabel,
            question: qText,
            questionText: qText,
            answer: formattedAns,
            selectedAnswer: formattedAns,
            userAnswer: rawAns,
            category: "custom",
            categoryLabel: "Custom",
          };
        });

      let currentDraftPayload: any = null;
      if (questionText.trim()) {
        const apiAnswerType = answerType;
        const draftAns = previewAnswers["draft"];
        let formattedDraftAns = "";
        if (Array.isArray(draftAns)) {
          formattedDraftAns = draftAns.filter(Boolean).join(", ");
        } else if (draftAns !== undefined && draftAns !== null && String(draftAns).trim()) {
          formattedDraftAns = String(draftAns).trim();
        }

        const finalDraftLabel = formattedDraftAns
          ? `${questionText.trim()}: ${formattedDraftAns}`
          : questionText.trim();

        currentDraftPayload = {
          doctor: doctorId,
          branch: branchId,
          question: questionText.trim(),
          questionText: questionText.trim(),
          label: finalDraftLabel,
          name: finalDraftLabel,
          answer: formattedDraftAns,
          selectedAnswer: formattedDraftAns,
          userAnswer: draftAns,
          answer_type: apiAnswerType,
          category: "custom",
          categoryLabel: "Custom",
          required: required,
        };
        if (["multi_select", "single_select", "yes_no"].includes(apiAnswerType)) {
          currentDraftPayload.options = options.filter(Boolean).map(opt => ({ option_text: typeof opt === "string" ? opt : opt.option_text || opt.label }));
        }
      }

      const itemsToSubmit = currentDraftPayload 
        ? [currentDraftPayload, ...questionsToSubmit.filter(q => (q.question || q.label)?.toLowerCase() !== (currentDraftPayload.question || currentDraftPayload.label)?.toLowerCase())]
        : questionsToSubmit;

      if (itemsToSubmit.length === 0) {
        setIsSubmitting(false);
        message.warning("Please answer at least one custom question before submitting.");
        return;
      }

      try {
        if (onSubmit) {
          const mainItem = itemsToSubmit[0];
          await onSubmit({
            ...mainItem,
            id: mainItem.id || `custom-${Date.now()}`,
            label: mainItem.label,
            name: mainItem.label,
            category: "custom",
            categoryLabel: "Custom",
            allSelectedQuestions: itemsToSubmit,
          });
        }
      } catch (submitErr) {
        console.error("Error in custom question onSubmit:", submitErr);
      }

      setIsSubmitting(false);
      onClose();
      return;
    }

    const finalSelectedItems = selectedItems.map((item) => cleanMedicalHistoryLabel(item)).filter(Boolean);
    if (searchValue.trim()) {
      const cleanSearch = cleanMedicalHistoryLabel(searchValue.trim());
      if (cleanSearch && !finalSelectedItems.some((i) => i.toLowerCase() === cleanSearch.toLowerCase())) {
        finalSelectedItems.push(cleanSearch);
      }
    }

    let payload: any = {
      category: selectedCategory,
      categoryLabel: category?.label,
    };

    if (selectedCategory === "surgicalHistory") {
      const config = getCategoryConfig("surgicalHistory");
      const fallback = FALLBACK_QUESTIONS.surgicalHistory;
      const displayLabel = `${category?.label || "Surgical History"}${surgicalAnswer ? ` (${String(surgicalAnswer).replace(/_/g, " ").replace(/^./, (c: string) => c.toUpperCase())})` : ""}`;
      payload = {
        ...payload,
        label: displayLabel,
        displayLabel,
        question: config?.question || fallback?.question || "Have you undergone any Surgeries ?",
        surgicalAnswer,
      };
    } else if (selectedCategory === "procedure") {
      const config = getCategoryConfig("procedure");
      const fallback = FALLBACK_QUESTIONS.procedure;
      const displayLabel = `${category?.label || "Procedure"}${surgicalAnswer ? ` (${String(surgicalAnswer).replace(/_/g, " ").replace(/^./, (c: string) => c.toUpperCase())})` : ""}`;
      payload = {
        ...payload,
        label: displayLabel,
        displayLabel,
        question: config?.question || fallback?.question || "Have you undergone any procedures ?",
        surgicalAnswer,
      };
    } else if (selectedCategory === "allergies") {
      payload = { ...payload, selectedItems: finalSelectedItems, searchQuery: searchValue };
    } else if (selectedCategory === "other") {
      const otherItems = [];
      if (hospitalizationValue.trim()) otherItems.push(hospitalizationValue.trim());
      if (medicalHistoryValue.trim()) otherItems.push(medicalHistoryValue.trim());
      payload = {
        ...payload,
        selectedItems: otherItems.length > 0 ? otherItems : finalSelectedItems,
        searchQuery: searchValue,
        hospitalizationValue,
        medicalHistoryValue,
      };
    } else {
      payload = { ...payload, selectedItems: finalSelectedItems, searchQuery: searchValue };
    }

    if (!onSubmit) {
      console.warn("[Medical History] No onSubmit handler provided");
      setIsSubmitting(false);
      return;
    }

    try {
      await onSubmit(payload);
      setIsSubmitting(false);
    } catch (error) {
      console.error("Error submitting medical history:", error);
      setIsSubmitting(false);
    }
    onClose();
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
      setOptions(["Yes", "No"]);
    } else if (newType === "single_select" || newType === "multi_select") {
      const filteredOptions = options.filter((opt) => opt && (typeof opt === "string" ? opt.trim() : opt.option_text?.trim()));
      if (filteredOptions.length === 0) {
        setOptions(["Option 1", "Option 2"]);
      } else if (filteredOptions.length === 1) {
        setOptions([typeof filteredOptions[0] === "string" ? filteredOptions[0] : filteredOptions[0].option_text, "Option 2"]);
      } else {
        setOptions(filteredOptions.slice(0, 10).map((opt) => typeof opt === "string" ? opt : opt.option_text));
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
    if (selectedCategory !== "custom") {
      if (selectedCategory === "surgicalHistory" || selectedCategory === "procedure") {
        return !surgicalAnswer;
      }
      if (selectedCategory === "other") {
        return !hospitalizationValue.trim() && !medicalHistoryValue.trim();
      }
      return selectedItems.length === 0 && !searchValue.trim();
    }

    // Custom questions: enabled if there are saved questions, selected questions, or valid question text in form
    if (savedCustomQuestions.length > 0) return false;
    if (selectedCustomQuestionIds.length > 0) return false;
    const trimmedQuestion = questionText.trim();
    if (!trimmedQuestion) return true;

    if (["yes_no", "single_select", "multi_select"].includes(answerType)) {
      const validOptions = options.filter((opt) => opt && (typeof opt === "string" ? opt.trim() : opt.option_text?.trim()));
      if (validOptions.length === 0) return true;
      if (hasDuplicateOptions()) return true;
    }

    return false;
  };

  const renderGoogleFormCustomContent = () => (
    <div className="google-form-custom">
      {/* ── 1. Previously Saved Questions (Top of tab) ── */}
      <div className="gf-saved-questions-section">
        <div className="gf-saved-questions-header">
          <div className="gf-saved-questions-title">
            <FileTextOutlined style={{ color: "#673ab7" }} />
            <span>Saved Questions</span>
            <span className="gf-saved-badge">{savedCustomQuestions.length}</span>
          </div>
          <Button
            type="dashed"
            icon={<PlusOutlined />}
            onClick={handleAddNewQuestionClick}
            className="gf-top-add-btn"
          >
            Add New Question
          </Button>
        </div>

        {savedCustomQuestions.length > 0 ? (
          <div className="gf-saved-cards-list">
            {savedCustomQuestions.map((q: any, idx: number) => {
              const isSelected = selectedCustomQuestionIds.includes(q.id);
              const isEditingThis = editingQuestionId === q.id;
              const qText = q.question || q.questionText || q.label || "Untitled Question";
              const qType = q.answer_type === "paragraph" || q.answer_type === "para" || q.answer_type === "textarea" ? "paragraph" : q.answer_type === "text" ? "short_answer" : q.answer_type || "multi_select";
              const typeLabel = ANSWER_TYPE_OPTIONS.find((t) => t.value === qType)?.label || "Multiple choice";
              const opts = Array.isArray(q.options)
                ? q.options.map((o: any) => (typeof o === "string" ? o : o.option_text || o.label || ""))
                : [];

              return (
                <div
                  key={q.id || `saved-${idx}`}
                  className={`gf-saved-card${isSelected ? " selected" : ""}${isEditingThis ? " editing" : ""}`}
                >
                  <div className="gf-saved-card-header">
                    <div
                      className="gf-saved-card-left"
                      onClick={() => handleToggleSelectCustomQuestion(q.id)}
                    >
                      <Checkbox checked={isSelected} className="gf-saved-card-checkbox" />
                      <span className="gf-saved-card-question-text">
                        {qText}
                        {q.required && <span className="gf-required-star"> *</span>}
                      </span>
                      <span className="gf-type-tag">{typeLabel}</span>
                      {isSelected && (
                        <span className="gf-selected-tag">
                          <CheckOutlined style={{ fontSize: 10 }} /> Selected
                        </span>
                      )}
                    </div>
                    <div className="gf-saved-card-actions">
                      <Button
                        type="text"
                        size="small"
                        icon={<EditOutlined style={{ color: "#673ab7" }} />}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEditSavedQuestion(q);
                        }}
                        title="Edit question"
                        className="gf-action-btn"
                      >
                        Edit
                      </Button>
                      <Button
                        type="text"
                        size="small"
                        danger
                        icon={<DeleteOutlined />}
                        onClick={(e) => handleDeleteSavedQuestion(q.id, e)}
                        title="Delete question"
                        className="gf-action-btn"
                      />
                    </div>
                  </div>
                  {opts.length > 0 && (
                    <div className="gf-saved-card-options">
                      {opts.filter(Boolean).map((opt: string, optIdx: number) => (
                        <span key={optIdx} className="gf-saved-option-chip">
                          {opt}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="gf-saved-empty-state">
            <FormOutlined style={{ fontSize: 24, color: "#94a3b8", marginBottom: 6 }} />
            <div>No saved custom questions yet. Use the form below to create one.</div>
          </div>
        )}
      </div>

      {/* ── 2. The Form for Creating / Editing Custom Questions (Google Form Card) ── */}
      <div id="gf-builder-form-card" className="gf-builder-card">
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
            maxLength={500}
          />
          <div className="gf-char-counter">{questionText.length}/500</div>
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
                      placeholder={`Option ${index + 1}`}
                      onChange={(e) => handleOptionChange(index, validateOption(e.target.value))}
                      maxLength={100}
                    />
                    {options.length > 1 && (
                      <Button
                        type="text"
                        className="gf-option-delete"
                        icon={<DeleteOutlined />}
                        onClick={() => handleRemoveOption(index)}
                      />
                    )}
                  </div>
                );
              })}
              {options.filter((opt) => opt && (typeof opt === "string" ? opt.trim() : opt.option_text?.trim())).length < 10 && (
                <Button
                  type="dashed"
                  className="gf-add-option-btn"
                  icon={<PlusOutlined />}
                  onClick={handleAddOption}
                >
                  Add option
                </Button>
              )}
            </div>
          </div>
        )}

        {answerType === "short_answer" && (
          <div className="gf-text-answer-preview">
            <Input className="gf-short-answer-input" placeholder="Short answer text" disabled />
          </div>
        )}

        {answerType === "paragraph" && (
          <div className="gf-text-answer-preview">
            <Input.TextArea
              className="gf-paragraph-input"
              placeholder="Long answer text"
              autoSize={{ minRows: 3, maxRows: 6 }}
              disabled
            />
          </div>
        )}

        <div className="gf-required-section">
          <span className="gf-required-label">Required</span>
          <Switch checked={required} onChange={setRequired} className="gf-required-switch" />
        </div>

        {hasDuplicateOptions() && (
          <div className="gf-warning-message">
            ⚠️ Duplicate options detected. Please make all options unique.
          </div>
        )}

        {/* Action Button Row */}
        <div className="gf-builder-btn-row">
          <Button
            type="primary"
            icon={<SaveOutlined />}
            loading={isSavingQuestion}
            onClick={handleSaveCustomQuestion}
            className="gf-save-btn"
          >
            {editingQuestionId ? "Update Question" : "Save Question"}
          </Button>

          <Button
            icon={<PlusOutlined />}
            onClick={handleAddNewQuestionClick}
            className="gf-new-btn"
          >
            Add New Question
          </Button>

          {editingQuestionId && (
            <Button onClick={handleAddNewQuestionClick} className="gf-cancel-btn">
              Cancel
            </Button>
          )}
        </div>
      </div>

      {/* ── 3. Live Preview of ALL Saved Questions & Current Draft (Bottom of tab) ── */}
      {(() => {
        const allQuestionsToPreview = savedCustomQuestions;
        const hasDraft = questionText.trim().length > 0;
        const totalToPreview = allQuestionsToPreview.length + (hasDraft ? 1 : 0);

        return (
          <div className="gf-preview-section">
            <div className="gf-preview-label">
              <EyeOutlined style={{ color: "#01549A" }} />
              <span>Live Preview ({totalToPreview} Question{totalToPreview !== 1 ? "s" : ""})</span>
            </div>

            {totalToPreview === 0 ? (
              <div className="gf-preview-empty">
                <EyeOutlined style={{ fontSize: 22, color: "#94a3b8", marginBottom: 6 }} />
                <div>No custom questions saved yet. Create a question using the form below to see preview here.</div>
              </div>
            ) : (
              <div className="gf-preview-cards-container">
                {/* 1. Preview of all saved custom questions */}
                {allQuestionsToPreview.map((q: any, qIdx: number) => {
                  const qText = q.question || q.questionText || q.label || "Untitled Question";
                  const qType = q.answer_type === "paragraph" || q.answer_type === "para" || q.answer_type === "textarea" ? "paragraph" : q.answer_type === "text" ? "short_answer" : q.answer_type || "multi_select";
                  const opts = Array.isArray(q.options)
                    ? q.options.map((o: any) => (typeof o === "string" ? o : o.option_text || o.label || ""))
                    : [];
                  const currentAnswer = previewAnswers[q.id];

                  return (
                    <div key={`preview-sel-${q.id}-${qIdx}`} className="gf-preview-card">
                      <div className="gf-preview-card-header">
                        <div className="gf-preview-question">
                          <span className="gf-preview-num">Q{qIdx + 1}.</span> {qText}
                          {q.required && <span className="gf-required-star"> *</span>}
                        </div>
                        <span className="gf-type-tag">
                          {ANSWER_TYPE_OPTIONS.find((t) => t.value === qType)?.label || "Multiple choice"}
                        </span>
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
                            onChange={(e) => handlePreviewAnswerChange(q.id, e.target.value, "short_answer")}
                            style={{
                              maxWidth: "60%",
                              borderTop: "none",
                              borderLeft: "none",
                              borderRight: "none",
                              borderBottom: "1px solid #01549A",
                              borderRadius: 0,
                              padding: "6px 0",
                              fontSize: 14,
                            }}
                          />
                        )}
                        {qType === "paragraph" && (
                          <Input.TextArea
                            className="gf-preview-paragraph-input"
                            placeholder="Your answer"
                            value={currentAnswer || ""}
                            onChange={(e) => handlePreviewAnswerChange(q.id, e.target.value, "paragraph")}
                            autoSize={{ minRows: 2, maxRows: 4 }}
                            style={{
                              border: "none",
                              borderBottom: "1px solid #01549A",
                              borderRadius: 0,
                              padding: "6px 0",
                              fontSize: 14,
                              resize: "none",
                            }}
                          />
                        )}
                      </div>
                    </div>
                  );
                })}

                {/* 2. Preview of active form draft if non-empty */}
                {hasDraft && (
                  <div className="gf-preview-card gf-preview-draft-card">
                    <div className="gf-preview-card-header">
                      <div className="gf-preview-question">
                        <span className="gf-preview-num">Q{allQuestionsToPreview.length + 1}.</span> {sanitizeInput(questionText)}
                        {required && <span className="gf-required-star"> *</span>}
                        <span className="gf-draft-tag">Active Draft</span>
                      </div>
                      <span className="gf-type-tag">
                        {ANSWER_TYPE_OPTIONS.find((t) => t.value === answerType)?.label || "Multiple choice"}
                      </span>
                    </div>

                    <div className="gf-preview-answers">
                      {(answerType === "yes_no" || answerType === "single_select") && (
                        <Radio.Group
                          value={previewAnswers["draft"] || ""}
                          onChange={(e) => handlePreviewAnswerChange("draft", e.target.value, answerType)}
                          className="gf-preview-radio-group-live"
                          style={{ display: "flex", flexDirection: "column", gap: 10 }}
                        >
                          {options.filter(Boolean).map((opt, i) => {
                            const val = typeof opt === "string" ? opt : opt.option_text || "";
                            return (
                              <Radio key={i} value={val} className="gf-preview-radio-live">
                                {val}
                              </Radio>
                            );
                          })}
                        </Radio.Group>
                      )}
                      {answerType === "multi_select" && (
                        <div className="gf-preview-checkbox-group-live" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                          {options.filter(Boolean).map((opt, i) => {
                            const val = typeof opt === "string" ? opt : opt.option_text || "";
                            const isChecked = Array.isArray(previewAnswers["draft"]) && previewAnswers["draft"].includes(val);
                            return (
                              <label
                                key={i}
                                className="gf-preview-checkbox-live"
                                style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer", fontSize: 14 }}
                              >
                                <input
                                  type="checkbox"
                                  checked={isChecked}
                                  onChange={() => handlePreviewAnswerChange("draft", val, "multi_select")}
                                  style={{ width: 18, height: 18, accentColor: "#01549A", cursor: "pointer" }}
                                />
                                <span>{val}</span>
                              </label>
                            );
                          })}
                        </div>
                      )}
                      {answerType === "short_answer" && (
                        <Input
                          className="gf-preview-short-input"
                          placeholder="Your answer"
                          value={previewAnswers["draft"] || ""}
                          onChange={(e) => handlePreviewAnswerChange("draft", e.target.value, "short_answer")}
                          style={{
                            maxWidth: "60%",
                            borderTop: "none",
                            borderLeft: "none",
                            borderRight: "none",
                            borderBottom: "1px solid #01549A",
                            borderRadius: 0,
                            padding: "6px 0",
                            fontSize: 14,
                          }}
                        />
                      )}
                      {answerType === "paragraph" && (
                        <Input.TextArea
                          className="gf-preview-paragraph-input"
                          placeholder="Your answer"
                          value={previewAnswers["draft"] || ""}
                          onChange={(e) => handlePreviewAnswerChange("draft", e.target.value, "paragraph")}
                          autoSize={{ minRows: 2, maxRows: 4 }}
                          style={{
                            border: "none",
                            borderBottom: "1px solid #01549A",
                            borderRadius: 0,
                            padding: "6px 0",
                            fontSize: 14,
                            resize: "none",
                          }}
                        />
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })()}
    </div>
  );

  const renderSurgicalHistoryContent = () => {
    const config = getCategoryConfig("surgicalHistory");
    const fallback = FALLBACK_QUESTIONS.surgicalHistory;
    const answers = config?.answers || ["Yes", "No", "Don't know"];
    return (
      <div className="surgical-history-content">
        <div className="surgical-question">
          {config?.question || fallback?.question || "Have you undergone any Surgeries ?"}
        </div>
        <Segmented
          className="surgical-segmented"
          options={answers.map((a: string) => ({ label: a, value: a.toLowerCase().replace(/\s+/g, "_") }))}
          value={surgicalAnswer}
          onChange={setSurgicalAnswer}
        />
      </div>
    );
  };

  const renderProcedureContent = () => {
    const config = getCategoryConfig("procedure");
    const fallback = FALLBACK_QUESTIONS.procedure;
    const answers = config?.answers || ["Yes", "No", "Don't know"];
    return (
      <div className="surgical-history-content">
        <div className="surgical-question">
          {config?.question || fallback?.question || "Have you undergone any procedures ?"}
        </div>
        <Segmented
          className="surgical-segmented"
          options={answers.map((a: string) => ({ label: a, value: a.toLowerCase().replace(/\s+/g, "_") }))}
          value={surgicalAnswer}
          onChange={setSurgicalAnswer}
        />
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

    const rawOptions = searchValue.trim()
      ? (backendSearchResults ?? defaultOptions.filter((opt: any) => {
          const raw = typeof opt === "string" ? opt : opt?.label || opt?.name;
          const label = cleanMedicalHistoryLabel(raw);
          return label?.toLowerCase().includes(searchValue.trim().toLowerCase());
        }))
      : defaultOptions;

    // Deduplicate options by lowercase trimmed label, keeping highest confidence
    const deduplicatedOptionsMap = new Map<string, any>();
    (rawOptions || []).forEach((opt: any) => {
      const rawLabel = (typeof opt === "string" ? opt : opt?.label || opt?.name || "").trim();
      const label = cleanMedicalHistoryLabel(rawLabel);
      if (!label) return;
      const key = label.toLowerCase();
      const confidence = typeof opt === "object" && opt !== null ? (opt.confidence ?? null) : null;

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

    // Cap at top 10 suggestions max
    const filtered = sortedOptions.slice(0, 10);

    const queryTrimmed = searchValue.trim();
    const hasExactMatch = filtered.some(
      (opt: any) => opt.label.toLowerCase() === queryTrimmed.toLowerCase()
    ) || selectedItems.some((s) => s.toLowerCase() === queryTrimmed.toLowerCase());

    const showAddNew = queryTrimmed.length > 0 && !hasExactMatch;
    const totalDropdownItems = filtered.length + (showAddNew ? 1 : 0);

    const handleSelectOption = (label: string) => {
      handleChipToggle(label);
      setSearchValue("");
      setShowDropdown(false);
      setHighlightedIndex(-1);
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 0);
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
            category_id: tabKey,
          });
        }
      } catch (e) {}

      setSearchValue("");
      setShowDropdown(false);
      setHighlightedIndex(-1);
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 0);
    };

    return (
      <div className="chip-selection-content">
        <div className="chip-section-title">{title}</div>
        
        {selectedItems.length > 0 && (
          <div className="mh-selected-section" style={{ marginBottom: 14 }}>
            <div className="mh-selected-header" style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8, fontSize: 13, fontWeight: 600, color: '#01549A' }}>
              <CheckCircleFilled style={{ color: '#01549A' }} />
              <span>Selected ({selectedItems.length})</span>
            </div>
            <div className="mh-chip-container mh-selected-chip-list">
              {selectedItems.map((item: string, idx: number) => (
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
                      searchInputRef.current?.focus();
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
              onChange={(e) => {
                setSearchValue(e.target.value);
                setShowDropdown(true);
                setHighlightedIndex(-1);
              }}
              onFocus={() => {
                setShowDropdown(true);
                setHighlightedIndex(-1);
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
                return (
                  <div
                    key={`dropdown-sugg-${opt.label}-${idx}`}
                    className={`mh-suggestion-item${idx === highlightedIndex ? " selected" : ""}${isSelected ? " mh-already-selected" : ""}`}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => handleSelectOption(opt.label)}
                    onMouseEnter={() => setHighlightedIndex(idx)}
                  >
                    <span className="mh-suggestion-label">{opt.label}</span>
                    {opt.confidence != null && (
                      <span className="emr-suggestion-confidence">
                        {Math.round(opt.confidence > 1 ? opt.confidence : opt.confidence * 100)}%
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
            const selected = selectedItems.some((s) => s.toLowerCase().trim() === opt.label.toLowerCase().trim());
            return (
              <div
                key={`${opt.label}-${i}`}
                className={`mh-chip${selected ? " mh-selected" : ""}`}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  handleChipToggle(opt.label);
                  searchInputRef.current?.focus();
                }}
              >
                <span>{opt.label}</span>
                {opt.confidence != null && (
                  <span className="emr-suggestion-confidence" style={{ marginLeft: 6 }}>
                    {Math.round(opt.confidence > 1 ? opt.confidence : opt.confidence * 100)}%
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

  const renderOtherContent = () => (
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
      <div className="other-input-section">
        <div className="other-input-label">Any significant medical history?</div>
        <Input
          placeholder="Type medical history details"
          className="chip-search-input"
          value={medicalHistoryValue}
          onChange={(e) => setMedicalHistoryValue(e.target.value)}
        />
      </div>
    </div>
  );

  const getOptionsForCategory = () => {
    const config = getCategoryConfig(selectedCategory);
    const defaultTitles: Record<string, string> = {
      medicalProblems: "Add Illnesses",
      familyHistory: "What are the illnesses that run in your family?",
      lifestyle: "Lifestyle details",
      riskFactor: "Any high risk factors",
      allergies: "Allergic details",
    };
    const backendOptions = options && options.length > 0 ? options : (config?.options || []);
    const resolveOptions = (backendOpts: any[] | null) => (backendOpts && backendOpts.length > 0 ? backendOpts : (config?.options || []));

    switch (selectedCategory) {
      case "medicalProblems": return { title: config?.title || defaultTitles.medicalProblems, options: resolveOptions(backendOptions) };
      case "familyHistory": return { title: config?.title || defaultTitles.familyHistory, options: resolveOptions(backendOptions) };
      case "lifestyle": return { title: config?.title || defaultTitles.lifestyle, options: resolveOptions(backendOptions) };
      case "riskFactor": return { title: config?.title || defaultTitles.riskFactor, options: resolveOptions(backendOptions) };
      case "allergies": return { title: config?.title || defaultTitles.allergies, options: resolveOptions(backendOptions) };
      default: return { title: config?.title || "Add new question", options: resolveOptions(backendOptions) };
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
      width={720}
      footer={null}
      closable={false}
      centered
      className="add-question-modal"
      maskClosable={false}
      styles={{
        content: { borderRadius: 12, overflow: "hidden", padding: 0 },
        body: { padding: 0 },
      }}
    >
      <div className="mh-modal-header">
        <div style={{ width: 32 }} />
        <h3 className="mh-modal-title">{getCategoryTitle()}</h3>
        <Button type="text" icon={<CloseOutlined />} onClick={onClose} className="mh-modal-close-x-btn" />
      </div>

      <div className="mh-modal-body">
        <div className="mh-layout">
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
          <div className="mh-panel">{renderContent()}</div>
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