// Diagnosis API Integration
import axios from 'axios';
import {
  DiagnosisContextualSuggestionsRequest,
  DiagnosisContextualSuggestionsResponse,
  DiagnosisDifferentialGeneratorRequest,
  DiagnosisDifferentialGeneratorResponse,
  DiagnosisIntelligentSearchRequest,
  DiagnosisIntelligentSearchResponse,
  OnSectionOpenRequest,
  OnSectionOpenResponse,
  SaveSectionStateRequest,
} from './types';

const API_BASE_URL = '/apiV1';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('jwt_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const fetchDiagnosisOnSectionOpen = async (
  doctorId: string,
  data: OnSectionOpenRequest
): Promise<OnSectionOpenResponse> => {
  try {
    const response = await api.post<OnSectionOpenResponse>(
      `/diagnosis/${doctorId}/on-section-open`,
      { ...data, section_open_time: new Date().toISOString() }
    );
    return response.data;
  } catch (error) {
    console.error('Error fetching diagnosis data:', error);
    throw error;
  }
};

export const saveDiagnosisSectionState = async (
  doctorId: string,
  data: SaveSectionStateRequest
): Promise<{ success: boolean; message: string }> => {
  try {
    const response = await api.post(`/diagnosis/${doctorId}/save-section-state`, data);
    return response.data;
  } catch (error) {
    console.error('Error saving diagnosis:', error);
    throw error;
  }
};

export const fetchDiagnosisContextualSuggestions = async (
  doctorId: string,
  data: DiagnosisContextualSuggestionsRequest
): Promise<DiagnosisContextualSuggestionsResponse> => {
  try {
    const response = await api.post<DiagnosisContextualSuggestionsResponse>(
      `/diagnosis/${doctorId}/contextual-suggestions`,
      data
    );
    return response.data;
  } catch (error) {
    console.error('Error fetching diagnosis contextual suggestions:', error);
    throw error;
  }
};

export const fetchDiagnosisIntelligentSearch = async (
  doctorId: string,
  data: DiagnosisIntelligentSearchRequest
): Promise<DiagnosisIntelligentSearchResponse> => {
  try {
    const response = await api.post<DiagnosisIntelligentSearchResponse>(
      `/diagnosis/${doctorId}/intelligent-search`,
      data
    );
    return response.data;
  } catch (error) {
    console.error('Error fetching diagnosis intelligent search:', error);
    throw error;
  }
};

export const fetchDiagnosisDifferentialGenerator = async (
  doctorId: string,
  data: DiagnosisDifferentialGeneratorRequest
): Promise<DiagnosisDifferentialGeneratorResponse> => {
  try {
    const response = await api.post<DiagnosisDifferentialGeneratorResponse>(
      `/diagnosis/${doctorId}/differential-generator`,
      data
    );
    return response.data;
  } catch (error) {
    console.error('Error fetching diagnosis differential generator:', error);
    throw error;
  }
};

export const fetchICD10Codes = async (query: string): Promise<any[]> => {
  try {
    const response = await api.get(`/diagnosis/icd10/search?q=${encodeURIComponent(query)}`);
    return response.data.data || [];
  } catch (error) {
    console.error('Error fetching ICD10 codes:', error);
    throw error;
  }
};

export const fetchDiagnosisGroups = async (doctorId: string): Promise<any[]> => {
  try {
    const response = await api.get(`/diagnosis-groups/${doctorId}/`);
    return response.data.data || [];
  } catch (error) {
    console.error('Error fetching diagnosis groups:', error);
    throw error;
  }
};
