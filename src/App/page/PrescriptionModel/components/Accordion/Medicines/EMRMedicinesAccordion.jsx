import React, { forwardRef } from "react";
import PropTypes from "prop-types";
import { message, Button, Input, Select, AutoComplete, Spin, Empty } from "antd";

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
  ThunderboltOutlined,
  CheckCircleFilled,
} from "@ant-design/icons";
import EMRAccordion from "../EMRAccordion/EMRAccordion";
import EMRAccordionHeader from "../EMRAccordion/EMRAccordionHeader";
import { addEmrTrainingData } from "../../../../../services/emrTrainingDataService";

// ---------------------------------------------------------------------------
// Dosage Recommendations API
// GET /apiV1/dosage-recommendations/?medicine=<name>&patient_id=<id>&...
//
// NOTE: This project doesn't show me a shared axios/fetch wrapper (the same
// one `addEmrTrainingData` presumably comes from in emrTrainingDataService).
// If you already have one, replace the body of `fetchDosageRecommendations`
// below with a call through that wrapper instead — everything else in this
// file only depends on the function's return shape, not on how it fetches.
// ---------------------------------------------------------------------------

const getAuthToken = () => {
  // Adjust this to however your app actually stores the JWT
  // (e.g. redux store, cookie, context) if not localStorage.
  return localStorage.getItem("token") || localStorage.getItem("authToken") || "";
};

