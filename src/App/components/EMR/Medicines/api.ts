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
    console.error('Error fetching medicine suggestions:', error);
    throw error;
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
    console.error('Error saving medicines:', error);
    throw error;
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
    return response.data?.groups || [];
  } catch (error: any) {
    if (error?.response?.status !== 403 && error?.response?.status !== 404 && error?.response?.status !== 500) {
      console.error('Error fetching medicine groups:', error);
    }
    throw error;
  }
};

export const createMedicineGroup = async (doctorId: string, group: any): Promise<any> => {
  try {
    const response = await api.post('/medicine-groups/create/', { ...group, doctor: doctorId });
    return response.data;
  } catch (error) {
    console.error('Error creating medicine group:', error);
    throw error;
  }
};

export const deleteMedicineGroup = async (doctorId: string, groupId: string): Promise<void> => {
  try {
    await api.delete(`/medicine-groups/${groupId}/`, { params: { doctor: doctorId } });
  } catch (error) {
    console.error('Error deleting medicine group:', error);
    throw error;
  }
};

export const getMedicineTypes = async (): Promise<any> => {
  try {
    const response = await api.get('/medicines/types');
    return response.data;
  } catch (error) {
    console.error('Error fetching medicine types:', error);
    throw error;
  }
};

export const getDurationConfig = async (): Promise<any> => {
  try {
    const response = await api.get('/medicines/duration-config');
    return response.data;
  } catch (error) {
    console.error('Error fetching duration config:', error);
    throw error;
  }
};

export const getMedicineInstructions = async (doctorId: string): Promise<any> => {
  try {
    const response = await api.get('/medicines/instructions', { params: { doctor: doctorId } });
    return response.data;
  } catch (error) {
    console.error('Error fetching medicine instructions:', error);
    throw error;
  }
};

export const getMedicineColumnConfig = async (doctorId: string): Promise<any> => {
  try {
    const response = await api.get(`/medicine-column-config/${doctorId}/`);
    return response.data;
  } catch (error) {
    console.error('Error fetching medicine column config:', error);
    throw error;
  }
};

