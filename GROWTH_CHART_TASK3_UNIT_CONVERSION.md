# Task 3 — Unit Conversion

**Status:** ✅ Done
**Requirements:** §5.1 — Unit Standardization (Store in Metric)

---

## 1. Files modified
- `appointment_module/growth_chart_views.py` — added conversion helpers, expanded serializer unit validation, wired conversion into `POST`

## 2. Files created
- `appointment_module/tests/test_growth_chart_unit_conversion.py` — 34 tests

## 3. Conversion helper functions added
All three live in `growth_chart_views.py` (matches how this file already keeps its own private helpers, same pattern as `patient_vitals_history_views.py` / `vital_signs_api_views.py` — no new shared-utils module created, since this feature doesn't need one yet):

```python
def convert_weight_to_kg(value: Decimal, unit: str) -> Decimal
def convert_height_to_cm(value: Decimal, unit: str) -> Decimal
def convert_head_circumference_to_cm(value: Decimal, unit: str) -> Decimal
```
`unit` is expected pre-normalized (lowercase) by the serializer before these are called — the serializer is the single place that validates/rejects/normalizes unit strings; the conversion functions themselves trust that and just apply the fixed formula for that unit.

## 4. Supported units

| Measurement | Supported units | Default if omitted |
|---|---|---|
| Weight | `kg`, `lbs` | `kg` |
| Height | `cm`, `ft`, `Feet`, `in`, `inch` (case-insensitive) | `cm` |
| Head circumference | `cm` only | `cm` |

## 5. Exact formulas used
```
weight_kg  = round(weight_lbs * 0.453592, 2)
height_cm  = round(height_ft  * 30.48,    1)   # ft or Feet
height_cm  = round(height_in  * 2.54,     1)   # in or inch
```
`kg`→`kg` and `cm`→`cm` are identity pass-throughs (still run through the same `.quantize()` call so the stored precision is always consistent).

## 6. Rounding behavior
- Weight: 2 decimal places (`Decimal.quantize(Decimal('0.01'), ROUND_HALF_UP)`)
- Height / head circumference: 1 decimal place (`Decimal.quantize(Decimal('0.1'), ROUND_HALF_UP)`)
- All arithmetic is `Decimal`-based end to end (serializer → conversion → model save) — no float ever enters the calculation, avoiding float binary-rounding artifacts on medical measurements.

## 7. How POST now handles imperial units
1. Serializer validates + normalizes `weight_unit`/`height_unit`/`head_circumference_unit` (case-insensitive, rejects anything unsupported).
2. If a value was provided, the matching `convert_*_to_*` function converts it to the model's storage-native unit.
3. Only the converted, metric value is passed to `GrowthChartRecord.objects.create(...)` — the original imperial input is never stored.
4. The response is built from the saved record, so it always reflects the converted metric value (e.g. `weight_unit: "lbs", weight: 21.6` in the request → `"weight": 9.8` in the response, never `21.6`).

## 8. Validation / error behavior
- Unsupported units (`"stone"`, `"meter"`, head-circumference `"in"`, etc.) → `400` with the **same existing error envelope** (`{"status": "error", "message": "..."}`), not a new response shape.
- **No magnitude heuristic anywhere** — `height_unit` alone decides the conversion, never the numeric value. Explicitly tested: `height=2.5, height_unit="ft"` → `76.2 cm`, while `height=2.5, height_unit="cm"` → stays `2.5 cm`. (This directly targets the documented `_build_vitals_payload` `if raw_height > 3.0` bug history in `BACKEND_OVERVIEW.md` §14 — that pattern was deliberately not reused here.)
- Existing "either weight or height required" and "invalid/missing patient" behavior is untouched.
- No new arbitrary pediatric measurement limits were introduced (none existed before; task explicitly said not to invent any).

## 9. Tests added (34 total, all passing)

**Pure helper functions (13):** kg→kg, lbs→kg, lbs rounding to 2dp, cm→cm, ft→cm, Feet→cm, in→cm, inch→cm, height rounding to 1dp, no-heuristic regression (2.5 ft → 76.2 cm), no-heuristic regression (2.5 cm stays 2.5 cm), head-circumference cm passthrough.

**Serializer validation (11):** weight_unit omitted→kg default, lbs accepted, unsupported rejected; height_unit omitted→cm default, ft/Feet/in/inch accepted (incl. case normalization), unsupported rejected; head_circumference_unit omitted→cm default, unsupported rejected.

**POST integration (10):** kg+cm, lbs+cm, kg+ft, kg+in, lbs+ft, lbs+in all succeed with correctly converted stored/returned values; invalid unit → 400 and `GrowthChartRecord.objects.create` is never called; head-circumference cm / omitted-unit / unsupported-unit; BMI still not calculated when both weight and height are given (confirms Task 5 stays untouched).

## 10. Test commands executed
```
manage.py check appointment_module
manage.py makemigrations --check --dry-run appointment_module
manage.py test appointment_module.tests.test_growth_chart_unit_conversion -v 2
```
Plus a real live end-to-end run (DRF `APIClient`, disposable copy of the real dev DB, no mocking) covering all 5 spec POST cases (§9) + the "Feet" capitalization case + both no-heuristic regression cases + invalid-unit cases + head-circumference cases + a GET/DELETE/missing-weight-height regression pass.

## 11. Test results
- **34/34** new unit-conversion tests: `OK`.
- `manage.py check appointment_module`: 0 issues.
- `makemigrations --check --dry-run`: **"No changes detected"** — confirms no migration was created or needed.
- Live end-to-end run: every case in the task's §9 table matched the expected converted value exactly (e.g. `21.6 lbs → 9.8 kg`, `2.5 ft → 76.2 cm`, `10 in → 25.4 cm`, `5 Feet → 152.4 cm`); both no-heuristic regression cases behaved correctly; both invalid-unit cases returned `400`; `GET`/`DELETE`/"missing weight or height" `400` all continued working unchanged; `bmi` was `null` on every single response.
- Attempted `manage.py test appointment_module` (the **whole** app's suite, not just growth chart) to double-check nothing else regressed — this crashed with `ImportError: cannot import name 'DEFAULT_DB_ALIAS' from 'django.db'` while Django tried to build a real test database for other (non-growth-chart) `TestCase`-based tests in this app. **Confirmed pre-existing and unrelated**: reproduces identically, byte-for-byte, on the untouched original `backend-side-2.1` checkout with zero growth-chart code present. Not fixed (out of scope) — flagged here as with the other two pre-existing sqlite issues found in Tasks 1 and 2.

## 12–17. Confirmations
- ✅ No BMI calculation was added — `bmi` is always `null`, exactly as before this task.
- ✅ No WHO percentile/Z-score was added — both remain `null`.
- ✅ No vitals synchronization was added — `Patient.weight/height/bmi/head_circumference` untouched.
- ✅ No migration was created — `makemigrations --check --dry-run` confirms zero model/schema changes.
- ✅ Existing Growth Chart API behavior remains fully compatible — every Task 1/2 regression check (GET, DELETE, missing-weight-or-height validation, patient-not-found, branch isolation, `age_months` calculation, JWT auth) re-verified working, byte-identical to before.

## Notes / assumptions
- Same disposable-DB-copy testing method as Tasks 1–2 (real dev DB copy in the isolated worktree, `patient` table materialized via `schema_editor.create_model` because it's missing from the snapshot, deleted after each run — never touches the real local dev database).
- `"Feet"` (capitalized, as literally listed in the task) is handled via case-insensitive normalization in the serializer (`.strip().lower()`), same mechanism that handles `"KG"`, `"CM"`, etc. — not a special-cased string.
