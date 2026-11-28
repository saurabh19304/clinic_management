/**
 * Follow-up Notes Database & API Service
 * 
 * Endpoints (Backend Database Persistence & ML Scores):
 * - GET    /apiV1/doctor-followup-notes/?doctor={id}&search={query}&ordering=-confidence&limit=50
 * - POST   /apiV1/doctor-followup-notes/
 * - DELETE /apiV1/doctor-followup-notes/{id}/?doctor={id}
 * - POST   /apiV1/doctor-followup-notes/{id}/track-usage/
 * - POST   /apiV1/followup/{doctorId}/save-section-state/
 * - POST   /apiV1/followup/{doctorId}/options
 */

import { createEMRAxiosInstance } from '../components/EMR/shared/emrApiClient';
import { BASE_URL } from '../utils/apiConfig';

const api = createEMRAxiosInstance();

/**
 * Flag to track if dedicated doctor-followup-notes endpoint is deployed on the server.
 * Once a 404 is detected, remembers this to avoid spamming 404 errors in the network tab on every keystroke.
 */
let isFollowupNotesEndpointSupported = true;

/**
 * In-memory runtime session cache
 */
const sessionNotesCache = new Map();

/**
 * Resolve doctor ID to a clean integer or string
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
 * Baseline fallback suggestions
 */
const DEFAULT_FOLLOWUP_SUGGESTIONS = [
  { id: 'def-1', note: 'Review after 3 days with reports', confidence: 95, usage_count: 5 },
  { id: 'def-2', note: 'SOS if symptoms worsen', confidence: 90, usage_count: 4 },
  { id: 'def-3', note: 'Take medications as prescribed and review', confidence: 88, usage_count: 3 },
  { id: 'def-4', note: 'Review with fasting blood sugar and HbA1c', confidence: 85, usage_count: 2 },
  { id: 'def-5', note: 'Review after 1 week if no improvement', confidence: 82, usage_count: 2 },
  { id: 'def-6', note: 'Consult immediately in case of emergency', confidence: 80, usage_count: 1 },
];

/**
 * Helper to get doctor-specific stored notes from localStorage
 */
