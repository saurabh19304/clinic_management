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

