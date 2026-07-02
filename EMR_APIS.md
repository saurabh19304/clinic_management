# EMR Sections and Currently Used APIs

This document lists the 11 primary EMR sections and the backend APIs they interact with in the WellDone Health Clinic Platform.

## 1. Medical History
**Service:** `src/App/services/medicalHistoryService.js`

- **Get Meta Configuration:** `GET /apiV1/medical-history-config/{doctorId}/meta`
- **Get Most Used Items:** `GET /apiV1/medical-history-config/{doctorId}/most-used`
- **Search Items:** `POST /apiV1/medical-history/search/`
- **Manage Items:** `POST /apiV1/medical-history/items/` | `PUT /apiV1/medical-history/items/{id}/` | `DELETE /apiV1/medical-history/items/{id}/`

## 2. Vital Sign
**Service:** `src/App/services/patientVitalsService.js`

- **Get Patient Vitals:** `GET /apiV1/patient/{patientId}/vitals/`
- **Save/Update Vitals:** `PUT /apiV1/patient/{patientId}/vitals/`
- **Get Vitals History (Trends):** `GET /apiV1/patient/{patientId}/vitals/history`
- **Master Vital Signs Catalog:** `GET /apiV1/vital-signs/master-catalog`
- **Doctor Vital Settings:** `GET /apiV1/vital-settings/{doctorId}/` | `PUT /apiV1/vital-settings/{doctorId}/`

## 3. Complaints (Symptoms)
**Service:** `src/App/services/complaints.js`

- **Get Defaults:** `GET /apiV1/complaints/{doctorId}/defaults`
- **Get Most Used:** `GET /apiV1/complaints/{doctorId}/most-used/`
- **Get Categories:** `GET /apiV1/complaints/{doctorId}/categories/`
- **Search Complaints:** `GET /apiV1/complaints/search/`
- **Log Usage:** `POST /apiV1/complaints/usage-log/`
- **Complaint Groups:** `GET /apiV1/complaint-groups/` | `POST /apiV1/complaint-groups/create/`

## 4. Findings
**Service:** `src/App/services/complaints.js`

- **Get Defaults:** `GET /apiV1/findings/{doctorId}/defaults/`
- **Get Most Used:** `GET /apiV1/findings/{doctorId}/most-used/`
- **Get Categories:** `GET /apiV1/findings/{doctorId}/categories/`
- **Search Findings:** `GET /apiV1/findings/{doctorId}/search/`
- **Log Usage:** `POST /apiV1/findings/usage-log/`
- **Finding Groups:** `GET /apiV1/finding-groups/` | `POST /apiV1/finding-groups/create/`

## 5. Diagnosis
**Service:** `src/App/services/complaints.js`

- **Get Defaults:** `GET /apiV1/diagnosis/{doctorId}/defaults`
- **Get Most Used:** `GET /apiV1/diagnosis/{doctorId}/most-used/`
- **Get Categories:** `GET /apiV1/diagnosis/{doctorId}/categories/`
- **Search Diagnosis:** `GET /apiV1/diagnosis/{doctorId}/search/`
- **Diagnosis Tag List:** `GET /apiV1/diagnosis/{doctorId}/tag-list` | `POST /apiV1/diagnosis/{doctorId}/tag-list/`
- **Log Usage:** `POST /apiV1/diagnosis/usage-log/`
- **Diagnosis Groups:** `GET /apiV1/diagnosis-groups/` | `POST /apiV1/diagnosis-groups/create/`

## 6. Medicines
**Service:** `src/App/services/complaints.js`

- **Get Medicine Types:** `GET /apiV1/medicines/types`
- **Get Duration Config:** `GET /apiV1/medicines/duration-config`
- **Get Instructions:** `GET /apiV1/medicines/instructions`
- **Column Configuration:** `GET /apiV1/medicine-column-config/{doctorId}/` | `POST /apiV1/medicine-column-config/{doctorId}/`
- **Doctor Medicine Settings:** `GET /apiV1/doctor-medicine-setting/{doctorId}/full-config`
- **Predictive Usage:** `POST /apiV1/medicines/predict-usage`
- **Medicine Groups:** `GET /apiV1/medicine-groups/` | `POST /apiV1/medicine-groups/create/`

## 7. Investigations
**Service:** `src/App/services/complaints.js`

- **Master Catalog:** `GET /apiV1/investigations/master-catalog`
- **Get Defaults:** `GET /apiV1/investigations/{doctorId}/defaults`
- **Get Most Used:** `GET /apiV1/investigations/{doctorId}/most-used`
- **Search Investigations:** `GET /apiV1/investigations/{doctorId}/search`
- **Patient History:** `GET /apiV1/investigations/patient/{patientId}/history`
- **Save Results:** `POST /apiV1/investigations/results/`
- **Investigation Groups:** `GET /apiV1/investigation-groups/` | `POST /apiV1/investigation-groups/create/`

## 8. Follow up
**Service:** `src/App/services/complaints.js`

- **Follow-up Options:** `GET /apiV1/followup/{doctorId}/options`
- **Validate Follow-up:** `POST /apiV1/followup/validate`
- **Patient Follow-up History:** `GET /apiV1/patient/{patientId}/followup-history`
- **Specialty Defaults:** `GET /apiV1/followup/specialty/{specialty}/defaults`

## 9. Advice
**Service:** `src/App/services/complaints.js`

- **Advice Categories:** `GET /apiV1/advice-instructions/{doctorId}/categories`
- **Advice Catalog:** `GET /apiV1/advice-instructions/{doctorId}/catalog`
- **Search Advice:** `GET /apiV1/advice-instructions/{doctorId}/search`
- **Manage Custom Advice:** `POST /apiV1/advice-instructions/{doctorId}/custom` | `PUT /apiV1/advice-instructions/{doctorId}/custom/{id}` | `DELETE /apiV1/advice-instructions/{doctorId}/custom/{id}`
- **Advice Groups:** `GET /apiV1/advice-groups/` | `POST /apiV1/advice-groups/create/`
- **Patient Advice History:** `GET /apiV1/patient/{patientId}/advice-instructions-history`

## 10. Diagnostic Test
**Service:** `src/App/services/complaints.js`

- **Diagnostic Catalog:** `GET /apiV1/diagnostic-tests/{doctorId}/catalog`
- **Search Tests:** `GET /apiV1/diagnostic-tests/{doctorId}/search`
- **Test Types:** `GET /apiV1/diagnostic-tests/{doctorId}/test-types`
- **Test Groups:** `GET /apiV1/diagnostic-tests/{doctorId}/groups`
- **Track Usage:** `POST /apiV1/diagnostic-tests/{doctorId}/usage`
- **Patient Diagnostic History:** `GET /apiV1/patient/{patientId}/diagnostic-tests-history`

## 11. Prescription & Drafts (Core Flow)
**Service:** `src/App/services/prescriptionDraft.js` & `src/App/page/PrescriptionModel/index.js`

- **Create/Save Prescription:** `POST /apiV1/prescription/`
- **Get Prescriptions List:** `GET /apiV1/prescription/`
- **Get Prescription Details:** `GET /apiV1/prescription/{id}/`
- **Prescription Drafts:** `GET /apiV1/prescription-draft/` | `POST /apiV1/prescription-draft/` | `PUT /apiV1/prescription-draft/{id}/`
- **EMR Settings:** `GET /apiV1/emr-settings/{doctorId}/`
