// Mock Complaints Service
// Simulates backend API for complaints management as per backend requirements

const MOCK_DELAY = 300; // Simulate network delay

// Mock master catalog (complaint_master_catalog table)
const MOCK_COMPLAINT_MASTER_CATALOG = [
  { id: "comp_001", label: "Chest Pain", category_id: "cardiovascular", specialty: "cardiology", severity_required: true },
  { id: "comp_002", label: "Dizziness", category_id: "neurological", specialty: "general", severity_required: false },
  { id: "comp_003", label: "Edema", category_id: "cardiovascular", specialty: "cardiology", severity_required: false },
  { id: "comp_004", label: "Orthopnea", category_id: "cardiovascular", specialty: "cardiology", severity_required: true },
  { id: "comp_005", label: "Palpitations", category_id: "cardiovascular", specialty: "cardiology", severity_required: false },
  { id: "comp_006", label: "Fever", category_id: "general", specialty: "general", severity_required: false },
  { id: "comp_007", label: "Fatigue", category_id: "general", specialty: "general", severity_required: false },
  { id: "comp_008", label: "Headache", category_id: "neurological", specialty: "general", severity_required: false },
  { id: "comp_009", label: "Cough", category_id: "respiratory", specialty: "general", severity_required: false },
  { id: "comp_010", label: "Shortness of Breath", category_id: "respiratory", specialty: "cardiology", severity_required: true },
  { id: "comp_011", label: "Nausea", category_id: "gastrointestinal", specialty: "general", severity_required: false },
  { id: "comp_012", label: "Vomiting", category_id: "gastrointestinal", specialty: "general", severity_required: false },
  { id: "comp_013", label: "Abdominal Pain", category_id: "gastrointestinal", specialty: "general", severity_required: true },
  { id: "comp_014", label: "Back Pain", category_id: "musculoskeletal", specialty: "general", severity_required: false },
  { id: "comp_015", label: "Joint Pain", category_id: "musculoskeletal", specialty: "general", severity_required: false },
  { id: "comp_016", label: "Weakness", category_id: "neurological", specialty: "general", severity_required: false },
  { id: "comp_017", label: "Numbness", category_id: "neurological", specialty: "general", severity_required: false },
  { id: "comp_018", label: "Tingling", category_id: "neurological", specialty: "general", severity_required: false },
  { id: "comp_019", label: "Loss of Appetite", category_id: "general", specialty: "general", severity_required: false },
  { id: "comp_020", label: "Weight Loss", category_id: "general", specialty: "general", severity_required: false }
];

// Mock categories
const MOCK_COMPLAINT_CATEGORIES = [
  { id: "cardiovascular", name: "Cardiovascular", display_name: "Cardiovascular" },
  { id: "neurological", name: "Neurological", display_name: "Neurological" },
  { id: "respiratory", name: "Respiratory", display_name: "Respiratory" },
  { id: "gastrointestinal", name: "Gastrointestinal", display_name: "Gastrointestinal" },
  { id: "musculoskeletal", name: "Musculoskeletal", display_name: "Musculoskeletal" },
  { id: "general", name: "General", display_name: "General" }
];

