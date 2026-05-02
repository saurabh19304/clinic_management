import React, { forwardRef, useMemo, useState, useEffect, useRef } from "react";
import PropTypes from "prop-types";
import { Button, Input } from "antd";
import {
  ClearOutlined,
  HistoryOutlined,
  PlusOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import EMRAccordion from "../EMRAccordion/EMRAccordion";
import EMRAccordionHeader from "../EMRAccordion/EMRAccordionHeader";
import EMRGroupDropdown from "../GroupDropdown/EMRGroupDropdown";
import "./EMRComplaintsAccordion.css";

// Default/common complaints to show initially (limited set for better UX)
const DEFAULT_COMPLAINTS = [
  "Chest Pain",
  "Dizziness",
  "Edema",
  "Orthopnea",
  "Palpitations",
  "Fever",
  "Fatigue",
  "Headache",
  "Cough",
  "Shortness of Breath",
  "Nausea",
  "Vomiting",
  "Abdominal Pain",
  "Back Pain",
  "Joint Pain",
];

const EMRComplaintsAccordion = forwardRef(({
  isOpen,
  onToggle,
  onClose,
  searchValue,
  onSearchChange,
  onSearchSubmit,
  onSearchSelect,
  searchOptions,
  selectedGroup,
  onGroupChange,
  groupOptions,
  selectedComplaints,
  onComplaintToggle,
  complaintOptions,
  onPastComplaints,
  onCreateGroup,
  createGroupButtonRef,
  onClearAll,
  onEditItem,
}, ref) => {
  const searchRowRef = useRef(null);
  const [showSuggestions, setShowSuggestions] = useState(true);

  // Hover/edit states for collapsed chips
  const [hoveredChip, setHoveredChip] = useState(null);
  const [editingChip, setEditingChip] = useState(null);
  const [editValue, setEditValue] = useState('');

  // Click outside to close search suggestions
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRowRef.current && !searchRowRef.current.contains(event.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);
  // Show limited default complaints (excluding already selected)
  const displayedComplaints = useMemo(() => {
    const allOptions = complaintOptions || [];
    const selectedSet = new Set((selectedComplaints || []).map(c => typeof c === 'string' ? c.toLowerCase() : ''));

    // Helper to safely get string value from option (string or object)
    const getOptionValue = (opt) => {
      if (typeof opt === 'string') return opt;
      if (opt && typeof opt === 'object') {
        return opt.symptomes || opt.label || opt.name || opt.value || '';
      }
      return '';
    };

    // Show defaults that exist in options and are NOT already selected
    const defaults = DEFAULT_COMPLAINTS.filter(complaint => {
      const lowerComplaint = complaint.toLowerCase();
      const matchFound = allOptions.some(opt => getOptionValue(opt).toLowerCase() === lowerComplaint);
      return matchFound && !selectedSet.has(lowerComplaint);
    });

    // If no defaults match, show all options (excluding selected) as fallback
    if (defaults.length === 0) {
      const fallbackOptions = allOptions
        .filter(opt => !selectedSet.has(getOptionValue(opt).toLowerCase()))
        .slice(0, 10);
      return fallbackOptions;
    }
    return defaults;
  }, [complaintOptions, selectedComplaints]);

  const headerActions = (
    <>
      <Button className="complaints-action-btn" onClick={onPastComplaints}>
        <HistoryOutlined />
        <span>Past History</span>
      </Button>
      <Button 
        ref={createGroupButtonRef}
        className="complaints-action-btn" 
        onClick={(e) => { e.stopPropagation(); onCreateGroup?.(e.currentTarget); }}
      >
        <PlusOutlined />
        <span>Create Group</span>
      </Button>
      <EMRGroupDropdown
        options={groupOptions}
        selectedGroups={selectedGroup ? [selectedGroup] : []}
        onGroupChange={(groups) => onGroupChange(groups[0] || null)}
        placeholder="Select Group"
        className="complaints-group-dropdown complaints-group-dropdown--header"
      />
    </>
  );

  const collapsedActions = selectedComplaints?.length > 0 ? (
    <Button
      className="complaints-clear-all-btn"
      icon={<i className="fas fa-eraser" />}
      onClick={(e) => {
        e.stopPropagation();
        onClearAll?.();
      }}
    >
      Clear all
    </Button>
  ) : null;

  const collapsedSummary = selectedComplaints?.length > 0 ? (
    <div className="complaints-collapsed-content">
      <div className="complaints-collapsed-chips">
        {selectedComplaints?.map((complaint, index) => {
          const isEditing = editingChip === index;
          return (
            <span
              key={index}
              className="complaints-collapsed-chip"
              onMouseEnter={() => setHoveredChip(index)}
              onMouseLeave={() => setHoveredChip(null)}
              onClick={(e) => e.stopPropagation()}
            >
              {isEditing ? (
                <input
                  className="chip-edit-input"
                  value={editValue}
                  onChange={(e) => setEditValue(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.stopPropagation();
                      if (editValue.trim() !== '') {
                        onEditItem?.(index, editValue);
                      }
                      setEditingChip(null);
                    }
                    if (e.key === 'Escape') {
                      e.stopPropagation();
                      setEditingChip(null);
                    }
                  }}
                  onBlur={() => {
                    if (editValue.trim() !== '') {
                      onEditItem?.(index, editValue);
                    }
                    setEditingChip(null);
                  }}
                  autoFocus
                  onClick={(e) => e.stopPropagation()}
                />
              ) : (
                <>
                  {complaint}
                  {hoveredChip === index && (
                    <>
                      <i
                        className="fas fa-pencil-alt chip-edit-icon"
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditValue(complaint);
                          setEditingChip(index);
                        }}
                        title="Edit"
                      />
                      <i
                        className="fas fa-times chip-delete-icon"
                        onClick={(e) => {
                          e.stopPropagation();
                          onComplaintToggle(complaint);
                        }}
                        title="Delete"
                      />
                    </>
                  )}
                </>
              )}
            </span>
          );
        })}
      </div>
    </div>
  ) : null;

  return (
    <EMRAccordion
      ref={ref}
      sectionId="complaints"
      variant="complaints"
      isOpen={isOpen}
      onToggle={onToggle}
      header={
        <EMRAccordionHeader
          title="Complaints"
          icon={<span className="complaints-accent-bar" />}
          isOpen={isOpen}
          onClose={onClose}
          actions={headerActions}
          collapsedSummary={collapsedSummary}
          collapsedActions={collapsedActions}
          showCloseButton={true}
          closeButtonClass="medical-history-close-btn"
          customTitleClass="complaints-title"
          isEmpty={!selectedComplaints?.length}
        />
      }
      collapsedContent={collapsedSummary}
    >
      <div className="complaints-open-panel">
        {/* Selected Complaints Section */}
        {selectedComplaints?.length > 0 && (
          <div className="complaints-selected-section">
            <div className="complaints-section-label">Selected</div>
            <div className="complaints-chips-container">
              <div className="complaints-chips-row">
                {selectedComplaints?.map((complaint, index) => (
                  <button
                    key={`selected-${index}`}
                    className="complaints-chip is-selected"
                    onClick={() => onComplaintToggle(complaint)}
                    type="button"
                    title="Click to deselect"
                  >
                    {complaint}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Default/Common Complaints */}
        {displayedComplaints?.length > 0 && (
          <div className="complaints-chips-container">
            <div className="complaints-chips-row">
              {displayedComplaints?.map((complaint, index) => (
                <button
                  key={index}
                  className="complaints-chip"
                  onClick={() => onComplaintToggle(complaint)}
                  type="button"
                >
                  {complaint}
                </button>
              ))}
            </div>
          </div>
        )}

        <div ref={searchRowRef} className="complaints-search-row" style={{ position: 'relative' }}>
          <Input
            className="complaints-search-input"
            value={searchValue}
            onChange={(e) => {
              onSearchChange(e.target.value);
              setShowSuggestions(true);
            }}
            onFocus={() => setShowSuggestions(true)}
            onKeyDown={(e) => { if (e.key === 'Enter') onSearchSubmit?.(e); }}
            placeholder="Search Complaints or enter new one"
            prefix={<SearchOutlined style={{ color: '#9ca3af' }} />}
          />
          {/* Search suggestions dropdown */}
          {showSuggestions && searchOptions?.length > 0 && searchValue && (
            <div className="complaints-search-suggestions">
              {searchOptions.map((option, index) => (
                <div
                  key={index}
                  className="complaints-suggestion-item"
                  onClick={() => onSearchSelect?.(option.value, option)}
                >
                  <span className="complaints-suggestion-text">{option.value}</span>
                  {option.isSelected && (
                    <span className="complaints-suggestion-badge">Added</span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </EMRAccordion>
  );
});

EMRComplaintsAccordion.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onToggle: PropTypes.func.isRequired,
  onClose: PropTypes.func,
  searchValue: PropTypes.string,
  selectedComplaints: PropTypes.array,
  onComplaintToggle: PropTypes.func,
  complaintOptions: PropTypes.array,
  onSearchChange: PropTypes.func,
  onSearchSubmit: PropTypes.func,
  onSearchSelect: PropTypes.func,
  searchOptions: PropTypes.array,
  selectedGroup: PropTypes.string,
  onGroupChange: PropTypes.func,
  groupOptions: PropTypes.array,
  onPastComplaints: PropTypes.func,
  onCreateGroup: PropTypes.func,
  createGroupButtonRef: PropTypes.oneOfType([PropTypes.func, PropTypes.object]),
  onClearAll: PropTypes.func,
  onEditItem: PropTypes.func,
};

EMRComplaintsAccordion.defaultProps = {
  searchValue: "",
  selectedGroup: null,
  groupOptions: [],
  selectedComplaints: [],
  complaintOptions: [], // Dynamic - loaded from backend
  searchOptions: [],
};

export default EMRComplaintsAccordion;
