import axios from "axios";
import { cleanDoctorId } from "./rxSettingsStorage";

export { cleanDoctorId };

export const initialVaccinationChartSettings = {
  template: "template1", // template1 (Clinical Matrix), template2 (Modern Milestone Card), template3 (Immunization Certificate), template4 (Compact Schedule)
  scheduleStandard: "iap", // "iap" (Indian Academy of Pediatrics), "nis" (National Immunization Schedule), "who", "cdc"
  pageSize: "A4",
  orientation: "landscape", // "landscape" | "portrait"
  fontSize: 13,
  fontFamily: "Inter, sans-serif",
  lineHeight: 1.4,
  tableDensity: "normal", // "compact" | "normal" | "spacious"
  accentColor: "#18181B",
  tableStriping: true,
  tableHeaderStyle: "filled", // "filled" | "outline"
  borderRadius: 8,
  topMargin: 0.8,
  bottomMargin: 0.8,
  leftMargin: 1.0,
  rightMargin: 1.0,
  communicationLanguage: "en",

  // Header & Branding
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
  watermarkType: "logo", // "logo" | "text"
  watermarkText: "WELLDONE CLINIC",
  watermarkAngle: "diagonal", // "diagonal" | "horizontal"

  // Signature & Verification
  signature: null,
  showDoctorSignature: true,
  doctorDesignation: "Consultant Pediatrician",
  showQrCode: true,
  qrCodeLabel: "Scan to verify digital record",
  parentInstructions: "Please bring this card on every immunization visit. Report any adverse reactions promptly.",
  showNextVisitReminder: true,

  // Clinical Table & Display Preferences
  showBrandName: true,
  showBatchNumber: true,
  showGivenBy: true,
  showSiteAndRoute: true,
  showAdverseReactionNotes: true,
  showUpcomingAlerts: true,
  showOptionalVaccines: true,
  highlightCurrentAgeGroup: true,
  showCompletedDoseProgress: true,
  notifyOverdueDays: 15,
};

const VACCINATION_SETTINGS_BASE_URL = "/apiV1/vaccination-chart-settings";

const getStorageKey = (doctorId) => {
  const cleanId = cleanDoctorId(doctorId) || "default";
  return `welldone_vaccination_chart_settings_${cleanId}`;
};

/**
 * Load settings locally from localStorage with fallback to default
 */
export function loadVaccinationChartSettingsLocally(doctorId) {
  const key = getStorageKey(doctorId);
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        ...initialVaccinationChartSettings,
        ...parsed,
      };
    }
  } catch (err) {
    console.warn("[VaccinationSettings] Error reading local storage:", err);
  }
  return { ...initialVaccinationChartSettings };
}

/**
 * Save settings locally to localStorage
 */
export function saveVaccinationChartSettingsLocally(settings, doctorId) {
  const key = getStorageKey(doctorId);
  try {
    const cleanSettings = { ...settings };
    // Don't store large File / Blob objects in localStorage
    if (cleanSettings.headerImage instanceof File) delete cleanSettings.headerImage;
    if (cleanSettings.footerImage instanceof File) delete cleanSettings.footerImage;
    if (cleanSettings.signature instanceof File) delete cleanSettings.signature;

    localStorage.setItem(key, JSON.stringify(cleanSettings));
    // Trigger cross-component storage event
    window.dispatchEvent(
      new CustomEvent("vaccinationChartSettingsUpdated", {
        detail: { doctorId: cleanDoctorId(doctorId), settings: cleanSettings },
      })
    );
  } catch (err) {
    console.warn("[VaccinationSettings] Error writing local storage:", err);
  }
}


/**
 * Normalize backend payload to frontend settings object
 */
