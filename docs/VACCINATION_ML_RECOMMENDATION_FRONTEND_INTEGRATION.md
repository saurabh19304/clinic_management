# Vaccination ML Recommendation API — Frontend Integration Guide

> **For:** Frontend Team
> **Auth:** `Authorization: Bearer <JWT_TOKEN>` (all vaccination APIs require it)

This document describes the **ML Vaccination Recommendation** endpoint. It is the
"smart suggestion" screen that recommends which vaccine doses a patient should
receive next, based on:

1. The patient's **date of birth** → current age in days
2. The patient's **gender**
3. The patient's **vaccination history** (what they have already received)
4. The official **vaccination schedule** (`vaccination_master.csv`)
5. The **ML model** (`vaccination_recommendation_model.pkl`, RandomForest) which
   ranks the applicable doses

---

## 1. Endpoint

| Item | Value |
| :--- | :--- |
| **URL** | `POST /apiV1/vaccination/recommendation/` |
| **Auth** | Bearer token required |
| **Content-Type** | `application/json` |

## 2. Request Body

You only need to send the patient ID. Everything else is fetched automatically
by the backend.

```json
{
  "patient_id": 28022
}
```

| Field | Type | Required | Description |
| :--- | :--- | :--- | :--- |
| `patient_id` | integer | Yes | Patient primary key (from the patient profile) |

---

## 3. Success Response (`200 OK`)

```json
{
  "status": true,
  "message": "Vaccination recommendations generated successfully.",
  "data": {
    "patient": {
      "id": 36791,
      "name": "PALAK KESWANI",
      "gender": "Female",
      "dob": "2006-07-19",
      "age_days": 7360
    },
    "vaccination_history": {
      "completed_dose_ids": ["3-1", "5-1"],
      "completed_dose_count": 2
    },
    "recommendations": [
      {
        "vaccine": {
          "id": "1",
          "name": "BCG"
        },
        "dose": {
          "id": "1-1",
          "name": "BCG Dose 1",
          "sequence": 1
        },
        "scheduled_age": {
          "value": "0",
          "type": "days",
          "days": 0.0
        },
        "timing": {
          "category": "overdue",
          "age_difference_days": 7360.0,
          "is_due": true,
          "is_overdue": true,
          "is_future": false
        },
        "manufacturer": {
          "id": "MFR-46c4796a",
          "name": "Shaanxi Pharmaceutical Group Co."
        },
        "brand": {
          "id": "BRD-5c7a8013",
          "name": "BCG Vaccine for Intradermal Injection"
        },
        "route": "ID",
        "site": "left_arm",
        "ml_score": 0.9952,
        "master_confidence_score": 1.0
      }
    ],
    "count": 5
  }
}
```

### 3.1 Top-level fields

| Field | Type | Description |
| :--- | :--- | :--- |
| `status` | boolean | `true` when recommendations were generated (`false` if none). |
| `message` | string | Human-readable message. |
| `data.patient` | object | Patient id, name, gender, DOB, and age in days. |
| `data.vaccination_history` | object | Dose IDs the patient already received (mapped from DB to CSV ids) and the count. |
| `data.recommendations` | array | Ordered list of recommended doses (best first). Max 5. |
| `data.count` | number | Number of recommendations (equals `recommendations.length`). |

### 3.2 One recommendation item

| Field | Type | Description |
| :--- | :--- | :--- |
| `vaccine.id` | string | CSV vaccine id (e.g. `"1"`) |
| `vaccine.name` | string | Vaccine name from the master CSV (e.g. `"BCG"`) |
| `dose.id` | string | CSV dose id (e.g. `"1-1"`) |
| `dose.name` | string | Dose label (e.g. `"BCG Dose 1"`) |
| `dose.sequence` | number | Dose number (1, 2, 3 ...) |
| `scheduled_age.value` | string | Age value from schedule (e.g. `"0"`) |
| `scheduled_age.type` | string | `birth`, `day`, `week`, `month`, `year` |
| `scheduled_age.days` | number | The same age converted to days |
| `timing.category` | string | `overdue`, `due`, or `future` |
| `timing.age_difference_days` | number | How far the patient is from the scheduled age (negative = not due yet) |
| `timing.is_due` | boolean | `true` when the dose is due today |
| `timing.is_overdue` | boolean | `true` when the due date already passed (>14 days late) |
| `timing.is_future` | boolean | `true` when it is not due yet (within the 14-day early window) |
| `manufacturer.id` / `.name` | string | Manufacturer from the CSV (may be empty) |
| `brand.id` / `.name` | string | Brand from the CSV (may be empty) |
| `route` | string | `IM`, `SC`, `ID`, `ORAL`, `NASAL` (may be empty) |
| `site` | string | Injection site (may be empty) |
| `ml_score` | number | 0–1 model confidence; higher = more relevant at this age |
| `master_confidence_score` | number | 0–1 completeness of the CSV master row |

### 3.3 Timing categories (for your UI badges)

| `timing.category` | Meaning | Suggested UI |
| :--- | :--- | :--- |
| `overdue` | Should have been given already | Red / "Overdue" |
| `due` | Due right now | Amber / "Due today" |
| `future` | Coming up soon | Blue / "Upcoming" |

---

## 4. Error Responses

**Missing `patient_id` — `400 Bad Request`**
```json
{
  "status": false,
  "message": "patient_id is required.",
  "data": null
}
```

**Unknown / deleted patient — `404 Not Found`**
```json
{
  "status": false,
  "message": "Patient not found.",
  "data": null
}
```

**Patient has no date of birth — `400 Bad Request`**
```json
{
  "status": false,
  "message": "Patient date of birth is not available.",
  "data": null
}
```

**DOB in the future — `400 Bad Request`**
```json
{
  "status": false,
  "message": "Patient date of birth cannot be in the future.",
  "data": null
}
```

**No valid dose at this age — `200 OK` with empty list**
```json
{
  "status": true,
  "message": "No valid vaccination dose is applicable at this age.",
  "data": {
    "patient": { "age_days": 7305, "gender": "Female", "completed_dose_count": 0 },
    "recommendations": [],
    "count": 0
  }
}
```

> When `status` is `true` but `count` is `0`, show an empty state, e.g.
> "No vaccinations due for this patient right now."

---

## 5. Frontend Checklist

- [ ] Call `POST /apiV1/vaccination/recommendation/` with `{"patient_id": <id>}`.
- [ ] Show the top 5 doses from `data.recommendations` (already sorted best-first).
- [ ] Show dose name + vaccine name, and the timing badge from `timing.category`.
- [ ] Use `ml_score` for a "match %" display if desired (multiply by 100).
- [ ] Hide/protect doses already in `data.vaccination_history.completed_dose_ids` (they are already excluded from recommendations).
- [ ] Handle `400` / `404` responses with the backend messages as shown above.
- [ ] Handle 401 (expired token) with the app's standard re-login flow.