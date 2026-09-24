// Summary Types and Interfaces

export interface SummarySection {
  title: string;
  content: string;
  items: SummaryItem[];
  order: number;
}

export interface SummaryItem {
  id: string;
  label: string;
  value: string | number;
  category: string;
  severity?: 'normal' | 'abnormal' | 'critical';
  source_section: string;
}

export interface BillingCode {
  code: string;
  description: string;
  category: 'diagnosis' | 'procedure' | 'consultation';
  points: number;
  is_billable: boolean;
}

export interface QualityMetric {
  id: string;
  name: string;
  value: number;
  target: number;
  status: 'met' | 'not_met' | 'exceeded';
  description: string;
}

export interface MLFeedback {
  section: string;
  feedback_type: 'positive' | 'negative' | 'neutral';
  feedback_text: string;
  accuracy_rating?: number;
  usefulness_rating?: number;
  timestamp: string;
}

export interface ClinicalSummary {
  chief_complaint: string;
  diagnosis_summary: string;
  treatment_plan: string;
  follow_up_plan: string;
  patient_status: 'stable' | 'improving' | 'worsening' | 'critical';
  urgency: 'routine' | 'urgent' | 'emergency';
}

export interface SummaryData {
  sections: SummarySection[];
  clinical_summary: ClinicalSummary;
  billing_codes: BillingCode[];
  quality_metrics: QualityMetric[];
  ml_feedback: MLFeedback[];
  final_notes: string;
  is_complete: boolean;
}

// Component Props
export interface SummarySectionProps {
  appointmentId: string;
  patientId: string;
  doctorId: string;
  isOpen: boolean;
  onClose: () => void;
  previousSectionsData?: {
    medicalHistory?: any;
    vitalSigns?: any;
    complaints?: any;
    findings?: any;
    diagnosis?: any;
    medicines?: any;
    investigations?: any;
    advice?: any;
    followup?: any;
  };
  onDataChange?: (data: SummaryData) => void;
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
    generated_summary: SummarySection[];
    clinical_summary: ClinicalSummary;
    suggested_billing_codes: BillingCode[];
    quality_metrics: QualityMetric[];
    completeness_score: number;
    missing_sections: string[];
  };
}

export interface SaveSectionStateRequest {
  appointment_id: string | number;
  patient_id: string | number;
  summary_data: {
    manual_summary: any;
    ml_summary: string;
  };
}

export interface GenerateBillingCodesRequest {
  appointment_id: string;
  patient_id: string;
  clinical_data: any;
  doctor_id: string;
}

export interface GenerateBillingCodesResponse {
  success: boolean;
  data: {
    primary_codes: BillingCode[];
    secondary_codes: BillingCode[];
    total_points: number;
    estimated_revenue: string;
    compliance_notes: string[];
  };
}

export interface MLFeedbackRequest {
  appointment_id?: string | number | null;
  patient_id?: string | number | null;
  feedback_type: 'accepted' | 'modified' | 'rejected';
  ml_summary_text: string;
  rating?: number;
}

export interface GenerateDualSummaryRequest {
  patient_id: string;
  appointment_id: string;
  selected_sections?: string[];
}

export interface GenerateDualSummaryResponse {
  success: boolean;
  data: {
    manual_summary: any;
    ml_summary: string;
    quality_score: number;
    selected_sections: string[];
    generated_at: string;
  };
}

export interface QuickSuggestionsRequest {
  patient_id?: string;
  appointment_id?: string;
}

export interface QuickSuggestionsResponse {
  success: boolean;
  data: {
    recommended_sections: string[];
    suggestions: string[];
    quick_narrative: string;
  };
}
