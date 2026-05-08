// Mock Medicines Service
// Simulates backend API for medicines management as per backend requirements

const MOCK_DELAY = 300; // Simulate network delay

// Mock medicine types (medicine_types_master table)
const MOCK_MEDICINE_TYPES_MASTER = [
  { id: "tab", code: "TAB", label: "Tablet", is_active: true, display_order: 1 },
  { id: "liq", code: "LIQ", label: "Liquid", is_active: true, display_order: 2 },
  { id: "inj", code: "INJ", label: "Injection", is_active: true, display_order: 3 },
  { id: "oin", code: "OIN", label: "Ointment", is_active: true, display_order: 4 },
  { id: "cap", code: "CAP", label: "Capsule", is_active: true, display_order: 5 },
  { id: "syr", code: "SYR", label: "Syrup", is_active: true, display_order: 6 },
  { id: "drop", code: "DROP", label: "Drops", is_active: true, display_order: 7 },
  { id: "powder", code: "POWDER", label: "Powder", is_active: true, display_order: 8 },
  { id: "cream", code: "CREAM", label: "Cream", is_active: true, display_order: 9 },
  { id: "gel", code: "GEL", label: "Gel", is_active: true, display_order: 10 },
  { id: "spray", code: "SPRAY", label: "Spray", is_active: true, display_order: 11 },
  { id: "inhaler", code: "INHALER", label: "Inhaler", is_active: true, display_order: 12 }
];

// Mock duration config (medicine_duration_config table)
const MOCK_DURATION_CONFIG = [
  { id: "days", code: "days", label: "Days", max_value: 90, is_active: true, display_order: 1 },
  { id: "weeks", code: "weeks", label: "Weeks", max_value: 52, is_active: true, display_order: 2 },
  { id: "months", code: "months", label: "Months", max_value: 12, is_active: true, display_order: 3 },
  { id: "years", code: "years", label: "Years", max_value: 5, is_active: true, display_order: 4 },
  { id: "as_needed", code: "as_needed", label: "As Needed", max_value: null, is_active: true, display_order: 5 }
];

// Mock instructions master (medicine_instructions_master table)
const MOCK_INSTRUCTIONS_MASTER = [
  { id: "before_food", code: "before-food", label: "Before Food", icon: "empty-stomach", is_active: true, display_order: 1 },
  { id: "after_food", code: "after-food", label: "After Food", icon: "full-stomach", is_active: true, display_order: 2 },
  { id: "with_water", code: "with-water", label: "With Water", icon: "glass", is_active: true, display_order: 3 },
  { id: "as_directed", code: "as-directed", label: "As Directed", icon: "doctor", is_active: true, display_order: 4 },
  { id: "bedtime", code: "bedtime", label: "At Bedtime", icon: "moon", is_active: true, display_order: 5 },
  { id: "morning", code: "morning", label: "In Morning", icon: "sun", is_active: true, display_order: 6 },
  { id: "empty_stomach", code: "empty-stomach", label: "Empty Stomach", icon: "empty-stomach", is_active: true, display_order: 7 },
  { id: "with_milk", code: "with-milk", label: "With Milk", icon: "milk", is_active: true, display_order: 8 },
  { id: "before_exercise", code: "before-exercise", label: "Before Exercise", icon: "running", is_active: true, display_order: 9 },
  { id: "after_exercise", code: "after-exercise", label: "After Exercise", icon: "running", is_active: true, display_order: 10 }
];

// Mock doctor medicine column config (doctor_medicine_column_config table)
const MOCK_DOCTOR_COLUMN_CONFIG = {
  "789": { // Cardiologist
    columns: [
      { id: "type", label: "Type", visible: true, sequence: 0, required: true, editable: false },
      { id: "drug", label: "Drug", visible: true, sequence: 1, required: true, editable: false },
      { id: "dosage_frequency", label: "Dosage Frequency", visible: true, sequence: 2, required: true, editable: true },
      { id: "intake", label: "Intake", visible: true, sequence: 3, required: false, editable: true },
      { id: "duration", label: "Duration", visible: true, sequence: 4, required: true, editable: true },
      { id: "duration_number", label: "Duration Number", visible: true, sequence: 5, required: true, editable: true },
      { id: "new_dosage", label: "Dosage", visible: true, sequence: 6, required: false, editable: true },
      { id: "new_route", label: "Route", visible: false, sequence: 7, required: false, editable: true },
      { id: "new_route_type", label: "Route Type", visible: false, sequence: 8, required: false, editable: true },
      { id: "new_instruction", label: "Instruction", visible: true, sequence: 9, required: false, editable: true },
      { id: "route_of_administration", label: "Route of Administration", visible: false, sequence: 10, required: false, editable: true },
      { id: "unit", label: "Unit", visible: false, sequence: 11, required: false, editable: true },
      { id: "quantity", label: "Quantity", visible: false, sequence: 12, required: false, editable: true },
      { id: "internal_notes", label: "Internal Notes", visible: false, sequence: 13, required: false, editable: true }
    ]
  },
  "123": { // General Practitioner
    columns: [
      { id: "type", label: "Type", visible: true, sequence: 0, required: true, editable: false },
      { id: "drug", label: "Drug", visible: true, sequence: 1, required: true, editable: false },
      { id: "dosage_frequency", label: "Dosage Frequency", visible: true, sequence: 2, required: true, editable: true },
      { id: "intake", label: "Intake", visible: true, sequence: 3, required: false, editable: true },
      { id: "duration", label: "Duration", visible: true, sequence: 4, required: true, editable: true },
      { id: "duration_number", label: "Duration Number", visible: true, sequence: 5, required: true, editable: true },
      { id: "new_dosage", label: "Dosage", visible: true, sequence: 6, required: false, editable: true },
      { id: "new_route", label: "Route", visible: false, sequence: 7, required: false, editable: true },
      { id: "new_route_type", label: "Route Type", visible: false, sequence: 8, required: false, editable: true },
      { id: "new_instruction", label: "Instruction", visible: true, sequence: 9, required: false, editable: true },
      { id: "route_of_administration", label: "Route of Administration", visible: false, sequence: 10, required: false, editable: true },
      { id: "unit", label: "Unit", visible: false, sequence: 11, required: false, editable: true },
      { id: "quantity", label: "Quantity", visible: false, sequence: 12, required: false, editable: true },
      { id: "internal_notes", label: "Internal Notes", visible: false, sequence: 13, required: false, editable: true }
    ]
  }
};

