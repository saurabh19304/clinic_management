# Backend Vitals API Specification & Requirements

This document specifies the required API contracts, payload schema, validation rules, and error response formats for the **Patient Vitals** endpoints (`/apiV1/patient/{patient_id}/vitals/`) in the WellDone Health EMR platform.

---

## 1. Endpoints Overview

| Action | HTTP Method | Endpoint | Description |
| :--- | :--- | :--- | :--- |
| **Get Patient Vitals** | `GET` | `/apiV1/patient/{patient_id}/vitals/` | Fetches the latest recorded vitals for the patient |
| **Save/Update Vitals** | `PUT` | `/apiV1/patient/{patient_id}/vitals/` | Saves or updates vitals captured by doctor/reception |
| **Get Vitals History** | `GET` | `/apiV1/patient/{patient_id}/vitals/history` | Fetches historical vitals trend data for charts |

---

## 2. Save / Update Vitals Contract (`PUT`)

### 2.1 Endpoint
`PUT /apiV1/patient/{patient_id}/vitals/`

### 2.2 Headers
- `Content-Type: application/json`
- `Authorization: Bearer <jwt_token>` (or clinic session cookie)

### 2.3 Payload Schema (JSON)

Below are the core and optional vitals fields accepted by the frontend. Fields that are not recorded can either be `null` or omitted from the payload.

```json
{
  "weight": 70.5,
  "weight_unit": "kg",
  "height": 175.0,
  "height_unit": "cm",
  "high_bp": 120,
  "low_bp": 80,
  "bp_unit": "mmHg",
  "bp_position": "sitting",
  "pulse": 72,
  "respiratory_rate": 16,
  "spo2": 98,
  "temperature": 98.6,
  "temperature_unit": "°F",
  "temperature_method": "oral",
  "glucose_level": 95,
  "waist": 82.0,
  "waist_unit": "cm",
  "hip": 94.0,
  "hip_unit": "cm",
  "head_circumference": 52.0,
  "head_circumference_unit": "cm",
  "lmp": "2026-07-21",
  "edo": "2027-04-28",
  "menstrual": 28,
  "blood_group": "O+",
  "allergy": "None",
  "medical_history": "Hypertension",
  "notes": "Routine checkup"
}
```

### 2.4 Field Specifications & Validation Rules

| Field Name | Type | Allowed Units / Values | Validation Rules | Description |
| :--- | :--- | :--- | :--- | :--- |
| `high_bp` | `number` / `integer` | — | `40 <= high_bp <= 300`. **Must be strictly greater than `low_bp`** | **Systolic Blood Pressure** (High BP) |
| `low_bp` | `number` / `integer` | — | `20 <= low_bp <= 200`. **Must be strictly less than `high_bp`** | **Diastolic Blood Pressure** (Low BP) |
| `bp_unit` | `string` | `"mmHg"`, `"kPa"` | Required if BP values provided | BP unit |
| `bp_position` | `string` | `"sitting"`, `"standing"`, `"lying"` | Optional | Position during BP measurement |
| `weight` | `number` (float) | — | `0.5 <= weight <= 500` | Body weight |
| `weight_unit` | `string` | `"kg"`, `"lbs"` | Required if `weight` is provided | Weight unit |
| `height` | `number` (float) | — | `10 <= height <= 300` | Body height |
| `height_unit` | `string` | `"cm"`, `"feet"`, `"meter"` | Required if `height` is provided | Height unit |
| `temperature` | `number` (float) | — | `85.0 <= temp <= 110.0` (°F) or `30.0 <= temp <= 43.0` (°C) | Body temperature |
| `temperature_unit` | `string` | `"°F"`, `"°C"`, `"F"`, `"C"` | Required if `temperature` is provided | Temperature unit |
| `temperature_method`| `string` | `"oral"`, `"axillary"`, `"tympanic"`, `"temporal"`, `"rectal"` | Optional | Measurement site |
| `pulse` | `integer` | — | `30 <= pulse <= 250` | Heart rate (bpm) |
| `respiratory_rate` | `integer` | — | `5 <= respiratory_rate <= 60` | Breaths per minute (/min) |
| `spo2` | `integer` / `number`| — | `50 <= spo2 <= 100` | Blood oxygen saturation (%) |
| `glucose_level` | `number` (float) | — | `20 <= glucose <= 600` | Blood glucose (mg/dL) |
| `waist` | `number` (float) | — | `20 <= waist <= 200` | Waist circumference |
| `waist_unit` | `string` | `"cm"`, `"inch"` | Required if `waist` is provided | Waist unit |
| `hip` | `number` (float) | — | `20 <= hip <= 200` | Hip circumference |
| `hip_unit` | `string` | `"cm"`, `"inch"` | Required if `hip` is provided | Hip unit |
| `head_circumference`| `number` (float) | — | `10 <= head_circumference <= 100` | Pediatric head circumference |
| `head_circumference_unit`| `string` | `"cm"`, `"inch"` | Required if `head_circumference` provided | Head circumference unit |
| `lmp` | `string` (date) | `"YYYY-MM-DD"` or `null` | Must be a valid date in the past (<= today, >= today - 300 days) | Last Menstrual Period date |
| `edo` | `string` (date) | `"YYYY-MM-DD"` or `null` | Must be a valid date format (`YYYY-MM-DD`). Typically `lmp + 280 days` | Estimated Date of Delivery / Ovulation |
| `menstrual` | `integer` | — | `15 <= menstrual <= 45` (default 28) | Menstrual cycle length in days |
| `blood_group` | `string` | `"A+"`, `"A-"`, `"B+"`, `"B-"`, `"O+"`, `"O-"`, `"AB+"`, `"AB-"` | Optional | Blood group |
| `allergy` | `string` | Text | Max 500 chars | Known patient allergies |
| `medical_history` | `string` | Text | Max 2000 chars | Past medical summary |
| `notes` | `string` | Text | Max 1000 chars | Doctor/nurse notes |

