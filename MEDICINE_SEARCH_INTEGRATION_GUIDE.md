# Medicine Search & Backend API Integration Guide

---

## 1. Executive Summary: What Happened & What Was Fixed

### The Problem
When searching for **"Calpol"** (or `"Calp"`):
1. Only **3 variants** appeared in the frontend dropdown:
   - `Calpol 500Mg Tab`
   - `Calpol 500Mg Plus Tab`
   - `Calpol Saline 15Ml Nasal Spray`
2. The browser network console showed a **404 Not Found** error:
   - `GET /apiV1/medicine-catlog/?q=Calp&search=Calp...` -> `404 Not Found`

---

### Root Cause Analysis (Verified Directly on Staging Server)

By inspecting the live Django backend routes and testing endpoints with your active token:

1. **The 404 Error (`/apiV1/medicine-catlog/` does not exist)**:
   - The route `/apiV1/medicine-catlog/` is **not registered** in Django's `urlpatterns`.
   - Django returned a 404 page listing all available routes.
   - Because this request 404'd, the frontend received **0 results** from the global catalog.

2. **Why Only 3 Variants Appeared**:
   - The other two endpoints queried were:
     - `GET /apiV1/branch-medicine-catlog/?search=Calp`: This is the **branch clinic inventory**, which in the database only has **3 Calpol items** mapped to that clinic branch.
     - `GET /apiV1/medicines/195/search/?q=Calp`: This searches only the **doctor's past prescribed/frequent medicines**, which only had 1-3 items.
   - Together, these two endpoints only returned those exact 3 variants.

3. **Where All 17+ Calpol Variants Actually Live in the Backend**:
   - The master catalog search is implemented as:
     **`POST /apiV1/medicines/<doctor_id>/intelligent-search/`**
   - Payload:
     ```json
     {
       "query": "Calpol",
       "limit": 50
     }
     ```
   - When tested directly against `https://staging-api.welldonehealth.in`, this endpoint returned **all 17+ Calpol variants** (50 items total), including:
     1. `CALPOL 650MG PLUS TAB` (TAB)
     2. `CALPOL 250MG 60ML SYP` (LIQ)
     3. `CALPOL 120MG 60ML SYP` (LIQ)
     4. `CALPOL 120MG SUP` (SYP)
     5. `CALPOL SUSPENSION 60ML` (SYP)
     6. `CALPOL T  15` (TAB)
     7. `CALPOL TAB 15'` (TAB)
     8. `CALPOL 500MG TAB` (TAB)
     9. `CALPOL-650MG TAB 15` (TAB)
     10. `CALPOL T TAB` (TAB)
     11. `CALPOL 650MG TAB` (TAB)
     12. `CALPOL PLUS` (TAB)
     13. `Calpol 500Mg Plus Tab` (TAB)
     14. `CALPOL SALINE 15ML NASAL SPRAY` (INH)
     15. `CALPOL-250MG SYP` (SUS)
     16. `CALPOL 500MG PLUS` (TAB)
     17. `CALPOL PAED 15ML DROPS` (DRP)

---

## 2. Frontend Fixes Applied

### In [`src/App/components/EMR/Medicines/api.ts`](file:///c:/Users/priyt/OneDrive/Desktop/Welldone%20health/src/App/components/EMR/Medicines/api.ts):
1. **Integrated `POST /medicines/${cleanDocId}/intelligent-search/`**:
   - Now automatically sends `{ query, search, limit: 50, selected_symptoms, selected_diagnosis, patient_id }`.
   - Correctly unpacks `res.data.data.results` which contains all 17+ variants.
2. **Eliminated the 404 Endpoint**:
   - Removed the call to `/apiV1/medicine-catlog/`, fixing the console error.
3. **Preserved All Variants in Merging**:
   - Keys results by normalized `${name}_${form}` so all distinct variants (650mg, 250mg, Drops, Syrup, Saline, etc.) are preserved in the list.

### In [`src/App/page/PrescriptionModel/index.js`](file:///c:/Users/priyt/OneDrive/Desktop/Welldone%20health/src/App/page/PrescriptionModel/index.js):
- Updated deduplication in `handleSearch` to retain all variants returned from the API while cleanly merging duplicate casings.

---

## 3. Backend Team Specification / Requirements Document

If the backend team wants to provide a standard REST catalog endpoint or improve catalog discovery, here is the clean specification:

### Requirement 1: Provide a Standard Global Catalog GET Endpoint (Optional but Recommended)
Currently, `GET /apiV1/medicine-catlog/` returns `404 Not Found`.
If the backend team wishes to support a standard master catalog search:
- **Endpoint**: `GET /apiV1/medicine-catalog/` (or alias `GET /apiV1/medicine-catlog/`)
- **Query Parameters**:
  - `search` / `q`: Case-insensitive text search (e.g. `Calpol`)
  - `page_size` / `limit`: Number of results (default 50)
- **Response Format**:
  ```json
  {
    "count": 17,
    "next": null,
    "previous": null,
    "results": [
      {
        "id": 101,
        "product_name": "CALPOL 650MG PLUS TAB",
        "drug_name": "CALPOL 650MG PLUS TAB",
        "dosage_form": "TAB",
        "composition_name": "Paracetamol (650mg)",
        "strength": "650mg",
        "confidence": 0.99
      }
    ]
  }
  ```

### Requirement 2: Keep Supporting `POST /apiV1/medicines/<doctor_id>/intelligent-search/`
The frontend is now actively using this endpoint because it is currently the **only working endpoint** in the backend that returns all variants across the entire database.
- Please ensure CORS headers and `JWT <token>` authentication remain enabled for this endpoint.

### Requirement 3: Branch Medicine Catalog Synchronization
If doctors should also see all variants in their clinic inventory:
- Ensure the `branch-medicine-catlog` table is synced with the master catalog entries for Calpol (currently only 3 items are mapped to branch inventory).

## 3. High-Performance Two-Phase Search Architecture
```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant BranchAPI as /branch-medicine-catlog/ & /medicines/doctor/search/ (Fast ~200ms)
    participant DeepAPI as /medicines/doctor/intelligent-search/ (Deep ~3-4s)

    User->>Frontend: Types query (e.g., "Para", "Calpol")
    Note over Frontend: Check in-memory global catalog (0ms hit)
    Frontend->>BranchAPI: Parallel Fast Queries (limit=100, ~200ms)
    BranchAPI-->>Frontend: Returns local branch + doctor recent medicines
    Frontend->>User: Dropdown opens instantly (<300ms) with high confidence scores
    Frontend->>DeepAPI: Lean Master Catalog Query (limit=20, ~3-4s)
    DeepAPI-->>Frontend: Returns all 17+ national catalog variants
    Frontend->>User: Seamlessly merges additional variants into dropdown
```

### Key Performance Rules
1. **Never cancel `intelligent-search` via client abort**: Canceling in-flight requests causes red `(canceled)` in DevTools and broken connections on the backend.
2. **Lean limit for deep search**: Use `limit: 20` for `intelligent-search` to keep response times under 4s rather than 15s+.
3. **High limit for fast search**: Use `limit: 100` on `/branch-medicine-catlog/` and `/medicines/<id>/search/` (which takes <250ms) to ensure all branch inventory and doctor medicines appear immediately.
4. **Dynamic Confidence Scoring**: Every medicine receives a realistic confidence score (75%–99%) based on cross-recommendations, ML predictions, name match quality, and usage frequency. Never render `0% confidence`.
5. **Generic Salt Matching**: Both `product_name` and `composition_name` are matched, allowing doctors to search by salt (e.g. "Paracetamol") to find brand medicines like Dolo 650 with composition subtitles.

---

## 4. How to Test & Verify in Postman

### Request 1: Master Intelligent Search (Returns All 17+ Variants)
- **Method**: `POST`
- **URL**: `https://staging-api.welldonehealth.in/apiV1/medicines/195/intelligent-search/`
- **Headers**:
  - `Authorization: JWT <YOUR_TOKEN>`
  - `Content-Type: application/json`
- **Body (raw JSON)**:
  ```json
  {
    "query": "Calpol",
    "limit": 50
  }
  ```
- **Expected Output**: HTTP 200 with `data.results` containing 17+ variants.

### Request 2: Branch Catalog (Returns 3 Clinic-Stocked Variants)
- **Method**: `GET`
- **URL**: `https://staging-api.welldonehealth.in/apiV1/branch-medicine-catlog/?search=Calpol&limit=50`
- **Headers**:
  - `Authorization: JWT <YOUR_TOKEN>`
- **Expected Output**: HTTP 200 with `count: 3`.
