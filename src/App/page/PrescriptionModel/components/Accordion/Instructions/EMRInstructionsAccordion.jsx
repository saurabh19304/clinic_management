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
import "./EMRInstructionsAccordion.css";
import { addEmrTrainingData } from "../../../../../services/emrTrainingDataService";

const EMRInstructionsAccordion = forwardRef(({
  isOpen,
  onToggle,
  onClose,
  inputValue,
  onInputChange,
  onInputSave,
  selectedInstructions,
  onInstructionSelect,
  instructionOptions,
  onPastInvestigation,
  onClearAll,
  emrSuggestions,
  crossRecommended = [],
  crossOthers = [],
  onSearchFocus,
  searchOptions,
  onSearchSelect,
  onCreateGroup,
  createGroupButtonRef,
  selectedGroup,
  selectedGroups,
  onGroupChange,
  groupOptions,
  onDeleteGroup,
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
      addEmrTrainingData('instructions', value).catch(() => {});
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
      <Button type="button" className="instruction-action-btn" onClick={onPastInvestigation}>
        <HistoryOutlined />
        <span>Past Instructions</span>
      </Button>
      <Button 
        ref={createGroupButtonRef}
        type="button" 
        className="instruction-action-btn" 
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
        className="instruction-group-dropdown"
        onOpen={onGroupDropdownOpen}
      />
      <EMRCloseButton onClick={onClose} ariaLabel="Close instructions section" />
    </>
  );

  const collapsedActions = selectedInstructions?.length > 0 ? (
    <Button
      type="button"
      className="instruction-clear-all-btn"
      icon={<i className="fas fa-eraser" />}
      onClick={(e) => {
        e.stopPropagation();
        onClearAll?.();
      }}
    >
      Clear all
    </Button>
  ) : null;

  const collapsedSummary = selectedInstructions?.length > 0 ? (
    <div className="instruction-collapsed-content">
      <div className="instruction-collapsed-chips">
        {selectedInstructions?.map((item, idx) => (
          <span
            key={typeof item === 'object' ? (item?.label || item?.name || item?.instruction || item?.value || idx) : item}
            className="instruction-collapsed-chip"
            style={{ cursor: "default" }}
            onClick={(e) => e.stopPropagation()}
          >
            <span>{typeof item === 'object' ? (item?.label || item?.name || item?.instruction || item?.value || '') : String(item || '')}</span>
            <CloseOutlined
              style={{ fontSize: 11, marginLeft: 6, color: '#064e3b', cursor: "pointer" }}
              onClick={(e) => {
                e.stopPropagation();
                onInstructionSelect(item);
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
      sectionId="instructions"
      variant="advice"
      isOpen={isOpen}
      onToggle={onToggle}
      header={
        <EMRAccordionHeader
          title="Instructions"
          icon={<span className="instruction-accent-bar" />}
          isOpen={isOpen}
          onClose={onClose}
          actions={headerActions}
          collapsedActions={collapsedActions}
          showCloseButton={false}
          customTitleClass="instruction-title"
          isEmpty={!selectedInstructions?.length}
        />
      }
      collapsedContent={collapsedSummary}
    >
      <div className="instruction-open-panel">
        {/* Selected items shown inside open panel for instant feedback */}
        {selectedInstructions?.length > 0 && (
          <div className="instruction-selected-row">
            {selectedInstructions.map((item, idx) => (
              <span
                key={typeof item === 'object' ? (item?.label || item?.name || item?.instruction || item?.value || idx) : item}
                className="instruction-collapsed-chip"
                style={{ cursor: "default" }}
                onClick={(e) => e.stopPropagation()}
              >
                <span>{typeof item === 'object' ? (item?.label || item?.name || item?.instruction || item?.value || '') : String(item || '')}</span>
                <CloseOutlined
                  style={{ fontSize: 11, marginLeft: 6, color: '#064e3b', cursor: "pointer" }}
                  onClick={(e) => {
                    e.stopPropagation();
                    onInstructionSelect(item);
                  }}
                  title="Delete"
                />
              </span>
            ))}
          </div>
        )}
        <EMRCrossRecommendChips
          recommended={crossRecommended}
          onSelect={(s) => onInstructionSelect(s.label)}
          selectedItems={selectedInstructions}
        />

        <div ref={searchRowRef} className="instruction-input-row" style={{ marginBottom: 0, marginTop: '16px', position: 'relative' }}>
          <Input
            className="instruction-search-input"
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
            placeholder="Search Instruction or enter new one"
            maxLength={60}
            prefix={<SearchOutlined className="instruction-search-icon" />}
          />
          {/* Search suggestions dropdown */}
          {showSuggestions && Boolean(inputValue?.trim()?.length >= 1) && searchOptions?.length > 0 && (
            <div className="instruction-search-suggestions">
              {searchOptions.map((option, index) => {
                const confidence = option.data?.confidence ?? option.confidence;
                const confPercent = confidence !== undefined && confidence !== null && !isNaN(confidence)
                  ? `${Math.round(confidence > 1 ? confidence : confidence * 100)}%`
                  : null;
                return (
                  <div
                    key={index}
                    className="instruction-suggestion-item"
                    style={{ backgroundColor: highlightedIndex === index ? '#f0f5ff' : undefined }}
                    onMouseEnter={() => setHighlightedIndex(index)}
                    onClick={() => {
                      onSearchSelect?.(option.value, option);
                      onInputChange?.('');
                      setShowSuggestions(false);
                    }}
                  >
                    <span className="instruction-suggestion-text">
                      <HighlightedText text={option.value} highlight={inputValue} />
                    </span>
                    {confPercent && (
                      <span className="emr-suggestion-confidence" style={{ marginLeft: 'auto', marginRight: '10px' }}>
                        {confPercent}
                      </span>
                    )}
                    {option.isSelected && (
                      <span className="instruction-suggestion-badge" style={confPercent ? {} : { marginLeft: 'auto' }}>Added</span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
          {/* Empty state */}
          {showSuggestions && searchOptions?.length === 0 && inputValue?.length > 0 && (
            <div className="instruction-search-suggestions">
              <div
                className="instruction-suggestion-item"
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
                <span className="instruction-suggestion-text">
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

EMRInstructionsAccordion.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onToggle: PropTypes.func.isRequired,
  onClose: PropTypes.func,
  inputValue: PropTypes.string,
  onInputChange: PropTypes.func,
  onInputSave: PropTypes.func,
  selectedInstructions: PropTypes.array,
  onInstructionSelect: PropTypes.func,
  instructionOptions: PropTypes.array,
  onPastInvestigation: PropTypes.func,
  onClearAll: PropTypes.func,
  emrSuggestions: PropTypes.array,
  onCreateGroup: PropTypes.func,
  createGroupButtonRef: PropTypes.oneOfType([PropTypes.func, PropTypes.object]),
  selectedGroup: PropTypes.string,
  selectedGroups: PropTypes.array,
  onGroupChange: PropTypes.func,
  groupOptions: PropTypes.array,
  onDeleteGroup: PropTypes.func,
};

EMRInstructionsAccordion.defaultProps = {
  inputValue: "",
  selectedInstructions: [],
  instructionOptions: [],
  groupOptions: [],
  emrSuggestions: [],
};

export default EMRInstructionsAccordion;
