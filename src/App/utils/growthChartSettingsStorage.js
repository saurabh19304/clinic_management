import axios from "axios";
import { cleanDoctorId } from "./rxSettingsStorage";

export { cleanDoctorId };

export const initialGrowthChartSettings = {
  template: "template1", // template1 (Clinical WHO Standard), template2 (Pediatric Visual Dashboard), template3 (Nutrition & Anthropometry Assessment), template4 (Compact Growth Report)
  growthStandard: "who", // "who" (WHO Child Growth Standards), "iap" (IAP Revised Growth Standards), "cdc" (CDC Growth Charts)
  percentileMode: "percentiles", // "percentiles" (3rd, 15th, 50th, 85th, 97th) | "zscores" (-3SD to +3SD)
  pageSize: "A4",
  orientation: "portrait", // "portrait" | "landscape"
  fontSize: 14,
  fontFamily: "Inter, sans-serif",
  lineHeight: 1.45,
  tableDensity: "normal", // "compact" | "normal" | "spacious"
  accentColor: "#18181B",
  tableStriping: true,
  tableHeaderStyle: "filled", // "filled" | "outline"
  borderRadius: 8,
  topMargin: 0.5,
  bottomMargin: 0.5,
  leftMargin: 1.0,
  rightMargin: 1.0,
  communicationLanguage: "en",

  // Primary Units
  primaryWeightUnit: "kg", // "kg" | "lbs"
  primaryHeightUnit: "cm", // "cm" | "in"
  showUnitConversions: true,

  // Tracked Metrics & Curves
  showWeightForAge: true,
  showHeightForAge: true,
  showBmiForAge: true,
  showHeadCircumferenceForAge: true,
  showWeightForHeight: true,

  // Clinical Summaries & Sections
  showMeasurementsTable: true,
  showGrowthVelocity: true,
  showNutritionalClassification: true,
  showDoctorAdviceBox: true,
  showPatientBarcode: true,
  showPercentileGridLines: true,

  // Header & Footer Branding
  showHeaderDetails: true,
  showFooterDetails: true,
  headerHeight: 0,
  useHeaderHeight: false,
  footerHeight: 0,
  useFooterHeight: false,
  headerImage: null,
  footerImage: null,
  useCustomWatermark: true,
  watermarkIntensity: 25,
  watermarkType: "logo",
  watermarkText: "GROWTH RECORD",
  watermarkAngle: "diagonal",

  // Doctor Signature & Verification
  signature: null,
  showDoctorSignature: true,
  doctorDesignation: "Consultant Pediatrician",
  showQrCode: true,
  clinicalNotes: "Normal pediatric growth velocity observed. Continued balanced dietary intake recommended.",
  showNextVisitReminder: true,
};

const GROWTH_SETTINGS_BASE_URL = "/apiV1/growth-chart-settings";

const getStorageKey = (doctorId) => {
  const cleanId = cleanDoctorId(doctorId) || "default";
  return `welldone_growth_chart_settings_${cleanId}`;
};

/**
 * Load growth chart settings locally from localStorage with fallback to default
 */
export function loadGrowthChartSettingsLocally(doctorId) {
  const key = getStorageKey(doctorId);
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        ...initialGrowthChartSettings,
        ...parsed,
      };
    }
  } catch (err) {
    console.warn("[GrowthSettings] Error reading local storage:", err);
  }
  return { ...initialGrowthChartSettings };
}

/**
 * Save growth chart settings locally to localStorage
 */
export function saveGrowthChartSettingsLocally(settings, doctorId) {
  const key = getStorageKey(doctorId);
  try {
    const cleanSettings = { ...settings };
    if (cleanSettings.headerImage instanceof File) delete cleanSettings.headerImage;
    if (cleanSettings.footerImage instanceof File) delete cleanSettings.footerImage;
    if (cleanSettings.signature instanceof File) delete cleanSettings.signature;

    localStorage.setItem(key, JSON.stringify(cleanSettings));
    window.dispatchEvent(
      new CustomEvent("growthChartSettingsUpdated", {
        detail: { doctorId: cleanDoctorId(doctorId), settings: cleanSettings },
      })
    );
  } catch (err) {
    console.warn("[GrowthSettings] Error writing local storage:", err);
  }
}

