// Vital Signs Custom Hooks
import { useState, useEffect, useCallback, useRef } from 'react';
import { useDebouncedCallback } from '../shared/useDebounce';
import {
  fetchVitalSignsOnSectionOpen,
  saveVitalSignsSectionState,
  fetchVitalSignsHistory,
  fetchVitalSignsConfig,
} from './api';
import {
  VitalSignsData,
  VitalSignValue,
  VitalSignsCatalogItem,
  AbnormalityAlert,
  HistoricalTrend,
  VitalSignsConfig,
  DoctorVitalPreferences,
  VitalClinicalAlert,
  VitalSignsHistoryResponse,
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

  const [alerts, setAlerts] = useState<AbnormalityAlert[]>([]);
  const [historicalTrends, setHistoricalTrends] = useState<HistoricalTrend[]>([]);

  const [clinicalAlerts, setClinicalAlerts] = useState<VitalClinicalAlert[]>([]);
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

          setAlerts(onOpenResponse.data.abnormality_alerts);
          setHistoricalTrends(onOpenResponse.data.historical_trends);
          setDoctorPreferences(onOpenResponse.data.doctor_preferences);
          setConfig(onOpenResponse.data.config);

            const historyResponse = await fetchVitalSignsHistory(doctorId, patientId);

            setHistoryData(historyResponse.data);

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

    alerts,
    historicalTrends,

    clinicalAlerts,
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
  medicalHistory: string[],
  availableVitals: VitalSignsCatalogItem[] = []
) => {
  const [alerts, setAlerts] = useState<AbnormalityAlert[]>([]);

  const checkForAbnormalities = useCallback(
    (vitalsToCheck: VitalSignValue[]) => {
      const newAlerts: AbnormalityAlert[] = [];

      vitalsToCheck.forEach((v) => {
        const valStr = String(v.value).trim();
        if (!valStr) return;

        const catalog = availableVitals.find((item) => item.id === v.vital_sign_id);
        if (!catalog) return;

        if (catalog.id === 'blood_pressure') {
          const parts = valStr.split('/');
          const sys = parseFloat(parts[0]);
          const dia = parseFloat(parts[1]);
          if (!isNaN(sys) && !isNaN(dia)) {
            if (sys >= 180 || sys <= 70 || dia >= 110 || dia <= 50) {
              newAlerts.push({
                vital_sign_id: catalog.id,
                vital_sign_label: catalog.label,
                current_value: v.value,
                severity: 'critical',
                message: `Critical Blood Pressure: ${v.value} mmHg`,
                suggested_actions: ['Re-measure BP after 5 mins of rest', 'Alert senior medical officer'],
                clinical_significance: 'Hypertensive crisis or critical hypotension.',
              });
            } else if (sys > 120 || sys < 90 || dia > 80 || dia < 60) {
              newAlerts.push({
                vital_sign_id: catalog.id,
                vital_sign_label: catalog.label,
                current_value: v.value,
                severity: 'warning',
                message: `Abnormal Blood Pressure: ${v.value} mmHg`,
                suggested_actions: ['Monitor patient', 'Check hydration status'],
                clinical_significance: 'Elevated or pre-hypertensive blood pressure.',
              });
            }
          }
        } else if (catalog.id === 'heart_rate') {
          const hr = parseFloat(valStr);
          if (!isNaN(hr)) {
            if (hr >= 150 || hr <= 40) {
              newAlerts.push({
                vital_sign_id: catalog.id,
                vital_sign_label: catalog.label,
                current_value: v.value,
                severity: 'critical',
                message: `Critical Heart Rate: ${hr} bpm`,
                suggested_actions: ['Obtain ECG', 'Assess perfusion'],
                clinical_significance: 'Severe tachycardia or bradycardia.',
              });
            } else if (hr > 100 || hr < 60) {
              newAlerts.push({
                vital_sign_id: catalog.id,
                vital_sign_label: catalog.label,
                current_value: v.value,
                severity: 'warning',
                message: `Abnormal Heart Rate: ${hr} bpm`,
                suggested_actions: ['Check for fever or anxiety', 'Review current medications'],
                clinical_significance: 'Mild tachycardia or bradycardia.',
              });
            }
          }
        } else if (catalog.id === 'temperature') {
          const temp = parseFloat(valStr);
          if (!isNaN(temp)) {
            const isCelsius = v.unit?.includes('C') || temp < 45;
            const criticalHigh = isCelsius ? 40.0 : 104.0;
            const criticalLow = isCelsius ? 35.0 : 95.0;
            const normalHigh = isCelsius ? 37.2 : 99.0;
            const normalLow = isCelsius ? 36.1 : 97.0;

            if (temp >= criticalHigh || temp <= criticalLow) {
              newAlerts.push({
                vital_sign_id: catalog.id,
                vital_sign_label: catalog.label,
                current_value: v.value,
                severity: 'critical',
                message: `Critical Temperature: ${v.value} ${v.unit || ''}`,
                suggested_actions: ['Apply cooling or warming measures', 'Check for infection / sepsis'],
                clinical_significance: 'Severe hyperthermia or hypothermia.',
              });
            } else if (temp > normalHigh || temp < normalLow) {
              newAlerts.push({
                vital_sign_id: catalog.id,
                vital_sign_label: catalog.label,
                current_value: v.value,
                severity: 'warning',
                message: `Abnormal Temperature: ${v.value} ${v.unit || ''}`,
                suggested_actions: ['Check for environmental causes', 'Monitor temperature trends'],
                clinical_significance: 'Low grade fever or mild hypothermia.',
              });
            }
          }
        } else if (catalog.id === 'oxygen_saturation') {
          const spo2 = parseFloat(valStr);
          if (!isNaN(spo2)) {
            if (spo2 < 90) {
              newAlerts.push({
                vital_sign_id: catalog.id,
                vital_sign_label: catalog.label,
                current_value: v.value,
                severity: 'critical',
                message: `Critical SpO2: ${spo2}%`,
                suggested_actions: ['Initiate supplemental oxygen', 'Assess respiratory effort'],
                clinical_significance: 'Hypoxemia.',
              });
            } else if (spo2 < 95) {
              newAlerts.push({
                vital_sign_id: catalog.id,
                vital_sign_label: catalog.label,
                current_value: v.value,
                severity: 'warning',
                message: `Abnormal SpO2: ${spo2}%`,
                suggested_actions: ['Encourage deep breathing', 'Re-check probe placement'],
                clinical_significance: 'Mild hypoxia.',
              });
            }
          }
        } else if (catalog.id === 'respiratory_rate') {
          const rr = parseFloat(valStr);
          if (!isNaN(rr)) {
            if (rr >= 30 || rr <= 8) {
              newAlerts.push({
                vital_sign_id: catalog.id,
                vital_sign_label: catalog.label,
                current_value: v.value,
                severity: 'critical',
                message: `Critical Respiratory Rate: ${rr} /min`,
                suggested_actions: ['Assess airway patency', 'Monitor oxygen saturation'],
                clinical_significance: 'Severe tachypnea or bradypnea.',
              });
            } else if (rr > 20 || rr < 12) {
              newAlerts.push({
                vital_sign_id: catalog.id,
                vital_sign_label: catalog.label,
                current_value: v.value,
                severity: 'warning',
                message: `Abnormal Respiratory Rate: ${rr} /min`,
                suggested_actions: ['Assess for anxiety, pain, or fever'],
                clinical_significance: 'Mild tachypnea or bradypnea.',
              });
            }
          }
        }
      });

      setAlerts(newAlerts);
    },
    [availableVitals]
  );

  return { alerts, isChecking: false, checkError: null, checkForAbnormalities };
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
