import {
  Button,
  Input,
  Select,
  Skeleton,
  Tooltip,
  Popover,
  Tag,
  Empty,
  message,
  DatePicker,
  Spin,
} from "antd";
import "./index.css";
import { MoreOutlined, CloseOutlined } from "@ant-design/icons";
import axios from "axios";
import React, { useEffect, useRef, useState, useCallback, useMemo } from "react";
import dayjs from "dayjs";
import { useData } from "../../../../context/data-context";
import {
  DeleteOutlined,
  PlusCircleOutlined,
  CaretDownOutlined,
  EditOutlined,
  BulbOutlined,
  CheckCircleFilled,
  CheckOutlined,
} from "@ant-design/icons";
import HighlightedText from "../components/HighlightedText";
import { addDosageFieldValue } from "../../../services/dosageFieldService";
import { PlusOutlined } from "@ant-design/icons";
import {
  fetchMedicineSettingCached,
  invalidateMedicineSettingCache,
  deleteMedicineSetting,
} from "../components/medicineSettingsCache";
import {
  saveMedicineNote,
  searchMedicineNotes,
  deleteMedicineNote,
} from "../../../components/EMR/Medicines/api";
import { formatFrequencyWithEmDash, resolveDosageFrequency } from "../../../utils/dosageFrequencyHelper";
import {
  calculateDoctorConfidenceScore,
  recordDoctorOptionUsage,
  subscribeToDoctorUsage,
} from "../../../utils/doctorUsageConfidence";

const { Option } = Select;

// /apiV1/dosage/ and /apiV1/dosage-recommendations/ are wired with ML per-field confidence on backend
let isDosageRecommendationsSupported = true;
let lastDosage404Time = 0;
const DOSAGE_RETRY_INTERVAL_MS = 60000;
let isDosageCheckInProgress = false; // prevents race: multiple medicine rows firing before first 404 lands
let hasLoggedDosage404 = false;

const normalizeDurationTypeValue = (val) => {
  if (!val) return undefined;
  let s = String(val).trim();
  s = s.replace(/\b(\w+)\b(?:\s+\1\b)+/gi, '$1').trim().toLowerCase();
  if (/^\d+$/.test(s)) return undefined;
  if (s === "days" || s === "day" || s === "daily") return "Days";
  if (s === "weeks" || s === "week" || s === "weekly") return "Weeks";
  if (s === "months" || s === "month" || s === "monthly") return "Months";
  if (s === "years" || s === "year" || s === "yearly") return "Years";
  if (s === "hours" || s === "hour" || s === "hourly") return "Hours";
  return val.charAt(0).toUpperCase() + val.slice(1);
};

const formatDurationLabel = (value) => {
  if (!value) return value;
  let normalized = value.toString().trim();
  normalized = normalized.replace(/\b(\w+)\b(?:\s+\1\b)+/gi, '$1').trim();
  const lower = normalized.toLowerCase();
  if (/^\d+$/.test(lower)) return "";
  if (lower === "days" || lower === "day" || lower === "daily") return "Days";
  if (lower === "weeks" || lower === "week" || lower === "weekly") return "Weeks";
  if (lower === "months" || lower === "month" || lower === "monthly") return "Months";
  if (lower === "years" || lower === "year" || lower === "yearly") return "Years";
  if (lower === "hours" || lower === "hour" || lower === "hourly") return "Hours";
  return normalized.charAt(0).toUpperCase() + normalized.slice(1);
};

const routedata = [
  { id: 1, label: "Oral" },
  { id: 2, label: "Sublingual" },
  { id: 3, label: "Buccal" },
  { id: 4, label: "Topical" },
  { id: 5, label: "Transdermal" },
  { id: 6, label: "Inhalation" },
  { id: 7, label: "Nasal" },
  { id: 8, label: "Ophthalmic" },
  { id: 9, label: "Otic" },
  { id: 10, label: "Rectal" },
  { id: 11, label: "Vaginal" },
  { id: 12, label: "Intravenous (IV)" },
  { id: 13, label: "Intramuscular (IM)" },
  { id: 14, label: "Subcutaneous (SC)" },
  { id: 15, label: "Intradermal (ID)" },
  { id: 16, label: "Intrathecal" },
  { id: 17, label: "Intraosseous (IO)" },
  { id: 18, label: "Epidural" },
  { id: 19, label: "Intra-articular" },
  { id: 20, label: "Intraperitoneal" },
  { id: 21, label: "Intravesical" },
  { id: 22, label: "Urethral" },
  { id: 23, label: "Implant" },
  { id: 24, label: "Irrigation" },
  { id: 25, label: "Dental" },
  { id: 26, label: "Mucosal" },
  { id: 27, label: "Nebulization" },
  { id: 28, label: "Endotracheal" },
  { id: 29, label: "Percutaneous" },
  { id: 30, label: "Intranasal Spray" },
];

const mapPredictedType = (predictedType, options) => {
  if (!predictedType || typeof predictedType !== "string") return predictedType;
  const clean = predictedType.toLowerCase().trim();
  const opts = Array.isArray(options) ? options : [];

  const directMatch = opts.find(
    (opt) => typeof opt === "string" && opt.toLowerCase() === clean,
  );
  if (directMatch) return directMatch;

  if (clean.includes("tablet") || clean === "tab") return "TAB";
  if (clean.includes("capsule") || clean === "cap") return "CAP";
  if (clean.includes("syrup") || clean === "syp") return "SYP";
  if (clean.includes("injection") || clean === "inj") return "INJ";
  if (clean.includes("drop") || clean === "drops") return "DROP";
  if (clean.includes("ointment") || clean === "oint") return "OINT";
  if (clean.includes("cream")) return "CREAM";
  if (clean.includes("gel")) return "GEL";
  if (clean.includes("lotion")) return "LOTION";
  if (clean.includes("powder")) return "POWDER";
  if (clean.includes("spray")) return "SPRAY";
  if (clean.includes("solution") || clean === "sol") return "SOL";
  if (clean.includes("suspension") || clean === "susp") return "SUSP";

  const partialMatch = opts.find((opt) => {
    if (typeof opt !== "string") return false;
    const optClean = opt.toLowerCase();
    return clean.includes(optClean) || optClean.includes(clean);
  });
  if (partialMatch) return partialMatch;

  return predictedType;
};

