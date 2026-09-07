# Medicine Search & Catalog Integration Guide

## 1. Issue Analysis: Why Only 3 Calpol Variants Were Displayed
When you tested with Postman, your backend returned ~17 Calpol variants with `limit=50`. However, in the frontend UI, only 3 variants (`Calpol 500Mg Plus Tab`, `Calpol 500Mg Tab`, and `Calpol Saline 15Ml Nasal Spray`) were showing.

### Root Cause:
1. **Fallback Architecture**:
   Previously, the frontend called `GET /apiV1/branch-medicine-catlog/`. That branch catalog table in your database only had 3 Calpol items. Because it responded with HTTP `200 OK`, the code never triggered the `catch` block to query your intelligent medicine search endpoint (`GET /apiV1/medicines/<doctorId>/search`).
2. **In-Memory Caching**:
   `api.ts` was caching search queries in memory (`medicineSearchCache`) for 5 minutes. If a search ran before the backend was updated or when only 3 items were returned, the frontend served the cached 3 items.
3. **Popup Width Restriction**:
   `styles={{ popup: { root: { maxWidth: 90 } } }}` on the input dropdowns truncated labels like "Empty Stomach" to "Empty St...".

---

## 2. Frontend Fixes Applied:
1. **Parallel Aggregation across All Endpoints**:
   `src/App/components/EMR/Medicines/api.ts` now simultaneously queries:
   - `GET /apiV1/medicines/<doctorId>/search?q=<query>&search=<query>&limit=50` (intelligent search endpoint)
   - `GET /apiV1/branch-medicine-catlog/?search=<query>&page_size=50&limit=50` (branch catalog)
   - `GET /apiV1/medicine-catlog/?search=<query>&page_size=50&limit=50` (global catalog)
2. **Preserved Distinct Product Variants**:
   Previously, deduplication in `api.ts` and `PrescriptionModel/index.js` keyed only on `drug_name.toLowerCase()`. Since multiple variants (e.g. 500mg, 650mg, Suspension, Drops) often share the base drug name "Calpol", only one was kept. Now, deduplication prioritizes `product_name` and keys by unique `id` or composite `${product_name}_${drug_form}_${composition}`, preserving all 10+ variants.
3. **Bypassed Stale Search Caching**:
   Removed the 5-minute memory cache in `api.ts` during search so fresh backend results are always fetched and displayed immediately.
4. **Preserved All Results in Ranking**:
   In `PrescriptionModel/index.js`, `rankSearchOptions` now includes all API search results with fallback rank (`_matchRank: 6`), preventing client-side heuristics from discarding valid variants.
5. **Auto-Fill Once Only**:
   The highest confidence score is auto-filled strictly **once** when the medicine is initially selected (storing `_autoFilled: true` directly on the prescription medicine state). When a doctor clicks the clear (`x`) button, `_userCleared[property] = true` is set, and the input remains cleared and never auto-fills again.
6. **Confidence Score Alignment & Hover Three-Dots**:
   Moved the confidence score tag all the way to the right side (`marginLeft: 'auto'`) with a dedicated 16px reserved space on the far right for the three dots (`⋮`) to appear on hover.
7. **Clear Button Replaces Dropdown Icon on Hover**:
   In all dropdowns (dosage, instruction, duration, durationType, type, quantity, route, notes), the clear cross button replaces the dropdown caret icon on hover, and clicking it cleanly clears the field value.

---

## 3. Backend Verification Checklist (for Postman)

If you wish to test your backend endpoints directly in Postman, ensure they accept and return the following:

### A. Intelligent Medicine Search Endpoint
- **Method**: `GET`
- **URL**: `/apiV1/medicines/{{doctorId}}/search`
- **Query Parameters**:
  - `q`: `Calpol` (or `search`: `Calpol`)
  - `limit`: `50`
- **Headers**:
  - `Authorization`: `Bearer <jwt_token>`
  - `Content-Type`: `application/json`
- **Expected Response**:
  ```json
  {
    "results": [
      {
        "id": 101,
        "product_name": "Calpol 500Mg Tab",
        "drug_name": "Calpol 500Mg Tab",
        "composition_name": "Paracetamol 500mg",
        "drug_form": "TAB",
        "confidence": 92
      },
      ...
    ]
  }
  ```
  *(Note: Response can also return a plain array `[...]` or `{ "group": [...] }` or `{ "data": [...] }` — the frontend handles all of these structures).*

### B. Branch Medicine Catalog Endpoint
- **Method**: `GET`
- **URL**: `/apiV1/branch-medicine-catlog/`
- **Query Parameters**:
  - `search`: `Calpol`
  - `page_size`: `50`
  - `limit`: `50`
- **Headers**:
  - `Authorization`: `Bearer <jwt_token>`
