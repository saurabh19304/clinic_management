/**
 * Shared in-memory cache and request deduplicator for patient profile APIs.
 * Prevents multiple components (e.g. PatientProfile/index, PatientDetails, Vaccinationchart)
 * from firing duplicate HTTP calls to the same endpoint simultaneously.
 */
import axios from "axios";

const patientCache = new Map();
const pendingPatientRequests = new Map();

/**
 * Fetch patient profile by ID with in-flight deduplication & 30s caching.
 */
export const getPatientCached = async (patientId) => {
  if (!patientId) return null;
  const key = String(patientId);

  // Return cached data if fresh (within 30 seconds)
  if (patientCache.has(key)) {
    const cached = patientCache.get(key);
    if (Date.now() - cached.timestamp < 30000 && cached.data) {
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
  delete normalizedParams.patient;
  const paramKeys = Object.keys(normalizedParams).sort();
  const sortedParamObj = {};
  paramKeys.forEach(k => { sortedParamObj[k] = normalizedParams[k]; });
  const paramStr = paramKeys.length > 0 ? JSON.stringify(sortedParamObj) : '';
  const key = `${patientId}${paramStr ? `-${paramStr}` : ''}`;

  if (presHistoryCache.has(key)) {
    const cached = presHistoryCache.get(key);
    if (Date.now() - cached.timestamp < 60000 && cached.data) {
      return cached.data;
    }
  }

  // Check sessionStorage fallback for instant retrieval
  try {
    const sessionRaw = sessionStorage.getItem(`patient_prescriptions_cache_${patientId}`);
    if (sessionRaw) {
      const parsed = JSON.parse(sessionRaw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        if (!presHistoryCache.has(key)) {
          presHistoryCache.set(key, { data: parsed, timestamp: Date.now() });
        }
        // If no special filter params requested, return cached session immediately
        if (paramKeys.length === 0 || (paramKeys.length <= 2 && sortedParamObj.ordering)) {
          return parsed;
        }
      }
    }
  } catch (_) {}

  if (pendingPresHistoryRequests.has(key)) {
    return pendingPresHistoryRequests.get(key);
  }

  const promise = axios
    .get('/apiV1/prescription/', { params: { patient: patientId, ...normalizedParams } })
    .then((res) => {
      const data = res.data || [];
      presHistoryCache.set(key, { data, timestamp: Date.now() });

      // Cache array items in sessionStorage for fast subsequent loads
      try {
        const items = Array.isArray(data?.results)
          ? data.results
          : (Array.isArray(data) ? data : (data?.data?.results || []));
        if (Array.isArray(items) && items.length > 0) {
          sessionStorage.setItem(`patient_prescriptions_cache_${patientId}`, JSON.stringify(items));
        }
      } catch (_) {}

      return data;
    })
    .catch((err) => {
      console.warn('[PrescriptionHistory] API error (fallback to empty list):', err?.message);
      // Return sessionStorage fallback on error if available
      try {
        const sessionRaw = sessionStorage.getItem(`patient_prescriptions_cache_${patientId}`);
        if (sessionRaw) {
          const parsed = JSON.parse(sessionRaw);
          if (Array.isArray(parsed)) return parsed;
        }
      } catch (_) {}
      return [];
    })
    .finally(() => {
      pendingPresHistoryRequests.delete(key);
    });

  pendingPresHistoryRequests.set(key, promise);
  return promise;
};

// Invalidate cache when patient or prescription is updated
export const fetchPatientPrescriptionHistory = getPrescriptionHistoryCached;
export const invalidatePatientCache = (patientId) => {
  if (!patientId) return;
  const key = String(patientId);
  patientCache.delete(key);
  try {
    sessionStorage.removeItem(`patient_prescriptions_cache_${key}`);
  } catch (_) {}
  for (const k of presHistoryCache.keys()) {
    if (k.startsWith(key)) {
      presHistoryCache.delete(k);
    }
  }
};
