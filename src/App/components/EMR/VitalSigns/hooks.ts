// Vital Signs Custom Hooks
import { useState, useEffect, useCallback, useRef } from 'react';
import { useDebouncedCallback } from '../shared/useDebounce';
import {
  fetchVitalSignsOnSectionOpen,
  saveVitalSignsSectionState,
  checkAbnormalities,
  fetchVitalSignsContextualSuggestions,
  fetchVitalSignsHistory,
  validateVitalSigns,
  fetchVitalSignsConfig,
} from './api';
import {
  VitalSignsData,
  VitalSignValue,
  VitalSignsCatalogItem,
  MLRecommendation,
  AbnormalityAlert,
  HistoricalTrend,
  VitalSignsConfig,
  DoctorVitalPreferences,
  VitalContextualSuggestion,
  VitalClinicalAlert,
  VitalSignsHistoryResponse,
  ValidateVitalSignsResponse,
} from './types';

export const useVitalSignsSection = (
  doctorId: string,
  patientId: string,
  appointmentId: string,
  isOpen: boolean,
  previousSectionsData?: any
) => {
  const [availableVitals, setAvailableVitals] = useState<VitalSignsCatalogItem[]>([]);
  const [vitals, setVitals] = useState<VitalSignValue[]>([]);
  const [mlRecommendations, setMlRecommendations] = useState<MLRecommendation[]>([]);
  const [alerts, setAlerts] = useState<AbnormalityAlert[]>([]);
  const [historicalTrends, setHistoricalTrends] = useState<HistoricalTrend[]>([]);
  const [contextualSuggestions, setContextualSuggestions] = useState<VitalContextualSuggestion[]>([]);
  const [clinicalAlerts, setClinicalAlerts] = useState<VitalClinicalAlert[]>([]);
  const [validationResult, setValidationResult] = useState<ValidateVitalSignsResponse['data'] | null>(null);
  const [historyData, setHistoryData] = useState<VitalSignsHistoryResponse['data'] | null>(null);
  const [config, setConfig] = useState<VitalSignsConfig | null>(null);
  const [doctorPreferences, setDoctorPreferences] = useState<DoctorVitalPreferences | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (isOpen && doctorId) {
      const loadSectionData = async () => {
        setIsLoading(true);
        setError(null);

        try {
          const onOpenResponse = await fetchVitalSignsOnSectionOpen(
            doctorId,
            {
              patient_id: patientId,
              appointment_id: appointmentId,
              previous_sections_data: previousSectionsData,
              session_context: {
                time_of_day: getTimeOfDay(),
                day_of_week: getDayOfWeek(),
              },
            }
          );

          setAvailableVitals(onOpenResponse.data.vital_signs_catalog);
          setMlRecommendations(onOpenResponse.data.ml_recommendations);
          setAlerts(onOpenResponse.data.abnormality_alerts);
          setHistoricalTrends(onOpenResponse.data.historical_trends);
          setDoctorPreferences(onOpenResponse.data.doctor_preferences);
          setConfig(onOpenResponse.data.config);

          try {
            const [contextualResponse, historyResponse] = await Promise.allSettled([
              fetchVitalSignsContextualSuggestions(doctorId, {
                medical_history: (previousSectionsData?.medicalHistory || []) as string[],
                complaints: (previousSectionsData?.complaints || []) as string[],
                patient_context: previousSectionsData?.patientContext,
                current_vitals: {},
              }),
              fetchVitalSignsHistory(doctorId, patientId),
            ]);

            if (contextualResponse.status === 'fulfilled') {
              setContextualSuggestions(contextualResponse.value.data.recommended_vitals || []);
              setClinicalAlerts(contextualResponse.value.data.clinical_alerts || []);
            }

            if (historyResponse.status === 'fulfilled') {
              setHistoryData(historyResponse.value.data);
            }
          } catch (contextError) {
            console.warn('Vital signs context lookup failed:', contextError);
          }

          // Initialize vitals from catalog
          const initialVitals = onOpenResponse.data.vital_signs_catalog.map(vital => ({
            vital_sign_id: vital.id,
            label: vital.label,
            value: '',
            unit: vital.unit,
            is_abnormal: false,
            measured_at: new Date().toISOString(),
          }));
          setVitals(initialVitals);

          try {
            const validationResponse = await validateVitalSigns(doctorId, {
              vital_signs: initialVitals.reduce((acc, item) => {
                acc[item.vital_sign_id] = item.value;
                return acc;
              }, {} as Record<string, unknown>),
              patient_context: {
                age: Number(previousSectionsData?.patientContext?.age || 0),
                medical_history: (previousSectionsData?.medicalHistory || []) as string[],
              },
            });

            setValidationResult(validationResponse.data);
          } catch (validationError) {
            console.warn('Vital signs validation lookup failed:', validationError);
          }
        } catch (err) {
          setError(err as Error);
          console.error('Error loading vital signs section:', err);
        } finally {
          setIsLoading(false);
        }
      };

      loadSectionData();
    }
  }, [isOpen, doctorId, patientId, appointmentId, previousSectionsData]);

  return {
    availableVitals,
    vitals,
    mlRecommendations,
    alerts,
    historicalTrends,
    contextualSuggestions,
    clinicalAlerts,
    validationResult,
    historyData,
    config,
    doctorPreferences,
    isLoading,
    error,
    notes,
    setVitals,
    setNotes,
  };
};

