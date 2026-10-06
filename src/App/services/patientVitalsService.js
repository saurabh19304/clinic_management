import axios from 'axios';

/**
 * Patient Vitals Service
 * Handles patient vitals data from backend
 */

const PATIENT_VITALS_BASE_URL = '/apiV1/patient';

/**
 * Get patient vitals
 * @param {string} patientId - Patient ID
 * @returns {Promise<Object>} Patient vitals data
 */
export const getPatientVitals = async (patientId) => {
  try {
    // Confirmed working endpoint: GET /apiV1/patient/{id}/vitals/
    // Response is already flat: { success, patient_id, patient_name, age, gender, vitals: { weight, weight_unit, ... } }
    const response = await axios.get(`${PATIENT_VITALS_BASE_URL}/${patientId}/vitals/`);
    
    const patientData = response.data;
    
    // The real backend already returns flat vitals (no nested objects needed)
    // But handle edge case if some fields are objects (e.g. mock or legacy data)
    if (patientData && patientData.vitals) {
      const vitals = patientData.vitals;
      const safeVitals = {};
      Object.entries(vitals).forEach(([key, value]) => {
        if (value === null || value === undefined) {
          safeVitals[key] = null;
        } else if (typeof value === 'object' && !Array.isArray(value)) {
          // Legacy nested format fallback
          if (value.value_numeric !== undefined) {
            safeVitals[key] = value.value_numeric;
            safeVitals[`${key}_unit`] = value.unit;
          } else if (value.value_text !== undefined) {
            safeVitals[key] = value.value_text;
          } else if (value.value_date !== undefined) {
            safeVitals[key] = value.value_date;
          } else if (key === 'bp') {
            safeVitals.high_bp = value.systolic;
            safeVitals.low_bp = value.diastolic;
            safeVitals.bp_unit = value.unit;
            safeVitals.bp_position = value.position;
          } else {
            safeVitals[key] = value;
          }
        } else {
          // Already flat — pass through as-is
          safeVitals[key] = value;
        }
      });
      patientData.vitals = safeVitals;
    }
    
    return patientData;
  } catch (error) {
    const errorData = error?.response?.data || error?.message;
    const status = error?.response?.status;
    
    // Provide more detailed error information
    if (status === 403) {
      console.warn('Vitals API authentication error - backend may need deployment:', errorData);
    } else if (status === 404) {
      console.warn('Patient vitals not found:', errorData);
    } else if (status >= 500) {
      console.warn('Vitals API server error:', errorData);
    } else {
      console.warn('Failed to fetch patient vitals:', errorData);
    }
    
    // Return error information for better handling
    const errMsg = typeof errorData === 'string'
      ? errorData
      : errorData?.detail
        ? (typeof errorData.detail === 'string' ? errorData.detail : JSON.stringify(errorData.detail))
        : errorData?.message || 'Unknown error';
    return { error: true, status, message: errMsg };
  }
};

/**
 * Sanitize vitals payload to strictly conform to backend ranges and rules
 */
export const sanitizeVitalsForBackend = (data = {}) => {
  if (!data || typeof data !== 'object') return {};
  const clean = { ...data };

  // Remove undefined, null, empty strings
  Object.keys(clean).forEach((k) => {
    if (clean[k] === null || clean[k] === undefined || clean[k] === '') {
      delete clean[k];
    }
  });

  // Numeric validation ranges based on backend schema
  const VITAL_BOUNDS = {
    weight: { min: 0.5, max: 700 },
    height: { min: 10, max: 300 },
    pulse: { min: 10, max: 250 },
    respiratory_rate: { min: 5, max: 100 },
    spo2: { min: 50, max: 100 },
    low_bp: { min: 20, max: 200 },
    high_bp: { min: 40, max: 300 },
    head_circumference: { min: 10, max: 100 },
    waist: { min: 10, max: 300 },
    hip: { min: 10, max: 300 },
    glucose_level: { min: 20, max: 1000 },
    bsa: { min: 0.1, max: 700 },
  };

  Object.entries(VITAL_BOUNDS).forEach(([field, { min, max }]) => {
    if (clean[field] !== undefined) {
      const val = parseFloat(clean[field]);
      if (isNaN(val) || val < min || val > max) {
        delete clean[field];
      }
    }
  });

  // Temperature validation: backend strictly requires 90 to 110 °F
  if (clean.temperature !== undefined) {
    let tVal = parseFloat(clean.temperature);
    const unitStr = String(clean.temperature_unit || '').toLowerCase();
    if (unitStr.includes('c') && !isNaN(tVal) && tVal < 60) {
      tVal = (tVal * 9) / 5 + 32;
    }
    if (isNaN(tVal) || tVal < 90 || tVal > 110) {
      delete clean.temperature;
      delete clean.temperature_unit;
      delete clean.temperature_method;
    } else {
      clean.temperature = String(tVal);
      clean.temperature_unit = 'F';
    }
  }

  // Systolic BP (high_bp) must be greater than Diastolic BP (low_bp)
  if (clean.high_bp !== undefined && clean.low_bp !== undefined) {
    let high = parseFloat(clean.high_bp);
    let low = parseFloat(clean.low_bp);
    if (!isNaN(high) && !isNaN(low)) {
      if (high < low) {
        // Auto-correct inverted BP so high_bp is always Systolic (the higher pressure)
        clean.high_bp = low;
        clean.low_bp = high;
      } else if (high === low) {
        delete clean.high_bp;
        delete clean.low_bp;
      }
    }
  }

  // Strip orphan unit fields when value is missing
  if (!clean.weight) {
    delete clean.weight_unit;
  } else if (!clean.weight_unit) {
    clean.weight_unit = 'kg';
  }

  if (!clean.height) {
    delete clean.height_unit;
  } else if (!clean.height_unit) {
    clean.height_unit = 'cm';
  }

  if (!clean.temperature) {
    delete clean.temperature_unit;
    delete clean.temperature_method;
  }

  if (!clean.head_circumference) delete clean.head_circumference_unit;
  if (!clean.waist) delete clean.waist_unit;
  if (!clean.hip) delete clean.hip_unit;
  if (!clean.high_bp && !clean.low_bp) {
    delete clean.bp_unit;
    delete clean.bp_position;
  }

  return clean;
};

