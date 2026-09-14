import React from 'react';
// @ts-ignore
import AddNewQuestionModal, { normalizeModalCategoryKey } from '../../../../component/MedicalHistoryModal';
// @ts-ignore
import MedicalHistoryT2DMModal from '../../../../page/PrescriptionModel/components/MedicalHistoryT2DMModal';
// @ts-ignore
import MedicalHistoryHypertensionModal from '../../../../page/PrescriptionModel/components/MedicalHistoryHypertensionModal';
// @ts-ignore
import MedicalHistoryDrinkingWaterModal from '../../../../page/PrescriptionModel/components/MedicalHistoryDrinkingWaterModal';
// @ts-ignore
import MedicalHistoryDiabetesMellitusModal from '../../../../page/PrescriptionModel/components/MedicalHistoryDiabetesMellitusModal';
// @ts-ignore
import MedicalHistoryStomachPainModal from '../../../../page/PrescriptionModel/components/MedicalHistoryStomachPainModal';
// @ts-ignore
import MedicalHistoryAllergicInformationModal from '../../../../page/PrescriptionModel/components/MedicalHistoryAllergicInformationModal';

// Maps the 9 category button IDs → the key expected by AddNewQuestionModal
const CATEGORY_KEY_MAP: Record<string, string> = {
  medical_problems: 'medicalProblems',
  medical_problem: 'medicalProblems',
  medicalproblems: 'medicalProblems',
  medicalproblem: 'medicalProblems',
  medicalProblems: 'medicalProblems',
  surgical_history: 'surgicalHistory',
  surgicalhistory: 'surgicalHistory',
  surgicalHistory: 'surgicalHistory',
  family_history: 'familyHistory',
  familyhistory: 'familyHistory',
  familyHistory: 'familyHistory',
  lifestyle: 'lifestyle',
  risk_factors: 'riskFactor',
  risk_factor: 'riskFactor',
  riskfactors: 'riskFactor',
  riskfactor: 'riskFactor',
  riskFactor: 'riskFactor',
  allergies: 'allergies',
  allergic_information: 'allergies',
  procedure: 'procedure',
  procedures: 'procedure',
  other_history: 'other',
  other_medical_history: 'other',
  other: 'other',
  custom_questions: 'custom',
  custom: 'custom',
};

// Reverse map: modal category key → category ID
export const MODAL_TO_CATEGORY_ID: Record<string, string> = {
  medicalProblems: 'medical_problems',
  medical_problems: 'medical_problems',
  surgicalHistory: 'surgical_history',
  surgical_history: 'surgical_history',
  familyHistory: 'family_history',
  family_history: 'family_history',
  lifestyle: 'lifestyle',
  life_style: 'lifestyle',
  riskFactor: 'risk_factors',
  risk_factors: 'risk_factors',
  allergies: 'allergies',
  allergic_information: 'allergies',
  procedure: 'procedures',
  procedures: 'procedures',
  other: 'other_history',
  other_history: 'other_history',
  custom: 'custom_questions',
  custom_questions: 'custom_questions',
};

export type ChipModalType = 't2dm' | 'hypertension' | 'allergic' | 'drinking_water' | 'diabetes_mellitus' | 'stomach_pain' | null;

interface CategoryModalProps {
  category: { id: string; label: string } | null;
  onSave: (_data: any, _categoryId: string) => void;
  onClose: () => void;
  categories?: any[];
  initialCategory?: string; // Optional override
  chipLabel?: string;       // Matches AddNewQuestionModal usage in main file
  onSearch: (_query: string, _modalKey?: string) => Promise<any>;
  onCategorySelect: (_modalKey: string, _category: any) => void;
  doctorId: any;
  branchId?: any;           // ✅ ADDED: Optional branchId
  questionId?: any;         // ✅ ADDED: Optional questionId (for editing existing questions)
  patientId: any;
  selectedSymptoms: any;
  selectedDiagnosis: any;
  previewItems?: any[];
  onRemoveChip?: (_chip: any) => void;
}

interface ChipDetailModalProps {
  modalType: ChipModalType;
  initialValues?: any;
  onSave: (_data: any) => void;
  onDelete: () => void;
  onClose: () => void;
}

export const ChipDetailModal: React.FC<ChipDetailModalProps> = ({
  modalType, initialValues, onSave, onDelete, onClose,
}) => {
  const open = !!modalType;
  switch (modalType) {
    case 't2dm':
      return <MedicalHistoryT2DMModal open={open} onClose={onClose} initialValues={initialValues} onSave={onSave} onDelete={onDelete} />;
    case 'hypertension':
      return <MedicalHistoryHypertensionModal open={open} onClose={onClose} initialValues={initialValues} onSave={onSave} onDelete={onDelete} />;
    case 'allergic':
      return <MedicalHistoryAllergicInformationModal open={open} onClose={onClose} initialValues={initialValues} onSave={onSave} onDelete={onDelete} />;
    case 'drinking_water':
      return <MedicalHistoryDrinkingWaterModal open={open} onClose={onClose} initialValues={initialValues} onSave={onSave} onDelete={onDelete} />;
    case 'diabetes_mellitus':
      return <MedicalHistoryDiabetesMellitusModal open={open} onClose={onClose} initialValues={initialValues} onSave={onSave} onDelete={onDelete} />;
    case 'stomach_pain':
      return <MedicalHistoryStomachPainModal open={open} onClose={onClose} initialValues={initialValues} onSave={onSave} onDelete={onDelete} />;
    default:
      return null;
  }
};

