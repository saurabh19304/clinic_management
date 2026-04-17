/**
 * EMRDiagnosticTestsAccordion - Diagnostic Tests accordion matching Figma design
 * 
 * Orange accent variant with search, group selection, radio buttons, and suggested tests chips
 */

import React, { forwardRef } from "react";
import PropTypes from "prop-types";
import { Button, Select, AutoComplete, Radio } from "antd";
import {
  CalendarOutlined,
  MinusOutlined,
  SearchOutlined,
  DownOutlined,
} from "@ant-design/icons";
import EMRAccordion from "../EMRAccordion/EMRAccordion";
import EMRAccordionHeader from "../EMRAccordion/EMRAccordionHeader";
import EMRAccordionChipGroup from "../EMRAccordion/EMRAccordionChipGroup";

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
  onPastInvestigation,
  onCreateGroup,
  onCalendarClick,
}, ref) => {
  const headerActions = (
    <>
      <AutoComplete
        className="diagnostic-search diagnostic-search--header"
        value={searchValue}
        options={searchOptions}
        onSelect={onSearchSelect}
        onChange={onSearchChange}
        placeholder="Search for test"
        prefix={<SearchOutlined className="diagnostic-search-icon" />}
      />
      <Button
        className="diagnostic-action-btn"
        onClick={onPastInvestigation}
      >
        Past Investigation
      </Button>
      <Button
        className="diagnostic-action-btn"
        onClick={onCreateGroup}
      >
        Create Group
      </Button>
      <Button
        className="diagnostic-action-btn"
        shape="circle"
        icon={<CalendarOutlined />}
        onClick={onCalendarClick}
      />
      <Button
        className="diagnostic-close-btn"
        shape="circle"
        icon={<MinusOutlined />}
        onClick={onClose}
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
        {}
        <div className="diagnostic-groups-row">
          <Select
            className="diagnostic-groups-select diagnostic-groups-select--full"
            value={selectedGroups}
            onChange={onGroupsChange}
            placeholder="Select Groups"
            suffixIcon={<DownOutlined />}
            mode="multiple"
            maxTagCount={0}
            maxTagPlaceholder={() => `Select Groups`}
          >
            {groupOptions?.map((opt) => (
              <Select.Option key={opt.value} value={opt.value}>
                {opt.label}
              </Select.Option>
            ))}
          </Select>
        </div>

        {}
        <div className="diagnostic-radio-group">
          <Radio.Group
            value={testType}
            onChange={(e) => onTestTypeChange(e.target.value)}
            className="diagnostic-radio-buttons"
          >
            <Radio value="requested">Tests Requested</Radio>
            <Radio value="next-visit">Test for next visit</Radio>
          </Radio.Group>
        </div>

        {}
        {suggestedTests?.length > 0 && (
          <EMRAccordionChipGroup
            title="Suggested tests:"
            items={suggestedTests}
            selectedItems={selectedTests}
            onToggle={onToggleTest}
            getKey={(item) => item.id || item.name}
            getLabel={(item) => item.name}
            className="diagnostic-suggested-tests"
          />
        )}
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
  onPastInvestigation: PropTypes.func,
  onCreateGroup: PropTypes.func,
  onCalendarClick: PropTypes.func,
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
