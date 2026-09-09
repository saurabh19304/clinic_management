# Backend Growth Chart API Specification & Requirements

This document outlines the API contracts, payload schemas, and backend requirements for the **Pediatric Growth Chart** module in the WellDone Health EMR platform.

---

## 1. Endpoints Overview

| Action | HTTP Method | Endpoint | Description |
| :--- | :--- | :--- | :--- |
| **Get Growth Records** | `GET` | `/apiV1/growth-chart/patient/{patient_id}/records/` | Fetches all historical pediatric growth measurements for a patient |
| **Add Growth Record** | `POST` | `/apiV1/growth-chart/patient/{patient_id}/records/` | Adds a new growth measurement (height, weight, head circumference, etc.) |
| **Delete Growth Record** | `DELETE` | `/apiV1/growth-chart/patient/{patient_id}/records/{record_id}/` | Removes an incorrect or duplicate measurement entry |
| **Get WHO Standards** *(Optional)* | `GET` | `/apiV1/growth-chart/standards/?metric={metric}&gender={gender}` | Returns WHO reference percentiles (P3, P15, P50, P85, P97) |

> **Frontend Fallback Graceful Degradation:**
> The frontend (`growthChartService.js`) is designed to work immediately. If `/apiV1/growth-chart/` endpoints return `404`, the frontend automatically falls back to reading historical measurements from `/apiV1/patient/{patient_id}/vitals/history` and saves records to `/apiV1/patient/{patient_id}/vitals/`. Furthermore, full WHO 0–60 month standards are built-in client-side with percentile and Z-score calculators.

---

## 2. Get Growth Records (`GET`)

### 2.1 Endpoint
`GET /apiV1/growth-chart/patient/{patient_id}/records/`

### 2.2 Headers
- `Authorization: Bearer <jwt_token>` (or session cookie)

### 2.3 Success Response (`200 OK`)
```json
{
  "status": "success",
  "patient_id": "12345",
  "dob": "2024-03-15",
  "gender": "male",
  "records": [
    {
      "id": "rec_001",
      "visit_date": "2024-03-15",
      "age_months": 0,
      "age_label": "Birth",
      "weight": 3.4,
      "weight_unit": "kg",
      "height": 50.2,
      "height_unit": "cm",
      "head_circumference": 34.5,
      "head_circumference_unit": "cm",
      "bmi": 13.5,
      "percentile": 52,
      "z_score": 0.05,
      "growth_status": "Normal",
      "notes": "Healthy term delivery"
    },
    {
      "id": "rec_002",
      "visit_date": "2024-06-15",
      "age_months": 3,
      "age_label": "3 Mos",
      "weight": 6.2,
      "weight_unit": "kg",
      "height": 61.4,
      "height_unit": "cm",
      "head_circumference": 40.2,
      "head_circumference_unit": "cm",
      "bmi": 16.4,
      "percentile": 55,
      "z_score": 0.13,
      "growth_status": "Normal",
      "notes": "Well child visit 3m"
    },
    {
      "id": "rec_003",
      "visit_date": "2024-09-15",
      "age_months": 6,
      "age_label": "6 Mos",
      "weight": 7.8,
      "weight_unit": "kg",
      "height": 67.5,
      "height_unit": "cm",
      "head_circumference": 43.0,
      "head_circumference_unit": "cm",
      "bmi": 17.1,
      "percentile": 60,
      "z_score": 0.25,
      "growth_status": "Normal",
      "notes": "Complementary feeding started"
    }
  ]
}
```

---

## 3. Add Growth Record (`POST`)

### 3.1 Endpoint
`POST /apiV1/growth-chart/patient/{patient_id}/records/`

### 3.2 Request Body Schema
```json
{
  "visit_date": "2025-03-15",
  "age_months": 12,
  "weight": 9.6,
  "weight_unit": "kg",
  "height": 75.8,
  "height_unit": "cm",
  "head_circumference": 46.0,
  "head_circumference_unit": "cm",
  "notes": "1-year milestone checkup"
}
```

### 3.3 Field Specifications & Validations
| Field Name | Type | Required | Validation Rules | Description |
| :--- | :--- | :--- | :--- | :--- |
| `visit_date` | String (YYYY-MM-DD) | **Yes** | Valid ISO date `<= today` | Date measurement was taken |
| `age_months` | Number (Float) | Optional | `>= 0` | Age in months at measurement date (backend can auto-compute from `dob` and `visit_date`) |
| `weight` | Number (Float) | Optional | `0.5` to `150.0` | Patient weight in kg |
| `weight_unit` | String | Optional | `"kg"` or `"lbs"` (default `"kg"`) | Weight unit |
| `height` | Number (Float) | Optional | `25.0` to `250.0` | Patient length / height in cm |
| `height_unit` | String | Optional | `"cm"` or `"in"` (default `"cm"`) | Height unit |
| `head_circumference` | Number (Float) | Optional | `20.0` to `70.0` | Pediatric head circumference in cm |
| `head_circumference_unit` | String | Optional | `"cm"` or `"in"` (default `"cm"`) | Head circumference unit |
| `notes` | String | Optional | Max 500 characters | Clinical observation notes |

### 3.4 Success Response (`201 Created`)
```json
{
  "status": "success",
  "message": "Growth measurement recorded successfully",
  "data": {
    "id": "rec_004",
    "patient_id": "12345",
    "visit_date": "2025-03-15",
    "age_months": 12,
    "age_label": "12 Mos",
    "weight": 9.6,
    "height": 75.8,
    "bmi": 16.7,
    "head_circumference": 46.0,
    "percentile": 50,
    "z_score": 0.0,
    "growth_status": "Normal",
    "notes": "1-year milestone checkup"
  }
}
```

---

## 4. Delete Growth Record (`DELETE`)

### 4.1 Endpoint
`DELETE /apiV1/growth-chart/patient/{patient_id}/records/{record_id}/`

### 4.2 Success Response (`200 OK`)
```json
{
  "status": "success",
  "message": "Record deleted successfully"
}
```

---

## 5. Summary of Chart Libraries Used in Frontend

- **Installed Library**: `highcharts` (v11.2.0) with `highcharts-react-official` (v3.2.1).
- **Module**: `highcharts/highcharts-more` initialized safely for `arearange` shaded normal corridors (15th–85th percentile), with automatic fallback to `areaspline` / multi-curve splines.
- **Reference Standard**: 2006 WHO Child Growth Standards (0 to 60 months) covering:
  1. Weight-for-Age (kg)
  2. Length/Height-for-Age (cm)
  3. BMI-for-Age ($kg/m^2$)
  4. Head Circumference-for-Age (cm)
