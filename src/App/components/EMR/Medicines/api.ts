// Medicines API Integration
import axios from 'axios';
import {
  ContextualSuggestionsRequest,
  ContextualSuggestionsResponse,
  SaveSectionStateRequest,
  DrugInteractionCheckRequest,
  DrugInteractionCheckResponse,
} from './types';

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

export const fetchMedicineSuggestions = async (
  doctorId: string,
  data: ContextualSuggestionsRequest
): Promise<ContextualSuggestionsResponse> => {
  try {
    const response = await api.post<ContextualSuggestionsResponse>(
      `/medicines/${doctorId}/contextual-suggestions`,
      data
    );
    return response.data;
  } catch (error) {
    console.error('Error fetching medicine suggestions:', error);
    throw error;
  }
};

export const saveMedicinesSectionState = async (
  doctorId: string,
  data: SaveSectionStateRequest
): Promise<{ success: boolean; message: string }> => {
  try {
    const response = await api.post(`/medicines/${doctorId}/save-section-state`, data);
    return response.data;
  } catch (error) {
    console.error('Error saving medicines:', error);
    throw error;
  }
};

export const checkDrugInteractions = async (
  doctorId: string,
  data: DrugInteractionCheckRequest
): Promise<DrugInteractionCheckResponse> => {
  try {
    const response = await api.post<DrugInteractionCheckResponse>(
      `/medicines/${doctorId}/drug-interactions`,
      data
    );
    return response.data;
  } catch (error) {
    console.error('Error checking drug interactions:', error);
    throw error;
  }
};

export const fetchMedicineGroups = async (doctorId: string): Promise<any[]> => {
  try {
    const response = await api.get(`/medicine-groups/${doctorId}/`);
    return response.data.data || [];
  } catch (error) {
    console.error('Error fetching medicine groups:', error);
    throw error;
  }
};

export const createMedicineGroup = async (doctorId: string, group: any): Promise<any> => {
  try {
    const response = await api.post('/medicine-groups/create/', { ...group, doctor: doctorId });
    return response.data;
  } catch (error) {
    console.error('Error creating medicine group:', error);
    throw error;
  }
};

export const deleteMedicineGroup = async (doctorId: string, groupId: string): Promise<void> => {
  try {
    await api.delete(`/medicine-groups/${groupId}/`, { params: { doctor: doctorId } });
  } catch (error) {
    console.error('Error deleting medicine group:', error);
    throw error;
  }
};

export const getMedicineTypes = async (): Promise<any> => {
  try {
    const response = await api.get('/medicines/types');
    return response.data;
  } catch (error) {
    console.error('Error fetching medicine types:', error);
    throw error;
  }
};

export const getDurationConfig = async (): Promise<any> => {
  try {
    const response = await api.get('/medicines/duration-config');
    return response.data;
  } catch (error) {
    console.error('Error fetching duration config:', error);
    throw error;
  }
};

export const getMedicineInstructions = async (doctorId: string): Promise<any> => {
  try {
    const response = await api.get('/medicines/instructions', { params: { doctor: doctorId } });
    return response.data;
  } catch (error) {
    console.error('Error fetching medicine instructions:', error);
    throw error;
  }
};

export const getMedicineColumnConfig = async (doctorId: string): Promise<any> => {
  try {
    const response = await api.get(`/medicine-column-config/${doctorId}/`);
    return response.data;
  } catch (error) {
    console.error('Error fetching medicine column config:', error);
    throw error;
  }
};

export const saveMedicineColumnConfig = async (doctorId: string, columns: any[]): Promise<any> => {
  try {
    const response = await api.post(`/medicine-column-config/${doctorId}/`, { columns });
    return response.data;
  } catch (error) {
    console.error('Error saving medicine column config:', error);
    throw error;
  }
};

export const getDoctorMedicineSettings = async (doctorId: string): Promise<any> => {
  try {
    const response = await api.get(`/doctor-medicine-setting/${doctorId}/full-config`);
    return response.data;
  } catch (error) {
    console.error('Error fetching doctor medicine settings:', error);
    throw error;
  }
};

export const predictMedicineUsage = async (doctorId: string, context: any): Promise<any> => {
  try {
    const response = await api.post('/medicines/predict-usage', { doctor: doctorId, context });
    return response.data;
  } catch (error) {
    console.error('Error predicting medicine usage:', error);
    throw error;
  }
};

export const searchMedicines = async (doctorId: string, query: string): Promise<any[]> => {
  try {
    const response = await api.get(`/medicines/${doctorId}/search?q=${encodeURIComponent(query)}`);
    return response.data.data || [];
  } catch (error) {
    console.error('Error searching medicines:', error);
    throw error;
  }
};
