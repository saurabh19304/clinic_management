/**
 * EMRDiagnosticTestsAccordion - Diagnostic Tests accordion matching Figma design
 *
 * Orange accent variant with search, group selection, radio buttons, and suggested tests chips
 *
 * Props:
 * - onSearchSubmit: Callback when user presses Enter in search input
 * - onClearAll: Callback to clear all selected tests (collapsed state)
 * - onRemoveTest: Callback to remove a specific test (takes precedence over onToggleTest)
 */

import React, { forwardRef, useState, useEffect, useRef, useMemo } from "react";
import PropTypes from "prop-types";
import { Button, Input } from "antd";
import {
  HistoryOutlined,
  PlusOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import EMRAccordion from "../EMRAccordion/EMRAccordion";
import EMRAccordionHeader from "../EMRAccordion/EMRAccordionHeader";
import EMRGroupDropdown from "../GroupDropdown/EMRGroupDropdown";

// Default common diagnostic tests shown before the search bar
const DEFAULT_DIAGNOSTIC_TESTS = [
  { name: 'Blood sugar, fasting' },
  { name: 'Blood sugar, postprandial' },
  { name: 'CT scan' },
  { name: 'X-ray - PA view of chest' },
  { name: 'Lipoprotein a, serum' },
  { name: 'Blood glucose' },
  { name: 'Kidney profile' },
  { name: 'Triglycerides, serum' },
  { name: 'ALT/SGPT, serum' },
  { name: 'Apolipoprotein a1, serum' },
  { name: 'Abdominal aortic aneurysm' },
  { name: 'Complete blood count (CBC)' },
  { name: 'Thyroid function test' },
  { name: 'Urine routine' },
  { name: 'Lipid profile' },
  { name: 'HbA1c' },
  { name: 'Serum creatinine' },
  { name: 'Liver function test (LFT)' },
  { name: 'ECG' },
  { name: 'Echocardiography' },
];

const EMRDiagnosticTestsAccordion = forwardRef(({
  isOpen,
  onToggle,
  onClose,
  searchValue,
  onSearchChange,
  searchOptions,
  onSearchSelect,
  selectedGroups,
  onGroupsChange,
  groupOptions,
  testType,
  onTestTypeChange,
  suggestedTests,
  onToggleTest,
  selectedTests,
  onPastHistory,
  onCreateGroup,
  createGroupButtonRef,
  onSearchSubmit,
  onClearAll,
  onRemoveTest,
}, ref) => {
  const searchRowRef = useRef(null);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const [hoveredChip, setHoveredChip] = useState(null);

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

  // Build displayed tests: prefer API suggestedTests, fall back to hardcoded defaults
  // Exclude already-selected tests from the chip grid
  const displayedTests = useMemo(() => {
    const selectedNames = new Set(
      (selectedTests || []).map(t => (t?.name || '').toLowerCase())
    );
    const selectedIds = new Set(
      (selectedTests || []).filter(t => t?.id).map(t => t.id)
    );
    const isAlreadySelected = (t) =>
      selectedIds.has(t?.id) || selectedNames.has((t?.name || '').toLowerCase());

    const source = suggestedTests?.length > 0 ? suggestedTests : DEFAULT_DIAGNOSTIC_TESTS;
    return source.filter(t => !isAlreadySelected(t));
  }, [suggestedTests, selectedTests]);
  const headerActions = (
    <>
      <Button
        className="diagnostic-action-btn diagnostic-action-btn--outline"
        onClick={onPastHistory}
        icon={<HistoryOutlined />}
      >
        Past History
      </Button>
      <Button
        ref={createGroupButtonRef}
        className="diagnostic-action-btn diagnostic-action-btn--outline"
        onClick={(e) => { e.stopPropagation(); onCreateGroup?.(e.currentTarget); }}
        icon={<PlusOutlined />}
      >
        Create Group
      </Button>
      <EMRGroupDropdown
        options={groupOptions}
        selectedGroups={selectedGroups}
        onGroupChange={onGroupsChange}
        placeholder="Select Group"
        className="diagnostic-group-dropdown"
      />
    </>
  );

  // Clear All button — shown only when collapsed and tests exist
  const collapsedActions = selectedTests?.length > 0 ? (
    <Button
      className="diagnostic-clear-all-btn"
      icon={<i className="fas fa-eraser" />}
      onClick={(e) => {
        e.stopPropagation();
        onClearAll?.();
      }}
    >
      Clear all
    </Button>
  ) : null;

  // Collapsed chips preview — scrollable row matching Complaints style
  const collapsedContent = selectedTests?.length > 0 ? (
    <div className="diagnostic-collapsed-content">
      <div className="diagnostic-collapsed-chips">
        {selectedTests.map((test, index) => (
          <span
            key={test?.id ? `collapsed-${test.id}` : `collapsed-${index}-${test?.name || ''}`}
            className="diagnostic-collapsed-chip"
            onMouseEnter={() => setHoveredChip(index)}
            onMouseLeave={() => setHoveredChip(null)}
            onClick={(e) => e.stopPropagation()}
          >
            {test.name}
            {hoveredChip === index && (
              <i
                className="fas fa-times chip-delete-icon"
                onClick={(e) => {
                  e.stopPropagation();
                  if (onRemoveTest) {
                    onRemoveTest(test);
                  } else if (onToggleTest) {
                    onToggleTest(test);
                  }
                }}
                title="Remove"
              />
            )}
          </span>
        ))}
      </div>
    </div>
  ) : null;

  return (
    <EMRAccordion
      ref={ref}
      sectionId="diagnostic-tests"
      variant="diagnostic-tests"
      isOpen={isOpen}
      onToggle={onToggle}
      header={
        <EMRAccordionHeader
          title="Diagnostic Tests"
          icon={<span className="diagnostic-accent-bar" />}
          isOpen={isOpen}
          onClose={onClose}
          actions={headerActions}
          collapsedActions={collapsedActions}
          showCloseButton={true}
          closeButtonClass="medical-history-close-btn"
          customTitleClass="diagnostic-title"
          isEmpty={!selectedTests?.length}
        />
      }
      collapsedContent={collapsedContent}
    >
      <div className="diagnostic-open-panel">
        {/* Test Type Options */}

        <div className="diagnostic-options-list">
          {[
            { value: 'requested', label: 'Tests Requested' },
            { value: 'next-visit', label: 'Test for next visit' }
          ].map((option) => {
            const isSelected = testType === option.value;
            return (
              <button
                key={option.value}
                className={`diagnostic-option-row ${isSelected ? 'is-selected' : ''}`}
                onClick={() => onTestTypeChange(option.value)}
                type="button"
              >
                <span className={`diagnostic-checkbox ${isSelected ? 'is-checked' : ''}`}>
                  {isSelected && <span className="diagnostic-check-icon">✓</span>}
                </span>
                <span className="diagnostic-option-text">{option.label}</span>
              </button>
            );
          })}
        </div>

        {/* Selected Tests — same chip style as collapsed preview */}
        {selectedTests?.length > 0 && (
          <div className="diagnostic-selected-section">
            <div className="diagnostic-section-label">Selected</div>
            <div className="diagnostic-selected-chips-row">
              {selectedTests.map((test, index) => (
                <span
                  key={test.id || test.name || index}
                  className="diagnostic-selected-chip"
                  onMouseEnter={() => setHoveredChip(index)}
                  onMouseLeave={() => setHoveredChip(null)}
                >
                  {test.name}
                  {hoveredChip === index && (
                    <i
                      className="fas fa-times chip-delete-icon"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (onRemoveTest) onRemoveTest(test);
                        else if (onToggleTest) onToggleTest(test);
                      }}
                      title="Remove"
                    />
                  )}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Common Tests Grid — click to add; search for anything else */}
        {displayedTests.length > 0 && (
          <div className="diagnostic-chips-container">
            <div className="diagnostic-chips-row">
              {displayedTests.map((test, index) => (
                <button
                  key={test?.id ? `chip-${test.id}` : `chip-${index}-${test?.name || ''}`}
                  className="diagnostic-chip"
                  onClick={() => onToggleTest?.(test)}
                  type="button"
                >
                  {test.name}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Search at bottom */}
        <div ref={searchRowRef} className="diagnostic-search-row" style={{ position: 'relative' }}>
          <Input
            className="diagnostic-search-input diagnostic-search--full"
            value={searchValue}
            onChange={(e) => {
              if (onSearchChange) onSearchChange(e.target.value);
              setShowSuggestions(true);
            }}
            onFocus={() => setShowSuggestions(true)}
            onKeyDown={(e) => { if (e.key === 'Enter') onSearchSubmit?.(e); }}
            placeholder="Search for test"
            prefix={<SearchOutlined className="diagnostic-search-icon" />}
          />
          {/* Search suggestions dropdown */}
          {showSuggestions && searchOptions?.length > 0 && searchValue && (
            <div className="diagnostic-search-suggestions">
              {searchOptions.map((option, index) => (
                <div
                  key={index}
                  className="diagnostic-suggestion-item"
                  onClick={() => {
                    if (onSearchSelect) onSearchSelect(option.value, option);
                    setShowSuggestions(false);
                  }}
                >
                  <span className="diagnostic-suggestion-text">{option.label || option.value}</span>
                  {option.isSelected && (
                    <span className="diagnostic-suggestion-badge">Added</span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </EMRAccordion>
  );
});

EMRDiagnosticTestsAccordion.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onToggle: PropTypes.func.isRequired,
  onClose: PropTypes.func,
  searchValue: PropTypes.string,
  onSearchChange: PropTypes.func,
  searchOptions: PropTypes.array,
  onSearchSelect: PropTypes.func,
  selectedGroups: PropTypes.array,
  onGroupsChange: PropTypes.func,
  groupOptions: PropTypes.array,
  testType: PropTypes.oneOf(['requested', 'next-visit']),
  onTestTypeChange: PropTypes.func,
  suggestedTests: PropTypes.array,
  onToggleTest: PropTypes.func,
  selectedTests: PropTypes.array,
  onPastHistory: PropTypes.func,
  onCreateGroup: PropTypes.func,
  createGroupButtonRef: PropTypes.oneOfType([PropTypes.func, PropTypes.object]),
  onSearchSubmit: PropTypes.func,
  onClearAll: PropTypes.func,
  onRemoveTest: PropTypes.func,
};

EMRDiagnosticTestsAccordion.defaultProps = {
  searchOptions: [],
  groupOptions: [],
  selectedGroups: [],
  testType: 'requested',
  suggestedTests: [],
  selectedTests: [],
};

export default EMRDiagnosticTestsAccordion;