export const useVitalSignsAutoSave = (
  doctorId: string,
  data: VitalSignsData,
  appointmentId: string,
  patientId: string
) => {
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<Error | null>(null);

  const debouncedSave = useDebouncedCallback(
    async (dataToSave: VitalSignsData) => {
      if (!doctorId || !appointmentId) return;

      setIsSaving(true);
      setSaveError(null);

      try {
        await saveVitalSignsSectionState(doctorId, {
          appointment_id: appointmentId,
          patient_id: patientId,
          vital_signs_data: dataToSave,
          timestamp: new Date().toISOString(),
        });

        setLastSaved(new Date());
      } catch (err) {
        setSaveError(err as Error);
        console.error('Auto-save error:', err);
      } finally {
        setIsSaving(false);
      }
    },
    500
  );

  useEffect(() => {
    debouncedSave(data);
  }, [data, debouncedSave]);

  return { lastSaved, isSaving, saveError };
};

export const useAbnormalityChecker = (
  doctorId: string,
  patientAge: number,
  patientGender: string,
  medicalHistory: string[]
) => {
  const [alerts, setAlerts] = useState<AbnormalityAlert[]>([]);
  const [isChecking, setIsChecking] = useState(false);
  const [checkError, setCheckError] = useState<Error | null>(null);

  const checkForAbnormalities = useCallback(
    async (vitals: VitalSignValue[]) => {
      if (!doctorId) return;

      setIsChecking(true);
      setCheckError(null);

      try {
        const response = await checkAbnormalities(doctorId, {
          vital_signs: vitals,
          patient_context: {
            age: patientAge,
            gender: patientGender,
            medical_history: medicalHistory,
          },
        });

        setAlerts(response.data.alerts);
      } catch (err) {
        setCheckError(err as Error);
        console.error('Abnormality check error:', err);
      } finally {
        setIsChecking(false);
      }
    },
    [doctorId, patientAge, patientGender, medicalHistory]
  );

  return { alerts, isChecking, checkError, checkForAbnormalities };
};

// Custom debounce hook
function useDebounce<T extends (...args: any[]) => any>(
  callback: T,
  delay: number
): (...args: Parameters<T>) => void {
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  return useCallback(
    (...args: Parameters<T>) => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      timeoutRef.current = setTimeout(() => {
        callback(...args);
      }, delay);
    },
    [callback, delay]
  );
}

const getTimeOfDay = (): string => {
  const hour = new Date().getHours();
  if (hour < 12) return 'morning';
  if (hour < 17) return 'afternoon';
  return 'evening';
};

const getDayOfWeek = (): string => {
  const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  return days[new Date().getDay()];
};
