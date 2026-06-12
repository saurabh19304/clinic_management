// Medicines Custom Hooks
import { useState, useEffect, useCallback, useRef } from 'react';
import { useDebouncedCallback } from '../shared/useDebounce';
import {
  fetchMedicineSuggestions,
  saveMedicinesSectionState,
  checkDrugInteractions,
} from './api';
import {
  MedicinesData,
  SelectedMedicine,
  MedicineSuggestion,
  MedicineCombination,
  SafetyAlert,
  DrugInteraction,
} from './types';

export const useMedicinesSection = (
  doctorId: string,
  patientId: string,
  appointmentId: string,
  isOpen: boolean,
  previousSectionsData?: any
) => {
  const [suggestedMedicines, setSuggestedMedicines] = useState<MedicineSuggestion[]>([]);
  const [medicineCombinations, setMedicineCombinations] = useState<MedicineCombination[]>([]);
  const [safetyAlerts, setSafetyAlerts] = useState<SafetyAlert[]>([]);
  const [selectedMedicines, setSelectedMedicines] = useState<SelectedMedicine[]>([]);
  const [drugInteractions, setDrugInteractions] = useState<DrugInteraction[]>([]);
  const [clinicalNotes, setClinicalNotes] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (isOpen && doctorId && previousSectionsData?.diagnosis) {
      const loadSuggestions = async () => {
        setIsLoading(true);
        setError(null);
        try {
          const response = await fetchMedicineSuggestions(doctorId, {
            patient_id: patientId,
            appointment_id: appointmentId,
            diagnosis: previousSectionsData.diagnosis?.final_diagnoses || [],
            findings: previousSectionsData.findings?.selected_findings || [],
            patient_context: {
              age: Number(previousSectionsData?.patientAge || previousSectionsData?.age || 0),
              gender: String(previousSectionsData?.patientGender || previousSectionsData?.gender || 'unknown'),
              allergies: previousSectionsData?.medicalHistory?.allergies || previousSectionsData?.patientContext?.allergies || previousSectionsData?.patient_context?.allergies || [],
              current_medications: previousSectionsData?.medicalHistory?.current_medications || previousSectionsData?.patientContext?.current_medications || previousSectionsData?.patient_context?.current_medications || [],
            },
            vital_signs: previousSectionsData.vitalSigns?.values || {},
          });
          setSuggestedMedicines(response.data.suggested_medicines);
          setMedicineCombinations(response.data.medicine_combinations);
          setSafetyAlerts(response.data.safety_alerts);
        } catch (err) {
          setError(err as Error);
        } finally {
          setIsLoading(false);
        }
      };
      loadSuggestions();
    }
  }, [isOpen, doctorId, patientId, appointmentId, previousSectionsData]);

  // Check drug interactions when selected medicines change
  useEffect(() => {
    if (selectedMedicines.length > 1 && doctorId) {
      const checkInteractions = async () => {
        try {
          const response = await checkDrugInteractions(doctorId, {
            medicines: selectedMedicines.map((m) => ({ id: m.id, label: m.label })),
            patient_context: {
              age: Number(previousSectionsData?.patientAge || previousSectionsData?.age || 0),
              allergies: previousSectionsData?.medicalHistory?.allergies || previousSectionsData?.patientContext?.allergies || previousSectionsData?.patient_context?.allergies || [],
            },
          });
          setDrugInteractions(response.data.interactions);
        } catch (err) {
          console.error('Error checking interactions:', err);
        }
      };
      checkInteractions();
    }
  }, [selectedMedicines, doctorId, previousSectionsData]);

  return {
    suggestedMedicines,
    medicineCombinations,
    safetyAlerts,
    selectedMedicines,
    drugInteractions,
    clinicalNotes,
    isLoading,
    error,
    setSelectedMedicines,
    setClinicalNotes,
  };
};

export const useMedicinesAutoSave = (
  doctorId: string,
  data: MedicinesData,
  appointmentId: string,
  patientId: string
) => {
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<Error | null>(null);

  const debouncedSave = useDebouncedCallback(async (dataToSave: MedicinesData) => {
    if (!doctorId || !appointmentId) return;
    setIsSaving(true);
    setSaveError(null);
    try {
      await saveMedicinesSectionState(doctorId, {
        appointment_id: appointmentId,
        patient_id: patientId,
        medicines_data: dataToSave,
        timestamp: new Date().toISOString(),
      });
      setLastSaved(new Date());
    } catch (err) {
      setSaveError(err as Error);
    } finally {
      setIsSaving(false);
    }
  }, 500);

  useEffect(() => {
    debouncedSave(data);
  }, [data, debouncedSave]);

  return { lastSaved, isSaving, saveError };
};

