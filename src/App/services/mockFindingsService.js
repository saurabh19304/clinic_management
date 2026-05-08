// Mock Findings Service
// Simulates backend API for findings management as per backend requirements

const MOCK_DELAY = 300; // Simulate network delay

// Mock master catalog (finding_master_catalog table)
const MOCK_FINDING_MASTER_CATALOG = [
  { id: "fnd_001", label: "Pallor", category_id: "general", specialty: "general", severity_required: false },
  { id: "fnd_002", label: "Icterus/Jaundice", category_id: "gastrointestinal", specialty: "general", severity_required: true },
  { id: "fnd_003", label: "Cyanosis", category_id: "cardiovascular", specialty: "cardiology", severity_required: true },
  { id: "fnd_004", label: "Clubbing", category_id: "respiratory", specialty: "general", severity_required: false },
  { id: "fnd_005", label: "Edema", category_id: "cardiovascular", specialty: "cardiology", severity_required: true },
  { id: "fnd_006", label: "Lymphadenopathy", category_id: "general", specialty: "general", severity_required: false },
  { id: "fnd_007", label: "Fever", category_id: "general", specialty: "general", severity_required: true },
  { id: "fnd_008", label: "Weight Loss", category_id: "general", specialty: "general", severity_required: false },
  { id: "fnd_009", label: "Hepatomegaly", category_id: "gastrointestinal", specialty: "general", severity_required: false },
  { id: "fnd_010", label: "Splenomegaly", category_id: "gastrointestinal", specialty: "general", severity_required: false },
  { id: "fnd_011", label: "Thyroid enlargement", category_id: "endocrine", specialty: "general", severity_required: false },
  { id: "fnd_012", label: "Rales/Crepitations", category_id: "respiratory", specialty: "pulmonology", severity_required: false },
  { id: "fnd_013", label: "Wheezing", category_id: "respiratory", specialty: "pulmonology", severity_required: false },
  { id: "fnd_014", label: "Heart Murmur", category_id: "cardiovascular", specialty: "cardiology", severity_required: true },
  { id: "fnd_015", label: "Gallop Rhythm", category_id: "cardiovascular", specialty: "cardiology", severity_required: true },
  { id: "fnd_016", label: "Arrhythmia", category_id: "cardiovascular", specialty: "cardiology", severity_required: true },
  { id: "fnd_017", label: "Bradycardia", category_id: "cardiovascular", specialty: "cardiology", severity_required: true },
  { id: "fnd_018", label: "Tachycardia", category_id: "cardiovascular", specialty: "cardiology", severity_required: true },
  { id: "fnd_019", label: "Hypotension", category_id: "cardiovascular", specialty: "cardiology", severity_required: true },
  { id: "fnd_020", label: "Hypertension", category_id: "cardiovascular", specialty: "cardiology", severity_required: true }
];

// Mock categories
const MOCK_FINDING_CATEGORIES = [
  { id: "cardiovascular", name: "Cardiovascular", display_name: "Cardiovascular" },
  { id: "respiratory", name: "Respiratory", display_name: "Respiratory" },
  { id: "gastrointestinal", name: "Gastrointestinal", display_name: "Gastrointestinal" },
  { id: "neurological", name: "Neurological", display_name: "Neurological" },
  { id: "musculoskeletal", name: "Musculoskeletal", display_name: "Musculoskeletal" },
  { id: "general", name: "General", display_name: "General" },
  { id: "endocrine", name: "Endocrine", display_name: "Endocrine" }
];

// Mock doctor defaults (doctor_finding_defaults table)
const MOCK_DOCTOR_DEFAULTS = {
  "789": { // Cardiologist
    default_findings: [
      { id: "fnd_003", label: "Cyanosis", category_id: "cardiovascular" },
      { id: "fnd_005", label: "Edema", category_id: "cardiovascular" },
      { id: "fnd_014", label: "Heart Murmur", category_id: "cardiovascular" },
      { id: "fnd_015", label: "Gallop Rhythm", category_id: "cardiovascular" },
      { id: "fnd_016", label: "Arrhythmia", category_id: "cardiovascular" },
      { id: "fnd_017", label: "Bradycardia", category_id: "cardiovascular" },
      { id: "fnd_018", label: "Tachycardia", category_id: "cardiovascular" },
      { id: "fnd_019", label: "Hypotension", category_id: "cardiovascular" },
      { id: "fnd_020", label: "Hypertension", category_id: "cardiovascular" },
      { id: "fnd_001", label: "Pallor", category_id: "general" },
      { id: "fnd_007", label: "Fever", category_id: "general" },
      { id: "fnd_008", label: "Weight Loss", category_id: "general" }
    ],
    source: "specialty_defaults",
    updated_at: "2026-05-06T10:00:00Z"
  },
  "123": { // General Practitioner
    default_findings: [
      { id: "fnd_001", label: "Pallor", category_id: "general" },
      { id: "fnd_002", label: "Icterus/Jaundice", category_id: "gastrointestinal" },
      { id: "fnd_005", label: "Edema", category_id: "cardiovascular" },
      { id: "fnd_006", label: "Lymphadenopathy", category_id: "general" },
      { id: "fnd_007", label: "Fever", category_id: "general" },
      { id: "fnd_008", label: "Weight Loss", category_id: "general" },
      { id: "fnd_009", label: "Hepatomegaly", category_id: "gastrointestinal" },
      { id: "fnd_010", label: "Splenomegaly", category_id: "gastrointestinal" },
      { id: "fnd_011", label: "Thyroid enlargement", category_id: "endocrine" },
      { id: "fnd_012", label: "Rales/Crepitations", category_id: "respiratory" },
      { id: "fnd_013", label: "Wheezing", category_id: "respiratory" },
      { id: "fnd_014", label: "Heart Murmur", category_id: "cardiovascular" },
      { id: "fnd_018", label: "Tachycardia", category_id: "cardiovascular" }
    ],
    source: "specialty_defaults",
    updated_at: "2026-05-06T10:00:00Z"
  }
};

