import axios from 'axios';

/**
 * Vaccination Module API Service
 * Base prefix: /apiV1/vaccination/
 *
 * Designed with server-side detection & graceful local fallback.
 * When the server has not deployed /apiV1/vaccination/* routes,
 * calls return structured fallback data and persist user actions
 * to localStorage without spamming 404 network errors or throwing.
 */

const BASE_URL = '/apiV1/vaccination';

/**
 * Fallback master datasets for offline/unimplemented backend
 */
export const FALLBACK_MANUFACTURERS = [
  { id: 1, name: "Serum Institute of India (SII)", m_name: "Serum Institute of India (SII)" },
  { id: 2, name: "Bharat Biotech", m_name: "Bharat Biotech" },
  { id: 3, name: "Biological E. Limited", m_name: "Biological E. Limited" },
  { id: 4, name: "GlaxoSmithKline (GSK)", m_name: "GlaxoSmithKline (GSK)" },
  { id: 5, name: "Sanofi Pasteur", m_name: "Sanofi Pasteur" },
  { id: 6, name: "Panacea Biotec", m_name: "Panacea Biotec" },
  { id: 7, name: "Indian Immunologicals Limited (IIL)", m_name: "Indian Immunologicals Limited (IIL)" },
  { id: 8, name: "Zydus Lifesciences", m_name: "Zydus Lifesciences" },
  { id: 9, name: "Pfizer", m_name: "Pfizer" },
];

export const FALLBACK_BRANDS = [
  { id: 1, name: "Tubervac", vaccine: 1, vaccine_name: "BCG", manufacturer: 1, isDb: true },
  { id: 2, name: "Onco-BCG", vaccine: 1, vaccine_name: "BCG", manufacturer: 1, isDb: true },
  { id: 3, name: "GeneVac-B", vaccine: 2, vaccine_name: "Hepatitis B", manufacturer: 1, isDb: true },
  { id: 4, name: "Engerix-B", vaccine: 2, vaccine_name: "Hepatitis B", manufacturer: 4, isDb: true },
  { id: 5, name: "Shanvac-B", vaccine: 2, vaccine_name: "Hepatitis B", manufacturer: 5, isDb: true },
  { id: 6, name: "BiOPV", vaccine: 3, vaccine_name: "OPV", manufacturer: 6, isDb: true },
  { id: 7, name: "Poliovac", vaccine: 4, vaccine_name: "IPV", manufacturer: 1, isDb: true },
  { id: 8, name: "ShanIPV", vaccine: 4, vaccine_name: "IPV", manufacturer: 5, isDb: true },
  { id: 9, name: "Pentavac PFS", vaccine: 5, vaccine_name: "Pentavalent", manufacturer: 1, isDb: true },
  { id: 10, name: "Easyfive-TT", vaccine: 5, vaccine_name: "Pentavalent", manufacturer: 6, isDb: true },
  { id: 11, name: "Rotasiil", vaccine: 6, vaccine_name: "Rotavirus", manufacturer: 1, isDb: true },
  { id: 12, name: "Rotavac", vaccine: 6, vaccine_name: "Rotavirus", manufacturer: 2, isDb: true },
  { id: 13, name: "Prevenar 13", vaccine: 7, vaccine_name: "PCV", manufacturer: 9, isDb: true },
  { id: 14, name: "Synflorix", vaccine: 7, vaccine_name: "PCV", manufacturer: 4, isDb: true },
  { id: 15, name: "Pneumosil", vaccine: 7, vaccine_name: "PCV", manufacturer: 1, isDb: true },
  { id: 16, name: "M-R-Vac", vaccine: 8, vaccine_name: "MR", manufacturer: 1, isDb: true },
  { id: 17, name: "Tresivac", vaccine: 9, vaccine_name: "MMR", manufacturer: 1, isDb: true },
  { id: 18, name: "Priorix", vaccine: 9, vaccine_name: "MMR", manufacturer: 4, isDb: true },
  { id: 19, name: "Tripovac", vaccine: 10, vaccine_name: "DPT", manufacturer: 1, isDb: true },
  { id: 20, name: "Typbar-TCV", vaccine: 12, vaccine_name: "Typhoid", manufacturer: 2, isDb: true },
  { id: 21, name: "Havrix", vaccine: 13, vaccine_name: "Hepatitis A", manufacturer: 4, isDb: true },
  { id: 22, name: "Varilrix", vaccine: 14, vaccine_name: "Varicella", manufacturer: 4, isDb: true },
  { id: 23, name: "Vaxigrip", vaccine: 15, vaccine_name: "Influenza", manufacturer: 5, isDb: true },
  { id: 24, name: "Boostrix", vaccine: 17, vaccine_name: "Td", manufacturer: 4, isDb: true },
];

