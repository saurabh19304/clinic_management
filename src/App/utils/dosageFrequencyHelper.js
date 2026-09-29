/**
 * Utility functions for formatting and resolving dosage frequency labels cleanly.
 */
import axios from "axios";

// Shorthand binary codes used by doctors for frequencies
const FREQUENCY_SHORTHAND_MAP = {
  "101": "1 — 0 — 1",
  "111": "1 — 1 — 1",
  "001": "0 — 0 — 1",
  "100": "1 — 0 — 0",
  "010": "0 — 1 — 0",
  "0011": "0 — 0 — 1 — 1",
  "1001": "1 — 0 — 0 — 1",
  "0101": "0 — 1 — 0 — 1",
  "1111": "1 — 1 — 1 — 1",
  "110": "1 — 1 — 0",
  "011": "0 — 1 — 1",
};

// Global cache for frequency ID -> label mappings
export const frequencyIdToTitleCache = new Map();

// Change listeners for reactive updates
const listeners = new Set();

export const subscribeDosageFrequencyUpdates = (callback) => {
  if (typeof callback === "function") {
    listeners.add(callback);
    return () => listeners.delete(callback);
  }
  return () => {};
};

const notifyListeners = () => {
  listeners.forEach((cb) => {
    try {
      cb();
    } catch (_e) {}
  });
};

const getAuthHeaders = () => {
  let token = "";
  if (typeof document !== "undefined" && document.cookie) {
    token = document.cookie.replace(/(?:(?:^|.*;\s*)token\s*=\s*([^;]*).*$)|^.*$/, "$1");
  }
  if (!token && typeof localStorage !== "undefined") {
    token =
      localStorage.getItem("authToken") ||
      localStorage.getItem("jwt_token") ||
      localStorage.getItem("token") ||
      "";
  }
  if (token) {
    const cleanToken = token.trim();
    const authHeader =
      cleanToken.startsWith("JWT ") || cleanToken.startsWith("Bearer ")
        ? cleanToken
        : `JWT ${cleanToken}`;
    return { Authorization: authHeader };
  }
  return {};
};

/**
 * Register known dosage frequency items { id, title } into the cache
 */
export const registerDosageFrequencies = (items = []) => {
  if (!Array.isArray(items)) return;
  let addedAny = false;
  items.forEach((item) => {
    if (!item) return;
    const id = item.id ?? item.pk ?? item.value;
    const title = item.title || item.name || item.label || item.value;
    if (id !== undefined && id !== null && title && typeof title === "string" && !/^\d+$/.test(title.trim())) {
      const formatted = formatFrequencyWithEmDash(title);
      frequencyIdToTitleCache.set(String(id), formatted);
      addedAny = true;
    }
  });
  if (addedAny) {
    notifyListeners();
  }
};

/**
 * Initial storage scan to populate known custom frequencies from localStorage
 */
export const loadFrequenciesFromStorage = () => {
  if (typeof localStorage === "undefined") return;
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (
        key &&
        (key.includes("custom_setting_dosage_frequency") ||
          key.includes("custom_setting_frequency") ||
          key.includes("medicine_setting"))
      ) {
        const stored = JSON.parse(localStorage.getItem(key) || "[]");
        if (Array.isArray(stored)) {
          registerDosageFrequencies(stored);
        }
      }
    }
  } catch (_e) {}
};

// Immediate scan on file load
loadFrequenciesFromStorage();

/**
 * Format any dash-separated numeric frequency to use large em-dash with spaces:
 * e.g. "1-1-1" -> "1 — 1 — 1", "0-0-1-1" -> "0 — 0 — 1 — 1"
 */
export const formatFrequencyWithEmDash = (value) => {
  if (value === null || value === undefined) return "";
  const str = String(value).trim();
  if (!str) return "";

  // Check shorthand like 101, 111, 0011
  if (FREQUENCY_SHORTHAND_MAP[str]) {
    return FREQUENCY_SHORTHAND_MAP[str];
  }

  // If pattern has digits separated by hyphens, en-dashes, or em-dashes
  if (/\d+\s*[-–—]\s*\d+/.test(str)) {
    return str
      .replace(/(\d+)\s*[-–—]\s*(?=\d+)/g, "$1 — ")
      .replace(/\s*—\s*/g, " — ")
      .replace(/(?:\s*—\s*){2,}/g, " — ")
      .trim();
  }

  return str;
};

// Pending async requests tracker to avoid duplicates
const pendingFetches = new Set();
let isGlobalListFetchDone = false;

/**
 * Ensure dosage frequencies are fetched from server and registered into cache
 */
