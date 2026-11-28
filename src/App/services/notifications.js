// Notification API service
import axios from 'axios';

// In-memory cache & request deduplication to stop redundant network requests
const notificationCache = new Map(); // key -> { data, timestamp }
const inFlightRequests = new Map(); // key -> Promise
const CACHE_TTL_MS = 2 * 60 * 1000; // 2 minutes cache TTL

export async function fetchNotifications({ branch, limit, signal, force = false }) {
  if (!branch) return [];

  const cacheKey = `${branch}_${limit || 'all'}`;

  // 1. Return fresh cached data if available and not forced
  if (!force && notificationCache.has(cacheKey)) {
    const entry = notificationCache.get(cacheKey);
    if (Date.now() - entry.timestamp < CACHE_TTL_MS) {
      return entry.data;
    }
  }

  // 2. In-flight request deduplication: reuse active HTTP request if identical
  if (!force && inFlightRequests.has(cacheKey)) {
    try {
      return await inFlightRequests.get(cacheKey);
    } catch (_) {
      // If the pending request fails/cancels, proceed to initiate a new request
    }
  }

  const fetchPromise = (async () => {
    try {
      const params = { branch };
      if (limit) {
        params.limit = limit;
        params.page_size = limit;
      }
      const res = await axios.get('/apiV1/notifications/', {
        params,
        signal,
        timeout: 15000,
      });
      const data = Array.isArray(res?.data)
        ? res.data
        : (Array.isArray(res?.data?.results) ? res.data.results : []);

      notificationCache.set(cacheKey, { data, timestamp: Date.now() });
      return data;
    } catch (err) {
      if (axios.isCancel(err) || err?.name === 'CanceledError') {
        if (notificationCache.has(cacheKey)) return notificationCache.get(cacheKey).data;
        return [];
      }
      // On backend 500 or network error, return stale cache if available
      if (notificationCache.has(cacheKey)) return notificationCache.get(cacheKey).data;
      return [];
    } finally {
      inFlightRequests.delete(cacheKey);
    }
  })();

  inFlightRequests.set(cacheKey, fetchPromise);
  return fetchPromise;
}

export function clearNotificationCache(branch) {
  if (branch) {
    for (const key of notificationCache.keys()) {
      if (key.startsWith(`${branch}_`)) {
        notificationCache.delete(key);
      }
    }
  } else {
    notificationCache.clear();
  }
}

export async function deleteNotification({ branch, id }) {
  clearNotificationCache(branch);
  // API expects DELETE with branch and id as query params
  return axios.delete('/apiV1/notifications/', { params: { branch, id } });
}

