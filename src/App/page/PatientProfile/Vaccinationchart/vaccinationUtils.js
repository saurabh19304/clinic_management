import dayjs from "dayjs";

/**
 * Standard 12 Indian National Immunization Schedule (NIS) Milestone Columns
 */
export const DEFAULT_AGE_MILESTONES = [
  "Birth",
  "6 Weeks",
  "10 weeks",
  "14 weeks",
  "6 months",
  "9-12 months",
  "16-24 months",
  "5-6 years",
  "9-14 years",
  "10 years",
  "16 years",
  "Carrying Mother",
];

/**
 * Route choices matching Backend V3 specification exactly
 */
export const VACCINATION_ROUTES = [
  { label: "Intramuscular (IM)", value: "IM" },
  { label: "Subcutaneous (SC)", value: "SC" },
  { label: "Intradermal (ID)", value: "ID" },
  { label: "Oral (ORAL)", value: "ORAL" },
  { label: "Nasal (NASAL)", value: "NASAL" },
];

/**
 * Site choices matching Backend V3 specification exactly
 */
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
 * Status design configuration (colors, badges, hover accents)
 */
export const STATUS_CONFIG = {
  vaccinated: {
    label: "Vaccinated",
    bg: "#C8F7DC",
    hoverBg: "#A7F0C8",
    color: "#065F46",
    hoverColor: "#064E3B",
    borderColor: "#065F46",
    shadow: "0 8px 20px -3px rgba(6, 95, 70, 0.35)",
  },
  due: {
    label: "Due",
    bg: "#FFE7CF",
    hoverBg: "#FED4AB",
    color: "#C2650A",
    hoverColor: "#9A3412",
    borderColor: "#C2650A",
    shadow: "0 8px 20px -3px rgba(194, 101, 10, 0.35)",
  },
  overdue: {
    label: "Overdue",
    bg: "#FFD9D9",
    hoverBg: "#FFBCBC",
    color: "#C22B2B",
    hoverColor: "#991B1B",
    borderColor: "#C22B2B",
    shadow: "0 8px 20px -3px rgba(194, 43, 43, 0.35)",
  },
  not_started: {
    label: "Not Started",
    bg: "#FFFFFF",
    hoverBg: "#EFF6FF",
    color: "#1E293B",
    hoverColor: "#1D4ED8",
    borderColor: "#1D4ED8",
    shadow: "0 8px 20px -3px rgba(29, 78, 216, 0.25)",
  },
  missed: {
    label: "Missed",
    bg: "#F1F5F9",
    hoverBg: "#E2E8F0",
    color: "#475569",
    hoverColor: "#1E293B",
    borderColor: "#64748B",
    shadow: "0 8px 20px -3px rgba(100, 116, 139, 0.3)",
  },
};

/**
 * Calculate chronological days for milestone sorting
 */
export const getMilestoneDays = (milestone) => {
  const m = String(milestone || "").toLowerCase().trim();
  if (m === "birth" || m === "at birth") return 0;
  if (m.includes("carrying") || m.includes("mother") || m.includes("pregnant")) return 20000;
  
  const match = m.match(/\d+/);
  const num = match ? parseInt(match[0], 10) : 0;
  if (m.includes("day")) return num;
  if (m.includes("week")) return num * 7;
  if (m.includes("month")) return num * 30;
  if (m.includes("year")) return num * 365;
  return 9999;
};

/**
 * Sort milestone labels chronologically
 */
export const sortMilestones = (milestones) => {
  return [...milestones].sort((a, b) => getMilestoneDays(a) - getMilestoneDays(b));
};

/**
 * Resolves which milestone column a dose belongs to.
 * Uses dose_name, age_type, age_value, sequence, and due_date relative to DOB.
 */
