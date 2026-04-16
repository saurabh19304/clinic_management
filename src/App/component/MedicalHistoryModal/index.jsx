import { Button, Input, Modal, Radio, Select, Space, Switch, Tooltip, Segmented } from "antd";
import { CopyOutlined, DeleteOutlined, MinusCircleOutlined, PlusOutlined, CloseOutlined } from "@ant-design/icons";
import React, { useState, useEffect } from "react";
import "./index.css";

const QUESTION_CATEGORIES = [
  { key: "custom", label: "Custom" },
  { key: "medicalProblems", label: "Medical Problems" },
  { key: "surgicalHistory", label: "Surgical History" },
  { key: "familyHistory", label: "Family History" },
  { key: "riskFactor", label: "Risk Factor" },
  { key: "lifestyle", label: "Lifestyle" },
  { key: "allergies", label: "Allergies" },
  { key: "procedure", label: "Procedure" },
  { key: "other", label: "Other" },
];

const ANSWER_TYPES = [
  { label: "Multi select", value: "multi_select" },
  { label: "Single select", value: "single_select" },
  { label: "Text input", value: "text_input" },
  { label: "Yes / No", value: "yes_no" },
];

const ILLNESS_OPTIONS = [
  "T2DM", "Hypertension", "Hypothyroidism", "Hyperthyroidism", "Retinopathy",
  "BP+ High blood pressure", "Obesity", "Hyperlipidemia", "CKD", "Diabetes", "Weight loss"
];

const FAMILY_HISTORY_OPTIONS = [
  "Hypertension", "Hypothyroidism", "Hyperthyroidism",
  "BP+ High blood pressure", "Obesity", "CKD-Chronic kidney disease", "Retinopathy"
];

const LIFESTYLE_OPTIONS = [
  "Smoking", "Drinking", "Food Habits", "Tobacco", "Exercise", "Drugs", "Travelling", "Sleep Pattern"
];

const RISK_FACTOR_OPTIONS = [
  "Iodine deficiency", "Breast cancer", "Over weight", "Diabetes", "Lupus"
];

const ALLERGY_OPTIONS = {
  food: ["Peanuts", "Dairy", "Banana", "Shellfish", "Egg", "Soy"],
  drug: ["Sulfa drugs", "Amoxicillin", "aspirin", "Analgesics", "Paracetamol", "Not Known"],
  other: ["Insect Allergy", "Latex Allergy", "Mold Allergy", "Pet allergy", "Pollen allergy", "Animal Dander"]
};

const SURGICAL_QUESTIONS = [
  { key: "undergone", question: "Have you undergone any Surgeries ?" }
];

