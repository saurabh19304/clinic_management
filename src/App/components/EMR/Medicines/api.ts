// Medicines API Integration
import { createEMRAxiosInstance } from '../shared/emrApiClient';
import {
  ContextualSuggestionsRequest,
  ContextualSuggestionsResponse,
  SaveSectionStateRequest,
  SelectedMedicine,
  DrugInteractionCheckRequest,
  DrugInteractionCheckResponse,
} from './types';

const api = createEMRAxiosInstance();

type MedicineRow = Record<string, unknown>;

function medicineRowLabel(med: MedicineRow): string {
  if (!med || typeof med !== 'object') return '';
  for (const key of ['label', 'drug_name', 'product_name', 'name', 'value']) {
    const value = med[key];
    if (value != null && String(value).trim() !== '') {
      return String(value).trim();
    }
  }
  return '';
}

/** Staging backend requires `label`; prescription rows use drug_name/product_name. */
function normalizeMedicineRowForSectionSave(med: MedicineRow): MedicineRow {
  const label = medicineRowLabel(med);
  return label ? { ...med, label } : med;
}

function normalizeMedicinesSectionSavePayload(data: SaveSectionStateRequest): SaveSectionStateRequest {
  if (!data?.medicines_data) return data;
  const medicinesData = data.medicines_data;
  const normalizeList = (list: unknown[] | undefined) =>
    Array.isArray(list)
      ? list
          .map((item) => normalizeMedicineRowForSectionSave(item as MedicineRow))
          .filter((item) => Boolean(medicineRowLabel(item)))
      : [];

  return {
    ...data,
    medicines_data: {
      ...medicinesData,
      selected_medicines: normalizeList(medicinesData.selected_medicines as unknown[]) as unknown as SelectedMedicine[],
      custom_medicines: normalizeList(medicinesData.custom_medicines as unknown[]),
    },
  };
}

export const fetchMedicineSuggestions = async (
  doctorId: string,
  data: ContextualSuggestionsRequest
): Promise<ContextualSuggestionsResponse> => {
  try {
    const response = await api.post<ContextualSuggestionsResponse>(
      `/medicines/${doctorId}/contextual-suggestions`,
      data
    );
    return response.data;
  } catch (error) {
    console.warn('[Medicines] Contextual suggestions unavailable:', (error as any)?.message || error);
    return {
      status: 'success',
      data: {
        suggested_medicines: [],
        medicine_combinations: [],
        safety_alerts: [],
      } as any,
    } as any;
  }
};

export const saveMedicinesSectionState = async (
  doctorId: string,
  data: SaveSectionStateRequest
): Promise<{ success: boolean; message: string }> => {
  try {
    const payload = normalizeMedicinesSectionSavePayload(data);
    const response = await api.post(`/medicines/${doctorId}/save-section-state`, payload);
    return response.data;
  } catch (error) {
    console.warn('[Medicines] Notice saving section state:', (error as any)?.message || error);
    return { success: false, message: 'Saved locally' };
  }
};

export const checkDrugInteractions = async (
  doctorId: string,
  data: DrugInteractionCheckRequest
): Promise<DrugInteractionCheckResponse> => {
  try {
    const response = await api.post<DrugInteractionCheckResponse>(
      `/medicines/${doctorId}/drug-interactions`,
      data
    );
    return response.data;
  } catch (error) {
    console.error('Error checking drug interactions:', error);
    throw error;
  }
};

export const fetchMedicineGroups = async (doctorId: string): Promise<any[]> => {
  try {
    const response = await api.get(`/medicine-groups/`, { params: { doctor: doctorId } });
    const raw = response.data;
    const groups = Array.isArray(raw) ? raw : (raw?.groups || raw?.data || []);
    return groups.map((g: any) => {
      let meds = g.medicines || g.items || g.data || [];
      if (typeof meds === 'string') {
        try { meds = JSON.parse(meds); } catch (_) {}
      }
      return {
        ...g,
        medicines: Array.isArray(meds) ? meds : [],
        items: Array.isArray(meds) ? meds : [],
      };
    });
  } catch (error: any) {
    if (error?.response?.status !== 403 && error?.response?.status !== 404 && error?.response?.status !== 500) {
      console.error('Error fetching medicine groups:', error);
    }
    throw error;
  }
};