export const resolveMilestoneForDose = (dose, patientDob, masterDose = null) => {
  if (!dose) return "Birth";
  if (dose.milestone) return dose.milestone;
  if (dose.schedule) return dose.schedule;

  // 1. Check backend age_type and age_value from dose or masterDose
  const ageType = String(dose.age_type || masterDose?.age_type || "").toLowerCase().trim();
  const rawAgeVal = dose.age_value !== undefined ? dose.age_value : masterDose?.age_value;
  const ageVal = rawAgeVal !== undefined && rawAgeVal !== null ? Number(rawAgeVal) : NaN;

  if (ageType) {
    if (ageType === "birth" || (ageType.startsWith("day") && ageVal === 0) || ageVal === 0) {
      return "Birth";
    }
    if (ageType.startsWith("week")) {
      if (ageVal <= 8) return "6 Weeks";
      if (ageVal <= 12) return "10 weeks";
      if (ageVal <= 16) return "14 weeks";
      return "14 weeks";
    }
    if (ageType.startsWith("month")) {
      if (ageVal <= 6) return "6 months";
      if (ageVal <= 14) return "9-12 months";
      if (ageVal <= 28) return "16-24 months";
      if (ageVal <= 48) return "16-24 months";
      return "5-6 years";
    }
    if (ageType.startsWith("year")) {
      if (ageVal <= 7) return "5-6 years";
      if (ageVal >= 9 && ageVal <= 14) return "9-14 years";
      if (ageVal === 10) return "10 years";
      if (ageVal === 16) return "16 years";
      if (ageVal >= 18) return "Carrying Mother";
      return "10 years";
    }
  }

  // 2. Check calculated elapsed duration between Patient DOB and Dose Due Date
  if (patientDob && dose.due_date) {
    const bDate = dayjs(patientDob);
    const dDate = dayjs(dose.due_date);
    if (bDate.isValid() && dDate.isValid()) {
      const diffDays = dDate.diff(bDate, "day");
      if (diffDays <= 21) return "Birth";
      if (diffDays >= 22 && diffDays <= 56) return "6 Weeks";
      if (diffDays >= 57 && diffDays <= 84) return "10 weeks";
      if (diffDays >= 85 && diffDays <= 130) return "14 weeks";
      if (diffDays >= 131 && diffDays <= 230) return "6 months";
      if (diffDays >= 231 && diffDays <= 430) return "9-12 months";
      if (diffDays >= 431 && diffDays <= 850) return "16-24 months";

      const diffYears = dDate.diff(bDate, "year");
      if (diffYears >= 4 && diffYears <= 7) return "5-6 years";
      if (diffYears >= 8 && diffYears <= 13) return "10 years";
      if (diffYears >= 14 && diffYears <= 17) return "16 years";
      if (diffYears >= 18) return "Carrying Mother";
    }
  }

  // 3. Check dose_name keywords
  const dName = String(dose.dose_name || masterDose?.dose_name || "").toLowerCase().trim();
  if (dName.includes("birth") || dName.includes(" 0") || dName.includes("dose 0") || dName.includes("0 dose")) {
    return "Birth";
  }
  if (dName.includes("6 week") || dName.includes("6-week") || dName.includes("6w")) {
    return "6 Weeks";
  }
  if (dName.includes("10 week") || dName.includes("10-week") || dName.includes("10w")) {
    return "10 weeks";
  }
  if (dName.includes("14 week") || dName.includes("14-week") || dName.includes("14w")) {
    return "14 weeks";
  }
  if (dName.includes("6 month") || dName.includes("6-month") || dName.includes("6m")) {
    return "6 months";
  }
  if (dName.includes("9-12") || dName.includes("9 month") || dName.includes("12 month")) {
    return "9-12 months";
  }
  if (dName.includes("16-24") || dName.includes("16 month") || dName.includes("18 month") || dName.includes("24 month")) {
    return "16-24 months";
  }
  if (dName.includes("5-6") || dName.includes("5 year") || dName.includes("6 year")) {
    return "5-6 years";
  }
  if (dName.includes("9-14") || dName.includes("9 year") || dName.includes("14 year")) {
    return "9-14 years";
  }
  if (dName.includes("10 year")) {
    return "10 years";
  }
  if (dName.includes("16 year")) {
    return "16 years";
  }
  if (dName.includes("carrying") || dName.includes("mother") || dName.includes("pregnant")) {
    return "Carrying Mother";
  }

  // 4. Safe Sequence Index fallback within standard milestones
  const seq = Number(dose.sequence);
  if (seq === 0 || seq === 1) return "Birth";
  if (seq === 2) return "6 Weeks";
  if (seq === 3) return "10 weeks";
  if (seq === 4) return "14 weeks";
  if (seq === 5) return "9-12 months";
  if (seq === 6) return "16-24 months";
  if (seq === 7) return "5-6 years";
  if (seq === 8) return "10 years";
  if (seq === 9) return "16 years";

  return "Birth";
};

/**
 * Validate vaccination submission according to Backend V3 rules
 */
