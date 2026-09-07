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

## 3. Making Static Vaccine Data Updatable (CRITICAL CLINICAL REQUIREMENT)

### Problem Description
The Vaccination Chart displays a standard immunization schedule grid (12 standard vaccines: BCG, OPV, Hepatitis B, Pentavalent, Rotavirus, IPV, PCV, MR, JE, DPT, HPV, and Td across 11 age milestones from Birth to 16 years / Carrying Mother).

Currently, when a clinic opens a patient profile:
1. `GET /apiV1/vaccination/patient/<patient_id>/records/` only returns doses that already have an existing `PatientVaccine` database instance.
2. For all other standard baseline doses, the UI displays them with temporary client-side IDs (e.g., `bcg_Birth`, `hepb_6 Weeks`) and `patientVaccineId = null`.
3. When the clinic clicks an unadministered static dose cell in the chart and attempts to administer it (or reschedule/change status), the frontend is forced to halt because:
   - `POST /apiV1/vaccination/update/` strictly requires `patient_vaccine: <integer PK>`.
   - `PATCH /apiV1/vaccination/patient-vaccine/<id>/` strictly requires the integer primary key `<id>`.
   - There is no integer PK for this patient and dose yet.
   - Result: The user receives the error: *"This dose does not have a database record for this patient yet. Only scheduled patient doses can be updated."* The clinic is completely unable to administer or add the static vaccine to the patient.

### Required Backend Solutions (Choose Option A or Option B):

#### Option A: Allow Direct Administration via `POST /apiV1/vaccination/update/` (Recommended & Most Efficient)
Expand `POST /apiV1/vaccination/update/` so that if `patient_vaccine` PK does not exist yet, the client can pass the patient ID and master dose identifier directly. The backend will atomically create the `PatientVaccine` record and record the vaccination.

**Proposed Request Payload:**
```json
{
  // EITHER pass existing PK:
  "patient_vaccine": 204,

  // OR pass patient + dose if the record does not exist yet:
  "patient": 73,                       // Patient primary key (integer)
  "dose": 15,                          // Master VaccineDose ID (integer)
  // (Optional fallback if dose ID is unknown: "vaccine": 2, "sequence": 1)

  // Administration details:
  "brand": 2,                          // VaccineBrand PK (integer)
  "manufacturer": 3,                   // Manufacturer PK (integer, if required)
  "batch_number": "BAT-9901A",         // String
  "administered_on": "2026-09-05",     // YYYY-MM-DD
  "route": "IM",                       // "IM", "SC", "ID", "ORAL", "NASAL"
  "site": "left_arm",                  // "left_arm", "right_arm", etc.
  "notes": "Administered standard dose from chart." // String (Optional)
}
```

**Expected Backend Behavior:**
1. If `patient_vaccine` is provided, update that existing record as before.
2. If `patient_vaccine` is omitted or null:
   - Check if a `PatientVaccine` already exists for this `(patient, dose)`. If not, create a new `PatientVaccine` row with `status = "vaccinated"`.
   - Create the corresponding `VaccinationRecord` linked to that `PatientVaccine`.
   - Return `201 Created` / `200 OK` with the newly created `patient_vaccine` ID and record.

---

#### Option B: Dedicated Endpoint to Add / Assign a Dose to a Patient
If the backend prefers a separate endpoint to instantiate patient doses prior to administration:

**Endpoint:** `POST /apiV1/vaccination/patient-vaccine/` (or `POST /apiV1/vaccination/patient/<patient_id>/add-dose/`)

**Request Payload:**
```json
{
  "patient": 73,                       // Patient PK (integer, required)
  "dose": 15,                          // Master VaccineDose PK (integer, required)
  "due_date": "2026-10-15",            // YYYY-MM-DD (optional, auto-compute from DOB if omitted)
  "status": "not_started",             // "not_started", "due", or "vaccinated" (default: "not_started")
  "remarks": ""                        // Optional
}
```

**Response Example (201 Created):**
```json
{
  "status": true,
  "message": "Vaccine dose scheduled for patient successfully.",
  "data": {
    "id": 215,                         // Generated PatientVaccine PK
    "patient": 73,
    "dose": 15,
    "due_date": "2026-10-15",
    "status": "not_started",
    "is_custom": false
  }
}
```
*Frontend flow with Option B:* When the clinic submits the modal for an unscheduled static dose, the frontend first calls `POST /patient-vaccine/` to obtain `id: 215`, then calls `POST /update/` with `"patient_vaccine": 215`.

---

### Additional Requirements for Complete Static Vaccine Support:

1. **Auto-Generation of Schedule via `GET /patient/<patient_id>/records/`**:
   - In `VACCINATION_API_DOCS.md` (Section 5.1), schedule auto-generation was described as tied to `/chart/<appointment_id>/`.
   - In the Clinic Dashboard, doctors often navigate directly to the Patient Profile without an active appointment ID.
   - **Requirement**: `GET /apiV1/vaccination/patient/<patient_id>/records/` must also trigger schedule auto-generation if the patient has no `PatientVaccine` records yet, computing due dates from `patient.dob` and master dose milestone rules.

2. **Master Catalog Coverage (Database Seeding)**:
   - Ensure the backend master database (`Vaccine` and `VaccineDose` tables) contains all 12 standard vaccines of the Indian National Immunization Schedule:
     - BCG, OPV (Birth, 6w, 10w, 14w), Hepatitis B (Birth, 6w, 10w, 14w), Pentavalent (6w, 10w, 14w), Rotavirus (6w, 10w, 14w), IPV (6w, 14w), PCV (6w, 14w, 9-12m), Measles & Rubella / MR (9-12m, 16-24m), Japanese Encephalitis / JE (9-12m, 16-24m), DPT (16-24m, 5-6y), HPV (9-14y), and Td (10y, 16y, Carrying Mother).
   - If these are missing from the master tables, auto-generation cannot generate doses for them, and the frontend cannot resolve their master dose IDs.

---

## 4. Updating Pending Statuses & Rescheduling Due Dates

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

## 5. Master Data: Brands & Manufacturers

### Questions:
1. **Active Brands & Manufacturers Endpoints**:
   - Are `GET /apiV1/vaccination/brands/` and `GET /apiV1/vaccination/manufacturers/` fully populated in staging/production?
   - Can brands be filtered by vaccine ID (e.g., `GET /apiV1/vaccination/brands/?vaccine=<vaccine_id>`) to show only relevant brands for the selected dose?
2. **Custom / Unlisted Brands**:
   - If a clinic administers a brand not yet registered in the backend, should the frontend create it first via `POST /apiV1/vaccination/brands/` (or `/setup/`), or can free-text brand names be submitted in `/update/`?

---

## Summary of Frontend Actions Awaiting Confirmation:
- [ ] Backend team approval on **Option A** (direct upsert in `POST /update/`) vs **Option B** (dedicated `POST /patient-vaccine/` creation).
- [ ] Confirmation that `GET /apiV1/vaccination/patient/<patient_id>/records/` auto-generates schedule from DOB for patients without appointments.
- [ ] Confirmation of seeded master vaccines & doses for all 12 standard vaccines.
- [ ] Alignment of `POST /apiV1/vaccination/update/` payload with confirmed mandatory fields.
- [ ] Due-date editing/rescheduling endpoint confirmation.

