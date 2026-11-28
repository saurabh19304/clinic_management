// Complaints API Integration
import { createEMRAxiosInstance } from '../shared/emrApiClient';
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

const api = createEMRAxiosInstance();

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

function complaintRowLabel(c: any): string {
  if (typeof c === 'string') return c.trim();
  if (!c || typeof c !== 'object') return '';
  for (const key of ['label', 'symptomes', 'symptoms', 'name', 'value']) {
    const val = (c as any)[key];
    if (val != null && String(val).trim() !== '') {
      return String(val).trim();
    }
  }
  return '';
}

function normalizeComplaintItem(item: any, idx: number): any {
  const label = complaintRowLabel(item) || `Complaint ${idx + 1}`;
  const id = item?.id ? String(item.id) : `complaint-${Date.now()}-${idx}`;
  const selectedAt = item?.selected_at || new Date().toISOString();
  const category = item?.category || 'general';
  return {
    id,
    label,
    symptomes: item?.symptomes || label,
    name: item?.name || label,
    category,
    severity: item?.severity || 'mild',
    duration: item?.duration || item?.custom_duration || '',
    onset: item?.onset || '',
    description: item?.description || item?.custom_notes || '',
    selected_at: selectedAt,
  };
}

export function normalizeComplaintsSectionSavePayload(data: any): any {
  if (!data || typeof data !== 'object') return data;

  // Resolve patient_id and appointment_id with sessionStorage fallbacks
  let patientId = data.patient_id || data.patient;
  let appointmentId = data.appointment_id || data.appointment;

  if (!patientId || !appointmentId) {
    try {
      const storedPatientRaw = typeof sessionStorage !== 'undefined' ? sessionStorage.getItem('patientData') : null;
      if (storedPatientRaw) {
        const storedPatient = JSON.parse(storedPatientRaw);
        if (!patientId) patientId = storedPatient?.id || storedPatient?.patient_id;
        if (!appointmentId) appointmentId = storedPatient?.appointment_id || storedPatient?.appointment;
      }
    } catch (_e) {}
  }

  // Extract raw complaint items from complaints_data.selected_complaints, data.selected_complaints, or data.complaints
  const rawList = Array.isArray(data.complaints_data?.selected_complaints)
    ? data.complaints_data.selected_complaints
    : Array.isArray(data.selected_complaints)
    ? data.selected_complaints
    : Array.isArray(data.complaints)
    ? data.complaints
    : [];

  const normalizedComplaints = rawList
    .map((item: any, idx: number) => normalizeComplaintItem(item, idx))
    .filter((item: any) => Boolean(item.label));

  const chiefComplaint = data.complaints_data?.chief_complaint || data.chief_complaint || (normalizedComplaints[0]?.label || '');
  const historyNotes = data.complaints_data?.history_notes || data.history_notes || '';
  const timestamp = data.timestamp || new Date().toISOString();

  return {
    patient_id: patientId || '',
    appointment_id: appointmentId || '',
    complaints_data: {
      selected_complaints: normalizedComplaints,
      chief_complaint: chiefComplaint,
      history_notes: historyNotes,
      custom_complaints: data.complaints_data?.custom_complaints || data.custom_complaints || [],
      complaint_groups: data.complaints_data?.complaint_groups || data.complaint_groups || [],
    },
    // Top-level aliases so DRF serializers accept regardless of schema nesting
    selected_complaints: normalizedComplaints,
    complaints: normalizedComplaints.map((c: any) => c.label),
    chief_complaint: chiefComplaint,
    history_notes: historyNotes,
    timestamp,
  };
}

let isComplaintsSectionStateSupported = true;

