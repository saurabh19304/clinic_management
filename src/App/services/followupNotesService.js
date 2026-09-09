/**
 * Follow-up Notes API Service
 * Aligned with BACKEND_FOLLOWUP_NOTES_API_REQUIREMENTS.md
 * 
 * Endpoints:
 * - GET    /apiV1/doctor-followup-notes/?doctor={id}&search={query}&ordering=-confidence
 * - POST   /apiV1/doctor-followup-notes/
 * - DELETE /apiV1/doctor-followup-notes/{id}/
 * - POST   /apiV1/doctor-followup-notes/{id}/track-usage/
 */

import { createEMRAxiosInstance } from '../components/EMR/shared/emrApiClient';

const api = createEMRAxiosInstance();

// Standard clinical seed notes with baseline confidence scores
const DEFAULT_SEED_NOTES = [
  { id: 'seed-1', note: 'Review with blood test reports', confidence: 98, usage_count: 50 },
  { id: 'seed-2', note: 'Review if symptoms worsen or fever persists after 3 days', confidence: 95, usage_count: 42 },
  { id: 'seed-3', note: 'Continue current medications and follow up as scheduled', confidence: 92, usage_count: 36 },
  { id: 'seed-4', note: 'Check blood pressure daily (morning & evening) and maintain log', confidence: 90, usage_count: 28 },
  { id: 'seed-5', note: 'Review after completing antibiotic course', confidence: 88, usage_count: 22 },
  { id: 'seed-6', note: 'SOS: Consult emergency immediately if severe pain, breathlessness, or chest discomfort occurs', confidence: 85, usage_count: 19 },
  { id: 'seed-7', note: 'Review with fasting blood sugar and HbA1c reports', confidence: 82, usage_count: 15 },
  { id: 'seed-8', note: 'Dietary advice: Low salt, low sugar, hydrate well, avoid spicy/fried food', confidence: 80, usage_count: 12 },
];

const getLocalStorageKey = (doctorId) => `welldone_dr_followup_notes_${doctorId || 'default'}`;

/**
 * Get cached notes from localStorage
 */
