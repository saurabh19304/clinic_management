# Prescription Draft & Language Translation Integration

## Summary of Completed Frontend Alignments

### 1. Prescription Draft Persistence & Hydration

All changes ensure that **every modification to any tab is saved and restored correctly**.

- **DRF Pagination Handling (`prescriptionDraft.js`)**: Updated `getPrescriptionDraft` to unpack all DRF response envelopes (`{ count, results: [...] }`, `{ data: [...] }`, etc.) so the existing remote draft is always detected and loaded.
- **Auto-fallback POST → PUT**: Handled HTTP 400/409 duplicate draft errors automatically by falling back to PUT, and handled HTTP 404 on PUT by falling back to POST.
- **Draft Load Order Fixed (`index.js`)**: Changed load sequence to: (1) Read localStorage first (fastest, most recent user edits), then (2) load backend remote draft (authoritative, cross-device). Remote draft **always overwrites** localStorage if found, to prevent stale data.
- **Empty Array Hydration Fix (`hydrateFromDraft`)**: When medicine rows, symptoms, diagnosis, findings, or medical history are deleted (resulting in empty `[]`), `hydrateFromDraft` now explicitly resets state to `[]` instead of skipping and leaving old data.
- **Deletion Persistence (`handleRemovePrescrip`)**: Updated localStorage synchronization on medicine row deletion to update all keys (`prescription`, `medicines`, `medicine`, `medicine_details`, `medicine_data`, `medicine_json`) and auto-save the draft.
- **Auto-save Now Saves Empty States**: Removed the `hasData` guard that blocked auto-save when everything was deleted. Empty state is now auto-saved so deletions persist on return.
- **Template Re-application Guard**: Prevented `handleSelectTemplate` on mount from re-applying default template medicines over existing drafts.
- **Medical History Overwrite Guard (`draftLoadedRef`)**: Added `draftLoadedRef = useRef(false)`. When `hydrateFromDraft` runs, it sets `draftLoadedRef.current = true`. The `storedPatient.medical_history` and `GET /apiV1/patient/<id>/` responses no longer overwrite the restored draft medical history once a draft is loaded.
- **Medicine ID Regex Fix**: Fixed broken regex `/^\\\\d+$/` → `/^\\d+$/` in `buildDraftPayload` which was preventing medicine IDs from being included in the draft payload.

---

### 2. Language Translation (Aligned with `PRESCRIPTION_LANGUAGE_API_INTEGRATION (2).md`)

- **Dynamic Supported Languages**: Fetched dynamically via `GET /apiV1/prescription/supported-languages/`, using backend-provided `native_name` and script.
- **In-Memory Full Rx Translation**: Wired to `POST /apiV1/prescription/rx-preview-translate/` without database writes.
- **Inspect Mode vs Normal Mode Fix**: All layout formats (`classic`, `clinical`, `premium`, `modern`, `minimal`) now use `getRxHeader(key, defaultText, language)` for translated section headers. Medicine row instructions/timing/intake prioritize translated strings.
- **Print Window Translation**: `printPrescription.js` now accepts `language` and passes it to `PrescriptionPreview` so printed prescriptions reflect the selected language.
- **Removed Deprecated Calls**: Removed deprecated `POST /apiV1/prescription/<id>/translate-for-print/` endpoint calls.
- **Scoped Translation**: Added `scopedTranslate` helper for `POST /apiV1/prescription/scoped-translate/`.

---

## Backend Requirements from Frontend Dev

### 1. Draft API — Critical
The frontend saves drafts via `POST /apiV1/prescription-draft/` and updates via `PUT /apiV1/prescription-draft/?doctor=X&patient=Y`.

**Please confirm**:
- Does `GET /apiV1/prescription-draft/?doctor=X&patient=Y` return the draft with all the fields sent in `PUT`? Specifically, does it return `medicine_details` (array of full medicine objects), `symptoms_data`, `diagnosis_data`, `findings`, `medical_history`, `advice_list`, `instruction_list`, `vital_sign`, `follow_up_selection`, `followup_note`?
- If the draft was created for a specific `appointment`, does `GET /apiV1/prescription-draft/?doctor=X&patient=Y` (without appointment filter) still return it?

### 2. Translation — Important
- Does `POST /apiV1/prescription/rx-preview-translate/` return `symptoms`, `diagnosis`, `findings`, `medical_history` fields in `translated_data`? If yes, please share exact response key names.
- When HTTP 429 (rate limit) occurs, please include `Retry-After: <seconds>` header.

### 3. CORS
- Ensure all translation endpoints allow the clinic's frontend origin with standard CORS headers.
