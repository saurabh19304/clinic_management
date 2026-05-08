// Mock Diagnosis Service
// Simulates backend API for diagnosis management as per backend requirements

const MOCK_DELAY = 300; // Simulate network delay

// Mock master catalog (diagnosis_master_catalog table)
const MOCK_DIAGNOSIS_MASTER_CATALOG = [
  { 
    id: "dx_001", 
    label: "Type 2 Diabetes", 
    category_id: "endocrine", 
    specialty: "general", 
    is_chronic: true,
    icd10_code: "E11.9",
    snomed_code: "44054006",
    description: "Type 2 diabetes mellitus without complications"
  },
  { 
    id: "dx_002", 
    label: "Hypertension", 
    category_id: "cardiovascular", 
    specialty: "cardiology", 
    is_chronic: true,
    icd10_code: "I10",
    snomed_code: "38341003",
    description: "Essential (primary) hypertension"
  },
  { 
    id: "dx_003", 
    label: "Anxiety Disorder", 
    category_id: "mental_health", 
    specialty: "psychiatry", 
    is_chronic: false,
    icd10_code: "F41.9",
    snomed_code: "197480006",
    description: "Anxiety disorder, unspecified"
  },
  { 
    id: "dx_004", 
    label: "Major Depressive Disorder", 
    category_id: "mental_health", 
    specialty: "psychiatry", 
    is_chronic: false,
    icd10_code: "F32.9",
    snomed_code: "35489007",
    description: "Major depressive disorder, single episode, unspecified"
  },
  { 
    id: "dx_005", 
    label: "Coronary Artery Disease", 
    category_id: "cardiovascular", 
    specialty: "cardiology", 
    is_chronic: true,
    icd10_code: "I25.1",
    snomed_code: "53741008",
    description: "Atherosclerotic heart disease of native coronary artery"
  },
  { 
    id: "dx_006", 
    label: "Heart Failure", 
    category_id: "cardiovascular", 
    specialty: "cardiology", 
    is_chronic: true,
    icd10_code: "I50.9",
    snomed_code: "84114007",
    description: "Heart failure, unspecified"
  },
  { 
    id: "dx_007", 
    label: "Chronic Kidney Disease", 
    category_id: "renal", 
    specialty: "nephrology", 
    is_chronic: true,
    icd10_code: "N18.9",
    snomed_code: "709444004",
    description: "Chronic kidney disease, unspecified"
  },
  { 
    id: "dx_008", 
    label: "COPD", 
    category_id: "respiratory", 
    specialty: "pulmonology", 
    is_chronic: true,
    icd10_code: "J44.9",
    snomed_code: "13645005",
    description: "Chronic obstructive pulmonary disease, unspecified"
  },
  { 
    id: "dx_009", 
    label: "Asthma", 
    category_id: "respiratory", 
    specialty: "pulmonology", 
    is_chronic: false,
    icd10_code: "J45.9",
    snomed_code: "195967001",
    description: "Asthma, unspecified"
  },
  { 
    id: "dx_010", 
    label: "Hyperlipidemia", 
    category_id: "cardiovascular", 
    specialty: "cardiology", 
    is_chronic: true,
    icd10_code: "E78.5",
    snomed_code: "55822004",
    description: "Hyperlipidemia, unspecified"
  },
  { 
    id: "dx_011", 
    label: "Gastroesophageal Reflux Disease", 
    category_id: "gastrointestinal", 
    specialty: "gastroenterology", 
    is_chronic: false,
    icd10_code: "K21.9",
    snomed_code: "302849004",
    description: "Gastro-esophageal reflux disease without esophagitis"
  },
  { 
    id: "dx_012", 
    label: "Osteoarthritis", 
    category_id: "musculoskeletal", 
    specialty: "orthopedics", 
    is_chronic: true,
    icd10_code: "M19.9",
    snomed_code: "396275006",
    description: "Osteoarthritis, unspecified site"
  },
  { 
    id: "dx_013", 
    label: "Rheumatoid Arthritis", 
    category_id: "musculoskeletal", 
    specialty: "rheumatology", 
    is_chronic: true,
    icd10_code: "M06.9",
    snomed_code: "69896004",
    description: "Rheumatoid arthritis, unspecified"
  },
  { 
    id: "dx_014", 
    label: "Thyroid Disorders", 
    category_id: "endocrine", 
    specialty: "endocrinology", 
    is_chronic: false,
    icd10_code: "E07.9",
    snomed_code: "414622006",
    description: "Thyroid disorder, unspecified"
  },
  { 
    id: "dx_015", 
    label: "Migraine", 
    category_id: "neurological", 
    specialty: "neurology", 
    is_chronic: false,
    icd10_code: "G43.9",
    snomed_code: "27343001",
    description: "Migraine, unspecified, not intractable"
  },
  { 
    id: "dx_016", 
    label: "Stroke", 
    category_id: "neurological", 
    specialty: "neurology", 
    is_chronic: false,
    icd10_code: "I63.9",
    snomed_code: "422504002",
    description: "Cerebral infarction, unspecified"
  },
  { 
    id: "dx_017", 
    label: "Pneumonia", 
    category_id: "respiratory", 
    specialty: "pulmonology", 
    is_chronic: false,
    icd10_code: "J18.9",
    snomed_code: "233604007",
    description: "Pneumonia, unspecified organism"
  },
  { 
    id: "dx_018", 
    label: "Urinary Tract Infection", 
    category_id: "urological", 
    specialty: "urology", 
    is_chronic: false,
    icd10_code: "N39.0",
    snomed_code: "52706002",
    description: "Urinary tract infection, site not specified"
  },
  { 
    id: "dx_019", 
    label: "Allergic Rhinitis", 
    category_id: "allergy", 
    specialty: "allergy", 
    is_chronic: false,
    icd10_code: "J30.9",
    snomed_code: "61582008",
    description: "Allergic rhinitis, cause unspecified"
  },
  { 
    id: "dx_020", 
    label: "Iron Deficiency Anemia", 
    category_id: "hematological", 
    specialty: "hematology", 
    is_chronic: false,
    icd10_code: "D50.9",
    snomed_code: "271737000",
    description: "Iron deficiency anemia, unspecified"
  }
];

