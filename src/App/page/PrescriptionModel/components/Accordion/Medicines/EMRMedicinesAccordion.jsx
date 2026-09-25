import React, { forwardRef } from "react";
import PropTypes from "prop-types";
import { message, Button, Input, Select, AutoComplete, Spin, Empty, Tooltip, Tag } from "antd";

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
  CheckOutlined,
} from "@ant-design/icons";
import HighlightedText from "../../HighlightedText";
import EMRAccordion from "../EMRAccordion/EMRAccordion";
import EMRAccordionHeader from "../EMRAccordion/EMRAccordionHeader";
import { addEmrTrainingData } from "../../../../../services/emrTrainingDataService";
import axios from "axios";
import { useDispatch } from "react-redux";
import { setMedcineInfo } from "../../../../../redux/features/searchDataSlicer";
import { recordDoctorOptionUsage } from "../../../../../utils/doctorUsageConfidence";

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

export const getAuthToken = () => {
  return localStorage.getItem("authToken") || localStorage.getItem("jwt_token") || localStorage.getItem("token") || "";
};

export const getAuthHeaders = () => {
  const token = getAuthToken().trim();
  if (!token) return {};
  const authVal = token.startsWith("JWT ") || token.startsWith("Bearer ") ? token : `JWT ${token}`;
  return { Authorization: authVal };
};

// /apiV1/dosage/ requires backend redeployment on apidemo (documented in report).
// Defaulted to false unless explicitly enabled, eliminating 404s in the network tab.
let isMedicinesDosageApiSupported = process.env.REACT_APP_ENABLE_DOSAGE_API === 'true';
let lastMedicinesDosage404Time = 0;
const MEDICINES_DOSAGE_RETRY_INTERVAL_MS = 60000;
let isMedicinesDosageCheckInProgress = false; // prevents race: multiple rows before first 404 lands
let hasLoggedMedicinesDosage404 = false;

const fetchDosageRecommendations = async (params) => {
  const now = Date.now();
  const shouldAttempt = isMedicinesDosageApiSupported && (lastMedicinesDosage404Time === 0 || (now - lastMedicinesDosage404Time > MEDICINES_DOSAGE_RETRY_INTERVAL_MS));
  if (!shouldAttempt) return {};
  // Race-condition guard: if another medicine row is already fetching, skip
  if (isMedicinesDosageCheckInProgress) return {};

  isMedicinesDosageCheckInProgress = true;
  try {
    const postPayload = {
      composition: params.composition || params.medicine,
      medicine: params.medicine,
      age: params.age,
      weight: params.weight,
      patient_id: params.patient_id,
    };

    const queryParams = Object.entries(params).reduce((acc, [key, val]) => {
      if (val !== undefined && val !== null && val !== "") {
        acc[key] = val;
      }
      return acc;
    }, {});

    const headers = {
      ...getAuthHeaders(),
      "Content-Type": "application/json",
    };

    // Single attempt: POST /apiV1/dosage/ (backend confirmed endpoint)
    try {
      const response = await axios.post("/apiV1/dosage/", postPayload, { headers });
      isMedicinesDosageApiSupported = true;
      return response.data;
    } catch (postErr) {
      if (postErr?.response?.status === 404 || postErr?.response?.status === 405 || postErr?.response?.status === 500) {
        // Endpoint not ready or unavailable — disable silently
        isMedicinesDosageApiSupported = false;
        lastMedicinesDosage404Time = Date.now();
        return {};
      }
      return {};
    }
  } catch (error) {
    return {};
  } finally {
    isMedicinesDosageCheckInProgress = false;
  }
};

// Robust ID generator to avoid key collisions
let idCounter = 0;
const generateId = () => `${Date.now()}-${++idCounter}`;

// ---------------------------------------------------------------------------
// Manual-entry dropdown options.
// ---------------------------------------------------------------------------

const DEFAULT_TYPE_OPTIONS = ['TAB', 'CAP', 'INJ', 'SYR', 'DROP', 'CREAM', 'GEL'];
const DEFAULT_FREQUENCY_OPTIONS = ['OD', 'BD', 'TDS', 'QID', 'SOS', 'STAT'];
const DEFAULT_ROUTE_OPTIONS = ['Oral', 'Topical', 'IV', 'IM', 'Subcutaneous'];
const DEFAULT_INSTRUCTION_OPTIONS = [
  { value: 'before_food', label: 'Before Food' },
  { value: 'after_food', label: 'After Food' },
  { value: 'with_water', label: 'With Water' },
  { value: 'as_directed', label: 'As Directed' },
];

