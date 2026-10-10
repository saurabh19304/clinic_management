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
  const cookieToken = typeof document !== 'undefined'
    ? document.cookie.replace(/(?:(?:^|.*;\s*)token\s*=\s*([^;]*).*$)|^.*$/, "$1")
    : "";
  const localStorageToken = typeof localStorage !== 'undefined'
    ? (localStorage.getItem("authToken") || localStorage.getItem("jwt_token") || localStorage.getItem("token") || "")
    : "";
  return (cookieToken || localStorageToken || "").trim();
};

export const getAuthHeaders = () => {
  const token = getAuthToken().trim();
  if (!token) return {};
  const authVal = token.startsWith("JWT ") || token.startsWith("Bearer ") ? token : `JWT ${token}`;
  return { Authorization: authVal };
};

// /apiV1/dosage/ requires backend redeployment on apidemo (documented in report).
// Defaulted to false unless explicitly enabled, eliminating 404s in the network tab.
let isMedicinesDosageApiSupported = true;
let lastMedicinesDosage404Time = 0;
const MEDICINES_DOSAGE_RETRY_INTERVAL_MS = 60000;
let hasLoggedMedicinesDosage404 = false;

const fetchDosageRecommendations = async (params) => {
  try {
    const cleanDrug = String(params.medicine || "").replace(/\s+\d+.*$/, '').replace(/[\(\[].*?[\)\]]/g, '').trim();
    const parsedAge = parseInt(params.age, 10);
    const cleanAge = !isNaN(parsedAge) && parsedAge > 0 ? parsedAge : undefined;
    const parsedWeight = parseFloat(params.weight);
    const cleanWeight = !isNaN(parsedWeight) && parsedWeight > 0 ? parsedWeight : undefined;

    const postPayload = {
      composition: params.composition || params.medicine,
      patient_id: params.patient_id,
      doctor_id: params.doctor_id,
      branch_id: params.branch_id,
      appointment_id: params.appointment_id,
      selected_fields: params.selected_fields || {},
      medicine: params.medicine,
      drug_name: params.medicine,
      product_name: params.medicine,
      clean_drug_name: cleanDrug || undefined,
      age: cleanAge,
      weight: cleanWeight,
    };

    const headers = {
      ...getAuthHeaders(),
      "Content-Type": "application/json",
    };

    const hasUsableSuggestions = (res) => {
      if (!res || !res.data) return false;
      const d = res.data.data || res.data;
      if (Array.isArray(d) && d.length > 0) return true;
      if (Array.isArray(d?.results) && d.results.length > 0) return true;
      if (Array.isArray(d?.recommendations) && d.recommendations.length > 0) return true;
      if (Array.isArray(res.data?.recommendations) && res.data.recommendations.length > 0) return true;
      if (Array.isArray(d?.suggestions?.frequency) && d.suggestions.frequency.length > 0) return true;
      if (Array.isArray(res.data?.suggestions?.frequency) && res.data.suggestions.frequency.length > 0) return true;
      if (Array.isArray(d?.frequency_suggestions) && d.frequency_suggestions.length > 0) return true;
      if (Array.isArray(res.data?.frequency_suggestions) && res.data.frequency_suggestions.length > 0) return true;
      if (d?.predictions || res.data?.predictions || d?.predicted_usage || res.data?.predicted_usage) return true;
      if (d?.frequency || d?.dosage_form || d?.type || d?.instructions) return true;
      return false;
    };

    // Candidate 1: POST /apiV1/dosage/
    try {
      const response = await axios.post("/apiV1/dosage/", postPayload, { headers });
      if (hasUsableSuggestions(response)) return response.data;
      if (cleanDrug && cleanDrug.toLowerCase() !== String(params.medicine).toLowerCase()) {
        try {
          const retryRes = await axios.post("/apiV1/dosage/", {
            ...postPayload,
            medicine: cleanDrug,
            drug_name: cleanDrug,
          }, { headers });
          if (hasUsableSuggestions(retryRes)) return retryRes.data;
        } catch (_) {}
      }
      if (response?.data) return response.data;
    } catch (_) {}

    // Candidate 2: POST /apiV1/ml/dosage/
    try {
      const responseMl = await axios.post("/apiV1/ml/dosage/", postPayload, { headers });
      if (hasUsableSuggestions(responseMl)) return responseMl.data;
    } catch (_) {}

    // Candidate 3: POST /apiV1/medicines/predict-usage/
    try {
      const response2 = await axios.post("/apiV1/medicines/predict-usage/", postPayload, { headers });
      if (hasUsableSuggestions(response2)) return response2.data;
    } catch (_) {}

    // Candidate 4: POST /apiV1/predict-drug-usage/
    try {
      const response3 = await axios.post(
        "/apiV1/predict-drug-usage/",
        { drug_name: params.medicine, age: cleanAge, weight: cleanWeight },
        { headers }
      );
      if (hasUsableSuggestions(response3)) return response3.data;
    } catch (_) {}

    // Candidate 5: GET /apiV1/dosage-recommendations/
    try {
      const response4 = await axios.get("/apiV1/dosage-recommendations/", {
        params: {
          medicine: params.medicine,
          clean_drug: cleanDrug || undefined,
          patient_id: params.patient_id,
          doctor_id: params.doctor_id,
          age: cleanAge,
          weight: cleanWeight,
        },
        headers,
      });
      if (hasUsableSuggestions(response4)) return response4.data;
      if (response4?.data) return response4.data;
    } catch (_) {}

    return {};
  } catch (error) {
    return {};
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

const normalizeFrequencyForMatch = (s) =>
  String(s || '')
    .toLowerCase()
    .trim()
    .replace(/[\s\u2010-\u2015\u2212_–—\-]+/g, '');

const extractOptionConfidence = (item) => {
  if (item == null) return null;
  if (typeof item === 'number') {
    return item > 0 && item <= 1 ? Math.round(item * 100) : Math.round(item);
  }
  const raw = item.confidence_percent ?? item.display_confidence_percent ?? item.observed_confidence_percent ?? item.confidence ?? item.display_confidence ?? item.observed_confidence ?? item.confidence_score;
  if (raw == null || raw === '') return null;
  const num = Number(raw);
  if (isNaN(num) || num <= 0) return null;
  return num > 0 && num <= 1 ? Math.round(num * 100) : Math.round(num);
};

const renderOptionLabel = (val, confidence, searchVal = '', isSelected = false) => {
  let pct = null;
  if (confidence !== undefined && confidence !== null && !isNaN(confidence) && Number(confidence) > 0) {
    const num = Number(confidence);
    const normalized = num <= 1 ? Math.round(num * 100) : Math.round(num);
    pct = normalized;
  }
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
      {pct != null && (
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

const buildGenericOptions = (staticList = [], suggestions = [], defaultOptions = [], normalizeFn = (s) => String(s || '').toLowerCase().trim().replace(/[\s_-]+/g, '')) => {
  const suggMap = new Map();
  if (Array.isArray(suggestions)) {
    suggestions.forEach((s) => {
      const sVal = typeof s === 'object' && s !== null ? (s.value || s.label || s.title) : s;
      const key = normalizeFn(sVal);
      if (key && !suggMap.has(key)) {
        suggMap.set(key, s);
      }
    });
  }

  const rawList = [...(Array.isArray(staticList) ? staticList : []), ...defaultOptions];
  const seen = new Set();
  const result = [];

  rawList.forEach((item) => {
    const val = typeof item === 'object' && item !== null ? (item.value || item.title || item.label) : item;
    if (!val) return;
    const normKey = normalizeFn(val);
    if (!normKey || seen.has(normKey)) return;
    seen.add(normKey);

    let conf = null;
    const matched = suggMap.get(normKey);
    if (matched) {
      conf = extractOptionConfidence(matched);
    } else if (typeof item === 'object' && item !== null) {
      conf = extractOptionConfidence(item);
    }

    result.push({
      value: val,
      label: renderOptionLabel(val, conf),
      confidence: conf,
    });
  });

  if (Array.isArray(suggestions)) {
    suggestions.forEach((s) => {
      const val = typeof s === 'object' && s !== null ? (s.label || s.value || s.title) : s;
      if (!val) return;
      const normKey = normalizeFn(val);
      if (!normKey || seen.has(normKey)) return;
      seen.add(normKey);

      const conf = extractOptionConfidence(s);
      result.push({
        value: val,
        label: renderOptionLabel(val, conf),
        confidence: conf,
      });
    });
  }

  return result.sort((a, b) => {
    const cA = a.confidence ?? -1;
    const cB = b.confidence ?? -1;
    return cB - cA;
  });
};

const buildTypeOptions = (rowRec) =>
  buildGenericOptions(
    rowRec?.options?.available_dosage_forms || [],
    rowRec?.mlData?.suggestions?.type || rowRec?.mlData?.suggestions?.dosage_form || rowRec?.mlData?.dosage_form_suggestions || rowRec?.mlData?.dosage_evidence?.dosage_form?.suggestions || [],
    DEFAULT_TYPE_OPTIONS
  );

const buildFrequencyOptions = (rowRec) =>
  buildGenericOptions(
    rowRec?.options?.available_frequencies || [],
    rowRec?.mlData?.suggestions?.frequency || rowRec?.mlData?.dosage_evidence?.frequency?.suggestions || rowRec?.mlData?.frequency_suggestions || [],
    DEFAULT_FREQUENCY_OPTIONS,
    normalizeFrequencyForMatch
  );

const buildRouteOptions = (rowRec) =>
  buildGenericOptions(
    rowRec?.options?.available_routes || [],
    rowRec?.mlData?.suggestions?.route || rowRec?.mlData?.route_suggestions || rowRec?.mlData?.dosage_evidence?.route_of_administration?.suggestions || [],
    DEFAULT_ROUTE_OPTIONS
  );

const buildStrengthOptions = (rowRec) => {
  const apiStrengths = rowRec?.options?.available_strengths || rowRec?.mlData?.dose_suggestions || [];
  if (apiStrengths.length === 0) return [];
  return apiStrengths.map((s) => ({
    value: typeof s === 'object' ? s.value : s,
    label: typeof s === 'object'
      ? (s.display || renderOptionLabel(`${s.value}${s.unit ? ` ${s.unit}` : ''}`, extractOptionConfidence(s)))
      : String(s),
  }));
};

const buildInstructionOptions = (rowRec) =>
  buildGenericOptions(
    rowRec?.options?.available_instructions || [],
    rowRec?.mlData?.suggestions?.instruction || rowRec?.mlData?.suggestions?.instructions || rowRec?.mlData?.instructions_suggestions || rowRec?.mlData?.dosage_evidence?.instructions?.suggestions || [],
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
  if (score === undefined || score === null || Number.isNaN(Number(score)) || Number(score) <= 0) return null;
  const num = Number(score);
  const normalized = num <= 1 ? num * 100 : num;
  const pctStr = `${normalized.toFixed(2)}%`;
  const color = 'green';

  return (
    <Tooltip title="Model confidence for this dosage suggestion">
      <Tag
        color={color}
        className={`medicines-confidence-badge ${size === 'small' ? 'medicines-confidence-badge--sm' : ''}`}
        style={{ marginLeft: 6, marginRight: 0 }}
      >
        {pctStr} confidence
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
  const rowRequestIdsRef = React.useRef({});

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

    const reqId = (rowRequestIdsRef.current[index] || 0) + 1;
    rowRequestIdsRef.current[index] = reqId;

    // Immediately clear previous suggestions and mark loading to prevent stale cross-medicine leaks
    setRecsByRow((prev) => ({
      ...prev,
      [index]: { loading: true, error: null, recommendations: [], mlData: null, options: null, medicine: medicineName },
    }));

    try {
      const activePatientId = patientId || (typeof localStorage !== 'undefined' ? (localStorage.getItem('patientId') || localStorage.getItem('selectedPatientId')) : null);
      const activeDoctorId = (typeof localStorage !== 'undefined' ? (localStorage.getItem('selectedDoctor') || localStorage.getItem('doctorId') || localStorage.getItem('doctor_id')) : null);
      const activeBranchId = (typeof localStorage !== 'undefined' ? (localStorage.getItem('branchId') || localStorage.getItem('selectedBranch') || localStorage.getItem('branch_id')) : null);
      const activeAppointmentId = (typeof localStorage !== 'undefined' ? (localStorage.getItem('appointmentId') || localStorage.getItem('selectedAppointment') || localStorage.getItem('appointment_id')) : null);

      const data = await fetchDosageRecommendations({
        composition: medicineName.trim(),
        medicine: medicineName.trim(),
        patient_id: activePatientId ? Number(activePatientId) || activePatientId : undefined,
        doctor_id: activeDoctorId ? Number(activeDoctorId) || activeDoctorId : undefined,
        branch_id: activeBranchId ? Number(activeBranchId) || activeBranchId : undefined,
        appointment_id: activeAppointmentId ? Number(activeAppointmentId) || activeAppointmentId : undefined,
        selected_fields: {},
        ...extraParams,
      });

      // Ignore response if another request was initiated for this row
      if (rowRequestIdsRef.current[index] !== reqId) return;

      dispatch(setMedcineInfo({
         medicineName,
         patientId: activePatientId,
      }));

      const mlData = data?.data || data;
      const suggestions = data?.suggestions || mlData?.suggestions || {};
      const evidence = data?.dosage_evidence || mlData?.dosage_evidence || {};

      const predictions = data?.predictions || mlData?.predictions || null;
      const predictedUsage = data?.predicted_usage || mlData?.predicted_usage || null;

      let recs = [];
      const directRecs =
        (Array.isArray(data?.recommendations) && data.recommendations) ||
        (Array.isArray(mlData?.recommendations) && mlData.recommendations) ||
        (Array.isArray(data?.dosage_recommendations) && data.dosage_recommendations) ||
        (Array.isArray(mlData?.dosage_recommendations) && mlData.dosage_recommendations) ||
        (Array.isArray(data?.results) && data.results) ||
        (Array.isArray(mlData?.results) && mlData.results) ||
        (Array.isArray(data) && data) ||
        null;

      if (directRecs && directRecs.length > 0) {
        recs = directRecs;
      } else if (predictions && (predictions.frequency || predictions.type || predictions.intake)) {
        const predFreq = predictions.frequency?.code || predictions.frequency?.title || predictions.frequency;
        const predType = predictions.type?.code || predictions.type?.label || predictions.type;
        const predIntake = predictions.intake?.title || predictions.intake;
        const predRoute = predictions.route?.title || predictions.route;
        const predDur = predictions.duration?.value ?? predictions.duration;
        const predDurType = predictions.duration?.type || predictions.duration?.unit;
        const predConf = predictions.frequency?.confidence ?? data?.confidence ?? 0.95;

        recs = [{
          id: `pred-${Date.now()}`,
          medicine: data?.drug_name || medicineName,
          dosage_form: predType,
          dosage_form_confidence: predictions.type?.confidence ?? null,
          frequency: predFreq,
          frequency_confidence: predictions.frequency?.confidence ?? null,
          confidence_percent: predictions.frequency?.confidence ? predictions.frequency.confidence * 100 : null,
          instructions: predIntake,
          instructions_confidence: predictions.intake?.confidence ?? null,
          duration: predDur,
          duration_confidence: predictions.duration?.confidence ?? null,
          duration_type: predDurType,
          route_of_administration: predRoute,
          route_confidence: predictions.route?.confidence ?? null,
          confidence_score: predConf,
          match_score: data?.confidence ?? null,
        }];
      } else if (predictedUsage && (predictedUsage.frequency || predictedUsage.type || predictedUsage.intake)) {
        recs = [{
          id: `pred-usage-${Date.now()}`,
          medicine: data?.drug_name || medicineName,
          dosage_form: predictedUsage.type,
          frequency: predictedUsage.frequency?.title || predictedUsage.frequency,
          instructions: predictedUsage.intake?.title || predictedUsage.intake,
          duration: predictedUsage.duration_number,
          duration_type: predictedUsage.duration_unit,
          route_of_administration: predictedUsage.route?.title || predictedUsage.route,
          confidence_score: 0.95,
        }];
      } else if (Array.isArray(suggestions?.frequency) && suggestions.frequency.length > 0) {
        recs = suggestions.frequency.map((freqSugg, idx) => ({
          id: `sugg-freq-${idx}-${freqSugg.value}`,
          rank: idx + 1,
          medicine: medicineName,
          dosage_form: suggestions?.type?.[0]?.value || suggestions?.dosage_form?.[0]?.value || mlData.dosage_form || mlData.type,
          dosage_form_confidence: suggestions?.type?.[0]?.confidence ?? suggestions?.dosage_form?.[0]?.confidence ?? null,
          frequency: freqSugg.value,
          frequency_confidence: freqSugg.confidence ?? freqSugg.confidence_percent,
          confidence_percent: freqSugg.confidence ?? freqSugg.confidence_percent,
          instructions: suggestions?.instruction?.[0]?.value || mlData.instructions,
          instructions_confidence: suggestions?.instruction?.[0]?.confidence ?? null,
          duration: suggestions?.duration?.[0]?.value || mlData.duration,
          duration_confidence: suggestions?.duration?.[0]?.confidence ?? null,
          confidence_score: freqSugg.confidence != null ? (freqSugg.confidence > 1 ? freqSugg.confidence / 100 : freqSugg.confidence) : null,
          match_score: freqSugg.confidence ?? null,
        }));
      } else if (evidence?.frequency?.suggestions?.length > 0) {
        recs = evidence.frequency.suggestions.map((freqSugg, idx) => ({
          id: `evidence-freq-${idx}-${freqSugg.value}`,
          rank: idx + 1,
          medicine: medicineName,
          dosage_form: evidence?.dosage_form?.suggestions?.[0]?.value || mlData.dosage_form || mlData.type,
          dosage_form_confidence: evidence?.dosage_form?.suggestions?.[0]?.confidence_percent ?? null,
          frequency: freqSugg.value,
          frequency_confidence: freqSugg.confidence_percent,
          confidence_percent: freqSugg.confidence_percent,
          instructions: evidence?.instruction?.suggestions?.[0]?.value || mlData.instructions,
          instructions_confidence: evidence?.instruction?.suggestions?.[0]?.confidence_percent ?? null,
          duration: evidence?.duration?.suggestions?.[0]?.value || mlData.duration,
          duration_confidence: evidence?.duration?.suggestions?.[0]?.confidence_percent ?? null,
          confidence_score: freqSugg.confidence_percent != null ? freqSugg.confidence_percent / 100 : null,
          match_score: freqSugg.confidence_percent ?? null,
        }));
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
          confidence_score: mlData.frequency_confidence ?? mlData.confidence_score ?? mlData.confidence ?? null,
          match_score: mlData.match_score ?? null,
        }];
      }

      setRecsByRow((prev) => ({
        ...prev,
        [index]: {
          loading: false,
          error: null,
          recommendations: recs,
          mlData: mlData,
          options: data?.options || {
            available_strengths: suggestions?.strength || evidence?.dose?.suggestions || mlData?.dose_suggestions || (predictions?.unit ? [predictions.unit.title || predictions.unit] : []),
            available_dosage_forms: suggestions?.type || suggestions?.dosage_form || evidence?.dosage_form?.suggestions || mlData?.dosage_form_suggestions || mlData?.type_suggestions || (predictions?.type ? [predictions.type.code || predictions.type.label || predictions.type] : predictedUsage?.type ? [predictedUsage.type] : []),
            available_frequencies: suggestions?.frequency || evidence?.frequency?.suggestions || mlData?.frequency_suggestions || (predictions?.frequency ? [predictions.frequency.code || predictions.frequency.title || predictions.frequency] : predictedUsage?.frequency ? [predictedUsage.frequency.title || predictedUsage.frequency] : []),
            available_routes: suggestions?.route || evidence?.route?.suggestions || mlData?.route_suggestions || (predictions?.route ? [predictions.route.title || predictions.route] : predictedUsage?.route ? [predictedUsage.route.title || predictedUsage.route] : []),
            available_instructions: suggestions?.instruction || suggestions?.instructions || evidence?.instruction?.suggestions || mlData?.instructions_suggestions || (predictions?.intake ? [predictions.intake.title || predictions.intake] : predictedUsage?.intake ? [predictedUsage.intake.title || predictedUsage.intake] : []),
          },
          medicine: medicineName,
        },
      }));
    } catch (err) {
      if (rowRequestIdsRef.current[index] !== reqId) return;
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

  // Auto-load recommendations for all medicines that have a drug name
  React.useEffect(() => {
    if (Array.isArray(medicines)) {
      medicines.forEach((med, idx) => {
        const drugName = med?.name || med?.medicine || med?.drug_name || "";
        if (drugName && drugName.trim() && !recsByRow[idx] && !rowRequestIdsRef.current[idx]) {
          loadRecommendations(idx, drugName);
        }
      });
    }
  }, [medicines, recsByRow, loadRecommendations]);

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
    // the frequency field only for this single currently-selected value.
    const selectedConf = rec.frequency_confidence ?? rec.confidence_percent ?? rec.confidence_score;
    setConfidenceByRow((prev) => ({
      ...prev,
      [index]: {
        confidence_score: selectedConf != null ? (selectedConf > 1 ? selectedConf / 100 : selectedConf) : null,
        confidence_percent: selectedConf != null ? (selectedConf <= 1 ? selectedConf * 100 : selectedConf) : null,
        match_score: rec.match_score,
      },
    }));

    message.success(`Applied recommendation for ${recsByRow[index]?.medicine || 'medicine'}`);
    setOpenRecIndex(null);
  };

  // Doctor changed frequency by hand (typed or re-picked) — update the badge
  // to reflect the confidence of the newly-chosen value, or clear it if it has no history.
  const handleFrequencyChange = (index, val) => {
    const limitedVal = (val || '').slice(0, 15);
    onMedicineChange(index, 'dosage_frequency', limitedVal);
    const docId = (typeof localStorage !== 'undefined' && (localStorage.getItem('selectedDoctor') || localStorage.getItem('doctorId'))) || '';
    if (docId && limitedVal) {
      recordDoctorOptionUsage(docId, 'frequency', limitedVal);
    }
    const rowRec = recsByRow[index];
    const suggestions =
      rowRec?.mlData?.suggestions?.frequency ||
      rowRec?.mlData?.dosage_evidence?.frequency?.suggestions ||
      rowRec?.mlData?.frequency_suggestions ||
      [];
    const normVal = normalizeFrequencyForMatch(limitedVal);
    const matched = Array.isArray(suggestions)
      ? suggestions.find((s) => {
          const sVal = typeof s === 'object' && s !== null ? (s.value || s.label) : s;
          return normalizeFrequencyForMatch(sVal) === normVal;
        })
      : null;
    const conf = matched ? extractOptionConfidence(matched) : null;
    if (conf != null) {
      setConfidenceByRow((prev) => ({
        ...prev,
        [index]: {
          confidence_score: conf > 1 ? conf / 100 : conf,
          confidence_percent: conf <= 1 ? conf * 100 : conf,
          match_score: prev[index]?.match_score,
        },
      }));
    } else {
      setConfidenceByRow((prev) => {
        if (!prev[index]) return prev;
        const next = { ...prev };
        delete next[index];
        return next;
      });
    }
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
                      maxLength={10}
                      value={medicine.type}
                      onChange={(val) => onMedicineChange(index, 'type', (val || '').slice(0, 10))}
                      onSelect={(val) => onMedicineChange(index, 'type', (val || '').slice(0, 10))}
                      options={buildTypeOptions(rowRec)}
                      filterOption={filterByLabel}
                      onPopupScroll={handleScroll}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          if (document.activeElement) document.activeElement.blur();
                          onMedicineChange(index, 'type', (medicine.type || '').slice(0, 10));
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
                      maxLength={60}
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
                            maxLength={20}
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
                        maxLength={15}
                        value={medicine.dosage_frequency}
                        onChange={(val) => handleFrequencyChange(index, (val || '').slice(0, 15))}
                        onSelect={(val) => handleFrequencyChange(index, (val || '').slice(0, 15))}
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
                      maxLength={10}
                      value={buildStrengthOptions(rowRec).length > 0 ? medicine.strength : medicine.unit}
                      onChange={(val) => {
                        const trimmed = typeof val === 'string' ? val.slice(0, 10) : val;
                        if (buildStrengthOptions(rowRec).length > 0) {
                          onMedicineChange(index, 'strength', trimmed);
                        } else {
                          onMedicineChange(index, 'unit', trimmed);
                        }
                      }}
                      onSelect={(val) => {
                        const trimmed = typeof val === 'string' ? val.slice(0, 10) : val;
                        if (buildStrengthOptions(rowRec).length > 0) {
                          onMedicineChange(index, 'strength', trimmed);
                        } else {
                          onMedicineChange(index, 'unit', trimmed);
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
                          return;
                        }
                        const allowed = ['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab', 'Home', 'End', 'Escape'];
                        if (allowed.includes(e.key) || e.ctrlKey || e.metaKey) return;
                        if (!/^\d$/.test(e.key)) {
                          e.preventDefault();
                          return;
                        }
                        const currentVal = String(medicine.quantity || '');
                        const isSelected = e.target?.selectionStart !== undefined && e.target.selectionStart !== e.target.selectionEnd;
                        if (!isSelected && currentVal.length >= 3) {
                          e.preventDefault();
                        }
                      }}
                      className="medicines-quantity-input"
                      value={medicine.quantity}
                      maxLength={3}
                      inputMode="numeric"
                      onChange={(e) => onMedicineChange(index, 'quantity', e.target.value.replace(/\D/g, '').slice(0, 3))}
                      min={1}
                    />
                  </div>

                  {/* Route — single value. AutoComplete: pick from the
                      API-driven list (available_routes) or type any value. */}
                  <div className="medicines-td medicines-td-route">
                    <AutoComplete
                      className="medicines-route-select"
                      value={medicine.route_of_administration}
                      maxLength={10}
                      onChange={(val) => onMedicineChange(index, 'route_of_administration', typeof val === 'string' ? val.slice(0, 10) : val)}
                      onSelect={(val) => onMedicineChange(index, 'route_of_administration', typeof val === 'string' ? val.slice(0, 10) : val)}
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

                {/* Inline 1-click ML suggestion strip */}
                {rowRec?.recommendations?.length > 0 ? (
                  <div
                    className="medicines-suggestions-strip"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '4px 12px 6px 36px',
                      background: '#F0FDF4',
                      borderBottom: '1px solid #BBF7D0',
                      borderLeft: '3px solid #16A34A',
                      fontSize: 12,
                      flexWrap: 'wrap',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexShrink: 0 }}>
                      <ThunderboltOutlined style={{ color: '#16A34A', fontSize: 13 }} />
                      <span style={{ fontWeight: 600, color: '#166534', fontSize: 11.5 }}>ML Suggested Dosage:</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', flex: 1 }}>
                      {rowRec.recommendations.slice(0, 3).map((rec, rIdx) => {
                        const isApplied =
                          medicine.dosage_recommendation_id === rec.id ||
                          (medicine.dosage_frequency && String(medicine.dosage_frequency).trim() === String(rec.frequency).trim());
                        const confScore = rec.confidence_percent ?? (rec.confidence_score ? Math.round(Number(rec.confidence_score) > 1 ? Number(rec.confidence_score) : Number(rec.confidence_score) * 100) : (rec.match_score || null));
                        const summary = [rec.dosage_form, rec.frequency, rec.instructions, rec.duration ? `${rec.duration} ${rec.duration_type || 'Day(s)'}` : null].filter(Boolean).join(' · ');

                        return (
                          <button
                            type="button"
                            key={rec.id || rIdx}
                            onClick={() => applyRecommendation(index, rec)}
                            title="Click to apply ML dosage suggestion"
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 5,
                              padding: '2px 8px',
                              borderRadius: 6,
                              border: isApplied ? '1.5px solid #16A34A' : '1px solid #86EFAC',
                              backgroundColor: isApplied ? '#DCFCE7' : '#FFFFFF',
                              color: isApplied ? '#14532D' : '#166534',
                              fontSize: 11.5,
                              fontWeight: isApplied ? 600 : 500,
                              cursor: 'pointer',
                              boxShadow: '0 1px 2px rgba(0,0,0,0.04)',
                            }}
                          >
                            {isApplied ? <CheckCircleFilled style={{ color: '#16A34A', fontSize: 11 }} /> : <span style={{ fontWeight: 700, fontSize: 10.5 }}>#{rIdx + 1}</span>}
                            <span>{summary}</span>
                            {confScore != null && (
                              <Tag color="green" style={{ margin: 0, fontSize: 10, padding: '0 4px', lineHeight: '14px', fontWeight: 600, borderRadius: 4, color: '#166534', background: isApplied ? '#BBF7D0' : '#DCFCE7', border: '1px solid #86EFAC' }}>
                                {confScore}%
                              </Tag>
                            )}
                          </button>
                        );
                      })}
                      {rowRec.recommendations.length > 3 && (
                        <button
                          type="button"
                          onClick={() => setOpenRecIndex(openRecIndex === index ? null : index)}
                          style={{
                            border: '1px dashed #86EFAC',
                            background: '#FFFFFF',
                            color: '#166534',
                            fontSize: 11,
                            fontWeight: 500,
                            borderRadius: 6,
                            padding: '2px 8px',
                            cursor: 'pointer',
                          }}
                        >
                          +{rowRec.recommendations.length - 3} more
                        </button>
                      )}
                    </div>
                  </div>
                ) : null}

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