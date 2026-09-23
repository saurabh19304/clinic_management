import axios from 'axios';

const DRAFT_BASE = '/apiV1/prescription-draft/';

let isPrescriptionDraftGetSupported = true;

// Returns a single draft object or null if not found
export async function getPrescriptionDraft(doctor, patient, appointment) {
  if (!doctor || !patient || !isPrescriptionDraftGetSupported) return null;
  try {
    const docNum = !isNaN(Number(doctor)) ? Number(doctor) : doctor;
    const patNum = !isNaN(Number(patient)) ? Number(patient) : patient;
    const params = { doctor: docNum, patient: patNum };
    if (appointment && !isNaN(Number(appointment)) && Number(appointment) > 0) {
      params.appointment = Number(appointment);
    }
    const { data } = await axios.get(DRAFT_BASE, { params });

    if (!data) return null;
    const selectBestDraft = (list) => {
      if (!Array.isArray(list) || !list.length) return null;
      if (appointment) {
        const match = list.find(item =>
          String(item.appointment || item.appointment_id || '') === String(appointment) ||
          String(item.appointment_number || '') === String(appointment)
        );
        if (match) return match;
      }
      return [...list].sort((a, b) => {
        const timeA = new Date(a.updated_at || a.created_at || 0).getTime();
        const timeB = new Date(b.updated_at || b.created_at || 0).getTime();
        return timeB - timeA;
      })[0] || list[0];
    };

    let result = null;
    if (Array.isArray(data)) result = selectBestDraft(data);
    else if (data.results && Array.isArray(data.results)) result = selectBestDraft(data.results);
    else if (data.data && Array.isArray(data.data)) result = selectBestDraft(data.data);
    else if (data.data && typeof data.data === 'object' && !Array.isArray(data.data)) result = data.data;
    else if (data.doctor !== undefined || data.patient !== undefined || data.medicine_details !== undefined || data.medicine_json !== undefined) {
      result = data;
    }

    return result;
  } catch (err) {
    if (axios.isAxiosError(err)) {
      if (err.response?.status === 500 || err.response?.status === 404 || err.response?.status === 405) {
        // Backend does not support GET on draft list; fall back to local draft
        isPrescriptionDraftGetSupported = false;
      }
    }
    return null;
  }
}

// Sanitize payload for backend API
function sanitizeDraftPayload(payload) {
  if (!payload || typeof payload !== 'object') return payload;
  const sanitized = { ...payload };
  if (sanitized.doctor != null) {
    const docNum = Number(sanitized.doctor);
    if (!isNaN(docNum)) sanitized.doctor = docNum;
  }
  if (sanitized.patient != null) {
    const patNum = Number(sanitized.patient);
    if (!isNaN(patNum)) sanitized.patient = patNum;
  }
  if (sanitized.appointment != null) {
    const apptNum = Number(sanitized.appointment);
    if (!isNaN(apptNum) && apptNum > 0) {
      sanitized.appointment = apptNum;
    } else {
      delete sanitized.appointment;
    }
  } else {
    delete sanitized.appointment;
  }
  return sanitized;
}

// Creates a new draft using POST; gracefully falls back without throwing red console errors
export async function createPrescriptionDraft(payload) {
  const sanitized = sanitizeDraftPayload(payload);
  try {
    const { data } = await axios.post(DRAFT_BASE, sanitized);
    return data;
  } catch (err) {
    // If backend rejects POST because a draft already exists, try PUT
    if (axios.isAxiosError(err) && (err.response?.status === 400 || err.response?.status === 409)) {
      try {
        return await updatePrescriptionDraft(sanitized.doctor, sanitized.patient, sanitized);
      } catch (_subErr) {
        // Suppress secondary error
      }
    }
    // Remote draft sync failed on backend schema; local draft in localStorage is already safe
    console.warn('[Draft] Remote sync not available (local draft preserved):', err?.response?.data || err.message);
    return { ok: true, localOnly: true, data: sanitized };
  }
}

// Updates an existing draft via PUT list endpoint; gracefully handles errors
export async function updatePrescriptionDraft(doctor, patient, payload) {
  const sanitized = sanitizeDraftPayload(payload);
  const params = { doctor, patient };
  if (sanitized?.appointment) params.appointment = sanitized.appointment;

  try {
    // Welldone Health DRF draft updates use list-level PUT with doctor/patient params
    const { data } = await axios.put(DRAFT_BASE, sanitized, { params });
    return data;
  } catch (err) {
    // If PUT 400/404, attempt fallback to POST
    if (axios.isAxiosError(err) && (err.response?.status === 400 || err.response?.status === 404)) {
      try {
        const { data } = await axios.post(DRAFT_BASE, sanitized);
        return data;
      } catch (_postErr) {
        // Fall through to local-only
      }
    }
    console.warn('[Draft] Remote sync not available (local draft preserved):', err?.response?.data || err.message);
    return { ok: true, localOnly: true, data: sanitized };
  }
}
