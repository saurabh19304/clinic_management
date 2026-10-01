import React, { forwardRef, useState, useMemo, useEffect, useRef } from "react";
import PropTypes from "prop-types";
import { Button, Input, Spin } from "antd";
import { SearchOutlined } from "@ant-design/icons";
import EMRAccordion from "../EMRAccordion/EMRAccordion";
import EMRAccordionHeader from "../EMRAccordion/EMRAccordionHeader";
import MedicalHistoryLoadingSkeleton from "../../../../../components/LoadingStates/MedicalHistoryLoadingSkeleton";
import "./EMRMedicalHistoryAccordion.css";
import { cleanMedicalHistoryLabel } from "../../../../../utils/cleanMedicalHistory";
import { formatMedicalHistoryItemLabel, getConsistentConfidence } from "../../../../../components/EMR/MedicalHistory/medicalHistoryFormatters";

// Debounce utility
const useDebounce = (value, delay) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
};

const EMRMedicalHistoryAccordion = forwardRef(({
  isOpen,
  onToggle,
  onClose,
  searchValue,
  onSearchChange,
  onSearchSubmit,
  searchSuggestions,
  onGlobalSearch,
  _globalSearchResults,
  isSearching,
  _catalogLoading,
  onClearAll,
  onPastHistory,
  onRemoveChip,
  onEditChip,
  previewItems,
  children,
  medicalHistorySaving,
}, ref) => {
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedSuggestionIndex, setSelectedSuggestionIndex] = useState(-1);
  const [searchResults, setSearchResults] = useState([]);
  const searchRowRef = useRef(null);
  const suggestionsContainerRef = useRef(null);

  useEffect(() => {
    if (selectedSuggestionIndex >= 0 && suggestionsContainerRef.current) {
      const items = suggestionsContainerRef.current.querySelectorAll('.medical-history-suggestion-item');
      if (items[selectedSuggestionIndex]) {
        items[selectedSuggestionIndex].scrollIntoView({ block: 'nearest' });
      }
    }
  }, [selectedSuggestionIndex]);

  // Hover state for collapsed chips
  const [hoveredChip, setHoveredChip] = useState(null);

  // Click outside to close search suggestions
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRowRef.current && !searchRowRef.current.contains(event.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Debounce search value
  const debouncedSearchValue = useDebounce(searchValue, 300);

  // Trigger global search when debounced value changes
  useEffect(() => {
    if (debouncedSearchValue && debouncedSearchValue.length >= 1 && onGlobalSearch) {
      onGlobalSearch(debouncedSearchValue).then(results => {
        console.log('Search Results Received:', results);
        
        // Flatten results from all categories
        const flattened = [];
        if (results?.results_by_category) {
          console.log('Processing results_by_category:', results.results_by_category);
          Object.entries(results.results_by_category).forEach(([category, data]) => {
            console.log(`Processing category: ${category}`, data);
            // Handle both direct arrays and nested results structure
            const itemsArray = Array.isArray(data) ? data : (data?.results || []);
            if (itemsArray.length > 0) {
              itemsArray.forEach(item => {
                const rawConfidence = item.confidence ?? item.relevance_score ?? item.ml_score ?? item.relevance ?? item.confidence_score ?? item.score ?? null;
                const itemLabel = item.chip_label || item.name || item.label || item.text || item.id;
                const confidence = getConsistentConfidence(itemLabel, rawConfidence);
                const flattenedItem = {
                  ...item,
                  category_name: category,
                  category_display: formatCategoryName(category),
                  label: itemLabel,
                  id: item.chip_id || item.id || item._id || item.name,
                  confidence,
                };
                flattened.push(flattenedItem);
              });
            }
          });
        }
        console.log('Final flattened results:', flattened);
        setSearchResults(flattened.slice(0, 10));
      }).catch(err => {
        console.log('[Medical History] Global search API failed, using local fallback:', err.message);
        setSearchResults([]);
      });
    } else {
      setSearchResults([]);
    }
  }, [debouncedSearchValue, onGlobalSearch]);

  // Filter suggestions based on search value
  const filteredSuggestions = useMemo(() => {
    if (!searchValue?.trim()) return [];

    const query = searchValue.toLowerCase().trim();

    const normalizeItem = (item) => {
      const raw = typeof item === 'string' ? item : item?.label || item?.name || item?.id || '';
      const cleaned = cleanMedicalHistoryLabel(typeof raw === 'string' ? raw : String(raw));
      if (typeof item === 'object' && item !== null) {
        return { ...item, label: cleaned };
      }
      return { label: cleaned, category: 'medical_problems' };
    };

    const deduplicateItems = (items) => {
      const seen = new Map();
      (items || []).forEach(it => {
        const normalized = normalizeItem(it);
        if (!normalized.label) return;
        const key = normalized.label.toLowerCase();
        const rawConf = normalized.confidence ?? normalized.relevance_score ?? normalized.ml_score ?? null;
        const conf = getConsistentConfidence(normalized.label, rawConf);
        if (!seen.has(key)) {
          seen.set(key, { ...normalized, confidence: conf });
        } else {
          const existing = seen.get(key);
          const existingConf = existing.confidence != null ? Number(existing.confidence) : -1;
          const newConf = conf != null ? Number(conf) : -1;
          if (newConf > existingConf) {
            seen.set(key, { ...normalized, confidence: conf });
          }
        }
      });
      return Array.from(seen.values());
    };

    // If we have API search results, use them
    if (searchResults.length > 0) {
      return deduplicateItems(searchResults);
    }

    // Fallback to local filtering
    const cleanedLocal = deduplicateItems(searchSuggestions);

    // Check if search matches any category name
    const matchingCategories = cleanedLocal
      ?.map(s => s.category_name || s.category)
      ?.filter((cat, idx, arr) => arr.indexOf(cat) === idx)
      ?.filter(cat => cat?.toLowerCase().includes(query)) || [];

    if (matchingCategories.length > 0) {
      return cleanedLocal?.filter(s =>
        matchingCategories.includes(s.category_name || s.category)
      ) || [];
    }

    // Otherwise, search chip labels
    return cleanedLocal
      ?.filter(s => s.label?.toLowerCase().includes(query))
      ?.slice(0, 10) || [];
  }, [searchValue, searchSuggestions, searchResults]);

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedSuggestionIndex(prev => {
        if (filteredSuggestions.length === 0) return -1;
        return prev < filteredSuggestions.length - 1 ? prev + 1 : 0;
      });
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedSuggestionIndex(prev => {
        if (filteredSuggestions.length === 0) return -1;
        return prev > 0 ? prev - 1 : filteredSuggestions.length - 1;
      });
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (selectedSuggestionIndex >= 0 && selectedSuggestionIndex < filteredSuggestions.length) {
        handleSuggestionClick(filteredSuggestions[selectedSuggestionIndex]);
      } else if (filteredSuggestions.length > 0) {
        handleSuggestionClick(filteredSuggestions[0]);
      } else if (searchValue?.trim()) {
        const clean = cleanMedicalHistoryLabel(searchValue.trim());
        handleSuggestionClick({ label: clean, category: 'medical_problems' });
      }
    } else if (e.key === 'Escape') {
      setShowSuggestions(false);
      setSelectedSuggestionIndex(-1);
    }
  };

  const handleSuggestionClick = (suggestion) => {
    onSearchSubmit?.(suggestion);
    onSearchChange('');
    setShowSuggestions(false);
    setSelectedSuggestionIndex(-1);
  };

  // Helper to format category ID to display name
  const formatCategoryName = (categoryId) => {
    const names = {
      'medical_problems': 'Medical Problems',
      'surgical_history': 'Surgical History',
      'family_history': 'Family History',
      'lifestyle': 'Life Style',
      'risk_factors': 'Risk Factors',
      'allergies': 'Allergic Information',
      'procedures': 'Procedure',
      'other_history': 'Other Medical History',
      'custom_questions': 'Custom Questions'
    };
    return names[categoryId] || categoryId;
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

  // Hardcoded categories to show even if backend doesn't provide them
  const hardcodedCategories = [
    { id: 'medical_problems', label: 'Medical Problems', category: 'Medical Problems' },
    { id: 'surgical_history', label: 'Surgical History', category: 'Surgical History' },
    { id: 'family_history', label: 'Family History', category: 'Family History' },
    { id: 'lifestyle', label: 'Life Style', category: 'Life Style' },
    { id: 'risk_factors', label: 'Risk Factors', category: 'Risk Factors' },
    { id: 'allergies', label: 'Allergic Information', category: 'Allergic Information' },
    { id: 'procedures', label: 'Procedure', category: 'Procedure' },
    { id: 'other_history', label: 'Other Medical History', category: 'Other Medical History' },
    { id: 'custom_questions', label: 'Custom Questions', category: 'Custom Questions' }
  ];

  const searchRow = (
    <div ref={searchRowRef} className="medical-history-search-row" style={{ position: 'relative', marginTop: '24px' }}>
      <Input
        className="medical-history-search-input"
        value={searchValue}
        onChange={(e) => {
          const val = e.target.value;
          onSearchChange(val);
          setShowSuggestions(Boolean(val && val.trim().length >= 1));
          setSelectedSuggestionIndex(-1);
        }}
        onKeyDown={handleKeyDown}
        onFocus={() => {
          if (searchValue && searchValue.trim().length >= 1) {
            setShowSuggestions(true);
          }
        }}
        onBlur={() => setTimeout(() => setShowSuggestions(false), 300)}
        placeholder="Enter Medical to save"
        maxLength={60}
        prefix={<SearchOutlined style={{ color: "#0B57D0" }} />}
      />
      {showSuggestions && Boolean(searchValue?.trim()?.length >= 1) && (filteredSuggestions.length > 0 || isSearching) && (
        <div ref={suggestionsContainerRef} className="medical-history-search-suggestions">
          {isSearching && (
            <div className="medical-history-search-loading" style={{ padding: '8px 12px', color: '#999' }}>
              <Spin size="small" style={{ marginRight: 8 }} /> Searching...
            </div>
          )}

          {filteredSuggestions.map((suggestion, index) => {
            const suggestionKey = typeof suggestion.id === 'string' ? suggestion.id :
              typeof suggestion.label === 'string' ? suggestion.label :
                suggestion.id?.toString() || suggestion.label?.toString() || index;
            return (
              <div
                key={`${suggestionKey}-${index}`}
                className={`medical-history-suggestion-item ${index === selectedSuggestionIndex ? 'selected' : ''
                  }`}
                onMouseDown={(e) => {
                  e.preventDefault(); // Prevent blur from firing before click
                  handleSuggestionClick(suggestion);
                }}
                onMouseEnter={() => setSelectedSuggestionIndex(index)}
              >
                <span className="suggestion-label">{typeof suggestion.label === 'string' ? suggestion.label : suggestion.label?.label || suggestion.label?.name || suggestion.name || suggestion.id || 'Unknown'}</span>
                <span className="suggestion-category">
                  {typeof suggestion.category_display === 'string' ? suggestion.category_display :
                    typeof suggestion.category_name === 'string' ? suggestion.category_name :
                      typeof suggestion.category === 'string' ? suggestion.category :
                        suggestion.category_label || 'Category'}
                </span>
                {(() => {
                  const rawConf = suggestion.confidence ?? null;
                  const itemLabel = typeof suggestion.label === 'string' ? suggestion.label : suggestion.label?.label || suggestion.label?.name || suggestion.name || suggestion.id || '';
                  const conf = getConsistentConfidence(itemLabel, rawConf);
                  if (conf === null || conf === undefined || isNaN(Number(conf))) return null;
                  const pct = Math.round(Number(conf) > 1 ? Number(conf) : Number(conf) * 100);
                  return (
                    <span className="emr-suggestion-confidence" style={{ marginLeft: 'auto', marginRight: '10px' }}>
                      {pct}%
                    </span>
                  );
                })()}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );

  // Show hardcoded categories
  const categoriesRow = (
    <div style={{ 
      display: 'flex',
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'flex-start',
      alignContent: 'flex-start',
      padding: '16px 20px',
      margin: '24px -10px 0 -10px',
      gap: '12px',
      background: '#E7F2FF',
      borderRadius: '0 0 10px 10px',
      flex: 'none',
      order: 2,
      alignSelf: 'stretch',
      flexGrow: 0,
      borderTop: '1px solid #BFDBFE'
    }}>
      {hardcodedCategories.map((category, index) => (
        <div
          key={category.id}
          className="accordion-shared-chip"
          onClick={() => onSearchSubmit?.({ id: category.id, label: category.label, category: true })}
          style={{
            borderColor: '#BFDBFE',
            color: '#64748B',
            borderRadius: '10px',
            fontSize: '14px',
            padding: '10px 14px',
            height: '38px',
            minHeight: '38px'
          }}
        >
          <span>{category.label}</span>
          <span style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginLeft: '4px'
          }}>
            <svg width="14" height="14" viewBox="0 0 20 20" fill="none">
              <path d="M10 5V15M5 10H15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </span>
        </div>
      ))}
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
        {previewItems.map((item, index) => {
          // Ensure we use the custom label for other_history items
          const rawLabel = typeof item === 'string' ? item : (item?.label || item?.name || item?.id || 'Unknown');
          const cat = typeof item === 'object' ? (item?.category_id || item?.category) : undefined;
          let displayLabel = formatMedicalHistoryItemLabel(rawLabel, cat);
          displayLabel = displayLabel.replace(/^surgical\s*history:\s*surgical\s*history\s*/i, 'Surgical History: ');
          displayLabel = displayLabel.replace(/^procedure:\s*procedure\s*/i, 'Procedure: ');
          return (
            <span
              key={`${displayLabel}-${index}`}
              className="medical-history-collapsed-chip"
              onMouseEnter={() => setHoveredChip(index)}
              onMouseLeave={() => setHoveredChip(null)}
              onClick={(e) => e.stopPropagation()}
            >
              {displayLabel}
              {hoveredChip === index && (
                <i
                  className="fas fa-times chip-delete-icon"
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemoveChip?.(item);
                  }}
                  title="Delete"
                />
              )}
            </span>
          );
        })}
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
          isEmpty={!previewItems?.length}
        />
      }
      collapsedContent={collapsedSummary}
    >
      {_catalogLoading ? (
        <MedicalHistoryLoadingSkeleton />
      ) : (
        children
      )}
      {searchRow}
      {categoriesRow}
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
    id: PropTypes.string,
    label: PropTypes.string.isRequired,
    category: PropTypes.string,
    category_name: PropTypes.string,
    source: PropTypes.string,
  })),
  // NEW: Global search props
  onGlobalSearch: PropTypes.func,
  globalSearchResults: PropTypes.object,
  isSearching: PropTypes.bool,
  catalogLoading: PropTypes.bool,
  onClearAll: PropTypes.func,
  onPastHistory: PropTypes.func,
  onRemoveChip: PropTypes.func,
  onEditChip: PropTypes.func,
  previewItems: PropTypes.arrayOf(PropTypes.oneOfType([
    PropTypes.string,
    PropTypes.shape({
      id: PropTypes.string,
      label: PropTypes.string,
    })
  ])),
  children: PropTypes.node,
  medicalHistorySaving: PropTypes.bool,
};

export default EMRMedicalHistoryAccordion;
