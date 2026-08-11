import React, { useState, useRef, useLayoutEffect, useEffect } from "react";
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
  anchorEl = null, // Reference element to position dropdown under
  existingGroupNames = [], // List of group names already present, for duplicate check
}) => {
  const [groupName, setGroupName] = useState("");
  const [position, setPosition] = useState({ top: 0, left: 0, width: 280 });
  const [error, setError] = useState("");
  const dropdownRef = useRef(null);

  const handleClose = () => {
    setGroupName("");
    setError("");
    onClose();
  };

  const isDuplicateName = (name) => {
    const normalized = name.trim().toLowerCase();
    return existingGroupNames.some(
      (existing) => existing?.trim().toLowerCase() === normalized
    );
  };

  const handleSave = () => {
    const trimmed = groupName.trim();
    if (!trimmed) return;

    if (isDuplicateName(trimmed)) {
      setError("A group with this name already exists");
      return;
    }

    onSave(trimmed);
    setGroupName("");
    setError("");
    onClose();
  };

  const handleChange = (e) => {
    setGroupName(e.target.value);
    if (error) setError("");
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && groupName.trim()) {
      handleSave();
    }
  };

  // Calculate position based on anchor element
  useLayoutEffect(() => {
    if (open && anchorEl) {
      const rect = anchorEl.getBoundingClientRect();
      // Only update if we have valid rect values (not 0,0 which means element not ready)
      if (rect.width > 0 && rect.height > 0) {
        setPosition({
          top: rect.bottom + 6,
          left: rect.left,
          width: Math.max(rect.width, 280),
        });
      }
    }
  }, [open, anchorEl]);

  // Also calculate position when modal opens (handles initial open timing issues)
  useEffect(() => {
    if (open && anchorEl) {
      // Small delay to ensure DOM is ready and button is rendered
      const timer = setTimeout(() => {
        const rect = anchorEl.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          setPosition({
            top: rect.bottom + 6,
            left: rect.left,
            width: Math.max(rect.width, 280),
          });
        }
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [open, anchorEl]);

  // Reset local state whenever the modal is opened fresh
  useEffect(() => {
    if (open) {
      setGroupName("");
      setError("");
    }
  }, [open]);

  // Close on scroll - memoize handler to avoid re-registering listeners
  useEffect(() => {
    if (!open) return;
    const handleScroll = () => onClose();
    window.addEventListener("scroll", handleScroll, true);
    window.addEventListener("resize", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll, true);
      window.removeEventListener("resize", handleScroll);
    };
    // Note: onClose should be stable (useCallback) from parent to prevent re-registration
  }, [open]);

  // Close on click outside
  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target) &&
          anchorEl && !anchorEl.contains(event.target)) {
        onClose();
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open, onClose, anchorEl]);

  if (!open) return null;

  // Don't render until we have a valid position (both top and left must be set)
  const isPositionReady = position.top > 0 && position.left > 0;

  return (
    <div
      className="emr-create-group-dropdown"
      ref={dropdownRef}
      style={{
        position: 'fixed',
        top: `${position.top}px`,
        left: `${position.left}px`,
        width: `${position.width}px`,
        zIndex: 9999,
        visibility: isPositionReady ? 'visible' : 'hidden',
      }}
    >
      <div className="emr-create-group-card">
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
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            autoFocus
            status={error ? "error" : undefined}
          />
          {error && (
            <div
              className="emr-create-group-error"
              style={{ color: "#ff4d4f", fontSize: 12, marginTop: 4 }}
            >
              {error}
            </div>
          )}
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
  anchorEl: PropTypes.object,
  existingGroupNames: PropTypes.arrayOf(PropTypes.string),
};

export default EMRCreateGroupModal;