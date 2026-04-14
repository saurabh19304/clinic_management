import React, { forwardRef } from "react";
import PropTypes from "prop-types";
import { Button, Input, Radio } from "antd";
import {
  CalendarOutlined,
  CloseOutlined,
  CopyOutlined,
  PlusOutlined,
} from "@ant-design/icons";
import EMRAccordion from "./EMRAccordion";
import EMRAccordionHeader from "./EMRAccordionHeader";
import EMRGroupDropdown from "./EMRGroupDropdown";

const EMRAdviceAccordion = forwardRef(({
  isOpen,
  onToggle,
  onClose,
  inputValue,
  onInputChange,
  onInputSave,
  selectedAdvice,
  onAdviceSelect,
  adviceOptions,
  onPastInvestigate,
  onCreateGroup,
  onCalendarClick,
  selectedGroup,
  onGroupChange,
  groupOptions,
  onOpenGroupModal,
}, ref) => {
  const headerActions = (
    <>
      <Button className="advice-action-btn" onClick={onPastInvestigate}>
        <CopyOutlined />
        <span>Past Investigate</span>
      </Button>
      <Button className="advice-action-btn" onClick={onCreateGroup}>
        <PlusOutlined />
        <span>Create Group</span>
      </Button>
      <EMRGroupDropdown
        options={groupOptions}
        selectedGroups={selectedGroup ? [selectedGroup] : []}
        onChange={(groups) => onGroupChange(groups[0] || null)}
        placeholder="Select Group"
        className="advice-group-dropdown"
      />
      <Button
        className="advice-calendar-btn"
        shape="circle"
        icon={<CalendarOutlined />}
        onClick={onCalendarClick}
      />
      <Button
        className="advice-close-btn"
        shape="circle"
        icon={<CloseOutlined />}
        onClick={onClose}
      />
    </>
  );

  const collapsedSummary = null;

  return (
    <EMRAccordion
      ref={ref}
      sectionId="advice"
      variant="advice"
      isOpen={isOpen}
      onToggle={onToggle}
      header={
        <EMRAccordionHeader
          title="Advice"
          icon={<span className="advice-accent-bar" />}
          isOpen={isOpen}
          onClose={onClose}
          actions={headerActions}
          collapsedSummary={collapsedSummary}
          showCloseButton={false}
          customTitleClass="advice-title"
        />
      }
      collapsedContent={collapsedSummary}
    >
      <div className="advice-open-panel">
        <div className="advice-input-row">
          <Input
            className="advice-input"
            value={inputValue}
            onChange={(e) => onInputChange(e.target.value)}
            onPressEnter={onInputSave}
            placeholder="Enter advice to save"
          />
        </div>

        <div className="advice-options-list">
          <Radio.Group
            className="advice-radio-group"
            value={selectedAdvice?.length > 0 ? selectedAdvice[selectedAdvice.length - 1] : undefined}
            onChange={(e) => onAdviceSelect(e.target.value)}
          >
            {adviceOptions?.map((option, index) => (
              <Radio key={index} value={option} className="advice-radio-item">
                <span className="advice-radio-label">{option}</span>
              </Radio>
            ))}
          </Radio.Group>
        </div>
      </div>
    </EMRAccordion>
  );
});

EMRAdviceAccordion.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onToggle: PropTypes.func.isRequired,
  onClose: PropTypes.func,
  inputValue: PropTypes.string,
  onInputChange: PropTypes.func,
  onInputSave: PropTypes.func,
  selectedAdvice: PropTypes.array,
  onAdviceSelect: PropTypes.func,
  adviceOptions: PropTypes.array,
  onPastInvestigate: PropTypes.func,
  onCreateGroup: PropTypes.func,
  onCalendarClick: PropTypes.func,
  selectedGroup: PropTypes.string,
  onGroupChange: PropTypes.func,
  groupOptions: PropTypes.array,
  onOpenGroupModal: PropTypes.func,
};

EMRAdviceAccordion.defaultProps = {
  inputValue: "",
  selectedAdvice: [],
  adviceOptions: [
    "Avoid cold water or cool drink",
    "Avoid exposure to dust and pollen",
    "Have only homemade food",
    "Avoid heavy, oily and spicy food",
  ],
};

export default EMRAdviceAccordion;
