/**
 * Utility functions for formatting and resolving dosage frequency labels cleanly.
 */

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

/**
 * Register known dosage frequency items { id, title } into the cache
 */
export const registerDosageFrequencies = (items = []) => {
  if (!Array.isArray(items)) return;
  items.forEach((item) => {
    if (!item) return;
    const id = item.id ?? item.pk ?? item.value;
    const title = item.title || item.name || item.value;
    if (id && title && typeof title === "string") {
      frequencyIdToTitleCache.set(String(id), formatFrequencyWithEmDash(title));
    }
  });
};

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

/**
 * Resolve frequency for a medicine, resolving raw numeric IDs from older cases
 */
export const resolveDosageFrequency = (rawFreq, freqObj = null, additionalList = []) => {
  // 1. If freqObj has a valid title, use it
  if (freqObj && typeof freqObj === "object") {
    const objTitle = freqObj.title || freqObj.name || freqObj.value;
    if (objTitle && typeof objTitle === "string" && !/^\d{3,6}$/.test(objTitle.trim())) {
      return formatFrequencyWithEmDash(objTitle);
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
      (item) => String(item?.id ?? item?.pk) === strFreq
    );
    if (found && (found.title || found.name)) {
      const formatted = formatFrequencyWithEmDash(found.title || found.name);
      frequencyIdToTitleCache.set(strFreq, formatted);
      return formatted;
    }
  }

  // 6. Check in localStorage for doctor custom settings
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.includes("custom_setting_dosage_frequency")) {
        const stored = JSON.parse(localStorage.getItem(key) || "[]");
        if (Array.isArray(stored)) {
          const match = stored.find((item) => String(item?.id) === strFreq);
          if (match && (match.title || match.name)) {
            const formatted = formatFrequencyWithEmDash(match.title || match.name);
            frequencyIdToTitleCache.set(strFreq, formatted);
            return formatted;
          }
        }
      }
    }
  } catch (_e) {}

  // Return formatted string (or original if not found yet)
  return formatFrequencyWithEmDash(strFreq);
};
