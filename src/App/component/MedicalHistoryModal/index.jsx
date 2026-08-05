import {
  Button,
  Input,
  Modal,
  Radio,
  Select,
  Space,
  Switch,
  Tooltip,
  Segmented,
  Spin,
} from "antd";
import {
  CheckOutlined,
  CopyOutlined,
  DeleteOutlined,
  MinusCircleOutlined,
  PlusOutlined,
  CloseOutlined,
} from "@ant-design/icons";
import { SearchOutlined } from "@ant-design/icons";
import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { fetchCommonSuggestions } from "../../components/EMR/MedicalHistory/api";
import "./index.css";

const FALLBACK_CATEGORIES = [
  { key: "custom", label: "Custom", type: "custom" },
  { key: "medicalProblems", label: "Medical Problems", type: "chip_selection" },
  {
    key: "surgicalHistory",
    label: "Surgical History",
    type: "yes_no_question",
  },
  { key: "familyHistory", label: "Family History", type: "chip_selection" },
  { key: "riskFactor", label: "Risk Factor", type: "chip_selection" },
  { key: "lifestyle", label: "Lifestyle", type: "chip_selection" },
  { key: "allergies", label: "Allergies", type: "grouped_chip_selection" },
  { key: "procedure", label: "Procedure", type: "yes_no_question" },
  { key: "other", label: "Other", type: "text_input" },
];

const FALLBACK_OPTIONS = {
  medicalProblems: [],
  familyHistory: [],
  lifestyle: [],
  riskFactor: [],
  allergies: {
    food: [],
    drug: [],
    other: [],
  }
};

const FALLBACK_QUESTIONS = {
  surgicalHistory: {
    key: "undergone",
    question: "Have you undergone any Surgeries ?",
  },
  procedure: {
    key: "undergone",
    question: "Have you undergone any procedures ?",
  },
};

const validateBackendData = (data) => {
  if (!data || !Array.isArray(data)) {
    console.warn("[Medical History] Invalid backend data, using fallback");
    return [];
  }

  const valid = data.filter((cat) => {
    if (!cat || typeof cat !== "object") return false;
    if (!cat.key || !cat.label) {
      console.warn("[Medical History] Skipping invalid category:", cat);
      return false;
    }
    return true;
  });

  return valid;
};

