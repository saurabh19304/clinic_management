// Mock Vital Signs Service
// Temporary service to replace hardcoded data while backend APIs are being developed

const MOCK_DELAY = 300; // Simulate network delay

// Mock vital signs field configurations
const MOCK_VITAL_FIELDS = [
  {
    id: "weight",
    label: "Weight",
    type: "Number",
    unit: "Kg",
    unitOptions: ["Kg", "lbs"],
    mode: "Wt",
    modeOptions: ["Wt"],
    visible: true,
    sequence: 0,
    category: "basic",
    validation: { min: 0.5, max: 500 }
  },
  {
    id: "height",
    label: "Height",
    type: "Number",
    unit: "cm",
    unitOptions: ["cm", "feet", "m"],
    mode: "Ht",
    modeOptions: ["Ht"],
    visible: true,
    sequence: 1,
    category: "basic",
    validation: { min: 10, max: 300 }
  },
  {
    id: "temperature",
    label: "Temperature",
    type: "Number",
    unit: "°F",
    unitOptions: ["°F", "°C"],
    mode: "Temp",
    modeOptions: ["Temp"],
    visible: true,
    sequence: 2,
    category: "basic",
    validation: { min: 85, max: 110 }
  },
  {
    id: "pulse",
    label: "Pulse",
    type: "Number",
    unit: "/min",
    unitOptions: ["/min"],
    mode: "HR/P",
    modeOptions: ["HR/P"],
    visible: true,
    sequence: 3,
    category: "basic",
    validation: { min: 30, max: 250 }
  },
  {
    id: "spo2",
    label: "SpO2",
    type: "Number",
    unit: "%",
    unitOptions: ["%"],
    mode: "SpO2",
    modeOptions: ["SpO2"],
    visible: true,
    sequence: 4,
    category: "basic",
    validation: { min: 50, max: 100 }
  },
  {
    id: "bp",
    label: "Blood Pressure (BP)",
    type: "Number",
    unit: "mmHg",
    unitOptions: ["mmHg"],
    mode: "Bp",
    modeOptions: ["Bp"],
    visible: true,
    sequence: 5,
    category: "basic",
    validation: { low: { min: 20, max: 200 }, high: { min: 40, max: 300 } }
  },
  {
    id: "respiratory_rate",
    label: "Respiratory Rate",
    type: "Number",
    unit: "/min",
    unitOptions: ["/min"],
    mode: "RR",
    modeOptions: ["RR"],
    visible: true,
    sequence: 6,
    category: "basic",
    validation: { min: 5, max: 60 }
  },
  {
    id: "head_circumference",
    label: "Head Circumference",
    type: "Number",
    unit: "CM",
    unitOptions: ["CM", "inch"],
    mode: "Hc",
    modeOptions: ["Hc"],
    visible: true,
    sequence: 7,
    category: "pediatric",
    validation: { min: 10, max: 100 }
  },
  {
    id: "blood_glucose",
    label: "Blood Glucose",
    type: "Number",
    unit: "mg/dL",
    unitOptions: ["mg/dL", "mmol/L"],
    mode: "BG",
    modeOptions: ["BG"],
    visible: false,
    sequence: 8,
    category: "laboratory",
    validation: { min: 20, max: 600 }
  },
  {
    id: "waist",
    label: "Waist",
    type: "Number",
    unit: "CM",
    unitOptions: ["CM", "inch"],
    mode: "Wc",
    modeOptions: ["Wc"],
    visible: true,
    sequence: 9,
    category: "measurements",
    validation: { min: 20, max: 200 }
  },
  {
    id: "hip",
    label: "Hip",
    type: "Number",
    unit: "CM",
    unitOptions: ["CM", "inch"],
    mode: "Hc",
    modeOptions: ["Hc"],
    visible: true,
    sequence: 10,
    category: "measurements",
    validation: { min: 20, max: 200 }
  },
  {
    id: "bmi",
    label: "BMI",
    type: "Number",
    unit: "kg/m²",
    unitOptions: ["kg/m²"],
    mode: "Auto",
    modeOptions: ["Auto"],
    visible: true,
    sequence: 11,
    category: "calculated",
    calculated: true,
    formula: "weight / (height/100)^2"
  },
  {
    id: "bsa",
    label: "BSA",
    type: "Number",
    unit: "m²",
    unitOptions: ["m²"],
    mode: "Auto",
    modeOptions: ["Auto"],
    visible: true,
    sequence: 12,
    category: "calculated",
    calculated: true,
    formula: "0.007184 * weight^0.425 * height^0.725"
  },
  {
    id: "temperature_method",
    label: "Temperature Method",
    type: "Select",
    unit: "",
    unitOptions: [],
    mode: "TempMethod",
    modeOptions: ["TempMethod"],
    visible: false,
    sequence: 13,
    category: "configuration",
    selectOptions: [
      { value: "axillary", label: "Axillary (Armpit)" },
      { value: "oral", label: "Oral (Mouth)" },
      { value: "tympanic", label: "Tympanic (Ear)" },
      { value: "temporal", label: "Temporal (Head)" },
      { value: "rectal", label: "Rectal (Anus)" }
    ]
  },
  {
    id: "bp_position",
    label: "BP Position",
    type: "Select",
    unit: "",
    unitOptions: [],
    mode: "BpPos",
    modeOptions: ["BpPos"],
    visible: false,
    sequence: 14,
    category: "configuration",
    selectOptions: [
      { value: "sitting", label: "Sitting" },
      { value: "standing", label: "Standing" },
      { value: "lying", label: "Lying" }
    ]
  },
  {
    id: "menstrual",
    label: "Menstrual Cycle",
    type: "Number",
    unit: "days",
    unitOptions: ["days"],
    mode: "MC",
    modeOptions: ["MC"],
    visible: false,
    sequence: 15,
    category: "gynecological",
    validation: { min: 20, max: 45 }
  },
  {
    id: "blood_group",
    label: "Blood Group",
    type: "Select",
    unit: "",
    unitOptions: [],
    mode: "BG",
    modeOptions: ["BG"],
    visible: false,
    sequence: 16,
    category: "laboratory",
    selectOptions: [
      { value: "a+", label: "A+" },
      { value: "a-", label: "A-" },
      { value: "b+", label: "B+" },
      { value: "b-", label: "B-" },
      { value: "o+", label: "O+" },
      { value: "o-", label: "O-" },
      { value: "ab+", label: "AB+" },
      { value: "ab-", label: "AB-" }
    ]
  },
  {
    id: "allergy",
    label: "Allergy",
    type: "Text",
    unit: "",
    unitOptions: [],
    mode: "Allergy",
    modeOptions: ["Allergy"],
    visible: false,
    sequence: 17,
    category: "medical"
  },
  {
    id: "medical_history",
    label: "Medical History",
    type: "Tags",
    unit: "",
    unitOptions: [],
    mode: "MedHist",
    modeOptions: ["MedHist"],
    visible: false,
    sequence: 18,
    category: "medical"
  }
];

