import { message } from 'antd';

/**
 * Validates a section of the prescription form
 * @param {string} section - The section ID to validate
 * @param {object} formState - The current form state
 * @returns {boolean} - Whether the section is valid
 */
export const validateSection = (section, formState) => {
  const {
    summaryField,
    observationField, 
    diagnosisField, 
    symptomFieldValue,
    prescription,
    selectedDate,
    selectedFollowUp,
    days,
    adviceField,
    instructionField
  } = formState;

  // Validate individual sections based on their ID
  if (section === 'clinic-notes') {
    if (summaryField) {
      message.error("You have unsaved summary!");
      return false;
    } else if (observationField) {
      message.error("You have unsaved observation!");
      return false;
    } else if (diagnosisField) {
      message.error("You have unsaved diagnosis!");
      return false;
    } else if (symptomFieldValue) {
      message.error("You have unsaved symptom!");
      return false;
    }
  } else if (section === 'medicines') {
    if (!prescription || prescription.length === 0) {
      message.error("Prescribe at least one medicine!");
      return false;
    }
    for (let i = 0; i < prescription.length; i++) {
      const med = prescription[i];
      const medName = med.drug_name ? `"${med.drug_name}"` : `Medicine #${i + 1}`;
      if (!med.drug_name || !String(med.drug_name).trim()) {
        message.error(`Drug name is required for Medicine #${i + 1}!`);
        return false;
      }
      if (!med.type || !String(med.type).trim() || med.type === '-') {
        message.error(`Drug type is required for ${medName}!`);
        return false;
      }
      const freq = med.frequency || med.dosage_frequency;
      if (!freq || String(freq).trim() === '' || String(freq).trim() === '-' || String(freq).trim() === '–' || String(freq).trim() === '—') {
        message.error(`Dosage frequency is required for ${medName}!`);
        return false;
      }
      if (/[-–—]{2,}/.test(String(freq))) {
        message.error(`Multiple dashes are not allowed in dosage frequency for ${medName}!`);
        return false;
      }
      const intake = med.Intake || med.instructions || med.intake;
      if (!intake || String(intake).trim() === '' || String(intake).trim() === '-') {
        message.error(`Instruction / Intake is required for ${medName}!`);
        return false;
      }
      const durNum = med.durationNumber;
      if (durNum === undefined || durNum === null || String(durNum).trim() === '' || String(durNum).trim() === '-' || Number(durNum) <= 0) {
        message.error(`Duration number is required for ${medName}!`);
        return false;
      }
      const durType = med.durationType || med.duration;
      if (!durType || String(durType).trim() === '' || String(durType).trim() === '-' || /^\d+$/.test(String(durType).trim())) {
        message.error(`Duration type (Daily/Weekly/Monthly) is required for ${medName}!`);
        return false;
      }
    }
  } else if (section === 'follow-up') {
    if (!selectedDate && selectedFollowUp === -1) {
      message.error("Schedule next follow-up!");
      return false;
    } else if (adviceField) {
      message.error("You have unsaved advice!");
      return false;
    } else if (instructionField) {
      message.error("You have unsaved instruction!");
      return false;
    }
  }
  return true;
};

/**
 * Validates all sections at once
 * @param {object} formState - The current form state
 * @returns {boolean} - Whether all sections are valid
 */
export const validateAllSections = (formState) => {
  return (
    validateSection('clinic-notes', formState) && 
    validateSection('medicines', formState) && 
    validateSection('follow-up', formState)
  );
};

/**
 * For backwards compatibility with the old step-based approach
 * @param {number} currentStep - The current step
 * @param {object} formState - The current form state
 * @returns {boolean} - Whether the current step is valid
 */
export const validateStep = (currentStep, formState) => {
  const {prescription, selectedDate, days, adviceField, instructionField} = formState;
  
  if (currentStep === 0) {
    return validateSection('clinic-notes', formState);
  } else if (currentStep === 1) {
    if (prescription.length === 0) {
      message.error("Prescribe at least one medicine!");
      return false;
    }
    return true;
  } else if (currentStep === 2) {
    if (!selectedDate && !days) {
      message.error("Schedule next follow-up!");
      return false;
    } else if (adviceField) {
      message.error("You have unsaved advice!");
      return false;
    } else if (instructionField) {
      message.error("You have unsaved instruction!");
      return false;
    }
    return true;
  }
  return true;
};
