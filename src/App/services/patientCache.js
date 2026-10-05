/**
 * Shared in-memory cache and request deduplicator for patient profile APIs.
 * Prevents multiple components (e.g. PatientProfile/index, PatientDetails, Vaccinationchart, PrescriptionModel)
 * from firing duplicate HTTP calls to the same endpoint simultaneously.
 */
import axios from "axios";

const patientCache = new Map();
const pendingPatientRequests = new Map();

/**
 * Fetch patient profile by ID with in-flight deduplication & 60s caching.
 */
export const getPatientCached = async (patientId) => {
  if (!patientId) return null;
  const key = String(patientId);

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

      // Handle pagination if backend paginates results (e.g. res.data.next)
      let nextUrl = res.data?.next;
      let pageCount = 1;
      while (nextUrl && pageCount < 5) {
        try {
          const nextRes = await axios.get(nextUrl);
          const nextItems = Array.isArray(nextRes?.data?.results)
            ? nextRes.data.results
            : (Array.isArray(nextRes?.data) ? nextRes.data : []);
          if (nextItems && nextItems.length > 0) {
            allItems = [...allItems, ...nextItems];
            nextUrl = nextRes?.data?.next;
            pageCount++;
          } else {
            break;
          }
        } catch (_) {
          break;
        }
      }

      presHistoryCache.set(key, { data: allItems, timestamp: Date.now() });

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

export const getAppointmentsCached = async (params = {}) => {
  const paramKeys = Object.keys(params).sort();
  const sortedParamObj = {};
  paramKeys.forEach(k => {
    if (params[k] !== undefined && params[k] !== null) sortedParamObj[k] = params[k];
  });
  const key = JSON.stringify(sortedParamObj);

  if (appointmentCache.has(key)) {
    const cached = appointmentCache.get(key);
    if (Date.now() - cached.timestamp < 30000 && cached.data) {
      return cached.data;
    }
  }

  if (pendingAppointmentRequests.has(key)) {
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
