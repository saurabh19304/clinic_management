// Follow-up API Integration
import { createEMRAxiosInstance } from '../shared/emrApiClient';
import { OnSectionOpenRequest, OnSectionOpenResponse, SaveSectionStateRequest } from './types';

const api = createEMRAxiosInstance();

export const fetchFollowUpOnSectionOpen = async (
  doctorId: string,
  data: OnSectionOpenRequest
): Promise<OnSectionOpenResponse> => {
  try {
    const response = await api.post<OnSectionOpenResponse>(
      `/follow-up/${doctorId}/on-section-open`,
      { ...data, section_open_time: new Date().toISOString() }
    );
    return response.data;
  } catch (error) {
    console.error('Error fetching follow-up:', error);
    throw error;
  }
};

export const saveFollowUpSectionState = async (
  doctorId: string,
  data: SaveSectionStateRequest
): Promise<{ success: boolean; message: string }> => {
  try {
    const response = await api.post(`/follow-up/${doctorId}/save-section-state`, data);
    return response.data;
  } catch (error) {
    console.error('Error saving follow-up:', error);
    throw error;
  }
};
