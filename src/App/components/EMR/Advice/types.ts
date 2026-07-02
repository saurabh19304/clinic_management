// Advice Types and Interfaces

export interface AdviceItem {
  id: string;
  label: string;
  category: 'dietary' | 'lifestyle' | 'monitoring' | 'medication' | 'activity' | 'general';
  priority: 'high' | 'medium' | 'low';
  description: string;
  reason?: string;
}

export interface SelectedAdvice extends AdviceItem {
  selected_at: string;
  custom_instructions?: string;
}

export interface PersonalizedSuggestion {
  id: string;
  advice: string;
  category: string;
  priority: string;
  reason: string;
  based_on: string[];
  confidence: number;
}

export interface AdviceData {
  selected_advice: SelectedAdvice[];
  patient_education: string[];
  lifestyle_modifications: string[];
  follow_up_instructions: string;
}

// Component Props
export interface AdviceSectionProps {
  appointmentId: string;
  patientId: string;
  doctorId: string;
  isOpen: boolean;
  onClose: () => void;
  previousSectionsData?: {
    diagnosis?: any;
    medicines?: any;
    findings?: any;
    complaints?: any;
  };
  onDataChange?: (data: AdviceData) => void;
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
    personalized_suggestions: PersonalizedSuggestion[];
    advice_categories: Record<string, AdviceItem[]>;
    doctor_preferences: {
      commonly_given_advice: string[];
    };
  };
}

export interface SaveSectionStateRequest {
  appointment_id: string;
  patient_id: string;
  advice_data: AdviceData;
  timestamp: string;
}
