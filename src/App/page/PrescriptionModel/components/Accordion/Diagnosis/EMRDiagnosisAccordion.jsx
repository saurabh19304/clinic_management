import React, { forwardRef, useMemo } from "react";
import PropTypes from "prop-types";
import { Button, Input, Tag } from "antd";
import {
  ClearOutlined,
  HistoryOutlined,
  PlusOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import EMRAccordion from "../EMRAccordion/EMRAccordion";
import EMRAccordionHeader from "../EMRAccordion/EMRAccordionHeader";
import EMRGroupDropdown from "../GroupDropdown/EMRGroupDropdown";
import "./EMRDiagnosisAccordion.css";

// Default/common diagnosis to show initially (limited set for better UX)
const DEFAULT_DIAGNOSIS = [
  "Type 2 Diabetes",
  "Hypertension",
  "Anxiety Disorder",
  "Bacterial Pneumonia",
  "Viral Infection",
  "Migraine",
  "Asthma",
  "GERD",
  "Hypothyroidism",
  "Osteoarthritis",
  "Sinusitis",
  "Bronchitis",
  "Depression",
  "Insomnia",
  "Allergic Rhinitis",
];

const EMRDiagnosisAccordion = forwardRef(({
  isOpen,
  onToggle,
  onClose,
  selectedDiagnosis,
  onDiagnosisToggle,
  onClearAll,
  searchValue,
  onSearchChange,
  onSearchSubmit,
  searchOptions,
  onSearchSelect,
  onPastDiagnosis,
  onCreateGroup,
  selectedGroup,
  onGroupChange,
  groupOptions,
  diagnosisOptions,
}, ref) => {
  // Show limited default diagnosis (excluding already selected)
  const displayedDiagnosis = useMemo(() => {
    const allOptions = diagnosisOptions || [];
    const selectedIds = new Set((selectedDiagnosis || []).map(d => d?.id).filter(Boolean));
    const selectedNames = new Set((selectedDiagnosis || []).map(d => {
      const name = d?.symptomes || d?.name || d?.label || '';
      return typeof name === 'string' ? name.toLowerCase() : '';
    }));

    // Helper to safely get option name and ID
    const getOptionData = (opt) => {
      if (typeof opt === 'string') return { name: opt, id: null };
      if (opt && typeof opt === 'object') {
        const name = opt.symptomes || opt.name || opt.label || '';
        return { name: typeof name === 'string' ? name : '', id: opt.id || null };
      }
      return { name: '', id: null };
    };

    // Show defaults that exist in options and are NOT already selected
    const defaults = DEFAULT_DIAGNOSIS.filter(diagnosis => {
      const lowerDiag = diagnosis.toLowerCase();
      return allOptions.some(opt => getOptionData(opt).name.toLowerCase() === lowerDiag) &&
        !selectedNames.has(lowerDiag);
    });

    // If no defaults match, show all options (excluding selected) as fallback
    if (defaults.length === 0) {
      return allOptions
        .filter(opt => {
          const { name, id } = getOptionData(opt);
          const lowerName = name.toLowerCase();
          return !selectedNames.has(lowerName) && !selectedIds.has(id);
        })
        .slice(0, 15);
    }
    return defaults;
  }, [diagnosisOptions, selectedDiagnosis]);

  const headerActions = (
    <>
      <Button className="diagnosis-action-btn" onClick={onPastDiagnosis}>
        <HistoryOutlined />
        <span>Past History</span>
      </Button>
      <Button className="diagnosis-action-btn" onClick={onCreateGroup}>
        <PlusOutlined />
        <span>Create Group</span>
      </Button>
      <EMRGroupDropdown
        options={groupOptions}
        selectedGroups={selectedGroup ? [selectedGroup] : []}
        onChange={(groups) => onGroupChange(groups[0] || null)}
        placeholder="Select Group"
        className="diagnosis-group-dropdown diagnosis-group-dropdown--header"
      />
    </>
  );

  const collapsedActions = selectedDiagnosis?.length > 0 ? (
    <Button
      className="diagnosis-clear-all-btn"
      icon={<ClearOutlined />}
      onClick={(e) => {
        e.stopPropagation();
        onClearAll?.();
      }}
    >
      Clear all
    </Button>
  ) : null;

  const collapsedSummary = selectedDiagnosis?.length > 0 ? (
    <div className="diagnosis-collapsed-content">
      <div className="diagnosis-collapsed-chips">
        {selectedDiagnosis?.map((each, index) => {
          const label = each?.symptomes || each?.value || each?.name || each?.label || '';
          const id = each?.id ?? label;
          return (
            <Tag
              key={`${id}-${index}`}
              className="diagnosis-collapsed-chip"
              closable
              onClose={(e) => {
                e.preventDefault();
                onDiagnosisToggle?.(each);
              }}
            >
              {label || 'Unknown'}
            </Tag>
          );
        })}
      </div>
    </div>
  ) : null;

  return (
    <EMRAccordion
      ref={ref}
      sectionId="diagnosis"
      variant="diagnosis"
      isOpen={isOpen}
      onToggle={onToggle}
      header={
        <EMRAccordionHeader
          title="Diagnosis"
          icon={<span className="diagnosis-accent-bar" />}
          isOpen={isOpen}
          onClose={onClose}
          actions={headerActions}
          collapsedSummary={collapsedSummary}
          collapsedActions={collapsedActions}
          showCloseButton={true}
          closeButtonClass="medical-history-close-btn"
          customTitleClass="diagnosis-title"
        />
      }
      collapsedContent={collapsedSummary}
    >
      <div className="diagnosis-open-panel">
        {/* Selected Diagnosis Section */}
        {selectedDiagnosis?.length > 0 && (
          <div className="diagnosis-selected-section">
            <div className="diagnosis-section-label">Selected</div>
            <div className="diagnosis-chips-container">
              <div className="diagnosis-chips-row">
                {selectedDiagnosis?.map((each, index) => {
                  const label = each?.symptomes || each?.value || each?.name || each?.label || 'Unknown';
                  return (
                    <button
                      key={`selected-${index}`}
                      className="diagnosis-chip is-selected"
                      onClick={() => onDiagnosisToggle?.(each)}
                      type="button"
                      title="Click to deselect"
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Default/Common Diagnosis */}
        {displayedDiagnosis?.length > 0 && (
          <div className="diagnosis-chips-container">
            <div className="diagnosis-chips-row">
              {displayedDiagnosis?.map((each, index) => {
                const label = typeof each === 'string' ? each : (each?.symptomes || each?.name || each?.label || '');
                return (
                  <button
                    key={index}
                    className="diagnosis-chip"
                    onClick={() => onDiagnosisToggle?.(each)}
                    type="button"
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Search at bottom - full width */}
        <div className="diagnosis-search-row" style={{ position: 'relative' }}>
          <Input
            className="diagnosis-search-input"
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
            onPressEnter={onSearchSubmit}
            placeholder="Search Diagnosis or enter new one"
            prefix={<SearchOutlined style={{ color: '#9ca3af' }} />}
          />
          {/* Search suggestions dropdown */}
          {searchOptions?.length > 0 && searchValue && (
            <div className="diagnosis-search-suggestions">
              {searchOptions.map((option, index) => (
                <div
                  key={index}
                  className="diagnosis-suggestion-item"
                  onClick={() => onSearchSelect?.(option.value, option)}
                >
                  <span className="diagnosis-suggestion-text">{option.label || option.value}</span>
                  {option.isSelected && (
                    <span className="diagnosis-suggestion-badge">Added</span>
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

EMRDiagnosisAccordion.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onToggle: PropTypes.func.isRequired,
  onClose: PropTypes.func,
  selectedDiagnosis: PropTypes.array,
  onDiagnosisToggle: PropTypes.func,
  onClearAll: PropTypes.func,
  searchValue: PropTypes.string,
  onSearchChange: PropTypes.func,
  onSearchSubmit: PropTypes.func,
  searchOptions: PropTypes.array,
  onSearchSelect: PropTypes.func,
  onPastDiagnosis: PropTypes.func,
  onCreateGroup: PropTypes.func,
  selectedGroup: PropTypes.string,
  onGroupChange: PropTypes.func,
  groupOptions: PropTypes.array,
  diagnosisOptions: PropTypes.array,
};

EMRDiagnosisAccordion.defaultProps = {
  searchValue: "",
  selectedGroup: null,
  groupOptions: [],
  selectedDiagnosis: [],
  diagnosisOptions: [],
};

EMRDiagnosisAccordion.displayName = "EMRDiagnosisAccordion";

export default EMRDiagnosisAccordion;
