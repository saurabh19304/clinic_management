// Findings Custom Hooks
import { useState, useEffect, useCallback, useRef } from 'react';
import complaintsService from '../../../services/complaints';
import {
  fetchFindingsContextualSuggestions,
  fetchFindingsExaminationGuidance,
  fetchFindingsOnSectionOpen,
  saveFindingsSectionState,
  getFindingCategories,
  getMostUsedFindings,
} from './api';
import {
  FindingsData,
  SelectedFinding,
  BodySystem,
  MLFindingSuggestion,
  ExaminationFocus,
  AbnormalFindingSummary,
} from './types';

const buildFindingsContextRequest = (previousSectionsData: any) => ({
  complaints: Array.isArray(previousSectionsData?.complaints)
    ? previousSectionsData.complaints.map((item: any) => ({
        id: item?.id || item,
        label: typeof item === 'string' ? item : (item?.label || item?.name || item?.symptomes || ''),
        severity: item?.severity || item?.clinical_significance || undefined,
        duration: item?.duration || undefined,
      }))
    : [],
  medical_history: Array.isArray(previousSectionsData?.medicalHistory)
    ? previousSectionsData.medicalHistory.map((item: any) => ({
        id: item?.id || item,
        label: typeof item === 'string' ? item : (item?.label || item?.name || item?.medicalHistory || ''),
        category: item?.category || 'medical_problems',
      }))
    : [],
  vital_signs: previousSectionsData?.vitalSigns || previousSectionsData?.vital_signs || {},
  patient_context: previousSectionsData?.patientContext || previousSectionsData?.patient_context || {},
});

const normalizeFindingSuggestions = (suggestions: any[] = []) => suggestions
  .map((item: any) => ({
    id: String(item?.id || item?.label || Math.random()),
    label: item?.label || item?.name || item?.finding || '',
    system: item?.system || item?.category || 'general',
    confidence: Number(item?.confidence ?? 0),
    reason: item?.reason || '',
    based_on_complaints: Array.isArray(item?.based_on_complaints) ? item.based_on_complaints : [],
    suggested_detail: item?.suggested_detail,
  }))
  .filter((item) => item.label);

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
          setBodySystems(response.data?.body_systems || []);
          setMlSuggestions(normalizeFindingSuggestions(response.data?.ml_suggestions || response.data?.contextual_suggestions || []));
          setExaminationFocus(response.data?.examination_focus || null);
          setAbnormalSummary(response.data?.abnormal_summary || []);

          try {
            const [contextualResponse, guidanceResponse] = await Promise.allSettled([
              fetchFindingsContextualSuggestions(doctorId, buildFindingsContextRequest(previousSectionsData)),
              fetchFindingsExaminationGuidance(doctorId, {
                complaints: Array.isArray(previousSectionsData?.complaints)
                  ? previousSectionsData.complaints.map((item: any) => typeof item === 'string' ? item : (item?.label || item?.name || item?.symptomes || '')).filter(Boolean)
                  : [],
                medical_history: Array.isArray(previousSectionsData?.medicalHistory)
                  ? previousSectionsData.medicalHistory.map((item: any) => typeof item === 'string' ? item : (item?.label || item?.name || item?.medicalHistory || '')).filter(Boolean)
                  : [],
                vital_signs: previousSectionsData?.vitalSigns || previousSectionsData?.vital_signs || {},
                patient_context: previousSectionsData?.patientContext || previousSectionsData?.patient_context || {},
              }),
            ]);

            if (contextualResponse.status === 'fulfilled') {
              const contextualSuggestions = normalizeFindingSuggestions(contextualResponse.value.data?.suggested_findings || []);
              if (contextualSuggestions.length > 0) {
                setMlSuggestions((prev) => {
                  const seen = new Set(prev.map((item) => item.label.toLowerCase()));
                  const merged = [...prev];
                  contextualSuggestions.forEach((item) => {
                    if (!seen.has(item.label.toLowerCase())) {
                      seen.add(item.label.toLowerCase());
                      merged.push(item);
                    }
                  });
                  return merged;
                });
              }

              if (contextualResponse.value.data?.examination_focus_areas?.length) {
                setExaminationFocus((prev) => prev || {
                  priority_systems: contextualResponse.value.data.examination_focus_areas?.map((item) => item.system).filter(Boolean) as string[],
                  suggested_focus_areas: contextualResponse.value.data.examination_focus_areas?.flatMap((item) => item.examinations?.map((exam) => exam.name)).filter(Boolean) as string[],
                  rationale: contextualResponse.value.data?.clinical_correlations?.[0] || 'Contextual examination guidance available',
                });
              }
            }

            if (guidanceResponse.status === 'fulfilled' && guidanceResponse.value.data?.examination_plan?.length) {
              setExaminationFocus((prev) => prev || {
                priority_systems: guidanceResponse.value.data.examination_plan?.map((item) => item.system).filter(Boolean) as string[],
                suggested_focus_areas: guidanceResponse.value.data.examination_plan?.flatMap((item) => item.examinations?.map((exam) => exam.name)).filter(Boolean) as string[],
                rationale: 'Examination guidance loaded from backend',
              });
            }
          } catch (contextError) {
            console.warn('Findings contextual suggestions unavailable, using on-open data:', contextError);
          }

          if ((response.data?.body_systems || []).length === 0) {
            const fallbackCategories = await getFindingCategories(doctorId);
            if (Array.isArray(fallbackCategories) && fallbackCategories.length > 0) {
              setBodySystems(fallbackCategories);
            }
          }

          if ((response.data?.ml_suggestions || response.data?.contextual_suggestions || []).length === 0) {
            const fallbackMostUsed = await getMostUsedFindings(doctorId);
            const mostUsedItems = Array.isArray(fallbackMostUsed?.items)
              ? fallbackMostUsed.items
              : Array.isArray(fallbackMostUsed)
                ? fallbackMostUsed
                : [];

            if (mostUsedItems.length > 0) {
              setSelectedFindings((prev) => prev.length > 0 ? prev : mostUsedItems.map((item: any, index: number) => ({
                id: String(item?.id || index),
                label: item?.label || item?.name || String(item),
                system: item?.system || 'general',
                is_abnormal: Boolean(item?.is_abnormal),
                selected_at: new Date().toISOString(),
              })));
            }
          }
        } catch (err) {
          try {
            const fallbackCategories = await complaintsService.getFindingCategories(doctorId);
            const fallbackMostUsed = await complaintsService.getMostUsedFindings(doctorId);

            setBodySystems(Array.isArray(fallbackCategories) ? fallbackCategories : []);

            const mostUsedItems = Array.isArray(fallbackMostUsed?.items)
              ? fallbackMostUsed.items
              : Array.isArray(fallbackMostUsed)
                ? fallbackMostUsed
                : [];

            if (mostUsedItems.length > 0) {
              setSelectedFindings(mostUsedItems.map((item: any, index: number) => ({
                id: String(item?.id || index),
                label: item?.label || item?.name || String(item),
                system: item?.system || 'general',
                is_abnormal: Boolean(item?.is_abnormal),
                selected_at: new Date().toISOString(),
              })));
            }
          } catch (fallbackError) {
            setError(err as Error);
          }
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
