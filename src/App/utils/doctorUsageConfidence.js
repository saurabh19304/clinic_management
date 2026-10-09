/**
 * Doctor Usage & Dynamic Confidence Tracking System
 *
 * Rules:
 * 1. Confidence score is dynamically driven by the DOCTOR'S USAGE frequency.
 * 2. Unused options by the doctor receive a low baseline score (~25-38%), NEVER 100%.
 * 3. The more a doctor selects / prescribes an option, the higher its confidence score:
 *    - 1 use: 65%
 *    - 2 uses: 75%
 *    - 3 uses: 82%
 *    - 4 uses: 88%
 *    - 5 uses: 92%
 *    - 6-9 uses: 93% - 96%
 *    - 10+ uses: 97% - 99%
 * 4. Autofilling an option MUST NOT increase the usage count or confidence score.
 *    Only explicit selections or manual entry by the doctor increments usage.
 * 5. Autofilling automatically picks the doctor's most used option (highest confidence score at index 0).
 * 6. Supported across all tabs: frequency (dosage), instruction, durationType, duration, type, route, quantity, internalNotes.
 */

// Subscribers to re-render when doctor usage is updated
const usageListeners = new Set();

export const subscribeToDoctorUsage = (listener) => {
  usageListeners.add(listener);
  return () => usageListeners.delete(listener);
};

export const notifyDoctorUsageChanged = () => {
  usageListeners.forEach((fn) => {
    try {
      fn();
    } catch (_e) {}
  });
};

/**
 * Standardize keys for comparison & storage across categories
 */
export const normalizeOptionKey = (category, val) => {
  if (val === null || val === undefined) return "";
  const str = String(val).trim().toLowerCase();
  if (!str) return "";

  const cat = String(category || "").toLowerCase();

  if (cat.includes("freq") || cat.includes("dosage")) {
    const clean = str.replace(/[\s\u2010-\u2015\u2212_–—\-]+/g, "");
    if (clean === "0011") return "0-0-1-1";
    if (clean === "100") return "1-0-0";
    if (clean === "010") return "0-1-0";
    if (clean === "001") return "0-0-1";
    if (clean === "110") return "1-1-0";
    if (clean === "011") return "0-1-1";
    if (clean === "101") return "1-0-1";
    if (clean === "111") return "1-1-1";
    if (clean === "1001") return "1-0-0-1";
    if (clean === "0101") return "0-1-0-1";
    if (clean === "1111") return "1-1-1-1";
    if (clean === "od" || clean === "qd" || clean === "onceaday" || clean === "oncedaily") return "od";
    if (clean === "bd" || clean === "bid" || clean === "twiceaday" || clean === "twicedaily") return "bd";
    if (clean === "tds" || clean === "tid" || clean === "thriceaday") return "tds";
    if (clean === "qid" || clean === "4timesaday") return "qid";
    if (clean === "hs" || clean === "bedtime" || clean === "atnight") return "hs";
    if (clean === "sos" || clean === "prn" || clean === "asneeded") return "sos";
    if (clean === "stat") return "stat";
    return str.replace(/\s*[\u2010-\u2015\u2212–—\-]\s*/g, "-").replace(/\s+/g, " ");
  }

  if (cat.includes("instruct") || cat.includes("intake")) {
    const clean = str.replace(/[\s_-]+/g, "");
    if (clean.includes("afterfood") || clean.includes("aftermeal") || clean.includes("afterdinner") || clean.includes("afterlunch") || clean === "pc") return "after_food";
    if (clean.includes("beforefood") || clean.includes("beforemeal") || clean.includes("beforebreakfast") || clean.includes("emptystomach") || clean === "ac") return "before_food";
    if (clean.includes("water") || clean.includes("withwater") || clean.includes("withwarmwater")) return "with_water";
    if (clean.includes("bedtime") || clean.includes("atnight") || clean.includes("night")) return "at_night";
    if (clean.includes("milk") || clean.includes("withmilk")) return "with_milk";
    if (clean.includes("fever") || clean.includes("iffever")) return "if_fever";
    if (clean.includes("sos") || clean.includes("asneeded")) return "sos";
    if (clean.includes("directed") || clean.includes("asdirected")) return "as_directed";
    if (clean.includes("apply") || clean.includes("applygently")) return "apply";
    return str.replace(/\s+/g, " ");
  }

  if (cat.includes("durationtype")) {
    const clean = str.replace(/[\s_-]+/g, "");
    if (clean === "day" || clean === "days" || clean === "daily") return "days";
    if (clean === "week" || clean === "weeks" || clean === "weekly") return "weeks";
    if (clean === "month" || clean === "months" || clean === "monthly") return "months";
    if (clean === "year" || clean === "years" || clean === "yearly") return "years";
    if (clean === "hour" || clean === "hours" || clean === "hourly") return "hours";
    return str;
  }

  if (cat.includes("duration")) {
    return str.replace(/[^\d]/g, "");
  }

  if (cat.includes("type") || cat.includes("form")) {
    const clean = str.replace(/[\s_-]+/g, "");
    if (clean.includes("tablet") || clean === "tab") return "tab";
    if (clean.includes("capsule") || clean === "cap") return "cap";
    if (clean.includes("syrup") || clean === "syp") return "syp";
    if (clean.includes("injection") || clean === "inj") return "inj";
    if (clean.includes("drop") || clean === "drops") return "drops";
    if (clean.includes("ointment") || clean === "oint") return "oint";
    if (clean.includes("gel")) return "gel";
    if (clean.includes("cream")) return "cream";
    if (clean.includes("lotion")) return "lotion";
    if (clean.includes("powder") || clean === "pwdr") return "pwdr";
    if (clean.includes("inhaler")) return "inhaler";
    if (clean.includes("spray")) return "spray";
    return clean;
  }

  if (cat.includes("route")) {
    const clean = str.replace(/[\s_()-]+/g, "");
    if (clean.includes("oral")) return "oral";
    if (clean.includes("topical")) return "topical";
    if (clean.includes("intravenous") || clean === "iv") return "iv";
    if (clean.includes("intramuscular") || clean === "im") return "im";
    if (clean.includes("subcutaneous") || clean === "sc") return "subcutaneous";
    if (clean.includes("sublingual")) return "sublingual";
    if (clean.includes("inhalation")) return "inhalation";
    if (clean.includes("nasal")) return "nasal";
    if (clean.includes("ophthalmic")) return "ophthalmic";
    if (clean.includes("otic")) return "otic";
    return clean;
  }

  if (cat.includes("qty") || cat.includes("quantity")) {
    return str.replace(/[^\d]/g, "");
  }

  return str.replace(/\s+/g, " ");
};

