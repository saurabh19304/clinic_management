# Backend API Requirements - Prescription History for Visit Timeline

## API Endpoint
```
GET /apiV1/prescription/
```

## Purpose
Provide prescription history data to populate the visit timeline with patient's past visits in chronological order.

## Query Parameters
```json
{
  "patient": "patient_id",           // Required - Filter by patient ID
  "doctor": "doctor_id",             // Optional - Filter by doctor ID  
  "ordering": "-created_at",         // Optional - Sort order (default: newest first)
  "limit": 10,                       // Optional - Limit results (default: all)
  "date_gte": "2024-01-01",          // Optional - Filter by date range (from)
  "date_lte": "2024-12-31"           // Optional - Filter by date range (to)
}
```

## Required Response Format

### Primary Response Structure
```json
{
  "count": 25,
  "next": null,
  "previous": null,
  "results": [
    // Array of prescription objects (see structure below)
  ]
}
```

### Individual Prescription Object Structure
```json
{
  "id": "uuid_or_integer",
  "created_at": "2024-05-01T10:30:00Z",        // Visit date/time
  "updated_at": "2024-05-01T10:45:00Z",
  
  // Doctor Information
  "doctor": {
    "id": "doctor_id",
    "first_name": "Sarah",
    "last_name": "Johnson",
    "name": "Dr. Sarah Johnson"
  },
  
  // Patient Information  
  "patient": "patient_id",
  "patient_name": "John Doe",
  "patient_age": "45 years",
  "patient_gender": "Male",
  
  // Visit Data - REQUIRED FOR TIMELINE
  "complaints": ["Headache", "Nausea", "Dizziness"],
  "diagnosis": ["Migraine", "Dehydration"],
  "medicines": [
    {
      "type": "Tab",
      "drug_name": "Paracetamol",
      "dosage_frequency": "Twice daily",
      "instructions": "After food",
      "duration_type": "Daily",
      "duration": "5 days"
    },
    {
      "type": "Syrup", 
      "drug_name": "ORS",
      "dosage_frequency": "As needed",
      "instructions": "Mix with water",
      "duration_type": "Daily",
      "duration": "3 days"
    }
  ],
  "investigations": ["CBC", "Blood Pressure", "Chest X-ray"],
  "advice": ["Rest", "Hydration", "Avoid screen time"],
  "tests_for_next_visit": ["Follow-up CBC", "Blood pressure check"],
  
  // Vitals Data - REQUIRED FOR TIMELINE
  "vitals": {
    "weight": "70 kg",
    "temperature": "98.6°F", 
    "pulse": "72 bpm",
    "spo2": "98%",
    "blood_pressure": "120/80 mmHg",
    "respiratory_rate": "16 breaths/min",
    "height": "175 cm",
    "blood_group": "O+"
  },
  
  // Additional Fields (Optional but recommended)
  "notes": "Patient responded well to treatment",
  "follow_up_date": "2024-05-08",
  "next_follow_up": "2024-05-08T10:30:00Z",
  "is_prescription_generated": true,
  "is_accepted": true,
  "appointment_id": "appointment_uuid"
}
```

## Field Mapping to Timeline Components

### 1. Vital Signs Section
```json
"vitals": {
  "weight": "70 kg",           // → Weight display
  "temperature": "98.6°F",     // → Temperature display  
  "pulse": "72 bpm",           // → Pulse display
  "spo2": "98%",               // → SpO2 display
  "blood_pressure": "120/80",  // → BP display (format: low/high)
  "respiratory_rate": "16",    // → Respiratory rate
  "height": "175 cm",          // → Height display
  "blood_group": "O+"          // → Blood group display
}
```

### 2. Complaints Section
```json
"complaints": ["Headache", "Nausea", "Dizziness"]
```
- Array of strings or single string
- Displayed as individual chips/tags

### 3. Diagnosis Section  
```json
"diagnosis": ["Migraine", "Dehydration"]
```
- Array of strings or single string
- Displayed as individual chips/tags

### 4. Medicine Section
```json
"medicines": [
  {
    "type": "Tab",                    // Medicine type (Tab, Capsule, Syrup, etc.)
    "drug_name": "Paracetamol",       // Medicine name
    "dosage_frequency": "Twice daily", // How often to take
    "instructions": "After food",    // Special instructions
    "duration_type": "Daily",         // Duration type
    "duration": "5 days"              // How long
  }
]
```
- Array of medicine objects
- Displayed as table with columns: Type, Medicine, Frequency, Instructions, Duration