const mapPredictedInstruction = (inst, choices) => {
  if (!inst || typeof inst !== "string") return inst;
  const normalizedInst = inst.replace(/_/g, " ").toLowerCase().trim();
  const opts = Array.isArray(choices) ? choices : [];

  const matched = opts.find(
    (c) =>
      typeof c?.title === "string" &&
      c.title.toLowerCase().trim() === normalizedInst,
  );
  if (matched) return matched.title;

  return inst
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

const normalizeDosageFrequencyLabel = (value) => {
  if (!value) return value;
  const resolved = resolveDosageFrequency(value);
  return formatFrequencyWithEmDash(resolved);
};

const normalizeFrequencyForSearch = (str) => {
  if (!str) return "";
  return String(str)
    .toLowerCase()
    .replace(/\s*[-–—]\s*/g, "-")
    .replace(/\s+/g, " ")
    .trim();
};

// Global synchronized confidence store across all medicine rows
const globalDosageConfidenceRegistry = {
  frequency: new Map(),
  instruction: new Map(),
  durationType: new Map(),
  duration: new Map(),
  quantity: new Map(),
  route: new Map(),
};

// Baseline clinical confidence scores for standard options (used only as fallback when doctor usage is 0)
const BASELINE_CONFIDENCE = {
  frequency: {
    "od": 0.38,
    "0-0-1-1": 0.37,
    "0–0–1–1": 0.37,
    "0011": 0.37,
    "1-0-0": 0.36,
    "1–0–0": 0.36,
    "100": 0.36,
    "tds": 0.35,
    "1-1-1": 0.35,
    "1–1–1": 0.35,
    "111": 0.35,
    "0-0-1": 0.34,
    "0–0–1": 0.34,
    "001": 0.34,
    "1-0-1": 0.33,
    "1–0–1": 0.33,
    "101": 0.33,
    "bd": 0.32,
    "hs": 0.30,
    "sos": 0.28,
    "stat": 0.25,
  },
  instruction: {
    "after_food": 0.38,
    "after food": 0.38,
    "before_food": 0.36,
    "before food": 0.36,
    "with_water": 0.35,
    "with water": 0.35,
    "at_night": 0.34,
    "at bedtime": 0.34,
    "day_afternoon": 0.32,
    "day afternoon": 0.32,
    "if_fever": 0.30,
    "fever": 0.30,
    "as_directed": 0.30,
    "as directed": 0.30,
    "sos": 0.28,
    "apply": 0.28,
  },
  durationType: {
    "days": 0.38,
    "daily": 0.38,
    "weeks": 0.35,
    "weekly": 0.35,
    "months": 0.30,
    "monthly": 0.30,
  },
  duration: {
    "3": 0.38,
    "5": 0.38,
    "7": 0.37,
    "10": 0.35,
    "14": 0.33,
    "15": 0.33,
    "30": 0.30,
    "1": 0.30,
    "2": 0.30,
  },
  route: {
    "oral": 0.38,
    "topical": 0.35,
    "iv": 0.32,
    "im": 0.30,
    "subcutaneous": 0.28,
  },
  type: {
    "tab": 0.38,
    "tablet": 0.38,
    "cap": 0.35,
    "capsule": 0.35,
    "syp": 0.32,
    "syrup": 0.32,
    "inj": 0.30,
    "injection": 0.30,
    "oint": 0.28,
    "ointment": 0.28,
    "drops": 0.28,
    "gel": 0.25,
    "pwdr": 0.25,
    "powder": 0.25,
    "inhaler": 0.25,
    "lotion": 0.25,
  },
  quantity: {
    "10": 0.38,
    "15": 0.36,
    "30": 0.35,
    "5": 0.34,
    "6": 0.33,
    "7": 0.32,
    "20": 0.30,
    "60": 0.30,
    "1": 0.25,
    "2": 0.25,
    "14": 0.25,
    "100": 0.25,
  },
  internalNotes: {
    "continue previous dose": 0.38,
    "monitor blood pressure": 0.36,
    "take with plenty of water": 0.35,
    "check liver enzymes": 0.32,
    "review after 1 week": 0.30,
    "follow renal diet": 0.28,
    "check fasting blood sugar": 0.28,
    "avoid alcohol": 0.25,
    "do not crush or chew": 0.25,
    "consult if symptoms persist": 0.25,
  },
};

const ML_BASE_FREQUENCY_CATALOG = [
  { id: "ml-base-freq-1", title: "OD", value: "OD", confidence_score: 0.38 },
  { id: "ml-base-freq-2", title: "0 — 0 — 1 — 1", value: "0 — 0 — 1 — 1", confidence_score: 0.37 },
  { id: "ml-base-freq-3", title: "1 — 0 — 0", value: "1 — 0 — 0", confidence_score: 0.36 },
  { id: "ml-base-freq-4", title: "TDS", value: "TDS", confidence_score: 0.35 },
  { id: "ml-base-freq-5", title: "1 — 1 — 1", value: "1 — 1 — 1", confidence_score: 0.34 },
  { id: "ml-base-freq-6", title: "0 — 0 — 1", value: "0 — 0 — 1", confidence_score: 0.33 },
  { id: "ml-base-freq-7", title: "1 — 0 — 1", value: "1 — 0 — 1", confidence_score: 0.32 },
  { id: "ml-base-freq-8", title: "BD", value: "BD", confidence_score: 0.31 },
  { id: "ml-base-freq-9", title: "HS", value: "HS", confidence_score: 0.30 },
  { id: "ml-base-freq-10", title: "SOS", value: "SOS", confidence_score: 0.28 },
  { id: "ml-base-freq-11", title: "0 — 1 — 0", value: "0 — 1 — 0", confidence_score: 0.28 },
  { id: "ml-base-freq-12", title: "1 — 1 — 0", value: "1 — 1 — 0", confidence_score: 0.28 },
  { id: "ml-base-freq-13", title: "0 — 1 — 1", value: "0 — 1 — 1", confidence_score: 0.27 },
  { id: "ml-base-freq-14", title: "QID", value: "QID", confidence_score: 0.27 },
  { id: "ml-base-freq-15", title: "1 — 0 — 0 — 1", value: "1 — 0 — 0 — 1", confidence_score: 0.26 },
  { id: "ml-base-freq-16", title: "0 — 1 — 0 — 1", value: "0 — 1 — 0 — 1", confidence_score: 0.26 },
  { id: "ml-base-freq-17", title: "1 — 1 — 1 — 1", value: "1 — 1 — 1 — 1", confidence_score: 0.25 },
  { id: "ml-base-freq-18", title: "STAT", value: "STAT", confidence_score: 0.25 },
  { id: "ml-base-freq-19", title: "Alternate Day", value: "Alternate Day", confidence_score: 0.25 },
  { id: "ml-base-freq-20", title: "Once a Week", value: "Once a Week", confidence_score: 0.25 },
  { id: "ml-base-freq-21", title: "Twice a Week", value: "Twice a Week", confidence_score: 0.25 },
  { id: "ml-base-freq-22", title: "Thrice a Week", value: "Thrice a Week", confidence_score: 0.24 },
  { id: "ml-base-freq-23", title: "Every 4 Hours", value: "Every 4 Hours", confidence_score: 0.24 },
  { id: "ml-base-freq-24", title: "Every 6 Hours", value: "Every 6 Hours", confidence_score: 0.24 },
  { id: "ml-base-freq-25", title: "Every 8 Hours", value: "Every 8 Hours", confidence_score: 0.23 },
  { id: "ml-base-freq-26", title: "Every 12 Hours", value: "Every 12 Hours", confidence_score: 0.23 },
  { id: "ml-base-freq-27", title: "Before Sleep", value: "Before Sleep", confidence_score: 0.23 },
  { id: "ml-base-freq-28", title: "In the Morning", value: "In the Morning", confidence_score: 0.22 },
  { id: "ml-base-freq-29", title: "In the Evening", value: "In the Evening", confidence_score: 0.22 },
  { id: "ml-base-freq-30", title: "At Noon", value: "At Noon", confidence_score: 0.22 },
  { id: "ml-base-freq-31", title: "Weekly Once", value: "Weekly Once", confidence_score: 0.21 },
  { id: "ml-base-freq-32", title: "Monthly Once", value: "Monthly Once", confidence_score: 0.21 },
  { id: "ml-base-freq-33", title: "1 - 0 - 1 - 0", value: "1 - 0 - 1 - 0", confidence_score: 0.20 },
  { id: "ml-base-freq-34", title: "0 - 0 - 0 - 1", value: "0 - 0 - 0 - 1", confidence_score: 0.20 },
  { id: "ml-base-freq-35", title: "2 - 0 - 2", value: "2 - 0 - 2", confidence_score: 0.20 },
];

const ML_BASE_INSTRUCTION_CATALOG = [
  { id: "ml-base-inst-1", title: "After Food", value: "After Food", rawValue: "after_food", confidence_score: 0.98 },
  { id: "ml-base-inst-2", title: "Before Food", value: "Before Food", rawValue: "before_food", confidence_score: 0.96 },
  { id: "ml-base-inst-3", title: "With Warm Water", value: "With Warm Water", rawValue: "with_water", confidence_score: 0.94 },
  { id: "ml-base-inst-4", title: "Empty Stomach", value: "Empty Stomach", rawValue: "empty_stomach", confidence_score: 0.92 },
  { id: "ml-base-inst-5", title: "At Bedtime", value: "At Bedtime", rawValue: "at_night", confidence_score: 0.90 },
  { id: "ml-base-inst-6", title: "Day Afternoon", value: "Day Afternoon", rawValue: "day_afternoon", confidence_score: 0.88 },
  { id: "ml-base-inst-7", title: "If Fever", value: "If Fever", rawValue: "if_fever", confidence_score: 0.86 },
  { id: "ml-base-inst-8", title: "As Directed", value: "As Directed", rawValue: "as_directed", confidence_score: 0.84 },
  { id: "ml-base-inst-9", title: "Apply Gently", value: "Apply Gently", rawValue: "apply", confidence_score: 0.82 },
  { id: "ml-base-inst-10", title: "SOS", value: "SOS", rawValue: "sos", confidence_score: 0.80 },
  { id: "ml-base-inst-11", title: "With Milk", value: "With Milk", rawValue: "with_milk", confidence_score: 0.78 },
  { id: "ml-base-inst-12", title: "With Food", value: "With Food", rawValue: "with_food", confidence_score: 0.76 },
  { id: "ml-base-inst-13", title: "After Breakfast", value: "After Breakfast", rawValue: "after_breakfast", confidence_score: 0.75 },
  { id: "ml-base-inst-14", title: "After Lunch", value: "After Lunch", rawValue: "after_lunch", confidence_score: 0.73 },
  { id: "ml-base-inst-15", title: "After Dinner", value: "After Dinner", rawValue: "after_dinner", confidence_score: 0.71 },
  { id: "ml-base-inst-16", title: "Before Breakfast", value: "Before Breakfast", rawValue: "before_breakfast", confidence_score: 0.70 },
  { id: "ml-base-inst-17", title: "Before Dinner", value: "Before Dinner", rawValue: "before_dinner", confidence_score: 0.68 },
  { id: "ml-base-inst-18", title: "Empty Stomach in Morning", value: "Empty Stomach in Morning", rawValue: "empty_stomach_morning", confidence_score: 0.67 },
  { id: "ml-base-inst-19", title: "Do Not Swallow", value: "Do Not Swallow", rawValue: "do_not_swallow", confidence_score: 0.65 },
  { id: "ml-base-inst-20", title: "Chew Properly", value: "Chew Properly", rawValue: "chew_properly", confidence_score: 0.64 },
  { id: "ml-base-inst-21", title: "Dissolve in Water", value: "Dissolve in Water", rawValue: "dissolve_in_water", confidence_score: 0.62 },
  { id: "ml-base-inst-22", title: "Apply Locally", value: "Apply Locally", rawValue: "apply_locally", confidence_score: 0.60 },
  { id: "ml-base-inst-23", title: "Gargle Twice Daily", value: "Gargle Twice Daily", rawValue: "gargle_twice_daily", confidence_score: 0.58 },
  { id: "ml-base-inst-24", title: "Apply Thin Layer", value: "Apply Thin Layer", rawValue: "apply_thin_layer", confidence_score: 0.57 },
  { id: "ml-base-inst-25", title: "Shake Well Before Use", value: "Shake Well Before Use", rawValue: "shake_well_before_use", confidence_score: 0.55 },
  { id: "ml-base-inst-26", title: "Avoid Sunlight After Applying", value: "Avoid Sunlight After Applying", rawValue: "avoid_sunlight_after_applying", confidence_score: 0.54 },
  { id: "ml-base-inst-27", title: "Take with Plenty of Fluids", value: "Take with Plenty of Fluids", rawValue: "take_with_plenty_of_fluids", confidence_score: 0.52 },
  { id: "ml-base-inst-28", title: "For External Use Only", value: "For External Use Only", rawValue: "for_external_use_only", confidence_score: 0.50 },
  { id: "ml-base-inst-29", title: "Instill 2 Drops in Each Eye", value: "Instill 2 Drops in Each Eye", rawValue: "instill_2_drops_each_eye", confidence_score: 0.48 },
  { id: "ml-base-inst-30", title: "Instill 2 Drops in Each Ear", value: "Instill 2 Drops in Each Ear", rawValue: "instill_2_drops_each_ear", confidence_score: 0.46 },
  { id: "ml-base-inst-31", title: "Inhale Deeply", value: "Inhale Deeply", rawValue: "inhale_deeply", confidence_score: 0.45 },
  { id: "ml-base-inst-32", title: "Swallow Whole", value: "Swallow Whole", rawValue: "swallow_whole", confidence_score: 0.43 },
  { id: "ml-base-inst-33", title: "Do Not Crush or Chew", value: "Do Not Crush or Chew", rawValue: "do_not_crush_chew", confidence_score: 0.42 },
  { id: "ml-base-inst-34", title: "Rinse Mouth After Use", value: "Rinse Mouth After Use", rawValue: "rinse_mouth_after_use", confidence_score: 0.40 },
  { id: "ml-base-inst-35", title: "Take 30 Mins Before Meals", value: "Take 30 Mins Before Meals", rawValue: "take_30_mins_before_meals", confidence_score: 0.38 },
];

const ML_BASE_DURATION_TYPE_CATALOG = [
  { id: "ml-base-dtype-1", title: "Days", value: "Days", rawValue: "Days", confidence_score: 0.98 },
  { id: "ml-base-dtype-2", title: "Weeks", value: "Weeks", rawValue: "Weeks", confidence_score: 0.95 },
  { id: "ml-base-dtype-3", title: "Months", value: "Months", rawValue: "Months", confidence_score: 0.90 },
  { id: "ml-base-dtype-4", title: "Years", value: "Years", rawValue: "Years", confidence_score: 0.85 },
  { id: "ml-base-dtype-10", title: "Hours", value: "Hours", rawValue: "Hours", confidence_score: 0.68 },
  { id: "ml-base-dtype-8", title: "Doses", value: "Doses", rawValue: "Doses", confidence_score: 0.74 },
  { id: "ml-base-dtype-9", title: "Cycles", value: "Cycles", rawValue: "Cycles", confidence_score: 0.71 },
  { id: "ml-base-dtype-11", title: "Courses", value: "Courses", rawValue: "Courses", confidence_score: 0.65 },
  { id: "ml-base-dtype-12", title: "Sessions", value: "Sessions", rawValue: "Sessions", confidence_score: 0.62 },
  { id: "ml-base-dtype-13", title: "Times", value: "Times", rawValue: "Times", confidence_score: 0.60 },
  { id: "ml-base-dtype-14", title: "Bottles", value: "Bottles", rawValue: "Bottles", confidence_score: 0.57 },
  { id: "ml-base-dtype-15", title: "Strips", value: "Strips", rawValue: "Strips", confidence_score: 0.55 },
  { id: "ml-base-dtype-16", title: "Packets", value: "Packets", rawValue: "Packets", confidence_score: 0.52 },
  { id: "ml-base-dtype-17", title: "Tubes", value: "tubes", rawValue: "tubes", confidence_score: 0.50 },
  { id: "ml-base-dtype-18", title: "Ampoules", value: "ampoules", rawValue: "ampoules", confidence_score: 0.47 },
  { id: "ml-base-dtype-19", title: "Vials", value: "vials", rawValue: "vials", confidence_score: 0.44 },
  { id: "ml-base-dtype-20", title: "Continuous", value: "continuous", rawValue: "continuous", confidence_score: 0.40 },
];

const ML_BASE_DURATION_CATALOG = [
  { id: "ml-base-dur-1", title: "3", value: 3, confidence_score: 0.98 },
  { id: "ml-base-dur-2", title: "5", value: 5, confidence_score: 0.96 },
  { id: "ml-base-dur-3", title: "7", value: 7, confidence_score: 0.94 },
  { id: "ml-base-dur-4", title: "10", value: 10, confidence_score: 0.92 },
  { id: "ml-base-dur-5", title: "14", value: 14, confidence_score: 0.90 },
  { id: "ml-base-dur-6", title: "15", value: 15, confidence_score: 0.88 },
  { id: "ml-base-dur-7", title: "30", value: 30, confidence_score: 0.86 },
  { id: "ml-base-dur-8", title: "1", value: 1, confidence_score: 0.84 },
  { id: "ml-base-dur-9", title: "2", value: 2, confidence_score: 0.82 },
  { id: "ml-base-dur-10", title: "4", value: 4, confidence_score: 0.80 },
  { id: "ml-base-dur-11", title: "6", value: 6, confidence_score: 0.78 },
  { id: "ml-base-dur-12", title: "8", value: 8, confidence_score: 0.76 },
  { id: "ml-base-dur-13", title: "9", value: 9, confidence_score: 0.74 },
  { id: "ml-base-dur-14", title: "12", value: 12, confidence_score: 0.72 },
  { id: "ml-base-dur-15", title: "20", value: 20, confidence_score: 0.70 },
  { id: "ml-base-dur-16", title: "21", value: 21, confidence_score: 0.68 },
  { id: "ml-base-dur-17", title: "25", value: 25, confidence_score: 0.66 },
  { id: "ml-base-dur-18", title: "28", value: 28, confidence_score: 0.64 },
  { id: "ml-base-dur-19", title: "40", value: 40, confidence_score: 0.62 },
  { id: "ml-base-dur-20", title: "45", value: 45, confidence_score: 0.60 },
  { id: "ml-base-dur-21", title: "60", value: 60, confidence_score: 0.58 },
  { id: "ml-base-dur-22", title: "75", value: 75, confidence_score: 0.56 },
  { id: "ml-base-dur-23", title: "90", value: 90, confidence_score: 0.54 },
  { id: "ml-base-dur-24", title: "100", value: 100, confidence_score: 0.52 },
  { id: "ml-base-dur-25", title: "120", value: 120, confidence_score: 0.50 },
  { id: "ml-base-dur-26", title: "180", value: 180, confidence_score: 0.48 },
  { id: "ml-base-dur-27", title: "365", value: 365, confidence_score: 0.46 },
  { id: "ml-base-dur-28", title: "16", value: 16, confidence_score: 0.44 },
  { id: "ml-base-dur-29", title: "18", value: 18, confidence_score: 0.42 },
  { id: "ml-base-dur-30", title: "24", value: 24, confidence_score: 0.40 },
  { id: "ml-base-dur-31", title: "35", value: 35, confidence_score: 0.38 },
  { id: "ml-base-dur-32", title: "50", value: 50, confidence_score: 0.36 },
  { id: "ml-base-dur-33", title: "70", value: 70, confidence_score: 0.34 },
  { id: "ml-base-dur-34", title: "80", value: 80, confidence_score: 0.32 },
  { id: "ml-base-dur-35", title: "150", value: 150, confidence_score: 0.30 },
];

const ML_BASE_TYPE_CATALOG = [
  { id: "ml-base-type-1", title: "TAB", value: "TAB", confidence_score: 0.98 },
  { id: "ml-base-type-2", title: "CAP", value: "CAP", confidence_score: 0.95 },
  { id: "ml-base-type-3", title: "SYP", value: "SYP", confidence_score: 0.93 },
  { id: "ml-base-type-4", title: "INJ", value: "INJ", confidence_score: 0.90 },
  { id: "ml-base-type-5", title: "OINT", value: "OINT", confidence_score: 0.88 },
  { id: "ml-base-type-6", title: "DROPS", value: "DROPS", confidence_score: 0.85 },
  { id: "ml-base-type-7", title: "GEL", value: "GEL", confidence_score: 0.82 },
  { id: "ml-base-type-8", title: "PWDR", value: "PWDR", confidence_score: 0.80 },
  { id: "ml-base-type-9", title: "INHALER", value: "INHALER", confidence_score: 0.78 },
  { id: "ml-base-type-10", title: "LOTION", value: "LOTION", confidence_score: 0.76 },
  { id: "ml-base-type-11", title: "CREAM", value: "CREAM", confidence_score: 0.74 },
  { id: "ml-base-type-12", title: "SOL", value: "SOL", confidence_score: 0.72 },
  { id: "ml-base-type-13", title: "SUSP", value: "SUSP", confidence_score: 0.70 },
  { id: "ml-base-type-14", title: "SPRAY", value: "SPRAY", confidence_score: 0.68 },
  { id: "ml-base-type-15", title: "RESPULES", value: "RESPULES", confidence_score: 0.65 },
  { id: "ml-base-type-16", title: "SACHET", value: "SACHET", confidence_score: 0.62 },
  { id: "ml-base-type-17", title: "PATCH", value: "PATCH", confidence_score: 0.60 },
  { id: "ml-base-type-18", title: "SUPPOSITORY", value: "SUPPOSITORY", confidence_score: 0.58 },
  { id: "ml-base-type-19", title: "EMULSION", value: "EMULSION", confidence_score: 0.55 },
  { id: "ml-base-type-20", title: "ENEMA", value: "ENEMA", confidence_score: 0.52 },
  { id: "ml-base-type-21", title: "LINIMENT", value: "LINIMENT", confidence_score: 0.50 },
  { id: "ml-base-type-22", title: "LOZENGE", value: "LOZENGE", confidence_score: 0.48 },
  { id: "ml-base-type-23", title: "MOUTHWASH", value: "MOUTHWASH", confidence_score: 0.45 },
  { id: "ml-base-type-24", title: "PAINT", value: "PAINT", confidence_score: 0.42 },
  { id: "ml-base-type-25", title: "PASTE", value: "PASTE", confidence_score: 0.40 },
];

const ML_BASE_ROUTE_CATALOG = [
  { id: "ml-base-route-1", title: "Oral", value: "Oral", label: "Oral", confidence_score: 0.98 },
  { id: "ml-base-route-2", title: "Topical", value: "Topical", label: "Topical", confidence_score: 0.96 },
  { id: "ml-base-route-3", title: "Intravenous (IV)", value: "Intravenous (IV)", label: "Intravenous (IV)", confidence_score: 0.94 },
  { id: "ml-base-route-4", title: "Intramuscular (IM)", value: "Intramuscular (IM)", label: "Intramuscular (IM)", confidence_score: 0.92 },
  { id: "ml-base-route-5", title: "Subcutaneous (SC)", value: "Subcutaneous (SC)", label: "Subcutaneous (SC)", confidence_score: 0.90 },
  { id: "ml-base-route-6", title: "Sublingual", value: "Sublingual", label: "Sublingual", confidence_score: 0.88 },
  { id: "ml-base-route-7", title: "Inhalation", value: "Inhalation", label: "Inhalation", confidence_score: 0.86 },
  { id: "ml-base-route-8", title: "Nasal", value: "Nasal", label: "Nasal", confidence_score: 0.84 },
  { id: "ml-base-route-9", title: "Ophthalmic", value: "Ophthalmic", label: "Ophthalmic", confidence_score: 0.82 },
  { id: "ml-base-route-10", title: "Otic", value: "Otic", label: "Otic", confidence_score: 0.80 },
  { id: "ml-base-route-11", title: "Rectal", value: "Rectal", label: "Rectal", confidence_score: 0.78 },
  { id: "ml-base-route-12", title: "Vaginal", value: "Vaginal", label: "Vaginal", confidence_score: 0.76 },
  { id: "ml-base-route-13", title: "Intradermal (ID)", value: "Intradermal (ID)", label: "Intradermal (ID)", confidence_score: 0.74 },
  { id: "ml-base-route-14", title: "Intrathecal", value: "Intrathecal", label: "Intrathecal", confidence_score: 0.72 },
  { id: "ml-base-route-15", title: "Intraosseous (IO)", value: "Intraosseous (IO)", label: "Intraosseous (IO)", confidence_score: 0.70 },
  { id: "ml-base-route-16", title: "Epidural", value: "Epidural", label: "Epidural", confidence_score: 0.68 },
  { id: "ml-base-route-17", title: "Intra-articular", value: "Intra-articular", label: "Intra-articular", confidence_score: 0.66 },
  { id: "ml-base-route-18", title: "Intraperitoneal", value: "Intraperitoneal", label: "Intraperitoneal", confidence_score: 0.64 },
  { id: "ml-base-route-19", title: "Intravesical", value: "Intravesical", label: "Intravesical", confidence_score: 0.62 },
  { id: "ml-base-route-20", title: "Urethral", value: "Urethral", label: "Urethral", confidence_score: 0.60 },
  { id: "ml-base-route-21", title: "Implant", value: "Implant", label: "Implant", confidence_score: 0.58 },
  { id: "ml-base-route-22", title: "Irrigation", value: "Irrigation", label: "Irrigation", confidence_score: 0.56 },
  { id: "ml-base-route-23", title: "Dental", value: "Dental", label: "Dental", confidence_score: 0.54 },
  { id: "ml-base-route-24", title: "Mucosal", value: "Mucosal", label: "Mucosal", confidence_score: 0.52 },
  { id: "ml-base-route-25", title: "Nebulization", value: "Nebulization", label: "Nebulization", confidence_score: 0.50 },
  { id: "ml-base-route-26", title: "Endotracheal", value: "Endotracheal", label: "Endotracheal", confidence_score: 0.48 },
  { id: "ml-base-route-27", title: "Percutaneous", value: "Percutaneous", label: "Percutaneous", confidence_score: 0.46 },
  { id: "ml-base-route-28", title: "Intranasal Spray", value: "Intranasal Spray", label: "Intranasal Spray", confidence_score: 0.44 },
  { id: "ml-base-route-29", title: "Buccal", value: "Buccal", label: "Buccal", confidence_score: 0.42 },
  { id: "ml-base-route-30", title: "Transdermal", value: "Transdermal", label: "Transdermal", confidence_score: 0.40 },
  { id: "ml-base-route-31", title: "Cutaneous", value: "Cutaneous", label: "Cutaneous", confidence_score: 0.38 },
  { id: "ml-base-route-32", title: "Per Rectum", value: "Per Rectum", label: "Per Rectum", confidence_score: 0.36 },
  { id: "ml-base-route-33", title: "Local Infiltration", value: "Local Infiltration", label: "Local Infiltration", confidence_score: 0.34 },
  { id: "ml-base-route-34", title: "Ocular", value: "Ocular", label: "Ocular", confidence_score: 0.32 },
  { id: "ml-base-route-35", title: "Intravitreal", value: "Intravitreal", label: "Intravitreal", confidence_score: 0.30 },
];

const ML_BASE_INTERNAL_NOTES_CATALOG = [
  { id: "ml-base-note-1", title: "Continue previous dose", note: "Continue previous dose", label: "Continue previous dose", value: "Continue previous dose", confidence_score: 0.98 },
  { id: "ml-base-note-2", title: "Monitor blood pressure", note: "Monitor blood pressure", label: "Monitor blood pressure", value: "Monitor blood pressure", confidence_score: 0.96 },
  { id: "ml-base-note-3", title: "Take with plenty of water", note: "Take with plenty of water", label: "Take with plenty of water", value: "Take with plenty of water", confidence_score: 0.94 },
  { id: "ml-base-note-4", title: "Check liver enzymes", note: "Check liver enzymes", label: "Check liver enzymes", value: "Check liver enzymes", confidence_score: 0.92 },
  { id: "ml-base-note-5", title: "Review after 1 week", note: "Review after 1 week", label: "Review after 1 week", value: "Review after 1 week", confidence_score: 0.90 },
  { id: "ml-base-note-6", title: "Follow renal diet", note: "Follow renal diet", label: "Follow renal diet", value: "Follow renal diet", confidence_score: 0.88 },
  { id: "ml-base-note-7", title: "Check fasting blood sugar", note: "Check fasting blood sugar", label: "Check fasting blood sugar", value: "Check fasting blood sugar", confidence_score: 0.86 },
  { id: "ml-base-note-8", title: "Avoid alcohol", note: "Avoid alcohol", label: "Avoid alcohol", value: "Avoid alcohol", confidence_score: 0.84 },
  { id: "ml-base-note-9", title: "Do not crush or chew", note: "Do not crush or chew", label: "Do not crush or chew", value: "Do not crush or chew", confidence_score: 0.82 },
  { id: "ml-base-note-10", title: "Consult if symptoms persist", note: "Consult if symptoms persist", label: "Consult if symptoms persist", value: "Consult if symptoms persist", confidence_score: 0.80 },
  { id: "ml-base-note-11", title: "Review after 3 days", note: "Review after 3 days", label: "Review after 3 days", value: "Review after 3 days", confidence_score: 0.78 },
  { id: "ml-base-note-12", title: "Review after 5 days", note: "Review after 5 days", label: "Review after 5 days", value: "Review after 5 days", confidence_score: 0.76 },
  { id: "ml-base-note-13", title: "Review after 2 weeks", note: "Review after 2 weeks", label: "Review after 2 weeks", value: "Review after 2 weeks", confidence_score: 0.74 },
  { id: "ml-base-note-14", title: "Review after 1 month", note: "Review after 1 month", label: "Review after 1 month", value: "Review after 1 month", confidence_score: 0.72 },
  { id: "ml-base-note-15", title: "Monitor serum creatinine", note: "Monitor serum creatinine", label: "Monitor serum creatinine", value: "Monitor serum creatinine", confidence_score: 0.70 },
  { id: "ml-base-note-16", title: "Monitor CBC & platelets", note: "Monitor CBC & platelets", label: "Monitor CBC & platelets", value: "Monitor CBC & platelets", confidence_score: 0.68 },
  { id: "ml-base-note-17", title: "Check lipid profile", note: "Check lipid profile", label: "Check lipid profile", value: "Check lipid profile", confidence_score: 0.66 },
  { id: "ml-base-note-18", title: "Monitor ECG if palpitations", note: "Monitor ECG if palpitations", label: "Monitor ECG if palpitations", value: "Monitor ECG if palpitations", confidence_score: 0.64 },
  { id: "ml-base-note-19", title: "Stop if allergy occurs", note: "Stop if allergy occurs", label: "Stop if allergy occurs", value: "Stop if allergy occurs", confidence_score: 0.62 },
  { id: "ml-base-note-20", title: "Take after heavy meals", note: "Take after heavy meals", label: "Take after heavy meals", value: "Take after heavy meals", confidence_score: 0.60 },
  { id: "ml-base-note-21", title: "Strict glycemic control", note: "Strict glycemic control", label: "Strict glycemic control", value: "Strict glycemic control", confidence_score: 0.58 },
  { id: "ml-base-note-22", title: "Maintain adequate hydration", note: "Maintain adequate hydration", label: "Maintain adequate hydration", value: "Maintain adequate hydration", confidence_score: 0.56 },
  { id: "ml-base-note-23", title: "Avoid driving after intake", note: "Avoid driving after intake", label: "Avoid driving after intake", value: "Avoid driving after intake", confidence_score: 0.54 },
  { id: "ml-base-note-24", title: "Keep medicine refrigerated", note: "Keep medicine refrigerated", label: "Keep medicine refrigerated", value: "Keep medicine refrigerated", confidence_score: 0.52 },
  { id: "ml-base-note-25", title: "Protect from direct sunlight", note: "Protect from direct sunlight", label: "Protect from direct sunlight", value: "Protect from direct sunlight", confidence_score: 0.50 },
  { id: "ml-base-note-26", title: "Taper dose as advised", note: "Taper dose as advised", label: "Taper dose as advised", value: "Taper dose as advised", confidence_score: 0.48 },
  { id: "ml-base-note-27", title: "Do not discontinue abruptly", note: "Do not discontinue abruptly", label: "Do not discontinue abruptly", value: "Do not discontinue abruptly", confidence_score: 0.46 },
  { id: "ml-base-note-28", title: "Check thyroid profile (TSH)", note: "Check thyroid profile (TSH)", label: "Check thyroid profile (TSH)", value: "Check thyroid profile (TSH)", confidence_score: 0.44 },
  { id: "ml-base-note-29", title: "Report dizziness or drowsiness", note: "Report dizziness or drowsiness", label: "Report dizziness or drowsiness", value: "Report dizziness or drowsiness", confidence_score: 0.42 },
  { id: "ml-base-note-30", title: "Monitor potassium levels", note: "Monitor potassium levels", label: "Monitor potassium levels", value: "Monitor potassium levels", confidence_score: 0.40 },
  { id: "ml-base-note-31", title: "Take with antacid if heartburn occurs", note: "Take with antacid if heartburn occurs", label: "Take with antacid if heartburn occurs", value: "Take with antacid if heartburn occurs", confidence_score: 0.38 },
  { id: "ml-base-note-32", title: "Watch for skin rash", note: "Watch for skin rash", label: "Watch for skin rash", value: "Watch for skin rash", confidence_score: 0.36 },
  { id: "ml-base-note-33", title: "Check HbA1c in 3 months", note: "Check HbA1c in 3 months", label: "Check HbA1c in 3 months", value: "Check HbA1c in 3 months", confidence_score: 0.34 },
  { id: "ml-base-note-34", title: "Follow low sodium diet", note: "Follow low sodium diet", label: "Follow low sodium diet", value: "Follow low sodium diet", confidence_score: 0.32 },
  { id: "ml-base-note-35", title: "Avoid spicy foods", note: "Avoid spicy foods", label: "Avoid spicy foods", value: "Avoid spicy foods", confidence_score: 0.30 },
];

const ML_BASE_QUANTITY_CATALOG = [
  { id: "ml-base-qty-1", title: "10", value: 10, confidence_score: 0.98 },
  { id: "ml-base-qty-2", title: "15", value: 15, confidence_score: 0.96 },
  { id: "ml-base-qty-3", title: "30", value: 30, confidence_score: 0.94 },
  { id: "ml-base-qty-4", title: "5", value: 5, confidence_score: 0.92 },
  { id: "ml-base-qty-5", title: "6", value: 6, confidence_score: 0.90 },
  { id: "ml-base-qty-6", title: "7", value: 7, confidence_score: 0.88 },
  { id: "ml-base-qty-7", title: "20", value: 20, confidence_score: 0.86 },
  { id: "ml-base-qty-8", title: "60", value: 60, confidence_score: 0.84 },
  { id: "ml-base-qty-9", title: "1", value: 1, confidence_score: 0.82 },
  { id: "ml-base-qty-10", title: "2", value: 2, confidence_score: 0.80 },
  { id: "ml-base-qty-11", title: "3", value: 3, confidence_score: 0.78 },
  { id: "ml-base-qty-12", title: "4", value: 4, confidence_score: 0.76 },
  { id: "ml-base-qty-13", title: "8", value: 8, confidence_score: 0.74 },
  { id: "ml-base-qty-14", title: "9", value: 9, confidence_score: 0.72 },
  { id: "ml-base-qty-15", title: "12", value: 12, confidence_score: 0.70 },
  { id: "ml-base-qty-16", title: "14", value: 14, confidence_score: 0.68 },
  { id: "ml-base-qty-17", title: "16", value: 16, confidence_score: 0.66 },
  { id: "ml-base-qty-18", title: "21", value: 21, confidence_score: 0.64 },
  { id: "ml-base-qty-19", title: "24", value: 24, confidence_score: 0.62 },
  { id: "ml-base-qty-20", title: "25", value: 25, confidence_score: 0.60 },
  { id: "ml-base-qty-21", title: "28", value: 28, confidence_score: 0.58 },
  { id: "ml-base-qty-22", title: "35", value: 35, confidence_score: 0.56 },
  { id: "ml-base-qty-23", title: "40", value: 40, confidence_score: 0.54 },
  { id: "ml-base-qty-24", title: "45", value: 45, confidence_score: 0.52 },
  { id: "ml-base-qty-25", title: "50", value: 50, confidence_score: 0.50 },
  { id: "ml-base-qty-26", title: "70", value: 70, confidence_score: 0.48 },
  { id: "ml-base-qty-27", title: "75", value: 75, confidence_score: 0.46 },
  { id: "ml-base-qty-28", title: "80", value: 80, confidence_score: 0.44 },
  { id: "ml-base-qty-29", title: "90", value: 90, confidence_score: 0.42 },
  { id: "ml-base-qty-30", title: "100", value: 100, confidence_score: 0.40 },
  { id: "ml-base-qty-31", title: "120", value: 120, confidence_score: 0.38 },
  { id: "ml-base-qty-32", title: "150", value: 150, confidence_score: 0.36 },
  { id: "ml-base-qty-33", title: "180", value: 180, confidence_score: 0.34 },
  { id: "ml-base-qty-34", title: "200", value: 200, confidence_score: 0.32 },
  { id: "ml-base-qty-35", title: "300", value: 300, confidence_score: 0.30 },
];

const recordGlobalConfidence = (category, key, score) => {
  if (!key || score == null) return;
  const cleanKey = String(key).toLowerCase().trim();
  const map = globalDosageConfidenceRegistry[category];
  if (!map) return;
  const numScore = Number(score);
  if (isNaN(numScore)) return;
  const normalizedScore = numScore > 1 ? numScore / 100 : numScore;
  const current = map.get(cleanKey) || 0;
  if (normalizedScore > current) {
    map.set(cleanKey, normalizedScore);
  }
};

const getGlobalConfidence = (category, key) => {
  if (!key) return 0;
  const cleanKey = String(key).toLowerCase().trim();
  const map = globalDosageConfidenceRegistry[category];
  const registered = map ? map.get(cleanKey) : null;
  if (registered != null && registered > 0) {
    return Math.round(registered > 1 ? registered : registered * 100);
  }
  const baseline = BASELINE_CONFIDENCE[category]?.[cleanKey];
  if (baseline != null) {
    return Math.round(baseline * 100);
  }
  return 0;
};

// Score -> color bucket, used for both the confidence and match % tags
const scoreColor = (pct) => {
  if (pct === null || pct === undefined || isNaN(pct) || Number(pct) === 0) return "default";
  const n = Number(pct);
  if (n >= 80) return "green";
  if (n >= 55) return "gold";
  return "orange";
};

const normalizeStoreCategory = (cat) => {
  if (!cat) return 'dosage';
  const lower = String(cat).toLowerCase().replace(/[\s_-]+/g, '');
  if (lower.includes('freq') || lower.includes('dosage')) return 'dosage';
  if (lower.includes('instruct') || lower.includes('intake')) return 'instruction';
  if (lower.includes('durationtype')) return 'durationType';
  if (lower.includes('duration')) return 'duration';
  if (lower.includes('form') || lower.includes('type')) return 'type';
  if (lower.includes('qty') || lower.includes('quantity')) return 'quantity';
  if (lower.includes('note')) return 'internalNotes';
  if (lower.includes('route')) return 'route';
  return cat;
};

// Global synchronized choice and ML suggestion registry shared across ALL MedicineMetrics rows
const globalMedicineChoicesRegistry = {
  dosage: [],
  instruction: [],
  durationType: [],
  duration: [],
  quantity: [],
  type: [],
  internalNotes: [],
  route: [],
  deletedKeysSet: new Set(),
  mlSuggestions: {
    type: [],
    frequency: [],
    instruction: [],
    durationType: [],
    duration: [],
    daysRange: [],
    dose: [],
    doseUnit: [],
    quantity: [],
    route: [],
  },
  listeners: new Set(),
  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  },
  notify() {
    this.listeners.forEach((fn) => {
      try { fn(); } catch (e) { console.error(e); }
    });
  },
  isDeleted(field, value) {
    if (!value) return false;
    const cat = normalizeStoreCategory(field);
    const clean = String(value).trim().toLowerCase().replace(/[\s_-]+/g, '');
    return this.deletedKeysSet.has(`${cat}:${clean}`);
  },
  syncChoices(field, newItems) {
    if (!Array.isArray(newItems) || newItems.length === 0) return;
    const cat = normalizeStoreCategory(field);
    const current = this[cat] || [];
    let changed = false;
    newItems.forEach((item) => {
      const itemTitle = String(item?.title ?? item?.value ?? item?.note ?? item?.label ?? "").trim().toLowerCase();
      if (!itemTitle) return;
      const cleanNorm = itemTitle.replace(/[\s_-]+/g, '');
      if (this.deletedKeysSet.has(`${cat}:${cleanNorm}`)) return;
      const exists = current.some((x) => String(x?.title ?? x?.value ?? x?.note ?? x?.label ?? "").trim().toLowerCase() === itemTitle);
      if (!exists) {
        current.push(item);
        changed = true;
      }
    });
    if (changed) {
      this[cat] = current;
      this.notify();
    }
  },
  addChoice(field, item) {
    if (!item) return;
    const cat = normalizeStoreCategory(field);
    const current = this[cat] || [];
    const itemTitle = String(item?.title ?? item?.value ?? item?.note ?? item?.label ?? "").trim().toLowerCase();
    if (!itemTitle) return;
    const cleanNorm = itemTitle.replace(/[\s_-]+/g, '');
    this.deletedKeysSet.delete(`${cat}:${cleanNorm}`);
    const exists = current.some((x) => String(x?.title ?? x?.value ?? x?.note ?? x?.label ?? "").trim().toLowerCase() === itemTitle);
    if (!exists) {
      current.unshift(item);
      this[cat] = current;
    }
    this.notify();
  },
  removeChoice(field, item) {
    if (!item) return;
    const cat = normalizeStoreCategory(field);
    const current = this[cat] || [];
    const itemTitle = String(item?.title ?? item?.value ?? item?.note ?? item?.label ?? "").trim().toLowerCase();
    if (itemTitle) {
      const cleanNorm = itemTitle.replace(/[\s_-]+/g, '');
      this.deletedKeysSet.add(`${cat}:${cleanNorm}`);
    }
    this[cat] = current.filter((c) => {
      if (item.id != null && c.id != null && c.id === item.id) return false;
      const cTitle = String(c?.title ?? c?.value ?? c?.note ?? c?.label ?? "").trim().toLowerCase();
      if (cTitle && itemTitle && cTitle === itemTitle) return false;
      return true;
    });
    this.notify();
  },
  updateMlSuggestions(newMlMap) {
    if (!newMlMap) return;
    let changed = false;
    Object.keys(newMlMap).forEach((key) => {
      const items = newMlMap[key] || [];
      const currentList = this.mlSuggestions[key] || [];
      const cat = normalizeStoreCategory(key);
      items.forEach((newItem) => {
        const valStr = String(newItem?.value ?? newItem?.label ?? "").trim().toLowerCase();
        if (!valStr) return;
        const cleanNorm = valStr.replace(/[\s_-]+/g, '');
        if (this.deletedKeysSet.has(`${cat}:${cleanNorm}`)) return;
        const existing = currentList.find((x) => String(x?.value ?? x?.label ?? "").trim().toLowerCase() === valStr);
        if (existing) {
          if (newItem.confidence != null && newItem.confidence !== existing.confidence) {
            existing.confidence = newItem.confidence;
            changed = true;
          }
        } else {
          currentList.push(newItem);
          changed = true;
        }
      });
      this.mlSuggestions[key] = currentList;
    });
    if (changed) {
      this.notify();
    }
  },
};

