import React, { useMemo } from "react";
import PropTypes from "prop-types";
import { Tooltip } from "antd";
import {
  SUGGESTION_CATEGORY_LABELS,
  groupSuggestionsByCategory,
} from "../../../../services/emrSuggestionsService";
import "./EMRSuggestionChips.css";

/**
 * Reusable component that renders EMR suggestion chips grouped by category.
 *
 * @param {Array}    suggestions       - Array of suggestion objects from the API
 * @param {Function} onSelect          - Called with (suggestion) when a chip is clicked
 * @param {Array}    selectedItems     - Array of currently selected item labels/ids to mark as selected
 * @param {string}   [sectionLabel]    - Optional label for the section (e.g. "Suggestions")
 * @param {number}   [maxPerGroup=10]  - Max chips to show per category group
 */
const EMRSuggestionChips = ({
  suggestions = [],
  onSelect,
  selectedItems = [],
  sectionLabel = "Suggestions",
  maxPerGroup = 10,
}) => {
  // Removed grouping logic, using flat array as returned by API
  const items = suggestions || [];

  // Build a set of selected identifiers for fast lookup
  const selectedSet = useMemo(() => {
    if (!selectedItems || selectedItems.length === 0) return new Set();
    return new Set(
      selectedItems.map((item) => {
        if (typeof item === "string") return item.toLowerCase();
        const label =
          item?.symptomes || item?.label || item?.name || item?.value || "";
        return label.toLowerCase();
      })
    );
  }, [selectedItems]);

  const formatConfidence = (confidence) => {
    if (confidence === undefined || confidence === null || isNaN(confidence)) return null;
    const score = confidence > 1 ? confidence : confidence * 100;
    return `${Math.round(score)}%`;
  };

  if (!items || items.length === 0) return null;

  console.log('EMRSuggestionChips - sectionLabel:', sectionLabel, 'items:', items);

  return (
    <div className="emr-suggestions-container">
      {sectionLabel && (
        <div className="emr-suggestions-section-label">
          {sectionLabel}
        </div>
      )}
      <div className="emr-suggestions-group">
        <div className="emr-suggestions-chips-row">
          {items
            .filter((suggestion) => !selectedSet.has((suggestion.label || "").toLowerCase()))
            .slice(0, 10)
            .map((suggestion) => {
            const confValue = suggestion.confidence ?? suggestion.data?.confidence ?? suggestion.relevance_score ?? suggestion.score ?? suggestion.data?.relevance_score ?? suggestion.data?.score;
            const confPercent = formatConfidence(confValue);
            const tooltipTitle = suggestion.sublabel
              ? `${suggestion.label} - ${suggestion.sublabel}`
              : suggestion.label;
            console.log('EMRSuggestionChips - sectionLabel:', sectionLabel, 'suggestion:', suggestion, 'confValue:', confValue, 'confPercent:', confPercent);
            return (
              <Tooltip
                key={suggestion.id || suggestion.label}
                title={tooltipTitle}
                placement="top"
                mouseEnterDelay={0.25}
              >
                <button
                  className="emr-suggestion-chip"
                  onClick={() => onSelect(suggestion)}
                  type="button"
                >
                  <span>{suggestion.label}</span>
                  {/* {suggestion.sublabel && (
                    <span className="emr-suggestion-sublabel">
                      {suggestion.sublabel}
                    </span>
                  )} */}
                  {confPercent && (
                    <span className="emr-suggestion-confidence">
                      {confPercent}
                    </span>
                  )}
                </button>
              </Tooltip>
            );
          })}
        </div>
      </div>
    </div>
  );
};

EMRSuggestionChips.propTypes = {
  suggestions: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string,
      label: PropTypes.string.isRequired,
      sublabel: PropTypes.string,
      category: PropTypes.string,
      source: PropTypes.string,
      confidence: PropTypes.number,
      metadata: PropTypes.object,
    })
  ),
  onSelect: PropTypes.func.isRequired,
  selectedItems: PropTypes.array,
  sectionLabel: PropTypes.string,
  maxPerGroup: PropTypes.number,
};



export default EMRSuggestionChips;
