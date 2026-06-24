// Instructions Types and Interfaces

export interface InstructionItem {
  id: string;
  label: string;
  category: string;
  priority: string;
  description: string;
  reason?: string;
}

export interface SelectedInstruction extends InstructionItem {
  selected_at: string;
}

export interface PersonalizedInstructionSuggestion {
  id: string;
  instruction: string;
  category: string;
  priority: string;
  reason: string;
  based_on: string[];
  confidence: number;
}

export interface InstructionData {
  selected_instructions: SelectedInstruction[];
  custom_instructions: SelectedInstruction[];
  instruction_categories: string[];
  clinical_notes: string;
}

// Component Props
export interface InstructionSectionProps {
  appointmentId: string;
  patientId: string;
  doctorId: string;
  isOpen: boolean;
  onClose: () => void;
  previousSectionsData?: any;
  onDataChange?: (data: InstructionData) => void;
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
    personalized_suggestions: PersonalizedInstructionSuggestion[];
    instruction_categories: Record<string, InstructionItem[]>;
    doctor_preferences: {
      commonly_given_instructions: string[];
    };
  };
}

export interface SaveSectionStateRequest {
  appointment_id: string;
  patient_id: string;
  instruction_data: InstructionData;
  timestamp: string;
}
