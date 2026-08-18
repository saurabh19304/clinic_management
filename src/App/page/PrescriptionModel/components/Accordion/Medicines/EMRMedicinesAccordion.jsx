import React, { forwardRef } from "react";
import PropTypes from "prop-types";
import { message, Button, Input, Select, AutoComplete } from "antd";

import {
  LinkOutlined,
  FileTextOutlined,
  PlusOutlined,
  SettingOutlined,
  SearchOutlined,
  DownOutlined,
  HolderOutlined,
  CalendarOutlined,
  DeleteOutlined,
} from "@ant-design/icons";
import EMRAccordion from "../EMRAccordion/EMRAccordion";
import EMRAccordionHeader from "../EMRAccordion/EMRAccordionHeader";
import { addEmrTrainingData } from "../../../../../services/emrTrainingDataService";

// Robust ID generator to avoid key collisions
let idCounter = 0;
const generateId = () => `${Date.now()}-${++idCounter}`;

const EMRMedicinesAccordion = forwardRef(({
  isOpen,
  onToggle,
  onClose,
  searchValue,
  onSearchChange,
  searchOptions,
  onSearchSelect,
  selectedGroups,
  onGroupsChange,
  groupOptions,
  medicines,
  onMedicineChange,
  onAddMedicine,
  onDeleteMedicine,
  onAddDrug,
  onPastRx,
  onCreateGroup,
  onSettings,
  onGroupDropdownOpen,
}, ref) => {
  const [isAdding, setIsAdding] = React.useState(false);
    const handleScroll = (e) => {
    const { target } = e;
    // Check if the user reached the bottom of the dropdown
    if (target.scrollTop + target.offsetHeight === target.scrollHeight) {
      console.log('Load more options...');
    }
  };
// console.log('the group option is -- ', groupOptions);

  const handleAddAsNew = async () => {
    if (!searchValue || !searchValue.trim()) return;
    const value = searchValue.trim();
    setIsAdding(true);
    try {
      const res = await addEmrTrainingData('medicines', value);
      if (res.success) {
        message.success(res.message || "Added successfully.");
        // Use the existing selection logic
        if (onSearchSelect) {
          onSearchSelect(value, { value, label: value });
        }
      }
    } catch (err) {
      message.error(err.error || 'Couldn\'t save, please try again.');
    } finally {
      setIsAdding(false);
    }
  };

  const normalizedSelectedGroups = React.useMemo(() => {
    if (!Array.isArray(selectedGroups)) return [];
    return selectedGroups.map((g) =>
      g && typeof g === 'object' ? g.value : g
    );
  }, [selectedGroups]);

  const headerActions = (
    <>
      <div style={{ position: 'relative' }}>
        <AutoComplete
          className="medicines-search medicines-search--header"
          value={searchValue}
          options={searchOptions}
          onSelect={onSearchSelect}
          onChange={onSearchChange}
          placeholder="Add Medicines"
          placement="bottomLeft"
          popupMatchSelectWidth={true}
          dropdownClassName="medicines-dropdown"
          popupClassName="medicines-dropdown"
          getPopupContainer={() => document.body}
          defaultActiveFirstOption={true}
          notFoundContent={
            searchValue?.length > 0 ? (
              <div
                style={{
                  padding: '8px 12px',
                  color: '#0B57D0',
                  cursor: isAdding ? 'not-allowed' : 'pointer',
                  textAlign: 'center',
                  fontWeight: 500,
                  opacity: isAdding ? 0.6 : 1
                }}
                onMouseDown={(e) => {
                  e.preventDefault();
                  if (!isAdding) handleAddAsNew();
                }}
              >
                {isAdding ? 'Adding...' : `Add "${searchValue}" as new`}
              </div>
            ) : null
          }
        >
          <Input prefix={<SearchOutlined className="medicines-search-icon" />} />
        </AutoComplete>
      </div>
      <Button
        type="button"
        className="medicines-action-btn"
        icon={<LinkOutlined />}
        onClick={onAddDrug}
      >
        Add Drug
      </Button>
      <Button
        type="button"
        className="medicines-action-btn"
        icon={<FileTextOutlined />}
        onClick={onPastRx}
      >
        Past RX
      </Button>
      <Button
        type="button"
        className="medicines-action-btn"
        icon={<PlusOutlined />}
        onClick={onCreateGroup}
      >
        Create Group
      </Button>
      <Button
        type="button"
        className="medicines-settings-btn"
        shape="circle"
        icon={<SettingOutlined />}
        onClick={onSettings}
      />
    </>
  );

  return (
    <EMRAccordion
      ref={ref}
      sectionId="medicines"
      variant="medicines"
      isOpen={isOpen}
      onToggle={onToggle}
      header={
        <EMRAccordionHeader
          title="Medicines"
          icon={<span className="medicines-accent-bar" />}
          isOpen={isOpen}
          onClose={onClose}
          actions={headerActions}
          customTitleClass="medicines-title"
          showCloseButton={true}
          closeButtonClass="medicines-close-btn"
          isEmpty={!medicines?.length}
        />
      }
      collapsedContent={
        medicines?.length > 0 && (
          <div className="medicines-collapsed-summary">
            {medicines.slice(0, 3).map((med, i) => (
              <span key={i} className="medicine-summary-pill">
                {med.name}
              </span>
            ))}
            {medicines.length > 3 && (
              <span className="medicine-summary-more">
                +{medicines.length - 3} more
              </span>
            )}
          </div>
        )
      }
    >
      <div className="medicines-open-panel">
        { }
        <div className="medicines-groups-row">
          <Select
          style={{width:"100%", height:"100%"}}
          zIndexPopup = {4000}
            className="medicines-groups-select medicines-groups-select--full medicine-group-dropdown"
            value={normalizedSelectedGroups}
            onChange={(values) => onGroupsChange?.(values)}
          
            onOpenChange={(open) => onGroupDropdownOpen?.(open)}
            placeholder="Select Groups"
            showSearch
            filterOption={(input, option) =>
              (option?.children ?? '')
                .toString()
                .toLowerCase()
                .includes(input.toLowerCase())
            }
            defaultActiveFirstOption={true}
            suffixIcon={<DownOutlined />}
            mode="multiple"
            maxTagCount="responsive"
            maxTagPlaceholder={(omittedValues) => `+${omittedValues.length} more`}
            notFoundContent={!groupOptions?.length ? 'No groups available' : undefined}
          >
            {groupOptions?.map((opt) => (
              <Select.Option key={opt.value} value={opt.value}>
                {opt.label}
              </Select.Option>
            ))}
          </Select>
        </div>

        { }
        <div className="medicines-table-header">
          <div className="medicines-th medicines-th-drag" />
          <div className="medicines-th medicines-th-type">Type</div>
          <div className="medicines-th medicines-th-drug">Drug & Composition</div>
          <div className="medicines-th medicines-th-dosage">Dosage Frequency</div>
          <div className="medicines-th medicines-th-unit">Unit</div>
          <div className="medicines-th medicines-th-instruction">Instruction</div>
          <div className="medicines-th medicines-th-dates">Date Range</div>
          <div className="medicines-th medicines-th-duration">Duration</div>
          <div className="medicines-th medicines-th-quantity">Quantity</div>
          <div className="medicines-th medicines-th-actions" />
        </div>

        { }
        <div className="medicines-table-body">
          {medicines?.map((medicine, index) => (
            <div key={medicine.id || medicine._tempId || generateId()} className="medicines-row">
              <div className="medicines-td medicines-td-drag">
                <HolderOutlined className="medicines-drag-handle" />
              </div>

              <div className="medicines-td medicines-td-type">
                <Select
                  className="medicines-type-select"
                  value={medicine.type}
                  onChange={(val) => onMedicineChange(index, 'type', val)}
                    onPopupScroll={handleScroll}
   onKeyDown={(e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      
      if (document.activeElement) {
        document.activeElement.blur();
      }
      

      onMedicineChange(index, 'type', medicine.type);
    }
  }}       showSearch
                  defaultActiveFirstOption={true}
                  options={[
                    { value: 'TAB', label: 'TAB' },
                    { value: 'CAP', label: 'CAP' },
                    { value: 'INJ', label: 'INJ' },
                    { value: 'SYR', label: 'SYR' },
                    { value: 'DROP', label: 'DROP' },
                    { value: 'CREAM', label: 'CREAM' },
                    { value: 'GEL', label: 'GEL' },
                  ]}
                />
              </div>

              <div className="medicines-td medicines-td-drug">
                <Input
                  className="medicines-drug-input"
                     onPopupScroll={handleScroll}
   onKeyDown={(e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      
      if (document.activeElement) {
        document.activeElement.blur();
      }
      

      onMedicineChange(index, 'type', medicine.type);
    }
  }} 
                  value={medicine.name}
                  onChange={(e) => onMedicineChange(index, 'name', e.target.value)}
                  placeholder="Enter drug name"
                />
              </div>

              <div className="medicines-td medicines-td-dosage">
                <div className="medicines-dosage-circles">
                  {[0, 1, 2, 3].map((doseIdx) => (
                    <button
                      key={doseIdx}
                      className={`medicines-dose-circle ${medicine.dosage?.[doseIdx] ? 'active' : ''
                        }`}
                      onClick={() => {
                        const newDosage = [...(medicine.dosage || [0, 0, 0, 0])];
                        newDosage[doseIdx] = newDosage[doseIdx] ? 0 : 1;
                        onMedicineChange(index, 'dosage', newDosage);
                      }}
                    >
                      {medicine.dosage?.[doseIdx] ? '✓' : ''}
                    </button>
                  ))}
                </div>
              </div>

              <div className="medicines-td medicines-td-unit">
                <Input
                   onPopupScroll={handleScroll}
   onKeyDown={(e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      
      if (document.activeElement) {
        document.activeElement.blur();
      }
      

      onMedicineChange(index, 'type', medicine.type);
    }
  }} 
         
                  className="medicines-unit-input"
                  value={medicine.unit}
                  onChange={(e) => onMedicineChange(index, 'unit', e.target.value)}
                />
              </div>

              <div className="medicines-td medicines-td-instruction">
                <Select
                   onPopupScroll={handleScroll}
   onKeyDown={(e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      
      if (document.activeElement) {
        document.activeElement.blur();
      }
      

      onMedicineChange(index, 'type', medicine.type);
    }
  }} 
                  className="medicines-instruction-select"
                  value={medicine.instruction}
                  onChange={(val) => onMedicineChange(index, 'instruction', val)}
                  placeholder="Select"
                  showSearch
                  defaultActiveFirstOption={true}
                    placement="bottomLeft"
                >
                  <Select.Option value="before-food">Before Food</Select.Option>
                  <Select.Option value="after-food">After Food</Select.Option>
                  <Select.Option value="with-water">With Water</Select.Option>
                  <Select.Option value="as-directed">As Directed</Select.Option>
                </Select>
              </div>

              <div className="medicines-td medicines-td-dates">
                <button className="medicines-date-btn">
                  <span className="medicines-date-label">
                    {medicine.dateRange ? medicine.dateRange : 'Set Dates'}
                  </span>
                  <CalendarOutlined className="medicines-date-icon" />
                </button>
              </div>

              <div className="medicines-td medicines-td-duration">
                <span className="medicines-duration-text">
                  {medicine.duration || '5 Days'}
                </span>
              </div>

              <div className="medicines-td medicines-td-quantity">
                <Input
                   onPopupScroll={handleScroll}
   onKeyDown={(e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      
      if (document.activeElement) {
        document.activeElement.blur();
      }
      

      onMedicineChange(index, 'type', medicine.type);
    }
  }} 
                  className="medicines-quantity-input"
                  value={medicine.quantity}
                  onChange={(e) => onMedicineChange(index, 'quantity', e.target.value)}
                  min={1}
                />
              </div>

              <div className="medicines-td medicines-td-actions">
                <button
                  type="button"
                  className="medicines-delete-btn"
                  onClick={() => onDeleteMedicine(index)}
                >
                  <DeleteOutlined />
                </button>
                <button
                  type="button"
                  className="medicines-add-row-btn"
                  onClick={() => onAddMedicine(index)}
                >
                  <PlusOutlined />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </EMRAccordion>
  );
});

EMRMedicinesAccordion.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onToggle: PropTypes.func.isRequired,
  onClose: PropTypes.func,
  searchValue: PropTypes.string,
  onSearchChange: PropTypes.func,
  searchOptions: PropTypes.array,
  onSearchSelect: PropTypes.func,
  selectedGroups: PropTypes.array,
  onGroupsChange: PropTypes.func,
  groupOptions: PropTypes.array,
  medicines: PropTypes.array,
  onMedicineChange: PropTypes.func,
  onAddMedicine: PropTypes.func,
  onDeleteMedicine: PropTypes.func,
  onAddDrug: PropTypes.func,
  onPastRx: PropTypes.func,
  onCreateGroup: PropTypes.func,
  onSettings: PropTypes.func,
  onGroupDropdownOpen: PropTypes.func,
};

EMRMedicinesAccordion.defaultProps = {
  medicines: [],
  searchOptions: [],
  groupOptions: [],
  selectedGroups: [],
};

export default EMRMedicinesAccordion;