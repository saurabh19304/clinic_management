// Complaints Types and Interfaces

export interface Complaint {
  id: string;
  label: string;
  category: string;
  severity?: 'mild' | 'moderate' | 'severe';
  duration?: string;
  onset?: string;
  description?: string;
}

export interface SelectedComplaint extends Complaint {
  selected_at: string;
  custom_duration?: string;
  custom_notes?: string;
}

export interface ComplaintCategory {
  id: string;
  name: string;
  complaints: ComplaintItem[];
  order: number;
}

export interface ComplaintItem {
  id: string;
  label: string;
  position: number;
  common_durations: string[];
  typical_severities: string[];
}

export interface SymptomCluster {
  id: string;
  name: string;
  complaints: string[];
  associated_conditions: string[];
  suggested_investigations: string[];
}

export interface RedFlagAlert {
  complaint_id: string;
  complaint_label: string;
  severity: 'critical' | 'warning';
  message: string;
  suggested_actions: string[];
  urgency_level: 'immediate' | 'urgent' | 'routine';
}

export interface MLComplaintSuggestion {
  id: string;
  label: string;
  category: string;
  confidence: number;
  reason: string;
  based_on: string[];
  predicted_condition?: string;
  urgency: 'high' | 'medium' | 'low';
}

export interface ComplaintContextualSuggestion {
  id: string;
  label: string;
  reason: string;
  confidence: number;
  priority: 'high' | 'medium' | 'low';
  source?: string;
  category?: string;
}

export interface ComplaintPatternAnalysis {
  primary_pattern?: string;
  confidence?: number;
  clinical_significance?: 'high' | 'moderate' | 'low' | string;
  related_conditions?: string[];
}

export interface ComplaintRiskAssessment {
  cardiovascular_risk?: string;
  diabetes_complications?: string;
  overall_urgency?: string;
}

export interface DurationOption {
  label: string;
  value: string;
  common_for: string[];
}

export interface ComplaintsData {
  selected_complaints: SelectedComplaint[];
  chief_complaint?: string;
  history_notes: string;
}

// Component Props
export interface ComplaintsSectionProps {
  appointmentId: string;
  patientId: string;
  doctorId: string;
  isOpen: boolean;
  onClose: () => void;
  previousSectionsData?: {
    medicalHistory?: any;
    vitalSigns?: any;
  };
  onDataChange?: (data: ComplaintsData) => void;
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
    symptom_clusters: SymptomCluster[];
    ml_suggestions: MLComplaintSuggestion[];
    contextual_suggestions?: ComplaintContextualSuggestion[];
    red_flag_alerts: RedFlagAlert[];
    categories: ComplaintCategory[];
    doctor_preferences: {
      most_used_complaints: string[];
      common_clusters: string[];
    };
  };
}

export interface SaveSectionStateRequest {
  appointment_id: string;
  patient_id: string;
  complaints_data: ComplaintsData;
  timestamp: string;
}

export interface ComplaintContextualSuggestionsRequest {
  medical_history?: Array<Record<string, unknown>>;
  vital_signs?: Record<string, unknown>;
  patient_context?: Record<string, unknown>;
  current_complaints?: string[];
  previous_sections_data?: Record<string, unknown>;
}

export interface ComplaintContextualSuggestionsResponse {
  success: boolean;
  data: {
    suggested_complaints?: ComplaintContextualSuggestion[];
    red_flag_symptoms?: Array<{
      symptom: string;
      reason?: string;
      urgency?: string;
    }>;
    context_insights?: string[];
    quick_suggestions?: Array<{
      cluster: string;
      symptoms: string[];
      reason?: string;
    }>;
  };
}

export interface ComplaintIntelligentSearchRequest {
  query: string;
  context?: Record<string, unknown>;
  limit?: number;
  include_specialty_specific?: boolean;
}

export interface ComplaintIntelligentSearchResponse {
  success: boolean;
  data: {
    results?: Array<Record<string, unknown>>;
    suggestions?: string[];
    search_duration_ms?: number;
  };
}

export interface ComplaintPatternAnalysisRequest {
  complaints?: string[];
  medical_history?: string[];
  patient_context?: Record<string, unknown>;
}

export interface ComplaintPatternAnalysisResponse {
  success: boolean;
  data: {
    pattern_analysis?: ComplaintPatternAnalysis;
    risk_assessment?: ComplaintRiskAssessment;
    recommendations?: string[];
  };
}
