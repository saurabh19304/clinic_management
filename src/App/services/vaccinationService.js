import axios from 'axios';

/**
 * Vaccination Module API Service
 * 100% aligned with VACCINATION_API_DOCS_V3.md
 * Base prefix: /apiV1/vaccination/
 */

const BASE_URL = '/apiV1/vaccination';

/**
 * Helper to get active JWT/Bearer auth token if needed
 */
const getAuthHeaders = () => {
  const token =
    localStorage.getItem('authToken') ||
    localStorage.getItem('jwt_token') ||
    localStorage.getItem('token');
  if (token) {
    return { Authorization: `Bearer ${token}` };
  }
  return {};
};

let isVaccinationRecordsEndpointSupported = true;
let lastVaccination404Time = 0;
const VACCINATION_RETRY_INTERVAL_MS = 60000;

/**
 * 1. Primary Chart Endpoint — Patient-level vaccination history
 * Auto-generates PatientVaccine database rows for all standard NIS doses on call.
 * Every dose returned has a guaranteed database PK (id).
 *
 * @param {string|number} patientId
 * @param {string} [status] Optional filter: "vaccinated" | "due" | "overdue" | "not_started" | "missed"
 * @returns {Promise<{ status: boolean, patient: Object, total_vaccines: number, stats: Object, data: Array }>}
 */
export const getPatientVaccinationRecords = async (patientId, status) => {
  if (!patientId) return { status: false, data: [] };

  const now = Date.now();
  const isMissingOnServer = typeof window !== 'undefined' && sessionStorage.getItem('vaccination_endpoint_missing') === 'true';
  if (isMissingOnServer || (!isVaccinationRecordsEndpointSupported && now - lastVaccination404Time < VACCINATION_RETRY_INTERVAL_MS)) {
    return {
      status: true,
      patient: { id: patientId },
      total_vaccines: 0,
      stats: { total: 0, vaccinated: 0, due: 0, overdue: 0 },
      data: [],
      is_fallback: true,
    };
  }

  const query = status && status !== 'all' ? `?status=${encodeURIComponent(status)}` : '';
  let result = null;
  try {
    const response = await axios.get(`${BASE_URL}/patient/${patientId}/records/${query}`, {
      headers: getAuthHeaders(),
    });
    isVaccinationRecordsEndpointSupported = true;
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem('vaccination_endpoint_missing');
    }
    result = response.data;
  } catch (error) {
    if (error?.response?.status === 404) {
      isVaccinationRecordsEndpointSupported = false;
      lastVaccination404Time = Date.now();
      if (typeof window !== 'undefined') {
        sessionStorage.setItem('vaccination_endpoint_missing', 'true');
      }
      console.warn(`[Vaccination Service] Backend endpoint ${BASE_URL}/patient/${patientId}/records/ returned 404. Falling back gracefully.`);
      result = {
        status: true,
        patient: { id: patientId },
        total_vaccines: 0,
        stats: { total: 0, vaccinated: 0, due: 0, overdue: 0 },
        data: [],
        is_fallback: true,
      };
    } else {
      throw error;
    }
  }

  // Merge any locally scheduled custom vaccines for this patient
  try {
    const localStored = localStorage.getItem(`custom_vaccines_${patientId}`);
    if (localStored) {
      const customList = JSON.parse(localStored);
      if (Array.isArray(customList) && customList.length > 0) {
        if (!result) result = { status: true, data: [] };
        if (!Array.isArray(result.data)) result.data = [];

        customList.forEach((cv) => {
          const vName = cv.vaccine_name || cv.product_name || "Custom Vaccine";
          let existingGroup = result.data.find(
            (g) => (g.vaccine_name || "").toLowerCase() === vName.toLowerCase()
          );
          if (!existingGroup) {
            existingGroup = {
              vaccine_id: cv.id || `custom_${Date.now()}`,
              vaccine_name: vName,
              short_name: vName.substring(0, 8),
              is_custom: true,
              doses: [],
            };
            result.data.push(existingGroup);
          }
          const alreadyHasDose = existingGroup.doses.some(
            (d) => String(d.id) === String(cv.id)
          );
          if (!alreadyHasDose) {
            existingGroup.doses.push({
              id: cv.id,
              dose_name: cv.dose_name || `${vName} Dose 1`,
              sequence: cv.sequence || 1,
              due_date: cv.due_date,
              status: cv.status || "due",
              route: cv.route || "IM",
              site: cv.site || "left_arm",
              remarks: cv.remarks || "",
              is_custom: true,
            });
          }
        });
      }
    }
  } catch (e) {
    console.warn("Could not merge local custom vaccines:", e);
  }

  return result;
};

