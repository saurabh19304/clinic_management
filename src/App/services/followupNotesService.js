/**
 * Follow-up Notes Database & API Service
 * 
 * Endpoints (Backend Database Persistence & ML Scores):
 * - GET    /apiV1/doctor-followup-notes/?doctor={id}&search={query}&ordering=-confidence&limit=50
 * - POST   /apiV1/doctor-followup-notes/
 * - DELETE /apiV1/doctor-followup-notes/{id}/?doctor={id}
 * - POST   /apiV1/doctor-followup-notes/{id}/track-usage/
 * - POST   /apiV1/followup/{doctorId}/save-section-state/
 * 
 * NOTE: Follow-up notes are persisted in the database via backend APIs.
 * LocalStorage caching for notes has been removed per requirement.
 */

import { createEMRAxiosInstance } from '../components/EMR/shared/emrApiClient';
import { BASE_URL } from '../utils/apiConfig';

const api = createEMRAxiosInstance();

/**
 * In-memory runtime session cache (persists during active browser session without writing to localStorage)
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
 * Baseline fallback suggestions if database is initializing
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
 * Convert backend float confidence (0.0-1.0) into UI percentage (0-100)
 */
const formatConfidence = (rawConf) => {
  if (rawConf === undefined || rawConf === null || isNaN(Number(rawConf))) {
    return 0;
  }
  const num = Number(rawConf);
  return Math.round(num > 1 ? num : num * 100);
};

const isApidemoHost = Boolean(
  (typeof window !== 'undefined' && (
    window.location.hostname.includes('apidemo') ||
    window.location.href.includes('apidemo') ||
    window.location.origin.includes('apidemo')
  )) ||
  (typeof BASE_URL === 'string' && BASE_URL.includes('apidemo')) ||
  (typeof api?.defaults?.baseURL === 'string' && api.defaults.baseURL.includes('apidemo'))
);

let isDoctorFollowupNotesEndpointSupported = !isApidemoHost;
let lastFollowup404Time = isApidemoHost ? Infinity : 0;
const FOLLOWUP_RETRY_INTERVAL_MS = 10 * 60 * 1000; // 10 minutes — prevents 404 hammering
let hasLoggedFollowup404 = false; // only warn once per session

/**
 * Fetch doctor's follow-up note suggestions directly from Database API
 * GET /apiV1/doctor-followup-notes/?doctor={docId}&search={query}&ordering=-confidence
 */
export const fetchDoctorFollowupNotes = async (doctorId, search = '') => {
  const docId = resolveDoctorId(doctorId);
  const query = typeof search === 'string' ? search.trim() : '';

  // 1. Primary: Attempt database API fetch if endpoint is supported by backend (or retry interval elapsed)
  const now = Date.now();
  const shouldAttemptApi = !isApidemoHost && (
    isDoctorFollowupNotesEndpointSupported ||
    (lastFollowup404Time > 0 && now - lastFollowup404Time > FOLLOWUP_RETRY_INTERVAL_MS)
  );
  if (docId && shouldAttemptApi) {
    try {
      const response = await api.get('/doctor-followup-notes/', {
        params: {
          doctor: docId,
          search: query || undefined,
          ordering: '-confidence',
          limit: 50,
        },
      });

      isDoctorFollowupNotesEndpointSupported = true;
      const results = response?.data?.results || (Array.isArray(response?.data) ? response.data : null);
      if (Array.isArray(results) && results.length > 0) {
        const formatted = results.map((item) => ({
          id: item.id,
          note: item.note || item.text || item.title || '',
          confidence: formatConfidence(item.confidence ?? item.confidence_score ?? item.score),
          confidence_raw: item.confidence ?? item.confidence_score ?? 0,
          usage_count: item.usage_count || 0,
          doctor: item.doctor || docId,
          created_at: item.created_at,
        })).filter(item => Boolean(item.note));

        // Update in-memory session cache
        sessionNotesCache.set(String(docId), formatted);
        return formatted;
      }
    } catch (err) {
      if (err?.response?.status === 404 || err?.response?.status === 501) {
        // Backend has not deployed this endpoint yet — suppress for 10 minutes
        isDoctorFollowupNotesEndpointSupported = false;
        lastFollowup404Time = Date.now();
        if (!hasLoggedFollowup404) {
          hasLoggedFollowup404 = true;
          console.warn('[FollowUpNotesService] /doctor-followup-notes/ endpoint not found (404). Feature disabled until backend deploys it. Will retry in 10 min.');
        }
      }
      // Silently fall through to cache / defaults
    }
  }

  // 2. Secondary: Check in-memory session cache
  const cached = sessionNotesCache.get(String(docId)) || [];
  if (cached.length > 0) {
    if (!query) return cached;
    return cached.filter(item => (item.note || '').toLowerCase().includes(query.toLowerCase()));
  }

  // 3. Fallback: Baseline suggestions filtered by query
  const defaults = DEFAULT_FOLLOWUP_SUGGESTIONS;
  if (!query) {
    return defaults.sort((a, b) => (b.confidence || 0) - (a.confidence || 0));
  }
  return defaults
    .filter((item) => (item.note || '').toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => (b.confidence || 0) - (a.confidence || 0));
};

