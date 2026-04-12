import React from "react";
import PropTypes from "prop-types";
import { Button } from "antd";
import { CloseOutlined } from "@ant-design/icons";
import SectionHeader from "../SectionHeader";
import AccordionTriangleArrow from "../../../../assest/images/dashboard/accordion_triangle_arrow.svg";

/**
 * EMRAccordionHeader - Header component for EMR accordions
 * 
 * @param {string} title - Section title
 * @param {React.ReactNode} icon - Icon component
 * @param {boolean} isOpen - Whether accordion is expanded
 * @param {function} onClose - Callback when close button is clicked
 * @param {React.ReactNode} actions - Additional action buttons (shown when open)
 * @param {React.ReactNode} collapsedSummary - Summary shown in header when collapsed
 */
const EMRAccordionHeader = ({
  title,
  icon,
  isOpen,
  onClose,
  actions,
  collapsedSummary,
  showCloseButton = true,
  ariaLabel = "Toggle section",
  closeButtonClass = "medical-history-close-btn",
  customTitleClass,
}) => {
  const handleClose = (e) => {
    if (e) e.stopPropagation();
    if (onClose) onClose(e);
  };

  return (
    <>
      {!isOpen ? (
        <SectionHeader title={title} icon={icon} />
      ) : (
        collapsedSummary || <SectionHeader title={title} icon={icon} />
      )}

      <div
        className="clinic-notes-accordion-header-right ms-auto d-flex align-items-center"
        onClick={(e) => e.stopPropagation()}
      >
        {isOpen ? (
          <>
            {actions}
            {showCloseButton && (
              <Button
                className={closeButtonClass}
                shape="circle"
                icon={<CloseOutlined />}
                onClick={handleClose}
                aria-label={ariaLabel}
              />
            )}
          </>
        ) : (
          <img
            src={AccordionTriangleArrow}
            alt="toggle"
            className="clinic-notes-arrow-icon"
          />
        )}
      </div>
    </>
  );
};

EMRAccordionHeader.propTypes = {
  title: PropTypes.string.isRequired,
  icon: PropTypes.node.isRequired,
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func,
  actions: PropTypes.node,
  collapsedSummary: PropTypes.node,
  showCloseButton: PropTypes.bool,
  ariaLabel: PropTypes.string,
  closeButtonClass: PropTypes.string,
  customTitleClass: PropTypes.string,
};

export default EMRAccordionHeader;