export const validateVaccinationInput = ({
  status,
  batch_number,
  brand,
  administered_on,
  route,
  site,
}) => {
  if (status === "vaccinated") {
    const cleanBatch = String(batch_number || "").trim();
    if (!cleanBatch) {
      return { valid: false, message: "Batch number is required to record a vaccination." };
    }
    if (cleanBatch.length < 4) {
      return { valid: false, message: "Batch number must be at least 4 characters long (e.g. BAT-001)." };
    }
    if (!brand) {
      return { valid: false, message: "Please select a vaccine brand." };
    }
    if (!administered_on) {
      return { valid: false, message: "Administration date is required." };
    }
    if (dayjs(administered_on).isAfter(dayjs(), "day")) {
      return { valid: false, message: "Administration date cannot be in the future." };
    }
    if (!route) {
      return { valid: false, message: "Route of administration is required." };
    }
    if (!site) {
      return { valid: false, message: "Administration site is required." };
    }
  }
  return { valid: true, message: "" };
};

/**
 * Calculates matching age milestone based on patient DOB or age string
 */
export const getCurrentAgeMilestone = (dob, ageString) => {
  let diffDays = null;
  if (dob) {
    const bDate = dayjs(dob);
    if (bDate.isValid()) {
      diffDays = dayjs().diff(bDate, "day");
    }
  }

  // If DOB not available, parse age string like "2 Years" or "8 Months" or "10 Weeks"
  if (diffDays === null && ageString) {
    const str = String(ageString).toLowerCase().trim();
    const match = str.match(/\d+(\.\d+)?/);
    if (match) {
      const num = parseFloat(match[0]);
      if (str.includes("year") || str.includes("yr")) diffDays = num * 365;
      else if (str.includes("month") || str.includes("mo") || str.includes("m")) diffDays = num * 30;
      else if (str.includes("week") || str.includes("wk") || str.includes("w")) diffDays = num * 7;
      else if (str.includes("day") || str.includes("d")) diffDays = num;
    }
  }

  if (diffDays === null || isNaN(diffDays) || diffDays < 0) return null;

  if (diffDays < 28) return "Birth";
  if (diffDays >= 28 && diffDays < 56) return "6 Weeks";
  if (diffDays >= 56 && diffDays < 84) return "10 weeks";
  if (diffDays >= 84 && diffDays < 150) return "14 weeks";
  if (diffDays >= 150 && diffDays < 255) return "6 months";
  if (diffDays >= 255 && diffDays < 450) return "9-12 months";
  if (diffDays >= 450 && diffDays < 1460) return "16-24 months";
  if (diffDays >= 1460 && diffDays < 2920) return "5-6 years";
  if (diffDays >= 2920 && diffDays < 3650) return "9-14 years";
  if (diffDays >= 3650 && diffDays < 5110) return "10 years";
  if (diffDays >= 5110 && diffDays < 6570) return "16 years";
  return "Carrying Mother";
};

/**
 * Standard Catalog of Vaccines (National Immunization Schedule & Common Vaccines)
 * Used as reliable fallback and autocomplete options
 */
