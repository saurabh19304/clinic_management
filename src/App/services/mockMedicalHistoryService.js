// Mock Medical History Service
// Temporary service to replace hardcoded data while backend APIs are being developed

const MOCK_DELAY = 300; // Simulate network delay

// Mock categories
const MOCK_CATEGORIES = [
  {
    id: 1,
    name: 'medical_problems',
    display_name: 'Medical Problems',
    icon: 'stethoscope',
    description: 'Current and past medical conditions'
  },
  {
    id: 2,
    name: 'surgical_history',
    display_name: 'Surgical History',
    icon: 'scissors',
    description: 'Previous surgical procedures'
  },
  {
    id: 3,
    name: 'family_history',
    display_name: 'Family History',
    icon: 'users',
    description: 'Family medical conditions'
  },
  {
    id: 4,
    name: 'lifestyle',
    display_name: 'Life Style',
    icon: 'heart',
    description: 'Lifestyle factors affecting health'
  },
  {
    id: 5,
    name: 'risk_factors',
    display_name: 'Risk Factors',
    icon: 'exclamation',
    description: 'Risk factors for various conditions'
  },
  {
    id: 6,
    name: 'allergies',
    display_name: 'Allergic Information',
    icon: 'allergies',
    description: 'Known allergies and reactions'
  },
  {
    id: 7,
    name: 'procedures',
    display_name: 'Procedure',
    icon: 'medical-procedures',
    description: 'Medical procedures and tests'
  },
  {
    id: 8,
    name: 'other_history',
    display_name: 'Other Medical History',
    icon: 'other',
    description: 'Other relevant medical information'
  }
];