// Mock doctor defaults (doctor_complaint_defaults table)
const MOCK_DOCTOR_DEFAULTS = {
  "789": { // Cardiologist
    default_complaints: [
      { id: "comp_001", label: "Chest Pain", category_id: "cardiovascular" },
      { id: "comp_003", label: "Edema", category_id: "cardiovascular" },
      { id: "comp_004", label: "Orthopnea", category_id: "cardiovascular" },
      { id: "comp_005", label: "Palpitations", category_id: "cardiovascular" },
      { id: "comp_010", label: "Shortness of Breath", category_id: "respiratory" },
      { id: "comp_006", label: "Fever", category_id: "general" },
      { id: "comp_007", label: "Fatigue", category_id: "general" },
      { id: "comp_008", label: "Headache", category_id: "neurological" },
      { id: "comp_009", label: "Cough", category_id: "respiratory" },
      { id: "comp_011", label: "Nausea", category_id: "gastrointestinal" },
      { id: "comp_012", label: "Vomiting", category_id: "gastrointestinal" },
      { id: "comp_013", label: "Abdominal Pain", category_id: "gastrointestinal" },
      { id: "comp_014", label: "Back Pain", category_id: "musculoskeletal" },
      { id: "comp_015", label: "Joint Pain", category_id: "musculoskeletal" }
    ],
    source: "specialty_defaults",
    updated_at: "2026-05-06T10:00:00Z"
  },
  "123": { // General Practitioner
    default_complaints: [
      { id: "comp_006", label: "Fever", category_id: "general" },
      { id: "comp_007", label: "Fatigue", category_id: "general" },
      { id: "comp_008", label: "Headache", category_id: "neurological" },
      { id: "comp_009", label: "Cough", category_id: "respiratory" },
      { id: "comp_011", label: "Nausea", category_id: "gastrointestinal" },
      { id: "comp_012", label: "Vomiting", category_id: "gastrointestinal" },
      { id: "comp_013", label: "Abdominal Pain", category_id: "gastrointestinal" },
      { id: "comp_014", label: "Back Pain", category_id: "musculoskeletal" },
      { id: "comp_015", label: "Joint Pain", category_id: "musculoskeletal" },
      { id: "comp_002", label: "Dizziness", category_id: "neurological" },
      { id: "comp_016", label: "Weakness", category_id: "neurological" },
      { id: "comp_017", label: "Numbness", category_id: "neurological" },
      { id: "comp_018", label: "Tingling", category_id: "neurological" },
      { id: "comp_019", label: "Loss of Appetite", category_id: "general" },
      { id: "comp_020", label: "Weight Loss", category_id: "general" }
    ],
    source: "specialty_defaults",
    updated_at: "2026-05-06T10:00:00Z"
  }
};

// Mock most used complaints (simulated from usage log)
const MOCK_MOST_USED_COMPLAINTS = {
  "789": [
    { id: "comp_001", label: "Chest Pain", usage_count: 45 },
    { id: "comp_010", label: "Shortness of Breath", usage_count: 38 },
    { id: "comp_003", label: "Edema", usage_count: 32 },
    { id: "comp_005", label: "Palpitations", usage_count: 28 },
    { id: "comp_004", label: "Orthopnea", usage_count: 25 },
    { id: "comp_007", label: "Fatigue", usage_count: 22 },
    { id: "comp_006", label: "Fever", usage_count: 20 },
    { id: "comp_008", label: "Headache", usage_count: 18 }
  ],
  "123": [
    { id: "comp_006", label: "Fever", usage_count: 52 },
    { id: "comp_008", label: "Headache", usage_count: 48 },
    { id: "comp_013", label: "Abdominal Pain", usage_count: 41 },
    { id: "comp_009", label: "Cough", usage_count: 38 },
    { id: "comp_014", label: "Back Pain", usage_count: 35 },
    { id: "comp_007", label: "Fatigue", usage_count: 32 },
    { id: "comp_011", label: "Nausea", usage_count: 28 },
    { id: "comp_015", label: "Joint Pain", usage_count: 25 }
  ]
};

// Mock complaint groups
const MOCK_COMPLAINT_GROUPS = {
  "789": [
    { id: "grp_001", name: "Cardiac Emergency", complaints: ["Chest Pain", "Shortness of Breath", "Palpitations"], is_custom: false, sequence: 1 },
    { id: "grp_002", name: "Heart Failure", complaints: ["Edema", "Orthopnea", "Fatigue"], is_custom: false, sequence: 2 },
    { id: "grp_003", name: "Common Symptoms", complaints: ["Fever", "Headache", "Cough"], is_custom: true, sequence: 3 }
  ],
  "123": [
    { id: "grp_004", name: "Flu-like Symptoms", complaints: ["Fever", "Headache", "Fatigue", "Cough"], is_custom: false, sequence: 1 },
    { id: "grp_005", name: "GI Issues", complaints: ["Nausea", "Vomiting", "Abdominal Pain"], is_custom: false, sequence: 2 },
    { id: "grp_006", name: "Pain", complaints: ["Back Pain", "Joint Pain", "Headache"], is_custom: true, sequence: 3 }
  ]
};