const AddNewQuestionModal = ({
  open,
  onClose,
  onSubmit,
  onSearch,
  onCategorySelect,
  initialCategory = "custom",
  chipLabel = "",
  categories = null,
  loading = false,
  doctorId,
  patientId,
  selectedSymptoms,
  selectedDiagnosis,
}) => {

  const validBackendCategories = useMemo(
    () => validateBackendData(categories),
    [categories],
  );

  const categoryList = useMemo(() => {
    if (!validBackendCategories || validBackendCategories.length === 0) {
      console.log(
        "[Medical History] Using fallback categories:",
        FALLBACK_CATEGORIES.length,
      );
      return FALLBACK_CATEGORIES;
    }

    const backendMap = new Map(
      validBackendCategories.map((cat) => [cat.key, cat]),
    );

    // Merge: use backend data where available, fallback for missing categories
    const merged = FALLBACK_CATEGORIES.map((fallbackCat) => {
      const backendCat = backendMap.get(fallbackCat.key);
      if (backendCat) {

        return {
          ...fallbackCat,
          ...backendCat,
          options: backendCat.options || fallbackCat.options || [],
        };
      }
      return fallbackCat;
    });

    console.log(
      "[Medical History] Backend categories:",
      validBackendCategories.length,
      "Merged total:",
      merged.length,
    );
    return merged;
  }, [validBackendCategories]);

  const getCategoryConfig = (key) => {
    const category = categoryList?.find((c) => c.key === key);
    if (category) return category;
    return FALLBACK_CATEGORIES.find((c) => c.key === key);
  };

  const getCategoryOptions = (key) => {
    const config = getCategoryConfig(key);
    console.log(`[Medical History] getCategoryConfig for ${key}:`, config);
    console.log(`[Medical History] config?.options:`, config?.options);

    if (config?.options && config.options.length > 0) return config.options;
    return FALLBACK_OPTIONS[key] || [];
  };

  const validatedCategories = categoryList;
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [questionText, setQuestionText] = useState("");
  const [answerType, setAnswerType] = useState("multi_select");
  const [options, setOptions] = useState(["Yes", "No"]);
  const [selectedOption, setSelectedOption] = useState(null);
  const [required, setRequired] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [selectedItems, setSelectedItems] = useState([]);
  const [surgicalAnswer, setSurgicalAnswer] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const [isSearchingBackend, setIsSearchingBackend] = useState(false);
  const searchTimerRef = useRef(null);
  const [hospitalizationValue, setHospitalizationValue] = useState("");
  const [medicalHistoryValue, setMedicalHistoryValue] = useState("");

  const debouncedSearch = useCallback((query, category) => {
    if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    if (!query || query.trim().length < 2 || !onSearch) {
      setSearchResults([]);
      setIsSearchingBackend(false);
      return;
    }
    setIsSearchingBackend(true);
    searchTimerRef.current = setTimeout(async () => {
      try {
        const results = await onSearch(query.trim(), category);

        // Helper: extract a display string and confidence from a single result item
        const extractLabel = (r) => {
          if (typeof r === 'string') return r;
          if (typeof r?.label === 'string') return r.label;
          if (typeof r?.name === 'string') return r.name;
          if (typeof r?.value === 'string') return r.value;
          return '';
        };

        const extractConfidence = (r) => {
          if (typeof r === 'object' && r?.confidence !== undefined) return r.confidence;
          return null;
        };

        if (results?.results_by_category) {
          // Shape: { results_by_category: { cat: { results: [...] } } }
          const allResults = Object.values(results.results_by_category)
            .flatMap(cat => (cat.results || cat || []).map(r => ({ label: extractLabel(r), confidence: extractConfidence(r) })));
          setSearchResults(allResults.filter(r => r.label));
        } else if (Array.isArray(results)) {
          // Shape: plain array
          setSearchResults(results.map(r => ({ label: extractLabel(r), confidence: extractConfidence(r) })).filter(r => r.label));
        } else if (results && typeof results === 'object') {
          // Shape: { medical_problems: [{name:...}], family-history: [], ... }
          // (actual backend response shape)
          const allResults = Object.values(results)
            .flatMap(arr => Array.isArray(arr) ? arr.map(r => ({ label: extractLabel(r), confidence: extractConfidence(r) })) : []);
          setSearchResults(allResults.filter(r => r.label));
        } else {
          setSearchResults([]);
        }
      } catch (err) {
        console.error('[Medical History Modal] Search error:', err);
        setSearchResults([]);
      } finally {
        setIsSearchingBackend(false);
      }
    }, 400);
  }, [onSearch]);

  useEffect(() => {
    if (open) {
      setSelectedCategory(initialCategory);
      setSurgicalAnswer(null);
    } else {
      setSelectedCategory("custom");
      setQuestionText("");
      setAnswerType("multi_select");
      setOptions(["Yes", "No"]);
      setSelectedOption(null);
      setRequired(false);
      setSearchValue("");
      setSelectedItems([]);
      setSurgicalAnswer(null);
      setSearchResults([]);
      setIsSearchingBackend(false);
      setHospitalizationValue("");
      setMedicalHistoryValue("");
      if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    }
  }, [open, initialCategory]);

  useEffect(() => {
    if (selectedCategory && selectedCategory !== "custom") {

      const fetchDynamicOptions = async () => {
        if (!doctorId || !patientId) return false;

        const validDynamicTabs = ["medical_problems", "surgical_history", "family_history", "risk_factors", "lifestyle", "allergies", "procedure", "other_history"];
        const mapping = {
          "medicalProblems": "medical_problems",
          "surgicalHistory": "surgical_history",
          "familyHistory": "family_history",
          "riskFactor": "risk_factors",
          "lifestyle": "lifestyle",
          "allergies": "allergies",
          "procedure": "procedure",
          "other": "other_history",
        };
        const tabKey = mapping[selectedCategory];

        if (!tabKey || !validDynamicTabs.includes(tabKey)) return false;
        setIsSearchingBackend(true);
        try {
          const suggestions = await fetchCommonSuggestions(doctorId, {
            tab: tabKey,
            patient_id: patientId,
            selected: {
              complaints: selectedSymptoms?.map(s => s.name || s.label || s) || [],
              diagnosis: selectedDiagnosis?.map(d => d.name || d.label || d) || []
            }
          });

          console.log('Modal fetchCommonSuggestions response for tab', tabKey, ':', suggestions);

          if (suggestions && Array.isArray(suggestions)) {
            const optionsWithConfidence = suggestions.map(s => {
              console.log('Processing suggestion:', s);
              if (typeof s === "object") {
                return { label: s.chip_label || s.label || s.name || s.id, confidence: s.confidence || s.relevance_score || s.ml_score || null };
              }
              return { label: s, confidence: null };
            });
            console.log('Setting options with confidence:', optionsWithConfidence);
            setOptions(optionsWithConfidence);
            return true;
          }
        } catch (e) {
          console.error("Failed to fetch common suggestions:", e);
        } finally {
          setIsSearchingBackend(false);
        }
        return false;
      };
      fetchDynamicOptions().then(fetched => {
        if (!fetched) {
          // Only fall back to static config if API fails
          const config = getCategoryConfig(selectedCategory);
          if (config?.options && config.options.length > 0) {
            setOptions(config.options);
          } else {
            setOptions([]);
          }
        }
      });
    }
  }, [selectedCategory, doctorId, patientId, selectedSymptoms, selectedDiagnosis]);

  const handleAddOption = () => {
    setOptions([...options, `Option ${options.length + 1}`]);
  };

  const handleRemoveOption = (index) => {
    if (options.length > 1) {
      const newOptions = options.filter((_, i) => i !== index);
      setOptions(newOptions);
    }
  };

  const handleOptionChange = (index, value) => {
    const newOptions = [...options];
    newOptions[index] = value;
    setOptions(newOptions);
  };

  const handleChipToggle = (item) => {
    setSelectedItems((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item],
    );
  };

  const getCategoryTitle = () => {
    const category = getCategoryConfig(selectedCategory);
    return category?.label || "Add new question";
  };

  const handleSubmit = async () => {

    if (isSubmitting) return;

    console.log("Modal handleSubmit called, selectedItems:", selectedItems);
    setIsSubmitting(true);
    const category = getCategoryConfig(selectedCategory);
    let payload = {
      category: selectedCategory,
      categoryLabel: category?.label,
    };

    if (selectedCategory === "custom") {
      if (!questionText.trim()) return;
      payload = {
        ...payload,
        question: questionText,
        answerType,
        options: options.filter(Boolean),
        required,
      };
    } else if (selectedCategory === "surgicalHistory") {
      const config = getCategoryConfig("surgicalHistory");
      const fallback = FALLBACK_QUESTIONS.surgicalHistory;
      const displayLabel = `${category?.label || "Surgical History"}${surgicalAnswer ? ` (${String(surgicalAnswer).replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase())})` : ""}`;
      payload = {
        ...payload,
        label: displayLabel,
        displayLabel,
        question:
          config?.question ||
          fallback?.question ||
          "Have you undergone any Surgeries ?",
        surgicalAnswer,
      };
    } else if (selectedCategory === "procedure") {
      const config = getCategoryConfig("procedure");
      const fallback = FALLBACK_QUESTIONS.procedure;
      const displayLabel = `${category?.label || "Procedure"}${surgicalAnswer ? ` (${String(surgicalAnswer).replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase())})` : ""}`;
      payload = {
        ...payload,
        label: displayLabel,
        displayLabel,
        question:
          config?.question ||
          fallback?.question ||
          "Have you undergone any procedures ?",
        surgicalAnswer,
      };
    } else if (selectedCategory === "allergies") {
      payload = {
        ...payload,
        selectedItems,
        searchQuery: searchValue,
      };
    } else if (selectedCategory === "other") {
      // Combine hospitalization and medical history values into selectedItems
      const otherItems = [];
      if (hospitalizationValue.trim()) {
        otherItems.push(hospitalizationValue.trim());
      }
      if (medicalHistoryValue.trim()) {
        otherItems.push(medicalHistoryValue.trim());
      }
      payload = {
        ...payload,
        selectedItems: otherItems.length > 0 ? otherItems : selectedItems,
        searchQuery: searchValue,
        hospitalizationValue,
        medicalHistoryValue,
      };
    } else {
      payload = {
        ...payload,
        selectedItems,
        searchQuery: searchValue,
      };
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
    { label: "Yes / No", value: "yes_no", icon: "✓" },
    { label: "Single choice", value: "single_choice", icon: "◯" },
    { label: "Multiple choice", value: "multiple_choice", icon: "☐" },
    { label: "Short answer", value: "short_answer", icon: "▭" },
    { label: "Paragraph", value: "paragraph", icon: "▯" },
  ];

  const handleAnswerTypeChange = (newType) => {
    setAnswerType(newType);

    if (newType === "yes_no") {
      setOptions(["Yes", "No"]);
    } else if (newType === "single_choice" || newType === "multiple_choice") {

      const filteredOptions = options.filter((opt) => opt && opt.trim());
      if (filteredOptions.length === 0) {
        setOptions(["Option 1", "Option 2"]);
      } else if (filteredOptions.length === 1) {
        setOptions([filteredOptions[0], "Option 2"]);
      } else {
        setOptions(filteredOptions.slice(0, 10)); // Max 10 options
      }
    } else {

      setOptions([]);
    }
  };

  const sanitizeInput = (input) => {
    if (!input) return "";

    return input
      .replace(/<[^>]*>/g, "") // Remove HTML tags
      .replace(/[<>\"'&]/g, "") // Remove special chars that could be used for injection
      .trim()
      .substring(0, 500); // Max 500 chars for question
  };

  const handleQuestionChange = (e) => {
    const value = e.target.value;

    if (value.length <= 500) {
      setQuestionText(value);
    }
  };

  const validateOption = (value) => {
    if (!value) return "";
    return value
      .replace(/<[^>]*>/g, "")
      .replace(/[<>\"'&]/g, "")
      .trim()
      .substring(0, 100); // Max 100 chars per option
  };

  const hasDuplicateOptions = () => {
    const validOptions = options.filter((opt) => opt && opt.trim());
    const uniqueOptions = new Set(validOptions.map((opt) => opt.toLowerCase()));
    return uniqueOptions.size !== validOptions.length;
  };

  const isSubmitDisabled = () => {
    if (selectedCategory !== "custom") {
      if (
        selectedCategory === "surgicalHistory" ||
        selectedCategory === "procedure"
      ) {
        return !surgicalAnswer;
      }
      // For "other" category, require at least one of the custom fields to be filled
      if (selectedCategory === "other") {
        return !hospitalizationValue.trim() && !medicalHistoryValue.trim();
      }
      return false;
    }

    const trimmedQuestion = questionText.trim();
    if (!trimmedQuestion) return true;

    if (["yes_no", "single_choice", "multiple_choice"].includes(answerType)) {
      const validOptions = options.filter((opt) => opt && opt.trim());
      if (validOptions.length === 0) return true;

      if (hasDuplicateOptions()) return true;
    }

    return false;
  };

  const renderGoogleFormCustomContent = () => (
    <div className="google-form-custom">
      { }
      <div className="gf-question-section">
        <div className="gf-question-label">Question</div>
        <Input.TextArea
          className="gf-question-input"
          placeholder="Enter your question here..."
          value={questionText}
          onChange={handleQuestionChange}
          autoSize={{ minRows: 2, maxRows: 4 }}
          maxLength={500}
          showCount={{
            maxLength: 500,
            formatter: ({ count, maxLength }) => `${count}/${maxLength}`,
          }}
        />
      </div>

      { }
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

      { }
      {(answerType === "yes_no" ||
        answerType === "single_choice" ||
        answerType === "multiple_choice") && (
          <div className="gf-options-section">
            <div className="gf-section-label">Options</div>
            <div className="gf-options-list">
              {options.map((opt, index) => (
                <div key={index} className="gf-option-row">
                  <span className="gf-option-bullet">
                    {answerType === "multiple_choice" ? "☐" : "◯"}
                  </span>
                  <Input
                    className="gf-option-input"
                    value={opt}
                    placeholder={`Option ${index + 1}`}
                    onChange={(e) =>
                      handleOptionChange(index, validateOption(e.target.value))
                    }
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
              ))}
              {options.filter((opt) => opt && opt.trim()).length < 10 && (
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

      { }
      {answerType === "short_answer" && (
        <div className="gf-text-answer-preview">
          <Input
            className="gf-short-answer-input"
            placeholder="Short answer text"
            disabled
          />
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

      { }
      <div className="gf-required-section">
        <span className="gf-required-label">Required</span>
        <Switch
          checked={required}
          onChange={setRequired}
          className="gf-required-switch"
        />
      </div>

      { }
      {hasDuplicateOptions() && (
        <div className="gf-warning-message">
          ⚠️ Duplicate options detected. Please make all options unique.
        </div>
      )}

      { }
      <div className="gf-preview-section">
        <div className="gf-preview-label">
          <span className="gf-preview-icon">👁</span>
          Preview
        </div>
        <div className="gf-preview-card">
          <div className="gf-preview-question">
            {sanitizeInput(questionText) || "Untitled question"}
            {required && <span className="gf-required-star"> *</span>}
          </div>
          <div className="gf-preview-answers">
            {(answerType === "yes_no" || answerType === "single_choice") && (
              <Radio.Group className="gf-preview-radio-group-live" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {options.filter(Boolean).map((opt, i) => (
                  <Radio key={i} value={opt} className="gf-preview-radio-live">
                    {opt}
                  </Radio>
                ))}
              </Radio.Group>
            )}
            {answerType === "multiple_choice" && (
              <div className="gf-preview-checkbox-group-live" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {options.filter(Boolean).map((opt, i) => (
                  <label key={i} className="gf-preview-checkbox-live" style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', fontSize: 14 }}>
                    <input type="checkbox" style={{ width: 18, height: 18, accentColor: '#673ab7' }} />
                    <span>{opt}</span>
                  </label>
                ))}
              </div>
            )}
            {answerType === "short_answer" && (
              <Input
                className="gf-preview-short-input"
                placeholder="Your answer"
                style={{ maxWidth: '50%', borderTop: 'none', borderLeft: 'none', borderRight: 'none', borderBottom: '1px solid #dadce0', borderRadius: 0, padding: '8px 0', fontSize: 14 }}
              />
            )}
            {answerType === "paragraph" && (
              <Input.TextArea
                className="gf-preview-paragraph-input"
                placeholder="Your answer"
                autoSize={{ minRows: 3, maxRows: 6 }}
                style={{ border: 'none', borderBottom: '1px solid #dadce0', borderRadius: 0, padding: '8px 0', fontSize: 14, resize: 'none' }}
              />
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
    return (
      <div className="surgical-history-content">
        <div className="surgical-question">
          {config?.question ||
            fallback?.question ||
            "Have you undergone any Surgeries ?"}
        </div>
        <Segmented
          className="surgical-segmented"
          options={answers.map((a) => ({
            label: a,
            value: a.toLowerCase().replace(/\s+/g, "_"),
          }))}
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
          {config?.question ||
            fallback?.question ||
            "Have you undergone any procedures ?"}
        </div>
        <Segmented
          className="surgical-segmented"
          options={answers.map((a) => ({
            label: a,
            value: a.toLowerCase().replace(/\s+/g, "_"),
          }))}
          value={surgicalAnswer}
          onChange={setSurgicalAnswer}
        />
      </div>
    );
  };

  const renderChipSelectionContent = (title, defaultOptions) => {

    const rawDefaults = defaultOptions.map((opt) => {
      if (typeof opt === "string") return { label: opt, confidence: null };
      if (typeof opt?.label === "string") return { label: opt.label, confidence: opt.confidence ?? opt.relevance_score ?? opt.ml_score ?? opt.relevance ?? opt.confidence_score ?? opt.score ?? null };
      if (typeof opt?.name === "string") return { label: opt.name, confidence: opt.confidence ?? opt.relevance_score ?? opt.ml_score ?? opt.relevance ?? opt.confidence_score ?? opt.score ?? null };
      if (typeof opt?.value === "string") return { label: opt.value, confidence: opt.confidence ?? opt.relevance_score ?? opt.ml_score ?? opt.relevance ?? opt.confidence_score ?? opt.score ?? null };
      return { label: '', confidence: null };
    }).filter((opt) => typeof opt.label === "string" && opt.label.trim() !== '');

    const normalizedDefaults = [...new Set(rawDefaults.map(o => o.label))].map(label => {
      return rawDefaults.find(o => o.label === label) || { label, confidence: null };
    });

    // When user is typing: show results from backend search OR filter the defaults
    // Cap at 10 results max
    const dropdownOptions = (() => {
      if (!searchValue.trim()) return [];
      const pool = searchResults.length > 0
        ? [...new Set([...searchResults, ...normalizedDefaults])]
        : normalizedDefaults;
      return pool
        .filter((opt) => {
          const label = typeof opt === 'string' ? opt : opt.label;
          return label.toLowerCase().includes(searchValue.toLowerCase());
        })
        .slice(0, 10);
    })();

    const showDropdown = searchValue.trim().length > 0;

    return (
      <div className="mh-chip-content">
        <div className="mh-section-title">{title}</div>

        {/* Search box with results dropdown */}
        <div className="mh-search-wrapper">
          <Input
            placeholder="Search or type to add new"
            value={searchValue}
            autoComplete="off"
            onChange={(e) => {
              setSearchValue(e.target.value);
              debouncedSearch(e.target.value, selectedCategory);
            }}
            onPressEnter={() => {
              if (searchValue.trim()) {
                if (dropdownOptions.length > 0) {
                  // Select the top result on Enter
                  handleChipToggle(dropdownOptions[0]);
                } else {
                  // Add custom item if not already in list
                  handleChipToggle(searchValue.trim());
                }
                setSearchValue("");
                setSearchResults([]);
              }
            }}
            className="medical-history-search-input mh-search-input"
            prefix={<SearchOutlined style={{ color: "#0B57D0" }} />}
            suffix={isSearchingBackend ? <Spin size="small" /> : null}
          />

          {/* Dropdown results (max 10) */}
          {showDropdown && (
            <div className="mh-search-dropdown">
              {isSearchingBackend && dropdownOptions.length === 0 && (
                <div className="mh-dropdown-searching">Searching…</div>
              )}
              {!isSearchingBackend && dropdownOptions.length === 0 && (
                <div className="mh-dropdown-empty">
                  No matches — press Enter to add <strong>"{searchValue}"</strong>
                </div>
              )}
              {dropdownOptions.map((item) => {
                const label = typeof item === 'string' ? item : item.label;
                const confidence = typeof item === 'object' ? item.confidence : null;
                return (
                  <div
                    key={label}
                    className={`mh-dropdown-item ${selectedItems.includes(label) ? "mh-dropdown-item--selected" : ""}`}
                    onMouseDown={(e) => {
                      e.preventDefault(); // keep focus on input
                      handleChipToggle(label);
                      setSearchValue("");
                      setSearchResults([]);
                    }}
                  >
                    <span className="mh-dropdown-item-label">{label}</span>
                    {confidence != null && (
                      <span className="emr-suggestion-confidence" style={{ marginLeft: '8px', fontSize: '10px' }}>
                        {`${Math.round(Number(confidence) > 1 ? Number(confidence) : Number(confidence) * 100)}%`}
                      </span>
                    )}
                    {selectedItems.includes(label) && (
                      <span className="mh-dropdown-item-check">✓</span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Selected items as dismissable tags */}
        {selectedItems.length > 0 && (
          <div className="mh-selected-tags">
            {selectedItems.map((item) => (
              <span key={item} className="mh-selected-tag">
                {item}
                <span
                  className="mh-selected-tag-remove"
                  onClick={() => handleChipToggle(item)}
                >×</span>
              </span>
            ))}
          </div>
        )}

        {/* Suggestions / Fallback Zone */}
        <div className="mh-suggestions-zone">
          <div className="mh-suggestions-zone-header">
            <span className="mh-suggestions-zone-label">Common Suggestions</span>
          </div>
          <div className="mh-suggestions-chips">
            {normalizedDefaults.length > 0 ? (
              normalizedDefaults.map((item) => (
                <div
                  key={item.label}
                  className={`mh-suggestion-chip ${selectedItems.includes(item.label) ? "mh-suggestion-chip--selected" : ""}`}
                  onClick={() => handleChipToggle(item.label)}
                >
                  {item.label}
                  {item.confidence != null && (
                    <span className="emr-suggestion-confidence" style={{ marginLeft: '8px', fontSize: '10px' }}>
                      {`${Math.round(Number(item.confidence) > 1 ? Number(item.confidence) : Number(item.confidence) * 100)}%`}
                    </span>
                  )}
                  {selectedItems.includes(item.label) && <span className="mh-suggestion-chip-check">✓</span>}
                </div>
              ))
            ) : (
              <div className="mh-ml-zone-empty-text">
                No suggestions available. Search above to add new items.
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  const renderAllergiesContent = () => {
    const config = getCategoryConfig("allergies");
    const rawGroups = config?.groups || [];
    const groups = rawGroups.length > 0 ? rawGroups : (
      (config?.options && config.options.length > 0)
        ? [{ name: "Suggested Allergies", options: config.options }]
        : []
    );

    const getFilteredGroups = () => {
      if (!searchValue.trim()) return groups;
      const query = searchValue.toLowerCase();

      const filtered = groups.map(group => ({
        ...group,
        options: (group.options || []).map(opt => {
          if (typeof opt === 'string') return opt;
          if (typeof opt?.label === 'string') return opt.label;
          return opt;
        }).filter(item =>
          item.toLowerCase().includes(query)
        )
      })).filter(group => group.options.length > 0);

      if (searchResults.length > 0) {
        const existingItems = new Set(filtered.flatMap(g => g.options));
        const newResults = searchResults.filter(r => !existingItems.has(r));
        if (newResults.length > 0) {
          filtered.push({ name: "Search Results", options: newResults });
        }
      }
      return filtered;
    };

    const filteredGroups = getFilteredGroups();

    return (
      <div className="chip-selection-content">
        <div className="chip-section-title">Any allergies?</div>
        <Input
          placeholder="Search or type to add new"
          value={searchValue}
          onChange={(e) => {
            setSearchValue(e.target.value);
            debouncedSearch(e.target.value, 'allergies');
          }}
          onPressEnter={() => {
            if (searchValue.trim()) {
              handleChipToggle(searchValue.trim());
              setSearchValue("");
              setSearchResults([]);
            }
          }}
          className="medical-history-search-input chip-search-input"
          prefix={<SearchOutlined style={{ color: "#0B57D0" }} />}
          suffix={isSearchingBackend ? <Spin size="small" /> : null}
        />

        {filteredGroups.map((group) => (
          <div key={group.name} className="allergy-section">
            <div className="allergy-section-title">{group.name}</div>
            <div className="chip-container">
              {(group.options || []).map((item) => {
                const label = typeof item === 'string' ? item : item.label;
                const confidence = typeof item === 'object' ? item.confidence : null;
                return (
                  <div
                    key={label}
                    className={`illness-chip ${selectedItems.includes(label) ? "selected" : ""}`}
                    onClick={() => handleChipToggle(label)}
                  >
                    {label}
                    {confidence && (
                      <span className="emr-suggestion-confidence" style={{ marginLeft: '8px', fontSize: '10px' }}>
                        {`${Math.round(confidence > 1 ? confidence : confidence * 100)}%`}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
        {filteredGroups.length === 0 && searchValue.trim() && !isSearchingBackend && (
          <div className="mh-no-results">No matching allergies found. Press Enter to add "{searchValue}"</div>
        )}
        {isSearchingBackend && filteredGroups.length === 0 && (
          <div className="mh-no-results">Searching...</div>
        )}
        {!searchValue.trim() && filteredGroups.length === 0 && !isSearchingBackend && (
          <div className="mh-no-results">No allergy suggestions available.</div>
        )}
      </div>
    );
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
        <div className="other-input-label">
          Any significant medical history?
        </div>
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
    const defaultTitles = {
      medicalProblems: "Add Illnesses",
      familyHistory: "What are the illnesses that run in your family?",
      lifestyle: "Lifestyle details",
      riskFactor: "Any high risk factors",
    };

    // Use options state (from API) if available, otherwise fall back to config options
    const backendOptions = options && options.length > 0 ? options : null;

    // Helper: use backend options only; no hardcoded fallback chip lists.
    const resolveOptions = (backendOpts, fallbackKey) => {
      if (backendOpts && backendOpts.length > 0) return backendOpts;
      return [];
    };

    switch (selectedCategory) {
      case "medicalProblems":
        return {
          title: config?.title || defaultTitles.medicalProblems,
          options: resolveOptions(backendOptions, "medicalProblems"),
        };
      case "familyHistory":
        return {
          title: config?.title || defaultTitles.familyHistory,
          options: resolveOptions(backendOptions, "familyHistory"),
        };
      case "lifestyle":
        return {
          title: config?.title || defaultTitles.lifestyle,
          options: resolveOptions(backendOptions, "lifestyle"),
        };
      case "riskFactor":
        return {
          title: config?.title || defaultTitles.riskFactor,
          options: resolveOptions(backendOptions, "riskFactor"),
        };
      default:
        return {
          title: config?.title || "Add new question",
          options: resolveOptions(backendOptions, selectedCategory),
        };
    }
  };

  const renderContent = () => {
    if (selectedCategory === "custom") return renderGoogleFormCustomContent();
    if (selectedCategory === "surgicalHistory")
      return renderSurgicalHistoryContent();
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
        content: {
          borderRadius: 12,
          overflow: "hidden",
          padding: 0,
        },
        body: { padding: 0 },
      }}
    >
      <div className="mh-modal-header">
        <Button
          type="text"
          icon={<DeleteOutlined />}
          className="mh-modal-delete-btn"
          onClick={() => {
            setQuestionText("");
            setOptions(["Yes", "No"]);
            setSelectedOption(null);
            setSelectedItems([]);
            setSearchValue("");
            setSurgicalAnswer(null);
            setHospitalizationValue("");
            setMedicalHistoryValue("");
          }}
        />
        <h3 className="mh-modal-title">{getCategoryTitle()}</h3>
        <Button
          type="text"
          icon={<CloseOutlined />}
          onClick={onClose}
          className="mh-modal-close-x-btn"
        />
      </div>

      <div className="mh-modal-body">
        <div className="mh-layout">
          <div className="mh-sidebar">
            {validatedCategories.map((cat) => (
             <div
  key={cat.key}
  className={`mh-sidebar-item ${selectedCategory === cat.key ? "mh-active" : ""}`}
  onClick={() => {
    setSelectedCategory(cat.key);
    if (cat.key === "custom") {
      setOptions(["Yes", "No"]);   // ← reset to string-based options for custom form
    }
    if (onCategorySelect) onCategorySelect(cat.key);
  }}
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
