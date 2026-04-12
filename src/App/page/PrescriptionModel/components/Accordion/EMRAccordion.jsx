import React from "react";
import PropTypes from "prop-types";

/**
 * EMRAccordion - A reusable accordion wrapper component for EMR sections
 * 
 * @param {string} sectionId - Unique identifier for the accordion section
 * @param {boolean} isOpen - Whether the accordion is expanded
 * @param {function} onToggle - Callback when accordion header is clicked
 * @param {React.ReactNode} header - Header component (use EMRAccordionHeader)
 * @param {React.ReactNode} collapsedContent - Content shown when accordion is collapsed
 * @param {React.ReactNode} children - Content shown when accordion is expanded
 * @param {string} className - Additional CSS classes
 * @param {React.RefObject} ref - Ref for scrolling to section
 * @param {string} variant - Visual variant ('default' | 'medical-history' | 'vital-signs')
 */
const EMRAccordion = ({
  sectionId,
  isOpen,
  onToggle,
  header,
  collapsedContent,
  children,
  className = "",
  variant = "default",
  ref,
  ...props
}) => {
  const getVariantClasses = () => {
    switch (variant) {
      case "medical-history":
        return "medical-history-accordion";
      case "vital-signs":
        return "vital-signs-accordion";
      case "findings":
        return "findings-accordion";
      case "medicines":
        return "medicines-accordion";
      case "diagnostic-tests":
        return "diagnostic-tests-accordion";
      default:
        return "";
    }
  };

  return (
    <div
      ref={ref}
      id={sectionId}
      className={`clinic-notes-accordion ${getVariantClasses()} ${isOpen ? "is-open" : ""} ${className}`}
      {...props}
    >
      <div
        className="clinic-notes-accordion-header d-flex justify-content-between align-items-center"
        onClick={onToggle}
        style={{ cursor: "pointer" }}
        role="button"
        aria-expanded={isOpen}
        aria-controls={`${sectionId}-content`}
      >
        {header}
      </div>

      {!isOpen ? (
        <div className="accordion-collapsed-content">
          {collapsedContent}
        </div>
      ) : (
        <div
          id={`${sectionId}-content`}
          className="accordion-expanded-content"
        >
          {children}
        </div>
      )}
    </div>
  );
};

EMRAccordion.propTypes = {
  sectionId: PropTypes.string.isRequired,
  isOpen: PropTypes.bool.isRequired,
  onToggle: PropTypes.func.isRequired,
  header: PropTypes.node.isRequired,
  collapsedContent: PropTypes.node,
  children: PropTypes.node,
  className: PropTypes.string,
  variant: PropTypes.oneOf(["default", "medical-history", "vital-signs", "findings", "medicines", "diagnostic-tests"]),
  ref: PropTypes.object,
};

export default EMRAccordion;
