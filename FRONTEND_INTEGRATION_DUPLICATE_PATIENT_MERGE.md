# Frontend Integration Guide — Merge Duplicate Patients

This is the complete API contract for the **Merge Duplicate Patients** feature
(Add Appointment → Select Patient flow). Everything the backend exposes is
documented here — endpoint, method, request shape, response shape, every error
code, and the exact order these calls are meant to be used in. Follow this and
the feature is a drop-in integration; nothing here is provisional or subject to
change without a version bump.

For the *why* behind each piece (architecture, internal logic), see
`COMPLETE_DUPLICATE_PATIENT_BACKEND.md` in this same folder — that one is for
backend engineers. This one is for you.

---

## 0. Base URL & Authentication

All endpoints below are relative to your API base, under `/apiV1/`.

**Every endpoint requires a Bearer token.** Get one first:

```
POST /apiV1/token/
Content-Type: application/json

{ "contact": "<registered mobile number>", "password": "<password>" }
```

```json
// 200 OK
{
  "refresh": "eyJ...",
  "access": "eyJ...",
  "token_expires_at": "2026-09-07T14:30:00Z",
  "refresh_expires_at": "2026-09-14T12:00:00Z"
}
```

Send `access` on every request below as:

```
Authorization: Bearer <access>
```

Refresh with `POST /apiV1/refresh/ {"refresh": "<refresh>"}` before
`token_expires_at`.

---

## 1. The 5 endpoints, in the order you'll actually use them

| # | Method | Endpoint | Purpose | Mutates data? |
|---|---|---|---|---|
| 1 | GET | `/apiV1/patient-basic-info/` | Search patients — now also returns duplicate signals | No |
| 2 | GET | `/apiV1/patient-compare/` | Side-by-side comparison of 2 patients | No |
| 3 | POST | `/apiV1/patient-duplicate-dismiss/` | Mark a pair "Not a duplicate" (permanent) | Yes (small) |
| 4 | GET | `/apiV1/patient-merge-validate/` | Dry-run — can these 2 be merged? | No |
| 5 | POST | `/apiV1/patient-merge-execute/` | **Actually merge** — irreversible | Yes (irreversible) |

Typical flow: **1 → 2 → (3 dismiss, done) OR (4 → 5 merge)**.

---

## 2. Search — `GET /apiV1/patient-basic-info/`

This endpoint already existed; it now also returns duplicate-detection signals on
every call, with no extra params needed on your end.

**Query params** (all optional, combine as needed):
- `search` — matches name, mobile, or UHID in one field
- `contact` — exact/partial mobile match
- `uhid` — exact/partial UHID match (dashes/spaces auto-stripped)

**Request**
```
GET /apiV1/patient-basic-info/?search=rahul
Authorization: Bearer <token>
```

**Response — `200 OK`**
```json
{
  "result": [
    {
      "id": 101,
      "first_name": "Rahul",
      "last_name": "Sharma",
      "middle_name": "",
      "gender": "male",
      "age": "31",
      "dob": "1995-05-10",
      "blood_group": "O+",
      "weight": "70",
      "relation": "me",
      "contact": "9999999999",
      "mobile": "9999999999",
      "uhid": "0001000101",
      "is_verified": true,
      "full_name": "Rahul  Sharma",
      "avatar": "https://cdn.../avatar.jpg",
      "last_appointment": "2026-08-20T10:00:00Z",
      "is_clinic": true,

      "duplicate_status": "possible_duplicate",
      "duplicate_match_ids": [102]
    },
    {
      "id": 102,
      "...": "...",
      "duplicate_status": "possible_duplicate",
      "duplicate_match_ids": [101]
    }
  ]
}
```

### `duplicate_status` — the field that drives your UI

| Value | Meaning | UI treatment (per flow spec) |
|---|---|---|
| `"possible_duplicate"` | High confidence — same mobile **and** same DOB, different UHID | **Amber banner** "Possible duplicate" + amber chip on the card |
| `"needs_review"` | Low confidence — only the first name matches, mobile/DOB don't confirm | **Gray chip** "Needs review" |
| `"none"` | No signal | Plain card, nothing shown |

`duplicate_match_ids` — the `id`s of other patients **in this same result set**
that produced the signal. Use these directly as the `patient_ids` for the Compare
call (§3) when the user taps "Review & Merge" on the banner — no extra lookup
needed.

