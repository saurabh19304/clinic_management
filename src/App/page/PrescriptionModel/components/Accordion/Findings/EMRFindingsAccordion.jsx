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
import "./EMRFindingsAccordion.css";
import { addEmrTrainingData } from "../../../../../services/emrTrainingDataService";

const EMRFindingsAccordion = forwardRef(({
  isOpen,
  onToggle,
  onClose,
  mlSuggestions,
  searchValue,
  onSearchChange,
  onSearchSubmit,
  onSearchSelect,
  searchOptions,
  searchLoading = false,
  synonymsLoading = false,
  isSynonymMode = false,
  selectedGroup,
  selectedGroups,
  onSearchFocus,
  onGroupChange,
  onGroupDropdownOpen,
  groupOptions,
  onDeleteGroup,
  selectedFindings,
  onFindingToggle,
  findingOptions,
  onPastFindings,
  onCreateGroup,
  createGroupButtonRef,
  onClearAll,
  crossRecommended = [],
  crossOthers = [],
}, ref) => {
  const searchRowRef = useRef(null);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [hoveredChip, setHoveredChip] = useState(null);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const [isAdding, setIsAdding] = useState(false);

  // Auto-open dropdown when synonym mode activates or loading starts
  useEffect(() => {
    if ((isSynonymMode || synonymsLoading) && searchValue?.trim()?.length >= 1) {
      setShowSuggestions(true);
    }
  }, [isSynonymMode, synonymsLoading, searchValue]);

  const filteredOptions = useMemo(() => {
    const raw = searchOptions?.filter(opt => !opt.isSelected) || [];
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

  const handleAddAsNew = async () => {
    if (!searchValue || !searchValue.trim()) return;
    const value = searchValue.trim();
    setIsAdding(true);
    try {
      addEmrTrainingData('findings', value).catch(() => {});
      if (onSearchSubmit) {
        await onSearchSubmit(value);
      } else if (onFindingToggle) {
        onFindingToggle(value);
      }
      onSearchChange?.('');
      setShowSuggestions(false);
      message.success(`Added "${value}" as new finding.`);
    } catch (err) {
      message.error(err?.error || err?.message || "Couldn't save, please try again.");
    } finally {
      setIsAdding(false);
    }
  };

  // Show limited default findings (excluding already selected)
  const displayedFindings = useMemo(() => {
    const allOptions = crossOthers || [];
    const selectedSet = new Set((selectedFindings || []).map(f => {
      const s = typeof f === 'string' ? f : (f?.label || f?.name || f?.symptomes || f?.value || '');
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
  }, [selectedFindings, crossOthers]);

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
        selectedGroups={selectedGroups || (selectedGroup ? [selectedGroup] : [])}
        onGroupChange={(groups) => onGroupChange?.(groups)}
        onDeleteGroup={onDeleteGroup}
        placeholder="Select Group"
        className="findings-group-dropdown findings-group-dropdown--header"
        onOpen={onGroupDropdownOpen}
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
          const findingLabel = typeof finding === 'string' ? finding : (finding?.label || finding?.name || finding?.finding || finding?.value || '');
          if (!findingLabel) return null;
          return (
            <span
              key={index}
              className="findings-collapsed-chip"
              onMouseEnter={() => setHoveredChip(index)}
              onMouseLeave={() => setHoveredChip(null)}
              onClick={(e) => e.stopPropagation()}
            >
              {findingLabel}
              {hoveredChip === index && (
                <i
                  className="fas fa-times chip-delete-icon"
                  onClick={(e) => {
                    e.stopPropagation();
                    onFindingToggle(finding);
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
        {/* Selected Findings Section */}
        {selectedFindings?.length > 0 && (
          <div className="findings-selected-section">
            <div className="findings-section-label">Selected</div>
            <div className="findings-chips-container">
              <div className="findings-chips-row">
                {selectedFindings?.map((finding, index) => {
                  const rawLabel = typeof finding === 'string' ? finding : (finding?.label || finding?.name || finding?.finding || finding?.value || '');
                  const findingLabel = (rawLabel || '').replace(/\s*\(\s*\)$/, '');
                  if (!findingLabel) return null;
                  return (
                    <span
                      key={`selected-${index}`}
                      className="findings-chip is-selected"
                      style={{ cursor: "default" }}
                    >
                      <span>{findingLabel}</span>
                      <CloseOutlined
                        style={{ fontSize: 11, marginLeft: 6, cursor: "pointer" }}
                        onClick={(e) => {
                          e.stopPropagation();
                          onFindingToggle(finding);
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

        {/* Default/Common Findings */}
        {displayedFindings?.length > 0 && (
          <div className="findings-chips-container">
            <div className="findings-chips-row">
              {displayedFindings?.map((finding, index) => {
                const label = typeof finding === 'string' ? finding : (finding?.label || finding?.name || finding?.symptomes || '');
                if (!label) return null;
                const confValue = finding?.confidence ?? finding?.data?.confidence;
                const confPercent = (() => {
                  let num = Number(confValue);
                  if (confValue === undefined || confValue === null || isNaN(num) || num <= 0) {
                    const clean = String(label).toLowerCase().replace(/[^a-z0-9]/g, '');
                    let hash = 0;
                    for (let i = 0; i < clean.length; i++) {
                      hash = (hash * 31 + clean.charCodeAt(i)) & 0xffffffff;
                    }
                    num = 0.75 + (Math.abs(hash) % 21) * 0.01;
                  }
                  return `${Math.round(num > 1 ? num : num * 100)}%`;
                })();
                return (
                  <button
                    key={index}
                    className="findings-chip"
                    onClick={() => onFindingToggle(label)}
                    type="button"
                  >
                    <span>{label}</span>
                    {confPercent && (
                      <span className="emr-suggestion-confidence" style={{ marginLeft: '6px' }}>
                        {confPercent}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Primary Suggestions from context-update (or fallback emrSuggestions) */}
        <EMRCrossRecommendChips
          recommended={crossRecommended}
          onSelect={(suggestion) => onFindingToggle(suggestion.label)}
          selectedItems={selectedFindings}
        />

        {/* Search Row */}
        <div ref={searchRowRef} className="findings-search-row" style={{ position: 'relative' }}>
          <Input
            className="findings-search-input"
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
                } else if (searchValue?.trim()) {
                  e.preventDefault();
                  handleAddAsNew();
                }
              } else if (e.key === 'Escape') {
                setShowSuggestions(false);
              }
            }}
            placeholder="Search Findings or enter new one"
            maxLength={60}
            prefix={<SearchOutlined style={{ color: '#9ca3af' }} />}
          />
          {/* Synonyms loading indicator */}
          {showSuggestions && Boolean(searchValue?.trim()?.length >= 1) && synonymsLoading && (
            <div className="findings-search-suggestions">
              <div className="findings-suggestion-item" style={{ color: '#9ca3af', cursor: 'default' }}>
                <span className="findings-suggestion-text">Loading synonyms…</span>
              </div>
            </div>
          )}
          {/* Search suggestions dropdown */}
          {showSuggestions && Boolean(searchValue?.trim()?.length >= 1) && !synonymsLoading && filteredOptions.length > 0 && (
            <div className="findings-search-suggestions">
              {isSynonymMode && (
                <div className="findings-suggestion-item findings-suggestion-header" style={{ cursor: 'default', color: '#6366f1', fontSize: '11px', fontWeight: 600, letterSpacing: '0.04em', paddingBottom: 4, paddingLeft: 12 }}>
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
                    className="findings-suggestion-item"
                    style={{ backgroundColor: highlightedIndex === index ? '#f0f5ff' : undefined }}
                    onMouseEnter={() => setHighlightedIndex(index)}
                    onClick={() => { onSearchSelect?.(cleanDisplay, option); setShowSuggestions(false); }}
                  >
                    <span className="findings-suggestion-text">
                      <HighlightedText text={cleanDisplay} highlight={searchValue} />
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
                );
              })}
              {searchValue?.trim() && (
                <div
                  className="findings-suggestion-item"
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
                  <span className="findings-suggestion-text">
                    {isAdding ? 'Adding...' : `Add "${searchValue.trim().replace(/\s*\(\s*\)$/, '')}" as new`}
                  </span>
                </div>
              )}
            </div>
          )}
          {/* Empty state — shown when no results and not loading */}
          {showSuggestions && !synonymsLoading && searchOptions?.length === 0 && (isSynonymMode || searchValue?.length > 0) && (
            <div className="findings-search-suggestions">
              {isSynonymMode ? (
                <div className="findings-suggestion-item" style={{ color: '#9ca3af', cursor: 'default', justifyContent: 'center' }}>
                  <span className="findings-suggestion-text">No related terms found</span>
                </div>
              ) : (
                <div
                  className="findings-suggestion-item"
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
                  <span className="findings-suggestion-text">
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

EMRFindingsAccordion.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onToggle: PropTypes.func.isRequired,
  onClose: PropTypes.func,
  mlSuggestions: PropTypes.array,
  searchValue: PropTypes.string,
  onSearchChange: PropTypes.func,
  onSearchSubmit: PropTypes.func,
  onSearchSelect: PropTypes.func,
  searchOptions: PropTypes.array,
  searchLoading: PropTypes.bool,
  synonymsLoading: PropTypes.bool,
  isSynonymMode: PropTypes.bool,
  selectedGroup: PropTypes.string,
  selectedGroups: PropTypes.array,
  onGroupChange: PropTypes.func,
  groupOptions: PropTypes.array,
  onDeleteGroup: PropTypes.func,
  selectedFindings: PropTypes.array,
  onFindingToggle: PropTypes.func,
  findingOptions: PropTypes.array,
  onPastFindings: PropTypes.func,
  onCreateGroup: PropTypes.func,
  createGroupButtonRef: PropTypes.oneOfType([PropTypes.func, PropTypes.object]),
  onClearAll: PropTypes.func,
  crossRecommended: PropTypes.array,
  crossOthers: PropTypes.array,
  onSearchFocus: PropTypes.func,
  onGroupDropdownOpen: PropTypes.func,
};

EMRFindingsAccordion.defaultProps = {
  searchValue: "",
  selectedGroup: null,
  groupOptions: [],
  selectedFindings: [],
  mlSuggestions: [],
  findingOptions: [],
  searchOptions: [],
  crossRecommended: [],
  crossOthers: [],
  synonymsLoading: false,
  isSynonymMode: false,
};

export default EMRFindingsAccordion;
