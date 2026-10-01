import React, { useEffect, useState } from "react";
import { Modal, Button, Segmented } from "antd";
import {
  CloseOutlined,
  DeleteOutlined,
} from "@ant-design/icons";
import TextArea from "antd/es/input/TextArea";

const NOTES_MAX = 60;

const MedicalHistoryAllergicInformationModal = ({
  open,
  onClose,
  initialValues,
  onSave,
  onDelete,
}) => {
  const [severity, setSeverity] = useState("Mild");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (!open) return;
    setSeverity(initialValues?.severity ?? "Mild");
    setNotes(initialValues?.notes ?? "");
  }, [open, initialValues]);

  const handleSave = () => {
    onSave?.({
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
          aria-label="Remove Allergic Information"
        />
        <h2 className="mh-t2dm-modal__title">Allergic Information</h2>
        <Button
          type="primary"
          shape="circle"
          className="mh-t2dm-modal__close-btn"
          icon={<CloseOutlined />}
          onClick={onClose}
          aria-label="Close"
        />
      </div>

      {/* Severity */}
      <div className="mh-stomach-modal__section" style={{ marginTop: 24 }}>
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
          placeholder="Add any additional notes about allergies...."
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
        Submit
      </Button>
    </Modal>
  );
};

export default MedicalHistoryAllergicInformationModal;
