// CategoryModal.tsx - Uses the existing AddNewQuestionModal for all 9 categories
import React from 'react';
// @ts-ignore
import AddNewQuestionModal from '../../../../component/MedicalHistoryModal';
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
  surgical_history: 'surgicalHistory',
  family_history: 'familyHistory',
  lifestyle: 'lifestyle',
  risk_factors: 'riskFactor',
  allergies: 'allergies',
  procedures: 'procedure',
  other_history: 'other',
  custom_questions: 'custom',
};

// Some chips inside the open panel have their own dedicated detail modals.
// This map covers chip-level opens (e.g. clicking "T2DM" chip to edit details).
export type ChipModalType = 't2dm' | 'hypertension' | 'allergic' | 'drinking_water' | 'diabetes_mellitus' | 'stomach_pain' | null;

interface CategoryModalProps {
  /** Which category button was clicked  (null = closed) */
  category: { id: string; label: string } | null;
  onSave: (data: any, categoryId: string) => void;
  onClose: () => void;
  /** Optional: backend-driven category list passed to AddNewQuestionModal */
  categories?: any[];
  /** Optional: search handler for AddNewQuestionModal */
  onSearch: (query: string, modalKey?: string) => Promise<Array<{ id: string; name: string }>>;
  doctorId?: string | number;
  patientId?: string | number;
  selectedSymptoms?: any[];
  selectedDiagnosis?: any[];
  onCategorySelect?: (categoryKey: string) => void;
}

/** Chip-level detail modals (opened when editing an existing chip, not from category button) */
interface ChipDetailModalProps {
  modalType: ChipModalType;
  initialValues?: any;
  onSave: (data: any) => void;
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
  category, onSave, onClose, categories, onSearch, onCategorySelect, doctorId, patientId, selectedSymptoms, selectedDiagnosis
}) => {
  if (!category) return null;

  const initialCategory = CATEGORY_KEY_MAP[category.id] ?? 'custom';

  const handleSubmit = (payload: any) => {
    // Normalise payload to { label, ...rest }
    let label;
    
    if (category.id === 'other_history') {
      // For "Other Medical History", use the custom values entered by user
      const otherValues = [];
      if (payload.hospitalizationValue?.trim()) {
        otherValues.push(`Hospitalization: ${payload.hospitalizationValue.trim()}`);
      }
      if (payload.medicalHistoryValue?.trim()) {
        otherValues.push(`Medical History: ${payload.medicalHistoryValue.trim()}`);
      }
      label = otherValues.length > 0 ? otherValues.join(', ') : category.label;
    } else {
      label =
        payload.questionText ||
        payload.question ||
        (payload.selectedItems?.length ? payload.selectedItems.join(', ') : null) ||
        category.label;
    }

    return onSave({ ...payload, label }, category.id);
  };

  return (
    <AddNewQuestionModal
      open={true}
      onClose={onClose}
      onSubmit={handleSubmit}
      onSearch={onSearch}
      doctorId={doctorId}
      patientId={patientId}
      selectedSymptoms={selectedSymptoms}
      selectedDiagnosis={selectedDiagnosis}
      onCategorySelect={onCategorySelect}
      initialCategory={initialCategory}
      chipLabel=""
      categories={categories ?? null}
      loading={false}
    />
  );
};

export default CategoryModal;
