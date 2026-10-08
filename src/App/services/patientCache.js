/**
 * Shared in-memory cache and request deduplicator for patient profile APIs.
 * Prevents multiple components (e.g. PatientProfile/index, PatientDetails, Vaccinationchart, PrescriptionModel)
 * from firing duplicate HTTP calls to the same endpoint simultaneously.
 */
import axios from "axios";
import { store } from "../redux/store";
import { setProfileCache, invalidateProfileCache } from "../redux/features/patientProfileSlice";

const patientCache = new Map();
const pendingPatientRequests = new Map();

/**
 * Fetch patient profile by ID with in-flight deduplication & 60s caching.
 * Synchronizes with Redux store for global zero-latency retrieval.
 */
export const getPatientCached = async (patientId) => {
  if (!patientId) return null;
  const key = String(patientId);

  // Check Redux store first
  try {
    const reduxProfile = store.getState().patientProfile?.cachedProfiles?.[key];
    if (reduxProfile?.details && reduxProfile?.lastFetched && Date.now() - reduxProfile.lastFetched < 60000) {
      return reduxProfile.details;
    }
  } catch (_) {}

  // Return cached data if fresh (within 60 seconds)
  if (patientCache.has(key)) {
    const cached = patientCache.get(key);
    if (Date.now() - cached.timestamp < 60000 && cached.data) {
      return cached.data;
    }
  }

  // Deduplicate in-flight requests
  if (pendingPatientRequests.has(key)) {
    return pendingPatientRequests.get(key);
  }

  const promise = axios
    .get(`/apiV1/patient/${key}/`)
    .then((res) => {
      const data = res.data || null;
      patientCache.set(key, { data, timestamp: Date.now() });
      try {
        store.dispatch(setProfileCache({ patientId: key, data: { details: data } }));
      } catch (_) {}
      return data;
    })
    .catch((err) => {
      throw err;
    })
    .finally(() => {
      pendingPatientRequests.delete(key);
    });

  pendingPatientRequests.set(key, promise);
  return promise;
};

// Prescription history cache & deduplication
const presHistoryCache = new Map();
const pendingPresHistoryRequests = new Map();

export const getPrescriptionHistoryCached = async (patientId, params = {}) => {
  if (!patientId) return [];

  // Normalize parameters to avoid duplicate patient params and improve cache hits
  const normalizedParams = { ...params };
  const forceRefresh = Boolean(normalizedParams.forceRefresh);
  delete normalizedParams.forceRefresh;
  delete normalizedParams.patient;

  const paramKeys = Object.keys(normalizedParams).sort();
  const sortedParamObj = {};
  paramKeys.forEach(k => { sortedParamObj[k] = normalizedParams[k]; });
  const paramStr = paramKeys.length > 0 ? JSON.stringify(sortedParamObj) : '';
  const key = `${patientId}${paramStr ? `-${paramStr}` : ''}`;

  // Check Redux store first
  try {
    const reduxProfile = store.getState().patientProfile?.cachedProfiles?.[String(patientId)];
    if (!forceRefresh && reduxProfile?.prescriptionHistory && reduxProfile?.lastFetched && Date.now() - reduxProfile.lastFetched < 60000) {
      return reduxProfile.prescriptionHistory;
    }
  } catch (_) {}

  if (!forceRefresh && presHistoryCache.has(key)) {
    const cached = presHistoryCache.get(key);
    if (Date.now() - cached.timestamp < 60000 && cached.data) {
      return cached.data;
    }
  }

  if (pendingPresHistoryRequests.has(key)) {
    return pendingPresHistoryRequests.get(key);
  }

  const queryParams = {
    patient: patientId,
    ordering: '-created_at',
    limit: 100,
    page_size: 100,
    ...normalizedParams,
  };

  const promise = (async () => {
    try {
      const res = await axios.get('/apiV1/prescription/', { params: queryParams });
      const data = res.data || [];
      let allItems = Array.isArray(data?.results)
        ? [...data.results]
        : (Array.isArray(data) ? [...data] : (data?.data?.results ? [...data.data.results] : []));

      // Single fast page response without multiple sequential round-trips

      presHistoryCache.set(key, { data: allItems, timestamp: Date.now() });
      try {
        store.dispatch(setProfileCache({ patientId: String(patientId), data: { prescriptionHistory: allItems } }));
      } catch (_) {}

      // Cache array items in sessionStorage for instant retrieval
      try {
        if (Array.isArray(allItems) && allItems.length > 0) {
          sessionStorage.setItem(`patient_prescriptions_cache_${patientId}`, JSON.stringify(allItems));
        }
      } catch (_) {}

      return allItems;
    } catch (err) {
      console.warn('[PrescriptionHistory] API error (fallback to sessionStorage/cache):', err?.message);
      // Return sessionStorage fallback on error if available
      try {
        const sessionRaw = sessionStorage.getItem(`patient_prescriptions_cache_${patientId}`);
        if (sessionRaw) {
          const parsed = JSON.parse(sessionRaw);
          if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        }
      } catch (_) {}
      return [];
    } finally {
      pendingPresHistoryRequests.delete(key);
    }
  })();

  pendingPresHistoryRequests.set(key, promise);
  return promise;
};

