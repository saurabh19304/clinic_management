# Pediatric Growth Chart — Backend Implementation Progress

**Repo:** `WelldoneHealth/backend-side-2.1`
**Base branch:** `testing` (commit `a7bce55d`)
**Work branch:** `claude/growth-chart-model-1217d2`
**Requirements source:** `BACKEND_GROWTH_CHART_REQUIREMENTS.md`
**Last updated:** 2026-09-10

---

## Status Overview

| # | Task | Status |
|---|---|---|
| 1 | Database layer — `GrowthChartRecord` model + migration | ✅ **Done** |
| 2 | API endpoints (`GET`/`POST`/`DELETE` `/apiV1/growth-chart/patient/{id}/records/`) | ⬜ Pending |
| 3 | Unit conversion (lbs→kg, ft/in→cm) | ⬜ Pending |
| 4 | `age_months` + `age_label` calculation | ⬜ Pending |
| 5 | BMI auto-calculation (persisted per visit) | ⬜ Pending |
| 6 | WHO 2006 LMS percentile / Z-score calculation | ⬜ Pending (optional per spec — frontend has its own fallback) |
| 7 | Bi-directional vitals sync (`Patient.weight/height/bmi/head_circumference`) | ⬜ Pending |

---

## Task 1 — Database Layer (Completed)

### Files changed
- `appointment_module/models.py` — added `GrowthChartRecord` model (end of file)
- `appointment_module/migrations/0236_growthchartrecord_and_more.py` — new migration

### Model
```python
class GrowthChartRecord(models.Model):
    patient = models.ForeignKey(
        Patient,
        on_delete=models.CASCADE,
        related_name='growth_records',
    )

    visit_date = models.DateField()
    age_months = models.DecimalField(max_digits=5, decimal_places=2)

    weight = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)
    height = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)
    head_circumference = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)
    bmi = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)

    percentile = models.IntegerField(null=True, blank=True)
    z_score = models.DecimalField(max_digits=4, decimal_places=2, null=True, blank=True)
    growth_status = models.CharField(max_length=32, default='Normal')

    notes = models.TextField(blank=True, default='')

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'growth_chart_records'
        ordering = ['visit_date']
        indexes = [
            models.Index(fields=['patient', 'visit_date'], name='growth_chart_pat_visit_idx'),
        ]
```

- App: `appointment_module` (same app as `Patient`, `PatientInvestigationResult`, and the rest of the vitals subsystem — no new Django app created).
- Values are stored **already normalized**: `weight` in kg, `height`/`head_circumference` in cm. Unit conversion happens at the API layer (Task 3), not here.
- `percentile` / `z_score` are nullable by design — backend calculation is optional per the spec; the frontend has its own WHO 2006 fallback tables.

### Migration
- `appointment_module/migrations/0236_growthchartrecord_and_more.py`
- Depends on `0235_followupnote_and_more` (the single existing leaf — no branch/merge conflict).
- Creates the table + the composite index `growth_chart_pat_visit_idx` on `(patient_id, visit_date)`.

### Generated SQL (verified against a real, populated dev DB copy)
```sql
CREATE TABLE "growth_chart_records" (
    "id" integer NOT NULL PRIMARY KEY AUTOINCREMENT,
    "visit_date" date NOT NULL,
    "age_months" decimal NOT NULL,
    "weight" decimal NULL,
    "height" decimal NULL,
    "head_circumference" decimal NULL,
    "bmi" decimal NULL,
    "percentile" integer NULL,
    "z_score" decimal NULL,
    "growth_status" varchar(32) NOT NULL,
    "notes" text NOT NULL,
    "created_at" datetime NOT NULL,
    "updated_at" datetime NOT NULL,
    "patient_id" bigint NOT NULL REFERENCES "patient" ("id") DEFERRABLE INITIALLY DEFERRED
);
CREATE INDEX "growth_chart_pat_visit_idx" ON "growth_chart_records" ("patient_id", "visit_date");
```

### Verification performed
1. `manage.py check appointment_module` → 0 issues
2. `manage.py makemigrations --check --dry-run appointment_module` → "No changes detected" (model and migration are in sync)
3. `manage.py migrate appointment_module` applied cleanly against a copy of the real dev database → `Applying appointment_module.0236_growthchartrecord_and_more... OK`
4. Table schema inspected directly via `dbshell` — matches spec exactly (types, nullability, FK target, index)

### Notes / assumptions
- Actual backend source lives outside the doc-tracking repo, at `backend-side-2.1` — a separate isolated git worktree (`claude/growth-chart-model-1217d2`, based on `testing`) was created for this work so the already-dirty base checkout (unrelated in-progress work from another session) wasn't touched.
- No changes were made to the existing `Patient` model.
- **Unrelated pre-existing issue found (not fixed, flagged only):** running a full `migrate` from a completely empty SQLite database fails at the very first migration (`0001_initial_squashed_0086...`) with `OperationalError: near "[]": syntax error` — a Postgres-only field default that doesn't translate to SQLite. Reproduces identically on the untouched `testing` branch, unrelated to this feature.
- Nothing has been committed or pushed — all changes sit as working-tree changes in the isolated worktree branch, ready for review.

---

## Requirements Checklist Reference (from `BACKEND_GROWTH_CHART_REQUIREMENTS.md`)

- [x] §2 — `growth_chart_records` table / model
- [ ] §3/§4.1 — `GET /apiV1/growth-chart/patient/{id}/records/`
- [ ] §3/§4.2 — `POST /apiV1/growth-chart/patient/{id}/records/`
- [ ] §3/§4.3 — `DELETE /apiV1/growth-chart/patient/{id}/records/{record_id}/`
- [ ] §5.1 — Unit standardization (lbs→kg, ft/in→cm)
- [ ] §5.2 — `age_months` calculation
- [ ] §5.3 — BMI auto-calculation
- [ ] §5.4 — Percentile / Z-score (optional, backend or frontend-fallback)
- [ ] §6 — Bi-directional vitals sync to `Patient` model
