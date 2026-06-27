// MedicalHistorySection.tsx - Merged: JSX styling + real APIs + TypeScript
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Input, Spin } from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import { MedicalHistorySectionProps } from './types';
import { CategoryModal } from './components/CategoryModal';
import medicalHistoryService from '../../../services/medicalHistoryService';
import { fetchMedicalHistoryOnSectionOpen, fetchCommonSuggestions, fetchCommonSuggestionsBatch, searchMedicalHistory } from './api';
import './MedicalHistorySectionJSX.css';
import { useDebouncedValue } from '../shared/useDebounce';

// Maps frontend category ID to backend expected tab name
const mapFrontendToBackendTab = (catId: string): string => {
  const map: Record<string, string> = {
    allergies: 'allergic_information',
    procedures: 'procedure',
    other_history: 'other_medical_history',
  };
  return map[catId] || catId;
};


// ── Maps backend category IDs → AddNewQuestionModal keys ─────────────────────
const MODAL_KEY_MAP: Record<string, string> = {
  medical_problems: 'medicalProblems',
  surgical_history: 'surgicalHistory',
  family_history:   'familyHistory',
  lifestyle:        'lifestyle',
  risk_factors:     'riskFactor',
  allergies:        'allergies',
  procedures:       'procedure',
  other_history:    'other',
  custom_questions: 'custom',
};

/** Convert backend catalog shapes → AddNewQuestionModal `categories` format */
const transformToModalCategories = (data: any): any[] => {
  // Array of category objects  e.g. [{ id, name, chips: [{label}] }]
  if (Array.isArray(data)) {
    return data.map((cat: any) => ({
      key:     MODAL_KEY_MAP[cat.id] || cat.key || cat.id,
      label:   cat.name  || cat.label,
      type:    cat.type  || 'chip_selection',
      options: (cat.chips || cat.options || cat.items || []).map((c: any) =>
        typeof c === 'string' ? c : (c.label || c.name || c.text || '')
      ).filter(Boolean),
    }));
  }
  // results_by_category object  e.g. { medical_problems: { results: [{name}] } }
  if (data && typeof data === 'object') {
    return Object.entries(data).map(([id, catData]: [string, any]) => ({
      key:     MODAL_KEY_MAP[id] || id,
      label:   id.split('_').map((w: string) => w.charAt(0).toUpperCase() + w.slice(1)).join(' '),
      type:    'chip_selection',
      options: (catData?.results || catData?.chips || []).map((c: any) =>
        typeof c === 'string' ? c : (c.label || c.name || c.text || '')
      ).filter(Boolean),
    }));
  }
  return [];
};



// ── Hardcoded categories ──────────────────────────────────────────────────────
const CATEGORIES = [
  { id: 'medical_problems',  label: 'Medical Problems' },
  { id: 'surgical_history',  label: 'Surgical History' },
  { id: 'family_history',    label: 'Family History' },
  { id: 'lifestyle',         label: 'Life Style' },
  { id: 'risk_factors',      label: 'Risk Factors' },
  { id: 'allergies',         label: 'Allergic Information' },
  { id: 'procedures',        label: 'Procedure' },
  { id: 'other_history',     label: 'Other Medical History' },
  { id: 'custom_questions',  label: 'Custom Questions' },
];

const DEFAULT_MIXED_SUGGESTIONS = [
  { id: 'ml_hypertension', label: 'Hypertension', category_id: 'medical_problems', confidence: 0.95 },
  { id: 'ml_diabetes_mellitus', label: 'Diabetes Mellitus', category_id: 'medical_problems', confidence: 0.92 },
  { id: 'ml_hypothyroidism', label: 'Hypothyroidism', category_id: 'medical_problems', confidence: 0.88 },
  { id: 'ml_appendectomy', label: 'Appendectomy', category_id: 'surgical_history', confidence: 0.85 },
  { id: 'ml_c_section', label: 'C-section', category_id: 'surgical_history', confidence: 0.82 },
  { id: 'ml_family_history_of_diabetes', label: 'Family History of Diabetes', category_id: 'family_history', confidence: 0.80 },
  { id: 'ml_smoking', label: 'Smoking', category_id: 'lifestyle', confidence: 0.78 },
  { id: 'ml_alcohol_consumption', label: 'Alcohol Consumption', category_id: 'lifestyle', confidence: 0.75 },
  { id: 'ml_obesity', label: 'Obesity', category_id: 'risk_factors', confidence: 0.72 },
  { id: 'ml_penicillin_allergy', label: 'Penicillin Allergy', category_id: 'allergies', confidence: 0.70 },
];

