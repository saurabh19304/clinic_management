// Complaints API Integration
import axios from 'axios';
import {
  ComplaintContextualSuggestionsRequest,
  ComplaintContextualSuggestionsResponse,
  ComplaintIntelligentSearchRequest,
  ComplaintIntelligentSearchResponse,
  ComplaintPatternAnalysisRequest,
  ComplaintPatternAnalysisResponse,
  OnSectionOpenRequest,
  OnSectionOpenResponse,
  SaveSectionStateRequest,
} from './types';
import complaintsService from '../../../services/complaints';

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

export const fetchComplaintContextualSuggestions = async (
  doctorId: string,
  data: ComplaintContextualSuggestionsRequest
): Promise<ComplaintContextualSuggestionsResponse> => {
  try {
    const response = await api.post<ComplaintContextualSuggestionsResponse>(
      `/complaints/${doctorId}/contextual-suggestions`,
      data
    );
    return response.data;
  } catch (error) {
    console.error('Error fetching complaint contextual suggestions:', error);
    throw error;
  }
};

export const fetchComplaintIntelligentSearch = async (
  doctorId: string,
  data: ComplaintIntelligentSearchRequest
): Promise<ComplaintIntelligentSearchResponse> => {
  try {
    const response = await api.post<ComplaintIntelligentSearchResponse>(
      `/complaints/${doctorId}/intelligent-search`,
      data
    );
    return response.data;
  } catch (error) {
    console.error('Error fetching complaint intelligent search:', error);
    throw error;
  }
};

export const fetchComplaintPatternAnalysis = async (
  doctorId: string,
  data: ComplaintPatternAnalysisRequest
): Promise<ComplaintPatternAnalysisResponse> => {
  try {
    const response = await api.post<ComplaintPatternAnalysisResponse>(
      `/complaints/${doctorId}/pattern-analysis`,
      data
    );
    return response.data;
  } catch (error) {
    console.error('Error fetching complaint pattern analysis:', error);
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

export const getComplaintDefaults = async (doctorId: string): Promise<any> => {
  try {
    return await complaintsService.getComplaintDefaults(doctorId);
  } catch (error) {
    console.error('Error fetching complaint defaults:', error);
    return [];
  }
};

export const getMostUsedComplaints = async (doctorId: string): Promise<any> => {
  try {
    return await complaintsService.getMostUsedComplaints(doctorId);
  } catch (error) {
    console.error('Error fetching most used complaints:', error);
    return [];
  }
};

export const getComplaintCategories = async (doctorId: string): Promise<any> => {
  try {
    return await complaintsService.getComplaintCategories(doctorId);
  } catch (error) {
    console.error('Error fetching complaint categories:', error);
    return [];
  }
};

export const getComplaintsByCategory = async (
  doctorId: string,
  categoryId: string,
  options: Record<string, unknown> = {}
): Promise<any> => {
  try {
    return await complaintsService.getComplaintsByCategory(doctorId, categoryId, options);
  } catch (error) {
    console.error('Error fetching complaints by category:', error);
    return [];
  }
};

export const searchComplaints = async (doctorId: string, query: string): Promise<any> => {
  try {
    return await complaintsService.searchComplaints(doctorId, query);
  } catch (error) {
    console.error('Error searching complaints:', error);
    return [];
  }
};

export const logComplaintUsage = async (
  doctorId: string,
  patientId: string,
  complaintId: string,
  complaintLabel: string,
  severity: string | null = null
): Promise<any> => {
  try {
    return await complaintsService.logComplaintUsage(
      doctorId,
      patientId,
      complaintId,
      complaintLabel,
      severity
    );
  } catch (error) {
    console.error('Error logging complaint usage:', error);
    return { success: false };
  }
};