const getLocalNotes = (doctorId) => {
  try {
    const raw = localStorage.getItem(getLocalStorageKey(doctorId));
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (e) {
    console.warn('[FollowUpNotesService] Failed to read local storage:', e);
  }
  return [...DEFAULT_SEED_NOTES];
};

/**
 * Save notes to localStorage
 */
const setLocalNotes = (doctorId, notes) => {
  try {
    localStorage.setItem(getLocalStorageKey(doctorId), JSON.stringify(notes));
  } catch (e) {
    console.warn('[FollowUpNotesService] Failed to write local storage:', e);
  }
};

/**
 * Fetch doctor's follow-up note suggestions with confidence scores
 * GET /apiV1/doctor-followup-notes/?doctor={doctorId}&search={search}&ordering=-confidence
 */
export const fetchDoctorFollowupNotes = async (doctorId, search = '') => {
  const query = typeof search === 'string' ? search.trim() : '';

  try {
    let url = `/doctor-followup-notes/?doctor=${doctorId || ''}&ordering=-confidence`;
    if (query) {
      url += `&search=${encodeURIComponent(query)}`;
    }
    const response = await api.get(url);
    const data = response.data;
    const items = Array.isArray(data) ? data : (data?.results || []);

    if (Array.isArray(items) && items.length > 0) {
      const mapped = items.map((r) => ({
        id: r.id,
        note: r.note || r.title || '',
        confidence: r.confidence ?? 90,
        usage_count: r.usage_count || 1,
      })).filter((item) => Boolean(item.note));

      // Cache locally for offline/fast load
      setLocalNotes(doctorId, mapped);
      return mapped;
    }
  } catch (err) {
    // Attempt fallback to setting_type=followup_notes under medicine-settings
    try {
      let fallbackUrl = `/medicine-settings/?doctor=${doctorId || ''}&setting_type=followup_notes&ordering=-id`;
      if (query) {
        fallbackUrl += `&search=${encodeURIComponent(query)}`;
      }
      const res = await api.get(fallbackUrl);
      const items = Array.isArray(res.data) ? res.data : (res.data?.results || []);
      if (Array.isArray(items) && items.length > 0) {
        const mapped = items.map((r) => ({
          id: r.id,
          note: r.title || r.note || '',
          confidence: r.confidence ?? 90,
          usage_count: r.usage_count || 1,
        })).filter((item) => Boolean(item.note));

        setLocalNotes(doctorId, mapped);
        return mapped;
      }
    } catch (_fallbackErr) {
      // Backend endpoint not ready yet; gracefully fall back to local storage
    }
  }

  // Graceful fallback to persistent local cache
  const localList = getLocalNotes(doctorId);
  if (!query) {
    return localList.sort((a, b) => (b.confidence || 0) - (a.confidence || 0));
  }
  return localList
    .filter((item) => (item.note || '').toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => (b.confidence || 0) - (a.confidence || 0));
};

/**
 * Save / Add a new follow-up note to the DB
 * POST /apiV1/doctor-followup-notes/
 */
export const saveDoctorFollowupNote = async (doctorId, noteText, confidence = 95) => {
  if (!noteText || !String(noteText).trim()) {
    throw new Error('Note text cannot be empty');
  }

  const cleanNote = String(noteText).trim();
  let savedRecord = null;

  // 1. Try primary dedicated endpoint
  try {
    const response = await api.post('/doctor-followup-notes/', {
      doctor: doctorId,
      note: cleanNote,
      confidence,
    });
    const d = response.data;
    savedRecord = {
      id: d?.id || Date.now(),
      note: d?.note || cleanNote,
      confidence: d?.confidence ?? confidence,
      usage_count: d?.usage_count ?? 1,
    };
  } catch (err) {
    // 2. Try settings fallback endpoint
    try {
      const response = await api.post('/medicine-settings/', {
        setting_type: 'followup_notes',
        title: cleanNote,
        doctor: doctorId,
      });
      const d = response.data;
      savedRecord = {
        id: d?.id || Date.now(),
        note: d?.title || cleanNote,
        confidence: d?.confidence ?? confidence,
        usage_count: d?.usage_count ?? 1,
      };
    } catch (_fallbackErr) {
      // Backend not yet deployed; create local record
      savedRecord = {
        id: `local-${Date.now()}`,
        note: cleanNote,
        confidence,
        usage_count: 1,
      };
    }
  }

  // Always update local cache so frontend displays immediately
  const localList = getLocalNotes(doctorId);
  const existsIndex = localList.findIndex(
    (item) => (item.note || '').trim().toLowerCase() === cleanNote.toLowerCase()
  );

  if (existsIndex >= 0) {
    localList[existsIndex] = {
      ...localList[existsIndex],
      ...savedRecord,
      usage_count: (localList[existsIndex].usage_count || 1) + 1,
    };
  } else {
    localList.unshift(savedRecord);
  }
  setLocalNotes(doctorId, localList);

  return savedRecord;
};

/**
 * Delete a follow-up note from the DB
 * DELETE /apiV1/doctor-followup-notes/{id}/
 */
export const deleteDoctorFollowupNote = async (doctorId, noteIdOrText) => {
  if (!noteIdOrText && noteIdOrText !== 0) return false;

  const isNumericOrUuid = typeof noteIdOrText === 'number' || /^\d+$/.test(String(noteIdOrText).trim());
  let deletedFromBackend = false;

  if (isNumericOrUuid) {
    try {
      await api.delete(`/doctor-followup-notes/${noteIdOrText}/`);
      deletedFromBackend = true;
    } catch (err) {
      try {
        await api.delete(`/medicine-settings/${noteIdOrText}/`);
        deletedFromBackend = true;
      } catch (_e) {
        // Continue to remove locally
      }
    }
  }

  // Always remove from local storage cache
  const localList = getLocalNotes(doctorId);
  const updatedList = localList.filter((item) => {
    if (isNumericOrUuid && String(item.id) === String(noteIdOrText)) return false;
    if (String(item.note || '').trim().toLowerCase() === String(noteIdOrText).trim().toLowerCase()) return false;
    return true;
  });

  setLocalNotes(doctorId, updatedList);
  return true;
};

/**
 * Track usage when doctor prescribes / selects a note (optional endpoint)
 * POST /apiV1/doctor-followup-notes/{id}/track-usage/
 */
export const trackDoctorFollowupNoteUsage = async (doctorId, noteItem) => {
  if (!noteItem) return;

  const noteId = noteItem.id;
  if (noteId && !String(noteId).startsWith('local-') && !String(noteId).startsWith('seed-')) {
    try {
      await api.post(`/doctor-followup-notes/${noteId}/track-usage/`, {
        doctor: doctorId,
      });
    } catch (_e) {
      // Ignore background track error
    }
  }

  // Bump local usage count
  try {
    const localList = getLocalNotes(doctorId);
    const target = localList.find((item) => 
      (item.id && item.id === noteItem.id) || 
      (item.note && noteItem.note && item.note.toLowerCase() === noteItem.note.toLowerCase())
    );
    if (target) {
      target.usage_count = (target.usage_count || 1) + 1;
      setLocalNotes(doctorId, localList);
    }
  } catch (_e) {}
};
