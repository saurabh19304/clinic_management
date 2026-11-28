import React, { useEffect, useState } from "react";
import { Modal, Button, Segmented, Input } from "antd";
import { CloseOutlined, DeleteOutlined, PlusOutlined } from "@ant-design/icons";

const NOTES_MAX = 60;

const MedicalHistoryDiabetesMellitusModal = ({
  open,
  onClose,
  initialValues,
  onSave,
  onDelete,
}) => {
  const [location, setLocation] = useState("");
  const [state, setState] = useState("To rule out");
  const [notes, setNotes] = useState("");
  const [moreOptions, setMoreOptions] = useState([]);

  useEffect(() => {
    if (!open) return;
    setLocation(initialValues?.location ?? "");
    setState(initialValues?.state ?? "To rule out");
    setNotes(initialValues?.notes ?? "");
    setMoreOptions(initialValues?.moreOptions ?? []);
  }, [open, initialValues]);

  const handleSave = () => {
    onSave?.({ location, state, notes: notes.slice(0, NOTES_MAX), moreOptions });
    onClose?.();
  };

  const handleDeleteClick = () => {
    onDelete?.();
    onClose?.();
  };

  const handleAddMoreOption = () => {
    setMoreOptions((prev) => [...prev, ""]);
  };

  const handleMoreOptionChange = (idx, value) => {
    setMoreOptions((prev) => {
      const updated = [...prev];
      updated[idx] = value;
      return updated;
    });
  };

  return (
    <Modal
      open={open}
      onCancel={onClose}
      footer={null}
      closable={false}
      width={460}
      centered
      destroyOnHidden
      maskClosable={false}
      className="mh-t2dm-modal"
      styles={{
        content: {
          borderRadius: 16,
          border: "1px solid #bfdbfe",
          overflow: "hidden",
        },
        body: { padding: "20px 22px 24px" },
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
          aria-label="Remove Diabetes Mellitus"
        />
        <h2 className="mh-t2dm-modal__title">Diabetes Mellitus</h2>
        <Button
          type="primary"
          shape="circle"
          className="mh-t2dm-modal__close-btn"
          icon={<CloseOutlined />}
          onClick={onClose}
          aria-label="Close"
        />
      </div>

      {/* Location */}
      <div className="mh-t2dm-modal__section">
        <div className="mh-t2dm-modal__label">Location</div>
        <Input
          placeholder="Add location"
          value={location}
          maxLength={60}
          onChange={(e) => setLocation(e.target.value)}
        />
      </div>

      {/* State */}
      <div className="mh-t2dm-modal__section">
        <div className="mh-t2dm-modal__label">State</div>
        <Segmented
          className="mh-t2dm-modal__segmented"
          block
          options={[
            { label: "To rule out", value: "To rule out" },
            { label: "Suspected", value: "Suspected" },
            { label: "Followup", value: "Followup" },
          ]}
          value={state}
          onChange={setState}
        />
      </div>

      {/* Notes */}
      <div className="mh-t2dm-modal__section">
        <div className="mh-t2dm-modal__label mh-t2dm-modal__label--optional">
          Notes (Optional)
        </div>
        <Input
          placeholder="Add any additional notes about this symptom"
          value={notes}
          maxLength={NOTES_MAX}
          onChange={(e) => setNotes(e.target.value.slice(0, NOTES_MAX))}
        />
      </div>

      {/* More option */}
      <div className="mh-t2dm-modal__section">
        <div className="mh-t2dm-modal__label">More option</div>
        {moreOptions.map((opt, idx) => (
          <Input
            key={idx}
            style={{ marginBottom: 8 }}
            placeholder="Add option"
            value={opt}
            maxLength={60}
            onChange={(e) => handleMoreOptionChange(idx, e.target.value)}
          />
        ))}
        <Button
          className="mh-dm-modal__add-btn"
          icon={<PlusOutlined />}
          onClick={handleAddMoreOption}
        >
          Add
        </Button>
      </div>

      {/* Save */}
      <Button
        type="primary"
        block
        className="mh-t2dm-modal__save-btn"
        onClick={handleSave}
        style={{ marginTop: 8 }}
      >
        Save
      </Button>
    </Modal>
  );
};

export default MedicalHistoryDiabetesMellitusModal;
