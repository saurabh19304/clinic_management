import axios from "axios";

// Language code mapping: frontend codes to API language names
const LANGUAGE_MAP = {
  en: "english",
  hi: "hindi",
  mr: "marathi",
  gu: "gujarati",
  te: "telugu",
  ta: "tamil",
  kn: "kannada",
  bn: "bengali",
  pa: "punjabi",
  ur: "urdu",
  ml: "malayalam",
};

/**
 * Translate prescription data for preview.
 * - With prescriptionId: POST /apiV1/prescription/<id>/translate/   (preferred, uses saved DB record)
 * - Without prescriptionId: POST /apiV1/prescription/translate/     (inline, sends prescription_data in body)
 */
export const translatePrescriptionForPreview = async (prescriptionData, targetLanguage, prescriptionId = null) => {
  const apiLanguage = LANGUAGE_MAP[targetLanguage] || targetLanguage;

  if (!apiLanguage || apiLanguage === "english" || targetLanguage === "en") {
    return {
      prescription: prescriptionData?.prescription,
      symptoms: prescriptionData?.symptoms,
      diagnosis: prescriptionData?.diagnosis,
      advice: prescriptionData?.advice,
      instruction: prescriptionData?.instruction,
      findings: prescriptionData?.findings,
      observations: prescriptionData?.observations,
      summary: prescriptionData?.summary,
    };
  }

  try {
    const url = prescriptionId
      ? `/apiV1/prescription/${prescriptionId}/translate/`
      : `/apiV1/prescription/translate/`;

    const body = { target_language: apiLanguage };

    if (!prescriptionId) {
      body.prescription_data = {
        prescription: prescriptionData?.prescription || [],
        symptoms: prescriptionData?.symptoms || [],
        diagnosis: prescriptionData?.diagnosis || [],
        advice: prescriptionData?.advice || [],
        instruction: prescriptionData?.instruction || [],
        findings: prescriptionData?.findings || [],
        observations: prescriptionData?.observations || [],
        summary: prescriptionData?.summary || [],
      };
    }

    const response = await axios.post(url, body);

    return response.data?.translated_prescription || response.data || {
      prescription: prescriptionData?.prescription,
      symptoms: prescriptionData?.symptoms,
      diagnosis: prescriptionData?.diagnosis,
      advice: prescriptionData?.advice,
      instruction: prescriptionData?.instruction,
      findings: prescriptionData?.findings,
      observations: prescriptionData?.observations,
      summary: prescriptionData?.summary,
    };
  } catch (err) {
    console.error("Error translating prescription for preview:", err);
    return {
      prescription: prescriptionData?.prescription,
      symptoms: prescriptionData?.symptoms,
      diagnosis: prescriptionData?.diagnosis,
      advice: prescriptionData?.advice,
      instruction: prescriptionData?.instruction,
      findings: prescriptionData?.findings,
      observations: prescriptionData?.observations,
      summary: prescriptionData?.summary,
    };
  }
};

/**
 * Translate existing prescription by ID
 * Uses: POST /apiV1/prescription/{prescription_id}/translate/
 */
export const translatePrescriptionById = async (prescriptionId, targetLanguage) => {
  const apiLanguage = LANGUAGE_MAP[targetLanguage] || targetLanguage;
  if (apiLanguage === "english" || !apiLanguage) {
    return null;
  }

  try {
    const response = await axios.post(`/apiV1/prescription/${prescriptionId}/translate/`, {
      target_language: apiLanguage,
    });
    return response.data;
  } catch (err) {
    console.error("Error translating prescription by ID:", err);
    return null;
  }
};

/**
 * Get translated prescription ready for print
 * Uses: GET /apiV1/prescription/{prescription_id}/translate-for-print/?language=hindi
 */
export const getTranslatedPrescriptionForPrint = async (prescriptionId, targetLanguage, includeOriginal = false) => {
  const apiLanguage = LANGUAGE_MAP[targetLanguage] || targetLanguage;
  if (apiLanguage === "english" || !apiLanguage) {
    return null;
  }

  try {
    const response = await axios.get(
      `/apiV1/prescription/${prescriptionId}/translate-for-print/`,
      {
        params: {
          language: apiLanguage,
          include_original: includeOriginal,
        },
      }
    );
    return response.data;
  } catch (err) {
    console.error("Error getting translated prescription for print:", err);
    return null;
  }
};

/**
 * Legacy function - kept for backwards compatibility
 * Uses new API internally
 */
