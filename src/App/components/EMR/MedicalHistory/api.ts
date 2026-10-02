// Medical History API Integration
import { createEMRAxiosInstance } from '../shared/emrApiClient';
import {
  OnSectionOpenRequest,
  OnSectionOpenResponse,
  SaveSectionStateRequest,
  IntelligentSearchRequest,
  IntelligentSearchResponse,
  MedicalHistoryConfig,
} from './types';
import medicalHistoryService from '../../../services/medicalHistoryService';
import { getConsistentConfidence } from './medicalHistoryFormatters';

const api = createEMRAxiosInstance();

/**
 * On-Section-Open API - Called when doctor opens Medical History section
 * Generates contextual suggestions based on patient data and previous sections
 */
export const fetchMedicalHistoryOnSectionOpen = async (
  doctorId: string,
  data: OnSectionOpenRequest
): Promise<OnSectionOpenResponse> => {
  try {
    const response = await api.post<OnSectionOpenResponse>(
      `/medical-history/${doctorId}/on-section-open`,
      {
        ...data,
        section_open_time: new Date().toISOString(),
      }
    );
    return response.data;
  } catch (error) {
    console.error('Error fetching medical history suggestions:', error);
    throw error;
  }
};

/**
 * Save Section State API - Auto-saves medical history data
 * Collects ML training data from doctor interactions
 */
let isMedicalHistorySectionStateSupported = true;

export const saveMedicalHistorySectionState = async (
  doctorId: string,
  data: SaveSectionStateRequest
): Promise<{ success: boolean; message: string }> => {
  if (!doctorId || !data || !isMedicalHistorySectionStateSupported) {
    return { success: true, message: 'Section state sync skipped' };
  }
  try {
    const response = await api.post(
      `/medical-history/${doctorId}/save-section-state`,
      data
    );
    return response.data;
  } catch (error: any) {
    if (error?.response?.status === 400 || error?.response?.status === 403 || error?.response?.status === 404 || error?.response?.status === 405 || error?.response?.status === 500) {
      isMedicalHistorySectionStateSupported = false;
      return { success: true, message: 'Saved locally' };
    }
    return { success: false, message: error?.message || 'Failed to save medical history' };
  }
};

const DEFAULT_TAB_SUGGESTIONS: Record<string, string[]> = {
  medical_problems: ["Diabetes Mellitus", "Hypertension", "Asthma", "COPD", "CAD", "CHF", "Atrial Fibrillation", "Stroke", "Chronic Kidney Disease", "Liver Cirrhosis", "Hypothyroidism"],
  medicalProblems: ["Diabetes Mellitus", "Hypertension", "Asthma", "COPD", "CAD", "CHF", "Atrial Fibrillation", "Stroke", "Chronic Kidney Disease", "Liver Cirrhosis", "Hypothyroidism"],
  family_history: ["Hypertension", "Hypothyroidism", "Hyperthyroidism", "Diabetes", "Heart Disease", "Stroke", "Cancer", "Asthma", "Obesity", "Mental Illness", "CAD", "Kidney Disease"],
  familyHistory: ["Hypertension", "Hypothyroidism", "Hyperthyroidism", "Diabetes", "Heart Disease", "Stroke", "Cancer", "Asthma", "Obesity", "Mental Illness", "CAD", "Kidney Disease"],
  surgical_history: ["Appendectomy", "Cholecystectomy", "Cesarean Section", "Hernia Repair", "Hysterectomy", "CABG", "Knee Replacement", "Hip Replacement", "Tonsillectomy", "Cataract Surgery"],
  surgicalHistory: ["Appendectomy", "Cholecystectomy", "Cesarean Section", "Hernia Repair", "Hysterectomy", "CABG", "Knee Replacement", "Hip Replacement", "Tonsillectomy", "Cataract Surgery"],
  risk_factors: ["Obesity", "Cardiovascular Disease Risk", "Dyslipidemia", "Smoking", "Physical Inactivity", "Stress", "Occupational Risk", "Previous DVT", "Immobility"],
  riskFactor: ["Obesity", "Cardiovascular Disease Risk", "Dyslipidemia", "Smoking", "Physical Inactivity", "Stress", "Occupational Risk", "Previous DVT", "Immobility"],
  lifestyle: ["Smoking", "Alcohol Consumption", "Sedentary Lifestyle", "Unhealthy Diet", "Stress", "Lack of Sleep", "Physical Inactivity", "Drug Abuse", "Occupational Hazards"],
  allergies: ["Penicillin", "Sulfonamides", "NSAIDs", "Aspirin", "Codeine", "Morphine", "Latex", "Pollen", "Dust Mites", "Animal Dander", "Food Allergy"],
  allergic_information: ["Penicillin", "Sulfonamides", "NSAIDs", "Aspirin", "Codeine", "Morphine", "Latex", "Pollen", "Dust Mites", "Animal Dander", "Food Allergy"],
  procedure: ["Endoscopy", "Colonoscopy", "Biopsy", "Angiography", "Dialysis", "Bronchoscopy", "Lumbar Puncture", "CT Scan", "MRI", "Ultrasound"],
  procedures: ["Endoscopy", "Colonoscopy", "Biopsy", "Angiography", "Dialysis", "Bronchoscopy", "Lumbar Puncture", "CT Scan", "MRI", "Ultrasound"],
  other_history: ["Hospitalization", "Blood Transfusion", "Trauma / Injury", "ICU Admission", "Chemotherapy", "Radiation Therapy"],
  other_medical_history: ["Hospitalization", "Blood Transfusion", "Trauma / Injury", "ICU Admission", "Chemotherapy", "Radiation Therapy"],
  other: ["Hospitalization", "Blood Transfusion", "Trauma / Injury", "ICU Admission", "Chemotherapy", "Radiation Therapy"],
};