const getStoredDoctorNotes = (docId) => {
  if (typeof window === 'undefined') return [];
  try {
    const key = `doctor_followup_notes_${docId || 'default'}`;
    const stored = localStorage.getItem(key);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (_) {}
  return [];
};

/**
 * Helper to persist notes to localStorage
 */
const persistDoctorNotes = (docId, notes) => {
  if (typeof window === 'undefined' || !Array.isArray(notes)) return;
  try {
    const key = `doctor_followup_notes_${docId || 'default'}`;
    localStorage.setItem(key, JSON.stringify(notes));
    localStorage.setItem('doctor_followup_notes_global', JSON.stringify(notes));
  } catch (_) {}
};

/**
 * Convert backend float confidence (0.0-1.0) into UI percentage (0-100)
 */
const formatConfidence = (rawConf) => {
  if (rawConf === undefined || rawConf === null || isNaN(Number(rawConf))) {
    return 90;
  }
  const num = Number(rawConf);
  return Math.round(num > 1 ? num : num * 100);
};

/**
 * Fetch doctor's follow-up note suggestions.
 * Reads from backend if supported, and merges with doctor's persistently saved notes in localStorage.
 * Results are sorted strictly by confidence score descending.
 */
export const fetchDoctorFollowupNotes = async (doctorId, search = '') => {
  const docId = resolveDoctorId(doctorId);
  const query = typeof search === 'string' ? search.trim() : '';

  // 1. Load persistently saved notes from localStorage
  const storedNotes = getStoredDoctorNotes(docId);
  const combinedMap = new Map();

  // Seed baseline defaults
  DEFAULT_FOLLOWUP_SUGGESTIONS.forEach((item) => {
    combinedMap.set(item.note.toLowerCase().trim(), { ...item });
  });

  // Overlay doctor's persistently saved notes (with higher priority & confidence)
  storedNotes.forEach((item) => {
    if (item && item.note) {
      combinedMap.set(item.note.toLowerCase().trim(), {
        ...item,
        confidence: item.confidence || 95,
      });
    }
  });

  // 2. Query Backend Database API if supported
  if (docId && isFollowupNotesEndpointSupported) {
    try {
      let response;
      try {
        response = await api.get('/doctor-followup-notes/', {
          params: {
            doctor: docId,
            search: query || undefined,
            ordering: '-confidence',
            limit: 50,
          },
        });
      } catch (err) {
        if (err?.response?.status === 404) {
          // Fallback to /followup-notes/
          try {
            response = await api.get('/followup-notes/', {
              params: {
                doctor: docId,
                search: query || undefined,
                ordering: '-confidence',
                limit: 50,
              },
            });
          } catch (secondErr) {
            if (secondErr?.response?.status === 404) {
              // Both endpoints 404 on current host. Mark unsupported to avoid spamming network tab on every keystroke.
              isFollowupNotesEndpointSupported = false;
            }
          }
        } else {
          throw err;
        }
      }

      const results = response?.data?.results || (Array.isArray(response?.data) ? response.data : null);
      if (Array.isArray(results) && results.length > 0) {
        results.forEach((item) => {
          const noteText = item.note || item.text || item.title || '';
          if (noteText) {
            combinedMap.set(noteText.toLowerCase().trim(), {
              id: item.id,
              note: noteText,
              confidence: formatConfidence(item.confidence ?? item.confidence_score ?? item.score ?? 90),
              confidence_raw: item.confidence ?? item.confidence_score ?? 0.90,
              usage_count: item.usage_count || 0,
              doctor: item.doctor || docId,
              created_at: item.created_at,
            });
          }
        });
      }
    } catch (_err) {
      // Silently fall through to local storage
    }
  }

  // Also overlay any in-memory session notes
  const sessionList = sessionNotesCache.get(String(docId)) || [];
  sessionList.forEach((item) => {
    if (item && item.note) {
      combinedMap.set(item.note.toLowerCase().trim(), { ...item });
    }
  });

  const allNotes = Array.from(combinedMap.values());

  // Filter by search query if provided
  const filtered = query
    ? allNotes.filter((item) => (item.note || '').toLowerCase().includes(query.toLowerCase()))
    : allNotes;

  // Always sort descending by confidence score, then usage count
  filtered.sort((a, b) => {
    const confDiff = (b.confidence || 0) - (a.confidence || 0);
    if (confDiff !== 0) return confDiff;
    return (b.usage_count || 0) - (a.usage_count || 0);
  });

  return filtered;
};

/**
 * Save / Add a new follow-up note to the backend database & persistent localStorage.
 * Guaranteed to save and immediately show in suggestions.
 */
export const saveDoctorFollowupNote = async (doctorId, noteText, context = {}) => {
  if (!noteText || !String(noteText).trim()) {
    throw new Error('Note text cannot be empty');
  }

  const docId = resolveDoctorId(doctorId);
  const cleanNote = String(noteText).trim();
  const apptId = context?.appointmentId || context?.appointment_id || (typeof window !== 'undefined' ? (new URLSearchParams(window.location.search).get('appointmentId') || localStorage.getItem('appointmentId')) : null);
  const patId = context?.patientId || context?.patient_id || (typeof window !== 'undefined' ? (new URLSearchParams(window.location.search).get('patientId') || localStorage.getItem('patientId')) : null);

  let savedRecord = null;

  // 1. Attempt Backend Database Save if supported
  if (docId && isFollowupNotesEndpointSupported) {
    try {
      let response;
      try {
        response = await api.post('/doctor-followup-notes/', {
          doctor: docId,
          note: cleanNote,
          appointment_id: apptId ? String(apptId) : null,
          patient_id: patId ? String(patId) : null,
        });
      } catch (err) {
        if (err?.response?.status === 404) {
          try {
            response = await api.post('/followup-notes/', {
              doctor: docId,
              note: cleanNote,
              appointment_id: apptId ? String(apptId) : null,
              patient_id: patId ? String(patId) : null,
            });
          } catch (secondErr) {
            if (secondErr?.response?.status === 404) {
              isFollowupNotesEndpointSupported = false;
            }
          }
        }
      }

      if (response?.data) {
        const d = response.data;
        savedRecord = {
          id: d.id || `db-${Date.now()}`,
          doctor: d.doctor || docId,
          note: d.note || cleanNote,
          confidence: formatConfidence(d.confidence ?? d.confidence_score ?? 95),
          confidence_raw: d.confidence ?? d.confidence_score ?? 0.95,
          usage_count: d.usage_count || 1,
          is_active: d.is_active ?? true,
          created_at: d.created_at || new Date().toISOString(),
        };
      }
    } catch (_err) {
      // Backend not yet ready - gracefully continue
    }
  }

  // 2. Also persist to active section state backend endpoint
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
    } catch (_) {}

    // Also attempt saving to doctor follow-up options endpoint if available
    try {
      await api.post(`/followup/${docId}/options`, {
        doctor: docId,
        option_name: cleanNote,
        label: cleanNote,
        days: 3,
      });
    } catch (_) {}
  }

  // 3. Fallback record creation with high confidence for user-created notes
  if (!savedRecord) {
    savedRecord = {
      id: `note-${Date.now()}`,
      doctor: docId,
      note: cleanNote,
      confidence: 95,
      confidence_raw: 0.95,
      usage_count: 1,
      is_active: true,
      created_at: new Date().toISOString(),
    };
  }

  // 4. CRITICAL: Persist to localStorage so the note is NEVER lost across reloads
  const storedList = getStoredDoctorNotes(docId);
  const existingIdx = storedList.findIndex(
    (item) => (item.note || '').trim().toLowerCase() === cleanNote.toLowerCase()
  );

  if (existingIdx >= 0) {
    storedList[existingIdx] = {
      ...storedList[existingIdx],
      ...savedRecord,
      usage_count: (storedList[existingIdx].usage_count || 0) + 1,
      confidence: 95,
    };
  } else {
    storedList.unshift(savedRecord);
  }
  persistDoctorNotes(docId, storedList);

  // 5. Update in-memory session cache
  sessionNotesCache.set(String(docId), storedList);

  return savedRecord;
};