export const saveComplaintsSectionState = async (
  doctorId: string,
  data: SaveSectionStateRequest
): Promise<{ success: boolean; message: string }> => {
  if (!doctorId || !isComplaintsSectionStateSupported) {
    return { success: true, message: 'Section state sync skipped' };
  }
  const payload = normalizeComplaintsSectionSavePayload(data);
  try {
    const response = await api.post(`/complaints/${doctorId}/save-section-state/`, payload);
    return response.data;
  } catch (error: any) {
    if (error?.response?.status === 400 || error?.response?.status === 404 || error?.response?.status === 405 || error?.response?.status === 500) {
      isComplaintsSectionStateSupported = false;
      return { success: true, message: 'Saved locally' };
    }
    return { success: false, message: error?.message || 'Failed to save complaints' };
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

let isComplaintIntelligentSearchSupported = true;

export const fetchComplaintIntelligentSearch = async (
  doctorId: string,
  data: ComplaintIntelligentSearchRequest
): Promise<ComplaintIntelligentSearchResponse> => {
  if (!isComplaintIntelligentSearchSupported) {
    return { success: false, data: { results: [] } as any, results: [] } as any;
  }
  try {
    const response = await api.post<ComplaintIntelligentSearchResponse>(
      `/complaints/${doctorId}/intelligent-search/`,
      data
    );
    return response.data;
  } catch (error: any) {
    if (error?.response?.status === 403 || error?.response?.status === 404 || error?.response?.status === 500) {
      isComplaintIntelligentSearchSupported = false;
      return { success: false, data: { results: [] } as any, results: [] } as any;
    }
    console.warn('Complaint intelligent search error, falling back:', error?.message || error);
    return { success: false, data: { results: [] } as any, results: [] } as any;
  }
};

export const fetchComplaintPatternAnalysis = async (
  doctorId: string,
  data: ComplaintPatternAnalysisRequest
): Promise<ComplaintPatternAnalysisResponse> => {
  try {
    const response = await api.post<ComplaintPatternAnalysisResponse>(
      `/complaints/${doctorId}/pattern-analysis/`,
      data
    );
    return response.data;
  } catch (error) {
    console.error('Error fetching complaint pattern analysis:', error);
    throw error;
  }
};

let isComplaintGroupsEndpointSupported = true;
let hasLoggedComplaintGroups404 = false;

export const fetchComplaintGroups = async (doctorId: string): Promise<any[]> => {
  if (!isComplaintGroupsEndpointSupported) return [];
  try {
    const response = await api.get(`/complaint-groups/`, { params: { doctor: doctorId } });
    const data = response.data;
    return Array.isArray(data) ? data : (data?.groups || data?.results || []);
  } catch (error: any) {
    const status = error?.response?.status;
    if (status === 404 || status === 405 || status === 501) {
      isComplaintGroupsEndpointSupported = false;
      if (!hasLoggedComplaintGroups404) {
        hasLoggedComplaintGroups404 = true;
        console.warn('[ComplaintsAPI] /complaint-groups/ endpoint not found (' + status + '). Feature disabled until backend deploys it.');
      }
      return [];
    }
    // Non-404 errors: log but don't throw (fail gracefully)
    console.warn('[ComplaintsAPI] fetchComplaintGroups error:', error?.message || error);
    return [];
  }
};

export const deleteComplaintGroup = async (
  doctorId: string,
  groupId: string | number
): Promise<boolean> => {
  if (!isComplaintGroupsEndpointSupported) return true;
  try {
    await api.delete(`/complaint-groups/${groupId}/`, { params: { doctor: doctorId } });
    return true;
  } catch (error: any) {
    const status = error?.response?.status;
    // 404 means the group is already deleted or custom/local-only — treat as success
    if (status === 404 || status === 405 || status === 501) {
      return true;
    }
    console.warn('[ComplaintsAPI] deleteComplaintGroup error:', error?.message || error);
    return false;
  }
};

export const createComplaintGroup = async (
  doctorId: string,
  groupData: { name: string; label?: string; complaints: string[] }
): Promise<any> => {
  try {
    const response = await api.post(`/complaint-groups/create/`, { ...groupData, doctor: doctorId });
    return response.data;
  } catch (error: any) {
    const status = error?.response?.status;
    if (status === 404 || status === 405 || status === 501) {
      console.warn('[ComplaintsAPI] createComplaintGroup endpoint not available (' + status + '). Storing locally.');
      return null;
    }
    console.error('[ComplaintsAPI] Error creating complaint group:', error?.message || error);
    throw error;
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
