import React, { useEffect, useState } from "react";
import { Modal, Button, Segmented, Input, Select } from "antd";
import { CloseOutlined, DeleteOutlined } from "@ant-design/icons";
import TextArea from "antd/es/input/TextArea";

const { Option } = Select;
const NOTES_MAX = 60;

/**
 * Detail popup for Drinking Water from Medical History quick-add row.
 */
const MedicalHistoryDrinkingWaterModal = ({
  open,
  onClose,
  initialValues,
  onSave,
  onDelete,
}) => {
  const [since, setSince] = useState("");
  const [sinceUnit, setSinceUnit] = useState("Years");
  const [frequencyOption, setFrequencyOption] = useState("Days");
  const [frequencyValue, setFrequencyValue] = useState("");
  const [status, setStatus] = useState("Yes");
  const [quantity, setQuantity] = useState("");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (!open) return;
    setSince(initialValues?.since ?? "");
    setSinceUnit(initialValues?.sinceUnit ?? "Years");
    setFrequencyOption(initialValues?.frequencyOption ?? "Days");
    setFrequencyValue(initialValues?.frequencyValue ?? "");
    setStatus(initialValues?.status ?? "Yes");
    setQuantity(initialValues?.quantity ?? "");
    setNotes(initialValues?.notes ?? "");
  }, [open, initialValues]);

  const handleSave = () => {
    onSave?.({
      since,
      sinceUnit,
      frequencyOption,
      frequencyValue,
      status,
      quantity,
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
          aria-label="Remove Drinking Water"
        />
        <h2 className="mh-t2dm-modal__title">Drinking Water</h2>
        <Button
          type="primary"
          shape="circle"
          className="mh-t2dm-modal__close-btn"
          icon={<CloseOutlined />}
          onClick={onClose}
          aria-label="Close"
        />
      </div>

      <div className="mh-t2dm-modal__section" style={{ marginBottom: "16px" }}>
        <div className="mh-t2dm-modal__label">Since</div>
        <Input
          placeholder="Years"
          value={since}
          maxLength={60}
          onChange={(e) => setSince(e.target.value)}
        />
      </div>

      <div className="mh-t2dm-modal__section" style={{ marginBottom: "24px" }}>
        <div className="mh-t2dm-modal__label">Frequency</div>
        <Select
          style={{ width: "100%" }}
          value={frequencyOption}
          onChange={setFrequencyOption}
        >
          <Option value="Days">Days</Option>
          <Option value="Weeks">Weeks</Option>
          <Option value="Months">Months</Option>
        </Select>
      </div>

      <div className="mh-t2dm-modal__section" style={{ marginBottom: "24px" }}>
        <Segmented
          className="mh-t2dm-modal__segmented"
          block
          options={[
            { label: "Yes", value: "Yes" },
            { label: "No", value: "No" },
            { label: "Quit", value: "Quit" },
            { label: "Occasional", value: "Occasional" },
          ]}
          value={status}
          onChange={setStatus}
        />
      </div>

      <div className="mh-t2dm-modal__section" style={{ marginBottom: "24px" }}>
        <div className="mh-t2dm-modal__label">Quantity</div>
        <Input
          placeholder="Value"
          value={quantity}
          maxLength={50}
          onChange={(e) => setQuantity(e.target.value)}
        />
      </div>

      <div className="mh-t2dm-modal__section">
        <div className="mh-t2dm-modal__label mh-t2dm-modal__label--optional">
          Notes (Optional)
        </div>
        <TextArea
          className="mh-t2dm-modal__textarea"
          value={notesTrim}
          onChange={(e) => setNotes(e.target.value.slice(0, NOTES_MAX))}
          placeholder="Add any additional details about consumption patterns..."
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

export default MedicalHistoryDrinkingWaterModal;