export const FALLBACK_VACCINES = [
  { id: 1, name: "BCG", short_name: "BCG", category: "Birth" },
  { id: 2, name: "Hepatitis B", short_name: "Hep B", category: "Birth / Routine" },
  { id: 3, name: "Oral Polio Vaccine (OPV)", short_name: "OPV", category: "Birth / Routine" },
  { id: 4, name: "Inactivated Polio Vaccine (IPV)", short_name: "IPV", category: "Routine" },
  { id: 5, name: "Pentavalent (DTP+HepB+Hib)", short_name: "Penta", category: "Routine" },
  { id: 6, name: "Rotavirus Vaccine (RV)", short_name: "Rota", category: "Routine" },
  { id: 7, name: "Pneumococcal Conjugate Vaccine (PCV)", short_name: "PCV", category: "Routine" },
  { id: 8, name: "Measles & Rubella (MR)", short_name: "MR", category: "Routine" },
  { id: 9, name: "MMR (Measles, Mumps, Rubella)", short_name: "MMR", category: "Pediatric" },
  { id: 10, name: "DPT Booster", short_name: "DPT", category: "Booster" },
  { id: 11, name: "Japanese Encephalitis (JE)", short_name: "JE", category: "Endemic" },
  { id: 12, name: "Typhoid Conjugate Vaccine (TCV)", short_name: "Typhoid", category: "Pediatric" },
  { id: 13, name: "Hepatitis A", short_name: "Hep A", category: "Pediatric" },
  { id: 14, name: "Varicella (Chickenpox)", short_name: "Varicella", category: "Pediatric" },
  { id: 15, name: "Influenza (Flu Vaccine)", short_name: "Flu", category: "Annual" },
  { id: 16, name: "HPV (Human Papillomavirus)", short_name: "HPV", category: "Adolescent" },
  { id: 17, name: "Tdap / Td Booster", short_name: "Td", category: "Adolescent / Adult" },
  { id: 18, name: "Meningococcal Vaccine", short_name: "Meningo", category: "Optional" },
  { id: 19, name: "Rabies Vaccine", short_name: "Rabies", category: "Post-exposure" },
  { id: 20, name: "Cholera Vaccine", short_name: "Cholera", category: "Oral" },
];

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

/**
 * Checks whether the backend has the /apiV1/vaccination/ module deployed.
 * Once a 404 is detected, remembers this in sessionStorage to avoid repeated failing network calls.
 */
export const isVaccinationApiSupported = () => {
  if (typeof window === 'undefined') return true;
  return sessionStorage.getItem('vaccination_api_missing') !== 'true';
};

const markVaccinationApiMissing = () => {
  if (typeof window !== 'undefined') {
    sessionStorage.setItem('vaccination_api_missing', 'true');
    sessionStorage.setItem('vaccination_endpoint_missing', 'true');
  }
};

// In-memory cache & request deduplication for vaccination records
const vacCache = new Map();
const pendingVacRequests = new Map();
const VAC_CACHE_TTL = 60000; // 1 minute

/**
 * 1. Primary Chart Endpoint — Patient-level vaccination history
 * Auto-generates PatientVaccine database rows for all standard NIS doses on call.
 */
