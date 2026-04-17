import React, { forwardRef } from "react";
import PropTypes from "prop-types";

const EMRAccordion = forwardRef(({
  sectionId,
  isOpen,
  onToggle,
  header,
  collapsedContent,
  children,
  className = "",
  variant = "default",
  ...props
}, ref) => {
  const getVariantClasses = () => {
    switch (variant) {
      case "medical-history":
        return "medical-history-accordion";
      case "vital-signs":
        return "vital-signs-accordion";
      case "findings":
        return "findings-accordion";
      case "complaints":
        return "complaints-accordion";
      case "diagnosis":
        return "diagnosis-accordion";
      case "investigation":
        return "investigation-accordion";
      case "medicines":
        return "medicines-accordion";
      case "diagnostic-tests":
        return "diagnostic-tests-accordion";
      case "advice":
        return "advice-accordion";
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

      {isOpen ? (
        <div
          id={`${sectionId}-content`}
          className="accordion-expanded-content"
        >
          {children}
        </div>
      ) : collapsedContent ? (
        <div className="accordion-collapsed-content">
          {collapsedContent}
        </div>
      ) : null}
    </div>
  );
});

EMRAccordion.propTypes = {
  sectionId: PropTypes.string.isRequired,
  isOpen: PropTypes.bool.isRequired,
  onToggle: PropTypes.func.isRequired,
  header: PropTypes.node.isRequired,
  collapsedContent: PropTypes.node,
  children: PropTypes.node,
  className: PropTypes.string,
  variant: PropTypes.oneOf(["default", "medical-history", "vital-signs", "findings", "complaints", "diagnosis", "investigation", "medicines", "diagnostic-tests", "advice"]),
};

export default EMRAccordion;
