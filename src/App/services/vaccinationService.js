import axios from 'axios';

/**
 * Vaccination API & ML Recommendation Service
 * Aligned with backend routes in vaccination/urls.py & ML recommendation engine.
 */

const BASE_URL = '/apiV1/vaccination';

/**
 * ML-based Vaccination Recommendation
 * Ranks candidate doses based on patient DOB, gender, DB history, and WHO schedule.
 * @param {number|string} patientId
 * @returns {Promise<Object>} Recommendation response data
 */
export const getVaccinationRecommendations = async (patientId) => {
  if (!patientId) {
    throw new Error('patientId is required for vaccination recommendations');
  }
  const response = await axios.post(`${BASE_URL}/recommendation/`, {
    patient_id: Number(patientId),
  });
  return response.data;
};

/**
 * Autofill master vaccine setup & dose schedules from vaccination_master.csv
 * @param {string} search Exact or partial vaccine name (e.g. "BCG")
 * @returns {Promise<Object>} { vaccine, doses, manufacturers, brands }
 */
export const getVaccinesAutofill = async (search) => {
  if (!search || !search.trim()) return null;
  const response = await axios.get(
    `${BASE_URL}/vaccines/autofill/?search=${encodeURIComponent(search.trim())}`
  );
  return response.data;
};

/**
 * List & search master vaccines from master CSV
 * @param {string} [search]
 * @returns {Promise<Array>} List of active vaccines
 */
export const getVaccines = async (search = '') => {
  const query = search ? `?search=${encodeURIComponent(search)}` : '';
  const response = await axios.get(`${BASE_URL}/vaccines/${query}`);
  return response.data?.data || [];
};

/**
 * Get detailed vaccine info by ID from master CSV
 * @param {string|number} id
 * @returns {Promise<Object>}
 */
export const getVaccineById = async (id) => {
  const response = await axios.get(`${BASE_URL}/vaccines/${id}/`);
  return response.data?.data || response.data;
};

/**
 * List active vaccine doses (optionally filtered by vaccine ID)
 * @param {string|number} [vaccineId]
 * @returns {Promise<Array>}
 */
export const getDoses = async (vaccineId) => {
  const query = vaccineId ? `?vaccine=${encodeURIComponent(vaccineId)}` : '';
  const response = await axios.get(`${BASE_URL}/doses/${query}`);
  return response.data?.data || [];
};

/**
 * List active manufacturers from master CSV
 * @returns {Promise<Array>}
 */
export const getManufacturers = async () => {
  const response = await axios.get(`${BASE_URL}/manufacturers/`);
  return response.data?.data || [];
};

/**
 * List active brands (optionally filtered by vaccine and/or manufacturer)
 * @param {string|number} [vaccineId]
 * @param {string|number} [manufacturerId]
 * @returns {Promise<Array>}
 */
export const getBrands = async (vaccineId, manufacturerId) => {
  const params = new URLSearchParams();
  if (vaccineId) params.append('vaccine', vaccineId);
  if (manufacturerId) params.append('manufacturer', manufacturerId);
  const qs = params.toString() ? `?${params.toString()}` : '';
  const response = await axios.get(`${BASE_URL}/brands/${qs}`);
  return response.data?.data || [];
};

/**
 * Fetch patient-level vaccination history grouped by vaccine
 * @param {string|number} patientId
 * @param {string} [status] Optional filter ("vaccinated", "due", "overdue", "missed")
 * @returns {Promise<Object>} { patient, data: Array, stats: Object }
 */
export const getPatientVaccinationRecords = async (patientId, status) => {
  if (!patientId) return { data: [] };
  const query = status ? `?status=${encodeURIComponent(status)}` : '';
  const response = await axios.get(
    `${BASE_URL}/patient/${patientId}/records/${query}`
  );
  return response.data;
};

/**
 * Fetch or auto-generate vaccination schedule/chart for an appointment
 * @param {string|number} appointmentId
 * @returns {Promise<Object>}
 */
export const getAppointmentVaccinationChart = async (appointmentId) => {
  const response = await axios.get(`${BASE_URL}/chart/${appointmentId}/`);
  return response.data;
};

/**
 * Record a vaccination administration / mark as vaccinated
 * (Upsert: accepts patient_vaccine OR patient + dose)
 * @param {Object} payload
 * @returns {Promise<Object>}
 */
export const updateVaccinationRecord = async (payload) => {
  const response = await axios.post(`${BASE_URL}/update/`, payload);
  return response.data;
};

/**
 * Edit an existing patient vaccination record
 * @param {string|number} patientVaccineId
 * @param {Object} payload
 * @returns {Promise<Object>}
 */
export const patchPatientVaccine = async (patientVaccineId, payload) => {
  const response = await axios.patch(
    `${BASE_URL}/patient-vaccine/${patientVaccineId}/`,
    payload
  );
  return response.data;
};

/**
 * Unified Vaccine Setup API (Create/link Vaccine, Dose, Manufacturer, Brand)
 * @param {Object} payload
 * @returns {Promise<Object>}
 */
export const setupVaccine = async (payload) => {
  const response = await axios.post(`${BASE_URL}/setup/`, payload);
  return response.data;
};
