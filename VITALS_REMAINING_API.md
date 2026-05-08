# Remaining APIs to Implement

## Vitals Signs APIs (Missing from Requirements)

Based on testing results, the following APIs from VITAL_SIGNS_BACKEND_REQUIREMENTS.md are **NOT IMPLEMENTED**:

### 1. Master Catalog API
**Endpoint**: `GET /apiV1/vital-signs/master-catalog`
**Status**: ❌ 404 Not Found
**Expected Response** (from requirements):
```json
{
  "vital_fields": [
    {
      "id": "weight",
      "label": "Weight",
      "type": "Number",
      "category": "basic",
      "default_unit": "Kg",
      "validation_rules": {
        "min": 0,
        "max": 700,
        "message": "Weight must be between 0-700 Kg"
      },
      "unit_options": [
        {"value": "Kg", "label": "Kilograms"},
        {"value": "Lbs", "label": "Pounds"}
      ]
    }
  ],
  "calculators": [
    {
      "id": "bmi",
      "label": "BMI",
      "formula": "weight / (height_in_meters ^ 2)",
      "depends_on": ["weight", "height"],
      "unit": "kg/m²"
    }
  ]
}
```

### 2. Doctor Settings APIs
**Endpoint**: `GET /apiV1/vital-settings/{doctor}/`
**Status**: ❌ 404 Not Found
**Expected Response**:
```json
{
  "doctor_id": 195,
  "visible_fields": [
    {
      "field_id": "weight",
      "sequence": 1,
      "is_visible": true,
      "default_unit": "Kg"
    }
  ],
  "visible_calculators": [
    {
      "calculator_id": "bmi",
      "is_visible": true,
      "sequence": 1
    }
  ]
}
```

**Endpoint**: `PUT /apiV1/vital-settings/{doctor}/`
**Status**: ❌ 404 Not Found
**Expected Request Body**:
```json
{
  "visible_fields": [
    {"field_id": "weight", "sequence": 1, "is_visible": true, "default_unit": "Kg"}
  ],
  "visible_calculators": [
    {"calculator_id": "bmi", "is_visible": true, "sequence": 1}
  ]
}
```

### 3. Patient Vitals History API
**Endpoint**: `GET /apiV1/patient/{id}/vitals/history?days=30&fields=weight,bp,pulse`
**Status**: ❌ 404 Not Found
**Expected Response**:
```json
{
  "patient_id": 456,
  "period": "30_days",
  "fields": ["weight", "bp", "pulse"],
  "history": [
    {
      "date": "2024-01-15T09:30:00Z",
      "prescription_id": 789,
      "values": {
        "weight": {"value": 70, "unit": "Kg"},
        "bp": {"systolic": 120, "diastolic": 80, "unit": "mmHg"},
        "pulse": {"value": 72, "unit": "/min"}
      }
    }
  ],
  "trends": {
    "weight": {"change": -1, "unit": "Kg", "trend": "decreasing"},
    "bp_systolic": {"change": -2, "unit": "mmHg", "trend": "improving"}
  }
}
```

## ✅ Existing Working APIs

### 1. Get Patient Vitals
**Endpoint**: `GET /apiV1/patient/{patient_id}/vitals/`
**Status**: ✅ WORKING
**Test Results**:
- **Patient ID**: 16257
- **Response**: Successfully returns vitals data
- **Fields**: All basic vitals supported (weight, height, BP, pulse, temperature, etc.)
- **Sample Response**:
```json
{
  "success": true,
  "patient_id": "16257",
  "patient_name": "VIJAYAA NNADU PATIL",
  "age": "67",
  "gender": "female",
  "vitals": {
    "weight": "70",
    "weight_unit": "kg",
    "height": "170",
    "height_unit": "cm",
    "temperature": "",
    "temperature_unit": "°F",
    "pulse": "",
    "low_bp": "",
    "high_bp": "",
    "bp_unit": "mmHg",
    "spo2": ""
  }
}
```

### 2. Update Patient Vitals
**Endpoint**: `PUT /apiV1/patient/{patient_id}/vitals/`
**Status**: ✅ WORKING
**Test Results**:
- **Patient ID**: 16257
- **Update Data**: `{"weight": 70, "height": 170}`
- **Response**: Successfully updated
- **Sample Response**:
```json
{
  "success": true,
  "message": "Vitals updated successfully",
  "patient_id": 16257,
  "updated_fields": ["weight", "height", "vital_updated_date"],
  "vital_updated_date": "2026-05-07"
}
```

## 🎯 Summary

- **Implemented**: 2/5 APIs (40%)
- **Missing**: 3/5 APIs (60%)
- **Priority**: Master Catalog and Doctor Settings APIs needed for frontend configuration
- **Blocker**: History API needed for trends analysis

## 📋 Test Credentials Used

- **Doctor Contact**: 8806010415
- **Password**: Rakesh@0088
- **Doctor ID**: 195
- **Test Patient ID**: 16257
- **Base URL**: https://apidemo.welldonehealth.in