# Task 5 — Bi-Directional Vitals Sync

**Status:** ✅ Done
**Requirements:** §6 — Bi-Directional Vitals Synchronization

---

## Files modified
- `appointment_module/growth_chart_views.py` — added `_sync_patient_vitals()` helper, wired into `POST`, wrapped record creation + sync in `transaction.atomic()`
- `appointment_module/tests/test_growth_chart_unit_conversion.py` — `_fake_patient()` extended with vitals fields + mocked `.save()`; `_post()` now also mocks `transaction.atomic()`
- `appointment_module/tests/test_growth_chart_bmi.py` — same two fixture updates

## Files created
- `appointment_module/tests/test_growth_chart_vitals_sync.py` — 10 tests

## What changed

```python
def _sync_patient_vitals(patient, weight, height, bmi, head_circumference) -> None:
    changed_fields = []
    if weight is not None:
        patient.weight = str(weight); patient.weight_unit = 'kg'
        changed_fields += ['weight', 'weight_unit']
    if height is not None:
        patient.height = str(height); patient.height_unit = 'cm'
        changed_fields += ['height', 'height_unit']
    if bmi is not None:
        patient.bmi = float(bmi)
        changed_fields.append('bmi')
    if head_circumference is not None:
        patient.head_circumference = float(head_circumference); patient.head_circumference_unit = 'cm'
        changed_fields += ['head_circumference', 'head_circumference_unit']
    if not changed_fields:
        return
    patient.vital_updated_date = timezone.now().date()
    changed_fields.append('vital_updated_date')
    patient.save(update_fields=changed_fields)
```

Called right after `GrowthChartRecord.objects.create(...)`, both wrapped in `transaction.atomic()` so a failure syncing the patient can't leave an orphaned growth record (or vice versa).

### Design decisions
- **Only fields actually measured this visit are touched.** A weight-only visit updates `Patient.weight`/`weight_unit` and leaves `height`/`bmi`/`head_circumference` exactly as they were — it must never blank out data the patient already had on file from an earlier visit. This matches the real clinical need described in §6 ("Draft Prescription and Patient Profile screens immediately reflect the latest measurements... without requiring duplicate entry") without destroying older data the doctor didn't re-enter today.
- **Uses the converted, storage-native values** (kg/cm) — the same values just saved to `GrowthChartRecord` — never the raw imperial input, so `Patient` and `GrowthChartRecord` never disagree on units.
- **`Patient.weight`/`height` are `CharField`s** (paired with a `*_unit` column) on the existing model — matched exactly, not changed. `bmi`/`head_circumference` are `FloatField`s.
- **Same pattern as existing code**: `changed_fields` list + `patient.save(update_fields=changed_fields)` mirrors `PatientVitalsUpdateView` in `views.py` exactly (same `vital_updated_date = timezone.now().date()` convention, found via grep before writing this).
- **`transaction.atomic()`** added around record-creation + sync — the one addition to the POST view's control flow beyond the sync call itself.

## Verification performed

### Automated tests (55 total across all growth-chart test files, all passing)
- `_sync_patient_vitals()` pure function: both fields update all matching columns; weight-only leaves height untouched (and vice versa); `head_circumference` updates its own pair; nothing measured → `save()` never called; `bmi` not recomputed this visit → previous `bmi` value survives.
- `POST` integration: patient synced after record creation; sync uses **converted** metric values (not raw imperial input); a `400` validation error never touches the patient at all; weight-only POST doesn't blank an existing height.
- `manage.py check` / `makemigrations --check --dry-run` clean — no schema change, this task only writes to existing `Patient` columns.

### Real live server test (local `runserver`, restarted; DB row inspected directly via `manage.py shell`, not just the API response)
1. `POST {weight: 9.8, height: 76.5, head_circumference: 45.5}` → `Patient` row confirmed updated: `weight="9.80"/kg`, `height="76.5"/cm`, `bmi=16.7`, `head_circumference=45.5/cm`, `vital_updated_date=<today>`.
2. `POST {weight: 10.5}` (weight-only, next visit) → `Patient.weight` updated to `"10.50"`, while `height` and `bmi` **stayed exactly as before** (`76.5` / `16.7`) — proving the "don't blank unmeasured fields" behavior holds against a real database, not just mocks.

## Notes / assumptions
- `vital_updated_date` is set to *today's* date (`timezone.now().date()`), not the growth record's (possibly backdated) `visit_date` — matches the existing convention used everywhere else `vital_updated_date` is set in this codebase (`PatientVitalsUpdateView`, `emr_api_views.py`), confirmed via grep before implementing.
- No migration needed — every field touched already existed on `Patient`.