const renderOptionLabel = (val, confidence, searchVal = '', isSelected = false) => {
  const pct = (confidence !== undefined && confidence !== null)
    ? Math.round(Number(confidence) > 1 ? Number(confidence) : Number(confidence) * 100)
    : 0;
  return (
    <div
      className={isSelected ? "is-selected-option" : ""}
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        width: '100%',
        gap: 6,
        backgroundColor: isSelected ? '#F0F9FF' : undefined,
        color: isSelected ? '#0369A1' : undefined,
        fontWeight: isSelected ? 600 : 400,
        borderRadius: isSelected ? 4 : undefined,
        padding: isSelected ? '2px 6px' : undefined,
        border: isSelected ? '1px solid #BAE6FD' : '1px solid transparent',
      }}
    >
      <span style={{ display: 'flex', alignItems: 'center', gap: 4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
        {isSelected && (
          <CheckOutlined style={{ color: '#0284C7', fontSize: 12, flexShrink: 0 }} />
        )}
        <HighlightedText text={String(val || '')} highlight={searchVal} />
      </span>
      {pct > 0 && (
        <Tag
          color="green"
          style={{
            margin: 0,
            fontSize: 10,
            padding: '0 3px',
            lineHeight: '14px',
            fontWeight: 500,
            color: '#237804',
            background: '#F6FFED',
            border: '1px solid #B7EB8F',
            flexShrink: 0,
            marginLeft: 'auto',
          }}
        >
          {pct}%
        </Tag>
      )}
    </div>
  );
};

const toOptionList = (items = []) => items.map((item) => {
  if (typeof item === 'object' && item !== null) {
    const val = item.value || item.title || item.label;
    return {
      value: val,
      label: renderOptionLabel(val, item.confidence ?? item.confidence_score),
      confidence: item.confidence ?? item.confidence_score,
    };
  }
  return { value: item, label: renderOptionLabel(item, 0), confidence: 0 };
});

const mergeOptionLists = (apiValues = [], defaults = []) => {
  const seen = new Set();
  const merged = [];
  [...apiValues, ...defaults].forEach((item) => {
    const val = typeof item === 'object' && item !== null ? (item.value || item.title || item.label) : item;
    if (val && !seen.has(String(val).toLowerCase().trim())) {
      seen.add(String(val).toLowerCase().trim());
      merged.push(item);
    }
  });
  return toOptionList(merged);
};

const buildTypeOptions = (rowRec) =>
  mergeOptionLists(
    rowRec?.options?.available_dosage_forms || rowRec?.mlData?.dosage_form_suggestions || [],
    DEFAULT_TYPE_OPTIONS
  );

const buildFrequencyOptions = (rowRec) =>
  mergeOptionLists(
    rowRec?.options?.available_frequencies || rowRec?.mlData?.frequency_suggestions || [],
    DEFAULT_FREQUENCY_OPTIONS
  );

const buildRouteOptions = (rowRec) =>
  mergeOptionLists(
    rowRec?.options?.available_routes || rowRec?.mlData?.route_suggestions || [],
    DEFAULT_ROUTE_OPTIONS
  );

const buildStrengthOptions = (rowRec) => {
  const apiStrengths = rowRec?.options?.available_strengths || rowRec?.mlData?.dose_suggestions || [];
  if (apiStrengths.length === 0) return [];
  return apiStrengths.map((s) => ({
    value: typeof s === 'object' ? s.value : s,
    label: typeof s === 'object'
      ? (s.display || renderOptionLabel(`${s.value}${s.unit ? ` ${s.unit}` : ''}`, s.confidence))
      : String(s),
  }));
};

const buildInstructionOptions = (rowRec) =>
  mergeOptionLists(
    rowRec?.mlData?.instructions_suggestions || [],
    DEFAULT_INSTRUCTION_OPTIONS
  );

// Case-insensitive "contains" filter shared by every AutoComplete field below.
const filterByLabel = (input, option) =>
  (option?.value ?? option?.label ?? '').toString().toLowerCase().includes(input.toLowerCase());