// Mock doctor-specific configurations
const MOCK_DOCTOR_CONFIGS = {
  1: { // General practitioner
    visible_fields: ["weight", "height", "temperature", "pulse", "spo2", "bp", "respiratory_rate"],
    hidden_fields: ["head_circumference", "blood_glucose", "waist", "hip"],
    calculator_configs: [
      { id: "bmi", visible: true },
      { id: "bsa", visible: true }
    ],
    default_units: {
      temperature: "°F",
      weight: "Kg",
      height: "cm",
      bp: "mmHg"
    }
  },
  2: { // Pediatrician
    visible_fields: ["weight", "height", "temperature", "pulse", "spo2", "bp", "respiratory_rate", "head_circumference"],
    hidden_fields: ["waist", "hip", "blood_glucose"],
    calculator_configs: [
      { id: "bmi", visible: true },
      { id: "bsa", visible: true }
    ],
    default_units: {
      temperature: "°F",
      weight: "Kg",
      height: "cm",
      bp: "mmHg"
    }
  },
  3: { // Cardiologist
    visible_fields: ["weight", "height", "temperature", "pulse", "spo2", "bp", "respiratory_rate", "blood_glucose", "waist", "hip"],
    hidden_fields: ["head_circumference"],
    calculator_configs: [
      { id: "bmi", visible: true },
      { id: "bsa", visible: true },
      { id: "waist_hip", visible: true }
    ],
    default_units: {
      temperature: "°F",
      weight: "Kg",
      height: "cm",
      bp: "mmHg",
      blood_glucose: "mg/dL"
    }
  }
};

