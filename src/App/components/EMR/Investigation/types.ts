// Investigation Types and Interfaces

export interface Investigation {
  id: string;
  label: string;
  category: string;
  cost_estimate?: string;
  preparation_required?: string;
  turnaround_time?: string;
}

export interface SelectedInvestigation extends Investigation {
  selected_at: string;
  urgency: 'routine' | 'urgent' | 'stat';
  notes?: string;
  reason: string;
}

export interface InvestigationCategory {
  id: string;
  name: string;
  investigations: Investigation[];
  order: number;
}

export interface MLInvestigationSuggestion {
  id: string;
  label: string;
  category: string;
  confidence: number;
  reason: string;
  based_on: {
    diagnosis: string[];
    complaints: string[];
    findings: string[];
  };
  urgency: 'routine' | 'urgent' | 'stat';
  priority_score: number;
}

export interface CostEstimation {
  total_cost: string;
  insurance_coverage: string;
  patient_responsibility: string;
  breakdown: {
    investigation: string;
    cost: string;
    insurance: string;
  }[];
}

export interface InvestigationData {
  selected_investigations: SelectedInvestigation[];
  cost_estimation?: CostEstimation;
  clinical_notes: string;
}

// Component Props
export interface InvestigationSectionProps {
  appointmentId: string;
  patientId: string;
  doctorId: string;
  isOpen: boolean;
  onClose: () => void;
  previousSectionsData?: {
    diagnosis?: any;
    complaints?: any;
    findings?: any;
    medicalHistory?: any;
  };
  onDataChange?: (data: InvestigationData) => void;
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
    categories: InvestigationCategory[];
    ml_suggestions: MLInvestigationSuggestion[];
    cost_estimates: Record<string, string>;
    doctor_preferences: {
      commonly_ordered: string[];
      recent_investigations: string[];
    };
  };
}

export interface SaveSectionStateRequest {
  appointment_id: string;
  patient_id: string;
  investigation_data: InvestigationData;
  timestamp: string;
}

export interface InvestigationsIntelligentSearchRequest {
  query: string;
  context?: {
    diagnosis?: string[];
    complaints?: string[];
    patient_age?: number | null;
    urgency_level?: string;
  };
  limit?: number;
}

export interface InvestigationsIntelligentSearchResponse {
  success: boolean;
  data: {
    results?: Array<Record<string, any>>;
    guideline_recommendations?: string[];
    search_duration_ms?: number;
    total_results?: number;
  };
}
