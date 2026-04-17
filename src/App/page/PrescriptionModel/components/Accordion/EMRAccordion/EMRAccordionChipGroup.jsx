/**
 * EMRAccordionChipGroup - A labeled group of chips for EMR accordions
 * 
 * @param {string} title - Group title/label
 * @param {React.ReactNode} icon - Icon to display next to title (default: BulbOutlined)
 * @param {array} items - Chip items (passed to EMRAccordionChips)
 * @param {array} selectedItems - Selected items (passed to EMRAccordionChips)
 * @param {function} onToggle - Toggle callback (passed to EMRAccordionChips)
 * @param {function} onClick - Click callback for chip click actions
 * @param {string} className - Additional CSS classes for container
 * @param {string} variant - Visual variant ('default' | 'most-used' | 'quick-add')
 * @param {string} searchFilter - Filter chips by search text
 * @param {boolean} showHeader - Show the header with title and icon
 * @param {function} getKey - Function to extract key from item
 * @param {function} getLabel - Function to extract label from item
 * @param {boolean} showPlusIcon - Show plus icon on chips
 * @param {boolean} showCloseIcon - Show close icon on chips
 * @param {boolean} loading - Show loading spinner while data is loading
 */

import React from "react";
import PropTypes from "prop-types";
import { BulbOutlined } from "@ant-design/icons";
import { Spin } from "antd";
import EMRAccordionChips from "./EMRAccordionChips";

const EMRAccordionChipGroup = ({
  title,
  icon = <BulbOutlined className="emr-chip-group-icon" aria-hidden />,
  items = [],
  selectedItems = [],
  onToggle,
  onClick,
  onRemove,
  className = "",
  variant = "default",
  searchFilter = "",
  showHeader = true,
  getKey,
  getLabel,
  showPlusIcon = false,
  showCloseIcon = false,
  loading = false,
}) => {
  const getContainerClasses = () => {
    const classes = ["emr-accordion-chip-group"];

    switch (variant) {
      case "most-used":
        classes.push("medical-history-most-used-wrap");
        break;
      case "quick-add":
        classes.push("medical-history-quick-add-footer");
        break;
      case "default":
      default:
        classes.push("emr-chip-group-default");
    }

    if (className) {
      classes.push(className);
    }

    return classes.join(" ");
  };

  const getTitleClasses = () => {
    switch (variant) {
      case "most-used":
        return "medical-history-most-used-heading";
      default:
        return "emr-chip-group-title";
    }
  };

  const getGridClasses = () => {
    switch (variant) {
      case "most-used":
        return "medical-history-chip-grid medical-history-most-used-grid";
      case "quick-add":
        return "medical-history-chip-grid medical-history-group-grid";
      default:
        return "emr-chip-group-grid";
    }
  };

  return (
    <div className={getContainerClasses()}>
      {showHeader && title && (
        <div className={getTitleClasses()}>
          {icon}
          {title}
          {loading && <Spin size="small" style={{ marginLeft: 8 }} />}
        </div>
      )}
      <EMRAccordionChips
        items={items}
        selectedItems={selectedItems}
        onToggle={onToggle}
        onClick={onClick}
        onRemove={onRemove}
        getKey={getKey}
        getLabel={getLabel}
        className={getGridClasses()}
        variant={variant === "quick-add" ? "quick-add" : variant === "most-used" ? "most-used" : "default"}
        searchFilter={searchFilter}
        showPlusIcon={showPlusIcon || variant === "quick-add"}
        showCloseIcon={showCloseIcon}
      />
    </div>
  );
};

EMRAccordionChipGroup.propTypes = {
  title: PropTypes.string,
  icon: PropTypes.node,
  items: PropTypes.array,
  selectedItems: PropTypes.array,
  onToggle: PropTypes.func,
  onClick: PropTypes.func,
  onRemove: PropTypes.func,
  className: PropTypes.string,
  variant: PropTypes.oneOf(["default", "most-used", "quick-add"]),
  searchFilter: PropTypes.string,
  showHeader: PropTypes.bool,
  getKey: PropTypes.func,
  getLabel: PropTypes.func,
  showPlusIcon: PropTypes.bool,
  showCloseIcon: PropTypes.bool,
  loading: PropTypes.bool,
};

export default EMRAccordionChipGroup;
