import React, { forwardRef } from "react";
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
import "./EMRFindingsAccordion.css";

const EMRFindingsAccordion = forwardRef(({
  isOpen,
  onToggle,
  onClose,
  searchValue,
  onSearchChange,
  onSearchSubmit,
  selectedGroup,
  onGroupChange,
  groupOptions,
  selectedFindings,
  onFindingToggle,
  findingOptions,
  onPastFindings,
  onCreateGroup,
  onClearAll,
}, ref) => {
  const headerActions = (
    <>
      <Input
        className="findings-search-input findings-search-input--header"
        value={searchValue}
        onChange={(e) => onSearchChange(e.target.value)}
        onPressEnter={onSearchSubmit}
        placeholder="Findings"
        prefix={<SearchOutlined className="findings-search-icon" />}
      />
      <Button className="findings-action-btn" onClick={onPastFindings}>
        <HistoryOutlined />
        <span>Past Findings</span>
      </Button>
      <Button className="findings-action-btn" onClick={onCreateGroup}>
        <PlusOutlined />
        <span>Create Group</span>
      </Button>
    </>
  );

  const collapsedActions = selectedFindings?.length > 0 ? (
    <Button
      className="findings-clear-all-btn"
      icon={<i className="fas fa-eraser" />}
      onClick={(e) => {
        e.stopPropagation();
        onClearAll?.();
      }}
    >
      Clear all
    </Button>
  ) : null;

  const collapsedSummary = selectedFindings?.length > 0 ? (
    <div className="findings-collapsed-content">
      <div className="findings-collapsed-chips">
        {selectedFindings?.map((finding, index) => (
          <span key={index} className="findings-collapsed-chip">
            {finding}
          </span>
        ))}
      </div>
    </div>
  ) : null;

  return (
    <EMRAccordion
      ref={ref}
      sectionId="findings"
      variant="findings"
      isOpen={isOpen}
      onToggle={onToggle}
      header={
        <EMRAccordionHeader
          title="Findings"
          icon={<span className="findings-accent-bar" />}
          isOpen={isOpen}
          onClose={onClose}
          actions={headerActions}
          collapsedSummary={collapsedSummary}
          collapsedActions={collapsedActions}
          showCloseButton={true}
          closeButtonClass="medical-history-close-btn"
          customTitleClass="findings-title"
        />
      }
      collapsedContent={collapsedSummary}
    >
      <div className="findings-open-panel">
        <div className="findings-groups-row">
          <EMRGroupDropdown
            options={groupOptions}
            selectedGroups={selectedGroup ? [selectedGroup] : []}
            onChange={(groups) => onGroupChange(groups[0] || null)}
            placeholder="Select Groups"
            className="findings-group-dropdown findings-group-dropdown--full"
          />
        </div>

        <div className="findings-chips-container">
          <div className="findings-chips-row">
            {findingOptions?.map((finding, index) => {
              const isSelected = selectedFindings?.includes(finding);
              return (
                <button
                  key={index}
                  className={`findings-chip ${isSelected ? "is-selected" : ""}`}
                  onClick={() => onFindingToggle(finding)}
                  type="button"
                >
                  {finding}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </EMRAccordion>
  );
});

EMRFindingsAccordion.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onToggle: PropTypes.func.isRequired,
  onClose: PropTypes.func,
  searchValue: PropTypes.string,
  onSearchChange: PropTypes.func,
  onSearchSubmit: PropTypes.func,
  selectedGroup: PropTypes.string,
  onGroupChange: PropTypes.func,
  groupOptions: PropTypes.array,
  selectedFindings: PropTypes.array,
  onFindingToggle: PropTypes.func,
  findingOptions: PropTypes.array,
  onPastFindings: PropTypes.func,
  onCreateGroup: PropTypes.func,
  onClearAll: PropTypes.func,
};

EMRFindingsAccordion.defaultProps = {
  searchValue: "",
  selectedGroup: null,
  groupOptions: [],
  selectedFindings: [],
  findingOptions: [
    "Abdominal aortic aneurysm (aaa)",
    "Background Headache",
    "Cardiomyopathy",
    "Broken or missing teeth",
    "Stomach pain",
    "Feevr",
    "Jaundice in newborn",
    "Joint pain",
    "Dengue Fever",
    "Abdominal aortic aneurysm",
    "Cold intolerance",
    "Prolonged fever",
  ],
};

export default EMRFindingsAccordion;
