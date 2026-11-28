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

// In-memory translation cache to avoid hitting the 10 calls/min rate limit
const translationCache = new Map();

/**
 * Translate prescription data for preview (preview-only, nothing is saved to the database).
 * Uses: POST /apiV1/prescription/translate/
 *
 * @param {Object} prescriptionData  - All sections (prescription, symptoms, diagnosis, …)
 * @param {string} targetLanguage    - BCP-47 code, e.g. "hi", "mr"
 * @param {string|null} prescriptionId - Unused; kept for backwards-compat with call-sites
 * @param {Object} ids               - Optional { doctorId, patientId, appointmentId }
 * @throws {{ isRateLimit: true }} when the server responds with HTTP 429
 */
export const translatePrescriptionForPreview = async (
  prescriptionData,
  targetLanguage,
  prescriptionId = null,
  { doctorId, patientId, appointmentId } = {}
) => {
  // Return original data immediately for English — no API call needed.
  if (!targetLanguage || targetLanguage === 'en') {
    return {
      prescription: prescriptionData?.prescription,
      symptoms: prescriptionData?.symptoms,
      diagnosis: prescriptionData?.diagnosis,
      advice: prescriptionData?.advice,
      instruction: prescriptionData?.instruction,
      findings: prescriptionData?.findings,
      observations: prescriptionData?.observations,
      summary: prescriptionData?.summary,
      medicalHistory: prescriptionData?.medicalHistory,
    };
  }

  /** Helper — returns original data as a plain object (never throws). */
  const original = () => ({
    prescription: prescriptionData?.prescription,
    symptoms: prescriptionData?.symptoms,
    diagnosis: prescriptionData?.diagnosis,
    advice: prescriptionData?.advice,
    instruction: prescriptionData?.instruction,
    findings: prescriptionData?.findings,
    observations: prescriptionData?.observations,
    summary: prescriptionData?.summary,
    medicalHistory: prescriptionData?.medicalHistory,
  });

  const extractTextList = (items) => {
    if (!items) return [];
    if (typeof items === 'string') {
      const trimmed = items.trim();
      if (!trimmed) return [];
      if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
        try {
          return extractTextList(JSON.parse(trimmed));
        } catch (e) {
          return [trimmed];
        }
      }
      return [trimmed];
    }
    if (Array.isArray(items)) {
      const res = [];
      items.forEach(item => {
        if (!item) return;
        if (typeof item === 'string') {
          const trimmed = item.trim();
          if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
            try {
              res.push(...extractTextList(JSON.parse(trimmed)));
              return;
            } catch (e) {
              res.push(trimmed);
              return;
            }
          }
          res.push(trimmed);
          return;
        }
        if (typeof item === 'object') {
          const nestedKeys = [
            'past_medical_history', 'medical_problem', 'medical_problems',
            'diseases', 'family_history', 'risk_factor', 'risk_factors',
            'lifestyle', 'allergy', 'allergies', 'history', 'items', 'data'
          ];
          let foundNested = false;
          for (const key of nestedKeys) {
            if (item[key]) {
              const nested = extractTextList(item[key]);
              if (nested.length) {
                res.push(...nested);
                foundNested = true;
              }
            }
          }
          if (!foundNested) {
            const val = item.label || item.name || item.symptomes || item.title || item.medicalHistory || item.value || item.text || item.finding || item.observation || item.parameter || '';
            if (val && typeof val === 'string') {
              res.push(val.trim());
            }
          }
        }
      });
      return res.filter(Boolean);
    }
    return [];
  };

  const flatFindings = extractTextList(prescriptionData?.findings);
  const flatMedicalHistory = extractTextList(prescriptionData?.medicalHistory);
  const flatSymptoms = extractTextList(prescriptionData?.symptoms);
  const flatDiagnosis = extractTextList(prescriptionData?.diagnosis);
  const flatAdvice = extractTextList(prescriptionData?.advice);
  const flatInstruction = extractTextList(prescriptionData?.instruction);
  const flatObservations = extractTextList(prescriptionData?.observations);
  const summaryText = typeof prescriptionData?.summary === 'string'
    ? prescriptionData.summary
    : Array.isArray(prescriptionData?.summary)
      ? prescriptionData.summary.join(', ')
      : '';

  // Format prescription medicines to match API contract:
  // Each medicine needs drug_name, dosage_frequency, and instructions populated
  const formattedPrescription = (prescriptionData?.prescription || []).map((med) => {
    const intake = (
      med?.intake ||
      med?.Intake ||
      med?.Intake_obj?.title ||
      ''
    ).trim();
    const inst = (
      med?.instructions ||
      med?.instruction ||
      med?.instructions_obj?.title ||
      med?.timing ||
      ''
    ).trim();
    const timingOnly = (med?.timing || '').trim();
    const parts = [];
    if (intake) parts.push(intake);
    if (inst && inst.toLowerCase() !== intake.toLowerCase()) parts.push(inst);
    if (timingOnly && !parts.some(p => p.toLowerCase() === timingOnly.toLowerCase())) parts.push(timingOnly);
    const instructionsText = parts.join(' • ');
    const freqText = (
      med?.dosage_frequency ||
      med?.frequency_obj?.title ||
      med?.frequency ||
      ''
    ).trim();
    const drugName = (
      med?.drug_name ||
      med?.product_name ||
      med?.name ||
      ''
    ).trim();
    const durType = (
      med?.durationType ||
      med?.duration_type ||
      ''
    ).trim();
    return {
      ...med,
      drug_name: drugName,
      dosage_frequency: freqText,
      instructions: instructionsText,
      duration_type: durType,
      durationType: durType,
    };
  });

  const followupText = (
    prescriptionData?.followup_note ||
    prescriptionData?.followupNote ||
    ''
  ).trim();

  // Narrow translation payload: ONLY translate instruction, followup note, and medicine data (dosage freq, instruction, duration type)
  // No patient/doctor names, no headers, no symptoms, no diagnosis, no advice, no findings, no summary.
  const payloadRxData = {
    prescription: formattedPrescription,
    medicines: formattedPrescription,
    instruction: flatInstruction,
    instructions: flatInstruction,
    followup_note: followupText,
    followupNote: followupText,
  };

  const cacheKey = `${targetLanguage}_${JSON.stringify(payloadRxData)}`;
  if (translationCache.has(cacheKey)) {
    return translationCache.get(cacheKey);
  }

  try {
    const apiLanguage = LANGUAGE_MAP[targetLanguage] || targetLanguage;
    const body = {
      language: targetLanguage,
      target_language: apiLanguage,
      prescription_data: payloadRxData,
    };

    // Include optional context IDs when available.
    if (doctorId) body.doctor_id = doctorId;
    if (patientId) body.patient_id = patientId;
    if (appointmentId) body.appointment_id = appointmentId;

    let response = null;
    const candidates = [
      prescriptionId ? `/apiV1/prescription/${prescriptionId}/translate/` : null,
      `/apiV1/prescription/translate/`,
    ].filter(Boolean);

    for (const url of candidates) {
      try {
        response = await axios.post(url, body);
        if (response?.data) break;
      } catch (err) {
        if (err?.response?.status === 429) throw err;
        console.warn(`Translation attempt via ${url} notice:`, err?.response?.status || err?.message);
      }
    }

    if (!response?.data) {
      const orig = original();
      translationCache.set(cacheKey, orig);
      return orig;
    }
    const status = response?.data?.translation_status || response?.data?.status;

    // Server explicitly signals no translation needed, or translation failed/timed-out.
    if (status === 'original' || status === 'failed' || status === 'timeout') {
      const orig = original();
      translationCache.set(cacheKey, orig);
      return orig;
    }

    // Prefer translated_data / translated_prescription; fall back to original if absent.
    const translated = response?.data?.translated_data || response?.data?.translated_prescription;
    if (!translated) {
      const orig = original();
      translationCache.set(cacheKey, orig);
      return orig;
    }

    // Merge translated instructions into rich frontend medicine objects so duration, type, etc. are retained
    const rawTranslatedMeds = Array.isArray(translated.prescription)
      ? translated.prescription
      : Array.isArray(translated.medicines)
        ? translated.medicines
        : Array.isArray(translated.medicine)
          ? translated.medicine
          : [];

    const mergedPrescription = (prescriptionData?.prescription || []).map((origMed, idx) => {
      const transMed = rawTranslatedMeds[idx] ||
        rawTranslatedMeds.find(
          (tm) => tm?.drug_name && origMed?.drug_name &&
            tm.drug_name.toLowerCase().trim() === origMed.drug_name.toLowerCase().trim()
        );
      if (!transMed) return origMed;
      const transInstruction = transMed.instructions || transMed.timing || '';
      const transFreq = transMed.dosage_frequency || transMed.frequency || transMed.dosage || '';
      const transDurType = transMed.duration_type || transMed.durationType || '';
      return {
        ...origMed,
        // PRESERVE original medicine name, composition, etc. — DO NOT translate names!
        dosage_frequency: transFreq || origMed.dosage_frequency,
        frequency: transFreq || origMed.frequency,
        dosage: transFreq || origMed.dosage,
        instructions: transInstruction || origMed.instructions,
        intake: transInstruction || origMed.intake,
        Intake: transInstruction || origMed.Intake,
        timing: transInstruction || origMed.timing,
        translated_instructions: transInstruction,
        duration_type: transDurType || origMed.duration_type,
        durationType: transDurType || origMed.durationType,
      };
    });

    // Translate ONLY Instruction, followup note, and in medicine table: dosage freq., instruction, duration type.
    // All names, headers, diagnosis, symptoms, advice, findings, observations, summary, and medical history remain original.
    const result = {
      prescription: mergedPrescription.length ? mergedPrescription : prescriptionData?.prescription,
      instruction: translated.instruction ?? translated.instructions ?? prescriptionData?.instruction,
      followup_note: translated.followup_note ?? prescriptionData?.followup_note,
      followupNote: translated.followup_note ?? prescriptionData?.followupNote,
      symptoms: prescriptionData?.symptoms,
      diagnosis: prescriptionData?.diagnosis,
      advice: prescriptionData?.advice,
      findings: prescriptionData?.findings,
      observations: prescriptionData?.observations,
      summary: prescriptionData?.summary,
      medicalHistory: prescriptionData?.medicalHistory,
      translated_prescription: translated,
      translated_data: translated,
    };

    translationCache.set(cacheKey, result);
    return result;
  } catch (err) {
    // 429 — stop retrying; let the caller decide how to surface this.
    if (err?.response?.status === 429) {
      const rateLimitErr = new Error('Translation rate limit reached. Please try again later.');
      rateLimitErr.isRateLimit = true;
      throw rateLimitErr;
    }
    console.warn('Prescription preview translation fallback:', err?.message || err);
    const orig = original();
    translationCache.set(cacheKey, orig);
    return orig;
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

/**
 * 4. Narrow-scope translation: only medicine instructions/duration_type/internal_notes + followup_note/instruction
 * Uses: POST /apiV1/prescription/scoped-translate/
 *
 * @param {Object} params
 * @param {string} params.language - Target language ISO code, e.g. "hi", "kn"
 * @param {Array} [params.medicines] - Array of medicine objects with instructions/duration_type/internal_notes
 * @param {string} [params.followup_note] - Optional top-level followup note
 * @param {string} [params.instruction] - Optional top-level instruction string
 */
export const scopedTranslate = async ({ language, medicines, followup_note, instruction }) => {
  if (!language || language === 'en') {
    return {
      language: 'en',
      translation_status: 'original',
      status: 'original',
      medicines: medicines || [],
      followup_note: followup_note || '',
      instruction: instruction || '',
    };
  }

  try {
    const body = { language };
    if (medicines !== undefined) body.medicines = medicines;
    if (followup_note !== undefined) body.followup_note = followup_note;
    if (instruction !== undefined) body.instruction = instruction;

    const response = await axios.post('/apiV1/prescription/scoped-translate/', body);
    return response.data;
  } catch (err) {
    if (err?.response?.status === 429) {
      const rateLimitErr = new Error('Translation rate limit reached.');
      rateLimitErr.isRateLimit = true;
      throw rateLimitErr;
    }
    console.error('Scoped translation failed:', err);
    return {
      language,
      translation_status: 'failed',
      status: 'failed',
      medicines: medicines || [],
      followup_note: followup_note || '',
      instruction: instruction || '',
    };
  }
};