// Mock validation rules
const MOCK_VALIDATION_RULES = {
  weight: { min: 0.5, max: 500, message: "Weight: 0.5-500" },
  height: { min: 10, max: 300, message: "Height: 10-300" },
  temperature: {
    fahrenheit: { min: 85, max: 110, message: "Temp: 85-110°F" },
    celsius: { min: 30, max: 43, message: "Temp: 30-43°C" }
  },
  pulse: { min: 30, max: 250, message: "Pulse: 30-250" },
  spo2: { min: 50, max: 100, message: "SpO2: 50-100" },
  high_bp: { min: 40, max: 300, message: "Systolic: 40-300" },
  low_bp: { min: 20, max: 200, message: "Diastolic: 20-200" },
  respiratory_rate: { min: 5, max: 60, message: "RR: 5-60" },
  head_circumference: { min: 10, max: 100, message: "Head circ.: 10-100" },
  waist: { min: 20, max: 200, message: "Waist: 20-200" },
  hip: { min: 20, max: 200, message: "Hip: 20-200" },
  glucose_level: { min: 20, max: 600, message: "Glucose: 20-600" }
};

// Mock service functions
export const mockVitalSignsService = {
  // Get vital signs configuration for a doctor
  getVitalConfig: async (doctorId) => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    
    const config = MOCK_DOCTOR_CONFIGS[doctorId] || MOCK_DOCTOR_CONFIGS[1];
    const fields = MOCK_VITAL_FIELDS.map(field => ({
      ...field,
      visible: config.visible_fields.includes(field.id)
    }));

    return {
      success: true,
      data: {
        fields,
        calculator_configs: config.calculator_configs,
        default_units: config.default_units,
        validation_rules: MOCK_VALIDATION_RULES
      }
    };
  },

  // Get all vital fields (for configuration)
  getAllVitalFields: async () => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    
    return {
      success: true,
      data: {
        fields: MOCK_VITAL_FIELDS,
        categories: [
          { id: "basic", name: "Basic Vitals", description: "Core vital signs" },
          { id: "pediatric", name: "Pediatric", description: "Children-specific measurements" },
          { id: "measurements", name: "Body Measurements", description: "Physical measurements" },
          { id: "calculated", name: "Calculated", description: "Auto-calculated values" },
          { id: "laboratory", name: "Laboratory", description: "Lab values" },
          { id: "configuration", name: "Configuration", description: "Measurement settings" },
          { id: "gynecological", name: "Gynecological", description: "Women's health" },
          { id: "medical", name: "Medical", description: "Medical information" }
        ]
      }
    };
  },

  // Save doctor's vital signs configuration
  saveVitalConfig: async (doctorId, config) => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    
    // In a real implementation, this would save to backend
    console.log(`Saving vital config for doctor ${doctorId}:`, config);
    
    return {
      success: true,
      data: { message: "Configuration saved successfully" }
    };
  },

  // Get validation rules
  getValidationRules: async () => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    
    return {
      success: true,
      data: MOCK_VALIDATION_RULES
    };
  },

  // Get calculator configurations
  getCalculatorConfigs: async (doctorId) => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    
    const config = MOCK_DOCTOR_CONFIGS[doctorId] || MOCK_DOCTOR_CONFIGS[1];
    
    return {
      success: true,
      data: config.calculator_configs
    };
  },

  // Mock vital signs data for testing
  getMockVitalSignsData: async (patientId) => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    
    return {
      success: true,
      data: {
        weight: 70.5,
        height: 175,
        temperature: 98.6,
        pulse: 72,
        spo2: 98,
        high_bp: 120,
        low_bp: 80,
        respiratory_rate: 16,
        bmi: 23.0,
        bsa: 1.85,
        waist: 85,
        hip: 95
      }
    };
  }
};

export default mockVitalSignsService;
