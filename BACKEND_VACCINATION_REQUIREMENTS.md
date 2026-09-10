# Backend API Requirements: Vaccination Module (Updated)

**Target Team:** Backend Engineering Team  
**Module:** Pediatric Vaccination Chart & Administration  
**Document Version:** 2.0 (Backend-Driven Architecture)  
**Date:** September 2026  

---

## 1. Architecture Overview & Status Update

The frontend has successfully migrated from hardcoded static schedules to a **100% Backend-Driven Architecture**:
- All baseline schedules, doses, statuses, and due dates are now populated directly from `GET /apiV1/vaccination/patient/<patient_id>/records/`.
- Every dose rendered in the UI matrix maps directly to its backend database record: `PatientVaccine.id`.
- Administration and edits now utilize the real database primary keys for all vaccine doses.

To ensure end-to-end reliability across all patient flows (including new registrations and custom vaccinations), please implement and verify the following backend specifications.

---

## 2. Core API Endpoints Specification

### 2.1 Fetch & Auto-Generate Patient Schedule
* **Endpoint:** `GET /apiV1/vaccination/patient/<patient_id>/records/`
* **Method:** `GET`
* **Query Parameters (Optional):** `?status=all|vaccinated|due|overdue|not_started|missed`
* **Requirement:**
  1. When called for a patient, if the patient does **not** yet have `PatientVaccine` records (or has missing doses compared to active master doses), the backend must **auto-generate** the missing `PatientVaccine` records using `patient.dob` + each dose's `age_value` and `age_type`.
  2. Every dose object in `doses[]` **MUST** include its database primary key in the `"id"` field:
     ```json
     {
       "id": 204, // <-- PatientVaccine PK (Required by frontend to update/administer)
       "dose_name": "HepB Dose 1",
       "sequence": 1,
       "due_date": "2026-07-28",
       "status": "not_started", // "not_started" | "due" | "overdue" | "vaccinated" | "missed"
       "is_custom": false,
       "remarks": "",
       "record": null // Or VaccinationRecord object if vaccinated
     }
     ```
  3. Status determination logic:
     - `vaccinated`: Dose has an existing administered record.
     - `due`: Dose is not administered and `due_date == today`.
     - `overdue`: Dose is not administered and `due_date < today`.
     - `not_started`: Dose is not administered and `due_date > today`.
     - `missed`: Manually marked as missed.

---

### 2.2 Record Vaccination (Initial Administration)
* **Endpoint:** `POST /apiV1/vaccination/update/`
* **Method:** `POST`
* **Request Payload:**
```json
{
  "patient_vaccine": 204,            // Integer (PatientVaccine.id from chart) - REQUIRED
  "brand": 2,                       // Integer (VaccineBrand.id) - REQUIRED
  "manufacturer": 3,                // Integer (Manufacturer.id) - REQUIRED
  "batch_number": "BAT-9901A",       // String (min 4 characters) - REQUIRED
  "administered_on": "2026-09-09",   // String (YYYY-MM-DD, cannot be in future) - REQUIRED
  "route": "IM",                     // String ("IM", "SC", "ID", "ORAL", "NASAL") - REQUIRED
  "site": "left_arm",                // String ("left_arm", "right_arm", "left_thigh", "right_thigh", etc.) - REQUIRED
  "notes": "Administered without adverse reactions." // String - OPTIONAL
}
```
* **Success Response (200 OK / 201 Created):**
```json
{
  "status": true,
  "message": "Vaccination completed successfully.",
  "data": {
    "id": 204,
    "status": "vaccinated"
  },
  "record": {
    "id": 12,
    "brand_id": 2,
    "brand_name": "GeneVac-B",
    "manufacturer_id": 3,
    "manufacturer_name": "Serum Institute of India",
    "batch_number": "BAT-9901A",
    "route": "IM",
    "site": "left_arm",
    "administered_on": "2026-09-09",
    "notes": "Administered without adverse reactions."
  }
}
```

---

### 2.3 Edit Existing Record / Status Transitions
* **Endpoint:** `PATCH /apiV1/vaccination/patient-vaccine/<id>/`
* **Method:** `PATCH`
* **Path Parameter:** `<id>` = `PatientVaccine.id`

#### Use Case A: Correcting an Administered Record (Vaccinated Dose)
```json
{
  "brand": 2,
  "manufacturer": 3,
  "batch_number": "BAT-9901B",
  "route": "IM",
  "site": "right_arm",
  "administered_on": "2026-09-09",
  "notes": "Updated batch number."
}
```

#### Use Case B: Setting Status to Missed or Not Started
```json
{
  "status": "missed", // or "not_started"
  "remarks": "Patient had high fever; advised to reschedule in 2 weeks."
}
```

---

## 3. Custom Vaccine Addition Requirements (Action Needed)

Clinicians can add non-standard / custom vaccines (e.g. special travel vaccines, non-NIS immunizations) using the **"Add Vaccination"** button.

