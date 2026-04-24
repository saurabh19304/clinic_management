import React, { useState, useRef, useEffect, useLayoutEffect, useCallback } from "react";
import PropTypes from "prop-types";
import { Button } from "antd";
import { CaretDownOutlined } from "@ant-design/icons";
import "./EMRGroupDropdown.css";

const EMRGroupDropdown = ({
  options = [],
  selectedGroups = [],
  onGroupChange,
  placeholder = "Select Group",
  className = "",
  id,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [menuPosition, setMenuPosition] = useState({ top: 0, left: 0, width: 0 });
  const dropdownRef = useRef(null);
  const triggerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useLayoutEffect(() => {
    if (isOpen && triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      setMenuPosition({
        top: rect.bottom + 6,
        left: rect.left,
        width: rect.width
      });
    }
  }, [isOpen, triggerRef]);

  useEffect(() => {
    if (!isOpen) return;
    const handleScroll = () => {
      if (triggerRef.current) {
        const rect = triggerRef.current.getBoundingClientRect();
        setMenuPosition({
          top: rect.bottom + 6,
          left: rect.left,
          width: rect.width
        });
      }
    };
    window.addEventListener("scroll", handleScroll, true);
    window.addEventListener("resize", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll, true);
      window.removeEventListener("resize", handleScroll);
    };
  }, [isOpen, triggerRef]);

  const toggleDropdown = useCallback(() => {
    setIsOpen((prev) => !prev);
  }, []);

  const handleSelect = useCallback((group) => {
    const isSelected = selectedGroups.includes(group);
    let newSelection;

    if (isSelected) {
      newSelection = selectedGroups.filter((g) => g !== group);
    } else {
      newSelection = [...selectedGroups, group];
    }

    onGroupChange(newSelection);
  }, [selectedGroups, onGroupChange]);

  return (
    <div
      ref={dropdownRef}
      className={`emr-group-dropdown ${className} ${isOpen ? "is-open" : ""}`}
      id={id}
    >
      <div className="emr-group-dropdown-main">
        <Button
          type="default"
          ref={triggerRef}
          className={`emr-group-dropdown-trigger ${isOpen ? "is-active" : ""} ${selectedGroups.length > 0 ? "has-selection" : ""}`}
          onClick={toggleDropdown}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
        >
          {selectedGroups.length === 0 ? (
            <span>{placeholder}</span>
          ) : (
            <span className="emr-group-dropdown-selected-text">
              {selectedGroups[0]}
            </span>
          )}
          <CaretDownOutlined className={`emr-group-dropdown-arrow ${isOpen ? "is-open" : ""}`} />
        </Button>
      </div>

      {isOpen && (
        <div 
          className="emr-group-dropdown-menu" 
          role="listbox"
          style={{
            top: `${menuPosition.top}px`,
            left: `${menuPosition.left}px`,
            width: `${menuPosition.width}px`
          }}
        >
          {options.length === 0 ? (
            <div className="emr-group-dropdown-empty">
              <div className="emr-group-dropdown-empty-icon">
                <svg viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="#9CA3AF" strokeWidth="1.5">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                </svg>
              </div>
              <p className="emr-group-dropdown-empty-text">No groups available</p>
            </div>
          ) : (
            options.map((option) => {
            const isSelected = selectedGroups.includes(option.value);
            return (
              <button
                key={option.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                className={`emr-group-dropdown-item ${isSelected ? "is-selected" : ""}`}
                onClick={() => handleSelect(option.value)}
              >
                <span className="emr-group-dropdown-check">
                  {isSelected && "✓"}
                </span>
                <span>{option.label}</span>
              </button>
            );
          })
          )}
        </div>
      )}
    </div>
  );
};

EMRGroupDropdown.propTypes = {
  options: PropTypes.arrayOf(
    PropTypes.shape({
      value: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
    })
  ),
  selectedGroups: PropTypes.arrayOf(PropTypes.string),
  onGroupChange: PropTypes.func.isRequired,
  placeholder: PropTypes.string,
  className: PropTypes.string,
  id: PropTypes.string,
};

export default EMRGroupDropdown;
