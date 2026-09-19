/**
 * Pure, dependency-free helpers for the Vaccination chart.
 * Kept separate from the React component so the logic can be unit tested
 * without mounting antd/axios/html2pdf dependencies.
 */
import dayjs from "dayjs";

/** Convert a dose's age_type/age_value into a human-readable milestone column label. */
export const getMilestoneLabel = (ageType, ageValue) => {
  const val = ageValue || 0;
  switch (ageType) {
    case "birth":
      return "At Birth";
    case "day":
      return `${val} ${val === 1 ? "day" : "days"}`;
    case "week":
      return `${val} ${val === 1 ? "week" : "weeks"}`;
    case "month":
      return `${val} ${val === 1 ? "month" : "months"}`;
    case "year":
      return `${val} ${val === 1 ? "year" : "years"}`;
    default:
      return null;
  }
};

/** Fallback milestone label when a dose has no age rule (based on dose sequence). */
export const defaultMilestoneForSeq = (seq) => {
  if (seq === 1) return "At Birth";
  if (seq === 2) return "6 weeks";
  if (seq === 3) return "10 weeks";
  if (seq === 4) return "14 weeks";
  return "18 weeks";
};

/** Sort key (in days) used to order milestone columns chronologically. */
export const getMilestoneDays = (milestone) => {
  const m = String(milestone).toLowerCase().trim();
  if (m === "at birth" || m === "birth") return 0;
  if (m.includes("carrying") || m.includes("mother") || m.includes("pregnant")) return 10000;
  const match = m.match(/\d+/);
  const num = match ? parseInt(match[0], 10) : 0;
  if (m.includes("day")) return num;
  if (m.includes("week")) return num * 7;
  if (m.includes("month")) return num * 30;
  if (m.includes("year")) return num * 365;
  return 9999;
};

/** Sort an array of milestone labels chronologically (earliest first). */
export const sortMilestones = (milestones) =>
  milestones.slice().sort((a, b) => getMilestoneDays(a) - getMilestoneDays(b));

/**
 * Type of the result of {@link validateVaccinationInput}.
 * @typedef {Object} ValidationResult
 * @property {boolean} valid - true when the input passes all rules.
 * @property {string} [message] - the error message when valid is false.
 */

/**
 * Validate a "mark as vaccinated" submission against the documented backend rules.
 *
 * @param {Object} params
 * @param {string|Object} [params.administeredDay] - the chosen date (dayjs or ISO).
 * @param {string} [params.dueDate] - the dose's scheduled due date (ISO YYYY-MM-DD).
 * @param {string} [params.batch] - batch number; must be >= 4 chars when provided.
 * @param {number|null} [params.resolvedManufacturerId]
 * @param {number|null} [params.resolvedBrandId]
 * @param {Array} [params.brandsList] - list of brands (each with id + manufacturer).
 * @returns {ValidationResult}
 */
export const validateVaccinationInput = (firstArg, secondArg) => {
  let status = "vaccinated";
  let batch = "";
  let resolvedManufacturerId = null;
  let resolvedBrandId = null;
  let brandsList = [];

  if (typeof firstArg === "object" && firstArg !== null) {
    status = firstArg.status || "vaccinated";
    batch = firstArg.batch;
    resolvedManufacturerId = firstArg.resolvedManufacturerId;
    resolvedBrandId = firstArg.resolvedBrandId;
    brandsList = firstArg.brandsList || [];
  } else {
    status = firstArg || "vaccinated";
    batch = secondArg;
  }

  // If status is not vaccinated (e.g. missed, due, overdue, not_started), batch is not required
  if (status !== "vaccinated") {
    return { valid: true, message: "" };
  }

  const cleanBatch = String(batch || "").trim();
  if (!cleanBatch) {
    return {
      valid: false,
      message: "Please enter a batch number (minimum 4 characters).",
    };
  }
  if (cleanBatch.length < 4) {
    return {
      valid: false,
      message: "Batch number must be at least 4 characters long (e.g. BAT-001).",
    };
  }
  if (resolvedManufacturerId && resolvedBrandId && brandsList.length > 0) {
    const selectedBrand = brandsList.find((b) => Number(b.id) === Number(resolvedBrandId));
    const belongsToMfr =
      !selectedBrand ||
      !selectedBrand.manufacturer ||
      Number(selectedBrand.manufacturer) === Number(resolvedManufacturerId) ||
      (typeof selectedBrand.manufacturer === "object" && Number(selectedBrand.manufacturer.id) === Number(resolvedManufacturerId));
    if (!belongsToMfr) {
      return {
        valid: false,
        message: "Selected brand does not belong to the selected manufacturer.",
      };
    }
  }
  return { valid: true, message: "" };
};

