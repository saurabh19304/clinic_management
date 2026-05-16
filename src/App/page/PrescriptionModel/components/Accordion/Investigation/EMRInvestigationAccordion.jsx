import React, { forwardRef } from "react";
import PropTypes from "prop-types";
import { Button, Input, DatePicker, AutoComplete } from "antd";
import dayjs from "dayjs";
import {
  HistoryOutlined,
  PlusOutlined,
  SearchOutlined,
  CalendarOutlined,
  HolderOutlined,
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
  onSettingsClick,
  selectedGroup,
  onGroupChange,
  groupOptions,
  renderInvestigationRows,
  showDateRange,
  pastDate,
  onPastDateChange,
}, ref) => {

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

  // Convert date to relative text (today, tomorrow, after 5 days, etc.)
  const getRelativeDateText = (date) => {
    if (!date || !date.isValid()) return '';
    
    const today = dayjs().startOf('day');
    const targetDate = date.startOf('day');
    const diffDays = targetDate.diff(today, 'day');
    
    if (diffDays === 0) return 'today';
    if (diffDays === 1) return 'tomorrow';
    if (diffDays === -1) return 'yesterday';
    if (diffDays > 0) return `after ${diffDays} days`;
    if (diffDays < 0) return `before ${Math.abs(diffDays)} days`;
    
    return '';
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

  const getPreviewLabel = (inv) => {
    const parameter = inv?.parameter || inv?.name || inv?.label || inv?.value;
    if (parameter?.trim?.()) return parameter.trim();

    const resultParts = [inv?.result, inv?.unit].filter((part) => part?.trim?.());
    if (resultParts.length) return resultParts.join(" ");

    if (inv?.ref_range?.trim?.()) return `Ref. ${inv.ref_range.trim()}`;
    if (inv?.past_result?.trim?.()) return inv.past_result.trim();
    if (inv?.pastResult?.trim?.()) return inv.pastResult.trim();

    return "";
  };

  const previewInvestigations = investigations
    ?.map((inv) => ({ ...inv, previewLabel: getPreviewLabel(inv) }))
    .filter((inv) => inv.previewLabel) || [];

  const hasInvestigations = previewInvestigations.length > 0;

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

  const collapsedContent = previewInvestigations.length > 0 ? (
    <div className="investigation-collapsed-preview" style={{ marginTop: '12px', padding: '0 8px 8px 8px' }} onClick={(e) => { e.stopPropagation(); onToggle(); }}>
      <div className="investigation-collapsed-table">
        <div className="investigation-collapsed-table-header">
          <div className="investigation-collapsed-table-cell"><HolderOutlined style={{ color: 'transparent' }} /></div>
          <div className="investigation-collapsed-table-cell">Test</div>
          <div className="investigation-collapsed-table-cell">Result</div>
          <div className="investigation-collapsed-table-cell">Unit</div>
          <div className="investigation-collapsed-table-cell">Ref. Range</div>
          <div className="investigation-collapsed-table-cell">Past</div>
        </div>
        {previewInvestigations.slice(0, 3).map((inv, i) => (
          <div key={inv.id || i} className="investigation-collapsed-table-row">
            <div className="investigation-collapsed-table-cell"><HolderOutlined style={{ color: '#9CA3AF' }} /></div>
            <div className="investigation-collapsed-table-cell">{inv.parameter || inv.name || 'Test'}</div>
            <div className="investigation-collapsed-table-cell">{inv.result || '-'}</div>
            <div className="investigation-collapsed-table-cell">{inv.unit || '-'}</div>
            <div className="investigation-collapsed-table-cell">{inv.ref_range || '-'}</div>
            <div className="investigation-collapsed-table-cell">{inv.past_result || '-'}</div>
          </div>
        ))}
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
          isEmpty={!hasInvestigations}
        />
      }
      collapsedContent={collapsedContent}
    >
      <div className="investigation-open-panel">
        {/* ── Table Header ── */}
        <div className="investigation-table-header">
          <div className="investigation-th investigation-th-drag" />
          <div className="investigation-th investigation-th-parameter">Parameter</div>
          <div className="investigation-th investigation-th-ref">Ref Range</div>
          <div className="investigation-th investigation-th-unit">Unit</div>
          <div className="investigation-th investigation-th-result">Result</div>
          <div className="investigation-th investigation-th-past-result">
              <DatePicker
                value={pastDate}
                onChange={(date) => onPastDateChange?.(date)}
                format="DD MMM YYYY"
                suffixIcon={<CalendarOutlined style={{ color: '#64748B', fontSize: '15px' }} />}
                allowClear={false}
                className="investigation-datepicker-custom"
                popupClassName="investigation-datepicker-popup"
                placeholder="Select date"
                style={{ 
                  background: 'transparent !important',
                  border: 'none !important',
                  color: '#64748B',
                  fontSize: '14px',
                  padding: '0',
                  height: 'auto',
                  width: '100%'
                }}
              />
          </div>
          <div className="investigation-th investigation-th-actions">
            <button
              type="button"
              className="investigation-header-add-btn"
              onClick={(e) => {
                e.stopPropagation();
                onSettingsClick?.();
              }}
              aria-label="Open investigation settings"
              title="Investigation settings"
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
          >
            <Input
              prefix={<SearchOutlined className="investigation-search-icon" />}
              placeholder="Search & add investigation to table..."
            />
          </AutoComplete>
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
  onSettingsClick: PropTypes.func,
  selectedGroup: PropTypes.string,
  onGroupChange: PropTypes.func,
  groupOptions: PropTypes.array,
  renderInvestigationRows: PropTypes.func,
  showDateRange: PropTypes.bool,
  pastDate: PropTypes.object,
  onPastDateChange: PropTypes.func,
};

EMRInvestigationAccordion.defaultProps = {
  searchValue: "",
  searchOptions: [],
  selectedGroup: null,
  groupOptions: [],
  investigations: [],
  showDateRange: true,
};

EMRInvestigationAccordion.displayName = "EMRInvestigationAccordion";

export default EMRInvestigationAccordion;
