# Vaccination Autofill & ML Recommendation API

## Overview

This document describes the vaccination **master-data autofill APIs** and the **ML-based vaccination recommendation API** implemented in the Welldone backend.

It is intended for both the **backend and frontend teams** so they know:
- which endpoints are available
- request parameters/body
- response structure
- where the data comes from
- which operations are GET vs DB-based POST/PATCH
- how the recommendation flow works

---

# 1. Data Sources and Architecture

The vaccination module uses two different sources depending on the operation.

```text
                         Welldone Backend
                               |
                 +-------------+-------------+
                 |                           |
                 v                           v
       Master / Reference Data        Patient Live Data
                 |                           |
                 v                           v
     vaccination_master.csv          Django Database
                 |                           |
                 +-------------+-------------+
                               |
                               v
                    ML Recommendation Service
                               |
                               v
                    Recommendation API
```

### Master/reference GET APIs

The following GET APIs read vaccination master/reference information from:

```text
vaccination/vaccination_master.csv
```

This includes:
- vaccine names and IDs
- dose schedules
- manufacturers
- brands
- route
- administration site
- schedule age
- master-data confidence score

### Patient/live data

Patient vaccination history and actual administered vaccinations remain database-based.

The Django database is used for:
- Patient
- Appointment
- PatientVaccine
- VaccinationRecord
- actual administered vaccination history
- vaccination updates
- vaccination edits

### Important

POST/PATCH vaccination operations remain database-based.

The GET master APIs do **not** write data back to the CSV.

There is currently no CSV-to-database synchronization as part of this implementation.

---

# 2. Vaccination Autofill APIs

Base URL:

```text
/apiV1/vaccination/
```

## 2.1 Get all vaccines

### Endpoint

```http
GET /apiV1/vaccination/vaccines/
```

### Optional search

```http
GET /apiV1/vaccination/vaccines/?search=BCG
```

### Response

```json
{
  "status": true,
  "message": "Vaccines fetched successfully.",
  "count": 12,
  "data": [
    {
      "id": "1",
      "name": "BCG"
    }
  ]
}
```

### Frontend use

Use this endpoint for:
- vaccine dropdown
- vaccine search
- vaccine selection

---

# 3. Vaccine Autofill

## Endpoint

```http
GET /apiV1/vaccination/vaccines/autofill/?search=BCG
```

The endpoint returns the master information associated with the selected vaccine.

### Response structure

```json
{
  "status": true,
  "message": "Vaccination details fetched successfully.",
  "data": {
    "vaccine": {
      "id": "1",
      "name": "BCG"
    },
    "doses": [],
    "manufacturers": [],
    "brands": []
  }
}
```

The actual `doses`, `manufacturers`, and `brands` arrays are populated from the vaccination master CSV.

### Frontend use

After the user selects/searches a vaccine, the frontend can call this endpoint to autofill:
- available doses
- manufacturers
- brands
- route
- site
- schedule information

---

# 4. Get Vaccine by ID

## Endpoint

```http
GET /apiV1/vaccination/vaccines/<vaccine_id>/
```

Example:

```http
GET /apiV1/vaccination/vaccines/1/
```

### Response

```json
{
  "status": true,
  "message": "Vaccine details fetched successfully.",
  "data": {
    "vaccine": {
      "id": "1",
      "name": "BCG"
    },
    "doses": [],
    "manufacturers": [],
    "brands": []
  }
}
```

---

# 5. Get Vaccine Doses

## Endpoint

```http
GET /apiV1/vaccination/doses/
```

Without a vaccine filter, the endpoint returns doses from the available master schedule.

### Filter by vaccine

```http
GET /apiV1/vaccination/doses/?vaccine=1
```

Example BCG response:

```json
{
  "status": true,
  "message": "Vaccine doses fetched successfully.",
  "count": 1,
  "data": [
    {
      "id": "1-1",
      "dose_name": "BCG Dose 1",
      "sequence": "1",
      "age_value": "0",
      "age_type": "day",
      "route": "ID",
      "site": "left_arm"
    }
  ]
}
```

---

# 6. Get Manufacturers

## Endpoint

```http
GET /apiV1/vaccination/manufacturers/
```

### Response

```json
{
  "status": true,
  "message": "Manufacturers fetched successfully.",
  "count": 73,
  "data": [
    {
      "id": "MFR-...",
      "name": "..."
    }
  ]
}
```

Manufacturers are read from the master CSV.

The result is sorted by manufacturer name.

---

# 7. Get Vaccine Brands

## Endpoint

```http
GET /apiV1/vaccination/brands/
```