/** Category-level modal: opened when clicking a category button (+) */
export const CategoryModal: React.FC<CategoryModalProps> = ({
  category,
  onSave,
  onClose,
  categories,
  initialCategory: propInitialCategory,
  chipLabel,
  onSearch,
  onCategorySelect,
  doctorId,
  branchId,       // ✅ ADDED
  questionId,     // ✅ ADDED
  patientId,
  selectedSymptoms,
  selectedDiagnosis,
  previewItems,
  onRemoveChip,
}) => {
  if (!category) return null;

  const normalizedKey = normalizeModalCategoryKey(category.id);
  const initialCategory = propInitialCategory || CATEGORY_KEY_MAP[category.id] || CATEGORY_KEY_MAP[normalizedKey] || normalizedKey || 'medicalProblems';

  const handleSubmit = async (payload: any) => {
    if (payload?.bulkSubmissions && Array.isArray(payload.bulkSubmissions) && payload.bulkSubmissions.length > 0) {
      for (const item of payload.bulkSubmissions) {
        const subPayload = item.payload;
        const subCatId = item.categoryId;
        let label;

        if (subPayload?.category === 'custom' || subCatId === 'custom_questions') {
          label = subPayload.label || subPayload.name || subPayload.question || subPayload.questionText || 'Custom Medical History';
        } else if (subCatId === 'other_history') {
          const otherValues = [];
          if (subPayload.hospitalizationValue?.trim()) {
            otherValues.push(`Hospitalization: ${subPayload.hospitalizationValue.trim()}`);
          }
          if (subPayload.medicalHistoryValue?.trim()) {
            otherValues.push(`Other Medical History: ${subPayload.medicalHistoryValue.trim()}`);
          }
          subPayload.selectedItems = otherValues.length > 0 ? otherValues : (subPayload.selectedItems || []);
          label = otherValues.length > 0 ? otherValues.join(', ') : 'Other Medical History';
        } else if (subPayload.displayLabel) {
          label = subPayload.displayLabel;
        } else if (subPayload.label) {
          label = subPayload.label;
        } else if (subPayload.selectedItems && Array.isArray(subPayload.selectedItems) && subPayload.selectedItems.length > 0) {
          label = subPayload.selectedItems.join(', ');
        } else {
          label = subPayload.questionText || subPayload.question || subCatId;
        }

        await onSave({ ...subPayload, label, displayLabel: label }, subCatId);
      }
      return;
    }

    const modalCatKey = payload?.category || payload?.selectedCategory;
    const resolvedCatId = (modalCatKey && MODAL_TO_CATEGORY_ID[modalCatKey]) 
      ? MODAL_TO_CATEGORY_ID[modalCatKey] 
      : category.id;

    const targetCategoryId = (payload?.category === 'custom' || payload?.category_id === 'custom_questions') 
      ? 'custom_questions' 
      : resolvedCatId;

    let label;

    if (payload?.category === 'custom' || payload?.category_id === 'custom_questions') {
      label = payload.label || payload.name || payload.question || payload.questionText || 'Custom Medical History';
    } else if (category.id === 'other_history' || targetCategoryId === 'other_history') {
      const otherValues = [];
      if (payload.hospitalizationValue?.trim()) {
        otherValues.push(`Hospitalization: ${payload.hospitalizationValue.trim()}`);
      }
      if (payload.medicalHistoryValue?.trim()) {
        otherValues.push(`Other Medical History: ${payload.medicalHistoryValue.trim()}`);
      }
      payload.selectedItems = otherValues.length > 0 ? otherValues : (payload.selectedItems || []);
      label = otherValues.length > 0 ? otherValues.join(', ') : category.label;
    } else if (payload.displayLabel) {
      label = payload.displayLabel;
    } else if (payload.label) {
      label = payload.label;
    } else if (payload.selectedItems && Array.isArray(payload.selectedItems) && payload.selectedItems.length > 0) {
      label = payload.selectedItems.join(', ');
    } else {
      label =
        payload.questionText ||
        payload.question ||
        category.label;
    }

    return onSave({ ...payload, label, displayLabel: label }, targetCategoryId);
  };

  return (
    <AddNewQuestionModal
      open={true}
      onClose={onClose}
      onSubmit={handleSubmit}
      initialCategory={initialCategory}
      chipLabel={chipLabel}
      categories={categories ?? null}
      onSearch={onSearch}
      onCategorySelect={onCategorySelect}
      doctorId={doctorId}
      branchId={branchId}       // ✅ ADDED: Passed down to modal
      questionId={questionId}   // ✅ ADDED: Passed down to modal
      patientId={patientId}
      selectedSymptoms={selectedSymptoms}
      selectedDiagnosis={selectedDiagnosis}
      previewItems={previewItems}
      onRemoveChip={onRemoveChip}
    />
  );
};

export default CategoryModal;