export const STANDARD_VACCINE_CATALOG = [
  { id: 101, name: "BCG", short_name: "BCG", category: "Birth", route: "ID", site: "left_arm" },
  { id: 102, name: "Hepatitis B", short_name: "Hep B", category: "Birth / Routine", route: "IM", site: "anterolateral_thigh" },
  { id: 103, name: "Oral Polio Vaccine (OPV)", short_name: "OPV", category: "Birth / Routine", route: "ORAL", site: "mouth" },
  { id: 104, name: "Inactivated Polio Vaccine (IPV)", short_name: "IPV", category: "Routine", route: "IM", site: "right_thigh" },
  { id: 105, name: "Pentavalent (DTP+HepB+Hib)", short_name: "Penta", category: "Routine", route: "IM", site: "anterolateral_thigh" },
  { id: 106, name: "Rotavirus Vaccine (RV)", short_name: "Rota", category: "Routine", route: "ORAL", site: "mouth" },
  { id: 107, name: "Pneumococcal Conjugate Vaccine (PCV)", short_name: "PCV", category: "Routine", route: "IM", site: "anterolateral_thigh" },
  { id: 108, name: "Measles & Rubella (MR)", short_name: "MR", category: "Routine", route: "SC", site: "right_arm" },
  { id: 109, name: "MMR (Measles, Mumps, Rubella)", short_name: "MMR", category: "Pediatric", route: "SC", site: "right_arm" },
  { id: 110, name: "Japanese Encephalitis (JE)", short_name: "JE", category: "Endemic", route: "SC", site: "left_arm" },
  { id: 111, name: "DPT Booster", short_name: "DPT", category: "Booster", route: "IM", site: "left_deltoid" },
  { id: 112, name: "Typhoid Conjugate Vaccine (TCV)", short_name: "Typhoid", category: "Pediatric", route: "IM", site: "left_deltoid" },
  { id: 113, name: "Hepatitis A", short_name: "Hep A", category: "Pediatric", route: "IM", site: "left_deltoid" },
  { id: 114, name: "Varicella (Chickenpox)", short_name: "Varicella", category: "Pediatric", route: "SC", site: "right_arm" },
  { id: 115, name: "Influenza (Flu Vaccine)", short_name: "Flu", category: "Annual", route: "IM", site: "left_deltoid" },
  { id: 116, name: "HPV (Human Papillomavirus)", short_name: "HPV", category: "Adolescent", route: "IM", site: "left_deltoid" },
  { id: 117, name: "Tdap / Td Booster", short_name: "Td", category: "Adolescent / Adult", route: "IM", site: "left_deltoid" },
  { id: 118, name: "Meningococcal Vaccine", short_name: "Meningo", category: "Optional", route: "IM", site: "left_deltoid" },
  { id: 119, name: "Rabies Vaccine", short_name: "Rabies", category: "Post-exposure", route: "IM", site: "left_deltoid" },
  { id: 120, name: "Cholera Vaccine", short_name: "Cholera", category: "Oral", route: "ORAL", site: "mouth" },
];

/**
 * Builds standard National Immunization Schedule rows when patient has no DB records yet
 */
