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
import "./EMRFindingsAccordion.css";

// Default/common findings to show initially (limited set for better UX)
const DEFAULT_FINDINGS = [
  "Abdominal aortic aneurysm",
  "Background Headache",
  "Cardiomyopathy",
  "Cold intolerance",
  "Dengue Fever",
  "Joint pain",
  "Prolonged fever",
  "Stomach pain",
];

const EMRFindingsAccordion = forwardRef(({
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
  selectedFindings,
  onFindingToggle,
  findingOptions,
  onPastFindings,
  onCreateGroup,
  onClearAll,
}, ref) => {
  // Show limited default findings (excluding already selected)
  const displayedFindings = useMemo(() => {
    const allOptions = findingOptions || [];
    const selectedSet = new Set((selectedFindings || []).map(f => typeof f === 'string' ? f.toLowerCase() : ''));

    // Helper to safely get string value from option (string or object)
    const getOptionValue = (opt) => {
      if (typeof opt === 'string') return opt;
      if (opt && typeof opt === 'object') {
        return opt.symptomes || opt.label || opt.name || opt.value || '';
      }
      return '';
    };

    // Show defaults that exist in options and are NOT already selected
    const defaults = DEFAULT_FINDINGS.filter(finding => {
      const lowerFinding = finding.toLowerCase();
      return allOptions.some(opt => getOptionValue(opt).toLowerCase() === lowerFinding) &&
        !selectedSet.has(lowerFinding);
    });

    // If no defaults match, show all options (excluding selected) as fallback
    if (defaults.length === 0) {
      return allOptions
        .filter(opt => !selectedSet.has(getOptionValue(opt).toLowerCase()))
        .slice(0, 8);
    }
    return defaults;
  }, [findingOptions, selectedFindings]);

  const headerActions = (
    <>
      <Button className="findings-action-btn" onClick={onPastFindings}>
        <HistoryOutlined />
        <span>Past Findings</span>
      </Button>
      <Button className="findings-action-btn" onClick={onCreateGroup}>
        <PlusOutlined />
        <span>Create Group</span>
      </Button>
      <EMRGroupDropdown
        options={groupOptions}
        selectedGroups={selectedGroup ? [selectedGroup] : []}
        onChange={(groups) => onGroupChange(groups[0] || null)}
        placeholder="Select Group"
        className="findings-group-dropdown findings-group-dropdown--header"
      />
    </>
  );

  const collapsedActions = selectedFindings?.length > 0 ? (
    <Button
      className="findings-clear-all-btn"
      icon={<ClearOutlined />}
      onClick={(e) => {
        e.stopPropagation();
        onClearAll?.();
      }}
    >
      Clear all
    </Button>
  ) : null;

  const collapsedSummary = selectedFindings?.length > 0 ? (
    <div className="findings-collapsed-content">
      <div className="findings-collapsed-chips">
        {selectedFindings?.map((finding, index) => (
          <span
            key={index}
            className="findings-collapsed-chip"
            onClick={(e) => {
              e.stopPropagation();
              onFindingToggle(finding);
            }}
            title="Click to remove"
          >
            {finding}
          </span>
        ))}
      </div>
    </div>
  ) : null;

  return (
    <EMRAccordion
      ref={ref}
      sectionId="findings"
      variant="findings"
      isOpen={isOpen}
      onToggle={onToggle}
      header={
        <EMRAccordionHeader
          title="Findings"
          icon={<span className="findings-accent-bar" />}
          isOpen={isOpen}
          onClose={onClose}
          actions={headerActions}
          collapsedSummary={collapsedSummary}
          collapsedActions={collapsedActions}
          showCloseButton={true}
          closeButtonClass="medical-history-close-btn"
          customTitleClass="findings-title"
        />
      }
      collapsedContent={collapsedSummary}
    >
      <div className="findings-open-panel">
        {/* Selected Findings Section */}
        {selectedFindings?.length > 0 && (
          <div className="findings-selected-section">
            <div className="findings-section-label">Selected</div>
            <div className="findings-chips-container">
              <div className="findings-chips-row">
                {selectedFindings?.map((finding, index) => (
                  <button
                    key={`selected-${index}`}
                    className="findings-chip is-selected"
                    onClick={() => onFindingToggle(finding)}
                    type="button"
                    title="Click to deselect"
                  >
                    {finding}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Default/Common Findings */}
        {displayedFindings?.length > 0 && (
          <div className="findings-chips-container">
            <div className="findings-chips-row">
              {displayedFindings?.map((finding, index) => (
                <button
                  key={index}
                  className="findings-chip"
                  onClick={() => onFindingToggle(finding)}
                  type="button"
                >
                  {finding}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Search Row */}
        <div className="findings-search-row" style={{ position: 'relative' }}>
          <Input
            className="findings-search-input"
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
            onPressEnter={onSearchSubmit}
            placeholder="Search Findings or enter new one"
            prefix={<SearchOutlined style={{ color: '#9ca3af' }} />}
          />
          {/* Search suggestions dropdown */}
          {searchOptions?.length > 0 && searchValue && (
            <div className="findings-search-suggestions">
              {searchOptions.map((option, index) => (
                <div
                  key={index}
                  className="findings-suggestion-item"
                  onClick={() => onSearchSelect?.(option.value, option)}
                >
                  <span className="findings-suggestion-text">{option.value}</span>
                  {option.isSelected && (
                    <span className="findings-suggestion-badge">Added</span>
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

EMRFindingsAccordion.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onToggle: PropTypes.func.isRequired,
  onClose: PropTypes.func,
  searchValue: PropTypes.string,
  onSearchChange: PropTypes.func,
  onSearchSubmit: PropTypes.func,
  onSearchSelect: PropTypes.func,
  searchOptions: PropTypes.array,
  selectedGroup: PropTypes.string,
  onGroupChange: PropTypes.func,
  groupOptions: PropTypes.array,
  selectedFindings: PropTypes.array,
  onFindingToggle: PropTypes.func,
  findingOptions: PropTypes.array,
  onPastFindings: PropTypes.func,
  onCreateGroup: PropTypes.func,
  onClearAll: PropTypes.func,
};

EMRFindingsAccordion.defaultProps = {
  searchValue: "",
  selectedGroup: null,
  groupOptions: [],
  selectedFindings: [],
  findingOptions: [],
  searchOptions: [],
};

export default EMRFindingsAccordion;
