// Vital Signs Types and Interfaces

export interface VitalSign {
  id: string;
  label: string;
  unit: string;
  normal_range: {
    min: number;
    max: number;
  };
  critical_threshold?: {
    min?: number;
    max?: number;
  };
  input_type: 'number' | 'text' | 'select';
  options?: string[];
  position: number;
}

export interface VitalSignValue {
  vital_sign_id: string;
  label: string;
  value: string | number;
  unit: string;
  is_abnormal: boolean;
  severity?: 'critical' | 'warning' | 'normal';
  measured_at: string;
}

export interface VitalSignsData {
  values: VitalSignValue[];
  measurement_method: 'automatic' | 'manual' | 'imported';
  measured_at: string;
  notes?: string;
}

export interface VitalSignsConfig {
  doctor_id: string;
  default_vitals: string[];
  auto_save: boolean;
  alert_thresholds: Record<string, {
    warning_min?: number;
    warning_max?: number;
    critical_min?: number;
    critical_max?: number;
  }>;
  input_preferences: {
    show_trends: boolean;
    show_comparison: boolean;
    unit_system: 'metric' | 'imperial';
  };
}

export interface VitalSignsSettingsConfig {
  auto_save?: boolean;
  alert_thresholds?: VitalSignsConfig['alert_thresholds'];
  measurement_frequency?: Record<string, string>;
}

export interface VitalSignsCatalogResponse {
  success: boolean;
  data: {
    vital_signs: VitalSignsCatalogItem[];
    doctor_preferences?: Record<string, unknown>;
  };
}

export interface VitalSignsCatalogItem {
  id: string;
  label: string;
  unit: string;
  normal_range: {
    min: number;
    max: number;
  };
  critical_range?: {
    min?: number;
    max?: number;
  };
  input_type: 'number' | 'text' | 'select';
  options?: string[];
  category: 'cardiovascular' | 'respiratory' | 'temperature' | 'general';
  description?: string;
}

export interface MLRecommendation {
  vital_sign_id: string;
  recommended_value: string | number;
  confidence: number;
  reason: string;
  based_on: string[];
  clinical_guideline?: string;
}

export interface VitalContextualSuggestion {
  vital: string;
  reason: string;
  priority: 'high' | 'medium' | 'low';
  alert_threshold?: string;
}

export interface VitalClinicalAlert {
  type: 'warning' | 'info' | 'critical';
  message: string;
  condition?: string;
  value?: string;
}

export interface VitalHistoryReading {
  date: string;
  value: string | number;
  status?: 'normal' | 'elevated' | 'critical' | string;
}

export interface VitalHistorySeries {
  current?: string | number;
  trend?: 'improving' | 'worsening' | 'stable' | 'fluctuating' | string;
  average?: string | number;
  readings?: VitalHistoryReading[];
}

export interface AbnormalityAlert {
  vital_sign_id: string;
  vital_sign_label: string;
  current_value: string | number;
  severity: 'critical' | 'warning';
  message: string;
  suggested_actions: string[];
  clinical_significance: string;
}

export interface HistoricalTrend {
  vital_sign_id: string;
  dates: string[];
  values: (string | number)[];
  trend_direction: 'improving' | 'worsening' | 'stable' | 'fluctuating';
  percentage_change?: number;
}

export interface DoctorVitalPreferences {
  most_used_vitals: string[];
  recent_measurements: Record<string, string | number>;
  pattern_analysis: string;
  typical_ranges: Record<string, { min: number; max: number }>;
}

// Component Props Interfaces
export interface VitalSignsSectionProps {
  appointmentId: string;
  patientId: string;
  doctorId: string;
  isOpen: boolean;
  onClose: () => void;
  previousSectionsData?: {
    medicalHistory?: any;
  };
  onDataChange?: (data: VitalSignsData) => void;
}

export interface VitalSignsState {
  vitals: VitalSignValue[];
  availableVitals: VitalSignsCatalogItem[];
  mlRecommendations: MLRecommendation[];
  alerts: AbnormalityAlert[];
  historicalTrends: HistoricalTrend[];
  config: VitalSignsConfig | null;
  isLoading: boolean;
  isSaving: boolean;
  lastSavedAt: Date | null;
  error: Error | null;
  notes: string;
}

// API Request/Response Types
export interface OnSectionOpenRequest {
  patient_id: string;
  appointment_id: string;
  previous_sections_data?: any;
  session_context?: {
    time_of_day: string;
    day_of_week: string;
  };
}

export interface OnSectionOpenResponse {
  success: boolean;
  data: {
    vital_signs_catalog: VitalSignsCatalogItem[];
    ml_recommendations: MLRecommendation[];
    abnormality_alerts: AbnormalityAlert[];
    historical_trends: HistoricalTrend[];
    contextual_suggestions?: VitalContextualSuggestion[];
    quick_suggestions?: Array<{ template: string; vitals: string[]; reason?: string }>;
    clinical_alerts?: VitalClinicalAlert[];
    doctor_preferences: DoctorVitalPreferences;
    config: VitalSignsConfig;
  };
}

export interface SaveSectionStateRequest {
  appointment_id: string;
  patient_id: string;
  vital_signs_data: VitalSignsData;
  timestamp: string;
}

export interface CheckAbnormalityRequest {
  vital_signs: VitalSignValue[];
  patient_context: {
    age: number;
    gender: string;
    medical_history: string[];
  };
}

export interface CheckAbnormalityResponse {
  success: boolean;
  data: {
    alerts: AbnormalityAlert[];
    severity_score: number;
    requires_attention: boolean;
  };
}

export interface ContextualSuggestionsRequest {
  medical_history?: string[];
  complaints?: string[];
  patient_context?: {
    age?: number | null;
    gender?: string | null;
    bmi?: number | null;
  };
  current_vitals?: Record<string, unknown>;
}

export interface ContextualSuggestionsResponse {
  success: boolean;
  data: {
    recommended_vitals?: VitalContextualSuggestion[];
    clinical_alerts?: VitalClinicalAlert[];
  };
}

export interface ValidateVitalSignsRequest {
  vital_signs: Record<string, unknown>;
  patient_context: {
    age: number;
    medical_history: string[];
  };
}

export interface ValidateVitalSignsResponse {
  success: boolean;
  data: {
    validation_results: Record<string, {
      status: 'normal' | 'elevated' | 'critical' | string;
      category?: string;
      message?: string;
    }>;
    clinical_recommendations?: string[];
    suggested_diagnosis?: string[];
    suggested_investigations?: string[];
  };
}

export interface VitalSignsHistoryResponse {
  success: boolean;
  data: {
    patient_id: string | number;
    history_period: string;
    vital_signs: Record<string, VitalHistorySeries>;
    clinical_insights?: string[];
  };
}
