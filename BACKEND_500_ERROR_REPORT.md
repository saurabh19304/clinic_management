# Backend Bug Report: 500 Internal Server Errors on Staging Environment

**Date:** 17 September 2026  
**Environment:** `https://staging-api.welldonehealth.in`  
**Affects:** Prescription / EMR Module, Patient Details, Doctor Services  
**Severity:** Critical (Blocks prescription generation, vitals loading, EHR history, and recommendations)

---

## 1. Executive Summary

When accessing the Prescription / Consultation page on the frontend for **Doctor ID: `195`** and **Patient ID: `27761`**, all core backend endpoints fail simultaneously with **`HTTP 500 Internal Server Error`**.

Because the endpoints crash with 500 rather than returning standard responses or clean error objects, the frontend cannot load patient data, past vitals, appointments, clinical notes, or cross-recommendations.

---

## 2. Complete List of Failing Endpoints

### A. Patient Endpoints (Failing with HTTP 500 for `patient=27761`):
| # | Method | Endpoint | Query / Path Params | Frontend Service / Impact |
|---|--------|----------|---------------------|---------------------------|
| 1 | `GET` | `/apiV1/patient/27761/` | Path: `id=27761` | Patient basic profile cannot load |
| 2 | `GET` | `/apiV1/patient/27761/vitals/` | Path: `id=27761` | `patientVitalsService.js` (Vitals summary fails) |
| 3 | `GET` | `/apiV1/patient/27761/care-context/` | Path: `id=27761` | `ConsentRequestPanel.jsx` (ABDM care contexts fail) |
| 4 | `GET` | `/apiV1/patient-trends/` | `?patient_id=27761` | Patient vitals trends chart fails |
| 5 | `GET` | `/apiV1/prescription/` | `?ordering=-created_at&limit=100&patient=27761` | Previous prescription history fails |
| 6 | `GET` | `/apiV1/electronics-health-record/` | `?patient=27761` | EHR timeline records fail |
| 7 | `GET` | `/apiV1/abdm/panel/27761/request-records/status/` | Path: `id=27761` | ABDM health records sync fails |

---

### B. Doctor / Consultation Endpoints (Failing with HTTP 500 for `doctor=195`):
| # | Method | Endpoint | Payload / Query | Frontend Service / Impact |
|---|--------|----------|-----------------|---------------------------|
| 8 | `GET` | `/apiV1/appointment-received/` | `?date_gte=2026-09-17&date_lte=2026-09-17&doctor=195` | Today's appointment context fails |
| 9 | `POST` | `/apiV1/cross-recommend/195/` | `{"selected": {}, "limit": 10}` | `crossRecommendService.js` (AI/Contextual chips fail) |
| 10 | `POST` | `/apiV1/medical-history-catalog/195/` | `{"selected": {}}` | `crossRecommendService.js` (Medical history catalog fails) |

---

## 3. Frontend Error Logs Captured

```text
GET https://staging-api.welldonehealth.in/apiV1/patient/27761/care-context/ 500 (Internal Server Error)
GET https://staging-api.welldonehealth.in/apiV1/prescription/?ordering=-created_at&limit=100&patient=27761 500 (Internal Server Error)
GET https://staging-api.welldonehealth.in/apiV1/patient-trends/?patient_id=27761 500 (Internal Server Error)
GET https://staging-api.welldonehealth.in/apiV1/patient/27761/ 500 (Internal Server Error)
GET https://staging-api.welldonehealth.in/apiV1/abdm/panel/27761/request-records/status/ 500 (Internal Server Error)
GET https://staging-api.welldonehealth.in/apiV1/appointment-received/?date_gte=2026-09-17&date_lte=2026-09-17&doctor=195 500 (Internal Server Error)
GET https://staging-api.welldonehealth.in/apiV1/electronics-health-record/?patient=27761 500 (Internal Server Error)
GET https://staging-api.welldonehealth.in/apiV1/patient/27761/vitals/ 500 (Internal Server Error)
POST https://staging-api.welldonehealth.in/apiV1/cross-recommend/195/ 500 (Internal Server Error)
POST https://staging-api.welldonehealth.in/apiV1/medical-history-catalog/195/ 500 (Internal Server Error)
```

---

## 4. Probable Root Causes on Backend

1. **Missing or Corrupted Record in Staging Database:**
   - Patient record `27761` or Doctor record `195` may be missing related foreign keys (e.g. `user`, `branch`, `clinic`, or `tenant`) in the staging database.
   - Serializers attempting to traverse null foreign keys (e.g., `patient.user.phone` or `doctor.specialization.name`) without null checks will raise `AttributeError` / `DoesNotExist` in Django and return a 500 error.

2. **Pending Migrations or Table Schema Mismatch:**
   - Recent migrations for `cross-recommend`, `medical-history-catalog`, or `vitals` may not have been applied on the staging PostgreSQL database (`python manage.py migrate`).

3. **Database Connection Pool / Deadlock on Staging:**
   - If public unauthenticated endpoints (like `check-user-by-contact`) return 200, but all authenticated queries across models crash, check if the database connection pool or transactional middleware is failing for authenticated sessions.

4. **Environment / Data Partitioning:**
   - Verify whether Patient `27761` and Doctor `195` exist on `staging-api.welldonehealth.in` or if they were created on `apidemo.welldonehealth.in`.

---

## 5. Steps to Reproduce (cURL commands)

Replace `<YOUR_AUTH_TOKEN>` with a valid staging JWT token:

### 1. Test Patient Profile & Vitals:
```bash
curl -X GET "https://staging-api.welldonehealth.in/apiV1/patient/27761/" \
  -H "Authorization: JWT <YOUR_AUTH_TOKEN>" \
  -H "Accept: application/json"

curl -X GET "https://staging-api.welldonehealth.in/apiV1/patient/27761/vitals/" \
  -H "Authorization: JWT <YOUR_AUTH_TOKEN>" \
  -H "Accept: application/json"
```

### 2. Test Doctor Cross Recommendations:
```bash
curl -X POST "https://staging-api.welldonehealth.in/apiV1/cross-recommend/195/" \
  -H "Authorization: JWT <YOUR_AUTH_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"selected": {}, "limit": 10}'
```

---

## 6. Action Items for Backend Team

1. **Check Django / Gunicorn Logs:**
   - Inspect the server traceback for any of the URLs above (filter logs by `patient/27761` or `doctor=195` or `x-request-id`).
2. **Verify Database Records:**
   - Run in Django shell:
     ```python
     from patient.models import Patient
     from team.models import Doctor

     p = Patient.objects.filter(id=27761).first()
     print("Patient:", p)
     d = Doctor.objects.filter(id=195).first()
     print("Doctor:", d)
     ```
   - Ensure `p` and `d` exist and their related objects (`user`, `branch`, `clinic`) are valid.
3. **Graceful Handling of Empty / Missing Records:**
   - If no records are found or records are empty, return `404 Not Found` or empty results (`[]` or `{}`), rather than raising unhandled 500 exceptions.
4. **Notify Frontend Team:**
   - Once resolved or if database reset/seed data is required, inform the frontend team so we can test end-to-end flow.
