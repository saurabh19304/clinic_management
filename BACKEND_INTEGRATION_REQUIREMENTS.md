# Backend Integration Questions & Requirements: Vaccination Module

Hi Backend Team,

During frontend integration and testing of the **Vaccination Chart** and **Vaccine Administration** flows, we identified critical issues regarding API validation, missing endpoints for scheduling/statuses, and ID resolution. 

Please review and clarify the questions below so we can align the frontend implementation with the backend architecture.

---

## 1. Vaccine Administration (`POST /apiV1/vaccination/update/`)

When a clinician marks a dose as **Vaccinated**, the frontend calls `POST /apiV1/vaccination/update/`. The backend currently returns `400 Bad Request` with `{"<field>": ["This field may not be null."]}`.

### Questions:
1. **Mandatory vs Optional Fields**:
   - What are the exact required fields for `POST /apiV1/vaccination/update/`?
   - Is `manufacturer` required in the payload, or does the backend automatically infer `manufacturer` from the selected `brand` foreign key?
   - Is `batch_number` strictly required to have a minimum length (e.g., 4 characters)?
   - Are `route` and `site` required or optional with defaults?

2. **Payload Schema Confirmation**:
   Please confirm if the following payload format is correct:
   ```json
   {
     "patient_vaccine": 204,            // Integer (PK of PatientVaccine record)
     "brand": 2,                       // Integer (PK of VaccineBrand)
     "manufacturer": 3,                // Integer (PK of Manufacturer) - is this needed if brand is provided?
     "batch_number": "BAT-9901A",       // String
     "administered_on": "2026-07-28",   // String (YYYY-MM-DD)
     "route": "IM",                     // String ("IM", "SC", "ID", "ORAL", "NASAL")
     "site": "left_arm",                // String ("left_arm", "right_arm", "left_thigh", "right_thigh", etc.)
     "notes": "Administered without reactions." // String (Optional)
   }
   ```

3. **Date Validations**:
   - What are the exact constraints on `administered_on`?
   - Can `administered_on` be in the past? Can it be prior to the scheduled `due_date` if administered early?

---

## 2. PatientVaccine ID & Schedule Auto-Generation

The frontend loads both the master dose catalog (`GET /apiV1/vaccination/doses/`) and patient-specific history (`GET /apiV1/vaccination/patient/<patient_id>/records/`).

### Questions:
1. **Record Auto-Creation**:
   - When a patient's records are fetched (`GET /apiV1/vaccination/patient/<patient_id>/records/`), are `PatientVaccine` records auto-generated for **all** master vaccine doses based on DOB?
   - If a new master vaccine/dose was added after patient registration, will calling the records endpoint automatically initialize a `PatientVaccine` instance with a valid `id`?
2. **Handling Unscheduled Doses**:
   - If a dose exists in the master list but does not yet have a `PatientVaccine` record for this patient, how should the frontend record its administration? Should we pass `patient_id` and `dose_id`, or must a `PatientVaccine` record exist first?

---

## 3. Updating Pending Statuses & Rescheduling Due Dates

In the UI, a clinician can view doses with statuses like **Not started**, **Due soon**, and **Overdue**, and may wish to reschedule a due date or mark a dose as missed.

### Questions:
1. **Dynamic vs Stored Statuses**:
   - Are `not_started`, `due`, and `overdue` strictly computed on-the-fly by comparing `due_date` against current date, or can their status be explicitly updated in the database?
2. **Rescheduling Due Dates**:
   - If a doctor wants to change a scheduled `due_date` for a patient's upcoming vaccine dose, is there a dedicated endpoint?
   - Example expected endpoints:
     - `PATCH /apiV1/vaccination/patient-vaccine/<id>/` with payload `{"due_date": "2026-10-15"}`
     - Or `PUT /apiV1/vaccination/schedule/<id>/`
3. **Marking a Dose as Missed**:
   - Is there an endpoint or status flag to record a dose as `missed` or `skipped`?

---

## 4. Master Data: Brands & Manufacturers

### Questions:
1. **Active Brands & Manufacturers Endpoints**:
   - Are `GET /apiV1/vaccination/brands/` and `GET /apiV1/vaccination/manufacturers/` fully populated in staging/production?
   - Can brands be filtered by vaccine ID (e.g., `GET /apiV1/vaccination/brands/?vaccine=<vaccine_id>`) to show only relevant brands for the selected dose?
2. **Custom / Unlisted Brands**:
   - If a clinic administers a brand not yet registered in the backend, should the frontend create it first via `POST /apiV1/vaccination/brands/` (or `/setup/`), or can free-text brand names be submitted in `/update/`?

---

## Summary of Frontend Actions Awaiting Confirmation:
- [ ] Align `POST /apiV1/vaccination/update/` payload with confirmed mandatory fields.
- [ ] Connect due-date editing/rescheduling to backend endpoint once confirmed.
- [ ] Implement filtered brand dropdowns per vaccine if supported by `GET /brands/?vaccine=<id>`.
