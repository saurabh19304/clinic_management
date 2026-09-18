/**
 * Follow-up Notes API Service
 * Aligned with DOCTOR_FOLLOWUP_NOTES_API_INTEGRATION.md
 *
 * Endpoints:
 * - GET    /apiV1/doctor-followup-notes/?doctor={id}&search={query}&ordering=-confidence&limit=50
 * - POST   /apiV1/doctor-followup-notes/
 * - DELETE /apiV1/doctor-followup-notes/{id}/?doctor={id}
 * - POST   /apiV1/doctor-followup-notes/{id}/track-usage/
 */

import { createEMRAxiosInstance } from '../components/EMR/shared/emrApiClient';

const api = createEMRAxiosInstance();

const getLocalStorageKey = (doctorId) => `welldone_dr_followup_notes_${doctorId || 'default'}`;

/**
 * Resolve doctor ID to a clean integer or string from params or localStorage
 */
export const resolveDoctorId = (doctorId) => {
  let doc = doctorId;
  if (!doc && typeof window !== 'undefined') {
    doc = localStorage.getItem('selectedDoctor') || localStorage.getItem('doctorId') || '';
  }
  if (!doc) return null;
  const num = parseInt(doc, 10);
  return !isNaN(num) && num > 0 ? num : doc;
};

/**
 * Get cached notes from localStorage
 */
const getLocalNotes = (doctorId) => {
  try {
    const raw = localStorage.getItem(getLocalStorageKey(doctorId));
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    }
  } catch (e) {
    console.warn('[FollowUpNotesService] Failed to read local storage:', e);
  }
  return [];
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
 * Convert backend float confidence (0.0-1.0) into UI percentage (0-100)
 */
const formatConfidence = (rawConf) => {
  if (rawConf === undefined || rawConf === null || isNaN(Number(rawConf))) {
    return 0;
  }
  const num = Number(rawConf);
  return Math.round(num > 1 ? num : num * 100);
};

// /apiV1/doctor-followup-notes/ is not implemented on current backend
let isDoctorFollowupNotesSupported = process.env.REACT_APP_ENABLE_FOLLOWUP_NOTES === 'true';

/**
 * Fetch doctor's follow-up note suggestions with confidence scores
 * GET /apiV1/doctor-followup-notes/?doctor={doctorId}&search={search}&ordering=-confidence&limit=50
 */
