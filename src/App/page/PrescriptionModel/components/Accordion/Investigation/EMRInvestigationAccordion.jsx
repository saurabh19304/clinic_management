import React, { forwardRef, useState, useEffect, useRef } from "react";
import PropTypes from "prop-types";
import { message, Button, Input, DatePicker, Tooltip, Spin } from "antd";
import dayjs from "dayjs";
import {
  HistoryOutlined,
  PlusOutlined,
  SearchOutlined,
  CalendarOutlined,
  HolderOutlined,
  CloseOutlined,
} from "@ant-design/icons";
import EMRAccordion from "../EMRAccordion/EMRAccordion";
import EMRAccordionHeader from "../EMRAccordion/EMRAccordionHeader";
import EMRGroupDropdown from "../GroupDropdown/EMRGroupDropdown";
import EMRSuggestionChips from "../EMRSuggestionChips";
import EMRCrossRecommendChips from "../EMRCrossRecommendChips";
import HighlightedText from "../../HighlightedText";
import "./EMRInvestigationAccordion.css";
import { addEmrTrainingData } from "../../../../../services/emrTrainingDataService";

const EMRInvestigationAccordion = forwardRef(({
  isOpen,
  onToggle,
  onClose,
  searchLoading = false,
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
  selectedGroups,
  onGroupChange,
  onGroupDropdownOpen,
  groupOptions,
  onDeleteGroup,
  renderInvestigationRows,
  showDateRange,
  pastDateColumns,
  onPastDateChange,
  onAddPastColumn,
  onRemovePastColumn,
  emrSuggestions,
  crossRecommended = [],
  crossOthers = [],
  onSearchFocus,
}, ref) => {
  const searchRowRef = useRef(null);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const [isAdding, setIsAdding] = useState(false);

  useEffect(() => {
    setHighlightedIndex(-1);
  }, [searchOptions, searchValue]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRowRef.current && !searchRowRef.current.contains(event.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleAddAsNew = async () => {
    if (!searchValue || !searchValue.trim()) return;
    const value = searchValue.trim();
    setIsAdding(true);
    try {
      addEmrTrainingData('investigations', value).catch(() => {});
      if (onSearchSubmit) {
        onSearchSubmit(value);
      } else if (onSearchSelect) {
        onSearchSelect(value, { value, label: value });
      }
      onSearchChange?.('');
      setShowSuggestions(false);
      message.success(`Added "${value}" as new investigation.`);
    } catch (err) {
      message.error(err?.error || err?.message || 'Couldn\'t save, please try again.');
    } finally {
      setIsAdding(false);
    }
  };

  const headerActions = isOpen ? (
    <>
      <Button className="investigation-action-btn" onClick={(e) => { e.stopPropagation(); onPastInvestigations?.(); }}>
        <HistoryOutlined />
        <span>Past RX</span>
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
        selectedGroups={selectedGroups || (selectedGroup ? [selectedGroup] : [])}
        onGroupChange={(groups) => onGroupChange?.(groups)}
        onDeleteGroup={onDeleteGroup}
        placeholder="Select Group"
        className="investigation-group-dropdown"
        onOpen={onGroupDropdownOpen}
      />
    </>
  ) : null;

  const formatRefRange = (raw) => {
    if (!raw || !raw.toString().trim()) return '-';
    const str = raw.toString().trim();
    const parts = str.split(/\s*[-–—]\s*/);
    if (parts.length >= 2) {
      const minVal = parseFloat(parts[0]);
      const maxVal = parseFloat(parts[1]);
      if (!isNaN(minVal) && !isNaN(maxVal) && minVal >= maxVal) {
        return parts[0] || '-';
      }
    }
    return str;
  };

  const getPreviewLabel = (inv) => {
    const parameter = inv?.parameter || inv?.name || inv?.label || inv?.value;
    if (parameter?.trim?.()) return parameter.trim();
    const resultParts = [inv?.result, inv?.unit].filter((part) => part?.trim?.());
    if (resultParts.length) return resultParts.join(" ");
    if (inv?.ref_range?.trim?.()) return `Ref. ${formatRefRange(inv.ref_range)}`;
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
      onClick={(e) => { e.stopPropagation(); onClearAll?.(); }}
    >
      Clear all
    </Button>
  ) : null;

  const collapsedContent = previewInvestigations.length > 0 ? (
    <div
      className="investigation-collapsed-preview"
      style={{ marginTop: '12px', padding: '0 8px 8px 8px' }}
      onClick={(e) => { e.stopPropagation(); onToggle(); }}
    >
      <div style={{ overflowX: 'auto' }}>
        <div className="investigation-collapsed-table" style={{ gridTemplateColumns: `35px 2fr 1fr 1fr 1.2fr ${(pastDateColumns || []).map(() => '1fr').join(' ')}` }}>
          <div className="investigation-collapsed-table-header">
            <div className="investigation-collapsed-table-cell"><HolderOutlined style={{ color: 'transparent' }} /></div>
            <div className="investigation-collapsed-table-cell">Test</div>
            <div className="investigation-collapsed-table-cell">Result</div>
            <div className="investigation-collapsed-table-cell">Unit</div>
            <div className="investigation-collapsed-table-cell">Ref. Range</div>
            {(pastDateColumns || []).map(col => (
              <div key={col.id} className="investigation-collapsed-table-cell">
                {col.date?.isValid?.() ? col.date.format('DD MMM YYYY') : 'Past'}
              </div>
            ))}
          </div>
          {previewInvestigations.map((inv, i) => (
            <div key={inv.id || i} className="investigation-collapsed-table-row">
              <div className="investigation-collapsed-table-cell"><HolderOutlined style={{ color: '#9CA3AF' }} /></div>
              <div className="investigation-collapsed-table-cell">{inv.parameter || inv.name || 'Test'}</div>
              <div className="investigation-collapsed-table-cell">{inv.result || '-'}</div>
              <div className="investigation-collapsed-table-cell">{inv.unit || '-'}</div>
              <div className="investigation-collapsed-table-cell">{formatRefRange(inv.ref_range)}</div>
              {(pastDateColumns || []).map(col => (
                <div key={col.id} className="investigation-collapsed-table-cell">
                  {inv[`past_result_${col.id}`] || '-'}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  ) : null;

  // Calculate min width based on number of past columns
  const cols = pastDateColumns?.length || 1;
  const tableMinWidth = 600 + cols * 160;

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

        {/* ── Scrollable wrapper for responsiveness ── */}
        <div style={{ overflowX: 'auto', width: '100%' }}>

          {/* ── Table Header ── */}
          <div className="investigation-table-header" style={{ minWidth: tableMinWidth }}>
            <div className="investigation-th investigation-th-drag" />
            <div className="investigation-th investigation-th-parameter">Parameter</div>
            <div className="investigation-th investigation-th-ref">Ref Range</div>
            <div className="investigation-th investigation-th-unit">Unit</div>
            <div className="investigation-th investigation-th-result">Result <span style={{ color: "#EF4444" }}>*</span></div>

            {/* One column per past date */}
            {showDateRange && (pastDateColumns || []).map((col) => (
              <div
                key={col.id}
                className="investigation-th investigation-th-past-result"
                style={{ minWidth: 160, position: 'relative', paddingRight: cols > 1 ? 20 : 10 }}
              >
                <DatePicker
                  value={col.date}
                  onChange={(date) => onPastDateChange?.(col.id, date)}
                  format="DD MMM YYYY"
                  suffixIcon={<CalendarOutlined style={{ color: '#64748B', fontSize: '15px' }} />}
                  allowClear={false}
                  // Only past dates (including today) are selectable
                  disabledDate={(current) => current && current > dayjs().endOf('day')}
                  className="investigation-datepicker-custom"
                  classNames={{ popup: { root: 'investigation-datepicker-popup' } }}
                  placeholder="Select past date"
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: '#64748B',
                    fontSize: '14px',
                    padding: '0',
                    height: 'auto',
                    width: '100%',
                  }}
                />
                {/* Remove-column button — only shown if >1 column */}
                {cols > 1 && (
                  <Tooltip title="Remove column">
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); onRemovePastColumn?.(col.id); }}
                      style={{
                        position: 'absolute', top: '50%', right: 4,
                        transform: 'translateY(-50%)',
                        width: 16, height: 16, borderRadius: '50%',
                        background: '#EF4444', border: 'none', cursor: 'pointer',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        padding: 0, color: '#fff', fontSize: 8, lineHeight: 1,
                        zIndex: 2, flexShrink: 0,
                      }}
                    >
                      <CloseOutlined style={{ fontSize: 8 }} />
                    </button>
                  </Tooltip>
                )}
              </div>
            ))}

            {/* + button — adds a new past-date column */}
            <div className="investigation-th investigation-th-actions">
              {showDateRange && (
                <Tooltip title="Add past date column">
                  <button
                    type="button"
                    className="investigation-header-add-btn"
                    onClick={(e) => { e.stopPropagation(); onAddPastColumn?.(); }}
                    aria-label="Add past date column"
                    title="Add past date column"
                  >
                    <PlusOutlined />
                  </button>
                </Tooltip>
              )}
            </div>
          </div>

          {/* ── Table Body ── */}
          <div className="investigation-table-body" style={{ minWidth: tableMinWidth }}>
            {renderInvestigationRows?.()}
          </div>

        </div>

        <EMRCrossRecommendChips
          recommended={crossRecommended}
          onSelect={(suggestion) => {
            onSearchSelect?.(suggestion.label, { value: suggestion.label, data: { id: suggestion.id, name: suggestion.label, parameter: suggestion.label } });
          }}
          selectedItems={investigations?.map(inv => inv?.parameter || inv?.name || inv?.label || '') || []}
        />



        {/* ── Search bar at bottom ── */}
        <div ref={searchRowRef} className="investigation-search-row" style={{ position: 'relative' }}>
          <Input
            className="investigation-search-input"
            value={searchValue}
            onChange={(e) => {
              const val = e.target.value;
              onSearchChange(val);
              setShowSuggestions(Boolean(val && val.trim().length >= 1));
            }}
            onFocus={() => {
              if (searchValue && searchValue.trim().length >= 1) {
                setShowSuggestions(true);
              }
              onSearchFocus?.();
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setHighlightedIndex(prev => (prev < searchOptions.length - 1 ? prev + 1 : 0));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setHighlightedIndex(prev => (prev > 0 ? prev - 1 : searchOptions.length - 1));
              } else if (e.key === 'Enter') {
                if (highlightedIndex >= 0 && highlightedIndex < searchOptions.length) {
                  e.preventDefault();
                  const selectedOption = searchOptions[highlightedIndex];
                  onSearchSelect?.(selectedOption.value, selectedOption);
                  setShowSuggestions(false);
                } else {
                  const trimmed = (searchValue || '').trim();
                  if (trimmed) {
                    const matchedGroup = (groupOptions || []).find(opt => {
                      const val = typeof opt === 'string' ? opt : (opt?.value || opt?.label || '');
                      return val.toLowerCase().trim() === trimmed.toLowerCase();
                    });
                    if (matchedGroup && onGroupChange) {
                      const gVal = typeof matchedGroup === 'string' ? matchedGroup : (matchedGroup.value || matchedGroup.label);
                      const current = selectedGroups || [];
                      const next = current.includes(gVal) ? current : [...current, gVal];
                      onGroupChange(next);
                      onSearchChange?.('');
                      message.success(`Applied group: ${gVal}`);
                    } else {
                      onSearchSubmit?.(trimmed);
                    }
                  }
                  setShowSuggestions(false);
                }
              } else if (e.key === 'Escape') {
                setShowSuggestions(false);
              }
            }}
            onPaste={(e) => {
              const pasted = e.clipboardData?.getData?.('text')?.trim();
              if (pasted) {
                const matchedGroup = (groupOptions || []).find(opt => {
                  const val = typeof opt === 'string' ? opt : (opt?.value || opt?.label || '');
                  return val.toLowerCase().trim() === pasted.toLowerCase();
                });
                if (matchedGroup && onGroupChange) {
                  e.preventDefault();
                  const gVal = typeof matchedGroup === 'string' ? matchedGroup : (matchedGroup.value || matchedGroup.label);
                  const current = selectedGroups || [];
                  const next = current.includes(gVal) ? current : [...current, gVal];
                  onGroupChange(next);
                  onSearchChange?.('');
                  setShowSuggestions(false);
                  message.success(`Applied group: ${gVal}`);
                }
              }
            }}
            placeholder="Search & add investigation to table..."
            maxLength={60}
            prefix={<SearchOutlined className="investigation-search-icon" />}
            suffix={searchLoading ? <Spin size="small" style={{ color: "#0B57D0" }} /> : null}
          />
          {/* Search suggestions dropdown */}
          {showSuggestions && Boolean(searchValue?.trim()?.length >= 1) && searchOptions?.length > 0 && (
            <div className="investigation-search-suggestions">
              {searchOptions.map((option, index) => {
                const confidence = option.data?.confidence ?? option.confidence;
                const confPercent = confidence !== undefined && confidence !== null && !isNaN(confidence)
                  ? `${Math.round(confidence > 1 ? confidence : confidence * 100)}%`
                  : null;
                return (
                  <div
                    key={index}
                    className={`investigation-suggestion-item ${option.isSelected ? "is-selected" : ""}`}
                    style={{ backgroundColor: highlightedIndex === index ? '#f0f5ff' : option.isSelected ? '#f0f9ff' : undefined }}
                    onMouseEnter={() => setHighlightedIndex(index)}
                    onClick={(e) => {
                      const selection = window.getSelection()?.toString()?.trim();
                      if (selection && selection.length > 0) {
                        // User was highlighting/copying text, do NOT add to table
                        return;
                      }
                      onSearchSelect?.(option.value, option);
                      setShowSuggestions(false);
                    }}
                  >
                    <span className="investigation-suggestion-text">
                      <HighlightedText text={option.label || option.value} highlight={searchValue} />
                    </span>
                    {confPercent && (
                      <span className="emr-suggestion-confidence" style={{ marginLeft: 'auto', marginRight: option.isSelected ? '8px' : '0' }}>
                        {confPercent}
                      </span>
                    )}
                    {option.isSelected && (
                      <span className="investigation-suggestion-badge" style={confPercent ? {} : { marginLeft: 'auto' }}>
                        ✓ Added
                      </span>
                    )}
                  </div>
                );
              })}
              {searchValue?.trim() && (
                <div
                  className="investigation-suggestion-item"
                  style={{
                    color: '#0B57D0',
                    cursor: isAdding ? 'not-allowed' : 'pointer',
                    justifyContent: 'center',
                    fontWeight: 500,
                    borderTop: '1px solid #f0f0f0',
                    opacity: isAdding ? 0.6 : 1
                  }}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    if (!isAdding) handleAddAsNew();
                  }}
                >
                  <span className="investigation-suggestion-text">
                    {isAdding ? 'Adding...' : `Add "${searchValue.trim()}" as new`}
                  </span>
                </div>
              )}
            </div>
          )}
          {/* Empty state */}
          {showSuggestions && searchOptions?.length === 0 && searchValue?.length > 0 && (
            <div className="investigation-search-suggestions">
              <div
                className="investigation-suggestion-item"
                style={{
                  color: '#0B57D0',
                  cursor: isAdding ? 'not-allowed' : 'pointer',
                  justifyContent: 'center',
                  fontWeight: 500,
                  opacity: isAdding ? 0.6 : 1
                }}
                onMouseDown={(e) => {
                  e.preventDefault(); // keep focus on input
                  if (!isAdding) handleAddAsNew();
                }}
              >
                <span className="investigation-suggestion-text">
                  {isAdding ? 'Adding...' : `Add "${searchValue}" as new`}
                </span>
              </div>
            </div>
          )}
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
  selectedGroups: PropTypes.array,
  onGroupChange: PropTypes.func,
  groupOptions: PropTypes.array,
  onDeleteGroup: PropTypes.func,
  renderInvestigationRows: PropTypes.func,
  showDateRange: PropTypes.bool,
  /** Array of { id: string, date: dayjs } — one per past-result column */
  pastDateColumns: PropTypes.arrayOf(PropTypes.shape({
    id: PropTypes.string,
    date: PropTypes.object,
  })),
  onPastDateChange: PropTypes.func,   // (colId, date) => void
  onAddPastColumn: PropTypes.func,    // () => void
  onRemovePastColumn: PropTypes.func, // (colId) => void
  emrSuggestions: PropTypes.array,
  onSearchFocus: PropTypes.func,
};

EMRInvestigationAccordion.defaultProps = {
  searchValue: "",
  searchOptions: [],
  selectedGroup: null,
  groupOptions: [],
  investigations: [],
  showDateRange: true,
  pastDateColumns: [{ id: 'col_0', date: dayjs().subtract(1, 'day') }],
  emrSuggestions: [],
};

EMRInvestigationAccordion.displayName = "EMRInvestigationAccordion";

export default EMRInvestigationAccordion;