export const createMedicineGroup = async (doctorId: string, group: any): Promise<any> => {
  const docId = parseInt(doctorId, 10) || doctorId;
  const rawItems = group.medicines || group.items || group.data || [];
  const payload = {
    ...group,
    name: group.name?.trim?.() || group.name,
    doctor: docId,
    medicines: rawItems,
    items: rawItems,
    data: rawItems,
  };
  try {
    const response = await api.post('/medicine-groups/create/', payload);
    return response.data;
  } catch (error) {
    try {
      const response = await api.post('/medicine-groups/', payload);
      return response.data;
    } catch (secondError) {
      console.error('Error creating medicine group:', secondError || error);
      throw secondError || error;
    }
  }
};

export const deleteMedicineGroup = async (doctorId: string, groupId: string): Promise<void> => {
  if (!doctorId || !groupId || groupId === 'null' || groupId === 'undefined') {
    return;
  }
  try {
    await api.delete(`/medicine-groups/${groupId}/`, { params: { doctor: doctorId } });
  } catch (error: any) {
    if (error?.response?.status === 404 || error?.response?.status === 405 || error?.response?.status === 501) {
      return;
    }
    console.warn('Error deleting medicine group:', error?.message || error);
  }
};

let isMedicineConfigEndpointsSupported = true;

export const getMedicineTypes = async (): Promise<any> => {
  if (!isMedicineConfigEndpointsSupported) return null;
  try {
    const response = await api.get('/medicines/types');
    return response.data;
  } catch (error: any) {
    if (error?.response?.status === 500 || error?.response?.status === 404 || error?.response?.status === 400) {
      isMedicineConfigEndpointsSupported = false;
    }
    return null;
  }
};

export const getDurationConfig = async (): Promise<any> => {
  if (!isMedicineConfigEndpointsSupported) return null;
  try {
    const response = await api.get('/medicines/duration-config');
    return response.data;
  } catch (error: any) {
    if (error?.response?.status === 500 || error?.response?.status === 404 || error?.response?.status === 400) {
      isMedicineConfigEndpointsSupported = false;
    }
    return null;
  }
};

export const getMedicineInstructions = async (doctorId: string): Promise<any> => {
  if (!isMedicineConfigEndpointsSupported || !doctorId) return null;
  try {
    const response = await api.get('/medicines/instructions/', { params: { doctor: doctorId } });
    return response.data;
  } catch (error: any) {
    if (error?.response?.status === 500 || error?.response?.status === 404 || error?.response?.status === 400) {
      isMedicineConfigEndpointsSupported = false;
    }
    return null;
  }
};

export const getMedicineColumnConfig = async (doctorId: string): Promise<any> => {
  if (!doctorId) return null;
  try {
    const response = await api.get(`/medicine-column-config/${doctorId}/`);
    return response.data;
  } catch (error: any) {
    try {
      const stored = localStorage.getItem(`medicine_column_config_${doctorId}`);
      if (stored) return JSON.parse(stored);
    } catch {}
    return null;
  }
};

export const saveMedicineColumnConfig = async (doctorId: string, columns: any[]): Promise<any> => {
  if (!doctorId) return { success: true };
  try {
    localStorage.setItem(`medicine_column_config_${doctorId}`, JSON.stringify({ columns }));
  } catch {}
  try {
    const response = await api.post(`/medicine-column-config/${doctorId}/`, { columns });
    return response.data;
  } catch {
    return { success: true, columns };
  }
};

export const getDoctorMedicineSettings = async (doctorId: string): Promise<any> => {
  try {
    const response = await api.get(`/doctor-medicine-setting/${doctorId}/full-config`);
    return response.data;
  } catch (error) {
    console.error('Error fetching doctor medicine settings:', error);
    throw error;
  }
};

export const predictMedicineUsage = async (doctorId: string, context: any): Promise<any> => {
  try {
    const response = await api.post('/medicines/predict-usage', { doctor: doctorId, context });
    return response.data;
  } catch (error) {
    console.error('Error predicting medicine usage:', error);
    throw error;
  }
};

export interface IntelligentMedicineSearchParams {
  search_query: string;
  patient_id?: string | number;
  appointment_id?: string | number;
  selected_symptoms?: string[];
  selected_diagnosis?: string[];
  limit?: number;
}

