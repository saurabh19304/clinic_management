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

  // Capture previousSectionsData snapshot the moment the section opens so that
  // subsequent parent re-renders (which produce new object references) do not
  // retrigger the expensive suggestions API call.
  const snapshotRef = useRef<any>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    // Section just opened — capture the snapshot and fetch suggestions once.
    if (isOpen && !wasOpenRef.current) {
      wasOpenRef.current = true;
      snapshotRef.current = previousSectionsData;

      if (doctorId && previousSectionsData?.diagnosis) {
        const loadSuggestions = async () => {
          setIsLoading(true);
          setError(null);
          try {
            const snap = snapshotRef.current;
            const response = await fetchMedicineSuggestions(doctorId, {
              patient_id: patientId,
              appointment_id: appointmentId,
              diagnosis: snap.diagnosis?.final_diagnoses || [],
              findings: snap.findings?.selectedFindings || snap.findings?.selected_findings || [],
              complaints: Array.isArray(snap.complaints) ? snap.complaints.map((c: any) => typeof c === 'string' ? c : (c?.label || c?.name || c?.symptomes || '')) : [],
              medical_history: Array.isArray(snap.medicalHistory) ? snap.medicalHistory.map((m: any) => typeof m === 'string' ? m : (m?.label || m?.name || m?.medicalHistory || '')) : [],
              patient_context: {
                age: Number(snap?.patientAge || snap?.age || 0),
                gender: String(snap?.patientGender || snap?.gender || 'unknown'),
                allergies: snap?.medicalHistory?.allergies || snap?.patientContext?.allergies || snap?.patient_context?.allergies || [],
                current_medications: snap?.medicalHistory?.current_medications || snap?.patientContext?.current_medications || snap?.patient_context?.current_medications || [],
              },
              vital_signs: snap.vitalSigns?.values || {},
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
    }

    // Section closed — reset so the next open fetches fresh suggestions.
    if (!isOpen && wasOpenRef.current) {
      wasOpenRef.current = false;
      snapshotRef.current = null;
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, doctorId, patientId, appointmentId]);

  // Check drug interactions when selected medicines change
  useEffect(() => {
    if (selectedMedicines.length > 1 && doctorId) {
      const checkInteractions = async () => {
        try {
          const snap = snapshotRef.current;
          const response = await checkDrugInteractions(doctorId, {
            medicines: selectedMedicines.map((m) => ({ id: m.id, label: m.label })),
            patient_context: {
              age: Number(snap?.patientAge || snap?.age || 0),
              allergies: snap?.medicalHistory?.allergies || snap?.patientContext?.allergies || snap?.patient_context?.allergies || [],
            },
          });
          setDrugInteractions(response.data.interactions);
        } catch (err) {
          console.error('Error checking interactions:', err);
        }
      };
      checkInteractions();
    }
  }, [selectedMedicines, doctorId]);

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

  // Prevent auto-save from firing on the initial mount before the user has
  // made any changes inside the Medicines section.
  const hasInteractedRef = useRef(false);

  const lastSavedPayloadRef = useRef<string>('');

  const debouncedSave = useDebouncedCallback(async (dataToSave: MedicinesData) => {
    if (!doctorId || !appointmentId) return;
    const serialized = JSON.stringify(dataToSave);
    if (lastSavedPayloadRef.current === serialized) return;
    lastSavedPayloadRef.current = serialized;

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
  }, 1500);

  const dataString = JSON.stringify(data);
  useEffect(() => {
    // Skip the very first run (page/component mount).
    if (!hasInteractedRef.current) {
      hasInteractedRef.current = true;
      return;
    }
    debouncedSave(JSON.parse(dataString));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dataString, debouncedSave]);

  return { lastSaved, isSaving, saveError };
};

