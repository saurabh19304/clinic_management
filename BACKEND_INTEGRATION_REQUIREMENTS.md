# Request Checklist: Backend Integration & Local Setup for Vaccination Chart

Hi Backend Team,

To start local development and proceed with implementing the **Vaccination Chart** and **Vaccine Master** features, we need you to review, confirm, and provide the following details.

---

## 1. Development Environments & API Credentials

Please provide the API base URLs and staging sandbox credentials so we can authenticate and test the endpoints locally:

* **Staging/Sandbox API Base URL**: (e.g., `https://apidemo.welldonehealth.in` or equivalent test sandbox)
* **Local development Base URL**: (e.g., `http://localhost:8000`)
* **Test Credentials**: Please provide active credentials (username/contact and password) for the following roles in staging:
  * **Doctor Role** (required to manage patient charts)
  * **Admin/Owner Role** (required to configure the Vaccine Master inventory)
* **Auth Token Format**: Please confirm if you expect:
  * `Authorization: Bearer <JWT_TOKEN>`
  * `Authorization: JWT <JWT_TOKEN>`

---

## 2. Authentication & User Profile APIs

To successfully bootstrap the login flow and authenticate our axios interceptors locally, please confirm if the following existing endpoints are active and verify their JSON request/response shapes:

### A. User Login
* **Endpoint**: `POST /token/` (or your current login route)
* **Requested Payload Structure**:
  ```json
  {
    "contact": "1234567890",
    "password": "yourpassword"
  }
  ```
* **Expected Response**:
  ```json
  {
    "access": "JWT_ACCESS_TOKEN",
    "refresh": "JWT_REFRESH_TOKEN"
  }
  ```

### B. Fetch Current Authenticated User
* **Endpoint**: `GET /apiV1/current-user/`
* **Expected Response**:
  ```json
  {
    "id": 1,
    "first_name": "Dr. Yash",
    "last_name": "Chopra",
    "roles": [4], // E.g., Role ID 4 for Doctor
    "default_branch": 2
  }
  ```

---

## 3. Vaccination Chart Specific Endpoints (Required)

For the vaccination chart features, we need the following REST endpoints. Please confirm if these match your backend structure or if we need to align on different routes/payload schemas:

### A. Vaccine Master Inventory (CRUD)
Allows clinic admins to define the global catalog of vaccines.

* **`GET /apiV1/vaccination/vaccines/`**
  * **Request**: Retrieves all registered vaccines in the master catalog.
  * **Expected Response**:
    ```json
    {
      "success": true,
      "data": [
        {
          "id": 1,
          "name": "Tuberculosis Vaccine",
          "short_name": "BCG",
          "gender": "both", // "both" | "male" | "female"
          "is_mandatory": true,
          "is_active": true
        }
      ]
    }
    ```
* **`POST /apiV1/vaccination/vaccines/`**: Create a new vaccine definition.
  * **Expected Payload**: `{ name, short_name, gender, is_mandatory, is_active }`
* **`PUT /apiV1/vaccination/vaccines/{id}/`**: Edit an existing vaccine definition.
  * **Expected Payload**: `{ name, short_name, gender, is_mandatory, is_active }`
* **`DELETE /apiV1/vaccination/vaccines/{id}/`**: Delete a vaccine definition.

---

### B. Patient's Vaccination Chart & Schedule
Fetches the vaccination schedule and dose completion history for a specific patient.

> **Note:** The endpoint is keyed by **patient ID** (not appointment ID), matching the implementation in `VACINATIONCHART.jsx`. The response uses `status` (not `success`) and groups doses per vaccine.

* **`GET /apiV1/vaccination/patient/{patientId}/records/`**
  * **Request**: Retrieve the patient-specific vaccine chart matrix (master schedule + administered history).
  * **Optional query param**: `?status={vaccinated|due|overdue|not_started|missed}` — filters the returned doses. The frontend fetches the **unfiltered** list and applies filters client-side so statuses are never corrupted.
  * **Expected Response**:
    ```json
    {
      "status": true,
      "message": "Patient vaccination records fetched successfully.",
      "patient": { "id": 73, "name": "Amit Sharma" },
      "total_vaccines": 2,
      "stats": { "total": 6, "vaccinated": 2, "due": 1, "overdue": 1, "not_started": 2 },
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
                "notes": "Administered successfully."
              }
            }
          ]
        }
      ]
    }
    ```

---

### C. Administer / Record Patient Vaccine Dose
Saves updates when a specific dose is administered to the patient.

* **`POST /apiV1/vaccination/update/`**
  * **Request**: Mark a specific `patient_vaccine` (dose) as administered/vaccinated, with its manufacturer, brand, batch, route, site, and administered date.
  * **Expected Payload**:
    ```json
    {
      "patient_vaccine": 204,
      "manufacturer": 3,
      "brand": 2,
      "batch_number": "BAT-9901A",
      "route": "IM",
      "site": "left_arm",
      "administered_on": "2026-07-28",
      "notes": "Administered successfully."
    }
    ```
  * **Validation** (mirrored client-side before submit):
    * `batch_number` must be at least 4 characters.
    * `administered_on` cannot be in the future, and cannot be before the dose's scheduled `due_date`.
    * The selected `brand` must belong to the selected `manufacturer`.
  * **Error Response (400)** — e.g. brand/manufacturer mismatch:
    ```json
    { "brand": "Selected brand does not belong to the selected manufacturer." }
    ```
  * **Response (200)**:
    ```json
    {
      "status": true,
      "message": "Vaccination completed successfully.",
      "data": { "id": 204, "status": "vaccinated" },
      "record": { "id": 8, "brand_name": "GeneVac-B", "administered_on": "2026-07-28" }
    }
    ```

Note: the endpoint auto-generates the patient's schedule on first access when it does not yet exist (based on DOB + each dose's age rule), and deduplicates doses across the patient's appointments by (vaccine, dose).

---

### D. Manufacturers & Brands Inventory List
Dropdown helper when a clinician is registering a vaccination dose.

* **`GET /apiV1/vaccination/manufacturers/`**
  * **Request**: Returns list of vaccine manufacturers.
  * **Expected Response**:
    ```json
    {
      "status": true,
      "count": 2,
      "data": [
        {
          "id": 10,
          "name": "Serum Institute of India",
          "country": "India"
        },
        {
          "id": 11,
          "name": "Bharat Biotech",
          "country": "India"
        }
      ]
    }
    ```

---

## 4. Test Data Request

Please seed or provide reference IDs in your environment for:
1. **Patient IDs** with completed vitals and Date of Birth (DOB) set.
2. **Standard Vaccine Master inventory records** so the chart page does not load empty.
3. **Registered Manufacturers** (like Serum Institute of India, Bharat Biotech, etc.).

Please let us know if any of these API routes or JSON payloads require revisions!