const fetchDosageRecommendations = async (params) => {
  const query = new URLSearchParams(
    Object.entries(params).reduce((acc, [key, val]) => {
      if (val !== undefined && val !== null && val !== "") {
        acc[key] = val;
      }
      return acc;
    }, {})
  ).toString();

  const res = await fetch(`/apiV1/dosage-recommendations/?${query}`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${getAuthToken()}`,
      "Content-Type": "application/json",
    },
  });

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    const msg = data?.message || `Request failed (${res.status})`;
    throw new Error(msg);
  }

  return data;
};

// Robust ID generator to avoid key collisions
let idCounter = 0;
const generateId = () => `${Date.now()}-${++idCounter}`;

// ---------------------------------------------------------------------------
// Manual-entry dropdown options.
// When the dosage-recommendations API has returned data for a row (rowRec),
// its `options` block (available_dosage_forms / available_frequencies /
// available_routes / available_strengths) is merged in ahead of these
// hardcoded fallbacks, so manual selection is API-driven once the doctor has
// picked a medicine, same shape/values the API gives — with sane defaults
// before any API call has happened (or if a medicine has no data).
// ---------------------------------------------------------------------------

const DEFAULT_TYPE_OPTIONS = ['TAB', 'CAP', 'INJ', 'SYR', 'DROP', 'CREAM', 'GEL'];
const DEFAULT_FREQUENCY_OPTIONS = ['OD', 'BD', 'TDS', 'QID', 'SOS', 'STAT'];
const DEFAULT_ROUTE_OPTIONS = ['Oral', 'Topical', 'IV', 'IM', 'Subcutaneous'];

const toOptionList = (values = []) =>
  values.map((v) => ({ value: v, label: v }));

const mergeOptionLists = (apiValues = [], defaults = []) => {
  const seen = new Set();
  const merged = [];
  [...apiValues, ...defaults].forEach((v) => {
    if (v && !seen.has(v)) {
      seen.add(v);
      merged.push(v);
    }
  });
  return toOptionList(merged);
};

const buildTypeOptions = (rowRec) =>
  mergeOptionLists(rowRec?.options?.available_dosage_forms, DEFAULT_TYPE_OPTIONS);

const buildFrequencyOptions = (rowRec) =>
  mergeOptionLists(rowRec?.options?.available_frequencies, DEFAULT_FREQUENCY_OPTIONS);

const buildRouteOptions = (rowRec) =>
  mergeOptionLists(rowRec?.options?.available_routes, DEFAULT_ROUTE_OPTIONS);

const buildStrengthOptions = (rowRec) => {
  const apiStrengths = rowRec?.options?.available_strengths || [];
  return apiStrengths.map((s) => ({
    value: s.value,
    label: s.display || `${s.value}${s.unit ? ` ${s.unit}` : ''}`,
  }));
};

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
  patientId, // optional — improves recommendation ranking if you have it available here
}, ref) => {
  const [isAdding, setIsAdding] = React.useState(false);

  // Per-row dosage recommendation state, keyed by medicine index.
  // { [index]: { loading, error, recommendations, options, openIndex } }
  const [recsByRow, setRecsByRow] = React.useState({});
  const [openRecIndex, setOpenRecIndex] = React.useState(null);

  const handleScroll = (e) => {
    const { target } = e;
    // Check if the user reached the bottom of the dropdown
    if (target.scrollTop + target.offsetHeight === target.scrollHeight) {
      console.log('Load more options...');
    }
  };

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

  // ---------------------------------------------------------------------
  // Dosage recommendation helpers
  // ---------------------------------------------------------------------

  const loadRecommendations = React.useCallback(async (index, medicineName, extraParams = {}) => {
    if (!medicineName || !medicineName.trim()) return;

    setRecsByRow((prev) => ({
      ...prev,
      [index]: { ...(prev[index] || {}), loading: true, error: null },
    }));

    try {
      const data = await fetchDosageRecommendations({
        medicine: medicineName.trim(),
        patient_id: patientId,
        ...extraParams,
      });

      setRecsByRow((prev) => ({
        ...prev,
        [index]: {
          loading: false,
          error: null,
          recommendations: data?.recommendations || [],
          options: data?.options || {
            available_strengths: [],
            available_dosage_forms: [],
            available_frequencies: [],
            available_routes: [],
          },
          medicine: medicineName,
        },
      }));
    } catch (err) {
      setRecsByRow((prev) => ({
        ...prev,
        [index]: {
          ...(prev[index] || {}),
          loading: false,
          error: err.message || "Couldn't load suggestions",
          recommendations: [],
        },
      }));
    }
  }, [patientId]);

  // Fired when the doctor picks a name from the medicine search AutoComplete
  // for a given row, or types a drug name directly into that row's input
  // and it settles (on blur) — either way, fetch suggestions for that row.
  const handleDrugNameCommitted = (index, name) => {
    if (name && name.trim()) {
      loadRecommendations(index, name);
      setOpenRecIndex(index);
    }
  };

  const applyRecommendation = (index, rec) => {
    // Populate every field this recommendation has data for. The doctor
    // can still edit anything afterward — nothing here is locked.
    onMedicineChange(index, 'strength', rec.strength);
    onMedicineChange(index, 'strength_unit', rec.strength_unit);
    onMedicineChange(index, 'type', rec.dosage_form || medicines[index]?.type);
    onMedicineChange(index, 'dose', rec.dose);
    onMedicineChange(index, 'dose_unit', rec.dose_unit);
    // Also reflect the recommended dose amount into the first dosage slot
    // as a manual value (e.g. "1" or "5ml"), leaving the rest for the doctor.
    if (rec.dose !== undefined && rec.dose !== null) {
      const currentDosage = medicines[index]?.dosage || [0, 0, 0, 0];
      const newDosage = [...currentDosage];
      newDosage[0] = rec.dose_unit ? `${rec.dose}${rec.dose_unit}` : rec.dose;
      onMedicineChange(index, 'dosage', newDosage);
    }
    onMedicineChange(index, 'dosage_frequency', rec.frequency);
    onMedicineChange(index, 'instruction', rec.instructions);
    onMedicineChange(index, 'timing', rec.timing);
    onMedicineChange(index, 'duration', rec.duration);
    onMedicineChange(index, 'duration_type', rec.duration_type);
    onMedicineChange(index, 'days_range', rec.days_range);
    onMedicineChange(index, 'quantity', rec.quantity);
    onMedicineChange(index, 'route_of_administration', rec.route_of_administration);
    onMedicineChange(index, 'max_daily_dose', rec.max_daily_dose);
    onMedicineChange(index, 'dosage_recommendation_id', rec.id);

    message.success(`Applied recommendation for ${recsByRow[index]?.medicine || 'medicine'}`);
    setOpenRecIndex(null);
  };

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
          <div className="medicines-th medicines-th-route">Route</div>
          <div className="medicines-th medicines-th-actions" />
        </div>

        { }
        <div className="medicines-table-body">
          {medicines?.map((medicine, index) => {
            const rowRec = recsByRow[index];
            const showPanel = openRecIndex === index && rowRec;

            return (
            <div key={medicine.id || medicine._tempId || generateId()} className="medicines-row-wrapper">
              <div className="medicines-row">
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
                  options={buildTypeOptions(rowRec)}
                />
              </div>

              <div className="medicines-td medicines-td-drug">
                <Input
                  className="medicines-drug-input"
                  suffix={
                    rowRec?.loading ? (
                      <Spin size="small" />
                    ) : medicine.name ? (
                      <ThunderboltOutlined
                        title="View dosage suggestions"
                        style={{ color: '#0B57D0', cursor: 'pointer' }}
                        onClick={() => {
                          if (rowRec?.recommendations) {
                            setOpenRecIndex(openRecIndex === index ? null : index);
                          } else {
                            handleDrugNameCommitted(index, medicine.name);
                          }
                        }}
                      />
                    ) : null
                  }
                     onPopupScroll={handleScroll}
   onKeyDown={(e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      
      if (document.activeElement) {
        document.activeElement.blur();
      }
      
      handleDrugNameCommitted(index, medicine.name);
    }
  }} 
                  value={medicine.name}
                  onChange={(e) => onMedicineChange(index, 'name', e.target.value)}
                  onBlur={(e) => handleDrugNameCommitted(index, e.target.value)}
                  placeholder="Enter drug name"
                />
              </div>

              <div className="medicines-td medicines-td-dosage">
                <div className="medicines-dosage-circles">
                  {[0, 1, 2, 3].map((doseIdx) => {
                    const rawVal = medicine.dosage?.[doseIdx];
                    // Supports three input styles in the same slot:
                    // - untouched (0/undefined) -> empty, click to quick-toggle to "1"
                    // - quick-toggled "1" -> shows a checkmark, click again to clear
                    // - manual entry -> doctor types any value directly (e.g. "1/2", "5ml", "10")
                    //   which is preserved as-is instead of being coerced to 0/1
                    const isQuickOn = rawVal === 1 || rawVal === '1';
                    const isManualValue = rawVal && rawVal !== 1 && rawVal !== '1' && rawVal !== 0;

                    return (
                      <input
                        key={doseIdx}
                        type="text"
                        className={`medicines-dose-circle medicines-dose-input ${isQuickOn ? 'active' : ''
                          } ${isManualValue ? 'manual' : ''}`}
                        value={isQuickOn ? '✓' : (rawVal || '')}
                        placeholder=""
                        onFocus={(e) => {
                          // Clear the quick-toggle checkmark on focus so the
                          // doctor can type a real value (e.g. ml amount) in its place.
                          if (isQuickOn) {
                            const newDosage = [...(medicine.dosage || [0, 0, 0, 0])];
                            newDosage[doseIdx] = '';
                            onMedicineChange(index, 'dosage', newDosage);
                          }
                        }}
                        onChange={(e) => {
                          const newDosage = [...(medicine.dosage || [0, 0, 0, 0])];
                          newDosage[doseIdx] = e.target.value;
                          onMedicineChange(index, 'dosage', newDosage);
                        }}
                        onClick={(e) => {
                          // Only quick-toggle on click when the slot is still
                          // empty/untouched — once it holds a manual value,
                          // clicking just places the cursor to keep editing.
                          if (!rawVal) {
                            const newDosage = [...(medicine.dosage || [0, 0, 0, 0])];
                            newDosage[doseIdx] = 1;
                            onMedicineChange(index, 'dosage', newDosage);
                          }
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            e.target.blur();
                          }
                        }}
                      />
                    );
                  })}
                </div>
                {/* Manual frequency selection — options come from the dosage
                    recommendations API (available_frequencies) once a medicine
                    has been looked up, falling back to a standard list before that. */}
                <Select
                  className="medicines-frequency-select"
                  value={medicine.dosage_frequency}
                  onChange={(val) => onMedicineChange(index, 'dosage_frequency', val)}
                  placeholder="Frequency"
                  showSearch
                  allowClear
                  size="small"
                  style={{ marginTop: 4, width: '100%' }}
                  options={buildFrequencyOptions(rowRec)}
                />
              </div>

              <div className="medicines-td medicines-td-unit">
                {buildStrengthOptions(rowRec).length > 0 ? (
                  // Once the API has returned known strengths for this
                  // medicine, manual entry becomes a dropdown of exactly
                  // those values (same shape the API gives) instead of free text.
                  <Select
                    className="medicines-unit-select"
                    value={medicine.strength}
                    onChange={(val) => onMedicineChange(index, 'strength', val)}
                    placeholder="Strength"
                    showSearch
                    allowClear
                    options={buildStrengthOptions(rowRec)}
                  />
                ) : (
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
                )}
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

              <div className="medicines-td medicines-td-route">
                <Select
                  className="medicines-route-select"
                  value={medicine.route_of_administration}
                  onChange={(val) => onMedicineChange(index, 'route_of_administration', val)}
                  placeholder="Route"
                  showSearch
                  allowClear
                  size="small"
                  options={buildRouteOptions(rowRec)}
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

              { showPanel && (
                <div className="medicines-dosage-recs-panel">
                  {rowRec.error && (
                    <div className="medicines-dosage-recs-error">
                      {rowRec.error}
                    </div>
                  )}

                  {!rowRec.error && rowRec.recommendations?.length === 0 && (
                    <Empty
                      description="No dosage suggestions for this medicine yet — fill in manually."
                      image={Empty.PRESENTED_IMAGE_SIMPLE}
                      style={{ margin: '8px 0' }}
                    />
                  )}

                  {!rowRec.error && rowRec.recommendations?.length > 0 && (
                    <div className="medicines-dosage-recs-list">
                      {rowRec.recommendations.map((rec) => (
                        <button
                          type="button"
                          key={rec.id}
                          className="medicines-dosage-rec-card"
                          onClick={() => applyRecommendation(index, rec)}
                        >
                          <div className="medicines-dosage-rec-card-top">
                            <span className="medicines-dosage-rec-rank">#{rec.rank}</span>
                            <span className="medicines-dosage-rec-strength">
                              {rec.display_strength || `${rec.strength} ${rec.strength_unit}`}
                            </span>
                            <span className="medicines-dosage-rec-form">{rec.dosage_form}</span>
                            {typeof rec.match_score === 'number' && (
                              <span className="medicines-dosage-rec-match">
                                {rec.match_score}% match
                              </span>
                            )}
                          </div>
                          <div className="medicines-dosage-rec-card-body">
                            <span>{rec.frequency}</span>
                            {rec.timing && <span>· {rec.timing}</span>}
                            {rec.days_range && <span>· {rec.days_range}</span>}
                            {rec.quantity && <span>· Qty {rec.quantity}</span>}
                          </div>
                          <CheckCircleFilled className="medicines-dosage-rec-check" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
            );
          })}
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
  patientId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
};

EMRMedicinesAccordion.defaultProps = {
  medicines: [],
  searchOptions: [],
  groupOptions: [],
  selectedGroups: [],
};

export default EMRMedicinesAccordion;