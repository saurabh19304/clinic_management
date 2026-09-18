// Medicines Types and Interfaces

export interface Medicine {
  id: string;
  label: string;
  generic_name?: string;
  category: string;
  dosage_form: string;
  strength?: string;
}

export interface SelectedMedicine extends Medicine {
  selected_at: string;
  dosage: string;
  frequency: string;
  duration: string;
  route: string;
  instructions: string;
  quantity: number;
  is_prn: boolean;
  prn_reason?: string;
}

export interface MedicineSuggestion {
  id: string;
  label: string;
  generic_name?: string;
  category: string;
  priority: 'high' | 'medium' | 'low';
  confidence: number;
  reason: string;
  diagnosis_relevance: string[];
  dosage_form: string;
  standard_dosage: string;
  contraindications: string[];
  side_effects: string[];
  drug_interactions: string[];
  cost_estimate?: string;
}

export interface MedicineCombination {
  combination_name: string;
  medicines: string[];
  indication: string;
  benefits: string;
  monitoring_requirements: string[];
}

export interface SafetyAlert {
  type: 'interaction' | 'allergy' | 'contraindication' | 'dosage';
  severity: 'critical' | 'high' | 'moderate' | 'low';
  message: string;
  recommendation: string;
  affected_medicines: string[];
}

export interface DrugInteraction {
  medicine1: string;
  medicine2: string;
  severity: 'critical' | 'high' | 'moderate' | 'low';
  interaction_type: string;
  description: string;
  recommendation: string;
}

export interface MedicinesData {
  selected_medicines: SelectedMedicine[];
  custom_medicines: any[];
  medicine_combinations: MedicineCombination[];
  clinical_notes: string;
  total_cost_estimate?: string;
}

// Component Props
export interface MedicinesSectionProps {
  appointmentId: string;
  patientId: string;
  doctorId: string;
  isOpen: boolean;
  onClose: () => void;
  previousSectionsData?: {
    diagnosis?: any;
    findings?: any;
    medicalHistory?: any;
    vitalSigns?: any;
  };
  onDataChange?: (data: MedicinesData) => void;
}

// API Types
export interface ContextualSuggestionsRequest {
  patient_id: string;
  appointment_id: string;
  diagnosis: any[];
  findings: any[];
  complaints?: any[];
  medical_history?: any[];
  patient_context: {
    age: number;
    gender: string;
    weight?: number;
    allergies: string[];
    current_medications: string[];
    renal_function?: string;
  };
  vital_signs?: any;
}

export interface ContextualSuggestionsResponse {
  success: boolean;
  data: {
    suggested_medicines: MedicineSuggestion[];
    medicine_combinations: MedicineCombination[];
    safety_alerts: SafetyAlert[];
  };
}

export interface SaveSectionStateRequest {
  appointment_id: string;
  patient_id: string;
  medicines_data: MedicinesData;
  timestamp: string;
}

export interface DrugInteractionCheckRequest {
  patient_id?: string | number;
  medicines: Array<{
    id?: string;
    label?: string;
    drug_name?: string;
    composition_name?: string;
  }>;
  known_allergies?: string[];
  patient_context?: {
    age?: number;
    renal_function?: string;
    liver_function?: string;
    allergies?: string[];
  };
}

export interface DrugInteractionCheckResponse {
  success: boolean;
  has_warnings?: boolean;
  interactions?: Array<{
    severity: string;
    drugs_involved: string[];
    warning: string;
    recommendation: string;
  }>;
  allergy_conflicts?: Array<{
    drug_name: string;
    allergy: string;
    severity: string;
    warning: string;
    recommendation: string;
  }>;
  data?: {
    interactions?: DrugInteraction[];
    interaction_results?: any[];
    safety_assessment?: {
      overall_risk: string;
      monitoring_requirements: string[];
      contraindications: string[];
    };
    recommendations?: any[];
  };
}
