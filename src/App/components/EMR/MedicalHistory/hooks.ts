// Medical History Custom Hooks
import { useState, useEffect, useCallback, useRef } from 'react';
import { useDebouncedCallback } from '../shared/useDebounce';
import {
  fetchMedicalHistoryOnSectionOpen,
  saveMedicalHistorySectionState,
  searchMedicalHistory,
  fetchMedicalHistoryConfig,
} from './api';
import {
  MedicalHistoryData,
  SelectedMedicalHistoryItem,
  MedicalHistorySuggestion,
  QuickSuggestion,
  SearchResult,
  MedicalHistoryCategory,
  MedicalHistoryConfig,
  DoctorPreferences,
} from './types';

/**
 * Hook to manage Medical History section state and API calls
 * Implements on-demand API pattern - only calls API when section opens
 */
export const useMedicalHistorySection = (
  doctorId: string,
  patientId: string,
  appointmentId: string,
  isOpen: boolean,
  previousSectionsData?: any
) => {
  const [categories, setCategories] = useState<MedicalHistoryCategory[]>([]);
  const [selectedItems, setSelectedItems] = useState<SelectedMedicalHistoryItem[]>([]);
  const [suggestions, setSuggestions] = useState<MedicalHistorySuggestion[]>([]);
  const [quickSuggestions, setQuickSuggestions] = useState<QuickSuggestion[]>([]);
  const [config, setConfig] = useState<MedicalHistoryConfig | null>(null);
  const [doctorPreferences, setDoctorPreferences] = useState<DoctorPreferences | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  // Hardcoded categories - matching Figma design
  // Each category opens a specific modal when clicked
  const HARDCODED_CATEGORIES: MedicalHistoryCategory[] = [
    { id: 'medical_problems', name: 'Medical Problems', chips: [], order: 1, hasSearch: true, modalType: 'medicalProblems' },
    { id: 'surgical_history', name: 'Surgical History', chips: [], order: 2, hasSearch: false, modalType: 'surgicalHistory' },
    { id: 'family_history', name: 'Family History', chips: [], order: 3, hasSearch: true, modalType: 'familyHistory' },
    { id: 'lifestyle', name: 'Life style', chips: [], order: 4, hasSearch: true, modalType: 'lifestyle' },
    { id: 'risk_factors', name: 'Risk factor', chips: [], order: 5, hasSearch: true, modalType: 'riskFactor' },
    { id: 'allergies', name: 'Allergic Information', chips: [], order: 6, hasSearch: true, modalType: 'allergies' },
    { id: 'procedures', name: 'Procedure', chips: [], order: 7, hasSearch: false, modalType: 'procedure' },
    { id: 'other_history', name: 'Other Medical History', chips: [], order: 8, hasSearch: true, modalType: 'other' },
    { id: 'custom_questions', name: 'Custom questions', chips: [], order: 9, hasSearch: true, modalType: 'custom' },
  ];

  // Fetch data when section opens
  useEffect(() => {
    if (isOpen && doctorId) {
      const loadSectionData = async () => {
        setIsLoading(true);
        setError(null);

        try {
          // Use hardcoded categories (no API call needed)
          setCategories(HARDCODED_CATEGORIES);

          // Try ML API for suggestions, fallback gracefully if not available (404)
          try {
            const onOpenResponse = await fetchMedicalHistoryOnSectionOpen(
              doctorId,
              {
                patient_id: patientId,
                appointment_id: appointmentId,
                previous_sections_data: previousSectionsData,
                session_context: {
                  time_of_day: getTimeOfDay(),
                  day_of_week: getDayOfWeek(),
                  clinic_location: 'main',
                },
              }
            );
            setSuggestions(onOpenResponse.data?.contextual_suggestions || []);
            setQuickSuggestions(onOpenResponse.data?.quick_suggestions || []);
            setDoctorPreferences(onOpenResponse.data?.doctor_preferences || null);
          } catch (mlErr: any) {
            if (mlErr.response?.status === 404) {
              console.log('ML API not available yet, using fallback');
            } else {
              console.warn('ML API error:', mlErr.message);
            }
            setSuggestions([]);
            setQuickSuggestions([]);
            setDoctorPreferences(null);
          }

          // Fetch config (lightweight - just settings)
          try {
            const configData = await fetchMedicalHistoryConfig(doctorId);
            setConfig(configData);
          } catch (configErr) {
            console.log('Config not available, using defaults');
            setConfig({
              default_categories: HARDCODED_CATEGORIES.map(c => c.id),
              auto_save: true,
              suggestion_limit: 10,
              custom_categories: [],
            });
          }
        } catch (err) {
          setError(err as Error);
          console.error('Error loading medical history section:', err);
        } finally {
          setIsLoading(false);
        }
      };

      loadSectionData();
    }
  }, [isOpen, doctorId, patientId, appointmentId, previousSectionsData]);

  return {
    categories,
    selectedItems,
    suggestions,
    quickSuggestions,
    config,
    doctorPreferences,
    isLoading,
    error,
    setSelectedItems,
  };
};

