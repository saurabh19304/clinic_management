// Vital Signs API Integration
import axios from 'axios';
import {
  OnSectionOpenRequest,
  OnSectionOpenResponse,
  SaveSectionStateRequest,
  CheckAbnormalityRequest,
  CheckAbnormalityResponse,
  VitalSignsConfig,
} from './types';

const API_BASE_URL = '/apiV1';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('jwt_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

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
): Promise<any[]> => {
  try {
    const response = await api.get(`/vital-signs/${doctorId}/catalog`);
    return response.data.data.vital_signs;
  } catch (error) {
    console.error('Error fetching vital signs catalog:', error);
    throw error;
  }
};

export const saveVitalSignsConfig = async (
  doctorId: string,
  config: Partial<VitalSignsConfig>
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