export const getTranslatedPrescription = async (prescription, targetLanguage) => {
  const apiLanguage = LANGUAGE_MAP[targetLanguage] || targetLanguage;
  if (apiLanguage === "english" || !apiLanguage || !prescription) return prescription;

  try {
    const result = await translatePrescriptionForPreview(
      { prescription },
      targetLanguage
    );
    return result?.prescription || prescription;
  } catch (err) {
    console.error("Error while translating prescription medicines!");
    return prescription;
  }
};

/**
 * Legacy function - kept for backwards compatibility
 * Uses new API internally
 */
export const getTranslatedInstruction = async (instruction, targetLanguage) => {
  const apiLanguage = LANGUAGE_MAP[targetLanguage] || targetLanguage;
  if (apiLanguage === "english" || !apiLanguage || !instruction) return instruction;

  try {
    const result = await translatePrescriptionForPreview(
      { instruction: Array.isArray(instruction) ? instruction : [instruction] },
      targetLanguage
    );
    return result?.instruction || instruction;
  } catch (err) {
    console.error("Error while translating Instruction!");
    return instruction;
  }
};

/**
 * Legacy function - kept for backwards compatibility
 * Uses new API internally
 */
export const getTranslatedAdvice = async (advice, targetLanguage) => {
  const apiLanguage = LANGUAGE_MAP[targetLanguage] || targetLanguage;
  if (apiLanguage === "english" || !apiLanguage || !advice) return advice;

  try {
    const result = await translatePrescriptionForPreview(
      { advice: Array.isArray(advice) ? advice : [advice] },
      targetLanguage
    );
    return result?.advice || advice;
  } catch (err) {
    console.error("Error while translating Advice!");
    return advice;
  }
};

/**
 * Legacy translate handler - kept for backwards compatibility
 * Uses new API internally
 * 
 * NOTE: The 'source' parameter is accepted for API compatibility but ignored.
 * The new translation API auto-detects source language from prescription_data.
 * 
 * @param {Object} value - The data to translate
 * @param {string} source - Source language (ignored, kept for backwards compatibility)
 * @param {string} target - Target language code
 * @returns {Object} Transformed response matching old API format
 */
export const translateHandler = async (value, source, target) => {
  try {
    const result = await translatePrescriptionForPreview(
      {
        prescription: value?.prescription || [],
        instruction: value?.instruction ? value.instruction.split("*") : [],
        advice: value?.advice ? value.advice.split("*") : [],
      },
      target
    );

    // Transform result to match old API response format
    return {
      data: {
        result: {
          prescription: result?.prescription?.map((med) => ({
            frequency_obj: med?.frequency_obj,
            Intake_obj: med?.Intake_obj,
            route_obj: {
              title: [med?.route_obj?.title, med?.route_obj?.description].filter(Boolean).join("*"),
            },
          })),
          instruction: result?.instruction?.join("*"),
          advice: result?.advice?.join("*"),
        },
      },
    };
  } catch (error) {
    console.error("Error in translateHandler:", error);
    return { data: { result: value } };
  }
};

/**
 * Get all translated data at once using new API
 * This is the recommended way to translate prescription preview data
 */
export const getAllTranslated = async (
  prescription,
  instruction,
  advice,
  targetLanguage,
  additionalData = {},
  prescriptionId = null
) => {
  const apiLanguage = LANGUAGE_MAP[targetLanguage] || targetLanguage;
  if (!apiLanguage || apiLanguage === "english" || targetLanguage === "en") {
    return {
      prescription,
      advice,
      instruction,
      symptoms: additionalData?.symptoms,
      diagnosis: additionalData?.diagnosis,
      findings: additionalData?.findings,
      observations: additionalData?.observations,
      summary: additionalData?.summary,
    };
  }

  try {
    const result = await translatePrescriptionForPreview(
      {
        prescription,
        instruction,
        advice,
        symptoms: additionalData?.symptoms,
        diagnosis: additionalData?.diagnosis,
        findings: additionalData?.findings,
        observations: additionalData?.observations,
        summary: additionalData?.summary,
      },
      targetLanguage,
      prescriptionId
    );

    return {
      prescription: result?.prescription || prescription,
      advice: result?.advice || advice,
      instruction: result?.instruction || instruction,
      symptoms: result?.symptoms || additionalData?.symptoms,
      diagnosis: result?.diagnosis || additionalData?.diagnosis,
      findings: result?.findings || additionalData?.findings,
      observations: result?.observations || additionalData?.observations,
      summary: result?.summary || additionalData?.summary,
    };
  } catch (err) {
    console.error("Error while translating prescription data:", err);
    return {
      prescription,
      advice,
      instruction,
      symptoms: additionalData?.symptoms,
      diagnosis: additionalData?.diagnosis,
      findings: additionalData?.findings,
      observations: additionalData?.observations,
      summary: additionalData?.summary,
    };
  }
};
