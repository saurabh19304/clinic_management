import React, { forwardRef, useMemo, useState, useEffect, useRef } from "react";
import PropTypes from "prop-types";
import { Button, Input, Tag } from "antd";
import {
  HistoryOutlined,
  PlusOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import EMRAccordion from "../EMRAccordion/EMRAccordion";
import EMRAccordionHeader from "../EMRAccordion/EMRAccordionHeader";
import EMRGroupDropdown from "../GroupDropdown/EMRGroupDropdown";
import EMRSuggestionChips from "../EMRSuggestionChips";
import HighlightedText from "../../HighlightedText";
import "./EMRDiagnosisAccordion.css";

// Default diagnoses are now loaded from backend via getDiagnosisDefaults()
// Removed hardcoded DEFAULT_DIAGNOSIS as per backend requirements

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
  onSearchFocus,
  createGroupButtonRef,
  selectedGroup,
  onGroupChange,
  groupOptions,
  diagnosisOptions,
  mlSuggestions,
  onEditItem,
  emrSuggestions,
  synonymsLoading = false,
  isSynonymMode = false,
}, ref) => {
  const searchRowRef = useRef(null);
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Hover/edit states for collapsed chips
  const [hoveredChip, setHoveredChip] = useState(null);
  const [editingChip, setEditingChip] = useState(null);
  const [editValue, setEditValue] = useState('');

  // Auto-open dropdown when synonym mode activates or loading starts (chip was just selected)
  useEffect(() => {
    if (isSynonymMode || synonymsLoading) {
      setShowSuggestions(true);
    }
  }, [isSynonymMode, synonymsLoading]);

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

    // Show available options that are NOT already selected
    const availableOptions = allOptions
      .filter(opt => {
        const { name, id } = getOptionData(opt);
        const lowerName = name.toLowerCase();
        return !selectedNames.has(lowerName) && !selectedIds.has(id);
      })
      .slice(0, 15); // Limit to 15 for better UX

    return availableOptions;
  }, [diagnosisOptions, selectedDiagnosis]);

  const headerActions = (
    <>
      <Button className="diagnosis-action-btn" onClick={onPastDiagnosis}>
        <HistoryOutlined />
        <span>Past History</span>
      </Button>
      <Button 
        ref={createGroupButtonRef}
        className="diagnosis-action-btn" 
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
        className="diagnosis-group-dropdown diagnosis-group-dropdown--header"
      />
    </>
  );

  const collapsedActions = selectedDiagnosis?.length > 0 ? (
    <Button
      className="diagnosis-clear-all-btn"
      icon={<i className="fas fa-eraser" />}
      onClick={(e) => {
        e.stopPropagation();
        onClearAll?.();
      }}
    >
      Clear all
    </Button>
  ) : null;

  const mlSuggestionChips = Array.isArray(mlSuggestions) && mlSuggestions.length > 0 ? (
    <div className="diagnosis-ml-suggestions-container">
      <div className="diagnosis-section-label">AI Suggestions</div>
      <div className="diagnosis-chips-row">
        {mlSuggestions.slice(0, 6).map((suggestion) => {
          const label = suggestion?.label || suggestion?.name || suggestion?.symptomes || '';
          if (!label) return null;

          const normalizedSuggestion = typeof suggestion === 'string'
            ? { symptomes: suggestion, name: suggestion, label: suggestion }
            : {
                ...suggestion,
                symptomes: suggestion?.symptomes || suggestion?.name || suggestion?.label || label,
                name: suggestion?.name || suggestion?.label || label,
                label,
              };

          return (
            <button
              key={suggestion?.id || label}
              className="diagnosis-chip diagnosis-chip--ml"
              type="button"
              title={suggestion?.reason || label}
              onClick={() => onDiagnosisToggle?.(normalizedSuggestion)}
            >
              <span>{label}</span>
              {suggestion?.confidence != null && !isNaN(suggestion.confidence) && (
                <span className="emr-suggestion-confidence" style={{ marginLeft: '6px' }}>
                  {Math.round(suggestion.confidence > 1 ? suggestion.confidence : suggestion.confidence * 100)}%
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  ) : null;

  const collapsedSummary = selectedDiagnosis?.length > 0 ? (
    <div className="diagnosis-collapsed-content">
      <div className="diagnosis-collapsed-chips">
        {selectedDiagnosis?.map((each, index) => {
          const label = each?.symptomes || each?.value || each?.name || each?.label || '';
          const isEditing = editingChip === index;
          return (
            <span
              key={`${label}-${index}`}
              className="diagnosis-collapsed-chip"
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
                  {label || 'Unknown'}
                  {hoveredChip === index && (
                    <>
                      <i
                        className="fas fa-pencil-alt chip-edit-icon"
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditValue(label);
                          setEditingChip(index);
                        }}
                        title="Edit"
                      />
                      <i
                        className="fas fa-times chip-delete-icon"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDiagnosisToggle?.(each);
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
          isEmpty={!selectedDiagnosis?.length}
        />
      }
      collapsedContent={collapsedSummary}
    >
      <div className="diagnosis-open-panel">
        {mlSuggestionChips}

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

        {/* Default/Common Diagnosis - Removed as per user request */}
        {/* {displayedDiagnosis?.length > 0 && (
          <div className="diagnosis-chips-container" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {Object.entries(
              displayedDiagnosis.reduce((acc, each) => {
                const category = each?.category || 'System Defaults';
                if (!acc[category]) acc[category] = [];
                acc[category].push(each);
                return acc;
              }, {})
            ).map(([category, items]) => (
              <div key={category}>
                <div className="diagnosis-section-label" style={{ marginBottom: '8px', fontSize: '12px', fontWeight: '600', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  {category}
                </div>
                <div className="diagnosis-chips-row">
                  {items.map((each, index) => {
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
            ))}
          </div>
        )} */}

        {/* EMR API Suggestions */}
        {emrSuggestions?.length > 0 && (
          <EMRSuggestionChips
            suggestions={emrSuggestions}
            onSelect={(suggestion) => onDiagnosisToggle?.({ symptomes: suggestion.label, name: suggestion.label, label: suggestion.label, id: suggestion.id })}
            selectedItems={selectedDiagnosis}
            sectionLabel="Suggestions"
          />
        )}

        {/* Search at bottom - full width */}
        <div ref={searchRowRef} className="diagnosis-search-row" style={{ position: 'relative' }}>
          <Input
            className="diagnosis-search-input"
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
            placeholder="Search Diagnosis or enter new one"
            prefix={<SearchOutlined style={{ color: '#9ca3af' }} />}
          />
          {/* Synonyms loading indicator */}
          {showSuggestions && synonymsLoading && (
            <div className="diagnosis-search-suggestions">
              <div className="diagnosis-suggestion-item" style={{ color: '#9ca3af', cursor: 'default' }}>
                <span className="diagnosis-suggestion-text">Loading synonyms…</span>
              </div>
            </div>
          )}
          {/* Search suggestions dropdown */}
          {showSuggestions && !synonymsLoading && searchOptions?.filter(opt => !opt.isSelected).length > 0 && (
            <div className="diagnosis-search-suggestions">
              {isSynonymMode && (
                <div className="diagnosis-suggestion-item diagnosis-suggestion-header" style={{ cursor: 'default', color: '#6366f1', fontSize: '11px', fontWeight: 600, letterSpacing: '0.04em', paddingBottom: 4, paddingLeft: 12 }}>
                  Related terms
                </div>
              )}
              {searchOptions.filter(opt => !opt.isSelected).map((option, index) => {
                const confPercent = option.confidence !== undefined && option.confidence !== null && !isNaN(option.confidence)
                  ? `${Math.round(option.confidence > 1 ? option.confidence : option.confidence * 100)}%`
                  : null;
                return (
                <div
                  key={index}
                  className="diagnosis-suggestion-item"
                  onClick={() => { onSearchSelect?.(option.value, option); setShowSuggestions(false); }}
                >
                  <span className="diagnosis-suggestion-text">
                    <HighlightedText text={option.label || option.value} highlight={searchValue} />
                  </span>
                  {confPercent && (
                    <span className="emr-suggestion-confidence" style={{ marginLeft: 'auto', marginRight: '10px' }}>
                      {confPercent}
                    </span>
                  )}
                  {option.isSelected && (
                    <span className="diagnosis-suggestion-badge" style={confPercent ? {} : { marginLeft: 'auto' }}>Added</span>
                  )}
                </div>
              )})}
            </div>
          )}
          {/* Empty state — shown when no results and not loading */}
          {showSuggestions && !synonymsLoading && searchOptions?.length === 0 && (isSynonymMode || searchValue?.length > 0) && (
            <div className="diagnosis-search-suggestions">
              <div className="diagnosis-suggestion-item" style={{ color: '#9ca3af', cursor: 'default', justifyContent: 'center' }}>
                <span className="diagnosis-suggestion-text">
                  {isSynonymMode ? 'No related terms found' : 'No results found'}
                </span>
              </div>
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
  onSearchFocus: PropTypes.func,
  createGroupButtonRef: PropTypes.oneOfType([PropTypes.func, PropTypes.object]),
  selectedGroup: PropTypes.string,
  onGroupChange: PropTypes.func,
  groupOptions: PropTypes.array,
  diagnosisOptions: PropTypes.array,
  mlSuggestions: PropTypes.array,
  onEditItem: PropTypes.func,
  emrSuggestions: PropTypes.array,
  synonymsLoading: PropTypes.bool,
  isSynonymMode: PropTypes.bool,
};

EMRDiagnosisAccordion.defaultProps = {
  searchValue: "",
  selectedGroup: null,
  groupOptions: [],
  selectedDiagnosis: [],
  diagnosisOptions: [],
  mlSuggestions: [],
  emrSuggestions: [],
  synonymsLoading: false,
  isSynonymMode: false,
};

EMRDiagnosisAccordion.displayName = "EMRDiagnosisAccordion";

export default EMRDiagnosisAccordion;
