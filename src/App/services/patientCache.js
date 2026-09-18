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
  const key = `${patientId}-${JSON.stringify(params)}`;

  if (presHistoryCache.has(key)) {
    const cached = presHistoryCache.get(key);
    if (Date.now() - cached.timestamp < 20000 && cached.data) {
      return cached.data;
    }
  }

  if (pendingPresHistoryRequests.has(key)) {
    return pendingPresHistoryRequests.get(key);
  }

  const promise = axios
    .get('/apiV1/prescription/', { params: { patient: patientId, ...params } })
    .then((res) => {
      const data = res.data || [];
      presHistoryCache.set(key, { data, timestamp: Date.now() });
      return data;
    })
    .catch((err) => {
      console.warn('[PrescriptionHistory] API error (fallback to empty list):', err?.message);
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
  for (const k of presHistoryCache.keys()) {
    if (k.startsWith(key)) {
      presHistoryCache.delete(k);
    }
  }
};
