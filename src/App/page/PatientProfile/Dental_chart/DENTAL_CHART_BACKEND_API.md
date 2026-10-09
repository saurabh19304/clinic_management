# Dental Chart Feature - Backend API Specification & Contract

## 1. Overview

The **Dental Chart (Odontogram)** module allows dentists to view, record, and manage:

1. **Teeth Conditions (Odontogram Status)**: Per-tooth visual conditions across all 32 adult teeth (Upper Maxillary: 1–16, Lower Mandibular: 32–17).
2. **Treatment Plans**: Treatment items linked to specific teeth with status, stage (`Planned` vs `Completed`), scheduled date & time, and unit pricing.
3. **Oral Findings**: Clinical findings (Cavity, Fracture, Plaque, Gum Recession, etc.) mapped to specific tooth surface areas (Buccal, Mesial, Occlusal, Distal, Lingual).
4. **Procedures**: Specific dental procedures (e.g., Root Canal Therapy) linked to teeth, surface areas, sitting dates, and number of visits.

---

## 2. API Endpoints

| **GET** | `/apiV1/patient/{patientId}/dental-chart/` | Fetch complete dental chart state for a patient |
| **POST** | `/apiV1/patient/{patientId}/dental-chart/` | Create or update dental chart data for a patient |
| **PUT** | `/apiV1/patient/{patientId}/dental-chart/` | Update existing dental chart data |
| **DELETE** | `/apiV1/patient/{patientId}/dental-chart/` | Reset / Delete dental chart record for a patient |

---

## 3. Data Schema & Enums

### 3.1 Adult Teeth (Universal Numbering System 1–32)

#### Upper (Maxillary) Arch:

- **Teeth 1–3, 14–16**: `Molar` (Third, Second, First Molars)
- **Teeth 4–5, 12–13**: `Premolar` (Second, First Premolars)
- **Teeth 6, 11**: `Canine`
- **Teeth 7–10**: `Incisor` (Lateral & Central Incisors)

#### Lower (Mandibular) Arch:

- **Teeth 32–30, 19–17**: `Molar`
- **Teeth 29–28, 21–20**: `Premolar`
- **Teeth 27, 22**: `Canine`
- **Teeth 26–23**: `Incisor`

---

### 3.2 Condition Status Keys (`status`)

| Status Key    | Label                 | Description                  | Default Color         |
| :------------ | :-------------------- | :--------------------------- | :-------------------- |
| `healthy`     | Healthy               | Normal healthy tooth         | `#34C759` (Green)     |
| `cavity`      | Cavity                | Decayed / carious tooth      | `#EF4444` (Red)       |
| `filling`     | Filling               | Filled tooth                 | `#CA9200` (Yellow)    |
| `root_canal`  | Root canal            | Endodontically treated tooth | `#0019FF` (Blue)      |
| `crown`       | Crown                 | Prosthetic crown             | `#8A38F5` (Purple)    |
| `missing`     | Missing tooth         | Extracted / missing tooth    | `#7D1E0B` (Brown)     |
| `recommended` | Recommended Treatment | Treatment recommended        | `#1384E0` (Cyan/Blue) |
| `braces`      | Braces                | Orthodontic treatment        | `#8A8A8A` (Grey)      |

---

### 3.3 Tooth Surface Areas

| Code | Anatomical Name    |
| :--- | :----------------- |
| `B`  | Buccal / Facial    |
| `M`  | Mesial             |
| `O`  | Occlusal / Incisal |
| `D`  | Distal             |
| `L`  | Lingual / Palatal  |

---

### 3.4 Treatment Stages

- `Planned`: Includes date & time (e.g., `"15 Sep 2026, 04:30 PM"`).
- `Completed`: Includes completion date (e.g., `"15 Sep 2026"`).

---

## 4. Request & Response Payloads

### 4.1 `GET /apiV1/patient/{patientId}/dental-chart/`

#### Success Response (`200 OK`):