A pair that was previously dismissed via §5 will **never** show a `duplicate_status`
other than `"none"` again, automatically — no client-side filtering required.

---

## 3. Compare — `GET /apiV1/patient-compare/`

**Query params** — `patient_ids`, exactly 2, in any of these 3 formats (send
whichever your HTTP client produces naturally):
```
?patient_ids=101&patient_ids=102
?patient_ids[]=101&patient_ids[]=102
?patient_ids=101,102
```

**Response — `200 OK`**
```json
{
  "success": true,
  "patients": [
    {
      "id": 101, "uhid": "0001000101", "first_name": "Rahul",
      "middle_name": "", "last_name": "Sharma", "contact": "9999999999",
      "additional_contact": null, "dob": "1995-05-10", "age": "31",
      "gender": "male", "address": "MG Road", "city": "Pune",
      "email": "rahul@example.com", "blood_group": "O+", "relation": "me",
      "branch": 5, "is_verified": true,
      "created_at": "2026-01-10T09:00:00Z", "updated_at": "2026-08-20T10:00:00Z"
    },
    { "id": 102, "...": "second patient, same field set" }
  ],
  "differing_fields": ["last_name", "contact"]
}
```

`differing_fields` — subset of `["first_name", "middle_name", "last_name",
"contact", "dob", "gender", "address", "email"]` — **only fields whose values
actually differ** between the two patients. Show these to the user with a choice
of which side wins; fields not in this list are identical and need no choice.
Anything **not** in this list (`uhid`, `branch`, timestamps) is informational only
— never resolvable.

Feed this same list's keys into `field_resolutions` when you call Execute (§6) —
those are literally the only field names Execute will accept.

**Errors**

| Status | When | Body |
|---|---|---|
| `400` | Not exactly 2 distinct ids | `{"success": false, "message": "...", "errors": {...}}` |
| `404` | One/both patients don't exist or are already deleted/merged | `{"success": false, "message": "Patient(s) not found: 999."}` |
| `403` | You don't have branch access to one of them | `{"success": false, "message": "You do not have access to one or more of these patients."}` |

---

## 4. Dismiss — `POST /apiV1/patient-duplicate-dismiss/`

Use this for the **"Not a duplicate"** action (overflow menu on a flagged card).
This is a small write (creates one row) but is safe/reversible in spirit — it's
not the merge, nothing about either patient changes.

**Request**
```json
{ "patient_ids": [101, 102] }
```

**Response — `200 OK`**
```json
{
  "success": true,
  "patient_ids": [101, 102],
  "already_dismissed": false,
  "dismissed_at": "2026-09-07T12:00:00Z"
}
```

`already_dismissed: true` means this exact pair was already dismissed before —
still a `200`, not an error. Calling it twice is safe (idempotent).

After this call, re-run the search (§2) — the pair will no longer carry a
`duplicate_status`.

**Errors:** same `400`/`404`/`403` shape as Compare above.

**No role restriction** — any authenticated, branch-accessible user can call this.

---

## 5. Validate (dry-run) — `GET /apiV1/patient-merge-validate/`

Call this **before** showing the "Merge Patients" button as enabled. It performs
zero mutation — call it as many times as you like, including right before Execute
to catch anything that changed in between.

**Query params**
```
?primary_patient_id=101&secondary_patient_id=102
```
`primary` = the record you want to **keep**. `secondary` = the one being retired.

**Response — `200 OK`**
```json
{
  "success": true,
  "can_merge": false,
  "primary_patient_id": 101,
  "secondary_patient_id": 102,
  "duplicate_status": "possible_duplicate",
  "blockers": [
    {
      "type": "one_to_one_collision",
      "model": "PatientProfile",
      "message": "Both patients already have a PatientProfile record. A one-to-one relationship cannot point at both after a merge."
    }
  ],
  "warnings": [
    {
      "type": "cross_branch",
      "message": "Primary and secondary patients belong to different branches. Cross-branch merge policy is not yet defined for this feature."
    }
  ],
  "related_data_summary": {
    "Appointment": { "primary_count": 4, "secondary_count": 2 },
    "Prescription": { "primary_count": 3, "secondary_count": 1 }
  }
}
```

