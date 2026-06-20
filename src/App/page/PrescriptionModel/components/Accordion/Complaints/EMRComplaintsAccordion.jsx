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
import EMRSuggestionChips from "../EMRSuggestionChips";
import HighlightedText from "../../HighlightedText";
import "./EMRComplaintsAccordion.css";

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
  emrSuggestions,
  onSearchFocus,
  synonymsLoading,
  isSynonymMode,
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

  // Auto-open dropdown when synonym mode activates or loading starts (chip was just selected)
  useEffect(() => {
    if (isSynonymMode || synonymsLoading) {
      setShowSuggestions(true);
    }
  }, [isSynonymMode, synonymsLoading]);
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

    // Show available options that are NOT already selected
    const availableOptions = allOptions
      .filter(opt => !selectedSet.has(getOptionValue(opt).toLowerCase()))
      .slice(0, 15); // Limit to 15 for better UX

    return availableOptions;
  }, [complaintOptions, selectedComplaints]);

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
        {complaintSuggestions.length > 0 && (
          <div className="complaints-chips-container" style={{ marginBottom: 16 }}>
            <div className="complaints-section-label">AI Suggestions</div>
            <div className="complaints-chips-row">
              {complaintSuggestions.slice(0, 8).map((suggestion, index) => {
                const confPercent = suggestion.confidence !== undefined && suggestion.confidence !== null && !isNaN(suggestion.confidence) 
                  ? `${Math.round(suggestion.confidence > 1 ? suggestion.confidence : suggestion.confidence * 100)}%` 
                  : null;
                return (
                <button
                  key={suggestion.id || `${suggestion.label}-${index}`}
                  className="complaints-chip"
                  onClick={() => onComplaintToggle(suggestion.label)}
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

        {/* EMR API Suggestions */}
        {emrSuggestions?.length > 0 && (
          <EMRSuggestionChips
            suggestions={emrSuggestions}
            onSelect={(suggestion) => onComplaintToggle(suggestion.label)}
            selectedItems={selectedComplaints}
            sectionLabel="Suggestions"
          />
        )}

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
            onKeyDown={(e) => { if (e.key === 'Enter') { onSearchSubmit?.(e.target.value); setShowSuggestions(false); } }}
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
                const confPercent = option.confidence !== undefined && option.confidence !== null && !isNaN(option.confidence)
                  ? `${Math.round(option.confidence > 1 ? option.confidence : option.confidence * 100)}%`
                  : null;
                return (
                <div
                  key={index}
                  className="complaints-suggestion-item"
                  onClick={() => { onSearchSelect?.(option.value, option); setShowSuggestions(false); }}
                >
                  <span className="complaints-suggestion-text">
                    <HighlightedText text={option.value} highlight={isSynonymMode ? '' : searchValue} />
                  </span>
                  {option.isSynonym && (
                    <span style={{ fontSize: '11px', color: '#6366f1', marginLeft: 6, flexShrink: 0 }}>synonym</span>
                  )}
                  {confPercent && (
                    <span className="emr-suggestion-confidence" style={{ marginLeft: 'auto', marginRight: '10px' }}>
                      {confPercent}
                    </span>
                  )}
                </div>
              )})}
            </div>
          )}
          {/* Empty state — shown when no results and not loading */}
          {showSuggestions && !synonymsLoading && searchOptions?.length === 0 && (isSynonymMode || searchValue?.length > 0) && (
            <div className="complaints-search-suggestions">
              <div className="complaints-suggestion-item" style={{ color: '#9ca3af', cursor: 'default', justifyContent: 'center' }}>
                <span className="complaints-suggestion-text">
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
  onGroupChange: PropTypes.func,
  groupOptions: PropTypes.array,
  onPastComplaints: PropTypes.func,
  onCreateGroup: PropTypes.func,
  createGroupButtonRef: PropTypes.oneOfType([PropTypes.func, PropTypes.object]),
  onClearAll: PropTypes.func,
  onEditItem: PropTypes.func,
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
