# Task 4 — BMI Auto-Calculation

**Status:** ✅ Done — 1 bug found post-implementation and fixed (see below)
**Requirements:** §5.3 — BMI Auto-Calculation

---

## Files modified
- `appointment_module/growth_chart_views.py` — added `compute_bmi()` helper, wired into POST
- `appointment_module/tests/test_growth_chart_unit_conversion.py` — removed one now-obsolete test (was guarding that Task 3 didn't touch BMI — no longer applicable now that BMI is implemented)

## Files created
- `appointment_module/tests/test_growth_chart_bmi.py` — 9 tests

## What changed
```python
def compute_bmi(weight_kg: Decimal, height_cm: Decimal) -> Decimal | None:
    if height_cm <= 0:
        return None
    height_m = height_cm / Decimal('100')
    bmi = weight_kg / (height_m * height_m)
    return bmi.quantize(Decimal('0.1'), rounding=ROUND_HALF_UP)
```
Called in `POST` right after unit conversion, only when **both** weight and height are present on the same request:
```python
bmi = compute_bmi(weight, height) if weight is not None and height is not None else None
```

- Formula matches §5.3 exactly: `round(weight_kg / (height_cm/100)^2, 1)`.
- Uses the **converted, storage-native** weight/height values (kg/cm) — not the raw imperial input — so BMI is always computed from the same numbers actually saved to the database.
- Guards against a `height_cm <= 0` divide-by-zero (returns `None` instead of crashing) — not a new business-rule limit, just crash-prevention for a physically impossible value.
- `percentile` / `z_score` (§5.4) and Patient vitals sync (§6) remain untouched — still `null` / not implemented, exactly as before.

## Verification performed

### Automated tests (42 total across all growth-chart test files, all passing)
- `compute_bmi()` pure function: spec's own worked example (`9.8kg, 76.5cm → 16.7`), rounding behavior, zero-height guard, negative-height guard.
- `POST` integration: BMI computed when both fields given; `null` when only one given; BMI computed from the **converted** metric values when imperial units are sent (not the raw input); `percentile`/`z_score` confirmed still `null`.
- `manage.py check appointment_module` → 0 issues.
- `manage.py makemigrations --check --dry-run appointment_module` → "No changes detected" — confirms no model/schema change (uses the `bmi` column that already existed since Task 1).

### Real live server test (local `runserver`, restarted to pick up the new code)
- Spec's exact example replayed end-to-end: `weight=9.8kg, height=76.5cm` → response `"bmi": 16.7` — exact match with `BACKEND_GROWTH_CHART_REQUIREMENTS.md` §4.2's sample response.
- Weight-only → `"bmi": null`.
- Height-only → `"bmi": null`.
- Imperial input (`21.6 lbs`, `2.5 ft`) → converts to `9.8 kg` / `76.2 cm` first, then computes `bmi: 16.9` from those converted values (correctly different from the `76.5cm` case's `16.7`, since the height differs).

## Notes / assumptions
- No migration needed — the `bmi` `DecimalField` has existed on `GrowthChartRecord` since Task 1; this task only adds the calculation that fills it in.
- One older test in `test_growth_chart_unit_conversion.py` (`test_bmi_still_not_calculated_when_both_weight_and_height_given`) was removed — it existed specifically to prove Task 3 hadn't touched BMI, which is now expected behavior rather than something to guard against. BMI's own coverage lives in `test_growth_chart_bmi.py`.

---

## Bug found (post-implementation deep test) and fixed

**How it was found:** after shipping the initial version, an extra deep-test pass tried extreme/typo-like inputs (e.g. a data-entry mistake where height gets typed as a tiny number) instead of only realistic pediatric values.

**The bug:** `GrowthChartRecord.bmi` is `DecimalField(max_digits=5, decimal_places=2)` — it can only store up to `999.99`. For `weight=50, height=5` (cm), the formula correctly computes `bmi = 20000.0`, which cannot fit in that column. Passing it to `GrowthChartRecord.objects.create(...)` crashed deep inside Django's decimal handling for the database write (`decimal.InvalidOperation`), surfacing as an **unhandled `500 Internal Server Error`** instead of a clean response — confirmed live:
```
POST {"weight":50,"height":5}  →  500 {"detail":"[<class 'decimal.InvalidOperation'>]"}
```

**The fix:** `compute_bmi()` now checks the computed value against the column's actual storable range (`abs(bmi) > 999.99`) and returns `None` instead of a value that can't be saved — same pattern already used for the `height <= 0` guard. Weight/height still save normally; only the meaningless/unstorable BMI is skipped, with no new arbitrary clinical limits invented.

**Verified fixed:**
- `manage.py test` — 3 new regression tests added (`test_out_of_range_bmi_returns_none_not_crash`, `test_boundary_just_under_max_is_kept`, `test_extreme_typo_like_values_do_not_crash_the_request`) — 45/45 total pass.
- Live server re-test: the same request that previously returned `500` now returns `201` with `"bmi": null`, weight/height saved correctly.
- Regression check: the spec's normal example (`9.8kg, 76.5cm → 16.7`) still works identically after the fix.
