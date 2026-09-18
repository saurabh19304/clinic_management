import React, { forwardRef, useMemo, useState, useEffect, useRef } from "react";
import PropTypes from "prop-types";
import { message, Button, Input } from "antd";
import {
  // ClearOutlined,
  HistoryOutlined,
  PlusOutlined,
  SearchOutlined,
  DeleteOutlined,
  CloseOutlined,
} from "@ant-design/icons";
import EMRAccordion from "../EMRAccordion/EMRAccordion";
import EMRAccordionHeader from "../EMRAccordion/EMRAccordionHeader";
import EMRGroupDropdown from "../GroupDropdown/EMRGroupDropdown";
// import EMRSuggestionChips from "../EMRSuggestionChips";
import EMRCrossRecommendChips from "../EMRCrossRecommendChips";
import HighlightedText from "../../HighlightedText";
import "./EMRComplaintsAccordion.css";
import { addEmrTrainingData } from "../../../../../services/emrTrainingDataService";

// Default complaints are now loaded from backend via getComplaintDefaults()
// Removed hardcoded DEFAULT_COMPLAINTS as per backend requirements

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
  // emrSuggestions,
  crossRecommended = [],
  crossOthers = [],
  onSearchFocus,
  synonymsLoading,
  isSynonymMode,
  onGroupDropdownOpen,
}, ref) => {
  const searchRowRef = useRef(null);
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Hover states for collapsed chips
  const [hoveredChip, setHoveredChip] = useState(null);

  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const [isAdding, setIsAdding] = useState(false);

  useEffect(() => {
    setHighlightedIndex(-1);
  }, [searchOptions, searchValue]);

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

  // Auto-open dropdown when synonym mode activates or loading starts (chip was just selected)
  useEffect(() => {
    if (isSynonymMode || synonymsLoading) {
      setShowSuggestions(true);
    }
  }, [isSynonymMode, synonymsLoading]);
  // Show limited default complaints (excluding already selected)
  const displayedComplaints = useMemo(() => {
    const allOptions = crossOthers?.length > 0 ? crossOthers : (complaintOptions || []);
    const selectedSet = new Set((selectedComplaints || []).map(c => typeof c === 'string' ? c.toLowerCase() : ''));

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
  }, [complaintOptions, selectedComplaints, crossOthers]);

  const handleSelectGroup = (groupId) => {
    onGroupChange(groupId);
  };

  const handleAddAsNew = async () => {
    if (!searchValue || !searchValue.trim()) return;
    const value = searchValue.trim();
    setIsAdding(true);
    try {
      const res = await addEmrTrainingData('complaints', value);
      if (res.success) {
        message.success(res.message || "Added successfully.");
        // Use the existing selection logic
        if (onComplaintToggle) {
          onComplaintToggle(value);
        }
      }
    } catch (err) {
      message.error(err.error || 'Couldn\'t save, please try again.');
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

  const complaintSuggestions = Array.isArray(mlSuggestions) ? mlSuggestions : [];
  const patternRecommendations = patternAnalysis?.recommendations || [];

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
                  const complaintLabel = typeof complaint === 'string' ? complaint : (complaint?.symptomes || complaint?.label || complaint?.name || '');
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


        <div ref={searchRowRef} className="complaints-search-row" style={{ position: 'relative' }}>
          <Input
            className="complaints-search-input"
            value={searchValue}
            onChange={(e) => {
              onSearchChange(e.target.value);
              setShowSuggestions(true);
            }}
            onFocus={() => {
              setShowSuggestions(true);
              onSearchFocus?.();
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setHighlightedIndex(prev => (prev < searchOptions.length - 1 ? prev + 1 : 0));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setHighlightedIndex(prev => (prev > 0 ? prev - 1 : searchOptions.length - 1));
              } else if (e.key === 'Enter') {
                if (highlightedIndex >= 0 && highlightedIndex < searchOptions.length) {
                  e.preventDefault();
                  const selectedOption = searchOptions[highlightedIndex];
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
            placeholder="Search Complaints or enter new one"
            prefix={<SearchOutlined style={{ color: '#9ca3af' }} />}
          />
          {/* Synonyms loading indicator */}
          {showSuggestions && synonymsLoading && (
            <div className="complaints-search-suggestions">
              <div className="complaints-suggestion-item" style={{ color: '#9ca3af', cursor: 'default' }}>
                <span className="complaints-suggestion-text">Loading synonyms…</span>
              </div>
            </div>
          )}
          {/* Search suggestions dropdown */}
          {showSuggestions && !synonymsLoading && searchOptions?.length > 0 && (
            <div className="complaints-search-suggestions">
              {isSynonymMode && (
                <div className="complaints-suggestion-item complaints-suggestion-header" style={{ cursor: 'default', color: '#6366f1', fontSize: '11px', fontWeight: 600, letterSpacing: '0.04em', paddingBottom: 4 }}>
                  Related terms
                </div>
              )}
              {searchOptions.map((option, index) => {
                const rawConfidence = option.data?.confidence ?? option.confidence ?? option.data?.relevance_score ?? option.relevance_score;
                const confPercent = (rawConfidence !== undefined && rawConfidence !== null && !isNaN(Number(rawConfidence)))
                  ? `${Math.round(Number(rawConfidence) > 1 ? Number(rawConfidence) : Number(rawConfidence) * 100)}%`
                  : null;
                const usageCount = option.data?.usage_count ?? option.usage_count;
                const isPopular = usageCount && usageCount >= 30;
                return (
                  <div
                    key={index}
                    className="complaints-suggestion-item"
                    style={{ backgroundColor: highlightedIndex === index ? '#f0f5ff' : undefined }}
                    onMouseEnter={() => setHighlightedIndex(index)}
                    onClick={() => { onSearchSelect?.(option.value, option); setShowSuggestions(false); }}
                  >
                    <span className="complaints-suggestion-text">
                      <HighlightedText text={option.value} highlight={isSynonymMode ? '' : searchValue} />
                    </span>
                    {option.isSynonym && (
                      <span style={{ fontSize: '11px', color: '#6366f1', marginLeft: 6, flexShrink: 0 }}>synonym</span>
                    )}
                    {isPopular && (
                      <span style={{ fontSize: '10px', background: '#fef3c7', color: '#d97706', padding: '1px 6px', borderRadius: '4px', marginLeft: 6, fontWeight: 600, flexShrink: 0 }}>
                        Popular
                      </span>
                    )}
                    {confPercent !== null && (
                      <span className="emr-suggestion-confidence" style={{ marginLeft: 'auto', marginRight: option.isSelected ? '8px' : '10px' }}>
                        {confPercent}
                      </span>
                    )}
                    {option.isSelected && (
                      <span className="complaints-suggestion-badge" style={confPercent ? {} : { marginLeft: 'auto' }}>
                        Added
                      </span>
                    )}
                  </div>
                )
              })}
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
                    e.preventDefault(); // keep focus on input
                    if (!isAdding) handleAddAsNew();
                  }}
                >
                  <span className="complaints-suggestion-text">
                    {isAdding ? 'Adding...' : `Add "${searchValue}" as new`}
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
  patternAnalysis: PropTypes.object,
  searchValue: PropTypes.string,
  selectedComplaints: PropTypes.array,
  onComplaintToggle: PropTypes.func,
  complaintOptions: PropTypes.array,
  onSearchChange: PropTypes.func,
  onSearchSubmit: PropTypes.func,
  onSearchSelect: PropTypes.func,
  searchOptions: PropTypes.array,
  selectedGroup: PropTypes.string,
  selectedGroups: PropTypes.array,
  onGroupChange: PropTypes.func,
  groupOptions: PropTypes.array,
  onDeleteGroup: PropTypes.func,
  onPastComplaints: PropTypes.func,
  onCreateGroup: PropTypes.func,
  createGroupButtonRef: PropTypes.oneOfType([PropTypes.func, PropTypes.object]),
  onClearAll: PropTypes.func,
  emrSuggestions: PropTypes.array,
  onSearchFocus: PropTypes.func,
  synonymsLoading: PropTypes.bool,
  isSynonymMode: PropTypes.bool,
};

EMRComplaintsAccordion.defaultProps = {
  searchValue: "",
  selectedGroup: null,
  groupOptions: [],
  selectedComplaints: [],
  mlSuggestions: [],
  complaintOptions: [], // Dynamic - loaded from backend
  searchOptions: [],
  patternAnalysis: null,
  emrSuggestions: [],
  synonymsLoading: false,
  isSynonymMode: false,
};

export default EMRComplaintsAccordion;
