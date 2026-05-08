/**
 * EMR Feedback Service
 * Handles logging of suggestion acceptance, modification, and rejection for ML model improvement
 * 
 * NOTE: Feedback endpoints are not yet available in the backend.
 * This service is prepared for future implementation.
 */

// Placeholder functions for future backend implementation
export const logSuggestionFeedback = async (feedbackData) => {
  // Feedback API not available yet - placeholder for future implementation
  if (process.env.NODE_ENV === "development") {
    console.debug("EMR feedback logging not yet available:", feedbackData);
  }
  return null;
};

export const getQualityReport = async (doctorId) => {
  // Quality report API not available yet - placeholder for future implementation
  if (process.env.NODE_ENV === "development") {
    console.debug("Quality report API not yet available for doctor:", doctorId);
  }
  return null;
};

export const batchLogFeedback = async (feedbackArray) => {
  // Batch feedback API not available yet - placeholder for future implementation
  if (process.env.NODE_ENV === "development") {
    console.debug(`Batch feedback logging not yet available: ${feedbackArray.length} entries`);
  }
  return null;
};

export const createFeedbackData = (
  doctorId,
  suggestionType,
  originalSuggestion,
  finalValue,
  wasModified = false
) => {
  const wasAccepted = !wasModified && finalValue === (originalSuggestion.name || originalSuggestion.value || originalSuggestion);
  
  return {
    doctor_id: doctorId,
    suggestion_type: suggestionType,
    suggested_value: originalSuggestion.name || originalSuggestion.value || originalSuggestion,
    was_accepted: wasAccepted,
    was_modified: wasModified,
    final_value: finalValue,
    source: originalSuggestion.source || 'unknown',
    confidence: originalSuggestion.confidence || 0
  };
};

// Disabled feedback logger class
export class EMRFeedbackLogger {
  constructor(doctorId) {
    this.doctorId = doctorId;
    // No-op implementation since backend endpoints are not available
  }

  logImmediate(suggestionType, originalSuggestion, finalValue, wasModified = false) {
    // No-op - backend not available
  }

  logBatch(suggestionType, originalSuggestion, finalValue, wasModified = false) {
    // No-op - backend not available
  }

  flushBatch() {
    // No-op - backend not available
  }

  logIgnored(suggestionType, ignoredSuggestions, actualValue) {
    // No-op - backend not available
  }

  cleanup() {
    // No-op - backend not available
  }
}

export default {
  logSuggestionFeedback,
  getQualityReport,
  batchLogFeedback,
  createFeedbackData,
  EMRFeedbackLogger
};
