// Complaints Custom Hooks
import { useState, useEffect, useCallback, useRef } from 'react';
import { fetchComplaintsOnSectionOpen, saveComplaintsSectionState } from './api';
import {
  ComplaintsData,
  SelectedComplaint,
  SymptomCluster,
  MLComplaintSuggestion,
  RedFlagAlert,
  ComplaintCategory,
} from './types';

export const useComplaintsSection = (
  doctorId: string,
  patientId: string,
  appointmentId: string,
  isOpen: boolean,
  previousSectionsData?: any
) => {
  const [categories, setCategories] = useState<ComplaintCategory[]>([]);
  const [selectedComplaints, setSelectedComplaints] = useState<SelectedComplaint[]>([]);
  const [symptomClusters, setSymptomClusters] = useState<SymptomCluster[]>([]);
  const [mlSuggestions, setMlSuggestions] = useState<MLComplaintSuggestion[]>([]);
  const [redFlagAlerts, setRedFlagAlerts] = useState<RedFlagAlert[]>([]);
  const [chiefComplaint, setChiefComplaint] = useState<string>('');
  const [historyNotes, setHistoryNotes] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (isOpen && doctorId) {
      const loadData = async () => {
        setIsLoading(true);
        setError(null);
        try {
          const response = await fetchComplaintsOnSectionOpen(doctorId, {
            patient_id: patientId,
            appointment_id: appointmentId,
            previous_sections_data: previousSectionsData,
          });
          setSymptomClusters(response.data.symptom_clusters);
          setMlSuggestions(response.data.ml_suggestions);
          setRedFlagAlerts(response.data.red_flag_alerts);
          setCategories(response.data.categories);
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
    selectedComplaints,
    symptomClusters,
    mlSuggestions,
    redFlagAlerts,
    chiefComplaint,
    historyNotes,
    isLoading,
    error,
    setSelectedComplaints,
    setChiefComplaint,
    setHistoryNotes,
  };
};

export const useComplaintsAutoSave = (
  doctorId: string,
  data: ComplaintsData,
  appointmentId: string,
  patientId: string
) => {
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<Error | null>(null);

  const debouncedSave = useDebounce(async (dataToSave: ComplaintsData) => {
    if (!doctorId || !appointmentId) return;
    setIsSaving(true);
    setSaveError(null);
    try {
      await saveComplaintsSectionState(doctorId, {
        appointment_id: appointmentId,
        patient_id: patientId,
        complaints_data: dataToSave,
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
