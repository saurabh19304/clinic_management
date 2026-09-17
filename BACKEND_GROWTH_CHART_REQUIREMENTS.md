# Pediatric Growth Chart — Backend API Specification & Requirements

**Document Purpose:** This document defines the backend database schema, API contracts, business logic, and endpoints required for the **Pediatric Growth Chart (WHO Child Growth Standards, 0–5 Years)** in the WellDone Health EMR.

---

## 1. Feature Overview & Architecture

### 1.1 What is this Feature?
The **Pediatric Growth Chart** is a clinical module used by pediatricians to monitor infant and child physical development from **birth to 5 years (0 to 60 months)** against the **World Health Organization (WHO) 2006 Child Growth Standards**.

It tracks:
1. **Weight for Age** (Girls & Boys, 0–60 months)
2. **Height for Age** (Girls & Boys, 0–60 months)
3. **Weight for Height** (Girls & Boys, 45–120 cm)

### 1.2 Important Distinction: Growth Chart vs. Vitals Chart
- This is **NOT** a general vitals chart. We do **not** plot blood pressure, pulse, temperature, SpO2, or respiratory rate.
- **Height and Weight** are simply the **raw physical measurements** supplied by the doctor to plot a visit point on the WHO Growth Curves.
- Each visit represents an entry in the child's longitudinal growth history.

### 1.3 User Workflow in Frontend
1. The doctor opens the patient's profile and navigates to the **Growth Chart**.
2. The frontend displays the child's historical curve (all past visits plotted over WHO percentile bands: 3rd, 15th, 50th, 85th, 97th).
3. The doctor inputs today's **Height** and **Weight** only (with unit selectors: cm / ft / in; kg / lbs).
4. The doctor clicks **Save Vitals** (or Save Measurement).
5. The frontend sends `POST /apiV1/growth-chart/patient/{patient_id}/records/`.
6. The graph immediately plots the new measurement on the curves, and updates the child's percentile and Z-score.

---

## 2. Recommended Database Schema (`growth_chart_records`)

For a relational database (PostgreSQL / MySQL / Django ORM), create a dedicated table linked to the patient:

```sql
CREATE TABLE growth_chart_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    patient_id VARCHAR(64) NOT NULL,
    visit_date DATE NOT NULL,
    age_months NUMERIC(5, 2) NOT NULL,       -- Child's exact age in months at time of visit
    weight NUMERIC(5, 2),                    -- Stored in standard Kilograms (Kg)
    height NUMERIC(5, 2),                    -- Stored in standard Centimeters (cm)
    head_circumference NUMERIC(5, 2),        -- Stored in standard Centimeters (cm) (Optional)
    bmi NUMERIC(5, 2),                       -- Auto-calculated: weight / (height/100)^2
    percentile INTEGER,                      -- Optional WHO percentile (1 - 99)
    z_score NUMERIC(4, 2),                   -- Optional WHO Z-score (-3.00 to +3.00)
    growth_status VARCHAR(32) DEFAULT 'Normal', -- 'Normal', 'Underweight', 'Stunted', etc.
    notes TEXT,                              -- Clinical observations
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE
);

CREATE INDEX idx_growth_records_patient ON growth_chart_records(patient_id, visit_date ASC);
```

### Django Model Reference:
```python
from django.db import models

class GrowthChartRecord(models.Model):
    patient = models.ForeignKey('Patient', on_delete=models.CASCADE, related_name='growth_records')
    visit_date = models.DateField()
    age_months = models.DecimalField(max_digits=5, decimal_places=2)
    weight = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)
    height = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)
    head_circumference = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)
    bmi = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)
    percentile = models.IntegerField(null=True, blank=True)
    z_score = models.DecimalField(max_digits=4, decimal_places=2, null=True, blank=True)
    growth_status = models.CharField(max_length=32, default='Normal')
    notes = models.TextField(blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'growth_chart_records'
        ordering = ['visit_date']
```

---

## 3. Required Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| **GET** | `/apiV1/growth-chart/patient/{patient_id}/records/` | Get child's chronological growth measurements |
| **POST** | `/apiV1/growth-chart/patient/{patient_id}/records/` | Record a new growth measurement visit |
| **DELETE** | `/apiV1/growth-chart/patient/{patient_id}/records/{record_id}/` | Delete an erroneous growth measurement |

---

## 4. API Contracts & Specifications

### 4.1 Get Patient Growth Records (`GET`)

Fetches all historical growth measurements for a child, ordered chronologically.

#### Request
```http
GET /apiV1/growth-chart/patient/12345/records/ HTTP/1.1
Host: api.welldonehealth.in
Authorization: Bearer <jwt_token>
```

#### Success Response (`200 OK`)
```json
{
  "status": "success",
  "patient_id": "12345",
  "patient_name": "Aarav Sharma",
  "gender": "Male",
  "dob": "2024-03-15",
  "age": "1 yr 2 mos",
  "records": [
    {
      "id": "gc_001",
      "visit_date": "2024-03-15",
      "age_months": 0.0,
      "age_label": "Birth",
      "weight": 3.3,
      "height": 50.0,
      "head_circumference": 34.0,
      "bmi": 13.2,
      "percentile": 50,
      "z_score": 0.00,
      "growth_status": "Normal"
    },
    {
      "id": "gc_002",
      "visit_date": "2024-06-18",
      "age_months": 3.1,
      "age_label": "3 Mos",
      "weight": 6.4,
      "height": 61.2,
      "head_circumference": 40.5,
      "bmi": 17.1,
      "percentile": 48,
      "z_score": -0.05,
      "growth_status": "Normal"
    },
    {
      "id": "gc_003",
      "visit_date": "2024-09-20",
      "age_months": 6.2,
      "age_label": "6 Mos",
      "weight": 7.9,
      "height": 67.4,
      "head_circumference": 43.1,
      "bmi": 17.4,
      "percentile": 52,
      "z_score": 0.08,
      "growth_status": "Normal"
    }
  ]
}
```

