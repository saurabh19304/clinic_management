import React from "react";
import PropTypes from "prop-types";
import { Input, AutoComplete, Spin } from "antd";
import { SearchOutlined, EnterOutlined } from "@ant-design/icons";

/**
 * EMRAccordionSearch - Reusable search component for EMR accordions
 * 
 * @param {string} value - Current search value
 * @param {function} onChange - Callback when value changes
 * @param {function} onSelect - Callback when an option is selected (for AutoComplete)
 * @param {function} onSearch - Callback when search is triggered (Enter key)
 * @param {array} options - Options for AutoComplete (optional - if not provided, uses simple Input)
 * @param {string} placeholder - Placeholder text
 * @param {boolean} loading - Show loading spinner
 * @param {string} className - Additional CSS classes
 * @param {React.ReactNode} suffix - Custom suffix element
 * @param {React.ReactNode} prefix - Custom prefix element (default: SearchOutlined)
 * @param {boolean} allowClear - Show clear button
 * @param {function} validateInput - Validation function returning boolean
 * @param {function} onValidationError - Callback when validation fails
 * @param {string} size - Input size ('large' | 'middle' | 'small')
 * @param {number} minSearchLength - Minimum length to trigger search
 */
const EMRAccordionSearch = ({
  value,
  onChange,
  onSelect,
  onSearch,
  options = [],
  placeholder = "Search...",
  loading = false,
  className = "",
  suffix,
  prefix = <SearchOutlined style={{ color: "#9ca3af" }} />,
  allowClear = true,
  validateInput,
  onValidationError,
  size = "large",
  minSearchLength = 3,
  autoFocus = false,
  ...props
}) => {
  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !loading) {
      if (value && value.length >= minSearchLength) {
        if (!validateInput || validateInput(value)) {
          if (onSearch) onSearch(value);
        } else if (onValidationError) {
          onValidationError(value);
        }
      }
    }
  };

  const handleChange = (newValue) => {
    if (onChange) {
      if (!validateInput || validateInput(newValue) || newValue === "") {
        onChange(newValue);
      } else if (onValidationError) {
        onValidationError(newValue);
      }
    }
  };

  const defaultSuffix = loading ? (
    <Spin size="small" />
  ) : value && value.length >= minSearchLength ? (
    <div
      onClick={() => onSearch && onSearch(value)}
      style={{ pointerEvents: "auto", cursor: "pointer" }}
      className="complaints-open-enter-btn"
    >
      <EnterOutlined />
    </div>
  ) : null;

  const suffixElement = suffix !== undefined ? suffix : defaultSuffix;

  // If options provided, use AutoComplete
  if (options.length > 0 || onSelect) {
    return (
      <AutoComplete
        className={`emr-accordion-search ${className}`}
        value={value}
        options={options}
        onSelect={onSelect}
        onChange={handleChange}
        size={size}
        allowClear={allowClear}
        suffixIcon={suffixElement}
        autoFocus={autoFocus}
        defaultActiveFirstOption={true}
        filterOption={(inputValue, option) =>
          option.value.toUpperCase().indexOf(inputValue.toUpperCase()) !== -1
        }
        {...props}
      >
        <Input
          prefix={prefix}
          placeholder={placeholder}
          maxLength={props.maxLength || 60}
          onKeyPress={handleKeyPress}
        />
      </AutoComplete>
    );
  }

  // Simple Input variant
  return (
    <Input
      className={`emr-accordion-search ${className}`}
      prefix={prefix}
      placeholder={placeholder}
      value={value}
      maxLength={props.maxLength || 60}
      onChange={(e) => handleChange(e.target.value)}
      onKeyPress={handleKeyPress}
      allowClear={allowClear}
      size={size}
      suffix={suffixElement}
      autoFocus={autoFocus}
      {...props}
    />
  );
};

EMRAccordionSearch.propTypes = {
  value: PropTypes.string,
  onChange: PropTypes.func,
  onSelect: PropTypes.func,
  onSearch: PropTypes.func,
  options: PropTypes.array,
  placeholder: PropTypes.string,
  loading: PropTypes.bool,
  className: PropTypes.string,
  suffix: PropTypes.node,
  prefix: PropTypes.node,
  allowClear: PropTypes.bool,
  validateInput: PropTypes.func,
  onValidationError: PropTypes.func,
  size: PropTypes.oneOf(["large", "middle", "small"]),
  minSearchLength: PropTypes.number,
  autoFocus: PropTypes.bool,
};

export default EMRAccordionSearch;