```json
{
  "id": 101,
  "patient": 42,
  "teeth_state": {
    "1": { "status": "healthy" },
    "2": { "status": "healthy" },
    "7": { "status": "cavity" },
    "12": { "status": "root_canal" },
    "14": { "status": "crown" },
    "30": { "status": "filling" },
    "32": { "status": "missing" }
  },
  "treatment_plans": [
    {
      "id": "tp_7_1726749000",
      "toothId": 7,
      "toothNumber": 7,
      "type": "Incisor",
      "status": "cavity",
      "statusLabel": "Cavity",
      "statusColor": "#EF4444",
      "stage": "Planned",
      "date": "20 Sep 2026, 11:30 AM",
      "price": 800
    },
    {
      "id": "tp_12_1726749100",
      "toothId": 12,
      "toothNumber": 12,
      "type": "Premolar",
      "status": "root_canal",
      "statusLabel": "Root canal",
      "statusColor": "#0019FF",
      "stage": "Completed",
      "date": "15 Sep 2026",
      "price": 3500
    }
  ],
  "oral_findings": [
    {
      "id": "of_7_1726749200",
      "toothId": 7,
      "toothNumber": 7,
      "finding": "Cavity",
      "area": "Mesial, Occlusal/Incisal",
      "date": "15 Sep 2026",
      "notes": "Mild sensitivity on cold intake"
    }
  ],
  "procedures": [
    {
      "id": "proc_12_1726749300",
      "toothId": 12,
      "toothNumber": 12,
      "procedure": "Root Canal Therapy",
      "area": "Mesial, L-lingual/palatal",
      "date": "15 Sep 2026",
      "notes": "Visits: 2"
    }
  ],
  "created_at": "2026-09-15T10:30:00Z",
  "updated_at": "2026-09-16T14:15:00Z"
}
```

---

// only the tooth apply

### 4.2 `POST /apiV1/patient/{patientId}/dental-chart/`

#### Request Body (`application/json`):

```json
{
  "patient": 42,
  "teeth_state": {
    "1": { "status": "healthy" },
    "2": { "status": "healthy" },
    "7": { "status": "cavity" },
    "12": { "status": "root_canal" },
    "32": { "status": "missing" }
  },
  "treatment_plans": [
    {
      "id": "tp_7_1726749000",
      "toothId": 7,
      "toothNumber": 7,
      "type": "Incisor",
      "status": "cavity",
      "statusLabel": "Cavity",
      "statusColor": "#EF4444",
      "stage": "Planned",
      "date": "20 Sep 2026, 11:30 AM",
      "price": 800
    }
  ],
  "oral_findings": [
    {
      "id": "of_7_1726749200",
      "toothId": 7,
      "toothNumber": 7,
      "finding": "Cavity",
      "area": "Mesial, Occlusal/Incisal",
      "date": "15 Sep 2026",
      "notes": "Mild sensitivity"
    }
  ],
  "procedures": [
    {
      "id": "proc_7_1726749300",
      "toothId": 7,
      "toothNumber": 7,
      "procedure": "Composite Restoration",
      "area": "Mesial, Occlusal/Incisal",
      "date": "20 Sep 2026",
      "notes": "Visits: 1"
    }
  ]
}
```

#### Success Response (`200 OK` or `201 Created`):

```json
{
  "success": true,
  "message": "Dental chart saved successfully",
  "data": { ... }
}
```

---

### 4.3 `DELETE /apiV1/patient/{patientId}/dental-chart/`

#### Success Response (`200 OK` or `204 No Content`):

```json
{
  "success": true,
  "message": "Dental chart reset successfully"
}
```

---

## 5. Suggested Backend Model (Django / DRF Reference)

```python
from django.db import models

class PatientDentalChart(models.Model):
    patient = models.OneToOneField(
        'patient.Patient',
        on_delete=models.CASCADE,
        related_name='dental_chart'
    )
    teeth_state = models.JSONField(
        default=dict,
        help_text="Dictionary of tooth_id -> {status: 'healthy'|'cavity'|...}"
    )
    treatment_plans = models.JSONField(
        default=list,
        help_text="List of treatment plan objects with price, stage, date"
    )
    oral_findings = models.JSONField(
        default=list,
        help_text="List of oral finding items"
    )
    procedures = models.JSONField(
        default=list,
        help_text="List of procedures with visits and dates"
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "patient_dental_chart"
        verbose_name = "Patient Dental Chart"
        verbose_name_plural = "Patient Dental Charts"

    def __str__(self):
        return f"Dental Chart for Patient #{self.patient_id}"
```
