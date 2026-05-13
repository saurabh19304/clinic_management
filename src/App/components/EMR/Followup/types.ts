// Follow-up Types and Interfaces

export interface FollowUp {
  id: string;
  timing: string;
  reason: string;
  priority: 'high' | 'medium' | 'low';
  type: 'routine' | 'review' | 'emergency' | 'procedure';
  instructions?: string;
}

export interface SelectedFollowUp extends FollowUp {
  selected_at: string;
  scheduled_date?: string;
  notes?: string;
}

export interface ClinicTiming {
  day: string;
  opening_time: string;
  closing_time: string;
  is_available: boolean;
}

export interface MLFollowUpSuggestion {
  id: string;
  timing: string;
  reason: string;
  priority: string;
  type: string;
  confidence: number;
  based_on: string[];
  suggested_tests: string[];
}

export interface FollowUpData {
  selected_followups: SelectedFollowUp[];
  clinic_timings: ClinicTiming[];
  appointment_notes: string;
  patient_preferences?: string;
}

// Component Props
export interface FollowUpSectionProps {
  appointmentId: string;
  patientId: string;
  doctorId: string;
  isOpen: boolean;
  onClose: () => void;
  previousSectionsData?: {
    diagnosis?: any;
    medicines?: any;
    findings?: any;
    investigations?: any;
  };
  onDataChange?: (data: FollowUpData) => void;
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
    ml_suggestions: MLFollowUpSuggestion[];
    clinic_timings: ClinicTiming[];
    available_slots: string[];
    doctor_preferences: {
      common_follow_up_patterns: string[];
    };
  };
}

export interface SaveSectionStateRequest {
  appointment_id: string;
  patient_id: string;
  follow_up_data: FollowUpData;
  timestamp: string;
}