export const saveMedicineColumnConfig = async (doctorId: string, columns: any[]): Promise<any> => {
  try {
    const response = await api.post(`/medicine-column-config/${doctorId}/`, { columns });
    return response.data;
  } catch (error) {
    console.error('Error saving medicine column config:', error);
    throw error;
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

/**
 * Save a Medicine Note to the backend
 * POST /apiV1/medicine-settings/
 */
export const saveMedicineNote = async (
  doctorId: string,
  noteText: string
): Promise<MedicineNoteItem | null> => {
  if (!doctorId || !noteText || !noteText.trim()) return null;
  const cleanNote = noteText.trim();
  try {
    const response = await api.post(`/medicine-settings/`, {
      setting_type: "internal_notes",
      title: cleanNote,
      doctor: doctorId,
    });
    const d = response.data;
    return {
      id: d?.id,
      note: d?.title || cleanNote,
      confidence: d?.confidence,
    };
  } catch (error) {
    try {
      const response = await api.post(`/doctor-medicine-setting/`, {
        setting_type: "internal_notes",
        title: cleanNote,
        doctor: doctorId,
      });
      const d = response.data;
      return {
        id: d?.id,
        note: d?.title || cleanNote,
        confidence: d?.confidence,
      };
    } catch (e) {
      try {
        const response = await api.post(`/medicines/${doctorId}/notes`, { note: cleanNote });
        return response.data;
      } catch (err) {
        console.warn('[Medicine Note] Save note failed:', err);
        return null;
      }
    }
  }
};

const notesCache: Record<string, MedicineNoteItem[]> = {};
const notesPendingRequests: Record<string, Promise<MedicineNoteItem[]>> = {};

/**
 * Search / Get Recommendations for Medicine Notes
 * GET /apiV1/medicine-settings/?doctor=<doctorId>&setting_type=internal_notes&ordering=-id
 */
export const searchMedicineNotes = async (
  doctorId: string,
  query: string = "",
  limit: number = 50
): Promise<MedicineNoteItem[]> => {
  if (!doctorId) return [];
  const q = typeof query === "string" ? query.trim() : "";
  const cacheKey = `${doctorId}_${q}_${limit}`;

  if (notesCache[cacheKey]) {
    return notesCache[cacheKey];
  }
  if (notesPendingRequests[cacheKey]) {
    return notesPendingRequests[cacheKey];
  }

  const fetchPromise = (async () => {
    try {
      let url = `/medicine-settings/?doctor=${doctorId}&setting_type=internal_notes&ordering=-id`;
      if (q) {
        url += `&search=${encodeURIComponent(q)}`;
      }
      const response = await api.get(url);
      const results = response.data?.results || response.data || [];
      if (Array.isArray(results)) {
        const mapped = results.map((r: any) => ({
          id: r.id,
          note: r.title || r.note || r.name || "",
          confidence: r.confidence ?? 0,
          usage_count: r.usage_count,
          search_count: r.search_count,
          selection_count: r.selection_count,
        })).filter((item: MedicineNoteItem) => item.note);
        notesCache[cacheKey] = mapped;
        return mapped;
      }
      return [];
    } catch (error) {
      try {
        let fallbackUrl = `/doctor-medicine-setting/?doctor=${doctorId}&setting_type=internal_notes&ordering=-id`;
        if (q) {
          fallbackUrl += `&search=${encodeURIComponent(q)}`;
        }
        const response = await api.get(fallbackUrl);
        const results = response.data?.results || response.data || [];
        if (Array.isArray(results)) {
          const mapped = results.map((r: any) => ({
            id: r.id,
            note: r.title || r.note || r.name || "",
            confidence: r.confidence ?? 0,
            usage_count: r.usage_count,
          })).filter((item: MedicineNoteItem) => item.note);
          notesCache[cacheKey] = mapped;
          return mapped;
        }
      } catch (e) {
        try {
          const response = await api.post(`/medicines/${doctorId}/notes/search`, {
            query: q,
            limit,
          });
          const results = response.data?.results || response.data?.data || [];
          const mapped = Array.isArray(results) ? results : [];
          notesCache[cacheKey] = mapped;
          return mapped;
        } catch (err) {
          console.warn('[Medicine Note] Search notes failed:', err);
        }
      }
      return [];
    } finally {
      delete notesPendingRequests[cacheKey];
    }
  })();

  notesPendingRequests[cacheKey] = fetchPromise;
  return fetchPromise;
};

/**
 * Delete a Medicine Note from the backend
 * DELETE /apiV1/medicine-settings/<id>/
 */
export const deleteMedicineNote = async (
  doctorId: string,
  noteIdOrText: string | number
): Promise<boolean> => {
  if (!doctorId || noteIdOrText === undefined || noteIdOrText === null || noteIdOrText === "") return false;
  try {
    if (typeof noteIdOrText === "number" || /^\d+$/.test(String(noteIdOrText).trim())) {
      await api.delete(`/medicine-settings/${noteIdOrText}/`);
      return true;
    }
    // If text was passed, find its ID first
    const list = await searchMedicineNotes(doctorId, String(noteIdOrText).trim(), 10);
    const match = list.find((item) => String(item.note).toLowerCase().trim() === String(noteIdOrText).toLowerCase().trim());
    if (match && match.id) {
      await api.delete(`/medicine-settings/${match.id}/`);
      return true;
    }
    return false;
  } catch (e) {
    try {
      if (typeof noteIdOrText === "number" || /^\d+$/.test(String(noteIdOrText).trim())) {
        await api.delete(`/doctor-medicine-setting/${noteIdOrText}/`);
        return true;
      }
      await api.delete(`/medicines/${doctorId}/notes/${noteIdOrText}/`);
      return true;
    } catch (err) {
      console.warn('[Medicine Note] Delete note fallback failed:', err);
    }
    return false;
  }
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

    // Key by normalized name and form so distinct formulations/strengths are preserved
    const normKey = `${name.toLowerCase().replace(/[^a-z0-9]/g, ' ').replace(/\s+/g, ' ').trim()}_${form.toLowerCase()}`;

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
      });
    }
  });

  return combined;
}

