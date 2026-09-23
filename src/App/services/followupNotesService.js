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

const DEFAULT_FOLLOWUP_SUGGESTIONS = [
  { id: 'def-1', note: 'Review after 3 days with reports', confidence: 95, usage_count: 5 },
  { id: 'def-2', note: 'SOS if symptoms worsen', confidence: 90, usage_count: 4 },
  { id: 'def-3', note: 'Take medications as prescribed and review', confidence: 88, usage_count: 3 },
  { id: 'def-4', note: 'Review with fasting blood sugar and HbA1c', confidence: 85, usage_count: 2 },
  { id: 'def-5', note: 'Review after 1 week if no improvement', confidence: 82, usage_count: 2 },
  { id: 'def-6', note: 'Consult immediately in case of emergency', confidence: 80, usage_count: 1 },
];

/**
 * Get cached notes from localStorage (merges doctor-specific, global, and defaults)
 */
const getLocalNotes = (doctorId) => {
  const mergedMap = new Map();

  // Load defaults first
  DEFAULT_FOLLOWUP_SUGGESTIONS.forEach((item) => {
    mergedMap.set(item.note.toLowerCase().trim(), { ...item });
  });

  // Load global notes
  try {
    const rawGlobal = localStorage.getItem('welldone_dr_followup_notes_global');
    if (rawGlobal) {
      const parsedGlobal = JSON.parse(rawGlobal);
      if (Array.isArray(parsedGlobal)) {
        parsedGlobal.forEach((item) => {
          if (item?.note) {
            const key = String(item.note).toLowerCase().trim();
            mergedMap.set(key, { ...(mergedMap.get(key) || {}), ...item });
          }
        });
      }
    }
  } catch (e) {}

  // Load doctor-specific notes
  try {
    const rawDoc = localStorage.getItem(getLocalStorageKey(doctorId));
    if (rawDoc) {
      const parsedDoc = JSON.parse(rawDoc);
      if (Array.isArray(parsedDoc)) {
        parsedDoc.forEach((item) => {
          if (item?.note) {
            const key = String(item.note).toLowerCase().trim();
            mergedMap.set(key, { ...(mergedMap.get(key) || {}), ...item });
          }
        });
      }
    }
  } catch (e) {}

  return Array.from(mergedMap.values());
};

/**
 * Save notes to localStorage (saves to both doctor-specific and global cache)
 */
const setLocalNotes = (doctorId, notes) => {
  try {
    localStorage.setItem(getLocalStorageKey(doctorId), JSON.stringify(notes));
    localStorage.setItem('welldone_dr_followup_notes_global', JSON.stringify(notes));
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

// Check if backend supports /doctor-followup-notes/ (disabled by default to prevent 404s)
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
      if (err?.response?.status === 404 || err?.response?.status === 403 || err?.response?.status === 405) {
        isDoctorFollowupNotesSupported = false;
      } else {
        console.warn('[FollowUpNotesService] notice:', err?.message || err);
      }
    }
  }

  // Graceful persistent local cache matching query
  const localList = getLocalNotes(docId);
  if (!query) {
    return localList.sort((a, b) => (b.confidence || 0) - (a.confidence || 0) || (b.usage_count || 0) - (a.usage_count || 0));
  }
  return localList
    .filter((item) => (item.note || '').toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => (b.confidence || 0) - (a.confidence || 0) || (b.usage_count || 0) - (a.usage_count || 0));
};

/**
 * Save / Add a new follow-up note to DB / persistent cache
 * POST /apiV1/doctor-followup-notes/
 */
export const saveDoctorFollowupNote = async (doctorId, noteText) => {
  if (!noteText || !String(noteText).trim()) {
    throw new Error('Note text cannot be empty');
  }

  const docId = resolveDoctorId(doctorId);
  const cleanNote = String(noteText).trim();
  let savedRecord = null;

  if (isDoctorFollowupNotesSupported) {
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
      if (err?.response?.status === 404 || err?.response?.status === 403 || err?.response?.status === 405) {
        isDoctorFollowupNotesSupported = false;
      }
    }
  }

  if (!savedRecord) {
    savedRecord = {
      id: `local-${Date.now()}`,
      doctor: docId,
      note: cleanNote,
      confidence: 85,
      confidence_raw: 0.85,
      usage_count: 1,
      is_active: true,
    };
  }

  // Update persistent local cache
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
 * Delete a follow-up note
 * DELETE /apiV1/doctor-followup-notes/{id}/?doctor={doctor_id}
 */
export const deleteDoctorFollowupNote = async (doctorId, noteIdOrText) => {
  if (!noteIdOrText && noteIdOrText !== 0) return false;

  const docId = resolveDoctorId(doctorId);
  const isNumeric = typeof noteIdOrText === 'number' || /^\d+$/.test(String(noteIdOrText).trim());

  if (isDoctorFollowupNotesSupported && isNumeric) {
    const id = Number(noteIdOrText);
    try {
      const url = docId
        ? `/doctor-followup-notes/${id}/?doctor=${docId}`
        : `/doctor-followup-notes/${id}/`;

      await api.delete(url, {
        data: docId ? { doctor: docId } : undefined,
      });
    } catch (err) {
      if (err?.response?.status === 404 || err?.response?.status === 403) {
        isDoctorFollowupNotesSupported = false;
      }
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

  if (noteId) {
    if (isDoctorFollowupNotesSupported && typeof noteId === 'number') {
      try {
        const payload = docId ? { doctor: docId } : {};
        const response = await api.post(`/doctor-followup-notes/${noteId}/track-usage/`, payload);
        const data = response.data;
        if (data) {
          const local = getLocalNotes(docId);
          const match = local.find(item => item.id === noteId);
          if (match) {
            match.usage_count = data.usage_count ?? (match.usage_count + 1);
            if (data.confidence !== undefined) {
              match.confidence = formatConfidence(data.confidence);
              match.confidence_raw = Number(data.confidence);
            }
            setLocalNotes(docId, local);
            return;
          }
        }
      } catch (err) {
        if (err?.response?.status === 404 || err?.response?.status === 403) {
          isDoctorFollowupNotesSupported = false;
        }
      }
    }

    // Local usage count increment fallback
    try {
      const local = getLocalNotes(docId);
      const match = local.find(item => String(item.id) === String(noteId) || (noteText && String(item.note || '').trim().toLowerCase() === noteText.toLowerCase()));
      if (match) {
        match.usage_count = (match.usage_count || 0) + 1;
        match.confidence = Math.min(99, (match.confidence || 80) + 2);
        setLocalNotes(docId, local);
      }
    } catch (_) {}
  }
};
