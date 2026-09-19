/**
 * EMR Suggestions Service
 *
 * Fetches suggestions from the new EMR ML API endpoints.
 * Supports global predict-all and section-specific suggestion calls.
 */
import axios from "axios";

export const EMR_SUGGESTION_SECTIONS = [
  "complaints",
  "findings",
  "diagnosis",
  "medicines",
  "investigations",
  "diagnostic-tests",
  "advice",
  "instructions",
  "followup",
  "vitals",
];

// Helper to map canonical backend ML tab names to frontend section names
export const ML_TAB_TO_SECTION_MAP = {
  complaint:       "complaints",
  finding:         "findings",
  diagnosis:       "diagnosis",
  medicine:        "medicines",
  investigation:   "investigations",
  diagnostic_test: "diagnostic-tests",
  advice:          "advice",
  instruction:     "instructions",
  followup:        "followup",
  vitals:          "vitals",
  // Medical history tabs
  medical_problem: "medical_problem",
  family_history:  "family_history",
  risk_factor:     "risk_factor",
  lifestyle:       "lifestyle",
  allergy:         "allergy",
};

// Helper to map frontend section names to canonical backend ML tab names
export const SECTION_TO_ML_TAB_MAP = {
  complaints:        "complaint",
  findings:          "finding",
  diagnosis:         "diagnosis",
  medicines:         "medicine",
  investigations:    "investigation",
  "diagnostic-tests": "diagnostic_test",
  advice:            "advice",
  instructions:      "instruction",
  followup:          "followup",
  vitals:            "vitals",
};

let lastPredictAllFailTime = 0;
const PREDICT_ALL_BACKOFF_MS = 60000;

let isMlPredictAllSupported = process.env.REACT_APP_ENABLE_AI_FEATURES === 'true';

/**
 * Fetch suggestions for all tabs at once using the global predict-all API.
 */
export const fetchEMRPredictAll = async ({
  patientId,
  appointmentId = null,
  doctorId = null,
  branchId = null,
  knownTabs = {},
  vitals = {},
  limit = 20,
}) => {
  if (!patientId || !isMlPredictAllSupported) return {};

  // If endpoint previously failed (e.g. 500 on staging), wait 60s before retrying to prevent spamming
  if (Date.now() - lastPredictAllFailTime < PREDICT_ALL_BACKOFF_MS) {
    return {};
  }

  try {
    const payload = {
      patient_id: Number(patientId),
      appointment_id: appointmentId ? Number(appointmentId) : null,
      known_tabs: knownTabs,
      vitals: vitals,
      k: limit,
    };

    if (doctorId) payload.doctor_id = String(doctorId);
    if (branchId) payload.branch_id = String(branchId);

    const res = await axios.post("/apiV1/ml/predict-all/", payload);

    if (res.data && res.data.success && res.data.data?.predictions) {
      lastPredictAllFailTime = 0;
      const predictions = res.data.data.predictions;
      const mappedResult = {};

      // Map canonical backend keys to frontend section keys
      Object.entries(predictions).forEach(([mlTab, suggestions]) => {
        const sectionKey = ML_TAB_TO_SECTION_MAP[mlTab] || mlTab;
        mappedResult[sectionKey] = (suggestions || []).map((s) => ({
          id: s.id || s.label,
          label: s.label,
          confidence: s.confidence ?? s.relevance_score ?? s.score,
          category: s.category || "knowledge_base",
        }));
      });

      return mappedResult;
    }
    return {};
  } catch (error) {
    if (error?.response?.status === 404) {
      isMlPredictAllSupported = false;
    } else {
      lastPredictAllFailTime = Date.now();
      console.warn("[EMR ML Client] Predict All unavailable (cooling down 60s):", error?.message || error);
    }
    return {};
  }
};

/**
 * API 4 — Context Update (Dynamic Reload)
 *
 * Call every time the doctor selects or removes any label in any EMR tab.
 * Returns updated suggestions for all other tabs, context-aware.
 *
 * @param {object}   params
 * @param {number}   params.patientId     - Required
 * @param {number}   params.appointmentId - Optional
 * @param {number}   params.branchId      - Optional
 * @param {object}   params.selected      - { complaint: [...], diagnosis: [...], ... }
 * @param {object}   params.vitals        - { temperature_f, pulse_min, spo2_pct, ... }
 * @param {string[]} params.excludeTabs   - ML tab keys to skip in response
 * @param {number}   params.limit         - Suggestions per tab (default 10)
 * @returns {object} Map of frontend section keys → suggestion arrays, or {} if ML unavailable
 */
