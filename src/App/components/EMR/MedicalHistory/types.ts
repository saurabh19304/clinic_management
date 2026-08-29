// Medical History Types and Interfaces

export interface MedicalHistoryItem {
  id: string;
  label: string;
  category: string;
}

export interface SelectedMedicalHistoryItem extends MedicalHistoryItem {
  selected_at: string;
  notes?: string;
}

export interface MedicalHistoryCategory {
  id: string;
  name: string;
  chips: MedicalHistoryChip[];
  order: number;
  hasSearch?: boolean;
  modalType?: string;
}

export interface MedicalHistoryChip {
  id: string;
  label: string;
  position: number;
}

export interface MedicalHistorySuggestion {
  id: string;
  label: string;
  category: string;
  relevance_score: number;
  reason: string;
  priority: 'high' | 'medium' | 'low';
  clinical_evidence: string;
  epidemiological_data?: {
    prevalence: number;
    risk_factors: string[];
  };
}

export interface QuickSuggestion {
  label: string;
  reason: string;
  confidence: number;
  supporting_guidelines?: string;
}

export interface MedicalHistoryConfig {
  default_categories: string[];
  auto_save: boolean;
  suggestion_limit: number;
  custom_categories: string[];
}

export interface SearchResult {
  id: string;
  label: string;
  category: string;
  relevance_score: number;
  context_reason: string;
}

export interface MedicalHistoryData {
  selected_items: SelectedMedicalHistoryItem[];
  custom_items: CustomMedicalHistoryItem[];
  clinical_notes: string;
}

export interface CustomMedicalHistoryItem {
  id: string;
  label: string;
  category: string;
  created_at: string;
}

export interface MLInsights {
  similar_patients: string;
  common_patterns: string;
  confidence_explanation: string;
  training_data_size: number;
}

export interface DoctorPreferences {
  most_used: string[];
  recent_categories: string[];
  pattern_analysis: string;
}

// Component Props Interfaces
export interface MedicalHistorySectionProps {
  appointmentId: string | number;
  patientId: string | number;
  doctorId: string | number;
  isOpen: boolean;
  onClose: () => void;
  previousSectionsData?: {
    vitalSigns?: any;
  };
  onDataChange?: (data: MedicalHistoryData) => void;
  onSelectChip?: (chip: any) => void;
  previewItems?: any[];
  onRemoveChip?: (chip: any) => void;
  onClearAll?: () => void;
  onCategoryClick?: (category: { id: string; name: string; modalType?: string }) => void;
  onPastHistory?: () => void;
  medicalHistorySaving?: boolean;
  selectedSymptoms?: any[];
  selectedDiagnosis?: any[];
}

export interface MedicalHistoryState {
  categories: MedicalHistoryCategory[];
  selectedItems: SelectedMedicalHistoryItem[];
  suggestions: MedicalHistorySuggestion[];
  quickSuggestions: QuickSuggestion[];
  searchQuery: string;
  searchResults: SearchResult[];
  isLoading: boolean;
  isSaving: boolean;
  lastSavedAt: Date | null;
  config: MedicalHistoryConfig | null;
  error: Error | null;
  clinicalNotes: string;
}

// API Request/Response Types
export interface OnSectionOpenRequest {
  patient_id: string;
  appointment_id: string;
  section_open_time?: string;
  previous_sections_data?: any;
  session_context?: {
    time_of_day: string;
    day_of_week: string;
    clinic_location: string;
  };
}

export interface OnSectionOpenResponse {
  success: boolean;
  data: {
    contextual_suggestions: MedicalHistorySuggestion[];
    quick_suggestions: QuickSuggestion[];
    doctor_preferences: DoctorPreferences;
    catalog_data: any;
    ml_insights: MLInsights;
  };
}

export interface SaveSectionStateRequest {
  appointment_id: string;
  patient_id: string;
  medical_history_data: MedicalHistoryData;
  timestamp: string;
}

export interface IntelligentSearchRequest {
  query: string;
  tab?: string;
  patient_id?: number | string;
  context?: {
    patient_age?: number;
    gender?: string;
    complaints?: string[];
  };
  limit?: number;
}

export interface IntelligentSearchResponse {
  query: string;
  tab_filter: string | null;
  results: {
    chip_id: string;
    chip_label: string;
    category_id: string;
    tab_label: string;
    relevance: number;
    ml_score: number | null;
    is_common: boolean;
  }[];
  total: number;
  ml_source: string;
}
