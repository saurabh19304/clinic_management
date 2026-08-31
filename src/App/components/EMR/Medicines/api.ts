// Medicines API Integration
import { createEMRAxiosInstance } from '../shared/emrApiClient';
import {
  ContextualSuggestionsRequest,
  ContextualSuggestionsResponse,
  SaveSectionStateRequest,
  SelectedMedicine,
  DrugInteractionCheckRequest,
  DrugInteractionCheckResponse,
} from './types';

const api = createEMRAxiosInstance();

type MedicineRow = Record<string, unknown>;

function medicineRowLabel(med: MedicineRow): string {
  if (!med || typeof med !== 'object') return '';
  for (const key of ['label', 'drug_name', 'product_name', 'name', 'value']) {
    const value = med[key];
    if (value != null && String(value).trim() !== '') {
      return String(value).trim();
    }
  }
  return '';
}

/** Staging backend requires `label`; prescription rows use drug_name/product_name. */
function normalizeMedicineRowForSectionSave(med: MedicineRow): MedicineRow {
  const label = medicineRowLabel(med);
  return label ? { ...med, label } : med;
}

function normalizeMedicinesSectionSavePayload(data: SaveSectionStateRequest): SaveSectionStateRequest {
  if (!data?.medicines_data) return data;
  const medicinesData = data.medicines_data;
  const normalizeList = (list: unknown[] | undefined) =>
    Array.isArray(list)
      ? list
          .map((item) => normalizeMedicineRowForSectionSave(item as MedicineRow))
          .filter((item) => Boolean(medicineRowLabel(item)))
      : [];

  return {
    ...data,
    medicines_data: {
      ...medicinesData,
      selected_medicines: normalizeList(medicinesData.selected_medicines as unknown[]) as unknown as SelectedMedicine[],
      custom_medicines: normalizeList(medicinesData.custom_medicines as unknown[]),
    },
  };
}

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
    const payload = normalizeMedicinesSectionSavePayload(data);
    const response = await api.post(`/medicines/${doctorId}/save-section-state`, payload);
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
    const response = await api.get(`/medicine-groups/`, { params: { doctor: doctorId } });
    return response.data?.groups || [];
  } catch (error: any) {
    if (error?.response?.status !== 403 && error?.response?.status !== 404 && error?.response?.status !== 500) {
      console.error('Error fetching medicine groups:', error);
    }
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

export interface IntelligentMedicineSearchParams {
  search_query: string;
  patient_id?: string | number;
  appointment_id?: string | number;
  selected_symptoms?: string[];
  selected_diagnosis?: string[];
  limit?: number;
}

export const searchMedicinesIntelligent = async (
  doctorId: string,
  paramsOrQuery: IntelligentMedicineSearchParams | string,
  contextOpts?: {
    patient_id?: string | number;
    appointment_id?: string | number;
    selected_symptoms?: string[];
    selected_diagnosis?: string[];
    limit?: number;
  }
): Promise<any[]> => {
  try {
    const payload: Record<string, any> = typeof paramsOrQuery === 'string'
      ? {
          search_query: paramsOrQuery,
          patient_id: contextOpts?.patient_id ? String(contextOpts.patient_id) : undefined,
          appointment_id: contextOpts?.appointment_id ? String(contextOpts.appointment_id) : undefined,
          selected_symptoms: contextOpts?.selected_symptoms || [],
          selected_diagnosis: contextOpts?.selected_diagnosis || [],
          limit: contextOpts?.limit || 20,
        }
      : {
          search_query: paramsOrQuery.search_query,
          patient_id: paramsOrQuery.patient_id ? String(paramsOrQuery.patient_id) : undefined,
          appointment_id: paramsOrQuery.appointment_id ? String(paramsOrQuery.appointment_id) : undefined,
          selected_symptoms: paramsOrQuery.selected_symptoms || [],
          selected_diagnosis: paramsOrQuery.selected_diagnosis || [],
          limit: paramsOrQuery.limit || 20,
        };

    const response = await api.post(`/medicines/${doctorId}/intelligent-search`, payload);
    const results =
      response.data?.results ||
      response.data?.data?.results ||
      response.data?.data ||
      response.data?.group ||
      [];
    return Array.isArray(results) ? results : [];
  } catch (error) {
    console.warn('Intelligent medicine search fallback to legacy search:', error);
    try {
      const q = typeof paramsOrQuery === 'string' ? paramsOrQuery : paramsOrQuery.search_query;
      const fallback = await api.get(`/medicines/${doctorId}/search?q=${encodeURIComponent(q || '')}`);
      return fallback.data?.group || fallback.data?.results || [];
    } catch {
      throw error;
    }
  }
};

export const searchMedicines = searchMedicinesIntelligent;

/**
 * Fetch ML medicine details
 * Predicts dosage, route, duration, and instructions for a medicine
 */
export const fetchMedicineDetailsML = async (
  medicineName: string,
  patientId?: string | number,
  knownTabs?: Record<string, any>
): Promise<any> => {
  try {
    const response = await api.post('/ml/medicine-details/', {
      medicine_name: medicineName,
      patient_id: patientId,
      known_tabs: knownTabs,
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching ML medicine details:', error);
    throw error;
  }
};

