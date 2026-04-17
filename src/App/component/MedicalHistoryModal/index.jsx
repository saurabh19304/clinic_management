import { Button, Input, Modal, Radio, Select, Space, Switch, Tooltip, Segmented } from 'antd';
import { CheckOutlined, CopyOutlined, DeleteOutlined, MinusCircleOutlined, PlusOutlined, CloseOutlined } from "@ant-design/icons";
import React, { useState, useEffect, useMemo } from "react";
import "./index.css";

// Fallback constants used when backend data is not available
const FALLBACK_CATEGORIES = [
  { key: "custom", label: "Custom", type: "custom" },
  { key: "medicalProblems", label: "Medical Problems", type: "chip_selection" },
  { key: "surgicalHistory", label: "Surgical History", type: "yes_no_question" },
  { key: "familyHistory", label: "Family History", type: "chip_selection" },
  { key: "riskFactor", label: "Risk Factor", type: "chip_selection" },
  { key: "lifestyle", label: "Lifestyle", type: "chip_selection" },
  { key: "allergies", label: "Allergies", type: "grouped_chip_selection" },
  { key: "procedure", label: "Procedure", type: "yes_no_question" },
  { key: "other", label: "Other", type: "text_input" },
];

const FALLBACK_OPTIONS = {
  medicalProblems: ["T2DM", "Hypertension", "Hypothyroidism", "Hyperthyroidism", "Retinopathy", "BP+ High blood pressure", "Obesity", "Hyperlipidemia", "CKD", "Diabetes", "Weight loss"],
  familyHistory: ["Hypertension", "Hypothyroidism", "Hyperthyroidism", "BP+ High blood pressure", "Obesity", "CKD-Chronic kidney disease", "Retinopathy"],
  lifestyle: ["Smoking", "Drinking", "Food Habits", "Tobacco", "Exercise", "Drugs", "Travelling", "Sleep Pattern"],
  riskFactor: ["Iodine deficiency", "Breast cancer", "Over weight", "Diabetes", "Lupus"],
  allergies: {
    food: ["Peanuts", "Dairy", "Banana", "Shellfish", "Egg", "Soy"],
    drug: ["Sulfa drugs", "Amoxicillin", "aspirin", "Analgesics", "Paracetamol", "Not Known"],
    other: ["Insect Allergy", "Latex Allergy", "Mold Allergy", "Pet allergy", "Pollen allergy", "Animal Dander"]
  }
};

const FALLBACK_QUESTIONS = {
  surgicalHistory: { key: "undergone", question: "Have you undergone any Surgeries ?" },
  procedure: { key: "undergone", question: "Have you undergone any procedures ?" }
};

// Validate backend data to ensure it's properly formatted (must be defined before use)
const validateBackendData = (data) => {
  if (!data || !Array.isArray(data)) {
    console.warn("[Medical History] Invalid backend data, using fallback");
    return [];
  }

  // Filter out invalid categories
  const valid = data.filter(cat => {
    if (!cat || typeof cat !== 'object') return false;
    if (!cat.key || !cat.label) {
      console.warn("[Medical History] Skipping invalid category:", cat);
      return false;
    }
    return true;
  });

  return valid;
};

