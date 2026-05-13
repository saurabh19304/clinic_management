// Diagnostic Tests Types and Interfaces

export interface DiagnosticTest {
  id: string;
  label: string;
  category: string;
  preparation_required: string;
  turnaround_time: string;
  cost_estimate?: string;
}

export interface SelectedDiagnosticTest extends DiagnosticTest {
  selected_at: string;
  scheduled_date?: string;
  urgency: 'routine' | 'urgent' | 'stat';
  notes?: string;
}

export interface PreparationRequirements {
  fasting_required: boolean;
  fasting_duration?: string;
  medications_to_stop?: string[];
  special_instructions?: string[];
}

export interface DiagnosticTestsData {
  selected_tests: SelectedDiagnosticTest[];
  preparation_requirements: Record<string, PreparationRequirements>;
  scheduling_notes: string;
}

// Component Props
export interface DiagnosticTestsSectionProps {
  appointmentId: string;
  patientId: string;
  doctorId: string;
  isOpen: boolean;
  onClose: () => void;
  previousSectionsData?: {
    diagnosis?: any;
    findings?: any;
    investigations?: any;
  };
  onDataChange?: (data: DiagnosticTestsData) => void;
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
    available_tests: DiagnosticTest[];
    preparation_requirements: Record<string, PreparationRequirements>;
    doctor_preferences: {
      commonly_ordered_tests: string[];
    };
  };
}

export interface SaveSectionStateRequest {
  appointment_id: string;
  patient_id: string;
  diagnostic_tests_data: DiagnosticTestsData;
  timestamp: string;
}
