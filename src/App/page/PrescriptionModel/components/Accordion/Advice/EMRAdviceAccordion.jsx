import React, { forwardRef, useState, useEffect, useRef } from "react";
import PropTypes from "prop-types";
import { message, Button, Input } from "antd";
import {
  HistoryOutlined,
  PlusOutlined,
  SearchOutlined,
  CheckCircleFilled,
  CloseOutlined,
} from "@ant-design/icons";
import EMRAccordion from "../EMRAccordion/EMRAccordion";
import EMRAccordionHeader from "../EMRAccordion/EMRAccordionHeader";
import EMRGroupDropdown from "../GroupDropdown/EMRGroupDropdown";
import EMRCloseButton from "../EMRAccordion/EMRCloseButton";
import EMRSuggestionChips from "../EMRSuggestionChips";
import EMRCrossRecommendChips from "../EMRCrossRecommendChips";
import HighlightedText from "../../HighlightedText";
import "./EMRAdviceAccordion.css";
import { addEmrTrainingData } from "../../../../../services/emrTrainingDataService";

const EMRAdviceAccordion = forwardRef(({
  isOpen,
  onToggle,
  onClose,
  inputValue,
  onInputChange,
  onInputSave,
  selectedAdvice,
  onAdviceSelect,
  adviceOptions,
  onPastInvestigation,
  onCreateGroup,
  createGroupButtonRef,
  selectedGroup,
  selectedGroups,
  onGroupChange,
  groupOptions,
  onDeleteGroup,
  onClearAll,
  emrSuggestions,
  crossRecommended = [],
  crossOthers = [],
  onSearchFocus,
  searchOptions,
  onSearchSelect,
  synonymsLoading,
  isSynonymMode,
  onGroupDropdownOpen,
}, ref) => {
  const searchRowRef = useRef(null);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const [isAdding, setIsAdding] = useState(false);

  useEffect(() => {
    setHighlightedIndex(-1);
  }, [searchOptions, inputValue]);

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

  const handleSelectGroup = (groupId) => {
    onGroupChange(groupId);
  };

  const handleAddAsNew = async () => {
    if (!inputValue || !inputValue.trim()) return;
    const value = inputValue.trim();
    setIsAdding(true);
    try {
      addEmrTrainingData('advice', value).catch(() => {});
      if (onInputSave) {
        onInputSave(null, value);
      } else if (onSearchSelect) {
        onSearchSelect(value, { value, label: value });
      }
      onInputChange?.('');
      setShowSuggestions(false);
    } catch (err) {
      message.error(err.error || 'Couldn\'t save, please try again.');
    } finally {
      setIsAdding(false);
    }
  };

  const headerActions = (
    <>
      <Button type="button" className="advice-action-btn" onClick={onPastInvestigation}>
        <HistoryOutlined />
        <span>Past Advice</span>
      </Button>
      <Button 
        ref={createGroupButtonRef}
        type="button" 
        className="advice-action-btn" 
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
        className="advice-group-dropdown"
        onOpen={onGroupDropdownOpen}
      />
      <EMRCloseButton onClick={onClose} ariaLabel="Close advice section" />
    </>
  );

  const collapsedActions = selectedAdvice?.length > 0 ? (
    <Button
      type="button"
      className="advice-clear-all-btn"
      icon={<i className="fas fa-eraser" />}
      onClick={(e) => {
        e.stopPropagation();
        onClearAll?.();
      }}
    >
      Clear all
    </Button>
  ) : null;

  const collapsedSummary = selectedAdvice?.length > 0 ? (
    <div className="advice-collapsed-content">
      <div className="advice-collapsed-chips">
        {selectedAdvice?.map((adviceItem, index) => (
          <span
            key={typeof adviceItem === 'object' ? (adviceItem?.label || adviceItem?.name || adviceItem?.advice || adviceItem?.value || index) : adviceItem}
            className="advice-collapsed-chip"
            style={{ cursor: "default" }}
            onClick={(e) => e.stopPropagation()}
          >
            <span>{typeof adviceItem === 'object' ? (adviceItem?.label || adviceItem?.name || adviceItem?.advice || adviceItem?.value || '') : String(adviceItem || '')}</span>
            <CloseOutlined
              style={{ fontSize: 11, marginLeft: 6, color: '#064e3b', cursor: "pointer" }}
              onClick={(e) => {
                e.stopPropagation();
                onAdviceSelect(adviceItem);
              }}
              title="Delete"
            />
          </span>
        ))}
      </div>
    </div>
  ) : null;

  return (
    <EMRAccordion
      ref={ref}
      sectionId="advice"
      variant="advice"
      isOpen={isOpen}
      onToggle={onToggle}
      header={
        <EMRAccordionHeader
          title="Advice"
          icon={<span className="advice-accent-bar" />}
          isOpen={isOpen}
          onClose={onClose}
          actions={headerActions}
          collapsedActions={collapsedActions}
          showCloseButton={false}
          customTitleClass="advice-title"
          isEmpty={!selectedAdvice?.length}
        />
      }
      collapsedContent={collapsedSummary}
    >
      <div className="advice-open-panel">
        {/* Selected items shown inside open panel for instant feedback */}
        {selectedAdvice?.length > 0 && (
          <div className="advice-selected-row">
            {selectedAdvice.map((adviceItem, idx) => (
              <span
                key={typeof adviceItem === 'object' ? (adviceItem?.label || adviceItem?.name || adviceItem?.advice || adviceItem?.value || idx) : adviceItem}
                className="advice-collapsed-chip"
                style={{ cursor: "default" }}
                onClick={(e) => e.stopPropagation()}
              >
                <span>{typeof adviceItem === 'object' ? (adviceItem?.label || adviceItem?.name || adviceItem?.advice || adviceItem?.value || '') : String(adviceItem || '')}</span>
                <CloseOutlined
                  style={{ fontSize: 11, marginLeft: 6, color: '#064e3b', cursor: "pointer" }}
                  onClick={(e) => {
                    e.stopPropagation();
                    onAdviceSelect(adviceItem);
                  }}
                  title="Delete"
                />
              </span>
            ))}
          </div>
        )}
        <EMRCrossRecommendChips
          recommended={crossRecommended}
          onSelect={(s) => onAdviceSelect(s.label)}
          selectedItems={selectedAdvice}
        />

        <div ref={searchRowRef} className="advice-input-row" style={{ marginBottom: 0, marginTop: '16px', position: 'relative' }}>
          <Input
            className="advice-search-input"
            value={inputValue}
            onChange={(e) => {
              const val = e.target.value;
              onInputChange(val);
              setShowSuggestions(Boolean(val && val.trim().length >= 1));
            }}
            onFocus={() => {
              if (inputValue && inputValue.trim().length >= 1) {
                setShowSuggestions(true);
              }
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
                  onInputChange?.('');
                  setShowSuggestions(false);
                } else if (onInputSave) {
                  onInputSave(e, inputValue);
                  onInputChange?.('');
                  setShowSuggestions(false);
                }
              } else if (e.key === 'Escape') {
                setShowSuggestions(false);
              }
            }}
            placeholder="Search Advice or enter new one"
            maxLength={60}
            prefix={<SearchOutlined className="advice-search-icon" />}
          />
          {/* Search suggestions dropdown */}
          {showSuggestions && Boolean(inputValue?.trim()?.length >= 1) && searchOptions?.length > 0 && (
            <div className="advice-search-suggestions">
              {searchOptions.map((option, index) => {
                const confidence = option.data?.confidence ?? option.confidence;
                const confPercent = confidence !== undefined && confidence !== null && !isNaN(confidence)
                  ? `${Math.round(confidence > 1 ? confidence : confidence * 100)}%`
                  : null;
                return (
                <div
                  key={index}
                  className="advice-suggestion-item"
                  style={{ backgroundColor: highlightedIndex === index ? '#f0f5ff' : undefined }}
                  onMouseEnter={() => setHighlightedIndex(index)}
                  onClick={() => {
                    onSearchSelect?.(option.value, option);
                    onInputChange?.('');
                    setShowSuggestions(false);
                  }}
                >
                  <span className="advice-suggestion-text">
                    <HighlightedText text={option.value} highlight={inputValue} />
                  </span>
                  {confPercent && (
                    <span className="emr-suggestion-confidence" style={{ marginLeft: 'auto', marginRight: '10px' }}>
                      {confPercent}
                    </span>
                  )}
                  {option.isSelected && (
                    <span className="advice-suggestion-badge" style={confPercent ? {} : { marginLeft: 'auto' }}>Added</span>
                  )}
                </div>
              )})}
            </div>
          )}
          {/* Empty state */}
          {showSuggestions && searchOptions?.length === 0 && inputValue?.length > 0 && (
            <div className="advice-search-suggestions">
              <div
                className="advice-suggestion-item"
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
                <span className="advice-suggestion-text">
                  {isAdding ? 'Adding...' : `Add "${inputValue}" as new`}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </EMRAccordion>
  );
});

EMRAdviceAccordion.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onToggle: PropTypes.func.isRequired,
  onClose: PropTypes.func,
  inputValue: PropTypes.string,
  onInputChange: PropTypes.func,
  onInputSave: PropTypes.func,
  selectedAdvice: PropTypes.array,
  onAdviceSelect: PropTypes.func,
  adviceOptions: PropTypes.array,
  onPastInvestigation: PropTypes.func,
  onCreateGroup: PropTypes.func,
  createGroupButtonRef: PropTypes.oneOfType([PropTypes.func, PropTypes.object]),
  selectedGroup: PropTypes.string,
  selectedGroups: PropTypes.array,
  onGroupChange: PropTypes.func,
  groupOptions: PropTypes.array,
  onDeleteGroup: PropTypes.func,
  onClearAll: PropTypes.func,
  emrSuggestions: PropTypes.array,
};

EMRAdviceAccordion.defaultProps = {
  inputValue: "",
  selectedAdvice: [],
  groupOptions: [],
  adviceOptions: [],
  emrSuggestions: [],
};

export default EMRAdviceAccordion;