export const fetchEMRContextUpdate = async ({
  patientId,
  appointmentId = null,
  branchId      = null,
  selected      = {},
  vitals        = {},
  excludeTabs   = [],
  limit         = 10,
}) => {
  if (!patientId) return {};

  try {
    const payload = { patient_id: Number(patientId), k: limit };
    if (appointmentId)                  payload.appointment_id = Number(appointmentId);
    if (branchId)                       payload.branch_id      = Number(branchId);
    if (Object.keys(selected).length)   payload.selected       = selected;
    if (Object.keys(vitals).length)     payload.vitals         = vitals;
    if (excludeTabs.length)             payload.exclude_tabs   = excludeTabs;

    const res = await axios.post("/apiV1/ml/context-update/", payload);

    if (!res.data?.success || !res.data?.data?.suggestions) return {};

    // ML server down — keep existing suggestions, do not clear
    if (res.data.data.ml_available === false) {
      console.warn("[EMR ML] context-update: ml_available=false, keeping existing suggestions");
      return {};
    }

    const mappedResult = {};
    Object.entries(res.data.data.suggestions).forEach(([mlTab, tabSuggestions]) => {
      const sectionKey = ML_TAB_TO_SECTION_MAP[mlTab] || mlTab;
      mappedResult[sectionKey] = (tabSuggestions || []).map((s) => ({
        id:         s.id || s.label,
        label:      s.label,
        confidence: s.confidence ?? s.relevance_score ?? s.score,
        category:   s.category || "knowledge_base",
      }));
    });

    console.log(
      `[EMR ML] context-update refreshed ${res.data.data.tabs_updated?.length || 0} tab(s):`,
      res.data.data.tabs_updated
    );
    return mappedResult;
  } catch (error) {
    console.warn("[EMR ML] context-update failed:", error?.message || error);
    return {};
  }
};

/**
 * API 5 — Dosage Prediction
 *
 * Predict the standard dosage for a medicine based on the patient profile.
 * Call when the doctor adds a medicine to the prescription.
 *
 * @param {object} params
 * @param {number} params.patientId     - Required
 * @param {string} params.productName   - Brand/product name
 * @param {string} params.composition   - Salt/composition name
 * @param {number} params.appointmentId - Optional
 * @returns {object|null} Dosage fields or null if ML unavailable
 */
let isMlDosageSupported = process.env.REACT_APP_ENABLE_AI_FEATURES === 'true';

export const fetchEMRDosagePrediction = async ({
  patientId,
  productName   = "",
  composition   = "",
  appointmentId = null,
}) => {
  if (!isMlDosageSupported || !patientId || (!productName && !composition)) return null;

  try {
    const payload = {
      patient_id:   Number(patientId),
      product_name: productName,
      composition:  composition,
    };
    if (appointmentId) payload.appointment_id = Number(appointmentId);

    const res = await axios.post("/apiV1/ml/dosage/", payload);

    if (!res.data?.success || !res.data?.data) return null;
    if (res.data.data.ml_available === false)   return null;

    const d = res.data.data;
    console.log(`[EMR ML] dosage prediction for "${productName || composition}":`, d);
    return {
      dosage:        d.dosage        || "",
      instruction:   d.instruction   || "",    // "after_food" | "before_food" | etc.
      duration:      d.duration      || null,
      duration_type: d.duration_type || "days",
      quantity:      d.quantity      || null,
      type:          d.type          || "",    // "Tablet" | "Syrup" | etc.
      route:         d.route         || "",
      matched_class: d.matched_class || "",
      indication:    d.indication    || "",
      // Always display this note — doctor must review before saving
      note: d.note || "ML suggested dosage — please review before saving.",
    };
  } catch (error) {
    if (error?.response?.status === 404 || error?.response?.status === 501 || error?.response?.status === 400) {
      isMlDosageSupported = false;
    } else {
      console.warn("[EMR ML] dosage prediction failed:", error?.message || error);
    }
    return null;
  }
};

/**
 * Fetch EMR suggestions for a single specific section.
 */
const fetchEMRSuggestions = async (
  section,
  doctorId,
  appointmentId = null,
  limit = 20,
  patientId = null,
  knownTabs = {},
  vitals = {},
  branchId = null
) => {
  if (!patientId) {
    console.warn(`[EMR Suggestions] patientId is required for single tab suggestions fetch: ${section}`);
    return [];
  }

  const backendTab = SECTION_TO_ML_TAB_MAP[section] || section;
  if (backendTab === "followup" || backendTab === "vitals") {
    return [];
  }

  try {
    const payload = {
      patient_id: Number(patientId),
      appointment_id: appointmentId ? Number(appointmentId) : null,
      known_tabs: knownTabs,
      vitals: vitals,
      k: limit,
    };

    if (doctorId) payload.doctor_id = String(doctorId);
    if (branchId) payload.branch_id = String(branchId);

    const res = await axios.post(`/apiV1/ml/suggestions/${backendTab}/`, payload);

    if (res.data && res.data.success && res.data.data?.suggestions) {
      const suggestions = res.data.data.suggestions || [];
      console.log(`[EMR Suggestions] Fetched for '${section}':`, suggestions);
      return suggestions.map((s) => ({
        id: s.id || s.label,
        label: s.label,
        confidence: s.confidence ?? s.relevance_score ?? s.score,
        category: s.category || "knowledge_base",
      }));
    }
    return [];
  } catch (error) {
    console.warn(
      `[EMR Suggestions] Failed to fetch suggestions for ${section}:`,
      error?.message || error
    );
    return [];
  }
};

export default fetchEMRSuggestions;
