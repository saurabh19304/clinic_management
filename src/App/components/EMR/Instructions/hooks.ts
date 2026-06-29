// Instructions Custom Hooks
import { useState, useEffect, useCallback } from 'react';
import { useDebouncedCallback } from '../shared/useDebounce';
import { fetchInstructionOnSectionOpen, saveInstructionSectionState } from './api';
import { fetchEMRMLSuggestions } from '../api';
import { InstructionData, SelectedInstruction, InstructionItem, PersonalizedInstructionSuggestion } from './types';

export const useInstructionSection = (
  doctorId: string,
  patientId: string,
  appointmentId: string,
  isOpen: boolean,
  previousSectionsData?: any
) => {
  const [instructionCategories, setInstructionCategories] = useState<Record<string, InstructionItem[]>>({});
  const [selectedInstructions, setSelectedInstructions] = useState<SelectedInstruction[]>([]);
  const [personalizedSuggestions, setPersonalizedSuggestions] = useState<PersonalizedInstructionSuggestion[]>([]);
  const [clinicalNotes, setClinicalNotes] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (isOpen && doctorId) {
      const loadData = async () => {
        setIsLoading(true);
        setError(null);
        try {
          const response = await fetchInstructionOnSectionOpen(doctorId, {
            patient_id: patientId,
            appointment_id: appointmentId,
            previous_sections_data: previousSectionsData,
          });
          setInstructionCategories(response.data.instruction_categories || {});
          
          try {
            const mlResponse = await fetchEMRMLSuggestions('instructions', doctorId, {
              appointment_id: parseInt(appointmentId),
              selected: previousSectionsData
            });
            if (mlResponse && Array.isArray(mlResponse.suggestions)) {
              setPersonalizedSuggestions(mlResponse.suggestions.map((s: any) => ({
                id: s.id,
                instruction: s.label,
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
            console.error("Instructions ML fetch error:", mlErr);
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
    instructionCategories,
    selectedInstructions,
    personalizedSuggestions,
    clinicalNotes,
    isLoading,
    error,
    setSelectedInstructions,
    setClinicalNotes,
  };
};

export const useInstructionAutoSave = (
  doctorId: string,
  data: InstructionData,
  appointmentId: string,
  patientId: string
) => {
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<Error | null>(null);

  const debouncedSave = useDebouncedCallback(async (dataToSave: InstructionData) => {
    if (!doctorId || !appointmentId) return;
    setIsSaving(true);
    setSaveError(null);
    try {
      await saveInstructionSectionState(doctorId, {
        appointment_id: appointmentId,
        patient_id: patientId,
        instruction_data: dataToSave,
        timestamp: new Date().toISOString(),
      });
      setLastSaved(new Date());
    } catch (err) {
      setSaveError(err as Error);
    } finally {
      setIsSaving(false);
    }
  }, 500);

  const dataString = JSON.stringify(data);
  useEffect(() => {
    debouncedSave(JSON.parse(dataString));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dataString, debouncedSave]);

  return { lastSaved, isSaving, saveError };
};