const COMMON_ITEMS = [
  // Medical problems
  { label: 'Diabetes Mellitus', category_id: 'medical_problems' },
  { label: 'Hypertension', category_id: 'medical_problems' },
  { label: 'Hypothyroidism', category_id: 'medical_problems' },
  { label: 'Asthma', category_id: 'medical_problems' },
  { label: 'COPD', category_id: 'medical_problems' },
  { label: 'CAD (Coronary Artery Disease)', category_id: 'medical_problems' },
  { label: 'Stroke', category_id: 'medical_problems' },
  { label: 'Chronic Kidney Disease', category_id: 'medical_problems' },
  { label: 'Liver Cirrhosis', category_id: 'medical_problems' },
  
  // Surgical History
  { label: 'Appendectomy', category_id: 'surgical_history' },
  { label: 'Cholecystectomy', category_id: 'surgical_history' },
  { label: 'Hernia Repair', category_id: 'surgical_history' },
  { label: 'C-section (Caesarean Section)', category_id: 'surgical_history' },
  { label: 'Hysterectomy', category_id: 'surgical_history' },
  
  // Family History
  { label: 'Family History of Diabetes', category_id: 'family_history' },
  { label: 'Family History of Hypertension', category_id: 'family_history' },
  { label: 'Family History of Heart Disease', category_id: 'family_history' },
  { label: 'Family History of Cancer', category_id: 'family_history' },
  
  // Lifestyle
  { label: 'Smoking', category_id: 'lifestyle' },
  { label: 'Alcohol Consumption', category_id: 'lifestyle' },
  { label: 'Regular Exercise', category_id: 'lifestyle' },
  { label: 'Sedentary Lifestyle', category_id: 'lifestyle' },
  
  // Risk Factors
  { label: 'Obesity', category_id: 'risk_factors' },
  { label: 'Dyslipidemia', category_id: 'risk_factors' },
  { label: 'High Stress', category_id: 'risk_factors' },
  
  // Allergic Information
  { label: 'Penicillin Allergy', category_id: 'allergies' },
  { label: 'Sulpha Drugs Allergy', category_id: 'allergies' },
  { label: 'Aspirin Allergy', category_id: 'allergies' },
  { label: 'Dust Allergy', category_id: 'allergies' },
  
  // Procedure
  { label: 'ECG', category_id: 'procedures' },
  { label: 'Echocardiogram', category_id: 'procedures' },
  { label: 'Endoscopy', category_id: 'procedures' },
  { label: 'Colonoscopy', category_id: 'procedures' },
];

