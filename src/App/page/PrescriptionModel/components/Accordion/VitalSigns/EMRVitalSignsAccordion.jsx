import React, { forwardRef } from "react";
import PropTypes from "prop-types";
import { Button } from "antd";
import { DeleteOutlined, SettingOutlined } from "@ant-design/icons";
import EMRAccordion from "../EMRAccordion/EMRAccordion";
import EMRAccordionHeader from "../EMRAccordion/EMRAccordionHeader";

const EMRVitalSignsAccordion = forwardRef(({
  isOpen,
  onToggle,
  onClose,
  onSettingsClick,
  onClearAll,
  hasData,
  collapsedContent,
  children,
}, ref) => {
  const headerActions = isOpen ? (
    <>
      <Button
        className="medical-history-action-btn"
        onClick={(e) => {
          e.stopPropagation();
          onSettingsClick?.();
        }}
      >
        <SettingOutlined />
        <span>Settings</span>
      </Button>
      {hasData ? (
        <Button
          className="medical-history-past-btn"
          onClick={(e) => {
            e.stopPropagation();
            onClearAll?.();
          }}
        >
          <DeleteOutlined />
          <span>Clear all</span>
        </Button>
      ) : null}
    </>
  ) : null;

  const collapsedActions = hasData ? (
    <Button
      className="medical-history-past-btn"
      onClick={(e) => {
        e.stopPropagation();
        onClearAll?.();
      }}
    >
      <DeleteOutlined />
      <span>Clear all</span>
    </Button>
  ) : null;

  return (
    <EMRAccordion
      ref={ref}
      sectionId="vital-signs"
      variant="vital-signs"
      isOpen={isOpen}
      onToggle={onToggle}
      header={
        <EMRAccordionHeader
          title="Vital Signs"
          icon={<span className="vital-signs-accent-bar" />}
          isOpen={isOpen}
          onClose={onClose}
          actions={headerActions}
          collapsedActions={collapsedActions}
          showCloseButton={true}
          closeButtonClass="medical-history-close-btn"
          isEmpty={!hasData}
        />
      }
      collapsedContent={collapsedContent}
    >
      {children}
    </EMRAccordion>
  );
});

EMRVitalSignsAccordion.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onToggle: PropTypes.func.isRequired,
  onClose: PropTypes.func,
  onSettingsClick: PropTypes.func,
  onClearAll: PropTypes.func,
  hasData: PropTypes.bool,
  collapsedContent: PropTypes.node,
  children: PropTypes.node,
};

EMRVitalSignsAccordion.defaultProps = {
  hasData: false,
};

EMRVitalSignsAccordion.displayName = "EMRVitalSignsAccordion";

export default EMRVitalSignsAccordion;