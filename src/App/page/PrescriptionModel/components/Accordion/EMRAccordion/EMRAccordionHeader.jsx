import React from "react";
import PropTypes from "prop-types";
import SectionHeader from "../../SectionHeader";
import AccordionTriangleArrow from "../../../../../assest/images/dashboard/accordion_triangle_arrow.svg";
import EMRCloseButton from "./EMRCloseButton";

const EMRAccordionHeader = ({
  title,
  icon,
  isOpen,
  onClose,
  actions,
  collapsedActions,
  showCloseButton = true,
  ariaLabel = "Toggle section",
  closeButtonClass = "",
  isEmpty = false,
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
              <EMRCloseButton
                onClick={handleClose}
                ariaLabel={ariaLabel}
                className={closeButtonClass}
              />
            )}
          </>
        ) : (
          <>
            {collapsedActions}
            {isEmpty && !collapsedActions && (
              <span className="clinic-notes-empty-label">Empty</span>
            )}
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
  collapsedActions: PropTypes.node,
  showCloseButton: PropTypes.bool,
  ariaLabel: PropTypes.string,
  closeButtonClass: PropTypes.string,
  isEmpty: PropTypes.bool,
};

export default EMRAccordionHeader;
