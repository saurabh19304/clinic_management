import React from "react";
import PropTypes from "prop-types";

/**
 * EMRAccordionContent - Content wrapper for expanded accordion state
 * 
 * @param {React.ReactNode} children - Content elements
 * @param {string} className - Additional CSS classes
 * @param {string} padding - Padding size ('none' | 'small' | 'medium' | 'large')
 * @param {boolean} bordered - Whether to add border top separator
 */
const EMRAccordionContent = ({
  children,
  className = "",
  padding = "medium",
  bordered = false,
  ...props
}) => {
  const getPaddingClass = () => {
    switch (padding) {
      case "none":
        return "p-0";
      case "small":
        return "p-2";
      case "large":
        return "p-4";
      case "medium":
      default:
        return "p-3";
    }
  };

  return (
    <div
      className={`accordion-content-wrapper ${getPaddingClass()} ${bordered ? "border-top" : ""} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

EMRAccordionContent.propTypes = {
  children: PropTypes.node.isRequired,
  className: PropTypes.string,
  padding: PropTypes.oneOf(["none", "small", "medium", "large"]),
  bordered: PropTypes.bool,
};

export default EMRAccordionContent;
