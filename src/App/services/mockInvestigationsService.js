// Mock Investigations Service
// Simulates backend API for investigations management as per backend requirements

const MOCK_DELAY = 300; // Simulate network delay

// Mock investigation master catalog (investigation_master_catalog table)
const MOCK_INVESTIGATION_MASTER_CATALOG = [
  {
    id: "cbc",
    name: "Complete Blood Count",
    category: "Hematology",
    parameters: [
      { id: "hemoglobin", name: "Hemoglobin", unit: "g/dL", ref_range: { male: "13.5-17.5", female: "12.0-15.5" } },
      { id: "wbc", name: "WBC Count", unit: "×10^9/L", ref_range: "4.0-11.0" },
      { id: "rbc", name: "RBC Count", unit: "×10^12/L", ref_range: { male: "4.5-5.9", female: "4.0-5.2" } },
      { id: "platelet", name: "Platelet Count", unit: "×10^9/L", ref_range: "150-450" },
      { id: "mcv", name: "MCV", unit: "fL", ref_range: "80-100" },
      { id: "mch", name: "MCH", unit: "pg", ref_range: "27-33" },
      { id: "mchc", name: "MCHC", unit: "g/dL", ref_range: "32-36" }
    ],
    is_active: true,
    display_order: 1
  },
  {
    id: "rbs",
    name: "Random Blood Sugar",
    category: "Biochemistry",
    parameters: [
      { id: "glucose", name: "Glucose", unit: "mg/dL", ref_range: "70-140" }
    ],
    is_active: true,
    display_order: 2
  },
  {
    id: "fbs",
    name: "Fasting Blood Sugar",
    category: "Biochemistry",
    parameters: [
      { id: "glucose", name: "Glucose", unit: "mg/dL", ref_range: "70-100" }
    ],
    is_active: true,
    display_order: 3
  },
  {
    id: "ppbs",
    name: "Post Prandial Blood Sugar",
    category: "Biochemistry",
    parameters: [
      { id: "glucose", name: "Glucose", unit: "mg/dL", ref_range: "<140" }
    ],
    is_active: true,
    display_order: 4
  },
  {
    id: "hba1c",
    name: "HbA1c",
    category: "Biochemistry",
    parameters: [
      { id: "hba1c", name: "HbA1c", unit: "%", ref_range: "<5.7" }
    ],
    is_active: true,
    display_order: 5
  },
  {
    id: "lft",
    name: "Liver Function Test",
    category: "Biochemistry",
    parameters: [
      { id: "sgot", name: "SGOT (AST)", unit: "U/L", ref_range: "0-40" },
      { id: "sgpt", name: "SGPT (ALT)", unit: "U/L", ref_range: "0-40" },
      { id: "alp", name: "Alkaline Phosphatase", unit: "U/L", ref_range: "40-129" },
      { id: "ggt", name: "GGT", unit: "U/L", ref_range: "0-51" },
      { id: "bilirubin_total", name: "Total Bilirubin", unit: "mg/dL", ref_range: "0.3-1.2" },
      { id: "bilirubin_direct", name: "Direct Bilirubin", unit: "mg/dL", ref_range: "0.0-0.3" },
      { id: "albumin", name: "Albumin", unit: "g/dL", ref_range: "3.5-5.5" }
    ],
    is_active: true,
    display_order: 6
  },
  {
    id: "kft",
    name: "Kidney Function Test",
    category: "Biochemistry",
    parameters: [
      { id: "urea", name: "Urea", unit: "mg/dL", ref_range: "15-45" },
      { id: "creatinine", name: "Creatinine", unit: "mg/dL", ref_range: "0.6-1.2" },
      { id: "uric_acid", name: "Uric Acid", unit: "mg/dL", ref_range: "3.5-7.2" },
      { id: "electrolytes_na", name: "Sodium", unit: "mmol/L", ref_range: "135-145" },
      { id: "electrolytes_k", name: "Potassium", unit: "mmol/L", ref_range: "3.5-5.1" }
    ],
    is_active: true,
    display_order: 7
  },
  {
    id: "lipid_profile",
    name: "Lipid Profile",
    category: "Biochemistry",
    parameters: [
      { id: "cholesterol_total", name: "Total Cholesterol", unit: "mg/dL", ref_range: "<200" },
      { id: "cholesterol_ldl", name: "LDL Cholesterol", unit: "mg/dL", ref_range: "<100" },
      { id: "cholesterol_hdl", name: "HDL Cholesterol", unit: "mg/dL", ref_range: ">40" },
      { id: "triglycerides", name: "Triglycerides", unit: "mg/dL", ref_range: "<150" }
    ],
    is_active: true,
    display_order: 8
  },
  {
    id: "tsh",
    name: "TSH",
    category: "Endocrinology",
    parameters: [
      { id: "tsh", name: "TSH", unit: "mIU/L", ref_range: "0.4-4.0" }
    ],
    is_active: true,
    display_order: 9
  },
  {
    id: "urine_rm",
    name: "Urine Routine & Microscopy",
    category: "Pathology",
    parameters: [
      { id: "color", name: "Color", unit: "", ref_range: "Pale Yellow" },
      { id: "appearance", name: "Appearance", unit: "", ref_range: "Clear" },
      { id: "ph", name: "pH", unit: "", ref_range: "4.5-8.0" },
      { id: "specific_gravity", name: "Specific Gravity", unit: "", ref_range: "1.003-1.035" },
      { id: "protein", name: "Protein", unit: "", ref_range: "Negative" },
      { id: "glucose", name: "Glucose", unit: "", ref_range: "Negative" },
      { id: "ketones", name: "Ketones", unit: "", ref_range: "Negative" },
      { id: "bilirubin", name: "Bilirubin", unit: "", ref_range: "Negative" },
      { id: "blood", name: "Blood", unit: "", ref_range: "Negative" },
      { id: "pus_cells", name: "Pus Cells", unit: "/HPF", ref_range: "<5" },
      { id: "rbc", name: "RBC", unit: "/HPF", ref_range: "<3" },
      { id: "epithelial_cells", name: "Epithelial Cells", unit: "/HPF", ref_range: "<5" },
      { id: "casts", name: "Casts", unit: "/LPF", ref_range: "None" },
      { id: "crystals", name: "Crystals", unit: "/LPF", ref_range: "None" },
      { id: "bacteria", name: "Bacteria", unit: "", ref_range: "None" }
    ],
    is_active: true,
    display_order: 10
  },
  {
    id: "ecg",
    name: "ECG",
    category: "Cardiology",
    parameters: [
      { id: "rhythm", name: "Rhythm", unit: "", ref_range: "Sinus Rhythm" },
      { id: "rate", name: "Heart Rate", unit: "bpm", ref_range: "60-100" },
      { id: "axis", name: "Axis", unit: "degrees", ref_range: "-30 to +90" },
      { id: "interpretation", name: "Interpretation", unit: "", ref_range: "Normal" }
    ],
    is_active: true,
    display_order: 11
  },
  {
    id: "chest_xray",
    name: "Chest X-Ray",
    category: "Radiology",
    parameters: [
      { id: "lungs", name: "Lungs", unit: "", ref_range: "Clear" },
      { id: "heart", name: "Heart", unit: "", ref_range: "Normal size and contour" },
      { id: "mediastinum", name: "Mediastinum", unit: "", ref_range: "No widening" },
      { id: "pleura", name: "Pleura", unit: "", ref_range: "No effusion" },
      { id: "bones", name: "Bones", unit: "", ref_range: "No acute abnormality" },
      { id: "impression", name: "Impression", unit: "", ref_range: "Normal study" }
    ],
    is_active: true,
    display_order: 12
  },
  {
    id: "usg_abdomen",
    name: "USG Abdomen",
    category: "Radiology",
    parameters: [
      { id: "liver", name: "Liver", unit: "", ref_range: "Normal size, echotexture" },
      { id: "gallbladder", name: "Gallbladder", unit: "", ref_range: "Normal wall thickness, no stones" },
      { id: "bile_duct", name: "Bile Duct", unit: "", ref_range: "Not dilated" },
      { id: "pancreas", name: "Pancreas", unit: "", ref_range: "Normal size, echotexture" },
      { id: "spleen", name: "Spleen", unit: "", ref_range: "Normal size" },
      { id: "kidneys", name: "Kidneys", unit: "", ref_range: "Normal size, no hydronephrosis" },
      { id: "urinary_bladder", name: "Urinary Bladder", unit: "", ref_range: "Well distended, no wall thickening" },
      { id: "prostate", name: "Prostate", unit: "", ref_range: "Normal size" },
      { id: "uterus", name: "Uterus", unit: "", ref_range: "Normal size" },
      { id: "ovaries", name: "Ovaries", unit: "", ref_range: "Normal size" },
      { id: "impression", name: "Impression", unit: "", ref_range: "Normal study" }
    ],
    is_active: true,
    display_order: 13
  },
  {
    id: "vitamin_d",
    name: "Vitamin D",
    category: "Biochemistry",
    parameters: [
      { id: "vitamin_d", name: "25(OH) Vitamin D", unit: "ng/mL", ref_range: ">30" }
    ],
    is_active: true,
    display_order: 14
  },
  {
    id: "vitamin_b12",
    name: "Vitamin B12",
    category: "Biochemistry",
    parameters: [
      { id: "vitamin_b12", name: "Vitamin B12", unit: "pg/mL", ref_range: "200-900" }
    ],
    is_active: true,
    display_order: 15
  }
];