### Filter by vaccine

```http
GET /apiV1/vaccination/brands/?vaccine=1
```

### Filter by manufacturer

```http
GET /apiV1/vaccination/brands/?vaccine=1&manufacturer=MFR-xxxx
```

### Response

```json
{
  "status": true,
  "message": "Vaccine brands fetched successfully.",
  "count": 22,
  "data": [
    {
      "id": "BRD-...",
      "name": "...",
      "manufacturer": {
        "id": "MFR-...",
        "name": "..."
      }
    }
  ]
}
```

---

# 8. ML Vaccination Recommendation API

## Endpoint

```http
POST /apiV1/vaccination/recommendation/
```

Authentication is required.

The endpoint accepts only the patient ID.

### Request

```json
{
  "patient_id": 28022
}
```

The backend automatically gets:

1. Patient
2. Date of birth
3. Gender
4. Current age in days
5. Patient vaccination history
6. Administered vaccination records
7. CSV vaccination schedule
8. ML recommendation model

The frontend does not need to calculate age or send vaccination history.

---

# 9. Recommendation Flow

```text
POST patient_id
        |
        v
Find Patient
        |
        v
Get DOB + Gender
        |
        v
Calculate current age in days
        |
        v
Get PatientVaccine records
        |
        v
Get VaccinationRecord
        |
        v
Keep only actually administered doses
        |
        v
Map DB vaccine/dose information
to CSV vaccine/dose IDs
        |
        v
Load vaccination_master.csv
        |
        v
Find valid schedule candidates
        |
        v
Remove completed doses
        |
        v
ML model ranks candidates
        |
        v
Return recommendations
```

---

# 10. Recommendation Response

Example response:

```json
{
  "status": true,
  "message": "Vaccination recommendations generated successfully.",
  "data": {
    "patient": {
      "id": 28022,
      "name": "PANKAJ PILLAI",
      "gender": "female",
      "dob": "2000-03-09",
      "age_days": 9682
    },
    "vaccination_history": {
      "completed_dose_ids": [
        "1-1",
        "2-1"
      ],
      "completed_dose_count": 2
    },
    "recommendations": [],
    "count": 5
  }
}
```

Each recommendation contains:

```json
{
  "vaccine": {
    "id": "3",
    "name": "Oral Polio Vaccine"
  },
  "dose": {
    "id": "3-1",
    "name": "OPV-0",
    "sequence": 1
  },
  "scheduled_age": {
    "value": "0",
    "type": "days",
    "days": 0.0
  },
  "timing": {
    "category": "overdue",
    "age_difference_days": 9682.0,
    "is_due": true,
    "is_overdue": true,
    "is_future": false
  },
  "manufacturer": {
    "id": "",
    "name": ""
  },
  "brand": {
    "id": "",
    "name": ""
  },
  "route": "ORAL",
  "site": "",
  "ml_score": 0.9377,
  "master_confidence_score": 0.92
}
```

---

# 11. Meaning of Recommendation Fields

## vaccine

The vaccine information from the master schedule.

```json
{
  "id": "3",
  "name": "Oral Polio Vaccine"
}
```

## dose

The specific dose being recommended.

```json
{
  "id": "3-1",
  "name": "OPV-0",
  "sequence": 1
}
```

## scheduled_age

The age at which the dose is scheduled according to the master schedule.

## timing

Shows whether the schedule point is:
- due
- overdue
- future

Example:

```json
"timing": {
  "category": "overdue",
  "is_due": true,
  "is_overdue": true,
  "is_future": false
}
```

## manufacturer

Manufacturer information available in the master data.

## brand

Brand information available in the master data.

## route

Administration route from the master data.

Examples:

```text
IM
ID
ORAL
```

## site

Recommended administration site when available in master data.

## ml_score

Score produced by the ML recommendation model and used to rank recommendation candidates.

This is a **model ranking score**, not a clinical probability or medical certainty.

## master_confidence_score

Confidence associated with the master-data record.

This comes from the master-data generation process and is separate from the ML score.

---

# 12. Important Difference: ML Score vs Master Confidence

There are two different scores.

```text
ml_score
    |
    +-- produced by ML model
    +-- used for ranking candidates
    +-- NOT a medical probability

master_confidence_score
    |
    +-- confidence in master-data record
    +-- based on the master-data generation/reference process
```

Frontend should display these as different concepts if they are displayed at all.

Do not label `ml_score` as:

```text
95% medically confident
```

Instead, it can be represented as a recommendation/model score.

---

# 13. Authentication

The recommendation endpoint uses:

```python
permission_classes = [IsAuthenticated]
```

