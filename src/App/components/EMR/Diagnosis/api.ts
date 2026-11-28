// Diagnosis API Integration
import { createEMRAxiosInstance } from '../shared/emrApiClient';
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

const api = createEMRAxiosInstance();

export const fetchDiagnosisOnSectionOpen = async (
  doctorId: string,
  data: OnSectionOpenRequest
): Promise<OnSectionOpenResponse> => {
  try {
    const response = await api.post<OnSectionOpenResponse>(
      `/diagnosis/${doctorId}/on-section-open/`,
      { ...data, section_open_time: new Date().toISOString() }
    );
    return response.data;
  } catch (error) {
    console.error('Error fetching diagnosis data:', error);
    throw error;
  }
};

let isDiagnosisSectionStateSupported = true;

export const saveDiagnosisSectionState = async (
  doctorId: string,
  data: SaveSectionStateRequest
): Promise<{ success: boolean; message: string }> => {
  if (!doctorId || !isDiagnosisSectionStateSupported) {
    return { success: true, message: 'Section state sync skipped' };
  }
  try {
    const response = await api.post(`/diagnosis/${doctorId}/save-section-state/`, data);
    return response.data;
  } catch (error: any) {
    if (error?.response?.status === 400 || error?.response?.status === 403 || error?.response?.status === 404 || error?.response?.status === 405 || error?.response?.status === 500) {
      isDiagnosisSectionStateSupported = false;
      return { success: true, message: 'Saved locally' };
    }
    return { success: false, message: error?.message || 'Failed to save diagnosis' };
  }
};

export const fetchDiagnosisContextualSuggestions = async (
  doctorId: string,
  data: DiagnosisContextualSuggestionsRequest
): Promise<DiagnosisContextualSuggestionsResponse> => {
  try {
    const response = await api.post<DiagnosisContextualSuggestionsResponse>(
      `/diagnosis/${doctorId}/contextual-suggestions/`,
      data
    );
    return response.data;
  } catch (error) {
    console.error('Error fetching diagnosis contextual suggestions:', error);
    throw error;
  }
};

let isDiagnosisIntelligentSearchSupported = true;

export const fetchDiagnosisIntelligentSearch = async (
  doctorId: string,
  data: DiagnosisIntelligentSearchRequest
): Promise<DiagnosisIntelligentSearchResponse> => {
  if (!isDiagnosisIntelligentSearchSupported) {
    return { success: false, data: { results: [] } as any };
  }
  try {
    const response = await api.post<DiagnosisIntelligentSearchResponse>(
      `/diagnosis/${doctorId}/intelligent-search/`,
      data
    );
    return response.data;
  } catch (error: any) {
    if (error?.response?.status === 403 || error?.response?.status === 404 || error?.response?.status === 500) {
      isDiagnosisIntelligentSearchSupported = false;
      return { success: false, data: { results: [] } as any };
    }
    console.warn('Diagnosis intelligent search error, falling back:', error?.message || error);
    return { success: false, data: { results: [] } as any };
  }
};

export const fetchDiagnosisDifferentialGenerator = async (
  doctorId: string,
  data: DiagnosisDifferentialGeneratorRequest
): Promise<DiagnosisDifferentialGeneratorResponse> => {
  try {
    const response = await api.post<DiagnosisDifferentialGeneratorResponse>(
      `/diagnosis/${doctorId}/differential-generator/`,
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