// Mock doctor custom instructions
const MOCK_DOCTOR_CUSTOM_INSTRUCTIONS = {
  "789": [
    { id: "cardio_before_meal", code: "cardio-before-meal", label: "30 minutes before meal", icon: "clock", is_active: true, display_order: 100 },
    { id: "cardio_with_food", code: "cardio-with-food", label: "With breakfast", icon: "breakfast", is_active: true, display_order: 101 },
    { id: "cardio_monitor_bp", code: "cardio-monitor-bp", label: "Monitor blood pressure", icon: "heart", is_active: true, display_order: 102 }
  ],
  "123": [
    { id: "gp_before_food", code: "gp-before-food", label: "Before meals", icon: "plate", is_active: true, display_order: 100 },
    { id: "gp_after_food", code: "gp-after-food", label: "After meals", icon: "plate", is_active: true, display_order: 101 },
    { id: "gp_night_only", code: "gp-night-only", label: "Night only", icon: "moon", is_active: true, display_order: 102 }
  ]
};

// Mock service functions
export const mockMedicinesService = {
  // Get medicine types
  getMedicineTypes: async () => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    
    return {
      success: true,
      data: {
        types: MOCK_MEDICINE_TYPES_MASTER.filter(type => type.is_active)
          .sort((a, b) => a.display_order - b.display_order)
      }
    };
  },

  // Get duration configuration
  getDurationConfig: async () => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    
    return {
      success: true,
      data: {
        duration_types: MOCK_DURATION_CONFIG.filter(duration => duration.is_active)
          .sort((a, b) => a.display_order - b.display_order),
        default_duration: "days"
      }
    };
  },

  // Get medicine instructions (master + doctor custom)
  getMedicineInstructions: async (doctorId) => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    
    const masterInstructions = MOCK_INSTRUCTIONS_MASTER.filter(inst => inst.is_active)
      .sort((a, b) => a.display_order - b.display_order);
    
    const customInstructions = MOCK_DOCTOR_CUSTOM_INSTRUCTIONS[doctorId] || [];
    
    return {
      success: true,
      data: {
        default_instructions: masterInstructions,
        doctor_custom: customInstructions
      }
    };
  },

  // Get doctor's medicine column configuration
  getMedicineColumnConfig: async (doctorId) => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    
    const config = MOCK_DOCTOR_COLUMN_CONFIG[doctorId];
    if (!config) {
      // Return default config for unknown doctors
      return {
        success: true,
        data: {
          columns: MOCK_DOCTOR_COLUMN_CONFIG["123"].columns
        }
      };
    }
    
    return {
      success: true,
      data: config
    };
  },

  // Save doctor's medicine column configuration
  saveMedicineColumnConfig: async (doctorId, columns) => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    
    // Update mock data
    MOCK_DOCTOR_COLUMN_CONFIG[doctorId] = { columns };
    
    return {
      success: true,
      data: {
        message: "Column configuration saved successfully",
        columns: columns
      }
    };
  },

  // Get complete doctor medicine settings
  getDoctorMedicineSettings: async (doctorId) => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    
    const [
      typesResponse,
      durationResponse,
      instructionsResponse,
      columnConfigResponse
    ] = await Promise.all([
      mockMedicinesService.getMedicineTypes(),
      mockMedicinesService.getDurationConfig(),
      mockMedicinesService.getMedicineInstructions(doctorId),
      mockMedicinesService.getMedicineColumnConfig(doctorId)
    ]);
    
    return {
      success: true,
      data: {
        medicine_types: typesResponse.data.types,
        duration_config: durationResponse.data,
        instructions: instructionsResponse.data,
        column_config: columnConfigResponse.data
      }
    };
  },

  // Enhanced drug prediction (for future use)
  predictMedicineUsage: async (doctorId, context) => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    
    // Mock prediction based on symptoms, diagnosis, etc.
    const { symptoms = [], diagnosis = [], patient = {} } = context;
    
    // Simple mock logic - in real implementation this would use ML/AI
    let predictedMedicines = [];
    
    if (symptoms.includes('fever') || diagnosis.some(d => d?.symptomes?.includes('Fever'))) {
      predictedMedicines.push({
        product_name: "Paracetamol",
        drug_form: "TAB",
        composition_name: "Paracetamol 500mg",
        confidence: 0.85
      });
    }
    
    if (symptoms.includes('cough') || diagnosis.some(d => d?.symptomes?.includes('Cough'))) {
      predictedMedicines.push({
        product_name: "Dextromethorphan",
        drug_form: "SYR",
        composition_name: "Dextromethorphan Syrup",
        confidence: 0.78
      });
    }
    
    return {
      success: true,
      data: {
        predicted_medicines: predictedMedicines,
        context_used: context
      }
    };
  }
};

export default mockMedicinesService;
