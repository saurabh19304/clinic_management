/**
 * EMRDiagnosticTestsAccordion - Diagnostic Tests accordion matching Figma design
 *
 * Orange accent variant with search, group selection, radio buttons, and suggested tests chips.
 * Tests are loaded from the backend catalog (via catalogTests prop); the hardcoded list has been removed.
 *
 * Props:
 * - catalogTests      : Array of tests from the backend catalog (replaces DEFAULT_DIAGNOSTIC_TESTS)
 * - catalogCategories : Array of { id, name } category objects for the filter bar
 * - testTypeOptions   : Array of { id, name } objects from backend (replaces hardcoded 2-item list)
 * - onSearchSubmit    : Callback when user presses Enter in search input
 * - onClearAll        : Callback to clear all selected tests (collapsed state)
 * - onRemoveTest      : Callback to remove a specific test (takes precedence over onToggleTest)
 */

import React, { forwardRef, useState, useEffect, useRef, useMemo } from "react";
import PropTypes from "prop-types";
import { Button, Input, Spin } from "antd";
import {
  HistoryOutlined,
  PlusOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import EMRAccordion from "../EMRAccordion/EMRAccordion";
import EMRAccordionHeader from "../EMRAccordion/EMRAccordionHeader";
import EMRGroupDropdown from "../GroupDropdown/EMRGroupDropdown";
import EMRSuggestionChips from "../EMRSuggestionChips";

// Fallback list used only when the backend catalog has not yet loaded
const FALLBACK_DIAGNOSTIC_TESTS = [
  { id: 'fb_001', name: 'Complete blood count (CBC)',  category_id: 'routine' },
  { id: 'fb_002', name: 'Urine routine',               category_id: 'routine' },
  { id: 'fb_003', name: 'Blood glucose',               category_id: 'routine' },
  { id: 'fb_004', name: 'Kidney profile',              category_id: 'routine' },
  { id: 'fb_005', name: 'ECG',                         category_id: 'cardiac' },
  { id: 'fb_006', name: 'Echocardiography',            category_id: 'cardiac' },
  { id: 'fb_007', name: 'X-ray - PA view of chest',   category_id: 'imaging' },
  { id: 'fb_008', name: 'CT scan',                     category_id: 'imaging' },
  { id: 'fb_009', name: 'Lipid profile',               category_id: 'biochemistry' },
  { id: 'fb_010', name: 'Liver function test (LFT)',   category_id: 'biochemistry' },
  { id: 'fb_011', name: 'Serum creatinine',            category_id: 'biochemistry' },
  { id: 'fb_012', name: 'Thyroid function test',       category_id: 'endocrine' },
  { id: 'fb_013', name: 'HbA1c',                       category_id: 'endocrine' },
  { id: 'fb_014', name: 'Blood sugar, fasting',        category_id: 'endocrine' },
  { id: 'fb_015', name: 'Blood sugar, postprandial',   category_id: 'endocrine' },
  { id: 'fb_016', name: 'ALT/SGPT, serum',            category_id: 'biochemistry' },
  { id: 'fb_017', name: 'Triglycerides, serum',        category_id: 'biochemistry' },
  { id: 'fb_018', name: 'Lipid profile',               category_id: 'biochemistry' },
  { id: 'fb_019', name: 'Abdominal aortic aneurysm',   category_id: 'endocrine' },
  { id: 'fb_020', name: 'Apolipoprotein a1, serum',    category_id: 'biochemistry' },
];

const DEFAULT_TEST_TYPES = [
  { id: 'requested',  name: 'Tests Requested' },
  { id: 'next-visit', name: 'Test for next visit' },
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
  testTypeOptions,
  suggestedTests,
  catalogTests,
  catalogCategories,
  catalogLoading,
  onToggleTest,
  selectedTests,
  onPastHistory,
  onCreateGroup,
  createGroupButtonRef,
  onSearchSubmit,
  onClearAll,
  onRemoveTest,
  emrSuggestions,
}, ref) => {
  const searchRowRef = useRef(null);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const [hoveredChip, setHoveredChip] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Reset category filter when accordion closes
  useEffect(() => {
    if (!isOpen) setSelectedCategory('all');
  }, [isOpen]);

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

  // Resolve the test-type options (backend catalog or fallback)
  const resolvedTestTypes = testTypeOptions?.length > 0 ? testTypeOptions : DEFAULT_TEST_TYPES;

  // Resolve the chip source: prefer suggestedTests → catalogTests → FALLBACK
  const sourceTests = useMemo(() => {
    if (suggestedTests?.length > 0) return suggestedTests;
    if (catalogTests?.length > 0) return catalogTests;
    return FALLBACK_DIAGNOSTIC_TESTS;
  }, [suggestedTests, catalogTests]);

  // Build displayed chips: dedup against selected, apply category filter
  const displayedTests = useMemo(() => {
    const selectedNames = new Set(
      (selectedTests || []).map(t => (t?.name || '').toLowerCase())
    );
    const selectedIds = new Set(
      (selectedTests || []).filter(t => t?.id).map(t => t.id)
    );
    const isAlreadySelected = (t) =>
      selectedIds.has(t?.id) || selectedNames.has((t?.name || '').toLowerCase());

    let tests = sourceTests.filter(t => !isAlreadySelected(t));

    // Category filter (only applies when catalog is loaded)
    if (selectedCategory !== 'all' && catalogTests?.length > 0) {
      tests = tests.filter(t => t.category_id === selectedCategory || t.category === selectedCategory);
    }

    return tests;
  }, [sourceTests, selectedTests, selectedCategory, catalogTests]);

  const headerActions = (
    <>
      <Button
        className="diagnostic-action-btn diagnostic-action-btn--outline"
        onClick={(e) => { e.stopPropagation(); onPastHistory?.(); }}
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

  // Collapsed chips preview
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
        {/* EMR API Suggestions */}
        {emrSuggestions?.length > 0 && (
          <EMRSuggestionChips
            suggestions={emrSuggestions}
            onSelect={(suggestion) => {
              if (onSearchSelect) onSearchSelect(suggestion.label, { value: suggestion.label, data: { id: suggestion.id, name: suggestion.label, category_name: suggestion.category } });
            }}
            selectedItems={selectedTests?.map(t => t?.name || '') || []}
            sectionLabel="Suggestions"
          />
        )}

        {/* Test Type Options — from backend or fallback */}
        <div className="diagnostic-options-list">
          {resolvedTestTypes.map((option) => {
            const isSelected = testType === option.id;
            return (
              <button
                key={option.id}
                className={`diagnostic-option-row ${isSelected ? 'is-selected' : ''}`}
                onClick={() => onTestTypeChange(option.id)}
                type="button"
              >
                <span className={`diagnostic-checkbox ${isSelected ? 'is-checked' : ''}`}>
                  {isSelected && <span className="diagnostic-check-icon">✓</span>}
                </span>
                <span className="diagnostic-option-text">{option.name}</span>
              </button>
            );
          })}
        </div>

        {/* EMR API Suggestions */}
        {emrSuggestions?.length > 0 && (
          <EMRSuggestionChips
            suggestions={emrSuggestions}
            onSelect={(suggestion) => {
              if (onSearchSelect) onSearchSelect(suggestion.label, { value: suggestion.label, data: { id: suggestion.id, name: suggestion.label, category_name: suggestion.category } });
            }}
            selectedItems={selectedTests?.map(t => t?.name || '') || []}
            sectionLabel="Suggestions"
          />
        )}

        {/* Category Filter Bar — shown only when catalog has loaded */}
        {catalogCategories?.length > 0 && (
          <div className="diagnostic-category-filter">
            <button
              className={`diagnostic-category-btn ${selectedCategory === 'all' ? 'is-active' : ''}`}
              onClick={() => setSelectedCategory('all')}
              type="button"
            >
              All
            </button>
            {catalogCategories.map(cat => (
              <button
                key={cat.id}
                className={`diagnostic-category-btn ${selectedCategory === cat.id ? 'is-active' : ''}`}
                onClick={() => setSelectedCategory(cat.id)}
                type="button"
              >
                {cat.name}
              </button>
            ))}
          </div>
        )}

        {/* Selected Tests */}
        {selectedTests?.length > 0 && (
          <div className="diagnostic-selected-section">
            <div className="diagnostic-section-label">Selected</div>
            <div className="diagnostic-selected-chips-row">
              {selectedTests.map((test, index) => (
                <span
                  key={test.id || test.name || index}
                  className="diagnostic-selected-chip"
                  onMouseEnter={() => setHoveredChip(`sel-${index}`)}
                  onMouseLeave={() => setHoveredChip(null)}
                >
                  {test.name}
                  {hoveredChip === `sel-${index}` && (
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

        {/* Common Tests Chip Grid */}
        {catalogLoading ? (
          <div className="diagnostic-catalog-loading">
            <Spin size="small" />
            <span style={{ marginLeft: 8, fontSize: 12, color: '#94a3b8' }}>Loading tests…</span>
          </div>
        ) : displayedTests.length > 0 ? (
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
        ) : null}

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
                  {option.data?.category_name && (
                    <span className="diagnostic-suggestion-category">{option.data.category_name}</span>
                  )}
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

EMRDiagnosticTestsAccordion.displayName = 'EMRDiagnosticTestsAccordion';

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
  testType: PropTypes.string,
  onTestTypeChange: PropTypes.func,
  /** Backend-loaded test type options. Falls back to 2-item hardcoded list if empty. */
  testTypeOptions: PropTypes.arrayOf(PropTypes.shape({
    id: PropTypes.string.isRequired,
    name: PropTypes.string.isRequired,
  })),
  /** Backend-loaded categorised tests for the chip grid. Falls back to hardcoded list if empty. */
  catalogTests: PropTypes.array,
  /** Backend-loaded categories for the filter bar. */
  catalogCategories: PropTypes.array,
  /** Whether the catalog is currently loading (shows spinner instead of chips). */
  catalogLoading: PropTypes.bool,
  /** Legacy: smart-suggested tests (higher priority than catalogTests for chip display). */
  suggestedTests: PropTypes.array,
  onToggleTest: PropTypes.func,
  selectedTests: PropTypes.array,
  onPastHistory: PropTypes.func,
  onCreateGroup: PropTypes.func,
  createGroupButtonRef: PropTypes.oneOfType([PropTypes.func, PropTypes.object]),
  onSearchSubmit: PropTypes.func,
  onClearAll: PropTypes.func,
  onRemoveTest: PropTypes.func,
  emrSuggestions: PropTypes.array,
};

EMRDiagnosticTestsAccordion.defaultProps = {
  searchOptions: [],
  groupOptions: [],
  selectedGroups: [],
  testType: 'requested',
  testTypeOptions: [],
  catalogTests: [],
  catalogCategories: [],
  catalogLoading: false,
  suggestedTests: [],
  selectedTests: [],
  emrSuggestions: [],
};

export default EMRDiagnosticTestsAccordion;
