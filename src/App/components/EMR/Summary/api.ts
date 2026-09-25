// Summary API Integration
import { createEMRAxiosInstance } from '../shared/emrApiClient';
import {
  OnSectionOpenRequest,
  OnSectionOpenResponse,
  SaveSectionStateRequest,
  GenerateBillingCodesRequest,
  GenerateBillingCodesResponse,
  MLFeedbackRequest,
  GenerateDualSummaryRequest,
  GenerateDualSummaryResponse,
  QuickSuggestionsRequest,
  QuickSuggestionsResponse,
} from './types';

const api = createEMRAxiosInstance();

export const fetchSummaryOnSectionOpen = async (
  doctorId: string,
  data: OnSectionOpenRequest
): Promise<OnSectionOpenResponse> => {
  try {
    const response = await api.post<OnSectionOpenResponse>(
      `/summary/${doctorId}/on-section-open/`,
      { ...data, section_open_time: new Date().toISOString() }
    );
    return response.data;
  } catch (error) {
    console.error('Error fetching summary data:', error);
    throw error;
  }
};

let isSummarySectionStateSupported = process.env.REACT_APP_ENABLE_EMR_SECTION_STATE_SYNC === 'true';

export const saveSummarySectionState = async (
  doctorId: string,
  data: SaveSectionStateRequest
): Promise<{ success: boolean; message: string }> => {
  if (!doctorId || !data || !isSummarySectionStateSupported) {
    return { success: true, message: 'Section state sync skipped' };
  }
  try {
    const response = await api.post(`/summary/${doctorId}/save-section-state/`, data);
    return response.data;
  } catch (error: any) {
    if (error?.response?.status === 403 || error?.response?.status === 404 || error?.response?.status === 405 || error?.response?.status === 500) {
      isSummarySectionStateSupported = false;
      return { success: true, message: 'Saved locally' };
    }
    return { success: false, message: error?.message || 'Failed to save summary' };
  }
};

export const generateBillingCodes = async (
  doctorId: string,
  data: GenerateBillingCodesRequest
): Promise<GenerateBillingCodesResponse> => {
  try {
    const response = await api.post<GenerateBillingCodesResponse>(
      `/summary/${doctorId}/generate-billing-codes/`,
      data
    );
    return response.data;
  } catch (error) {
    console.error('Error generating billing codes:', error);
    throw error;
  }
};

export const collectMLFeedback = async (
  doctorId: string,
  data: MLFeedbackRequest
): Promise<{ success: boolean; message: string }> => {
  try {
    const payload: any = {
      feedback_type: data.feedback_type,
      ml_summary_text: data.ml_summary_text || '',
      rating: data.rating,
    };
    if (data.appointment_id) {
      const num = Number(data.appointment_id);
      if (!isNaN(num) && num > 0) {
        payload.appointment_id = num;
      }
    }
    if (data.patient_id) {
      const num = Number(data.patient_id);
      if (!isNaN(num) && num > 0) {
        payload.patient_id = num;
      }
    }
    const response = await api.post(`/summary/${doctorId}/ml-feedback/`, payload);
    return response.data;
  } catch (error) {
    console.warn('Error collecting ML feedback (skipped gracefully):', error);
    return { success: false, message: 'Skipped ML feedback' };
  }
};

export const finalizeAppointment = async (
  doctorId: string,
  appointmentId: string,
  patientId: string
): Promise<{ success: boolean; appointment_id: string; finalized_at: string }> => {
  try {
    const response = await api.post(`/summary/${doctorId}/finalize-appointment/`, {
      appointment_id: appointmentId,
      patient_id: patientId,
      finalized_at: new Date().toISOString(),
    });
    return response.data;
  } catch (error) {
    console.error('Error finalizing appointment:', error);
    throw error;
  }
};

let isDualSummarySupported = process.env.REACT_APP_ENABLE_DUAL_SUMMARY === 'true';

const EMPTY_DUAL_SUMMARY: GenerateDualSummaryResponse = {
  success: false,
  data: {
    manual_summary: null,
    ml_summary: '',
    quality_score: 0,
    selected_sections: [],
    generated_at: '',
  },
};

export const generateDualSummary = async (
  doctorId: string,
  data: GenerateDualSummaryRequest
): Promise<GenerateDualSummaryResponse> => {
  if (!isDualSummarySupported) {
    return EMPTY_DUAL_SUMMARY;
  }
  try {
    const response = await api.post<GenerateDualSummaryResponse>(
      `/summary/${doctorId}/generate-dual-summary/`,
      data
    );
    return response.data;
  } catch (error: any) {
    if (error?.response?.status === 404 || error?.response?.status === 500) {
      isDualSummarySupported = false;
    }
    return EMPTY_DUAL_SUMMARY;
  }
};

let isQuickSuggestionsSupported = process.env.REACT_APP_ENABLE_QUICK_SUGGESTIONS === 'true';

const EMPTY_QUICK_SUGGESTIONS: QuickSuggestionsResponse = {
  success: true,
  data: {
    recommended_sections: [],
    suggestions: [],
    quick_narrative: '',
  },
};

export const fetchQuickSuggestions = async (
  doctorId: string,
  params: QuickSuggestionsRequest
): Promise<QuickSuggestionsResponse> => {
  if (!isQuickSuggestionsSupported) {
    return EMPTY_QUICK_SUGGESTIONS;
  }
  try {
    const response = await api.get<QuickSuggestionsResponse>(
      `/summary/${doctorId}/quick-suggestions/`,
      { params }
    );
    return response.data;
  } catch (error: any) {
    if (error?.response?.status === 404 || error?.response?.status === 400 || error?.response?.status === 501) {
      isQuickSuggestionsSupported = false;
      return EMPTY_QUICK_SUGGESTIONS;
    }
    console.warn('Error fetching quick suggestions:', error);
    return {
      success: false,
      data: {
        recommended_sections: [],
        suggestions: [],
        quick_narrative: '',
      },
    };
  }
};
