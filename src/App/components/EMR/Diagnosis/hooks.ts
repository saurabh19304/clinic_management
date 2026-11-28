// Diagnosis Custom Hooks
import { useState, useEffect, useCallback, useRef } from 'react';
import { useDebouncedCallback } from '../shared/useDebounce';
import {
  fetchDiagnosisContextualSuggestions,
  fetchDiagnosisDifferentialGenerator,
  fetchDiagnosisOnSectionOpen,
  saveDiagnosisSectionState,
} from './api';
import {
  DiagnosisData,
  SelectedDiagnosis,
  MLDiagnosisSuggestion,
  DifferentialDiagnosis,
  ICD10Code,
  DiagnosisGroup,
  DiagnosisContextualSuggestionsResponse,
  DiagnosisDifferentialGeneratorResponse,
} from './types';

const toLabelList = (items: any[] | undefined) => {
  if (!Array.isArray(items)) return [];
  return items
    .map((item) => {
      if (typeof item === 'string') return item;
      return item?.label || item?.name || item?.symptomes || item?.value || '';
    })
    .filter(Boolean);
};

const toLegacyDiagnosisSuggestion = (item: any): MLDiagnosisSuggestion => {
  const urgency: MLDiagnosisSuggestion['urgency'] = item?.priority === 'high'
    ? 'high'
    : item?.priority === 'medium'
      ? 'medium'
      : 'low';

  return {
  id: String(item?.id || item?.label || Math.random()),
  label: item?.label || item?.name || item?.diagnosis || '',
  icd10_code: item?.icd10_code,
  confidence: Number(item?.confidence ?? 0),
  reason: item?.reason || '',
  based_on: {
    symptoms: Array.isArray(item?.evidence) ? item.evidence : [],
    findings: Array.isArray(item?.supporting_evidence) ? item.supporting_evidence : [],
    history: [],
  },
  supporting_evidence: Array.isArray(item?.evidence) ? item.evidence : Array.isArray(item?.supporting_evidence) ? item.supporting_evidence : [],
  contradicting_evidence: [],
  urgency,
  suggested_tests: Array.isArray(item?.suggested_tests) ? item.suggested_tests : [],
  };
};

const toDifferentialAnalysis = (
  response: { data?: any } | null | undefined
): DifferentialDiagnosis[] => {
  const items = response?.data?.differential_diagnoses || [];

  return items.map((item, index) => {
    const confidence = typeof item.confidence === 'number'
      ? item.confidence
      : item.probability === 'high'
        ? 0.85
        : item.probability === 'moderate'
          ? 0.6
          : 0.3;

    return {
      rank: index + 1,
      
      diagnosis: {
        id: item.diagnosis,
        label: item.diagnosis,
        icd10_code: item.icd10_code,
        category: 'differential' as const,
        type: 'suspected' as const,
        certainty_level: confidence > 0.75 ? 'high' : confidence > 0.5 ? 'moderate' : 'low',
        selected_at: new Date().toISOString(),
      },
      probability: confidence,
      supporting_factors: item.supporting_evidence || [],
      against_factors: item.distinguishing_features ? [item.distinguishing_features] : [],
      tests_to_confirm: item.recommended_tests || [],
    };
  });
};