> [!IMPORTANT]
> **Key Rule on Blood Pressure**:
> `high_bp` is **Systolic BP** and `low_bp` is **Diastolic BP**.
> Validation MUST enforce that when both values are provided, `high_bp > low_bp`.
>
> **Key Rule on Dates (`lmp`, `edo`)**:
> The backend should accept dates formatted as ISO strings (`YYYY-MM-DD`), or `null` if cleared. Backend serializers should return clear errors if an unexpected type (e.g. object) is supplied.

---

## 3. Response Formats

### 3.1 Success Response (`200 OK`)
```json
{
  "success": true,
  "patient_id": 33503,
  "message": "Vitals updated successfully",
  "vitals": {
    "weight": 70.5,
    "weight_unit": "kg",
    "height": 175.0,
    "height_unit": "cm",
    "high_bp": 120,
    "low_bp": 80,
    "bp_unit": "mmHg",
    "bp_position": "sitting",
    "pulse": 72,
    "respiratory_rate": 16,
    "spo2": 98,
    "temperature": 98.6,
    "temperature_unit": "°F",
    "lmp": "2026-07-21",
    "edo": "2027-04-28"
  },
  "timestamp": "2026-09-05T05:00:00.000Z"
}
```

### 3.2 Validation Error Response (`400 Bad Request`)

When validation fails, the backend MUST return an `errors` object mapping each failing field to an array of human-readable error messages.

```json
{
  "success": false,
  "code": "VALIDATION_ERROR",
  "message": "Validation failed",
  "errors": {
    "high_bp": [
      "Systolic BP must be greater than Diastolic BP"
    ],
    "edo": [
      "Expected date format YYYY-MM-DD"
    ],
    "weight": [
      "Weight must be between 0.5 and 500 kg"
    ]
  },
  "timestamp": "2026-09-05T04:56:41.511623+00:00"
}
```

> [!TIP]
> Returning field-level errors inside `errors: { [field]: [messages] }` allows the frontend UI to display the exact invalid field directly to the doctor rather than a generic "Validation failed" alert.

### 3.3 Authorization Error (`403 Forbidden`)
```json
{
  "success": false,
  "code": "PERMISSION_DENIED",
  "detail": "You do not have permission to edit vitals for this patient."
}
```

---

## 4. Frontend Improvements Applied

1. **Fixed Blood Pressure Field Mapping**:
   The input fields before and after the slash (`/`) were previously inverted (`low_bp / high_bp`). They are now correctly wired as `high_bp / low_bp` (Systolic / Diastolic), with client-side verification that `high_bp > low_bp`.
2. **Fixed EDO Date Format & Auto-calculation**:
   The auto-calculator was previously assigning an object `{ value: 'YYYY-MM-DD', error: null }` directly to `vitalSign.edo`, which broke `dayjs()` ("EDO Invalid Date") and sent an object in the PUT payload. It now stores a clean ISO date string (`YYYY-MM-DD`) or `null`.
3. **Preserved Backend Field-Level Errors**:
   The frontend service `patientVitalsService.js` now forwards `errorData.errors` to the UI notification system so doctors can see exactly which field is out of range.
