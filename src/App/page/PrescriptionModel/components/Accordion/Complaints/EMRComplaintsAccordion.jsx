import React, { forwardRef, useMemo } from "react";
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
  onClearAll,
}, ref) => {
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
        .slice(0, 15);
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
      <Button className="complaints-action-btn" onClick={onCreateGroup}>
        <PlusOutlined />
        <span>Create Group</span>
      </Button>
      <EMRGroupDropdown
        options={groupOptions}
        selectedGroups={selectedGroup ? [selectedGroup] : []}
        onChange={(groups) => onGroupChange(groups[0] || null)}
        placeholder="Select Group"
        className="complaints-group-dropdown complaints-group-dropdown--header"
      />
    </>
  );

  const collapsedActions = selectedComplaints?.length > 0 ? (
    <Button
      className="complaints-clear-all-btn"
      icon={<ClearOutlined />}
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
        {selectedComplaints?.map((complaint, index) => (
          <span
            key={index}
            className="complaints-collapsed-chip"
            onClick={(e) => {
              e.stopPropagation();
              onComplaintToggle(complaint);
            }}
            title="Click to remove"
          >
            {complaint}
          </span>
        ))}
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

        <div className="complaints-search-row" style={{ position: 'relative' }}>
          <Input
            className="complaints-search-input"
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
            onPressEnter={onSearchSubmit}
            placeholder="Search Complaints or enter new one"
            prefix={<SearchOutlined style={{ color: '#9ca3af' }} />}
          />
          {/* Search suggestions dropdown */}
          {searchOptions?.length > 0 && searchValue && (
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
  onClearAll: PropTypes.func,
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
