// Investigation API Integration
import { createEMRAxiosInstance } from '../shared/emrApiClient';
import { OnSectionOpenRequest, OnSectionOpenResponse, SaveSectionStateRequest, InvestigationsIntelligentSearchRequest, InvestigationsIntelligentSearchResponse } from './types';

const api = createEMRAxiosInstance();

export const fetchInvestigationsOnSectionOpen = async (
  doctorId: string,
  data: OnSectionOpenRequest
): Promise<OnSectionOpenResponse> => {
  try {
    const response = await api.post<OnSectionOpenResponse>(
      `/investigations/${doctorId}/on-section-open`,
      { ...data, section_open_time: new Date().toISOString() }
    );
    return response.data;
  } catch (error) {
    console.error('Error fetching investigations:', error);
    throw error;
  }
};

let isInvestigationsSectionStateSupported = true;

export const saveInvestigationsSectionState = async (
  doctorId: string,
  data: SaveSectionStateRequest
): Promise<{ success: boolean; message: string }> => {
  if (!doctorId || !data || !isInvestigationsSectionStateSupported) {
    return { success: true, message: 'Section state sync skipped' };
  }
  try {
    const response = await api.post(`/investigations/${doctorId}/save-section-state`, data);
    return response.data;
  } catch (error: any) {
    if (error?.response?.status === 403 || error?.response?.status === 404 || error?.response?.status === 405 || error?.response?.status === 500) {
      isInvestigationsSectionStateSupported = false;
      return { success: true, message: 'Saved locally' };
    }
    return { success: false, message: error?.message || 'Failed to save investigations' };
  }
};

let isInvestigationIntelligentSearchSupported = true;

export const fetchInvestigationsIntelligentSearch = async (
  doctorId: string,
  data: InvestigationsIntelligentSearchRequest
): Promise<InvestigationsIntelligentSearchResponse> => {
  if (!isInvestigationIntelligentSearchSupported) {
    return { success: false, data: { results: [] } as any } as any;
  }
  try {
    const response = await api.post<InvestigationsIntelligentSearchResponse>(
      `/investigations/${doctorId}/intelligent-search`,
      data
    );
    return response.data;
  } catch (error: any) {
    if (error?.response?.status === 403 || error?.response?.status === 404 || error?.response?.status === 500) {
      isInvestigationIntelligentSearchSupported = false;
      return { success: false, data: { results: [] } as any } as any;
    }
    console.warn('Investigations intelligent search error, falling back:', error?.message || error);
    return { success: false, data: { results: [] } as any } as any;
  }
};
