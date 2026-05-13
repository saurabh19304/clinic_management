// Summary Custom Hooks
import { useState, useEffect, useCallback, useRef } from 'react';
import {
  fetchSummaryOnSectionOpen,
  saveSummarySectionState,
  generateBillingCodes,
  collectMLFeedback,
  finalizeAppointment,
} from './api';
import {
  SummaryData,
  SummarySection,
  ClinicalSummary,
  BillingCode,
  QualityMetric,
  MLFeedback,
} from './types';

export const useSummarySection = (
  doctorId: string,
  patientId: string,
  appointmentId: string,
  isOpen: boolean,
  previousSectionsData?: any
) => {
  const [sections, setSections] = useState<SummarySection[]>([]);
  const [clinicalSummary, setClinicalSummary] = useState<ClinicalSummary | null>(null);
  const [billingCodes, setBillingCodes] = useState<BillingCode[]>([]);
  const [qualityMetrics, setQualityMetrics] = useState<QualityMetric[]>([]);
  const [mlFeedback, setMlFeedback] = useState<MLFeedback[]>([]);
  const [finalNotes, setFinalNotes] = useState('');
  const [isComplete, setIsComplete] = useState(false);
  const [completenessScore, setCompletenessScore] = useState(0);
  const [missingSections, setMissingSections] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (isOpen && doctorId && previousSectionsData) {
      const loadSummary = async () => {
        setIsLoading(true);
        setError(null);
        try {
          const response = await fetchSummaryOnSectionOpen(doctorId, {
            patient_id: patientId,
            appointment_id: appointmentId,
            previous_sections_data: previousSectionsData,
          });
          setSections(response.data.generated_summary);
          setClinicalSummary(response.data.clinical_summary);
          setBillingCodes(response.data.suggested_billing_codes);
          setQualityMetrics(response.data.quality_metrics);
          setCompletenessScore(response.data.completeness_score);
          setMissingSections(response.data.missing_sections);
        } catch (err) {
          setError(err as Error);
        } finally {
          setIsLoading(false);
        }
      };
      loadSummary();
    }
  }, [isOpen, doctorId, patientId, appointmentId, previousSectionsData]);

  return {
    sections,
    clinicalSummary,
    billingCodes,
    qualityMetrics,
    mlFeedback,
    finalNotes,
    isComplete,
    completenessScore,
    missingSections,
    isLoading,
    error,
    setSections,
    setClinicalSummary,
    setBillingCodes,
    setQualityMetrics,
    setMlFeedback,
    setFinalNotes,
    setIsComplete,
  };
};

export const useSummaryAutoSave = (
  doctorId: string,
  data: SummaryData,
  appointmentId: string,
  patientId: string
) => {
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<Error | null>(null);

  const debouncedSave = useDebounce(async (dataToSave: SummaryData) => {
    if (!doctorId || !appointmentId) return;
    setIsSaving(true);
    setSaveError(null);
    try {
      await saveSummarySectionState(doctorId, {
        appointment_id: appointmentId,
        patient_id: patientId,
        summary_data: dataToSave,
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

export const useBillingCodes = (
  doctorId: string,
  clinicalData: any,
  appointmentId: string,
  patientId: string
) => {
  const [billingCodes, setBillingCodes] = useState<BillingCode[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const generateCodes = useCallback(async () => {
    if (!doctorId || !clinicalData) return;
    setIsGenerating(true);
    setError(null);
    try {
      const response = await generateBillingCodes(doctorId, {
        appointment_id: appointmentId,
        patient_id: patientId,
        clinical_data: clinicalData,
        doctor_id: doctorId,
      });
      setBillingCodes([...response.data.primary_codes, ...response.data.secondary_codes]);
    } catch (err) {
      setError(err as Error);
    } finally {
      setIsGenerating(false);
    }
  }, [doctorId, clinicalData, appointmentId, patientId]);

  return { billingCodes, generateCodes, isGenerating, error };
};

export const useAppointmentFinalization = (
  doctorId: string,
  appointmentId: string,
  patientId: string
) => {
  const [isFinalizing, setIsFinalizing] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const finalize = useCallback(async () => {
    setIsFinalizing(true);
    setError(null);
    try {
      const response = await finalizeAppointment(doctorId, appointmentId, patientId);
      return response;
    } catch (err) {
      setError(err as Error);
      throw err;
    } finally {
      setIsFinalizing(false);
    }
  }, [doctorId, appointmentId, patientId]);

  return { finalize, isFinalizing, error };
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