Currently, the frontend calls `POST /apiV1/vaccination/setup/` which creates master records:
```json
{
  "vaccine": {
    "name": "Typhoid Conjugate Vaccine",
    "short_name": "TCV",
    "description": "Protects against Salmonella Typhi",
    "gender": "all",
    "is_mandatory": false
  },
  "dose": {
    "dose_name": "TCV Dose 1",
    "sequence": 1,
    "age_value": 9,
    "age_type": "month"
  },
  "manufacturer": {
    "name": "Bharat Biotech",
    "country": "India"
  },
  "brand": {
    "name": "Typbar TCV"
  },
  "route": "IM",
  "notes": ""
}
```

### Problem:
While `/setup/` registers the vaccine in the master tables (`Vaccine`, `VaccineDose`), it does **not automatically link** this newly created dose to the current patient's schedule (`PatientVaccine`). Consequently, the patient's schedule chart does not receive a `PatientVaccine.id` for this dose until an appointment schedule auto-generates it.

### Required Backend Enhancement (Please implement one of the two options):

#### Option 1: Support `patient` parameter in `/setup/` (Recommended)
Allow `POST /apiV1/vaccination/setup/` to accept an optional `patient` ID:
```json
{
  "patient": 73, // Optional: Link this newly configured dose to this patient
  "vaccine": { ... },
  "dose": { ... },
  "manufacturer": { ... },
  "brand": { ... }
}
```
**Expected Backend Behavior:**
- Create the master records as usual.
- If `patient` is supplied, automatically calculate `due_date` from `patient.dob` + `dose.age_value`/`age_type` and create a `PatientVaccine` row with `status = "not_started"` (or `status = "due"` if date is today).
- Return the created `patient_vaccine` in the response:
  ```json
  {
    "status": true,
    "message": "Vaccine configured and assigned to patient successfully.",
    "data": {
      "vaccine": { "id": 15, "name": "..." },
      "dose": { "id": 42, "dose_name": "..." },
      "patient_vaccine": {
        "id": 310,
        "due_date": "2026-11-01",
        "status": "not_started"
      }
    }
  }
  ```

#### Option 2: Dedicated Assign Dose Endpoint
If `/setup/` must remain pure master catalog configuration, provide:
* **Endpoint:** `POST /apiV1/vaccination/patient-vaccines/`
* **Request Payload:**
```json
{
  "patient": 73,
  "dose": 42,
  "due_date": "2026-11-01", // Optional (auto-computed from DOB if omitted)
  "status": "not_started"
}
```
* **Response (201 Created):** Returns `{ "id": 310, "status": "not_started", ... }`.

---

## 4. Master Database Seeding Checklist

Please verify that the master database contains all 12 standard vaccines and their respective doses under the National Immunization Schedule (NIS):

| Vaccine | Short Name | Standard Doses & Milestones |
| :--- | :--- | :--- |
| **BCG** | BCG | Dose 1 (Birth) |
| **Hepatitis B** | HepB | Birth dose (Birth), Dose 1 (6 Weeks), Dose 2 (10 Weeks), Dose 3 (14 Weeks) |
| **OPV** | OPV | Birth dose (Birth), Dose 1 (6 Weeks), Dose 2 (10 Weeks), Dose 3 (14 Weeks), Booster (16-24 Months) |
| **Pentavalent** | Penta | Dose 1 (6 Weeks), Dose 2 (10 Weeks), Dose 3 (14 Weeks) |
| **Rotavirus** | RV | Dose 1 (6 Weeks), Dose 2 (10 Weeks), Dose 3 (14 Weeks) |
| **IPV** | IPV | Dose 1 (6 Weeks), Dose 2 (14 Weeks) |
| **PCV** | PCV | Dose 1 (6 Weeks), Dose 2 (14 Weeks), Booster (9-12 Months) |
| **MR (Measles & Rubella)** | MR | Dose 1 (9-12 Months), Dose 2 (16-24 Months) |
| **JE (Japanese Encephalitis)** | JE | Dose 1 (9-12 Months), Dose 2 (16-24 Months) |
| **DPT** | DPT | Booster 1 (16-24 Months), Booster 2 (5-6 Years) |
| **HPV** | HPV | Dose 1 (9-14 Years), Dose 2 (9-14 Years) |
| **Td** | Td | Dose 1 (10 Years), Dose 2 (16 Years), Carrying Mother (20 Years / Carrying Mother) |

---

## 5. Summary of Frontend Readiness

| Feature | Frontend Status | Backend Expectation |
| :--- | :--- | :--- |
| Dynamic Schedule Grid | **Complete** | Returns grouped doses via `GET /patient/<id>/records/` with `id` PKs |
| Administering Due/Overdue Vaccines | **Complete** | Accepts `patient_vaccine` in `POST /update/` |
| Updating Administered Records | **Complete** | Accepts updates via `PATCH /patient-vaccine/<id>/` |
| Setting Missed / Rescheduling | **Complete** | Accepts status & remarks via `PATCH /patient-vaccine/<id>/` |
| Custom Vaccines | **Implemented** | Needs Option 1 or Option 2 to link custom dose to patient schedule |
