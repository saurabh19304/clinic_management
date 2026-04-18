import React from "react";
import PropTypes from "prop-types";
import { PlusOutlined, CloseOutlined } from "@ant-design/icons";

/**
 * EMRAccordionChips - Reusable chip grid component for EMR accordions
 * 
 * @param {array} items - Array of chip items { id, label, value, data, ... }
 * @param {array} selectedItems - Array of selected item identifiers (or full objects)
 * @param {function} onToggle - Callback when chip is toggled: (item, isSelected) => void
 * @param {function} onClick - Callback when chip is clicked: (item) => void
 * @param {function} getKey - Function to extract unique key from item
 * @param {function} getLabel - Function to extract display label from item
 * @param {function} isSelected - Function to check if item is selected (item, selectedItems) => boolean
 * @param {string} className - Additional CSS classes for container
 * @param {string} chipClassName - CSS class for individual chips
 * @param {string} variant - Visual variant ('default' | 'most-used' | 'quick-add' | 'selected')
 * @param {string} searchFilter - Filter chips by search text
 * @param {React.ReactNode} icon - Optional icon to show on chip (variant dependent)
 * @param {boolean} showPlusIcon - Show plus icon on unselected chips
 * @param {boolean} showCloseIcon - Show close icon on selected chips
 * @param {boolean} disabled - Disable all chips
 */
const EMRAccordionChips = ({
  items = [],
  selectedItems = [],
  onToggle,
  onClick,
  onRemove,
  getKey = (item) => {
    if (item == null) return '';
    if (typeof item === 'string') return item;
    if (typeof item === 'number') return String(item);
    return item.id || item.key || JSON.stringify(item) || String(item);
  },
  getLabel = (item) => {
    if (item == null) return '';
    if (typeof item === 'string') return item;
    const label = item.label || item.name || item.value;
    if (typeof label === 'string') return label;
    return String(label || item);
  },
  isSelected = (item, selected) => {
    const itemKey = getKey(item);
    return selected.some((sel) => {
      const selKey = getKey(sel);
      return selKey === itemKey;
    });
  },
  className = "",
  chipClassName = "",
  variant = "default",
  searchFilter = "",
  showPlusIcon = false,
  showCloseIcon = false,
  disabled = false,
}) => {
  const handleChipClick = (item) => {
    if (disabled) return;

    const selected = isSelected(item, selectedItems);

    if (onToggle) {
      onToggle(item, !selected);
    }

    if (onClick) {
      onClick(item, selected);
    }
  };

  const getChipClasses = (selected) => {
    const baseClasses = ["emr-accordion-chip"];
    
    switch (variant) {
      case "most-used":
        baseClasses.push("medical-history-chip-btn", "medical-history-chip-most");
        break;
      case "quick-add":
        baseClasses.push("medical-history-chip-btn", "medical-history-chip-quick", "with-plus");
        break;
      case "complaints":
        baseClasses.push("complaints-open-chip");
        break;
      default:
        baseClasses.push("emr-chip-default");
    }

    if (selected) {
      baseClasses.push("selected");
    }

    if (chipClassName) {
      baseClasses.push(chipClassName);
    }

    return baseClasses.join(" ");
  };

  // Filter items by search text if provided
  const filteredItems = searchFilter?.trim()
    ? items.filter((item) => {
        const label = getLabel(item)?.toString().toLowerCase() || "";
        return label.includes(searchFilter.trim().toLowerCase());
      })
    : items;

  // Deduplicate items by key
  const seenKeys = new Set();
  const dedupedItems = filteredItems.filter((item) => {
    const key = getKey(item);
    if (seenKeys.has(key)) return false;
    seenKeys.add(key);
    return true;
  });

  return (
    <div className={`emr-accordion-chips-grid ${className}`}>
      {dedupedItems.map((item, index) => {
        const key = getKey(item) || `chip-${index}`;
        const label = getLabel(item);
        const selected = isSelected(item, selectedItems);

        return (
          <button
            key={`${key}-${index}`}
            type="button"
            className={getChipClasses(selected)}
            onClick={() => handleChipClick(item)}
            disabled={disabled}
            title={label}
          >
            <span className="emr-accordion-chip-label">{label}</span>
            {showPlusIcon && !selected && (
              <PlusOutlined className="emr-accordion-chip-plus" />
            )}
            {showCloseIcon && selected && (
              <CloseOutlined className="emr-accordion-chip-close" />
            )}
            {onRemove && variant === "most-used" && (
              <span
                className="chip-remove-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  onRemove(item);
                }}
                title="Remove"
              >
                ×
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};

EMRAccordionChips.propTypes = {
  items: PropTypes.array.isRequired,
  selectedItems: PropTypes.array,
  onToggle: PropTypes.func,
  onClick: PropTypes.func,
  onRemove: PropTypes.func,
  getKey: PropTypes.func,
  getLabel: PropTypes.func,
  isSelected: PropTypes.func,
  className: PropTypes.string,
  chipClassName: PropTypes.string,
  variant: PropTypes.oneOf(["default", "most-used", "quick-add", "complaints"]),
  searchFilter: PropTypes.string,
  showPlusIcon: PropTypes.bool,
  showCloseIcon: PropTypes.bool,
  disabled: PropTypes.bool,
};

export default EMRAccordionChips;