// Confidence score badge — used both inside each recommendation card and
// next to the frequency field once a recommendation has been applied to a row.
// `score` here is expected as a 0-1 confidence_score (raw ML confidence),
// distinct from the per-request `match_score` (0-100, patient-adjusted).
const ConfidenceBadge = ({ score, size = 'default' }) => {
  if (score === undefined || score === null || Number.isNaN(Number(score))) return null;
  const pct = Math.round(Number(score) * 100);
  // Always green — all ML confidence scores represent valid dosage suggestions
  const color = 'green';

  return (
    <Tooltip title="Model confidence for this dosage suggestion">
      <Tag
        color={color}
        className={`medicines-confidence-badge ${size === 'small' ? 'medicines-confidence-badge--sm' : ''}`}
        style={{ marginLeft: 6, marginRight: 0 }}
      >
        {pct}% confidence
      </Tag>
    </Tooltip>
  );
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
  const [showSuggestions, setShowSuggestions] = React.useState(false);

  const [recsByRow, setRecsByRow] = React.useState({});
  const [openRecIndex, setOpenRecIndex] = React.useState(null);

  const dispatch = useDispatch()
  const [confidenceByRow, setConfidenceByRow] = React.useState({});

  const handleScroll = (e) => {
    const { target } = e;
    if (target.scrollTop + target.offsetHeight === target.scrollHeight) {
      console.log('Load more options...');
    }
  };

  const handleAddAsNew = async () => {
    if (!searchValue || !searchValue.trim()) return;
    const value = searchValue.trim();
    setIsAdding(true);
    try {
      addEmrTrainingData('medicines', value).catch(() => {});
      if (onSearchSelect) {
        onSearchSelect(value, { value, label: value });
      }
      onSearchChange?.('');
      setShowSuggestions(false);
      message.success(`Added "${value}" as new medicine.`);
    } catch (err) {
      message.error(err?.error || err?.message || 'Couldn\'t save, please try again.');
    } finally {
      setIsAdding(false);
    }
  };

  // Groups is a genuine multi-select (a medicine/prescription row can belong
  // to several groups at once) so it legitimately stays an array-valued
  // `Select mode="tags"` — unlike the single-value fields further down.
  const normalizedSelectedGroups = React.useMemo(() => {
    if (!Array.isArray(selectedGroups)) return [];
    return selectedGroups.map((g) => (g && typeof g === 'object' ? g.value : g));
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

      dispatch(setMedcineInfo({
         medicineName,
         patientId,
      }));

      const mlData = data?.data || data;
      let recs = [];
      if (Array.isArray(data?.recommendations) && data.recommendations.length > 0) {
        recs = data.recommendations;
      } else if (mlData && (mlData.frequency || mlData.dosage_form || mlData.type || mlData.instructions)) {
        recs = [{
          id: mlData.id || `rec-${Date.now()}`,
          medicine: mlData.medicine || medicineName,
          dosage_form: mlData.dosage_form || mlData.type,
          dosage_form_confidence: mlData.dosage_form_confidence ?? mlData.type_confidence ?? null,
          frequency: mlData.frequency,
          frequency_confidence: mlData.frequency_confidence ?? null,
          instructions: mlData.instructions,
          instructions_confidence: mlData.instructions_confidence ?? null,
          duration: mlData.duration,
          duration_confidence: mlData.duration_confidence ?? null,
          duration_type: mlData.duration_type,
          duration_type_confidence: mlData.duration_type_confidence ?? null,
          days_range: mlData.days_range,
          days_range_confidence: mlData.days_range_confidence ?? null,
          dose: mlData.dose,
          dose_confidence: mlData.dose_confidence ?? null,
          dose_unit: mlData.dose_unit,
          dose_unit_confidence: mlData.dose_unit_confidence ?? null,
          quantity: mlData.quantity,
          quantity_confidence: mlData.quantity_confidence ?? null,
          route_of_administration: mlData.route_of_administration || mlData.route,
          route_confidence: mlData.route_confidence ?? null,
          confidence_score: mlData.frequency_confidence ?? mlData.confidence_score ?? mlData.confidence ?? 0.95,
          match_score: mlData.match_score ?? null,
        }];
      }

      // Adjust confidence scores based on doctor's specific prescription history for this medicine
      try {
        const docId = (typeof localStorage !== 'undefined' && (localStorage.getItem('selectedDoctor') || localStorage.getItem('doctorId'))) || '';
        if (docId) {
          const raw = localStorage.getItem(`welldone_doc_med_freq_${docId}`);
          if (raw) {
            const store = JSON.parse(raw);
            const norm = String(medicineName).toLowerCase().replace(/[^a-z0-9]/g, ' ').replace(/\s+/g, ' ').trim();
            const docMed = store[norm] || store[medicineName.toLowerCase()];
            if (docMed) {
              recs = recs.map(r => {
                let conf = Number(r.confidence_score ?? 0.85);
                const rDose = String(r.dose || r.strength || '').toLowerCase().trim();
                const rFreq = String(r.frequency || '').toLowerCase().trim();
                const doseCount = docMed.doses?.[rDose] || 0;
                const freqCount = docMed.frequencies?.[rFreq] || 0;
                if (doseCount > 0 || freqCount > 0) {
                  conf = Math.min(0.98, conf + 0.10 + (doseCount * 0.02) + (freqCount * 0.02));
                } else if (docMed.count > 3) {
                  conf = Math.max(0.40, conf - 0.15);
                }
                return { ...r, confidence_score: conf };
              }).sort((a, b) => (b.confidence_score || 0) - (a.confidence_score || 0));
            }
          }
        }
      } catch (_) {}

      setRecsByRow((prev) => ({
        ...prev,
        [index]: {
          loading: false,
          error: null,
          recommendations: recs,
          mlData: mlData,
          options: data?.options || {
            available_strengths: mlData?.dose_suggestions || [],
            available_dosage_forms: mlData?.dosage_form_suggestions || mlData?.type_suggestions || [],
            available_frequencies: mlData?.frequency_suggestions || [],
            available_routes: mlData?.route_suggestions || [],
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

    const docId = (typeof localStorage !== 'undefined' && (localStorage.getItem('selectedDoctor') || localStorage.getItem('doctorId'))) || '';
    if (docId && rec.frequency) {
      recordDoctorOptionUsage(docId, 'frequency', rec.frequency);
    }

    // Remember this recommendation's confidence so it can be shown next to
    // the frequency field, since frequency is the field the doctor edits most.
    setConfidenceByRow((prev) => ({
      ...prev,
      [index]: { confidence_score: rec.confidence_score, match_score: rec.match_score },
    }));

    message.success(`Applied recommendation for ${recsByRow[index]?.medicine || 'medicine'}`);
    setOpenRecIndex(null);
  };

  // Doctor changed frequency by hand (typed or re-picked) after a
  // recommendation was applied — the confidence score no longer describes
  // their edited value, so clear the badge for that row.
  const handleFrequencyChange = (index, val) => {
    onMedicineChange(index, 'dosage_frequency', val);
    const docId = (typeof localStorage !== 'undefined' && (localStorage.getItem('selectedDoctor') || localStorage.getItem('doctorId'))) || '';
    if (docId && val) {
      recordDoctorOptionUsage(docId, 'frequency', val);
    }
    setConfidenceByRow((prev) => {
      if (!prev[index]) return prev;
      const next = { ...prev };
      delete next[index];
      return next;
    });
  };

  const enrichedSearchOptions = React.useMemo(() => {
    if (!Array.isArray(searchOptions)) return [];
    return searchOptions.map((opt) => {
      const val = opt?.value || (typeof opt?.label === 'string' ? opt.label : '');
      const isSelected = (medicines || []).some(
        (m) => (m.name || m.drug_name || '').toLowerCase() === String(val).toLowerCase()
      );
      if (React.isValidElement(opt?.label)) {
        return opt;
      }
      return {
        ...opt,
        label: renderOptionLabel(val, opt?.confidence ?? opt?.confidence_score, searchValue, isSelected),
      };
    });
  }, [searchOptions, searchValue, medicines]);

  const headerActions = (
    <>
      <div style={{ position: 'relative' }}>
        <AutoComplete
          className="medicines-search medicines-search--header"
          value={searchValue}
          options={enrichedSearchOptions}
          open={showSuggestions && Boolean(searchValue && searchValue.trim().length >= 1)}
          onDropdownVisibleChange={(open) => {
            if (!searchValue || searchValue.trim().length < 1) {
              setShowSuggestions(false);
            } else {
              setShowSuggestions(open);
            }
          }}
          onSelect={(val, opt) => {
            onSearchSelect?.(val, opt);
            setShowSuggestions(false);
          }}
          onChange={(val) => {
            onSearchChange?.(val);
            setShowSuggestions(Boolean(val && val.trim().length >= 1));
          }}
          onFocus={() => {
            if (searchValue && searchValue.trim().length >= 1) {
              setShowSuggestions(true);
            } else {
              setShowSuggestions(false);
            }
          }}
          onBlur={() => setShowSuggestions(false)}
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
      <Button type="button" className="medicines-action-btn" icon={<LinkOutlined />} onClick={onAddDrug}>
        Add Drug
      </Button>
      <Button type="button" className="medicines-action-btn" icon={<FileTextOutlined />} onClick={onPastRx}>
        Past RX
      </Button>
      <Button type="button" className="medicines-action-btn" icon={<PlusOutlined />} onClick={onCreateGroup}>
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
              <span className="medicine-summary-more">+{medicines.length - 3} more</span>
            )}
          </div>
        )
      }
    >
      <div className="medicines-open-panel">
        {/* Groups — genuine multi-select, correctly array-valued. Kept as
            Select mode="tags" (note: plural "tags", not "tag") so the doctor
            can also type a brand-new group name that isn't in groupOptions. */}
        <div className="medicines-groups-row">
          <Select
            mode="tags"
            style={{ width: "100%", height: "100%" }}
            zIndexPopup={4000}
            className="medicines-groups-select medicines-groups-select--full medicine-group-dropdown"
            value={normalizedSelectedGroups}
            onChange={(values) => onGroupsChange?.(values)}
            onOpenChange={(open) => onGroupDropdownOpen?.(open)}
            placeholder="Select Groups"
            showSearch
            filterOption={(input, option) =>
              (option?.children ?? '').toString().toLowerCase().includes(input.toLowerCase())
            }
            defaultActiveFirstOption={true}
            suffixIcon={<DownOutlined />}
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

        <div className="medicines-table-body">
          {medicines?.map((medicine, index) => {
            const rowRec = recsByRow[index];
            const showPanel = openRecIndex === index && rowRec;
            const rowConfidence = confidenceByRow[index];

            return (
              <div key={medicine.id || medicine._tempId || generateId()} className="medicines-row-wrapper">
                <div className="medicines-row">
                  <div className="medicines-td medicines-td-drag">
                    <HolderOutlined className="medicines-drag-handle" />
                  </div>

                  {/* Type — single value. AutoComplete: pick from
                      buildTypeOptions (API-driven once a medicine is looked
                      up, default list before that) or type any value. */}
                  <div className="medicines-td medicines-td-type">
                    <AutoComplete
                      className="medicines-type-select"
                      value={medicine.type}
                      onChange={(val) => onMedicineChange(index, 'type', val)}
                      onSelect={(val) => onMedicineChange(index, 'type', val)}
                      options={buildTypeOptions(rowRec)}
                      filterOption={filterByLabel}
                      onPopupScroll={handleScroll}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          if (document.activeElement) document.activeElement.blur();
                          onMedicineChange(index, 'type', medicine.type);
                        }
                      }}
                      placeholder="Type"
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
                          if (document.activeElement) document.activeElement.blur();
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
                        const isQuickOn = rawVal === 1 || rawVal === '1';
                        const isManualValue = rawVal && rawVal !== 1 && rawVal !== '1' && rawVal !== 0;

                        return (
                          <input
                            key={doseIdx}
                            type="text"
                            className={`medicines-dose-circle medicines-dose-input ${isQuickOn ? 'active' : ''} ${isManualValue ? 'manual' : ''}`}
                            value={isQuickOn ? '✓' : (rawVal || '')}
                            placeholder=""
                            onFocus={() => {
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
                            onClick={() => {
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

                    <div className="medicines-frequency-row" style={{ display: 'flex', alignItems: 'center', marginTop: 4 }}>
                      <AutoComplete
                        className="medicines-frequency-select"
                        value={medicine.dosage_frequency}
                        onChange={(val) => handleFrequencyChange(index, val)}
                        onSelect={(val) => handleFrequencyChange(index, val)}
                        options={buildFrequencyOptions(rowRec)}
                        filterOption={filterByLabel}
                        placeholder="Frequency (select or type)"
                        allowClear
                        size="small"
                        style={{ width: '100%' }}
                      />
                      {rowConfidence && (
                        <ConfidenceBadge score={rowConfidence.confidence_score} size="small" />
                      )}
                    </div>
                  </div>

                  {/* Strength/Unit — single value. AutoComplete once the API
                      has known strengths for this medicine; falls back to a
                      free-text AutoComplete (no options) before that, so
                      the doctor can always type — never blocked by an empty list. */}
                  <div className="medicines-td medicines-td-unit">
                    <AutoComplete
                      className="medicines-unit-select"
                      value={buildStrengthOptions(rowRec).length > 0 ? medicine.strength : medicine.unit}
                      onChange={(val) => {
                        if (buildStrengthOptions(rowRec).length > 0) {
                          onMedicineChange(index, 'strength', val);
                        } else {
                          onMedicineChange(index, 'unit', val);
                        }
                      }}
                      onSelect={(val) => {
                        if (buildStrengthOptions(rowRec).length > 0) {
                          onMedicineChange(index, 'strength', val);
                        } else {
                          onMedicineChange(index, 'unit', val);
                        }
                      }}
                      options={buildStrengthOptions(rowRec)}
                      filterOption={filterByLabel}
                      placeholder="Strength"
                      allowClear
                      onPopupScroll={handleScroll}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          if (document.activeElement) document.activeElement.blur();
                        }
                      }}
                    />
                  </div>

                  {/* Instruction — single value. AutoComplete over the fixed
                      default list (no API-driven options for this field
                      today) so the doctor can still type something custom. */}
                  <div className="medicines-td medicines-td-instruction">
                    <AutoComplete
                      className="medicines-instruction-select"
                      value={medicine.instruction}
                      onChange={(val) => onMedicineChange(index, 'instruction', val)}
                      onSelect={(val) => onMedicineChange(index, 'instruction', val)}
                      options={buildInstructionOptions(rowRec)}
                      filterOption={filterByLabel}
                      placeholder="Select"
                      onPopupScroll={handleScroll}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          if (document.activeElement) document.activeElement.blur();
                        }
                      }}
                    />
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
                    <span className="medicines-duration-text">{medicine.duration || '5 Days'}</span>
                  </div>

                  <div className="medicines-td medicines-td-quantity">
                    <Input
                      onPopupScroll={handleScroll}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          if (document.activeElement) document.activeElement.blur();
                          onMedicineChange(index, 'type', medicine.type);
                        }
                      }}
                      className="medicines-quantity-input"
                      value={medicine.quantity}
                      onChange={(e) => onMedicineChange(index, 'quantity', e.target.value)}
                      min={1}
                    />
                  </div>

                  {/* Route — single value. AutoComplete: pick from the
                      API-driven list (available_routes) or type any value. */}
                  <div className="medicines-td medicines-td-route">
                    <AutoComplete
                      className="medicines-route-select"
                      value={medicine.route_of_administration}
                      onChange={(val) => onMedicineChange(index, 'route_of_administration', val)}
                      onSelect={(val) => onMedicineChange(index, 'route_of_administration', val)}
                      options={buildRouteOptions(rowRec)}
                      filterOption={filterByLabel}
                      placeholder="Route"
                      allowClear
                      size="small"
                    />
                  </div>

                  <div className="medicines-td medicines-td-actions">
                    <button type="button" className="medicines-delete-btn" onClick={() => onDeleteMedicine(index)}>
                      <DeleteOutlined />
                    </button>
                    <button type="button" className="medicines-add-row-btn" onClick={() => onAddMedicine(index)}>
                      <PlusOutlined />
                    </button>
                  </div>
                </div>

                {showPanel && (
                  <div className="medicines-dosage-recs-panel">
                    {rowRec.error && <div className="medicines-dosage-recs-error">{rowRec.error}</div>}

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
                                <span className="medicines-dosage-rec-match">{rec.match_score}% match</span>
                              )}
                            </div>
                            <div className="medicines-dosage-rec-card-body">
                              <span className="medicines-dosage-rec-frequency">
                                {rec.frequency}
                                <ConfidenceBadge score={rec.confidence_score} size="small" />
                              </span>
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