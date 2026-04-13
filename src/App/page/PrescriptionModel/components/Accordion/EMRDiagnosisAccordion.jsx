import React, { forwardRef } from "react";
import PropTypes from "prop-types";
import { Button, Input, Tag } from "antd";
import {
  HistoryOutlined,
  PlusOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import EMRAccordion from "./EMRAccordion";
import EMRAccordionHeader from "./EMRAccordionHeader";
import EMRGroupDropdown from "./EMRGroupDropdown";
import "./EMRDiagnosisAccordion.css";

const EMRDiagnosisAccordion = forwardRef(({
  isOpen,
  onToggle,
  onClose,
  selectedDiagnosis,
  onDiagnosisToggle,
  onClearAll,
  searchValue,
  onSearchChange,
  onSearchSubmit,
  searchOptions,
  onSearchSelect,
  onPastDiagnosis,
  onCreateGroup,
  diagnosisLoading,
  renderDiagnosisTags,
  renderDiagnosisSuggestionTags,
  onDiagnosisSelect,
  selectedGroup,
  onGroupChange,
  groupOptions,
}, ref) => {
  const headerActions = (
    <>
      <Button className="diagnosis-action-btn" onClick={onPastDiagnosis}>
        <HistoryOutlined />
        <span>Past Complaints</span>
      </Button>
      <Button className="diagnosis-action-btn" onClick={onCreateGroup}>
        <PlusOutlined />
        <span>Create Group</span>
      </Button>
    </>
  );

  const collapsedActions = selectedDiagnosis?.length > 0 ? (
    <Button
      className="diagnosis-clear-all-btn"
      icon={<i className="fas fa-eraser" />}
      onClick={(e) => {
        e.stopPropagation();
        onClearAll?.();
      }}
    >
      Clear all
    </Button>
  ) : null;

  const collapsedSummary = selectedDiagnosis?.length > 0 ? (
    <div className="diagnosis-collapsed-content">
      <div className="diagnosis-collapsed-chips">
        {selectedDiagnosis?.map((each, index) => {
          const label = each?.symptomes || each?.value || each?.name || each?.label || '';
          const id = each?.id ?? label;
          return (
            <Tag
              key={`${id}-${index}`}
              className="diagnosis-collapsed-chip"
              closable
              onClose={(e) => {
                e.preventDefault();
                onDiagnosisToggle?.(each);
              }}
            >
              {label || 'Unknown'}
            </Tag>
          );
        })}
      </div>
    </div>
  ) : null;

  return (
    <EMRAccordion
      ref={ref}
      sectionId="diagnosis"
      variant="diagnosis"
      isOpen={isOpen}
      onToggle={onToggle}
      header={
        <EMRAccordionHeader
          title="Diagnosis"
          icon={<span className="diagnosis-accent-bar" />}
          isOpen={isOpen}
          onClose={onClose}
          actions={headerActions}
          collapsedSummary={collapsedSummary}
          collapsedActions={collapsedActions}
          showCloseButton={true}
          closeButtonClass="medical-history-close-btn"
          customTitleClass="diagnosis-title"
        />
      }
      collapsedContent={collapsedSummary}
    >
      <div className="diagnosis-open-panel">
        <div className="diagnosis-search-row">
          <Input
            className="diagnosis-search-input"
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
            onPressEnter={onSearchSubmit}
            placeholder="Search by name/number"
            prefix={<SearchOutlined className="diagnosis-search-icon" />}
          />
          <EMRGroupDropdown
            options={groupOptions}
            selectedGroups={selectedGroup ? [selectedGroup] : []}
            onChange={(groups) => onGroupChange(groups[0] || null)}
            placeholder="Select Groups"
            className="diagnosis-group-dropdown"
          />
        </div>

        <div className="diagnosis-chips-container">
          {renderDiagnosisTags()}
          {renderDiagnosisSuggestionTags()}
        </div>
      </div>
    </EMRAccordion>
  );
});

EMRDiagnosisAccordion.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onToggle: PropTypes.func.isRequired,
  onClose: PropTypes.func,
  selectedDiagnosis: PropTypes.array,
  onDiagnosisToggle: PropTypes.func,
  onClearAll: PropTypes.func,
  searchValue: PropTypes.string,
  onSearchChange: PropTypes.func,
  onSearchSubmit: PropTypes.func,
  searchOptions: PropTypes.array,
  onSearchSelect: PropTypes.func,
  onPastDiagnosis: PropTypes.func,
  onCreateGroup: PropTypes.func,
  diagnosisLoading: PropTypes.bool,
  renderDiagnosisTags: PropTypes.func,
  renderDiagnosisSuggestionTags: PropTypes.func,
  onDiagnosisSelect: PropTypes.func,
  selectedGroup: PropTypes.string,
  onGroupChange: PropTypes.func,
  groupOptions: PropTypes.array,
};

EMRDiagnosisAccordion.defaultProps = {
  searchValue: "",
  selectedGroup: null,
  groupOptions: [],
  selectedDiagnosis: [],
};

EMRDiagnosisAccordion.displayName = "EMRDiagnosisAccordion";

export default EMRDiagnosisAccordion;
