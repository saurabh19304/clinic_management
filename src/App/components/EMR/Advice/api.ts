// Advice API Integration
import { createEMRAxiosInstance } from '../shared/emrApiClient';
import { OnSectionOpenRequest, OnSectionOpenResponse, SaveSectionStateRequest } from './types';

const api = createEMRAxiosInstance();

export const fetchAdviceOnSectionOpen = async (
  doctorId: string,
  data: OnSectionOpenRequest
): Promise<OnSectionOpenResponse> => {
  try {
    const response = await api.post<OnSectionOpenResponse>(
      `/advice/${doctorId}/on-section-open`,
      { ...data, section_open_time: new Date().toISOString() }
    );
    return response.data;
  } catch (error) {
    console.error('Error fetching advice:', error);
    throw error;
  }
};

export const saveAdviceSectionState = async (
  doctorId: string,
  data: SaveSectionStateRequest
): Promise<{ success: boolean; message: string }> => {
  try {
    const response = await api.post(`/advice/${doctorId}/save-section-state`, data);
    return response.data;
  } catch (error) {
    console.error('Error saving advice:', error);
    throw error;
  }
};

export const saveInstructionSectionState = async (
  doctorId: string,
  data: SaveSectionStateRequest
): Promise<{ success: boolean; message: string }> => {
  try {
    const response = await api.post(`/instructions/${doctorId}/save-section-state`, data);
    return response.data;
  } catch (error) {
    console.error('Error saving instructions:', error);
    throw error;
  }
};
