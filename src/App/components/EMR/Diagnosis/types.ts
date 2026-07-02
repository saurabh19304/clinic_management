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

export interface ClinicalAlert {
  type: 'warning' | 'info' | 'critical';
  message: string;
  urgency: 'low' | 'moderate' | 'high';
}

export interface ContextualDiagnosisSuggestion {
  id: string;
  label: string;
  icd10_code?: string;
  confidence: number;
  evidence?: string[];
  priority?: 'low' | 'medium' | 'high';
  category?: string;
  acuity?: 'acute' | 'chronic' | 'both';
  reason?: string;
  suggested_tests?: string[];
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

export interface DiagnosisContextualSuggestionsRequest {
  findings?: any[];
  complaints?: any[];
  medical_history?: any[];
  vital_signs?: Record<string, unknown>;
  patient_context?: Record<string, unknown>;
  previous_sections_data?: any;
}

export interface DiagnosisContextualSuggestionsResponse {
  success: boolean;
  data: {
    suggested_diagnoses: ContextualDiagnosisSuggestion[];
    differential_diagnoses?: Array<{
      diagnosis: string;
      probability?: string | number;
      reason?: string;
      recommended_tests?: string[];
      supporting_evidence?: string[];
      distinguishing_features?: string;
      icd10_code?: string;
      confidence?: number;
    }>;
    clinical_alerts?: ClinicalAlert[];
  };
}

export interface DiagnosisIntelligentSearchRequest {
  query: string;
  context?: {
    findings?: string[];
    complaints?: string[];
    medical_history?: string[];
    patient_age?: number | null;
    patient_gender?: string | null;
    specialty?: string | null;
  };
  limit?: number;
  include_evidence?: boolean;
}

export interface DiagnosisIntelligentSearchResponse {
  success: boolean;
  data: {
    results: Array<{
      id: string;
      label: string;
      icd10_code?: string;
      category?: string;
      relevance_score?: number;
      context_boost?: number;
      evidence_strength?: string;
      matching_symptoms?: string[];
      matching_findings?: string[];
      epidemiology?: string;
      red_flag?: boolean;
    }>;
    evidence_summary?: string[];
    search_duration_ms?: number;
  };
}

export interface DiagnosisDifferentialGeneratorRequest {
  primary_complaints?: string[];
  key_findings?: string[];
  medical_history?: string[];
  patient_context?: {
    age?: number | null;
    gender?: string | null;
    risk_factors?: string[];
  };
}

export interface DiagnosisDifferentialGeneratorResponse {
  success: boolean;
  data: {
    primary_diagnosis?: {
      diagnosis: string;
      probability?: string;
      confidence?: number;
      supporting_evidence?: string[];
      icd10_code?: string;
    };
    differential_diagnoses?: Array<{
      diagnosis: string;
      probability?: string;
      confidence?: number;
      supporting_evidence?: string[];
      distinguishing_features?: string;
      recommended_tests?: string[];
      icd10_code?: string;
    }>;
    cannot_miss_diagnoses?: Array<{
      diagnosis: string;
      reason?: string;
      key_differentiators?: string;
      urgent_tests?: string[];
    }>;
    recommended_workup?: Array<{
      test: string;
      priority?: string;
      purpose?: string;
    }>;
  };
}

export interface SaveSectionStateRequest {
  appointment_id: string;
  patient_id: string;
  diagnosis_data: DiagnosisData;
  timestamp: string;
}