### 5. Investigation Section
```json
"investigations": [
  {
    "parameter": "CBC",
    "result": "Normal",
    "unit": "cells/mcL",
    "ref_range": "4.5-11.0",
    "past_result": "4.8 cells/mcL"
  },
  {
    "parameter": "Blood Pressure",
    "result": "120/80",
    "unit": "mmHg",
    "ref_range": "90/60 - 120/80",
    "past_result": "118/78 mmHg"
  },
  {
    "parameter": "Chest X-ray",
    "result": "Clear",
    "unit": "",
    "ref_range": "Normal",
    "past_result": "Clear"
  }
]
```
- Array of investigation objects with detailed fields
- Displayed as table with columns: Parameter, Result, Unit, Reference Range, Past Result
- Each investigation should include:
  - `parameter` - Investigation name (required)
  - `result` - Current result value (required)
  - `unit` - Measurement unit (optional)
  - `ref_range` - Reference range (optional)
  - `past_result` - Previous result for comparison (optional)

### 6. Advice Section
```json
"advice": ["Rest", "Hydration", "Avoid screen time"]
```
- Array of strings or single string  
- Displayed as individual chips/tags

### 7. Test for Next Visit Section
```json
"tests_for_next_visit": ["Follow-up CBC", "Blood pressure check"]
```
- Array of strings or single string
- Displayed as individual chips/tags

## Response Validation Rules

### Required Fields (Must not be null/empty)
- `id` - Unique identifier
- `created_at` - Visit timestamp
- `doctor.name` or `doctor.first_name` + `doctor.last_name`
- At least one of: `complaints`, `diagnosis`, `medicines`, `investigations`, `advice`, `tests_for_next_visit`

### Optional Fields (Can be null/empty)
- `vitals` - Object or null
- `notes` - String or null
- `follow_up_date` - Date string or null
- `next_follow_up` - DateTime string or null

### Data Type Requirements
- Arrays should be arrays of strings
- Objects should follow the specified structure
- Dates should be ISO 8601 format
- Numbers should be strings with units included

## Error Handling

### Success Response (200 OK)
```json
{
  "count": 25,
  "next": null,
  "previous": null,
  "results": [/* prescription objects */]
}
```

### Error Responses
```json
// 401 Unauthorized
{
  "detail": "Authentication credentials were not provided."
}

// 404 Not Found  
{
  "detail": "No prescriptions found for this patient."
}

// 400 Bad Request
{
  "detail": "Invalid patient ID format."
}
```

## Performance Requirements

1. **Response Time**: < 500ms for typical queries
2. **Pagination**: Support for large datasets (>1000 records)
3. **Filtering**: Efficient filtering by patient, doctor, date range
4. **Sorting**: Default sort by `created_at` descending

## Integration Notes

### Frontend Usage
The frontend expects the response to be transformed into visit timeline format:

```javascript
const visits = prescriptions.map((prescription) => ({
  id: prescription.id,
  date: prescription.created_at,
  doctor_name: prescription.doctor?.first_name || prescription.doctor?.name || 'Unknown',
  doctor: prescription.doctor,
  vitals: prescription.vitals || {},
  complaints: prescription.complaints || [],
  diagnosis: prescription.diagnosis || [],
  medicines: prescription.medicines || [],
  investigations: prescription.investigations || [],
  advice: prescription.advice || [],
  tests_for_next_visit: prescription.tests_for_next_visit || []
}));
```

### Timeline Order
Visits should be sorted by `created_at` in descending order (newest first) for timeline display.

### Copy Functionality
Each section supports "Copy" functionality to transfer data to current prescription form.

## Testing Data Sample

```json
{
  "count": 3,
  "results": [
    {
      "id": "presc_001",
      "created_at": "2024-05-01T10:30:00Z",
      "doctor": {
        "id": "doc_001",
        "first_name": "Sarah", 
        "last_name": "Johnson"
      },
      "patient": "pat_001",
      "complaints": ["Headache", "Nausea"],
      "diagnosis": ["Migraine"],
      "medicines": [
        {
          "type": "Tab",
          "drug_name": "Paracetamol",
          "dosage_frequency": "Twice daily",
          "instructions": "After food", 
          "duration_type": "Daily",
          "duration": "5 days"
        }
      ],
      "investigations": [
        {
          "parameter": "CBC",
          "result": "Normal",
          "unit": "cells/mcL", 
          "ref_range": "4.5-11.0"
        }
      ],
      "advice": ["Rest"],
      "tests_for_next_visit": ["Follow-up CBC"],
      "vitals": {
        "weight": "70 kg",
        "temperature": "98.6°F",
        "pulse": "72 bpm",
        "spo2": "98%"
      }
    }
  ]
}
```

## Implementation Priority

1. **Phase 1**: Basic prescription data with required fields
2. **Phase 2**: Complete vitals data integration  
3. **Phase 3**: Advanced filtering and pagination
4. **Phase 4**: Performance optimization and caching

This API structure will fully support the visit timeline functionality with all required sections displayed in the correct order.
