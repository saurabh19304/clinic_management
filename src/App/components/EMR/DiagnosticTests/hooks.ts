// Diagnostic Tests Custom Hooks
import { useState, useEffect, useCallback, useRef } from 'react';
import { fetchDiagnosticTestsOnSectionOpen, saveDiagnosticTestsSectionState } from './api';
import { DiagnosticTestsData, SelectedDiagnosticTest, DiagnosticTest, PreparationRequirements } from './types';

export const useDiagnosticTestsSection = (
  doctorId: string,
  patientId: string,
  appointmentId: string,
  isOpen: boolean,
  previousSectionsData?: any
) => {
  const [availableTests, setAvailableTests] = useState<DiagnosticTest[]>([]);
  const [selectedTests, setSelectedTests] = useState<SelectedDiagnosticTest[]>([]);
  const [preparationRequirements, setPreparationRequirements] = useState<Record<string, PreparationRequirements>>({});
  const [schedulingNotes, setSchedulingNotes] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (isOpen && doctorId) {
      const loadData = async () => {
        setIsLoading(true);
        setError(null);
        try {
          const response = await fetchDiagnosticTestsOnSectionOpen(doctorId, {
            patient_id: patientId,
            appointment_id: appointmentId,
            previous_sections_data: previousSectionsData,
          });
          setAvailableTests(response.data.available_tests);
          setPreparationRequirements(response.data.preparation_requirements);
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
    availableTests,
    selectedTests,
    preparationRequirements,
    schedulingNotes,
    isLoading,
    error,
    setSelectedTests,
    setSchedulingNotes,
  };
};

export const useDiagnosticTestsAutoSave = (
  doctorId: string,
  data: DiagnosticTestsData,
  appointmentId: string,
  patientId: string
) => {
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<Error | null>(null);

  const debouncedSave = useDebounce(async (dataToSave: DiagnosticTestsData) => {
    if (!doctorId || !appointmentId) return;
    setIsSaving(true);
    setSaveError(null);
    try {
      await saveDiagnosticTestsSectionState(doctorId, {
        appointment_id: appointmentId,
        patient_id: patientId,
        diagnostic_tests_data: dataToSave,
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
