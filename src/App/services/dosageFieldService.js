import axios from "axios";

export const DOSAGE_FIELD_ENDPOINTS = {
  type: "type",
  frequency: "dosage-frequency",
  instruction: "instructions",
  durationType: "duration-type",
  duration: "duration",
  unit: "unit",
  quantity: "quantity",
  route: "route",
};

const SETTING_TYPE_MAP = {
  frequency: "dosage_frequency",
  dosage: "dosage_frequency",
  instruction: "instruction",
  route: "route_of_administration",
  durationType: "duration_type",
  duration: "duration",
  quantity: "quantity",
  unit: "unit",
  type: "type",
};

const VALID_BACKEND_SETTING_TYPES = new Set([
  "route_of_administration",
  "dosage_frequency",
  "instruction",
  "duration_type",
  "duration",
  "quantity",
  "unit",
  "type",
  "internal_notes",
]);

const getLocalCustomSettingsKey = (docId, type) =>
  `welldone_doc_${docId}_custom_setting_${type}`;

export const addDosageFieldValue = async ({
  field,
  value,
  doctor,
  drug,
  indication,
}) => {
  if (!field) {
    throw new Error("Invalid dosage field");
  }

  if (value === undefined || value === null || String(value).trim() === "") {
    throw new Error("Please enter a value");
  }

  let finalValue = String(value).trim();

  // Duration and quantity MUST be positive numbers
  if (field === "duration" || field === "quantity") {
    const numberValue = Number(finalValue);

    if (!Number.isInteger(numberValue) || numberValue <= 0) {
      throw new Error(
        `${field === "duration" ? "Duration" : "Quantity"} must be a positive number`,
      );
    }

    if (numberValue > 32767) {
      throw new Error("Value cannot be greater than 32767");
    }

    finalValue = numberValue;
  }

  const settingType = SETTING_TYPE_MAP[field] || field;

  // Attempt backend persistence using valid endpoint /apiV1/doctor-medicine-setting/
  if (doctor && VALID_BACKEND_SETTING_TYPES.has(settingType)) {
    try {
      const res = await axios.post("/apiV1/doctor-medicine-setting/", {
        setting_type: settingType,
        title: String(finalValue),
        doctor,
      });

      if (res?.data) {
        saveToLocalSettings(doctor, settingType, finalValue, res.data.id);
        return {
          success: true,
          id: res.data.id,
          value: finalValue,
          data: res.data,
        };
      }
    } catch (err) {
      console.warn(
        "Backend /apiV1/doctor-medicine-setting/ unavailable, falling back to local storage:",
        err?.response?.status || err?.message,
      );
    }
  }

  // Graceful fallback to localStorage
  const localId = `local-${Date.now()}`;
  saveToLocalSettings(doctor, settingType, finalValue, localId);

  return {
    success: true,
    id: localId,
    value: finalValue,
    data: {
      id: localId,
      title: String(finalValue),
      doctor,
      setting_type: settingType,
    },
  };
};

function saveToLocalSettings(doctor, settingType, value, id) {
  if (!doctor || !settingType) return;
  const key = getLocalCustomSettingsKey(doctor, settingType);
  try {
    let localData = [];
    const stored = localStorage.getItem(key);
    if (stored) {
      localData = JSON.parse(stored);
    }
    const valStr = String(value).toLowerCase().trim();
    const exists = localData.some(
      (item) => String(item.title || item.name || item.value || "").toLowerCase().trim() === valStr
    );
    if (!exists) {
      localData.unshift({
        id: id || `local-${Date.now()}`,
        title: String(value),
        value: value,
        doctor,
        setting_type: settingType,
      });
      localStorage.setItem(key, JSON.stringify(localData));
    }
  } catch (e) {
    console.warn("Failed saving to localStorage:", e);
  }
}