export function normalizeVaccinationSettings(backendData) {
  if (!backendData || typeof backendData !== "object") {
    return { ...initialVaccinationChartSettings };
  }

  return {
    ...initialVaccinationChartSettings,
    template: backendData.template || backendData.chart_template || "template1",
    scheduleStandard: backendData.schedule_standard || backendData.scheduleStandard || "iap",
    pageSize: backendData.page_size || backendData.pageSize || "A4",
    orientation: backendData.orientation || "landscape",
    fontSize: Number(backendData.font_size ?? backendData.fontSize ?? 13),
    fontFamily: backendData.font_family || backendData.fontFamily || "Inter, sans-serif",
    lineHeight: Number(backendData.line_height ?? backendData.lineHeight ?? 1.4),
    tableDensity: backendData.table_density || backendData.tableDensity || "normal",
    accentColor: backendData.accent_color || backendData.accentColor || "#4F46E5",
    tableStriping: backendData.table_striping ?? backendData.tableStriping ?? true,
    tableHeaderStyle: backendData.table_header_style || backendData.tableHeaderStyle || "filled",
    borderRadius: Number(backendData.border_radius ?? backendData.borderRadius ?? 8),

    topMargin: Number(backendData.top_margin ?? backendData.topMargin ?? 0.8),
    bottomMargin: Number(backendData.bottom_margin ?? backendData.bottomMargin ?? 0.8),
    leftMargin: Number(backendData.left_margin ?? backendData.leftMargin ?? 1.0),
    rightMargin: Number(backendData.right_margin ?? backendData.rightMargin ?? 1.0),
    communicationLanguage: backendData.communication_language || backendData.language || "en",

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
    watermarkText: backendData.watermark_text || backendData.watermarkText || "WELLDONE CLINIC",
    watermarkAngle: backendData.watermark_angle || backendData.watermarkAngle || "diagonal",

    signature: backendData.signature || null,
    showDoctorSignature: backendData.show_doctor_signature ?? backendData.showDoctorSignature ?? true,
    doctorDesignation: backendData.doctor_designation || backendData.doctorDesignation || "Consultant Pediatrician",
    showQrCode: backendData.show_qr_code ?? backendData.showQrCode ?? true,
    qrCodeLabel: backendData.qr_code_label || backendData.qrCodeLabel || "Scan to verify digital record",
    parentInstructions: backendData.parent_instructions || backendData.parentInstructions || "Please bring this card on every immunization visit. Report any adverse reactions promptly.",
    showNextVisitReminder: backendData.show_next_visit_reminder ?? backendData.showNextVisitReminder ?? true,

    showBrandName: backendData.show_brand_name ?? backendData.showBrandName ?? true,
    showBatchNumber: backendData.show_batch_number ?? backendData.showBatchNumber ?? true,
    showGivenBy: backendData.show_given_by ?? backendData.showGivenBy ?? true,
    showSiteAndRoute: backendData.show_site_and_route ?? backendData.showSiteAndRoute ?? true,
    showAdverseReactionNotes: backendData.show_adverse_reaction_notes ?? backendData.showAdverseReactionNotes ?? true,
    showUpcomingAlerts: backendData.show_upcoming_alerts ?? backendData.showUpcomingAlerts ?? true,
    showOptionalVaccines: backendData.show_optional_vaccines ?? backendData.showOptionalVaccines ?? true,
    highlightCurrentAgeGroup: backendData.highlight_current_age_group ?? backendData.highlightCurrentAgeGroup ?? true,
    showCompletedDoseProgress: backendData.show_completed_dose_progress ?? backendData.showCompletedDoseProgress ?? true,
    notifyOverdueDays: Number(backendData.notify_overdue_days ?? backendData.notifyOverdueDays ?? 15),
  };
}

/**
 * Fetch settings from backend API with fallback to local cache
 */
export async function fetchVaccinationChartSettingsApi(doctorId) {
  const cleanId = cleanDoctorId(doctorId);
  const local = loadVaccinationChartSettingsLocally(cleanId);

  if (!cleanId) return local;

  try {
    const res = await axios.get(`${VACCINATION_SETTINGS_BASE_URL}/${cleanId}/`);
    const data = res?.data?.data || res?.data;
    if (data && typeof data === "object") {
      const normalized = normalizeVaccinationSettings(data);
      saveVaccinationChartSettingsLocally(normalized, cleanId);
      return normalized;
    }
  } catch (err) {
    // Graceful fallback when endpoint not yet deployed
    console.info("[VaccinationSettings] API not reachable, using local configuration:", err?.message);
  }
  return local;
}

/**
 * Save settings to backend API and sync with local storage
 */
