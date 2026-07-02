import React, { forwardRef } from "react";
import PropTypes from "prop-types";
import EMRAccordion from "../EMRAccordion/EMRAccordion";
import EMRAccordionHeader from "../EMRAccordion/EMRAccordionHeader";
import { Button } from "antd";
import { SettingOutlined } from "@ant-design/icons";

const EMRVitalSignsAccordionNew = forwardRef(({
  isOpen,
  onToggle,
  onClose,
  onSettingsClick,
  onClearAll,
  hasData,
  collapsedContent,
  children,
}, ref) => {
  return (
    <EMRAccordion
      ref={ref}
      sectionId="vital-signs"
      variant="vital-signs"
      isOpen={isOpen}
      onToggle={onToggle}
      header={
        <EMRAccordionHeader
          title="Vitals Signs"
          icon={<i className="fas fa-heartbeat" />}
          isOpen={isOpen}
          onClose={onClose}
          actions={
            <Button
              type="default"
              className="vital-signs-settings-btn"
              shape="circle"
              icon={<SettingOutlined />}
              onClick={onSettingsClick}
              aria-label="Vitals settings"
            />
          }
          collapsedActions={
            hasData ? (
              <button
                className="medical-history-action-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  onClearAll?.();
                }}
              >
                <i className="fas fa-eraser" /> Clear all
              </button>
            ) : null
          }
          ariaLabel="Close vitals section"
          isEmpty={!hasData}
        />
      }
      collapsedContent={collapsedContent}
    >
      {children}
    </EMRAccordion>
  );
});

EMRVitalSignsAccordionNew.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onToggle: PropTypes.func.isRequired,
  onClose: PropTypes.func,
  onSettingsClick: PropTypes.func,
  onClearAll: PropTypes.func,
  hasData: PropTypes.bool,
  collapsedContent: PropTypes.node,
  children: PropTypes.node,
};

export default EMRVitalSignsAccordionNew;
