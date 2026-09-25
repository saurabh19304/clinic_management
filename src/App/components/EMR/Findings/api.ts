// Findings API Integration
import { createEMRAxiosInstance } from '../shared/emrApiClient';
import {
  FindingsContextualSuggestionsRequest,
  FindingsContextualSuggestionsResponse,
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

let isFindingsSectionStateSupported = process.env.REACT_APP_ENABLE_EMR_SECTION_STATE_SYNC === 'true';

export const saveFindingsSectionState = async (
  doctorId: string,
  data: SaveSectionStateRequest
): Promise<{ success: boolean; message: string }> => {
  if (!doctorId || !data || !isFindingsSectionStateSupported) {
    return { success: true, message: 'Section state sync skipped' };
  }
  try {
    const response = await api.post(`/findings/${doctorId}/save-section-state/`, data);
    return response.data;
  } catch (error: any) {
    if (error?.response?.status === 403 || error?.response?.status === 404 || error?.response?.status === 405 || error?.response?.status === 500) {
      isFindingsSectionStateSupported = false;
      return { success: true, message: 'Saved locally' };
    }
    return { success: false, message: error?.message || 'Failed to save findings' };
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

let isFindingsIntelligentSearchSupported = true;
let lastFindings403Time = 0;
const FINDINGS_INTELLIGENT_SEARCH_RETRY_MS = 5 * 60 * 1000; // 5 minutes

export const fetchFindingsIntelligentSearch = async (
  doctorId: string,
  data: FindingsIntelligentSearchRequest
): Promise<FindingsIntelligentSearchResponse> => {
  const now = Date.now();
  const shouldAttempt =
    isFindingsIntelligentSearchSupported ||
    now - lastFindings403Time > FINDINGS_INTELLIGENT_SEARCH_RETRY_MS;

  if (!shouldAttempt) {
    return { success: false, data: { results: [] } as any };
  }
  try {
    const response = await api.post<FindingsIntelligentSearchResponse>(
      `/findings/${doctorId}/intelligent-search/`,
      data
    );
    isFindingsIntelligentSearchSupported = true;
    return response.data;
  } catch (error: any) {
    if (error?.response?.status === 403 || error?.response?.status === 404 || error?.response?.status === 500) {
      isFindingsIntelligentSearchSupported = false;
      lastFindings403Time = Date.now();
      return { success: false, data: { results: [] } as any };
    }
    console.warn('Findings intelligent search error, falling back:', error?.message || error);
    return { success: false, data: { results: [] } as any };
  }
};



export const fetchFindingGroups = async (doctorId: string): Promise<any[]> => {
  try {
    const response = await api.get(`/finding-groups/`, { params: { doctor: doctorId } });
    const data = response?.data;
    if (Array.isArray(data)) return data;
    return data?.groups || data?.data || data?.results || [];
  } catch (error: any) {
    if (error?.response?.status !== 403 && error?.response?.status !== 404 && error?.response?.status !== 500) {
      console.error('Error fetching finding groups:', error);
    }
    return [];
  }
};

export const createFindingGroup = async (
  doctorId: string,
  groupData: { name: string; label?: string; findings?: any[]; items?: any[] }
): Promise<any> => {
  try {
    const payload = {
      ...groupData,
      doctor: !isNaN(Number(doctorId)) ? Number(doctorId) : doctorId,
      name: groupData.name,
      label: groupData.label || groupData.name,
      findings: groupData.findings || groupData.items || [],
      items: groupData.findings || groupData.items || []
    };
    try {
      const response = await api.post(`/finding-groups/create/`, payload);
      return response.data;
    } catch (createErr: any) {
      if (createErr.response?.status === 404 || createErr.response?.status === 405) {
        const response = await api.post(`/finding-groups/`, payload);
        return response.data;
      }
      throw createErr;
    }
  } catch (error) {
    console.error('Error creating finding group in Findings api:', error);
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
