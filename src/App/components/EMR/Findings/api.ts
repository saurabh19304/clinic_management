// Findings API Integration
import axios from 'axios';
import { OnSectionOpenRequest, OnSectionOpenResponse, SaveSectionStateRequest } from './types';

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

export const fetchFindingsOnSectionOpen = async (
  doctorId: string,
  data: OnSectionOpenRequest
): Promise<OnSectionOpenResponse> => {
  try {
    const response = await api.post<OnSectionOpenResponse>(
      `/findings/${doctorId}/on-section-open`,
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
    const response = await api.post(`/findings/${doctorId}/save-section-state`, data);
    return response.data;
  } catch (error) {
    console.error('Error saving findings:', error);
    throw error;
  }
};

export const fetchFindingGroups = async (doctorId: string): Promise<any[]> => {
  try {
    const response = await api.get(`/finding-groups/${doctorId}/`);
    return response.data.data || [];
  } catch (error) {
    console.error('Error fetching finding groups:', error);
    throw error;
  }
};