export const getStandardNisScheduleRows = (patientDob = null) => {
  const bDate = patientDob && dayjs(patientDob).isValid() ? dayjs(patientDob) : dayjs();

  const standardSchedule = [
    {
      id: 1,
      name: "BCG",
      short_name: "BCG",
      doses: [
        { sequence: 1, milestone: "Birth", label: "BCG Dose", days: 0, route: "ID", site: "left_arm" },
      ],
    },
    {
      id: 2,
      name: "Hepatitis B",
      short_name: "Hep B",
      doses: [
        { sequence: 1, milestone: "Birth", label: "Birth Dose", days: 0, route: "IM", site: "anterolateral_thigh" },
        { sequence: 2, milestone: "6 Weeks", label: "Hep B-1", days: 42, route: "IM", site: "anterolateral_thigh" },
        { sequence: 3, milestone: "10 weeks", label: "Hep B-2", days: 70, route: "IM", site: "anterolateral_thigh" },
        { sequence: 4, milestone: "14 weeks", label: "Hep B-3", days: 98, route: "IM", site: "anterolateral_thigh" },
      ],
    },
    {
      id: 3,
      name: "OPV (Oral Polio)",
      short_name: "OPV",
      doses: [
        { sequence: 1, milestone: "Birth", label: "OPV-0", days: 0, route: "ORAL", site: "mouth" },
        { sequence: 2, milestone: "6 Weeks", label: "OPV-1", days: 42, route: "ORAL", site: "mouth" },
        { sequence: 3, milestone: "10 weeks", label: "OPV-2", days: 70, route: "ORAL", site: "mouth" },
        { sequence: 4, milestone: "14 weeks", label: "OPV-3", days: 98, route: "ORAL", site: "mouth" },
        { sequence: 5, milestone: "16-24 months", label: "OPV Booster", days: 540, route: "ORAL", site: "mouth" },
      ],
    },
    {
      id: 4,
      name: "IPV",
      short_name: "IPV",
      doses: [
        { sequence: 1, milestone: "6 Weeks", label: "f-IPV 1", days: 42, route: "ID", site: "right_arm" },
        { sequence: 2, milestone: "14 weeks", label: "f-IPV 2", days: 98, route: "ID", site: "right_arm" },
        { sequence: 3, milestone: "9-12 months", label: "f-IPV 3", days: 270, route: "ID", site: "right_arm" },
      ],
    },
    {
      id: 5,
      name: "Pentavalent",
      short_name: "Penta",
      doses: [
        { sequence: 1, milestone: "6 Weeks", label: "Penta 1", days: 42, route: "IM", site: "anterolateral_thigh" },
        { sequence: 2, milestone: "10 weeks", label: "Penta 2", days: 70, route: "IM", site: "anterolateral_thigh" },
        { sequence: 3, milestone: "14 weeks", label: "Penta 3", days: 98, route: "IM", site: "anterolateral_thigh" },
      ],
    },
    {
      id: 6,
      name: "Rotavirus",
      short_name: "Rota",
      doses: [
        { sequence: 1, milestone: "6 Weeks", label: "Rota 1", days: 42, route: "ORAL", site: "mouth" },
        { sequence: 2, milestone: "10 weeks", label: "Rota 2", days: 70, route: "ORAL", site: "mouth" },
        { sequence: 3, milestone: "14 weeks", label: "Rota 3", days: 98, route: "ORAL", site: "mouth" },
      ],
    },
    {
      id: 7,
      name: "PCV",
      short_name: "PCV",
      doses: [
        { sequence: 1, milestone: "6 Weeks", label: "PCV 1", days: 42, route: "IM", site: "anterolateral_thigh" },
        { sequence: 2, milestone: "14 weeks", label: "PCV 2", days: 98, route: "IM", site: "anterolateral_thigh" },
        { sequence: 3, milestone: "9-12 months", label: "PCV Booster", days: 270, route: "IM", site: "anterolateral_thigh" },
      ],
    },
    {
      id: 8,
      name: "MR (Measles-Rubella)",
      short_name: "MR",
      doses: [
        { sequence: 1, milestone: "9-12 months", label: "MR 1st Dose", days: 270, route: "SC", site: "right_arm" },
        { sequence: 2, milestone: "16-24 months", label: "MR 2nd Dose", days: 540, route: "SC", site: "right_arm" },
      ],
    },
    {
      id: 9,
      name: "JE (Japanese Encephalitis)",
      short_name: "JE",
      doses: [
        { sequence: 1, milestone: "9-12 months", label: "JE 1st Dose", days: 270, route: "SC", site: "left_arm" },
        { sequence: 2, milestone: "16-24 months", label: "JE 2nd Dose", days: 540, route: "SC", site: "left_arm" },
      ],
    },
    {
      id: 10,
      name: "DPT Booster",
      short_name: "DPT",
      doses: [
        { sequence: 1, milestone: "16-24 months", label: "DPT Booster 1", days: 540, route: "IM", site: "left_deltoid" },
        { sequence: 2, milestone: "5-6 years", label: "DPT Booster 2", days: 1825, route: "IM", site: "left_deltoid" },
      ],
    },
    {
      id: 11,
      name: "Td",
      short_name: "Td",
      doses: [
        { sequence: 1, milestone: "10 years", label: "Td 10 Yrs", days: 3650, route: "IM", site: "left_deltoid" },
        { sequence: 2, milestone: "16 years", label: "Td 16 Yrs", days: 5840, route: "IM", site: "left_deltoid" },
      ],
    },
  ];

  return standardSchedule.map((item) => {
    const dosesMap = {};
    item.doses.forEach((d, idx) => {
      const dueDate = bDate.add(d.days, "day");
      const isPast = dueDate.isBefore(dayjs(), "day");
      const isDueSoon = Math.abs(dueDate.diff(dayjs(), "day")) <= 30;

      const doseObj = {
        id: `nis_${item.id}_${idx + 1}`,
        patientVaccineId: null,
        dose_name: d.label,
        label: d.label,
        sequence: d.sequence,
        due_date: dueDate.format("YYYY-MM-DD"),
        date: dueDate.format("DD MMM YYYY"),
        status: isPast ? (isDueSoon ? "due" : "overdue") : "not_started",
        completed: false,
        is_custom: false,
        remarks: "Standard NIS Schedule",
        vaccine_id: item.id,
        vaccine_name: item.name,
        route: d.route,
        site: d.site,
        notes: "",
        record: null,
      };

      if (!dosesMap[d.milestone]) {
        dosesMap[d.milestone] = [];
      }
      dosesMap[d.milestone].push(doseObj);
    });

    return {
      key: String(item.id),
      vaccineId: item.id,
      name: item.name,
      short_name: item.short_name,
      totalDoses: item.doses.length,
      doneCount: 0,
      doses: dosesMap,
    };
  });
};