// Global catalog of all loaded medicines across all searches for instant filtering
const globalMedicineCatalog = new Map<string, any>();

// In-flight request controller to abort previous searches as user types
let activeSearchAbortController: AbortController | null = null;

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
  if (!searchQuery) return [];

  const cacheKey = searchQuery.toLowerCase();
  const cached = searchCache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < SEARCH_CACHE_TTL_MS) {
    if (contextOpts?.onPartialResults) {
      contextOpts.onPartialResults(cached.results);
    }
    return cached.results;
  }

  // Cancel any previous search still in-flight so backend server is never clogged with stale typing requests
  if (activeSearchAbortController) {
    try {
      activeSearchAbortController.abort();
    } catch (_) {}
  }
  const controller = new AbortController();
  activeSearchAbortController = controller;
  const currentSignal = controller.signal;

  if (contextOpts?.signal) {
    contextOpts.signal.addEventListener('abort', () => {
      try {
        controller.abort();
      } catch (_) {}
    });
  }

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

  const allCollectedItems: any[] = [];

  // Build fast queries: branch catalog (inventory) + doctor recent/frequent medicines
  const fastRequests: Promise<any>[] = [];
  if (cleanDocId) {
    fastRequests.push(
      api.get(`/medicines/${cleanDocId}/search/`, {
        params: { q: searchQuery, search: searchQuery, limit: 100 },
        signal: currentSignal,
      }).catch(() => null)
    );
  }
  fastRequests.push(
    api.get(`/branch-medicine-catlog/`, {
      params: { search: searchQuery, limit: 100 },
      signal: currentSignal,
    }).catch(() => null)
  );

  // Master catalog deep intelligent search (only query for terms >= 2 chars)
  // Give it a strict 2.5s maximum wait so the UI is never held up by backend ML congestion
  const shouldRunDeepSearch = searchQuery.length >= 2 && Boolean(cleanDocId);
  const deepRequest: Promise<any> = shouldRunDeepSearch
    ? api.post(
        `/medicines/${cleanDocId}/intelligent-search/`,
        {
          query: searchQuery,
          limit: 30,
        },
        {
          signal: currentSignal,
          timeout: 4000,
        }
      ).catch(() => null)
    : Promise.resolve(null);

  const deepWithTimeout = Promise.race([
    deepRequest,
    new Promise((resolve) => setTimeout(() => resolve(null), 2500)),
  ]);

  // Execute all sources in parallel concurrently
  const [fastSettled, deepSettled] = await Promise.all([
    Promise.allSettled(fastRequests),
    Promise.allSettled([deepWithTimeout]),
  ]);

  // If this search was superseded by a newer keystroke while waiting, exit immediately
  if (currentSignal.aborted) {
    return [];
  }

  // Gather results from fast catalog
  fastSettled.forEach((res) => {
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

  // Gather results from master intelligent catalog
  deepSettled.forEach((res) => {
    if (res.status === 'fulfilled' && res.value?.data) {
      const data = res.value.data;
      const items =
        data?.data?.results ||
        data?.results ||
        data?.data ||
        (Array.isArray(data) ? data : []);
      if (Array.isArray(items) && items.length > 0) {
        allCollectedItems.push(...items);
      }
    }
  });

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

  if (currentSignal.aborted) {
    return [];
  }

  // Unified single-update: all results come together at once without delay, lag, or staggered pop-in
  if (contextOpts?.onPartialResults && finalResults.length > 0) {
    contextOpts.onPartialResults(finalResults);
  }

  return finalResults;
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