/**
 * Normalize backend payload to frontend settings object
 */
export function normalizeGrowthSettings(backendData) {
  if (!backendData || typeof backendData !== "object") {
    return { ...initialGrowthChartSettings };
  }

  return {
    ...initialGrowthChartSettings,
    template: backendData.template || backendData.chart_template || "template1",
    growthStandard: backendData.growth_standard || backendData.growthStandard || "who",
    percentileMode: backendData.percentile_mode || backendData.percentileMode || "percentiles",
    pageSize: backendData.page_size || backendData.pageSize || "A4",
    orientation: backendData.orientation || "portrait",
    fontSize: Number(backendData.font_size ?? backendData.fontSize ?? 14),
    fontFamily: backendData.font_family || backendData.fontFamily || "Inter, sans-serif",
    lineHeight: Number(backendData.line_height ?? backendData.lineHeight ?? 1.45),
    tableDensity: backendData.table_density || backendData.tableDensity || "normal",
    accentColor: backendData.accent_color || backendData.accentColor || "#0284C7",
    tableStriping: backendData.table_striping ?? backendData.tableStriping ?? true,
    tableHeaderStyle: backendData.table_header_style || backendData.tableHeaderStyle || "filled",
    borderRadius: Number(backendData.border_radius ?? backendData.borderRadius ?? 8),

    topMargin: Number(backendData.top_margin ?? backendData.topMargin ?? 0.5),
    bottomMargin: Number(backendData.bottom_margin ?? backendData.bottomMargin ?? 0.5),
    leftMargin: Number(backendData.left_margin ?? backendData.leftMargin ?? 1.0),
    rightMargin: Number(backendData.right_margin ?? backendData.rightMargin ?? 1.0),
    communicationLanguage: backendData.communication_language || backendData.language || "en",

    primaryWeightUnit: backendData.primary_weight_unit || backendData.primaryWeightUnit || "kg",
    primaryHeightUnit: backendData.primary_height_unit || backendData.primaryHeightUnit || "cm",
    showUnitConversions: backendData.show_unit_conversions ?? backendData.showUnitConversions ?? true,

    showWeightForAge: backendData.show_weight_for_age ?? backendData.showWeightForAge ?? true,
    showHeightForAge: backendData.show_height_for_age ?? backendData.showHeightForAge ?? true,
    showBmiForAge: backendData.show_bmi_for_age ?? backendData.showBmiForAge ?? true,
    showHeadCircumferenceForAge: backendData.show_head_circumference_for_age ?? backendData.showHeadCircumferenceForAge ?? true,
    showWeightForHeight: backendData.show_weight_for_height ?? backendData.showWeightForHeight ?? true,

    showMeasurementsTable: backendData.show_measurements_table ?? backendData.showMeasurementsTable ?? true,
    showGrowthVelocity: backendData.show_growth_velocity ?? backendData.showGrowthVelocity ?? true,
    showNutritionalClassification: backendData.show_nutritional_classification ?? backendData.showNutritionalClassification ?? true,
    showDoctorAdviceBox: backendData.show_doctor_advice_box ?? backendData.showDoctorAdviceBox ?? true,
    clinicalNotes: backendData.clinical_notes || backendData.clinicalNotes || "Normal pediatric growth velocity observed. Continued balanced dietary intake recommended.",
    showNextVisitReminder: backendData.show_next_visit_reminder ?? backendData.showNextVisitReminder ?? true,
    showPatientBarcode: backendData.show_patient_barcode ?? backendData.showPatientBarcode ?? true,
    showPercentileGridLines: backendData.show_percentile_grid_lines ?? backendData.showPercentileGridLines ?? true,

    showHeaderDetails: backendData.show_header_details ?? backendData.showHeaderDetails ?? true,
    showFooterDetails: backendData.show_footer_details ?? backendData.showFooterDetails ?? true,
    headerHeight: Number(backendData.header_height ?? backendData.headerHeight ?? 0),
    useHeaderHeight: Boolean(backendData.use_header_height ?? backendData.useHeaderHeight),
    footerHeight: Number(backendData.footer_height ?? backendData.footerHeight ?? 0),
    useFooterHeight: Boolean(backendData.use_footer_height ?? backendData.useFooterHeight),
    headerImage: backendData.header_image || backendData.headerImage || null,
    footerImage: backendData.footer_image || backendData.footerImage || null,
    useCustomWatermark: backendData.use_custom_watermark ?? backendData.useCustomWatermark ?? true,
    watermarkIntensity: Number(backendData.watermark_intensity ?? backendData.watermarkIntensity ?? 25),
    watermarkType: backendData.watermark_type || backendData.watermarkType || "logo",
    watermarkText: backendData.watermark_text || backendData.watermarkText || "GROWTH RECORD",
    watermarkAngle: backendData.watermark_angle || backendData.watermarkAngle || "diagonal",

    signature: backendData.signature || null,
    showDoctorSignature: backendData.show_doctor_signature ?? backendData.showDoctorSignature ?? true,
    doctorDesignation: backendData.doctor_designation || backendData.doctorDesignation || "Consultant Pediatrician",
  };
}

