import React, { forwardRef } from "react";
import PropTypes from "prop-types";
import { Button, Input, Tag, Tooltip } from "antd";
import {
  HistoryOutlined,
  PlusOutlined,
  SearchOutlined,
  CalendarOutlined,
  CloseOutlined,
  DragOutlined,
  DeleteOutlined,
} from "@ant-design/icons";
import EMRAccordion from "./EMRAccordion";
import EMRAccordionHeader from "./EMRAccordionHeader";
import EMRGroupDropdown from "./EMRGroupDropdown";
import "./EMRInvestigationAccordion.css";

const EMRInvestigationAccordion = forwardRef(({
  isOpen,
  onToggle,
  onClose,
  investigations,
  onInvestigationToggle,
  onClearAll,
  searchValue,
  onSearchChange,
  onSearchSubmit,
  searchOptions,
  onSearchSelect,
  onPastInvestigations,
  onCreateGroup,
  onSettingsClick,
  investigationLoading,
  selectedGroup,
  onGroupChange,
  groupOptions,
  renderInvestigationRows,
  addInvestigation,
  removeInvestigation,
  onOpenGroupModal,
}, ref) => {
  const headerActions = isOpen ? (
    <>
      <Button className="investigation-action-btn" onClick={onPastInvestigations}>
        <HistoryOutlined />
        <span>Past History</span>
      </Button>
      <Button className="investigation-action-btn" onClick={onCreateGroup}>
        <PlusOutlined />
        <span>Create Group</span>
      </Button>
      <EMRGroupDropdown
        options={groupOptions}
        selectedGroups={selectedGroup ? [selectedGroup] : []}
        onChange={(groups) => onGroupChange(groups[0] || null)}
        placeholder="Select Group"
        className="investigation-group-dropdown"
      />
      <Button
        className="investigation-calendar-btn"
        shape="circle"
        onClick={onSettingsClick}
        aria-label="Calendar"
      >
        <CalendarOutlined />
      </Button>
    </>
  ) : null;

  const hasInvestigations = investigations?.some(inv => inv.parameter?.trim() || inv.result?.trim() || inv.unit?.trim());

  const collapsedActions = hasInvestigations ? (
    <Button
      className="investigation-clear-all-btn"
      icon={<i className="fas fa-eraser" />}
      onClick={(e) => {
        e.stopPropagation();
        onClearAll?.();
      }}
    >
      Clear all
    </Button>
  ) : null;

  const collapsedSummary = hasInvestigations ? (
    <div className="investigation-collapsed-content">
      <div className="investigation-collapsed-text">
        {investigations
          ?.filter(inv => inv.parameter?.trim())
          ?.map((inv, index) => {
            let date = '';
            if (inv.date) {
              try {
                const parsedDate = new Date(inv.date);
                if (!isNaN(parsedDate.getTime())) {
                  date = parsedDate.toLocaleDateString('en-GB', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric'
                  });
                }
              } catch (error) {
                date = '';
              }
            }

            let displayText = inv.parameter;
            if (inv.result?.trim()) displayText += `- ${inv.result.trim()}`;
            if (inv.unit?.trim()) displayText += ` ${inv.unit.trim()}`;

            return (
              <span key={inv.id || index} className="investigation-item">
                {date && <span className="investigation-date">{date}</span>}
                {date && ' - '}
                <span className="investigation-detail">{displayText}</span>
                {index < investigations.filter(i => i.parameter?.trim()).length - 1 && ', '}
              </span>
            );
          })}
      </div>
    </div>
  ) : null;

  return (
    <EMRAccordion
      ref={ref}
      sectionId="investigations"
      variant="investigation"
      isOpen={isOpen}
      onToggle={onToggle}
      header={
        <EMRAccordionHeader
          title="Investigation"
          icon={<span className="investigation-accent-bar" />}
          isOpen={isOpen}
          onClose={onClose}
          actions={headerActions}
          collapsedSummary={collapsedSummary}
          collapsedActions={collapsedActions}
          showCloseButton={true}
          closeButtonClass="medical-history-close-btn"
          customTitleClass="investigation-title"
        />
      }
      collapsedContent={collapsedSummary}
    >
      <div className="investigation-open-panel">
        <div className="investigation-search-row">
          <Input
            className="investigation-search-input"
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
            onPressEnter={onSearchSubmit}
            placeholder="Enter advice to save"
            prefix={<SearchOutlined className="investigation-search-icon" />}
          />
        </div>

        <div className="investigation-table-header">
          <span></span>
          <span>Type</span>
          <span>Ref. Range</span>
          <span>Result today</span>
          <span>{new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
          <span>Unit</span>
          <span></span>
        </div>
        <div className="investigation-table-container">
          {renderInvestigationRows?.()}
        </div>
      </div>
    </EMRAccordion>
  );
});

EMRInvestigationAccordion.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onToggle: PropTypes.func.isRequired,
  onClose: PropTypes.func,
  investigations: PropTypes.array,
  onInvestigationToggle: PropTypes.func,
  onClearAll: PropTypes.func,
  searchValue: PropTypes.string,
  onSearchChange: PropTypes.func,
  onSearchSubmit: PropTypes.func,
  searchOptions: PropTypes.array,
  onSearchSelect: PropTypes.func,
  onPastInvestigations: PropTypes.func,
  onCreateGroup: PropTypes.func,
  onSettingsClick: PropTypes.func,
  investigationLoading: PropTypes.bool,
  selectedGroup: PropTypes.string,
  onGroupChange: PropTypes.func,
  groupOptions: PropTypes.array,
  renderInvestigationRows: PropTypes.func,
  addInvestigation: PropTypes.func,
  removeInvestigation: PropTypes.func,
  onOpenGroupModal: PropTypes.func,
};

EMRInvestigationAccordion.defaultProps = {
  searchValue: "",
  selectedGroup: null,
  groupOptions: [],
  investigations: [],
};

EMRInvestigationAccordion.displayName = "EMRInvestigationAccordion";

export default EMRInvestigationAccordion;
