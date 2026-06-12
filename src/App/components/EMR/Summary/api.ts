// Summary API Integration
import { createEMRAxiosInstance } from '../shared/emrApiClient';
import {
  OnSectionOpenRequest,
  OnSectionOpenResponse,
  SaveSectionStateRequest,
  GenerateBillingCodesRequest,
  GenerateBillingCodesResponse,
  CollectMLFeedbackRequest,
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
      `/summary/${doctorId}/on-section-open`,
      { ...data, section_open_time: new Date().toISOString() }
    );
    return response.data;
  } catch (error) {
    console.error('Error fetching summary data:', error);
    throw error;
  }
};

export const saveSummarySectionState = async (
  doctorId: string,
  data: SaveSectionStateRequest
): Promise<{ success: boolean; message: string }> => {
  try {
    const response = await api.post(`/summary/${doctorId}/save-section-state`, data);
    return response.data;
  } catch (error) {
    console.error('Error saving summary:', error);
    throw error;
  }
};

export const generateBillingCodes = async (
  doctorId: string,
  data: GenerateBillingCodesRequest
): Promise<GenerateBillingCodesResponse> => {
  try {
    const response = await api.post<GenerateBillingCodesResponse>(
      `/summary/${doctorId}/generate-billing-codes`,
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
  data: CollectMLFeedbackRequest
): Promise<{ success: boolean; message: string }> => {
  try {
    const response = await api.post(`/summary/${doctorId}/collect-ml-feedback`, data);
    return response.data;
  } catch (error) {
    console.error('Error collecting ML feedback:', error);
    throw error;
  }
};

export const finalizeAppointment = async (
  doctorId: string,
  appointmentId: string,
  patientId: string
): Promise<{ success: boolean; appointment_id: string; finalized_at: string }> => {
  try {
    const response = await api.post(`/summary/${doctorId}/finalize-appointment`, {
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

export const generateDualSummary = async (
  doctorId: string,
  data: GenerateDualSummaryRequest
): Promise<GenerateDualSummaryResponse> => {
  try {
    const response = await api.post<GenerateDualSummaryResponse>(
      `/summary/${doctorId}/generate-dual-summary`,
      data
    );
    return response.data;
  } catch (error) {
    console.error('Error generating dual summary:', error);
    throw error;
  }
};

export const fetchQuickSuggestions = async (
  doctorId: string,
  params: QuickSuggestionsRequest
): Promise<QuickSuggestionsResponse> => {
  try {
    const response = await api.get<QuickSuggestionsResponse>(
      `/summary/${doctorId}/quick-suggestions`,
      { params }
    );
    return response.data;
  } catch (error) {
    console.error('Error fetching quick suggestions:', error);
    throw error;
  }
};
