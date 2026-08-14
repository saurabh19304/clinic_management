import React, { useState, useRef, useEffect, useLayoutEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import PropTypes from "prop-types";
import { Button } from "antd";
import { CaretDownOutlined } from "@ant-design/icons";
import "./EMRGroupDropdown.css";

const EMRGroupDropdown = ({
  options=[],
  selectedGroups = [],
  onGroupChange,
  placeholder = "Select Group",
  className = "",
  id,
  onOpen,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [menuPosition, setMenuPosition] = useState({ top: 0, left: 0, width: 0 });
  const dropdownRef = useRef(null);
  const triggerRef = useRef(null);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      const clickedOutsideDropdown = dropdownRef.current && !dropdownRef.current.contains(event.target);
      const clickedOutsideMenu = !menuRef.current || !menuRef.current.contains(event.target);
      
      if (clickedOutsideDropdown && clickedOutsideMenu) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useLayoutEffect(() => {
    if (isOpen && triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      // Menu has a min-width of 180px defined in CSS
      const actualMenuWidth = Math.max(rect.width, 180);
      
      let calculatedLeft = rect.left;
      
      // Edge Case: If positioning from the left makes the menu overflow the right edge of the screen
      if (calculatedLeft + actualMenuWidth > window.innerWidth - 10) {
        // Align the right edge of the menu with the right edge of the button
        calculatedLeft = rect.right - actualMenuWidth;
      }

      setMenuPosition({
        top: rect.bottom + 6,
        left: calculatedLeft,
        width: actualMenuWidth
      });
    }
  }, [isOpen, triggerRef]);

  useEffect(() => {
    if (!isOpen) return;
    const handleScroll = (e) => {
      // Don't close if scrolling inside the dropdown menu itself
      if (menuRef.current && menuRef.current.contains(e.target)) return;
      setIsOpen(false);
    };
    window.addEventListener("scroll", handleScroll, true);
    window.addEventListener("resize", () => setIsOpen(false));
    return () => {
      window.removeEventListener("scroll", handleScroll, true);
      window.removeEventListener("resize", () => setIsOpen(false));
    };
  }, [isOpen]);

  const toggleDropdown = useCallback((e) => {
    e.stopPropagation();
    setIsOpen((prev) => {
      const nextState = !prev;
      if (nextState && onOpen) {
        onOpen();
      }
      return nextState;
    });
  }, [onOpen]);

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

      {isOpen && createPortal(
        <div 
          ref={menuRef}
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
                style={{zIndex:2000}}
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
        </div>,
        document.body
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