export async function saveVaccinationChartSettingsApi(settings, doctorId) {
  const cleanId = cleanDoctorId(doctorId);
  // 1. Immediately persist locally
  saveVaccinationChartSettingsLocally(settings, cleanId);

  if (!cleanId) {
    return { success: true, message: "Settings saved locally", data: settings };
  }

  // 2. Prepare FormData for file uploads & JSON compatibility
  const formData = new FormData();
  formData.append("doctor", cleanId);
  formData.append("doctor_id", cleanId);
  formData.append("template", settings.template || "template1");
  formData.append("schedule_standard", settings.scheduleStandard || "iap");
  formData.append("page_size", settings.pageSize || "A4");
  formData.append("orientation", settings.orientation || "landscape");
  formData.append("font_size", Number(settings.fontSize) || 13);
  formData.append("font_family", settings.fontFamily || "Inter, sans-serif");
  formData.append("line_height", Number(settings.lineHeight) || 1.4);
  formData.append("table_density", settings.tableDensity || "normal");
  formData.append("accent_color", settings.accentColor || "#4F46E5");
  formData.append("table_striping", String(settings.tableStriping ?? true));
  formData.append("table_header_style", settings.tableHeaderStyle || "filled");
  formData.append("border_radius", Number(settings.borderRadius) || 8);

  formData.append("top_margin", Number(settings.topMargin) || 0.8);
  formData.append("bottom_margin", Number(settings.bottomMargin) || 0.8);
  formData.append("left_margin", Number(settings.leftMargin) || 1.0);
  formData.append("right_margin", Number(settings.rightMargin) || 1.0);
  formData.append("communication_language", settings.communicationLanguage || "en");

  formData.append("show_header_details", String(settings.showHeaderDetails));
  formData.append("show_footer_details", String(settings.showFooterDetails));
  formData.append("header_height", Number(settings.headerHeight) || 0);
  formData.append("use_header_height", String(settings.useHeaderHeight));
  formData.append("footer_height", Number(settings.footerHeight) || 0);
  formData.append("use_footer_height", String(settings.useFooterHeight));
  formData.append("use_custom_watermark", String(settings.useCustomWatermark));
  formData.append("watermark_intensity", Number(settings.watermarkIntensity) || 25);
  formData.append("watermark_type", settings.watermarkType || "logo");
  formData.append("watermark_text", settings.watermarkText || "WELLDONE CLINIC");
  formData.append("watermark_angle", settings.watermarkAngle || "diagonal");

  formData.append("show_doctor_signature", String(settings.showDoctorSignature));
  formData.append("doctor_designation", settings.doctorDesignation || "Consultant Pediatrician");
  formData.append("show_qr_code", String(settings.showQrCode));
  formData.append("qr_code_label", settings.qrCodeLabel || "Scan to verify digital record");
  formData.append("parent_instructions", settings.parentInstructions || "");
  formData.append("show_next_visit_reminder", String(settings.showNextVisitReminder ?? true));

  formData.append("show_brand_name", String(settings.showBrandName));
  formData.append("show_batch_number", String(settings.showBatchNumber));
  formData.append("show_given_by", String(settings.showGivenBy));
  formData.append("show_site_and_route", String(settings.showSiteAndRoute));
  formData.append("show_adverse_reaction_notes", String(settings.showAdverseReactionNotes));
  formData.append("show_upcoming_alerts", String(settings.showUpcomingAlerts));
  formData.append("show_optional_vaccines", String(settings.showOptionalVaccines));
  formData.append("highlight_current_age_group", String(settings.highlightCurrentAgeGroup));
  formData.append("show_completed_dose_progress", String(settings.showCompletedDoseProgress));
  formData.append("notify_overdue_days", Number(settings.notifyOverdueDays) || 15);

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
    const res = await axios.post(`${VACCINATION_SETTINGS_BASE_URL}/`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return {
      success: true,
      message: "Vaccination chart settings saved successfully",
      data: res?.data?.data || res?.data,
    };
  } catch (postErr) {
    // Try PUT /:doctor_id/
    try {
      const putRes = await axios.put(`${VACCINATION_SETTINGS_BASE_URL}/${cleanId}/`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return {
        success: true,
        message: "Vaccination chart settings updated successfully",
        data: putRes?.data?.data || putRes?.data,
      };
    } catch (putErr) {
      console.info("[VaccinationSettings] Backend endpoint not ready, saved in local storage:", putErr?.message);
      return {
        success: true,
        message: "Settings saved successfully (stored locally)",
        data: settings,
      };
    }
  }
};

const vaccinationChartSettingsStorage = {
  cleanDoctorId,
  initialVaccinationChartSettings,
  loadVaccinationChartSettingsLocally,
  saveVaccinationChartSettingsLocally,
  normalizeVaccinationSettings,
  fetchVaccinationChartSettingsApi,
  saveVaccinationChartSettingsApi,
};

export default vaccinationChartSettingsStorage;