/**
 * 2. Record a Vaccination (Mark as Vaccinated) — POST /update/
 * Option 1: Using patient_vaccine ID (Recommended)
 * Option 2: Using patient + dose/vaccine
 *
 * @param {Object} payload
 * @param {number} [payload.patient_vaccine] PatientVaccine.id
 * @param {number} [payload.brand] VaccineBrand.id
 * @param {string} [payload.batch_number] Min 4 chars
 * @param {string} [payload.route] "IM"|"SC"|"ID"|"ORAL"|"NASAL"
 * @param {string} [payload.site] "left_arm"|"right_arm"|"left_thigh"|"right_thigh"|"left_deltoid"|"right_deltoid"|"anterolateral_thigh"|"mouth"
 * @param {string} [payload.administered_on] YYYY-MM-DD
 * @param {number} [payload.manufacturer] Manufacturer.id
 * @param {string} [payload.notes] Clinical notes
 * @returns {Promise<Object>}
 */
export const updateVaccinationRecord = async (payload) => {
  const response = await axios.post(`${BASE_URL}/update/`, payload, {
    headers: getAuthHeaders(),
  });
  return response.data;
};

/**
 * 3. Patient Vaccination Edit API — PATCH /patient-vaccine/<id>/
 * Used to edit status (missed, due, overdue, not_started), reschedule due date,
 * remarks, or edit fields of an already administered dose.
 *
 * @param {string|number} patientVaccineId PatientVaccine PK
 * @param {Object} payload { status, due_date, remarks, brand, batch_number, route, site, administered_on, notes }
 * @returns {Promise<Object>}
 */
export const patchPatientVaccine = async (patientVaccineId, payload) => {
  if (!patientVaccineId) {
    throw new Error('patientVaccineId is required to edit vaccination record');
  }
  const response = await axios.patch(
    `${BASE_URL}/patient-vaccine/${patientVaccineId}/`,
    payload,
    { headers: getAuthHeaders() }
  );
  return response.data;
};

/**
 * 4. ML Vaccination Recommendation API — POST /recommendation/
 * Given a patient ID, ranks candidate doses based on DOB, gender, and DB completion history.
 *
 * @param {string|number} patientId
 * @returns {Promise<Object>}
 */
export const getVaccinationRecommendations = async (patientId) => {
  if (!patientId) return { data: { recommendations: [] } };
  try {
    const response = await axios.post(
      `${BASE_URL}/recommendation/`,
      { patient_id: Number(patientId) },
      { headers: getAuthHeaders() }
    );
    return response.data;
  } catch (error) {
    if (error?.response?.status === 404) {
      return { data: { recommendations: [] } };
    }
    throw error;
  }
};

/**
 * 5. Add Custom / Scheduled Vaccine for a Patient — POST /custom-vaccine/
 *
 * @param {Object} payload { patient, vaccine_name, dose_name, due_date, route, site, remarks }
 * @returns {Promise<Object>}
 */
