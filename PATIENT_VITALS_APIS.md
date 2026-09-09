# Patient Vitals — Backend API Reference

All endpoints require `JWTAuthentication` + `IsAuthenticated`. Base path: `/apiV1/`.

---

## 1. Patient Profile Vitals (stored record — CRUD)

### `GET / PUT /apiV1/patient/{patient_id}/vitals/` — `PatientVitalsAPIView`

The main vitals record. GET returns current vitals; PUT saves/updates them.

**Access:**
- Read: Doctor, Receptionist, Doctor-Owner, Owner, Subadmin, Sales (roles 4, 6, 7, 8, 9, 10, 11)
- Write: Doctor, Doctor-Owner, Owner, Subadmin (roles 4, 7, 8, 9)
- Branch-isolated — user can only access patients in their current branch.

**PUT body fields** (`field_mapping`):

| Field | Notes |
|---|---|
| `weight`, `height`, `pulse`, `respiratory_rate`, `low_bp`, `high_bp`, `spo2`, `head_circumference`, `waist`, `hip`, `bmi`, `bsa`, `glucose_level`, `temperature` | Numeric vitals |
| `weight_unit` | `kg`, `lbs` |
| `height_unit` | `cm`, `m`, `feet` (also accepts `meter`/`meters`/`metre`/`metres` as aliases for `m`) |
| `temperature_unit` | `F`, `C` (also accepts `°F`/`°C`/`celsius`/`fahrenheit`) |
| `bp_unit` | `mmHg`, `kPa` |
| `bp_position` | `sitting`, `standing`, `lying`, `supine`, `recumbent` |
| `waist_unit`, `hip_unit` | `cm`, `inch` |
| `head_circumference_unit` | `cm`, `inch` |
| `temperature_method` | free text |
| `blood_group` | free text |
| `menstrual` | days (15–45 valid range) |
| `medical_history` | free text, max 2000 chars |
| `allergy` | free text, max 500 chars |
| `notes` | free text, max 1000 chars |
| `lmp`, `edo` | dates (`YYYY-MM-DD`). If `edo` omitted, auto-calculated as `lmp + 280` days. |

**Validation rules:**
- Numeric ranges enforced per field (e.g. `pulse` 0–320, `spo2` 0–100, `high_bp` 0–300, `low_bp` 0–200, `weight` 0–700 kg, `height` 0–300 cm) — `0` always means "not measured."
- `high_bp` must be **greater than** `low_bp` (when both are non-zero).
- `lmp` cannot be in the future, and cannot be more than 300 days in the past.
- `edo` must fall between `lmp` and 365 days after `lmp`.
- `menstrual` must be 15–45 days if provided.
- **Important:** any of the above three new rules (BP cross-check, `lmp` 300-day bound, `menstrual` range) is **skipped** if the resubmitted value is unchanged from what's already saved for that patient — protects old records from breaking on re-save just because they predate the rule.
- All text fields are XSS-sanitized.

**Error response shape:**
```json
{ "success": false, "code": "VALIDATION_ERROR", "message": "...", "detail": "...", "errors": { "field": ["reason"] } }
```
(`detail` mirrors `message` — added for spec compatibility; existing `code` values like `ACCESS_DENIED`, `BRANCH_ACCESS_DENIED`, `PATIENT_NOT_FOUND` unchanged.)

**Response (`vitals` dict)** includes all the fields above plus computed/derived values: `waist_hip` (ratio, computed from waist/hip), `bmi`, `bsa`. Fields the doctor has turned OFF in their Vital Settings config (`is_visible: False`) are blanked out in the response.

---

### `PUT / DELETE /apiV1/patient/{patient_id}/{vitals_id}/` — `PatientVitalsUpdateView`

Update or delete one specific vitals record. Vitals live on the `Patient` model (latest) and in `Prescription` JSON (historical) — this updates the `Patient` fields when `vitals_id` matches the patient id, or removes a prescription's vitals snapshot.

---

### `POST /apiV1/patient/{patient_id}/vitals/upload/` — `PatientVitalUploadView`

Upload a file (ECG strip, spirometry report, blood test PDF, etc.) attached to a vitals entry.

