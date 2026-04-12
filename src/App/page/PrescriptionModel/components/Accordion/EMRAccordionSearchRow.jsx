import React from "react";
import PropTypes from "prop-types";
import { Button } from "antd";
import EMRAccordionSearch from "./EMRAccordionSearch";

/**
 * EMRAccordionSearchRow - A search row with input and action buttons
 * 
 * @param {string} value - Search value
 * @param {function} onChange - Search value change handler
 * @param {function} onSearch - Search trigger handler
 * @param {array} options - AutoComplete options
 * @param {function} onSelect - AutoComplete select handler
 * @param {string} placeholder - Search placeholder
 * @param {boolean} loading - Show loading state
 * @param {React.ReactNode} actionButton - Primary action button
 * @param {array} extraButtons - Additional buttons to show
 * @param {function} validateInput - Input validation function
 * @param {function} onValidationError - Validation error handler
 * @param {string} className - Additional CSS classes
 * @param {string} size - Input size
 * @param {number} minSearchLength - Minimum search length
 */
const EMRAccordionSearchRow = ({
  value,
  onChange,
  onSearch,
  options = [],
  onSelect,
  placeholder = "Search...",
  loading = false,
  actionButton,
  extraButtons = [],
  validateInput,
  onValidationError,
  className = "",
  size = "large",
  minSearchLength = 3,
  autoFocus = false,
}) => {
  return (
    <div className={`emr-accordion-search-row ${className}`}>
      <EMRAccordionSearch
        value={value}
        onChange={onChange}
        onSearch={onSearch}
        options={options}
        onSelect={onSelect}
        placeholder={placeholder}
        loading={loading}
        validateInput={validateInput}
        onValidationError={onValidationError}
        size={size}
        minSearchLength={minSearchLength}
        autoFocus={autoFocus}
        className="emr-accordion-search-input"
      />
      
      {extraButtons.length > 0 && (
        <div className="emr-accordion-search-actions">
          {extraButtons.map((btn, index) => (
            <React.Fragment key={index}>
              {btn}
            </React.Fragment>
          ))}
        </div>
      )}
      
      {actionButton && (
        <div className="emr-accordion-search-action">
          {actionButton}
        </div>
      )}
    </div>
  );
};

/**
 * Pre-configured action button presets
 */
export const SearchRowPresets = {
  addButton: ({ onClick, label = "Add", icon }) => (
    <Button className="emr-accordion-add-btn" onClick={onClick} icon={icon}>
      {icon && !label ? null : label}
    </Button>
  ),
  
  clearButton: ({ onClick, label = "Clear" }) => (
    <Button className="emr-accordion-clear-btn" onClick={onClick}>
      {label}
    </Button>
  ),
  
  pastButton: ({ onClick, label = "Past" }) => (
    <Button className="emr-accordion-past-btn" onClick={onClick}>
      {label}
    </Button>
  ),
};

EMRAccordionSearchRow.propTypes = {
  value: PropTypes.string,
  onChange: PropTypes.func,
  onSearch: PropTypes.func,
  options: PropTypes.array,
  onSelect: PropTypes.func,
  placeholder: PropTypes.string,
  loading: PropTypes.bool,
  actionButton: PropTypes.node,
  extraButtons: PropTypes.arrayOf(PropTypes.node),
  validateInput: PropTypes.func,
  onValidationError: PropTypes.func,
  className: PropTypes.string,
  size: PropTypes.oneOf(["large", "middle", "small"]),
  minSearchLength: PropTypes.number,
  autoFocus: PropTypes.bool,
};

export default EMRAccordionSearchRow;
