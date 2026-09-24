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
  } catch (e) { }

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
  } catch (e) { }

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

// The backend provides follow-up persistence via /apiV1/followup/{doctorId}/save-section-state/
// /apiV1/doctor-followup-notes/ is not deployed on this server (returns 404).

/**
 * Fetch doctor's follow-up note suggestions with confidence scores
 * Loads from persistent local cache and defaults without generating 404 network errors.
 */
export const fetchDoctorFollowupNotes = async (doctorId, search = '') => {
  const docId = resolveDoctorId(doctorId);
  const query = typeof search === 'string' ? search.trim() : '';

  // Return persistent local cache matching query
  const localList = getLocalNotes(docId);
  if (!query) {
    return localList.sort((a, b) => (b.confidence || 0) - (a.confidence || 0) || (b.usage_count || 0) - (a.usage_count || 0));
  }
  return localList
    .filter((item) => (item.note || '').toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => (b.confidence || 0) - (a.confidence || 0) || (b.usage_count || 0) - (a.usage_count || 0));
};

/**
 * Save / Add a new follow-up note to backend section state & persistent cache
 * Uses POST /apiV1/followup/{doctorId}/save-section-state/
 */
export const saveDoctorFollowupNote = async (doctorId, noteText, context = {}) => {
  if (!noteText || !String(noteText).trim()) {
    throw new Error('Note text cannot be empty');
  }

  const docId = resolveDoctorId(doctorId);
  const cleanNote = String(noteText).trim();

  // 1. Sync to active backend endpoint /apiV1/followup/{doctorId}/save-section-state/
  const apptId = context?.appointmentId || context?.appointment_id || (typeof window !== 'undefined' ? (new URLSearchParams(window.location.search).get('appointmentId') || localStorage.getItem('appointmentId')) : null);
  const patId = context?.patientId || context?.patient_id || (typeof window !== 'undefined' ? (new URLSearchParams(window.location.search).get('patientId') || localStorage.getItem('patientId')) : null);

  if (docId) {
    try {
      await api.post(`/followup/${docId}/save-section-state/`, {
        appointment_id: String(apptId || ''),
        patient_id: String(patId || ''),
        follow_up_data: {
          selected_followups: [],
          clinic_timings: [],
          appointment_notes: cleanNote,
          followup_note: cleanNote,
        },
        timestamp: new Date().toISOString(),
      });
    } catch (_) {
      // Graceful fallback
    }
  }

  // 2. Create clean record with high confidence
  const savedRecord = {
    id: `note-${Date.now()}`,
    doctor: docId,
    note: cleanNote,
    confidence: 90,
    confidence_raw: 0.90,
    usage_count: 1,
    is_active: true,
    created_at: new Date().toISOString(),
  };

  // 3. Update persistent local cache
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

  if (isNumeric) {
    const id = Number(noteIdOrText);
    try {
      const url = docId
        ? `/doctor-followup-notes/${id}/?doctor=${docId}`
        : `/doctor-followup-notes/${id}/`;

      await api.delete(url, {
        data: docId ? { doctor: docId, doctor_id: docId } : undefined,
      });
    } catch (err) {
      console.warn('[FollowUpNotesService] Delete notice:', err?.response?.data || err?.message || err);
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
      const payload = docId ? { doctor: docId, doctor_id: docId } : {};
      const response = await api.post(`/doctor-followup-notes/${noteId}/track-usage/`, payload);
      const data = response?.data;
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
      console.warn('[FollowUpNotesService] Track usage notice:', err?.response?.data || err?.message || err);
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
  } catch (_) { }
};
