// Mock Patient Vitals Service
// Simulates patient vitals data captured at reception and available to doctors

const MOCK_DELAY = 300; // Simulate network delay

// Helper function to get default unit for a field
const getDefaultUnit = (fieldId) => {
  const unitMap = {
    weight: 'kg',
    height: 'cm',
    temperature: '°F',
    pulse: '/min',
    spo2: '%',
    respiratory_rate: '/min',
    blood_glucose: 'mg/dL',
    waist: 'cm',
    hip: 'cm',
    head_circumference: 'cm',
    menstrual: 'days',
    bmi: 'kg/m²',
    bsa: 'm²',
    waist_hip: 'ratio'
  };
  return unitMap[fieldId] || '';
};

// Mock patient vitals database - aligned with backend schema
const MOCK_PATIENT_VITALS = {
  1: { // Patient John Doe - Adult Male
    patient_id: 1,
    patient_name: "John Doe",
    age: 35,
    gender: "male",
    vitals: {
      // Basic vitals (from prescription_vitals table)
      weight: { value_numeric: 75.5, unit: "kg", recorded_at: "2026-05-06T08:30:00Z" },
      height: { value_numeric: 178, unit: "cm", recorded_at: "2026-05-06T08:30:00Z" },
      temperature: { value_numeric: 98.6, unit: "°F", recorded_at: "2026-05-06T08:30:00Z" },
      pulse: { value_numeric: 72, unit: "/min", recorded_at: "2026-05-06T08:30:00Z" },
      spo2: { value_numeric: 98, unit: "%", recorded_at: "2026-05-06T08:30:00Z" },
      bp: { 
        systolic: 120, 
        diastolic: 80, 
        unit: "mmHg", 
        position: "sitting",
        recorded_at: "2026-05-06T08:30:00Z" 
      },
      respiratory_rate: { value_numeric: 16, unit: "/min", recorded_at: "2026-05-06T08:30:00Z" },
      
      // Additional vitals
      blood_glucose: { value_numeric: 95, unit: "mg/dL", recorded_at: "2026-05-06T08:30:00Z" },
      waist: { value_numeric: 85, unit: "cm", recorded_at: "2026-05-06T08:30:00Z" },
      hip: { value_numeric: 95, unit: "cm", recorded_at: "2026-05-06T08:30:00Z" },
      head_circumference: null, // Pediatric only
      
      // Calculated fields (frontend computed)
      bmi: { value_numeric: 23.8, unit: "kg/m²", is_calculated: true },
      bsa: { value_numeric: 1.92, unit: "m²", is_calculated: true },
      waist_hip: { value_numeric: 0.89, unit: "ratio", is_calculated: true },
      
      // Select/Text fields
      blood_group: { value_text: "O+", recorded_at: "2026-05-06T08:30:00Z" },
      allergies: { value_text: "Penicillin", recorded_at: "2026-05-06T08:30:00Z" },
      medical_history: { value_text: "Hypertension, Diabetes Type 2", recorded_at: "2026-05-06T08:30:00Z" },
      temperature_method: { value_text: "oral", recorded_at: "2026-05-06T08:30:00Z" },
      menstrual: null, // Female only
      lmp: { value_date: null, recorded_at: "2026-05-06T08:30:00Z" }, // Female only
      edo: { value_date: null, recorded_at: "2026-05-06T08:30:00Z" }, // Female only
    },
    // Metadata
    created_at: "2026-05-06T08:30:00Z",
    updated_at: "2026-05-06T09:15:00Z",
    captured_by: "reception",
    captured_by_name: "Sarah Johnson",
    prescription_id: 12345, // For database relationship
    doctor_id: 789 // For database relationship
  },
  2: { // Patient Jane Smith - Adult Female
    patient_id: 2,
    patient_name: "Jane Smith",
    age: 28,
    gender: "female",
    vitals: {
      weight: { value_numeric: 62.0, unit: "kg", recorded_at: "2026-05-06T08:45:00Z" },
      height: { value_numeric: 165, unit: "cm", recorded_at: "2026-05-06T08:45:00Z" },
      temperature: { value_numeric: 98.4, unit: "°F", recorded_at: "2026-05-06T08:45:00Z" },
      pulse: { value_numeric: 68, unit: "/min", recorded_at: "2026-05-06T08:45:00Z" },
      spo2: { value_numeric: 99, unit: "%", recorded_at: "2026-05-06T08:45:00Z" },
      bp: { 
        systolic: 110, 
        diastolic: 70, 
        unit: "mmHg", 
        position: "sitting",
        recorded_at: "2026-05-06T08:45:00Z" 
      },
      respiratory_rate: { value_numeric: 14, unit: "/min", recorded_at: "2026-05-06T08:45:00Z" },
      blood_glucose: { value_numeric: 88, unit: "mg/dL", recorded_at: "2026-05-06T08:45:00Z" },
      waist: { value_numeric: 72, unit: "cm", recorded_at: "2026-05-06T08:45:00Z" },
      hip: { value_numeric: 88, unit: "cm", recorded_at: "2026-05-06T08:45:00Z" },
      head_circumference: null,
      bmi: { value_numeric: 22.7, unit: "kg/m²", is_calculated: true },
      bsa: { value_numeric: 1.68, unit: "m²", is_calculated: true },
      waist_hip: { value_numeric: 0.82, unit: "ratio", is_calculated: true },
      blood_group: { value_text: "A+", recorded_at: "2026-05-06T08:45:00Z" },
      allergies: { value_text: "None", recorded_at: "2026-05-06T08:45:00Z" },
      medical_history: { value_text: "Asthma", recorded_at: "2026-05-06T08:45:00Z" },
      temperature_method: { value_text: "oral", recorded_at: "2026-05-06T08:45:00Z" },
      menstrual: { value_numeric: 28, unit: "days", recorded_at: "2026-05-06T08:45:00Z" },
      lmp: { value_date: "2026-04-15", recorded_at: "2026-05-06T08:45:00Z" },
      edo: { value_date: "2026-01-22", recorded_at: "2026-05-06T08:45:00Z" },
    },
    created_at: "2026-05-06T08:45:00Z",
    updated_at: "2026-05-06T09:20:00Z",
    captured_by: "reception",
    captured_by_name: "Mike Wilson",
    prescription_id: 12346,
    doctor_id: 789
  },
  3: { // Patient Tim Johnson - Pediatric
    patient_id: 3,
    patient_name: "Tim Johnson",
    age: 8,
    gender: "male",
    vitals: {
      weight: { value_numeric: 28.5, unit: "kg", recorded_at: "2026-05-06T09:00:00Z" },
      height: { value_numeric: 125, unit: "cm", recorded_at: "2026-05-06T09:00:00Z" },
      temperature: { value_numeric: 98.8, unit: "°F", recorded_at: "2026-05-06T09:00:00Z" },
      pulse: { value_numeric: 85, unit: "/min", recorded_at: "2026-05-06T09:00:00Z" },
      spo2: { value_numeric: 99, unit: "%", recorded_at: "2026-05-06T09:00:00Z" },
      bp: { 
        systolic: 100, 
        diastolic: 60, 
        unit: "mmHg", 
        position: "sitting",
        recorded_at: "2026-05-06T09:00:00Z" 
      },
      respiratory_rate: { value_numeric: 20, unit: "/min", recorded_at: "2026-05-06T09:00:00Z" },
      blood_glucose: null,
      waist: { value_numeric: 58, unit: "cm", recorded_at: "2026-05-06T09:00:00Z" },
      hip: { value_numeric: 65, unit: "cm", recorded_at: "2026-05-06T09:00:00Z" },
      head_circumference: { value_numeric: 52, unit: "cm", recorded_at: "2026-05-06T09:00:00Z" },
      bmi: { value_numeric: 18.2, unit: "kg/m²", is_calculated: true },
      bsa: { value_numeric: 0.95, unit: "m²", is_calculated: true },
      waist_hip: { value_numeric: 0.89, unit: "ratio", is_calculated: true },
      blood_group: { value_text: "B+", recorded_at: "2026-05-06T09:00:00Z" },
      allergies: { value_text: "Peanuts", recorded_at: "2026-05-06T09:00:00Z" },
      medical_history: { value_text: "None", recorded_at: "2026-05-06T09:00:00Z" },
      temperature_method: { value_text: "axillary", recorded_at: "2026-05-06T09:00:00Z" },
      menstrual: null,
      lmp: { value_date: null, recorded_at: "2026-05-06T09:00:00Z" },
      edo: { value_date: null, recorded_at: "2026-05-06T09:00:00Z" },
    },
    created_at: "2026-05-06T09:00:00Z",
    updated_at: "2026-05-06T09:30:00Z",
    captured_by: "reception",
    captured_by_name: "Emily Davis",
    prescription_id: 12347,
    doctor_id: 789
  },
  4: { // Patient Mary Williams - Elderly
    patient_id: 4,
    patient_name: "Mary Williams",
    age: 72,
    gender: "female",
    vitals: {
      weight: { value_numeric: 68.0, unit: "kg", recorded_at: "2026-05-06T07:30:00Z" },
      height: { value_numeric: 160, unit: "cm", recorded_at: "2026-05-06T07:30:00Z" },
      temperature: { value_numeric: 99.2, unit: "°F", recorded_at: "2026-05-06T07:30:00Z" },
      pulse: { value_numeric: 78, unit: "/min", recorded_at: "2026-05-06T07:30:00Z" },
      spo2: { value_numeric: 96, unit: "%", recorded_at: "2026-05-06T07:30:00Z" },
      bp: { 
        systolic: 145, 
        diastolic: 85, 
        unit: "mmHg", 
        position: "sitting",
        recorded_at: "2026-05-06T07:30:00Z" 
      },
      respiratory_rate: { value_numeric: 18, unit: "/min", recorded_at: "2026-05-06T07:30:00Z" },
      blood_glucose: { value_numeric: 125, unit: "mg/dL", recorded_at: "2026-05-06T07:30:00Z" },
      waist: { value_numeric: 88, unit: "cm", recorded_at: "2026-05-06T07:30:00Z" },
      hip: { value_numeric: 98, unit: "cm", recorded_at: "2026-05-06T07:30:00Z" },
      head_circumference: null,
      bmi: { value_numeric: 26.5, unit: "kg/m²", is_calculated: true },
      bsa: { value_numeric: 1.73, unit: "m²", is_calculated: true },
      waist_hip: { value_numeric: 0.90, unit: "ratio", is_calculated: true },
      blood_group: { value_text: "AB+", recorded_at: "2026-05-06T07:30:00Z" },
      allergies: { value_text: "Sulfa drugs", recorded_at: "2026-05-06T07:30:00Z" },
      medical_history: { value_text: "Hypertension, Arthritis, Osteoporosis", recorded_at: "2026-05-06T07:30:00Z" },
      temperature_method: { value_text: "oral", recorded_at: "2026-05-06T07:30:00Z" },
      menstrual: null,
      lmp: { value_date: null, recorded_at: "2026-05-06T07:30:00Z" },
      edo: { value_date: null, recorded_at: "2026-05-06T07:30:00Z" },
    },
    created_at: "2026-05-06T07:30:00Z",
    updated_at: "2026-05-06T08:45:00Z",
    captured_by: "reception",
    captured_by_name: "Robert Brown",
    prescription_id: 12348,
    doctor_id: 789
  },
  5: { // Patient David Lee - New patient (no vitals yet)
    patient_id: 5,
    patient_name: "David Lee",
    age: 42,
    gender: "male",
    vitals: null, // No vitals captured yet
    created_at: null,
    updated_at: null,
    captured_by: null,
    captured_by_name: null,
    prescription_id: null,
    doctor_id: null
  }
};