export const useDiagnosisSection = (
  doctorId: string,
  patientId: string,
  appointmentId: string,
  isOpen: boolean,
  previousSectionsData?: any
) => {
  const [mlSuggestions, setMlSuggestions] = useState<MLDiagnosisSuggestion[]>([]);
  const [differentialAnalysis, setDifferentialAnalysis] = useState<DifferentialDiagnosis[]>([]);
  const [icd10Codes, setIcd10Codes] = useState<ICD10Code[]>([]);
  const [diagnosisGroups, setDiagnosisGroups] = useState<DiagnosisGroup[]>([]);
  const [primaryDiagnosis, setPrimaryDiagnosis] = useState<SelectedDiagnosis | undefined>();
  const [differentialDiagnoses, setDifferentialDiagnoses] = useState<SelectedDiagnosis[]>([]);
  const [finalDiagnoses, setFinalDiagnoses] = useState<SelectedDiagnosis[]>([]);
  const [notes, setNotes] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (isOpen && doctorId) {
      const loadData = async () => {
        setIsLoading(true);
        setError(null);
        try {
          const contextPayload = {
            patient_id: patientId,
            appointment_id: appointmentId,
            previous_sections_data: previousSectionsData,
          };

          const contextualPromise = fetchDiagnosisContextualSuggestions(doctorId, {
            findings: toLabelList(previousSectionsData?.findings),
            complaints: toLabelList(previousSectionsData?.complaints),
            medical_history: toLabelList(previousSectionsData?.medicalHistory),
            vital_signs: previousSectionsData?.vitalSigns || previousSectionsData?.vital_signs || {},
            patient_context: {
              age: previousSectionsData?.patientAge ?? previousSectionsData?.age ?? null,
              gender: previousSectionsData?.patientGender ?? previousSectionsData?.gender ?? null,
              bmi: previousSectionsData?.bmi ?? null,
            },
            previous_sections_data: previousSectionsData,
          });

          const differentialPromise = fetchDiagnosisDifferentialGenerator(doctorId, {
            primary_complaints: toLabelList(previousSectionsData?.complaints),
            key_findings: toLabelList(previousSectionsData?.findings),
            medical_history: toLabelList(previousSectionsData?.medicalHistory),
            patient_context: {
              age: previousSectionsData?.patientAge ?? previousSectionsData?.age ?? null,
              gender: previousSectionsData?.patientGender ?? previousSectionsData?.gender ?? null,
              risk_factors: previousSectionsData?.riskFactors || [],
            },
          });

          const [contextualResponse, differentialResponse, legacyResponse] = await Promise.allSettled([
            contextualPromise,
            differentialPromise,
            fetchDiagnosisOnSectionOpen(doctorId, contextPayload),
          ]);

          const contextualData = contextualResponse.status === 'fulfilled' ? contextualResponse.value : null;
          const differentialData = differentialResponse.status === 'fulfilled' ? differentialResponse.value : null;
          const legacyData = legacyResponse.status === 'fulfilled' ? legacyResponse.value : null;

          const mlSuggestionSource = contextualData?.data?.suggested_diagnoses || legacyData?.data?.ml_suggestions || [];
          setMlSuggestions(mlSuggestionSource.map(toLegacyDiagnosisSuggestion));
          setDifferentialAnalysis(
            toDifferentialAnalysis(differentialData || contextualData || legacyData)
          );
          setIcd10Codes(legacyData?.data?.icd10_codes || []);
          setDiagnosisGroups(legacyData?.data?.diagnosis_groups || []);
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
    differentialAnalysis,
    icd10Codes,
    diagnosisGroups,
    primaryDiagnosis,
    differentialDiagnoses,
    finalDiagnoses,
    notes,
    isLoading,
    error,
    setPrimaryDiagnosis,
    setDifferentialDiagnoses,
    setFinalDiagnoses,
    setNotes,
  };
};

export const useDiagnosisAutoSave = (
  doctorId: string,
  data: DiagnosisData,
  appointmentId: string,
  patientId: string
) => {
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<Error | null>(null);

  const lastSavedPayloadRef = useRef<string>('');

  const debouncedSave = useDebouncedCallback(async (dataToSave: DiagnosisData) => {
    if (!doctorId || !appointmentId) return;
    const serialized = JSON.stringify(dataToSave);
    if (lastSavedPayloadRef.current === serialized) return;
    lastSavedPayloadRef.current = serialized;

    setIsSaving(true);
    setSaveError(null);
    try {
      await saveDiagnosisSectionState(doctorId, {
        appointment_id: appointmentId,
        patient_id: patientId,
        diagnosis_data: dataToSave,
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