Therefore the frontend/backend client must send the application's authentication credentials/token.

Example:

```http
Authorization: Bearer <access_token>
```

---

# 14. Frontend Integration Example

The frontend flow can be:

```text
Patient page
     |
     v
Get patient_id
     |
     v
POST /apiV1/vaccination/recommendation/
     |
     v
Display recommendations
```

Request:

```json
{
  "patient_id": 28022
}
```

Then read:

```javascript
response.data.data.recommendations
```

Depending on the final response structure used by the frontend integration.

---

# 15. Autofill Frontend Flow

Recommended UI flow:

```text
Select Vaccine
      |
      v
GET /vaccines/?search=<text>
      |
      v
Select Vaccine ID
      |
      v
GET /vaccines/autofill/?search=<vaccine_name>
      |
      +----> Doses
      |
      +----> Manufacturers
      |
      +----> Brands
      |
      +----> Route / Site
      |
      v
Populate vaccination form
```

---

# 16. Database vs CSV Responsibilities

| Function | Source |
|---|---|
| Vaccine master GET | CSV |
| Vaccine autofill GET | CSV |
| Dose GET | CSV |
| Manufacturer GET | CSV |
| Brand GET | CSV |
| Patient vaccination history | Database |
| Actual administered vaccination | Database |
| Vaccination update POST | Database |
| Vaccination edit PATCH | Database |
| Patient vaccination chart | Database |
| Recommendation schedule/master | CSV |
| Recommendation patient history | Database |
| Recommendation ranking | ML model |

---

# 17. Current ML Model

The recommendation service uses:

```text
vaccination/vaccination_recommendation_model.pkl
```

The recommendation service is:

```text
vaccination/recommendation_service.py
```

Training code:

```text
vaccination/ml_recommendation.py
```

Master-data loader:

```text
vaccination/csv_loader.py
```

---

# 18. Important Backend Note

The recommendation system currently combines:

```text
Django patient data
        +
Django vaccination history
        +
vaccination_master.csv
        +
ML model
```

The master schedule remains the source of vaccination schedule information.

The ML model is used to rank candidate recommendations; it should not be treated as the sole source of clinical vaccination policy.

---

# 19. API Quick Reference

| Method | Endpoint | Purpose | Source |
|---|---|---|---|
| GET | `/apiV1/vaccination/vaccines/` | List/search vaccines | CSV |
| GET | `/apiV1/vaccination/vaccines/autofill/` | Vaccine autofill | CSV |
| GET | `/apiV1/vaccination/vaccines/<id>/` | Vaccine details | CSV |
| GET | `/apiV1/vaccination/doses/` | List doses | CSV |
| GET | `/apiV1/vaccination/manufacturers/` | List manufacturers | CSV |
| GET | `/apiV1/vaccination/brands/` | List brands | CSV |
| POST | `/apiV1/vaccination/recommendation/` | ML recommendations | DB + CSV + ML |

---

# 20. Notes for Frontend Team

### For vaccine selection

Use:

```http
GET /apiV1/vaccination/vaccines/?search=BCG
```

### For autofill

Use:

```http
GET /apiV1/vaccination/vaccines/autofill/?search=BCG
```

### For patient recommendations

Only send:

```json
{
  "patient_id": 28022
}
```

The frontend does not need to send:
- DOB
- age
- gender
- completed doses
- vaccine history

The backend obtains these automatically.

---

# 21. Notes for Backend Team

Keep the separation:

```text
GET master/reference APIs
        ↓
vaccination_master.csv

POST/PATCH write operations
        ↓
Django database

Recommendation
        ↓
Patient DB
   +
Vaccination DB
   +
CSV schedule
   +
ML model
```

Do not make the recommendation API write to the CSV.

Do not use DB master IDs directly as CSV dose IDs. The recommendation flow maps administered DB vaccination history to the corresponding CSV dose IDs before filtering completed doses.

---

# 22. Testing

Example request:

```http
POST http://127.0.0.1:8000/apiV1/vaccination/recommendation/
```

Body:

```json
{
  "patient_id": 28022
}
```

Expected high-level result:

```text
status = true
patient information returned
vaccination history returned
recommendations returned
count returned
```

---

## Status

Implemented:
- CSV-based vaccination master GET APIs
- vaccine autofill
- dose lookup
- manufacturer lookup
- brand lookup
- automatic patient lookup
- automatic age calculation
- automatic vaccination history lookup
- DB-to-CSV administered-dose mapping
- ML recommendation service
- recommendation API
- authentication on recommendation API

Current implementation is intended as the backend API contract for frontend integration.
