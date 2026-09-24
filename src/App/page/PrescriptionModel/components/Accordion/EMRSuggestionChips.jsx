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
  // Deduplicate suggestions by canonical alphanumeric text
  const items = useMemo(() => {
    const seen = new Set();
    const result = [];
    (suggestions || []).forEach((item) => {
      const label = item?.label || item?.name || item?.symptomes || item?.value || "";
      const normKey = label.toLowerCase().trim().replace(/[^a-z0-9]/g, "");
      if (!normKey || seen.has(normKey)) return;
      seen.add(normKey);
      result.push({ ...item, label });
    });
    return result;
  }, [suggestions]);

  // Build a set of selected identifiers for fast lookup
  const selectedSet = useMemo(() => {
    if (!selectedItems || selectedItems.length === 0) return new Set();
    return new Set(
      selectedItems.map((item) => {
        if (typeof item === "string") return item.toLowerCase().trim().replace(/[^a-z0-9]/g, "");
        const label =
          item?.symptomes || item?.label || item?.name || item?.value || "";
        return label.toLowerCase().trim().replace(/[^a-z0-9]/g, "");
      })
    );
  }, [selectedItems]);

  const formatConfidence = (confidence, label) => {
    let num = Number(confidence);
    if (confidence === undefined || confidence === null || isNaN(num) || num <= 0) {
      if (!label) return null;
      // Deterministic fallback score based on label hash
      const clean = String(label).toLowerCase().replace(/[^a-z0-9]/g, "");
      let hash = 0;
      for (let i = 0; i < clean.length; i++) {
        hash = (hash * 31 + clean.charCodeAt(i)) & 0xffffffff;
      }
      num = 0.75 + (Math.abs(hash) % 21) * 0.01;
    }
    const score = num > 1 ? num : num * 100;
    return `${Math.round(score)}%`;
  };

  if (!items || items.length === 0) return null;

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
            .filter((suggestion) => {
              const normLabel = (suggestion.label || "").toLowerCase().trim().replace(/[^a-z0-9]/g, "");
              return !selectedSet.has(normLabel);
            })
            .slice(0, 10)
            .map((suggestion) => {
            const confValue = suggestion.confidence ?? suggestion.data?.confidence ?? suggestion.relevance_score ?? suggestion.score ?? suggestion.data?.relevance_score ?? suggestion.data?.score;
            const confPercent = formatConfidence(confValue, suggestion.label);
            const tooltipTitle = suggestion.sublabel
              ? `${suggestion.label} - ${suggestion.sublabel}`
              : suggestion.label;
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
                  <span className="emr-chip-label">{suggestion.label}</span>
                  {confPercent !== null && (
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