/** Resolve a manufacturer/brand name (or numeric id) to its backend id, or null. */
export const resolveIdFromList = (value, list, nameKey = "name") => {
  if (typeof value === "number") return value;
  if (typeof value === "string") {
    const match = list.find(
      (item) =>
        (item[nameKey] || item.m_name || "").toLowerCase() ===
        value.toLowerCase() || String(item.id) === value
    );
    return match ? match.id : null;
  }
  return null;
};

/** Standard Route options matching Backend V3 specification */
export const VACCINATION_ROUTES = [
  { label: "Intramuscular (IM)", value: "IM" },
  { label: "Subcutaneous (SC)", value: "SC" },
  { label: "Intradermal (ID)", value: "ID" },
  { label: "Oral (ORAL)", value: "ORAL" },
  { label: "Nasal (NASAL)", value: "NASAL" },
];

/** Standard Site options matching Backend V3 specification */
export const VACCINATION_SITES = [
  { label: "Left Arm", value: "left_arm" },
  { label: "Right Arm", value: "right_arm" },
  { label: "Left Thigh", value: "left_thigh" },
  { label: "Right Thigh", value: "right_thigh" },
  { label: "Left Deltoid", value: "left_deltoid" },
  { label: "Right Deltoid", value: "right_deltoid" },
  { label: "Anterolateral Thigh", value: "anterolateral_thigh" },
  { label: "Mouth", value: "mouth" },
];

/**
 * Standard 12 Indian National Immunization Schedule (NIS) Vaccines
 * Provides complete baseline doses, sequence, milestone rules, routes, and sites.
 */