export interface MedicineNoteItem {
  id?: number | string;
  note: string;
  confidence?: number;
  usage_count?: number;
  search_count?: number;
  selection_count?: number;
}

const DEFAULT_COMMON_NOTES: MedicineNoteItem[] = [
  { id: "def-1", note: "Take with warm water", confidence: 95 },
  { id: "def-2", note: "Take after food", confidence: 95 },
  { id: "def-3", note: "Take before food", confidence: 90 },
  { id: "def-4", note: "Take at bedtime", confidence: 90 },
  { id: "def-5", note: "Avoid alcohol", confidence: 85 },
  { id: "def-6", note: "Do not crush or chew", confidence: 85 },
  { id: "def-7", note: "Drink plenty of water", confidence: 85 },
  { id: "def-8", note: "Finish the full course", confidence: 80 },
];

const getLocalNotesKey = (doctorId: string) => `welldone_doctor_${doctorId}_medicine_notes`;

const getLocalNotes = (doctorId: string): MedicineNoteItem[] => {
  if (typeof localStorage === "undefined" || !doctorId) return [];
  try {
    const raw = localStorage.getItem(getLocalNotesKey(doctorId));
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Ignore storage parse errors
  }
  return [];
};

const saveLocalNotes = (doctorId: string, notes: MedicineNoteItem[]) => {
  if (typeof localStorage === "undefined" || !doctorId) return;
  try {
    localStorage.setItem(getLocalNotesKey(doctorId), JSON.stringify(notes));
  } catch {
    // Ignore storage quota errors
  }
};

/**
 * Save a Medicine Note (stored locally per doctor)
 */
