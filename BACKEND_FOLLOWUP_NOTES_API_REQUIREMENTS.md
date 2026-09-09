# Backend Follow-up Notes API Specification & Requirements

This document specifies the required API contracts, database schema, validation rules, payload formats, and integration points for **Doctor Follow-up Notes** (`/apiV1/doctor-followup-notes/`) in the WellDone Health EMR platform.

---

## 1. Overview & Objectives

In clinical practice, doctors frequently attach standardized follow-up instructions/notes to prescriptions (e.g., *"Review with Fasting Blood Sugar & HbA1c reports in 1 week"*, *"SOS: Visit immediately in case of severe pain, fever > 102°F, or breathlessness"*).

To optimize clinical workflow, the frontend provides an intelligent, searchable suggestion dropdown with:
- **Confidence scoring tags** (e.g., `98%`, `90%`).
- **Doctor-specific custom notes** saved directly to the database.
- **Deletable options** directly from the UI.
- **"Add as new" inline creation** saving instantly to the database.
- **Real-time search & auto-suggest**.

---

## 2. Endpoints Overview

| Action | HTTP Method | Endpoint | Description |
| :--- | :--- | :--- | :--- |
| **List / Search Follow-up Notes** | `GET` | `/apiV1/doctor-followup-notes/` | Fetches doctor's follow-up note suggestions with confidence scores |
| **Create / Add Follow-up Note** | `POST` | `/apiV1/doctor-followup-notes/` | Saves a new follow-up note for the doctor |
| **Delete Follow-up Note** | `DELETE` | `/apiV1/doctor-followup-notes/{id}/` | Deletes a saved follow-up note |
| **Track Note Usage (Optional)** | `POST` | `/apiV1/doctor-followup-notes/{id}/track-usage/` | Increments usage count & updates confidence score |

> [!NOTE]
> **Alternative / Setting-Type Compatible Endpoint**:
> If your backend groups doctor preferences under `/apiV1/medicine-settings/` or `/apiV1/doctor-settings/`, you may also support:
> `GET /apiV1/medicine-settings/?doctor={doctor_id}&setting_type=followup_notes`
> `POST /apiV1/medicine-settings/` with body `{ "setting_type": "followup_notes", "title": "...", "doctor": "..." }`
> `DELETE /apiV1/medicine-settings/{id}/`
> The frontend client service is pre-configured to seamlessly support both formats!

---

## 3. Detailed Endpoint Contracts

### 3.1. List / Search Follow-up Notes (`GET`)

Fetches follow-up note suggestions for the authenticated doctor, ordered by confidence score and frequency of usage.

#### Endpoint
`GET /apiV1/doctor-followup-notes/`

#### Query Parameters
| Parameter | Type | Required | Default | Description |
| :--- | :--- | :--- | :--- | :--- |
| `doctor` | `string` / `integer` | **Yes** | — | Doctor ID or UUID |
| `search` | `string` | No | `""` | Search query for filtering notes |
| `ordering` | `string` | No | `-confidence` | Sort field (e.g. `-confidence`, `-usage_count`, `-id`) |
| `limit` | `integer` | No | `50` | Maximum number of results to return |

#### Headers
- `Authorization: Bearer <jwt_token>` (or `JWT <token>`)
- `Content-Type: application/json`

#### Success Response (`200 OK`)
```json
{
  "count": 4,
  "results": [
    {
      "id": 101,
      "doctor": "d67e8902-1a2b-4c3d-8e9f-0123456789ab",
      "note": "Review with blood sugar and lipid profile reports",
      "confidence": 98,
      "usage_count": 42,
      "is_active": true,
      "created_at": "2026-08-15T09:30:00Z",
      "updated_at": "2026-09-08T11:20:00Z"
    },
    {
      "id": 102,
      "doctor": "d67e8902-1a2b-4c3d-8e9f-0123456789ab",
      "note": "Continue current medications and follow up as scheduled",
      "confidence": 95,
      "usage_count": 31,
      "is_active": true,
      "created_at": "2026-08-16T10:00:00Z",
      "updated_at": "2026-09-07T14:15:00Z"
    },
    {
      "id": 103,
      "doctor": "d67e8902-1a2b-4c3d-8e9f-0123456789ab",
      "note": "Review if fever or acute symptoms persist after 3 days",
      "confidence": 91,
      "usage_count": 18,
      "is_active": true,
      "created_at": "2026-08-20T12:45:00Z",
      "updated_at": "2026-09-05T16:50:00Z"
    },
    {
      "id": 104,
      "doctor": "d67e8902-1a2b-4c3d-8e9f-0123456789ab",
      "note": "Check blood pressure daily (morning & evening) and maintain log",
      "confidence": 88,
      "usage_count": 14,
      "is_active": true,
      "created_at": "2026-08-22T08:10:00Z",
      "updated_at": "2026-09-01T10:00:00Z"
    }
  ]
}
```

*(Direct array format `[...]` is also fully accepted by frontend).*

---

### 3.2. Create / Add Follow-up Note (`POST`)

Saves a new follow-up note to the doctor's catalog. If the note already exists for this doctor, it should increment the `usage_count` and return the existing record.

#### Endpoint
`POST /apiV1/doctor-followup-notes/`

#### Request Body
```json
{
  "doctor": "d67e8902-1a2b-4c3d-8e9f-0123456789ab",
  "note": "Review after 5 days with repeat CBC and urine culture report",
  "confidence": 95
}
```

