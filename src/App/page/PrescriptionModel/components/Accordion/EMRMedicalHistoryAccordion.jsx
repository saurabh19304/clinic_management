import React, { forwardRef, useState, useMemo } from "react";
import PropTypes from "prop-types";
import { Button, Input } from "antd";
import { SearchOutlined } from "@ant-design/icons";
import EMRAccordion from "./EMRAccordion";
import EMRAccordionHeader from "./EMRAccordionHeader";
import "./EMRMedicalHistoryAccordion.css";

const EMRMedicalHistoryAccordion = forwardRef(({
  isOpen,
  onToggle,
  onClose,
  searchValue,
  onSearchChange,
  onSearchSubmit,
  searchSuggestions,
  onClearAll,
  onPastHistory,
  onRemoveChip,
  previewItems,
  children,
  medicalHistorySaving,
}, ref) => {
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedSuggestionIndex, setSelectedSuggestionIndex] = useState(-1);

  // Filter suggestions based on search value
  const filteredSuggestions = useMemo(() => {
    if (!searchValue?.trim()) return [];
    const query = searchValue.toLowerCase().trim();
    
    // Check if search matches any category name
    const matchingCategories = searchSuggestions
      ?.map(s => s.category)
      ?.filter((cat, idx, arr) => arr.indexOf(cat) === idx) // unique
      ?.filter(cat => cat.toLowerCase().includes(query)) || [];
    
    if (matchingCategories.length > 0) {
      // If category matches, return ALL chips from those categories
      return searchSuggestions?.filter(s => 
        matchingCategories.includes(s.category)
      ) || [];
    }
    
    // Otherwise, search chip labels as before
    return searchSuggestions
      ?.filter(s => s.label.toLowerCase().includes(query))
      ?.slice(0, 10) || [];
  }, [searchValue, searchSuggestions]);

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedSuggestionIndex(prev => 
        prev < filteredSuggestions.length - 1 ? prev + 1 : prev
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedSuggestionIndex(prev => prev > 0 ? prev - 1 : -1);
    } else if (e.key === 'Escape') {
      setShowSuggestions(false);
      setSelectedSuggestionIndex(-1);
    }
    // Note: Enter key intentionally removed - user must click to select
  };

  const handleSuggestionClick = (suggestion) => {
    onSearchSubmit?.(suggestion.label);
    onSearchChange('');
    setShowSuggestions(false);
    setSelectedSuggestionIndex(-1);
  };
  const headerActions = (
    <>
      <Button
        className="medical-history-action-btn"
        icon={<i className="fas fa-eraser" />}
        onClick={onClearAll}
        disabled={medicalHistorySaving}
      >
        Clear all
      </Button>

      <Button
        className="medical-history-past-btn"
        icon={<i className="fas fa-history" />}
        onClick={onPastHistory}
        disabled={medicalHistorySaving}
      >
        Past History
      </Button>
    </>
  );

  const searchRow = (
    <div className="medical-history-search-row" style={{ position: 'relative' }}>
      <Input
        className="medical-history-search-input"
        value={searchValue}
        onChange={(e) => {
          onSearchChange(e.target.value);
          setShowSuggestions(true);
          setSelectedSuggestionIndex(-1);
        }}
        onKeyDown={handleKeyDown}
        onFocus={() => setShowSuggestions(true)}
        onBlur={() => setTimeout(() => setShowSuggestions(false), 300)}
        placeholder="Type to search chips, then click to add"
        prefix={<SearchOutlined style={{ color: "#9ca3af" }} />}
      />
      {showSuggestions && filteredSuggestions.length > 0 && (
        <div className="medical-history-search-suggestions">
          {filteredSuggestions.map((suggestion, index) => (
            <div
              key={`${suggestion.label}-${index}`}
              className={`medical-history-suggestion-item ${
                index === selectedSuggestionIndex ? 'selected' : ''
              }`}
              onMouseDown={(e) => {
                e.preventDefault(); // Prevent blur from firing before click
                handleSuggestionClick(suggestion);
              }}
              onMouseEnter={() => setSelectedSuggestionIndex(index)}
            >
              <span className="suggestion-label">{suggestion.label}</span>
              <span className="suggestion-category">{suggestion.category}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const collapsedActions = previewItems?.length > 0 ? (
    <Button
      className="medical-history-action-btn"
      icon={<i className="fas fa-eraser" />}
      onClick={(e) => {
        e.stopPropagation();
        onClearAll?.();
      }}
      disabled={medicalHistorySaving}
    >
      Clear all
    </Button>
  ) : null;

  const collapsedSummary = previewItems?.length > 0 ? (
    <div className="medical-history-collapsed-content">
      <div className="medical-history-collapsed-chips">
        {previewItems.map((item, index) => (
          <span key={`${item}-${index}`} className="medical-history-collapsed-chip">
            {item}
            <button
              className="medical-history-chip-remove"
              onClick={(e) => {
                e.stopPropagation();
                onRemoveChip?.(item);
              }}
              title="Remove"
            >
              ×
            </button>
          </span>
        ))}
      </div>
    </div>
  ) : null;

  return (
    <EMRAccordion
      ref={ref}
      sectionId="medical-history"
      variant="medical-history"
      isOpen={isOpen}
      onToggle={onToggle}
      header={
        <EMRAccordionHeader
          title="Medical History"
          icon={<i className="fas fa-notes-medical" />}
          isOpen={isOpen}
          onClose={onClose}
          actions={headerActions}
          collapsedActions={collapsedActions}
          ariaLabel="Close medical history"
        />
      }
      collapsedContent={collapsedSummary}
    >
      {searchRow}
      {children}
    </EMRAccordion>
  );
});

EMRMedicalHistoryAccordion.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onToggle: PropTypes.func.isRequired,
  onClose: PropTypes.func,
  searchValue: PropTypes.string,
  onSearchChange: PropTypes.func,
  onSearchSubmit: PropTypes.func,
  searchSuggestions: PropTypes.arrayOf(PropTypes.shape({
    label: PropTypes.string.isRequired,
    category: PropTypes.string.isRequired,
  })),
  onClearAll: PropTypes.func,
  onPastHistory: PropTypes.func,
  onRemoveChip: PropTypes.func,
  previewItems: PropTypes.arrayOf(PropTypes.string),
  children: PropTypes.node,
  medicalHistorySaving: PropTypes.bool,
};

export default EMRMedicalHistoryAccordion;
