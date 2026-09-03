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
export const validateVaccinationInput = ({
  administeredDay,
  dueDate,
  batch,
  brand,
  resolvedManufacturerId,
  resolvedBrandId,
  brandsList = [],
}) => {
  const day = administeredDay ? dayjs(administeredDay) : dayjs();
  if (day.isAfter(dayjs(), "day")) {
    return {
      valid: false,
      message: "Administration date cannot be in the future.",
    };
  }
  if (dueDate && day.isBefore(dayjs(dueDate), "day")) {
    return {
      valid: false,
      message: `Vaccination date cannot be before the scheduled due date (${dayjs(
        dueDate
      ).format("DD MMM YYYY")}).`,
    };
  }
  if (!batch || String(batch).trim().length === 0) {
    return {
      valid: false,
      message: "Please enter a batch number.",
    };
  }
  if (String(batch).trim().length < 4) {
    return {
      valid: false,
      message: "Batch number must be at least 4 characters long.",
    };
  }
  if (!brand && !resolvedBrandId) {
    return {
      valid: false,
      message: "Please select or enter the vaccine brand.",
    };
  }
  if (resolvedManufacturerId && resolvedBrandId) {
    const selectedBrand = brandsList.find((b) => b.id === resolvedBrandId);
    const belongsToMfr =
      !selectedBrand ||
      !selectedBrand.manufacturer ||
      selectedBrand.manufacturer === resolvedManufacturerId;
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
