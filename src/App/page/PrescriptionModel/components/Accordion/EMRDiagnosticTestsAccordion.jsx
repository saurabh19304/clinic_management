import React from "react";
import PropTypes from "prop-types";
import { Button, Input, Select, AutoComplete, Radio } from "antd";
import {
  CalendarOutlined,
  CloseOutlined,
  SearchOutlined,
  DownOutlined,
} from "@ant-design/icons";
import EMRAccordion from "./EMRAccordion";
import EMRAccordionHeader from "./EMRAccordionHeader";
import EMRAccordionChipGroup from "./EMRAccordionChipGroup";

/**
 * EMRDiagnosticTestsAccordion - Diagnostic Tests accordion matching Figma design
 * 
 * Orange accent variant with search, group selection, radio buttons, and suggested tests chips
 */
const EMRDiagnosticTestsAccordion = ({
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
  onPastInvestigate,
  onCreateGroup,
  onCalendarClick,
  ref,
}) => {
  const headerActions = (
    <>
      <Button
        className="diagnostic-action-btn"
        onClick={onPastInvestigate}
      >
        Past Investigate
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
        icon={<CloseOutlined />}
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
        {/* Search Row */}
        <div className="diagnostic-search-row">
          <AutoComplete
            className="diagnostic-search"
            value={searchValue}
            options={searchOptions}
            onSelect={onSearchSelect}
            onChange={onSearchChange}
            placeholder="Search for test"
            prefix={<SearchOutlined className="diagnostic-search-icon" />}
          />
          
          <Select
            className="diagnostic-groups-select"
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

        {/* Radio Buttons */}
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

        {/* Suggested Tests - stays in place, changes color when selected */}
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
};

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
  onPastInvestigate: PropTypes.func,
  onCreateGroup: PropTypes.func,
  onCalendarClick: PropTypes.func,
  ref: PropTypes.object,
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