export const STANDARD_NIS_VACCINES_CATALOG = [
  {
    id: 1,
    name: "BCG Vaccine",
    short_name: "BCG",
    aliases: ["bcg", "bacillus calmette-guerin"],
    doses: [
      { sequence: 1, dose_name: "BCG Dose 1", age_type: "birth", age_value: 0, route: "ID", site: "left_arm" },
    ],
  },
  {
    id: 2,
    name: "Hepatitis B Vaccine",
    short_name: "HepB",
    aliases: ["hepb", "hepatitis b", "hep b"],
    doses: [
      { sequence: 1, dose_name: "HepB Birth Dose", age_type: "birth", age_value: 0, route: "IM", site: "left_thigh" },
      { sequence: 2, dose_name: "HepB Dose 1", age_type: "week", age_value: 6, route: "IM", site: "left_thigh" },
      { sequence: 3, dose_name: "HepB Dose 2", age_type: "week", age_value: 10, route: "IM", site: "left_thigh" },
      { sequence: 4, dose_name: "HepB Dose 3", age_type: "week", age_value: 14, route: "IM", site: "left_thigh" },
    ],
  },
  {
    id: 3,
    name: "Oral Polio Vaccine",
    short_name: "OPV",
    aliases: ["opv", "oral polio"],
    doses: [
      { sequence: 1, dose_name: "OPV 0 (Birth)", age_type: "birth", age_value: 0, route: "ORAL", site: "mouth" },
      { sequence: 2, dose_name: "OPV Dose 1", age_type: "week", age_value: 6, route: "ORAL", site: "mouth" },
      { sequence: 3, dose_name: "OPV Dose 2", age_type: "week", age_value: 10, route: "ORAL", site: "mouth" },
      { sequence: 4, dose_name: "OPV Dose 3", age_type: "week", age_value: 14, route: "ORAL", site: "mouth" },
      { sequence: 5, dose_name: "OPV Booster", age_type: "month", age_value: 16, route: "ORAL", site: "mouth" },
    ],
  },
  {
    id: 4,
    name: "Pentavalent Vaccine",
    short_name: "Penta",
    aliases: ["pentavalent", "penta", "dtpwphibhep"],
    doses: [
      { sequence: 1, dose_name: "Pentavalent Dose 1", age_type: "week", age_value: 6, route: "IM", site: "left_thigh" },
      { sequence: 2, dose_name: "Pentavalent Dose 2", age_type: "week", age_value: 10, route: "IM", site: "left_thigh" },
      { sequence: 3, dose_name: "Pentavalent Dose 3", age_type: "week", age_value: 14, route: "IM", site: "left_thigh" },
    ],
  },
  {
    id: 5,
    name: "Rotavirus Vaccine",
    short_name: "RV",
    aliases: ["rotavirus", "rv", "rota"],
    doses: [
      { sequence: 1, dose_name: "Rotavirus Dose 1", age_type: "week", age_value: 6, route: "ORAL", site: "mouth" },
      { sequence: 2, dose_name: "Rotavirus Dose 2", age_type: "week", age_value: 10, route: "ORAL", site: "mouth" },
      { sequence: 3, dose_name: "Rotavirus Dose 3", age_type: "week", age_value: 14, route: "ORAL", site: "mouth" },
    ],
  },
  {
    id: 6,
    name: "Fractional Inactivated Polio Vaccine",
    short_name: "fIPV",
    aliases: ["fipv", "ipv", "inactivated polio"],
    doses: [
      { sequence: 1, dose_name: "fIPV Dose 1", age_type: "week", age_value: 6, route: "ID", site: "right_arm" },
      { sequence: 2, dose_name: "fIPV Dose 2", age_type: "week", age_value: 14, route: "ID", site: "right_arm" },
    ],
  },
  {
    id: 7,
    name: "Pneumococcal Conjugate Vaccine",
    short_name: "PCV",
    aliases: ["pcv", "pneumococcal"],
    doses: [
      { sequence: 1, dose_name: "PCV Dose 1", age_type: "week", age_value: 6, route: "IM", site: "right_thigh" },
      { sequence: 2, dose_name: "PCV Dose 2", age_type: "week", age_value: 14, route: "IM", site: "right_thigh" },
      { sequence: 3, dose_name: "PCV Booster", age_type: "month", age_value: 9, route: "IM", site: "right_thigh" },
    ],
  },
  {
    id: 8,
    name: "Measles & Rubella Vaccine",
    short_name: "MR",
    aliases: ["mr", "measles", "rubella", "mmr"],
    doses: [
      { sequence: 1, dose_name: "MR Dose 1", age_type: "month", age_value: 9, route: "SC", site: "right_arm" },
      { sequence: 2, dose_name: "MR Dose 2", age_type: "month", age_value: 16, route: "SC", site: "right_arm" },
    ],
  },
  {
    id: 9,
    name: "Japanese Encephalitis Vaccine",
    short_name: "JE",
    aliases: ["je", "japanese encephalitis"],
    doses: [
      { sequence: 1, dose_name: "JE Dose 1", age_type: "month", age_value: 9, route: "SC", site: "left_arm" },
      { sequence: 2, dose_name: "JE Dose 2", age_type: "month", age_value: 16, route: "SC", site: "left_arm" },
    ],
  },
  {
    id: 10,
    name: "DPT Vaccine",
    short_name: "DPT",
    aliases: ["dpt", "dpt booster", "triple antigen"],
    doses: [
      { sequence: 1, dose_name: "DPT Booster 1", age_type: "month", age_value: 16, route: "IM", site: "left_arm" },
      { sequence: 2, dose_name: "DPT Booster 2", age_type: "year", age_value: 5, route: "IM", site: "left_arm" },
    ],
  },
  {
    id: 11,
    name: "Tetanus & Adult Diphtheria",
    short_name: "Td",
    aliases: ["td", "tetanus", "tt", "tetanus toxoid"],
    doses: [
      { sequence: 1, dose_name: "Td Dose 1", age_type: "year", age_value: 10, route: "IM", site: "left_arm" },
      { sequence: 2, dose_name: "Td Dose 2", age_type: "year", age_value: 16, route: "IM", site: "left_arm" },
      { sequence: 3, dose_name: "Td (Carrying Mother)", age_type: "year", age_value: 18, route: "IM", site: "left_arm" },
    ],
  },
  {
    id: 12,
    name: "HPV Vaccine",
    short_name: "HPV",
    aliases: ["hpv", "human papillomavirus", "vitamin a", "gardasil", "cervavac"],
    doses: [
      { sequence: 1, dose_name: "HPV Dose 1", age_type: "year", age_value: 9, route: "IM", site: "left_arm" },
      { sequence: 2, dose_name: "HPV Dose 2", age_type: "year", age_value: 10, route: "IM", site: "left_arm" },
    ],
  },
];


