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
    examination_focus: ExaminationFocus;
    abnormal_summary: AbnormalFindingSummary[];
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