// Mock service functions
export const mockComplaintsService = {
  // Get doctor's default complaints
  getComplaintDefaults: async (doctorId) => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    
    const defaults = MOCK_DOCTOR_DEFAULTS[doctorId];
    if (!defaults) {
      // Return generic defaults for unknown doctors
      return {
        success: true,
        data: {
          default_complaints: MOCK_COMPLAINT_MASTER_CATALOG.slice(0, 15),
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

  // Get doctor's most used complaints
  getMostUsedComplaints: async (doctorId) => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    
    const mostUsed = MOCK_MOST_USED_COMPLAINTS[doctorId];
    if (!mostUsed) {
      return {
        success: true,
        data: {
          most_used: MOCK_COMPLAINT_MASTER_CATALOG.slice(0, 8).map(comp => ({
            ...comp,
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

  // Get complaint categories
  getComplaintCategories: async (doctorId) => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    
    return {
      success: true,
      data: {
        categories: MOCK_COMPLAINT_CATEGORIES
      }
    };
  },

  // Get complaints by category
  getComplaintsByCategory: async (doctorId, categoryId, options = {}) => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    
    const { limit = 20, offset = 0 } = options;
    const categoryComplaints = MOCK_COMPLAINT_MASTER_CATALOG.filter(
      comp => comp.category_id === categoryId
    );
    
    const paginatedComplaints = categoryComplaints.slice(offset, offset + limit);
    
    return {
      success: true,
      data: {
        complaints: paginatedComplaints,
        total: categoryComplaints.length,
        has_more: offset + limit < categoryComplaints.length
      }
    };
  },

  // Get all complaints (existing endpoint)
  getAllComplaints: async (doctorId) => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    
    return {
      success: true,
      data: MOCK_COMPLAINT_MASTER_CATALOG
    };
  },

  // Search complaints
  searchComplaints: async (doctorId, query) => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    
    const searchResults = MOCK_COMPLAINT_MASTER_CATALOG.filter(comp =>
      comp.label.toLowerCase().includes(query.toLowerCase())
    );
    
    return {
      success: true,
      data: {
        complaints: searchResults,
        query: query
      }
    };
  },

  // Get complaint groups
  getComplaintGroups: async (doctorId) => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    
    const groups = MOCK_COMPLAINT_GROUPS[doctorId] || [];
    
    return {
      success: true,
      data: {
        groups: groups
      }
    };
  },

  // Create complaint group
  createComplaintGroup: async (doctorId, groupData) => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    
    const newGroup = {
      id: `grp_${Date.now()}`,
      name: groupData.name,
      complaints: groupData.complaints || [],
      is_custom: true,
      sequence: (MOCK_COMPLAINT_GROUPS[doctorId]?.length || 0) + 1,
      created_at: new Date().toISOString()
    };
    
    if (!MOCK_COMPLAINT_GROUPS[doctorId]) {
      MOCK_COMPLAINT_GROUPS[doctorId] = [];
    }
    MOCK_COMPLAINT_GROUPS[doctorId].push(newGroup);
    
    return {
      success: true,
      data: newGroup
    };
  },

  // Update complaint group
  updateComplaintGroup: async (doctorId, groupId, groupData) => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    
    const groups = MOCK_COMPLAINT_GROUPS[doctorId] || [];
    const groupIndex = groups.findIndex(g => g.id === groupId);
    
    if (groupIndex === -1) {
      return {
        success: false,
        error: "Group not found"
      };
    }
    
    groups[groupIndex] = {
      ...groups[groupIndex],
      ...groupData,
      updated_at: new Date().toISOString()
    };
    
    return {
      success: true,
      data: groups[groupIndex]
    };
  },

  // Delete complaint group
  deleteComplaintGroup: async (doctorId, groupId) => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    
    const groups = MOCK_COMPLAINT_GROUPS[doctorId] || [];
    const groupIndex = groups.findIndex(g => g.id === groupId);
    
    if (groupIndex === -1) {
      return {
        success: false,
        error: "Group not found"
      };
    }
    
    groups.splice(groupIndex, 1);
    
    return {
      success: true,
      data: { message: "Group deleted successfully" }
    };
  },

  // Log complaint usage (for tracking most used)
  logComplaintUsage: async (doctorId, patientId, complaintId, complaintLabel, severity = null) => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    
    // In a real implementation, this would insert into complaint_usage_log table
    console.log(`[Usage Log] Doctor ${doctorId} used complaint "${complaintLabel}" for patient ${patientId}`);
    
    return {
      success: true,
      data: { message: "Usage logged successfully" }
    };
  }
};

export default mockComplaintsService;