// Mock medical history items - add label property for UI compatibility
const MOCK_ITEMS = [
  // Medical Problems
  { id: 1, category_id: 1, text: 'Diabetes Mellitus', label: 'Diabetes Mellitus', description: 'Diabetes Mellitus - Medical Problems', usage_count: 45 },
  { id: 2, category_id: 1, text: 'Hypertension', label: 'Hypertension', description: 'Hypertension - Medical Problems', usage_count: 38 },
  { id: 3, category_id: 1, text: 'Asthma', label: 'Asthma', description: 'Asthma - Medical Problems', usage_count: 22 },
  { id: 4, category_id: 1, text: 'COPD', label: 'COPD', description: 'COPD - Medical Problems', usage_count: 15 },
  { id: 5, category_id: 1, text: 'CAD', label: 'CAD', description: 'CAD - Medical Problems', usage_count: 28 },
  { id: 6, category_id: 1, text: 'CHF', label: 'CHF', description: 'CHF - Medical Problems', usage_count: 18 },
  { id: 7, category_id: 1, text: 'Atrial Fibrillation', label: 'Atrial Fibrillation', description: 'Atrial Fibrillation - Medical Problems', usage_count: 12 },
  { id: 8, category_id: 1, text: 'Stroke', label: 'Stroke', description: 'Stroke - Medical Problems', usage_count: 20 },
  { id: 9, category_id: 1, text: 'Chronic Kidney Disease', label: 'Chronic Kidney Disease', description: 'Chronic Kidney Disease - Medical Problems', usage_count: 14 },
  { id: 10, category_id: 1, text: 'Liver Cirrhosis', label: 'Liver Cirrhosis', description: 'Liver Cirrhosis - Medical Problems', usage_count: 8 },

  // Surgical History
  { id: 11, category_id: 2, text: 'Appendectomy', label: 'Appendectomy', description: 'Appendectomy - Surgical History', usage_count: 25 },
  { id: 12, category_id: 2, text: 'Cholecystectomy', label: 'Cholecystectomy', description: 'Cholecystectomy - Surgical History', usage_count: 18 },
  { id: 13, category_id: 2, text: 'Hernia Repair', label: 'Hernia Repair', description: 'Hernia Repair - Surgical History', usage_count: 15 },
  { id: 14, category_id: 2, text: 'C-section', label: 'C-section', description: 'C-section - Surgical History', usage_count: 20 },
  { id: 15, category_id: 2, text: 'Hysterectomy', label: 'Hysterectomy', description: 'Hysterectomy - Surgical History', usage_count: 12 },
  { id: 16, category_id: 2, text: 'Prostatectomy', label: 'Prostatectomy', description: 'Prostatectomy - Surgical History', usage_count: 8 },
  { id: 17, category_id: 2, text: 'Cardiac Surgery', label: 'Cardiac Surgery', description: 'Cardiac Surgery - Surgical History', usage_count: 10 },
  { id: 18, category_id: 2, text: 'Bypass Surgery', label: 'Bypass Surgery', description: 'Bypass Surgery - Surgical History', usage_count: 14 },
  { id: 19, category_id: 2, text: 'Angioplasty', label: 'Angioplasty', description: 'Angioplasty - Surgical History', usage_count: 16 },
  { id: 20, category_id: 2, text: 'Pacemaker', label: 'Pacemaker', description: 'Pacemaker - Surgical History', usage_count: 6 },

  // Family History
  { id: 21, category_id: 3, text: 'Hypertension', label: 'Hypertension', description: 'Hypertension - Family History', usage_count: 32 },
  { id: 22, category_id: 3, text: 'Hypothyroidism', label: 'Hypothyroidism', description: 'Hypothyroidism - Family History', usage_count: 18 },
  { id: 23, category_id: 3, text: 'Hyperthyroidism', label: 'Hyperthyroidism', description: 'Hyperthyroidism - Family History', usage_count: 12 },
  { id: 24, category_id: 3, text: 'Diabetes', label: 'Diabetes', description: 'Diabetes - Family History', usage_count: 28 },
  { id: 25, category_id: 3, text: 'Heart Disease', label: 'Heart Disease', description: 'Heart Disease - Family History', usage_count: 24 },
  { id: 26, category_id: 3, text: 'Stroke', label: 'Stroke', description: 'Stroke - Family History', usage_count: 16 },
  { id: 27, category_id: 3, text: 'Cancer', label: 'Cancer', description: 'Cancer - Family History', usage_count: 20 },
  { id: 28, category_id: 3, text: 'Asthma', label: 'Asthma', description: 'Asthma - Family History', usage_count: 14 },
  { id: 29, category_id: 3, text: 'Obesity', label: 'Obesity', description: 'Obesity - Family History', usage_count: 22 },
  { id: 30, category_id: 3, text: 'Mental Illness', label: 'Mental Illness', description: 'Mental Illness - Family History', usage_count: 10 },

  // Lifestyle
  { id: 31, category_id: 4, text: 'Smoking', label: 'Smoking', description: 'Smoking - Life Style', usage_count: 35 },
  { id: 32, category_id: 4, text: 'Alcohol Consumption', label: 'Alcohol Consumption', description: 'Alcohol Consumption - Life Style', usage_count: 28 },
  { id: 33, category_id: 4, text: 'Drug Abuse', label: 'Drug Abuse', description: 'Drug Abuse - Life Style', usage_count: 8 },
  { id: 34, category_id: 4, text: 'Sedentary Lifestyle', label: 'Sedentary Lifestyle', description: 'Sedentary Lifestyle - Life Style', usage_count: 24 },
  { id: 35, category_id: 4, text: 'Unhealthy Diet', label: 'Unhealthy Diet', description: 'Unhealthy Diet - Life Style', usage_count: 20 },
  { id: 36, category_id: 4, text: 'Stress', label: 'Stress', description: 'Stress - Life Style', usage_count: 30 },
  { id: 37, category_id: 4, text: 'Lack of Sleep', label: 'Lack of Sleep', description: 'Lack of Sleep - Life Style', usage_count: 18 },
  { id: 38, category_id: 4, text: 'Obesity', label: 'Obesity', description: 'Obesity - Life Style', usage_count: 26 },
  { id: 39, category_id: 4, text: 'Physical Inactivity', label: 'Physical Inactivity', description: 'Physical Inactivity - Life Style', usage_count: 22 },
  { id: 40, category_id: 4, text: 'Occupational Hazards', label: 'Occupational Hazards', description: 'Occupational Hazards - Life Style', usage_count: 6 },

  // Risk Factors
  { id: 41, category_id: 5, text: 'Obesity', label: 'Obesity', description: 'Obesity - Risk Factors', usage_count: 30 },
  { id: 42, category_id: 5, text: 'Family History CAD', label: 'Family History CAD', description: 'Family History CAD - Risk Factors', usage_count: 25 },
  { id: 43, category_id: 5, text: 'Dyslipidemia', label: 'Dyslipidemia', description: 'Dyslipidemia - Risk Factors', usage_count: 20 },
  { id: 44, category_id: 5, text: 'Smoking', label: 'Smoking', description: 'Smoking - Risk Factors', usage_count: 32 },
  { id: 45, category_id: 5, text: 'Physical Inactivity', label: 'Physical Inactivity', description: 'Physical Inactivity - Risk Factors', usage_count: 24 },
  { id: 46, category_id: 5, text: 'Stress', label: 'Stress', description: 'Stress - Risk Factors', usage_count: 28 },
  { id: 47, category_id: 5, text: 'Occupational Risk', label: 'Occupational Risk', description: 'Occupational Risk - Risk Factors', usage_count: 8 },
  { id: 48, category_id: 5, text: 'Previous DVT', label: 'Previous DVT', description: 'Previous DVT - Risk Factors', usage_count: 10 },
  { id: 49, category_id: 5, text: 'Immobility', label: 'Immobility', description: 'Immobility - Risk Factors', usage_count: 12 },
  { id: 50, category_id: 5, text: 'Hormone Therapy', label: 'Hormone Therapy', description: 'Hormone Therapy - Risk Factors', usage_count: 6 },

  // Allergic Information
  { id: 51, category_id: 6, text: 'Penicillin', label: 'Penicillin', description: 'Penicillin - Allergic Information', usage_count: 22 },
  { id: 52, category_id: 6, text: 'Sulfonamides', label: 'Sulfonamides', description: 'Sulfonamides - Allergic Information', usage_count: 8 },
  { id: 53, category_id: 6, text: 'NSAIDs', label: 'NSAIDs', description: 'NSAIDs - Allergic Information', usage_count: 18 },
  { id: 54, category_id: 6, text: 'Aspirin', label: 'Aspirin', description: 'Aspirin - Allergic Information', usage_count: 12 },
  { id: 55, category_id: 6, text: 'Codeine', label: 'Codeine', description: 'Codeine - Allergic Information', usage_count: 6 },
  { id: 56, category_id: 6, text: 'Morphine', label: 'Morphine', description: 'Morphine - Allergic Information', usage_count: 4 },
  { id: 57, category_id: 6, text: 'Latex', label: 'Latex', description: 'Latex - Allergic Information', usage_count: 10 },
  { id: 58, category_id: 6, text: 'Pollen', label: 'Pollen', description: 'Pollen - Allergic Information', usage_count: 14 },
  { id: 59, category_id: 6, text: 'Dust Mites', label: 'Dust Mites', description: 'Dust Mites - Allergic Information', usage_count: 8 },
  { id: 60, category_id: 6, text: 'Animal Dander', label: 'Animal Dander', description: 'Animal Dander - Allergic Information', usage_count: 12 },

  // Procedures
  { id: 61, category_id: 7, text: 'Endoscopy', label: 'Endoscopy', description: 'Endoscopy - Procedure', usage_count: 20 },
  { id: 62, category_id: 7, text: 'Colonoscopy', label: 'Colonoscopy', description: 'Colonoscopy - Procedure', usage_count: 18 },
  { id: 63, category_id: 7, text: 'Bronchoscopy', label: 'Bronchoscopy', description: 'Bronchoscopy - Procedure', usage_count: 8 },
  { id: 64, category_id: 7, text: 'Gastroscopy', label: 'Gastroscopy', description: 'Gastroscopy - Procedure', usage_count: 12 },
  { id: 65, category_id: 7, text: 'Sigmoidoscopy', label: 'Sigmoidoscopy', description: 'Sigmoidoscopy - Procedure', usage_count: 6 },
  { id: 66, category_id: 7, text: 'Echocardiogram', label: 'Echocardiogram', description: 'Echocardiogram - Procedure', usage_count: 24 },
  { id: 67, category_id: 7, text: 'ECG', label: 'ECG', description: 'ECG - Procedure', usage_count: 30 },
  { id: 68, category_id: 7, text: 'EEG', label: 'EEG', description: 'EEG - Procedure', usage_count: 10 },
  { id: 69, category_id: 7, text: 'EMG', label: 'EMG', description: 'EMG - Procedure', usage_count: 4 },
  { id: 70, category_id: 7, text: 'Liver Biopsy', label: 'Liver Biopsy', description: 'Liver Biopsy - Procedure', usage_count: 6 },

  // Other Medical History
  { id: 71, category_id: 8, text: 'Blood Transfusion', label: 'Blood Transfusion', description: 'Blood Transfusion - Other Medical History', usage_count: 14 },
  { id: 72, category_id: 8, text: 'Hospitalization', label: 'Hospitalization', description: 'Hospitalization - Other Medical History', usage_count: 22 },
  { id: 73, category_id: 8, text: 'ICU Stay', label: 'ICU Stay', description: 'ICU Stay - Other Medical History', usage_count: 8 },
  { id: 74, category_id: 8, text: 'Fracture', label: 'Fracture', description: 'Fracture - Other Medical History', usage_count: 16 },
  { id: 75, category_id: 8, text: 'Accident', label: 'Accident', description: 'Accident - Other Medical History', usage_count: 12 },
  { id: 76, category_id: 8, text: 'Trauma', label: 'Trauma', description: 'Trauma - Other Medical History', usage_count: 10 },
  { id: 77, category_id: 8, text: 'Psychiatric Admission', label: 'Psychiatric Admission', description: 'Psychiatric Admission - Other Medical History', usage_count: 4 },
  { id: 78, category_id: 8, text: 'Rehabilitation', label: 'Rehabilitation', description: 'Rehabilitation - Other Medical History', usage_count: 6 },
  { id: 79, category_id: 8, text: 'Physical Therapy', label: 'Physical Therapy', description: 'Physical Therapy - Other Medical History', usage_count: 18 },
  { id: 80, category_id: 8, text: 'Occupational Therapy', label: 'Occupational Therapy', description: 'Occupational Therapy - Other Medical History', usage_count: 8 }
];