/**
 * Save patient vitals
 * @param {string} patientId - Patient ID
 * @param {Object} vitalsData - Vitals data to save
 * @param {string} doctorName - Doctor name for record
 * @returns {Promise<Object>} Save response
 */
export const savePatientVitals = async (patientId, vitalsData, _doctorName) => {
  try {
    const sanitized = sanitizeVitalsForBackend(vitalsData);
    // Confirmed working endpoint: PUT /apiV1/patient/{id}/vitals/
    const response = await axios.put(`${PATIENT_VITALS_BASE_URL}/${patientId}/vitals/`, sanitized);
    
    return response.data;
  } catch (error) {
    const errorData = error?.response?.data || error?.message;
    const status = error?.response?.status;
    
    // Non-blocking fallback for validation or pending deployment
    const errMsg = typeof errorData === 'string'
      ? errorData
      : errorData?.detail
        ? (typeof errorData.detail === 'string' ? errorData.detail : JSON.stringify(errorData.detail))
        : errorData?.message || (errorData && typeof errorData === 'object' ? JSON.stringify(errorData) : 'Unknown error');
    return { error: true, status, message: errMsg, data: errorData };
  }
};

/**
 * Update patient vitals
 * @param {string} patientId - Patient ID
 * @param {string} vitalsId - Vitals record ID
 * @param {Object} vitalsData - Updated vitals data
 * @returns {Promise<Object>} Update response
 */
export const updatePatientVitals = async (patientId, vitalsId, vitalsData) => {
  try {
    const response = await axios.put(`${PATIENT_VITALS_BASE_URL}/${patientId}/${vitalsId}/`, vitalsData);
    
    return {
      success: true,
      data: response.data
    };
  } catch (error) {
    console.warn('Failed to update patient vitals:', error?.response?.data || error?.message);
    return {
      success: false,
      error: error?.response?.data?.message || 'Failed to update patient vitals'
    };
  }
};

/**
 * Get patient vitals history (trends)
 * @param {string} patientId - Patient ID
 * @param {Object} options - Additional options (days, fields)
 * @returns {Promise<Object>} Vitals history with trends
 */
export const getPatientVitalsHistory = async (patientId, options = {}) => {
  try {
    const params = {
      days: 30,
      fields: 'weight,bp,pulse,temperature,spo2,respiratory_rate',
      ...options
    };
    
    const response = await axios.get(`${PATIENT_VITALS_BASE_URL}/${patientId}/vitals/history`, { params });
    
    return response.data;
  } catch (error) {
    console.warn('Failed to fetch patient vitals history:', error?.response?.data || error?.message);
    return null;
  }
};

/**
 * Delete patient vitals record
 * @param {string} patientId - Patient ID
 * @param {string} vitalsId - Vitals record ID
 * @returns {Promise<Object>} Delete response
 */
export const deletePatientVitals = async (patientId, vitalsId) => {
  try {
    await axios.delete(`${PATIENT_VITALS_BASE_URL}/${patientId}/${vitalsId}/`);
    
    return {
      success: true
    };
  } catch (error) {
    console.warn('Failed to delete patient vitals:', error?.response?.data || error?.message);
    return {
      success: false,
      error: error?.response?.data?.message || 'Failed to delete patient vitals'
    };
  }
};

/**
 * Get vital signs master catalog
 * @returns {Promise<Object>} Master catalog of all vital fields
 */
export const getVitalSignsMasterCatalog = async () => {
  try {
    const response = await axios.get('/apiV1/vital-signs/master-catalog');
    
    return response.data;
  } catch (error) {
    console.warn('Failed to fetch vital signs master catalog:', error?.response?.data || error?.message);
    return null;
  }
};

/**
 * Get doctor's vital settings configuration
 * @param {string} doctorId - Doctor ID
 * @returns {Promise<Object>} Doctor's vital settings
 */
export const getDoctorVitalSettings = async (doctorId) => {
  try {
    const response = await axios.get(`/apiV1/vital-settings/${doctorId}/`);
    
    return response.data;
  } catch (error) {
    console.warn('Failed to fetch doctor vital settings:', error?.response?.data || error?.message);
    return null;
  }
};

/**
 * Save doctor's vital settings configuration
 * @param {string} doctorId - Doctor ID
 * @param {Object} settings - Settings to save
 * @returns {Promise<Object>} Save response
 */
export const saveDoctorVitalSettings = async (doctorId, settings) => {
  try {
    const response = await axios.put(`/apiV1/vital-settings/${doctorId}/`, settings);
    
    return response.data;
  } catch (error) {
    console.warn('Failed to save doctor vital settings:', error?.response?.data || error?.message);
    return null;
  }
};

// Default export for backward compatibility
const patientVitalsService = {
  getPatientVitals,
  savePatientVitals,
  updatePatientVitals,
  getPatientVitalsHistory,
  deletePatientVitals,
  getVitalSignsMasterCatalog,
  getDoctorVitalSettings,
  saveDoctorVitalSettings,
  sanitizeVitalsForBackend,
};

export default patientVitalsService;
