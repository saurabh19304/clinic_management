# Backend API Requirements: Vaccination Module (Permanent Architecture Fix)

**Target Team:** Backend Engineering Team  
**Module:** Pediatric Vaccination Chart & Administration  
**Document Version:** 3.0 (Permanent Architecture Alignment)  
**Date:** September 2026  

---

## 1. Executive Summary & Critical Problem Statement

Currently, when clinicians try to update any **"Not Started"** vaccine dose in the Vaccination Chart (either to **Vaccinated**, **Missed**, or **Due**), the request fails with one of three fatal errors:

1. `{"errors": {"sequence": ["Dose sequence already exists."]}}`
2. `{"errors": {"vaccine": ["Vaccine with id <id> does not exist."]}}`
3. `{"errors": {"name": ["This vaccine already exists."]}}`

### Why This is Happening:
* **The Master Schedule is not auto-generated for the patient:** When opening a patient's chart via `GET /apiV1/vaccination/patient/<patient_id>/records/`, the backend only returns doses that already have an explicit `PatientVaccine` database instance. For all standard pediatric doses that haven't been started yet, **no `PatientVaccine` row exists in the database**.
* **The frontend attempted an emergency workaround using `/setup/`:** Because no `PatientVaccine` primary key existed for unstarted doses, the frontend attempted to call `POST /apiV1/vaccination/setup/` to create a record.
* **Why `/setup/` cannot work here:** `/setup/` is an **administrative catalog configuration endpoint** designed to create new master catalog blueprints (`Vaccine`, `VaccineDose`, `VaccineBrand`). When called for standard doses:
  - If a vaccine `name` is sent: Django's `Vaccine.name` (`unique=True`) constraint rejects it with *"This vaccine already exists"*.
  - If a dose `sequence` is sent: Django's `VaccineDose` (`unique_together = ('vaccine', 'sequence')`) constraint rejects it with *"Dose sequence already exists"*.
  - If an unseeded `vaccine_id` is sent: Django rejects it with *"Vaccine with id does not exist"*.

> [!IMPORTANT]
> **We cannot use `/setup/` for patient administration.** `/setup/` must be restricted exclusively to creating new custom drugs in the catalog.  
> We need a permanent backend-driven lifecycle where every dose in a child's chart has a valid `PatientVaccine.id` from day one.

---

## 2. Breakdown of Frontend & Backend Gaps

