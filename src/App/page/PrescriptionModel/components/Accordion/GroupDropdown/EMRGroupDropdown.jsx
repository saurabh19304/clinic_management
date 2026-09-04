import React, { useState, useRef, useEffect, useLayoutEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import PropTypes from "prop-types";
import { Button } from "antd";
import { CaretDownOutlined, DeleteOutlined, CloseOutlined } from "@ant-design/icons";
import "./EMRGroupDropdown.css";

const EMRGroupDropdown = ({
  options=[],
  selectedGroups = [],
  onGroupChange,
  onDeleteGroup,
  placeholder = "Select Group",
  className = "",
  id,
  onOpen,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [menuPosition, setMenuPosition] = useState({ top: 0, left: 0, width: 0 });
  const [activeDeleteId, setActiveDeleteId] = useState(null); // which item shows inline delete btn
  const dropdownRef = useRef(null);
  const triggerRef = useRef(null);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      const outsideDropdown = dropdownRef.current && !dropdownRef.current.contains(event.target);
      const outsideMenu = !menuRef.current || !menuRef.current.contains(event.target);
      if (outsideDropdown && outsideMenu) {
        setIsOpen(false);
        setActiveDeleteId(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useLayoutEffect(() => {
    if (isOpen && triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      const actualMenuWidth = Math.max(rect.width, 190);
      let left = rect.left;
      if (left + actualMenuWidth > window.innerWidth - 10) {
        left = rect.right - actualMenuWidth;
      }
      setMenuPosition({ top: rect.bottom + 6, left, width: actualMenuWidth });
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleScroll = (e) => {
      if (menuRef.current?.contains(e.target)) return;
      setIsOpen(false);
      setActiveDeleteId(null);
    };
    const handleResize = () => { setIsOpen(false); setActiveDeleteId(null); };
    window.addEventListener("scroll", handleScroll, true);
    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("scroll", handleScroll, true);
      window.removeEventListener("resize", handleResize);
    };
  }, [isOpen]);

  const toggleDropdown = useCallback((e) => {
    e.stopPropagation();
    setIsOpen((prev) => {
      if (!prev && onOpen) onOpen();
      if (prev) setActiveDeleteId(null);
      return !prev;
    });
  }, [onOpen]);

  const handleSelect = useCallback((value) => {
    const isSelected = selectedGroups.some((g) => {
      const v = typeof g === "string" ? g : (g?.value || g?.name || g?.label || "");
      return v === value;
    });
    onGroupChange(isSelected ? [] : [value]);
    setActiveDeleteId(null);
    setIsOpen(false);
  }, [selectedGroups, onGroupChange]);

  const handleMoreClick = useCallback((e, value) => {
    e.stopPropagation();
    setActiveDeleteId(prev => prev === value ? null : value);
  }, []);

  const handleDelete = useCallback((e, value) => {
    e.stopPropagation();
    setActiveDeleteId(null);
    setIsOpen(false);
    onDeleteGroup?.(value);
  }, [onDeleteGroup]);

  return (
    <div
      ref={dropdownRef}
      className={`emr-group-dropdown ${className} ${isOpen ? "is-open" : ""}`}
      id={id}
    >
      <Button
        type="default"
        ref={triggerRef}
        className={`emr-group-dropdown-trigger ${isOpen ? "is-active" : ""} ${selectedGroups.length > 0 ? "has-selection" : ""}`}
        onClick={toggleDropdown}
        aria-haspopup="listbox"
        title={selectedGroups.length > 0 ? `Selected Group: ${typeof selectedGroups[0] === 'string' ? selectedGroups[0] : (selectedGroups[0]?.name || selectedGroups[0]?.label || selectedGroups[0]?.value || '')}` : placeholder}
      >
        {selectedGroups.length === 0 ? (
          <span className="emr-group-dropdown-placeholder-text">{placeholder}</span>
        ) : (
          <span className="emr-group-dropdown-selected-text">
            {typeof selectedGroups[0] === 'string' ? selectedGroups[0] : (selectedGroups[0]?.name || selectedGroups[0]?.label || selectedGroups[0]?.value || '')}
          </span>
        )}
        {selectedGroups.length > 0 && (
          <CloseOutlined
            className="emr-group-dropdown-clear-icon"
            onClick={(e) => {
              e.stopPropagation();
              onGroupChange?.([]);
            }}
            title="Clear group selection"
          />
        )}
        <CaretDownOutlined className={`emr-group-dropdown-arrow ${isOpen ? "is-open" : ""}`} />
      </Button>

      {isOpen && createPortal(
        <div
          ref={menuRef}
          className="emr-group-dropdown-menu"
          role="listbox"
          style={{ top: menuPosition.top, left: menuPosition.left, width: menuPosition.width }}
        >
          {options.length === 0 ? (
            <div className="emr-group-dropdown-empty">
              <svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="#9CA3AF" strokeWidth="1.5">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
              <p className="emr-group-dropdown-empty-text">No groups available</p>
            </div>
          ) : (
            options.map((option) => {
              const isSelected = selectedGroups.some((g) => {
                const v = typeof g === "string" ? g : (g?.value || g?.name || g?.label || "");
                return v === option.value;
              });
              const showDelete = activeDeleteId === option.value;

              return (
                <div
                  key={option.value}
                  className={`emr-group-row ${isSelected ? "is-selected" : ""}`}
                >
                  <button
                    type="button"
                    className="emr-group-row-btn"
                    onClick={() => handleSelect(option.value)}
                  >
                    <span className="emr-group-check">{isSelected ? "✓" : ""}</span>
                    <span className="emr-group-label">{option.label}</span>
                  </button>

                  {onDeleteGroup && (
                    <div className={`emr-group-actions ${showDelete ? "is-active" : ""}`} onClick={(e) => e.stopPropagation()}>
                      {showDelete ? (
                        <div className="emr-group-delete-confirm-wrap">
                          <button
                            type="button"
                            className="emr-group-delete-confirm-btn"
                            onClick={(e) => handleDelete(e, option.value)}
                            title="Confirm delete"
                          >
                            <DeleteOutlined style={{ fontSize: 11 }} />
                            <span>Delete</span>
                          </button>
                          <button
                            type="button"
                            className="emr-group-delete-cancel-btn"
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveDeleteId(null);
                            }}
                            title="Cancel"
                          >
                            <CloseOutlined style={{ fontSize: 10 }} />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          className="emr-group-delete-icon-btn"
                          onClick={(e) => handleMoreClick(e, option.value)}
                          title="Delete group"
                          aria-label={`Delete ${option.label}`}
                        >
                          <DeleteOutlined style={{ fontSize: 13 }} />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>,
        document.body
      )}
    </div>
  );
};

EMRGroupDropdown.propTypes = {
  options: PropTypes.arrayOf(PropTypes.shape({
    value: PropTypes.string.isRequired,
    label: PropTypes.string.isRequired,
  })),
  selectedGroups: PropTypes.arrayOf(PropTypes.string),
  onGroupChange: PropTypes.func.isRequired,
  onDeleteGroup: PropTypes.func,
  placeholder: PropTypes.string,
  className: PropTypes.string,
  id: PropTypes.string,
};

export default EMRGroupDropdown;
