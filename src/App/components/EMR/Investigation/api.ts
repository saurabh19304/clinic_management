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

export const saveInvestigationsSectionState = async (
  doctorId: string,
  data: SaveSectionStateRequest
): Promise<{ success: boolean; message: string }> => {
  try {
    const response = await api.post(`/investigations/${doctorId}/save-section-state`, data);
    return response.data;
  } catch (error) {
    console.error('Error saving investigations:', error);
    throw error;
  }
};

export const fetchInvestigationsIntelligentSearch = async (
  doctorId: string,
  data: InvestigationsIntelligentSearchRequest
): Promise<InvestigationsIntelligentSearchResponse> => {
  try {
    const response = await api.post<InvestigationsIntelligentSearchResponse>(
      `/investigations/${doctorId}/intelligent-search`,
      data
    );
    return response.data;
  } catch (error) {
    console.error('Error fetching investigations intelligent search:', error);
    throw error;
  }
};
