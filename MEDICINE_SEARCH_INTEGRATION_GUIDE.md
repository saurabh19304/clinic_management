# Medicine Search & Postman Testing Integration Guide

---

## 1. Quick Summary: Why Only 3 Calpol Results Appeared

When you tested in the web app, searching **"Calpol"** only showed 3 variants:
1. `Calpol 500Mg Plus Tab`
2. `Calpol 500Mg Tab`
3. `Calpol Saline 15Ml Nasal Spray`

Even though the master database contains 17+ Calpol variants (such as *Calpol 650mg*, *Calpol 250mg Paediatric*, *Calpol Suspension 120mg/5ml*, *Calpol Drops*, etc.).

### Root Causes & Breakage Points Identified:

| # | Breakage Point | Root Cause & Impact | Fix Applied |
|---|---|---|---|
| **1** | **Authorization Header Prefix Bug in EMR Client** | The backend is a Django REST Framework API that requires `Authorization: JWT <token>`. In `src/App/components/EMR/shared/emrApiClient.ts`, it sent `Bearer <token>` instead of `JWT <token>`. Django rejected the intelligent search with `401 Unauthorized`. | Updated `emrApiClient.ts` to send `JWT <token>` (and detect existing prefix if present). |
| **2** | **Missing Token Lookup** | In `emrApiClient.ts`, it only looked for `localStorage.getItem('jwt_token')`. Welldone Health stores the session in `localStorage.getItem('authToken')`. Requests had no auth token attached. | Updated `emrApiClient.ts` to check `authToken`, `jwt_token`, `token`, and cookies. |
| **3** | **Branch Catalog vs Master Catalog Data** | The branch catalog table (`/apiV1/branch-medicine-catlog/`) in the database only had **3 Calpol items** mapped to that clinic branch. Because the intelligent search endpoint failed with 401, the frontend fell back to the branch catalog, returning only those 3 items. | Frontend now aggregates across intelligent search (`/apiV1/medicines/<doctorId>/search`), branch catalog (`/apiV1/branch-medicine-catlog/`), and global catalog (`/apiV1/medicine-catlog/`). |
| **4** | **Client-side Variant Collapsing in `rankSearchOptions`** | In `PrescriptionModel/index.js`, `rankSearchOptions` deduplicated items by string name (`key = opt.value`). If multiple variants shared the name or base title, all subsequent variants were dropped. | Updated `rankSearchOptions` to key uniquely by `id` or composite `${name}_${form}_${composition}`, preserving all variants. |
| **5** | **Trailing Slash Redirect in Django** | Django endpoints with `APPEND_SLASH = True` return a `301 Moved Permanently` if a trailing slash is omitted, which can drop request headers. | Added fallback with trailing slash (`/medicines/${cleanDocId}/search/`). |

---

## 2. Server URL & Environment Clarity

> [!IMPORTANT]
> **Understanding the Server URLs:**
> - **Web Application (Frontend):** `https://testing.d1vox2pf0boeym.amplifyapp.com/`
>   - This is the AWS Amplify React single-page app (SPA).
>   - If you send API requests to `https://testing.d1vox2pf0boeym.amplifyapp.com/apiV1/...`, Amplify will return **HTTP 200 with HTML (`<!DOCTYPE html>`)** because it serves the React frontend, NOT the API backend.
> - **Backend Server (Django REST API):** `https://staging-api.welldonehealth.in/` (or production `https://api.welldonehealth.in/`)
>   - All API endpoints live under `https://staging-api.welldonehealth.in/apiV1/`.
>   - In Postman, you must test against `https://staging-api.welldonehealth.in/apiV1/...` (or against your Amplify URL only if an Amplify API rewrite/proxy rule is explicitly configured in AWS).

---

## 3. Step-by-Step Postman Testing Guide

### Step 1: Obtain Your Doctor ID & JWT Auth Token

1. Open your browser and log into the web app: `https://testing.d1vox2pf0boeym.amplifyapp.com/`
2. Open Chrome/Edge DevTools (`F12` or right click -> **Inspect**).
3. Go to the **Console** tab and run:
   ```javascript
   console.log("Token:", localStorage.getItem('authToken') || localStorage.getItem('jwt_token'));
   console.log("Doctor ID:", localStorage.getItem('selectedDoctor'));
   ```
4. Copy:
   - **`authToken`**: e.g., `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`
   - **`selectedDoctor`**: e.g., `12` or `34`

---

### Step 2: Configure Postman Variables

Create an Environment in Postman (or use Collection Variables):