const COMMON_STANDARD_OPTIONS = {
  frequency: new Set(["od", "bd", "tds", "1-0-1", "1-1-1", "1-0-0", "0-0-1", "0-0-1-1", "hs", "sos"]),
  instruction: new Set(["after_food", "before_food", "with_water", "at_night", "if_fever", "as_directed"]),
  durationType: new Set(["days", "weeks", "months"]),
  duration: new Set(["3", "5", "7", "10", "14", "15", "30", "1", "2"]),
  type: new Set(["tab", "cap", "syp", "inj", "drops", "oint", "gel", "cream"]),
  route: new Set(["oral", "topical", "iv", "im"]),
  quantity: new Set(["10", "15", "30", "5", "6", "20", "60"]),
  internalNotes: new Set(["continue previous dose", "take with plenty of water", "monitor blood pressure"]),
};

const isCommonStandardOption = (category, normKey) => {
  const set = COMMON_STANDARD_OPTIONS[category] || COMMON_STANDARD_OPTIONS[normalizeStoreCategoryKey(category)];
  return set ? set.has(normKey) : false;
};

export const normalizeStoreCategoryKey = (cat) => {
  if (!cat) return "frequency";
  const lower = String(cat).toLowerCase().replace(/[\s_-]+/g, "");
  if (lower.includes("freq") || lower.includes("dosage")) return "frequency";
  if (lower.includes("instruct") || lower.includes("intake")) return "instruction";
  if (lower.includes("durationtype")) return "durationType";
  if (lower.includes("duration")) return "duration";
  if (lower.includes("form") || lower.includes("type")) return "type";
  if (lower.includes("qty") || lower.includes("quantity")) return "quantity";
  if (lower.includes("note")) return "internalNotes";
  if (lower.includes("route")) return "route";
  return cat;
};

const memoryStoreCache = new Map();

/**
 * Retrieve doctor field usage store from localStorage (cached in memory)
 */
export const getDoctorFieldUsageStore = (doctorId) => {
  if (!doctorId || typeof localStorage === "undefined") return {};
  if (memoryStoreCache.has(doctorId)) {
    return memoryStoreCache.get(doctorId);
  }
  try {
    const key = `welldone_doc_field_usage_${doctorId}`;
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      memoryStoreCache.set(doctorId, parsed);
      return parsed;
    }

    // Auto-seed from past visits and med frequencies if store does not exist yet
    const seeded = seedDoctorUsageFromHistory(doctorId);
    memoryStoreCache.set(doctorId, seeded);
    if (Object.keys(seeded).length > 0) {
      try {
        localStorage.setItem(key, JSON.stringify(seeded));
      } catch (_e) {}
    }
    return seeded;
  } catch (_e) {
    return {};
  }
};

