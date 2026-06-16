import React, { forwardRef, useMemo, useState, useEffect, useRef } from "react";
import PropTypes from "prop-types";
import { Button, Input } from "antd";
import {
  HistoryOutlined,
  PlusOutlined,
  SearchOutlined,
  LoadingOutlined,
} from "@ant-design/icons";
import EMRAccordion from "../EMRAccordion/EMRAccordion";
import EMRAccordionHeader from "../EMRAccordion/EMRAccordionHeader";
import EMRGroupDropdown from "../GroupDropdown/EMRGroupDropdown";
import EMRSuggestionChips from "../EMRSuggestionChips";
import HighlightedText from "../../HighlightedText";
import "./EMRFindingsAccordion.css";

// Default findings are now loaded from backend via getFindingDefaults()
// Removed hardcoded DEFAULT_FINDINGS as per backend requirements

const EMRFindingsAccordion = forwardRef(({
  isOpen,
  onToggle,
  onClose,
  mlSuggestions,
  examinationGuidance,
  searchValue,
  onSearchChange,
  onSearchSubmit,
  onSearchSelect,
  searchOptions,
  searchLoading = false,
  selectedGroup,
  onSearchFocus,
  onGroupChange,
  groupOptions,
  selectedFindings,
  onFindingToggle,
  findingOptions,
  onPastFindings,
  onCreateGroup,
  createGroupButtonRef,
  onClearAll,
  onEditItem,
  emrSuggestions,
}, ref) => {
  const searchRowRef = useRef(null);
  const [showSuggestions, setShowSuggestions] = useState(false);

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

    // Show available options that are NOT already selected
    const availableOptions = allOptions
      .filter(opt => !selectedSet.has(getOptionValue(opt).toLowerCase()))
      .slice(0, 15); // Limit to 15 for better UX

    return availableOptions;
  }, [findingOptions, selectedFindings]);

  const headerActions = (
    <>
      <Button className="findings-action-btn" onClick={onPastFindings}>
        <HistoryOutlined />
        <span>Past Findings</span>
      </Button>
      <Button
        ref={createGroupButtonRef}
        className="findings-action-btn"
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
        className="findings-group-dropdown findings-group-dropdown--header"
      />
    </>
  );

  const collapsedActions = selectedFindings?.length > 0 ? (
    <Button
      className="findings-clear-all-btn"
      icon={<i className="fas fa-eraser" />}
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
        {selectedFindings?.map((finding, index) => {
          const isEditing = editingChip === index;
          return (
            <span
              key={index}
              className="findings-collapsed-chip"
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
                  {finding}
                  {hoveredChip === index && (
                    <>
                      <i
                        className="fas fa-pencil-alt chip-edit-icon"
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditValue(finding);
                          setEditingChip(index);
                        }}
                        title="Edit"
                      />
                      <i
                        className="fas fa-times chip-delete-icon"
                        onClick={(e) => {
                          e.stopPropagation();
                          onFindingToggle(finding);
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

  const findingSuggestions = Array.isArray(mlSuggestions) ? mlSuggestions : [];
  const guidanceSystems = Array.isArray(examinationGuidance?.examination_plan)
    ? examinationGuidance.examination_plan
    : [];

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
          isEmpty={!selectedFindings?.length}
        />
      }
      collapsedContent={collapsedSummary}
    >
      <div className="findings-open-panel">
        {findingSuggestions.length > 0 && (
          <div className="findings-chips-container" style={{ marginBottom: 16 }}>
            <div className="findings-section-label">AI Suggestions</div>
            <div className="findings-chips-row">
              {findingSuggestions.slice(0, 8).map((suggestion, index) => {
                const confPercent = suggestion.confidence !== undefined && suggestion.confidence !== null && !isNaN(suggestion.confidence) 
                  ? `${Math.round(suggestion.confidence > 1 ? suggestion.confidence : suggestion.confidence * 100)}%` 
                  : null;
                return (
                <button
                  key={suggestion.id || `${suggestion.label}-${index}`}
                  className="findings-chip"
                  onClick={() => onFindingToggle(suggestion.label)}
                  type="button"
                  title={suggestion.reason || ''}
                >
                  <span>{suggestion.label}</span>
                  {confPercent && (
                    <span className="emr-suggestion-confidence" style={{ marginLeft: '6px' }}>
                      {confPercent}
                    </span>
                  )}
                </button>
              )})}
            </div>
          </div>
        )}

        {guidanceSystems.length > 0 && (
          <div className="findings-selected-section" style={{ marginBottom: 16 }}>
            <div className="findings-section-label">Examination Guidance</div>
            <div className="findings-chips-container">
              {guidanceSystems.slice(0, 3).map((system, index) => (
                <div key={`${system.system}-${index}`} style={{ marginBottom: 12 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: '#1f2937', marginBottom: 6 }}>
                    {system.system}
                    {system.priority ? <span style={{ marginLeft: 8, color: '#2563eb' }}>({system.priority})</span> : null}
                  </div>
                  <div className="findings-chips-row">
                    {(system.examinations || []).slice(0, 4).map((exam, examIndex) => (
                      <span key={`${exam.name}-${examIndex}`} className="findings-collapsed-chip" title={exam.technique || exam.expected_findings || ''}>
                        {exam.name}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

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

        {/* EMR API Suggestions */}
        {emrSuggestions?.length > 0 && (
          <EMRSuggestionChips
            suggestions={emrSuggestions}
            onSelect={(suggestion) => onFindingToggle(suggestion.label)}
            selectedItems={selectedFindings}
            sectionLabel="Suggestions"
          />
        )}

        {/* Search Row */}
        <div ref={searchRowRef} className="findings-search-row" style={{ position: 'relative' }}>
          <Input
            className="findings-search-input"
            value={searchValue}
            onChange={(e) => {
              onSearchChange(e.target.value);
              setShowSuggestions(true);
            }}
            onFocus={() => {
              setShowSuggestions(true);
              onSearchFocus?.();
            }}
            onKeyDown={(e) => { if (e.key === 'Enter') { onSearchSubmit?.(e.target.value); setShowSuggestions(false); } }}
            placeholder="Search Findings or enter new one"
            prefix={<SearchOutlined style={{ color: '#9ca3af' }} />}
          />
          {/* Search suggestions dropdown */}
          {showSuggestions && searchOptions?.length > 0 && (
            <div className="findings-search-suggestions">
              {searchOptions.map((option, index) => {
                const confPercent = option.confidence !== undefined && option.confidence !== null && !isNaN(option.confidence)
                  ? `${Math.round(option.confidence > 1 ? option.confidence : option.confidence * 100)}%`
                  : null;
                return (
                <div
                  key={index}
                  className="findings-suggestion-item"
                  onClick={() => { onSearchSelect?.(option.value, option); setShowSuggestions(false); }}
                >
                  <span className="findings-suggestion-text">
                    <HighlightedText text={option.value} highlight={searchValue} />
                  </span>
                  {confPercent && (
                    <span className="emr-suggestion-confidence" style={{ marginLeft: 'auto', marginRight: '10px' }}>
                      {confPercent}
                    </span>
                  )}
                  {option.isSelected && (
                    <span className="findings-suggestion-badge" style={confPercent ? {} : { marginLeft: 'auto' }}>Added</span>
                  )}
                </div>
              )})}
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
  mlSuggestions: PropTypes.array,
  examinationGuidance: PropTypes.object,
  searchValue: PropTypes.string,
  onSearchChange: PropTypes.func,
  onSearchSubmit: PropTypes.func,
  onSearchSelect: PropTypes.func,
  searchOptions: PropTypes.array,
  searchLoading: PropTypes.bool,
  selectedGroup: PropTypes.string,
  onGroupChange: PropTypes.func,
  groupOptions: PropTypes.array,
  selectedFindings: PropTypes.array,
  onFindingToggle: PropTypes.func,
  findingOptions: PropTypes.array,
  onPastFindings: PropTypes.func,
  onCreateGroup: PropTypes.func,
  createGroupButtonRef: PropTypes.oneOfType([PropTypes.func, PropTypes.object]),
  onClearAll: PropTypes.func,
  onEditItem: PropTypes.func,
  emrSuggestions: PropTypes.array,
  onSearchFocus: PropTypes.func,
};

EMRFindingsAccordion.defaultProps = {
  searchValue: "",
  selectedGroup: null,
  groupOptions: [],
  selectedFindings: [],
  mlSuggestions: [],
  findingOptions: [],
  searchOptions: [],
  examinationGuidance: null,
  emrSuggestions: [],
};

export default EMRFindingsAccordion;