export const fetchDoctorFollowupNotes = async (doctorId, search = '') => {
  const docId = resolveDoctorId(doctorId);
  const query = typeof search === 'string' ? search.trim() : '';

  if (isDoctorFollowupNotesSupported) {
    try {
      const params = new URLSearchParams();
      if (docId) params.append('doctor', String(docId));
      params.append('ordering', '-confidence');
      params.append('limit', '50');
      if (query) params.append('search', query);

      const response = await api.get(`/doctor-followup-notes/?${params.toString()}`);
      const data = response.data;
      const items = Array.isArray(data) ? data : (data?.results || []);

      if (Array.isArray(items)) {
        const mapped = items.map((r) => {
          const rawConf = r.confidence ?? 0;
          return {
            id: r.id,
            doctor: r.doctor ?? docId,
            note: r.note || r.title || '',
            confidence: formatConfidence(rawConf),
            confidence_raw: Number(rawConf) || 0,
            usage_count: r.usage_count || 0,
            is_active: r.is_active !== false,
            created_at: r.created_at,
            updated_at: r.updated_at,
          };
        }).filter((item) => Boolean(item.note));

        // Cache locally
        setLocalNotes(docId, mapped);
        return mapped;
      }
    } catch (err) {
      if (err?.response?.status === 404) {
        isDoctorFollowupNotesSupported = false;
      } else {
        console.warn('[FollowUpNotesService] notice:', err?.message || err);
      }
    }
  }

  // Graceful fallback to persistent local cache
  const localList = getLocalNotes(docId);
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
 * Body: { doctor: <integer_id>, note: <string> }
 * Note: Confidence is strictly computed server-side, never sent from client.
 */
export const saveDoctorFollowupNote = async (doctorId, noteText) => {
  if (!noteText || !String(noteText).trim()) {
    throw new Error('Note text cannot be empty');
  }

  const docId = resolveDoctorId(doctorId);
  const cleanNote = String(noteText).trim();
  let savedRecord = null;

  try {
    const payload = {
      note: cleanNote,
    };
    if (docId) {
      payload.doctor = docId;
    }

    const response = await api.post('/doctor-followup-notes/', payload);
    const d = response.data;
    const rawConf = d?.confidence ?? 0;

    savedRecord = {
      id: d?.id || Date.now(),
      doctor: d?.doctor || docId,
      note: d?.note || cleanNote,
      confidence: formatConfidence(rawConf),
      confidence_raw: Number(rawConf) || 0,
      usage_count: d?.usage_count ?? 1,
      is_active: d?.is_active !== false,
    };
  } catch (err) {
    console.warn('[FollowUpNotesService] Backend save failed, creating offline entry:', err?.response?.data || err?.message || err);
    savedRecord = {
      id: `local-${Date.now()}`,
      doctor: docId,
      note: cleanNote,
      confidence: 0,
      confidence_raw: 0,
      usage_count: 1,
      is_active: true,
    };
  }

  // Update local cache
  const localList = getLocalNotes(docId);
  const existsIndex = localList.findIndex(
    (item) => (item.note || '').trim().toLowerCase() === cleanNote.toLowerCase()
  );

  if (existsIndex >= 0) {
    localList[existsIndex] = {
      ...localList[existsIndex],
      ...savedRecord,
      usage_count: (localList[existsIndex].usage_count || 0) + 1,
    };
  } else {
    localList.unshift(savedRecord);
  }
  setLocalNotes(docId, localList);

  return savedRecord;
};

/**
 * Delete a follow-up note from the DB
 * DELETE /apiV1/doctor-followup-notes/{id}/?doctor={doctor_id}
 * Note: Doctor ID is strictly required by backend for security.
 */
export const deleteDoctorFollowupNote = async (doctorId, noteIdOrText) => {
  if (!noteIdOrText && noteIdOrText !== 0) return false;

  const docId = resolveDoctorId(doctorId);
  const isNumeric = typeof noteIdOrText === 'number' || /^\d+$/.test(String(noteIdOrText).trim());
  let deletedFromBackend = false;

  if (isNumeric) {
    const id = Number(noteIdOrText);
    try {
      const url = docId
        ? `/doctor-followup-notes/${id}/?doctor=${docId}`
        : `/doctor-followup-notes/${id}/`;

      await api.delete(url, {
        data: docId ? { doctor: docId } : undefined,
      });
      deletedFromBackend = true;
    } catch (err) {
      console.warn('[FollowUpNotesService] Delete failed:', err?.response?.data || err?.message || err);
    }
  }

  // Always remove from local storage cache
  const localList = getLocalNotes(docId);
  const updatedList = localList.filter((item) => {
    if (isNumeric && String(item.id) === String(noteIdOrText)) return false;
    if (String(item.note || '').trim().toLowerCase() === String(noteIdOrText).trim().toLowerCase()) return false;
    return true;
  });

  setLocalNotes(docId, updatedList);
  return true;
};

/**
 * Track usage when note is actually included in a saved prescription
 * POST /apiV1/doctor-followup-notes/{id}/track-usage/
 * Body: { doctor: <integer_id> }
 */
export const trackDoctorFollowupNoteUsage = async (doctorId, noteItemOrId) => {
  if (!noteItemOrId && noteItemOrId !== 0) return;

  const docId = resolveDoctorId(doctorId);
  let noteId = null;
  let noteText = '';

  if (typeof noteItemOrId === 'object' && noteItemOrId !== null) {
    noteId = noteItemOrId.id;
    noteText = noteItemOrId.note || noteItemOrId.title || '';
  } else if (typeof noteItemOrId === 'number' || /^\d+$/.test(String(noteItemOrId).trim())) {
    noteId = Number(noteItemOrId);
  } else if (typeof noteItemOrId === 'string') {
    noteText = noteItemOrId.trim();
    // Lookup id from local cache if we have the note string
    const local = getLocalNotes(docId);
    const found = local.find(item => String(item.note || '').trim().toLowerCase() === noteText.toLowerCase());
    if (found && typeof found.id === 'number') {
      noteId = found.id;
    }
  }

  if (noteId && typeof noteId === 'number') {
    try {
      const payload = docId ? { doctor: docId } : {};
      const response = await api.post(`/doctor-followup-notes/${noteId}/track-usage/`, payload);
      const data = response.data;
      if (data) {
        // Update local cache confidence & usage_count with updated server values
        const local = getLocalNotes(docId);
        const match = local.find(item => item.id === noteId);
        if (match) {
          match.usage_count = data.usage_count ?? (match.usage_count + 1);
          if (data.confidence !== undefined) {
            match.confidence = formatConfidence(data.confidence);
            match.confidence_raw = Number(data.confidence);
          }
          setLocalNotes(docId, local);
        }
      }
    } catch (err) {
      console.warn('[FollowUpNotesService] Track usage call error:', err?.response?.data || err?.message || err);
    }
  }
};