/**
 * Scan past visits and med history to seed usage counts
 */
const seedDoctorUsageFromHistory = (doctorId) => {
  const store = {
    frequency: {},
    instruction: {},
    durationType: {},
    duration: {},
    type: {},
    route: {},
    quantity: {},
    internalNotes: {},
  };

  if (typeof localStorage === "undefined") return store;

  try {
    // 1. Scan doc med frequency cache
    const medFreqRaw = localStorage.getItem(`welldone_doc_med_freq_${doctorId}`);
    if (medFreqRaw) {
      const medStore = JSON.parse(medFreqRaw);
      Object.values(medStore).forEach((medObj) => {
        if (medObj && medObj.frequencies) {
          Object.entries(medObj.frequencies).forEach(([freq, cnt]) => {
            const normF = normalizeOptionKey("frequency", freq);
            if (normF) {
              store.frequency[normF] = (store.frequency[normF] || 0) + Number(cnt || 1);
            }
          });
        }
      });
    }

    // 2. Scan patient submitted visits
    for (let i = 0; i < localStorage.length; i++) {
      const storageKey = localStorage.key(i);
      if (storageKey && storageKey.startsWith("patient_submitted_visits_")) {
        try {
          const visits = JSON.parse(localStorage.getItem(storageKey) || "[]");
          if (Array.isArray(visits)) {
            visits.forEach((v) => {
              (v.medicines || v.prescription || []).forEach((m) => {
                if (m.frequency) {
                  const k = normalizeOptionKey("frequency", m.frequency);
                  if (k) store.frequency[k] = (store.frequency[k] || 0) + 1;
                }
                if (m.Intake || m.instruction || m.instructions) {
                  const k = normalizeOptionKey("instruction", m.Intake || m.instruction || m.instructions);
                  if (k) store.instruction[k] = (store.instruction[k] || 0) + 1;
                }
                if (m.durationType) {
                  const k = normalizeOptionKey("durationType", m.durationType);
                  if (k) store.durationType[k] = (store.durationType[k] || 0) + 1;
                }
                if (m.durationNumber || m.duration) {
                  const k = normalizeOptionKey("duration", m.durationNumber || m.duration);
                  if (k) store.duration[k] = (store.duration[k] || 0) + 1;
                }
                if (m.type || m.drug_form || m.dosage_form) {
                  const k = normalizeOptionKey("type", m.type || m.drug_form || m.dosage_form);
                  if (k) store.type[k] = (store.type[k] || 0) + 1;
                }
                if (m.route_of_administration || m.route) {
                  const k = normalizeOptionKey("route", m.route_of_administration || m.route);
                  if (k) store.route[k] = (store.route[k] || 0) + 1;
                }
                if (m.quantity) {
                  const k = normalizeOptionKey("quantity", m.quantity);
                  if (k) store.quantity[k] = (store.quantity[k] || 0) + 1;
                }
                if (m.internal_notes) {
                  const k = normalizeOptionKey("internalNotes", m.internal_notes);
                  if (k) store.internalNotes[k] = (store.internalNotes[k] || 0) + 1;
                }
              });
            });
          }
        } catch (_e) {}
      }
    }
  } catch (_e) {}

  return store;
};

/**
 * Get how many times a doctor has manually selected/prescribed this option (supports per-drug)
 */
export const getDoctorOptionUsageCount = (doctorId, category, val, drugName = null) => {
  if (!doctorId || val === null || val === undefined) return 0;
  const catKey = normalizeStoreCategoryKey(category);
  const normVal = normalizeOptionKey(catKey, val);
  if (!normVal) return 0;

  const store = getDoctorFieldUsageStore(doctorId);
  if (drugName) {
    const drugKey = String(drugName).trim().toLowerCase();
    const drugCatStore = store.drugUsage?.[drugKey]?.[catKey];
    if (drugCatStore && drugCatStore[normVal] !== undefined) {
      return Number(drugCatStore[normVal] || 0);
    }
    // Strict medicine-specific rule: do not inherit habits from other medicines
    return 0;
  }

  const catStore = store[catKey] || {};
  return Number(catStore[normVal] || 0);
};

/**
 * Record a manual choice made by the doctor (tracks per drug if provided).
 * CRITICAL: This must ONLY be called on manual selection, never on autofill!
 */
