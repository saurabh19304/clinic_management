# Growth Chart — Frontend Integration Guide

**Backend status:** Fully implemented, tested (75 automated tests + live end-to-end verification), pushed to GitHub (`testing` branch).
**Base URL:** same as rest of the app (`https://apidemo.welldonehealth.in` / your configured `BASE_URL`)
**Auth:** JWT Bearer token, same as every other API in this app (`Authorization: Bearer <token>`)

---

## 1. Endpoints

```
GET    /apiV1/growth-chart/patient/<patient_id>/records/
POST   /apiV1/growth-chart/patient/<patient_id>/records/
DELETE /apiV1/growth-chart/patient/<patient_id>/records/<record_id>/
```

`<patient_id>` and `<record_id>` are integers (Django numeric IDs — not string IDs).

---

## 2. GET — Fetch Growth History

**Request**
```http
GET /apiV1/growth-chart/patient/42/records/
Authorization: Bearer <jwt_token>
```

**Response — `200 OK`** (always 200, even with no records yet)
```json
{
  "status": "success",
  "patient_id": 42,
  "patient_name": "Aarav Sharma",
  "gender": "Male",
  "dob": "2024-03-15",
  "age": "1 yr 2 mos",
  "records": [
    {
      "id": 101,
      "visit_date": "2024-09-20",
      "age_months": 6.2,
      "age_label": "6 Mos",
      "weight": 7.9,
      "height": 67.4,
      "head_circumference": 43.1,
      "bmi": 17.4,
      "percentile": 48,
      "z_score": -0.04,
      "growth_status": "Normal",
      "notes": ""
    }
  ]
}
```
- `records` is sorted **chronologically ascending** by `visit_date`.
- Empty history → `"records": []`, still `200 OK` (never `404`).
- `age_label` is `"Birth"` at `age_months = 0`, otherwise `"<N> Mos"` (rounded whole months).
- Any of `head_circumference`, `bmi`, `percentile`, `z_score` may be `null` — see §4 for exactly when.

**Errors**
| Status | When |
|---|---|
| `401` | Missing/invalid JWT |
| `404` | Patient doesn't exist or isn't in the caller's branch |

---

## 3. POST — Record a Measurement

**Request**
```http
POST /apiV1/growth-chart/patient/42/records/
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "visit_date": "2025-05-20",
  "weight": 9.8,
  "weight_unit": "kg",
  "height": 76.5,
  "height_unit": "cm",
  "head_circumference": 46.2,
  "head_circumference_unit": "cm",
  "notes": "14-month routine milestone checkup"
}
```

| Field | Type | Required | Notes |
|---|---|---|---|
| `visit_date` | `"YYYY-MM-DD"` | No | Defaults to today if omitted |
| `weight` | number | **Yes, or `height`** | Max 2 decimal places |
| `weight_unit` | string | No | `"kg"` (default) or `"lbs"` |
| `height` | number | **Yes, or `weight`** | Max 2 decimal places |
| `height_unit` | string | No | `"cm"` (default), `"ft"`, `"Feet"`, `"in"`, `"inch"` |
| `head_circumference` | number | No | |
| `head_circumference_unit` | string | No | `"cm"` only (default) |
| `notes` | string | No | |

At least one of `weight` / `height` is required. Everything is converted to metric (kg / cm) and stored that way — the response always shows the **converted** value, never the raw input unit.

**Response — `201 Created`**
```json
{
  "status": "success",
  "message": "Growth measurement recorded successfully",
  "data": {
    "id": 104,
    "visit_date": "2025-05-20",
    "age_months": 14.2,
    "age_label": "14 Mos",
    "weight": 9.8,
    "height": 76.5,
    "head_circumference": 46.2,
    "bmi": 16.7,
    "percentile": 52,
    "z_score": 0.05,
    "growth_status": "Normal",
    "notes": "14-month routine milestone checkup",
    "patient_id": 42
  }
}
```

**Error responses — `400 Bad Request`**
```json
{ "status": "error", "message": "Either weight or height must be provided to record a growth measurement." }
```
```json
{ "status": "error", "message": "Unit 'stone' is not supported for weight. Supported units: kg, lbs." }
```
```json
{ "status": "error", "message": "Patient's date of birth is not set — cannot compute age_months." }
```
```json
{ "status": "error", "message": "visit_date cannot be before the patient's date of birth." }
```

| Status | When |
|---|---|
| `400` | Validation failure (see above) |
| `401` | Missing/invalid JWT |
| `404` | Patient doesn't exist or isn't in the caller's branch |

**Side effect (automatic, no separate call needed):** a successful `POST` also updates the patient's main profile (`weight`, `height`, `bmi`, `head_circumference`) with whatever was measured this visit — so the Patient Profile / Draft Prescription screens reflect it immediately. Fields **not** sent this visit are left untouched (e.g. a weight-only entry doesn't blank out a previously-recorded height).

---

## 4. When `bmi` / `percentile` / `z_score` are `null`

| Field | `null` when |
|---|---|
| `bmi` | `weight` or `height` wasn't provided this visit (needs both) |
| `percentile` / `z_score` | `weight` wasn't provided this visit, OR the patient's `gender` isn't `"Male"`/`"Female"`, OR `age_months` is outside 0–60 |

`percentile`/`z_score` currently reflect **weight-for-age only** (the WHO indicator computable from every visit — height-for-age and weight-for-height are not yet computed server-side). If your frontend already has its own WHO 2006 tables for height-for-age / weight-for-height, keep using those; only weight-for-age can be trusted from this API right now.

`growth_status` values: `"Normal"`, `"Underweight"`, `"Severely Underweight"` (WHO weight-for-age cutoffs). Stays `"Normal"` (the default) whenever percentile/z_score couldn't be computed — it does **not** mean "assessed and healthy" in that case, just "not flagged."

---

## 5. DELETE — Remove a Mis-entered Measurement

**Request**
```http
DELETE /apiV1/growth-chart/patient/42/records/104/
Authorization: Bearer <jwt_token>
```

**Response — `200 OK`**
```json
{ "status": "success", "message": "Growth record deleted successfully" }
```

**Errors**
| Status | When |
|---|---|
| `401` | Missing/invalid JWT |
| `404` | Patient not found, OR record doesn't exist, OR the record belongs to a **different** patient than the one in the URL (this is enforced — you can't delete another patient's record even by guessing an ID) |

This is a hard delete (no soft-delete/undo).

---

## 6. Quick Integration Checklist

- [ ] Point the Growth Chart screen's save action at `POST /apiV1/growth-chart/patient/{patient_id}/records/`
- [ ] Send whichever units the user picked in the unit selector (`weight_unit`/`height_unit`) — no need to convert client-side, backend does it
- [ ] Read `dob` + `gender` from the `GET` response to render WHO percentile curves
- [ ] Handle `records: []` as a valid empty state, not an error
- [ ] Treat `bmi`/`percentile`/`z_score` as optional/nullable in the UI — don't assume they're always present (see §4)
- [ ] Wire the delete (✕) button on each history row to `DELETE .../records/{record_id}/`
- [ ] No separate call needed to sync the patient's main vitals — `POST` already does it
