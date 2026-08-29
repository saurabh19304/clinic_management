# Medical History Backend API Requirements & Specifications

This document outlines the API endpoints, payload contracts, and machine learning expectations for the **Medical History** module in the Welldone Health Clinic Dashboard.

---

## 1. EMR Training Data & Search (`/apiV1/emr-training-data/`)

### 1.1 Training Endpoint (`POST /apiV1/emr-training-data/add/`)
When a doctor enters and adds a new custom item in any category (e.g. Allergy, Lifestyle, Risk Factor, Medical Problem), the frontend submits the item to train the model.

- **URL**: `POST /apiV1/emr-training-data/add/`
- **Headers**:
  ```json
  {
    "Authorization": "Bearer <TOKEN>",
    "Content-Type": "application/json"
  }
  ```
- **Request Body**:
  ```json
  {
    "section": "allergic_information",
    "value": "Dust Allergy"
  }
  ```
  *(Valid sections: `medical_problems`, `surgical_history`, `family_history`, `risk_factors`, `lifestyle`, `allergic_information`, `procedure`, `other_medical_history`, `custom_questions`, `medical_history`)*

- **Response (200 OK / 201 Created)**:
  ```json
  {
    "success": true,
    "message": "Training data added successfully",
    "id": 1234
  }
  ```

---

### 1.2 Intelligent Search Endpoint (`POST /apiV1/emr-training-data/intelligent-search/`)
Searches suggestions filtered by tab/section and calculates ML confidence scores.

- **URL**: `POST /apiV1/emr-training-data/intelligent-search/`
- **Request Body**:
  ```json
  {
    "doctor_id": "101",
    "patient_id": 502,
    "tab": "allergic_information",
    "query": "dus",
    "limit": 10
  }
  ```
- **Response (200 OK)**:
  ```json
  {
    "results": [
      {
        "id": 101,
        "name": "Dust Allergy",
        "chip_label": "Dust Allergy",
        "confidence": 0.88,
        "ml_score": 0.88,
        "category": "allergic_information"
      },
      {
        "id": 102,
        "name": "Dust Mites",
        "chip_label": "Dust Mites",
        "confidence": 0.74,
        "ml_score": 0.74,
        "category": "allergic_information"
      }
    ]
  }
  ```
- **Confidence Score Specifications**:
  - `confidence` or `ml_score` should be a float between `0.0` and `1.0` (or `0` to `100`).
  - If no score can be computed by the ML model, return `0` or `null`.
  - Results must be sorted descending by confidence score.

---

### 1.3 Common Suggestions Endpoint (`POST /apiV1/emr-training-data/common-suggestions/`)
Returns initial top suggestion chips when the doctor opens a category modal.

- **URL**: `POST /apiV1/emr-training-data/common-suggestions/`
- **Request Body**:
  ```json
  {
    "doctor_id": "101",
    "tab": "allergic_information",
    "patient_id": 502,
    "patient_context": {
      "complaints": ["Sneezing", "Watery eyes"],
      "diagnosis": ["Allergic Rhinitis"]
    }
  }
  ```
- **Response (200 OK)**:
  ```json
  {
    "suggestions": [
      {
        "id": 201,
        "label": "Pollen",
        "confidence": 0.79
      },
      {
        "id": 202,
        "label": "No Known Allergy",
        "confidence": 0.79
      },
      {
        "id": 203,
        "label": "Lactose",
        "confidence": 0.67
      }
    ]
  }
  ```

---

## 2. Custom Questions Management (`/apiV1/custom-questions/`)

### 2.1 List Custom Questions (`GET /apiV1/custom-questions/`)
- **URL**: `GET /apiV1/custom-questions/`
- **Response**: Array of saved custom questions for the clinic/doctor:
  ```json
  [
    {
      "id": "cq_101",
      "question": "Do you smoke regularly?",
      "answer_type": "single_select",
      "options": [
        { "option_text": "Yes" },
        { "option_text": "No" },
        { "option_text": "Occasionally" }
      ],
      "required": false
    }
  ]
  ```

### 2.2 Create / Update Custom Question
- **POST `/apiV1/custom-questions/`** (Create)
- **PATCH `/apiV1/custom-questions/{id}/`** (Update)
- **DELETE `/apiV1/custom-questions/{id}/`** (Delete)
- **Payload**:
  ```json
  {
    "doctor": "101",
    "branch": "1",
    "question": "Any known drug reactions?",
    "answer_type": "multi_select",
    "options": [
      { "option_text": "Penicillin" },
      { "option_text": "Aspirin" },
      { "option_text": "None" }
    ],
    "required": true
  }
  ```

---

## 3. Medical History Items Submission (`/apiV1/medical-history/items/`)

When doctor saves selected chips / custom questions into patient's medical history:

- **URL**: `POST /apiV1/medical-history/items/`
- **Request Body**:
  ```json
  {
    "doctor_id": "101",
    "patient_id": "502",
    "category_id": "custom_questions",
    "name": "Any known drug reactions?",
    "notes": "",
    "severity": null,
    "duration": null,
    "secondary": null
  }
  ```