**Multipart fields:** `file` (required), `vital_type` (optional — e.g. `"ecg"`, `"spirometry"`, `"blood_test"`, `"other"`).

**Response:**
```json
{ "success": true, "file_url": "https://<bucket>.s3.ap-south-1.amazonaws.com/welldone/vitals/<patient_id>/<filename>", "file_name": "...", "file_size": 204800 }
```

---

### `GET /apiV1/patient/{patient_id}/vitals/last` — `PatientLastVitalsView`

Most recently recorded vitals for the patient.

### `GET /apiV1/patient/{patient_id}/vitals/history` — `PatientVitalHistoryView`

Vitals history, reconstructed from `Prescription` JSON snapshots over time.

### `GET /apiV1/patient/{patient_id}/vitals/complete-history` — `PatientVitalsCompleteHistoryView`

Complete history organised by visit — merges three sources: `VitalSignsHistory` rows (most structured), `VitalSignsSectionState` (full auto-saved snapshot per appointment), and `Prescription` JSON.

**Query params:** `from_date`, `to_date`, `fields`, `page`, `page_size`, `order`.

---

## 2. Prescription "Vital Signs" Section (EMR section — suggestions/config/validation)

| Method | Endpoint | View | Purpose |
|---|---|---|---|
| POST | `/apiV1/vital-signs/{doctor_id}/on-section-open` | `VitalSignsOnSectionOpenView` | Called once when the doctor opens the Vitals accordion — returns contextual suggestions, quick templates, doctor prefs, catalog, and pre-emptive clinical alerts, all in one call. |
| GET | `/apiV1/vital-signs/{doctor_id}/catalog` | `VitalSignsCatalogView` | Full vitals catalog enriched with doctor-specific unit preferences, alert thresholds, and default order. |
| GET | `/apiV1/vital-signs/master-catalog` | `VitalSignsMasterCatalogView` | Raw `VitalMasterCatalog` rows — replaces 3 previously-hardcoded frontend constants. 10-minute Redis cache (`vital_master_catalog_v1`). |
| POST | `/apiV1/vital-signs/{doctor_id}/contextual-suggestions` | `VitalSignsContextualSuggestionsView` | Recommends which vitals to measure, based on medical history, complaints, demographics, and vitals already recorded. |
| POST | `/apiV1/vital-signs/{doctor_id}/save-section-state` | `VitalSignsSaveSectionStateView` | Auto-save for the section — validates, records history, and returns cross-sectional suggestions (diagnosis / investigations / medicines). |
| GET | `/apiV1/vital-signs/patient/{patient_id}/history` | `VitalSignsPatientHistoryView` | Trend analysis + clinical insights over a time window. Query: `days` (default 30, max 365), `vital_type` (optional filter). |
| POST | `/apiV1/vital-signs/validate` | `VitalSignsValidateView` | Validates submitted values against clinical thresholds — per-vital results, clinical recommendations, suggested diagnoses/investigations, and emergency alerts for critical values. |
| GET / POST | `/apiV1/vital-signs/{doctor_id}/config` | `DoctorVitalSignsConfigView` | Get/update a doctor's vitals preferences. |
| GET / POST / PUT | `/apiV1/vital-settings/{doctor_id}/` (alias: `/apiV1/appointments/vital-settings-config/{doctor_id}/`) | `VitalSettingsConfigAPIView` | Per-doctor field visibility (`visible_fields`) + calculator settings (`visible_calculators`). GET never 404s — seeds sane defaults on first access. |
| GET | `/apiV1/vitals-config/?doctor=&branch=` | `DoctorVitalsConfigurationAPIView` | Fetches a `DoctorVitalsConfiguration` row for a doctor+branch pair. |

---

## Notes for frontend integration

- Use **Section 1** endpoints for the patient's actual stored vitals record (profile page, "last vitals," history views).
- Use **Section 2** endpoints for the live prescription "Vital Signs" EMR accordion — suggestions, validation-as-you-type, and section auto-save. These are a separate subsystem from Section 1 (different models: `VitalSignsSectionState`/`VitalSignsHistory` vs. the `Patient` model fields).
- `bp_unit`, `head_circumference_unit`, and `notes` are new additive fields on the main vitals record (Section 1) — safe to send if present, ignored if omitted.