export const ensureDosageFrequenciesLoaded = async (doctorId = null) => {
  loadFrequenciesFromStorage();
  const fetchKey = `dosage_freq_fetch_${doctorId || "all"}`;
  if (pendingFetches.has(fetchKey) || (isGlobalListFetchDone && frequencyIdToTitleCache.size > 0)) {
    return;
  }
  pendingFetches.add(fetchKey);

  try {
    const headers = getAuthHeaders();
    const urls = [
      `/apiV1/doctor-medicine-setting/?setting_type=dosage_frequency&page_size=100${doctorId ? `&doctor=${doctorId}` : ""}`,
      `/apiV1/doctor-medicine-setting/?setting_type=dosage_frequency&page_size=100`,
    ];

    let foundItems = [];
    for (const url of urls) {
      try {
        const res = await axios.get(url, { headers });
        const list = res?.data?.results || (Array.isArray(res?.data) ? res.data : []);
        if (Array.isArray(list) && list.length > 0) {
          foundItems = list;
          break;
        }
      } catch (_e) {}
    }

    if (foundItems.length > 0) {
      registerDosageFrequencies(foundItems);
      isGlobalListFetchDone = true;
    }
  } catch (_e) {
  } finally {
    pendingFetches.delete(fetchKey);
  }
};

/**
 * Fetch missing frequencies by ensuring settings list is loaded if not yet done
 */
export const fetchMissingFrequency = async (_id = null, doctorId = null) => {
  if (!isGlobalListFetchDone) {
    await ensureDosageFrequenciesLoaded(doctorId);
  }
};

/**
 * Resolve frequency for a medicine, resolving raw numeric IDs from older cases
 */
export const resolveDosageFrequency = (rawFreq, medOrFreqObj = null, additionalList = []) => {
  // 1. If medOrFreqObj is provided, inspect textual frequency properties first
  if (medOrFreqObj && typeof medOrFreqObj === "object") {
    const possibleTitles = [
      medOrFreqObj.frequency_title,
      medOrFreqObj.dosage_frequency_title,
      medOrFreqObj.frequency_name,
      medOrFreqObj.dosage_frequency_name,
      medOrFreqObj.frequency_label,
      medOrFreqObj.dosage_frequency_label,
      medOrFreqObj.frequency_display,
      medOrFreqObj.dosage_frequency_display,
      medOrFreqObj.frequency_obj?.title,
      medOrFreqObj.frequency_obj?.name,
      medOrFreqObj.frequency_obj?.label,
      medOrFreqObj.frequency_obj?.value,
      medOrFreqObj.dosage_frequency_obj?.title,
      medOrFreqObj.dosage_frequency_obj?.name,
      medOrFreqObj.frequency_details?.title,
      medOrFreqObj.frequency_details?.name,
      medOrFreqObj.additional?.frequency,
      medOrFreqObj.title,
      medOrFreqObj.name,
      medOrFreqObj.label,
    ];

    for (const t of possibleTitles) {
      if (t && typeof t === "string" && t.trim() !== "" && !/^\d+$/.test(t.trim())) {
        return formatFrequencyWithEmDash(t);
      }
    }
  }

  if (rawFreq === null || rawFreq === undefined || rawFreq === "") {
    return "";
  }

  const strFreq = String(rawFreq).trim();

  // 2. If it's already a text frequency (not pure digits), format with em-dash
  if (!/^\d+$/.test(strFreq)) {
    return formatFrequencyWithEmDash(strFreq);
  }

  // 3. Check shorthand (101 -> 1 — 0 — 1, 111 -> 1 — 1 — 1, etc.)
  if (FREQUENCY_SHORTHAND_MAP[strFreq]) {
    return FREQUENCY_SHORTHAND_MAP[strFreq];
  }

  // 4. Check cache by ID
  if (frequencyIdToTitleCache.has(strFreq)) {
    return frequencyIdToTitleCache.get(strFreq);
  }

  // 5. Check in additional list passed
  if (Array.isArray(additionalList) && additionalList.length > 0) {
    const found = additionalList.find(
      (item) => String(item?.id ?? item?.pk ?? item?.value) === strFreq
    );
    if (found && (found.title || found.name || found.label)) {
      const formatted = formatFrequencyWithEmDash(found.title || found.name || found.label);
      frequencyIdToTitleCache.set(strFreq, formatted);
      return formatted;
    }
  }

  // 6. Check in localStorage for doctor custom settings
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (
        key &&
        (key.includes("custom_setting_dosage_frequency") ||
          key.includes("custom_setting_frequency") ||
          key.includes("medicine_setting"))
      ) {
        const stored = JSON.parse(localStorage.getItem(key) || "[]");
        if (Array.isArray(stored)) {
          const match = stored.find(
            (item) => String(item?.id ?? item?.pk) === strFreq
          );
          if (match && (match.title || match.name || match.label)) {
            const formatted = formatFrequencyWithEmDash(match.title || match.name || match.label);
            frequencyIdToTitleCache.set(strFreq, formatted);
            return formatted;
          }
        }
      }
    }
  } catch (_e) {}

  // 7. If it's pure digits
  if (/^\d+$/.test(strFreq)) {
    const num = parseInt(strFreq, 10);
    if (num <= 10) {
      return strFreq;
    }
  }

  // Return formatted string (or original if not found yet)
  return formatFrequencyWithEmDash(strFreq);
};
