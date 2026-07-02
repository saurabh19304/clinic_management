// Investigation Custom Hooks
import { useState, useEffect, useCallback, useRef } from 'react';
import { useDebouncedCallback } from '../shared/useDebounce';
import { fetchInvestigationsOnSectionOpen, saveInvestigationsSectionState } from './api';
import { InvestigationData, SelectedInvestigation, InvestigationCategory, MLInvestigationSuggestion } from './types';
import { fetchEMRMLSuggestions } from '../api';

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
          const [response, mlResponse] = await Promise.all([
            fetchInvestigationsOnSectionOpen(doctorId, {
              patient_id: patientId,
              appointment_id: appointmentId,
              previous_sections_data: previousSectionsData,
            }),
            fetchEMRMLSuggestions('investigations', doctorId, { 
              appointment_id: parseInt(appointmentId),
              selected: {
                medical_history: Array.isArray(previousSectionsData?.medicalHistory) ? previousSectionsData.medicalHistory.map((m: any) => typeof m === 'string' ? m : (m?.label || m?.name || m?.medicalHistory || '')) : [],
                complaints: Array.isArray(previousSectionsData?.complaints) ? previousSectionsData.complaints.map((c: any) => typeof c === 'string' ? c : (c?.label || c?.name || c?.symptomes || '')) : [],
                findings: Array.isArray(previousSectionsData?.findings) ? previousSectionsData.findings.map((f: any) => typeof f === 'string' ? f : (f?.label || f?.name || f?.finding || '')) : [],
                diagnosis: Array.isArray(previousSectionsData?.diagnosis) ? previousSectionsData.diagnosis.map((d: any) => typeof d === 'string' ? d : (d?.label || d?.name || d?.diagnosis || '')) : [],
              }
            })
          ]);
          
          setCategories(response.data.categories);
          setCostEstimates(response.data.cost_estimates);
          
          // Map the unified ML suggestions to the component's format
          if (mlResponse && Array.isArray(mlResponse)) {
            setMlSuggestions(mlResponse.map((s: any) => ({
              id: s.id,
              label: s.label,
              category: s.category || s.sublabel || 'general',
              urgency: s.metadata?.priority || 'routine',
              reason: s.metadata?.reason || '',
              confidence: s.confidence || 0,
              based_on: { diagnosis: [], complaints: [], findings: [] },
              priority_score: 0
            })));
          } else if (response.data.ml_suggestions) {
            setMlSuggestions(response.data.ml_suggestions);
          }
        } catch (err) {
          console.error("Investigation ML fetch error:", err);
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

  const debouncedSave = useDebouncedCallback(async (dataToSave: InvestigationData) => {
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

  const dataString = JSON.stringify(data);
  useEffect(() => {
    debouncedSave(JSON.parse(dataString));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dataString, debouncedSave]);

  return { lastSaved, isSaving, saveError };
};