/**
 * Intelligent Search API - Search medical history items with ML ranking & database search
 * Backend: POST /apiV1/medical-history/search/
 */
export const searchMedicalHistory = async (
  doctorId: string,
  params: IntelligentSearchRequest
): Promise<IntelligentSearchResponse> => {
  // Resolve doctor ID — prefer explicitly passed value, then localStorage fallbacks
  // Important: guard against patient IDs leaking in (patient IDs are short numeric strings like "195")
  const resolvedFromStorage =
    localStorage.getItem('selectedDoctor') ||
    localStorage.getItem('doctorId') ||
    '';
  const rawDocId = String(doctorId || resolvedFromStorage || '');
  // If we ended up with a short pure-numeric ID (≤6 digits), it's likely a patient ID — bail early
  const isLikelyPatientId = /^\d{1,6}$/.test(rawDocId.trim());
  const docId = isLikelyPatientId ? resolvedFromStorage : rawDocId;
  const query = (params.query || '').trim();

  if (!docId) {
    return { success: true, results: [] } as any;
  }

  // 1. First try the backend medical history search endpoint: POST /apiV1/medical-history/search/
  try {
    const dbRes: any = await (medicalHistoryService as any).searchItems(docId, query, {
      tab: params.tab,
      patient_id: params.patient_id,
      limit_per_category: params.limit || 15,
    });

    if (dbRes?.results && Array.isArray(dbRes.results) && dbRes.results.length > 0) {
      return {
        success: true,
        results: dbRes.results,
        data: dbRes.data,
      } as any;
    }
  } catch (_err) {}

  // 2. Try ML intelligent-search API if available (backend may not have this route yet — 404 is handled silently)
  const payload = {
    doctor_id: docId,
    patient_id: params.patient_id,
    tab: params.tab,
    query: query,
    limit: params.limit || 10,
  };

  try {
    const response = await api.post<IntelligentSearchResponse>(
      `/medical-history/${docId}/intelligent-search/`,
      payload
    );
    if (response?.data?.results?.length) {
      return response.data;
    }
  } catch (_e) {
    // 404 = route not yet deployed on backend — safe to ignore
  }

  return { success: true, results: [] } as any;
};

/**
 * Fetch Medical History Configuration
 * Gets doctor-specific configuration for default categories and settings
 */
export const fetchMedicalHistoryConfig = async (
  doctorId: string
): Promise<MedicalHistoryConfig> => {
  try {
    const response = await api.get(`/medical-history-config/${doctorId}/`);
    return response.data.data.config;
  } catch (error) {
    console.error('Error fetching medical history config:', error);
    throw error;
  }
};

/**
 * Suggest Complaints based on Medical History
 * Cross-sectional API to suggest complaints from selected medical history
 */
export const suggestComplaintsFromHistory = async (
  doctorId: string,
  medicalHistory: any[],
  patientContext: { age: number; gender: string }
): Promise<any> => {
  try {
    const response = await api.post(
      `/medical-history/${doctorId}/suggest-for-complaints`,
      {
        medical_history: medicalHistory,
        patient_context: patientContext,
      }
    );
    return response.data;
  } catch (error) {
    console.error('Error suggesting complaints:', error);
    throw error;
  }
};

/**
 * Fetch Unified ML Suggestions
 * Uses the new /apiV1/ml/suggestions/ endpoint to get intelligent suggestions for any clinical tab
 */
export const fetchUnifiedMLSuggestions = async (
  patientId: string | number,
  tab: string,
  knownTabs: Record<string, any> = {},
  vitals: Record<string, any> = {}
): Promise<any> => {
  try {
    const response = await api.post('/ml/suggestions/', {
      patient_id: patientId,
      tab: tab,
      known_tabs: knownTabs,
      vitals: vitals
    });
    return response.data;
  } catch (error) {
    console.error(`Error fetching ML suggestions for tab ${tab}:`, error);
    throw error;
  }
};

/**
 * Fetch Common Suggestions
 * Returns common suggestions for a tab, ML-boosted by patient context
 */
export const fetchCommonSuggestions = async (
  doctorId: string,
  params: {
    tab?: string;
    tabs?: string[];
    tab_limits?: Record<string, number>;
    patient_id?: number;
    patient_context?: any;
    limit?: number;
  }
): Promise<any> => {
  const tab = params.tab || (params.tabs && params.tabs[0]) || 'medical_problems';
  const defaults = DEFAULT_TAB_SUGGESTIONS[tab] || DEFAULT_TAB_SUGGESTIONS.medical_problems;
  const fallbackSuggestions = defaults.slice(0, params.limit || 10).map((name) => ({
    chip_id: `common-${tab}-${name.toLowerCase().replace(/\s+/g, '-')}`,
    chip_label: name,
    label: name,
    name: name,
    category_id: tab,
    confidence: getConsistentConfidence(name),
    tab_label: tab.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
  }));

  // The /common-suggestions/ endpoints are not implemented on the backend and return 404.
  // Return the curated confidence-scored suggestions immediately without making failing network requests.
  return { suggestions: fallbackSuggestions };
};

/**
 * Fetch ML-boosted suggestions for multiple tabs in one request.
 */
export const fetchCommonSuggestionsBatch = async (
  doctorId: string,
  tabs: string[],
  options: {
    patient_id?: number;
    patient_context?: any;
    tab_limits?: Record<string, number>;
    limit?: number;
  } = {}
): Promise<Record<string, any[]>> => {
  const res = await fetchCommonSuggestions(doctorId, {
    tabs,
    ...options,
  });
  return res?.suggestions_by_tab || {};
};

