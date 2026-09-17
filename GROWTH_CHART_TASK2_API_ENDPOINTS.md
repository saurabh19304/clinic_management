# Task 2 — API Endpoints

**Status:** ✅ Done (re-verified for bugs — none found)
**Requirements:** §3, §4.1, §4.2, §4.3

---

## Files changed
- `appointment_module/growth_chart_views.py` — new file (serializer + 2 views)
- `appointment_module/urls.py` — 2 new routes + import wired in

## Endpoints
```
GET    /apiV1/growth-chart/patient/<patient_id>/records/
POST   /apiV1/growth-chart/patient/<patient_id>/records/
DELETE /apiV1/growth-chart/patient/<patient_id>/records/<record_id>/
```
- `JWTAuthentication` + `IsAuthenticated`, same as every other patient-scoped view in this app.
- Same 404/403 pattern as `PatientVitalsCompleteHistoryView` / `PatientInvestigationResultListView`: patient lookup (`is_deleted=False`) → 404, then branch isolation via `get_allowed_branch_ids(user)` → 403.
- Response envelope follows the requirements doc exactly: `{"status": "success"/"error", ...}`.

## Important scope note — why `age_months` is done, not deferred
`GrowthChartRecord.age_months` is a **required** (`NOT NULL`) model field, and the spec's POST payload never includes it — it's always meant to be server-computed from `patient.dob` and `visit_date` (§5.2: `round(days / 30.4375, 1)`). Since POST cannot create a row without it, this one calculation had to be implemented now rather than deferred — it isn't optional business logic like BMI or WHO percentiles, it's structurally required for the endpoint to work at all. Everything else stays deferred exactly as planned:
- **Unit conversion (Task 3):** not implemented. `weight_unit` must be `'kg'` and `height_unit`/`head_circumference_unit` must be `'cm'` — anything else (e.g. `'lbs'`, `'ft'`, `'in'`) returns `400` with a clear "not supported yet" message, instead of silently mis-storing the value.
- **BMI (Task 5):** not computed. Always `null` in responses.
- **Percentile / Z-score (Task 6):** not computed. Always `null` (matches spec's documented frontend-fallback behaviour).
- **Vitals sync (Task 7):** not implemented. `Patient.weight/height/bmi/head_circumference` are untouched by this endpoint.

## Verification performed

### Round 1 — core contract
Real end-to-end test via DRF `APIClient` (`force_authenticate`, no mocking):
- `GET` on a patient with no records → `200`, empty `records: []`, correct `dob`/`gender`/`age`.
- `POST` with neither weight nor height → `400`, exact message from spec §4.2.
- `POST` with `weight_unit: "lbs"` → `400`, "not supported yet" message.
- `POST` with a valid payload (dob `2025-05-01`, visit_date `2026-09-01`, 488 days apart) → `201`; `age_months` came back `16.0`, matching the hand-computed expected value (`488 / 30.4375 = 16.03... → round(1) = 16.0`) exactly; `age_label: "16 Mos"`; `bmi`/`percentile`/`z_score` all `null` as intended.
- `GET` again → the new record appears correctly.
- `DELETE` → `200` success.
- `GET` again → back to empty.
- `DELETE` the same (now-gone) record again → `404`.

### Round 2 — bug hunt on untested edge cases (run after an explicit "check for bugs" request)
- `patient_name` with only `first_name` set (no `last_name`) → `"Riya"`, no stray whitespace. ✓
- `POST` with `weight` given but the `weight_unit` key **omitted entirely** → defaults to `kg` correctly, `201`. ✓ (confirms DRF's field-default path also runs the custom `validate_weight_unit` hook, not just when the key is present)
- `POST` with `height` only (no `weight`) → `201`, accepted. ✓
- `POST` with unsupported `height_unit: "ft"` → `400`, correct message. ✓
- `POST` with unsupported `head_circumference_unit: "in"` → `400`, correct message. ✓
- Four records created **out of chronological order** (2024-06, 2024-09, 2024-03, 2024-12) → `GET` returns them sorted ascending by `visit_date` regardless of insertion order (`['2024-03-10', '2024-06-10', '2024-09-10', '2024-12-10']`). ✓
- `POST` with `notes` key omitted → defaults to `''`. ✓

**Result: no bugs found.** All 15 assertions across both rounds passed without needing any code changes.

## Notes / assumptions
- The local SQLite snapshot used for testing was missing its `patient` table (same pre-existing data-hygiene issue flagged in Task 1 — unrelated to this feature). To run genuine end-to-end tests, the table was materialized directly from the current `Patient` model (`schema_editor.create_model`) in a disposable copy of the DB, throwaway patient + user rows were created, the full request/response cycle was exercised, and the copy was deleted afterward each time. Nothing here touched the real dev database.
- `id` in responses is a plain integer (Django `BigAutoField`), not the illustrative `"gc_001"`-style string shown in the spec — matches how every other model in this codebase exposes its primary key.
- Patient's top-level `age` field in the `GET` response is read directly from the existing `Patient.age` column (already maintained elsewhere in the system) — no new age-formatting logic was added for it.
