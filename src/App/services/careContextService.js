/**
 * careContextService.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Prevents duplicate and bulk firing of care-context and ABDM status APIs.
 * Includes in-flight request deduplication and in-memory TTL caching (2 minutes).
 * Caches 404 responses to avoid hammering the ABDM server repeatedly when
 * care contexts do not exist.
 */

import axios from "axios";

const careContextCache = new Map();
const pendingCareContextRequests = new Map();

const statusCache = new Map();
const pendingStatusRequests = new Map();

const CACHE_TTL_MS = 120000; // 2 minutes
const STATUS_CACHE_TTL_MS = 15000; // 15 seconds

/**
 * Fetch care contexts for a patient with request deduplication & TTL caching.
 */
export async function getCareContextsCached(patientId, force = false) {
  if (!patientId) return [];
  const key = String(patientId);

  // Return fresh cache if available and not forced
  if (!force && careContextCache.has(key)) {
    const cached = careContextCache.get(key);
    if (Date.now() - cached.timestamp < CACHE_TTL_MS) {
      return cached.data;
    }
  }

  // Deduplicate in-flight requests
  if (pendingCareContextRequests.has(key)) {
    return pendingCareContextRequests.get(key);
  }

  const promise = (async () => {
    try {
      let res;
      try {
        res = await axios.get('/apiV1/abdm/consent/care-context/list/', {
          params: { patient_id: patientId },
        });
      } catch (firstErr) {
        if (firstErr?.response?.status === 404) {
          try {
            res = await axios.get(`/apiV1/patient/${patientId}/care-context/`);
          } catch (secondErr) {
            // Negative cache: patient has no care contexts
            careContextCache.set(key, { data: [], timestamp: Date.now() });
            return [];
          }
        } else {
          throw firstErr;
        }
      }

      const visits = res?.data?.visits || res?.data?.data || [];
      const mapped = (Array.isArray(visits) ? visits : []).map(v => ({
        id: v.visit_id || v.id,
        date: v.visit_date || v.date,
        type: v.visit_type || v.type,
        records: v.records || [],
      }));

      careContextCache.set(key, { data: mapped, timestamp: Date.now() });
      return mapped;
    } catch (err) {
      if (err?.response?.status !== 404) {
        console.warn("[CareContext] Error fetching care contexts:", err?.message);
      }
      careContextCache.set(key, { data: [], timestamp: Date.now() });
      return [];
    } finally {
      pendingCareContextRequests.delete(key);
    }
  })();

  pendingCareContextRequests.set(key, promise);
  return promise;
}

/**
 * Fetch ABDM panel status for a patient with deduplication & short caching.
 */
export async function getAbdmPanelStatusCached(patientId, force = false) {
  if (!patientId) return null;
  const key = String(patientId);

  if (!force && statusCache.has(key)) {
    const cached = statusCache.get(key);
    if (Date.now() - cached.timestamp < STATUS_CACHE_TTL_MS) {
      return cached.data;
    }
  }

  if (pendingStatusRequests.has(key)) {
    return pendingStatusRequests.get(key);
  }

  const promise = (async () => {
    try {
      const { data } = await axios.get(
        `/apiV1/abdm/panel/${patientId}/request-records/status/`
      );
      statusCache.set(key, { data, timestamp: Date.now() });
      return data;
    } catch (e) {
      statusCache.set(key, { data: null, timestamp: Date.now() });
      return null;
    } finally {
      pendingStatusRequests.delete(key);
    }
  })();

  pendingStatusRequests.set(key, promise);
  return promise;
}

/**
 * Invalidate care context and status cache for a patient.
 */
export function invalidateCareContextCache(patientId) {
  if (!patientId) return;
  const key = String(patientId);
  careContextCache.delete(key);
  statusCache.delete(key);
}
