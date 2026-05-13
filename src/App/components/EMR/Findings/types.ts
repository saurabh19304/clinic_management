// Findings Types and Interfaces

export interface Finding {
  id: string;
  label: string;
  system: string;
  is_abnormal: boolean;
  severity?: 'mild' | 'moderate' | 'severe';
  description?: string;
}

export interface SelectedFinding extends Finding {
  selected_at: string;
  custom_description?: string;
  laterality?: 'left' | 'right' | 'bilateral';
}

export interface BodySystem {
  id: string;
  name: string;
  order: number;
  findings: FindingItem[];
  icon?: string;
}

export interface FindingItem {
  id: string;
  label: string;
  is_abnormal: boolean;
  severity_indicator?: 'green' | 'yellow' | 'red';
  common_descriptions: string[];
  requires_detail: boolean;
}

export interface AbnormalFindingSummary {
  system: string;
  findings: SelectedFinding[];
  severity_count: {
    mild: number;
    moderate: number;
    severe: number;
  };
}

export interface MLFindingSuggestion {
  id: string;
  label: string;
  system: string;
  confidence: number;
  reason: string;
  based_on_complaints: string[];
  suggested_detail?: string;
}

export interface FindingContextualSuggestion {
  id: string;
  label: string;
  category?: string;
  confidence: number;
  reason: string;
  priority?: 'high' | 'medium' | 'low';
  examination_technique?: string;
  sub_category?: string;
}

export interface ExaminationGuidanceItem {
  name: string;
  technique?: string;
  expected_findings?: string;
  clinical_significance?: 'low' | 'moderate' | 'high' | string;
}

export interface ExaminationGuidanceSystem {
  system: string;
  priority?: 'low' | 'medium' | 'high' | 'urgent' | string;
  examinations: ExaminationGuidanceItem[];
}

export interface ExaminationFocus {
  priority_systems: string[];
  suggested_focus_areas: string[];
  rationale: string;
}

export interface FindingsData {
  selected_findings: SelectedFinding[];
  general_appearance?: string;
  examination_notes: string;
}

// Component Props
export interface FindingsSectionProps {
  appointmentId: string;
  patientId: string;
  doctorId: string;
  isOpen: boolean;
  onClose: () => void;
  previousSectionsData?: {
    complaints?: any;
    medicalHistory?: any;
  };
  onDataChange?: (data: FindingsData) => void;
}

// API Types
export interface OnSectionOpenRequest {
  patient_id: string;
  appointment_id: string;
  previous_sections_data?: any;
}

export interface OnSectionOpenResponse {
  success: boolean;
  data: {
    body_systems: BodySystem[];
    ml_suggestions: MLFindingSuggestion[];
    contextual_suggestions?: FindingContextualSuggestion[];
    examination_focus: ExaminationFocus;
    abnormal_summary: AbnormalFindingSummary[];
    examination_focus_areas?: ExaminationGuidanceSystem[];
    clinical_correlations?: string[];
    doctor_preferences: {
      frequently_examined_systems: string[];
      common_findings: string[];
    };
  };
}

export interface SaveSectionStateRequest {
  appointment_id: string;
  patient_id: string;
  findings_data: FindingsData;
  timestamp: string;
}

export interface FindingsContextualSuggestionsRequest {
  complaints?: Array<Record<string, unknown>>;
  medical_history?: Array<Record<string, unknown>>;
  vital_signs?: Record<string, unknown>;
  patient_context?: Record<string, unknown>;
}

export interface FindingsContextualSuggestionsResponse {
  success: boolean;
  data: {
    suggested_findings?: FindingContextualSuggestion[];
    examination_focus_areas?: ExaminationGuidanceSystem[];
    clinical_correlations?: string[];
  };
}

export interface FindingsIntelligentSearchRequest {
  query: string;
  context?: {
    complaints?: string[];
    medical_history?: string[];
    examination_system?: string | null;
    patient_age?: number | null;
  };
  limit?: number;
}

export interface FindingsIntelligentSearchResponse {
  success: boolean;
  data: {
    results?: Array<Record<string, unknown>>;
    examination_guidance?: string[];
    search_duration_ms?: number;
  };
}

export interface FindingsExaminationGuidanceRequest {
  complaints?: string[];
  medical_history?: string[];
  vital_signs?: Record<string, unknown>;
  patient_context?: Record<string, unknown>;
}

export interface FindingsExaminationGuidanceResponse {
  success: boolean;
  data: {
    examination_plan?: ExaminationGuidanceSystem[];
    red_flag_examinations?: Array<{
      examination: string;
      reason?: string;
      urgency?: string;
    }>;
  };
}
