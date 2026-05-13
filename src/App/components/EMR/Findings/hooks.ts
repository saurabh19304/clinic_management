// Findings Custom Hooks
import { useState, useEffect, useCallback, useRef } from 'react';
import { fetchFindingsOnSectionOpen, saveFindingsSectionState } from './api';
import {
  FindingsData,
  SelectedFinding,
  BodySystem,
  MLFindingSuggestion,
  ExaminationFocus,
  AbnormalFindingSummary,
} from './types';

export const useFindingsSection = (
  doctorId: string,
  patientId: string,
  appointmentId: string,
  isOpen: boolean,
  previousSectionsData?: any
) => {
  const [bodySystems, setBodySystems] = useState<BodySystem[]>([]);
  const [selectedFindings, setSelectedFindings] = useState<SelectedFinding[]>([]);
  const [mlSuggestions, setMlSuggestions] = useState<MLFindingSuggestion[]>([]);
  const [examinationFocus, setExaminationFocus] = useState<ExaminationFocus | null>(null);
  const [abnormalSummary, setAbnormalSummary] = useState<AbnormalFindingSummary[]>([]);
  const [generalAppearance, setGeneralAppearance] = useState('');
  const [examinationNotes, setExaminationNotes] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (isOpen && doctorId) {
      const loadData = async () => {
        setIsLoading(true);
        setError(null);
        try {
          const response = await fetchFindingsOnSectionOpen(doctorId, {
            patient_id: patientId,
            appointment_id: appointmentId,
            previous_sections_data: previousSectionsData,
          });
          setBodySystems(response.data.body_systems);
          setMlSuggestions(response.data.ml_suggestions);
          setExaminationFocus(response.data.examination_focus);
          setAbnormalSummary(response.data.abnormal_summary);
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
    bodySystems,
    selectedFindings,
    mlSuggestions,
    examinationFocus,
    abnormalSummary,
    generalAppearance,
    examinationNotes,
    isLoading,
    error,
    setSelectedFindings,
    setGeneralAppearance,
    setExaminationNotes,
  };
};

export const useFindingsAutoSave = (
  doctorId: string,
  data: FindingsData,
  appointmentId: string,
  patientId: string
) => {
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<Error | null>(null);

  const debouncedSave = useDebounce(async (dataToSave: FindingsData) => {
    if (!doctorId || !appointmentId) return;
    setIsSaving(true);
    setSaveError(null);
    try {
      await saveFindingsSectionState(doctorId, {
        appointment_id: appointmentId,
        patient_id: patientId,
        findings_data: dataToSave,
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
