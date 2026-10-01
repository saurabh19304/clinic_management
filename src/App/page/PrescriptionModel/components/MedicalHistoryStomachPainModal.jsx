import React, { useEffect, useState } from "react";
import { Modal, Button, Segmented } from "antd";
import {
  CloseOutlined,
  DeleteOutlined,
  CalendarOutlined,
} from "@ant-design/icons";
import TextArea from "antd/es/input/TextArea";

const NOTES_MAX = 60;

const DURATION_OPTIONS = [
  "3 Days",
  "5 Days",
  "1 Week",
  "2 Week",
  "1 Month",
  "45 Days",
  "3 Months",
  "6 Months",
];

const MedicalHistoryStomachPainModal = ({
  open,
  onClose,
  initialValues,
  onSave,
  onDelete,
}) => {
  const [sufferingSince, setSufferingSince] = useState("");
  const [severity, setSeverity] = useState("Mild");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (!open) return;
    setSufferingSince(initialValues?.sufferingSince ?? "");
    setSeverity(initialValues?.severity ?? "Mild");
    setNotes(initialValues?.notes ?? "");
  }, [open, initialValues]);

  const handleSave = () => {
    onSave?.({
      sufferingSince,
      severity,
      notes: notes.slice(0, NOTES_MAX),
    });
    onClose?.();
  };

  const handleDeleteClick = () => {
    onDelete?.();
    onClose?.();
  };

  const notesTrim = notes.slice(0, NOTES_MAX);

  return (
    <Modal
      open={open}
      onCancel={onClose}
      footer={null}
      closable={false}
      width={480}
      centered
      destroyOnHidden
      maskClosable={false}
      className="mh-stomach-modal"
      styles={{
        content: {
          borderRadius: 16,
          border: "2px solid #7c6ff7",
          overflow: "hidden",
          padding: 0,
        },
        body: { padding: "20px 20px 24px" },
      }}
    >
      {/* Header */}
      <div className="mh-t2dm-modal__header">
        <Button
          type="default"
          shape="circle"
          className="mh-t2dm-modal__header-icon-btn"
          icon={<DeleteOutlined />}
          onClick={handleDeleteClick}
          aria-label="Remove Stomach pain"
        />
        <h2 className="mh-t2dm-modal__title">Stomach pain</h2>
        <Button
          type="primary"
          shape="circle"
          className="mh-t2dm-modal__close-btn"
          icon={<CloseOutlined />}
          onClick={onClose}
          aria-label="Close"
        />
      </div>

      {/* Suffering since */}
      <div className="mh-stomach-modal__section">
        <div className="mh-stomach-modal__section-header">
          <span className="mh-t2dm-modal__label" style={{ margin: 0 }}>
            Suffering since
          </span>
          <Button
            type="text"
            size="small"
            className="mh-stomach-modal__calendar-btn"
            icon={<CalendarOutlined />}
            aria-label="Pick date"
          />
        </div>

        <div className="mh-stomach-modal__duration-grid">
          {DURATION_OPTIONS.map((opt) => (
            <button
              key={opt}
              type="button"
              className={`mh-stomach-modal__duration-chip${
                sufferingSince === opt ? " selected" : ""
              }`}
              onClick={() =>
                setSufferingSince((prev) => (prev === opt ? "" : opt))
              }
            >
              {opt}
            </button>
          ))}
        </div>

        <div className="mh-stomach-modal__hint">
          {sufferingSince
            ? sufferingSince
            : "Select one from the above options"}
        </div>
      </div>

      {/* Severity */}
      <div className="mh-stomach-modal__section">
        <div className="mh-t2dm-modal__label">
          Severity{" "}
          <span className="mh-t2dm-modal__required" aria-label="required">
            *
          </span>
        </div>
        <Segmented
          className="mh-t2dm-modal__segmented"
          block
          options={[
            { label: "Mild", value: "Mild" },
            { label: "Moderate", value: "Moderate" },
            { label: "Severe", value: "Severe" },
          ]}
          value={severity}
          onChange={setSeverity}
        />
      </div>

      {/* Notes */}
      <div className="mh-stomach-modal__section">
        <div className="mh-t2dm-modal__label mh-t2dm-modal__label--optional">
          Notes (Optional)
        </div>
        <TextArea
          className="mh-t2dm-modal__textarea"
          value={notesTrim}
          onChange={(e) => setNotes(e.target.value.slice(0, NOTES_MAX))}
          placeholder="Add any additional notes about this symptoms...."
          rows={5}
          maxLength={NOTES_MAX}
          showCount={false}
        />
        <div className="mh-t2dm-modal__count">
          {notesTrim.length} / {NOTES_MAX}
        </div>
      </div>

      {/* Submit */}
      <Button
        block
        className="mh-stomach-modal__submit-btn"
        onClick={handleSave}
      >
        Submit{sufferingSince ? ` (${sufferingSince})` : ""}
      </Button>
    </Modal>
  );
};

export default MedicalHistoryStomachPainModal;
