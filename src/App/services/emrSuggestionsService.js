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
  complaint: "complaints",
  finding: "findings",
  diagnosis: "diagnosis",
  medicine: "medicines",
  investigation: "investigations",
  diagnostic_test: "diagnostic-tests",
  advice: "advice",
  instruction: "instructions",
  followup: "followup",
  vitals: "vitals",
};

// Helper to map frontend section names to canonical backend ML tab names
export const SECTION_TO_ML_TAB_MAP = {
  complaints: "complaint",
  findings: "finding",
  diagnosis: "diagnosis",
  medicines: "medicine",
  investigations: "investigation",
  "diagnostic-tests": "diagnostic_test",
  advice: "advice",
  instructions: "instruction",
  followup: "followup",
  vitals: "vitals",
};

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
  if (!patientId) return {};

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
      const predictions = res.data.data.predictions;
      const mappedResult = {};

      // Map canonical backend keys to frontend section keys
      Object.entries(predictions).forEach(([mlTab, suggestions]) => {
        const sectionKey = ML_TAB_TO_SECTION_MAP[mlTab] || mlTab;
        mappedResult[sectionKey] = (suggestions || []).map((s) => ({
          id: s.id || s.label,
          label: s.label,
          confidence: s.confidence,
          category: s.category || "knowledge_base",
        }));
      });

      console.log("[EMR ML Client] Predict All retrieved successfully", Object.keys(mappedResult));
      return mappedResult;
    }
    return {};
  } catch (error) {
    console.warn("[EMR ML Client] Predict All failed:", error?.message || error);
    return {};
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
        confidence: s.confidence,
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
