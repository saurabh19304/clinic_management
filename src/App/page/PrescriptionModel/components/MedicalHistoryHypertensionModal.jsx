import React, { useEffect, useState } from "react";
import { Modal, Button, message, Input } from "antd";
import { CloseOutlined, DeleteOutlined } from "@ant-design/icons";
import TextArea from "antd/es/input/TextArea";

export const FAMILY_MEMBERS_OPTIONS = [
  "Father",
  "Mother",
  "Spouse",
  "Sister",
  "Brother",
  "Aunt",
  "Uncle",
];

const NOTES_MAX = 60;

/**
 * Detail popup for Hypertension from Medical History quick-add row.
 */
const MedicalHistoryHypertensionModal = ({
  open,
  onClose,
  initialValues,
  onSave,
  onDelete,
}) => {
  const [selectedMembers, setSelectedMembers] = useState([]);
  const [notes, setNotes] = useState("");
  const [customMembers, setCustomMembers] = useState([]);
  const [isAddingMode, setIsAddingMode] = useState(false);
  const [newMember, setNewMember] = useState("");

  useEffect(() => {
    if (!open) return;
    setSelectedMembers(initialValues?.familyMembers ?? []);
    setNotes(initialValues?.notes ?? "");
    setCustomMembers(initialValues?.customMembers ?? []);
    setIsAddingMode(false);
    setNewMember("");
  }, [open, initialValues]);

  const toggleMember = (member) => {
    setSelectedMembers((prev) =>
      prev.includes(member) ? prev.filter((m) => m !== member) : [...prev, member]
    );
  };

  const handleAddCustomMember = () => {
    const trimmed = newMember.trim();
    if (trimmed && !FAMILY_MEMBERS_OPTIONS.includes(trimmed) && !customMembers.includes(trimmed)) {
      setCustomMembers([...customMembers, trimmed]);
      if (!selectedMembers.includes(trimmed)) {
        setSelectedMembers([...selectedMembers, trimmed]);
      }
    }
    setNewMember("");
    setIsAddingMode(false);
  };

  const handleSave = () => {
    if (selectedMembers.length === 0) {
      message.warning("Please select at least one family member or close if not applicable.");
      return;
    }
    onSave?.({
      familyMembers: selectedMembers,
      customMembers,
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
      width={520}
      centered
      destroyOnHidden
      maskClosable={false}
      className="mh-t2dm-modal"
      styles={{
        content: {
          borderRadius: 12,
          border: "1px solid #bfdbfe",
          overflow: "hidden",
        },
        body: { padding: "20px 22px 24px" },
      }}
    >
      <div className="mh-t2dm-modal__header">
        <Button
          type="default"
          shape="circle"
          className="mh-t2dm-modal__header-icon-btn"
          icon={<DeleteOutlined />}
          onClick={handleDeleteClick}
          aria-label="Remove Hypertension"
        />
        <h2 className="mh-t2dm-modal__title">Hypertension</h2>
        <Button
          type="primary"
          shape="circle"
          className="mh-t2dm-modal__close-btn"
          icon={<CloseOutlined />}
          onClick={onClose}
          aria-label="Close"
        />
      </div>

      <div className="mh-t2dm-modal__section">
        <div className="mh-t2dm-modal__label">
          Which Family member have it ?
        </div>
        <div className="mh-t2dm-modal__duration-grid">
          {[...FAMILY_MEMBERS_OPTIONS, ...customMembers].map((opt) => (
            <button
              key={opt}
              type="button"
              className={`mh-t2dm-modal__duration-chip ${
                selectedMembers.includes(opt) ? "selected" : ""
              }`}
              onClick={() => toggleMember(opt)}
            >
              {opt}
            </button>
          ))}
          {isAddingMode ? (
            <Input
              autoFocus
              size="small"
              className="mh-t2dm-modal__duration-chip"
              style={{ padding: "0 8px", textAlign: "center", border: "1px solid #1677ff", outline: "none", boxShadow: "none" }}
              value={newMember}
              maxLength={60}
              onChange={(e) => setNewMember(e.target.value)}
              onBlur={handleAddCustomMember}
              onKeyDown={(e) => { if (e.key === 'Enter') handleAddCustomMember(); }}
              placeholder="e.g. Cousin"
            />
          ) : (
            <button
              type="button"
              className="mh-t2dm-modal__duration-chip"
              onClick={() => setIsAddingMode(true)}
            >
              + Add More
            </button>
          )}
        </div>
      </div>

      <div className="mh-t2dm-modal__section">
        <div className="mh-t2dm-modal__label mh-t2dm-modal__label--optional">
          Notes (Optional)
        </div>
        <TextArea
          className="mh-t2dm-modal__textarea"
          value={notesTrim}
          onChange={(e) => setNotes(e.target.value.slice(0, NOTES_MAX))}
          placeholder="Add any additional notes about this symptoms...."
          rows={4}
          maxLength={NOTES_MAX}
          showCount={false}
        />
        <div className="mh-t2dm-modal__count">
          {notesTrim.length} / {NOTES_MAX}
        </div>
      </div>

      <Button
        type="primary"
        block
        className="mh-t2dm-modal__save-btn"
        onClick={handleSave}
      >
        Save
      </Button>
    </Modal>
  );
};

export default MedicalHistoryHypertensionModal;
