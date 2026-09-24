# Vaccination Module API Documentation (for Frontend Team)

This document provides a simple and detailed guide to all API endpoints available in the **Vaccination Module**. It is aligned with the current `vaccination` Django app routes implemented in `vaccination/urls.py` and `vaccination/views.py`.

All APIs require JWT Token authentication. Please pass the token in the headers as:
`Authorization: Bearer <your_access_token>`

---

## Table of Contents
1. [Base URL](#base-url)
2. [Endpoints Quick Reference](#endpoints-quick-reference)
3. [Vaccines APIs](#1-vaccines-apis)
4. [Vaccine Doses APIs](#2-vaccine-doses-apis)
5. [Manufacturers & Brands APIs](#3-manufacturers--brands-apis)
6. [Vaccine Setup (Unified configuration) API](#4-vaccine-setup-unified-configuration-api)
7. [Patient Vaccination Flow APIs](#5-patient-vaccination-flow-apis)
8. [Patient Vaccination Records (Extra Table) API](#6-patient-vaccination-records-extra-table-api)
9. [Patient Vaccination History API (by Patient ID)](#7-patient-vaccination-history-api-by-patient-id)
10. [Patient Vaccination Edit API](#8-patient-vaccination-edit-api)
11. [ML Vaccination Recommendation API](#9-ml-vaccination-recommendation-api)

---

## Base URL
All endpoints are relative to the standard versioned prefix:
`http://<your-server-ip-or-domain>/apiV1/vaccination/`

> Note: All `<id>` placeholders are primary keys for the named resource. Use the vaccine ID for `/vaccines/<id>/`, the appointment ID for `/chart/<appointment_id>/` and `/records/<appointment_id>/`, the patient ID for `/patient/<patient_id>/records/`, and the `PatientVaccine.id` for `/patient-vaccine/<id>/`. For `/update/`, the `PatientVaccine.id` is optional — you can instead pass `patient` + `dose` to auto-create it.

---

## Endpoints Quick Reference

| Endpoint | HTTP Method | Description |
| :--- | :--- | :--- |
| `/vaccines/` | `GET` | List all active vaccines from master CSV (with search) |
| `/vaccines/` | `POST` | Create a new vaccine |
| `/vaccines/autofill/` | `GET` | Autofill vaccine setup (vaccine + doses + manufacturers + brands) from master CSV by vaccine name |
| `/vaccines/<id>/` | `GET` | Get detailed vaccine information from master CSV (includes doses, manufacturers, brands) |
| `/vaccines/<id>/` | `PUT` | Update a vaccine's details |
| `/vaccines/<id>/` | `DELETE` | Delete a vaccine (soft delete) |
| `/doses/` | `GET` | List active vaccine doses (can filter by `vaccine` ID) |
| `/doses/create/` | `POST` | Create a new vaccine dose |
| `/manufacturers/` | `GET` | List active manufacturers |
| `/manufacturers/` | `POST` | Create a new manufacturer |
| `/brands/` | `GET` | List active brands (can filter by `manufacturer` / `vaccine` ID) |
| `/brands/` | `POST` | Create a new vaccine brand |
| `/setup/` | `POST` | Unified API to create/link Vaccine, Dose, Manufacturer, and Brand in one request |
| `/chart/<appointment_id>/` | `GET` | Fetch or auto-generate the vaccination schedule/chart for an appointment using the appointment's ID |
| `/records/<appointment_id>/` | `GET` | Fetch patient-wise vaccination records grouped by vaccine using the appointment's ID |
| `/patient/<patient_id>/records/` | `GET` | Fetch patient-level vaccination history grouped by vaccine, keyed by patient ID (supports `?status=` filtering) |
| `/update/` | `POST` | Record a vaccination / mark as vaccinated (upsert — accepts `patient_vaccine` **or** `patient` + `dose`) |
| `/patient-vaccine/<id>/` | `PATCH` | Edit a patient vaccination's status, remarks, and administered-record fields |
| `/recommendation/` | `POST` | ML-based vaccination recommendation (suggests next doses from patient age + history) |

---

## 1. Vaccines APIs

### 1.1 List & Search Vaccines
* **Endpoint:** `/vaccines/`
* **Method:** `GET`
* **Query Parameters:**
  * `search` (string, optional): Case-insensitive partial match against the vaccine `name` from the master CSV.
* **Data source:** Master `vaccination_master.csv` (not the database).
* **Response Example (200 OK):**
```json
{
  "status": true,
  "message": "Vaccines fetched successfully.",
  "count": 2,
  "data": [
    {
      "id": "1",
      "name": "BCG",
      "confidence_score": 1.0
    },
    {
      "id": "3",
      "name": "Oral Polio Vaccine",
      "confidence_score": 1.0
    }
  ]
}
```
> `id` is the CSV `vaccine_id` (string), `confidence_score` is taken directly from the CSV column.

---

### 1.2 Vaccination Autofill (Master Data)
Use this endpoint to **auto-fill** the "Add Vaccine / Setup" form by simply typing a vaccine name. It returns the full master record (vaccine + all its doses + manufacturers + brands) from the CSV — **nothing is saved** by this call. Saving happens later via `POST /vaccines/` or `POST /setup/`.

* **Endpoint:** `/vaccines/autofill/`
* **Method:** `GET`
* **Query Parameters:**
  * `search` (string, **required**): Exact (case-insensitive) vaccine name, e.g. `BCG`.
* **Response Example (200 OK):**
```json
{
  "status": true,
  "message": "Vaccination details fetched successfully.",
  "data": {
    "vaccine": {
      "id": "1",
      "name": "BCG",
      "confidence_score": 1.0
    },
    "doses": [
      {
        "id": "1-1",
        "dose_name": "BCG Dose 1",
        "sequence": "1",
        "age_value": "0",
        "age_type": "days",
        "route": "ID",
        "site": "left_arm",
        "confidence_score": 1.0
      }
    ],
    "manufacturers": [
      {
        "id": "MFR-46c4796a",
        "name": "Shaanxi Pharmaceutical Group Co.",
        "confidence_score": 1.0
      }
    ],
    "brands": [
      {
        "id": "BRD-5c7a8013",
        "name": "BCG Vaccine for Intradermal Injection",
        "manufacturer": {
          "id": "MFR-46c4796a",
          "name": "Shaanxi Pharmaceutical Group Co."
        },
        "confidence_score": 1.0
      }
    ],
    "confidence_score": 1.0
  }
}
```
* **Error Responses:**
  * Missing `search` → `400` `{ "status": false, "message": "Search parameter is required." }`
  * Vaccine not found → `404` `{ "status": false, "message": "Vaccine not found." }`

---

### 1.3 Create a Vaccine
* **Endpoint:** `/vaccines/`
* **Method:** `POST`
* **Request Body:**
```json
{
  "name": "Hepatitis B Vaccine",
  "short_name": "HepB",
  "description": "Protects against Hepatitis B virus",
  "gender": "all", // Choices: "male", "female", "other", "all"
  "is_mandatory": true
}
```
* **Response Example (201 Created):**
```json
{
  "status": true,
  "message": "Vaccine created successfully.",
  "data": {
    "id": 1,
    "name": "Hepatitis B Vaccine",
    "short_name": "HepB",
    "description": "Protects against Hepatitis B virus",
    "gender": "all",
    "is_mandatory": true,
    "is_active": true,
    "created_at": "2026-07-27T23:59:00Z",
    "updated_at": "2026-07-27T23:59:00Z"
  }
}
```
* **Error Response Example (400 Bad Request - Unique constraint fails):**
```json
{
  "name": [
    "Vaccine already exists."
  ]
}
```

---

### 1.4 Get Vaccine Detail — Master Data (Includes Doses & More)
* **Endpoint:** `/vaccines/<id>/`
* **Method:** `GET`
* **Path Parameter:** `<id>` = CSV `vaccine_id` (string, e.g. `1`).
* **Data source:** Master `vaccination_master.csv`.
* **Response Example (200 OK):**
```json
{
  "status": true,
  "message": "Vaccine details fetched successfully.",
  "data": {
    "vaccine": {
      "id": "1",
      "name": "BCG",
      "confidence_score": 1.0
    },
    "doses": [
      {
        "id": "1-1",
        "dose_name": "BCG Dose 1",
        "sequence": "1",
        "age_value": "0",
        "age_type": "days",
        "route": "ID",
        "site": "left_arm",
        "confidence_score": 1.0
      }
    ],
    "manufacturers": [
      {
        "id": "MFR-46c4796a",
        "name": "Shaanxi Pharmaceutical Group Co.",
        "confidence_score": 1.0
      }
    ],
    "brands": [
      {
        "id": "BRD-5c7a8013",
        "name": "BCG Vaccine for Intradermal Injection",
        "manufacturer": {
          "id": "MFR-46c4796a",
          "name": "Shaanxi Pharmaceutical Group Co."
        },
        "confidence_score": 1.0
      }
    ],
    "confidence_score": 1.0
  }
}
```

---

### 1.5 Update Vaccine Details
* **Endpoint:** `/vaccines/<id>/`
* **Method:** `PUT`
* **Request Body:** (Include all fields that you want to update)
```json
{
  "name": "Hepatitis B Vaccine Updated",
  "short_name": "HepB",
  "description": "Updated vaccine details",
  "gender": "all",
  "is_mandatory": false
}
```
* **Response Example (200 OK):**
```json
{
  "status": true,
  "message": "Vaccine updated successfully.",
  "data": {
    "id": 1,
    "name": "Hepatitis B Vaccine Updated",
    "short_name": "HepB",
    "description": "Updated vaccine details",
    "gender": "all",
    "is_mandatory": false,
    "is_active": true
  }
}
```

---

### 1.6 Delete Vaccine (Soft Delete)
* **Endpoint:** `/vaccines/<id>/`
* **Method:** `DELETE`
* **Response Example (200 OK):**
```json
{
  "status": true,
  "message": "Vaccine deleted successfully."
}
```

---

## 2. Vaccine Doses APIs

### 2.1 List Doses
* **Endpoint:** `/doses/`
* **Method:** `GET`
* **Query Parameters:**
  * `vaccine` (string, optional): CSV `vaccine_id` (e.g. `1`). If omitted, all doses from every vaccine in the master CSV are returned.
* **Data source:** Master `vaccination_master.csv`.
* **Response Example (200 OK):**
```json
{
  "status": true,
  "message": "Vaccine doses fetched successfully.",
  "count": 1,
  "data": [
    {
      "id": "1-1",
      "dose_name": "BCG Dose 1",
      "sequence": "1",
      "age_value": "0",
      "age_type": "days",
      "route": "ID",
      "site": "left_arm",
      "confidence_score": 1.0
    }
  ]
}
```

---

### 2.2 Create a Dose
* **Endpoint:** `/doses/create/`
* **Method:** `POST`
* **Request Body:**
```json
{
  "vaccine": 1, // ID of the parent Vaccine
  "dose_name": "HepB Dose 2",
  "sequence": 2, // Must be unique for this vaccine
  "age_value": 6,
  "age_type": "week" // Choices: "birth", "day", "week", "month", "year"
}
```
* **Response Example (201 Created):**
```json
{
  "status": true,
  "message": "Dose created successfully.",
  "data": {
    "id": 6,
    "vaccine": 1,
    "dose_name": "HepB Dose 2",
    "sequence": 2,
    "age_value": 6,
    "age_type": "week",
    "is_active": true,
    "created_at": "2026-07-28T00:05:00Z",
    "updated_at": "2026-07-28T00:05:00Z"
  }
}
```

---

## 3. Manufacturers & Brands APIs

The vaccination app supports list and create operations for manufacturers and brands using the same endpoints.

### 3.1 List Manufacturers
* **Endpoint:** `/manufacturers/`
* **Method:** `GET`
* **Query Parameters:**
  * `vaccine` (string, optional): CSV `vaccine_id` — only manufacturers linked to that vaccine are returned.
* **Data source:** Master `vaccination_master.csv`.
* **Response Example (200 OK):**
```json
{
  "status": true,
  "message": "Manufacturers fetched successfully.",
  "count": 1,
  "data": [
    {
      "id": "MFR-46c4796a",
      "name": "Shaanxi Pharmaceutical Group Co.",
      "confidence_score": 1.0
    }
  ]
}
```

---

### 3.2 Create Manufacturer
* **Endpoint:** `/manufacturers/`
* **Method:** `POST`
* **Request Body:**
```json
{
  "name": "Serum Institute of India",
  "country": "India",
  "website": "https://www.seruminstitute.com"
}
```
* **Response Example (201 Created):**
```json
{
  "status": true,
  "message": "Manufacturer created successfully.",
  "data": {
    "id": 3,
    "name": "Serum Institute of India",
    "country": "India",
    "website": "https://www.seruminstitute.com",
    "is_active": true,
    "created_at": "2026-07-28T00:06:00Z",
    "updated_at": "2026-07-28T00:06:00Z"
  }
}
```

---

### 3.3 List Vaccine Brands
* **Endpoint:** `/brands/`
* **Method:** `GET`
* **Query Parameters:**
  * `manufacturer` (string, optional): CSV `manufacturer_id` — filter brands by manufacturer.
  * `vaccine` (string, optional): CSV `vaccine_id` — filter brands by vaccine.
* **Data source:** Master `vaccination_master.csv`.
* **Response Example (200 OK):**
```json
{
  "status": true,
  "message": "Vaccine brands fetched successfully.",
  "count": 1,
  "data": [
    {
      "id": "BRD-5c7a8013",
      "name": "BCG Vaccine for Intradermal Injection",
      "manufacturer": {
        "id": "MFR-46c4796a",
        "name": "Shaanxi Pharmaceutical Group Co."
      },
      "confidence_score": 1.0
    }
  ]
}
```

---

### 3.4 Create Vaccine Brand
* **Endpoint:** `/brands/`
* **Method:** `POST`
* **Request Body:**
```json
{
  "vaccine": 1,
  "manufacturer": 3,
  "name": "GeneVac-B"
}
```
* **Response Example (201 Created):**
```json
{
  "status": true,
  "message": "Brand created successfully.",
  "data": {
    "id": 2,
    "vaccine": 1,
    "vaccine_name": "Hepatitis B Vaccine",
    "manufacturer": 3,
    "manufacturer_name": "Serum Institute of India",
    "name": "GeneVac-B",
    "is_active": true
  }
}
```

---

## 4. Vaccine Setup (Unified Configuration) API

This is a **special atomic endpoint** that allows configuring Vaccine, Dose, Manufacturer, and Brand in a single API call. 

* **Endpoint:** `/setup/`
* **Method:** `POST`
* **Rule:** For any object in the request, you can either pass an `"id"` (if it already exists in database) or the full parameters (to create a new one).

### Scenario 4.1: Everything is New (Create all)
Use this when you want to insert a brand new vaccine config:
* **Request:**
```json
{
  "vaccine": {
    "name": "Rotavirus Vaccine",
    "short_name": "Rotavirus",
    "description": "Protects against Rotavirus",
    "gender": "all",
    "is_mandatory": true
  },
  "dose": {
    "dose_name": "Rotavirus Dose 1",
    "sequence": 1,
    "age_value": 6,
    "age_type": "week"
  },
  "manufacturer": {
    "name": "Bharat Biotech",
    "country": "India",
    "website": "https://www.bharatbiotech.com"
  },
  "brand": {
    "name": "Rotavac"
  }
}
```
* **Response Example (201 Created):**
```json
{
  "status": true,
  "message": "Vaccination setup configured successfully.",
  "data": {
    "vaccine": {
      "id": 10,
      "name": "Rotavirus Vaccine",
      "short_name": "Rotavirus",
      "description": "Protects against Rotavirus",
      "gender": "all",
      "is_mandatory": true,
      "is_active": true,
      "doses": []
    },
    "dose": {
      "id": 15,
      "vaccine": 10,
      "vaccine_name": "Rotavirus Vaccine",
      "dose_name": "Rotavirus Dose 1",
      "sequence": 1,
      "age_value": 6,
      "age_type": "week",
      "is_active": true
    },
    "manufacturer": {
      "id": 8,
      "name": "Bharat Biotech",
      "country": "India",
      "website": "https://www.bharatbiotech.com",
      "is_active": true
    },
    "brand": {
      "id": 11,
      "vaccine": 10,
      "vaccine_name": "Rotavirus Vaccine",
      "manufacturer": 8,
      "manufacturer_name": "Bharat Biotech",
      "name": "Rotavac",
      "is_active": true
    }
  }
}
```

### Scenario 4.2: Create Only a Dose for an Existing Vaccine
If you already have the Vaccine (e.g. ID `1`) but want to add a new `VaccineDose` for it, simply pass the ID of the vaccine and details for the dose:
* **Request:**
```json
{
  "vaccine": {
    "id": 1 // Existing Vaccine ID to reuse.
  },
  "dose": {
    "dose_name": "HepB Dose 3",
    "sequence": 3,
    "age_value": 6,
    "age_type": "month"
  }
}
```

### What `id` means in `/setup/`
In the `/setup/` API, nested objects may contain an `id` field to indicate an existing record. When the request includes `{"vaccine": {"id": 1}}`, the API reuses vaccine ID `1` without creating a new Vaccine. If you omit `id`, the API creates a new record from the supplied object fields.

If an object is set to `null` or omitted entirely, that nested object is not created or linked.
* **Response Example (201 Created):**
```json
{
  "status": true,
  "message": "Vaccination setup configured successfully.",
  "data": {
    "vaccine": {
      "id": 1,
      "name": "Hepatitis B Vaccine",
      "short_name": "HepB",
      "description": "Protects against Hepatitis B virus",
      "gender": "both",
      "is_mandatory": true,
      "is_active": true,
      "doses": [...]
    },
    "dose": {
      "id": 16,
      "vaccine": 1,
      "vaccine_name": "Hepatitis B Vaccine",
      "dose_name": "HepB Dose 3",
      "sequence": 3,
      "age_value": 6,
      "age_type": "month",
      "is_active": true
    },
    "manufacturer": null,
    "brand": null
  }
}
```

---

## 5. Patient Vaccination Flow APIs

These APIs are used to retrieve the vaccination chart for a patient's appointment and update their record when they are vaccinated.

### 5.1 Fetch/Auto-Generate Patient Vaccination Chart
When the page loads, fetch this endpoint using the `appointment_id`. If it is the first time the endpoint is called for this appointment, it will **automatically generate** the patient's schedule (due dates) based on the patient's date of birth and return it.

* **Endpoint:** `/chart/<appointment_id>/`
* **Method:** `GET`
* **Response Example (200 OK):**
```json
{
  "status": true,
  "message": "Vaccination chart fetched successfully.",
  "appointment_id": 142,
  "patient": {
    "id": 73,
    "name": "Amit Sharma"
  },
  "total": 1,
  "data": [
    {
      "id": 204, // This is the PatientVaccine ID (use this to record vaccination)
      "vaccine_name": "Hepatitis B Vaccine",
      "dose_name": "HepB Dose 1",
      "due_date": "2026-07-28", // Calculated automatically based on DOB & dose age_value
      "status": "not_started", // Choices: "not_started", "due", "vaccinated", "overdue", "missed"
      "is_custom": false,
      "remarks": ""
    }
  ]
}
```

---

### 5.2 Record a Vaccination (Mark as Vaccinated)
Call this API when the doctor fills out the details and clicks **"Vaccinate"** to mark a dose as administered.

This endpoint is an **upsert**: it works whether the `PatientVaccine` already exists or not.

* **Endpoint:** `/update/`
* **Method:** `POST`
* **Request Body (Option 1 — existing PatientVaccine PK is known):**
```json
{
  "patient_vaccine": 204, // The ID of the PatientVaccine record (from the chart)
  "brand": 2, // ID of the VaccineBrand (required)
  "batch_number": "BAT-9901A", // Must be at least 4 characters long (required)
  "route": "IM", // Choices: "IM" (Intramuscular), "SC" (Subcutaneous), "ID" (Intradermal), "ORAL" (Oral), "NASAL" (Nasal) (required)
  "site": "left_arm", // Choices: "left_arm", "right_arm", "left_thigh", "right_thigh", "left_deltoid", "right_deltoid" (required)
  "administered_on": "2026-07-28", // YYYY-MM-DD (required)
  "notes": "Administered successfully. No immediate reaction." // Optional
}
```
* **Request Body (Option 2 — no PatientVaccine PK yet, e.g. a standard chart cell never assigned to this patient):**
Pass `patient` + `dose` (master `VaccineDose` ID from `/doses/`). The backend atomically creates the `PatientVaccine` (due date computed from the patient's DOB and the dose age rule), then records the vaccination in the same call.
```json
{
  "patient": 73,       // Patient PK (required when patient_vaccine is omitted)
  "dose": 15,          // Master VaccineDose PK (required; or use vaccine + sequence below)
  "vaccine": 2,        // Vaccine PK — fallback to locate the dose
  "sequence": 1,       // Dose sequence — fallback to locate the dose
  "brand": 2,
  "batch_number": "BAT-9901A",
  "route": "IM",
  "site": "left_arm",
  "administered_on": "2026-07-28",
  "notes": "Administered standard dose from chart."
}
```
> Notes on fields:
> * `patient_vaccine` is **optional**. Omit it (or pass `null`) and instead send `patient` + `dose` (or `patient` + `vaccine` + `sequence`) to auto-create the `PatientVaccine`. It is attached to the patient's most recent appointment; the patient must have at least one appointment.
> * `manufacturer` is **optional** — if omitted, it is inferred from the selected `brand`. If provided, it must match the brand's manufacturer.
> * Required always: `brand`, `batch_number` (min 4 chars), `route`, `site`, `administered_on`. `notes` is optional.
> * `administered_on` accepts **any date (past or future)**. It is no longer blocked for future dates or for dates before the scheduled due date.
* **Response Example (200 OK — existing PatientVaccine updated):**
```json
{
  "status": true,
  "message": "Vaccination completed successfully.",
  "data": {
    "id": 204,
    "vaccine_name": "Hepatitis B Vaccine",
    "dose_name": "HepB Dose 1",
    "due_date": "2026-07-28",
    "status": "vaccinated", // Now updated to vaccinated
    "is_custom": false,
    "remarks": ""
  },
  "record": {
    "id": 8,
    "manufacturer_id": 3,
    "manufacturer_name": "Serum Institute of India",
    "brand_id": 2,
    "brand_name": "GeneVac-B",
    "batch_number": "BAT-9901A",
    "route": "IM",
    "site": "left_arm",
    "administered_on": "2026-07-28",
    "adverse_event": "",
    "notes": "Administered successfully. No immediate reaction."
  }
}
```
* **Response Example (201 Created — new PatientVaccine auto-created via `patient` + `dose`):**
Same body as above; `status` is `201 Created` and `data.id` is the newly created `PatientVaccine` id.

* **Error Response Examples (400 Bad Request):**
  * If neither `patient_vaccine` nor `patient` is provided:
    ```json
    {
      "patient": "This field is required when patient_vaccine is not provided."
    }
    ```
  * If the brand does not match the manufacturer:
    ```json
    {
      "brand": "Selected brand does not belong to the selected manufacturer."
    }
    ```
  * If the vaccine was already marked as administered:
    ```json
    {
      "patient_vaccine": "This vaccine has already been administered."
    }
    ```
  * If the patient has no appointment to attach the auto-created dose to:
    ```json
    {
      "patient": "Patient has no appointment. An appointment is required to assign a dose."
    }
    ```

---

## 6. Patient Vaccination Records (Extra Table) API

This endpoint returns a **table** of all vaccines scheduled for a patient, grouped by vaccine. Each vaccine group contains the patient + vaccine details, the **total number of doses**, and every dose with its **label and dates**. Completed doses also include **batch, manufacturer, brand, route, site, and notes**.

* **Endpoint:** `/records/<appointment_id>/`
* **Method:** `GET`
* **Notes:** If this is the first time the endpoint is called for this appointment, it automatically generates the schedule (same as `/chart/<appointment_id>/`).
* **Response Example (200 OK):**
```json
{
  "status": true,
  "message": "Patient vaccination records fetched successfully.",
  "appointment_id": 142,
  "patient": {
    "id": 73,
    "name": "Amit Sharma"
  },
  "total_vaccines": 2,
  "data": [
    {
      "vaccine_id": 1,
      "vaccine_name": "Hepatitis B Vaccine",
      "short_name": "HepB",
      "total_doses": 3,
      "administered_count": 1,
      "pending_count": 2,
      "manufacturer_id": 3,
      "manufacturer_name": "Serum Institute of India",
      "vaccination_type": "GeneVac-B",
      "brand_id": 2,
      "brand_name": "GeneVac-B",
      "batch_number": "BAT-9901A",
      "route": "IM",
      "site": "left_arm",
      "last_administered_on": "2026-07-28",
      "doses": [
        {
          "id": 204,
          "dose_name": "HepB Dose 1",
          "sequence": 1,
          "due_date": "2026-07-28",
          "status": "vaccinated",
          "is_custom": false,
          "remarks": "",
          "record": {
            "id": 8,
            "manufacturer_id": 3,
            "manufacturer_name": "Serum Institute of India",
            "brand_id": 2,
            "brand_name": "GeneVac-B",
            "batch_number": "BAT-9901A",
            "route": "IM",
            "site": "left_arm",
            "administered_on": "2026-07-28",
            "adverse_event": "",
            "notes": "Administered successfully. No immediate reaction."
          }
        },
        {
          "id": 205,
          "dose_name": "HepB Dose 2",
          "sequence": 2,
          "due_date": "2026-09-08",
          "status": "not_started",
          "is_custom": false,
          "remarks": "",
          "record": null
        }
      ]
    }
  ]
}
```

* **Column mapping for the frontend table:**

| Frontend column | JSON field |
| :--- | :--- |
| Patient ID | `patient.id` |
| Patient Name | `patient.name` |
| Vaccine ID | `data[].vaccine_id` |
| Vaccine Name | `data[].vaccine_name` |
| Vaccination Type / Brand | `data[].vaccination_type` (or `doses[].record.brand_name`) |
| Manufacturer | `data[].manufacturer_name` |
| Total No. of Doses | `data[].total_doses` |
| Doses Dates (label + date) | `data[].doses[]` → `dose_name`, `due_date`, `status`, `record.administered_on` |
| Batch | `data[].batch_number` (or `doses[].record.batch_number`) |
| Route | `data[].route` |
| Site | `data[].site` |
| Administered Date | `data[].last_administered_on` |
| Notes | `doses[].record.notes` |

---

## 7. Patient Vaccination History API (by Patient ID)

This endpoint serves the **patient profile** page. It shows every vaccine and its doses with a clear **complete vs due** status, keyed by the **patient ID** (not an appointment ID). It can be filtered by dose status.

### 7.1 Endpoint

**`GET /apiV1/vaccination/patient/<patient_id>/records/`**

* **Path Parameter:**
  * `patient_id` (integer, required): The primary key of the patient (from the patient profile).

* **Query Parameters:**
  | Parameter | Required | Description |
  | :--- | :--- | :--- |
  | `status` | No | Filter returned doses by status. One of: `vaccinated`, `due`, `overdue`, `not_started`, `missed`. |

* **Behavior:**
  * No active appointment ID is required — this endpoint works with **only the patient ID**.
  * If the patient has **no `PatientVaccine` records at all**, a schedule is generated automatically: due dates are computed from the patient's date of birth and each master dose's age rule, attached to the patient's **most recent appointment**.
  * Records are **deduplicated by vaccine dose** across all of the patient's appointments: a dose appears only once.

* **Response Shape (top-level):**

  | Field | Type | Description |
  | :--- | :--- | :--- |
  | `status` | boolean | Always `true` on success. |
  | `message` | string | Human-readable success message. |
  | `patient.id` | integer | Patient ID. |
  | `patient.name` | string | Full patient name. |
  | `total_vaccines` | integer | Number of vaccine groups returned after filtering. |
  | `stats` | object | Aggregate counts across all (unfiltered) doses. |
  | `data` | array | List of vaccine groups. |

### 7.2 Status Filtering

Append `?status=<value>` to return only doses matching the given status. Example:

```
GET /apiV1/vaccination/patient/73/records/?status=due
```

When a filter is applied:
* Each vaccine group's `doses` list only contains matching doses.
* `administered_count` and `pending_count` are recomputed for the filtered set.
* Vaccine groups that end up with **no** matching doses are removed.
* The `stats` block always reflects the full, unfiltered set.

If the `status` value is not recognised, the API returns `400 Bad Request`.

### 7.3 How the data is built (dedup logic)

A patient can have multiple appointments, and every appointment auto-generates its own schedule. To avoid duplicate rows, doses are deduplicated by vaccine + dose (`vaccine_dose`):

* If **any** appointment's record for that dose is `vaccinated`, the dose is shown as **complete** (preferring the most recent administered date) and includes the full `record` (manufacturer, brand, batch, route, site, notes).
* Otherwise the dose is **pending** and shown with the **earliest** `due_date` across appointments; its status is refreshed to `not_started`, `due`, or `overdue`.

### 7.4 Response Example

`GET /apiV1/vaccination/patient/73/records/`

```json
{
  "status": true,
  "message": "Patient vaccination records fetched successfully.",
  "patient": {
    "id": 73,
    "name": "Amit Sharma"
  },
  "total_vaccines": 2,
  "stats": {
    "total": 6,
    "vaccinated": 2,
    "due": 1,
    "overdue": 1,
    "not_started": 2
  },
  "data": [
    {
      "vaccine_id": 1,
      "vaccine_name": "Hepatitis B Vaccine",
      "short_name": "HepB",
      "total_doses": 3,
      "administered_count": 1,
      "pending_count": 2,
      "manufacturer_id": 3,
      "manufacturer_name": "Serum Institute of India",
      "vaccination_type": "GeneVac-B",
      "brand_id": 2,
      "brand_name": "GeneVac-B",
      "batch_number": "BAT-9901A",
      "route": "IM",
      "site": "left_arm",
      "last_administered_on": "2026-07-28",
      "doses": [
        {
          "id": 204,
          "dose_name": "HepB Dose 1",
          "sequence": 1,
          "due_date": "2026-07-28",
          "status": "vaccinated",
          "is_custom": false,
          "remarks": "",
          "record": {
            "id": 8,
            "manufacturer_id": 3,
            "manufacturer_name": "Serum Institute of India",
            "brand_id": 2,
            "brand_name": "GeneVac-B",
            "batch_number": "BAT-9901A",
            "route": "IM",
            "site": "left_arm",
            "administered_on": "2026-07-28",
            "adverse_event": "",
            "notes": "Administered successfully. No immediate reaction."
          }
        },
        {
          "id": 205,
          "dose_name": "HepB Dose 2",
          "sequence": 2,
          "due_date": "2026-09-08",
          "status": "not_started",
          "is_custom": false,
          "remarks": "",
          "record": null
        },
        {
          "id": 206,
          "dose_name": "HepB Dose 3",
          "sequence": 3,
          "due_date": "2027-01-08",
          "status": "not_started",
          "is_custom": false,
          "remarks": "",
          "record": null
        }
      ]
    },
    {
      "vaccine_id": 2,
      "vaccine_name": "BCG Vaccine",
      "short_name": "BCG",
      "total_doses": 1,
      "administered_count": 0,
      "pending_count": 1,
      "manufacturer_id": null,
      "manufacturer_name": null,
      "vaccination_type": null,
      "brand_id": null,
      "brand_name": null,
      "batch_number": null,
      "route": null,
      "site": null,
      "last_administered_on": null,
      "doses": [
        {
          "id": 210,
          "dose_name": "BCG Dose 1",
          "sequence": 1,
          "due_date": "2026-07-28",
          "status": "overdue",
          "is_custom": false,
          "remarks": "",
          "record": null
        }
      ]
    }
  ]
}
```

### 7.5 Status Reference

| `status` value | Meaning |
| :--- | :--- |
| `vaccinated` | **Complete** — the dose has been administered (has a `record`). |
| `due` | Due today — not yet administered, due date is today. |
| `overdue` | **Pending** — due date has passed without vaccination. |
| `not_started` | **Pending** — due date is still in the future. |
| `missed` | Explicitly marked as missed (currently only set manually). |

### 7.6 Frontend Column Mapping

| Profile column | JSON field |
| :--- | :--- |
| Patient ID | `patient.id` |
| Patient Name | `patient.name` |
| Status summary badges | `stats` (`vaccinated`, `due`, `overdue`, `not_started`) |
| Vaccine Name | `data[].vaccine_name` |
| Dose Name | `data[].doses[].dose_name` |
| Complete / Due | `data[].doses[].status` — `vaccinated` = complete; `due`, `overdue`, `not_started` = pending |
| Dose Due Date | `data[].doses[].due_date` |
| Administered Date | `data[].doses[].record.administered_on` (or `data[].last_administered_on`) |
| Brand / Vaccination Type | `data[].doses[].record.brand_name` |
| Manufacturer | `data[].doses[].record.manufacturer_name` |
| Batch | `data[].doses[].record.batch_number` |
| Route | `data[].doses[].record.route` |
| Site | `data[].doses[].record.site` |
| Notes | `data[].doses[].record.notes` |

### 7.7 Error Responses

* **Patient not found / deleted**
  * **Status:** `404 Not Found`
  * **Body:**
    ```json
    {
      "detail": "No Patient matches the given query."
    }
    ```

* **Invalid `status` filter value**
  * **Status:** `400 Bad Request`
  * **Body:**
    ```json
    {
      "status": false,
      "message": "Invalid status filter. Allowed values: not_started, due, vaccinated, overdue, missed."
    }
    ```

* **Unauthenticated request**
  * **Status:** `401 Unauthorized` (missing/expired token).

---

## 8. Patient Vaccination Edit API

Use this API to **edit an existing patient vaccination record**. It lets you update the vaccine's **status**, **due date** (reschedule), **remarks**, and — if the dose has been administered — the **brand**, **batch number**, **manufacturer**, **route**, **site**, **administered date**, and **notes**.

Unlike `/update/` (which only *marks* a dose as vaccinated for the first time), this endpoint is a full **edit**: you can reschedule a due date, correct mistakes (e.g. wrong batch number, wrong route/site, notes), or change the status of a vaccine.

### 8.1 Endpoint

* **Endpoint:** `/patient-vaccine/<id>/`
* **Method:** `PATCH`
* **Path Parameter:**
  * `<id>` — The ID of the `PatientVaccine` record (from the vaccination chart / records).
* **Authentication:** JWT Bearer token required.

> This is a **partial update**. Only send the fields you want to change; omitted fields keep their existing values.

### 8.2 Editable Fields

| Field | Type | Description |
| :--- | :--- | :--- |
| `status` | string | Vaccination status. Choices: `not_started`, `due`, `vaccinated`, `overdue`, `missed` |
| `due_date` | date | `YYYY-MM-DD`. Reschedule the scheduled date of the dose |
| `remarks` | string | Free-text remarks on the patient vaccine |
| `manufacturer` | int (PK) | ID of the `Manufacturer` |
| `brand` | int (PK) | ID of the `VaccineBrand` (must belong to the chosen manufacturer & vaccine) |
| `batch_number` | string | Vaccine batch/lot number (min 4 chars when provided) |
| `route` | string | `IM`, `SC`, `ID`, `ORAL`, `NASAL` |
| `site` | string | `left_arm`, `right_arm`, `left_thigh`, `right_thigh`, `left_deltoid`, `right_deltoid` |
| `administered_on` | date | `YYYY-MM-DD`. Cannot be in the future |
| `adverse_event` | string | Any adverse event notes |
| `notes` | string | Additional free-text notes |

### 8.3 Example Requests

**Example 1 — Edit only status & remarks (does not touch the record):**
```json
{
  "status": "due",
  "remarks": "Rescheduled for next week."
}
```

**Example 2 — Reschedule the due date (e.g. postpone a dose):**
```json
{
  "due_date": "2026-10-15"
}
```

**Example 3 — Edit vaccination record fields (batch number, brand, etc.):**
```json
{
  "brand": 2,
  "batch_number": "BAT-9901B",
  "route": "IM",
  "site": "right_arm",
  "administered_on": "2026-07-29",
  "notes": "Corrected batch number."
}
```

### 8.4 Response Example (200 OK)

```json
{
  "status": true,
  "message": "Patient vaccination updated successfully.",
  "data": {
    "id": 204,
    "vaccine_name": "Hepatitis B Vaccine",
    "dose_name": "HepB Dose 1",
    "due_date": "2026-07-28",
    "status": "vaccinated",
    "is_custom": false,
    "remarks": "Rescheduled for next week."
  },
  "record": {
    "id": 8,
    "manufacturer_id": 3,
    "manufacturer_name": "Serum Institute of India",
    "brand_id": 2,
    "brand_name": "GeneVac-B",
    "batch_number": "BAT-9901B",
    "route": "IM",
    "site": "right_arm",
    "administered_on": "2026-07-29",
    "adverse_event": "",
    "notes": "Corrected batch number."
  }
}
```

> `record` is `null` if the dose has not yet been administered (no `VaccinationRecord` exists yet).

### 8.5 Error Responses

* **Patient vaccine not found**
  * **Status:** `404 Not Found`
  * **Body:**
    ```json
    {
      "status": false,
      "message": "Patient vaccine record not found."
    }
    ```

* **Editing record fields on a non-vaccinated dose (without marking it vaccinated)**
  * **Status:** `400 Bad Request`
  * **Body:**
    ```json
    {
      "status": "Cannot edit vaccination record fields until the dose is marked as vaccinated."
    }
    ```

* **Missing required record fields (when creating a record on a dose being marked vaccinated)**
  * **Status:** `400 Bad Request`
  * **Body:**
    ```json
    {
      "manufacturer": "This field is required to create the vaccination record.",
      "batch_number": "This field is required to create the vaccination record.",
      "route": "This field is required to create the vaccination record.",
      "site": "This field is required to create the vaccination record.",
      "administered_on": "This field is required to create the vaccination record."
    }
    ```

* **Brand does not belong to the manufacturer**
  * **Status:** `400 Bad Request`
  * **Body:**
    ```json
    {
      "brand": "Selected brand does not belong to the selected manufacturer."
    }
    ```

* **Brand does not belong to this vaccine**
  * **Status:** `400 Bad Request`
  * **Body:**
    ```json
    {
      "brand": "Selected brand does not belong to this vaccine."
    }
    ```

* **Administration date in the future**
  * **Status:** `400 Bad Request`
  * **Body:**
    ```json
    {
      "administered_on": "Administration date cannot be in the future."
    }
    ```

* **Batch number too short**
  * **Status:** `400 Bad Request`
  * **Body:**
    ```json
    {
      "batch_number": "Batch number is too short."
    }
    ```

* **Unauthenticated request**
  * **Status:** `401 Unauthorized` (missing/expired token).

---

## 9. ML Vaccination Recommendation API

This is the "smart suggestion" endpoint. Given only a **patient ID**, it automatically:

1. Reads the patient's **date of birth** → current age in days
2. Reads the patient's **gender**
3. Reads the patient's **vaccination history** (administered doses from the database)
4. Looks up the applicable doses in the master schedule (`vaccination_master.csv`)
5. Runs the **ML model** (`vaccination_recommendation_model.pkl`) to rank them
6. Returns the best-matched doses (max 5), best first

The backend fetches everything — the frontend just sends the patient ID.

* **Endpoint:** `/recommendation/`
* **Method:** `POST`
* **Request Body:**
```json
{
  "patient_id": 28022
}
```
* **Response Example (200 OK):**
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
        "vaccine": { "id": "1", "name": "BCG" },
        "dose": { "id": "1-1", "name": "BCG Dose 1", "sequence": 1 },
        "scheduled_age": { "value": "0", "type": "days", "days": 0.0 },
        "timing": {
          "category": "overdue",
          "age_difference_days": 7360.0,
          "is_due": true,
          "is_overdue": true,
          "is_future": false
        },
        "manufacturer": { "id": "MFR-46c4796a", "name": "Shaanxi Pharmaceutical Group Co." },
        "brand": { "id": "BRD-5c7a8013", "name": "BCG Vaccine for Intradermal Injection" },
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

### 9.1 Field Reference

| Field | Type | Description |
| :--- | :--- | :--- |
| `status` | boolean | `true` when recommendations were generated. |
| `message` | string | Human-readable message. |
| `data.patient` | object | Patient id, name, gender, DOB, and age in days. |
| `data.vaccination_history.completed_dose_ids` | array | CSV dose ids already administered to the patient. |
| `data.vaccination_history.completed_dose_count` | number | Count of administered doses. |
| `data.recommendations` | array | Recommended doses (max 5, best first). |
| `data.count` | number | Number of recommendations (= `recommendations.length`). |

Each recommendation item:

| Field | Type | Description |
| :--- | :--- | :--- |
| `vaccine.id` / `.name` | string | CSV vaccine id / name |
| `dose.id` / `.name` / `.sequence` | string/number | CSV dose id, label, dose number |
| `scheduled_age` | object | Scheduled age (`value`, `type`, `days`) |
| `timing.category` | string | `overdue`, `due`, or `future` (never `upcoming`) |
| `timing.is_overdue` / `.is_due` / `.is_future` | boolean | Timing flags |
| `manufacturer` / `brand` | object | CSV manufacturer (best match) / brand |
| `route` / `site` | string | Administration route / site from CSV |
| `ml_score` | number | 0–1 model confidence (higher = more relevant at this age) |
| `master_confidence_score` | number | 0–1 completeness of the CSV master row |

### 9.2 Timing Categories (for UI badges)

| `timing.category` | Meaning | Suggested UI |
| :--- | :--- | :--- |
| `overdue` | Should have been given already | Red / "Overdue" |
| `due` | Due right now | Amber / "Due today" |
| `future` | Coming up soon (within the 14-day early window) | Blue / "Upcoming" |

### 9.3 Error Responses

* **Missing `patient_id` — `400 Bad Request`**
```json
{ "status": false, "message": "patient_id is required.", "data": null }
```
* **Unknown / deleted patient — `404 Not Found`**
```json
{ "status": false, "message": "Patient not found.", "data": null }
```
* **Patient has no date of birth — `400 Bad Request`**
```json
{ "status": false, "message": "Patient date of birth is not available.", "data": null }
```
* **DOB in the future — `400 Bad Request`**
```json
{ "status": false, "message": "Patient date of birth cannot be in the future.", "data": null }
```
* **No dose applicable at this age — `200 OK` (empty recommendations)**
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
