// MedicalHistorySection.tsx - Merged: JSX styling + real APIs + TypeScript
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Input, Spin } from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import { MedicalHistorySectionProps } from './types';
import { CategoryModal } from './components/CategoryModal';
import medicalHistoryService from '../../../services/medicalHistoryService';
import { fetchMedicalHistoryOnSectionOpen } from './api';
import './MedicalHistorySectionJSX.css';
import { useDebouncedValue } from '../shared/useDebounce';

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

// ── Component ─────────────────────────────────────────────────────────────────
export const MedicalHistorySection = React.forwardRef<any, MedicalHistorySectionProps>(({
  isOpen, doctorId, patientId, appointmentId,
  previewItems, onRemoveChip, onClearAll, onCategoryClick, onSelectChip,
  onPastHistory, onDataChange, medicalHistorySaving,
}, ref) => {

  const doctorIdStr =
    doctorId == null || doctorId === "" ? "" : String(doctorId);
  const patientIdStr =
    patientId == null || patientId === "" ? "" : String(patientId);
  const appointmentIdStr =
    appointmentId == null || appointmentId === "" ? "" : String(appointmentId);

  // Most-used items loaded from API
  const [mostUsedItems, setMostUsedItems]         = useState<any[]>([]);
  const [isLoadingMostUsed, setIsLoadingMostUsed] = useState(false);

  // Modal category options (from ML API or catalog API fallback)
  const [modalCategories, setModalCategories]     = useState<any[]>([]);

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

  // ── Load most-used + modal catalog options when section opens ────────────
  useEffect(() => {
    if (!isOpen || !doctorIdStr) return;

    const load = async () => {
      setIsLoadingMostUsed(true);

      // 1. Most-used chips (always from real API)
      try {
        const res = await medicalHistoryService.getMostUsed(doctorIdStr);
        const items = res?.data?.items || res?.data?.most_used || res?.data || [];
        setMostUsedItems(Array.isArray(items) ? items : []);
      } catch (err) {
        console.warn('Could not load most-used medical history:', err);
        setMostUsedItems([]);
      } finally {
        setIsLoadingMostUsed(false);
      }

      // 2. Category chip options for modals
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

      // Fallback: load category list from catalog API
      try {
        const catRes = await medicalHistoryService.getCategories(doctorIdStr);
        const cats = catRes?.data?.categories || catRes?.data || [];
        if (cats.length) {
          setModalCategories(transformToModalCategories(cats));
        }
      } catch (err) {
        console.warn('Could not load modal category chips:', err);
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

  // ── Search API  POST /apiV1/medical-history/search/ ───────────────────────
  const runSearch = useCallback(async (query: string) => {
    try {
      setIsSearching(true);
      const res = await medicalHistoryService.searchItems(doctorIdStr, query);
      const flat: any[] = [];
      if (res?.data?.results_by_category) {
        Object.entries(res.data.results_by_category).forEach(([cat, data]: [string, any]) => {
          const rows = Array.isArray(data) ? data : (data?.results || []);
          rows.forEach((item: any) => flat.push({
            ...item,
            label:            item.name || item.label || item.text || item.id,
            id:               item.id   || item._id  || item.name,
            category_display: cat.split('_').map((w: string) => w.charAt(0).toUpperCase() + w.slice(1)).join(' '),
          }));
        });
      }
      setSearchResults(flat);
    } catch (err) {
      console.error('Search error:', err);
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  }, [doctorIdStr]);

  // ── Add item from search  POST /apiV1/medical-history/items/ ─────────────
  const handleSuggestionClick = useCallback(async (suggestion: any) => {
    setSearchValue('');
    setShowSuggestions(false);
    setActiveIndex(-1);
    try {
      await medicalHistoryService.createItem(doctorIdStr, { name: suggestion.label, category_id: suggestion.category_id || null });
      onSelectChip?.(suggestion);
      onDataChange?.({ selected_items: [], custom_items: [], clinical_notes: '' });
    } catch (err) {
      console.error('Failed to add item:', err);
    }
  }, [doctorIdStr, onDataChange, onSelectChip]);

  // ── Remove chip  DELETE /apiV1/medical-history/items/{id}/ ───────────────
  const handleChipRemove = useCallback(async (item: any, source: 'mostUsed' | 'preview') => {
    if (source === 'mostUsed') {
      // Keep Most used API-driven only; do not allow user-side mutation.
      return;
    }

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

  if (!isOpen) return null;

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

  return (
    <div ref={ref} className="medical-history-open-panel">
      <div className="medical-history-open-panel-main">

        {/* ── Most used suggestions (from API) ────────────────────────────── */}
        {isLoadingMostUsed ? (
          <div className="medical-history-section-header">
            <Spin size="small" style={{ marginRight: 8 }} />
            <span>Loading most used...</span>
          </div>
        ) : mostUsedItems.length > 0 && (
          <div className="medical-history-most-used-section">
            <div className="medical-history-section-header">
              <i className="fas fa-lightbulb" />
              <span>Most used</span>
            </div>
            <div className="medical-history-chip-list">
              {mostUsedItems.map((item: any, idx: number) => {
                const label = typeof item === 'string' ? item : (item?.label || item?.name || 'Unknown');
                return (
                  <span
                    key={`${label}-${idx}`}
                    className="medical-history-chip"
                    onClick={() => handleSuggestionClick(item)}
                  >
                    {label}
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
                    onClick={() => handleChipRemove(item, 'preview')}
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
            onChange={e => { setSearchValue(e.target.value); setShowSuggestions(true); setActiveIndex(-1); }}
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
                const existingCat = modalCategories.find(c => c.key === modalKey);
                
                // If ML didn't return any chips for this category, fetch default chips as fallback
                if (!existingCat || !existingCat.options || existingCat.options.length === 0) {
                  try {
                    const res = await medicalHistoryService.getChipsForCategory(doctorIdStr, cat.id, { limit: 20 });
                    if (res?.chips?.length) {
                      const newOptions = res.chips.map((c: any) => c.label);
                      setModalCategories(prev => {
                        const next = [...prev];
                        const idx = next.findIndex(c => c.key === modalKey);
                        if (idx >= 0) {
                          next[idx] = { ...next[idx], options: newOptions };
                        } else {
                          next.push({
                            key: modalKey,
                            label: cat.label,
                            type: 'chip_selection',
                            options: newOptions
                          });
                        }
                        return next;
                      });
                    }
                  } catch (err) {
                    console.warn('Failed to fetch fallback chips', err);
                  }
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
        categories={modalCategories}
        onSave={handleModalSave}
        onClose={() => setModalCategory(null)}
        onSearch={async (query: string) => {
          const res = await medicalHistoryService.searchItems(doctorIdStr, query);
          return res?.data || {};
        }}
        onCategorySelect={async (modalKey: string) => {
          const actualCatId = Object.keys(MODAL_KEY_MAP).find(k => MODAL_KEY_MAP[k] === modalKey) || modalKey;
          const existingCat = modalCategories.find(c => c.key === modalKey);
          
          if (!existingCat || !existingCat.options || existingCat.options.length === 0) {
            try {
              const res = await medicalHistoryService.getChipsForCategory(doctorIdStr, actualCatId, { limit: 20 });
              if (res?.chips?.length) {
                const newOptions = res.chips.map((c: any) => c.label);
                setModalCategories(prev => {
                  const next = [...prev];
                  const idx = next.findIndex(c => c.key === modalKey);
                  if (idx >= 0) {
                    next[idx] = { ...next[idx], options: newOptions };
                  } else {
                    next.push({
                      key: modalKey,
                      label: CATEGORIES.find(c => c.id === actualCatId || MODAL_KEY_MAP[c.id] === modalKey)?.label || actualCatId,
                      type: 'chip_selection',
                      options: newOptions
                    });
                  }
                  return next;
                });
              }
            } catch (err) {
              console.warn('Failed to fetch fallback chips for sidebar selection', err);
            }
          }
        }}
      />
    </div>
  );
});

MedicalHistorySection.displayName = 'MedicalHistorySection';
export default MedicalHistorySection;
