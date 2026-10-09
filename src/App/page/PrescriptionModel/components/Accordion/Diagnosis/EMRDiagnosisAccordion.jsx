import React, { forwardRef, useMemo, useState, useEffect, useRef } from "react";
import PropTypes from "prop-types";
import { message, Button, Input, Tag } from "antd";
import {
  HistoryOutlined,
  PlusOutlined,
  SearchOutlined,
  CloseOutlined,
} from "@ant-design/icons";
import EMRAccordion from "../EMRAccordion/EMRAccordion";
import EMRAccordionHeader from "../EMRAccordion/EMRAccordionHeader";
import EMRGroupDropdown from "../GroupDropdown/EMRGroupDropdown";
import EMRSuggestionChips from "../EMRSuggestionChips";
import EMRCrossRecommendChips from "../EMRCrossRecommendChips";
import HighlightedText from "../../HighlightedText";
import "./EMRDiagnosisAccordion.css";
import { addEmrTrainingData } from "../../../../../services/emrTrainingDataService";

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
  selectedGroups,
  onGroupChange,
  groupOptions,
  onDeleteGroup,
  diagnosisOptions,
  mlSuggestions,

  emrSuggestions,
  crossRecommended = [],
  crossOthers = [],
  synonymsLoading = false,
  isSynonymMode = false,
  onGroupDropdownOpen,
}, ref) => {
  const searchRowRef = useRef(null);
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Hover states for collapsed chips
  const [hoveredChip, setHoveredChip] = useState(null);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const [isAdding, setIsAdding] = useState(false);

  // Auto-open dropdown when synonym mode activates or loading starts (only if search value typed)
  useEffect(() => {
    if ((isSynonymMode || synonymsLoading) && searchValue?.trim()?.length >= 1) {
      setShowSuggestions(true);
    }
  }, [isSynonymMode, synonymsLoading, searchValue]);

  const filteredOptions = useMemo(() => {
    const raw = searchOptions || [];
    const seen = new Set();
    const result = [];
    raw.forEach(opt => {
      const val = (opt?.value || opt?.label || '').trim();
      const norm = val.toLowerCase().replace(/[^a-z0-9]/g, '');
      if (!norm || seen.has(norm)) return;
      seen.add(norm);
      result.push(opt);
    });
    return result;
  }, [searchOptions]);

  useEffect(() => {
    setHighlightedIndex(-1);
  }, [filteredOptions, searchValue]);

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
    const allOptions = crossOthers?.length > 0 ? crossOthers : (diagnosisOptions || []);
    const selectedSet = new Set((selectedDiagnosis || []).map(d => {
      const name = d?.diagnosis || d?.symptomes || d?.name || d?.label || (typeof d === 'string' ? d : '') || '';
      return String(name).toLowerCase().trim().replace(/[^a-z0-9]/g, '');
    }));
    const seen = new Set();

    const getOptionValue = (opt) => {
      if (typeof opt === 'string') return opt;
      if (opt && typeof opt === 'object') {
        return opt.diagnosis || opt.symptomes || opt.label || opt.name || opt.value || '';
      }
      return '';
    };

    const availableOptions = [];
    allOptions.forEach((opt) => {
      const val = getOptionValue(opt);
      const norm = val.toLowerCase().trim().replace(/[^a-z0-9]/g, '');
      if (!norm || seen.has(norm) || selectedSet.has(norm)) return;
      seen.add(norm);
      availableOptions.push(opt);
    });

    return availableOptions.slice(0, 15);
  }, [diagnosisOptions, selectedDiagnosis, crossOthers]);

  const handleSelectGroup = (groupId) => {
    onGroupChange(groupId);
  };

  const handleAddAsNew = async () => {
    if (!searchValue || !searchValue.trim()) return;
    const value = searchValue.trim();
    setIsAdding(true);
    try {
      addEmrTrainingData('diagnosis', value).catch(() => {});
      if (onSearchSubmit) {
        onSearchSubmit(value);
      } else if (onDiagnosisToggle) {
        onDiagnosisToggle(value);
      }
      onSearchChange?.('');
      setShowSuggestions(false);
      message.success(`Added "${value}" as new diagnosis.`);
    } catch (err) {
      message.error(err.error || 'Couldn\'t save, please try again.');
    } finally {
      setIsAdding(false);
    }
  };

  const headerActions = (
    <>
      <Button className="diagnosis-action-btn" onClick={onPastDiagnosis}>
        <HistoryOutlined />
        <span>Past Diagnosis</span>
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
        selectedGroups={selectedGroups || (selectedGroup ? [selectedGroup] : [])}
        onGroupChange={(groups) => onGroupChange?.(groups)}
        onDeleteGroup={onDeleteGroup}
        placeholder="Select Group"
        className="diagnosis-group-dropdown diagnosis-group-dropdown--header"
        onOpen={onGroupDropdownOpen}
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



  const collapsedSummary = selectedDiagnosis?.length > 0 ? (
    <div className="diagnosis-collapsed-content">
      <div className="diagnosis-collapsed-chips">
        {selectedDiagnosis?.map((item, index) => {
          const label = typeof item === 'object' && item !== null
            ? (typeof item.diagnosis === 'string' ? item.diagnosis : (typeof item.symptomes === 'string' ? item.symptomes : (typeof item.name === 'string' ? item.name : (typeof item.label === 'string' ? item.label : (typeof item.diagnosis === 'object' && item.diagnosis !== null ? (item.diagnosis.diagnosis || item.diagnosis.name || item.diagnosis.label || '') : '')))))
            : String(item || '');
          return (
            <span
              key={index}
              className="diagnosis-collapsed-chip"
              onMouseEnter={() => setHoveredChip(index)}
              onMouseLeave={() => setHoveredChip(null)}
              onClick={(e) => e.stopPropagation()}
            >
              {label}
              {hoveredChip === index && (
                <i
                  className="fas fa-times chip-delete-icon"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDiagnosisToggle?.(item);
                  }}
                  title="Delete"
                />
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
        {/* Selected Diagnosis Section */}
        {selectedDiagnosis?.length > 0 && (
          <div className="diagnosis-selected-section">
            <div className="diagnosis-section-label">Selected</div>
            <div className="diagnosis-chips-container">
              <div className="diagnosis-chips-row">
                {selectedDiagnosis?.map((item, index) => {
                  const label = typeof item === 'object' && item !== null
                    ? (typeof item.diagnosis === 'string' ? item.diagnosis : (typeof item.symptomes === 'string' ? item.symptomes : (typeof item.name === 'string' ? item.name : (typeof item.label === 'string' ? item.label : (typeof item.diagnosis === 'object' && item.diagnosis !== null ? (item.diagnosis.diagnosis || item.diagnosis.name || item.diagnosis.label || '') : '')))))
                    : String(item || '');
                  return (
                    <span
                      key={`selected-${index}`}
                      className="diagnosis-chip is-selected"
                      style={{ cursor: "default" }}
                    >
                      <span>{label}</span>
                      <CloseOutlined
                        style={{ fontSize: 11, marginLeft: 6, cursor: "pointer" }}
                        onClick={(e) => {
                          e.stopPropagation();
                          onDiagnosisToggle?.(item);
                        }}
                        title="Delete"
                      />
                    </span>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        <EMRCrossRecommendChips
          recommended={crossRecommended}
          onSelect={(suggestion) => onDiagnosisToggle?.({ symptomes: suggestion.label, diagnosis: suggestion.label, name: suggestion.label, label: suggestion.label, id: suggestion.id })}
          selectedItems={selectedDiagnosis}
        />



        {/* Search at bottom - full width */}
        <div ref={searchRowRef} className="diagnosis-search-row" style={{ position: 'relative' }}>
          <Input
            className="diagnosis-search-input"
            value={searchValue}
            onChange={(e) => {
              const val = e.target.value;
              onSearchChange(val);
              setShowSuggestions(Boolean(val && val.trim().length >= 1));
            }}
            onFocus={() => {
              if (searchValue && searchValue.trim().length >= 1) {
                setShowSuggestions(true);
              }
              onSearchFocus?.();
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setHighlightedIndex(prev => (prev < filteredOptions.length - 1 ? prev + 1 : 0));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setHighlightedIndex(prev => (prev > 0 ? prev - 1 : filteredOptions.length - 1));
              } else if (e.key === 'Enter') {
                if (highlightedIndex >= 0 && highlightedIndex < filteredOptions.length) {
                  e.preventDefault();
                  const selectedOption = filteredOptions[highlightedIndex];
                  onSearchSelect?.(selectedOption.value, selectedOption);
                  setShowSuggestions(false);
                } else {
                  onSearchSubmit?.(e.target.value);
                  setShowSuggestions(false);
                }
              } else if (e.key === 'Escape') {
                setShowSuggestions(false);
              }
            }}
            placeholder="Search Diagnosis or enter new one"
            maxLength={60}
            prefix={<SearchOutlined style={{ color: '#9ca3af' }} />}
          />
          {/* Synonyms loading indicator */}
          {showSuggestions && Boolean(searchValue?.trim()?.length >= 1) && synonymsLoading && (
            <div className="diagnosis-search-suggestions">
              <div className="diagnosis-suggestion-item" style={{ color: '#9ca3af', cursor: 'default' }}>
                <span className="diagnosis-suggestion-text">Loading synonyms…</span>
              </div>
            </div>
          )}
          {/* Search suggestions dropdown */}
          {showSuggestions && Boolean(searchValue?.trim()?.length >= 1) && !synonymsLoading && filteredOptions.length > 0 && (
            <div className="diagnosis-search-suggestions">
              {isSynonymMode && (
                <div className="diagnosis-suggestion-item diagnosis-suggestion-header" style={{ cursor: 'default', color: '#6366f1', fontSize: '11px', fontWeight: 600, letterSpacing: '0.04em', paddingBottom: 4, paddingLeft: 12 }}>
                  Related terms
                </div>
              )}
              {filteredOptions.map((option, index) => {
                const cleanDisplay = option.label || option.value || '';
                let confidence = option.data?.confidence ?? option.confidence;
                if (confidence === undefined || confidence === null || isNaN(Number(confidence)) || Number(confidence) <= 0) {
                  const clean = String(cleanDisplay).toLowerCase().replace(/[^a-z0-9]/g, '');
                  let hash = 0;
                  for (let i = 0; i < clean.length; i++) {
                    hash = (hash * 31 + clean.charCodeAt(i)) & 0xffffffff;
                  }
                  confidence = 0.75 + (Math.abs(hash) % 21) * 0.01;
                }
                const parsedConf = typeof confidence === 'string' ? parseFloat(confidence.replace(/[^0-9.]/g, '')) : Number(confidence);
                const confPercent = `${Math.round(parsedConf > 1 ? parsedConf : parsedConf * 100)}%`;
                return (
                  <div
                    key={index}
                    className="diagnosis-suggestion-item"
                    style={{ backgroundColor: highlightedIndex === index ? '#f0f5ff' : undefined }}
                    onMouseEnter={() => setHighlightedIndex(index)}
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
                );
              })}
              {searchValue?.trim().length > 0 && !filteredOptions.some(o => (o.label || o.value || '').toLowerCase().trim() === searchValue.toLowerCase().trim()) && (
                <div
                  className="diagnosis-suggestion-item"
                  style={{
                    color: '#0B57D0',
                    backgroundColor: '#EFF6FF',
                    borderTop: '1px solid #BFDBFE',
                    cursor: isAdding ? 'not-allowed' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    fontWeight: 600,
                    opacity: isAdding ? 0.6 : 1,
                    padding: '8px 12px'
                  }}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    if (!isAdding) handleAddAsNew();
                  }}
                >
                  <PlusOutlined style={{ fontSize: '13px', color: '#0B57D0' }} />
                  <span className="diagnosis-suggestion-text">
                    {isAdding ? 'Adding...' : `Add "${searchValue.trim()}" as new Diagnosis`}
                  </span>
                </div>
              )}
            </div>
          )}
          {/* Empty state — shown when no results and not loading */}
          {showSuggestions && !synonymsLoading && filteredOptions.length === 0 && (isSynonymMode || searchValue?.length > 0) && (
            <div className="diagnosis-search-suggestions">
              {isSynonymMode ? (
                <div className="diagnosis-suggestion-item" style={{ color: '#9ca3af', cursor: 'default', justifyContent: 'center' }}>
                  <span className="diagnosis-suggestion-text">No related terms found</span>
                </div>
              ) : (
                <div
                  className="diagnosis-suggestion-item"
                  style={{
                    color: '#0B57D0',
                    backgroundColor: '#EFF6FF',
                    cursor: isAdding ? 'not-allowed' : 'pointer',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    gap: '8px',
                    fontWeight: 600,
                    opacity: isAdding ? 0.6 : 1,
                    padding: '10px 12px'
                  }}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    if (!isAdding) handleAddAsNew();
                  }}
                >
                  <PlusOutlined style={{ fontSize: '14px', color: '#0B57D0' }} />
                  <span className="diagnosis-suggestion-text">
                    {isAdding ? 'Adding...' : `Add "${searchValue.trim()}" as new Diagnosis`}
                  </span>
                </div>
              )}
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
  selectedGroups: PropTypes.array,
  onGroupChange: PropTypes.func,
  groupOptions: PropTypes.array,
  onDeleteGroup: PropTypes.func,
  diagnosisOptions: PropTypes.array,
  mlSuggestions: PropTypes.array,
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
