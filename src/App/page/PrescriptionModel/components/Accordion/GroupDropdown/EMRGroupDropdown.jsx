import React, { useState, useRef, useEffect } from "react";
import PropTypes from "prop-types";
import { Button } from "antd";
import { CaretDownOutlined } from "@ant-design/icons";
import "./EMRGroupDropdown.css";

const EMRGroupDropdown = ({
  options = [],
  selectedGroups = [],
  onChange,
  placeholder = "Select Group",
  className = "",
  id,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [menuPosition, setMenuPosition] = useState({ top: 0, right: 0 });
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

  const toggleDropdown = () => {
    if (!isOpen && triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      setMenuPosition({
        top: rect.bottom + 6,
        right: window.innerWidth - rect.right
      });
    }
    setIsOpen(!isOpen);
  };

  const handleSelect = (group) => {
    const isSelected = selectedGroups.includes(group);
    let newSelection;
    
    if (isSelected) {
      newSelection = selectedGroups.filter((g) => g !== group);
    } else {
      newSelection = [...selectedGroups, group];
    }
    
    onChange(newSelection);
  };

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
            right: `${menuPosition.right}px`
          }}
        >
          {options.map((option) => {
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
          })}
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
  onChange: PropTypes.func.isRequired,
  placeholder: PropTypes.string,
  className: PropTypes.string,
  id: PropTypes.string,
};

export default EMRGroupDropdown;