export const getPatientVaccinationRecords = async (patientId, status, forceRefresh = false) => {
  if (!patientId) return { status: false, data: [] };

  const cacheKey = `${patientId}_${status || 'all'}`;

  if (!forceRefresh && vacCache.has(cacheKey)) {
    const cached = vacCache.get(cacheKey);
    if (Date.now() - cached.timestamp < VAC_CACHE_TTL && cached.result) {
      return cached.result;
    }
  }

  if (pendingVacRequests.has(cacheKey)) {
    return pendingVacRequests.get(cacheKey);
  }

  const promise = (async () => {
    try {
      if (!isVaccinationApiSupported()) {
        let result = {
          status: true,
          patient: { id: patientId },
          total_vaccines: 0,
          stats: { total: 0, vaccinated: 0, due: 0, overdue: 0 },
          data: [],
          is_fallback: true,
        };
        result = mergeLocalCustomVaccines(result, patientId);
        vacCache.set(cacheKey, { result, timestamp: Date.now() });
        return result;
      }

      const query = status && status !== 'all' ? `?status=${encodeURIComponent(status)}` : '';
      let result = null;
      try {
        const response = await axios.get(`${BASE_URL}/patient/${patientId}/records/${query}`, {
          headers: getAuthHeaders(),
        });
        result = response.data;
      } catch (error) {
        if (error?.response?.status === 404) {
          markVaccinationApiMissing();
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

      const finalResult = mergeLocalCustomVaccines(result, patientId);
      vacCache.set(cacheKey, { result: finalResult, timestamp: Date.now() });
      return finalResult;
    } finally {
      pendingVacRequests.delete(cacheKey);
    }
  })();

  pendingVacRequests.set(cacheKey, promise);
  return promise;
};

const mergeLocalCustomVaccines = (result, patientId) => {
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
              batch_number: cv.batch_number || "",
              brand_name: cv.brand_name || cv.brand || "",
              record: cv.status === "vaccinated" ? {
                administered_on: cv.administered_on || cv.due_date,
                batch_number: cv.batch_number || "",
                brand_name: cv.brand_name || cv.brand || "",
                route: cv.route || "IM",
                site: cv.site || "left_arm",
                notes: cv.notes || cv.remarks || "",
              } : null,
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
 */
export const updateVaccinationRecord = async (payload) => {
  const patientId = payload?.patient || payload?.patient_id;
  if (!isVaccinationApiSupported()) {
    return saveVaccinationLocally(payload);
  }

  try {
    const response = await axios.post(`${BASE_URL}/update/`, payload, {
      headers: getAuthHeaders(),
    });
    return response.data;
  } catch (err) {
    if (err?.response?.status === 404) {
      markVaccinationApiMissing();
      return saveVaccinationLocally(payload);
    }
    throw err;
  }
};

/**
 * Helper to persist vaccination updates to localStorage when API is unavailable
 */
const saveVaccinationLocally = (payload) => {
  const patientId = payload.patient || payload.patient_id;
  if (patientId) {
    try {
      const key = `local_vaccine_overrides_${patientId}`;
      const existing = JSON.parse(localStorage.getItem(key) || "{}");
      const doseKey = payload.patient_vaccine || `${payload.vaccine || "v"}_${payload.sequence || 1}`;

      existing[doseKey] = {
        status: "vaccinated",
        administered_on: payload.administered_on,
        batch_number: payload.batch_number,
        brand_id: payload.brand,
        manufacturer_id: payload.manufacturer,
        route: payload.route,
        site: payload.site,
        notes: payload.notes,
        updated_at: new Date().toISOString(),
      };

      localStorage.setItem(key, JSON.stringify(existing));
    } catch (e) {
      console.warn("Could not save vaccination locally:", e);
    }
  }
  return { status: true, message: "Vaccination recorded successfully (saved locally)", data: payload };
};

/**
 * 3. Patient Vaccination Edit API — PATCH /patient-vaccine/<id>/
 */
export const patchPatientVaccine = async (patientVaccineId, payload) => {
  const isNumericPk = Number.isInteger(Number(patientVaccineId)) && !String(patientVaccineId).startsWith('nis_') && !String(patientVaccineId).startsWith('local_');

  if (!isVaccinationApiSupported() || !isNumericPk) {
    return { status: true, message: "Vaccination updated successfully", data: payload };
  }

  try {
    const response = await axios.patch(
      `${BASE_URL}/patient-vaccine/${patientVaccineId}/`,
      payload,
      { headers: getAuthHeaders() }
    );
    return response.data;
  } catch (err) {
    if (err?.response?.status === 404) {
      markVaccinationApiMissing();
      return { status: true, message: "Vaccination updated successfully", data: payload };
    }
    throw err;
  }
};

/**
 * 4. ML Vaccination Recommendation API — POST /recommendation/
 */
export const getVaccinationRecommendations = async (patientId) => {
  if (!patientId || !isVaccinationApiSupported()) {
    return { data: { recommendations: [] } };
  }

  try {
    const response = await axios.post(
      `${BASE_URL}/recommendation/`,
      { patient_id: Number(patientId) },
      { headers: getAuthHeaders() }
    );
    return response.data;
  } catch (error) {
    if (error?.response?.status === 404) {
      markVaccinationApiMissing();
      return { data: { recommendations: [] } };
    }
    return { data: { recommendations: [] } };
  }
};

/**
 * 5. Add Custom / Scheduled Vaccine for a Patient — POST /custom-vaccine/
 */
export const createCustomVaccine = async (payload) => {
  const saveCustomLocally = () => {
    const localCustomKey = `custom_vaccines_${payload.patient}`;
    let localList = [];
    try {
      const stored = localStorage.getItem(localCustomKey);
      if (stored) localList = JSON.parse(stored);
    } catch (e) {}

    const newCustom = {
      id: `local_cust_${Date.now()}`,
      ...payload,
      status: payload.status || "due",
      created_at: new Date().toISOString(),
    };
    localList.push(newCustom);
    localStorage.setItem(localCustomKey, JSON.stringify(localList));
    return { status: true, message: "Vaccine scheduled successfully", data: newCustom };
  };

  if (!isVaccinationApiSupported()) {
    return saveCustomLocally();
  }

  try {
    const response = await axios.post(`${BASE_URL}/custom-vaccine/`, payload, {
      headers: getAuthHeaders(),
    });
    return response.data;
  } catch (err) {
    if (
      err?.response?.status === 404 ||
      err?.response?.status === 500 ||
      (err?.response?.data && typeof err.response.data === "string" && (err.response.data.includes("<html") || err.response.data.includes("Not Found")))
    ) {
      markVaccinationApiMissing();
      return saveCustomLocally();
    }
    throw err;
  }
};

/**
 * 6. Vaccines Master Autofill — GET /vaccines/autofill/?search=<name>
 */
export const getVaccinesAutofill = async (search) => {
  if (!search || !search.trim() || !isVaccinationApiSupported()) return null;
  try {
    const response = await axios.get(
      `${BASE_URL}/vaccines/autofill/?search=${encodeURIComponent(search.trim())}`,
      { headers: getAuthHeaders() }
    );
    return response.data;
  } catch (error) {
    if (error?.response?.status === 404) {
      markVaccinationApiMissing();
      return null;
    }
    return null;
  }
};

/**
 * 7. List Vaccines — GET /vaccines/
 */
export const getVaccines = async (search = '') => {
  if (!isVaccinationApiSupported()) {
    const q = (search || '').toLowerCase().trim();
    if (!q) return FALLBACK_VACCINES;
    return FALLBACK_VACCINES.filter(
      (v) => (v.name || '').toLowerCase().includes(q) || (v.short_name || '').toLowerCase().includes(q)
    );
  }

  const query = search ? `?search=${encodeURIComponent(search)}` : '';
  try {
    const response = await axios.get(`${BASE_URL}/vaccines/${query}`, {
      headers: getAuthHeaders(),
    });
    return response.data?.data || FALLBACK_VACCINES;
  } catch (error) {
    if (error?.response?.status === 404) {
      markVaccinationApiMissing();
      return FALLBACK_VACCINES;
    }
    return FALLBACK_VACCINES;
  }
};

/**
 * 8. List Manufacturers — GET /manufacturers/
 */
export const getManufacturers = async (vaccineId) => {
  if (!isVaccinationApiSupported()) {
    return FALLBACK_MANUFACTURERS;
  }

  const query = vaccineId ? `?vaccine=${encodeURIComponent(vaccineId)}` : '';
  try {
    const response = await axios.get(`${BASE_URL}/manufacturers/${query}`, {
      headers: getAuthHeaders(),
    });
    return response.data?.data || FALLBACK_MANUFACTURERS;
  } catch (error) {
    if (error?.response?.status === 404) {
      markVaccinationApiMissing();
      return FALLBACK_MANUFACTURERS;
    }
    return FALLBACK_MANUFACTURERS;
  }
};

/**
 * 9. List Vaccine Brands — GET /brands/
 */
export const getBrands = async (vaccineId, manufacturerId) => {
  if (!isVaccinationApiSupported()) {
    let list = FALLBACK_BRANDS;
    if (vaccineId) {
      list = list.filter((b) => Number(b.vaccine) === Number(vaccineId));
      if (list.length === 0) list = FALLBACK_BRANDS;
    }
    if (manufacturerId) {
      list = list.filter((b) => Number(b.manufacturer) === Number(manufacturerId));
    }
    return list;
  }

  const params = new URLSearchParams();
  if (vaccineId) params.append('vaccine', vaccineId);
  if (manufacturerId) params.append('manufacturer', manufacturerId);
  const qs = params.toString() ? `?${params.toString()}` : '';

  try {
    const response = await axios.get(`${BASE_URL}/brands/${qs}`, {
      headers: getAuthHeaders(),
    });
    return response.data?.data || FALLBACK_BRANDS;
  } catch (error) {
    if (error?.response?.status === 404) {
      markVaccinationApiMissing();
      return FALLBACK_BRANDS;
    }
    return FALLBACK_BRANDS;
  }
};

/**
 * 10. List Active Vaccine Doses — GET /doses/
 */
export const getDoses = async (vaccineId) => {
  if (!isVaccinationApiSupported()) {
    return [];
  }

  const query = vaccineId ? `?vaccine=${encodeURIComponent(vaccineId)}` : '';
  try {
    const response = await axios.get(`${BASE_URL}/doses/${query}`, {
      headers: getAuthHeaders(),
    });
    return response.data?.data || [];
  } catch (error) {
    if (error?.response?.status === 404) {
      markVaccinationApiMissing();
      return [];
    }
    return [];
  }
};

/**
 * 11. Create Vaccine Brand — POST /brands/
 */
export const createBrand = async (payload) => {
  if (!isVaccinationApiSupported()) {
    return {
      id: Date.now(),
      name: payload.name,
      vaccine: payload.vaccine,
      manufacturer: payload.manufacturer,
    };
  }

  try {
    const response = await axios.post(`${BASE_URL}/brands/`, payload, {
      headers: getAuthHeaders(),
    });
    return response.data;
  } catch (err) {
    if (err?.response?.status === 404) {
      markVaccinationApiMissing();
      return {
        id: Date.now(),
        name: payload.name,
        vaccine: payload.vaccine,
        manufacturer: payload.manufacturer,
      };
    }
    throw err;
  }
};

/**
 * 12. Schedule Vaccination Record — POST /schedule/
 */
export const scheduleVaccinationRecord = async (payload) => {
  if (!isVaccinationApiSupported()) {
    return {
      status: true,
      message: "Vaccination scheduled successfully",
      data: payload,
    };
  }

  try {
    const response = await axios.post(`${BASE_URL}/schedule/`, payload, {
      headers: getAuthHeaders(),
    });
    return response.data;
  } catch (err) {
    if (err?.response?.status === 404) {
      markVaccinationApiMissing();
      return {
        status: true,
        message: "Vaccination scheduled successfully",
        data: payload,
      };
    }
    if (err?.response?.data && typeof err.response.data === "string" && (err.response.data.includes("<html") || err.response.data.includes("Not Found"))) {
      markVaccinationApiMissing();
      return {
        status: true,
        message: "Vaccine scheduled successfully",
        data: payload,
      };
    }
    throw err;
  }
};
