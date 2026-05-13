// Complaints API Integration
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

export const fetchComplaintsOnSectionOpen = async (
  doctorId: string,
  data: OnSectionOpenRequest
): Promise<OnSectionOpenResponse> => {
  try {
    const response = await api.post<OnSectionOpenResponse>(
      `/complaints/${doctorId}/on-section-open`,
      { ...data, section_open_time: new Date().toISOString() }
    );
    return response.data;
  } catch (error) {
    console.error('Error fetching complaints data:', error);
    throw error;
  }
};

export const saveComplaintsSectionState = async (
  doctorId: string,
  data: SaveSectionStateRequest
): Promise<{ success: boolean; message: string }> => {
  try {
    const response = await api.post(`/complaints/${doctorId}/save-section-state`, data);
    return response.data;
  } catch (error) {
    console.error('Error saving complaints:', error);
    throw error;
  }
};

export const fetchComplaintGroups = async (doctorId: string): Promise<any[]> => {
  try {
    const response = await api.get(`/complaint-groups/${doctorId}/`);
    return response.data.data || [];
  } catch (error) {
    console.error('Error fetching complaint groups:', error);
    throw error;
  }
};

export const createComplaintGroup = async (
  doctorId: string,
  groupData: { name: string; label?: string; complaints: string[] }
): Promise<any> => {
  try {
    const response = await api.post(`/complaint-groups/${doctorId}/create/`, groupData);
    return response.data;
  } catch (error) {
    console.error('Error creating complaint group:', error);
    throw error;
  }
};