// Appointment queue cache & deduplication (30s TTL)
const appointmentCache = new Map();
const pendingAppointmentRequests = new Map();

export const getAppointmentsCached = async (params = {}, forceRefresh = false) => {
  const paramKeys = Object.keys(params).sort();
  const sortedParamObj = {};
  paramKeys.forEach(k => {
    if (params[k] !== undefined && params[k] !== null) sortedParamObj[k] = params[k];
  });
  const key = JSON.stringify(sortedParamObj);

  if (!forceRefresh && appointmentCache.has(key)) {
    const cached = appointmentCache.get(key);
    if (Date.now() - cached.timestamp < 30000 && cached.data) {
      return cached.data;
    }
  }

  if (!forceRefresh && pendingAppointmentRequests.has(key)) {
    return pendingAppointmentRequests.get(key);
  }

  const promise = axios
    .get('/apiV1/appointment-received/', { params })
    .then((res) => {
      const data = res.data || {};
      appointmentCache.set(key, { data, timestamp: Date.now() });
      return data;
    })
    .catch((err) => {
      throw err;
    })
    .finally(() => {
      pendingAppointmentRequests.delete(key);
    });

  pendingAppointmentRequests.set(key, promise);
  return promise;
};

export const invalidateAppointmentCache = () => {
  appointmentCache.clear();
  pendingAppointmentRequests.clear();
};

/**
/**
 * API 5 — Update appointment status / mark under review (§5 · PATCH)
 * URL: PATCH /apiV1/patient-appointments/{id}/status/
 * Backend allowed status enum: cancelled, completed, delayed, in_consultation, in_queue
 * If status is 'review', backend expects is_under_review: true.
 */
export const updateAppointmentStatus = async (id, payload = {}) => {
  if (!id) throw new Error("Appointment ID is required");
  const cleanPayload = {};
  if (payload.status !== undefined) {
    if (payload.status === "review" || payload.status === "under_review") {
      cleanPayload.is_under_review = true;
    } else {
      cleanPayload.status = payload.status;
    }
  }
  if (payload.is_under_review !== undefined) cleanPayload.is_under_review = Boolean(payload.is_under_review);
  if (payload.review_reason !== undefined) cleanPayload.review_reason = payload.review_reason;

  if (Object.keys(cleanPayload).length === 0) {
    throw new Error("Provide at least one of: status, is_under_review, review_reason.");
  }

  const res = await axios.patch(`/apiV1/patient-appointments/${id}/status/`, cleanPayload);
  invalidateAppointmentCache();
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("review_patients_updated"));
  }
  return res.data;
};

/**
 * API 4 — Get patient queue (§5 · GET)
 * Returns the doctor's eQueue for a date range with review patients sorted to the top.
 * Backend requires: doctor, date_gte, date_lte.
 */
export const getPatientQueue = async (params = {}) => {
  const queryParams = { ...params };
  const doctor = queryParams.doctor || queryParams.doctor_id;
  if (doctor) {
    queryParams.doctor = doctor;
    delete queryParams.doctor_id;
  }
  const today = new Date().toISOString().split("T")[0];
  if (!queryParams.date_gte) queryParams.date_gte = today;
  if (!queryParams.date_lte) queryParams.date_lte = today;

  const res = await axios.get('/apiV1/patient-appointments/queue/', { params: queryParams });
  return res.data;
};

// Invalidate cache when patient or prescription is updated
export const fetchPatientPrescriptionHistory = getPrescriptionHistoryCached;
export const invalidatePatientCache = (patientId) => {
  if (!patientId) return;
  const key = String(patientId);
  patientCache.delete(key);
  try {
    store.dispatch(invalidateProfileCache(key));
  } catch (_) {}
  try {
    sessionStorage.removeItem(`patient_prescriptions_cache_${key}`);
  } catch (_) {}
  for (const k of presHistoryCache.keys()) {
    if (k.startsWith(key)) {
      presHistoryCache.delete(k);
    }
  }
};