/**
 * Fetch settings from backend API with fallback to local cache
 */
export async function fetchGrowthChartSettingsApi(doctorId) {
  const cleanId = cleanDoctorId(doctorId);
  const local = loadGrowthChartSettingsLocally(cleanId);

  if (!cleanId) return local;

  try {
    const res = await axios.get(`${GROWTH_SETTINGS_BASE_URL}/${cleanId}/`);
    const data = res?.data?.data || res?.data;
    if (data && typeof data === "object") {
      const normalized = normalizeGrowthSettings(data);
      saveGrowthChartSettingsLocally(normalized, cleanId);
      return normalized;
    }
  } catch (err) {
    console.info("[GrowthSettings] API not reachable, using local configuration:", err?.message);
  }
  return local;
}

/**
 * Save growth chart settings to backend API and sync with local storage
 */
export async function saveGrowthChartSettingsApi(settings, doctorId) {
  const cleanId = cleanDoctorId(doctorId);
  // 1. Immediately persist locally
  saveGrowthChartSettingsLocally(settings, cleanId);

  if (!cleanId) {
    return { success: true, message: "Settings saved locally", data: settings };
  }

  // 2. Prepare FormData for file uploads & JSON compatibility
  const formData = new FormData();
  formData.append("doctor", cleanId);
  formData.append("doctor_id", cleanId);
  formData.append("template", settings.template || "template1");
  formData.append("growth_standard", settings.growthStandard || "who");
  formData.append("percentile_mode", settings.percentileMode || "percentiles");
  formData.append("page_size", settings.pageSize || "A4");
  formData.append("orientation", settings.orientation || "portrait");
  formData.append("font_size", Number(settings.fontSize) || 14);
  formData.append("font_family", settings.fontFamily || "Inter, sans-serif");
  formData.append("line_height", Number(settings.lineHeight) || 1.45);
  formData.append("table_density", settings.tableDensity || "normal");
  formData.append("accent_color", settings.accentColor || "#0284C7");
  formData.append("table_striping", String(settings.tableStriping ?? true));
  formData.append("table_header_style", settings.tableHeaderStyle || "filled");
  formData.append("border_radius", Number(settings.borderRadius) || 8);

  formData.append("top_margin", Number(settings.topMargin) || 0.5);
  formData.append("bottom_margin", Number(settings.bottomMargin) || 0.5);
  formData.append("left_margin", Number(settings.leftMargin) || 1.0);
  formData.append("right_margin", Number(settings.rightMargin) || 1.0);
  formData.append("communication_language", settings.communicationLanguage || "en");

  formData.append("primary_weight_unit", settings.primaryWeightUnit || "kg");
  formData.append("primary_height_unit", settings.primaryHeightUnit || "cm");
  formData.append("show_unit_conversions", String(settings.showUnitConversions));

  formData.append("show_weight_for_age", String(settings.showWeightForAge));
  formData.append("show_height_for_age", String(settings.showHeightForAge));
  formData.append("show_bmi_for_age", String(settings.showBmiForAge));
  formData.append("show_head_circumference_for_age", String(settings.showHeadCircumferenceForAge));
  formData.append("show_weight_for_height", String(settings.showWeightForHeight));

  formData.append("show_measurements_table", String(settings.showMeasurementsTable));
  formData.append("show_growth_velocity", String(settings.showGrowthVelocity));
  formData.append("show_nutritional_classification", String(settings.showNutritionalClassification));
  formData.append("show_doctor_advice_box", String(settings.showDoctorAdviceBox));
  formData.append("clinical_notes", settings.clinicalNotes || "");
  formData.append("show_next_visit_reminder", String(settings.showNextVisitReminder ?? true));
  formData.append("show_patient_barcode", String(settings.showPatientBarcode));
  formData.append("show_percentile_grid_lines", String(settings.showPercentileGridLines));

  formData.append("show_header_details", String(settings.showHeaderDetails));
  formData.append("show_footer_details", String(settings.showFooterDetails));
  formData.append("header_height", Number(settings.headerHeight) || 0);
  formData.append("use_header_height", String(settings.useHeaderHeight));
  formData.append("footer_height", Number(settings.footerHeight) || 0);
  formData.append("use_footer_height", String(settings.useFooterHeight));
  formData.append("use_custom_watermark", String(settings.useCustomWatermark));
  formData.append("watermark_intensity", Number(settings.watermarkIntensity) || 25);
  formData.append("watermark_type", settings.watermarkType || "logo");
  formData.append("watermark_text", settings.watermarkText || "GROWTH RECORD");
  formData.append("watermark_angle", settings.watermarkAngle || "diagonal");

  formData.append("show_doctor_signature", String(settings.showDoctorSignature));
  formData.append("doctor_designation", settings.doctorDesignation || "Consultant Pediatrician");

  if (settings.headerImage instanceof File) {
    formData.append("header_image", settings.headerImage);
  }
  if (settings.footerImage instanceof File) {
    formData.append("footer_image", settings.footerImage);
  }
  if (settings.signature instanceof File) {
    formData.append("signature", settings.signature);
  }

  try {
    const res = await axios.post(`${GROWTH_SETTINGS_BASE_URL}/`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return {
      success: true,
      message: "Growth chart settings saved successfully",
      data: res?.data?.data || res?.data,
    };
  } catch (postErr) {
    try {
      const putRes = await axios.put(`${GROWTH_SETTINGS_BASE_URL}/${cleanId}/`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return {
        success: true,
        message: "Growth chart settings updated successfully",
        data: putRes?.data?.data || putRes?.data,
      };
    } catch (putErr) {
      console.info("[GrowthSettings] Backend endpoint not ready, saved in local storage:", putErr?.message);
      return {
        success: true,
        message: "Settings saved successfully (stored locally)",
        data: settings,
      };
    }
  }
};

const growthChartSettingsStorage = {
  cleanDoctorId,
  initialGrowthChartSettings,
  loadGrowthChartSettingsLocally,
  saveGrowthChartSettingsLocally,
  normalizeGrowthSettings,
  fetchGrowthChartSettingsApi,
  saveGrowthChartSettingsApi,
};

export default growthChartSettingsStorage;