const AddNewQuestionModal = ({ open, onClose, onSubmit, initialCategory = "custom", chipLabel = "", categories = null, loading = false }) => {
  // Cache validated backend categories to prevent redundant validation
  const validBackendCategories = useMemo(() => validateBackendData(categories), [categories]);

  // Merge backend categories with fallback to ensure all 9 categories are present
  const categoryList = useMemo(() => {
    if (!validBackendCategories || validBackendCategories.length === 0) {
      console.log("[Medical History] Using fallback categories:", FALLBACK_CATEGORIES.length);
      return FALLBACK_CATEGORIES;
    }

    // Create a map of existing backend categories by key
    const backendMap = new Map(validBackendCategories.map(cat => [cat.key, cat]));

    // Merge: use backend data where available, fallback for missing categories
    const merged = FALLBACK_CATEGORIES.map(fallbackCat => {
      const backendCat = backendMap.get(fallbackCat.key);
      if (backendCat) {
        // Backend has this category - merge options if needed
        return {
          ...fallbackCat,
          ...backendCat,
          options: backendCat.options || fallbackCat.options || []
        };
      }
      return fallbackCat;
    });

    console.log("[Medical History] Backend categories:", validBackendCategories.length, "Merged total:", merged.length);
    return merged;
  }, [validBackendCategories]);

  // Helper function to get category config from backend or fallback
  const getCategoryConfig = (key) => {
    const backendCategory = validBackendCategories?.find(c => c.key === key);
    if (backendCategory) return backendCategory;
    return FALLBACK_CATEGORIES.find(c => c.key === key);
  };

  // Helper function to get options for a category
  const getCategoryOptions = (key) => {
    const config = getCategoryConfig(key);
    if (config?.options) return config.options;
    return FALLBACK_OPTIONS[key] || [];
  };

  // Get validated categories - now using merged list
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
    }
  }, [open, initialCategory]);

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
    setSelectedItems(prev =>
      prev.includes(item)
        ? prev.filter(i => i !== item)
        : [...prev, item]
    );
  };

  const getCategoryTitle = () => {
    const category = getCategoryConfig(selectedCategory);
    return category?.label || "Add new question";
  };

  const handleSubmit = async () => {
    // Prevent duplicate submissions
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
      payload = {
        ...payload,
        question: config?.question || fallback?.question || "Have you undergone any Surgeries ?",
        surgicalAnswer,
      };
    } else if (selectedCategory === "procedure") {
      const config = getCategoryConfig("procedure");
      const fallback = FALLBACK_QUESTIONS.procedure;
      payload = {
        ...payload,
        question: config?.question || fallback?.question || "Have you undergone any procedures ?",
        surgicalAnswer,
      };
    } else if (selectedCategory === "allergies") {
      payload = {
        ...payload,
        selectedItems,
        searchQuery: searchValue,
      };
    } else if (selectedCategory === "other") {
      payload = {
        ...payload,
        selectedItems,
        searchQuery: searchValue,
      };
    } else {
      payload = {
        ...payload,
        selectedItems,
        searchQuery: searchValue,
      };
    }

    try {
      await onSubmit?.(payload);
    } catch (error) {
      console.error("Error submitting medical history:", error);
    } finally {
      setIsSubmitting(false);
      onClose();
    }
  };

  // Answer type options for Google Form-style custom questions
  const ANSWER_TYPE_OPTIONS = [
    { label: "Yes / No", value: "yes_no", icon: "✓" },
    { label: "Single choice", value: "single_choice", icon: "◯" },
    { label: "Multiple choice", value: "multiple_choice", icon: "☐" },
    { label: "Short answer", value: "short_answer", icon: "▭" },
    { label: "Paragraph", value: "paragraph", icon: "▯" },
  ];

  // Update options when answer type changes
  const handleAnswerTypeChange = (newType) => {
    setAnswerType(newType);
    // Reset options based on type, preserving custom options when possible
    if (newType === "yes_no") {
      setOptions(["Yes", "No"]);
    } else if (newType === "single_choice" || newType === "multiple_choice") {
      // Keep existing custom options if they exist, otherwise add defaults
      const filteredOptions = options.filter(opt => opt && opt.trim());
      if (filteredOptions.length === 0) {
        setOptions(["Option 1", "Option 2"]);
      } else if (filteredOptions.length === 1) {
        setOptions([filteredOptions[0], "Option 2"]);
      } else {
        setOptions(filteredOptions.slice(0, 10)); // Max 10 options
      }
    } else {
      // Short answer or paragraph - no options needed
      setOptions([]);
    }
  };

  // Sanitize input to prevent XSS and remove special characters
  const sanitizeInput = (input) => {
    if (!input) return "";
    // Remove HTML tags and limit to safe characters
    return input
      .replace(/<[^>]*>/g, "") // Remove HTML tags
      .replace(/[<>\"'&]/g, "") // Remove special chars that could be used for injection
      .trim()
      .substring(0, 500); // Max 500 chars for question
  };

  // Handle question text change with validation
  const handleQuestionChange = (e) => {
    const value = e.target.value;
    // Limit to 500 characters
    if (value.length <= 500) {
      setQuestionText(value);
    }
  };

  // Validate option text (max 100 chars, no empty strings)
  const validateOption = (value) => {
    if (!value) return "";
    return value
      .replace(/<[^>]*>/g, "")
      .replace(/[<>\"'&]/g, "")
      .trim()
      .substring(0, 100); // Max 100 chars per option
  };

  // Check for duplicate options
  const hasDuplicateOptions = () => {
    const validOptions = options.filter(opt => opt && opt.trim());
    const uniqueOptions = new Set(validOptions.map(opt => opt.toLowerCase()));
    return uniqueOptions.size !== validOptions.length;
  };

  // Enhanced submit disabled check
  const isSubmitDisabled = () => {
    if (selectedCategory !== "custom") {
      if (selectedCategory === "surgicalHistory" || selectedCategory === "procedure") {
        return !surgicalAnswer;
      }
      return false;
    }

    // Custom question validation
    const trimmedQuestion = questionText.trim();
    if (!trimmedQuestion) return true;

    // For choice-based types, need at least 1 valid option
    if (["yes_no", "single_choice", "multiple_choice"].includes(answerType)) {
      const validOptions = options.filter(opt => opt && opt.trim());
      if (validOptions.length === 0) return true;
      // Check for duplicates
      if (hasDuplicateOptions()) return true;
    }

    return false;
  };

  const renderGoogleFormCustomContent = () => (
    <div className="google-form-custom">
      {/* Question Title - Large Input */}
      <div className="gf-question-section">
        <div className="gf-question-label">Question</div>
        <Input.TextArea
          className="gf-question-input"
          placeholder="Enter your question here..."
          value={questionText}
          onChange={handleQuestionChange}
          autoSize={{ minRows: 2, maxRows: 4 }}
          maxLength={500}
          showCount={{ maxLength: 500, formatter: ({ count, maxLength }) => `${count}/${maxLength}` }}
        />
      </div>

      {/* Answer Type Selector */}
      <div className="gf-answer-type-section">
        <div className="gf-section-label">Answer type</div>
        <Select
          className="gf-answer-type-select"
          value={answerType}
          onChange={handleAnswerTypeChange}
          options={ANSWER_TYPE_OPTIONS.map(opt => ({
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

      {/* Dynamic Options Editor (for choice-based types) */}
      {(answerType === "yes_no" || answerType === "single_choice" || answerType === "multiple_choice") && (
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
            ))}
            {options.filter(opt => opt && opt.trim()).length < 10 && (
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

      {/* Text answer placeholders */}
      {answerType === "short_answer" && (
        <div className="gf-text-answer-preview">
          <div className="gf-section-label">Short answer text</div>
          <div className="gf-text-placeholder">▭</div>
        </div>
      )}
      {answerType === "paragraph" && (
        <div className="gf-text-answer-preview">
          <div className="gf-section-label">Long answer text</div>
          <div className="gf-paragraph-placeholder">
            <div className="gf-line" />
            <div className="gf-line" />
            <div className="gf-line short" />
          </div>
        </div>
      )}

      {/* Required Toggle */}
      <div className="gf-required-section">
        <span className="gf-required-label">Required</span>
        <Switch
          checked={required}
          onChange={setRequired}
          className="gf-required-switch"
        />
      </div>

      {/* Duplicate Warning */}
      {hasDuplicateOptions() && (
        <div className="gf-warning-message">
          ⚠️ Duplicate options detected. Please make all options unique.
        </div>
      )}

      {/* Live Preview */}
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
              <div className="gf-preview-radio-group">
                {options.filter(Boolean).map((opt, i) => (
                  <label key={i} className="gf-preview-radio">
                    <span className="gf-radio-circle">◯</span>
                    <span className="gf-radio-label">{opt}</span>
                  </label>
                ))}
              </div>
            )}
            {answerType === "multiple_choice" && (
              <div className="gf-preview-checkbox-group">
                {options.filter(Boolean).map((opt, i) => (
                  <label key={i} className="gf-preview-checkbox">
                    <span className="gf-checkbox-box">☐</span>
                    <span className="gf-checkbox-label">{opt}</span>
                  </label>
                ))}
              </div>
            )}
            {answerType === "short_answer" && (
              <div className="gf-preview-short">▭</div>
            )}
            {answerType === "paragraph" && (
              <div className="gf-preview-paragraph">
                <div className="gf-line" />
                <div className="gf-line" />
                <div className="gf-line short" />
              </div>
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
          {config?.question || fallback?.question || "Have you undergone any Surgeries ?"}
        </div>
        <Segmented
          className="surgical-segmented"
          options={answers.map(a => ({ label: a, value: a.toLowerCase().replace(/\s+/g, '_') }))}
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
          options={answers.map(a => ({ label: a, value: a.toLowerCase().replace(/\s+/g, '_') }))}
          value={surgicalAnswer}
          onChange={setSurgicalAnswer}
        />
      </div>
    );
  };

  const renderChipSelectionContent = (title, options) => (
    <div className="mh-chip-content">
      <div className="mh-section-title">{title}</div>
      <Input
        placeholder="Type & Search Press enter to add"
        value={searchValue}
        onChange={(e) => setSearchValue(e.target.value)}
        onPressEnter={() => {
          if (searchValue.trim() && !options.includes(searchValue.trim())) {
            handleChipToggle(searchValue.trim());
            setSearchValue("");
          }
        }}
        className="mh-search-input"
      />
      <div className="mh-chip-container">
        {options.map((item) => (
          <div
            key={item}
            className={`mh-chip ${selectedItems.includes(item) ? "mh-selected" : ""}`}
            onClick={() => handleChipToggle(item)}
          >
            {item}
          </div>
        ))}
      </div>
    </div>
  );

  const renderAllergiesContent = () => {
    const config = getCategoryConfig("allergies");
    const groups = config?.groups || [
      { name: "Food Allergies", options: FALLBACK_OPTIONS.allergies.food },
      { name: "Drug Allergies", options: FALLBACK_OPTIONS.allergies.drug },
      { name: "Other", options: FALLBACK_OPTIONS.allergies.other }
    ];
    
    return (
      <div className="chip-selection-content">
        <div className="chip-section-title">Any high risk factors</div>
        <Input
          placeholder="Type & Search Press enter to add"
          value={searchValue}
          onChange={(e) => setSearchValue(e.target.value)}
          onPressEnter={() => {
            if (searchValue.trim()) {
              handleChipToggle(searchValue.trim());
              setSearchValue("");
            }
          }}
          className="chip-search-input"
        />

        {groups.map((group) => (
          <div key={group.name} className="allergy-section">
            <div className="allergy-section-title">{group.name}</div>
            <div className="chip-container">
              {(group.options || []).map((item) => (
                <div
                  key={item}
                  className={`illness-chip ${selectedItems.includes(item) ? "selected" : ""}`}
                  onClick={() => handleChipToggle(item)}
                >
                  {item}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderOtherContent = () => (
    <div className="other-options-content">
      <div className="other-input-section">
        <div className="other-input-label">Any hospitalization record</div>
        <Input
          placeholder="Type & Search Press enter to add"
          className="chip-search-input"
        />
      </div>
      <div className="other-input-section">
        <div className="other-input-label">Any significant medical history ?</div>
        <Input
          placeholder="Type & Search Press enter to add"
          className="chip-search-input"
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
      riskFactor: "Any high risk factors"
    };
    
    switch (selectedCategory) {
      case "medicalProblems":
        return { 
          title: config?.title || defaultTitles.medicalProblems, 
          options: config?.options || FALLBACK_OPTIONS.medicalProblems 
        };
      case "familyHistory":
        return { 
          title: config?.title || defaultTitles.familyHistory, 
          options: config?.options || FALLBACK_OPTIONS.familyHistory 
        };
      case "lifestyle":
        return { 
          title: config?.title || defaultTitles.lifestyle, 
          options: config?.options || FALLBACK_OPTIONS.lifestyle 
        };
      case "riskFactor":
        return { 
          title: config?.title || defaultTitles.riskFactor, 
          options: config?.options || FALLBACK_OPTIONS.riskFactor 
        };
      default:
        return { title: config?.title || "Add Items", options: config?.options || [] };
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
                onClick={() => setSelectedCategory(cat.key)}
              >
                {cat.label}
              </div>
            ))}
          </div>

          <div className="mh-panel">
            {renderContent()}
          </div>
        </div>
      </div>

      <div className="mh-modal-footer">
        <Button
          type="primary"
          shape="round"
          icon={<CheckOutlined />}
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