// Mock service functions
export const mockPatientVitalsService = {
  // Get patient vitals (simulates reception data)
  getPatientVitals: async (patientId) => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    
    // Map any patient ID to mock data (for testing)
    const mockPatientId = ((patientId - 1) % 5) + 1; // Maps to 1-5
    const patientData = MOCK_PATIENT_VITALS[mockPatientId];
    
    if (!patientData) {
      return {
        success: false,
        error: "Patient not found"
      };
    }
    
    if (!patientData.vitals) {
      return {
        success: true,
        data: {
          patient_id: patientData.patient_id,
          patient_name: patientData.patient_name,
          vitals: null,
          message: "No vitals recorded yet"
        }
      };
    }
    
    // Transform database schema to frontend format
    const transformedVitals = {};
    Object.entries(patientData.vitals).forEach(([key, value]) => {
      if (value === null) {
        transformedVitals[key] = null;
      } else if (typeof value === 'object') {
        // Extract value from database structure
        if (value.value_numeric !== undefined) {
          transformedVitals[key] = value.value_numeric;
          transformedVitals[`${key}_unit`] = value.unit;
        } else if (value.value_text !== undefined) {
          transformedVitals[key] = value.value_text;
        } else if (value.value_date !== undefined) {
          transformedVitals[key] = value.value_date;
        } else if (key === 'bp') {
          // Handle BP special case
          transformedVitals.high_bp = value.systolic;
          transformedVitals.low_bp = value.diastolic;
          transformedVitals.bp_unit = value.unit;
          transformedVitals.bp_position = value.position;
        }
      }
    });
    
    // Return data with the original patient ID and transformed vitals
    return {
      success: true,
      data: {
        ...patientData,
        patient_id: patientId, // Use the original patient ID
        patient_name: patientData.patient_name,
        vitals: transformedVitals // Frontend-compatible format
      }
    };
  },

  // Save/update patient vitals (doctor can edit reception data)
  savePatientVitals: async (patientId, vitalsData, doctorName = "Doctor") => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    
    const patientData = MOCK_PATIENT_VITALS[patientId];
    if (!patientData) {
      return {
        success: false,
        error: "Patient not found"
      };
    }
    
    // Transform frontend format to database schema
    const updatedVitals = { ...patientData.vitals };
    
    const nonNumericTextKeys = ['temperature_method', 'bp_position', 'blood_group', 'allergy', 'medical_history', 'notes', 'referred_by', 'menstrual'];

    Object.entries(vitalsData).forEach(([key, value]) => {
      if (value === null || value === undefined || value === '') {
        updatedVitals[key] = null;
      } else if (key === 'high_bp' || key === 'low_bp') {
        if (!updatedVitals.bp) updatedVitals.bp = {};
        updatedVitals.bp[key === 'high_bp' ? 'systolic' : 'diastolic'] = parseFloat(value);
        updatedVitals.bp.unit = vitalsData.bp_unit || 'mmHg';
        updatedVitals.bp.position = vitalsData.bp_position || 'sitting';
        updatedVitals.bp.recorded_at = new Date().toISOString();
      } else if (
        typeof value === 'number' ||
        (typeof value === 'string' && !nonNumericTextKeys.includes(key) && !isNaN(parseFloat(value)) && isFinite(value))
      ) {
        const numValue = parseFloat(value);
        if (!updatedVitals[key]) updatedVitals[key] = {};
        updatedVitals[key].value_numeric = numValue;
        updatedVitals[key].unit = vitalsData[`${key}_unit`] || getDefaultUnit(key);
        updatedVitals[key].recorded_at = new Date().toISOString();
      } else if (typeof value === 'string') {
        if (!updatedVitals[key]) updatedVitals[key] = {};
        if (key.includes('lmp') || key.includes('edo')) {
          updatedVitals[key].value_date = value;
        } else {
          updatedVitals[key].value_text = value;
        }
        updatedVitals[key].recorded_at = new Date().toISOString();
      }
    });
    
    // Update patient data
    MOCK_PATIENT_VITALS[patientId] = {
      ...patientData,
      vitals: updatedVitals,
      updated_at: new Date().toISOString(),
      last_updated_by: doctorName
    };
    
    return {
      success: true,
      data: {
        message: "Vitals saved successfully",
        updated_at: MOCK_PATIENT_VITALS[patientId].updated_at
      }
    };
  },

  // Get vital signs master catalog (as per backend requirements)
  getVitalMasterCatalog: async () => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    
    return {
      success: true,
      data: {
        // Master catalog matching vital_signs_master_catalog table
        fields: [
          {
            id: "weight",
            label: "Weight",
            type: "Number",
            category: "basic",
            default_unit: "kg",
            is_calculated: false,
            validation_rules: { min: 0.5, max: 500, message: "Weight must be between 0.5 and 500 kg" },
            unit_options: [
              { value: "kg", label: "Kg", conversion_factor: 1 },
              { value: "lbs", label: "lbs", conversion_factor: 2.205 }
            ]
          },
          {
            id: "height",
            label: "Height",
            type: "Number",
            category: "basic",
            default_unit: "cm",
            is_calculated: false,
            validation_rules: { min: 10, max: 300, message: "Height must be between 10 and 300 cm" },
            unit_options: [
              { value: "cm", label: "cm", conversion_factor: 1 },
              { value: "feet", label: "feet", conversion_factor: 0.0328 },
              { value: "m", label: "m", conversion_factor: 0.01 }
            ]
          },
          {
            id: "temperature",
            label: "Temperature",
            type: "Number",
            category: "basic",
            default_unit: "°F",
            is_calculated: false,
            validation_rules: { min: 85, max: 110, message: "Temperature must be between 85 and 110 °F" },
            unit_options: [
              { value: "°F", label: "°F", conversion_factor: 1 },
              { value: "°C", label: "°C", conversion_factor: 0.556 }
            ]
          },
          {
            id: "pulse",
            label: "Pulse",
            type: "Number",
            category: "basic",
            default_unit: "/min",
            is_calculated: false,
            validation_rules: { min: 30, max: 250, message: "Pulse must be between 30 and 250 bpm" }
          },
          {
            id: "spo2",
            label: "SpO2",
            type: "Number",
            category: "basic",
            default_unit: "%",
            is_calculated: false,
            validation_rules: { min: 50, max: 100, message: "SpO2 must be between 50 and 100%" }
          },
          {
            id: "bp",
            label: "Blood Pressure",
            type: "BP",
            category: "basic",
            default_unit: "mmHg",
            is_calculated: false,
            supports_position: true,
            validation_rules: {
              systolic: { min: 40, max: 300, message: "Systolic BP must be between 40 and 300 mmHg" },
              diastolic: { min: 20, max: 200, message: "Diastolic BP must be between 20 and 200 mmHg" }
            }
          },
          {
            id: "bmi",
            label: "BMI",
            type: "Number",
            category: "calculated",
            default_unit: "kg/m²",
            is_calculated: true,
            formula: "weight / (height_in_meters ^ 2)",
            depends_on: ["weight", "height"],
            auto_calculate: true
          },
          {
            id: "bsa",
            label: "BSA",
            type: "Number",
            category: "calculated",
            default_unit: "m²",
            is_calculated: true,
            formula: "sqrt((weight * height) / 3600)",
            depends_on: ["weight", "height"],
            auto_calculate: true
          }
        ]
      }
    };
  },

  // Get vitals capture template (what reception should capture)
  getVitalsTemplate: async () => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    
    return {
      success: true,
      data: {
        required_fields: [
          { id: "weight", label: "Weight (kg)", type: "number", required: true },
          { id: "height", label: "Height (cm)", type: "number", required: true },
          { id: "temperature", label: "Temperature (°F)", type: "number", required: true },
          { id: "pulse", label: "Pulse (/min)", type: "number", required: true },
          { id: "spo2", label: "SpO2 (%)", type: "number", required: true },
          { id: "high_bp", label: "Systolic BP", type: "number", required: true },
          { id: "low_bp", label: "Diastolic BP", type: "number", required: true },
          { id: "respiratory_rate", label: "Respiratory Rate (/min)", type: "number", required: false }
        ],
        optional_fields: [
          { id: "blood_glucose", label: "Blood Glucose (mg/dL)", type: "number" },
          { id: "waist", label: "Waist (cm)", type: "number" },
          { id: "hip", label: "Hip (cm)", type: "number" },
          { id: "blood_group", label: "Blood Group", type: "select", options: ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"] },
          { id: "allergies", label: "Allergies", type: "text" },
          { id: "medical_history", label: "Medical History", type: "textarea" },
          { id: "temperature_method", label: "Temperature Method", type: "select", options: ["oral", "axillary", "tympanic", "temporal", "rectal"] },
          { id: "bp_position", label: "BP Position", type: "select", options: ["sitting", "standing", "lying"] }
        ],
        pediatric_fields: [
          { id: "head_circumference", label: "Head Circumference (cm)", type: "number", age_group: "pediatric" }
        ],
        gynecological_fields: [
          { id: "menstrual", label: "Menstrual Cycle (days)", type: "number", gender: "female" },
          { id: "lmp", label: "LMP", type: "date", gender: "female" }
        ]
      }
    };
  },

  // Get vitals history for a patient
  getVitalsHistory: async (patientId) => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    
    const patientData = MOCK_PATIENT_VITALS[patientId];
    if (!patientData || !patientData.vitals) {
      return {
        success: true,
        data: []
      };
    }
    
    // Mock history (in real system, this would come from database)
    const history = [
      {
        ...patientData,
        recorded_at: patientData.updated_at,
        recorded_by: patientData.captured_by_name
      }
    ];
    
    return {
      success: true,
      data: history
    };
  },

  // Calculate derived values (BMI, BSA, etc.)
  calculateDerivedValues: (vitals) => {
    const derived = {};
    
    if (vitals.weight && vitals.height) {
      // BMI calculation
      const heightInMeters = vitals.height / 100;
      derived.bmi = (vitals.weight / (heightInMeters * heightInMeters)).toFixed(1);
      
      // BSA calculation (Mosteller formula)
      derived.bsa = Math.sqrt((vitals.weight * vitals.height) / 3600).toFixed(2);
    }
    
    if (vitals.waist && vitals.hip) {
      // Waist-hip ratio
      derived.waist_hip = (vitals.waist / vitals.hip).toFixed(2);
    }
    
    return derived;
  },

  // Validate vitals data
  validateVitals: (vitals) => {
    const errors = [];
    const warnings = [];
    
    // Weight validation
    if (vitals.weight && (vitals.weight < 0.5 || vitals.weight > 500)) {
      errors.push("Weight must be between 0.5 and 500 kg");
    }
    
    // Height validation
    if (vitals.height && (vitals.height < 10 || vitals.height > 300)) {
      errors.push("Height must be between 10 and 300 cm");
    }
    
    // Temperature validation
    if (vitals.temperature && (vitals.temperature < 85 || vitals.temperature > 110)) {
      errors.push("Temperature must be between 85 and 110 °F");
    }
    
    // Pulse validation
    if (vitals.pulse && (vitals.pulse < 30 || vitals.pulse > 250)) {
      errors.push("Pulse must be between 30 and 250 bpm");
    }
    
    // SpO2 validation
    if (vitals.spo2 && (vitals.spo2 < 50 || vitals.spo2 > 100)) {
      errors.push("SpO2 must be between 50 and 100%");
    }
    
    // Blood pressure validation
    if (vitals.high_bp && (vitals.high_bp < 40 || vitals.high_bp > 300)) {
      errors.push("Systolic BP must be between 40 and 300 mmHg");
    }
    
    if (vitals.low_bp && (vitals.low_bp < 20 || vitals.low_bp > 200)) {
      errors.push("Diastolic BP must be between 20 and 200 mmHg");
    }
    
    // Warnings for abnormal values
    if (vitals.temperature && vitals.temperature > 100.4) {
      warnings.push("High temperature detected");
    }
    
    if (vitals.pulse && vitals.pulse > 100) {
      warnings.push("High pulse rate detected");
    }
    
    if (vitals.high_bp && vitals.high_bp > 140) {
      warnings.push("High blood pressure detected");
    }
    
    if (vitals.spo2 && vitals.spo2 < 95) {
      warnings.push("Low oxygen saturation detected");
    }
    
    return { errors, warnings };
  }
};

// Test function to verify service works
export const testMockService = async () => {
  console.log('[Test] Testing mock patient vitals service...');
  try {
    const result = await mockPatientVitalsService.getPatientVitals(1);
    console.log('[Test] Result:', result);
    return result;
  } catch (error) {
    console.error('[Test] Error:', error);
    return null;
  }
};

export default mockPatientVitalsService;
