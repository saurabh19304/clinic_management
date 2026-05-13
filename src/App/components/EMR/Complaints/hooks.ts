// Complaints Custom Hooks
import { useState, useEffect, useCallback, useRef } from 'react';
import complaintsService from '../../../services/complaints';
import {
  fetchComplaintContextualSuggestions,
  fetchComplaintsOnSectionOpen,
  saveComplaintsSectionState,
  getComplaintCategories,
  getMostUsedComplaints,
} from './api';
import {
  ComplaintsData,
  SelectedComplaint,
  SymptomCluster,
  MLComplaintSuggestion,
  RedFlagAlert,
  ComplaintCategory,
} from './types';

const buildComplaintContextualRequest = (previousSectionsData: any) => ({
  medical_history: Array.isArray(previousSectionsData?.medicalHistory)
    ? previousSectionsData.medicalHistory.map((item: any) => ({
        id: item?.id || item,
        label: typeof item === 'string' ? item : (item?.label || item?.name || item?.medicalHistory || ''),
        category: item?.category || 'medical_problems',
      }))
    : [],
  vital_signs: previousSectionsData?.vitalSigns || previousSectionsData?.vital_signs || {},
  patient_context: previousSectionsData?.patientContext || previousSectionsData?.patient_context || {},
  current_complaints: Array.isArray(previousSectionsData?.selectedComplaints)
    ? previousSectionsData.selectedComplaints.map((item: any) => (typeof item === 'string' ? item : item?.label || item?.name || '')).filter(Boolean)
    : [],
  previous_sections_data: previousSectionsData || {},
});

const normalizeComplaintSuggestions = (suggestions: any[] = []) => suggestions
  .map((item: any) => ({
    id: String(item?.id || item?.label || Math.random()),
    label: item?.label || item?.name || item?.symptom || '',
    category: item?.category || 'general',
    confidence: Number(item?.confidence ?? 0),
    reason: item?.reason || '',
    based_on: Array.isArray(item?.based_on) ? item.based_on : [],
    predicted_condition: item?.predicted_condition,
    urgency: item?.urgency || item?.priority || 'low',
  }))
  .filter((item) => item.label);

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
          setSymptomClusters(response.data?.symptom_clusters || []);
          const onOpenSuggestions = normalizeComplaintSuggestions(
            response.data?.ml_suggestions || response.data?.contextual_suggestions || []
          );
          setMlSuggestions(onOpenSuggestions);
          setRedFlagAlerts(response.data?.red_flag_alerts || []);
          setCategories(response.data?.categories || []);

          try {
            const contextualResponse = await fetchComplaintContextualSuggestions(
              doctorId,
              buildComplaintContextualRequest(previousSectionsData)
            );
            const contextualSuggestions = normalizeComplaintSuggestions(contextualResponse.data?.suggested_complaints || []);
            if (contextualSuggestions.length > 0) {
              setMlSuggestions((prev) => {
                const seen = new Set(prev.map((item) => `${item.label}`.toLowerCase()));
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

            const redFlagAlertsFromContext = contextualResponse.data?.red_flag_symptoms || [];
            if (redFlagAlertsFromContext.length > 0) {
              const contextualAlerts: RedFlagAlert[] = redFlagAlertsFromContext.map((item, index) => ({
                complaint_id: `context-${index}`,
                complaint_label: item.symptom,
                severity: item.urgency === 'high' ? 'critical' : 'warning',
                message: item.reason || 'Contextual risk detected',
                suggested_actions: [],
                urgency_level: item.urgency === 'high' ? 'immediate' : 'urgent',
              }));

              setRedFlagAlerts((prev) => [...prev, ...contextualAlerts]);
            }
          } catch (contextError) {
            console.warn('Complaint contextual suggestions unavailable, using on-open data:', contextError);
          }

          if ((response.data?.categories || []).length === 0) {
            const fallbackCategories = await getComplaintCategories(doctorId);
            if (Array.isArray(fallbackCategories) && fallbackCategories.length > 0) {
              setCategories(fallbackCategories);
            }
          }

          if ((response.data?.ml_suggestions || []).length === 0) {
            const fallbackMostUsed = await getMostUsedComplaints(doctorId);
            const mostUsedItems = Array.isArray(fallbackMostUsed?.items)
              ? fallbackMostUsed.items
              : Array.isArray(fallbackMostUsed)
                ? fallbackMostUsed
                : [];
            if (mostUsedItems.length > 0) {
              setSelectedComplaints((prev) => prev.length > 0 ? prev : mostUsedItems.map((item: any, index: number) => ({
                id: String(item?.id || index),
                label: item?.label || item?.name || String(item),
                category: item?.category || 'general',
                selected_at: new Date().toISOString(),
              })));
            }
          }
        } catch (err) {
          try {
            const fallbackCategories = await complaintsService.getComplaintCategories(doctorId);
            const fallbackMostUsed = await complaintsService.getMostUsedComplaints(doctorId);

            setCategories(Array.isArray(fallbackCategories) ? fallbackCategories : []);

            const mostUsedItems = Array.isArray(fallbackMostUsed?.items)
              ? fallbackMostUsed.items
              : Array.isArray(fallbackMostUsed)
                ? fallbackMostUsed
                : [];

            if (mostUsedItems.length > 0) {
              setSelectedComplaints(mostUsedItems.map((item: any, index: number) => ({
                id: String(item?.id || index),
                label: item?.label || item?.name || String(item),
                category: item?.category || 'general',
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
