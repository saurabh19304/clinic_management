// Follow-up Custom Hooks
import { useState, useEffect, useCallback, useRef } from 'react';
import { useDebouncedCallback } from '../shared/useDebounce';
import { fetchFollowUpOnSectionOpen, saveFollowUpSectionState } from './api';
import { FollowUpData, SelectedFollowUp, ClinicTiming, MLFollowUpSuggestion } from './types';

export const useFollowUpSection = (
  doctorId: string,
  patientId: string,
  appointmentId: string,
  isOpen: boolean,
  previousSectionsData?: any
) => {
  const [mlSuggestions, setMlSuggestions] = useState<MLFollowUpSuggestion[]>([]);
  const [selectedFollowUps, setSelectedFollowUps] = useState<SelectedFollowUp[]>([]);
  const [clinicTimings, setClinicTimings] = useState<ClinicTiming[]>([]);
  const [availableSlots, setAvailableSlots] = useState<string[]>([]);
  const [appointmentNotes, setAppointmentNotes] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (isOpen && doctorId) {
      const loadData = async () => {
        setIsLoading(true);
        setError(null);
        try {
          const response = await fetchFollowUpOnSectionOpen(doctorId, {
            patient_id: patientId,
            appointment_id: appointmentId,
            previous_sections_data: previousSectionsData,
          });
          setMlSuggestions(response.data.ml_suggestions);
          setClinicTimings(response.data.clinic_timings);
          setAvailableSlots(response.data.available_slots);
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
    selectedFollowUps,
    clinicTimings,
    availableSlots,
    appointmentNotes,
    isLoading,
    error,
    setSelectedFollowUps,
    setAppointmentNotes,
  };
};

export const useFollowUpAutoSave = (
  doctorId: string,
  data: FollowUpData,
  appointmentId: string,
  patientId: string
) => {
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<Error | null>(null);

  const lastSavedPayloadRef = useRef<string>('');

  const debouncedSave = useDebouncedCallback(async (dataToSave: FollowUpData) => {
    if (!doctorId || !appointmentId) return;
    const serialized = JSON.stringify(dataToSave);
    if (lastSavedPayloadRef.current === serialized) return;
    lastSavedPayloadRef.current = serialized;

    setIsSaving(true);
    setSaveError(null);
    try {
      await saveFollowUpSectionState(doctorId, {
        appointment_id: appointmentId,
        patient_id: patientId,
        follow_up_data: dataToSave,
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

