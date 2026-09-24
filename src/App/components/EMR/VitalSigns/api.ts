// Vital Signs API Integration
import { createEMRAxiosInstance } from '../shared/emrApiClient';
import {
  OnSectionOpenRequest,
  OnSectionOpenResponse,
  SaveSectionStateRequest,
  VitalSignsHistoryResponse,
  VitalSignsCatalogResponse,
  VitalSignsConfig,
  VitalSignsSettingsConfig,
} from './types';

const api = createEMRAxiosInstance();

export const fetchVitalSignsOnSectionOpen = async (
  doctorId: string,
  data: OnSectionOpenRequest
): Promise<OnSectionOpenResponse> => {
  try {
    const response = await api.post<OnSectionOpenResponse>(
      `/vital-signs/${doctorId}/on-section-open`,
      {
        ...data,
        section_open_time: new Date().toISOString(),
      }
    );
    return response.data;
  } catch (error) {
    console.error('Error fetching vital signs data:', error);
    throw error;
  }
};

// /apiV1/vital-signs/${doctorId}/save-section-state is not implemented on the current backend
let isVitalSignsSectionStateSupported = process.env.REACT_APP_ENABLE_VITAL_SIGNS_SECTION_SYNC === 'true';

export const saveVitalSignsSectionState = async (
  doctorId: string,
  data: SaveSectionStateRequest
): Promise<{ success: boolean; message: string }> => {
  if (!doctorId || !data || !isVitalSignsSectionStateSupported) {
    return { success: true, message: 'Section state sync skipped' };
  }

  // Ensure vital_signs_data is properly structured with a valid values array
  const rawVitals = data.vital_signs_data;
  const values = Array.isArray(rawVitals?.values)
    ? rawVitals.values
    : (typeof rawVitals === 'object' && rawVitals !== null
        ? Object.entries(rawVitals)
            .filter(([k, v]) => v !== undefined && v !== null && v !== '' && !k.endsWith('_unit') && k !== 'notes' && k !== 'values' && k !== 'measurement_method' && k !== 'measured_at')
            .map(([k, v]) => ({
              vital_sign_id: k,
              label: k.replace(/_/g, ' '),
              value: String(v),
              unit: (rawVitals as any)[`${k}_unit`] || '',
              is_abnormal: false,
              measured_at: new Date().toISOString(),
            }))
        : []);

  const appointmentId = data.appointment_id;
  const sanitizedAppointmentId = appointmentId && !isNaN(Number(appointmentId))
    ? Number(appointmentId)
    : (appointmentId && typeof appointmentId === 'string' && appointmentId.trim() ? appointmentId.trim() : null);

  const sanitizedPatientId = data.patient_id && !isNaN(Number(data.patient_id))
    ? Number(data.patient_id)
    : data.patient_id;

  const formattedPayload: any = {
    ...data,
    patient_id: sanitizedPatientId,
    vital_signs_data: {
      measurement_method: (rawVitals as any)?.measurement_method || 'manual',
      measured_at: (rawVitals as any)?.measured_at || new Date().toISOString(),
      notes: (rawVitals as any)?.notes || '',
      values,
    },
  };

  if (sanitizedAppointmentId !== null && sanitizedAppointmentId !== undefined) {
    formattedPayload.appointment_id = sanitizedAppointmentId;
  } else {
    delete formattedPayload.appointment_id;
  }

  try {
    const response = await api.post(
      `/vital-signs/${doctorId}/save-section-state`,
      formattedPayload
    );
    return response.data;
  } catch (error: any) {
    if (error?.response?.status === 400 || error?.response?.status === 404 || error?.response?.status === 405) {
      isVitalSignsSectionStateSupported = false;
    } else {
      console.warn('Vital signs section state notice:', error?.message);
    }
    return { success: false, message: error?.message || 'Section state sync skipped' };
  }
};



export const fetchVitalSignsHistory = async (
  doctorId: string,
  patientId: string | number
): Promise<VitalSignsHistoryResponse> => {
  try {
    const response = await api.get<VitalSignsHistoryResponse>(
      `/vital-signs/patient/${patientId}/history`
    );
    return response.data;
  } catch (error) {
    console.error('Error fetching vital signs history:', error);
    throw error;
  }
};

export const fetchVitalSignsConfig = async (
  doctorId: string
): Promise<VitalSignsConfig> => {
  try {
    const response = await api.get(`/vitals-config/${doctorId}/`);
    return response.data.data.config;
  } catch (error) {
    console.error('Error fetching vital signs config:', error);
    throw error;
  }
};

export const fetchVitalSignsCatalog = async (
  doctorId: string
): Promise<VitalSignsCatalogResponse> => {
  try {
    const response = await api.get<VitalSignsCatalogResponse>(`/vital-signs/${doctorId}/catalog`);
    return response.data;
  } catch (error) {
    console.error('Error fetching vital signs catalog:', error);
    throw error;
  }
};

export const saveVitalSignsConfig = async (
  doctorId: string,
  config: Partial<VitalSignsConfig> | VitalSignsSettingsConfig
): Promise<VitalSignsConfig> => {
  try {
    const response = await api.post(
      `/vital-settings-config/${doctorId}/`,
      config
    );
    return response.data;
  } catch (error) {
    console.error('Error saving vital signs config:', error);
    throw error;
  }
};