// Mock categories
const MOCK_DIAGNOSIS_CATEGORIES = [
  { id: "cardiovascular", name: "Cardiovascular", display_name: "Cardiovascular" },
  { id: "respiratory", name: "Respiratory", display_name: "Respiratory" },
  { id: "gastrointestinal", name: "Gastrointestinal", display_name: "Gastrointestinal" },
  { id: "neurological", name: "Neurological", display_name: "Neurological" },
  { id: "musculoskeletal", name: "Musculoskeletal", display_name: "Musculoskeletal" },
  { id: "endocrine", name: "Endocrine", display_name: "Endocrine" },
  { id: "mental_health", name: "Mental Health", display_name: "Mental Health" },
  { id: "renal", name: "Renal", display_name: "Renal" },
  { id: "urological", name: "Urological", display_name: "Urological" },
  { id: "allergy", name: "Allergy", display_name: "Allergy" },
  { id: "hematological", name: "Hematological", display_name: "Hematological" }
];

// Mock doctor defaults (doctor_diagnosis_defaults table)
const MOCK_DOCTOR_DEFAULTS = {
  "789": { // Cardiologist
    default_diagnoses: [
      { id: "dx_002", label: "Hypertension", category_id: "cardiovascular", icd10_code: "I10" },
      { id: "dx_005", label: "Coronary Artery Disease", category_id: "cardiovascular", icd10_code: "I25.1" },
      { id: "dx_006", label: "Heart Failure", category_id: "cardiovascular", icd10_code: "I50.9" },
      { id: "dx_010", label: "Hyperlipidemia", category_id: "cardiovascular", icd10_code: "E78.5" },
      { id: "dx_001", label: "Type 2 Diabetes", category_id: "endocrine", icd10_code: "E11.9" },
      { id: "dx_007", label: "Chronic Kidney Disease", category_id: "renal", icd10_code: "N18.9" },
      { id: "dx_008", label: "COPD", category_id: "respiratory", icd10_code: "J44.9" },
      { id: "dx_016", label: "Stroke", category_id: "neurological", icd10_code: "I63.9" },
      { id: "dx_012", label: "Osteoarthritis", category_id: "musculoskeletal", icd10_code: "M19.9" },
      { id: "dx_003", label: "Anxiety Disorder", category_id: "mental_health", icd10_code: "F41.9" },
      { id: "dx_014", label: "Thyroid Disorders", category_id: "endocrine", icd10_code: "E07.9" },
      { id: "dx_015", label: "Migraine", category_id: "neurological", icd10_code: "G43.9" },
      { id: "dx_017", label: "Pneumonia", category_id: "respiratory", icd10_code: "J18.9" },
      { id: "dx_018", label: "Urinary Tract Infection", category_id: "urological", icd10_code: "N39.0" },
      { id: "dx_020", label: "Iron Deficiency Anemia", category_id: "hematological", icd10_code: "D50.9" }
    ],
    source: "specialty_defaults",
    updated_at: "2026-05-06T10:00:00Z"
  },
  "123": { // General Practitioner
    default_diagnoses: [
      { id: "dx_001", label: "Type 2 Diabetes", category_id: "endocrine", icd10_code: "E11.9" },
      { id: "dx_002", label: "Hypertension", category_id: "cardiovascular", icd10_code: "I10" },
      { id: "dx_003", label: "Anxiety Disorder", category_id: "mental_health", icd10_code: "F41.9" },
      { id: "dx_004", label: "Major Depressive Disorder", category_id: "mental_health", icd10_code: "F32.9" },
      { id: "dx_008", label: "COPD", category_id: "respiratory", icd10_code: "J44.9" },
      { id: "dx_009", label: "Asthma", category_id: "respiratory", icd10_code: "J45.9" },
      { id: "dx_010", label: "Hyperlipidemia", category_id: "cardiovascular", icd10_code: "E78.5" },
      { id: "dx_011", label: "Gastroesophageal Reflux Disease", category_id: "gastrointestinal", icd10_code: "K21.9" },
      { id: "dx_012", label: "Osteoarthritis", category_id: "musculoskeletal", icd10_code: "M19.9" },
      { id: "dx_014", label: "Thyroid Disorders", category_id: "endocrine", icd10_code: "E07.9" },
      { id: "dx_015", label: "Migraine", category_id: "neurological", icd10_code: "G43.9" },
      { id: "dx_017", label: "Pneumonia", category_id: "respiratory", icd10_code: "J18.9" },
      { id: "dx_018", label: "Urinary Tract Infection", category_id: "urological", icd10_code: "N39.0" },
      { id: "dx_019", label: "Allergic Rhinitis", category_id: "allergy", icd10_code: "J30.9" },
      { id: "dx_020", label: "Iron Deficiency Anemia", category_id: "hematological", icd10_code: "D50.9" }
    ],
    source: "specialty_defaults",
    updated_at: "2026-05-06T10:00:00Z"
  }
};