#### Field Specifications:
| Field | Type | Required | Description |
| :--- | :--- | :--- | :--- |
| `doctor` | `string` / `integer` | **Yes** | Doctor ID / foreign key |
| `note` | `string` | **Yes** | Note text (max 1000 characters). Stripped of leading/trailing spaces. |
| `confidence` | `integer` | No | Default `90` if omitted. Allowed range: `0 - 100`. |

#### Success Response (`201 Created` or `200 OK` if duplicate updated)
```json
{
  "id": 105,
  "doctor": "d67e8902-1a2b-4c3d-8e9f-0123456789ab",
  "note": "Review after 5 days with repeat CBC and urine culture report",
  "confidence": 95,
  "usage_count": 1,
  "is_active": true,
  "created_at": "2026-09-09T08:29:15Z",
  "updated_at": "2026-09-09T08:29:15Z"
}
```

---

### 3.3. Delete Follow-up Note (`DELETE`)

Deletes or soft-deletes a follow-up note from the doctor's suggestions catalog.

#### Endpoint
`DELETE /apiV1/doctor-followup-notes/{id}/`

#### URL / Query Parameters
- `id` (path parameter): Primary key ID of the follow-up note record.
- `doctor` (query parameter, optional): Authenticated doctor ID for verification.

#### Success Response (`204 No Content` or `200 OK`)
```json
{
  "success": true,
  "message": "Follow-up note deleted successfully"
}
```

---

### 3.4. Track Note Usage / Increment Confidence (`POST` - Optional)

Called when a doctor selects or prescribes a note, to power adaptive sorting so frequently chosen notes stay at the top.

#### Endpoint
`POST /apiV1/doctor-followup-notes/{id}/track-usage/`

#### Request Body
```json
{
  "doctor": "d67e8902-1a2b-4c3d-8e9f-0123456789ab"
}
```

#### Success Response (`200 OK`)
```json
{
  "id": 101,
  "usage_count": 43,
  "confidence": 98
}
```

---

## 4. Prescription Model Integration

When the final prescription is saved via `POST /apiV1/prescriptions/` or `POST /apiV1/prescription-details/`, the selected follow-up note string is already included in the prescription payload under the key `followup_note`:

```json
{
  "doctor": 12,
  "patient": 456,
  "followup_date": "2026-09-16",
  "followup_days": 7,
  "followup_note": "Review with fasting blood sugar and lipid profile report",
  "medicines": [...],
  "advice": [...],
  "instruction": [...]
}
```

---

## 5. Database Schema (PostgreSQL / Django ORM Reference)

### 5.1 Django Model Example
```python
from django.db import models
from django.conf import settings

class DoctorFollowupNote(models.Model):
    doctor = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="followup_notes",
        db_index=True
    )
    note = models.CharField(max_length=1000)
    confidence = models.PositiveSmallIntegerField(default=90, help_text="Suggestion confidence percentage (0-100)")
    usage_count = models.PositiveIntegerField(default=1, help_text="Number of times prescribed by doctor")
    is_active = models.BooleanField(default=True, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "doctor_followup_notes"
        ordering = ["-confidence", "-usage_count", "-id"]
        constraints = [
            models.UniqueConstraint(
                fields=["doctor", "note"],
                name="unique_doctor_followup_note"
            )
        ]
        indexes = [
            models.Index(fields=["doctor", "is_active", "-confidence"]),
        ]

    def __str__(self):
        return f"Dr. {self.doctor_id} - {self.note[:40]}"
```

### 5.2 PostgreSQL Table DDL
```sql
CREATE TABLE IF NOT EXISTS doctor_followup_notes (
    id BIGSERIAL PRIMARY KEY,
    doctor_id BIGINT NOT NULL,
    note VARCHAR(1000) NOT NULL,
    confidence SMALLINT DEFAULT 90 CHECK (confidence >= 0 AND confidence <= 100),
    usage_count INTEGER DEFAULT 1,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_dr_followup_notes_doc_active 
ON doctor_followup_notes(doctor_id, is_active, confidence DESC);

CREATE UNIQUE INDEX IF NOT EXISTS uq_dr_followup_note_lower 
ON doctor_followup_notes(doctor_id, LOWER(TRIM(note)));
```

---

## 6. Seed / Default Clinical Follow-up Notes

When a new doctor profile is created, the backend can automatically seed the following high-frequency defaults with base confidence scores:

| Default Note | Default Confidence |
| :--- | :--- |
| `Review with blood test reports` | `98%` |
| `Review if symptoms worsen or fever persists after 3 days` | `95%` |
| `Continue current medications and follow up as scheduled` | `92%` |
| `Check blood pressure daily and maintain a log` | `90%` |
| `Review after completing antibiotic course` | `88%` |
| `SOS: Consult emergency immediately if severe pain, breathlessness, or chest discomfort occurs` | `85%` |

---

## 7. Frontend Integration Readiness Checklist

- [x] Dedicated service: `src/App/services/followupNotesService.js` calling these exact routes.
- [x] Automatic fallback to local cache / seed suggestions if backend responds with 404/500, ensuring 0% UI downtime during backend deployment.
- [x] Dropdown UI in `PrescriptionModel`:
  - Searchable `<Select>`
  - Confidence tag badge (`98%`, `90%`, etc.)
  - Delete option with confirmation
  - "Add as new" input and `+` button in dropdown footer
  - Instant save on Enter key
  - Editable synchronized note text
- [x] Once backend endpoints are live, the frontend will connect automatically with zero additional code changes needed!
