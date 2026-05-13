// Investigation Custom Hooks
import { useState, useEffect, useCallback, useRef } from 'react';
import { fetchInvestigationsOnSectionOpen, saveInvestigationsSectionState } from './api';
import { InvestigationData, SelectedInvestigation, InvestigationCategory, MLInvestigationSuggestion } from './types';

export const useInvestigationSection = (
  doctorId: string,
  patientId: string,
  appointmentId: string,
  isOpen: boolean,
  previousSectionsData?: any
) => {
  const [categories, setCategories] = useState<InvestigationCategory[]>([]);
  const [selectedInvestigations, setSelectedInvestigations] = useState<SelectedInvestigation[]>([]);
  const [mlSuggestions, setMlSuggestions] = useState<MLInvestigationSuggestion[]>([]);
  const [costEstimates, setCostEstimates] = useState<Record<string, string>>({});
  const [clinicalNotes, setClinicalNotes] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (isOpen && doctorId) {
      const loadData = async () => {
        setIsLoading(true);
        setError(null);
        try {
          const response = await fetchInvestigationsOnSectionOpen(doctorId, {
            patient_id: patientId,
            appointment_id: appointmentId,
            previous_sections_data: previousSectionsData,
          });
          setCategories(response.data.categories);
          setMlSuggestions(response.data.ml_suggestions);
          setCostEstimates(response.data.cost_estimates);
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
    categories,
    selectedInvestigations,
    mlSuggestions,
    costEstimates,
    clinicalNotes,
    isLoading,
    error,
    setSelectedInvestigations,
    setClinicalNotes,
  };
};

export const useInvestigationAutoSave = (
  doctorId: string,
  data: InvestigationData,
  appointmentId: string,
  patientId: string
) => {
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<Error | null>(null);

  const debouncedSave = useDebounce(async (dataToSave: InvestigationData) => {
    if (!doctorId || !appointmentId) return;
    setIsSaving(true);
    setSaveError(null);
    try {
      await saveInvestigationsSectionState(doctorId, {
        appointment_id: appointmentId,
        patient_id: patientId,
        investigation_data: dataToSave,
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