// Mock most used items - add label property for UI compatibility
const MOCK_MOST_USED = [
  { id: 1, category_id: 1, text: 'Diabetes Mellitus', label: 'Diabetes Mellitus', description: 'Diabetes Mellitus - Medical Problems', usage_count: 45 },
  { id: 2, category_id: 1, text: 'Hypertension', label: 'Hypertension', description: 'Hypertension - Medical Problems', usage_count: 38 },
  { id: 31, category_id: 4, text: 'Smoking', label: 'Smoking', description: 'Smoking - Life Style', usage_count: 35 },
  { id: 44, category_id: 5, text: 'Smoking', label: 'Smoking', description: 'Smoking - Risk Factors', usage_count: 32 },
  { id: 21, category_id: 3, text: 'Hypertension', label: 'Hypertension', description: 'Hypertension - Family History', usage_count: 32 },
  { id: 36, category_id: 4, text: 'Stress', label: 'Stress', description: 'Stress - Life Style', usage_count: 30 },
  { id: 41, category_id: 5, text: 'Obesity', label: 'Obesity', description: 'Obesity - Risk Factors', usage_count: 30 },
  { id: 38, category_id: 4, text: 'Obesity', label: 'Obesity', description: 'Obesity - Life Style', usage_count: 26 },
  { id: 24, category_id: 3, text: 'Diabetes', label: 'Diabetes', description: 'Diabetes - Family History', usage_count: 28 },
  { id: 67, category_id: 7, text: 'ECG', label: 'ECG', description: 'ECG - Procedure', usage_count: 30 }
];