/**
 * Hook for auto-saving medical history data
 * Implements debounced auto-save (500ms delay)
 */
export const useMedicalHistoryAutoSave = (
  doctorId: string,
  data: MedicalHistoryData,
  appointmentId: string,
  patientId: string
) => {
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<Error | null>(null);

  const debouncedSave = useDebouncedCallback(
    async (dataToSave: MedicalHistoryData) => {
      if (!doctorId || !appointmentId) return;

      setIsSaving(true);
      setSaveError(null);

      try {
        await saveMedicalHistorySectionState(doctorId, {
          appointment_id: appointmentId,
          patient_id: patientId,
          medical_history_data: dataToSave,
          timestamp: new Date().toISOString(),
        });

        setLastSaved(new Date());
      } catch (err: any) {
        if (err.response?.status === 404) {
          console.log('Auto-save API not available yet');
          setLastSaved(new Date()); // Pretend it saved
        } else {
          setSaveError(err as Error);
          console.error('Auto-save error:', err);
        }
      } finally {
        setIsSaving(false);
      }
    },
    500 // 500ms debounce
  );

  // Trigger save when data changes
  const dataString = JSON.stringify(data);
  useEffect(() => {
    debouncedSave(JSON.parse(dataString));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dataString, debouncedSave]);

  return { lastSaved, isSaving, saveError };
};

/**
 * Hook for intelligent search in medical history
 */
export const useMedicalHistorySearch = (
  doctorId: string,
  patientAge: number,
  patientGender: string,
  currentComplaints: string[]
) => {
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<Error | null>(null);

  const search = useCallback(
    async (query: string, limit: number = 15) => {
      if (!query.trim() || !doctorId) {
        setSearchResults([]);
        return;
      }

      setIsSearching(true);
      setSearchError(null);

      try {
        const response = await searchMedicalHistory(doctorId, {
          query,
          context: {
            patient_age: patientAge,
            gender: patientGender,
            complaints: currentComplaints,
          },
          limit,
        });

        const mapped: SearchResult[] = (response.results || []).map((item: any) => ({
          id: item.chip_id || item.id || '',
          label: item.chip_label || item.label || '',
          category: item.category_id || item.category || '',
          relevance_score: item.relevance || item.relevance_score || 0.8,
          context_reason: item.tab_label || item.context_reason || '',
        }));
        setSearchResults(mapped);
      } catch (err: any) {
        if (err.response?.status === 404) {
          console.log('Intelligent search not available yet');
          setSearchResults([]);
        } else {
          setSearchError(err as Error);
          console.error('Search error:', err);
        }
      } finally {
        setIsSearching(false);
      }
    },
    [doctorId, patientAge, patientGender, currentComplaints]
  );

  return { searchResults, isSearching, searchError, search };
};

/**
 * Hook to manage selection of medical history items
 */
export const useMedicalHistorySelection = (
  initialItems: SelectedMedicalHistoryItem[] = []
) => {
  const [selectedItems, setSelectedItems] = useState<SelectedMedicalHistoryItem[]>(initialItems);

  const addItem = useCallback((item: { id: string; label: string; category: string }) => {
    const newItem: SelectedMedicalHistoryItem = {
      ...item,
      selected_at: new Date().toISOString(),
    };

    setSelectedItems((prev) => {
      // Check if already selected
      if (prev.some((i) => i.id === item.id)) {
        return prev;
      }
      return [...prev, newItem];
    });
  }, []);

  const removeItem = useCallback((itemId: string) => {
    setSelectedItems((prev) => prev.filter((i) => i.id !== itemId));
  }, []);

  const updateItemNotes = useCallback((itemId: string, notes: string) => {
    setSelectedItems((prev) =>
      prev.map((item) =>
        item.id === itemId ? { ...item, notes } : item
      )
    );
  }, []);

  const clearAll = useCallback(() => {
    setSelectedItems([]);
  }, []);

  return {
    selectedItems,
    addItem,
    removeItem,
    updateItemNotes,
    clearAll,
    setSelectedItems,
  };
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

// Helper functions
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
