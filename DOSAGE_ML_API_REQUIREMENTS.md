# Backend Requirements & API Specification for Dosage ML Service

## 1. Overview
This document specifies the backend API requirements and data contracts for the **Machine Learning (ML) Dosage Recommendation Service** in the Welldone Health EMR Clinic Dashboard.

The frontend consumes this service to provide intelligent, confidence-scored dosage recommendations, autofill dosage frequency, intake instructions, duration, dose unit, route, and quantity, and rank candidate suggestions in real-time as doctors prescribe medicines.

---

## 2. API Endpoints

### 2.1 Get ML Dosage Recommendation (Single / Top Prediction)
- **Method:** `POST` or `GET`
- **Endpoint:** `/apiV1/dosage/`
- **Description:** Returns the primary dosage recommendation along with ranked candidate suggestion lists and individual field confidence scores for a specific medicine.

#### Request Parameters / Body:
```json
{
  "medicine": "Metformin 500 TAB",
  "composition": "Metformin Hydrochloride 500mg",
  "age": 45,
  "weight": 70,
  "gender": "male",
  "patient_id": 1234,
  "doctor_id": 56
}
```

#### Response Format (`200 OK`):
```json
{
  "success": true,
  "message": "Dosage recommendation retrieved from ML service",
  "data": {
    "medicine": "Metformin 500 TAB",
    "type": "TAB",
    "dosage_form": "TAB",
    "dosage_form_confidence": 0.98,
    "dosage_form_suggestions": [
      { "value": "TAB", "confidence": 0.98 },
      { "value": "CAP", "confidence": 0.02 }
    ],

    "frequency": "BD",
    "frequency_confidence": 0.9996,
    "frequency_suggestions": [
      { "value": "BD", "confidence": 0.9996 },
      { "value": "OD", "confidence": 0.85 },
      { "value": "1-0-1", "confidence": 0.9996 },
      { "value": "1-0-0", "confidence": 0.85 }
    ],

    "instructions": "after_food",
    "instructions_confidence": 0.9996,
    "instructions_suggestions": [
      { "value": "after_food", "confidence": 0.9996 },
      { "value": "before_food", "confidence": 0.12 },
      { "value": "with_water", "confidence": 0.65 }
    ],

    "duration": 30,
    "duration_confidence": 0.92,
    "duration_suggestions": [
      { "value": 30, "confidence": 0.92 },
      { "value": 15, "confidence": 0.60 },
      { "value": 7, "confidence": 0.40 }
    ],

    "duration_type": "Days",
    "duration_type_confidence": 0.98,
    "duration_type_suggestions": [
      { "value": "Days", "confidence": 0.98 },
      { "value": "Weeks", "confidence": 0.70 },
      { "value": "Months", "confidence": 0.85 }
    ],

    "dose": "500",
    "dose_confidence": 0.95,
    "dose_suggestions": [
      { "value": "500", "confidence": 0.95 },
      { "value": "1000", "confidence": 0.35 }
    ],

    "dose_unit": "mg",
    "dose_unit_confidence": 0.99,
    "dose_unit_suggestions": [
      { "value": "mg", "confidence": 0.99 },
      { "value": "ml", "confidence": 0.05 }
    ],

    "quantity": 60,
    "quantity_confidence": 0.91,
    "quantity_suggestions": [
      { "value": 60, "confidence": 0.91 },
      { "value": 30, "confidence": 0.55 }
    ],

    "route_of_administration": "oral",
    "route_confidence": 0.99,
    "route_suggestions": [
      { "value": "oral", "confidence": 0.99 }
    ],

    "match_score": 96.5,
    "confidence_score": 0.97
  }
}
```

---

### 2.2 Get Ranked Dosage Candidates / Regimens (Multi-Option Recommendations)
- **Method:** `GET` or `POST`
- **Endpoint:** `/apiV1/dosage-recommendations/`
- **Description:** Returns ranked dosage candidate regimens for the prescribed medicine (e.g. Standard Dose vs Low Dose vs Tapering).

#### Request Query / Body:
```
GET /apiV1/dosage-recommendations/?medicine=Metformin+500+TAB&doctor_id=56
```

#### Response Format (`200 OK`):
```json
{
  "success": true,
  "data": [
    {
      "id": "rec_1",
      "rank": 1,
      "display_strength": "500 mg",
      "dosage_form": "TAB",
      "frequency": "1-0-1",
      "frequency_display": "Twice daily (after food)",
      "instructions": "after_food",
      "duration": 30,
      "duration_type": "Days",
      "dose": "500",
      "dose_unit": "mg",
      "quantity": 60,
      "route_of_administration": "oral",
      "match_score": 98.0,
      "confidence_score": 0.99,
      "frequency_confidence": 0.99,
      "instructions_confidence": 0.99,
      "duration_confidence": 0.94,
      "duration_type_confidence": 0.98,
      "dosage_form_confidence": 0.99,
      "quantity_confidence": 0.92
    },
    {
      "id": "rec_2",
      "rank": 2,
      "display_strength": "500 mg",
      "dosage_form": "TAB",
      "frequency": "1-0-0",
      "frequency_display": "Once daily (morning after breakfast)",
      "instructions": "after_food",
      "duration": 15,
      "duration_type": "Days",
      "dose": "500",
      "dose_unit": "mg",
      "quantity": 15,
      "route_of_administration": "oral",
      "match_score": 85.0,
      "confidence_score": 0.88,
      "frequency_confidence": 0.88,
      "instructions_confidence": 0.95,
      "duration_confidence": 0.80,
      "duration_type_confidence": 0.98,
      "dosage_form_confidence": 0.99,
      "quantity_confidence": 0.75
    }
  ]
}
```

---

## 3. Field Definitions & Confidence Value Conventions

| Field Name | Type | Value Range | Description |
| :--- | :--- | :--- | :--- |
| `match_score` | `number` | `0` to `100` (or `0.0` to `1.0`) | Overall match percentage for the medicine and clinical profile. |
| `confidence_score` | `number` | `0.0` to `1.0` (or `0` to `100`) | Overall ML model certainty score. |
| `dosage_form_confidence` | `number` | `0.0` to `1.0` | Probability for the recommended drug form (TAB, CAP, SYP, INJ, etc.). |
| `frequency_confidence` | `number` | `0.0` to `1.0` | Probability for the recommended frequency (BD, OD, TDS, 1-0-1, etc.). |
| `instructions_confidence` | `number` | `0.0` to `1.0` | Probability for the timing instruction (after_food, before_food, etc.). |
| `duration_confidence` | `number` | `0.0` to `1.0` | Probability for the duration number (5, 7, 10, 15, 30, etc.). |
| `duration_type_confidence` | `number` | `0.0` to `1.0` | Probability for duration type (Days, Weeks, Months). |
| `quantity_confidence` | `number` | `0.0` to `1.0` | Probability for calculated total units. |
| `*_suggestions` | `array` | Array of `{ value, confidence }` | Ranked alternative values with individual confidence scores. |

> **Note on Scales:** The frontend automatically handles both 0.0–1.0 decimal scales (`0.996` -> `100%`) and 0–100 percentage scales (`99.6` -> `100%`).