// Mock doctor investigation defaults
const MOCK_DOCTOR_INVESTIGATION_DEFAULTS = {
  "789": [ // Cardiologist
    "cbc", "rbs", "fbs", "lipid_profile", "kft", "lft", "ecg", "chest_xray"
  ],
  "123": [ // General Practitioner
    "cbc", "rbs", "fbs", "lft", "kft", "urine_rm", "vitamin_d", "vitamin_b12"
  ]
};

// Mock investigation categories
const MOCK_INVESTIGATION_CATEGORIES = [
  { id: "hematology", name: "Hematology", display_order: 1 },
  { id: "biochemistry", name: "Biochemistry", display_order: 2 },
  { id: "pathology", name: "Pathology", display_order: 3 },
  { id: "radiology", name: "Radiology", display_order: 4 },
  { id: "cardiology", name: "Cardiology", display_order: 5 },
  { id: "endocrinology", name: "Endocrinology", display_order: 6 }
];

// Mock investigation usage log
const MOCK_INVESTIGATION_USAGE_LOG = [];

// Mock service functions
export const mockInvestigationsService = {
  // Get investigation master catalog
  getInvestigationMasterCatalog: async () => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    
    return {
      success: true,
      data: {
        investigations: MOCK_INVESTIGATION_MASTER_CATALOG.filter(inv => inv.is_active)
          .sort((a, b) => a.display_order - b.display_order)
      }
    };
  },

  // Get doctor investigation defaults
  getInvestigationDefaults: async (doctorId) => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    
    const defaultInvestigationIds = MOCK_DOCTOR_INVESTIGATION_DEFAULTS[doctorId] || 
      MOCK_DOCTOR_INVESTIGATION_DEFAULTS["123"]; // Default to GP defaults
    
    const defaultInvestigations = MOCK_INVESTIGATION_MASTER_CATALOG.filter(inv => 
      defaultInvestigationIds.includes(inv.id)
    );
    
    return {
      success: true,
      data: {
        defaults: defaultInvestigations
      }
    };
  },

  // Get most used investigations
  getMostUsedInvestigations: async (doctorId) => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    
    // Simulate most used based on usage log
    const usageCounts = {};
    MOCK_INVESTIGATION_USAGE_LOG
      .filter(log => log.doctor_id === doctorId)
      .forEach(log => {
        usageCounts[log.investigation_id] = (usageCounts[log.investigation_id] || 0) + 1;
      });
    
    const mostUsedIds = Object.entries(usageCounts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 10)
      .map(([id]) => id);
    
    // If no usage data, return common investigations
    const commonInvestigations = mostUsedIds.length > 0 ? mostUsedIds : 
      ["cbc", "rbs", "fbs", "lft", "kft", "urine_rm"];
    
    const mostUsedInvestigations = MOCK_INVESTIGATION_MASTER_CATALOG.filter(inv => 
      commonInvestigations.includes(inv.id)
    );
    
    return {
      success: true,
      data: {
        most_used: mostUsedInvestigations
      }
    };
  },

  // Get investigation categories
  getInvestigationCategories: async () => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    
    return {
      success: true,
      data: {
        categories: MOCK_INVESTIGATION_CATEGORIES.sort((a, b) => a.display_order - b.display_order)
      }
    };
  },

  // Get investigations by category
  getInvestigationsByCategory: async (doctorId, categoryId, options = {}) => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    
    const { limit = 50, offset = 0 } = options;
    
    const categoryInvestigations = MOCK_INVESTIGATION_MASTER_CATALOG.filter(inv => 
      inv.category.toLowerCase() === categoryId.toLowerCase() && inv.is_active
    );
    
    const paginatedInvestigations = categoryInvestigations
      .sort((a, b) => a.display_order - b.display_order)
      .slice(offset, offset + limit);
    
    return {
      success: true,
      data: {
        investigations: paginatedInvestigations,
        total: categoryInvestigations.length,
        has_more: offset + limit < categoryInvestigations.length
      }
    };
  },

  // Search investigations
  searchInvestigations: async (doctorId, query, options = {}) => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    
    const { limit = 20, offset = 0 } = options;
    const searchQuery = query.toLowerCase().trim();
    
    if (!searchQuery || searchQuery.length < 2) {
      return {
        success: true,
        data: {
          investigations: [],
          total: 0,
          has_more: false
        }
      };
    }
    
    const searchResults = MOCK_INVESTIGATION_MASTER_CATALOG.filter(inv => 
      inv.is_active && (
        inv.name.toLowerCase().includes(searchQuery) ||
        inv.category.toLowerCase().includes(searchQuery) ||
        inv.parameters.some(param => 
          param.name.toLowerCase().includes(searchQuery)
        )
      )
    );
    
    const paginatedResults = searchResults
      .slice(offset, offset + limit);
    
    return {
      success: true,
      data: {
        investigations: paginatedResults,
        total: searchResults.length,
        has_more: offset + limit < searchResults.length
      }
    };
  },

  // Get patient investigation history
  getPatientInvestigationHistory: async (patientId, options = {}) => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    
    const { limit = 20, offset = 0 } = options;
    
    // Mock patient investigation history
    const mockHistory = [
      {
        id: "inv_001",
        patient_id: patientId,
        investigation_id: "cbc",
        investigation_name: "Complete Blood Count",
        status: "completed",
        ordered_date: "2024-01-15T10:30:00Z",
        completed_date: "2024-01-15T14:30:00Z",
        results: {
          hemoglobin: { value: 14.2, unit: "g/dL", is_abnormal: false },
          wbc: { value: 7.5, unit: "×10^9/L", is_abnormal: false },
          rbc: { value: 4.8, unit: "×10^12/L", is_abnormal: false },
          platelet: { value: 280, unit: "×10^9/L", is_abnormal: false }
        },
        notes: "Normal CBC"
      },
      {
        id: "inv_002",
        patient_id: patientId,
        investigation_id: "rbs",
        investigation_name: "Random Blood Sugar",
        status: "completed",
        ordered_date: "2024-01-15T10:30:00Z",
        completed_date: "2024-01-15T14:30:00Z",
        results: {
          glucose: { value: 125, unit: "mg/dL", is_abnormal: false }
        },
        notes: "Normal blood sugar"
      }
    ];
    
    const paginatedHistory = mockHistory.slice(offset, offset + limit);
    
    return {
      success: true,
      data: {
        history: paginatedHistory,
        total: mockHistory.length,
        has_more: offset + limit < mockHistory.length
      }
    };
  },

  // Log investigation usage
  logInvestigationUsage: async (doctorId, patientId, investigationId, investigationName) => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    
    // Add to usage log
    MOCK_INVESTIGATION_USAGE_LOG.push({
      id: `usage_${Date.now()}`,
      doctor_id: doctorId,
      patient_id: patientId,
      investigation_id: investigationId,
      investigation_name: investigationName,
      created_at: new Date().toISOString()
    });
    
    return {
      success: true,
      data: {
        message: "Investigation usage logged successfully"
      }
    };
  },

  // Save investigation results
  saveInvestigationResults: async (investigationData) => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    
    const {
      id,
      patient_id,
      investigation_id,
      investigation_name,
      status,
      results,
      notes,
      doctor_id
    } = investigationData;
    
    // Log usage when status changes to completed
    if (status === "completed") {
      await mockInvestigationsService.logInvestigationUsage(
        doctor_id,
        patient_id,
        investigation_id,
        investigation_name
      );
    }
    
    return {
      success: true,
      data: {
        message: "Investigation results saved successfully",
        investigation: {
          id: id || `inv_${Date.now()}`,
          patient_id,
          investigation_id,
          investigation_name,
          status,
          results,
          notes,
          ordered_date: new Date().toISOString(),
          completed_date: status === "completed" ? new Date().toISOString() : null
        }
      }
    };
  }
};

export default mockInvestigationsService;