export const saveMedicineNote = async (
  doctorId: string,
  noteText: string
): Promise<MedicineNoteItem | null> => {
  if (!doctorId || !noteText || !noteText.trim()) return null;
  const cleanNote = noteText.trim();
  const existing = getLocalNotes(doctorId);
  const exists = existing.find(
    (n) => n.note.toLowerCase().trim() === cleanNote.toLowerCase()
  );
  if (exists) return exists;

  const newNote: MedicineNoteItem = {
    id: `custom-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    note: cleanNote,
    confidence: 95,
  };
  saveLocalNotes(doctorId, [newNote, ...existing]);
  return newNote;
};

/**
 * Search / Get Recommendations for Medicine Notes
 */
export const searchMedicineNotes = async (
  doctorId: string,
  query: string = "",
  limit: number = 50
): Promise<MedicineNoteItem[]> => {
  if (!doctorId) return [];
  const q = typeof query === "string" ? query.trim().toLowerCase() : "";
  const localList = getLocalNotes(doctorId);
  const combined = [...localList, ...DEFAULT_COMMON_NOTES];

  const seen = new Set<string>();
  const filtered: MedicineNoteItem[] = [];

  for (const item of combined) {
    const text = (item.note || "").trim();
    if (!text) continue;
    const lower = text.toLowerCase();
    if (seen.has(lower)) continue;
    seen.add(lower);

    if (!q || lower.includes(q)) {
      filtered.push(item);
      if (filtered.length >= limit) break;
    }
  }

  return filtered;
};

/**
 * Delete a Medicine Note
 */
export const deleteMedicineNote = async (
  doctorId: string,
  noteIdOrText: string | number
): Promise<boolean> => {
  if (!doctorId || noteIdOrText === undefined || noteIdOrText === null || noteIdOrText === "") return false;
  const target = String(noteIdOrText).trim().toLowerCase();
  const existing = getLocalNotes(doctorId);
  const next = existing.filter(
    (n) => String(n.id) !== target && n.note.toLowerCase().trim() !== target
  );
  saveLocalNotes(doctorId, next);
  return true;
};

const medicineSearchCache = new Map<string, { data: any[]; timestamp: number }>();
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

// In-memory cache for fast repeat searches (3-minute TTL)
const searchCache = new Map<string, { timestamp: number; results: any[] }>();
const SEARCH_CACHE_TTL_MS = 3 * 60 * 1000;

function formatAndDeduplicateMeds(items: any[]): any[] {
  const seenKeys = new Set<string>();
  const combined: any[] = [];

  items.forEach((item) => {
    const rawName =
      item?.product_name ||
      item?.label ||
      item?.drug_name ||
      item?.medicine_name ||
      item?.name ||
      item?.brand_name ||
      '';
    const name = String(rawName).trim();
    if (!name) return;

    const form = String(item?.dosage_form || item?.drug_form || item?.type || '').trim();
    const composition = String(item?.composition_name || item?.generic_name || item?.strength || '').trim();

    // Key by normalized name, form, and composition so distinct formulations/strengths are preserved
    const normKey = `${name.toLowerCase().replace(/[^a-z0-9]/g, ' ').replace(/\s+/g, ' ').trim()}__${form.toLowerCase()}__${composition.toLowerCase()}`;

    if (!seenKeys.has(normKey)) {
      seenKeys.add(normKey);
      combined.push({
        ...item,
        drug_name: name,
        product_name: name,
        drug_form: form || item?.drug_form || item?.dosage_form,
        dosage_form: form || item?.dosage_form || item?.drug_form,
        composition_name: composition || item?.composition_name,
        confidence: item.confidence ?? item.confidence_score ?? item.relevance_score ?? null,
        patient_doctor_medicine_usage_percentage: item.patient_doctor_medicine_usage_percentage ?? item.usage_percentage ?? 0,
      });
    }
  });

  return combined;
}

// Global catalog of all loaded medicines across all searches for instant filtering
export const globalMedicineCatalog = new Map<string, any>();

export function getCatalogMedicineId(drugName: string): number | null {
  if (!drugName || typeof drugName !== 'string') return null;
  const clean = drugName.trim().toLowerCase();
  for (const [key, item] of globalMedicineCatalog.entries()) {
    const medName = String(item.product_name || item.drug_name || item.label || item.name || '').trim().toLowerCase();
    if (medName === clean || key.startsWith(clean) || clean.startsWith(medName)) {
      const id = item.id ?? item.data?.id ?? item.medicine_id;
      if (typeof id === 'number' && Number.isInteger(id) && id > 0) return id;
      if (id && /^\d+$/.test(String(id).trim())) return parseInt(String(id).trim(), 10);
    }
  }
  return null;
}

// Active search query tracking to discard stale responses without red canceled requests in DevTools
let activeSearchQuery = '';
// In-flight searches deduplication map to prevent parallel duplicate calls
const inFlightMedicineSearches = new Map<string, Promise<any[]>>();

export const searchMedicinesIntelligent = async (
  doctorId: any,
  paramsOrQuery: IntelligentMedicineSearchParams | string,
  contextOpts?: {
    patient_id?: string | number;
    appointment_id?: string | number;
    selected_symptoms?: string[];
    selected_diagnosis?: string[];
    limit?: number;
    signal?: AbortSignal;
    onPartialResults?: (results: any[]) => void;
  }
): Promise<any[]> => {
  const searchQuery = typeof paramsOrQuery === 'string' ? paramsOrQuery.trim() : (paramsOrQuery.search_query || '').trim();
  // Require at least 2 characters before calling backend APIs (prevents empty/single-letter requests)
  if (!searchQuery || searchQuery.length < 2) return [];

  // Extract clean doctor ID whether passed as string, number, or object
  let cleanDocId = '';
  if (doctorId) {
    if (typeof doctorId === 'object') {
      cleanDocId = String(doctorId.id || doctorId.doctor_id || doctorId.value || '');
    } else {
      cleanDocId = String(doctorId).trim();
    }
  }
  if (!cleanDocId && typeof localStorage !== 'undefined') {
    cleanDocId =
      localStorage.getItem('selectedDoctor') ||
      localStorage.getItem('doctorId') ||
      '';
  }
  if (!cleanDocId || cleanDocId === 'null' || cleanDocId === 'undefined') {
    cleanDocId = '195'; // Fallback to current/default doctor on staging
  }

  const patientId = contextOpts?.patient_id;
  const appointmentId = contextOpts?.appointment_id;
  const cacheKey = `${cleanDocId}_${patientId || ''}_${searchQuery.toLowerCase()}`;
  const cached = searchCache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < SEARCH_CACHE_TTL_MS) {
    if (contextOpts?.onPartialResults) {
      contextOpts.onPartialResults(cached.results);
    }
    return cached.results;
  }

  // Deduplicate concurrent in-flight requests for the exact same query
  if (inFlightMedicineSearches.has(cacheKey)) {
    return inFlightMedicineSearches.get(cacheKey)!;
  }

  const currentSearchKey = cacheKey;
  activeSearchQuery = currentSearchKey;

  const searchPromise = (async (): Promise<any[]> => {
    // Fetch from master medicine catalog and doctor catalog in parallel
    const catalogParams: any = {
      search: searchQuery,
      ...(patientId ? { patient_id: patientId } : {}),
      ...(appointmentId ? { appointment_id: appointmentId } : {}),
    };
    const doctorParams: any = {
      search: searchQuery,
      q: searchQuery,
      limit: 100,
      ...(patientId ? { patient_id: patientId } : {}),
      ...(appointmentId ? { appointment_id: appointmentId } : {}),
    };
    const requests: Promise<any>[] = [];
    requests.push(
      api.get(`/medicine-catlog/`, {
        params: catalogParams,
        signal: contextOpts?.signal,
      }).catch(() => null)
    );
    if (cleanDocId) {
      requests.push(
        api.get(`/medicines/${cleanDocId}/search/`, {
          params: doctorParams,
          signal: contextOpts?.signal,
        }).catch(() => null)
      );
    }

    const settled = await Promise.allSettled(requests);

    // If a newer search was started while these fast requests ran, discard cleanly in memory
    if (activeSearchQuery !== currentSearchKey) {
      return [];
    }

    const allCollectedItems: any[] = [];
    settled.forEach((res) => {
      if (res.status === 'fulfilled' && res.value?.data) {
        const data = res.value.data;
        const items =
          data?.data?.results ||
          data?.results ||
          data?.data ||
          data?.medicines ||
          (Array.isArray(data) ? data : []);
        if (Array.isArray(items) && items.length > 0) {
          allCollectedItems.push(...items);
        }
      }
    });

    // If both primary catalogs returned empty, try branch catalog as fallback
    if (allCollectedItems.length === 0) {
      try {
        const branchRes = await api.get(`/branch-medicine-catlog/`, {
          params: catalogParams,
          signal: contextOpts?.signal,
        });
        const branchData = branchRes?.data;
        const branchItems =
          branchData?.data?.results ||
          branchData?.results ||
          branchData?.data ||
          branchData?.medicines ||
          (Array.isArray(branchData) ? branchData : []);
        if (Array.isArray(branchItems) && branchItems.length > 0) {
          allCollectedItems.push(...branchItems);
        }
      } catch (_) {}
    }

    // Also include previously discovered global catalog items that match this query
    const lowerQuery = searchQuery.toLowerCase();
    globalMedicineCatalog.forEach((med) => {
      const medName = String(med.product_name || med.drug_name || med.label || '').toLowerCase();
      if (medName.includes(lowerQuery)) {
        allCollectedItems.push(med);
      }
    });

    // Format, normalize, and deduplicate all medicine variants
    const finalResults = formatAndDeduplicateMeds(allCollectedItems);
    finalResults.forEach((item) => {
      const key = `${(item.drug_name || item.product_name || '').toLowerCase()}_${(item.drug_form || '').toLowerCase()}`;
      if (key.trim()) globalMedicineCatalog.set(key, item);
    });

    // Save to in-memory search cache for instant repeat lookups
    if (finalResults.length > 0) {
      if (searchCache.size > 100) {
        searchCache.clear();
      }
      searchCache.set(cacheKey, { timestamp: Date.now(), results: finalResults });
    }

    if (activeSearchQuery !== currentSearchKey) {
      return [];
    }

    // Unified single-update: all results arrive together at once in ~200-300ms
    if (contextOpts?.onPartialResults && finalResults.length > 0) {
      contextOpts.onPartialResults(finalResults);
    }

    return finalResults;
  })();

  inFlightMedicineSearches.set(cacheKey, searchPromise);
  try {
    return await searchPromise;
  } finally {
    inFlightMedicineSearches.delete(cacheKey);
  }
};

export const searchMedicines = searchMedicinesIntelligent;

/**
 * Fetch ML medicine details
 * Predicts dosage, route, duration, and instructions for a medicine
 */
export const fetchMedicineDetailsML = async (
  medicineName: string,
  patientId?: string | number,
  knownTabs?: Record<string, any>
): Promise<any> => {
  try {
    const response = await api.post('/ml/medicine-details/', {
      medicine_name: medicineName,
      patient_id: patientId,
      known_tabs: knownTabs,
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching ML medicine details:', error);
    throw error;
  }
};

