import React from "react";
import PropTypes from "prop-types";
import { Button } from "antd";
import { CloseOutlined } from "@ant-design/icons";
import SectionHeader from "../SectionHeader";
import AccordionTriangleArrow from "../../../../assest/images/dashboard/accordion_triangle_arrow.svg";

const EMRAccordionHeader = ({
  title,
  icon,
  isOpen,
  onClose,
  actions,
  _collapsedSummary,
  collapsedActions,
  showCloseButton = true,
  ariaLabel = "Toggle section",
  closeButtonClass = "medical-history-close-btn",
  _customTitleClass,
}) => {
  const handleClose = (e) => {
    if (e) e.stopPropagation();
    if (onClose) onClose(e);
  };

  return (
    <>
      <SectionHeader title={title} icon={icon} />

      <div
        className="clinic-notes-accordion-header-right ms-auto d-flex align-items-center"
      >
        {isOpen ? (
          <>
            {actions}
            {showCloseButton && (
              <Button
                className={closeButtonClass}
                shape="circle"
                onClick={handleClose}
                aria-label={ariaLabel}
              >
                <CloseOutlined />
              </Button>
            )}
          </>
        ) : (
          <>
            {collapsedActions}
            <img
              src={AccordionTriangleArrow}
              alt="toggle"
              className="clinic-notes-arrow-icon"
            />
          </>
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
  _collapsedSummary: PropTypes.node,
  collapsedActions: PropTypes.node,
  showCloseButton: PropTypes.bool,
  ariaLabel: PropTypes.string,
  closeButtonClass: PropTypes.string,
  _customTitleClass: PropTypes.string,
};

export default EMRAccordionHeader;