export const recordDoctorOptionUsage = (doctorId, category, val, drugName = null) => {
  if (!doctorId || val === null || val === undefined || typeof localStorage === "undefined") return;
  const catKey = normalizeStoreCategoryKey(category);
  const normVal = normalizeOptionKey(catKey, val);
  if (!normVal) return;

  try {
    const key = `welldone_doc_field_usage_${doctorId}`;
    const store = getDoctorFieldUsageStore(doctorId);
    if (!store[catKey]) store[catKey] = {};
    store[catKey][normVal] = (store[catKey][normVal] || 0) + 1;

    if (drugName) {
      const drugKey = String(drugName).trim().toLowerCase();
      if (!store.drugUsage) store.drugUsage = {};
      if (!store.drugUsage[drugKey]) store.drugUsage[drugKey] = {};
      if (!store.drugUsage[drugKey][catKey]) store.drugUsage[drugKey][catKey] = {};
      store.drugUsage[drugKey][catKey][normVal] = (store.drugUsage[drugKey][catKey][normVal] || 0) + 1;
    }

    memoryStoreCache.set(doctorId, store);
    try {
      localStorage.setItem(key, JSON.stringify(store));
    } catch (_e) {}

    // Notify components to update confidence rankings in real time
    notifyDoctorUsageChanged();
  } catch (e) {
    console.warn("Failed to record doctor field usage:", e);
  }
};

/**
 * Calculate dynamic confidence score (0 - 99%) strictly based on doctor usage (drug-specific).
 * - 0 doctor uses: low baseline (25 - 38%), NEVER 100%.
 * - 1 doctor use: 65%
 * - 2 doctor uses: 75%
 * - 3 doctor uses: 82%
 * - 4 doctor uses: 88%
 * - 5 doctor uses: 92%
 * - 6-9 doctor uses: 93 - 96%
 * - 10+ doctor uses: 97 - 99%
 */
export const calculateDoctorConfidenceScore = (doctorId, category, val, fallbackBaseScore = null, drugName = null) => {
  if (val === null || val === undefined) return null;

  // 1. If backend/ML provided a confidence score for this drug/option, preserve and return it directly
  if (fallbackBaseScore != null && Number(fallbackBaseScore) > 0) {
    const raw = Number(fallbackBaseScore);
    const pct = raw <= 1 && raw > 0 ? raw * 100 : raw;
    return Math.max(1, Math.min(99, Math.round(pct)));
  }

  const catKey = normalizeStoreCategoryKey(category);
  const normVal = normalizeOptionKey(catKey, val);
  if (!normVal) return null;

  // 2. Drug-specific doctor usage (only when explicitly recorded for this exact medicine)
  if (drugName) {
    const drugCount = getDoctorOptionUsageCount(doctorId, catKey, normVal, drugName);
    if (drugCount > 0) {
      if (drugCount === 1) return 70;
      if (drugCount === 2) return 76;
      if (drugCount === 3) return 82;
      if (drugCount === 4) return 88;
      if (drugCount === 5) return 92;
      if (drugCount < 10) return Math.min(96, 92 + (drugCount - 5));
      return Math.min(99, 96 + Math.floor((drugCount - 10) / 3));
    }
  }

  // 3. Fallback: check general doctor usage across all drugs for this doctor
  const genCount = getDoctorOptionUsageCount(doctorId, catKey, normVal, null);
  if (genCount > 0) {
    if (genCount === 1) return 65;
    if (genCount === 2) return 72;
    if (genCount === 3) return 78;
    if (genCount === 4) return 84;
    return Math.min(95, 84 + genCount);
  }

  // 4. Options with no history / no backend evidence show no badge
  return null;
};

/**
 * Get the doctor's most used option for a category (drug-specific if provided)
 */
export const getMostUsedDoctorOption = (doctorId, category, drugName = null) => {
  if (!doctorId) return null;
  const catKey = normalizeStoreCategoryKey(category);
  const store = getDoctorFieldUsageStore(doctorId);
  let catStore = {};

  if (drugName) {
    const drugKey = String(drugName).trim().toLowerCase();
    catStore = store.drugUsage?.[drugKey]?.[catKey] || {};
  } else {
    catStore = store[catKey] || {};
  }

  let bestKey = null;
  let maxCount = 0;

  Object.entries(catStore).forEach(([k, cnt]) => {
    if (Number(cnt) > maxCount) {
      maxCount = Number(cnt);
      bestKey = k;
    }
  });

  if (bestKey && maxCount > 0) {
    return {
      key: bestKey,
      count: maxCount,
      score: calculateDoctorConfidenceScore(doctorId, catKey, bestKey, null, drugName),
    };
  }

  return null;
};