// Mock service functions
export const mockMedicalHistoryService = {
  // Get categories
  getCategories: async (doctorId) => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    return {
      success: true,
      data: {
        categories: MOCK_CATEGORIES
      }
    };
  },

  // Get most used items
  getMostUsed: async (doctorId) => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    return {
      success: true,
      data: {
        most_used: MOCK_MOST_USED,
        custom_items: []
      }
    };
  },

  // Get items by category
  getItemsByCategory: async (doctorId, categoryId, options = {}) => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    const { limit = 50, offset = 0 } = options;
    
    const items = MOCK_ITEMS.filter(item => item.category_id === categoryId);
    const paginatedItems = items.slice(offset, offset + limit);
    
    return {
      success: true,
      data: {
        items: paginatedItems,
        total: items.length,
        has_more: offset + limit < items.length
      }
    };
  },

  // Search items
  searchItems: async (doctorId, query, options = {}) => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    const { limit = 20, offset = 0, categoryId } = options;
    
    let items = MOCK_ITEMS;
    
    // Filter by category if specified
    if (categoryId) {
      items = items.filter(item => item.category_id === categoryId);
    }
    
    // Filter by query
    if (query && query.length >= 2) {
      items = items.filter(item => 
        item.text.toLowerCase().includes(query.toLowerCase()) ||
        item.description.toLowerCase().includes(query.toLowerCase())
      );
    }
    
    // Sort by usage count (most used first)
    items.sort((a, b) => b.usage_count - a.usage_count);
    
    const paginatedItems = items.slice(offset, offset + limit);
    
    return {
      success: true,
      data: {
        results: paginatedItems,
        total: items.length,
        has_more: offset + limit < items.length
      }
    };
  },

  // Get all items (for initial load)
  getAllItems: async (doctorId) => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    return {
      success: true,
      data: {
        items: MOCK_ITEMS,
        categories: MOCK_CATEGORIES,
        most_used: MOCK_MOST_USED
      }
    };
  },

  // Log usage (for analytics)
  logUsage: async (doctorId, itemId, itemType = 'item') => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY / 2));
    return {
      success: true,
      data: {
        logged: true
      }
    };
  },

  // Add custom item
  addCustomItem: async (doctorId, itemData) => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    const newItem = {
      id: MOCK_ITEMS.length + 1,
      category_id: itemData.category_id,
      text: itemData.text,
      description: `${itemData.text} - Custom Item`,
      usage_count: 0
    };
    
    MOCK_ITEMS.push(newItem);
    
    return {
      success: true,
      data: newItem
    };
  },

  // Get config (categories + most used)
  getConfig: async (doctorId) => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    return {
      success: true,
      data: {
        categories: MOCK_CATEGORIES,
        most_used: MOCK_MOST_USED,
        custom_items: []
      }
    };
  }
};

export default mockMedicalHistoryService;
