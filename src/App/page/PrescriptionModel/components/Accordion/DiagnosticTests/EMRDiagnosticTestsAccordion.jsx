/**
 * EMRDiagnosticTestsAccordion - Diagnostic Tests accordion matching Figma design
 * 
 * Orange accent variant with search, group selection, radio buttons, and suggested tests chips
 */

import React, { forwardRef } from "react";
import PropTypes from "prop-types";
import { Button, AutoComplete } from "antd";
import {
  FileTextOutlined,
  PlusOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import EMRAccordion from "../EMRAccordion/EMRAccordion";
import EMRAccordionHeader from "../EMRAccordion/EMRAccordionHeader";
import EMRAccordionChipGroup from "../EMRAccordion/EMRAccordionChipGroup";
import EMRGroupDropdown from "../GroupDropdown/EMRGroupDropdown";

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
}, ref) => {
  const headerActions = (
    <>
      <Button
        className="diagnostic-action-btn diagnostic-action-btn--outline"
        onClick={onPastHistory}
        icon={<FileTextOutlined />}
      >
        Past History
      </Button>
      <Button
        className="diagnostic-action-btn diagnostic-action-btn--outline"
        onClick={onCreateGroup}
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
      <Button
        className="diagnostic-primary-btn"
        shape="circle"
        onClick={onToggle}
      />
    </>
  );

  const collapsedSummary = selectedTests?.length > 0 ? (
    <div className="diagnostic-collapsed-summary">
      {selectedTests.slice(0, 3).map((test, i) => (
        <span key={i} className="diagnostic-summary-pill">
          {test.name}
        </span>
      ))}
      {selectedTests.length > 3 && (
        <span className="diagnostic-summary-more">
          +{selectedTests.length - 3} more
        </span>
      )}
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
          collapsedSummary={collapsedSummary}
          showCloseButton={false}
          customTitleClass="diagnostic-title"
        />
      }
      collapsedContent={collapsedSummary}
    >
      <div className="diagnostic-open-panel">
        {/* Test Type Options */}
        <div className="diagnostic-section-label">
          Select one from the below option
        </div>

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

        {/* Suggested Tests */}
        {suggestedTests?.length > 0 && (
          <EMRAccordionChipGroup
            items={suggestedTests}
            selectedItems={selectedTests}
            onToggle={onToggleTest}
            getKey={(item) => item.id || item.name}
            getLabel={(item) => item.name}
            className="diagnostic-suggested-tests"
            showHeader={false}
          />
        )}

        {/* Search at bottom */}
        <div className="diagnostic-search-row">
          <AutoComplete
            className="diagnostic-search diagnostic-search--full"
            value={searchValue}
            options={searchOptions}
            onSelect={onSearchSelect}
            onChange={onSearchChange}
            placeholder="Search for test"
          >
            <div className="diagnostic-search-input-wrapper">
              <SearchOutlined className="diagnostic-search-icon" />
              <input
                type="text"
                className="diagnostic-search-input"
                placeholder="Search for test"
                value={searchValue}
                onChange={(e) => onSearchChange(e.target.value)}
              />
            </div>
          </AutoComplete>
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