// Mock most used findings (simulated from usage log)
const MOCK_MOST_USED_FINDINGS = {
  "789": [
    { id: "fnd_005", label: "Edema", usage_count: 42 },
    { id: "fnd_014", label: "Heart Murmur", usage_count: 38 },
    { id: "fnd_018", label: "Tachycardia", usage_count: 35 },
    { id: "fnd_020", label: "Hypertension", usage_count: 32 },
    { id: "fnd_001", label: "Pallor", usage_count: 28 },
    { id: "fnd_007", label: "Fever", usage_count: 25 },
    { id: "fnd_003", label: "Cyanosis", usage_count: 22 },
    { id: "fnd_019", label: "Hypotension", usage_count: 20 }
  ],
  "123": [
    { id: "fnd_007", label: "Fever", usage_count: 48 },
    { id: "fnd_001", label: "Pallor", usage_count: 45 },
    { id: "fnd_005", label: "Edema", usage_count: 41 },
    { id: "fnd_002", label: "Icterus/Jaundice", usage_count: 38 },
    { id: "fnd_009", label: "Hepatomegaly", usage_count: 35 },
    { id: "fnd_006", label: "Lymphadenopathy", usage_count: 32 },
    { id: "fnd_008", label: "Weight Loss", usage_count: 29 },
    { id: "fnd_012", label: "Rales/Crepitations", usage_count: 26 }
  ]
};

// Mock service functions
export const mockFindingsService = {
  // Get doctor's default findings
  getFindingDefaults: async (doctorId) => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    
    const defaults = MOCK_DOCTOR_DEFAULTS[doctorId];
    if (!defaults) {
      // Return generic defaults for unknown doctors
      return {
        success: true,
        data: {
          default_findings: MOCK_FINDING_MASTER_CATALOG.slice(0, 12),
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

  // Get doctor's most used findings
  getMostUsedFindings: async (doctorId) => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    
    const mostUsed = MOCK_MOST_USED_FINDINGS[doctorId];
    if (!mostUsed) {
      return {
        success: true,
        data: {
          most_used: MOCK_FINDING_MASTER_CATALOG.slice(0, 8).map(finding => ({
            ...finding,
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

  // Get finding categories
  getFindingCategories: async (doctorId) => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    
    return {
      success: true,
      data: {
        categories: MOCK_FINDING_CATEGORIES
      }
    };
  },

  // Get findings by category with pagination
  getFindingsByCategory: async (doctorId, categoryId, options = {}) => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    
    const { limit = 20, offset = 0 } = options;
    const categoryFindings = MOCK_FINDING_MASTER_CATALOG.filter(
      finding => finding.category_id === categoryId
    );
    
    const paginatedFindings = categoryFindings.slice(offset, offset + limit);
    
    return {
      success: true,
      data: {
        findings: paginatedFindings,
        total: categoryFindings.length,
        has_more: offset + limit < categoryFindings.length
      }
    };
  },

  // Search findings (dedicated findings search, not symptoms)
  searchFindings: async (doctorId, query) => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    
    const searchResults = MOCK_FINDING_MASTER_CATALOG.filter(finding =>
      finding.label.toLowerCase().includes(query.toLowerCase())
    );
    
    return {
      success: true,
      data: {
        findings: searchResults,
        query: query
      }
    };
  },

  // Get all findings (for compatibility)
  getAllFindings: async (doctorId) => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    
    return {
      success: true,
      data: MOCK_FINDING_MASTER_CATALOG
    };
  },

  // Log finding usage for tracking most used
  logFindingUsage: async (doctorId, patientId, findingId, findingLabel, severity = null) => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    
    // In a real implementation, this would insert into finding_usage_log table
    console.log(`[Usage Log] Doctor ${doctorId} used finding "${findingLabel}" for patient ${patientId}`);
    
    return {
      success: true,
      data: { message: "Usage logged successfully" }
    };
  }
};

export default mockFindingsService;