### A. The Frontend Gap (What the Frontend is Fixing)
1. **Misuse of `/setup/` in the Chart:** The frontend is **completely removing all calls to `POST /setup/`** from the chart update handler ([`Vacinationchart.jsx`](file:///c:/Users/saura/OneDrive/Desktop/clinic-dashboard-2.1/src/App/page/PatientProfile/Vaccinationchart/Vacinationchart.jsx)).
2. **No Fallback Hacks:** The frontend will not guess IDs, generate synthetic IDs, or attempt to recreate catalog vaccines on the fly during patient administration.
3. **Pure API Alignment:** The frontend will exclusively use:
   - `POST /apiV1/vaccination/update/` to administer a dose.
   - `PATCH /apiV1/vaccination/patient-vaccine/<id>/` to reschedule or change dose status (`missed`, `due`, `overdue`).

---

### B. The Backend Gap (What the Backend Must Provide)

#### Gap 1: Incomplete Database Master Data (Catalog Not Seeded)
* **Current State:** The backend database on staging only contains master rows for **Hepatitis B** and **BCG**.
* **Problem:** Standard Indian National Immunization Schedule (NIS) vaccines (e.g., **Pentavalent, Rotavirus, OPV, IPV, PCV, MR, JE, DPT, TD, HPV**) do not exist in the backend `Vaccine` and `VaccineDose` tables.
* **Result:** Any query or foreign key reference to these standard vaccines fails with `"Object does not exist"`.

#### Gap 2: Patient Schedule is Not Auto-Generated on `GET /records/`
* **Current State:** Schedule auto-generation currently only triggers on `GET /chart/<appointment_id>/`. When a doctor visits the patient profile directly (calling `GET /patient/<patient_id>/records/`), **no schedule is generated**.
* **Problem:** Unadministered doses have no `PatientVaccine` rows in the database. When the doctor clicks an unadministered dose, there is no database primary key (`patient_vaccine: <id>`) to submit to `/update/` or `/patient-vaccine/<id>/`.

#### Gap 3: `POST /apiV1/vaccination/update/` Rejects Patients Without Appointments
* **Current State:** According to `VACCINATION_API_DOCS.md` (§5.2), `POST /update/` can accept `{"patient": <id>, "dose": <id>}` if `patient_vaccine` is omitted.
* **Problem:** On staging, if a patient does not have an active appointment scheduled, `POST /update/` rejects the call with:
  `{"patient": "Patient has no appointment. An appointment is required to assign a dose."}`
* **Result:** Doctors looking at a patient's chart cannot record standard walk-in vaccinations without first navigating away to create a formal appointment.

---

## 3. The Permanent Solution (Backend Specifications)

To permanently resolve all sequence collisions and missing ID errors, the backend must implement the following 3 requirements:

```mermaid
flowchart TD
    A[Patient Registered / Profile Loaded] --> B[GET /patient/patient_id/records/]
    B -->|Backend Auto-Generates Missing Doses from DOB| C[Returns Complete Schedule with PatientVaccine.id for EVERY Dose]
    C --> D{Doctor Action}
    D -->|Mark Vaccinated| E[POST /apiV1/vaccination/update/ with patient_vaccine ID]
    D -->|Mark Missed / Due / Reschedule| F[PATCH /apiV1/vaccination/patient-vaccine/id/]
    E --> G[200 OK: Record Saved & Cell Turns Green]
    F --> G
```

---

### Requirement 1: Seed the 12 Standard NIS Vaccines in the Master Catalog

Ensure the master database tables (`Vaccine`, `VaccineDose`, and standard `VaccineBrand`) contain all 12 baseline vaccines of the Indian National Immunization Schedule:

| Vaccine Name | Short Name | Target Doses | Route | Site |
| :--- | :--- | :--- | :--- | :--- |
| **BCG** | BCG | Dose 1 (Birth) | ID | Left Arm |
| **Hepatitis B Vaccine** | HepB | Birth Dose, Dose 1 (6w), Dose 2 (10w), Dose 3 (14w) | IM | Anterolateral Thigh |
| **Oral Polio Vaccine** | OPV | OPV 0 (Birth), Dose 1 (6w), Dose 2 (10w), Dose 3 (14w), Booster (16-24m) | ORAL | Mouth |
| **Pentavalent Vaccine** | Penta | Dose 1 (6w), Dose 2 (10w), Dose 3 (14w) | IM | Anterolateral Thigh |
| **Rotavirus Vaccine** | RV | Dose 1 (6w), Dose 2 (10w), Dose 3 (14w) | ORAL | Mouth |
| **Inactivated Polio Vaccine** | IPV | Dose 1 (6w), Dose 2 (14w) | ID | Right Arm |
| **Pneumococcal Conjugate** | PCV | Dose 1 (6w), Dose 2 (14w), Booster (9-12m) | IM | Anterolateral Thigh |
| **Measles & Rubella** | MR | Dose 1 (9-12m), Dose 2 (16-24m) | SC | Right Arm |
| **Japanese Encephalitis** | JE | Dose 1 (9-12m), Dose 2 (16-24m) | SC | Left Arm |
| **DPT Vaccine** | DPT | Booster 1 (16-24m), Booster 2 (5-6y) | IM | Left Arm |
| **Tetanus & Adult Diphtheria** | Td | Dose 1 (10y), Dose 2 (16y), Carrying Mother | IM | Left Arm |
| **HPV Vaccine** | HPV | Dose 1 (9-14y), Dose 2 (6 months later) | IM | Left Arm |

---

### Requirement 2: Auto-Generate Patient Schedule on `GET /records/`

* **Endpoint:** `GET /apiV1/vaccination/patient/<patient_id>/records/`
* **Behavior:** When this endpoint is called, if the patient does not yet have `PatientVaccine` records (or is missing any standard master doses):
  1. The backend automatically creates `PatientVaccine` rows for all master doses.
  2. `due_date` is automatically calculated using `patient.dob` + each dose's milestone rule (`age_value`, `age_type`).
  3. Status is automatically set based on date:
     - If `due_date > today` $\rightarrow$ `status: "not_started"`
     - If `due_date == today` $\rightarrow$ `status: "due"`
     - If `due_date < today` $\rightarrow$ `status: "overdue"`
* **Output Guarantee:** Every dose object in `doses[]` **MUST contain its database integer primary key**:
```json
{
  "id": 501, // <-- Real PatientVaccine.id (REQUIRED for frontend to update/administer)
  "dose_name": "Pentavalent Dose 1",
  "sequence": 1,
  "due_date": "2026-10-27",
  "status": "not_started",
  "is_custom": false,
  "remarks": "",
  "record": null
}
```

---

### Requirement 3: Allow Administration Without Requiring an Appointment

* **Endpoint:** `POST /apiV1/vaccination/update/`
* **Primary Payload (Using the auto-generated `PatientVaccine.id`):**
```json
{
  "patient_vaccine": 501,             // Integer (PatientVaccine.id) - REQUIRED
  "brand": 4,                        // Integer (VaccineBrand.id) - REQUIRED
  "manufacturer": 2,                 // Integer (Manufacturer.id) - REQUIRED
  "batch_number": "BAT-2024-01A",    // String (min 4 chars) - REQUIRED
  "administered_on": "2026-09-15",   // YYYY-MM-DD - REQUIRED
  "route": "IM",                     // Choices: "IM", "SC", "ID", "ORAL", "IV" - REQUIRED
  "site": "left_thigh",              // Choices: "left_arm", "right_arm", "left_thigh", etc. - REQUIRED
  "notes": "Administered standard dose." // Optional
}
```
* **Fallback On-Demand Payload (If `patient_vaccine` is omitted):**
```json
{
  "patient": 27761,                  // Integer (Patient.id) - REQUIRED
  "dose": 18,                        // Integer (VaccineDose.id) - REQUIRED
  "brand": 4,
  "manufacturer": 2,
  "batch_number": "BAT-2024-01A",
  "administered_on": "2026-09-15",
  "route": "IM",
  "site": "left_thigh",
  "notes": "Administered standard dose."
}
```
* **Requirement:** The backend must **NOT** reject the payload if the patient has no appointment. If `patient` + `dose` is provided, automatically link it to the patient without requiring an active appointment.

---

### Requirement 4: Support Status Transitions via `PATCH`

* **Endpoint:** `PATCH /apiV1/vaccination/patient-vaccine/<id>/`
* **Path Parameter:** `<id>` = `PatientVaccine.id`
* **Supported Payload:**
```json
{
  "status": "missed",                // "missed" | "due" | "overdue" | "not_started"
  "due_date": "2026-10-30",          // Optional: Reschedule date
  "remarks": "Child had fever; rescheduled." // Optional
}
```

---

## 4. What the Frontend Will Do (Final Clean Architecture)

Once the backend implements the schedule auto-generation and seeds the master catalog:

1. **Zero Workarounds:** All code referencing `/setup/` inside [`Vacinationchart.jsx`](file:///c:/Users/saura/OneDrive/Desktop/clinic-dashboard-2.1/src/App/page/PatientProfile/Vaccinationchart/Vacinationchart.jsx) will be deleted.
2. **100% Reliable Administration:**
   - Every cell in the matrix table will have a guaranteed `PatientVaccine.id`.
   - Clicking **Save** on a vaccinated dose will immediately send `POST /apiV1/vaccination/update/` with `patient_vaccine: <id>`.
   - Changing status to Missed, Due, or Overdue will immediately send `PATCH /apiV1/vaccination/patient-vaccine/<id>/`.
3. **No Duplicate Sequence Collisions:** Because the master doses are already configured in the database, the system will never attempt to recreate master dose sequence numbers during patient administration.
