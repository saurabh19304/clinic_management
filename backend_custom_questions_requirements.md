# Backend API Requirements: Custom Questions & Medical History

This document specifies the REST API endpoints, database models, and payload requirements needed to support Custom Questions (including multiple question types with identical titles), answer persistence, and EMR medical history chip integration.

---

## 1. Database Model Specifications

### A. `CustomQuestion` Model
To allow questions with the same title but different answer types (e.g., a question named `"Hello"` of type `single_select` and another question named `"Hello"` of type `paragraph`):
- **CRITICAL**: Do **NOT** place a `unique=True` on `question`, nor `unique_together = ('doctor', 'question')`.
- If uniqueness is required, use `unique_together = ('doctor', 'question', 'answer_type')`.

| Field Name | Type | Constraints / Description |
| :--- | :--- | :--- |
| `id` | `AutoField` / `BigIntegerField` | Primary Key |
| `doctor` | `ForeignKey(Doctor)` | Required |
| `branch` | `ForeignKey(Branch)` | Optional / Nullable |
| `question` | `CharField(max_length=500)` | Question prompt/title |
| `answer_type` | `CharField(max_length=50)` | Choices: `short_answer` (or `text`), `paragraph`, `single_select`, `multi_select`, `yes_no` |
| `required` | `BooleanField` | Default: `False` |
| `is_active` | `BooleanField` | Default: `True` (for soft deletion) |
| `created_at` | `DateTimeField` | Auto-now add |
| `updated_at` | `DateTimeField` | Auto-now |

### B. `CustomQuestionOption` Model (For choice types)
| Field Name | Type | Constraints / Description |
| :--- | :--- | :--- |
| `id` | `AutoField` / `BigIntegerField` | Primary Key |
| `question` | `ForeignKey(CustomQuestion, related_name='options')` | Cascade on delete |
| `option_text` | `CharField(max_length=255)` | Text of the choice (e.g., `"Yes"`, `"Option 1"`) |
| `order` | `IntegerField` | Optional sort order (default: `0`) |

---

## 2. API Endpoints

### 1. List Custom Questions
- **Endpoint**: `GET /apiV1/custom-questions/`
- **Query Params**:
  - `doctor`: Doctor ID (integer)
  - `branch`: Branch ID (optional)
- **Response (200 OK)**:
```json
[
  {
    "id": 1,
    "doctor": 101,
    "branch": 1,
    "question": "Hello",
    "answer_type": "single_select",
    "required": false,
    "options": [
      { "id": 1, "option_text": "Option 1" }
    ],
    "created_at": "2026-09-11T12:00:00Z"
  },
  {
    "id": 2,
    "doctor": 101,
    "branch": 1,
    "question": "Hello",
    "answer_type": "paragraph",
    "required": false,
    "options": [],
    "created_at": "2026-09-11T12:05:00Z"
  }
]
```

### 2. Create Custom Question
- **Endpoint**: `POST /apiV1/custom-questions/`
- **Headers**: `Authorization: Bearer <token>`, `Content-Type: application/json`
- **Request Body**:
```json
{
  "doctor": 101,
  "branch": 1,
  "question": "Hello",
  "answer_type": "paragraph",
  "required": false,
  "options": []
}
```
- **Response (201 Created)**: Returns the created object including its assigned numeric `id`.

### 3. Retrieve Single Custom Question
- **Endpoint**: `GET /apiV1/custom-questions/{id}/`
- **Response (200 OK)**: Returns the question object.

### 4. Update Custom Question
- **Endpoint**: `PATCH /apiV1/custom-questions/{id}/`
- **Request Body**:
```json
{
  "question": "Hello Updated",
  "answer_type": "paragraph",
  "required": true
}
```
- **Response (200 OK)**: Returns the updated question object.

### 5. Delete Custom Question
- **Endpoint**: `DELETE /apiV1/custom-questions/{id}/`
- **Response (204 No Content)** or `{"success": true, "message": "Deleted successfully"}`.
- If item is already deleted or not found: Return `200 OK` or `404 Not Found` with `{ "detail": "Not found." }`.

---

## 3. Medical History Item / Prescription Linkage

When submitting answers as part of a visit's Medical History:
- **Endpoint**: `POST /apiV1/medical-history/items/`
- **Request Body**:
```json
{
  "patient_id": 55,
  "doctor_id": 101,
  "category_id": "custom_questions",
  "name": "Hello: Patient has mild fever and cough",
  "question_id": 2,
  "answer": "Patient has mild fever and cough",
  "notes": "",
  "severity": null
}
```
- **Response (201 Created)**:
```json
{
  "id": 85,
  "name": "Hello: Patient has mild fever and cough",
  "category_id": "custom_questions",
  "question_id": 2,
  "answer": "Patient has mild fever and cough"
}
```

---

## 4. Summary of Frontend Expectations
1. **Multiple Question Types with Same Title**: The database constraint should allow same question text when `answer_type` differs.
2. **Options Format**: For `single_select`, `multi_select`, and `yes_no`, options should be returned as a list of objects `[{"option_text": "..."}]` or strings.
3. **Graceful Deletion**: Deleting an item should not fail if the item was already deleted or doesn't exist.
