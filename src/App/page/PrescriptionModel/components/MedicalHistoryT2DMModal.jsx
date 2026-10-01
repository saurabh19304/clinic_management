import React, { useEffect, useState } from "react";
import { Modal, Button, Segmented, message } from "antd";
import { CloseOutlined, DeleteOutlined } from "@ant-design/icons";
import TextArea from "antd/es/input/TextArea";

export const T2DM_DURATION_OPTIONS = [
  "0-3 Months",
  "3-6 Months",
  "6-12 Months",
  "1-2 Years",
  "3-4 Years",
  "5-6 Years",
  "7-8 Years",
  "9-10 Years",
  "15 Years",
  "20 Years",
  "25 Years",
  "30 Years",
  "30+ Years",
];

const NOTES_MAX = 60;

/**
 * Detail popup for T2DM (Type 2 Diabetes Mellitus) from Medical History quick-add row.
 */
const MedicalHistoryT2DMModal = ({
  open,
  onClose,
  initialValues,
  onSave,
  onDelete,
}) => {
  const [durationSince, setDurationSince] = useState(null);
  const [secondaryYesNo, setSecondaryYesNo] = useState(null);
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (!open) return;
    setDurationSince(initialValues?.durationSince ?? null);
    setSecondaryYesNo(initialValues?.secondaryYesNo ?? null);
    setNotes(initialValues?.notes ?? "");
  }, [open, initialValues]);

  const handleSave = () => {
    if (!durationSince || secondaryYesNo === null || secondaryYesNo === undefined) {
      message.warning("Please complete all required fields.");
      return;
    }
    onSave?.({
      durationSince,
      secondaryYesNo,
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
          aria-label="Remove T2DM"
        />
        <h2 className="mh-t2dm-modal__title">T2DM</h2>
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
          Duration Since <span className="mh-t2dm-modal__required">*</span>
        </div>
        <div className="mh-t2dm-modal__duration-grid">
          {T2DM_DURATION_OPTIONS.map((opt) => (
            <button
              key={opt}
              type="button"
              className={`mh-t2dm-modal__duration-chip ${durationSince === opt ? "selected" : ""
                }`}
              onClick={() => setDurationSince(opt)}
            >
              {opt}
            </button>
          ))}
        </div>
      </div>

      <div className="mh-t2dm-modal__section">
        <div className="mh-t2dm-modal__label">
          Duration Since <span className="mh-t2dm-modal__required">*</span>
        </div>
        <Segmented
          className="mh-t2dm-modal__segmented"
          options={[
            { label: "Yes", value: "yes" },
            { label: "No", value: "no" },
          ]}
          value={secondaryYesNo ?? undefined}
          onChange={setSecondaryYesNo}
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

export default MedicalHistoryT2DMModal;