| Variable | Recommended Value | Note |
|---|---|---|
| `baseUrl` | `https://staging-api.welldonehealth.in` | Real Django REST API backend |
| `amplifyUrl` | `https://testing.d1vox2pf0boeym.amplifyapp.com` | Deployed Frontend URL (testing) |
| `jwt_token` | `eyJhbGciOi...` | Copied from browser DevTools |
| `doctorId` | `12` | Your active doctor ID |

---

### Step 3: Test the 3 Medicine Endpoints in Postman

#### Request A: Intelligent Medicine Search (Primary Search Endpoint)
This endpoint searches the ML-ranked database with clinical context.

- **Method**: `GET`
- **URL**: `{{baseUrl}}/apiV1/medicines/{{doctorId}}/search/`
- **Query Params**:
  | Key | Value | Description |
  |---|---|---|
  | `q` | `Calpol` | Primary search query |
  | `search` | `Calpol` | Fallback search param |
  | `limit` | `50` | Maximum results to fetch |
- **Headers**:
  | Key | Value |
  |---|---|
  | `Authorization` | `JWT {{jwt_token}}` |
  | `Content-Type` | `application/json` |

> [!NOTE]
> If `JWT {{jwt_token}}` gives 401 on your backend, test with `Bearer {{jwt_token}}`. Welldone Health Django backend typically uses `JWT`.

**cURL Command (Ready to copy into Postman -> Import):**
```bash
curl --location 'https://staging-api.welldonehealth.in/apiV1/medicines/12/search/?q=Calpol&search=Calpol&limit=50' \
--header 'Authorization: JWT YOUR_TOKEN_HERE' \
--header 'Content-Type: application/json'
```

---

#### Request B: Master Medicine Catalog Endpoint
This endpoint contains the full repository of all registered medicines in the system (all brands, formulations, and strengths).

- **Method**: `GET`
- **URL**: `{{baseUrl}}/apiV1/medicine-catlog/`
- **Query Params**:
  | Key | Value | Description |
  |---|---|---|
  | `search` | `Calpol` | Filter by medicine name |
  | `page_size` | `50` | Number of items per page |
  | `limit` | `50` | Limit |
- **Headers**:
  | Key | Value |
  |---|---|
  | `Authorization` | `JWT {{jwt_token}}` |
  | `Content-Type` | `application/json` |

**cURL Command:**
```bash
curl --location 'https://staging-api.welldonehealth.in/apiV1/medicine-catlog/?search=Calpol&page_size=50&limit=50' \
--header 'Authorization: JWT YOUR_TOKEN_HERE' \
--header 'Content-Type: application/json'
```

---

#### Request C: Branch Medicine Catalog (Clinic Inventory)
This is the catalog of medicines explicitly stocked or configured for the specific branch. **This is where only 3 items were previously found.**

- **Method**: `GET`
- **URL**: `{{baseUrl}}/apiV1/branch-medicine-catlog/`
- **Query Params**:
  | Key | Value | Description |
  |---|---|---|
  | `search` | `Calpol` | Filter by medicine name |
  | `page_size` | `50` | Number of items per page |
  | `limit` | `50` | Limit |
- **Headers**:
  | Key | Value |
  |---|---|
  | `Authorization` | `JWT {{jwt_token}}` |
  | `Content-Type` | `application/json` |

**cURL Command:**
```bash
curl --location 'https://staging-api.welldonehealth.in/apiV1/branch-medicine-catlog/?search=Calpol&page_size=50&limit=50' \
--header 'Authorization: JWT YOUR_TOKEN_HERE' \
--header 'Content-Type: application/json'
```

---

#### Request D: Testing via Amplify URL (If API Proxying is Configured)
If your AWS Amplify app has a rewrite rule proxying `/apiV1/*` to the backend:

- **Method**: `GET`
- **URL**: `https://testing.d1vox2pf0boeym.amplifyapp.com/apiV1/medicines/{{doctorId}}/search/?q=Calpol&limit=50`
- **Headers**:
  - `Authorization: JWT {{jwt_token}}`
- **Troubleshooting Note**: If this returns status `200` with HTML (`<!doctype html>`), it means AWS Amplify does NOT have a reverse proxy configured for `/apiV1/`, and you must use `https://staging-api.welldonehealth.in` directly.

---

## 4. Expected Response Format (For All Calpol Variants)

The backend should return a JSON array or object containing all Calpol variants:

```json
{
  "count": 17,
  "results": [
    {
      "id": 101,
      "product_name": "Calpol 500Mg Tab",
      "drug_name": "Calpol 500Mg Tab",
      "drug_form": "TAB",
      "composition_name": "Paracetamol (500mg)",
      "strength": "500mg",
      "confidence": 95
    },
    {
      "id": 102,
      "product_name": "Calpol 650Mg Tab",
      "drug_name": "Calpol 650Mg Tab",
      "drug_form": "TAB",
      "composition_name": "Paracetamol (650mg)",
      "strength": "650mg",
      "confidence": 92
    },
    {
      "id": 103,
      "product_name": "Calpol 250 Peadiatric Suspension",
      "drug_name": "Calpol 250 Peadiatric Suspension",
      "drug_form": "SUSPENSION",
      "composition_name": "Paracetamol (250mg/5ml)",
      "strength": "250mg",
      "confidence": 88
    },
    {
      "id": 104,
      "product_name": "Calpol 120Mg Suspension",
      "drug_name": "Calpol 120Mg Suspension",
      "drug_form": "SUSPENSION",
      "composition_name": "Paracetamol (120mg/5ml)",
      "strength": "120mg",
      "confidence": 85
    },
    {
      "id": 105,
      "product_name": "Calpol Peadiatric Drops",
      "drug_name": "Calpol Peadiatric Drops",
      "drug_form": "DROPS",
      "composition_name": "Paracetamol (100mg/ml)",
      "strength": "100mg",
      "confidence": 82
    },
    {
      "id": 106,
      "product_name": "Calpol Saline 15Ml Nasal Spray",
      "drug_name": "Calpol Saline 15Ml Nasal Spray",
      "drug_form": "SPRAY",
      "composition_name": "Sodium Chloride (0.74% w/v)",
      "strength": "15ml",
      "confidence": 75
    }
  ]
}
```

> **Supported Formats**: The frontend parser supports `{ results: [...] }`, `{ data: [...] }`, `{ group: [...] }`, `{ medicines: [...] }`, or plain arrays `[...]`.

---

## 5. Backend Requirements Checklist

To ensure all Calpol variants show up seamlessly:

### 1. Database Coverage
- [ ] Ensure the **Branch Medicine Catalog** (`branch_medicine_catalog` table) is either populated with all variants used by the clinic, OR
- [ ] Ensure the search endpoint searches the **Master Medicine Catalog** (`medicine_catalog` table) so that unstocked or global variants are discoverable.

### 2. Search Filter Query
- [ ] The SQL/ORM filter should use case-insensitive matching across multiple fields:
  ```python
  # Django ORM Example:
  queryset = MedicineCatalog.objects.filter(
      Q(product_name__icontains=query) |
      Q(drug_name__icontains=query) |
      Q(brand_name__icontains=query) |
      Q(composition_name__icontains=query)
  )
  ```

### 3. Pagination Limit
- [ ] Ensure `page_size` and `limit` query parameters are respected and not hard-capped to 3 or 10. Recommended: allow `limit=50`.

### 4. Authentication Prefix
- [ ] Ensure the backend accepts `Authorization: JWT <token>` (and optionally `Bearer <token>` for compatibility).

### 5. CORS Header
- [ ] If requests come from `https://testing.d1vox2pf0boeym.amplifyapp.com`, ensure `CORS_ALLOWED_ORIGINS` in Django settings includes:
  ```python
  CORS_ALLOWED_ORIGINS = [
      "https://testing.d1vox2pf0boeym.amplifyapp.com",
      "http://localhost:3000",
  ]
  ```

---

## 6. Frontend Fixes Applied in This Workspace

1. [emrApiClient.ts](file:///c:/Users/priyt/OneDrive/Desktop/Welldone%20health/src/App/components/EMR/shared/emrApiClient.ts):
   - Corrected authorization token prefix to `JWT <token>` matching Django REST framework.
   - Added automatic fallback to `localStorage.getItem('authToken')`, `jwt_token`, and cookies.
2. [api.ts](file:///c:/Users/priyt/OneDrive/Desktop/Welldone%20health/src/App/components/EMR/Medicines/api.ts):
   - Normalized `doctorId` to handle object/string/number formats cleanly.
   - Added query fallback for Django trailing slashes (`/search/`).
   - Simultaneously queries intelligent search, branch catalog, and master catalog with `q`, `search`, and `limit=50`.
   - Updated variant deduplication to use composite keys (`${name}_${form}_${composition}`) so distinct formulations/strengths are preserved.
3. [PrescriptionModel/index.js](file:///c:/Users/priyt/OneDrive/Desktop/Welldone%20health/src/App/page/PrescriptionModel/index.js):
   - In `rankSearchOptions`, updated deduplication from plain drug name to unique ID / variant composite key, preventing the UI from dropping valid variants.
