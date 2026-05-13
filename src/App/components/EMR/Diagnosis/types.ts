// Diagnosis Types and Interfaces

export interface Diagnosis {
  id: string;
  label: string;
  icd10_code?: string;
  category: 'primary' | 'secondary' | 'differential';
  type: 'confirmed' | 'provisional' | 'suspected';
  certainty_level: 'high' | 'moderate' | 'low';
}

export interface SelectedDiagnosis extends Diagnosis {
  selected_at: string;
  notes?: string;
  differential_rank?: number;
}

export interface DiagnosisItem {
  id: string;
  label: string;
  icd10_code?: string;
  synonyms: string[];
  common_criteria: string[];
  category: string;
}

export interface ICD10Code {
  code: string;
  description: string;
  chapter: string;
}

export interface MLDiagnosisSuggestion {
  id: string;
  label: string;
  icd10_code?: string;
  confidence: number;
  reason: string;
  based_on: {
    symptoms: string[];
    findings: string[];
    history: string[];
  };
  supporting_evidence: string[];
  contradicting_evidence: string[];
  urgency: 'high' | 'medium' | 'low';
  suggested_tests: string[];
}

export interface DifferentialDiagnosis {
  rank: number;
  diagnosis: SelectedDiagnosis;
  probability: number;
  supporting_factors: string[];
  against_factors: string[];
  tests_to_confirm: string[];
}

export interface DiagnosisGroup {
  id: string;
  name: string;
  diagnoses: string[];
  usage_count: number;
}

export interface DiagnosisData {
  primary_diagnosis?: SelectedDiagnosis;
  differential_diagnoses: SelectedDiagnosis[];
  final_diagnoses: SelectedDiagnosis[];
  notes: string;
}

// Component Props
export interface DiagnosisSectionProps {
  appointmentId: string;
  patientId: string;
  doctorId: string;
  isOpen: boolean;
  onClose: () => void;
  previousSectionsData?: {
    complaints?: any;
    findings?: any;
    medicalHistory?: any;
  };
  onDataChange?: (data: DiagnosisData) => void;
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
    ml_suggestions: MLDiagnosisSuggestion[];
    differential_analysis: DifferentialDiagnosis[];
    icd10_codes: ICD10Code[];
    diagnosis_groups: DiagnosisGroup[];
    doctor_preferences: {
      commonly_used_diagnoses: string[];
      recent_diagnoses: string[];
    };
  };
}

export interface SaveSectionStateRequest {
  appointment_id: string;
  patient_id: string;
  diagnosis_data: DiagnosisData;
  timestamp: string;
}
