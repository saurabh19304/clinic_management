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

  const collapsedContent = hasInvestigations ? (
    <div className="investigation-collapsed-content">
      <div className="investigation-collapsed-rows">
        {investigations
          ?.filter(inv => inv.parameter?.trim())
          ?.map((inv, index) => {
            let date = '';
            if (inv.date) {
              try {
                const parsedDate = new Date(inv.date);
                if (!isNaN(parsedDate.getTime())) {
                  date = parsedDate.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
                }
              } catch (_) { date = ''; }
            }
            const resultParts = [inv.result?.trim(), inv.unit?.trim()].filter(Boolean).join(' ');
            return (
              <div key={inv.id || index} className="investigation-collapsed-row">
                <span className="investigation-collapsed-label">{inv.parameter}</span>
                {resultParts && (
                  <span className="investigation-collapsed-value"> : {resultParts}</span>
                )}
                {date && (
                  <span className="investigation-collapsed-date"> ({date})</span>
                )}
              </div>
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
          collapsedActions={collapsedActions}
          showCloseButton={true}
          closeButtonClass="medical-history-close-btn"
          customTitleClass="investigation-title"
        />
      }
      collapsedContent={collapsedContent}
    >
      <div className="investigation-open-panel">
        {/* ── Table ── */}
        <div className="investigation-table-wrap">
          {/* Header row */}
          <div className="investigation-table-header">
            {/* drag placeholder */}
            <div className="investigation-col-header col-drag" />
            <div className="investigation-col-header">Type</div>
            <div className="investigation-col-header">Ref. Range</div>
            <div className="investigation-col-header">Unit</div>
            <div className="investigation-col-header">Result Today</div>
            {/* Past date with inline DatePicker */}
            <div className="investigation-col-header" style={{ padding: '0 10px' }}>
              <DatePicker
                value={selectedPastDate}
                onChange={(date) => setSelectedPastDate(date)}
                format="DD MMM YYYY"
                bordered={false}
                suffixIcon={<CalendarOutlined style={{ color: '#fff', fontSize: '15px' }} />}
                allowClear={false}
                className="investigation-datepicker-custom"
                popupClassName="investigation-datepicker-popup"
              />
            </div>
            {/* Add row button */}
            <div className="investigation-col-header" style={{ justifyContent: 'center' }}>
              <button
                className="investigation-header-add-btn"
                onClick={(e) => { e.stopPropagation(); onAddRow?.(); }}
                title="Add row"
              >
                <PlusOutlined />
              </button>
            </div>
          </div>

          {/* Body rows */}
          <div className="investigation-table-body">
            {renderInvestigationRows?.()}
          </div>
        </div>

        {/* ── Search bar ── */}
        <div className="investigation-search-row">
          <Input
            className="investigation-search-input"
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
            onPressEnter={onSearchSubmit}
            placeholder="Enter investigation to save"
            prefix={<SearchOutlined className="investigation-search-icon" />}
          />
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
