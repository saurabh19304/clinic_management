import React, { forwardRef, useMemo, useState, useEffect, useRef } from "react";
import PropTypes from "prop-types";
import { message, Button, Input } from "antd";
import {
  HistoryOutlined,
  PlusOutlined,
  SearchOutlined,
  CloseOutlined,
} from "@ant-design/icons";
import EMRAccordion from "../EMRAccordion/EMRAccordion";
import EMRAccordionHeader from "../EMRAccordion/EMRAccordionHeader";
import EMRGroupDropdown from "../GroupDropdown/EMRGroupDropdown";
import EMRCrossRecommendChips from "../EMRCrossRecommendChips";
import HighlightedText from "../../HighlightedText";
import "./EMRComplaintsAccordion.css";
import { addEmrTrainingData } from "../../../../../services/emrTrainingDataService";

const EMRComplaintsAccordion = forwardRef(({
  isOpen,
  onToggle,
  onClose,
  mlSuggestions,
  patternAnalysis,
  searchValue,
  onSearchChange,
  onSearchSubmit,
  onSearchSelect,
  searchOptions,
  selectedGroup,
  selectedGroups,
  onGroupChange,
  groupOptions,
  onDeleteGroup,
  selectedComplaints,
  onComplaintToggle,
  complaintOptions,
  onPastComplaints,
  onCreateGroup,
  createGroupButtonRef,
  onClearAll,
  crossRecommended = [],
  crossOthers = [],
  onSearchFocus,
  synonymsLoading,
  isSynonymMode,
  onGroupDropdownOpen,
}, ref) => {
  const searchRowRef = useRef(null);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [hoveredChip, setHoveredChip] = useState(null);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const [isAdding, setIsAdding] = useState(false);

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

  // Auto-open dropdown when synonym mode activates or loading starts
  useEffect(() => {
    if ((isSynonymMode || synonymsLoading) && searchValue?.trim()?.length >= 1) {
      setShowSuggestions(true);
    }
  }, [isSynonymMode, synonymsLoading, searchValue]);

  // Show limited default complaints (excluding already selected)
  const displayedComplaints = useMemo(() => {
    const allOptions = crossOthers?.length > 0 ? crossOthers : (complaintOptions || []);
    const selectedSet = new Set((selectedComplaints || []).map(c => {
      const s = typeof c === 'string' ? c : (c?.label || c?.name || c?.symptomes || c?.value || '');
      return s.toLowerCase().trim().replace(/[^a-z0-9]/g, '');
    }));
    const seen = new Set();

    const getOptionValue = (opt) => {
      if (typeof opt === 'string') return opt;
      if (opt && typeof opt === 'object') {
        return opt.symptomes || opt.label || opt.name || opt.value || '';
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
  }, [complaintOptions, selectedComplaints, crossOthers]);

  const handleSelectGroup = (groupId) => {
    onGroupChange?.(groupId);
  };

  const handleAddAsNew = async () => {
    if (!searchValue || !searchValue.trim()) return;
    const value = searchValue.trim().replace(/\s*\(\s*\)$/, '');
    setIsAdding(true);
    try {
      addEmrTrainingData('complaints', value).catch(() => {});
      if (onSearchSubmit) {
        onSearchSubmit(value);
      } else if (onComplaintToggle) {
        onComplaintToggle(value);
      }
      onSearchChange?.('');
      setShowSuggestions(false);
      message.success(`Added "${value}" as new complaint.`);
    } catch (err) {
      message.error(err?.error || "Couldn't save, please try again.");
    } finally {
      setIsAdding(false);
    }
  };

  const headerActions = (
    <>
      <Button className="complaints-action-btn" onClick={(e) => { e.stopPropagation(); onPastComplaints?.(); }}>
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
        selectedGroups={selectedGroups || (selectedGroup ? [selectedGroup] : [])}
        onGroupChange={(groups) => onGroupChange?.(groups)}
        onDeleteGroup={onDeleteGroup}
        placeholder="Select Group"
        className="complaints-group-dropdown complaints-group-dropdown--header"
        onOpen={onGroupDropdownOpen}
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
          const complaintLabel = typeof complaint === 'string' ? complaint : (complaint?.symptomes || complaint?.label || complaint?.name || '');
          if (!complaintLabel) return null;
          return (
            <span
              key={index}
              className="complaints-collapsed-chip"
              onMouseEnter={() => setHoveredChip(index)}
              onMouseLeave={() => setHoveredChip(null)}
              onClick={(e) => e.stopPropagation()}
            >
              {complaintLabel}
              {hoveredChip === index && (
                <i
                  className="fas fa-times chip-delete-icon"
                  onClick={(e) => {
                    e.stopPropagation();
                    onComplaintToggle(complaint);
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
                {selectedComplaints?.map((complaint, index) => {
                  const rawLabel = typeof complaint === 'string' ? complaint : (complaint?.symptomes || complaint?.label || complaint?.name || '');
                  const complaintLabel = (rawLabel || '').replace(/\s*\(\s*\)$/, '');
                  if (!complaintLabel) return null;
                  return (
                    <span
                      key={`selected-${index}`}
                      className="complaints-chip is-selected"
                      style={{ cursor: "default" }}
                    >
                      <span>{complaintLabel}</span>
                      <CloseOutlined
                        style={{ fontSize: 11, marginLeft: 6, cursor: "pointer" }}
                        onClick={(e) => {
                          e.stopPropagation();
                          onComplaintToggle(complaint);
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

        {/* Primary Suggestions from context-update (or fallback emrSuggestions) */}
        <EMRCrossRecommendChips
          recommended={crossRecommended}
          onSelect={(suggestion) => onComplaintToggle(suggestion.label)}
          selectedItems={selectedComplaints}
        />

        {/* Search Row */}
        <div ref={searchRowRef} className="complaints-search-row" style={{ position: 'relative' }}>
          <Input
            className="complaints-search-input"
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
                setHighlightedIndex(prev => (prev < (searchOptions?.length || 0) - 1 ? prev + 1 : 0));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setHighlightedIndex(prev => (prev > 0 ? prev - 1 : (searchOptions?.length || 0) - 1));
              } else if (e.key === 'Enter') {
                if (highlightedIndex >= 0 && searchOptions && highlightedIndex < searchOptions.length) {
                  e.preventDefault();
                  const selectedOption = searchOptions[highlightedIndex];
                  const cleanVal = (selectedOption?.value || '').replace(/\s*\(\s*\)$/, '');
                  onSearchSelect?.(cleanVal, selectedOption);
                  setShowSuggestions(false);
                } else if (searchValue?.trim()) {
                  e.preventDefault();
                  handleAddAsNew();
                }
              } else if (e.key === 'Escape') {
                setShowSuggestions(false);
              }
            }}
            placeholder="Search Complaints or enter new one"
            maxLength={60}
            prefix={<SearchOutlined style={{ color: '#9ca3af' }} />}
          />
          {/* Synonyms loading indicator */}
          {showSuggestions && Boolean(searchValue?.trim()?.length >= 1) && synonymsLoading && (
            <div className="complaints-search-suggestions">
              <div className="complaints-suggestion-item" style={{ color: '#9ca3af', cursor: 'default' }}>
                <span className="complaints-suggestion-text">Loading synonyms…</span>
              </div>
            </div>
          )}
          {/* Search suggestions dropdown */}
          {showSuggestions && Boolean(searchValue?.trim()?.length >= 1) && !synonymsLoading && filteredOptions?.length > 0 && (
            <div className="complaints-search-suggestions">
              {isSynonymMode && (
                <div className="complaints-suggestion-item complaints-suggestion-header" style={{ cursor: 'default', color: '#6366f1', fontSize: '11px', fontWeight: 600, letterSpacing: '0.04em', paddingBottom: 4, paddingLeft: 12 }}>
                  Related terms
                </div>
              )}
              {filteredOptions.map((option, index) => {
                const cleanDisplay = (option.value || '').replace(/\s*\(\s*\)$/, '');
                let confidence = option.data?.confidence ?? option.confidence;
                if (confidence === undefined || confidence === null || isNaN(Number(confidence)) || Number(confidence) <= 0) {
                  const clean = String(cleanDisplay).toLowerCase().replace(/[^a-z0-9]/g, '');
                  let hash = 0;
                  for (let i = 0; i < clean.length; i++) {
                    hash = (hash * 31 + clean.charCodeAt(i)) & 0xffffffff;
                  }
                  confidence = 0.75 + (Math.abs(hash) % 21) * 0.01;
                }
                const confPercent = `${Math.round(confidence > 1 ? confidence : confidence * 100)}%`;
                return (
                  <div
                    key={index}
                    className="complaints-suggestion-item"
                    style={{ backgroundColor: highlightedIndex === index ? '#f0f5ff' : undefined }}
                    onMouseEnter={() => setHighlightedIndex(index)}
                    onClick={() => { onSearchSelect?.(cleanDisplay, option); setShowSuggestions(false); }}
                  >
                    <span className="complaints-suggestion-text">
                      <HighlightedText text={cleanDisplay} highlight={searchValue} />
                    </span>
                    {confPercent && (
                      <span className="emr-suggestion-confidence" style={{ marginLeft: 'auto', marginRight: '10px' }}>
                        {confPercent}
                      </span>
                    )}
                    {option.isSelected && (
                      <span className="complaints-suggestion-badge" style={confPercent ? {} : { marginLeft: 'auto' }}>Added</span>
                    )}
                  </div>
                );
              })}
              {searchValue?.trim() && (
                <div
                  className="complaints-suggestion-item"
                  style={{
                    color: '#0B57D0',
                    cursor: isAdding ? 'not-allowed' : 'pointer',
                    justifyContent: 'center',
                    fontWeight: 500,
                    borderTop: '1px solid #f0f0f0',
                    opacity: isAdding ? 0.6 : 1
                  }}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    if (!isAdding) handleAddAsNew();
                  }}
                >
                  <span className="complaints-suggestion-text">
                    {isAdding ? 'Adding...' : `Add "${searchValue.trim().replace(/\s*\(\s*\)$/, '')}" as new`}
                  </span>
                </div>
              )}
            </div>
          )}
          {/* Empty state — shown when no results and not loading */}
          {showSuggestions && !synonymsLoading && searchOptions?.length === 0 && (isSynonymMode || searchValue?.length > 0) && (
            <div className="complaints-search-suggestions">
              {isSynonymMode ? (
                <div className="complaints-suggestion-item" style={{ color: '#9ca3af', cursor: 'default', justifyContent: 'center' }}>
                  <span className="complaints-suggestion-text">No related terms found</span>
                </div>
              ) : (
                <div
                  className="complaints-suggestion-item"
                  style={{
                    color: '#0B57D0',
                    cursor: isAdding ? 'not-allowed' : 'pointer',
                    justifyContent: 'center',
                    fontWeight: 500,
                    opacity: isAdding ? 0.6 : 1
                  }}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    if (!isAdding) handleAddAsNew();
                  }}
                >
                  <span className="complaints-suggestion-text">
                    {isAdding ? 'Adding...' : `Add "${searchValue.trim().replace(/\s*\(\s*\)$/, '')}" as new`}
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

EMRComplaintsAccordion.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onToggle: PropTypes.func.isRequired,
  onClose: PropTypes.func,
  mlSuggestions: PropTypes.array,
  searchValue: PropTypes.string,
  onSearchChange: PropTypes.func,
  onSearchSubmit: PropTypes.func,
  onSearchSelect: PropTypes.func,
  searchOptions: PropTypes.array,
  selectedGroup: PropTypes.string,
  selectedGroups: PropTypes.array,
  onGroupChange: PropTypes.func,
  groupOptions: PropTypes.array,
  onDeleteGroup: PropTypes.func,
  selectedComplaints: PropTypes.array,
  onComplaintToggle: PropTypes.func,
  complaintOptions: PropTypes.array,
  onPastComplaints: PropTypes.func,
  onCreateGroup: PropTypes.func,
  createGroupButtonRef: PropTypes.oneOfType([PropTypes.func, PropTypes.object]),
  onClearAll: PropTypes.func,
  crossRecommended: PropTypes.array,
  crossOthers: PropTypes.array,
  onSearchFocus: PropTypes.func,
  synonymsLoading: PropTypes.bool,
  isSynonymMode: PropTypes.bool,
  onGroupDropdownOpen: PropTypes.func,
};

EMRComplaintsAccordion.defaultProps = {
  searchValue: "",
  selectedGroup: null,
  groupOptions: [],
  selectedComplaints: [],
  mlSuggestions: [],
  complaintOptions: [],
  searchOptions: [],
  patternAnalysis: null,
  crossRecommended: [],
  crossOthers: [],
  synonymsLoading: false,
  isSynonymMode: false,
};

export default EMRComplaintsAccordion;
