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
import { message, Button, Input, Spin } from "antd";
import {
  HistoryOutlined,
  PlusOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import EMRAccordion from "../EMRAccordion/EMRAccordion";
import EMRAccordionHeader from "../EMRAccordion/EMRAccordionHeader";
import EMRGroupDropdown from "../GroupDropdown/EMRGroupDropdown";
import EMRSuggestionChips from "../EMRSuggestionChips";
import EMRCrossRecommendChips from "../EMRCrossRecommendChips";
import HighlightedText from "../../HighlightedText";
import { addEmrTrainingData } from "../../../../../services/emrTrainingDataService";
import { createDiagnosticTestItem } from "../../../../../services/diagnosticTestsService";

// No fallback list used - we rely strictly on backend ML suggestions and catalog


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
  onSearchFocus,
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
  onGroupDropdownOpen,
  crossRecommended = [],
  crossOthers = [],
  doctorId,
  patientId,
}, ref) => {
  const searchRowRef = useRef(null);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [hoveredChip, setHoveredChip] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const [isAdding, setIsAdding] = useState(false);

  // Reset category filter when accordion closes
  useEffect(() => {
    if (!isOpen) setSelectedCategory('all');
  }, [isOpen]);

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

  // Resolve the test-type options (backend catalog or fallback)
  const resolvedTestTypes = testTypeOptions?.length > 0 ? testTypeOptions : DEFAULT_TEST_TYPES;

  // Resolve the chip source: prefer suggestedTests -> catalogTests -> emrSuggestions
  const sourceTests = useMemo(() => {
    if (suggestedTests?.length > 0) return suggestedTests;
    if (catalogTests?.length > 0) return catalogTests;
    if (emrSuggestions?.length > 0) return emrSuggestions.map(s => ({ id: s.id, name: s.label, category_id: s.category || 'other' }));
    return [];
  }, [suggestedTests, catalogTests, emrSuggestions]);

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

  const handleAddAsNew = async () => {
    if (!searchValue || !searchValue.trim()) return;
    const value = searchValue.trim();
    setIsAdding(true);
    try {
      const res = await addEmrTrainingData('diagnostic_tests', value);
      if (res.success) {
        message.success(res.message || "Added successfully.");
        // Add the new item to diagnostic tests
        await createDiagnosticTestItem(doctorId, { name: value, patient_id: patientId });
        // Use the existing selection logic
        if (onSearchSelect) {
          // The component expects onSearchSelect(value, option)
          onSearchSelect(value, { value, label: value });
          setShowSuggestions(false);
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
        onOpen={onGroupDropdownOpen}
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
        {/* Selected tests shown inside open panel for instant feedback */}
        {selectedTests?.length > 0 && (
          <div className="diagnostic-selected-row">
            {selectedTests.map((test, idx) => (
              <span
                key={test?.id ? `sel-${test.id}` : `sel-${idx}`}
                className="diagnostic-collapsed-chip"
                onClick={(e) => {
                  e.stopPropagation();
                  if (onRemoveTest) onRemoveTest(test);
                  else if (onToggleTest) onToggleTest(test);
                }}
                title="Click to remove"
              >
                {test.name}
                <i className="fas fa-times" style={{ fontSize: 11, opacity: 0.6, marginLeft: 4 }} />
              </span>
            ))}
          </div>
        )}
        <EMRCrossRecommendChips
          recommended={crossRecommended}
          onSelect={(s) => onToggleTest({ id: s.id, name: s.label })}
          selectedItems={(selectedTests || []).map(t => t.name)}
        />

        {/* Search at bottom */}
        <div ref={searchRowRef} className="diagnostic-search-row" style={{ position: 'relative' }}>
          <Input
            className="diagnostic-search-input diagnostic-search--full"
            value={searchValue}
            onChange={(e) => {
              if (onSearchChange) onSearchChange(e.target.value);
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
                } else if (onSearchSubmit) {
                  onSearchSubmit(e);
                }
              } else if (e.key === 'Escape') {
                setShowSuggestions(false);
              }
            }}
            placeholder="Search for test"
            prefix={<SearchOutlined className="diagnostic-search-icon" />}
          />
          {/* Search suggestions dropdown */}
          {showSuggestions && searchOptions?.length > 0 && (
            <div className="diagnostic-search-suggestions">
              {searchOptions.map((option, index) => {
                const confidence = option.data?.confidence ?? option.confidence;
                const parsedConf = typeof confidence === 'string' ? parseFloat(confidence.replace(/[^0-9.]/g, '')) : confidence;
                const confPercent = parsedConf !== undefined && parsedConf !== null && !isNaN(parsedConf)
                  ? `${Math.round(parsedConf > 1 ? parsedConf : parsedConf * 100)}%`
                  : null;
                return (
                <div
                  key={index}
                  className="diagnostic-suggestion-item"
                  style={{ backgroundColor: highlightedIndex === index ? '#f0f5ff' : undefined }}
                  onClick={() => {
                    if (onSearchSelect) onSearchSelect(option.value, option);
                    setShowSuggestions(false);
                  }}
                >
                  <span className="diagnostic-suggestion-text">
                    <HighlightedText text={option.label || option.value} highlight={searchValue} />
                  </span>
                  {option.data?.category_name && (
                    <span className="diagnostic-suggestion-category">{option.data.category_name}</span>
                  )}
                  {confPercent && (
                    <span className="emr-suggestion-confidence" style={{ marginLeft: 'auto', marginRight: '10px' }}>
                      {confPercent}
                    </span>
                  )}
                  {option.isSelected && (
                    <span className="diagnostic-suggestion-badge" style={confPercent ? {} : { marginLeft: 'auto' }}>Added</span>
                  )}
                </div>
              )})}
            </div>
          )}
          {/* Empty state */}
          {showSuggestions && searchOptions?.length === 0 && searchValue?.length > 0 && (
            <div className="diagnostic-search-suggestions">
              <div
                className="diagnostic-suggestion-item"
                style={{
                  color: '#f97316',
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
                <span className="diagnostic-suggestion-text">
                  {isAdding ? 'Adding...' : `Add "${searchValue}" as new`}
                </span>
              </div>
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
  onSearchFocus: PropTypes.func,
  onGroupDropdownOpen: PropTypes.func,
  doctorId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  patientId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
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