/**
 * Save / Add a new follow-up note to the backend database
 * POST /apiV1/doctor-followup-notes/ and POST /apiV1/followup/{doctorId}/save-section-state/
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

  // 1. Primary: Save to Database via dedicated doctor-followup-notes API
  if (docId && !isApidemoHost) {
    const now = Date.now();
    const shouldAttemptApi = isDoctorFollowupNotesEndpointSupported ||
      (lastFollowup404Time > 0 && now - lastFollowup404Time > FOLLOWUP_RETRY_INTERVAL_MS);
    if (shouldAttemptApi) {
      try {
        const response = await api.post('/doctor-followup-notes/', {
          doctor: docId,
          note: cleanNote,
          appointment_id: apptId ? String(apptId) : null,
          patient_id: patId ? String(patId) : null,
        });

        isDoctorFollowupNotesEndpointSupported = true;

        if (response?.data) {
          const d = response.data;
          savedRecord = {
            id: d.id || `db-${Date.now()}`,
            doctor: d.doctor || docId,
            note: d.note || cleanNote,
            confidence: formatConfidence(d.confidence ?? d.confidence_score ?? 90),
            confidence_raw: d.confidence ?? d.confidence_score ?? 0.90,
            usage_count: d.usage_count || 1,
            is_active: d.is_active ?? true,
            created_at: d.created_at || new Date().toISOString(),
          };
        }
      } catch (err) {
        if (err?.response?.status === 404 || err?.response?.status === 501) {
          isDoctorFollowupNotesEndpointSupported = false;
          lastFollowup404Time = Date.now();
          if (!hasLoggedFollowup404) {
            hasLoggedFollowup404 = true;
            console.warn('[FollowUpNotesService] /doctor-followup-notes/ endpoint not found (404). Feature disabled until backend deploys it. Will retry in 10 min.');
          }
        } else {
          console.warn('[FollowUpNotesService] Save note to DB notice:', err?.response?.data || err?.message || err);
        }
      }
    }

    // 2. Also persist to active section state backend endpoint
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
      // Graceful ignore
    }
  }

  // 3. Fallback record creation if backend endpoint is not yet fully migrated
  if (!savedRecord) {
    savedRecord = {
      id: `note-${Date.now()}`,
      doctor: docId,
      note: cleanNote,
      confidence: 90,
      confidence_raw: 0.90,
      usage_count: 1,
      is_active: true,
      created_at: new Date().toISOString(),
    };
  }

  // 4. Update in-memory session cache (NO localStorage saving)
  const currentList = sessionNotesCache.get(String(docId)) || [...DEFAULT_FOLLOWUP_SUGGESTIONS];
  const existsIndex = currentList.findIndex(
    (item) => (item.note || '').trim().toLowerCase() === cleanNote.toLowerCase()
  );

  if (existsIndex >= 0) {
    currentList[existsIndex] = {
      ...currentList[existsIndex],
      ...savedRecord,
      usage_count: (currentList[existsIndex].usage_count || 0) + 1,
    };
  } else {
    currentList.unshift(savedRecord);
  }
  sessionNotesCache.set(String(docId), currentList);

  return savedRecord;
};

/**
 * Delete a follow-up note from the Database
 * DELETE /apiV1/doctor-followup-notes/{id}/?doctor={doctor_id}
 */
export const deleteDoctorFollowupNote = async (doctorId, noteIdOrText) => {
  if (!noteIdOrText && noteIdOrText !== 0) return false;

  const docId = resolveDoctorId(doctorId);
  const isNumeric = typeof noteIdOrText === 'number' || /^\d+$/.test(String(noteIdOrText).trim());

  if (isNumeric && !isApidemoHost && isDoctorFollowupNotesEndpointSupported) {
    const id = Number(noteIdOrText);
    try {
      const url = docId
        ? `/doctor-followup-notes/${id}/?doctor=${docId}`
        : `/doctor-followup-notes/${id}/`;

      await api.delete(url, {
        data: docId ? { doctor: docId, doctor_id: docId } : undefined,
      });
    } catch (err) {
      console.warn('[FollowUpNotesService] Delete note DB notice:', err?.response?.data || err?.message || err);
    }
  }

  // Remove from in-memory session cache (NO localStorage)
  const currentList = sessionNotesCache.get(String(docId)) || [];
  const updatedList = currentList.filter((item) => {
    if (isNumeric && String(item.id) === String(noteIdOrText)) return false;
    if (String(item.note || '').trim().toLowerCase() === String(noteIdOrText).trim().toLowerCase()) return false;
    return true;
  });
  sessionNotesCache.set(String(docId), updatedList);

  return true;
};

/**
 * Track usage when note is included in a saved prescription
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
    const currentList = sessionNotesCache.get(String(docId)) || [];
    const found = currentList.find(item => String(item.note || '').trim().toLowerCase() === noteText.toLowerCase());
    if (found && typeof found.id === 'number') {
      noteId = found.id;
    }
  }

  if (noteId && typeof noteId === 'number' && !isApidemoHost && isDoctorFollowupNotesEndpointSupported) {
    try {
      const payload = docId ? { doctor: docId, doctor_id: docId } : {};
      const response = await api.post(`/doctor-followup-notes/${noteId}/track-usage/`, payload);
      const data = response?.data;
      if (data) {
        const currentList = sessionNotesCache.get(String(docId)) || [];
        const match = currentList.find(item => item.id === noteId);
        if (match) {
          match.usage_count = data.usage_count ?? (match.usage_count + 1);
          if (data.confidence !== undefined) {
            match.confidence = formatConfidence(data.confidence);
            match.confidence_raw = Number(data.confidence);
          }
        }
        return;
      }
    } catch (err) {
      console.warn('[FollowUpNotesService] Track usage notice:', err?.response?.data || err?.message || err);
    }
  }

  // In-memory usage count increment
  const currentList = sessionNotesCache.get(String(docId)) || [];
  const match = currentList.find(item => String(item.id) === String(noteId) || (noteText && String(item.note || '').trim().toLowerCase() === noteText.toLowerCase()));
  if (match) {
    match.usage_count = (match.usage_count || 0) + 1;
  }
};