// ── Component ─────────────────────────────────────────────────────────────────
export const MedicalHistorySection = React.forwardRef<any, any>(({
  isOpen, doctorId, patientId, appointmentId,
  previewItems, onRemoveChip, onClearAll, onCategoryClick, onSelectChip,
  onPastHistory, onDataChange, medicalHistorySaving, emrSuggestions,
}, ref) => {

  const doctorIdStr =
    doctorId == null || doctorId === "" ? "" : String(doctorId);
  const patientIdStr =
    patientId == null || patientId === "" ? "" : String(patientId);
  const appointmentIdStr =
    appointmentId == null || appointmentId === "" ? "" : String(appointmentId);



  // ML suggestions loaded from API
  const [mlSuggestions, setMlSuggestions]                 = useState<any[]>(DEFAULT_MIXED_SUGGESTIONS);
  const [isLoadingMlSuggestions, setIsLoadingMlSuggestions] = useState(false);

  // Modal category options (from ML API or catalog API fallback)
  const [modalCategories, setModalCategories]     = useState<any[]>([]);

  // Merge EMR ML suggestions into modalCategories options
  const finalModalCategories = React.useMemo(() => {
    if (!emrSuggestions || Object.keys(emrSuggestions).length === 0) return modalCategories;
    
    // Map of Medical History modal keys to EMR ML backend keys
    const modalKeyToMlTabMap: Record<string, string> = {
      medicalProblems: 'medical_problem',
      familyHistory: 'family_history',
      lifestyle: 'lifestyle',
      riskFactor: 'risk_factor',
      allergies: 'allergy',
    };

    return modalCategories.map(cat => {
      const mlTab = modalKeyToMlTabMap[cat.key];
      if (mlTab && emrSuggestions[mlTab]) {
        const mlChips = (emrSuggestions[mlTab] || []).map((s: any) => s.label || s).filter(Boolean);
        // Combine keeping order (suggestions first)
        const existingSet = new Set(cat.options || []);
        const suggestions = mlChips.filter(s => !existingSet.has(s));
        return {
          ...cat,
          options: [...suggestions, ...(cat.options || [])].slice(0, 10),
        };
      }
      return cat;
    });
  }, [modalCategories, emrSuggestions]);

  // Search
  const [searchValue, setSearchValue]             = useState('');
  const [searchResults, setSearchResults]         = useState<any[]>([]);
  const [showSuggestions, setShowSuggestions]     = useState(false);
  const [activeIndex, setActiveIndex]             = useState(-1);
  const [isSearching, setIsSearching]             = useState(false);

  // Modal
  const [modalCategory, setModalCategory]         = useState<{ id: string; label: string } | null>(null);

  // Chip hover
  const [hoveredChip, setHoveredChip]             = useState<number | null>(null);

  const searchRowRef   = useRef<HTMLDivElement>(null);
  const debouncedQuery = useDebouncedValue(searchValue, 300);

  // ── Load most-used + ML suggestions + modal catalog options when section opens ────────────
  useEffect(() => {
    if (!isOpen || !doctorIdStr) return;

    const load = async () => {
      setIsLoadingMlSuggestions(true);

      // 2. Smart Suggestions (ML/Common Suggestions from backend)
      try {
        if (!patientIdStr) {
          setIsLoadingMlSuggestions(false);
          return;
        }

        const suggestionsByTab = await fetchCommonSuggestionsBatch(
          doctorIdStr,
          ['medical_problems', 'lifestyle', 'allergic_information'],
          {
            patient_id: Number(patientIdStr),
            tab_limits: {
              medical_problems: 6,
              lifestyle: 4,
              allergic_information: 4,
            },
          }
        );

        const merged: any[] = [];
        const tabCategoryMap: Record<string, string> = {
          medical_problems: 'medical_problems',
          lifestyle: 'lifestyle',
          allergic_information: 'allergies',
        };
        Object.entries(suggestionsByTab).forEach(([tab, suggestions]) => {
          (suggestions || []).forEach((s: any) => {
            merged.push({
              label: s.chip_label || s.label,
              id: s.chip_id || s.id,
              category_id: tabCategoryMap[tab] || tab,
              confidence: s.confidence || 0,
            });
          });
        });

        if (merged.length > 0) {
          merged.sort((a, b) => b.confidence - a.confidence);
          setMlSuggestions(merged.slice(0, 10));
        }
      } catch (err) {
        console.warn('Could not load smart suggestions:', err);
      } finally {
        setIsLoadingMlSuggestions(false);
      }

      // 3. Category chip options for modals
      //    Try ML on-section-open API first (returns catalog_data with ML-ranked chips)
      //    Fallback → catalog API
      try {
        const mlRes = await fetchMedicalHistoryOnSectionOpen(doctorIdStr, {
          patient_id:    patientIdStr,
          appointment_id: appointmentIdStr,
          session_context: {
            time_of_day:   new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening',
            day_of_week:   ['sunday','monday','tuesday','wednesday','thursday','friday','saturday'][new Date().getDay()],
            clinic_location: 'main',
          },
        });
        const catalogData = mlRes?.data?.catalog_data;
        if (catalogData) {
          setModalCategories(transformToModalCategories(catalogData));
          return; // ML succeeded — done
        }
      } catch {
        // ML API not live yet — fall through to catalog API
      }

      // Fallback: load category list from catalog API (structure only, no default chips)
      try {
        const catRes = await medicalHistoryService.getCategories(doctorIdStr);
        const cats = catRes?.data?.categories || catRes?.data || [];
        if (cats.length) {
          const structureOnly = cats.map((c: any) => ({
            ...c,
            chips: [],
            options: []
          }));
          setModalCategories(transformToModalCategories(structureOnly));
        }
      } catch (err) {
        console.warn('Could not load modal category structure:', err);
        setModalCategories([]); // AddNewQuestionModal will use its own FALLBACK_OPTIONS
      }
    };

    load();
  }, [isOpen, doctorIdStr, patientIdStr, appointmentIdStr]);


  // ── Close suggestions on outside click ────────────────────────────────────
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (searchRowRef.current && !searchRowRef.current.contains(e.target as Node))
        setShowSuggestions(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // ── Trigger search ─────────────────────────────────────────────────────────
  useEffect(() => {
    if (debouncedQuery.length >= 2 && doctorIdStr) runSearch(debouncedQuery);
    else setSearchResults([]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedQuery, doctorIdStr]);

  // ── Search API  POST /apiV1/medical-history/{doctorId}/intelligent-search/ ──
  const runSearch = useCallback(async (query: string) => {
    try {
      setIsSearching(true);
      let res: any = null;
      
      try {
        res = await searchMedicalHistory(doctorIdStr, {
          query,
          patient_id: patientIdStr ? Number(patientIdStr) : undefined,
        } as any);
      } catch (mlErr) {
        console.warn('ML Medical History search failed, trying database search...', mlErr);
      }

      // Fallback: If ML search failed or returned empty results, query the database search API
      if (!res || !Array.isArray(res.results) || res.results.length === 0) {
        try {
          const dbRes = await medicalHistoryService.searchItems(doctorIdStr, query);
          if (dbRes) {
            res = dbRes;
          }
        } catch (dbErr) {
          console.error('Database search fallback failed:', dbErr);
        }
      }

      const flat: any[] = [];
      const selectedLabels = new Set(
        (previewItems || []).map(item => 
          (typeof item === 'string' ? item : (item?.label || item?.name || '')).toLowerCase().trim()
        )
      );

      if (res && Array.isArray(res.results)) {
        res.results.forEach((item: any) => {
          const lbl = item.chip_label || item.label || item.name || item.id;
          if (lbl && !selectedLabels.has(lbl.toLowerCase().trim())) {
            flat.push({
              ...item,
              label: lbl,
              id: item.chip_id || item.id || item.name,
              category_id: item.category_id || null,
              category_display: item.tab_label || item.category_display || '',
            });
          }
        });
      } else {
        const categoriesData = res?.results_by_category || res?.data?.results_by_category;
        if (categoriesData) {
          Object.entries(categoriesData).forEach(([cat, data]: [string, any]) => {
            const rows = Array.isArray(data) ? data : (data?.results || []);
            rows.forEach((item: any) => {
              const lbl = item.name || item.label || item.text || item.id;
              if (lbl && !selectedLabels.has(lbl.toLowerCase().trim())) {
                flat.push({
                  ...item,
                  label:            lbl,
                  id:               item.id   || item._id  || item.name,
                  category_id:      item.category_id || cat || null,
                  category_display: cat.split('_').map((w: string) => w.charAt(0).toUpperCase() + w.slice(1)).join(' '),
                });
              }
            });
          });
        }
      }

      // Merge with local matches
      const seen = new Set(flat.map(x => x.label.toLowerCase().trim()));
      const localMatches = COMMON_ITEMS.filter(item =>
        item.label.toLowerCase().includes(query.toLowerCase()) &&
        !selectedLabels.has(item.label.toLowerCase().trim())
      ).map(item => ({
        id: `local-${item.label.replace(/\s+/g, '_').toLowerCase()}`,
        label: item.label,
        category_id: item.category_id,
        category_display: CATEGORIES.find(c => c.id === item.category_id)?.label || '',
      }));

      localMatches.forEach(item => {
        if (!seen.has(item.label.toLowerCase().trim())) {
          flat.push(item);
          seen.add(item.label.toLowerCase().trim());
        }
      });

      // Allow adding custom history if exact match not found
      if (query && query.trim().length > 0) {
        const exactMatch = flat.some(s => s.label?.toLowerCase() === query.trim().toLowerCase()) ||
                           selectedLabels.has(query.trim().toLowerCase());
        if (!exactMatch) {
          flat.push({
            id: 'custom-' + Date.now(),
            label: query.trim(),
            category_id: 'custom_questions',
            category_display: 'Add as custom item',
          });
        }
      }

      setSearchResults(flat);
    } catch (err) {
      console.error('Search error:', err);
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  }, [doctorIdStr, patientIdStr, previewItems]);

  // ── Add item from search  POST /apiV1/medical-history/items/ ─────────────
  const handleSuggestionClick = useCallback(async (suggestion: any) => {
    setSearchValue('');
    setShowSuggestions(false);
    setActiveIndex(-1);
    try {
      const name = suggestion.label || suggestion.chip_label || (typeof suggestion === 'string' ? suggestion : 'Unknown');
      const catId = suggestion.category_id || suggestion.category || null;
      await medicalHistoryService.createItem(doctorIdStr, { name, category_id: catId });
      onSelectChip?.({ ...suggestion, label: name, category_id: catId });
      onDataChange?.({ selected_items: [], custom_items: [], clinical_notes: '' });
    } catch (err) {
      console.error('Failed to add item:', err);
    }
  }, [doctorIdStr, onDataChange, onSelectChip]);

  // ── Remove chip  DELETE /apiV1/medical-history/items/{id}/ ───────────────
  const handleChipRemove = useCallback(async (item: any) => {
    const id = typeof item === 'string' ? null : item?.id;
    if (id) {
      try { await medicalHistoryService.deleteItem(id); }
      catch (err) { console.error('Failed to delete item:', err); }
    }
    onRemoveChip?.(item);
  }, [onRemoveChip]);

  // ── Modal save  POST /apiV1/medical-history/items/ ────────────────────────
  const handleModalSave = useCallback(async (data: any, categoryId: string) => {
    try {
      const categoryLabelMap: Record<string, string> = {
        medical_problems: 'Medical Problems',
        surgical_history: 'Surgical History',
        family_history: 'Family History',
        lifestyle: 'Life Style',
        risk_factors: 'Risk Factors',
        allergies: 'Allergic Information',
        procedures: 'Procedure',
        other_history: 'Other Medical History',
        custom_questions: 'Custom Questions',
      };

      const formatAnswerLabel = (value: any) => {
        if (!value) return '';
        const normalized = String(value).replace(/_/g, ' ').trim();
        return normalized.charAt(0).toUpperCase() + normalized.slice(1);
      };

      const isYesNoCategory = categoryId === 'surgical_history' || categoryId === 'procedures';

      if (data.selectedItems && Array.isArray(data.selectedItems) && data.selectedItems.length > 0) {
        // Save each selected item separately
        for (const itemLabel of data.selectedItems) {
          const res = await medicalHistoryService.createItem(doctorIdStr, {
            name:        itemLabel,
            category_id: categoryId,
            notes:       data.notes   || '',
            severity:    data.severity || null,
            duration:    data.durationSince ? data.durationSince.format?.('YYYY-MM-DD') : null,
            secondary:   data.secondaryYesNo || null,
          });
          if (res?.success && res.data) {
            onSelectChip?.({
              ...res.data,
              label: itemLabel,
              category_id: categoryId,
            });
          } else {
            onSelectChip?.({ label: itemLabel, category_id: categoryId });
          }
        }
      } else {
        const displayLabel = data.displayLabel || (isYesNoCategory
          ? `${categoryLabelMap[categoryId] || data.label}${data.surgicalAnswer ? ` (${formatAnswerLabel(data.surgicalAnswer)})` : ''}`
          : (data.label || categoryLabelMap[categoryId] || 'Unknown'));

        const res = await medicalHistoryService.createItem(doctorIdStr, {
          name:        displayLabel,
          category_id: categoryId,
          notes:       data.notes   || '',
          severity:    data.severity || null,
          duration:    data.durationSince ? data.durationSince.format?.('YYYY-MM-DD') : null,
          secondary:   data.secondaryYesNo || null,
        });
        if (res?.success && res.data) {
          onSelectChip?.({
            ...res.data,
            label: displayLabel,
            category_id: categoryId,
          });
        } else {
          onSelectChip?.({ label: displayLabel, category_id: categoryId });
        }
      }

      onDataChange?.({ selected_items: [], custom_items: [], clinical_notes: '' });
    } catch (err) {
      console.error('Failed to save modal item:', err);
    } finally {
      setModalCategory(null);
    }
  }, [doctorIdStr, onDataChange, onSelectChip]);

  // ── Keyboard nav ──────────────────────────────────────────────────────────
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if      (e.key === 'ArrowDown') { e.preventDefault(); setActiveIndex(i => Math.min(i + 1, searchResults.length - 1)); }
    else if (e.key === 'ArrowUp')   { e.preventDefault(); setActiveIndex(i => Math.max(i - 1, 0)); }
    else if (e.key === 'Enter' && activeIndex >= 0) { e.preventDefault(); handleSuggestionClick(searchResults[activeIndex]); }
    else if (e.key === 'Escape')    { setShowSuggestions(false); setActiveIndex(-1); }
  };

  const selectedItems = (previewItems || []).reduce((acc: any[], item: any) => {
    const label = typeof item === 'string' ? item : (item?.label || item?.name || '');
    if (!label) return acc;
    const exists = acc.some((x: any) => {
      const xLabel = typeof x === 'string' ? x : (x?.label || x?.name || '');
      return xLabel === label;
    });
    if (!exists) acc.push(item);
    return acc;
  }, []);

  const selectedLabels = React.useMemo(() => {
    return new Set(selectedItems.map((item: any) => 
      typeof item === 'string' ? item : (item?.label || item?.name || '')
    ));
  }, [selectedItems]);

  const visibleMlSuggestions = React.useMemo(() => {
    return mlSuggestions.filter((item: any) => {
      const label = item.label || 'Unknown';
      return !selectedLabels.has(label);
    });
  }, [mlSuggestions, selectedLabels]);

  if (!isOpen) return null;

  return (
    <div ref={ref} className="medical-history-open-panel">
      <div className="medical-history-open-panel-main">



        {/* ── Smart Suggestions (ML/Common Suggestions) ────────────────────── */}
        {visibleMlSuggestions.length > 0 && (
          <div className="medical-history-most-used-section">
            <div className="medical-history-section-header" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>Suggestions</span>
              {isLoadingMlSuggestions && <Spin size="small" />}
            </div>
            <div className="medical-history-chip-list">
              {visibleMlSuggestions.map((item: any, idx: number) => {
                const label = item.label || 'Unknown';
                const pct = item.confidence ? `${(item.confidence * 100).toFixed(0)}%` : '';
                return (
                  <span
                    key={`ml-sug-${label}-${idx}`}
                    className="medical-history-chip ml-suggestion-chip"
                    onClick={() => handleSuggestionClick(item)}
                    style={{
                      border: '1px solid #d3e3fd',
                      backgroundColor: '#f8fafd',
                      color: '#0b57d0',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px'
                    }}
                  >
                    <span>{label}</span>
                    {pct && (
                      <span style={{
                        fontSize: '10px',
                        color: '#0b57d0',
                        opacity: 0.8,
                        fontWeight: 500
                      }}>
                        ({pct})
                      </span>
                    )}
                  </span>
                );
              })}
            </div>
          </div>
        )}


        {/* ── Selected chips (user-selected items) ───────────────────────── */}
        {selectedItems.length > 0 && (
          <div className="medical-history-most-used-section">
            <div className="medical-history-section-header">
              <i className="fas fa-check-circle" />
              <span>Selected</span>
            </div>
            <div className="medical-history-chip-list">
              {selectedItems.map((item: any, idx: number) => {
                const label = typeof item === 'string' ? item : (item?.label || item?.name || 'Unknown');
                return (
                  <span
                    key={`selected-${label}-${idx}`}
                    className="medical-history-chip selected"
                    onClick={() => handleChipRemove(item)}
                  >
                    {label}
                    <i className="fas fa-times chip-delete-icon" />
                  </span>
                );
              })}
            </div>
          </div>
        )}

        {/* ── Search ─────────────────────────────────────────────────────── */}
        <div ref={searchRowRef} className="medical-history-search-row">
          <Input
            className="medical-history-search-input"
            value={searchValue}
            onChange={e => {
              const val = e.target.value;
              setSearchValue(val);
              setShowSuggestions(true);
              setActiveIndex(-1);
              
              if (val.trim().length >= 1) {
                const queryLower = val.trim().toLowerCase();
                const selectedLabels = new Set(
                  (previewItems || []).map(item => 
                    (typeof item === 'string' ? item : (item?.label || item?.name || '')).toLowerCase().trim()
                  )
                );
                
                const matched = COMMON_ITEMS.filter(item =>
                  item.label.toLowerCase().includes(queryLower) && 
                  !selectedLabels.has(item.label.toLowerCase().trim())
                ).map(item => ({
                  id: `local-${item.label.replace(/\s+/g, '_').toLowerCase()}`,
                  label: item.label,
                  category_id: item.category_id,
                  category_display: CATEGORIES.find(c => c.id === item.category_id)?.label || '',
                }));

                const exactMatch = matched.some(s => s.label.toLowerCase() === val.trim().toLowerCase()) || 
                                   selectedLabels.has(val.trim().toLowerCase());
                if (!exactMatch) {
                  matched.push({
                    id: 'custom-' + Date.now(),
                    label: val.trim(),
                    category_id: 'custom_questions',
                    category_display: 'Add as custom item',
                  });
                }
                setSearchResults(matched);
              } else {
                setSearchResults([]);
              }
            }}
            onKeyDown={handleKeyDown}
            onFocus={() => setShowSuggestions(true)}
            placeholder="Enter Medical to save"
            prefix={<SearchOutlined style={{ color: '#0B57D0' }} />}
          />

          {showSuggestions && (searchResults.length > 0 || isSearching) && (
            <div className="medical-history-search-suggestions">
              {isSearching && (
                <div className="medical-history-search-loading">
                  <Spin size="small" style={{ marginRight: 8 }} /> Searching...
                </div>
              )}
              {searchResults.map((s: any, i: number) => (
                <div
                  key={`${s.id}-${i}`}
                  className={`medical-history-suggestion-item${i === activeIndex ? ' selected' : ''}`}
                  onMouseDown={e => { e.preventDefault(); handleSuggestionClick(s); }}
                  onMouseEnter={() => setActiveIndex(i)}
                >
                  <span className="suggestion-label">{s.label}</span>
                  <span className="suggestion-category">{s.category_display || s.category || ''}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ── Categories ─────────────────────────────────────────────────── */}
        <div className="medical-history-categories-row">
          {CATEGORIES.map(cat => (
            <div
              key={cat.id}
              className="medical-history-category-chip"
              onClick={async () => {
                const modalKey = MODAL_KEY_MAP[cat.id] || cat.id;
                
                // 1. Try Common/ML Suggestions API
                let mlOptions: string[] | null = null;
                if (patientIdStr) {
                  try {
                    const backendTab = mapFrontendToBackendTab(cat.id);
                    const res = await fetchCommonSuggestions(doctorIdStr, {
                      tab: backendTab,
                      patient_id: patientIdStr ? Number(patientIdStr) : undefined,
                      limit: 10
                    });
                    if (res?.suggestions?.length > 0) {
                      mlOptions = res.suggestions.map((s: any) => s.chip_label || s.label).slice(0, 10);
                    }
                  } catch (err) {
                    console.warn('Common suggestions failed, falling back to static catalog', err);
                  }
                }

                let finalOptions = mlOptions || [];

                if (finalOptions && finalOptions.length > 0) {
                  setModalCategories(prev => {
                    const next = [...prev];
                    const idx = next.findIndex(c => c.key === modalKey);
                    if (idx >= 0) {
                      next[idx] = { ...next[idx], options: finalOptions };
                    } else {
                      next.push({
                        key: modalKey,
                        label: cat.label,
                        type: 'chip_selection',
                        options: finalOptions
                      });
                    }
                    return next;
                  });
                }

                setModalCategory(cat);
                onCategoryClick?.({ id: cat.id, name: cat.label });
              }}
            >
              <span>{cat.label}</span>
              <span>
                <svg width="14" height="14" viewBox="0 0 20 20" fill="none">
                  <path d="M10 5V15M5 10H15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </span>
            </div>
          ))}
        </div>

      </div>

      {/* ── Category Modal ─────────────────────────────────────────────────── */}
      <CategoryModal
        category={modalCategory}
        categories={finalModalCategories}
        onSave={handleModalSave}
        onClose={() => setModalCategory(null)}
        onSearch={async (query: string, modalKey?: string) => {
          const actualCatId = modalKey
            ? (Object.keys(MODAL_KEY_MAP).find(k => MODAL_KEY_MAP[k] === modalKey) || modalKey)
            : undefined;
          const backendTab = actualCatId ? mapFrontendToBackendTab(actualCatId) : undefined;
          
          try {
            const res: any = await searchMedicalHistory(doctorIdStr, {
              query,
              tab: backendTab,
              patient_id: patientIdStr ? Number(patientIdStr) : undefined,
            } as any);
            if (res && Array.isArray(res.results)) {
              return res.results.map((item: any) => item.chip_label || item.label).filter(Boolean);
            }
            return [];
          } catch (err) {
            console.error('Intelligent search failed in modal, falling back to standard search', err);
            const fallbackRes = await medicalHistoryService.searchItems(doctorIdStr, query);
            const flat: string[] = [];
            if (fallbackRes?.data?.results_by_category) {
              Object.values(fallbackRes.data.results_by_category).forEach((catData: any) => {
                const rows = Array.isArray(catData) ? catData : (catData?.results || []);
                rows.forEach((item: any) => {
                  const lbl = item.name || item.label || item.text;
                  if (lbl) flat.push(lbl);
                });
              });
            }
            return flat;
          }
        }}
        onCategorySelect={async (modalKey: string) => {
          const actualCatId = Object.keys(MODAL_KEY_MAP).find(k => MODAL_KEY_MAP[k] === modalKey) || modalKey;
          
          // 1. Try Common Suggestions API
          let mlOptions: string[] | null = null;
          try {
            const backendTab = mapFrontendToBackendTab(actualCatId);
            const res = await fetchCommonSuggestions(doctorIdStr, {
              tab: backendTab,
              patient_id: patientIdStr ? Number(patientIdStr) : undefined,
              limit: 10
            });
            if (res?.suggestions?.length > 0) {
              mlOptions = res.suggestions.map((s: any) => s.chip_label || s.label).slice(0, 10);
            }
          } catch (err) {
            console.warn('Common suggestions failed for sidebar selection, falling back to static catalog', err);
          }

          let finalOptions = mlOptions || [];

          if (finalOptions && finalOptions.length > 0) {
            setModalCategories(prev => {
              const next = [...prev];
              const idx = next.findIndex(c => c.key === modalKey);
              if (idx >= 0) {
                next[idx] = { ...next[idx], options: finalOptions };
              } else {
                next.push({
                  key: modalKey,
                  label: CATEGORIES.find(c => c.id === actualCatId || MODAL_KEY_MAP[c.id] === modalKey)?.label || actualCatId,
                  type: 'chip_selection',
                  options: finalOptions
                });
              }
              return next;
            });
          }
        }}
      />
    </div>
  );
});

MedicalHistorySection.displayName = 'MedicalHistorySection';
export default MedicalHistorySection;
