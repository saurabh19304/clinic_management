// Medical History API Integration
import axios from 'axios';
import {
  OnSectionOpenRequest,
  OnSectionOpenResponse,
  SaveSectionStateRequest,
  IntelligentSearchRequest,
  IntelligentSearchResponse,
  MedicalHistoryConfig,
} from './types';

const API_BASE_URL = '/apiV1';

// Create axios instance with auth header
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add JWT token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('jwt_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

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

/**
 * Intelligent Search API - Search medical history items with ML ranking
 * Considers patient context (age, gender, complaints) for better results
 */
export const searchMedicalHistory = async (
  doctorId: string,
  params: IntelligentSearchRequest
): Promise<IntelligentSearchResponse> => {
  try {
    const response = await api.post<IntelligentSearchResponse>(
      `/medical-history/${doctorId}/intelligent-search`,
      params
    );
    return response.data;
  } catch (error) {
    console.error('Error searching medical history:', error);
    throw error;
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
