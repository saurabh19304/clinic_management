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
 * - service           : The current service context (e.g., 'radiology', 'pathology')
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
  onDeleteGroup,
  onSearchFocus,
  testType,
  onTestTypeChange,
  testTypeOptions,
  onUpdateTestType,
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
  service, // <-- NEW: service field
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
    if (emrSuggestions?.length > 0) return emrSuggestions.map(s => ({ 
      id: s.id, 
      name: s.label, 
      category_id: s.category || 'other',
      service: s.service || service // <-- Attach service to fallback suggestions
    }));
    return [];
  }, [suggestedTests, catalogTests, emrSuggestions, service]);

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
      addEmrTrainingData('diagnostic_tests', value).catch(() => {});
      if (doctorId) {
        createDiagnosticTestItem(doctorId, { name: value, patient_id: patientId, service, test_type: testType }).catch(() => {});
      }
      if (onSearchSelect) {
        onSearchSelect(value, { value, label: value, service, test_type: testType || 'requested', data: { name: value, service, test_type: testType || 'requested' } });
      }
      onSearchChange?.('');
      setShowSuggestions(false);
      message.success(`Added "${value}" as new diagnostic test.`);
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
        Past Diagnostic Test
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
        onDeleteGroup={onDeleteGroup}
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

  // Collapsed chips preview with Test Type badge
  const collapsedContent = selectedTests?.length > 0 ? (
    <div className="diagnostic-collapsed-content">
      <div className="diagnostic-collapsed-chips">
        {selectedTests.map((test, index) => {
          const curType = test?.test_type || testType || 'requested';
          const curTypeObj = resolvedTestTypes.find(t => t.id === curType) || resolvedTestTypes[0];
          return (
            <span
              key={test?.id ? `collapsed-${test.id}` : `collapsed-${index}-${test?.name || ''}`}
              className="diagnostic-collapsed-chip"
              onMouseEnter={() => setHoveredChip(index)}
              onMouseLeave={() => setHoveredChip(null)}
              onClick={(e) => e.stopPropagation()}
              style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}
            >
              <span>{test.name}</span>
              <span
                style={{
                  fontSize: '10px',
                  fontWeight: 600,
                  padding: '1px 5px',
                  borderRadius: '4px',
                  backgroundColor: '#fff7ed',
                  color: '#ea580c',
                  border: '1px solid #fed7aa',
                }}
              >
                {curTypeObj?.name || 'Tests Requested'}
              </span>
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
          );
        })}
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
        {/* Test Type selector bar */}
        <div
          className="diagnostic-test-type-toolbar"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '2px 0 8px 0',
            flexWrap: 'wrap',
          }}
        >
          <span style={{ fontSize: '12px', fontWeight: 600, color: '#475569' }}>Test Type:</span>
          <div
            style={{
              display: 'inline-flex',
              background: '#f1f5f9',
              borderRadius: '6px',
              padding: '2px',
              gap: '2px',
            }}
          >
            {resolvedTestTypes.map((type) => {
              const isActive = (testType || 'requested') === type.id;
              return (
                <button
                  key={type.id}
                  type="button"
                  onClick={() => onTestTypeChange?.(type.id)}
                  style={{
                    padding: '3px 10px',
                    fontSize: '12px',
                    fontWeight: isActive ? 600 : 500,
                    color: isActive ? '#f97316' : '#64748b',
                    backgroundColor: isActive ? '#fff' : 'transparent',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    boxShadow: isActive ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                    transition: 'all 0.15s ease',
                  }}
                >
                  {type.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected tests shown inside open panel with Test Type field/selector */}
        {selectedTests?.length > 0 && (
          <div className="diagnostic-selected-row">
            {selectedTests.map((test, idx) => {
              const curType = test?.test_type || testType || 'requested';
              const curTypeObj = resolvedTestTypes.find(t => t.id === curType) || resolvedTestTypes[0];
              return (
                <span
                  key={test?.id ? `sel-${test.id}` : `sel-${idx}`}
                  className="diagnostic-collapsed-chip diagnostic-selected-chip--with-type"
                  style={{ cursor: "default", display: "inline-flex", alignItems: "center", gap: "6px" }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <span style={{ fontWeight: 500 }}>{test.name}</span>
                  
                  {/* Test Type selector dropdown */}
                  <select
                    className="diagnostic-chip-type-select"
                    value={curType}
                    onChange={(e) => {
                      e.stopPropagation();
                      onUpdateTestType?.(test, e.target.value);
                    }}
                    style={{
                      fontSize: '11px',
                      fontWeight: 600,
                      padding: '1px 6px',
                      borderRadius: '10px',
                      border: '1px solid #fed7aa',
                      backgroundColor: '#fff7ed',
                      color: '#ea580c',
                      cursor: 'pointer',
                      outline: 'none',
                    }}
                    title="Change Test Type"
                  >
                    {resolvedTestTypes.map(opt => (
                      <option key={opt.id} value={opt.id}>
                        {opt.name}
                      </option>
                    ))}
                  </select>

                  <i
                    className="fas fa-times"
                    style={{ fontSize: 11, opacity: 0.8, cursor: "pointer" }}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (onRemoveTest) onRemoveTest(test);
                      else if (onToggleTest) onToggleTest(test);
                    }}
                    title="Delete"
                  />
                </span>
              );
            })}
          </div>
        )}
        <EMRCrossRecommendChips
          recommended={crossRecommended}
          onSelect={(s) => onToggleTest({ id: s.id, name: s.label, service: s.service || service, test_type: testType || 'requested' })} // <-- Included service & test_type
          selectedItems={(selectedTests || []).map(t => t.name)}
        />

        {/* Search at bottom */}
        <div ref={searchRowRef} className="diagnostic-search-row" style={{ position: 'relative' }}>
          <Input
            className="diagnostic-search-input diagnostic-search--full"
            value={searchValue}
            onChange={(e) => {
              const val = e.target.value;
              if (onSearchChange) onSearchChange(val);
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
                  e.preventDefault();
                  onSearchSubmit(searchValue);
                  setShowSuggestions(false);
                }
              } else if (e.key === 'Escape') {
                setShowSuggestions(false);
              }
            }}
            placeholder="Search for test"
            maxLength={60}
            prefix={<SearchOutlined className="diagnostic-search-icon" />}
          />
          
          {/* Search suggestions dropdown */}
          {showSuggestions && Boolean(searchValue?.trim()?.length >= 1) && searchOptions?.length > 0 && (
            <div className="diagnostic-search-suggestions">
              {searchOptions.map((option, index) => {
                const confidence = option.data?.confidence ?? option.confidence;
                const parsedConf = typeof confidence === 'string' ? parseFloat(confidence.replace(/[^0-9.]/g, '')) : confidence;
                const confPercent = parsedConf !== undefined && parsedConf !== null && !isNaN(parsedConf)
                  ? `${Math.round(parsedConf > 1 ? parsedConf : parsedConf * 100)}%`
                  : null;
                
                // Resolve service from option or nested data
                const displayService = option.service || option.data?.service;

                return (
                <div
                  key={index}
                  className="diagnostic-suggestion-item"
                  style={{ 
                    backgroundColor: highlightedIndex === index ? '#f0f5ff' : undefined,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}
                  onMouseEnter={() => setHighlightedIndex(index)}
                  onClick={() => {
                    if (onSearchSelect) onSearchSelect(option.value, option);
                    setShowSuggestions(false);
                  }}
                >
                  <span className="diagnostic-suggestion-text" style={{ flex: 1 }}>
                    <HighlightedText text={option.label || option.value} highlight={searchValue} />
                  </span>
                  
                  {option.data?.category_name && (
                    <span className="diagnostic-suggestion-category" style={{ fontSize: '12px', color: '#666' }}>
                      {option.data.category_name}
                    </span>
                  )}
                  
                  {/* NEW: Display Service Type Badge */}
                  {displayService && (
                    <span 
                      className="diagnostic-suggestion-service"
                      style={{ 
                        color: '#f97316', // Orange accent
                        fontSize: '11px',
                        fontWeight: 600,
                        backgroundColor: '#fff7ed',
                        padding: '2px 6px',
                        borderRadius: '4px',
                        textTransform: 'capitalize',
                        whiteSpace: 'nowrap'
                      }}
                    >
                      {displayService}
                    </span>
                  )}

                  {confPercent && (
                    <span className="emr-suggestion-confidence" style={{ marginLeft: 'auto', marginRight: '10px', fontSize: '12px', color: '#888' }}>
                      {confPercent}
                    </span>
                  )}
                  {option.isSelected && (
                    <span className="diagnostic-suggestion-badge" style={confPercent ? {} : { marginLeft: 'auto' }}>Added</span>
                  )}
                </div>
              )})}
              {searchValue?.trim().length > 0 && !searchOptions.some(o => (o.label || o.value || o.name || '').toLowerCase().trim() === searchValue.toLowerCase().trim()) && (
                <div
                  className="diagnostic-suggestion-item"
                  style={{
                    color: '#EA580C',
                    backgroundColor: '#FFF7ED',
                    borderTop: '1px solid #FFEDD5',
                    cursor: isAdding ? 'not-allowed' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    fontWeight: 600,
                    opacity: isAdding ? 0.6 : 1,
                    padding: '8px 12px'
                  }}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    if (!isAdding) handleAddAsNew();
                  }}
                >
                  <PlusOutlined style={{ fontSize: '13px', color: '#EA580C' }} />
                  <span className="diagnostic-suggestion-text">
                    {isAdding ? 'Adding...' : `Add "${searchValue.trim()}" as new Diagnostic Test`}
                  </span>
                  {service && (
                    <span 
                      style={{ 
                        fontSize: '11px',
                        fontWeight: 600,
                        backgroundColor: '#FFEDD5',
                        color: '#C2410C',
                        padding: '2px 6px',
                        borderRadius: '4px',
                        textTransform: 'capitalize',
                        marginLeft: 'auto'
                      }}
                    >
                      {service}
                    </span>
                  )}
                </div>
              )}
            </div>
          )}
          
          {/* Empty state */}
          {showSuggestions && searchOptions?.length === 0 && searchValue?.length > 0 && (
            <div className="diagnostic-search-suggestions">
              <div
                className="diagnostic-suggestion-item"
                style={{
                  color: '#EA580C',
                  backgroundColor: '#FFF7ED',
                  cursor: isAdding ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  gap: '8px',
                  fontWeight: 600,
                  opacity: isAdding ? 0.6 : 1,
                  padding: '10px 12px'
                }}
                onMouseDown={(e) => {
                  e.preventDefault(); // keep focus on input
                  if (!isAdding) handleAddAsNew();
                }}
              >
                <PlusOutlined style={{ fontSize: '14px', color: '#EA580C' }} />
                <span className="diagnostic-suggestion-text">
                  {isAdding ? 'Adding...' : `Add "${searchValue.trim()}" as new Diagnostic Test`}
                </span>
                
                {service && (
                  <span 
                    style={{ 
                      fontSize: '11px',
                      fontWeight: 600,
                      backgroundColor: '#FFEDD5',
                      color: '#C2410C',
                      padding: '2px 6px',
                      borderRadius: '4px',
                      textTransform: 'capitalize'
                    }}
                  >
                    {service}
                  </span>
                )}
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
  onDeleteGroup: PropTypes.func,
  testType: PropTypes.string,
  onTestTypeChange: PropTypes.func,
  testTypeOptions: PropTypes.arrayOf(PropTypes.shape({
    id: PropTypes.string.isRequired,
    name: PropTypes.string.isRequired,
  })),
  onUpdateTestType: PropTypes.func,
  catalogTests: PropTypes.array,
  catalogCategories: PropTypes.array,
  catalogLoading: PropTypes.bool,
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
  service: PropTypes.string, // <-- NEW: service prop type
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
  service: '', // <-- NEW: service default prop
};

export default EMRDiagnosticTestsAccordion;