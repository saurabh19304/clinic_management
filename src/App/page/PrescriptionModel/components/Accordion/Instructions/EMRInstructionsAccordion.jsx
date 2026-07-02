import React, { forwardRef, useState, useEffect, useRef } from "react";
import PropTypes from "prop-types";
import { Button, Input } from "antd";
import {
  HistoryOutlined,
  PlusOutlined,
  SearchOutlined,
  CheckCircleFilled,
} from "@ant-design/icons";
import EMRAccordion from "../EMRAccordion/EMRAccordion";
import EMRAccordionHeader from "../EMRAccordion/EMRAccordionHeader";
import EMRGroupDropdown from "../GroupDropdown/EMRGroupDropdown";
import EMRCloseButton from "../EMRAccordion/EMRCloseButton";
import EMRSuggestionChips from "../EMRSuggestionChips";
import EMRCrossRecommendChips from "../EMRCrossRecommendChips";
import HighlightedText from "../../HighlightedText";
import "./EMRInstructionsAccordion.css";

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
  onGroupChange,
  groupOptions,
}, ref) => {
  const searchRowRef = useRef(null);
  const [showSuggestions, setShowSuggestions] = useState(false);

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
        selectedGroups={selectedGroup ? [selectedGroup] : []}
        onGroupChange={(groups) => onGroupChange?.(groups[0] || null)}
        placeholder="Select Group"
        className="instruction-group-dropdown"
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
        {selectedInstructions?.map((item) => (
          <span
            key={item}
            className="instruction-collapsed-chip"
            onClick={(e) => {
              e.stopPropagation();
              onInstructionSelect(item);
            }}
            title="Click to remove"
          >
            <CheckCircleFilled className="instruction-collapsed-chip-icon" />
            {item}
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

        {(crossOthers?.length > 0 ? crossOthers : (instructionOptions || []))?.length > 0 && (
          <div className="instruction-options-list">
            {(crossOthers?.length > 0 ? crossOthers : (instructionOptions || [])).map((opt, index) => {
              const option = typeof opt === 'string' ? opt : (opt?.label || opt?.name || '');
              const isSelected = selectedInstructions?.includes(option);
              return (
                <button
                  key={index}
                  className={`instruction-option-row ${isSelected ? 'is-selected' : ''}`}
                  onClick={() => onInstructionSelect(option)}
                  type="button"
                >
                  <span className={`instruction-checkbox ${isSelected ? 'is-checked' : ''}`}>
                    {isSelected && <span className="instruction-check-icon">✓</span>}
                  </span>
                  <span className="instruction-option-text">{option}</span>
                </button>
              );
            })}
          </div>
        )}

        <EMRCrossRecommendChips
          recommended={crossRecommended}
          onSelect={(s) => onInstructionSelect(s.label)}
          selectedItems={selectedInstructions}
        />

        {/* ML Suggestion Chips */}
        {emrSuggestions?.length > 0 && (
          <EMRSuggestionChips
            suggestions={emrSuggestions}
            onSelect={(s) => onInstructionSelect(s.label)}
            selectedItems={selectedInstructions}
            sectionLabel="Suggestions"
          />
        )}

        <div ref={searchRowRef} className="instruction-input-row" style={{ marginBottom: 0, marginTop: '16px', position: 'relative' }}>
          <Input
            className="instruction-search-input"
            value={inputValue}
            onChange={(e) => {
              onInputChange(e.target.value);
              setShowSuggestions(true);
            }}
            onFocus={() => {
              setShowSuggestions(true);
              onSearchFocus?.();
            }}
            onKeyDown={(e) => { if (e.key === 'Enter') onInputSave?.(e); }}
            placeholder="Search Instruction or enter new one"
            prefix={<SearchOutlined className="instruction-search-icon" />}
          />
          {/* Search suggestions dropdown */}
          {showSuggestions && searchOptions?.length > 0 && (
            <div className="instruction-search-suggestions">
              {searchOptions.map((option, index) => {
                const confPercent = option.confidence !== undefined && option.confidence !== null && !isNaN(option.confidence)
                  ? `${Math.round(option.confidence > 1 ? option.confidence : option.confidence * 100)}%`
                  : null;
                return (
                  <div
                    key={index}
                    className="instruction-suggestion-item"
                    onClick={() => onSearchSelect?.(option.value, option)}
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
  onGroupChange: PropTypes.func,
  groupOptions: PropTypes.array,
};

EMRInstructionsAccordion.defaultProps = {
  inputValue: "",
  selectedInstructions: [],
  instructionOptions: [],
  groupOptions: [],
  emrSuggestions: [],
};

export default EMRInstructionsAccordion;
