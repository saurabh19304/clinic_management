import React, { forwardRef } from "react";
import PropTypes from "prop-types";
import { Button, Input } from "antd";
import {
  HistoryOutlined,
  PlusOutlined,
  SettingOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import EMRAccordion from "./EMRAccordion";
import EMRAccordionHeader from "./EMRAccordionHeader";
import EMRGroupDropdown from "./EMRGroupDropdown";
import "./EMRComplaintsAccordion.css";

const EMRComplaintsAccordion = forwardRef(({
  isOpen,
  onToggle,
  onClose,
  searchValue,
  onSearchChange,
  onSearchSubmit,
  selectedGroup,
  onGroupChange,
  groupOptions,
  selectedComplaints,
  onComplaintToggle,
  complaintOptions,
  onPastComplaints,
  onCreateGroup,
  onSettingsClick,
  onClearAll,
  enableSymptomPopup,
}, ref) => {
  const headerActions = (
    <>
      <Input
        className="complaints-search-input complaints-search-input--header"
        value={searchValue}
        onChange={(e) => onSearchChange(e.target.value)}
        onPressEnter={onSearchSubmit}
        placeholder="Search Complaints or enter new one"
        prefix={<SearchOutlined className="complaints-search-icon" />}
      />
      <Button className="complaints-action-btn" onClick={onPastComplaints}>
        <HistoryOutlined />
        <span>Past Complaints</span>
      </Button>
      <Button className="complaints-action-btn" onClick={onCreateGroup}>
        <PlusOutlined />
        <span>Create Group</span>
      </Button>
      <Button
        type="default"
        className={`complaints-settings-btn ${enableSymptomPopup ? "active" : ""}`}
        shape="circle"
        onClick={onSettingsClick}
        aria-label="Toggle severity popup"
      >
        <SettingOutlined />
      </Button>
    </>
  );

  const collapsedActions = selectedComplaints?.length > 0 ? (
    <Button
      className="complaints-clear-all-btn"
      icon={<i className="fas fa-eraser" />}
      onClick={(e) => {
        e.stopPropagation();
        onClearAll?.();
      }}
    >
      Clear all
    </Button>
  ) : null;

  const collapsedSummary = selectedComplaints?.length > 0 ? (
    <div className="complaints-collapsed-content">
      <div className="complaints-collapsed-chips">
        {selectedComplaints?.map((complaint, index) => (
          <span key={index} className="complaints-collapsed-chip">
            {complaint}
          </span>
        ))}
      </div>
    </div>
  ) : null;

  return (
    <EMRAccordion
      ref={ref}
      sectionId="complaints"
      variant="complaints"
      isOpen={isOpen}
      onToggle={onToggle}
      header={
        <EMRAccordionHeader
          title="Complaints"
          icon={<span className="complaints-accent-bar" />}
          isOpen={isOpen}
          onClose={onClose}
          actions={headerActions}
          collapsedSummary={collapsedSummary}
          collapsedActions={collapsedActions}
          showCloseButton={true}
          closeButtonClass="medical-history-close-btn"
          customTitleClass="complaints-title"
        />
      }
      collapsedContent={collapsedSummary}
    >
      <div className="complaints-open-panel">
        <div className="complaints-groups-row">
          <EMRGroupDropdown
            options={groupOptions}
            selectedGroups={selectedGroup ? [selectedGroup] : []}
            onChange={(groups) => onGroupChange(groups[0] || null)}
            placeholder="Select Group"
            className="complaints-group-dropdown complaints-group-dropdown--full"
          />
        </div>

        {complaintOptions?.length > 0 && (
          <div className="complaints-chips-container">
            <div className="complaints-chips-row">
              {complaintOptions?.map((complaint, index) => {
                const isSelected = selectedComplaints?.includes(complaint);
                return (
                  <button
                    key={index}
                    className={`complaints-chip ${isSelected ? "is-selected" : ""}`}
                    onClick={() => onComplaintToggle(complaint)}
                    type="button"
                  >
                    {complaint}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </EMRAccordion>
  );
});

EMRComplaintsAccordion.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onToggle: PropTypes.func.isRequired,
  onClose: PropTypes.func,
  searchValue: PropTypes.string,
  selectedComplaints: PropTypes.array,
  onComplaintToggle: PropTypes.func,
  complaintOptions: PropTypes.array,
  onSearchChange: PropTypes.func,
  onSearchSubmit: PropTypes.func,
  selectedGroup: PropTypes.string,
  onGroupChange: PropTypes.func,
  groupOptions: PropTypes.array,
  onPastComplaints: PropTypes.func,
  onCreateGroup: PropTypes.func,
  onSettingsClick: PropTypes.func,
  onClearAll: PropTypes.func,
  enableSymptomPopup: PropTypes.bool,
};

EMRComplaintsAccordion.defaultProps = {
  searchValue: "",
  selectedGroup: null,
  groupOptions: [],
  selectedComplaints: [],
  complaintOptions: [
    "Medical Problems",
    "Background Headache",
    "Cardiomyopathy",
    "Broken or missing teeth",
    "Stomach pain",
    "Fever",
    "Jaundice in newborn",
    "Joint pain",
    "Dengue Fever",
    "Abdominal aortic aneurysm",
    "Cold intolerance",
    "Prolonged fever",
  ],
  enableSymptomPopup: false,
};

export default EMRComplaintsAccordion;