const AddNewQuestionModal = ({ open, onClose, onSubmit, initialCategory = "custom", chipLabel = "", categories = null, loading = false }) => {
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [questionText, setQuestionText] = useState("");
  const [answerType, setAnswerType] = useState("multi_select");
  const [options, setOptions] = useState(["Yes", "No"]);
  const [selectedOption, setSelectedOption] = useState(null);
  const [required, setRequired] = useState(true);
  const [searchValue, setSearchValue] = useState("");
  const [selectedItems, setSelectedItems] = useState([]);
  const [surgicalAnswer, setSurgicalAnswer] = useState(null);

  useEffect(() => {
    if (open) {
      setSelectedCategory(initialCategory);
    } else {
      setSelectedCategory("custom");
      setQuestionText("");
      setAnswerType("multi_select");
      setOptions(["Yes", "No"]);
      setSelectedOption(null);
      setRequired(true);
      setSearchValue("");
      setSelectedItems([]);
      setSurgicalAnswer(null);
    }
  }, [open, initialCategory]);

  const handleAddOption = () => {
    setOptions([...options, ""]);
  };

  const handleRemoveOption = (index) => {
    setOptions(options.filter((_, i) => i !== index));
  };

  const handleOptionChange = (index, value) => {
    const updated = [...options];
    updated[index] = value;
    setOptions(updated);
  };

  const handleChipToggle = (item) => {
    setSelectedItems(prev =>
      prev.includes(item)
        ? prev.filter(i => i !== item)
        : [...prev, item]
    );
  };

  const getCategoryTitle = () => {
    const category = QUESTION_CATEGORIES.find(c => c.key === selectedCategory);
    return category?.label || "Add new question";
  };

  const handleSubmit = () => {
    console.log("Modal handleSubmit called, selectedItems:", selectedItems);
    const category = QUESTION_CATEGORIES.find(c => c.key === selectedCategory);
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
      payload = {
        ...payload,
        question: "Have you undergone any Surgeries ?",
        surgicalAnswer,
      };
    } else if (selectedCategory === "procedure") {
      payload = {
        ...payload,
        question: "Have you undergone any procedures ?",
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

    onSubmit?.(payload);
    onClose();
  };

  const renderCustomContent = () => (
    <>
      <div className="category-type-row">
        <span>Category Type :</span>
        <Select
          value={selectedCategory}
          onChange={setSelectedCategory}
          style={{ width: 160 }}
          className="category-select"
          options={QUESTION_CATEGORIES.map((c) => ({ label: c.label, value: c.key }))}
        />
      </div>

      <div className="question-input-full">
        <Input
          placeholder="Have you taking homeopathic medicine"
          value={questionText}
          onChange={(e) => setQuestionText(e.target.value)}
        />
      </div>

      <div className="preview-label">Preview</div>

      <div className="preview-card">
        <div className="preview-question-text">
          {questionText || "Have you taking homeopathic medicine"}
        </div>

        <div className="preview-actions-row">
          <div className="preview-answer-chips">
            {options.filter(Boolean).map((opt, i) => (
              <div
                key={i}
                className={`preview-answer-chip ${selectedOption === opt ? 'selected' : ''}`}
                onClick={() => setSelectedOption(opt)}
              >
                {opt}
              </div>
            ))}
          </div>
          <div className="preview-controls">
            <Button
              type="default"
              shape="circle"
              icon={<PlusOutlined />}
              className="preview-circle-btn"
              onClick={handleAddOption}
            />
            <Button
              type="default"
              shape="circle"
              icon={<DeleteOutlined />}
              className="preview-circle-btn"
              onClick={() => {
                if (selectedOption) {
                  setOptions(options.filter(o => o !== selectedOption));
                  setSelectedOption(null);
                }
              }}
            />
            <span className="preview-required-text">Required</span>
            <Switch
              size="small"
              checked={required}
              onChange={setRequired}
              className="preview-required-switch"
            />
          </div>
        </div>
      </div>
    </>
  );

  const renderSurgicalHistoryContent = () => (
    <div className="surgical-history-content">
      <div className="surgical-question">
        Have you undergone any Surgeries ?
      </div>
      <Segmented
        className="surgical-segmented"
        options={[
          { label: "Yes", value: "yes" },
          { label: "No", value: "no" },
          { label: "Don't know", value: "dont_know" }
        ]}
        value={surgicalAnswer}
        onChange={setSurgicalAnswer}
      />
    </div>
  );

  const renderProcedureContent = () => (
    <div className="surgical-history-content">
      <div className="surgical-question">
        Have you undergone any procedures ?
      </div>
      <Segmented
        className="surgical-segmented"
        options={[
          { label: "Yes", value: "yes" },
          { label: "No", value: "no" },
          { label: "Don't know", value: "dont_know" }
        ]}
        value={surgicalAnswer}
        onChange={setSurgicalAnswer}
      />
    </div>
  );

  const renderChipSelectionContent = (title, options) => (
    <div className="chip-selection-content">
      <div className="chip-section-title">{title}</div>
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
        className="chip-search-input"
      />
      <div className="chip-container">
        {options.map((item) => (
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
  );

  const renderAllergiesContent = () => (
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

      <div className="allergy-section">
        <div className="allergy-section-title">Food Allergies</div>
        <div className="chip-container">
          {ALLERGY_OPTIONS.food.map((item) => (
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

      <div className="allergy-section">
        <div className="allergy-section-title">Drug Allergies</div>
        <div className="chip-container">
          {ALLERGY_OPTIONS.drug.map((item) => (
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

      <div className="allergy-section">
        <div className="allergy-section-title">Other</div>
        <div className="chip-container">
          {ALLERGY_OPTIONS.other.map((item) => (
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
    </div>
  );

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
    switch (selectedCategory) {
      case "medicalProblems":
        return { title: "Add Illnesses", options: ILLNESS_OPTIONS };
      case "familyHistory":
        return { title: "What are the illnesses that run in your family?", options: FAMILY_HISTORY_OPTIONS };
      case "lifestyle":
        return { title: "Lifestyle details", options: LIFESTYLE_OPTIONS };
      case "riskFactor":
        return { title: "Any high risk factors", options: RISK_FACTOR_OPTIONS };
      default:
        return { title: "Add Items", options: [] };
    }
  };

  const isSubmitDisabled = () => {
    if (selectedCategory === "custom") return !questionText.trim();
    if (selectedCategory === "surgicalHistory" || selectedCategory === "procedure") return !surgicalAnswer;
    return false;
  };

  const renderContent = () => {
    if (selectedCategory === "custom") return renderCustomContent();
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
          type="primary"
          shape="circle"
          icon={<CloseOutlined />}
          onClick={onClose}
          className="mh-modal-close-btn"
        />
      </div>

      <div className="add-question-layout">
        <div className="add-question-sidebar">
          {QUESTION_CATEGORIES.map((cat) => (
            <div
              key={cat.key}
              className={`sidebar-item ${selectedCategory === cat.key ? "active" : ""}`}
              onClick={() => setSelectedCategory(cat.key)}
            >
              {cat.label}
            </div>
          ))}
        </div>

        <div className="add-question-panel">
          {renderContent()}
        </div>
      </div>

      <div className="mh-modal-footer">
        <Button
          type="primary"
          onClick={handleSubmit}
          disabled={isSubmitDisabled()}
          className="mh-submit-btn"
        >
          Submit
        </Button>
      </div>
    </Modal>
  );
};

export default AddNewQuestionModal;