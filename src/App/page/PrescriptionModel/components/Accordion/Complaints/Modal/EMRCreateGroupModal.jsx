import React, { useState, useRef, useLayoutEffect, useEffect, useCallback } from "react";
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
  const inputRef = useRef(null);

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
  const updatePosition = useCallback(() => {
    if (!anchorEl) return;
    const rect = anchorEl.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      setPosition({
        top: rect.bottom + 6,
        left: rect.left,
        width: Math.max(rect.width, 280),
      });
    }
  }, [anchorEl]);

  useLayoutEffect(() => {
    if (open && anchorEl) {
      updatePosition();
    }
  }, [open, anchorEl, updatePosition]);

  useEffect(() => {
    if (open && anchorEl) {
      const timer = setTimeout(updatePosition, 50);
      return () => clearTimeout(timer);
    }
  }, [open, anchorEl, updatePosition]);

  // Reset local state ONLY when the modal transitions to open
  useEffect(() => {
    if (open) {
      setGroupName("");
      setError("");
    }
  }, [open]);

  // Auto-focus typing cursor when opened
  useEffect(() => {
    if (open) {
      const focusInput = () => {
        if (inputRef.current) {
          if (typeof inputRef.current.focus === "function") {
            inputRef.current.focus({ cursor: "end" });
          } else if (inputRef.current.input && typeof inputRef.current.input.focus === "function") {
            inputRef.current.input.focus();
          }
        }
      };

      focusInput();
      const t1 = setTimeout(focusInput, 60);
      const t2 = setTimeout(focusInput, 160);
      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
      };
    }
  }, [open]);

  // Keep position synced on scroll and resize instead of aggressively closing
  useEffect(() => {
    if (!open) return;
    const handleReposition = (event) => {
      if (dropdownRef.current && dropdownRef.current.contains(event?.target)) return;
      updatePosition();
    };
    window.addEventListener("scroll", handleReposition, true);
    window.addEventListener("resize", handleReposition);
    return () => {
      window.removeEventListener("scroll", handleReposition, true);
      window.removeEventListener("resize", handleReposition);
    };
  }, [open, updatePosition]);

  // Close on click outside
  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target) &&
        anchorEl &&
        !anchorEl.contains(event.target)
      ) {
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
            ref={inputRef}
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