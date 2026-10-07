import { initialSetting } from "../page/Config/PrescriptionNew/constants";

/**
 * Sanitizes doctor ID by handling objects, numbers, and quoted strings.
 * E.g., '"105"' -> "105", { id: 105 } -> "105".
 */
export const cleanDoctorId = (raw) => {
  if (!raw && raw !== 0) return "";
  if (typeof raw === "object") {
    return raw?.id ? String(raw.id).trim() : "";
  }
  let str = String(raw).trim();
  try {
    const parsed = JSON.parse(str);
    if (typeof parsed === "object" && parsed !== null) {
      return parsed?.id ? String(parsed.id).trim() : "";
    }
    if (typeof parsed === "number" || typeof parsed === "string") {
      str = String(parsed).trim();
    }
  } catch (e) {
    // If not JSON, continue with string clean
  }
  return str.replace(/['"]+/g, "").trim();
};

/**
 * Normalizes any format string to standard UI template names:
 * "template1" | "template2" | "template3" | "template4".
 * Handles backend stored values ("classic", "modern", "clinical", "premium").
 */
export const normalizeRxFormat = (fmt) => {
  if (!fmt) return "template1";
  const str = String(fmt).trim().toLowerCase();
  if (str === "template2" || str === "modern") return "template2";
  if (str === "template3" || str === "clinical" || str === "compact") return "template3";
  if (str === "template4" || str === "premium" || str === "minimal" || str === "detailed") return "template4";
  return "template1";
};

/**
 * Maps standard UI template names to backend Django model choices:
 * "classic" | "modern" | "clinical" | "premium".
 */
export const formatToBackend = (fmt) => {
  const norm = normalizeRxFormat(fmt);
  if (norm === "template2") return "modern";
  if (norm === "template3") return "clinical";
  if (norm === "template4") return "premium";
  return "classic";
};

export const backendToFormat = (fmt) => {
  return normalizeRxFormat(fmt);
};

/**
 * Universally extracts a single settings object from any backend response shape:
 * - Direct Array: [ { ... } ]
 * - Paginated Object: { count: 1, results: [ { ... } ] }
 * - Direct Object: { id: 42, ... }
 */
export const extractMasterSettingsData = (raw) => {
  if (!raw) return null;
  if (Array.isArray(raw)) {
    return raw.length > 0 ? raw[0] : null;
  }
  if (raw && typeof raw === "object") {
    if (Array.isArray(raw.results)) {
      return raw.results.length > 0 ? raw.results[0] : null;
    }
    if (raw.id !== undefined || raw.prescription_format || raw.prescription_formate || raw.font_size) {
      return raw;
    }
  }
  return null;
};

/**
 * Builds a clean, normalized settings object from backend or cached data,
 * strictly enforcing the [8, 25] font size boundary and proper types.
 */
export const buildNormalizedSettingsObj = (data, fallback = {}) => {
  const base = { ...initialSetting, ...(fallback || {}) };
  if (!data) return base;

  const boundedFontSize = Math.min(
    25,
    Math.max(8, Number(data?.font_size) || Number(base?.fontSize) || 14)
  );

  const rawFormat = data?.prescription_format || data?.prescription_formate || data?.presciption_formate;
  const resolvedFormat = normalizeRxFormat(rawFormat || base?.format || "template1");

    const headerEnabled =
      data?.show_header_details !== undefined && data?.show_header_details !== null
        ? Boolean(data.show_header_details)
        : data?.showHeaderDetails !== undefined && data?.showHeaderDetails !== null
        ? Boolean(data.showHeaderDetails)
        : data?.use_header_height !== undefined && data?.use_header_height !== null
        ? Boolean(data.use_header_height)
        : data?.useHeaderHeight !== undefined && data?.useHeaderHeight !== null
        ? Boolean(data.useHeaderHeight)
        : (base?.showHeaderDetails !== undefined ? Boolean(base.showHeaderDetails) : (base?.useHeaderHeight !== undefined ? Boolean(base.useHeaderHeight) : true));

    const footerEnabled =
      data?.show_footer_details !== undefined && data?.show_footer_details !== null
        ? Boolean(data.show_footer_details)
        : data?.showFooterDetails !== undefined && data?.showFooterDetails !== null
        ? Boolean(data.showFooterDetails)
        : data?.use_footer_height !== undefined && data?.use_footer_height !== null
        ? Boolean(data.use_footer_height)
        : data?.useFooterHeight !== undefined && data?.useFooterHeight !== null
        ? Boolean(data.useFooterHeight)
        : (base?.showFooterDetails !== undefined ? Boolean(base.showFooterDetails) : (base?.useFooterHeight !== undefined ? Boolean(base.useFooterHeight) : true));

    return {
      ...base,
      id: data?.id || base?.id,
      fontSize: boundedFontSize,
      customLayout:
        data?.custom_layout !== undefined && data?.custom_layout !== null
          ? Boolean(data.custom_layout)
          : data?.hide_header_footer !== undefined && data?.hide_header_footer !== null
          ? Boolean(data.hide_header_footer)
          : Boolean(base?.customLayout),
      pageSize: data?.page_size_type || base?.pageSize || "A4",
      topMargin:
        data?.top_margin !== undefined && data?.top_margin !== null
          ? Number(data.top_margin)
          : Number(base?.topMargin ?? 0),
      bottomMargin:
        data?.bottom_margin !== undefined && data?.bottom_margin !== null
          ? Number(data.bottom_margin)
          : Number(base?.bottomMargin ?? 0),
      leftMargin:
        data?.left_margin !== undefined && data?.left_margin !== null
          ? Number(data.left_margin)
          : Number(base?.leftMargin ?? 1.0),
      rightMargin:
        data?.right_margin !== undefined && data?.right_margin !== null
          ? Number(data.right_margin)
          : Number(base?.rightMargin ?? 1.0),
      format: resolvedFormat,
      language: data?.communication_language || base?.language || "en",
      communicationLanguage: data?.communication_language || base?.communicationLanguage || "en",
      showBackground:
        data?.show_background !== undefined && data?.show_background !== null
          ? Boolean(data.show_background)
          : Boolean(base?.showBackground),
      headerImage:
        data?.header_image !== undefined
          ? (data.header_image || null)
          : data?.headerImage !== undefined
          ? (data.headerImage || null)
          : (base?.headerImage || null),
      footerImage:
        data?.footer_image !== undefined
          ? (data.footer_image || null)
          : data?.footerImage !== undefined
          ? (data.footerImage || null)
          : (base?.footerImage || null),
      backgroundGraphics:
        data?.background_graphics !== undefined
          ? (data.background_graphics || null)
          : data?.bg_image !== undefined
          ? (data.bg_image || null)
          : data?.backgroundGraphics !== undefined
          ? (data.backgroundGraphics || null)
          : (base?.backgroundGraphics || null),
      signature:
        data?.signature !== undefined
          ? (data.signature || null)
          : (base?.signature || null),
      logo:
        data?.logo !== undefined
          ? (data.logo || null)
          : (base?.logo || null),
      prescription_type: data?.prescription_type || base?.prescription_type || "digital",
      analogImage:
        data?.analog_image !== undefined
          ? (data.analog_image || null)
          : data?.analog_clock_image !== undefined
          ? (data.analog_clock_image || null)
          : data?.analogImage !== undefined
          ? (data.analogImage || null)
          : (base?.analogImage || null),
      analogDetails: data?.analog_details ?? base?.analogDetails ?? {
        height: 2000,
        width: 1414,
      },
      headerHeight:
        data?.header_height !== undefined && data?.header_height !== null
          ? Number(data.header_height)
          : Number(base?.headerHeight ?? 0),
      useHeaderHeight: headerEnabled,
      footerHeight:
        data?.footer_height !== undefined && data?.footer_height !== null
          ? Number(data.footer_height)
          : Number(base?.footerHeight ?? 0),
      useFooterHeight: footerEnabled,
      watermarkIntensity:
        data?.watermark_intensity !== undefined && data?.watermark_intensity !== null
          ? Number(data.watermark_intensity)
          : Number(base?.watermarkIntensity ?? 50),
      useCustomWatermark:
        data?.use_custom_watermark !== undefined && data?.use_custom_watermark !== null
          ? Boolean(data.use_custom_watermark)
          : Boolean(base?.useCustomWatermark ?? true),
      showHeaderDetails: headerEnabled,
      showFooterDetails: footerEnabled,
    };
};

/**
 * Saves Rx settings across all local storage key variants and updates React DataContext if provided.
 */
export const saveRxSettingsLocally = (settingsObj, rawDoctorId, dispatch = null) => {
  if (!settingsObj || typeof settingsObj !== "object") return;
  try {
    const docId = cleanDoctorId(rawDoctorId);
    const json = JSON.stringify(settingsObj);

    if (docId) {
      localStorage.setItem(`rx_settings_${docId}`, json);
      localStorage.setItem(`doctor_rx_settings_${docId}`, json);
    }
    localStorage.setItem("rx_settings_default", json);
    localStorage.setItem("settings", json);

    if (dispatch && typeof dispatch === "function") {
      dispatch({
        type: "SET_STATE",
        payload: {
          key: "settings",
          value: settingsObj,
        },
      });
    }
  } catch (e) {
    console.warn("Failed to persist Rx settings locally:", e);
  }
};

/**
 * Loads Rx settings from localStorage using priority fallback:
 * 1. rx_settings_<docId>
 * 2. doctor_rx_settings_<docId>
 * 3. settings
 * 4. rx_settings_default
 * 5. fallback / initialSetting
 */
export const loadRxSettingsLocally = (rawDoctorId, fallback = null) => {
  const docId = cleanDoctorId(rawDoctorId);
  const keysToTry = [];
  if (docId) {
    keysToTry.push(`rx_settings_${docId}`);
    keysToTry.push(`doctor_rx_settings_${docId}`);
  }
  keysToTry.push("settings");
  keysToTry.push("rx_settings_default");

  for (const key of keysToTry) {
    try {
      const stored = localStorage.getItem(key);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed && typeof parsed === "object") {
          return buildNormalizedSettingsObj(parsed, fallback || initialSetting);
        }
      }
    } catch (e) {
      // Continue to next key
    }
  }

  return buildNormalizedSettingsObj(fallback || initialSetting);
};
