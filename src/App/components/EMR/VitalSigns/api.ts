// Vital Signs API Integration
import { createEMRAxiosInstance } from '../shared/emrApiClient';
import {
  OnSectionOpenRequest,
  OnSectionOpenResponse,
  SaveSectionStateRequest,
  CheckAbnormalityRequest,
  CheckAbnormalityResponse,
  ContextualSuggestionsRequest,
  ContextualSuggestionsResponse,
  ValidateVitalSignsRequest,
  ValidateVitalSignsResponse,
  VitalSignsHistoryResponse,
  VitalSignsCatalogResponse,
  VitalSignsConfig,
  VitalSignsSettingsConfig,
} from './types';

const api = createEMRAxiosInstance();

export const fetchVitalSignsOnSectionOpen = async (
  doctorId: string,
  data: OnSectionOpenRequest
): Promise<OnSectionOpenResponse> => {
  try {
    const response = await api.post<OnSectionOpenResponse>(
      `/vital-signs/${doctorId}/on-section-open`,
      {
        ...data,
        section_open_time: new Date().toISOString(),
      }
    );
    return response.data;
  } catch (error) {
    console.error('Error fetching vital signs data:', error);
    throw error;
  }
};

export const saveVitalSignsSectionState = async (
  doctorId: string,
  data: SaveSectionStateRequest
): Promise<{ success: boolean; message: string }> => {
  try {
    const response = await api.post(
      `/vital-signs/${doctorId}/save-section-state`,
      data
    );
    return response.data;
  } catch (error) {
    console.error('Error saving vital signs:', error);
    throw error;
  }
};

export const checkAbnormalities = async (
  doctorId: string,
  data: CheckAbnormalityRequest
): Promise<CheckAbnormalityResponse> => {
  try {
    const response = await api.post<CheckAbnormalityResponse>(
      `/vital-signs/${doctorId}/abnormality-check`,
      data
    );
    return response.data;
  } catch (error) {
    console.error('Error checking abnormalities:', error);
    throw error;
  }
};

export const fetchVitalSignsContextualSuggestions = async (
  doctorId: string,
  data: ContextualSuggestionsRequest
): Promise<ContextualSuggestionsResponse> => {
  try {
    const response = await api.post<ContextualSuggestionsResponse>(
      `/vital-signs/${doctorId}/contextual-suggestions`,
      data
    );
    return response.data;
  } catch (error) {
    console.error('Error fetching vital signs contextual suggestions:', error);
    throw error;
  }
};

export const validateVitalSigns = async (
  doctorId: string,
  data: ValidateVitalSignsRequest
): Promise<ValidateVitalSignsResponse> => {
  try {
    const response = await api.post<ValidateVitalSignsResponse>(
      `/vital-signs/${doctorId}/validate`,
      data
    );
    return response.data;
  } catch (error) {
    console.error('Error validating vital signs:', error);
    throw error;
  }
};

export const fetchVitalSignsHistory = async (
  doctorId: string,
  patientId: string | number
): Promise<VitalSignsHistoryResponse> => {
  try {
    const response = await api.get<VitalSignsHistoryResponse>(
      `/vital-signs/${doctorId}/history/${patientId}`
    );
    return response.data;
  } catch (error) {
    console.error('Error fetching vital signs history:', error);
    throw error;
  }
};

export const fetchVitalSignsConfig = async (
  doctorId: string
): Promise<VitalSignsConfig> => {
  try {
    const response = await api.get(`/vitals-config/${doctorId}/`);
    return response.data.data.config;
  } catch (error) {
    console.error('Error fetching vital signs config:', error);
    throw error;
  }
};

export const fetchVitalSignsCatalog = async (
  doctorId: string
): Promise<VitalSignsCatalogResponse> => {
  try {
    const response = await api.get<VitalSignsCatalogResponse>(`/vital-signs/${doctorId}/catalog`);
    return response.data;
  } catch (error) {
    console.error('Error fetching vital signs catalog:', error);
    throw error;
  }
};

export const saveVitalSignsConfig = async (
  doctorId: string,
  config: Partial<VitalSignsConfig> | VitalSignsSettingsConfig
): Promise<VitalSignsConfig> => {
  try {
    const response = await api.post(
      `/vital-settings-config/${doctorId}/`,
      config
    );
    return response.data;
  } catch (error) {
    console.error('Error saving vital signs config:', error);
    throw error;
  }
};
