// Diagnosis Custom Hooks
import { useState, useEffect, useCallback, useRef } from 'react';
import { fetchDiagnosisOnSectionOpen, saveDiagnosisSectionState } from './api';
import {
  DiagnosisData,
  SelectedDiagnosis,
  MLDiagnosisSuggestion,
  DifferentialDiagnosis,
  ICD10Code,
  DiagnosisGroup,
} from './types';

export const useDiagnosisSection = (
  doctorId: string,
  patientId: string,
  appointmentId: string,
  isOpen: boolean,
  previousSectionsData?: any
) => {
  const [mlSuggestions, setMlSuggestions] = useState<MLDiagnosisSuggestion[]>([]);
  const [differentialAnalysis, setDifferentialAnalysis] = useState<DifferentialDiagnosis[]>([]);
  const [icd10Codes, setIcd10Codes] = useState<ICD10Code[]>([]);
  const [diagnosisGroups, setDiagnosisGroups] = useState<DiagnosisGroup[]>([]);
  const [primaryDiagnosis, setPrimaryDiagnosis] = useState<SelectedDiagnosis | undefined>();
  const [differentialDiagnoses, setDifferentialDiagnoses] = useState<SelectedDiagnosis[]>([]);
  const [finalDiagnoses, setFinalDiagnoses] = useState<SelectedDiagnosis[]>([]);
  const [notes, setNotes] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (isOpen && doctorId) {
      const loadData = async () => {
        setIsLoading(true);
        setError(null);
        try {
          const response = await fetchDiagnosisOnSectionOpen(doctorId, {
            patient_id: patientId,
            appointment_id: appointmentId,
            previous_sections_data: previousSectionsData,
          });
          setMlSuggestions(response.data.ml_suggestions);
          setDifferentialAnalysis(response.data.differential_analysis);
          setIcd10Codes(response.data.icd10_codes);
          setDiagnosisGroups(response.data.diagnosis_groups);
        } catch (err) {
          setError(err as Error);
        } finally {
          setIsLoading(false);
        }
      };
      loadData();
    }
  }, [isOpen, doctorId, patientId, appointmentId, previousSectionsData]);

  return {
    mlSuggestions,
    differentialAnalysis,
    icd10Codes,
    diagnosisGroups,
    primaryDiagnosis,
    differentialDiagnoses,
    finalDiagnoses,
    notes,
    isLoading,
    error,
    setPrimaryDiagnosis,
    setDifferentialDiagnoses,
    setFinalDiagnoses,
    setNotes,
  };
};

export const useDiagnosisAutoSave = (
  doctorId: string,
  data: DiagnosisData,
  appointmentId: string,
  patientId: string
) => {
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<Error | null>(null);

  const debouncedSave = useDebounce(async (dataToSave: DiagnosisData) => {
    if (!doctorId || !appointmentId) return;
    setIsSaving(true);
    setSaveError(null);
    try {
      await saveDiagnosisSectionState(doctorId, {
        appointment_id: appointmentId,
        patient_id: patientId,
        diagnosis_data: dataToSave,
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

function useDebounce<T extends (...args: any[]) => any>(callback: T, delay: number) {
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  return useCallback(
    (...args: Parameters<T>) => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => callback(...args), delay);
    },
    [callback, delay]
  );
}
