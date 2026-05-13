// Advice Custom Hooks
import { useState, useEffect, useCallback, useRef } from 'react';
import { fetchAdviceOnSectionOpen, saveAdviceSectionState } from './api';
import { AdviceData, SelectedAdvice, AdviceItem, PersonalizedSuggestion } from './types';

export const useAdviceSection = (
  doctorId: string,
  patientId: string,
  appointmentId: string,
  isOpen: boolean,
  previousSectionsData?: any
) => {
  const [adviceCategories, setAdviceCategories] = useState<Record<string, AdviceItem[]>>({});
  const [selectedAdvice, setSelectedAdvice] = useState<SelectedAdvice[]>([]);
  const [personalizedSuggestions, setPersonalizedSuggestions] = useState<PersonalizedSuggestion[]>([]);
  const [followUpInstructions, setFollowUpInstructions] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (isOpen && doctorId) {
      const loadData = async () => {
        setIsLoading(true);
        setError(null);
        try {
          const response = await fetchAdviceOnSectionOpen(doctorId, {
            patient_id: patientId,
            appointment_id: appointmentId,
            previous_sections_data: previousSectionsData,
          });
          setAdviceCategories(response.data.advice_categories);
          setPersonalizedSuggestions(response.data.personalized_suggestions);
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
    adviceCategories,
    selectedAdvice,
    personalizedSuggestions,
    followUpInstructions,
    isLoading,
    error,
    setSelectedAdvice,
    setFollowUpInstructions,
  };
};

export const useAdviceAutoSave = (
  doctorId: string,
  data: AdviceData,
  appointmentId: string,
  patientId: string
) => {
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<Error | null>(null);

  const debouncedSave = useDebounce(async (dataToSave: AdviceData) => {
    if (!doctorId || !appointmentId) return;
    setIsSaving(true);
    setSaveError(null);
    try {
      await saveAdviceSectionState(doctorId, {
        appointment_id: appointmentId,
        patient_id: patientId,
        advice_data: dataToSave,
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
