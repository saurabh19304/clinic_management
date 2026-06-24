/**
 * EMR Suggestions Service
 *
 * Fetches pre-populated suggestions from the EMR Suggestions API.
 * Called once on section open (not on every keystroke).
 * Results are already sorted by confidence descending — do NOT re-sort.
 *
 * API: GET  /apiV1/emr-suggestions/<section>/<doctor_id>/        (static catalog)
 *      POST /apiV1/emr-suggestions/<section>/<doctor_id>/        (context-aware / model)
 */
import axios from "axios";

/**
 * Valid EMR section names for the suggestions API.
 */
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

/**
 * Category display labels for suggestion grouping in dropdowns/chips.
 */
export const SUGGESTION_CATEGORY_LABELS = {
  most_used: "Most Used",
  catalog: "All Options",
  knowledge_base: "Suggested",
  doctor_advice: "My Advice",
  days: "Days",
  weeks: "Weeks",
  months: "Months",
  other: "Other",
};

/**
 * Fetch EMR suggestions for a given section and doctor.
 *
 * When an appointmentId is provided, this calls the POST (context-aware)
 * endpoint, which runs the FAISS model for complaints / findings / diagnosis
 * and falls back to the static catalog for the other sections. Without an
 * appointmentId it calls the GET (static catalog) endpoint — preserving the
 * original behaviour.
 *
 * @param {string} section - One of EMR_SUGGESTION_SECTIONS
 * @param {string|number} doctorId - The doctor's ID
 * @param {string|number|null} [appointmentId=null] - Current appointment ID (enables model path)
 * @param {number} [limit=20] - Max suggestions to return (max 50)
 * @returns {Promise<Array>} Array of suggestion objects, or [] on error
 */
const fetchEMRSuggestions = async (section, doctorId, appointmentId = null, limit = 20) => {
  try {
    let res;
    if (appointmentId) {
      // POST → context-aware path: uses the FAISS model for
      // complaints / findings / diagnosis, static catalog for the rest.
      const body = { appointment_id: appointmentId };
      if (limit && limit !== 20) {
        body.limit = limit;
      }
      res = await axios.post(
        `/apiV1/emr-suggestions/${section}/${doctorId}/`,
        body
      );
    } else {
      // GET → static catalog (no appointment context available)
      const params = {};
      if (limit && limit !== 20) {
        params.limit = limit;
      }
      res = await axios.get(
        `/apiV1/emr-suggestions/${section}/${doctorId}/`,
        { params }
      );
    }

    if (res.data && res.data.success) {
      console.log(`[EMR Suggestions] Fetched for '${section}':`, res.data.suggestions || []);
      return res.data.suggestions || [];
    }
    console.log(`[EMR Suggestions] Failed/Empty for '${section}'`);
    return [];
  } catch (error) {
    // Never crash — silently return empty on failure
    console.warn(
      `[EMR Suggestions] Failed to fetch suggestions for ${section}:`,
      error?.message || error
    );
    return [];
  }
};

/**
 * Group suggestions by their `category` field.
 *
 * @param {Array} suggestions - Raw suggestions array from the API
 * @returns {Object} Object keyed by category, values are arrays of suggestions
 */
export const groupSuggestionsByCategory = (suggestions) => {
  if (!Array.isArray(suggestions) || suggestions.length === 0) return {};

  return suggestions.reduce((acc, suggestion) => {
    const category = suggestion.category || "other";
    if (!acc[category]) acc[category] = [];
    acc[category].push(suggestion);
    return acc;
  }, {});
};

export default fetchEMRSuggestions;
