# Backend Language Translation & Prescription Localization Specification

## 1. Overview
This document specifies the exact API contracts, payloads, and architectural requirements for Prescription Multi-Language Translation and Doctor Preferred Language management across Welldone Health.

---

## 2. API Endpoints & Specifications

### 2.1 Fetch Supported Languages
- **Endpoint**: `GET /apiV1/prescription/supported-languages/`
- **Auth**: Bearer / JWT
- **Response**:
```json
{
  "languages": [
    { "code": "hi", "name": "Hindi", "native_name": "हिन्दी" },
    { "code": "mr", "name": "Marathi", "native_name": "मराठी" },
    { "code": "gu", "name": "Gujarati", "native_name": "ગુજરાતી" },
    { "code": "kn", "name": "Kannada", "native_name": "ಕನ್ನಡ" },
    { "code": "ta", "name": "Tamil", "native_name": "தமிழ்" },
    { "code": "te", "name": "Telugu", "native_name": "తెలుగు" },
    { "code": "ml", "name": "Malayalam", "native_name": "മലയാളം" },
    { "code": "bn", "name": "Bengali", "native_name": "বাংলা" },
    { "code": "pa", "name": "Punjabi", "native_name": "ਪੰਜਾਬੀ" },
    { "code": "ur", "name": "Urdu", "native_name": "اردو" }
  ]
}
```
*Note: English (`en`) is the system baseline and is available by default on the frontend.*

---

### 2.2 Update Doctor Preferred Language
- **Endpoint**: `PUT /apiV1/doctor/<doctor_id>/preferred-language/`
- **Auth**: Bearer / JWT
- **Request Body**:
```json
{
  "preferred_language": "hi"
}
```
- **Response** `(200 OK)`:
```json
{
  "status": "success",
  "message": "Preferred language updated successfully",
  "preferred_language": "hi"
}
```

---

### 2.3 Prescription Live Translation (Preview & PDF)
- **Endpoint**: `POST /apiV1/prescription/rx-preview-translate/`
- **Auth**: Bearer / JWT
- **Purpose**: Translates doctor's free-text clinical inputs into the patient's preferred language while preserving medical brand/salt names.

#### Request Body
```json
{
  "language": "hi",
  "doctor_id": 195,
  "patient_id": 1042,
  "appointment_id": 5581,
  "prescription_data": {
    "medical_history": [
      "Diabetes Mellitus Type 2 (10 yrs)",
      "Hypertension (5 yrs)"
    ],
    "complaints": [
      "Fever for 3 days",
      "Throat pain"
    ],
    "findings": [
      "Abdomen Soft Non Tender",
      "Throat congested"
    ],
    "observations": [
      "Mild pallor present"
    ],
    "diagnosis": [
      "Acute Pharyngitis",
      "Type 2 Diabetes"
    ],
    "advice": [
      "Drink warm water",
      "Avoid cold food items",
      "Salt water gargles twice daily"
    ],
    "instructions": [
      "Take medicines after meals",
      "Avoid oily foods"
    ],
    "summary": "Patient presented with pharyngitis symptoms.",
    "medicines": [
      {
        "drug_name": "TAB. AUGMENTIN 625MG",
        "type": "TAB",
        "dosage": "1",
        "frequency": "1-0-1 (BD)",
        "duration": "5 Days",
        "timing": "After Food",
        "instructions": "Take after meals"
      }
    ]
  }
}
```

#### Response Body `(200 OK)`
```json
{
  "status": "success",
  "language": "hi",
  "translated_data": {
    "medical_history": [
      "मधुमेह टाइप २ (१० वर्ष)",
      "उच्च रक्तचाप (५ वर्ष)"
    ],
    "complaints": [
      "३ दिनों से बुखार",
      "गले में दर्द"
    ],
    "findings": [
      "पेट नरम और दर्द रहित",
      "गला लाल व सूजा हुआ"
    ],
    "observations": [
      "हल्का पीलापन मौजूद"
    ],
    "diagnosis": [
      "तीव्र ग्रसनीशोथ (Acute Pharyngitis)",
      "टाइप २ मधुमेह"
    ],
    "advice": [
      "गुनगुना पानी पिएं",
      "ठंडी चीजों से परहेज करें",
      "दिन में दो बार नमक के पानी से गरारे करें"
    ],
    "instructions": [
      "दवाइयां भोजन के बाद लें",
      "तले-भुने भोजन से परहेज करें"
    ],
    "summary": "मरीज गले में खराश और बुखार के लक्षणों के साथ उपस्थित हुआ।",
    "medicines": [
      {
        "drug_name": "TAB. AUGMENTIN 625MG",
        "type": "TAB",
        "dosage": "1",
        "frequency": "1-0-1 (BD)",
        "duration": "5 Days",
        "timing": "भोजन के बाद",
        "instructions": "भोजन के बाद लें"
      }
    ]
  }
}
```

---

## 3. Medical Safety & Field Translation Rules

| Field / Section | Translation Policy | Reason / Requirement |
| :--- | :--- | :--- |
| **Drug / Medicine Name** | **KEEP IN ENGLISH** | Safety standard: Pharmacy dispense verification must always match chemical/brand packaging. |
| **Composition / Salt Name** | **KEEP IN ENGLISH** | Avoids chemical misinterpretation. |
| **Frequency Codes (`OD`, `BD`, `TDS`, `1-0-1`)** | **KEEP IN STANDARD FORMAT** | Universal medical notation. |
| **Dosage & Units (`500mg`, `5ml`, `1 tab`)** | **KEEP IN ENGLISH NUMERICAL** | Prevents dosing errors. |
| **Lab Test / Investigation Names** | **KEEP IN ENGLISH** | Diagnostic lab machine test matching (e.g., `CBC`, `HbA1c`, `Lipid Profile`). |
| **Patient Instructions / Timing** | **TRANSLATE** | "After Food" -> "भोजन के बाद", "Before Sleep" -> "सोने से पहले", etc. |
| **Clinical Findings & Medical History** | **TRANSLATE** | Enhances patient understanding. |
| **Complaints, Advice & Lifestyle Recommendations** | **TRANSLATE** | Critical for patient compliance at home. |
| **Prescription Section Headers** | **TRANSLATED BY FRONTEND** | Frontend automatically renders localized headers ("चिकित्सा इतिहास", "निष्कर्ष", "निदान", "सलाह", "निर्देश", etc.). |

---

## 4. Summary of Requirements for Backend Team

1. **Snake_Case & CamelCase Compatibility**:
   - Ensure the translation service accepts arrays of strings under `medical_history`, `complaints`, `findings`, `observations`, `diagnosis`, `advice`, `instructions`, `summary` (and/or camelCase equivalents).
2. **Deterministic Response Timing**:
   - Keep latency for `POST /apiV1/prescription/rx-preview-translate/` under 1.5 seconds so UI preview rendering remains instantaneous.
3. **Fallback Graceful Handling**:
   - If a specific sentence or terminology cannot be translated with high confidence, return the original English string rather than returning an error or blank string.
