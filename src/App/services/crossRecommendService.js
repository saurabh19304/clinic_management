/**
 * Cross-Relation Recommendation Service
 * Historical prescription pattern suggestions (recommended + others).
 */
import axios from "axios";
import { ML_TAB_TO_SECTION_MAP } from "./emrSuggestionsService";

const normalizeItem = (item) => ({
  id: item?.id || item?.label || item?.name,
  label: item?.label || item?.name || "",
  confidence: item?.confidence ?? item?.relevance_score ?? item?.score,
  score: item?.score,
  matched_rows: item?.matched_rows,
  doctor_matches: item?.doctor_matches,
  branch_matches: item?.branch_matches,
});

const normalizeList = (list) =>
  (Array.isArray(list) ? list : []).map(normalizeItem).filter((i) => i.label);

const normalizePair = (data = {}) => ({
  recommended: normalizeList(data.recommended),
  others: normalizeList(data.others),
});

const SECTION_ENDPOINTS = {
  complaints: (id) => `/apiV1/complaints/${id}/on-section-open/`,
  findings: (id) => `/apiV1/findings/${id}/on-section-open/`,
  diagnosis: (id) => `/apiV1/diagnosis/${id}/on-section-open/`,
  investigations: (id) => `/apiV1/investigations/${id}/contextual-suggestions/`,
  "diagnostic-tests": (id) => `/apiV1/diagnostic-tests/${id}/on-section-open/`,
  medicines: (id) => `/apiV1/medicines/${id}/contextual-suggestions/`,
  advice: (id) => `/apiV1/advice/${id}/on-section-open/`,
  instructions: (id) => `/apiV1/instructions/${id}/on-section-open/`,
};

// /apiV1/cross-recommend/${doctorId}/ is not implemented on the backend
let isCrossRecommendSupported = process.env.REACT_APP_ENABLE_CROSS_RECOMMEND === 'true';
const unsupportedSections = new Set();

/** Global: one call → recommendations for all sections */
export const fetchCrossRecommend = async (doctorId, { selected = {}, limit = 10 } = {}) => {
  if (!doctorId || !isCrossRecommendSupported) return {};
  try {
    const { data } = await axios.post(`/apiV1/cross-recommend/${doctorId}/`, { selected, limit });
    const recs = data?.recommendations;
    if (!recs) return {};

    const out = {};
    Object.entries(recs).forEach(([key, items]) => {
      const section = ML_TAB_TO_SECTION_MAP[key] || key;
      out[section] = { recommended: normalizeList(items), others: [] };
    });
    return out;
  } catch (err) {
    if (err?.response?.status === 404) {
      isCrossRecommendSupported = false;
    } else {
      console.warn("[CrossRecommend] global fetch failed:", err?.message || err);
    }
    return {};
  }
};

/** Section-specific: on-section-open / contextual-suggestions with selected */
export const fetchSectionRecommendations = async (section, doctorId, payload = {}) => {
  if (!doctorId || !isCrossRecommendSupported || unsupportedSections.has(section)) {
    return { recommended: [], others: [] };
  }
  const getUrl = SECTION_ENDPOINTS[section];
  if (!getUrl) return { recommended: [], others: [] };

  try {
    const { data } = await axios.post(getUrl(doctorId), payload);
    return normalizePair(data?.data || data);
  } catch (err) {
    if (err?.response?.status >= 400 && err?.response?.status < 500) {
      unsupportedSections.add(section);
    } else {
      console.warn(`[CrossRecommend] ${section} fetch failed:`, err?.message || err);
    }
    return { recommended: [], others: [] };
  }
};

/** Medical history: 5 sub-sections in one call */
export const fetchMedicalHistoryRecommendations = async (doctorId, { selected = {} } = {}) => {
  if (!doctorId || !isCrossRecommendSupported) return {};
  try {
    const { data } = await axios.post(`/apiV1/medical-history-catalog/${doctorId}/`, { selected });
    const recs = data?.recommendations;
    if (!recs) return {};

    const out = {};
    Object.entries(recs).forEach(([key, val]) => {
      out[key] = normalizePair(val);
    });
    return out;
  } catch (err) {
    if (err?.response?.status >= 400 && err?.response?.status < 500) {
      isCrossRecommendSupported = false;
    } else {
      console.warn("[CrossRecommend] medical history fetch failed:", err?.message || err);
    }
    return {};
  }
};