// Mock most used diagnoses (simulated from usage log)
const MOCK_MOST_USED_DIAGNOSES = {
  "789": [
    { id: "dx_002", label: "Hypertension", usage_count: 58, icd10_code: "I10" },
    { id: "dx_001", label: "Type 2 Diabetes", usage_count: 45, icd10_code: "E11.9" },
    { id: "dx_005", label: "Coronary Artery Disease", usage_count: 42, icd10_code: "I25.1" },
    { id: "dx_010", label: "Hyperlipidemia", usage_count: 38, icd10_code: "E78.5" },
    { id: "dx_006", label: "Heart Failure", usage_count: 35, icd10_code: "I50.9" },
    { id: "dx_008", label: "COPD", usage_count: 32, icd10_code: "J44.9" },
    { id: "dx_007", label: "Chronic Kidney Disease", usage_count: 28, icd10_code: "N18.9" },
    { id: "dx_012", label: "Osteoarthritis", usage_count: 25, icd10_code: "M19.9" }
  ],
  "123": [
    { id: "dx_001", label: "Type 2 Diabetes", usage_count: 52, icd10_code: "E11.9" },
    { id: "dx_002", label: "Hypertension", usage_count: 48, icd10_code: "I10" },
    { id: "dx_003", label: "Anxiety Disorder", usage_count: 41, icd10_code: "F41.9" },
    { id: "dx_008", label: "COPD", usage_count: 38, icd10_code: "J44.9" },
    { id: "dx_009", label: "Asthma", usage_count: 35, icd10_code: "J45.9" },
    { id: "dx_010", label: "Hyperlipidemia", usage_count: 32, icd10_code: "E78.5" },
    { id: "dx_011", label: "Gastroesophageal Reflux Disease", usage_count: 29, icd10_code: "K21.9" },
    { id: "dx_012", label: "Osteoarthritis", usage_count: 26, icd10_code: "M19.9" }
  ]
};

