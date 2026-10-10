// Advice Custom Hooks
import { useState, useEffect, useCallback, useRef } from 'react';
import { useDebouncedCallback } from '../shared/useDebounce';
import { fetchAdviceOnSectionOpen, saveAdviceSectionState } from './api';
import { fetchEMRMLSuggestions } from '../api';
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
          try {
            const mlResponse = await fetchEMRMLSuggestions('advice', doctorId, {
              appointment_id: parseInt(appointmentId),
              selected: previousSectionsData
            });
            if (mlResponse && Array.isArray(mlResponse.suggestions)) {
              setPersonalizedSuggestions(mlResponse.suggestions.map((s: any) => ({
                id: s.id,
                advice: s.label,
                category: s.category || 'general',
                priority: s.metadata?.priority || 'medium',
                reason: s.metadata?.reason || '',
                based_on: s.metadata?.based_on || [],
                confidence: s.confidence || 0,
              })));
            } else {
              setPersonalizedSuggestions(response.data.personalized_suggestions || []);
            }
          } catch (mlErr) {
            console.error("Advice ML fetch error:", mlErr);
            setPersonalizedSuggestions(response.data.personalized_suggestions || []);
          }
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

  const lastSavedPayloadRef = useRef<string>('');

  const debouncedSave = useDebouncedCallback(async (dataToSave: AdviceData) => {
    if (!doctorId || !appointmentId) return;
    const serialized = JSON.stringify(dataToSave);
    if (lastSavedPayloadRef.current === serialized) return;
    lastSavedPayloadRef.current = serialized;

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
  }, 1500);

  const dataString = JSON.stringify(data);
  useEffect(() => {
    debouncedSave(JSON.parse(dataString));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dataString, debouncedSave]);

  return { lastSaved, isSaving, saveError };
};