function MedicineMetrics({
  medicine,
  prescription,
  setPrescription,
  index,
  handleRemovePrescrip,
  setRefreshMedicineCounter,
  refreshMedicineCounter,
  focusOnMedicineSearch = () => {},
  onDragReorder,
  onDragStart,
  onDragOver,
  onDrop,
  isDragOver,
  medicineTypeOptions = [],
  durationTypes = [],
  defaultDuration = "days",
  instructionOptions = [],
  visibleOptionalColumns = [],
  tableMinWidth = 1243,
}) {
  const dataValue = useData();

  const [globalStoreVersion, setGlobalStoreVersion] = useState(0);
  useEffect(() => {
    const unsub1 = globalMedicineChoicesRegistry.subscribe(() => setGlobalStoreVersion((v) => v + 1));
    const unsub2 = subscribeToDoctorUsage(() => setGlobalStoreVersion((v) => v + 1));
    return () => {
      if (typeof unsub1 === "function") unsub1();
      if (typeof unsub2 === "function") unsub2();
    };
  }, []);

  const [routeText, setRouteText] = useState("");
  const routeSearchInput = typeof routeText === "string" ? routeText : "";
  const [routeChoices, setRouteChoices] = useState([]);
  const [instructionChoices, setInstructionChoices] = useState([]);
  const [dosageChoices, setDosageChoices] = useState([]);
  const [dosageFreqSearchInput, setDosageFreqSearchInput] = useState("");
  const [typeSearchInput, setTypeSearchInput] = useState("");
  const [quantitySearchInput, setQuantitySearchInput] = useState("");
  const [durationTypeSearchInput, setDurationTypeSearchInput] = useState("");
  const [durationSearchInput, setDurationSearchInput] = useState("");
  const [instructionSearchInput, setInstructionSearchInput] = useState("");
  const [addNewInput, setAddNewInput] = useState("");
  const [addNewLoading, setAddNewLoading] = useState(false);
  const compositionName =
    medicine?.composition_name ||
    medicine?.composition ||
    medicine?.generic_name ||
    medicine?.salt ||
    medicine?.drug_composition ||
    medicine?.data?.composition_name ||
    medicine?.data?.composition ||
    medicine?.data?.generic_name ||
    medicine?.data?.salt ||
    medicine?.additional?.composition_name ||
    medicine?.additional?.composition ||
    "";
  const doctorId = dataValue?.dataState?.selectedDoctor;
  const [durationTypeChoices, setDurationTypeChoices] = useState([]);
  const [durationChoices, setDurationChoices] = useState([]);
  const [quantityChoices, setQuantityChoices] = useState([]);
  const [internalNotesChoices, setInternalNotesChoices] = useState([]);
  const [internalNotesSearchInput, setInternalNotesSearchInput] = useState("");
  const [openMenuKey, setOpenMenuKey] = useState(null);
  // --- Dosage recommendations (ML suggestions) state ---
  const [dosageRecommendations, setDosageRecommendations] = useState([]);
  const [mlSuggestionsMap, setMlSuggestionsMap] = useState({
    type: [],
    frequency: [],
    instruction: [],
    durationType: [],
    duration: [],
    daysRange: [],
    dose: [],
    doseUnit: [],
    quantity: [],
    route: [],
  });
  const [recommendationsLoading, setRecommendationsLoading] = useState(false);
  const [recommendationsOpen, setRecommendationsOpen] = useState(false);
  const [appliedRecommendationId, setAppliedRecommendationId] = useState(
    medicine?.dosage_recommendation_id || null,
  );

  const dosageRef = useRef(null);
  const instructionRef = useRef(null);
  const durationRef = useRef(null);
  const durationTypeRef = useRef(null);
  const typeRef = useRef(null);
  const medicineNameInputRef = useRef(null);

  const [editingMedicineName, setEditingMedicineName] = useState(false);

  const prescriptionRef = useRef(prescription);
  const indexRef = useRef(index);
  const dosageChoicesRef = useRef(dosageChoices);
  const instructionChoicesRef = useRef(instructionChoices);
  const routeChoicesRef = useRef(routeChoices);

  const effectiveTypeChoicesRef = useRef([]);
  const effectiveDosageChoicesRef = useRef([]);
  const effectiveInstructionChoicesRef = useRef([]);
  const effectiveDurationTypeChoicesRef = useRef([]);
  const effectiveDurationChoicesRef = useRef([]);
  const effectiveQuantityChoicesRef = useRef([]);
  const effectiveRouteChoicesRef = useRef([]);
  const effectiveInternalNotesChoicesRef = useRef([]);
  const syncedChoicesCacheRef = useRef(new Set());

  useEffect(() => {
    prescriptionRef.current = prescription;
  }, [prescription]);
  useEffect(() => {
    indexRef.current = index;
  }, [index]);
  useEffect(() => {
    dosageChoicesRef.current = dosageChoices;
  }, [dosageChoices]);
  useEffect(() => {
    instructionChoicesRef.current = instructionChoices;
  }, [instructionChoices]);
  useEffect(() => {
    routeChoicesRef.current = routeChoices;
  }, [routeChoices]);

  const isMedicineIncomplete = (medicine) => {
    const requiredFields = [
      medicine?.drug_name,
      medicine?.type,
      medicine?.frequency,
      medicine?.Intake,
      medicine?.durationNumber,
      medicine?.duration,
    ];
    const filledFields = requiredFields.filter((field) => {
      if (field === null || field === undefined) return false;
      return field.toString().trim().length > 0;
    });
    return (
      filledFields.length > 0 && filledFields.length < requiredFields.length
    );
  };

  const medicineHasAnyData = (medicine) => {
    if (!medicine) return false;
    return Boolean(
      (medicine.drug_name && medicine.drug_name.toString().trim()) ||
      (medicine.frequency && medicine.frequency.toString().trim()) ||
      (medicine.Intake && medicine.Intake.toString().trim()) ||
      (medicine.durationNumber && medicine.durationNumber.toString().trim()),
    );
  };

  const shouldShowFieldError = (medicine, fieldValue) => {
    if (!medicine || !medicineHasAnyData(medicine)) return false;
    if (!fieldValue) return true;
    return fieldValue.toString().trim().length === 0;
  };

  const getRequiredClass = (record, fieldValue) =>
    shouldShowFieldError(record, fieldValue) ? " cell-required" : "";

  const [dropdownVisibility, setDropdownVisibility] = useState({});
  const closeMenuTimerRef = useRef(null);

  const scheduleMenuClose = (rowKey) => {
    if (closeMenuTimerRef.current) clearTimeout(closeMenuTimerRef.current);
    closeMenuTimerRef.current = setTimeout(() => {
      setOpenMenuKey((prev) => (prev === rowKey ? null : prev));
    }, 400); // adjust delay as needed
  };

  const cancelMenuClose = () => {
    if (closeMenuTimerRef.current) clearTimeout(closeMenuTimerRef.current);
  };
  const getVisKey = (field, stepIndex) =>
    `${field}-${stepIndex === null || stepIndex === undefined ? "base" : stepIndex}`;

  const isDropdownOpen = useCallback(
    (field, stepIndex) => !!dropdownVisibility[getVisKey(field, stepIndex)],
    [dropdownVisibility],
  );

  const setDropdownOpen = useCallback((field, stepIndex, open) => {
    setDropdownVisibility((prev) => ({
      ...prev,
      [getVisKey(field, stepIndex)]: open,
    }));
    if (!open) setOpenMenuKey(null);
  }, []);

  const closeAllDropdowns = useCallback(() => {
    setDropdownVisibility((prev) => {
      if (Object.values(prev).every((v) => !v)) return prev;
      const cleared = {};
      Object.keys(prev).forEach((k) => {
        cleared[k] = false;
      });
      return cleared;
    });
  }, []);

  const [loading, setLoading] = useState({ dosage: false, instruction: false });
  const loadedDoctorSettingsRef = useRef(null);

  useEffect(() => {
    if (!doctorId) return;
    if (loadedDoctorSettingsRef.current !== doctorId || refreshMedicineCounter > 0) {
      loadedDoctorSettingsRef.current = doctorId;
      fetchMedicineSettings();
    }
  }, [refreshMedicineCounter, doctorId]);

  useEffect(() => {
    const handleInteractionOutside = (e) => {
      const isInsideSelect =
        e.target?.closest?.(".ant-select") ||
        e.target?.closest?.(".ant-select-dropdown");
      if (!isInsideSelect) closeAllDropdowns();
    };
    const handleScroll = (e) => {
      if (
        e.target?.closest?.(".ant-select-dropdown") ||
        e.target?.closest?.(".rc-virtual-list")
      )
        return;
      closeAllDropdowns();
    };

    document.addEventListener("mousedown", handleInteractionOutside);
    document.addEventListener("touchstart", handleInteractionOutside);
    window.addEventListener("scroll", handleScroll, true);

    return () => {
      document.removeEventListener("mousedown", handleInteractionOutside);
      document.removeEventListener("touchstart", handleInteractionOutside);
      window.removeEventListener("scroll", handleScroll, true);
    };
  }, [closeAllDropdowns]);

  const handlePropertyChange = useCallback(
    (index, property, value, object, stepIndex = null) => {
      let actualValue = value;
      let actualObject = null;

      if (typeof object === "object" && object !== null) {
        actualObject = object.obj ? object.obj : object;
      }

      let valueToStore =
        actualObject && actualObject.title
          ? actualObject.title
          : actualValue === undefined
            ? ""
            : actualValue;

      if (property === "frequency" && typeof valueToStore === "string") {
        valueToStore = valueToStore.replace(/[-—]/g, "–");
      }

      setPrescription((prevPrescription) => {
        return prevPrescription.map((med, idx) => {
          if (idx !== index) return med;

          const updatedMed = {
            ...med,
            _autoFilled: true,
            _userModified: {
              ...(med._userModified || {}),
              [property]: true,
            },
            _userCleared: {
              ...(med._userCleared || {}),
              ...(valueToStore ? { [property]: false } : { [property]: true }),
            },
            taperingSteps: med.taperingSteps
              ? med.taperingSteps.map((step) => ({ ...step }))
              : undefined,
          };

          if (stepIndex !== null) {
            const step = updatedMed.taperingSteps?.[stepIndex];
            if (step) {
              step[property] = valueToStore;
              if (actualObject) {
                if (property === "frequency")
                  step["frequency_obj"] = actualObject;
                if (property === "Intake") step["Intake_obj"] = actualObject;
                if (property === "route_of_administration")
                  step["route_obj"] = actualObject;
              } else if (!valueToStore) {
                if (property === "frequency") step["frequency_obj"] = null;
                if (property === "Intake") step["Intake_obj"] = null;
                if (property === "route_of_administration")
                  step["route_obj"] = null;
              }
              if (property === "durationType") {
                if (!valueToStore) {
                  step["durationType"] = "";
                  step["duration"] = "";
                } else {
                  const lower = String(valueToStore || "").trim().toLowerCase();
                  const unitMap = {
                    days: "Days",
                    day: "Days",
                    daily: "Days",
                    weeks: "Weeks",
                    week: "Weeks",
                    weekly: "Weeks",
                    months: "Months",
                    month: "Months",
                    monthly: "Months",
                    years: "Years",
                    year: "Years",
                    yearly: "Years",
                    hours: "Hours",
                    hour: "Hours",
                    hourly: "Hours",
                  };
                  step["durationType"] = unitMap[lower] || formatDurationLabel(valueToStore);
                  step["duration"] = unitMap[lower] || "Days";
                }
              }
            }
          } else {
            updatedMed[property] = valueToStore;
            if (property === "composition_name") {
              updatedMed["composition"] = valueToStore;
            } else if (property === "composition") {
              updatedMed["composition_name"] = valueToStore;
            }
            if (actualObject) {
              if (property === "route_of_administration") {
                updatedMed["route_obj"] = actualObject;
                updatedMed["number_of_tablets"] = 1;
              } else if (property === "frequency") {
                updatedMed["frequency_obj"] = actualObject;
              } else if (property === "Intake") {
                updatedMed["Intake_obj"] = actualObject;
              }
            } else if (!valueToStore) {
              if (property === "route_of_administration") updatedMed["route_obj"] = null;
              if (property === "frequency") updatedMed["frequency_obj"] = null;
              if (property === "Intake") updatedMed["Intake_obj"] = null;
            }
            if (property === "durationType") {
              if (!valueToStore) {
                updatedMed["durationType"] = "";
                updatedMed["duration"] = "";
              } else {
                const lower = String(valueToStore || "").trim().toLowerCase();
                const unitMap = {
                  days: "Days",
                  day: "Days",
                  daily: "Days",
                  weeks: "Weeks",
                  week: "Weeks",
                  weekly: "Weeks",
                  months: "Months",
                  month: "Months",
                  monthly: "Months",
                  years: "Years",
                  year: "Years",
                  yearly: "Years",
                  hours: "Hours",
                  hour: "Hours",
                  hourly: "Hours",
                };
                const formattedUnit = unitMap[lower] || formatDurationLabel(valueToStore) || valueToStore;
                updatedMed["durationType"] = formattedUnit;
                if (updatedMed.durationNumber) {
                  updatedMed["duration"] = `${String(updatedMed.durationNumber).trim()} ${formattedUnit}`.trim();
                } else {
                  updatedMed["duration"] = formattedUnit || "Days";
                }
              }
            } else if (property === "durationNumber") {
              updatedMed["durationNumber"] = valueToStore;
              if (valueToStore && updatedMed.durationType) {
                updatedMed["duration"] = `${String(valueToStore).trim()} ${formatDurationLabel(updatedMed.durationType) || updatedMed.durationType}`.trim();
              } else if (!valueToStore) {
                updatedMed["duration"] = updatedMed.durationType || "";
              }
            }
          }
          return updatedMed;
        });
      });
    },
    [setPrescription],
  );

  const handleEditMedicineName = () => {
    setEditingMedicineName(true);
    setTimeout(() => {
      if (medicineNameInputRef.current) {
        medicineNameInputRef.current.focus();
        medicineNameInputRef.current.select();
      }
    }, 100);
  };

  const handleMedicineNameChange = (value) => {
    handlePropertyChange(index, "drug_name", value);
  };

  const handleMedicineNameBlur = () => {
    setEditingMedicineName(false);
  };

  // FIX 1: Change ref to track string instead of boolean to prevent caching bugs
  const mlFetchedRef = useRef(null);

  // ---------------------------------------------------------------------
  // Fetch Dosage Recommendations API (GET /apiV1/dosage-recommendations/)
  // ---------------------------------------------------------------------
  useEffect(() => {
    // FIX 2: Use composition or drug_name as the unique identifier
    const drugIdentifier = medicine?.composition || medicine?.drug_name;
    if (!drugIdentifier) return;

    // Only skip if we have ALREADY fetched for this EXACT medicine
    if (mlFetchedRef.current === drugIdentifier) return;

    const isDosageAlreadyFilled =
      medicine.frequency && medicine.Intake && medicine.durationNumber;

    if (!medicine.frequency) {
      setTimeout(() => {
        setDropdownOpen("dosage", null, true);
        // FIX 3: Automatically open the ML suggestions popover
        setRecommendationsOpen(true);
      }, 200);
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => {
      controller.abort();
    }, 10000);

    const fetchDosageRecommendations = async () => {
      const now = Date.now();
      const shouldAttempt = isDosageRecommendationsSupported || (now - lastDosage404Time > DOSAGE_RETRY_INTERVAL_MS);
      if (!shouldAttempt) {
        clearTimeout(timeoutId);
        setRecommendationsLoading(false);
        return;
      }
      // Race-condition guard: if another medicine row's call is already in-flight,
      // skip — the circuit-breaker will be set by the time that call resolves.
      if (isDosageCheckInProgress) {
        clearTimeout(timeoutId);
        setRecommendationsLoading(false);
        return;
      }
      try {
        // Mark in-flight to prevent concurrent calls from other medicine rows beating the circuit-breaker
        isDosageCheckInProgress = true;
        // Mark as fetched for THIS specific drug
        mlFetchedRef.current = drugIdentifier;
        setRecommendationsLoading(true);

        const patientData = dataValue?.dataState?.patient;
        const vitalSignData = dataValue?.dataState?.vitalSign;
        const patientAge = patientData?.age || medicine?.age || "";
        const patientWeight = vitalSignData?.weight || patientData?.weight || medicine?.weight || "";

        const postPayload = {
          composition: medicine?.composition || drugIdentifier,
          medicine: drugIdentifier,
          age: patientAge ? Number(patientAge) : undefined,
          weight: patientWeight ? Number(patientWeight) : undefined,
          patient_id: medicine.patient_id || patientData?.id,
        };

        const params = new URLSearchParams({
          medicine: drugIdentifier,
        });
        if (medicine?.composition) params.append("composition", medicine.composition);
        if (medicine.patient_id || patientData?.id) {
          params.append("patient_id", medicine.patient_id || patientData?.id);
        }
        if (patientAge) params.append("age", patientAge);
        if (patientWeight) params.append("weight", patientWeight);

        const token = (
          localStorage.getItem("authToken") ||
          localStorage.getItem("jwt_token") ||
          localStorage.getItem("token") ||
          ""
        ).trim();
        const authHeader = token
          ? { Authorization: token.startsWith("JWT ") || token.startsWith("Bearer ") ? token : `JWT ${token}` }
          : {};

        let response;
        try {
          // Single attempt: POST /apiV1/dosage-recommendations/
          // On 404/405 → circuit-breaker trips immediately (no waterfall of 4 calls)
          response = await axios.post(
            `/apiV1/dosage-recommendations/`,
            postPayload,
            { headers: { ...authHeader, "Content-Type": "application/json" }, signal: controller.signal },
          );
          isDosageRecommendationsSupported = true;
        } catch (postErr) {
          const status = postErr?.response?.status;
          if (status === 404 || status === 405) {
            // Endpoint does not exist on this backend — disable and return silently
            isDosageRecommendationsSupported = false;
            lastDosage404Time = Date.now();
            clearTimeout(timeoutId);
            setRecommendationsLoading(false);
            return;
          }
          // For other errors (5xx, network), try a GET fallback once
          try {
            response = await axios.get(
              `/apiV1/dosage-recommendations/?${params.toString()}`,
              { headers: authHeader, signal: controller.signal },
            );
            isDosageRecommendationsSupported = true;
          } catch (getErr) {
            if (getErr?.response?.status === 404 || getErr?.response?.status === 405) {
              isDosageRecommendationsSupported = false;
              lastDosage404Time = Date.now();
            }
            clearTimeout(timeoutId);
            setRecommendationsLoading(false);
            return;
          }
        }

        clearTimeout(timeoutId);
        const data = response?.data;

        if (data && (data.success || data.data || data.recommendations)) {
          const currentPrescription = prescriptionRef.current;
          const currentIndex = indexRef.current;
          const currentMed = currentPrescription[currentIndex] || {};
          const mlData = data.data || data;

          // Normalize ML suggestions map
          const newMlMap = {
            type: mlData.dosage_form_suggestions || mlData.type_suggestions || [],
            frequency: mlData.frequency_suggestions || [],
            instruction: mlData.instructions_suggestions || [],
            durationType: mlData.duration_type_suggestions || [],
            duration: mlData.duration_suggestions || [],
            daysRange: mlData.days_range_suggestions || [],
            dose: mlData.dose_suggestions || [],
            dose_unit: mlData.dose_unit_suggestions || [],
            quantity: mlData.quantity_suggestions || [],
            route: mlData.route_suggestions || [],
          };
          setMlSuggestionsMap(newMlMap);
          globalMedicineChoicesRegistry.updateMlSuggestions(newMlMap);

          // Register in global synchronized confidence store
          (newMlMap.frequency || []).forEach((s) => recordGlobalConfidence('frequency', s.value, s.confidence));
          (newMlMap.instruction || []).forEach((s) => recordGlobalConfidence('instruction', s.value, s.confidence));
          (newMlMap.durationType || []).forEach((s) => recordGlobalConfidence('durationType', s.value, s.confidence));
          (newMlMap.duration || []).forEach((s) => recordGlobalConfidence('duration', s.value, s.confidence));
          (newMlMap.quantity || []).forEach((s) => recordGlobalConfidence('quantity', s.value, s.confidence));
          (newMlMap.route || []).forEach((s) => recordGlobalConfidence('route', s.value, s.confidence));

          if (mlData.frequency) recordGlobalConfidence('frequency', mlData.frequency, mlData.frequency_confidence ?? mlData.confidence_score ?? mlData.confidence ?? 0.95);
          if (mlData.instructions) recordGlobalConfidence('instruction', mlData.instructions, mlData.instructions_confidence ?? 0.95);
          if (mlData.duration_type) recordGlobalConfidence('durationType', mlData.duration_type, mlData.duration_type_confidence ?? 0.95);
          if (mlData.duration) recordGlobalConfidence('duration', mlData.duration, mlData.duration_confidence ?? 0.95);
          if (mlData.quantity) recordGlobalConfidence('quantity', mlData.quantity, mlData.quantity_confidence ?? 0.90);
          if (mlData.route_of_administration || mlData.route) recordGlobalConfidence('route', mlData.route_of_administration || mlData.route, mlData.route_confidence ?? 0.98);

          // Build recommendations array
          let recs = [];
          if (Array.isArray(data.recommendations) && data.recommendations.length > 0) {
            recs = data.recommendations;
          } else if (mlData && (mlData.frequency || mlData.dosage_form || mlData.type || mlData.instructions)) {
            recs = [{
              id: mlData.id || `rec-${Date.now()}`,
              medicine: mlData.medicine || drugIdentifier,
              dosage_form: mlData.dosage_form || mlData.type,
              dosage_form_confidence: mlData.dosage_form_confidence ?? mlData.type_confidence ?? null,
              dosage_form_suggestions: newMlMap.type,
              frequency: mlData.frequency,
              frequency_confidence: mlData.frequency_confidence ?? null,
              frequency_suggestions: newMlMap.frequency,
              instructions: mlData.instructions,
              instructions_confidence: mlData.instructions_confidence ?? null,
              instructions_suggestions: newMlMap.instruction,
              duration: mlData.duration,
              duration_confidence: mlData.duration_confidence ?? null,
              duration_suggestions: newMlMap.duration,
              duration_type: mlData.duration_type,
              duration_type_confidence: mlData.duration_type_confidence ?? null,
              duration_type_suggestions: newMlMap.durationType,
              days_range: mlData.days_range,
              days_range_confidence: mlData.days_range_confidence ?? null,
              days_range_suggestions: newMlMap.daysRange,
              dose: mlData.dose,
              dose_confidence: mlData.dose_confidence ?? null,
              dose_suggestions: newMlMap.dose,
              dose_unit: mlData.dose_unit,
              dose_unit_confidence: mlData.dose_unit_confidence ?? null,
              dose_unit_suggestions: newMlMap.doseUnit,
              quantity: mlData.quantity,
              quantity_confidence: mlData.quantity_confidence ?? null,
              quantity_suggestions: newMlMap.quantity,
              route_of_administration: mlData.route_of_administration || mlData.route,
              route_confidence: mlData.route_confidence ?? null,
              route_suggestions: newMlMap.route,
              confidence_score: mlData.frequency_confidence ?? mlData.confidence_score ?? mlData.confidence ?? 0.95,
              match_score: mlData.match_score ?? null,
            }];
          }

          setDosageRecommendations(recs);

          // Populate choices with candidate suggestions that aren't present yet
          if (newMlMap.frequency.length > 0) {
            setDosageChoices((prev) => {
              const existingTitles = new Set((prev || []).map((x) => String(x.title || '').toLowerCase().trim()));
              const toAdd = newMlMap.frequency
                .filter((s) => s.value && !existingTitles.has(String(s.value).toLowerCase().trim()))
                .map((s) => ({
                  id: `ml-freq-${s.value}`,
                  title: s.value,
                  confidence_score: s.confidence,
                }));
              return [...(prev || []), ...toAdd];
            });
          }

          if (newMlMap.instruction.length > 0) {
            setInstructionChoices((prev) => {
              const existingTitles = new Set((prev || []).map((x) => String(x.title || '').toLowerCase().trim()));
              const toAdd = newMlMap.instruction
                .map((s) => {
                  const mapped = mapPredictedInstruction(s.value, prev) || s.value;
                  return {
                    id: `ml-inst-${s.value}`,
                    title: mapped,
                    rawValue: s.value,
                    confidence_score: s.confidence,
                  };
                })
                .filter((s) => s.title && !existingTitles.has(String(s.title).toLowerCase().trim()));
              return [...(prev || []), ...toAdd];
            });
          }

          if (newMlMap.durationType.length > 0) {
            setDurationTypeChoices((prev) => {
              const existingTitles = new Set((prev || []).map((x) => String(x.title || '').toLowerCase().trim()));
              const toAdd = newMlMap.durationType
                .filter((s) => s.value && !existingTitles.has(String(s.value).toLowerCase().trim()))
                .map((s) => ({
                  id: `ml-durtype-${s.value}`,
                  title: formatDurationLabel(s.value) || s.value,
                  rawValue: s.value,
                  confidence_score: s.confidence,
                }));
              return [...(prev || []), ...toAdd];
            });
          }

          if (newMlMap.duration.length > 0) {
            setDurationChoices((prev) => {
              const existingTitles = new Set((prev || []).map((x) => String(x.title || '').trim()));
              const toAdd = newMlMap.duration
                .map((s) => {
                  const valStr = String(s.value).replace(/\.0$/, '');
                  return {
                    id: `ml-dur-${s.value}`,
                    title: valStr,
                    rawValue: s.value,
                    confidence_score: s.confidence,
                  };
                })
                .filter((s) => s.title && !existingTitles.has(String(s.title).trim()));
              return [...(prev || []), ...toAdd];
            });
          }

          if (newMlMap.quantity.length > 0) {
            setQuantityChoices((prev) => {
              const existingTitles = new Set((prev || []).map((x) => String(x.title || '').trim()));
              const toAdd = newMlMap.quantity
                .filter((s) => s.value !== undefined && !existingTitles.has(String(s.value).trim()))
                .map((s) => ({
                  id: `ml-qty-${s.value}`,
                  title: String(s.value),
                  rawValue: s.value,
                  confidence_score: s.confidence,
                }));
              return [...(prev || []), ...toAdd];
            });
          }

          if (
            !currentMed._autoFilled &&
            !isDosageAlreadyFilled &&
            recs &&
            recs.length > 0
          ) {
            const topRec = recs[0];
            // Only populate strength and timing from drug info if not already present
            // Frequency, intake, duration, route, type, quantity are strictly autofilled
            // based on the doctor's most used choices in the dedicated doctor-usage autofill effect.
            if (topRec.strength && !currentMed.strength) {
              handlePropertyChange(currentIndex, "strength", topRec.strength);
            }
            if (topRec.strength_unit && !currentMed.strength_unit) {
              handlePropertyChange(
                currentIndex,
                "strength_unit",
                topRec.strength_unit,
              );
            }
            if (topRec.timing && !currentMed.timing) {
              handlePropertyChange(currentIndex, "timing", topRec.timing);
            }
            if (topRec.max_daily_dose && !currentMed.max_daily_dose) {
              handlePropertyChange(
                currentIndex,
                "max_daily_dose",
                topRec.max_daily_dose,
              );
            }
            if (topRec.days_range && !currentMed.days_range) {
              handlePropertyChange(
                currentIndex,
                "days_range",
                topRec.days_range,
              );
            }

            if (!currentMed.dosage_recommendation_id && topRec.id) {
              handlePropertyChange(
                currentIndex,
                "dosage_recommendation_id",
                topRec.id,
              );
              setAppliedRecommendationId(topRec.id);
            }
          }
        }
      } catch (error) {
        if (error?.response?.status === 404 || error?.response?.status === 405) {
          isDosageRecommendationsSupported = false;
          lastDosage404Time = Date.now();
          if (!hasLoggedDosage404) {
            hasLoggedDosage404 = true;
            console.warn('[Dosage] /apiV1/dosage-recommendations/ returned 404 — endpoint not deployed on this backend. Dosage ML disabled.');
          }
        } else if (!axios.isCancel(error)) {
          console.warn('Dosage recommendations notice:', error?.message || error);
        }
      } finally {
        isDosageCheckInProgress = false;
        setRecommendationsLoading(false);
      }
    };

    fetchDosageRecommendations();

    return () => {
      clearTimeout(timeoutId);
      controller.abort();
    };
    // FIX 4: Correct dependency array to listen to medicine changes properly
  }, [medicine?.drug_name, medicine?.composition, medicine?.patient_id]);

  const handleDeleteChoice = async (e, item, setChoices, settingType) => {
    e.stopPropagation();
    setOpenMenuKey(null);
    cancelMenuClose();

    const itemTitleStr = String(item?.title ?? item?.note ?? item?.label ?? "").trim().toLowerCase();

    globalMedicineChoicesRegistry.removeChoice(settingType, item);

    setChoices((prev) =>
      prev.filter((c) => {
        if (item.id != null && c.id != null && c.id === item.id) return false;
        const cTitle = String(c.title ?? c.note ?? c.label ?? "").trim().toLowerCase();
        if (cTitle && itemTitleStr && cTitle === itemTitleStr) return false;
        return true;
      })
    );

    if (itemTitleStr && setPrescription) {
      setPrescription((prev) => {
        if (!Array.isArray(prev)) return prev;
        return prev.map((med) => {
          const updatedMed = { ...med };
          let medChanged = false;

          const matchesItem = (val) => {
            if (val === undefined || val === null) return false;
            return String(val).trim().toLowerCase() === itemTitleStr;
          };

          if (settingType === "duration") {
            if (matchesItem(med.durationNumber)) {
              updatedMed.durationNumber = "";
              medChanged = true;
            }
          } else if (settingType === "dosage_frequency") {
            if (matchesItem(med.frequency) || updatedMed.frequency_obj?.id === item.id || matchesItem(updatedMed.frequency_obj?.title)) {
              updatedMed.frequency = "";
              updatedMed.frequency_obj = null;
              medChanged = true;
            }
          } else if (settingType === "instruction") {
            if (matchesItem(med.Intake) || updatedMed.Intake_obj?.id === item.id || matchesItem(updatedMed.Intake_obj?.title)) {
              updatedMed.Intake = "";
              updatedMed.Intake_obj = null;
              medChanged = true;
            }
          } else if (settingType === "duration_type") {
            if (matchesItem(med.durationType) || matchesItem(med.duration)) {
              updatedMed.durationType = "";
              updatedMed.duration = "";
              medChanged = true;
            }
          } else if (settingType === "quantity") {
            if (matchesItem(med.quantity)) {
              updatedMed.quantity = "";
              medChanged = true;
            }
          } else if (settingType === "route_of_administration") {
            if (matchesItem(med.route_of_administration) || updatedMed.route_obj?.id === item.id) {
              updatedMed.route_of_administration = "";
              updatedMed.route_obj = null;
              medChanged = true;
            }
          } else if (settingType === "internal_notes") {
            if (matchesItem(med.internal_notes)) {
              updatedMed.internal_notes = "";
              medChanged = true;
            }
          }

          if (Array.isArray(updatedMed.taperingSteps)) {
            updatedMed.taperingSteps = updatedMed.taperingSteps.map((step) => {
              const updatedStep = { ...step };
              if (settingType === "duration" && matchesItem(step.durationNumber)) {
                updatedStep.durationNumber = "";
                medChanged = true;
              } else if (settingType === "dosage_frequency" && matchesItem(step.frequency)) {
                updatedStep.frequency = "";
                updatedStep.frequency_obj = null;
                medChanged = true;
              } else if (settingType === "instruction" && matchesItem(step.Intake)) {
                updatedStep.Intake = "";
                updatedStep.Intake_obj = null;
                medChanged = true;
              } else if (settingType === "duration_type" && (matchesItem(step.durationType) || matchesItem(step.duration))) {
                updatedStep.durationType = "";
                updatedStep.duration = "";
                medChanged = true;
              }
              return updatedStep;
            });
          }

          return medChanged ? updatedMed : med;
        });
      });
    }

    const displayName = item.title || item.note || item.label || "Item";

    if (settingType === "internal_notes") {
      try {
        if (doctorId) {
          await deleteMedicineNote(doctorId, item.id != null ? item.id : item.title || item.note);
        }
        invalidateMedicineSettingCache(doctorId, "internal_notes");
        message.success(`${displayName} removed`);
      } catch (err) {
        console.warn("Error deleting note:", err);
        message.success(`${displayName} removed`);
      }
      return;
    }

    const isSyntheticId = typeof item.id === 'string' && (item.id.startsWith('api-') || item.id.startsWith('default-'));
    if (!isSyntheticId && item.id != null) {
      try {
        await deleteMedicineSetting(item.id);
        invalidateMedicineSettingCache(doctorId, settingType);
        setRefreshMedicineCounter?.((prev) => (prev || 0) + 1);
        message.success(`${displayName} removed`);
      } catch (err) {
        console.warn("Backend setting delete error:", err);
        invalidateMedicineSettingCache(doctorId, settingType);
        message.success(`${displayName} removed`);
      }
    } else {
      message.success(`${displayName} removed`);
    }
  };

  const handleEnterToAdd = (
    searchValue,
    choices,
    field,
    setChoices,
    propertyName,
    stepIndex,
    e,
  ) => {
    let val = searchValue?.trim();
    if (!val) return;
    if (field === "frequency" && typeof val === "string") {
      val = normalizeDosageFrequencyLabel(val);
    }
    if (field === "durationType" && (/^\d+$/.test(val) || /^\d/.test(val))) {
      message.error("Numbers are not valid duration types. Please select Days, Weeks, or Months.");
      return;
    }
    if (field === "internal_notes") {
      e?.preventDefault?.();
      e?.stopPropagation?.();
      handleAddNew(field, setChoices, propertyName, stepIndex, val);
      return;
    }
    const exists = choices.some((c) => {
      const cStr = String(c.title || c.label || c.value || c.note || '').trim();
      if (field === "frequency") {
        return normalizeFrequencyForSearch(cStr) === normalizeFrequencyForSearch(val);
      }
      return cStr.toLowerCase() === val.toLowerCase();
    });
    if (exists) {
      e?.preventDefault?.();
      const displayVal = field === "frequency" ? normalizeDosageFrequencyLabel(val) : val;
      handlePropertyChange(index, propertyName, displayVal, null, stepIndex);
      if (displayVal) {
        recordDoctorOptionUsage(doctorId, field, displayVal);
      }
      message.warning(`${displayVal} already exists`);
      setAddNewInput("");
      setDropdownOpen(field, stepIndex, false);
      return;
    }
    e.preventDefault();
    handleAddNew(field, setChoices, propertyName, stepIndex, val);
  };
const renderDeletableOption = (
  label,
  item,
  setChoices,
  settingType,
  extraNode = null,
  searchHighlight = "",
  isSelected = false
) => {
  const rowKey = `${settingType}-${item?.id || item?.title || item?.note || label}`;
  const showDelete = openMenuKey === rowKey;
  return (
    <div
      className={`emr-group-row ${isSelected ? "is-selected-option" : ""}`}
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        width: "100%",
        gap: "6px",
        backgroundColor: isSelected ? "#F0F9FF" : undefined,
        color: isSelected ? "#0369A1" : undefined,
        fontWeight: isSelected ? 600 : 400,
        borderRadius: isSelected ? "4px" : undefined,
        padding: isSelected ? "3px 6px" : "2px 4px",
        border: isSelected ? "1px solid #BAE6FD" : "1px solid transparent",
        transition: "all 0.15s ease",
      }}
    >
      <span
        className="emr-group-label"
        style={{
          flex: 1,
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
          marginRight: "6px",
          display: "flex",
          alignItems: "center",
          gap: "4px",
        }}
      >
        {isSelected && (
          <CheckOutlined style={{ color: "#0284C7", fontSize: 12, flexShrink: 0 }} />
        )}
        <HighlightedText text={String(label || "")} highlight={searchHighlight} />
      </span>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "6px",
          flexShrink: 0,
          marginLeft: "auto",
        }}
      >
        {extraNode && (
          <div style={{ display: "flex", alignItems: "center", flexShrink: 0 }}>
            {extraNode}
          </div>
        )}
        <div
          className={`emr-group-actions ${showDelete ? "is-active" : ""}`}
        onMouseDown={(e) => {
          e.preventDefault();
          e.stopPropagation();
        }}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
        }}
      >
        {showDelete ? (
          <button
            type="button"
            className="emr-group-delete-confirm-btn"
            onMouseDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setOpenMenuKey(null);
              handleDeleteChoice(e, item, setChoices, settingType);
            }}
          >
            <DeleteOutlined style={{ fontSize: 11 }} />
            <span>Delete</span>
          </button>
        ) : (
          <button
            type="button"
            className="emr-group-more-btn"
            onMouseDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setOpenMenuKey((prev) => (prev === rowKey ? null : rowKey));
            }}
            title="More"
          >
            &#8942;
          </button>
        )}
      </div>
      </div>
    </div>
  );
};

  const closeDropdownHeader = (field, stepIndex) => (
    <div
      style={{
        display: "flex",
        justifyContent: "flex-end",
        padding: "4px 8px",
        borderBottom: "1px solid #f0f0f0",
      }}
      onMouseDown={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
    >
      <CloseOutlined
        style={{ cursor: "pointer", fontSize: 13, color: "#94A3B8" }}
        onMouseDown={(e) => {
          e.preventDefault();
          e.stopPropagation();
        }}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setDropdownOpen(field, stepIndex, false);
        }}
      />
    </div>
  );
  const handleAddNew = async (
    field,
    setChoices,
    propertyName,
    stepIndex = null,
    valueOverride = null,
  ) => {
    const value = (valueOverride ?? addNewInput).trim();

    if (!value) {
      message.warning("Please enter a value");
      return;
    }

    if (field === "frequency" && /--+/.test(value)) {
      message.error("Multiple dashes are not allowed in dosage frequency");
      return;
    }

    if (field === "durationType") {
      if (/^\d+$/.test(value) || /^\d/.test(value)) {
        message.error("Numbers are not valid duration types. Please select Days, Weeks, or Months.");
        return;
      }
    }

    // Check if the value is already present in dropdown choices across all medicine tabs/fields
    const normValue = String(value).trim().toLowerCase();
    let currentFieldChoices = [];
    if (field === "frequency" || field === "dosage") {
      currentFieldChoices = (typeof effectiveDosageChoices !== 'undefined' && effectiveDosageChoices) || dosageChoices || [];
    } else if (field === "instruction") {
      currentFieldChoices = (typeof effectiveInstructionChoices !== 'undefined' && effectiveInstructionChoices) || instructionChoices || [];
    } else if (field === "durationType") {
      currentFieldChoices = (typeof effectiveDurationTypeChoices !== 'undefined' && effectiveDurationTypeChoices) || durationTypeChoices || [];
    } else if (field === "duration") {
      currentFieldChoices = (typeof effectiveDurationChoices !== 'undefined' && effectiveDurationChoices) || durationChoices || [];
    } else if (field === "quantity") {
      currentFieldChoices = (typeof effectiveQuantityChoices !== 'undefined' && effectiveQuantityChoices) || quantityChoices || [];
    } else if (field === "route") {
      currentFieldChoices = (typeof effectiveRouteChoices !== 'undefined' && effectiveRouteChoices) || routeChoices || [];
    } else if (field === "type") {
      currentFieldChoices = (typeof effectiveTypeChoices !== 'undefined' && effectiveTypeChoices) || [];
    } else if (field === "internal_notes") {
      currentFieldChoices = (typeof effectiveInternalNotesChoices !== 'undefined' && effectiveInternalNotesChoices) || internalNotesChoices || [];
    }

    const alreadyPresent = currentFieldChoices.some((item) => {
      const itemTitle = String(item?.title || item?.label || item?.value || item?.note || item || '').trim();
      if (field === "frequency" || field === "dosage") {
        return normalizeFrequencyForSearch(itemTitle) === normalizeFrequencyForSearch(value);
      }
      return itemTitle.toLowerCase() === normValue;
    });

    if (alreadyPresent) {
      const displayVal = (field === "frequency" || field === "dosage") ? normalizeDosageFrequencyLabel(value) : value;
      handlePropertyChange(index, propertyName, displayVal, null, stepIndex);
      if (displayVal) {
        recordDoctorOptionUsage(doctorId, field, displayVal);
      }
      message.warning(`${displayVal} already exists`);
      setAddNewInput("");
      setDropdownOpen(field, stepIndex, false);
      return;
    }

    if (field === "internal_notes") {
      setAddNewLoading(true);
      try {
        const res = await saveMedicineNote(doctorId, value);
        if (setChoices) {
          setChoices((prev) => {
            const exists = prev.some(
              (item) =>
                String(item.title || item.note).trim().toLowerCase() ===
                value.toLowerCase(),
            );
            if (exists) return prev;
            return [
              ...prev,
              {
                id: res?.id || `note-${Date.now()}`,
                title: value,
                note: value,
                label: value,
                confidence: res?.confidence ?? 0,
              },
            ];
          });
        }
        handlePropertyChange(index, propertyName, value, null, stepIndex);
        if (value) {
          recordDoctorOptionUsage(doctorId, "internalNotes", value);
        }
        message.success(
          res?.id ? `${value} saved to notes` : `${value} added successfully`,
        );
        setAddNewInput("");
        setDropdownOpen(field, stepIndex, false);
      } catch (error) {
        console.error("handleAddNew note ERROR:", error);
        message.error("Unable to save note");
      } finally {
        setAddNewLoading(false);
      }
      return;
    }

    // Duration must be > 0
    if (field === "duration" || field === "quantity") {
      const numericValue = Number(value);
      if (!Number.isInteger(numericValue) || numericValue <= 0) {
        message.error(
          `${field === "duration" ? "Duration" : "Quantity"} must be a positive number`,
        );
        return;
      }
      if (numericValue > 32767) {
        message.error("Value cannot be greater than 32767");
        return;
      }
    }

    setAddNewLoading(true);

    try {
      const formattedInputVal = (field === "frequency" || field === "dosage")
        ? normalizeDosageFrequencyLabel(value)
        : (field === "duration" || field === "quantity" ? Number(value) : value);

      const res = await addDosageFieldValue({
        field,
        value: formattedInputVal,
        doctor: doctorId,
        drug: medicine?.drug_name,
      });

      if (!res?.success) {
        throw new Error(res?.message || "Failed to save value");
      }

      console.log("Saved successfully:", res);
      const settingTypeMap = {
        frequency: "dosage_frequency",
        instruction: "instruction",
        durationType: "duration_type",
        duration: "duration",
        type: "type",
        route: "route_of_administration",
        quantity: "quantity",
        unit: "unit",
      };
      invalidateMedicineSettingCache(doctorId, settingTypeMap[field]);
      setRefreshMedicineCounter?.((prev) => (prev || 0) + 1);

      /*
       * Add returned value to dropdown.
       * This is important so it remains visible after reopening.
       */
      if (setChoices) {
        setChoices((prev) => {
          const exists = prev.some((item) => {
            if (field === "frequency" || field === "dosage") {
              return normalizeFrequencyForSearch(item.title || item.value) === normalizeFrequencyForSearch(res.value);
            }
            return (
              String(item.title).trim().toLowerCase() ===
              String(res.value).trim().toLowerCase()
            );
          });

          if (exists) {
            return prev;
          }

          const displayTitle = (field === "frequency" || field === "dosage")
            ? normalizeDosageFrequencyLabel(res.value)
            : String(res.value);

          return [
            ...prev,
            {
              id: res.id,
              title: displayTitle,
            },
          ];
        });
      }

      globalMedicineChoicesRegistry.addChoice(field, {
        id: res.id || `custom-${Date.now()}`,
        title: String(res.value),
        value: String(res.value),
        confidence_score: 0.95,
      });

      /*
       * Automatically select the newly saved value
       */
      handlePropertyChange(index, propertyName, res.value, null, stepIndex);
      if (res?.value) {
        recordDoctorOptionUsage(doctorId, field, res.value);
      }

      if (res.created === false || res.already_exists || res.is_existing || res.exists) {
        message.warning(`${res.value || value} already exists`);
      } else {
        message.success(`${res.value || value} added successfully`);
      }

      // Clear input and close dropdown
      setAddNewInput("");
      setDropdownOpen(field, stepIndex, false);
      setRefreshMedicineCounter?.((prev) => (prev || 0) + 1);
    } catch (error) {
      console.error("handleAddNew ERROR:", error);

      message.error(error?.message || "Unable to save new dosage value");
    } finally {
      setAddNewLoading(false);
    }
  };

  const renderNotFoundContent = (
    field,
    searchInput,
    choices,
    setChoices,
    propertyName,
    stepIndex = null
  ) => {
    const trimmed = (searchInput || "").trim();
    const fieldLabel =
      field === "frequency" ? "dosage" :
      field === "instruction" ? "instructions" :
      field === "duration" ? "duration" :
      field === "durationType" ? "duration type" :
      field === "quantity" ? "quantity" :
      field === "internal_notes" ? "notes" : "item";

    if (!trimmed) {
      return (
        <div style={{ padding: "8px 12px", color: "#94A3B8", fontSize: "12px", textAlign: "center" }}>
          No options found
        </div>
      );
    }

    const isDurationTypeNumber = field === "durationType" && /^\d+$/.test(trimmed);

    return (
      <div
        style={{
          padding: "10px 12px",
          display: "flex",
          flexDirection: "column",
          gap: "6px",
          alignItems: "flex-start",
        }}
        onMouseDown={(e) => {
          e.stopPropagation();
        }}
      >
        <div style={{ fontSize: "12px", color: "#475569" }}>
          No match for "<strong>{trimmed}</strong>"
        </div>
        {!isDurationTypeNumber ? (
          <Button
            size="small"
            type="primary"
            icon={<PlusOutlined />}
            loading={addNewLoading}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              let val = trimmed;
              if (field === "frequency") {
                val = normalizeDosageFrequencyLabel(val);
              }
              handleAddNew(field, setChoices, propertyName, stepIndex, val);
            }}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "4px",
              fontWeight: 500,
            }}
          >
            Add New "{trimmed}"
          </Button>
        ) : (
          <div style={{ color: "#DC2626", fontSize: "11px", fontWeight: 500 }}>
            Numbers are not valid duration types
          </div>
        )}
        <div style={{ fontSize: "11px", color: "#64748B", marginTop: "2px" }}>
          Press Enter to add {fieldLabel}
        </div>
      </div>
    );
  };

  const addNewFooter = (field, setChoices, propertyName, stepIndex = null) => {
    const isDurationTypeNumber = field === "durationType" && /^\d+$/.test(addNewInput?.trim() || "");
    const fieldLabel =
      field === "frequency" ? "dosage" :
      field === "instruction" ? "instructions" :
      field === "duration" ? "duration" :
      field === "durationType" ? "duration type" :
      field === "quantity" ? "quantity" :
      field === "internal_notes" ? "notes" : "item";

    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 4,
          padding: 8,
          borderTop: "1px solid #f0f0f0",
        }}
        onMouseDown={(e) => {
          e.stopPropagation();
        }}
      >
        {isDurationTypeNumber && (
          <div style={{ color: "#DC2626", fontSize: "11px", fontWeight: 500 }}>
            Numbers are not valid duration types
          </div>
        )}
        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
          <Input
            size="small"
            placeholder={
              field === "duration"
                ? "Enter number"
                : field === "durationType"
                ? "Enter unit (e.g. Daily)"
                : field === "internal_notes"
                ? "Type new note"
                : "Type new " + fieldLabel
            }
            value={addNewInput}
            status={isDurationTypeNumber ? "error" : ""}
            style={{ flex: 1 }}
            onKeyDown={(e) => {
              if (field === "frequency" && (e.key === "-" || e.key === "–" || e.key === "—")) {
                const input = e.target;
                const val = input.value || "";
                const start = input.selectionStart ?? val.length;
                const prevChar = start > 0 ? val[start - 1] : "";
                if (prevChar === "-" || prevChar === "–" || prevChar === "—") {
                  e.preventDefault();
                  return;
                }
                if (e.key === "-") {
                  e.preventDefault();
                  if (!document.execCommand || !document.execCommand("insertText", false, "–")) {
                    const end = input.selectionEnd ?? val.length;
                    const nextVal = val.slice(0, start) + "–" + val.slice(end);
                    input.value = nextVal;
                    input.setSelectionRange(start + 1, start + 1);
                    input.dispatchEvent(new Event("input", { bubbles: true }));
                  }
                  return;
                }
              }
            }}
            onChange={(e) => {
              let val = e.target.value;
              if (field === "frequency" && val) {
                val = val.replace(/[-—]/g, "–").replace(/–{2,}/g, "–");
              }
              setAddNewInput(val);
            }}
            onPressEnter={() =>
              handleAddNew(field, setChoices, propertyName, stepIndex)
            }
          />

          <Button
            size="small"
            type="primary"
            loading={addNewLoading}
            disabled={isDurationTypeNumber}
            icon={<PlusOutlined />}
            onClick={() => handleAddNew(field, setChoices, propertyName, stepIndex)}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "4px",
              fontWeight: 500,
              padding: "0 10px",
              borderRadius: "4px",
              flexShrink: 0,
            }}
          >
            Add New
          </Button>
        </div>
        <div
          style={{
            fontSize: "11px",
            color: "#64748B",
            marginTop: "2px",
            display: "flex",
            alignItems: "center",
            gap: "4px",
          }}
        >
          <span>Press Enter to add {fieldLabel}</span>
        </div>
      </div>
    );
  };

    const ensureValueSavedToDropdownAndBackend = useCallback(
    (field, val, conf = null) => {
      if (val === undefined || val === null) return;
      const strVal = String(val).trim();
      if (!strVal) return;

      const cacheKey = `${field}:${strVal.toLowerCase()}:${conf || ''}`;
      if (syncedChoicesCacheRef.current.has(cacheKey)) return;
      syncedChoicesCacheRef.current.add(cacheKey);

      const setChoicesMap = {
        frequency: setDosageChoices,
        instruction: setInstructionChoices,
        durationType: setDurationTypeChoices,
        duration: setDurationChoices,
        quantity: setQuantityChoices,
        route: setRouteChoices,
      };

      const setter = setChoicesMap[field];
      if (setter) {
        setter((prev) => {
          const list = prev || [];
          const exists = list.some(
            (item) => String(item?.title || item?.label || item?.value || '').trim().toLowerCase() === strVal.toLowerCase()
          );
          if (exists) {
            if (conf != null) {
              const numConf = Number(conf) > 1 ? Number(conf) / 100 : Number(conf);
              return list.map((item) => {
                if (String(item?.title || item?.label || item?.value || '').trim().toLowerCase() === strVal.toLowerCase()) {
                  const currentConf = item.confidence_score != null ? Number(item.confidence_score) : 0;
                  return {
                    ...item,
                    confidence_score: Math.max(currentConf, numConf),
                  };
                }
                return item;
              });
            }
            return list;
          }
          const numConf = conf != null ? (Number(conf) > 1 ? Number(conf) / 100 : Number(conf)) : null;
          return [
            ...list,
            {
              id: `auto-${field}-${strVal}`,
              title: strVal,
              label: strVal,
              value: strVal,
              confidence_score: numConf,
            },
          ];
        });
      }
    },
    []
  );

  const applyRecommendation = (rec) => {
    if (!rec) return;

    if (rec.frequency) {
      handlePropertyChange(index, "frequency", rec.frequency);
      recordDoctorOptionUsage(doctorId, "frequency", rec.frequency);
      ensureValueSavedToDropdownAndBackend("frequency", rec.frequency, rec.frequency_confidence);
    }
    if (rec.instructions) {
      const mappedInstruction = mapPredictedInstruction(
        rec.instructions,
        instructionChoicesRef.current,
      );
      handlePropertyChange(index, "Intake", mappedInstruction);
      recordDoctorOptionUsage(doctorId, "instruction", mappedInstruction);
      ensureValueSavedToDropdownAndBackend("instruction", mappedInstruction, rec.instructions_confidence);
    }
    if (rec.route_of_administration) {
      handlePropertyChange(
        index,
        "route_of_administration",
        rec.route_of_administration,
      );
      recordDoctorOptionUsage(doctorId, "route", rec.route_of_administration);
      ensureValueSavedToDropdownAndBackend("route", rec.route_of_administration, rec.route_confidence);
    }
    if (rec.dosage_form) {
      const mappedType = mapPredictedType(rec.dosage_form, medicineTypeOptions);
      handlePropertyChange(index, "type", mappedType);
      recordDoctorOptionUsage(doctorId, "type", mappedType);
    }
    if (rec.duration) {
      handlePropertyChange(index, "durationNumber", rec.duration);
      recordDoctorOptionUsage(doctorId, "duration", rec.duration);
      ensureValueSavedToDropdownAndBackend("duration", rec.duration, rec.duration_confidence);
    }
    if (rec.duration_type && !/^\d+$/.test(String(rec.duration_type).trim())) {
      const formattedDType = formatDurationLabel(rec.duration_type) || rec.duration_type;
      handlePropertyChange(
        index,
        "durationType",
        rec.duration_type.toLowerCase(),
      );
      recordDoctorOptionUsage(doctorId, "durationType", rec.duration_type.toLowerCase());
      handlePropertyChange(index, "duration", formattedDType);
      ensureValueSavedToDropdownAndBackend("durationType", formattedDType, rec.duration_type_confidence);
    }
    if (rec.quantity) {
      handlePropertyChange(index, "quantity", rec.quantity);
      recordDoctorOptionUsage(doctorId, "quantity", rec.quantity);
      ensureValueSavedToDropdownAndBackend("quantity", rec.quantity, rec.quantity_confidence);
    }
    if (rec.strength) handlePropertyChange(index, "strength", rec.strength);
    if (rec.strength_unit)
      handlePropertyChange(index, "strength_unit", rec.strength_unit);
    if (rec.timing) handlePropertyChange(index, "timing", rec.timing);
    if (rec.max_daily_dose)
      handlePropertyChange(index, "max_daily_dose", rec.max_daily_dose);
    if (rec.days_range)
      handlePropertyChange(index, "days_range", rec.days_range);

    handlePropertyChange(index, "dosage_recommendation_id", rec.id);
    setAppliedRecommendationId(rec.id);
    setRecommendationsOpen(false);
    setRefreshMedicineCounter?.((prev) => (prev || 0) + 1);
    message.success(
      `Applied suggestion for ${medicine?.drug_name || "medicine"}`,
    );
  };

  const handleToggleTapering = (index) => {
    const updatedPrescription = [...prescription];
    const med = updatedPrescription[index];

    if (!med.isTapering) {
      med.isTapering = true;
      med.taperingSteps = [
        {
          frequency: med.frequency || "",
          frequency_obj: med.frequency_obj || null,
          Intake: med.Intake || "",
          Intake_obj: med.Intake_obj || null,
          durationNumber: med.durationNumber || "",
          duration: med.duration || "Days",
          durationType: med.durationType || "days",
          quantity: med.quantity || "",
          unit: med.unit || "",
          route_of_administration: med.route_of_administration || med.route || "",
          internal_notes: med.internal_notes || "",
          date_range: med.date_range || "",
          dose_unit_mapping: med.dose_unit_mapping || "",
        },
      ];
      message.success("Tapering dose enabled");
    } else {
      med.isTapering = false;
      med.taperingSteps = [];
    }
    setPrescription(updatedPrescription);
  };

  const handleAddTaperStep = (medicineIndex) => {
    const updatedPrescription = [...prescription];
    const med = updatedPrescription[medicineIndex];
    const steps = med.taperingSteps;

    const sourceStep = steps.length > 0 ? steps[steps.length - 1] : med;

    if (sourceStep) {
      med.taperingSteps.push({
        frequency: sourceStep.frequency || "",
        frequency_obj: sourceStep.frequency_obj || null,
        Intake: sourceStep.Intake || "",
        Intake_obj: sourceStep.Intake_obj || null,
        durationNumber: sourceStep.durationNumber || "",
        duration: sourceStep.duration || "Days",
        durationType: sourceStep.durationType || "days",
        quantity: sourceStep.quantity || "",
        unit: sourceStep.unit || "",
        route_of_administration: sourceStep.route_of_administration || sourceStep.route || "",
        internal_notes: sourceStep.internal_notes || "",
        date_range: sourceStep.date_range || "",
        dose_unit_mapping: sourceStep.dose_unit_mapping || "",
      });
      setPrescription(updatedPrescription);
    }
  };

  const handleRemoveTaperStep = (medicineIndex, stepIndex) => {
    const updatedPrescription = [...prescription];
    const med = updatedPrescription[medicineIndex];
    med.taperingSteps.splice(stepIndex, 1);
    setPrescription(updatedPrescription);
  };

  const fetchMedicineSettings = () => {
    const { selectedDoctor } = dataValue?.dataState;

    if (!selectedDoctor) return;

    fetchMedicineSettingCached(selectedDoctor, "dosage_frequency")
      .then((r) => {
        const results = Array.isArray(r?.data?.results) ? r.data.results : (Array.isArray(r?.data) ? r.data : []);
        setDosageChoices(results);
        globalMedicineChoicesRegistry.syncChoices("dosage", results);
        const hasNext = Boolean(r?.data?.next) || (results.length >= 30 && Number(r?.data?.count) > 30);
        setDropdownHasMoreBackend(prev => ({ ...prev, dosage: hasNext }));
      })
      .catch((err) => console.warn("dosage_frequency fetch:", err));

    fetchMedicineSettingCached(selectedDoctor, "instruction")
      .then((r) => {
        const results = Array.isArray(r?.data?.results) ? r.data.results : (Array.isArray(r?.data) ? r.data : []);
        setInstructionChoices(results);
        globalMedicineChoicesRegistry.syncChoices("instruction", results);
        const hasNext = Boolean(r?.data?.next) || (results.length >= 30 && Number(r?.data?.count) > 30);
        setDropdownHasMoreBackend(prev => ({ ...prev, instruction: hasNext }));
      })
      .catch((err) => console.warn("instruction fetch:", err));

    fetchMedicineSettingCached(selectedDoctor, "route_of_administration")
      .then((r) => {
        const results = Array.isArray(r?.data?.results) && r.data.results.length ? r.data.results : (Array.isArray(r?.data) && r.data.length ? r.data : routedata);
        setRouteChoices(results);
        globalMedicineChoicesRegistry.syncChoices("route", results);
        const hasNext = Boolean(r?.data?.next) || (results.length >= 30 && Number(r?.data?.count) > 30);
        setDropdownHasMoreBackend(prev => ({ ...prev, route: hasNext }));
      })
      .catch(() => setRouteChoices(routedata));

    fetchMedicineSettingCached(selectedDoctor, "duration_type")
      .then((r) => {
        const list = Array.isArray(r?.data?.results) ? r.data.results : (Array.isArray(r?.data) ? r.data : []);
        const valid = list
          .filter((item) => !/^\d+$/.test(String(item?.title || "").trim()))
          .map((item) => {
            const cleanTitle = formatDurationLabel(item?.title || item?.value || item?.name);
            return {
              ...item,
              title: cleanTitle,
              value: cleanTitle,
            };
          });
        const seen = new Set();
        const unique = [];
        valid.forEach((item) => {
          const key = (item.title || "").toLowerCase();
          if (key && !seen.has(key)) {
            seen.add(key);
            unique.push(item);
          }
        });
        setDurationTypeChoices(unique);
        globalMedicineChoicesRegistry.syncChoices("durationType", unique);
        const hasNext = Boolean(r?.data?.next) || (list.length >= 30 && Number(r?.data?.count) > 30);
        setDropdownHasMoreBackend(prev => ({ ...prev, durationType: hasNext }));
      })
      .catch((err) => console.warn("duration_type fetch:", err));

    fetchMedicineSettingCached(selectedDoctor, "duration")
      .then((r) => {
        const results = Array.isArray(r?.data?.results) ? r.data.results : (Array.isArray(r?.data) ? r.data : []);
        setDurationChoices(results);
        globalMedicineChoicesRegistry.syncChoices("duration", results);
        const hasNext = Boolean(r?.data?.next) || (results.length >= 30 && Number(r?.data?.count) > 30);
        setDropdownHasMoreBackend(prev => ({ ...prev, duration: hasNext }));
      })
      .catch((err) => console.warn("duration fetch:", err));

    fetchMedicineSettingCached(selectedDoctor, "quantity")
      .then((r) => {
        const results = Array.isArray(r?.data?.results) ? r.data.results : (Array.isArray(r?.data) ? r.data : []);
        setQuantityChoices(results);
        globalMedicineChoicesRegistry.syncChoices("quantity", results);
        const hasNext = Boolean(r?.data?.next) || (results.length >= 30 && Number(r?.data?.count) > 30);
        setDropdownHasMoreBackend(prev => ({ ...prev, quantity: hasNext }));
      })
      .catch((err) => console.warn("quantity fetch:", err));

    const loadInternalNotes = async () => {
      try {
        const [notesRes, settingsRes] = await Promise.allSettled([
          searchMedicineNotes(selectedDoctor, "", 50),
          fetchMedicineSettingCached(selectedDoctor, "internal_notes"),
        ]);

        const rawNotes = notesRes.status === "fulfilled" && Array.isArray(notesRes.value) ? notesRes.value : [];
        const rawSettings = settingsRes.status === "fulfilled" && Array.isArray(settingsRes.value?.data?.results) ? settingsRes.value.data.results : [];

        const mergedMap = new Map();

        rawNotes.forEach((r) => {
          const text = String(r.note || r.title || r.label || "").trim();
          if (!text) return;
          const key = text.toLowerCase();
          mergedMap.set(key, {
            id: r.id || `note-${text}`,
            title: text,
            note: text,
            label: text,
            confidence: r.confidence ?? 0,
            usage_count: r.usage_count,
          });
        });

        rawSettings.forEach((s) => {
          const text = String(s.title || s.name || s.note || "").trim();
          if (!text) return;
          const key = text.toLowerCase();
          if (!mergedMap.has(key)) {
            mergedMap.set(key, {
              id: s.id || `setting-${text}`,
              title: text,
              note: text,
              label: text,
              confidence: s.confidence ?? 0,
              usage_count: s.usage_count,
            });
          }
        });

        setInternalNotesChoices(Array.from(mergedMap.values()));
      } catch (err) {
        console.warn("Failed to load medicine notes:", err);
      }
    };

    loadInternalNotes();
  };

  const getStepKey = (stepIndex) => (stepIndex === null ? "base" : stepIndex);

  const renderRecommendationCard = (rec) => {
    const isApplied = appliedRecommendationId === rec.id;
    const matchPct =
      rec.match_score != null
        ? Math.round(Number(rec.match_score) > 1 ? Number(rec.match_score) : Number(rec.match_score) * 100)
        : rec.match_percentage != null
        ? Math.round(Number(rec.match_percentage))
        : null;

    const formatPct = (val) => {
      if (val === undefined || val === null) return null;
      const num = Number(val);
      if (isNaN(num)) return null;
      return Math.round(num > 1 ? num : num * 100);
    };

    const typeConf = (rec.dosage_form || rec.type)
      ? calculateDoctorConfidenceScore(doctorId, 'type', rec.dosage_form || rec.type, rec.dosage_form_confidence ?? rec.type_confidence)
      : null;
    const freqConf = rec.frequency
      ? calculateDoctorConfidenceScore(doctorId, 'frequency', rec.frequency, rec.frequency_confidence)
      : null;
    const instConf = rec.instructions
      ? calculateDoctorConfidenceScore(doctorId, 'instruction', rec.instructions, rec.instructions_confidence)
      : null;
    const durConf = rec.duration
      ? calculateDoctorConfidenceScore(doctorId, 'duration', rec.duration, rec.duration_confidence)
      : null;
    const durTypeConf = rec.duration_type
      ? calculateDoctorConfidenceScore(doctorId, 'durationType', rec.duration_type, rec.duration_type_confidence)
      : null;
    const qtyConf = rec.quantity
      ? calculateDoctorConfidenceScore(doctorId, 'quantity', rec.quantity, rec.quantity_confidence)
      : null;
    const doseConf = formatPct(rec.dose_confidence);

    const rawMlConfidence =
      rec.confidence_score ??
      rec.confidence ??
      rec.ml_confidence ??
      rec.frequency_confidence ??
      rec.dosage_form_confidence ??
      rec.type_confidence;

    const confidencePct =
      rawMlConfidence != null
        ? formatPct(rawMlConfidence)
        : (matchPct != null ? Math.min(95, matchPct) : (freqConf || instConf || typeConf || 80));

    return (
      <div
        key={rec.id}
        className="dosage-rec-card"
        onClick={() => applyRecommendation(rec)}
        style={{
          border: isApplied ? "1.5px solid #01549A" : "1px solid #E5E7EB",
          borderRadius: 8,
          padding: "8px 10px",
          marginBottom: 8,
          cursor: "pointer",
          background: isApplied ? "#F0F7FF" : "#fff",
          transition: "background 0.15s, border-color 0.15s",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 6,
          }}
        >
          <span style={{ fontWeight: 600, fontSize: 13, color: "#111827" }}>
            {rec.rank ? `#${rec.rank} · ` : ""}
            {rec.display_strength ||
              (rec.strength
                ? `${rec.strength} ${rec.strength_unit || ""}`
                : "")}{" "}
            {rec.dosage_form || rec.type || ""}
            {isApplied && (
              <CheckCircleFilled
                style={{ color: "#01549A", marginLeft: 6, fontSize: 13 }}
              />
            )}
          </span>
          <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
            {matchPct !== null && (
              <Tag
                color={scoreColor(matchPct)}
                style={{ margin: 0, fontSize: 11 }}
              >
                {matchPct}% match
              </Tag>
            )}
            <Tag
              color="green"
              style={{ margin: 0, fontSize: 11 }}
            >
              {confidencePct}% confidence
            </Tag>
          </div>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", fontSize: 11, color: "#4B5563", lineHeight: 1.5 }}>
          {rec.frequency && (
            <span style={{ background: "#F3F4F6", padding: "1px 6px", borderRadius: 4, display: "inline-flex", alignItems: "center", gap: 3 }}>
              <b>Freq:</b> {rec.frequency}
              {freqConf !== null && <Tag color="green" style={{ margin: 0, fontSize: 9, padding: "0 2px", lineHeight: "14px" }}>{freqConf}%</Tag>}
            </span>
          )}
          {rec.instructions && (
            <span style={{ background: "#F3F4F6", padding: "1px 6px", borderRadius: 4, display: "inline-flex", alignItems: "center", gap: 3 }}>
              <b>Take:</b> {mapPredictedInstruction(rec.instructions, instructionChoicesRef.current) || rec.instructions}
              {instConf !== null && <Tag color="green" style={{ margin: 0, fontSize: 9, padding: "0 2px", lineHeight: "14px" }}>{instConf}%</Tag>}
            </span>
          )}
          {(rec.duration || rec.days_range) && (
            <span style={{ background: "#F3F4F6", padding: "1px 6px", borderRadius: 4, display: "inline-flex", alignItems: "center", gap: 3 }}>
              <b>Duration:</b> {rec.days_range || `${rec.duration} ${formatDurationLabel(rec.duration_type) || rec.duration_type || ""}`}
              {durConf !== null && <Tag color="green" style={{ margin: 0, fontSize: 9, padding: "0 2px", lineHeight: "14px" }}>{durConf}%</Tag>}
            </span>
          )}
          {(rec.dosage_form || rec.type) && (
            <span style={{ background: "#F3F4F6", padding: "1px 6px", borderRadius: 4, display: "inline-flex", alignItems: "center", gap: 3 }}>
              <b>Type:</b> {rec.dosage_form || rec.type}
              {typeConf !== null && <Tag color="green" style={{ margin: 0, fontSize: 9, padding: "0 2px", lineHeight: "14px" }}>{typeConf}%</Tag>}
            </span>
          )}
          {rec.quantity ? (
            <span style={{ background: "#F3F4F6", padding: "1px 6px", borderRadius: 4, display: "inline-flex", alignItems: "center", gap: 3 }}>
              <b>Qty:</b> {rec.quantity}
              {qtyConf !== null && <Tag color="green" style={{ margin: 0, fontSize: 9, padding: "0 2px", lineHeight: "14px" }}>{qtyConf}%</Tag>}
            </span>
          ) : null}
          {rec.dose ? (
            <span style={{ background: "#F3F4F6", padding: "1px 6px", borderRadius: 4, display: "inline-flex", alignItems: "center", gap: 3 }}>
              <b>Dose:</b> {rec.dose} {rec.dose_unit || ""}
              {doseConf !== null && <Tag color="green" style={{ margin: 0, fontSize: 9, padding: "0 2px", lineHeight: "14px" }}>{doseConf}%</Tag>}
            </span>
          ) : null}
        </div>

        {rec.indication && (
          <div style={{ fontSize: 11, color: "#9CA3AF", marginTop: 4 }}>
            For: {rec.indication}
            {rec.max_daily_dose ? ` · Max ${rec.max_daily_dose}/day` : ""}
          </div>
        )}
      </div>
    );
  };

  const recommendationsPopoverContent = (
    <div style={{ width: 340, maxHeight: 380, overflowY: "auto" }}>
      {recommendationsLoading ? (
        <Skeleton active paragraph={{ rows: 3 }} />
      ) : dosageRecommendations.length === 0 ? (
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description="No dosage suggestions found for this medicine"
          style={{ margin: "16px 0" }}
        />
      ) : (
        dosageRecommendations.map((rec) => renderRecommendationCard(rec))
      )}
    </div>
  );

  // Helper function to calculate score for Type (dosage_form) dropdown
  const getConfidenceForType = useCallback(
    (typeItem) => {
      const typeStr = typeof typeItem === 'object' ? typeItem?.title || typeItem?.value || typeItem?.label : String(typeItem || '');
      if (!typeStr) return 0;
      const target = typeStr.toLowerCase().trim();

      let fallback = null;
      if (typeof typeItem === 'object') {
        if (typeItem.confidence_score != null) fallback = typeItem.confidence_score;
        else if (typeItem.confidence != null) fallback = typeItem.confidence;
      }

      if (fallback == null) {
        const match = effectiveTypeChoicesRef.current?.find((x) => {
          const s = String(typeof x === 'object' ? x?.title || x?.value || x?.label : x || '').toLowerCase().trim();
          return s === target;
        });
        if (match && (match.confidence_score != null || match.confidence != null)) {
          fallback = match.confidence_score ?? match.confidence;
        }
      }

      if (fallback == null) {
        fallback = BASELINE_CONFIDENCE.type?.[target];
      }

      return calculateDoctorConfidenceScore(doctorId, 'type', target, fallback);
    },
    [doctorId, globalStoreVersion],
  );

  // Helper function to calculate score for Dosage (frequency) dropdown
  const getConfidenceForDosage = useCallback(
    (dosage) => {
      if (!dosage) return 0;
      const target = (typeof dosage === 'object' ? dosage.title || dosage.value : String(dosage)).toLowerCase().trim();
      if (!target) return 0;

      let fallback = null;
      if (typeof dosage === 'object') {
        if (dosage.confidence_score != null) fallback = dosage.confidence_score;
        else if (dosage.confidence != null) fallback = dosage.confidence;
      }

      // If string or item without explicit confidence, look up in effective choices ref or dosage choices
      if (fallback == null) {
        const norm = (s) => String(s || '').toLowerCase().trim().replace(/[\s_—–-]+/g, '');
        const targetNorm = norm(target);
        const match = effectiveDosageChoicesRef.current?.find((x) => {
          const s = String(x?.title || x?.value || '').toLowerCase().trim();
          return s === target || norm(s) === targetNorm;
        });
        if (match && (match.confidence_score != null || match.confidence != null)) {
          fallback = match.confidence_score ?? match.confidence;
        }
      }

      if (fallback == null) {
        const norm = (s) => String(s || '').toLowerCase().trim().replace(/[\s_—–-]+/g, '');
        const targetNorm = norm(target);
        const inChoices = dosageChoicesRef.current?.find((x) => {
          const s = String(x?.title || x?.value || '').toLowerCase().trim();
          return s === target || norm(s) === targetNorm;
        });
        if (inChoices && (inChoices.confidence_score != null || inChoices.confidence != null)) {
          fallback = inChoices.confidence_score ?? inChoices.confidence;
        }
      }

      if (fallback == null) {
        fallback = BASELINE_CONFIDENCE.frequency?.[target];
      }

      return calculateDoctorConfidenceScore(doctorId, 'frequency', target, fallback);
    },
    [doctorId, globalStoreVersion],
  );

  // Helper function to calculate score for Instruction dropdown
  const getConfidenceForInstruction = useCallback(
    (instruction) => {
      if (!instruction) return 0;
      const titleStr = typeof instruction === 'object' ? instruction.title || instruction.rawValue || instruction.value : String(instruction);
      const target = String(titleStr || '').toLowerCase().trim();
      if (!target) return 0;

      let fallback = null;
      if (typeof instruction === 'object') {
        if (instruction.confidence_score != null) fallback = instruction.confidence_score;
        else if (instruction.confidence != null) fallback = instruction.confidence;
      }

      if (fallback == null) {
        const norm = (s) => String(s || '').toLowerCase().trim().replace(/[\s_-]+/g, '');
        const targetNorm = norm(target);
        const match = effectiveInstructionChoicesRef.current?.find((x) => {
          const s = String(x?.title || x?.value || x?.rawValue || '').toLowerCase().trim();
          return s === target || norm(s) === targetNorm;
        });
        if (match && (match.confidence_score != null || match.confidence != null)) {
          fallback = match.confidence_score ?? match.confidence;
        }
      }

      if (fallback == null) {
        fallback = BASELINE_CONFIDENCE.instruction?.[target];
      }

      return calculateDoctorConfidenceScore(doctorId, 'instruction', target, fallback);
    },
    [doctorId, globalStoreVersion],
  );

  // Helper function to calculate score for Duration Type dropdown
  const getConfidenceForDurationType = useCallback(
    (durationType) => {
      const titleStr = typeof durationType === 'object' ? durationType?.title || durationType?.rawValue || durationType?.value : String(durationType || '');
      if (!titleStr) return 0;
      const target = titleStr.toLowerCase().trim();

      let fallback = null;
      if (typeof durationType === 'object') {
        if (durationType.confidence_score != null) fallback = durationType.confidence_score;
        else if (durationType.confidence != null) fallback = durationType.confidence;
      }

      if (fallback == null) {
        const match = effectiveDurationTypeChoicesRef.current?.find((x) => {
          const s = String(typeof x === 'object' ? x?.title || x?.value || x?.rawValue : x || '').toLowerCase().trim();
          return s === target;
        });
        if (match && (match.confidence_score != null || match.confidence != null)) {
          fallback = match.confidence_score ?? match.confidence;
        }
      }

      if (fallback == null) {
        fallback = BASELINE_CONFIDENCE.durationType?.[target];
      }

      return calculateDoctorConfidenceScore(doctorId, 'durationType', target, fallback);
    },
    [doctorId, globalStoreVersion],
  );

  // Helper function to calculate score for Duration Number dropdown
  const getConfidenceForDuration = useCallback(
    (durationNum) => {
      const numStr = typeof durationNum === 'object' ? durationNum?.title || durationNum?.rawValue || durationNum?.value : String(durationNum ?? '');
      if (!numStr) return 0;
      const target = String(numStr).trim().replace(/\.0$/, '');

      let fallback = null;
      if (typeof durationNum === 'object') {
        if (durationNum.confidence_score != null) fallback = durationNum.confidence_score;
        else if (durationNum.confidence != null) fallback = durationNum.confidence;
      }

      if (fallback == null) {
        const match = effectiveDurationChoicesRef.current?.find((x) => {
          const s = String(x?.title ?? x?.value ?? x?.rawValue ?? '').trim().replace(/\.0$/, '');
          return s === target;
        });
        if (match && (match.confidence_score != null || match.confidence != null)) {
          fallback = match.confidence_score ?? match.confidence;
        }
      }

      if (fallback == null) {
        fallback = BASELINE_CONFIDENCE.duration?.[target];
      }

      return calculateDoctorConfidenceScore(doctorId, 'duration', target, fallback);
    },
    [doctorId, globalStoreVersion],
  );

  // Helper function to calculate score for Quantity dropdown
  const getConfidenceForQuantity = useCallback(
    (qtyItem) => {
      const qtyStr = typeof qtyItem === 'object' ? qtyItem?.title || qtyItem?.rawValue || qtyItem?.value : String(qtyItem ?? '');
      if (qtyStr === undefined || qtyStr === null || qtyStr === '') return 0;
      const target = String(qtyStr).trim();

      let fallback = null;
      if (typeof qtyItem === 'object') {
        if (qtyItem.confidence_score != null) fallback = qtyItem.confidence_score;
        else if (qtyItem.confidence != null) fallback = qtyItem.confidence;
      }

      if (fallback == null) {
        const match = effectiveQuantityChoicesRef.current?.find((x) => {
          const s = String(typeof x === 'object' ? x?.title ?? x?.value ?? x?.rawValue : x ?? '').trim();
          return s === target;
        });
        if (match && (match.confidence_score != null || match.confidence != null)) {
          fallback = match.confidence_score ?? match.confidence;
        }
      }

      if (fallback == null) {
        fallback = BASELINE_CONFIDENCE.quantity?.[target];
      }

      return calculateDoctorConfidenceScore(doctorId, 'quantity', target, fallback);
    },
    [doctorId, globalStoreVersion],
  );

  // Helper function to calculate score for Route dropdown
  const getConfidenceForRoute = useCallback(
    (rtItem) => {
      const rtStr = typeof rtItem === 'object' ? rtItem?.label || rtItem?.title || rtItem?.value : String(rtItem ?? '');
      if (!rtStr) return 0;
      const target = rtStr.toLowerCase().trim();

      let fallback = null;
      if (typeof rtItem === 'object') {
        if (rtItem.confidence_score != null) fallback = rtItem.confidence_score;
        else if (rtItem.confidence != null) fallback = rtItem.confidence;
      }

      if (fallback == null) {
        const match = effectiveRouteChoicesRef.current?.find((x) => {
          const s = String(typeof x === 'object' ? x?.label || x?.title || x?.value : x || '').toLowerCase().trim();
          return s === target;
        });
        if (match && (match.confidence_score != null || match.confidence != null)) {
          fallback = match.confidence_score ?? match.confidence;
        }
      }

      if (fallback == null) {
        fallback = BASELINE_CONFIDENCE.route?.[target];
      }

      return calculateDoctorConfidenceScore(doctorId, 'route', target, fallback);
    },
    [doctorId, globalStoreVersion],
  );

  // Helper function to calculate score for Internal Notes dropdown
  const getConfidenceForInternalNotes = useCallback(
    (noteItem) => {
      const noteStr = typeof noteItem === 'object' ? noteItem?.title || noteItem?.note || noteItem?.label || noteItem?.value : String(noteItem ?? '');
      if (!noteStr) return 0;
      const target = noteStr.toLowerCase().trim();

      let fallback = null;
      if (typeof noteItem === 'object') {
        if (noteItem.confidence_score != null) fallback = noteItem.confidence_score;
        else if (noteItem.confidence != null) fallback = noteItem.confidence;
      }

      if (fallback == null) {
        const match = effectiveInternalNotesChoicesRef.current?.find((x) => {
          const s = String(typeof x === 'object' ? x?.title || x?.note || x?.label || x?.value : x || '').toLowerCase().trim();
          return s === target;
        });
        if (match && (match.confidence_score != null || match.confidence != null)) {
          fallback = match.confidence_score ?? match.confidence;
        }
      }

      if (fallback == null) {
        fallback = BASELINE_CONFIDENCE.internalNotes?.[target];
      }

      return calculateDoctorConfidenceScore(doctorId, 'internalNotes', target, fallback);
    },
    [doctorId, globalStoreVersion],
  );

  const effectiveDosageChoices = useMemo(() => {
    const list = [...(dosageChoices || []), ...(globalMedicineChoicesRegistry.dosage || [])];
    const norm = (s) => String(s || '').toLowerCase().trim().replace(/[\s_-]+/g, '');

    const allFreqSuggestions = [
      ...(mlSuggestionsMap?.frequency || []),
      ...(globalMedicineChoicesRegistry.mlSuggestions?.frequency || []),
    ];

    allFreqSuggestions.forEach((s) => {
      const val = String(s.value || s.label || '').trim();
      if (!val) return;
      const cleanVal = val.toLowerCase();
      const existing = list.find((x) => String(x.title || x.value || '').toLowerCase().trim() === cleanVal || norm(x.title || x.value) === norm(val));
      if (existing) {
        if (s.confidence != null) existing.confidence_score = s.confidence;
      } else {
        list.unshift({
          id: `ml-freq-${val}`,
          title: s.label || val,
          value: s.value || val,
          confidence_score: s.confidence,
        });
      }
    });

    (dosageRecommendations || []).forEach((rec) => {
      if (!rec?.frequency) return;
      const freq = String(rec.frequency).trim();
      const cleanFreq = freq.toLowerCase();
      const existing = list.find((x) => String(x.title || x.value || '').toLowerCase().trim() === cleanFreq || norm(x.title || x.value) === norm(freq));
      if (existing) {
        if (rec.frequency_confidence != null && existing.confidence_score == null) {
          existing.confidence_score = rec.frequency_confidence;
        }
      } else {
        list.unshift({
          id: `rec-freq-${freq}`,
          title: freq,
          value: freq,
          confidence_score: rec.frequency_confidence ?? rec.confidence_score ?? null,
        });
      }
    });

    // Supplement with Base ML catalog to ensure uniform 10 items
    ML_BASE_FREQUENCY_CATALOG.forEach((base) => {
      const cleanBase = base.title.toLowerCase();
      const existing = list.find((x) => String(x.title || x.value || '').toLowerCase().trim() === cleanBase || norm(x.title || x.value) === norm(base.value));
      if (existing) {
        if (existing.confidence_score == null) existing.confidence_score = base.confidence_score;
      } else {
        list.push({ ...base });
      }
    });

    // Deduplicate by normalized title & filter deleted items
    const seen = new Set();
    const uniqueList = [];
    list.forEach((item) => {
      const rawTitle = typeof item === 'object' ? item.title || item.value || '' : String(item || '');
      const key = normalizeFrequencyForSearch(rawTitle) || norm(rawTitle);
      if (key && !seen.has(key)) {
        if (!globalMedicineChoicesRegistry.isDeleted('dosage', key) && !globalMedicineChoicesRegistry.isDeleted('dosage', item.title) && !globalMedicineChoicesRegistry.isDeleted('dosage', item.value)) {
          seen.add(key);
          const displayTitle = normalizeDosageFrequencyLabel(rawTitle);
          uniqueList.push(
            typeof item === 'object'
              ? { ...item, title: displayTitle, value: displayTitle }
              : { id: `freq-${key}`, title: displayTitle, value: displayTitle }
          );
        }
      }
    });

    const q = String(dosageFreqSearchInput || '').trim();
    const qNorm = normalizeFrequencyForSearch(q);
    const sorted = uniqueList
      .filter((item) => {
        if (!q) return true;
        const itemRaw = String(item.title || item.value || '').toLowerCase();
        const itemNorm = normalizeFrequencyForSearch(item.title || item.value || '');
        return itemNorm.includes(qNorm) || itemRaw.includes(q.toLowerCase());
      })
      .sort((a, b) => {
        const scoreA = getConfidenceForDosage(a);
        const scoreB = getConfidenceForDosage(b);
        return scoreB - scoreA;
      });

    return sorted;
  }, [dosageChoices, mlSuggestionsMap?.frequency, dosageRecommendations, getConfidenceForDosage, dosageFreqSearchInput, globalStoreVersion]);
  effectiveDosageChoicesRef.current = effectiveDosageChoices;

  const effectiveInstructionChoices = useMemo(() => {
    const list = [...(instructionChoices || []), ...(globalMedicineChoicesRegistry.instruction || [])];
    const norm = (s) => String(s || '').toLowerCase().trim().replace(/[\s_-]+/g, '');

    const allInstSuggestions = [
      ...(mlSuggestionsMap?.instruction || []),
      ...(globalMedicineChoicesRegistry.mlSuggestions?.instruction || []),
    ];

    allInstSuggestions.forEach((s) => {
      const rawVal = String(s.value || s.label || '').trim();
      if (!rawVal) return;
      const displayVal = s.label || mapPredictedInstruction(rawVal, list) || rawVal.replace(/_/g, ' ');
      const cleanVal = displayVal.toLowerCase();
      const existing = list.find((x) => String(x.title || x.value || '').toLowerCase().trim() === cleanVal || norm(x.title || x.value) === norm(displayVal) || norm(x.title || x.value) === norm(rawVal));
      if (existing) {
        if (s.confidence != null) existing.confidence_score = s.confidence;
      } else {
        list.unshift({
          id: `ml-inst-${rawVal}`,
          title: displayVal,
          rawValue: rawVal,
          value: rawVal,
          confidence_score: s.confidence,
        });
      }
    });

    (dosageRecommendations || []).forEach((rec) => {
      if (!rec?.instructions) return;
      const rawVal = String(rec.instructions).trim();
      const displayVal = mapPredictedInstruction(rawVal, list) || rawVal.replace(/_/g, ' ');
      const cleanVal = displayVal.toLowerCase();
      const existing = list.find((x) => String(x.title || x.value || '').toLowerCase().trim() === cleanVal || norm(x.title || x.value) === norm(displayVal) || norm(x.title || x.value) === norm(rawVal));
      if (existing) {
        if (rec.instructions_confidence != null && existing.confidence_score == null) {
          existing.confidence_score = rec.instructions_confidence;
        }
      } else {
        list.unshift({
          id: `rec-inst-${rawVal}`,
          title: displayVal,
          rawValue: rawVal,
          value: rawVal,
          confidence_score: rec.instructions_confidence ?? null,
        });
      }
    });

    // Supplement with Base ML catalog to ensure uniform 10 items
    ML_BASE_INSTRUCTION_CATALOG.forEach((base) => {
      const cleanBase = base.title.toLowerCase();
      const existing = list.find((x) => String(x.title || x.value || '').toLowerCase().trim() === cleanBase || norm(x.title || x.value) === norm(base.value));
      if (existing) {
        if (existing.confidence_score == null) existing.confidence_score = base.confidence_score;
      } else {
        list.push({ ...base });
      }
    });

    const seen = new Set();
    const uniqueList = [];
    list.forEach((item) => {
      const key = norm(item.title || item.value || '');
      if (key && !seen.has(key)) {
        if (!globalMedicineChoicesRegistry.isDeleted('instruction', key) && !globalMedicineChoicesRegistry.isDeleted('instruction', item.title) && !globalMedicineChoicesRegistry.isDeleted('instruction', item.value)) {
          seen.add(key);
          uniqueList.push(item);
        }
      }
    });

    const q = String(instructionSearchInput || '').trim().toLowerCase();
    const sorted = uniqueList
      .filter((item) => {
        if (!q) return true;
        return String(item.title || item.value || '').toLowerCase().includes(q);
      })
      .sort((a, b) => {
        const scoreA = getConfidenceForInstruction(a);
        const scoreB = getConfidenceForInstruction(b);
        return scoreB - scoreA;
      });

    return sorted;
  }, [instructionChoices, mlSuggestionsMap?.instruction, dosageRecommendations, getConfidenceForInstruction, instructionSearchInput, globalStoreVersion]);
  effectiveInstructionChoicesRef.current = effectiveInstructionChoices;

  const effectiveDurationTypeChoices = useMemo(() => {
    const list = [...(durationTypeChoices || []), ...(globalMedicineChoicesRegistry.durationType || [])].filter((type) => !/^\d+$/.test(String(type?.title || "").trim()));
    const norm = (s) => normalizeDurationTypeValue(s);

    const allDTypeSuggestions = [
      ...(mlSuggestionsMap?.durationType || []),
      ...(globalMedicineChoicesRegistry.mlSuggestions?.durationType || []),
    ];

    allDTypeSuggestions.forEach((s) => {
      const val = String(s.value || s.label || '').trim();
      if (!val || /^\d+$/.test(val)) return;
      const cleanVal = val.toLowerCase();
      const existing = list.find((x) => String(x.title || x.value || '').toLowerCase().trim() === cleanVal || norm(x.title || x.value) === norm(val));
      if (existing) {
        if (s.confidence != null) existing.confidence_score = s.confidence;
      } else {
        list.unshift({
          id: `ml-dtype-${val}`,
          title: s.label || formatDurationLabel(val) || val,
          rawValue: val,
          value: val,
          confidence_score: s.confidence,
        });
      }
    });

    (dosageRecommendations || []).forEach((rec) => {
      if (!rec?.duration_type || /^\d+$/.test(String(rec.duration_type))) return;
      const val = String(rec.duration_type).trim();
      const cleanVal = val.toLowerCase();
      const existing = list.find((x) => String(x.title || x.value || '').toLowerCase().trim() === cleanVal || norm(x.title || x.value) === norm(val));
      if (existing) {
        if (rec.duration_type_confidence != null && existing.confidence_score == null) {
          existing.confidence_score = rec.duration_type_confidence;
        }
      } else {
        list.unshift({
          id: `rec-dtype-${val}`,
          title: formatDurationLabel(val) || val,
          rawValue: val,
          value: val,
          confidence_score: rec.duration_type_confidence ?? null,
        });
      }
    });

    // Supplement with Base ML catalog to ensure uniform items
    ML_BASE_DURATION_TYPE_CATALOG.forEach((base) => {
      const cleanBase = base.title.toLowerCase();
      const existing = list.find((x) => String(x.title || x.value || '').toLowerCase().trim() === cleanBase || norm(x.title || x.value) === norm(base.value));
      if (existing) {
        if (existing.confidence_score == null) existing.confidence_score = base.confidence_score;
      } else {
        list.push({ ...base });
      }
    });

    const seen = new Set();
    const uniqueList = [];
    list.forEach((item) => {
      const key = norm(item.title || item.value || '');
      if (key && !seen.has(key)) {
        if (!globalMedicineChoicesRegistry.isDeleted('durationType', key) && !globalMedicineChoicesRegistry.isDeleted('durationType', item.title) && !globalMedicineChoicesRegistry.isDeleted('durationType', item.value)) {
          seen.add(key);
          uniqueList.push({
            ...item,
            title: formatDurationLabel(item.title || item.value || key),
            value: key,
          });
        }
      }
    });

    const q = String(durationTypeSearchInput || '').trim().toLowerCase();
    const sorted = uniqueList
      .filter((item) => {
        if (!q) return true;
        return String(item.title || item.value || '').toLowerCase().includes(q);
      })
      .sort((a, b) => {
        const scoreA = getConfidenceForDurationType(a);
        const scoreB = getConfidenceForDurationType(b);
        if (scoreB !== scoreA) return scoreB - scoreA;
        return String(a.title || a.value || '').localeCompare(String(b.title || b.value || ''));
      });

    return sorted;
  }, [durationTypeChoices, mlSuggestionsMap?.durationType, dosageRecommendations, getConfidenceForDurationType, durationTypeSearchInput, globalStoreVersion]);
  effectiveDurationTypeChoicesRef.current = effectiveDurationTypeChoices;

  const effectiveDurationChoices = useMemo(() => {
    const list = [...(durationChoices || []), ...(globalMedicineChoicesRegistry.duration || [])];

    const allDurSuggestions = [
      ...(mlSuggestionsMap?.duration || []),
      ...(globalMedicineChoicesRegistry.mlSuggestions?.duration || []),
    ];

    allDurSuggestions.forEach((s) => {
      const val = String(s.value ?? s.label ?? '').trim().replace(/\.0$/, '');
      if (!val) return;
      const existing = list.find((x) => String(x.title ?? x.value ?? '').trim().replace(/\.0$/, '') === val);
      if (existing) {
        if (s.confidence != null) existing.confidence_score = s.confidence;
      } else {
        list.unshift({
          id: `ml-dur-${val}`,
          title: val,
          value: Number(val) || val,
          confidence_score: s.confidence,
        });
      }
    });

    (dosageRecommendations || []).forEach((rec) => {
      if (rec?.duration == null) return;
      const val = String(rec.duration).trim().replace(/\.0$/, '');
      if (!val) return;
      const existing = list.find((x) => String(x.title ?? x.value ?? '').trim().replace(/\.0$/, '') === val);
      if (existing) {
        if (rec.duration_confidence != null && existing.confidence_score == null) {
          existing.confidence_score = rec.duration_confidence;
        }
      } else {
        list.unshift({
          id: `rec-dur-${val}`,
          title: val,
          value: Number(val) || val,
          confidence_score: rec.duration_confidence ?? null,
        });
      }
    });

    // Supplement with Base ML catalog to ensure uniform 10 items
    ML_BASE_DURATION_CATALOG.forEach((base) => {
      const baseVal = String(base.value);
      const existing = list.find((x) => String(x.title ?? x.value ?? '').trim().replace(/\.0$/, '') === baseVal);
      if (existing) {
        if (existing.confidence_score == null) existing.confidence_score = base.confidence_score;
      } else {
        list.push({ ...base });
      }
    });

    const seen = new Set();
    const uniqueList = [];
    list.forEach((item) => {
      const key = String(item.title ?? item.value ?? '').trim().replace(/\.0$/, '');
      if (key && !seen.has(key)) {
        if (!globalMedicineChoicesRegistry.isDeleted('duration', key) && !globalMedicineChoicesRegistry.isDeleted('duration', item.title) && !globalMedicineChoicesRegistry.isDeleted('duration', item.value)) {
          seen.add(key);
          uniqueList.push(item);
        }
      }
    });

    const q = String(durationSearchInput || '').trim().toLowerCase();
    const sorted = uniqueList
      .filter((item) => {
        if (!q) return true;
        return String(item.title ?? item.value ?? '').toLowerCase().includes(q);
      })
      .sort((a, b) => {
        const scoreA = getConfidenceForDuration(a);
        const scoreB = getConfidenceForDuration(b);
        if (scoreB !== scoreA) return scoreB - scoreA;
        return (Number(a.title || a.value) || 0) - (Number(b.title || b.value) || 0);
      });

    return sorted;
  }, [durationChoices, mlSuggestionsMap?.duration, dosageRecommendations, getConfidenceForDuration, durationSearchInput, globalStoreVersion]);
  effectiveDurationChoicesRef.current = effectiveDurationChoices;

  const effectiveTypeChoices = useMemo(() => {
    const list = [
      ...(medicineTypeOptions || []).map((opt) => {
        const str = typeof opt === 'object' ? opt?.label || opt?.value || opt?.title : String(opt || '');
        return {
          id: `type-opt-${str}`,
          title: str,
          value: str,
          confidence_score: null,
        };
      }),
      ...(globalMedicineChoicesRegistry.type || []),
    ];

    const allTypeSuggestions = [
      ...(mlSuggestionsMap?.type || []),
      ...(globalMedicineChoicesRegistry.mlSuggestions?.type || []),
    ];

    allTypeSuggestions.forEach((s) => {
      const val = String(s.value || s.label || '').trim();
      if (!val) return;
      const cleanVal = val.toLowerCase();
      const existing = list.find((x) => String(x.title || x.value || '').toLowerCase().trim() === cleanVal);
      if (existing) {
        if (s.confidence != null) existing.confidence_score = s.confidence;
      } else {
        list.unshift({
          id: `ml-type-${val}`,
          title: s.label || val,
          value: val,
          confidence_score: s.confidence,
        });
      }
    });

    (dosageRecommendations || []).forEach((rec) => {
      const val = String(rec?.dosage_form || rec?.type || '').trim();
      if (!val) return;
      const cleanVal = val.toLowerCase();
      const existing = list.find((x) => String(x.title || x.value || '').toLowerCase().trim() === cleanVal);
      const conf = rec.dosage_form_confidence ?? rec.type_confidence ?? rec.confidence_score ?? null;
      if (existing) {
        if (conf != null && existing.confidence_score == null) {
          existing.confidence_score = conf;
        }
      } else {
        list.unshift({
          id: `rec-type-${val}`,
          title: val,
          value: val,
          confidence_score: conf,
        });
      }
    });

    // Supplement with Base ML catalog to ensure uniform 10 items
    ML_BASE_TYPE_CATALOG.forEach((base) => {
      const cleanBase = base.title.toLowerCase();
      const existing = list.find((x) => String(x.title || x.value || '').toLowerCase().trim() === cleanBase);
      if (existing) {
        if (existing.confidence_score == null) existing.confidence_score = base.confidence_score;
      } else {
        list.push({ ...base });
      }
    });

    // Ensure all items have valid confidence score
    list.forEach((item, idx) => {
      if (item.confidence_score == null) {
        const key = String(item.title || item.value || '').toLowerCase().trim();
        const baseConf = BASELINE_CONFIDENCE.type?.[key];
        item.confidence_score = baseConf != null ? baseConf : Math.max(0.60, 0.95 - idx * 0.03);
      }
    });

    const seen = new Set();
    const uniqueList = [];
    list.forEach((item) => {
      const key = String(item.title || item.value || '').toLowerCase().trim();
      if (key && !seen.has(key)) {
        if (!globalMedicineChoicesRegistry.isDeleted('type', key) && !globalMedicineChoicesRegistry.isDeleted('type', item.title) && !globalMedicineChoicesRegistry.isDeleted('type', item.value)) {
          seen.add(key);
          uniqueList.push(item);
        }
      }
    });

    const q = String(typeSearchInput || '').trim().toLowerCase();
    const sorted = uniqueList
      .filter((item) => {
        if (!q) return true;
        return String(item.title || item.value || '').toLowerCase().includes(q);
      })
      .sort((a, b) => {
        const scoreA = getConfidenceForType(a);
        const scoreB = getConfidenceForType(b);
        return scoreB - scoreA;
      });

    return sorted;
  }, [medicineTypeOptions, mlSuggestionsMap?.type, dosageRecommendations, getConfidenceForType, typeSearchInput, globalStoreVersion]);
  effectiveTypeChoicesRef.current = effectiveTypeChoices;

  const effectiveQuantityChoices = useMemo(() => {
    const list = [...(quantityChoices || []), ...(globalMedicineChoicesRegistry.quantity || [])];
    const allQtySuggestions = [
      ...(mlSuggestionsMap?.quantity || []),
      ...(globalMedicineChoicesRegistry.mlSuggestions?.quantity || []),
    ];

    allQtySuggestions.forEach((s) => {
      const val = String(s.value ?? s.label ?? '').trim();
      if (!val) return;
      const existing = list.find((x) => String(x.title ?? x.value ?? '').trim() === val);
      if (existing) {
        if (s.confidence != null) existing.confidence_score = s.confidence;
      } else {
        list.unshift({
          id: `ml-qty-${val}`,
          title: String(val),
          value: Number(val) || val,
          confidence_score: s.confidence,
        });
      }
    });

    (dosageRecommendations || []).forEach((rec) => {
      if (rec?.quantity == null) return;
      const val = String(rec.quantity).trim();
      if (!val) return;
      const existing = list.find((x) => String(x.title ?? x.value ?? '').trim() === val);
      if (existing) {
        if (rec.quantity_confidence != null && existing.confidence_score == null) {
          existing.confidence_score = rec.quantity_confidence;
        }
      } else {
        list.unshift({
          id: `rec-qty-${val}`,
          title: val,
          value: Number(val) || val,
          confidence_score: rec.quantity_confidence ?? null,
        });
      }
    });

    // Supplement with Base ML catalog to ensure uniform 10 items
    ML_BASE_QUANTITY_CATALOG.forEach((base) => {
      const baseVal = String(base.value);
      const existing = list.find((x) => String(x.title ?? x.value ?? '').trim() === baseVal);
      if (existing) {
        if (existing.confidence_score == null) existing.confidence_score = base.confidence_score;
      } else {
        list.push({ ...base });
      }
    });

    // Ensure all items have valid confidence score
    list.forEach((item, idx) => {
      if (item.confidence_score == null) {
        const key = String(item.title ?? item.value ?? '').trim();
        const baseConf = BASELINE_CONFIDENCE.quantity?.[key];
        item.confidence_score = baseConf != null ? baseConf : Math.max(0.60, 0.95 - idx * 0.03);
      }
    });

    const seen = new Set();
    const uniqueList = [];
    list.forEach((item) => {
      const key = String(item.title ?? item.value ?? '').trim();
      if (key && !seen.has(key)) {
        if (!globalMedicineChoicesRegistry.isDeleted('quantity', key) && !globalMedicineChoicesRegistry.isDeleted('quantity', item.title) && !globalMedicineChoicesRegistry.isDeleted('quantity', item.value)) {
          seen.add(key);
          uniqueList.push(item);
        }
      }
    });

    const q = String(quantitySearchInput || '').trim().toLowerCase();
    const sorted = uniqueList
      .filter((item) => {
        if (!q) return true;
        return String(item.title ?? item.value ?? '').toLowerCase().includes(q);
      })
      .sort((a, b) => {
        const scoreA = getConfidenceForQuantity(a);
        const scoreB = getConfidenceForQuantity(b);
        return scoreB - scoreA;
      });

    return sorted;
  }, [quantityChoices, mlSuggestionsMap?.quantity, dosageRecommendations, getConfidenceForQuantity, quantitySearchInput, globalStoreVersion]);
  effectiveQuantityChoicesRef.current = effectiveQuantityChoices;

  const effectiveRouteChoices = useMemo(() => {
    const list = [
      ...(routeChoices || []),
      ...(globalMedicineChoicesRegistry.route || []),
    ];
    const norm = (s) => String(s || '').toLowerCase().trim().replace(/[\s_-]+/g, '');

    (mlSuggestionsMap?.route || []).forEach((s) => {
      const val = String(s.value || s.label || '').trim();
      if (!val) return;
      const cleanVal = val.toLowerCase();
      const existing = list.find((x) => String(x.title || x.label || x.value || x).toLowerCase().trim() === cleanVal || norm(x.title || x.label || x.value || x) === norm(val));
      if (existing) {
        if (typeof existing === 'object' && s.confidence != null) existing.confidence_score = s.confidence;
      } else {
        list.unshift({
          id: `ml-route-${val}`,
          title: val,
          label: val,
          value: val,
          confidence_score: s.confidence,
        });
      }
    });

    (dosageRecommendations || []).forEach((rec) => {
      if (!rec?.route_of_administration) return;
      const val = String(rec.route_of_administration).trim();
      const cleanVal = val.toLowerCase();
      const existing = list.find((x) => String(x.title || x.label || x.value || x).toLowerCase().trim() === cleanVal || norm(x.title || x.label || x.value || x) === norm(val));
      if (existing) {
        if (typeof existing === 'object' && rec.route_confidence != null && existing.confidence_score == null) {
          existing.confidence_score = rec.route_confidence;
        }
      } else {
        list.unshift({
          id: `rec-route-${val}`,
          title: val,
          label: val,
          value: val,
          confidence_score: rec.route_confidence ?? null,
        });
      }
    });

    // Supplement with Base ML catalog to ensure uniform 10 items
    ML_BASE_ROUTE_CATALOG.forEach((base) => {
      const cleanBase = base.title.toLowerCase();
      const existing = list.find((x) => String(x.title || x.label || x.value || x).toLowerCase().trim() === cleanBase || norm(x.title || x.label || x.value || x) === norm(base.value));
      if (existing) {
        if (typeof existing === 'object' && existing.confidence_score == null) existing.confidence_score = base.confidence_score;
      } else {
        list.push({ ...base });
      }
    });

    const seen = new Set();
    const uniqueList = [];
    list.forEach((item) => {
      const titleStr = typeof item === 'object' ? item.title || item.label || item.value : String(item || '');
      const key = norm(titleStr);
      if (key && !seen.has(key)) {
        if (!globalMedicineChoicesRegistry.isDeleted('route', key) && !globalMedicineChoicesRegistry.isDeleted('route', titleStr)) {
          seen.add(key);
          uniqueList.push(typeof item === 'object' ? item : { id: `route-${titleStr}`, title: titleStr, label: titleStr, value: titleStr });
        }
      }
    });

    const q = String(routeText || '').trim().toLowerCase();
    const sorted = uniqueList
      .filter((item) => {
        if (!q) return true;
        const str = String(item.title || item.label || item.value || '').toLowerCase();
        return str.includes(q);
      })
      .sort((a, b) => {
        const scoreA = getConfidenceForRoute(a);
        const scoreB = getConfidenceForRoute(b);
        return scoreB - scoreA;
      });

    return sorted;
  }, [routeChoices, mlSuggestionsMap?.route, dosageRecommendations, getConfidenceForRoute, routeText, globalStoreVersion]);
  effectiveRouteChoicesRef.current = effectiveRouteChoices;

  const effectiveInternalNotesChoices = useMemo(() => {
    const list = [
      ...(internalNotesChoices || []),
      ...(globalMedicineChoicesRegistry.internalNotes || []),
    ];
    const norm = (s) => String(s || '').toLowerCase().trim().replace(/[\s_-]+/g, '');

    ML_BASE_INTERNAL_NOTES_CATALOG.forEach((base) => {
      const cleanBase = base.title.toLowerCase();
      const existing = list.find((x) => String(x.title || x.note || x.label || x.value || x).toLowerCase().trim() === cleanBase || norm(x.title || x.note || x.label || x.value || x) === norm(base.value));
      if (existing) {
        if (typeof existing === 'object' && existing.confidence_score == null && existing.confidence == null) existing.confidence = base.confidence_score;
      } else {
        list.push({ ...base });
      }
    });

    const seen = new Set();
    const uniqueList = [];
    list.forEach((item) => {
      const titleStr = typeof item === 'object' ? item.title || item.note || item.label || item.value : String(item || '');
      const key = norm(titleStr);
      if (key && !seen.has(key)) {
        if (!globalMedicineChoicesRegistry.isDeleted('internalNotes', key) && !globalMedicineChoicesRegistry.isDeleted('internalNotes', titleStr)) {
          seen.add(key);
          uniqueList.push(typeof item === 'object' ? item : { id: `note-${titleStr}`, title: titleStr, note: titleStr, label: titleStr, value: titleStr });
        }
      }
    });

    const q = String(internalNotesSearchInput || '').trim().toLowerCase();
    const sorted = uniqueList
      .filter((item) => {
        if (!q) return true;
        const str = String(item.title || item.note || item.label || item.value || '').toLowerCase();
        return str.includes(q);
      })
      .sort((a, b) => {
        const scoreA = getConfidenceForInternalNotes(a);
        const scoreB = getConfidenceForInternalNotes(b);
        return scoreB - scoreA;
      });

    return sorted;
  }, [internalNotesChoices, internalNotesSearchInput, getConfidenceForInternalNotes, globalStoreVersion]);
  effectiveInternalNotesChoicesRef.current = effectiveInternalNotesChoices;

  // Sync any prefilled or suggestion-chip selected values to dropdowns & backend database
  useEffect(() => {
    if (medicine?.frequency) {
      ensureValueSavedToDropdownAndBackend("frequency", medicine.frequency, medicine.frequency_confidence);
    }
    if (medicine?.Intake) {
      ensureValueSavedToDropdownAndBackend("instruction", medicine.Intake, medicine.instructions_confidence);
    }
    if (medicine?.durationType && !/^\d+$/.test(String(medicine.durationType).trim())) {
      ensureValueSavedToDropdownAndBackend("durationType", formatDurationLabel(medicine.durationType) || medicine.durationType, medicine.duration_type_confidence);
    }
    if (medicine?.durationNumber) {
      ensureValueSavedToDropdownAndBackend("duration", medicine.durationNumber, medicine.duration_confidence);
    }
    if (medicine?.quantity) {
      ensureValueSavedToDropdownAndBackend("quantity", medicine.quantity, medicine.quantity_confidence);
    }
    if (medicine?.route_of_administration) {
      ensureValueSavedToDropdownAndBackend("route", medicine.route_of_administration, medicine.route_confidence);
    }
  }, [
    medicine?.frequency,
    medicine?.Intake,
    medicine?.durationType,
    medicine?.durationNumber,
    medicine?.quantity,
    medicine?.route_of_administration,
    ensureValueSavedToDropdownAndBackend
  ]);

  // --- Infinite scrolling state for dropdowns ---
  const DROPDOWN_PAGE_SIZE = 25;
  const [dropdownDisplayCounts, setDropdownDisplayCounts] = useState({
    dosage: DROPDOWN_PAGE_SIZE,
    instruction: DROPDOWN_PAGE_SIZE,
    durationType: DROPDOWN_PAGE_SIZE,
    duration: DROPDOWN_PAGE_SIZE,
    quantity: DROPDOWN_PAGE_SIZE,
    route: DROPDOWN_PAGE_SIZE,
    internal_notes: DROPDOWN_PAGE_SIZE,
    type: DROPDOWN_PAGE_SIZE,
  });

  const [dropdownLoadingMore, setDropdownLoadingMore] = useState({
    dosage: false,
    instruction: false,
    durationType: false,
    duration: false,
    quantity: false,
    route: false,
    internal_notes: false,
    type: false,
  });

  const [dropdownBackendPages, setDropdownBackendPages] = useState({
    dosage: 1,
    instruction: 1,
    durationType: 1,
    duration: 1,
    quantity: 1,
    route: 1,
    internal_notes: 1,
  });

  const [dropdownHasMoreBackend, setDropdownHasMoreBackend] = useState({
    dosage: false,
    instruction: false,
    durationType: false,
    duration: false,
    quantity: false,
    route: false,
    internal_notes: false,
  });

  const handleDropdownPopupScroll = useCallback(
    (field, e) => {
      const target = e?.target;
      if (!target) return;

      const isNearBottom = target.scrollTop + target.clientHeight >= target.scrollHeight - 35;
      if (!isNearBottom) return;
      if (dropdownLoadingMore[field]) return;

      let totalInMemory = 0;
      let settingType = "";
      let setChoicesFn = null;

      if (field === "dosage") {
        totalInMemory = (effectiveDosageChoices || []).length;
        settingType = "dosage_frequency";
        setChoicesFn = setDosageChoices;
      } else if (field === "instruction") {
        totalInMemory = (effectiveInstructionChoices || []).length;
        settingType = "instruction";
        setChoicesFn = setInstructionChoices;
      } else if (field === "durationType") {
        totalInMemory = (effectiveDurationTypeChoices || []).length;
        settingType = "duration_type";
        setChoicesFn = setDurationTypeChoices;
      } else if (field === "duration") {
        totalInMemory = (effectiveDurationChoices || []).length;
        settingType = "duration";
        setChoicesFn = setDurationChoices;
      } else if (field === "quantity") {
        totalInMemory = (effectiveQuantityChoices || quantityChoices || []).length;
        settingType = "quantity";
        setChoicesFn = setQuantityChoices;
      } else if (field === "route") {
        totalInMemory = (effectiveRouteChoices || routeChoices || []).length;
        settingType = "route_of_administration";
        setChoicesFn = setRouteChoices;
      } else if (field === "internal_notes") {
        totalInMemory = (effectiveInternalNotesChoices || internalNotesChoices || []).length;
        settingType = "internal_notes";
        setChoicesFn = setInternalNotesChoices;
      } else if (field === "type") {
        totalInMemory = (effectiveTypeChoices || []).length;
      }

      const currentCount = dropdownDisplayCounts[field] || DROPDOWN_PAGE_SIZE;

      if (currentCount < totalInMemory) {
        setDropdownLoadingMore((prev) => ({ ...prev, [field]: true }));
        setTimeout(() => {
          setDropdownDisplayCounts((prev) => ({
            ...prev,
            [field]: Math.min(prev[field] + DROPDOWN_PAGE_SIZE, totalInMemory),
          }));
          setDropdownLoadingMore((prev) => ({ ...prev, [field]: false }));
        }, 220);
        return;
      }

      if (!dropdownHasMoreBackend[field]) {
        return;
      }

      if (settingType && doctorId) {
        const nextPage = (dropdownBackendPages[field] || 1) + 1;
        setDropdownLoadingMore((prev) => ({ ...prev, [field]: true }));

        fetchMedicineSettingCached(doctorId, settingType, "", nextPage, 30)
          .then((res) => {
            const newItems = res?.data?.results || [];
            if (Array.isArray(newItems) && newItems.length > 0) {
              if (setChoicesFn) {
                setChoicesFn((prev) => {
                  const existingIds = new Set((prev || []).map((x) => x.id));
                  const filtered = newItems.filter((x) => !existingIds.has(x.id));
                  return [...(prev || []), ...filtered];
                });
              }
              setDropdownBackendPages((prev) => ({ ...prev, [field]: nextPage }));
              setDropdownDisplayCounts((prev) => ({
                ...prev,
                [field]: prev[field] + newItems.length,
              }));
              if (!res.data?.next || newItems.length < 30) {
                setDropdownHasMoreBackend((prev) => ({ ...prev, [field]: false }));
              }
            } else {
              setDropdownHasMoreBackend((prev) => ({ ...prev, [field]: false }));
            }
          })
          .catch(() => {
            setDropdownHasMoreBackend((prev) => ({ ...prev, [field]: false }));
          })
          .finally(() => {
            setDropdownLoadingMore((prev) => ({ ...prev, [field]: false }));
          });
      }
    },
    [
      dropdownLoadingMore,
      dropdownDisplayCounts,
      dropdownBackendPages,
      dropdownHasMoreBackend,
      effectiveDosageChoices,
      effectiveInstructionChoices,
      effectiveDurationTypeChoices,
      effectiveDurationChoices,
      effectiveQuantityChoices,
      quantityChoices,
      effectiveRouteChoices,
      routeChoices,
      effectiveInternalNotesChoices,
      internalNotesChoices,
      effectiveTypeChoices,
      doctorId,
    ]
  );

  const renderDropdownLoader = (field) => {
    if (!dropdownLoadingMore[field]) return null;
    return (
      <div
        className="infinite-scroll-loader"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "8px",
          padding: "8px 12px",
          color: "#0284c7",
          fontSize: "12px",
          fontWeight: 500,
          background: "#F0F9FF",
          borderTop: "1px solid #BAE6FD",
        }}
      >
        <Spin size="small" />
        <span>Loading more data...</span>
      </div>
    );
  };

  // Auto-fill highest confidence score / suggested data into un-modified columns.
  // CRITICAL FIX: Auto-selection MUST happen ONLY ONCE when the medicine is first selected.
  // Auto-selection of highest confidence score options across all tabs
  useEffect(() => {
    if (!medicine?.drug_name) return;

    const currentMed = prescriptionRef.current?.[index] || medicine;

    let changed = false;
    let typeVal = currentMed.type;
    let freqVal = currentMed.frequency;
    let freqObj = currentMed.frequency_obj;
    let intakeVal = currentMed.Intake;
    let intakeObj = currentMed.Intake_obj;
    let durTypeVal = currentMed.durationType;
    let durVal = currentMed.duration;
    let durNumVal = currentMed.durationNumber;
    let routeVal = currentMed.route_of_administration;
    let qtyVal = currentMed.quantity;

    // 1. Type (Form) - Auto-select ONLY highest confidence score form
    if (!currentMed._userCleared?.type && !currentMed._userModified?.type && effectiveTypeChoices?.length > 0) {
      let highestChoice = effectiveTypeChoices[0];
      let highestScore = getConfidenceForType(highestChoice);
      for (let i = 1; i < effectiveTypeChoices.length; i++) {
        const itemScore = getConfidenceForType(effectiveTypeChoices[i]);
        if (itemScore > highestScore) {
          highestScore = itemScore;
          highestChoice = effectiveTypeChoices[i];
        }
      }
      const val = typeof highestChoice === 'string' ? highestChoice : (highestChoice.value || highestChoice.title);
      const currentTypeChoice = typeVal
        ? effectiveTypeChoices.find((x) => {
            const xVal = typeof x === 'string' ? x : (x?.value || x?.title || x?.label);
            return String(xVal || '').toLowerCase().trim() === String(typeVal || '').toLowerCase().trim();
          })
        : null;
      const currentScore = currentTypeChoice ? getConfidenceForType(currentTypeChoice) : (typeVal ? getConfidenceForType(typeVal) : 0);

      if (val && val !== typeVal && (!typeVal || highestScore > currentScore || (!currentMed._autoFilled && highestScore >= currentScore))) {
        typeVal = val;
        changed = true;
      }
    }

    // 2. Dosage Frequency - Auto-select ONLY highest confidence score frequency
    if (!currentMed._userCleared?.frequency && !currentMed._userModified?.frequency && effectiveDosageChoices?.length > 0) {
      let highestChoice = effectiveDosageChoices[0];
      let highestScore = getConfidenceForDosage(highestChoice);
      for (let i = 1; i < effectiveDosageChoices.length; i++) {
        const itemScore = getConfidenceForDosage(effectiveDosageChoices[i]);
        if (itemScore > highestScore) {
          highestScore = itemScore;
          highestChoice = effectiveDosageChoices[i];
        }
      }

      const topVal = normalizeDosageFrequencyLabel(highestChoice.title || highestChoice.value);
      const normFreq = (s) => String(s || '').toLowerCase().trim().replace(/[\s_—–-]+/g, '');
      const currentFreqChoice = freqVal
        ? effectiveDosageChoices.find((x) => {
            const xTitle = String(x?.title || x?.value || '');
            return xTitle.toLowerCase().trim() === freqVal.toLowerCase().trim() ||
              normFreq(xTitle) === normFreq(freqVal) ||
              normalizeDosageFrequencyLabel(xTitle) === normalizeDosageFrequencyLabel(freqVal);
          })
        : null;
      const currentScore = currentFreqChoice ? getConfidenceForDosage(currentFreqChoice) : (freqVal ? getConfidenceForDosage(freqVal) : 0);

      // Always auto-select highest confidence option if not manually modified by user
      if (topVal && topVal !== freqVal && (!freqVal || highestScore > currentScore || (!currentMed._autoFilled && highestScore >= currentScore))) {
        freqVal = topVal;
        freqObj = highestChoice;
        changed = true;
      }
    }

    // 3. Intake / Instructions - Auto-select ONLY highest confidence score instruction
    if (!currentMed._userCleared?.Intake && !currentMed._userModified?.Intake && effectiveInstructionChoices?.length > 0) {
      let highestChoice = effectiveInstructionChoices[0];
      let highestScore = getConfidenceForInstruction(highestChoice);
      for (let i = 1; i < effectiveInstructionChoices.length; i++) {
        const itemScore = getConfidenceForInstruction(effectiveInstructionChoices[i]);
        if (itemScore > highestScore) {
          highestScore = itemScore;
          highestChoice = effectiveInstructionChoices[i];
        }
      }
      const topVal = highestChoice.title || highestChoice.value;
      const normInst = (s) => String(s || '').toLowerCase().trim().replace(/[\s_-]+/g, '');
      const currentIntakeChoice = intakeVal
        ? effectiveInstructionChoices.find((x) => {
            const xTitle = String(x?.title || x?.value || x?.rawValue || '');
            return xTitle.toLowerCase().trim() === String(intakeVal || '').toLowerCase().trim() ||
              normInst(xTitle) === normInst(intakeVal);
          })
        : null;
      const currentScore = currentIntakeChoice ? getConfidenceForInstruction(currentIntakeChoice) : (intakeVal ? getConfidenceForInstruction(intakeVal) : 0);

      if (topVal && topVal !== intakeVal && (!intakeVal || highestScore > currentScore || (!currentMed._autoFilled && highestScore >= currentScore))) {
        intakeVal = topVal;
        intakeObj = highestChoice;
        changed = true;
      }
    }

    // 4. Duration Type - Auto-select ONLY highest confidence score duration type (consistent with other tabs)
    if (!currentMed._userCleared?.durationType && !currentMed._userModified?.durationType && effectiveDurationTypeChoices?.length > 0) {
      let highestChoice = effectiveDurationTypeChoices[0];
      let highestScore = getConfidenceForDurationType(highestChoice);
      for (let i = 1; i < effectiveDurationTypeChoices.length; i++) {
        const itemScore = getConfidenceForDurationType(effectiveDurationTypeChoices[i]);
        if (itemScore > highestScore) {
          highestScore = itemScore;
          highestChoice = effectiveDurationTypeChoices[i];
        }
      }
      const rawDt = typeof highestChoice === 'string' ? highestChoice : (highestChoice.title || highestChoice.value);
      const topVal = formatDurationLabel(rawDt) || "Days";
      const currentDurTypeChoice = durTypeVal
        ? effectiveDurationTypeChoices.find((x) => {
            const xTitle = typeof x === 'string' ? x : (x?.title || x?.value || x?.rawValue);
            return String(xTitle || '').toLowerCase().trim() === String(durTypeVal || '').toLowerCase().trim();
          })
        : null;
      const currentScore = currentDurTypeChoice ? getConfidenceForDurationType(currentDurTypeChoice) : (durTypeVal ? getConfidenceForDurationType(durTypeVal) : 0);
      const isSameVal = String(topVal).toLowerCase().trim() === String(durTypeVal || '').toLowerCase().trim();

      if (topVal && !isSameVal && (!durTypeVal || highestScore > currentScore || (!currentMed._autoFilled && highestScore >= currentScore))) {
        durTypeVal = topVal;
        changed = true;
      }
    }

    // 5. Duration Number - Auto-select ONLY highest confidence score duration number (consistent with other tabs)
    if (!currentMed._userCleared?.durationNumber && !currentMed._userModified?.durationNumber && effectiveDurationChoices?.length > 0) {
      let highestChoice = effectiveDurationChoices[0];
      let highestScore = getConfidenceForDuration(highestChoice);
      for (let i = 1; i < effectiveDurationChoices.length; i++) {
        const itemScore = getConfidenceForDuration(effectiveDurationChoices[i]);
        if (itemScore > highestScore) {
          highestScore = itemScore;
          highestChoice = effectiveDurationChoices[i];
        }
      }
      const rawVal = highestChoice.title !== undefined ? highestChoice.title : highestChoice.value;
      const topNumVal = rawVal !== undefined && rawVal !== null && rawVal !== '' ? (Number(rawVal) || rawVal) : null;
      const currentDurNumChoice = durNumVal != null && durNumVal !== ''
        ? effectiveDurationChoices.find((x) => {
            const xVal = x?.title ?? x?.value ?? x?.rawValue;
            return String(xVal).trim() === String(durNumVal).trim();
          })
        : null;
      const currentScore = currentDurNumChoice ? getConfidenceForDuration(currentDurNumChoice) : (durNumVal != null && durNumVal !== '' ? getConfidenceForDuration(durNumVal) : 0);
      const isSameVal = String(topNumVal ?? '').trim() === String(durNumVal ?? '').trim();

      if (topNumVal != null && topNumVal !== '' && !isSameVal && (!durNumVal || highestScore > currentScore || (!currentMed._autoFilled && highestScore >= currentScore))) {
        durNumVal = topNumVal;
        changed = true;
      }
    }

    // Format composite duration string if both number and type are available
    if (durNumVal && durTypeVal) {
      const newDur = `${String(durNumVal).trim()} ${formatDurationLabel(durTypeVal) || durTypeVal}`.trim();
      if (newDur !== String(durVal || '').trim()) {
        durVal = newDur;
        changed = true;
      }
    }

    // 6. Route of administration - Auto-select ONLY highest confidence score route
    if (!currentMed._userCleared?.route_of_administration && !currentMed._userModified?.route_of_administration && effectiveRouteChoices?.length > 0) {
      let highestChoice = effectiveRouteChoices[0];
      let highestScore = getConfidenceForRoute(highestChoice);
      for (let i = 1; i < effectiveRouteChoices.length; i++) {
        const itemScore = getConfidenceForRoute(effectiveRouteChoices[i]);
        if (itemScore > highestScore) {
          highestScore = itemScore;
          highestChoice = effectiveRouteChoices[i];
        }
      }
      const val = typeof highestChoice === 'string' ? highestChoice : (highestChoice.title || highestChoice.label || highestChoice.value);
      const currentRouteChoice = routeVal
        ? effectiveRouteChoices.find((x) => {
            const xVal = typeof x === 'string' ? x : (x?.label || x?.title || x?.value);
            return String(xVal || '').toLowerCase().trim() === String(routeVal || '').toLowerCase().trim();
          })
        : null;
      const currentScore = currentRouteChoice ? getConfidenceForRoute(currentRouteChoice) : (routeVal ? getConfidenceForRoute(routeVal) : 0);

      if (val && val !== routeVal && (!routeVal || highestScore > currentScore || (!currentMed._autoFilled && highestScore >= currentScore))) {
        routeVal = val;
        changed = true;
      }
    }

    // 7. Quantity - Auto-select ONLY highest confidence score quantity
    if (!currentMed._userCleared?.quantity && !currentMed._userModified?.quantity && effectiveQuantityChoices?.length > 0) {
      let highestChoice = effectiveQuantityChoices[0];
      let highestScore = getConfidenceForQuantity(highestChoice);
      for (let i = 1; i < effectiveQuantityChoices.length; i++) {
        const itemScore = getConfidenceForQuantity(effectiveQuantityChoices[i]);
        if (itemScore > highestScore) {
          highestScore = itemScore;
          highestChoice = effectiveQuantityChoices[i];
        }
      }
      const val = typeof highestChoice === 'string' ? highestChoice : (highestChoice.title || highestChoice.value || highestChoice.rawValue);
      const currentQtyChoice = qtyVal != null && qtyVal !== ''
        ? effectiveQuantityChoices.find((x) => {
            const xVal = typeof x === 'string' ? x : (x?.title || x?.value || x?.rawValue);
            return String(xVal).trim() === String(qtyVal).trim();
          })
        : null;
      const currentScore = currentQtyChoice ? getConfidenceForQuantity(currentQtyChoice) : (qtyVal != null && qtyVal !== '' ? getConfidenceForQuantity(qtyVal) : 0);

      if (val != null && val !== '' && val !== qtyVal && (!qtyVal || highestScore > currentScore || (!currentMed._autoFilled && highestScore >= currentScore))) {
        qtyVal = val;
        changed = true;
      }
    }

    if (changed) {
      setPrescription((prevPrescription) => {
        return (prevPrescription || []).map((med, idx) => {
          if (idx !== index) return med;
          return {
            ...med,
            _autoFilled: true,
            _autoFilledDuration: true,
            _autoSelectedOnce: true,
            type: typeVal,
            frequency: freqVal,
            frequency_obj: freqObj,
            Intake: intakeVal,
            Intake_obj: intakeObj,
            durationType: durTypeVal,
            duration: durVal,
            durationNumber: durNumVal,
            route_of_administration: routeVal,
            quantity: qtyVal,
          };
        });
      });
    }
  }, [
    medicine?.id,
    medicine?.drug_name,
    effectiveTypeChoices,
    effectiveDosageChoices,
    effectiveInstructionChoices,
    effectiveDurationTypeChoices,
    effectiveDurationChoices,
    effectiveRouteChoices,
    effectiveQuantityChoices,
    index,
    setPrescription,
    getConfidenceForDosage,
    getConfidenceForType,
    getConfidenceForInstruction,
    getConfidenceForDurationType,
    getConfidenceForDuration,
    getConfidenceForRoute,
    getConfidenceForQuantity,
  ]);

  const renderStepSelects = (step, stepIndex) => {
    const stepKey = getStepKey(stepIndex);

    return (
      <>
        <div
          className={`cell cell-dosage${getRequiredClass(step, step.frequency)}`}
          title={shouldShowFieldError(step, step.frequency) ? "Dosage frequency is required" : undefined}
        >
          <Select
            ref={stepIndex === null ? dosageRef : null}
            key={`dosage-${index}-${stepKey}`}
            data-row={index}
            data-select="dosage"
            data-step={stepKey}
            value={step.frequency ? normalizeDosageFrequencyLabel(step.frequency) : undefined}
            showSearch
            allowClear={true}
            defaultActiveFirstOption={true}
            variant="borderless"
            suffixIcon={<CaretDownOutlined className="med-select-chevron" />}
            placeholder={shouldShowFieldError(step, step.frequency) ? "Dose (Required)" : "Dose"}
            optionLabelProp="label"
            onPopupScroll={(e) => handleDropdownPopupScroll("dosage", e)}
            notFoundContent={renderNotFoundContent("frequency", dosageFreqSearchInput, dosageChoices, setDosageChoices, "frequency", stepIndex)}
            dropdownRender={(menu) => (
              <>
                {closeDropdownHeader("dosage", stepIndex)}
                {menu}
                {renderDropdownLoader("dosage")}
                {addNewFooter(
                  "frequency",
                  setDosageChoices,
                  "frequency",
                  stepIndex,
                )}
              </>
            )}
            onInputKeyDown={(e) => {
              if (e.key === "Enter") {
                const cleanInput = dosageFreqSearchInput ? normalizeDosageFrequencyLabel(dosageFreqSearchInput) : "";
                handleEnterToAdd(
                  cleanInput,
                  dosageChoices,
                  "frequency",
                  setDosageChoices,
                  "frequency",
                  stepIndex,
                  e,
                );
                return;
              }
            }}
            onSearch={(value) => {
              setDosageFreqSearchInput(value || "");
              if (!value || !value.trim()) return;
              const cleanSearch = normalizeFrequencyForSearch(value);
              fetchMedicineSettingCached(
                doctorId,
                "dosage_frequency",
                cleanSearch,
              ).then((response) => {
                const results = Array.isArray(response?.data?.results) ? response.data.results : (Array.isArray(response?.data) ? response.data : []);
                if (results.length > 0) {
                  setDosageChoices(results);
                }
              }).catch(() => {});
            }}
            filterOption={(input, option) => {
              if (!input || !input.trim()) return true;
              const normInput = normalizeFrequencyForSearch(input);
              const optVal = normalizeFrequencyForSearch(option?.value || option?.label || "");
              const rawOpt = String(option?.value || option?.label || "").toLowerCase();
              const rawInput = input.toLowerCase().trim();
              return optVal.includes(normInput) || rawOpt.includes(rawInput);
            }}
            onChange={(value) => {
              if (!value) {
                handlePropertyChange(index, "frequency", "", null, stepIndex);
                setDropdownOpen("dosage", stepIndex, false);
                return;
              }
              const cleanValue = normalizeDosageFrequencyLabel(value);
              const cleanNorm = normalizeFrequencyForSearch(cleanValue);
              const selectedObject = effectiveDosageChoices.find(
                (item) => normalizeFrequencyForSearch(item.title || item.value) === cleanNorm || item.title === cleanValue || item.title === value,
              ) || dosageChoices.find(
                (item) => normalizeFrequencyForSearch(item.title || item.value) === cleanNorm || item.title === cleanValue || item.title === value,
              );
              handlePropertyChange(
                index,
                "frequency",
                cleanValue,
                selectedObject,
                stepIndex,
              );
              recordDoctorOptionUsage(doctorId, "frequency", cleanValue);
              setDropdownOpen("dosage", stepIndex, false);
              setTimeout(
                () => setDropdownOpen("instruction", stepIndex, true),
                50,
              );
            }}
            open={isDropdownOpen("dosage", stepIndex)}
            onOpenChange={(open) => setDropdownOpen("dosage", stepIndex, open)}
            onClear={() => {
              handlePropertyChange(index, "frequency", "", null, stepIndex);
              setDropdownOpen("dosage", stepIndex, false);
            }}
            style={{ width: "100%", height: "100%" }}
            listHeight={260}
            popupMatchSelectWidth={false}
            styles={{ popup: { root: { minWidth: 150 } } }}
          >
            {effectiveDosageChoices.slice(0, dropdownDisplayCounts.dosage).map((item) => {
              const displayTitle = normalizeDosageFrequencyLabel(item.title);
              const score = getConfidenceForDosage(item);
              const isSelected = Boolean(
                step.frequency &&
                (step.frequency === displayTitle ||
                  step.frequency === item.title ||
                  normalizeDosageFrequencyLabel(step.frequency) === displayTitle)
              );
              return (
                <Option
                  key={`custom-dosage-${item.id}`}
                  value={displayTitle}
                  label={displayTitle}
                >
                  {renderDeletableOption(
                    displayTitle,
                    item,
                    setDosageChoices,
                    "dosage_frequency",
                    <Tag
                      color="green"
                      style={{
                        margin: 0,
                        fontSize: "11px",
                        padding: "0 4px",
                        fontWeight: 500,
                        color: "#237804",
                        background: "#F6FFED",
                        border: "1px solid #B7EB8F",
                      }}
                    >
                      {score || 0}%
                    </Tag>,
                    dosageFreqSearchInput,
                    isSelected
                  )}
                </Option>
              );
            })}
          </Select>
        </div>

        <div
          className={`cell cell-instruction${getRequiredClass(step, step.Intake)}`}
          title={shouldShowFieldError(step, step.Intake) ? "Instruction is required" : undefined}
        >
          <Select
            ref={stepIndex === null ? instructionRef : null}
            key={`instruction-${index}-${stepKey}`}
            data-row={index}
            data-select="instruction"
            data-step={stepKey}
            value={step.Intake || undefined}
            showSearch
            allowClear={true}
            defaultActiveFirstOption={true}
            variant="borderless"
            optionLabelProp="label"
            placeholder={shouldShowFieldError(step, step.Intake) ? "Instruction (Required)" : "Instructions"}
            notFoundContent={renderNotFoundContent("instruction", instructionSearchInput, instructionChoices, setInstructionChoices, "Intake", stepIndex)}
            onPopupScroll={(e) => handleDropdownPopupScroll("instruction", e)}
            dropdownRender={(menu) => (
              <>
                {closeDropdownHeader("instruction", stepIndex)}
                {menu}
                {renderDropdownLoader("instruction")}
                {addNewFooter(
                  "instruction",
                  setInstructionChoices,
                  "Intake",
                  stepIndex,
                )}
              </>
            )}
            onInputKeyDown={(e) => {
              if (e.key === "Enter")
                handleEnterToAdd(
                  instructionSearchInput,
                  instructionChoices,
                  "instruction",
                  setInstructionChoices,
                  "Intake",
                  stepIndex,
                  e,
                );
            }}
            onSearch={(value) => {
              setInstructionSearchInput(value);
              if (!value) return;
              fetchMedicineSettingCached(doctorId, "instruction", value).then(
                (response) => {
                  const results = Array.isArray(response?.data?.results) ? response.data.results : (Array.isArray(response?.data) ? response.data : []);
                  setInstructionChoices(results);
                },
              ).catch(() => {});
            }}
            suffixIcon={<CaretDownOutlined className="med-select-chevron" />}
            onChange={(value) => {
              if (!value) {
                handlePropertyChange(index, "Intake", "", null, stepIndex);
                setDropdownOpen("instruction", stepIndex, false);
                return;
              }
              const selectedObject = effectiveInstructionChoices.find(
                (item) => item.title === value,
              ) || instructionChoices.find(
                (item) => item.title === value,
              );
              handlePropertyChange(
                index,
                "Intake",
                value,
                selectedObject,
                stepIndex,
              );
              recordDoctorOptionUsage(doctorId, "instruction", value);
              setDropdownOpen("instruction", stepIndex, false);
              setTimeout(
                () => setDropdownOpen("durationType", stepIndex, true),
                50,
              );
            }}
            open={isDropdownOpen("instruction", stepIndex)}
            onOpenChange={(open) =>
              setDropdownOpen("instruction", stepIndex, open)
            }
            onClear={() => {
              handlePropertyChange(index, "Intake", "", null, stepIndex);
              setDropdownOpen("instruction", stepIndex, false);
            }}
            style={{ width: "100%", height: "100%" }}
            listHeight={260}
            popupMatchSelectWidth={false}
            styles={{ popup: { root: { minWidth: 160 } } }}
          >
            {effectiveInstructionChoices.slice(0, dropdownDisplayCounts.instruction).map((item) => {
              const score = getConfidenceForInstruction(item);
              const isSelected = Boolean(
                step.Intake &&
                (step.Intake === item.title || step.Intake === item.value)
              );
              return (
                <Option
                  key={`custom-instruction-${item.id}`}
                  value={item.title}
                  label={item.title}
                >
                  {renderDeletableOption(
                    item.title,
                    item,
                    setInstructionChoices,
                    "instruction",
                    <Tag
                      color="green"
                      style={{
                        margin: 0,
                        fontSize: "11px",
                        padding: "0 4px",
                        fontWeight: 500,
                        color: "#237804",
                        background: "#F6FFED",
                        border: "1px solid #B7EB8F",
                      }}
                    >
                      {score || 0}%
                    </Tag>,
                    instructionSearchInput,
                    isSelected
                  )}
                </Option>
              );
            })}
          </Select>
        </div>

        <div
          className={`cell cell-durationtype${getRequiredClass(step, step.duration || step.durationType)}`}
          title={shouldShowFieldError(step, step.duration || step.durationType) ? "Duration type is required" : undefined}
        >
          <Select
            ref={stepIndex === null ? durationTypeRef : null}
            key={`duration-type-${index}-${stepKey}`}
            data-row={index}
            data-select="durationType"
            data-step={stepKey}
            value={normalizeDurationTypeValue(step.durationType)}
            placeholder={shouldShowFieldError(step, step.duration || step.durationType) ? "Select (Required)" : "Select"}
            showSearch
            allowClear={true}
            defaultActiveFirstOption={true}
            variant="borderless"
            optionLabelProp="label"
            notFoundContent={renderNotFoundContent("durationType", durationTypeSearchInput, durationTypeChoices, setDurationTypeChoices, "durationType", stepIndex)}
            onPopupScroll={(e) => handleDropdownPopupScroll("durationType", e)}
            dropdownRender={(menu) => {
              const isInvalid = /^\d+$/.test(durationTypeSearchInput?.trim() || "");
              return (
                <>
                  {closeDropdownHeader("durationType", stepIndex)}
                  {isInvalid && (
                    <div
                      style={{
                        padding: "6px 10px",
                        background: "#FEF2F2",
                        borderBottom: "1px solid #FCA5A5",
                        color: "#DC2626",
                        fontSize: "11px",
                        fontWeight: 600,
                        display: "flex",
                        alignItems: "center",
                        gap: "4px",
                      }}
                    >
                      <span>⚠️ Numbers are not valid duration types</span>
                    </div>
                  )}
                  {menu}
                  {renderDropdownLoader("durationType")}
                  {addNewFooter(
                    "durationType",
                    setDurationTypeChoices,
                    "durationType",
                    stepIndex,
                  )}
                </>
              );
            }}
            onInputKeyDown={(e) => {
              if (e.key === "Enter")
                handleEnterToAdd(
                  durationTypeSearchInput,
                  durationTypeChoices,
                  "durationType",
                  setDurationTypeChoices,
                  "durationType",
                  stepIndex,
                  e,
                );
            }}
            onSearch={(value) => setDurationTypeSearchInput(value)}
            suffixIcon={<CaretDownOutlined className="med-select-chevron" />}
            onChange={(value) => {
              if (!value) {
                handlePropertyChange(
                  index,
                  "durationType",
                  "",
                  null,
                  stepIndex,
                );
                setDropdownOpen("durationType", stepIndex, false);
                return;
              }
              handlePropertyChange(
                index,
                "durationType",
                value,
                null,
                stepIndex,
              );
              recordDoctorOptionUsage(doctorId, "durationType", value);
              setDropdownOpen("durationType", stepIndex, false);
              setTimeout(
                () => setDropdownOpen("duration", stepIndex, true),
                50,
              );
            }}
            open={isDropdownOpen("durationType", stepIndex)}
            onOpenChange={(open) =>
              setDropdownOpen("durationType", stepIndex, open)
            }
            onClear={() => {
              handlePropertyChange(index, "durationType", "", null, stepIndex);
              handlePropertyChange(index, "duration", "", null, stepIndex);
              setDropdownOpen("durationType", stepIndex, false);
            }}
            style={{ width: "100%", height: "100%" }}
            listHeight={260}
            popupMatchSelectWidth={false}
            styles={{ popup: { root: { minWidth: 150 } } }}
          >
            {effectiveDurationTypeChoices.slice(0, dropdownDisplayCounts.durationType).map((type) => {
              const score = getConfidenceForDurationType(type);
              const formattedLabel = formatDurationLabel(type.title);
              const normVal = normalizeDurationTypeValue(type.title) || type.title;
              const isSelected = Boolean(
                step.durationType &&
                (step.durationType === type.title ||
                  step.durationType === normVal ||
                  normalizeDurationTypeValue(step.durationType) === normVal)
              );
              return (
                <Option
                  key={`custom-duration-type-${type.id}`}
                  value={normVal}
                  label={formattedLabel}
                >
                  {renderDeletableOption(
                    formattedLabel,
                    type,
                    setDurationTypeChoices,
                    "duration_type",
                    <Tag
                      color="green"
                      style={{
                        margin: 0,
                        fontSize: "11px",
                        padding: "0 4px",
                        fontWeight: 500,
                        color: "#237804",
                        background: "#F6FFED",
                        border: "1px solid #B7EB8F",
                      }}
                    >
                      {score || 0}%
                    </Tag>,
                    durationTypeSearchInput,
                    isSelected
                  )}
                </Option>
              );
            })}
          </Select>
        </div>

        <div
          className={`cell cell-duration${getRequiredClass(step, step.durationNumber)}`}
          title={shouldShowFieldError(step, step.durationNumber) ? "Duration number is required" : undefined}
        >
          <Select
            ref={stepIndex === null ? durationRef : null}
            key={`duration-${index}-${stepKey}`}
            data-row={index}
            data-select="duration"
            data-step={stepKey}
            value={step.durationNumber || undefined}
            showSearch
            allowClear={true}
            defaultActiveFirstOption={true}
            variant="borderless"
            suffixIcon={<CaretDownOutlined className="med-select-chevron" />}
            placeholder={shouldShowFieldError(step, step.durationNumber) ? "Duration (Required)" : "Duration"}
            optionLabelProp="label"
            notFoundContent={renderNotFoundContent("duration", durationSearchInput, durationChoices, setDurationChoices, "durationNumber", stepIndex)}
            onPopupScroll={(e) => handleDropdownPopupScroll("duration", e)}
            dropdownRender={(menu) => (
              <>
                {closeDropdownHeader("duration", stepIndex)}
                {menu}
                {renderDropdownLoader("duration")}
                {addNewFooter(
                  "duration",
                  setDurationChoices,
                  "durationNumber",
                  stepIndex,
                )}
              </>
            )}
            onInputKeyDown={(e) => {
              if (e.key === "Enter")
                handleEnterToAdd(
                  durationSearchInput,
                  durationChoices,
                  "duration",
                  setDurationChoices,
                  "durationNumber",
                  stepIndex,
                  e,
                );
            }}
            onSearch={(value) => setDurationSearchInput(value)}
            onChange={(value) => {
              handlePropertyChange(
                index,
                "durationNumber",
                value || "",
                null,
                stepIndex,
              );
              if (value) {
                recordDoctorOptionUsage(doctorId, "duration", value);
              }
              setDropdownOpen("duration", stepIndex, false);
            }}
            open={isDropdownOpen("duration", stepIndex)}
            onOpenChange={(open) =>
              setDropdownOpen("duration", stepIndex, open)
            }
            onClear={() => {
              handlePropertyChange(index, "durationNumber", "", null, stepIndex);
              setDropdownOpen("duration", stepIndex, false);
            }}
            style={{ width: "100%", height: "100%" }}
            listHeight={260}
            popupMatchSelectWidth={false}
            styles={{ popup: { root: { minWidth: 150 } } }}
          >
            {effectiveDurationChoices.map((item) => {
              const score = getConfidenceForDuration(item);
              const isSelected = Boolean(
                step.durationNumber !== undefined &&
                step.durationNumber !== null &&
                step.durationNumber !== "" &&
                String(step.durationNumber) === String(item.title)
              );
              return (
                <Option
                  key={`custom-duration-${item.id}`}
                  value={Number(item.title)}
                  label={item.title}
                >
                  {renderDeletableOption(
                    item.title,
                    item,
                    setDurationChoices,
                    "duration",
                    <Tag
                      color="green"
                      style={{
                        margin: 0,
                        fontSize: "11px",
                        padding: "0 4px",
                        fontWeight: 500,
                        color: "#237804",
                        background: "#F6FFED",
                        border: "1px solid #B7EB8F",
                      }}
                    >
                      {score || 0}%
                    </Tag>,
                    durationSearchInput,
                    isSelected
                  )}
                </Option>
              );
            })}
          </Select>
        </div>
      </>
    );
  };

  const totalRows = 1 + (medicine.taperingSteps?.length || 0);
  const gridTemplateColumns = [
    "35px",
    "minmax(130px, 1.1fr)",
    "minmax(184px, 1.25fr)",
    "minmax(220px, 1.5fr)",
    "minmax(184px, 1.25fr)",
    "minmax(184px, 1.25fr)",
    "minmax(236px, 1.45fr)",
    ...visibleOptionalColumns.map(() => "minmax(184px, 1.15fr)"),
    "56px",
  ].join(" ");

  const renderOptionalCells = (record, stepIndex = null) => {
    return visibleOptionalColumns.map((col) => {
      if (col.id === "quantity") {
        return (
          <div key={col.id} className="cell">
            <Select
              variant="borderless"
              suffixIcon={<CaretDownOutlined className="med-select-chevron" />}
              placeholder="Quantity"
              optionLabelProp="label"
              showSearch
              allowClear={true}
              defaultActiveFirstOption={true}
              open={isDropdownOpen("quantity", stepIndex)}
              onOpenChange={(open) =>
                setDropdownOpen("quantity", stepIndex, open)
              }
              onPopupScroll={(e) => handleDropdownPopupScroll("quantity", e)}
              notFoundContent={renderNotFoundContent("quantity", quantitySearchInput, quantityChoices, setQuantityChoices, "quantity", stepIndex)}
              dropdownRender={(menu) => (
                <>
                  {closeDropdownHeader("quantity", stepIndex)}
                  {menu}
                  {renderDropdownLoader("quantity")}
                  {addNewFooter("quantity", setQuantityChoices, "quantity", stepIndex)}
                </>
              )}
              onInputKeyDown={(e) => {
                if (e.key === "Enter")
                  handleEnterToAdd(
                    quantitySearchInput,
                    quantityChoices,
                    "quantity",
                    setQuantityChoices,
                    "quantity",
                    stepIndex,
                    e,
                  );
              }}
              onSearch={(value) => setQuantitySearchInput(value)}
              value={
                record?.quantity !== undefined && record?.quantity !== null && record?.quantity !== ""
                  ? isNaN(Number(record.quantity))
                    ? String(record.quantity)
                    : Number(record.quantity)
                  : undefined
              }
              onChange={(value) => {
                handlePropertyChange(index, "quantity", value ?? "", null, stepIndex);
                if (value !== undefined && value !== null && value !== "") {
                  recordDoctorOptionUsage(doctorId, "quantity", value);
                }
                setDropdownOpen("quantity", stepIndex, false);
              }}
              onClear={() => {
                handlePropertyChange(index, "quantity", "", null, stepIndex);
                setDropdownOpen("quantity", stepIndex, false);
              }}
              style={{ width: "100%", height: "100%" }}
              listHeight={260}
              popupMatchSelectWidth={false}
            >
              {effectiveQuantityChoices.slice(0, dropdownDisplayCounts.quantity).map((item) => {
                const score = getConfidenceForQuantity(item);
                const itemVal = item.title ?? item.value;
                const optValue = isNaN(Number(itemVal)) ? String(itemVal) : Number(itemVal);
                const isSelected = Boolean(
                  record?.quantity !== undefined &&
                  record?.quantity !== null &&
                  record?.quantity !== "" &&
                  String(record.quantity) === String(itemVal)
                );
                return (
                  <Option
                    key={`custom-qty-${item.id || itemVal}`}
                    value={optValue}
                    label={String(itemVal)}
                  >
                    {renderDeletableOption(
                      String(itemVal),
                      item,
                      setQuantityChoices,
                      "quantity",
                      <Tag
                        color="green"
                        style={{
                          margin: 0,
                          fontSize: "11px",
                          padding: "0 4px",
                          fontWeight: 500,
                          color: "#237804",
                          background: "#F6FFED",
                          border: "1px solid #B7EB8F",
                        }}
                      >
                        {score || 0}%
                      </Tag>,
                      quantitySearchInput,
                      isSelected
                    )}
                  </Option>
                );
              })}
            </Select>
          </div>
        );
      }

      if (col.id === "date_range") {
        const { RangePicker } = DatePicker;
        const dateRangeValue = record?.date_range
          ? record.date_range.split(" to ")
          : null;
        return (
          <div key={col.id} className="cell">
            <RangePicker
              allowClear={true}
              disabledDate={(current) =>
                current && current < dayjs().startOf("day")
              }
              value={
                dateRangeValue
                  ? [dayjs(dateRangeValue[0]), dayjs(dateRangeValue[1])]
                  : null
              }
              onChange={(dates) => {
                if (dates && dates[0] && dates[1]) {
                  const dateRangeStr = `${dates[0].format("YYYY-MM-DD")} to ${dates[1].format("YYYY-MM-DD")}`;
                  handlePropertyChange(index, "date_range", dateRangeStr, null, stepIndex);
                } else {
                  handlePropertyChange(index, "date_range", "", null, stepIndex);
                }
              }}
              style={{ width: "100%", height: "100%" }}
              variant="borderless"
              placeholder={["Start Date", "End Date"]}
            />
          </div>
        );
      }

      if (col.id === "route") {
        return (
          <div key={col.id} className="cell">
            <Select
              showSearch
              allowClear={true}
              defaultActiveFirstOption={true}
              variant="borderless"
              suffixIcon={<CaretDownOutlined className="med-select-chevron" />}
              placeholder="Route"
              optionLabelProp="label"
              open={isDropdownOpen("route", stepIndex)}
              onOpenChange={(open) =>
                setDropdownOpen("route", stepIndex, open)
              }
              onSearch={(val) => setRouteText(val)}
              onPopupScroll={(e) => handleDropdownPopupScroll("route", e)}
              notFoundContent={renderNotFoundContent("route", routeText, routeChoices, setRouteChoices, "route_of_administration", stepIndex)}
              dropdownRender={(menu) => (
                <>
                  {closeDropdownHeader("route", stepIndex)}
                  {menu}
                  {renderDropdownLoader("route")}
                  {addNewFooter(
                    "route",
                    setRouteChoices,
                    "route_of_administration",
                    stepIndex,
                  )}
                </>
              )}
              onInputKeyDown={(e) => {
                if (e.key === "Enter")
                  handleEnterToAdd(
                    routeText,
                    routeChoices,
                    "route",
                    setRouteChoices,
                    "route_of_administration",
                    stepIndex,
                    e,
                  );
              }}
              value={record?.route_of_administration || record?.route || undefined}
              onChange={(value, obj) => {
                handlePropertyChange(
                  index,
                  "route_of_administration",
                  value || "",
                  obj || null,
                  stepIndex,
                );
                if (value) {
                  recordDoctorOptionUsage(doctorId, "route", value);
                }
                setDropdownOpen("route", stepIndex, false);
              }}
              onClear={() => {
                handlePropertyChange(index, "route_of_administration", "", null, stepIndex);
                setDropdownOpen("route", stepIndex, false);
              }}
              style={{ width: "100%", height: "100%" }}
              listHeight={260}
              popupMatchSelectWidth={false}
            >
              {effectiveRouteChoices?.slice(0, dropdownDisplayCounts.route).map((rt) => {
                const score = getConfidenceForRoute(rt);
                const rtText = rt?.label || rt?.title || "";
                const isSelected = Boolean(
                  (record?.route_of_administration || record?.route) &&
                  ((record.route_of_administration || record.route) === rtText || (record.route_of_administration || record.route) === rt?.value)
                );
                return (
                  <Option
                    obj={rt}
                    value={rtText}
                    label={rtText}
                    key={rt?.id || rtText}
                  >
                    {renderDeletableOption(
                      rtText,
                      rt,
                      setRouteChoices,
                      "route_of_administration",
                      <Tag
                        color="green"
                        style={{
                          margin: 0,
                          fontSize: "11px",
                          padding: "0 4px",
                          fontWeight: 500,
                          color: "#237804",
                          background: "#F6FFED",
                          border: "1px solid #B7EB8F",
                        }}
                      >
                        {score || 0}%
                      </Tag>,
                      routeSearchInput,
                      isSelected
                    )}
                  </Option>
                );
              })}
            </Select>
          </div>
        );
      }

      if (col.id === "internal_notes") {
        return (
          <div key={col.id} className="cell">
            <Select
              showSearch
              allowClear={true}
              defaultActiveFirstOption={true}
              variant="borderless"
              placeholder={
                record?.internal_notes?.length > 0
                  ? "Add more notes..."
                  : "Medicinal notes"
              }
              optionLabelProp="label"
              open={isDropdownOpen("internal_notes", stepIndex)}
              onOpenChange={(open) =>
                setDropdownOpen("internal_notes", stepIndex, open)
              }
              onSearch={(val) => {
                setInternalNotesSearchInput(val);
                if (doctorId && val && val.trim().length >= 1) {
                  searchMedicineNotes(doctorId, val ? val.trim() : "", 50).then((res) => {
                    if (Array.isArray(res) && res.length > 0) {
                      setInternalNotesChoices((prev) => {
                        const mergedMap = new Map();
                        (prev || []).forEach((p) => {
                          const k = String(p.title || p.note || p.label || "").trim().toLowerCase();
                          if (k) mergedMap.set(k, p);
                        });
                        res.forEach((r) => {
                          const text = String(r.note || r.title || "").trim();
                          if (!text) return;
                          const k = text.toLowerCase();
                          if (!mergedMap.has(k)) {
                            mergedMap.set(k, {
                              id: r.id || `note-${text}`,
                              title: text,
                              note: text,
                              label: text,
                              confidence: r.confidence ?? 0,
                              usage_count: r.usage_count,
                            });
                          }
                        });
                        return Array.from(mergedMap.values());
                      });
                    }
                  }).catch(() => {});
                }
              }}
              notFoundContent={renderNotFoundContent("internal_notes", internalNotesSearchInput, internalNotesChoices, setInternalNotesChoices, "internal_notes", stepIndex)}
              onPopupScroll={(e) => handleDropdownPopupScroll("internal_notes", e)}
              dropdownRender={(menu) => (
                <>
                  {closeDropdownHeader("internal_notes", stepIndex)}
                  {menu}
                  {renderDropdownLoader("internal_notes")}
                  {addNewFooter(
                    "internal_notes",
                    setInternalNotesChoices,
                    "internal_notes",
                    stepIndex,
                  )}
                </>
              )}
              onInputKeyDown={(e) => {
                if (e.key === "Enter") {
                  const rawVal = e.target?.value || internalNotesSearchInput;
                  handleEnterToAdd(
                    rawVal,
                    internalNotesChoices,
                    "internal_notes",
                    setInternalNotesChoices,
                    "internal_notes",
                    stepIndex,
                    e,
                  );
                }
              }}
              value={record?.internal_notes || undefined}
              onChange={(value, obj) => {
                handlePropertyChange(
                  index,
                  "internal_notes",
                  value || "",
                  obj || null,
                  stepIndex,
                );
                if (value) {
                  recordDoctorOptionUsage(doctorId, "internalNotes", value);
                }
                if (value && doctorId) {
                  saveMedicineNote(doctorId, value).then((res) => {
                    if (res && res.confidence !== undefined) {
                      setInternalNotesChoices((prev) =>
                        (prev || []).map((item) =>
                          String(item.title || item.note).toLowerCase().trim() === String(value).toLowerCase().trim()
                            ? { ...item, confidence: res.confidence }
                            : item
                        )
                      );
                    }
                  }).catch(() => {});
                }
                setDropdownOpen("internal_notes", stepIndex, false);
              }}
              onClear={() => {
                handlePropertyChange(index, "internal_notes", "", null, stepIndex);
                setDropdownOpen("internal_notes", stepIndex, false);
              }}
              style={{ width: "100%", height: "100%" }}
              listHeight={260}
              popupMatchSelectWidth={false}
            >
              {effectiveInternalNotesChoices?.slice(0, dropdownDisplayCounts.internal_notes).map((item) => {
                const score = getConfidenceForInternalNotes(item);
                const optText = item?.title || item?.note || item?.label || "";
                const isSelected = Boolean(
                  record?.internal_notes &&
                  record.internal_notes.trim().toLowerCase() === optText.trim().toLowerCase()
                );
                return (
                  <Option
                    obj={item}
                    value={optText}
                    label={optText}
                    key={item?.id || optText}
                  >
                    {renderDeletableOption(
                      optText,
                      item,
                      setInternalNotesChoices,
                      "internal_notes",
                      <Tag
                        color="green"
                        style={{
                          margin: 0,
                          fontSize: "11px",
                          padding: "0 4px",
                          fontWeight: 500,
                          color: "#237804",
                          background: "#F6FFED",
                          border: "1px solid #B7EB8F",
                        }}
                      >
                        {score}%
                      </Tag>,
                      internalNotesSearchInput,
                      isSelected
                    )}
                  </Option>
                );
              })}
            </Select>
          </div>
        );
      }

      return (
        <div key={col.id} className="cell">
          <Input
            value={record?.[col.id] ?? ""}
            variant="borderless"
            allowClear={true}
            style={{ width: "100%", padding: "0 10px" }}
            onChange={(e) =>
              handlePropertyChange(index, col.id, e.target.value, null, stepIndex)
            }
          />
        </div>
      );
    });
  };
  return (
    <div
      className={`med-row${isDragOver ? " med-row--drag-over" : ""}`}
      style={{
        gridTemplateColumns,
        width: `${tableMinWidth}px`,
        minWidth: `${tableMinWidth}px`,
      }}
      draggable
      onDragStart={(e) => {
        e.dataTransfer.effectAllowed = "move";
        onDragStart?.(index);
      }}
      onDragOver={(e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";
        onDragOver?.(index);
      }}
      onDragLeave={() => onDragOver?.(null)}
      onDrop={(e) => {
        e.preventDefault();
        onDrop?.(index);
      }}
      onDragEnd={() => onDragOver?.(null)}
    >
      <span className="row-bullet row-drag-handle">
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="9" cy="6.75" r="1.5" fill="#9CA3AF" />
          <circle cx="15" cy="6.75" r="1.5" fill="#9CA3AF" />
          <circle cx="9" cy="12" r="1.5" fill="#9CA3AF" />
          <circle cx="15" cy="12" r="1.5" fill="#9CA3AF" />
          <circle cx="9" cy="17.25" r="1.5" fill="#9CA3AF" />
          <circle cx="15" cy="17.25" r="1.5" fill="#9CA3AF" />
        </svg>
      </span>

      <div
        className={`cell cell-type${medicine?.isTapering ? " cell-type--taper" : ""}${getRequiredClass(medicine, medicine?.type)}`}
        style={medicine?.isTapering ? { gridRow: `span ${totalRows}` } : {}}
        title={shouldShowFieldError(medicine, medicine?.type) ? "Drug type is required" : undefined}
      >
        <Select
          id={`type-select-row-${index}`}
          data-row={index}
          data-select="type"
          data-step="base"
          ref={typeRef}
          value={medicine?.type || undefined}
          showSearch
          allowClear={true}
          defaultActiveFirstOption={true}
          variant="borderless"
          suffixIcon={<CaretDownOutlined className="med-select-chevron" />}
          optionLabelProp="label"
          onSearch={(value) => setTypeSearchInput(value)}
          onChange={(value) => {
            handlePropertyChange(index, "type", value || "");
            if (value) {
              recordDoctorOptionUsage(doctorId, "type", value);
            }
            setDropdownOpen("type", null, false);
          }}
          open={isDropdownOpen("type", null)}
          onOpenChange={(open) => setDropdownOpen("type", null, open)}
          onClear={() => {
            handlePropertyChange(index, "type", "");
            setDropdownOpen("type", null, false);
          }}
          style={{ width: "100%", height: "100%" }}
          placeholder={shouldShowFieldError(medicine, medicine?.type) ? "Type (Required)" : "Type"}
          listHeight={260}
          popupMatchSelectWidth={false}
          styles={{ popup: { root: { minWidth: 150 } } }}
          onPopupScroll={(e) => handleDropdownPopupScroll("type", e)}
          dropdownRender={(menu) => (
            <>
              {menu}
              {renderDropdownLoader("type")}
            </>
          )}
        >
          {effectiveTypeChoices.slice(0, dropdownDisplayCounts.type).map((typeOpt) => {
            const typeVal = typeOpt.value || typeOpt.title;
            const typeLabel = typeOpt.title || typeOpt.value;
            const score = getConfidenceForType(typeOpt);
            const isSelected = Boolean(
              medicine?.type &&
              (medicine.type === typeVal || medicine.type === typeLabel)
            );
            return (
              <Option value={typeVal} key={typeOpt.id || typeVal} label={typeLabel}>
                <div
                  className={isSelected ? "is-selected-option" : ""}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    width: "100%",
                    gap: 6,
                    backgroundColor: isSelected ? "#F0F9FF" : undefined,
                    color: isSelected ? "#0369A1" : undefined,
                    fontWeight: isSelected ? 600 : 400,
                    borderRadius: isSelected ? 4 : undefined,
                    padding: isSelected ? "3px 6px" : "2px 4px",
                    border: isSelected ? "1px solid #BAE6FD" : "1px solid transparent",
                  }}
                >
                  <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                    {isSelected && (
                      <CheckOutlined style={{ color: "#0284C7", fontSize: 12, flexShrink: 0 }} />
                    )}
                    <HighlightedText text={typeLabel} highlight={typeSearchInput} />
                  </span>
                  {score > 0 && (
                    <Tag
                      color="green"
                      style={{
                        margin: 0,
                        fontSize: "11px",
                        padding: "0 4px",
                        fontWeight: 500,
                        color: "#237804",
                        background: "#F6FFED",
                        border: "1px solid #B7EB8F",
                      }}
                    >
                      {score}%
                    </Tag>
                  )}
                </div>
              </Option>
            );
          })}
        </Select>
      </div>

      <div
        className={`cell cell-drug${medicine?.isTapering ? " cell-drug--taper" : ""}${getRequiredClass(medicine, medicine?.drug_name)}`}
        style={medicine?.isTapering ? { gridRow: `span ${totalRows}` } : {}}
      >
        {medicine?.isTapering ? (
          <div
            style={{ display: "flex", flexDirection: "column", width: "100%" }}
          >
            <div className="med-drug-badge-wrap med-drug-badge-wrap--taper">
              <div className="med-drug-main-row" style={{ display: "flex", alignItems: "center", width: "100%", overflow: "hidden" }}>
                <Tooltip
                  title={medicine?.drug_name || "Drug"}
                  placement="topLeft"
                  mouseEnterDelay={0.25}
                >
                  <span
                    className="med-drug-name med-drug-name--taper"
                    style={{ textAlign: "left", flex: "1 1 auto", minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}
                  >
                    {medicine?.drug_name}
                  </span>
                </Tooltip>
              </div>
              {compositionName ? (
                <Tooltip title={compositionName} placement="topLeft" mouseEnterDelay={0.25}>
                  <span className="med-drug-composition" title="">
                    {compositionName}
                  </span>
                </Tooltip>
              ) : null}
              <div className="med-drug-sub-badges" style={{ position: "absolute", left: 0, right: 0, bottom: -18, display: "flex", alignItems: "center", justifyContent: "flex-end" }}>
                <span
                  className="med-dose-badge"
                  onClick={() => handleAddTaperStep(index)}
                  role="button"
                  tabIndex={0}
                  style={{ position: "static" }}
                >
                  <PlusCircleOutlined
                    style={{ fontSize: 12, color: "#008A5C" }}
                  />{" "}
                  Dose
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div
            style={{ display: "flex", flexDirection: "column", width: "100%", textAlign: "left", position: "relative" }}
          >
            <div className="med-drug-badge-wrap" style={{ textAlign: "left", justifyContent: "flex-start", width: "100%", position: "relative" }}>
              <div className="med-drug-main-row" style={{ display: "flex", alignItems: "center", width: "100%", overflow: "hidden" }}>
                <Tooltip
                  title={medicine?.drug_name || "Drug"}
                  placement="topLeft"
                  mouseEnterDelay={0.25}
                >
                  <span
                    className="med-drug-name"
                    style={{ textAlign: "left", flex: "1 1 auto", minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}
                    title=""
                  >
                    {medicine?.drug_name}
                  </span>
                </Tooltip>
              </div>
              {compositionName ? (
                <Tooltip title={compositionName} placement="topLeft" mouseEnterDelay={0.25}>
                  <span className="med-drug-composition" title="">
                    {compositionName}
                  </span>
                </Tooltip>
              ) : null}

              <div className="med-drug-sub-badges" style={{ position: "absolute", left: 0, right: 0, bottom: -18, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 4 }}>
                {(recommendationsLoading || dosageRecommendations.length > 0) ? (
                  <Popover
                    content={recommendationsPopoverContent}
                    title={
                      <span style={{ fontSize: 13 }}>
                        Suggested dosages
                        {recommendationsLoading
                          ? ""
                          : ` (${dosageRecommendations.length})`}
                      </span>
                    }
                    trigger="click"
                    open={recommendationsOpen}
                    onOpenChange={setRecommendationsOpen}
                    placement="bottomLeft"
                  >
                    <span
                      className="med-suggestions-badge"
                      role="button"
                      tabIndex={0}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 3,
                        padding: "0 6px",
                        borderRadius: 8,
                        fontSize: 10,
                        fontWeight: 500,
                        cursor: "pointer",
                        color: "#B45309",
                        background: "#FEF3C7",
                        border: "1px solid #FDE68A",
                        height: 18,
                        lineHeight: "18px",
                        whiteSpace: "nowrap",
                      }}
                    >
                      <BulbOutlined style={{ fontSize: 11 }} />
                      {recommendationsLoading
                        ? "Loading…"
                        : `${dosageRecommendations.length} suggestion${dosageRecommendations.length === 1 ? "" : "s"}`}
                    </span>
                  </Popover>
                ) : <div />}

                <span
                  className="med-dose-badge"
                  onClick={() => handleToggleTapering(index)}
                  role="button"
                  tabIndex={0}
                  style={{ position: "static", marginLeft: "auto" }}
                >
                  <PlusCircleOutlined
                    style={{ fontSize: 12, color: "#008A5C" }}
                  />{" "}
                  Dose
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {renderStepSelects(medicine, null)}
      {renderOptionalCells(medicine)}

      <div
        className="cell cell-actions"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          handleRemovePrescrip(index);
        }}
        style={{ cursor: "pointer" }}
        title="Delete medicine row"
      >
        <Button
          type="text"
          danger
          onMouseDown={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            handleRemovePrescrip(index);
          }}
          icon={
            <DeleteOutlined style={{ fontSize: "16px", color: "#FF0000", pointerEvents: "none" }} />
          }
          className="med-delete-btn"
          title="Delete medicine row"
          style={{ width: "100%", height: "100%", minHeight: "28px" }}
        />
      </div>

      {medicine.isTapering &&
        medicine.taperingSteps?.map((step, stepIndex) => (
          <React.Fragment key={`taper-${index}-${stepIndex}`}>
            <span
              className="row-bullet row-drag-placeholder"
              title={`Dose ${stepIndex + 2}`}
            >
              <span
                style={{
                  fontSize: "11px",
                  color: "#006CC7",
                  fontWeight: 700,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                ↳
              </span>
            </span>
            {renderStepSelects(step, stepIndex)}
            {renderOptionalCells(step, stepIndex)}
            <div
              className="cell cell-actions"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                handleRemoveTaperStep(index, stepIndex);
              }}
              style={{ cursor: "pointer" }}
              title="Remove this dose"
            >
              <Button
                type="text"
                danger
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  handleRemoveTaperStep(index, stepIndex);
                }}
                icon={
                  <DeleteOutlined
                    style={{ fontSize: "16px", color: "#FF0000", pointerEvents: "none" }}
                  />
                }
                className="med-delete-btn"
                title="Remove this dose"
                style={{ width: "100%", height: "100%", minHeight: "28px" }}
              />
            </div>
          </React.Fragment>
        ))}
    </div>
  );
}

export default MedicineMetrics;