### `can_merge`
- `true` → nothing is blocking the merge. Enable the "Merge Patients" button
  (still gate it behind your own confirm-checkbox UX).
- `false` → **do not let the user proceed.** Render every entry in `blockers`;
  these describe exactly what's wrong. There is currently no self-service way to
  resolve a blocker from the UI — it needs manual data cleanup or a different
  patient pair.

### `blockers[].type` — exhaustive list, safe to switch on

| `type` | Meaning |
|---|---|
| `patient_deleted` | One of the two is already soft-deleted |
| `patient_already_merged` | One was already merged into a *different* patient |
| `one_to_one_collision` | Both have a record in a 1:1-only model (e.g. `PatientProfile`, `AbhaOptOut`) — merging would need two rows in a slot that only allows one |
| `unique_together_collision` | Both have conflicting rows in a model with a compound unique key |
| `phr_document_self_reference` | Merging would make a PHR document reference the same patient as both "patient" and "family member" |

### `warnings[].type` — never blocks merge, just inform the user

| `type` | Meaning |
|---|---|
| `no_duplicate_signal` | Nothing about these two patients looks alike — confirm the user really means to merge them |
| `needs_review_signal` | Only the name matched; mobile/DOB don't confirm |
| `cross_branch` | The two patients are in different branches (no policy decided yet — surface this, don't hide it) |
| `consent_not_verifiable` | Consent records can't be automatically checked for this pair — always present, informational |

### `related_data_summary`
Per-model `primary_count` vs `secondary_count`. Use this to:
- Suggest a sensible default for "which one should be primary" (the one with more
  history, typically more `Appointment`/`Prescription` rows)
- Show "N appointments will move to the surviving record" in your merge-summary
  screen

**Errors:** `400` (missing/equal ids), `404` (not found), `403` (no branch access)
— same shapes as Compare.

---

## 6. Execute — `POST /apiV1/patient-merge-execute/`

**This is irreversible.** Gate it behind an explicit confirmation ("I've reviewed
both records and confirm these are the same patient") — the backend does not ask
for confirmation, it trusts the caller.

**Requires a role**: Doctor, Doctor-Owner, Owner, or Subadmin (or superuser). A
Receptionist-level user can Compare/Validate/Dismiss but gets `403` here — show a
clear "you don't have permission to merge patients" message, don't just fail
silently.

**Request**
```json
{
  "primary_patient_id": 101,
  "secondary_patient_id": 102,
  "field_resolutions": {
    "first_name": "secondary",
    "contact": "primary"
  }
}
```

`field_resolutions` is **entirely optional** — omit it (or send `{}`) and the
primary's own field values are left exactly as they were; only related records
(appointments, prescriptions, etc.) move over. When present:
- Keys **must** be from `["first_name", "middle_name", "last_name", "contact",
  "dob", "gender", "address", "email"]` (exactly what Compare's `differing_fields`
  can contain) — any other key is a `400`.
- Values **must** be exactly `"primary"` or `"secondary"` — `"primary"` (or simply
  omitting the field) means "keep what's already there", `"secondary"` means
  "overwrite with the secondary's value before it's retired".

**Response — `200 OK` (first, real merge)**
```json
{
  "success": true,
  "primary_patient_id": 101,
  "secondary_patient_id": 102,
  "already_merged": false,
  "merged_at": "2026-09-07T12:05:00Z",
  "secondary_uhid": "0001000102",
  "uhid_status": "retired",
  "reassignment_summary": {
    "Appointment": { "action": "reassigned", "count": 2 },
    "Prescription": { "action": "reassigned", "count": 1 },
    "PatientProfile": { "action": "no_rows", "count": 0 },
    "Consent": { "action": "skipped_product_decision_required", "count": null }
  },
  "applied_field_resolutions": { "first_name": "secondary", "contact": "primary" }
}
```

**Response — `200 OK` (calling it again on an already-merged pair — safe, no-op)**
```json
{
  "success": true,
  "already_merged": true,
  "reassignment_summary": {},
  "applied_field_resolutions": {},
  "...": "rest same as above"
}
```
If your UI somehow calls Execute twice (double-click, retry after a timeout), this
is handled safely server-side — you'll get the same success shape back, nothing
double-applies. Note: on this replay path, `field_resolutions` are **not**
re-applied even if you send them again — the merge already happened.

### After success
- Remove the secondary from any patient list/search results client-side (or just
  re-fetch — it will no longer appear, `is_deleted` is now `true`)
- The primary's appointment count / "last visit" will already reflect the combined
  data on your very next fetch — nothing extra to compute client-side
- `secondary_uhid` is shown only for your own audit/confirmation UI if you want it
  — the UHID itself can never be reused by a future patient

### Errors — handle each distinctly, don't collapse into one generic message

| Status | Body shape | When |
|---|---|---|
| `400` | `{"success": false, "message": "..."}` | Same id sent twice, or bad `field_resolutions` (unknown field / bad choice value) |
| `403` | `{"success": false, "message": "You do not have permission to merge patients."}` | Caller's role isn't in the allowed set |
| `404` | `{"success": false, "message": "Patient(s) not found: 999."}` | One/both ids don't exist |
| `409` | `{"success": false, "message": "This patient pair is not currently eligible to merge.", "detail": {"blockers": [...]}}` | Same blockers shape as Validate — re-run Validate to show the user why |
| `409` | `{"success": false, "message": "A related-data collision was found in <Model>...", "detail": {"model": "..."}}` | Rare race condition — something changed between your Validate call and this Execute call. Tell the user to re-check and retry from Compare |

**Never show a `409` as a generic error toast** — its `detail.blockers` (or
`detail.model`) has the same actionable content Validate gives you. Re-run
Validate on `409` to refresh the blockers list for the user.

---

## 7. Field reference — what you can safely rely on staying stable

- **`DIFF_FIELDS`** (Compare's `differing_fields` possible values, and Execute's
  `field_resolutions` allowed keys): `first_name`, `middle_name`, `last_name`,
  `contact`, `dob`, `gender`, `address`, `email`. These two lists are guaranteed to
  always match — the backend enforces this from one shared source, not two lists
  that could drift.
- **`duplicate_status`**: `possible_duplicate` | `needs_review` | `none` — closed
  set, safe to switch/enum on.
- **Blocker `type`**: 5 values listed in §5 — closed set today; treat an unknown
  value defensively (render the `message` as a fallback) in case a new blocker
  type is added later without a frontend release in lockstep.
- **Warning `type`**: 4 values listed in §5 — same guidance.
- **`reassignment_summary[model].action`**: `reassigned` | `no_rows` |
  `skipped_product_decision_required` — the last one currently only ever appears
  for `"Consent"`.

---

## 8. Things to get right (common integration mistakes)

1. **Don't skip Validate before Execute.** Even if Compare looked clean, Validate
   catches collisions Compare doesn't check for (one-to-one/unique-together
   conflicts). Execute re-validates internally too, but showing the user *why* a
   merge is blocked only works if you called Validate and rendered its response.
2. **Don't treat `needs_review`/`none` `duplicate_status` as a hard block on
   merging.** Per the flow spec, staff can manually select and merge *any* two
   records — detection is a signal, not a gate. Validate will surface a `warning`
   (not a `blocker`) for these; let the user proceed if they confirm.
3. **`patient_ids` must be exactly 2, always distinct** — Compare, Dismiss, and the
   primary/secondary pair on Validate/Execute all reject anything else with `400`.
   If your UI lets someone select 3+ cards, stop them client-side with a toast
   before calling any of these — don't rely on the API to pick a pair for you.
4. **A dismissed pair is not "safe to merge"** — dismissing only suppresses the
   *signal*, it says nothing about mergeability. Don't auto-enable a merge button
   just because a pair was previously dismissed (these are unrelated actions on
   unrelated patients most of the time anyway).
5. **`field_resolutions` only ever changes the primary's row** — the secondary's
   own fields are never touched (it's retired with its original data intact, for
   audit purposes). Don't expect the secondary's fields to change if you inspect
   it after a merge.
6. **Compare/Validate/Dismiss are safe to call repeatedly** (pure reads, or a
   small idempotent write for Dismiss) — poll them freely as the user browses.
   **Execute is not something to retry blindly** — always show its result to the
   user, don't silently re-fire it on a network timeout without checking whether
   it actually succeeded first (though it *is* safe to retry — see the
   `already_merged` note in §6 — just don't build a UX that hides this from the
   user).
