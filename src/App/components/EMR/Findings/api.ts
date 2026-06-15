// Findings API Integration
import { createEMRAxiosInstance } from '../shared/emrApiClient';
import {
  FindingsContextualSuggestionsRequest,
  FindingsContextualSuggestionsResponse,
  FindingsExaminationGuidanceRequest,
  FindingsExaminationGuidanceResponse,
  FindingsIntelligentSearchRequest,
  FindingsIntelligentSearchResponse,
  OnSectionOpenRequest,
  OnSectionOpenResponse,
  SaveSectionStateRequest,
} from './types';
import complaintsService from '../../../services/complaints';

const api = createEMRAxiosInstance();

export const fetchFindingsOnSectionOpen = async (
  doctorId: string,
  data: OnSectionOpenRequest
): Promise<OnSectionOpenResponse> => {
  try {
    const response = await api.post<OnSectionOpenResponse>(
      `/findings/${doctorId}/on-section-open/`,
      { ...data, section_open_time: new Date().toISOString() }
    );
    return response.data;
  } catch (error) {
    console.error('Error fetching findings data:', error);
    throw error;
  }
};

export const saveFindingsSectionState = async (
  doctorId: string,
  data: SaveSectionStateRequest
): Promise<{ success: boolean; message: string }> => {
  try {
    const response = await api.post(`/findings/${doctorId}/save-section-state/`, data);
    return response.data;
  } catch (error) {
    console.error('Error saving findings:', error);
    throw error;
  }
};

export const fetchFindingsContextualSuggestions = async (
  doctorId: string,
  data: FindingsContextualSuggestionsRequest
): Promise<FindingsContextualSuggestionsResponse> => {
  try {
    const response = await api.post<FindingsContextualSuggestionsResponse>(
      `/findings/${doctorId}/contextual-suggestions/`,
      data
    );
    return response.data;
  } catch (error: any) {
    if (error?.response?.status !== 403 && error?.response?.status !== 404 && error?.response?.status !== 500) {
      console.error('Error fetching findings contextual suggestions:', error);
    }
    throw error;
  }
};

export const fetchFindingsIntelligentSearch = async (
  doctorId: string,
  data: FindingsIntelligentSearchRequest
): Promise<FindingsIntelligentSearchResponse> => {
  try {
    const response = await api.post<FindingsIntelligentSearchResponse>(
      `/findings/${doctorId}/intelligent-search/`,
      data
    );
    return response.data;
  } catch (error) {
    console.error('Error fetching findings intelligent search:', error);
    throw error;
  }
};

export const fetchFindingsExaminationGuidance = async (
  doctorId: string,
  data: FindingsExaminationGuidanceRequest
): Promise<FindingsExaminationGuidanceResponse> => {
  try {
    const response = await api.post<FindingsExaminationGuidanceResponse>(
      `/findings/${doctorId}/examination-guidance/`,
      data
    );
    return response.data;
  } catch (error: any) {
    if (error?.response?.status !== 403 && error?.response?.status !== 404 && error?.response?.status !== 500) {
      console.error('Error fetching findings examination guidance:', error);
    }
    throw error;
  }
};

export const fetchFindingGroups = async (doctorId: string): Promise<any[]> => {
  try {
    const response = await api.get(`/finding-groups/`, { params: { doctor: doctorId } });
    return response.data.data || [];
  } catch (error: any) {
    if (error?.response?.status !== 403 && error?.response?.status !== 404 && error?.response?.status !== 500) {
      console.error('Error fetching finding groups:', error);
    }
    throw error;
  }
};

export const getMostUsedFindings = async (doctorId: string): Promise<any> => {
  try {
    return await complaintsService.getMostUsedFindings(doctorId);
  } catch (error) {
    console.error('Error fetching most used findings:', error);
    return [];
  }
};

export const getFindingDefaults = async (doctorId: string): Promise<any> => {
  try {
    return await complaintsService.getFindingDefaults(doctorId);
  } catch (error) {
    console.error('Error fetching finding defaults:', error);
    return [];
  }
};

export const getFindingCategories = async (doctorId: string): Promise<any> => {
  try {
    return await complaintsService.getFindingCategories(doctorId);
  } catch (error) {
    console.error('Error fetching finding categories:', error);
    return [];
  }
};

export const getFindingsByCategory = async (
  doctorId: string,
  categoryId: string,
  options: Record<string, unknown> = {}
): Promise<any> => {
  try {
    return await complaintsService.getFindingsByCategory(doctorId, categoryId, options);
  } catch (error) {
    console.error('Error fetching findings by category:', error);
    return [];
  }
};

export const searchFindings = async (doctorId: string, query: string): Promise<any> => {
  try {
    return await complaintsService.searchFindings(doctorId, query);
  } catch (error) {
    console.error('Error searching findings:', error);
    return [];
  }
};

export const logFindingUsage = async (
  doctorId: string,
  patientId: string,
  findingId: string,
  findingLabel: string,
  severity: string | null = null
): Promise<any> => {
  try {
    return await complaintsService.logFindingUsage(
      doctorId,
      patientId,
      findingId,
      findingLabel,
      severity
    );
  } catch (error) {
    console.error('Error logging finding usage:', error);
    return { success: false };
  }
};
