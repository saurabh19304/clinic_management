import React, { useState } from "react";
import PropTypes from "prop-types";
import { Button, Input } from "antd";
import { CloseOutlined } from "@ant-design/icons";
import "./EMRCreateGroupModal.css";

const EMRCreateGroupModal = ({
  open,
  onClose,
  onSave,
  title = "Create group card",
  placeholder = "Create group name",
  saveButtonText = "Save",
}) => {
  const [groupName, setGroupName] = useState("");

  const handleClose = () => {
    setGroupName("");
    onClose();
  };

  const handleSave = () => {
    if (groupName.trim()) {
      onSave(groupName.trim());
      setGroupName("");
      onClose();
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && groupName.trim()) {
      handleSave();
    }
  };

  if (!open) return null;

  return (
    <div className="emr-create-group-overlay" onClick={handleClose}>
      <div
        className="emr-create-group-card"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="emr-create-group-header">
          <span className="emr-create-group-title">{title}</span>
          <Button
            className="emr-create-group-close-btn"
            shape="circle"
            icon={<CloseOutlined />}
            onClick={handleClose}
            aria-label="Close"
          />
        </div>

        <div className="emr-create-group-content">
          <Input
            className="emr-create-group-input"
            value={groupName}
            onChange={(e) => setGroupName(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder={placeholder}
            autoFocus
          />
          <Button
            className="emr-create-group-save-btn"
            onClick={handleSave}
            disabled={!groupName.trim()}
          >
            {saveButtonText}
          </Button>
        </div>
      </div>
    </div>
  );
};

EMRCreateGroupModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onSave: PropTypes.func.isRequired,
  title: PropTypes.string,
  placeholder: PropTypes.string,
  saveButtonText: PropTypes.string,
};

export default EMRCreateGroupModal;
