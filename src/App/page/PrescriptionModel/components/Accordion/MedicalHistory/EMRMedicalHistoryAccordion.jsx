import React, { forwardRef, useState, useMemo, useEffect, useRef } from "react";
import PropTypes from "prop-types";
import { Button, Input, Spin } from "antd";
import { SearchOutlined } from "@ant-design/icons";
import EMRAccordion from "../EMRAccordion/EMRAccordion";
import EMRAccordionHeader from "../EMRAccordion/EMRAccordionHeader";
import MedicalHistoryLoadingSkeleton from "../../../../../components/LoadingStates/MedicalHistoryLoadingSkeleton";
import "./EMRMedicalHistoryAccordion.css";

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

  // Hover/edit states for collapsed chips
  const [hoveredChip, setHoveredChip] = useState(null);
  const [editingChip, setEditingChip] = useState(null);
  const [editValue, setEditValue] = useState('');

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
        // Flatten results from all categories
        const flattened = [];
        if (results?.results_by_category) {
          Object.entries(results.results_by_category).forEach(([category, data]) => {
            if (data?.results && Array.isArray(data.results)) {
              data.results.forEach(item => {
                flattened.push({
                  ...item,
                  category_name: category,
                  category_display: formatCategoryName(category)
                });
              });
            }
          });
        }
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
    
    // If we have API search results, use them
    if (searchResults.length > 0) {
      return searchResults;
    }
    
    // Fallback to local filtering
    const query = searchValue.toLowerCase().trim();
    
    // Check if search matches any category name
    const matchingCategories = searchSuggestions
      ?.map(s => s.category_name || s.category)
      ?.filter((cat, idx, arr) => arr.indexOf(cat) === idx)
      ?.filter(cat => cat?.toLowerCase().includes(query)) || [];
    
    if (matchingCategories.length > 0) {
      return searchSuggestions?.filter(s => 
        matchingCategories.includes(s.category_name || s.category)
      ) || [];
    }
    
    // Otherwise, search chip labels
    return searchSuggestions
      ?.filter(s => s.label?.toLowerCase().includes(query))
      ?.slice(0, 10) || [];
  }, [searchValue, searchSuggestions, searchResults]);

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
    <div ref={searchRowRef} className="medical-history-search-row" style={{ position: 'relative' }}>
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
      {showSuggestions && (filteredSuggestions.length > 0 || isSearching) && (
        <div className="medical-history-search-suggestions">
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
              className={`medical-history-suggestion-item ${
                index === selectedSuggestionIndex ? 'selected' : ''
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
              {suggestion.source && suggestion.source !== 'local' && (
                <span className="suggestion-source" style={{ fontSize: '10px', color: '#999', marginLeft: '8px' }}>
                  {suggestion.source}
                </span>
              )}
            </div>
          );
          })}
        </div>
      )}
    </div>
  );

  // Show hardcoded categories only when no backend data and not searching
  const categoriesRow = !searchValue?.trim() && (!searchSuggestions || searchSuggestions.length === 0) && (
    <div className="medical-history-categories-row" style={{ 
      padding: '16px 12px',
      background: '#e6f3ff',
      borderRadius: '8px',
      marginTop: '12px'
    }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
        {hardcodedCategories.map((category) => (
          <Button
            key={category.id}
            size="small"
            type="text"
            className="medical-history-category-btn"
            style={{
              border: '1px solid #b3d9ff',
              borderRadius: '20px',
              padding: '6px 16px',
              fontSize: '13px',
              color: '#0066cc',
              background: '#ffffff',
              cursor: 'pointer',
              fontWeight: '500',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              transition: 'all 0.2s ease',
              boxShadow: '0 1px 3px rgba(0, 102, 204, 0.1)'
            }}
            onClick={() => {
              // Trigger modal or action for this category
              onSearchSubmit?.(category);
            }}
            onMouseEnter={(e) => {
              e.target.style.background = '#f0f8ff';
              e.target.style.borderColor = '#80bfff';
            }}
            onMouseLeave={(e) => {
              e.target.style.background = '#ffffff';
              e.target.style.borderColor = '#b3d9ff';
            }}
          >
            <span style={{ 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              width: '18px',
              height: '18px',
              borderRadius: '50%',
              background: '#0066cc',
              color: '#ffffff',
              fontSize: '12px',
              fontWeight: 'bold',
              flexShrink: 0
            }}>
              +
            </span>
            {category.label}
          </Button>
        ))}
      </div>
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
          const displayLabel = typeof item === 'string' ? item : (item?.label || item?.name || item?.id || 'Unknown');
          const isEditing = editingChip === index;
          return (
            <span
              key={`${displayLabel}-${index}`}
              className="medical-history-collapsed-chip"
              onMouseEnter={() => setHoveredChip(index)}
              onMouseLeave={() => setHoveredChip(null)}
              onClick={(e) => e.stopPropagation()}
            >
              {isEditing ? (
                <input
                  className="chip-edit-input"
                  value={editValue}
                  onChange={(e) => setEditValue(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.stopPropagation();
                      if (editValue.trim() !== '') {
                        onEditChip?.(index, editValue);
                      }
                      setEditingChip(null);
                    }
                    if (e.key === 'Escape') {
                      e.stopPropagation();
                      setEditingChip(null);
                    }
                  }}
                  onBlur={() => {
                    if (editValue.trim() !== '') {
                      onEditChip?.(index, editValue);
                    }
                    setEditingChip(null);
                  }}
                  autoFocus
                  onClick={(e) => e.stopPropagation()}
                />
              ) : (
                <>
                  {displayLabel}
                  {hoveredChip === index && (
                    <>
                      <i
                        className="fas fa-pencil-alt chip-edit-icon"
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditValue(displayLabel);
                          setEditingChip(index);
                        }}
                        title="Edit"
                      />
                      <i
                        className="fas fa-times chip-delete-icon"
                        onClick={(e) => {
                          e.stopPropagation();
                          onRemoveChip?.(item);
                        }}
                        title="Delete"
                      />
                    </>
                  )}
                </>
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
      {searchRow}
      {categoriesRow}
      {_catalogLoading ? (
        <MedicalHistoryLoadingSkeleton />
      ) : (
        children
      )}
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
