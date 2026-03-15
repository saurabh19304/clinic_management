import { Button, Input, Modal, Radio, Select, Space, Switch, Tooltip } from "antd";
import { CopyOutlined, DeleteOutlined, MinusCircleOutlined, PlusOutlined } from "@ant-design/icons";
import React, { useState } from "react";
import "./index.css";

const QUESTION_CATEGORIES = [
  { key: "custom", label: "Custom" },
  { key: "medicalProblems", label: "Medical Problems" },
  { key: "vitalsAndInvestigations", label: "Vitals and Investigations" },
  { key: "allergies", label: "Allergies" },
  { key: "familyHistory", label: "Family History" },
  { key: "lifestyle", label: "Lifestyle" },
  { key: "procedure", label: "Procedure" },
  { key: "riskFactor", label: "Risk Factor" },
  { key: "other", label: "Other" },
];

const ANSWER_TYPES = [
  { label: "Multi select", value: "multi_select" },
  { label: "Single select", value: "single_select" },
  { label: "Text input", value: "text_input" },
  { label: "Yes / No", value: "yes_no" },
];

const AddNewQuestionModal = ({ open, onClose, onSubmit }) => {
  const [selectedCategory, setSelectedCategory] = useState("custom");
  const [questionText, setQuestionText] = useState("");
  const [answerType, setAnswerType] = useState("multi_select");
  const [options, setOptions] = useState(["Yes", "No"]);
  const [required, setRequired] = useState(true);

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

  const handleSubmit = () => {
    if (!questionText.trim()) return;
    onSubmit?.({
      category: selectedCategory,
      question: questionText,
      answerType,
      options: options.filter(Boolean),
      required,
    });
    setQuestionText("");
    setOptions(["Yes", "No"]);
    setAnswerType("multi_select");
    setRequired(true);
    onClose();
  };

  return (
    <Modal
      title="Add new questions"
      open={open}
      onCancel={onClose}
      width={900}
      footer={
        <Button type="primary" onClick={handleSubmit} disabled={!questionText.trim()}>
          Submit
        </Button>
      }
      styles={{ body: { padding: 0 } }}
    >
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
          <div className="category-type-row">
            <span>Category Type :</span>
            <Select
              value={selectedCategory}
              onChange={setSelectedCategory}
              style={{ width: 160}}
              className="category-select"
              options={QUESTION_CATEGORIES.map((c) => ({ label: c.label, value: c.key }))}
            />
          </div>

          <div className="question-input-row">
            <Input
              placeholder="Enter your question here"
              value={questionText}
              onChange={(e) => setQuestionText(e.target.value)}
            />
            <Select
              value={answerType}
              onChange={setAnswerType}
              style={{ width: 160 }}
              options={ANSWER_TYPES}
            />
          </div>

          <div className="options-list">
            {options.map((opt, index) => (
              <div key={index} className="option-row">
                <Radio checked={index === 0} onChange={() => {}} />
                <Input
                  value={opt}
                  onChange={(e) => handleOptionChange(index, e.target.value)}
                />
                <MinusCircleOutlined
                  className="option-remove-icon"
                  onClick={() => handleRemoveOption(index)}
                />
              </div>
            ))}
            <Button
              icon={<PlusOutlined />}
              type="dashed"
              className="add-more-btn"
              onClick={handleAddOption}
            >
              + Add More
            </Button>
          </div>

          <div className="preview-section">
            <div className="preview-divider">
              <span className="preview-divider-label">- - - - - - - Preview - - - - - - -</span>
            </div>

            <div className="preview-card">
              <div className="preview-card-body">
                <span className="preview-drag-icon">⠿</span>
                <div className="preview-content">
                  <div className="preview-question-text">
                    {questionText || "Your question"}{" "}
                    <span className="required-star">*</span>
                  </div>
                  <Space wrap className="preview-options">
                    {options.filter(Boolean).map((opt, i) => (
                      <Radio key={i}>{opt}</Radio>
                    ))}
                  </Space>
                </div>
              </div>

              <div className="preview-card-footer">
                <Tooltip title="Duplicate">
                  <CopyOutlined className="preview-action-icon" />
                </Tooltip>
                <Tooltip title="Delete">
                  <DeleteOutlined className="preview-action-icon" />
                </Tooltip>
                <div className="preview-required-toggle">
                  Required
                  <Switch size="small" checked={required} onChange={setRequired} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default AddNewQuestionModal;