// Mock doctor tag lists (replacing localStorage)
const MOCK_DOCTOR_TAG_LISTS = {
  "789": [
    "Hypertension",
    "Type 2 Diabetes", 
    "Heart Failure",
    "Coronary Artery Disease",
    "Hyperlipidemia",
    "COPD",
    "Chronic Kidney Disease",
    "Stroke"
  ],
  "123": [
    "Type 2 Diabetes",
    "Hypertension",
    "Anxiety Disorder",
    "Major Depressive Disorder",
    "COPD",
    "Asthma",
    "Hyperlipidemia",
    "Osteoarthritis"
  ]
};

// Mock service functions
export const mockDiagnosisService = {
  // Get doctor's default diagnoses
  getDiagnosisDefaults: async (doctorId) => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    
    const defaults = MOCK_DOCTOR_DEFAULTS[doctorId];
    if (!defaults) {
      // Return generic defaults for unknown doctors
      return {
        success: true,
        data: {
          default_diagnoses: MOCK_DIAGNOSIS_MASTER_CATALOG.slice(0, 15),
          source: "generic_defaults",
          updated_at: new Date().toISOString()
        }
      };
    }
    
    return {
      success: true,
      data: defaults
    };
  },

  // Get doctor's most used diagnoses
  getMostUsedDiagnoses: async (doctorId) => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    
    const mostUsed = MOCK_MOST_USED_DIAGNOSES[doctorId];
    if (!mostUsed) {
      return {
        success: true,
        data: {
          most_used: MOCK_DIAGNOSIS_MASTER_CATALOG.slice(0, 8).map(diagnosis => ({
            ...diagnosis,
            usage_count: Math.floor(Math.random() * 20) + 5
          }))
        }
      };
    }
    
    return {
      success: true,
      data: {
        most_used: mostUsed
      }
    };
  },

  // Get diagnosis categories
  getDiagnosisCategories: async (doctorId) => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    
    return {
      success: true,
      data: {
        categories: MOCK_DIAGNOSIS_CATEGORIES
      }
    };
  },

  // Get diagnoses by category with pagination
  getDiagnosesByCategory: async (doctorId, categoryId, options = {}) => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    
    const { limit = 20, offset = 0 } = options;
    const categoryDiagnoses = MOCK_DIAGNOSIS_MASTER_CATALOG.filter(
      diagnosis => diagnosis.category_id === categoryId
    );
    
    const paginatedDiagnoses = categoryDiagnoses.slice(offset, offset + limit);
    
    return {
      success: true,
      data: {
        diagnoses: paginatedDiagnoses,
        total: categoryDiagnoses.length,
        has_more: offset + limit < categoryDiagnoses.length
      }
    };
  },

  // Search diagnoses (dedicated diagnosis search)
  searchDiagnoses: async (doctorId, query) => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    
    const searchResults = MOCK_DIAGNOSIS_MASTER_CATALOG.filter(diagnosis =>
      diagnosis.label.toLowerCase().includes(query.toLowerCase()) ||
      diagnosis.icd10_code.toLowerCase().includes(query.toLowerCase())
    );
    
    return {
      success: true,
      data: {
        diagnoses: searchResults,
        query: query
      }
    };
  },

  // Get doctor's tag list (replacing localStorage)
  getDiagnosisTagList: async (doctorId) => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    
    const tagList = MOCK_DOCTOR_TAG_LISTS[doctorId] || [];
    
    return {
      success: true,
      data: {
        tag_list: tagList
      }
    };
  },

  // Save doctor's tag list
  saveDiagnosisTagList: async (doctorId, tagList) => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    
    // Update mock data
    MOCK_DOCTOR_TAG_LISTS[doctorId] = tagList;
    
    return {
      success: true,
      data: {
        message: "Tag list saved successfully",
        tag_list: tagList
      }
    };
  },

  // Get all diagnoses (for compatibility)
  getAllDiagnoses: async (doctorId) => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    
    return {
      success: true,
      data: MOCK_DIAGNOSIS_MASTER_CATALOG
    };
  },

  // Log diagnosis usage for tracking most used
  logDiagnosisUsage: async (doctorId, patientId, diagnosisId, diagnosisLabel, icd10Code = null) => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    
    // In a real implementation, this would insert into diagnosis_usage_log table
    console.log(`[Usage Log] Doctor ${doctorId} used diagnosis "${diagnosisLabel}" (${icd10Code}) for patient ${patientId}`);
    
    return {
      success: true,
      data: { message: "Usage logged successfully" }
    };
  }
};

export default mockDiagnosisService;
