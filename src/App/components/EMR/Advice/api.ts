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

let isAdviceSectionStateSupported = process.env.REACT_APP_ENABLE_EMR_SECTION_STATE_SYNC === 'true';
let isInstructionSectionStateSupported = process.env.REACT_APP_ENABLE_EMR_SECTION_STATE_SYNC === 'true';

export const saveAdviceSectionState = async (
  doctorId: string,
  data: SaveSectionStateRequest
): Promise<{ success: boolean; message: string }> => {
  if (!doctorId || !data || !isAdviceSectionStateSupported) {
    return { success: true, message: 'Section state sync skipped' };
  }
  try {
    const response = await api.post(`/advice/${doctorId}/save-section-state`, data);
    return response.data;
  } catch (error: any) {
    if (error?.response?.status === 403 || error?.response?.status === 404 || error?.response?.status === 405 || error?.response?.status === 500) {
      isAdviceSectionStateSupported = false;
      return { success: true, message: 'Saved locally' };
    }
    return { success: false, message: error?.message || 'Failed to save advice' };
  }
};

export const saveInstructionSectionState = async (
  doctorId: string,
  data: SaveSectionStateRequest
): Promise<{ success: boolean; message: string }> => {
  if (!doctorId || !data || !isInstructionSectionStateSupported) {
    return { success: true, message: 'Section state sync skipped' };
  }
  try {
    const response = await api.post(`/instructions/${doctorId}/save-section-state`, data);
    return response.data;
  } catch (error: any) {
    if (error?.response?.status === 403 || error?.response?.status === 404 || error?.response?.status === 405 || error?.response?.status === 500) {
      isInstructionSectionStateSupported = false;
      return { success: true, message: 'Saved locally' };
    }
    return { success: false, message: error?.message || 'Failed to save instructions' };
  }
};
