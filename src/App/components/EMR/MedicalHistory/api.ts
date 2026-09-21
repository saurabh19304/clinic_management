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
export const saveMedicalHistorySectionState = async (
  doctorId: string,
  data: SaveSectionStateRequest
): Promise<{ success: boolean; message: string }> => {
  try {
    const response = await api.post(
      `/medical-history/${doctorId}/save-section-state`,
      data
    );
    return response.data;
  } catch (error) {
    console.error('Error saving medical history:', error);
    throw error;
  }
};

let isMedicalHistoryIntelligentSearchSupported =
  process.env.REACT_APP_ENABLE_AI_FEATURES === 'true';

/**
 * Intelligent Search API - Search medical history items with ML ranking
 */
export const searchMedicalHistory = async (
  doctorId: string,
  params: IntelligentSearchRequest
): Promise<IntelligentSearchResponse> => {
  if (!isMedicalHistoryIntelligentSearchSupported) {
    return { success: false, results: [] } as any;
  }

  const docId = String(doctorId || localStorage.getItem('selectedDoctor') || localStorage.getItem('doctorId') || '1');
  const payload = {
    doctor_id: docId,
    patient_id: params.patient_id,
    tab: params.tab,
    query: params.query,
    limit: params.limit || 10,
  };

  try {
    const response = await api.post<IntelligentSearchResponse>(
      `/medical-history/${docId}/intelligent-search`,
      payload
    );
    return response.data;
  } catch (error: any) {
    if (error?.response?.status === 404 || error?.response?.status === 400 || error?.response?.status === 501) {
      isMedicalHistoryIntelligentSearchSupported = false;
      return { success: false, results: [] } as any;
    }
    try {
      const fallbackResponse = await api.post<IntelligentSearchResponse>(
        `/emr-training-data/intelligent-search/`,
        payload
      );
      return fallbackResponse.data;
    } catch (e: any) {
      if (e?.response?.status === 404 || e?.response?.status === 400 || e?.response?.status === 501) {
        isMedicalHistoryIntelligentSearchSupported = false;
      }
      return { success: false, results: [] } as any;
    }
  }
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
let isCommonSuggestionsSupported = process.env.REACT_APP_ENABLE_AI_FEATURES === 'true';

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
  if (!isCommonSuggestionsSupported) {
    return { suggestions: [] };
  }

  const docId = String(doctorId || localStorage.getItem('selectedDoctor') || localStorage.getItem('doctorId') || '1');
  const payload = {
    doctor_id: docId,
    tab: params.tab,
    tabs: params.tabs,
    patient_id: params.patient_id,
    patient_context: params.patient_context || {},
    limit: params.limit || 10,
  };

  try {
    const response = await api.post(`/medical-history/${docId}/common-suggestions/`, payload);
    return response.data;
  } catch (error: any) {
    if (error?.response?.status === 404 || error?.response?.status === 400 || error?.response?.status === 501) {
      isCommonSuggestionsSupported = false;
      return { suggestions: [] };
    }
    try {
      const fallbackResponse = await api.post(`/emr-training-data/common-suggestions/`, payload);
      return fallbackResponse.data;
    } catch (e: any) {
      if (e?.response?.status === 404 || e?.response?.status === 400 || e?.response?.status === 501) {
        isCommonSuggestionsSupported = false;
      }
      return { suggestions: [] };
    }
  }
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