> [!IMPORTANT]
> - Always include `dob` and `gender` in the response header or patient object. The frontend needs the child's exact birth date and biological sex to render the WHO percentile curves.
> - If no records exist yet for this patient, return an empty array `"records": []` with status `200 OK` (do NOT return `404`).

---

### 4.2 Add Growth Measurement (`POST`)

Triggered when the doctor enters Height and Weight and clicks **Save Vitals** in the Growth Chart module.

#### Request
```http
POST /apiV1/growth-chart/patient/12345/records/ HTTP/1.1
Host: api.welldonehealth.in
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

#### Request Payload Fields:
| Field | Type | Required | Description |
| :--- | :--- | :--- | :--- |
| `visit_date` | `string (YYYY-MM-DD)` | No | Date of measurement (defaults to today if omitted) |
| `weight` | `number` | Yes (or height) | Child weight |
| `weight_unit` | `string` | No | `"kg"` (default) or `"lbs"` |
| `height` | `number` | Yes (or weight) | Child height/length |
| `height_unit` | `string` | No | `"cm"` (default), `"ft"`, or `"in"` |
| `head_circumference` | `number` | No | Head circumference (OFC) in cm |
| `head_circumference_unit` | `string` | No | `"cm"` (default) |
| `notes` | `string` | No | Doctor's clinical notes |

#### Success Response (`201 Created`)
```json
{
  "status": "success",
  "message": "Growth measurement recorded successfully",
  "data": {
    "id": "gc_004",
    "patient_id": "12345",
    "visit_date": "2025-05-20",
    "age_months": 14.2,
    "age_label": "14 Mos",
    "weight": 9.8,
    "height": 76.5,
    "head_circumference": 46.2,
    "bmi": 16.7,
    "percentile": 52,
    "z_score": 0.05,
    "growth_status": "Normal"
  }
}
```

#### Error Response (`400 Bad Request`)
```json
{
  "status": "error",
  "message": "Either weight or height must be provided to record a growth measurement."
}
```

---

### 4.3 Delete Growth Record (`DELETE`)

Allows the doctor to remove an erroneous measurement entry (e.g. typos).

#### Request
```http
DELETE /apiV1/growth-chart/patient/12345/records/gc_004/ HTTP/1.1
Host: api.welldonehealth.in
Authorization: Bearer <jwt_token>
```

#### Success Response (`200 OK`)
```json
{
  "status": "success",
  "message": "Growth record deleted successfully"
}
```

---

## 5. Backend Calculation Rules

### 5.1 Unit Standardization (Store in Metric)
Convert all values to standard metric units before storing in the database:
- **Weight**: If `weight_unit == 'lbs'`, convert:
  $$\text{weight\_kg} = \text{round}(\text{weight\_lbs} \times 0.453592, 2)$$
- **Height**: 
  - If `height_unit == 'ft'` or `'Feet'`, convert: $\text{height\_cm} = \text{round}(\text{height\_ft} \times 30.48, 1)$
  - If `height_unit == 'in'` or `'inch'`, convert: $\text{height\_cm} = \text{round}(\text{height\_in} \times 2.54, 1)$

### 5.2 Age-In-Months Calculation
Compute `age_months` using the patient's `dob` and the measurement `visit_date`:
$$\text{total\_days} = \text{visit\_date} - \text{dob}$$
$$\text{age\_months} = \text{round}\left(\frac{\text{total\_days}}{30.4375}, 1\right)$$

### 5.3 BMI Auto-Calculation
If both `weight` (kg) and `height` (cm) exist:
$$\text{BMI} = \text{round}\left(\frac{\text{weight\_kg}}{(\text{height\_cm} / 100)^2}, 1\right)$$

### 5.4 Percentile and Z-Score Handling
- **Backend Calculation (Optional)**: If the backend has WHO LMS reference tables loaded, it can compute `percentile` and `z_score` and return them.
- **Frontend Fallback**: If the backend does not compute them and returns `null` for `percentile` and `z_score`, the frontend automatically computes them in real-time using its embedded WHO 2006 tables. **The backend will not block frontend rendering if these fields are null.**

---

## 6. Bi-Directional Vitals Synchronization

When a growth measurement is added via `POST /apiV1/growth-chart/patient/{patient_id}/records/`:
- **Requirement**: Also update the patient's current `height`, `weight`, `bmi`, and `head_circumference` in the patient's latest vitals record (`patients` or `patient_vitals` table).
- **Reason**: This ensures that the **Draft Prescription** and **Patient Profile** screens immediately reflect the latest measurements taken during the growth chart visit without requiring duplicate entry.

---

## 7. Summary Checklist for Backend Developer

- [ ] Create `growth_chart_records` database table (see Section 2).
- [ ] Implement `GET /apiV1/growth-chart/patient/{patient_id}/records/` returning sorted chronological records.
- [ ] Implement `POST /apiV1/growth-chart/patient/{patient_id}/records/` accepting weight and height.
- [ ] Implement `DELETE /apiV1/growth-chart/patient/{patient_id}/records/{record_id}/`.
- [ ] Ensure `dob` and `gender` are returned with the patient data.
- [ ] Sync latest height and weight to patient vitals on save.