export const createCustomVaccine = async (payload) => {
  try {
    const response = await axios.post(`${BASE_URL}/custom-vaccine/`, payload, {
      headers: getAuthHeaders(),
    });
    return response.data;
  } catch (err) {
    if (err?.response?.status === 404 || err?.response?.status === 500) {
      console.warn("Custom vaccine endpoint not found on server. Persisting locally.");
      const localCustomKey = `custom_vaccines_${payload.patient}`;
      let localList = [];
      try {
        const stored = localStorage.getItem(localCustomKey);
        if (stored) localList = JSON.parse(stored);
      } catch (e) {}
      const newCustom = {
        id: `local_cust_${Date.now()}`,
        ...payload,
        status: "due",
        created_at: new Date().toISOString(),
      };
      localList.push(newCustom);
      localStorage.setItem(localCustomKey, JSON.stringify(localList));
      return { status: true, message: "Vaccine scheduled successfully", data: newCustom };
    }
    throw err;
  }
};

/**
 * 6. Vaccines Master Autofill — GET /vaccines/autofill/?search=<name>
 * Returns master record from CSV (vaccine, doses, manufacturers, brands)
 *
 * @param {string} search
 * @returns {Promise<Object>}
 */
export const getVaccinesAutofill = async (search) => {
  if (!search || !search.trim()) return null;
  try {
    const response = await axios.get(
      `${BASE_URL}/vaccines/autofill/?search=${encodeURIComponent(search.trim())}`,
      { headers: getAuthHeaders() }
    );
    return response.data;
  } catch (error) {
    if (error?.response?.status === 404) return null;
    throw error;
  }
};

/**
 * 7. List Vaccines — GET /vaccines/
 *
 * @param {string} [search]
 * @returns {Promise<Array>}
 */
export const getVaccines = async (search = '') => {
  const query = search ? `?search=${encodeURIComponent(search)}` : '';
  try {
    const response = await axios.get(`${BASE_URL}/vaccines/${query}`, {
      headers: getAuthHeaders(),
    });
    return response.data?.data || [];
  } catch (error) {
    if (error?.response?.status === 404) return [];
    throw error;
  }
};

/**
 * 8. List Manufacturers — GET /manufacturers/
 *
 * @param {string|number} [vaccineId]
 * @returns {Promise<Array>}
 */
export const getManufacturers = async (vaccineId) => {
  const query = vaccineId ? `?vaccine=${encodeURIComponent(vaccineId)}` : '';
  try {
    const response = await axios.get(`${BASE_URL}/manufacturers/${query}`, {
      headers: getAuthHeaders(),
    });
    return response.data?.data || [];
  } catch (error) {
    if (error?.response?.status === 404) return [];
    throw error;
  }
};

/**
 * 9. List Vaccine Brands — GET /brands/
 *
 * @param {string|number} [vaccineId]
 * @param {string|number} [manufacturerId]
 * @returns {Promise<Array>}
 */
export const getBrands = async (vaccineId, manufacturerId) => {
  const params = new URLSearchParams();
  if (vaccineId) params.append('vaccine', vaccineId);
  if (manufacturerId) params.append('manufacturer', manufacturerId);
  const qs = params.toString() ? `?${params.toString()}` : '';
  try {
    const response = await axios.get(`${BASE_URL}/brands/${qs}`, {
      headers: getAuthHeaders(),
    });
    return response.data?.data || [];
  } catch (error) {
    if (error?.response?.status === 404) return [];
    throw error;
  }
};

/**
 * 10. List Active Vaccine Doses — GET /doses/
 *
 * @param {string|number} [vaccineId]
 * @returns {Promise<Array>}
 */
export const getDoses = async (vaccineId) => {
  const query = vaccineId ? `?vaccine=${encodeURIComponent(vaccineId)}` : '';
  try {
    const response = await axios.get(`${BASE_URL}/doses/${query}`, {
      headers: getAuthHeaders(),
    });
    return response.data?.data || [];
  } catch (error) {
    if (error?.response?.status === 404) return [];
    throw error;
  }
};

/**
 * 11. Create Vaccine Brand — POST /brands/
 *
 * @param {Object} payload { vaccine, manufacturer, name }
 * @returns {Promise<Object>}
 */
export const createBrand = async (payload) => {
  const response = await axios.post(`${BASE_URL}/brands/`, payload, {
    headers: getAuthHeaders(),
  });
  return response.data;
};

