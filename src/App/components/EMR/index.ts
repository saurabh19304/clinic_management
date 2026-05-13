// EMR Module - Main exports

export { EMRContainer } from './EMRContainer';
export { default } from './EMRContainer';
export { useEMRState } from './hooks';
export type { EMRState } from './hooks';

// Individual Section Components (exported explicitly to avoid naming conflicts)
export { MedicalHistorySection } from './MedicalHistory/MedicalHistorySection';
export { VitalSignsSection } from './VitalSigns/VitalSignsSection';
export { ComplaintsSection } from './Complaints/ComplaintsSection';
export { FindingsSection } from './Findings/FindingsSection';
export { DiagnosisSection } from './Diagnosis/DiagnosisSection';
export { InvestigationSection } from './Investigation/InvestigationSection';
export { DiagnosticTestsSection } from './DiagnosticTests/DiagnosticTestsSection';
export { MedicinesSection } from './Medicines/MedicinesSection';
export { AdviceSection } from './Advice/AdviceSection';
export { FollowUpSection } from './Followup/FollowUpSection';
export { SummarySection } from './Summary/SummarySection';
