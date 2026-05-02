import React, { forwardRef } from "react";
import PropTypes from "prop-types";
import { Button, Input, DatePicker, AutoComplete } from "antd";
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
  onSearchSelect,
  searchOptions,
  onPastInvestigations,
  onCreateGroup,
  createGroupButtonRef,
  selectedGroup,
  onGroupChange,
  groupOptions,
  renderInvestigationRows,
  onAddRow,
}, ref) => {
  const [selectedPastDate, setSelectedPastDate] = React.useState(dayjs().subtract(30, 'day'));

  // Parse relative date keywords (today, tomorrow, yesterday, etc.)
  const parseRelativeDate = (input) => {
    const normalized = input.toLowerCase().trim();
    const today = dayjs();

    switch (normalized) {
      case 'today':
      case 't':
        return today;
      case 'tomorrow':
      case 'tom':
      case 'tmrw':
        return today.add(1, 'day');
      case 'yesterday':
      case 'yes':
      case 'yday':
        return today.subtract(1, 'day');
      case 'next week':
      case 'nw':
        return today.add(1, 'week');
      case 'last week':
      case 'lw':
        return today.subtract(1, 'week');
      case 'next month':
      case 'nm':
        return today.add(1, 'month');
      case 'last month':
      case 'lm':
        return today.subtract(1, 'month');
      default:
        // Try to parse as a dayjs date string
        const parsed = dayjs(normalized, ['DD MMM YYYY', 'DD-MM-YYYY', 'DD/MM/YYYY', 'YYYY-MM-DD'], true);
        return parsed.isValid() ? parsed : null;
    }
  };

  const headerActions = isOpen ? (
    <>
      <Button className="investigation-action-btn" onClick={(e) => { e.stopPropagation(); onPastInvestigations?.(); }}>
        <HistoryOutlined />
        <span>Past History</span>
      </Button>
      <Button 
        ref={createGroupButtonRef}
        className="investigation-action-btn" 
        onClick={(e) => { e.stopPropagation(); onCreateGroup?.(e.currentTarget); }}
      >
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

  const filteredInvestigations = investigations?.filter(inv => inv.parameter?.trim()) || [];

  const collapsedContent = filteredInvestigations.length > 0 ? (
    <div className="investigation-collapsed-summary">
      {filteredInvestigations.slice(0, 3).map((inv, i) => (
        <span key={inv.id || i} className="investigation-summary-pill">
          {inv.parameter}
        </span>
      ))}
      {filteredInvestigations.length > 3 && (
        <span className="investigation-summary-more">
          +{filteredInvestigations.length - 3} more
        </span>
      )}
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
          isEmpty={!hasInvestigations}
        />
      }
      collapsedContent={collapsedContent}
    >
      <div className="investigation-open-panel">
        {/* ── Table Header ── */}
        <div className="investigation-table-header">
          <div className="investigation-th investigation-th-drag" />
          <div className="investigation-th investigation-th-type">Type</div>
          <div className="investigation-th investigation-th-ref">Ref. Range</div>
          <div className="investigation-th investigation-th-unit">Unit</div>
          <div className="investigation-th investigation-th-result">Result Today</div>
          <div className="investigation-th investigation-th-past">
            <DatePicker
              value={selectedPastDate}
              onChange={(date) => setSelectedPastDate(date)}
              format="DD MMM YYYY"
              variant="borderless"
              suffixIcon={<CalendarOutlined style={{ color: '#fff', fontSize: '15px' }} />}
              allowClear={false}
              className="investigation-datepicker-custom"
              classNames={{ popup: { root: 'investigation-datepicker-popup' } }}
            />
          </div>
          <div className="investigation-th investigation-th-actions">
            <button
              className="investigation-header-add-btn"
              onClick={(e) => { e.stopPropagation(); onAddRow?.(); }}
              title="Add row"
            >
              <PlusOutlined />
            </button>
          </div>
        </div>

        {/* ── Table Body ── */}
        <div className="investigation-table-body">
          {renderInvestigationRows?.()}
        </div>

        {/* ── Search bar at bottom ── */}
        <div className="investigation-search-row">
          <AutoComplete
            className="investigation-search investigation-search--bottom"
            value={searchValue}
            options={searchOptions}
            filterOption={false}
            defaultOpen={false}
            onSelect={onSearchSelect}
            onChange={onSearchChange}
            onKeyDown={(e) => { if (e.key === 'Enter') onSearchSubmit?.(e); }}
            placeholder="Search & add investigation to table..."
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
  onSearchSelect: PropTypes.func,
  searchOptions: PropTypes.array,
  onPastInvestigations: PropTypes.func,
  onCreateGroup: PropTypes.func,
  createGroupButtonRef: PropTypes.oneOfType([PropTypes.func, PropTypes.object]),
  selectedGroup: PropTypes.string,
  onGroupChange: PropTypes.func,
  groupOptions: PropTypes.array,
  renderInvestigationRows: PropTypes.func,
  onAddRow: PropTypes.func,
};

EMRInvestigationAccordion.defaultProps = {
  searchValue: "",
  searchOptions: [],
  selectedGroup: null,
  groupOptions: [],
  investigations: [],
};

EMRInvestigationAccordion.displayName = "EMRInvestigationAccordion";

export default EMRInvestigationAccordion;
