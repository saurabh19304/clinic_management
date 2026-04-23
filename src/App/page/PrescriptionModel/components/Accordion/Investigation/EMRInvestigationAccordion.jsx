import React, { forwardRef } from "react";
import PropTypes from "prop-types";
import { Button, Input, DatePicker } from "antd";
import dayjs from "dayjs";
import {
  HistoryOutlined,
  PlusOutlined,
  SearchOutlined,
  CalendarOutlined,
} from "@ant-design/icons";
import EMRAccordion from "../EMRAccordion/EMRAccordion";
import EMRAccordionHeader from "../EMRAccordion/EMRAccordionHeader";
import EMRGroupDropdown from "../GroupDropdown/EMRGroupDropdown";
import "./EMRInvestigationAccordion.css";

const EMRInvestigationAccordion = forwardRef(({
  isOpen,
  onToggle,
  onClose,
  investigations,
  onClearAll,
  searchValue,
  onSearchChange,
  onSearchSubmit,
  onPastInvestigations,
  onCreateGroup,
  selectedGroup,
  onGroupChange,
  groupOptions,
  renderInvestigationRows,
  onAddRow,
}, ref) => {
  const [selectedPastDate, setSelectedPastDate] = React.useState(dayjs().subtract(30, 'day'));
  
  const headerActions = isOpen ? (
    <>
      <Input
        className="investigation-search-input investigation-search-input--header"
        value={searchValue}
        onChange={(e) => onSearchChange(e.target.value)}
        onPressEnter={onSearchSubmit}
        placeholder="Enter investigation to save"
        prefix={<SearchOutlined className="investigation-search-icon" />}
      />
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
        onGroupChange={(groups) => onGroupChange(groups[0] || null)}
        placeholder="Select Group"
        className="investigation-group-dropdown"
      />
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
        <div className="investigation-table-header">
          <span></span>
          <span>Type</span>
          <span>Ref. Range</span>
          <span>Unit</span>
          <span>Result Today</span>
          <span className="investigation-header-date-picker" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <DatePicker 
              value={selectedPastDate}
              onChange={(date) => setSelectedPastDate(date)}
              format="DD MMM YYYY"
              bordered={false}
              suffixIcon={<CalendarOutlined style={{ color: '#fff', fontSize: '16px' }} />}
              allowClear={false}
              className="investigation-datepicker-custom"
              style={{ color: '#fff', fontWeight: 600, width: '130px', cursor: 'pointer' }}
            />
          </span>
          <span>
            <button
              className="investigation-header-add-btn"
              onClick={(e) => {
                e.stopPropagation();
                if (onAddRow) onAddRow();
              }}
            >
              <PlusOutlined />
            </button>
          </span>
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
  onClearAll: PropTypes.func,
  searchValue: PropTypes.string,
  onSearchChange: PropTypes.func,
  onSearchSubmit: PropTypes.func,
  onPastInvestigations: PropTypes.func,
  onCreateGroup: PropTypes.func,
  selectedGroup: PropTypes.string,
  onGroupChange: PropTypes.func,
  groupOptions: PropTypes.array,
  renderInvestigationRows: PropTypes.func,
  onAddRow: PropTypes.func,
};

EMRInvestigationAccordion.defaultProps = {
  searchValue: "",
  selectedGroup: null,
  groupOptions: [],
  investigations: [],
};

EMRInvestigationAccordion.displayName = "EMRInvestigationAccordion";

export default EMRInvestigationAccordion;