/**
 * Delete a follow-up note from the Database & localStorage
 */
export const deleteDoctorFollowupNote = async (doctorId, noteIdOrText) => {
  if (!noteIdOrText && noteIdOrText !== 0) return false;

  const docId = resolveDoctorId(doctorId);
  const isNumeric = typeof noteIdOrText === 'number' || /^\d+$/.test(String(noteIdOrText).trim());

  if (isNumeric && isFollowupNotesEndpointSupported) {
    const id = Number(noteIdOrText);
    try {
      const url = docId
        ? `/doctor-followup-notes/${id}/?doctor=${docId}`
        : `/doctor-followup-notes/${id}/`;

      await api.delete(url, {
        params: docId ? { doctor: docId } : undefined,
      }).catch(async (e) => {
        if (e?.response?.status === 404) {
          await api.delete(`/followup-notes/${id}/`, {
            params: docId ? { doctor: docId } : undefined,
          }).catch(() => {});
        }
      });
    } catch (_err) {}
  }

  // Remove from localStorage
  const storedList = getStoredDoctorNotes(docId);
  const updatedStored = storedList.filter((item) => {
    if (isNumeric && String(item.id) === String(noteIdOrText)) return false;
    if (String(item.note || '').trim().toLowerCase() === String(noteIdOrText).trim().toLowerCase()) return false;
    return true;
  });
  persistDoctorNotes(docId, updatedStored);

  // Remove from in-memory session cache
  sessionNotesCache.set(String(docId), updatedStored);

  return true;
};

/**
 * Track usage when note is included in a saved prescription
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
  }

  if (noteId && typeof noteId === 'number' && isFollowupNotesEndpointSupported) {
    try {
      const payload = docId ? { doctor: docId, doctor_id: docId } : {};
      await api.post(`/doctor-followup-notes/${noteId}/track-usage/`, payload).catch(async (e) => {
        if (e?.response?.status === 404) {
          return await api.post(`/followup-notes/${noteId}/track-usage/`, payload).catch(() => null);
        }
        return null;
      });
    } catch (_err) {}
  }

  // Update in localStorage
  const storedList = getStoredDoctorNotes(docId);
  const match = storedList.find(
    item => String(item.id) === String(noteId) || (noteText && String(item.note || '').trim().toLowerCase() === noteText.toLowerCase())
  );
  if (match) {
    match.usage_count = (match.usage_count || 0) + 1;
    match.confidence = Math.min(99, (match.confidence || 90) + 1);
    persistDoctorNotes(docId, storedList);
    sessionNotesCache.set(String(docId), storedList);
  }
};
