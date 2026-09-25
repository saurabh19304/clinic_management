import axios from 'axios';

const DRAFT_BASE = '/apiV1/prescription-draft/';

let isPrescriptionDraftGetSupported = true;
let isPrescriptionDraftPutSupported = true;
let isPrescriptionDraftPostSupported = true;
let lastDraftGetErrorTime = 0;
let lastDraftPutErrorTime = 0;
let lastDraftPostErrorTime = 0;
const DRAFT_RETRY_INTERVAL_MS = 30000;

// Returns a single draft object or null if not found
export async function getPrescriptionDraft(doctor, patient, appointment) {
  if (!doctor || !patient) return null;
  const now = Date.now();
  if (!isPrescriptionDraftGetSupported && (now - lastDraftGetErrorTime < DRAFT_RETRY_INTERVAL_MS)) {
    return null;
  }

  try {
    const docNum = !isNaN(Number(doctor)) ? Number(doctor) : doctor;
    const patNum = !isNaN(Number(patient)) ? Number(patient) : patient;
    const params = { doctor: docNum, patient: patNum };
    if (appointment && !isNaN(Number(appointment)) && Number(appointment) > 0) {
      params.appointment = Number(appointment);
    }
    const { data } = await axios.get(DRAFT_BASE, { params });
    isPrescriptionDraftGetSupported = true;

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
    else if (data.doctor !== undefined || data.patient !== undefined || data.medicine_details !== undefined || data.medicine_json !== undefined || data.id !== undefined) {
      result = data;
    }

    return result;
  } catch (err) {
    if (axios.isAxiosError(err)) {
      if (err.response?.status === 404 || err.response?.status === 405) {
        isPrescriptionDraftGetSupported = false;
        lastDraftGetErrorTime = Date.now();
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

// Creates a new draft using POST
export async function createPrescriptionDraft(payload) {
  const sanitized = sanitizeDraftPayload(payload);
  const now = Date.now();
  if (!isPrescriptionDraftPostSupported && (now - lastDraftPostErrorTime < DRAFT_RETRY_INTERVAL_MS)) {
    return { ok: true, localOnly: true, data: sanitized };
  }

  try {
    const { data } = await axios.post(DRAFT_BASE, sanitized);
    isPrescriptionDraftPostSupported = true;
    return data;
  } catch (err) {
    // If backend rejects POST because a draft already exists, try update
    if (axios.isAxiosError(err) && (err.response?.status === 400 || err.response?.status === 409)) {
      try {
        return await updatePrescriptionDraft(sanitized.doctor, sanitized.patient, sanitized);
      } catch (_subErr) {
        // Suppress secondary error
      }
    }
    if (axios.isAxiosError(err) && (err.response?.status === 500 || err.response?.status === 404 || err.response?.status === 405)) {
      isPrescriptionDraftPostSupported = false;
      lastDraftPostErrorTime = Date.now();
    }
    const errMsg = typeof err?.response?.data === 'string' && err.response.data.includes('<html')
      ? `Server Error (${err.response.status})`
      : (err?.response?.data || err.message);
    console.warn('[Draft] Remote sync not available (local draft preserved):', errMsg);
    return { ok: true, localOnly: true, data: sanitized };
  }
}

// Updates an existing draft: tries detail PUT/PATCH by ID if available, then POST upsert, then collection PUT
export async function updatePrescriptionDraft(doctor, patient, payload, draftId = null) {
  const sanitized = sanitizeDraftPayload(payload);
  const targetId = draftId || sanitized?.id || payload?.id || payload?._draftId;
  const now = Date.now();

  const params = { doctor, patient };
  if (sanitized?.appointment) params.appointment = sanitized.appointment;

  // 1. If we have a draft ID, attempt standard REST PUT /apiV1/prescription-draft/<id>/ or PATCH /apiV1/prescription-draft/<id>/
  if (targetId) {
    try {
      const { data } = await axios.put(`${DRAFT_BASE}${targetId}/`, sanitized);
      isPrescriptionDraftPutSupported = true;
      return data;
    } catch (putErr) {
      if (axios.isAxiosError(putErr) && putErr.response?.status !== 404) {
        try {
          const { data } = await axios.patch(`${DRAFT_BASE}${targetId}/`, sanitized);
          isPrescriptionDraftPutSupported = true;
          return data;
        } catch (_patchErr) {}
      }
    }
  }

  // 2. Try POST as upsert (many Django DRF backends handle create_or_update on POST)
  try {
    const { data } = await axios.post(DRAFT_BASE, sanitized);
    isPrescriptionDraftPostSupported = true;
    return data;
  } catch (postErr) {
    // Continue to collection PUT fallback
  }

  // 3. Fallback to list-level PUT with query params
  if (!isPrescriptionDraftPutSupported && (now - lastDraftPutErrorTime < DRAFT_RETRY_INTERVAL_MS)) {
    return { ok: true, localOnly: true, data: sanitized };
  }

  try {
    const { data } = await axios.put(DRAFT_BASE, sanitized, { params });
    isPrescriptionDraftPutSupported = true;
    return data;
  } catch (err) {
    if (axios.isAxiosError(err) && (err.response?.status === 500 || err.response?.status === 404 || err.response?.status === 405)) {
      isPrescriptionDraftPutSupported = false;
      lastDraftPutErrorTime = Date.now();
    }
    const errMsg = typeof err?.response?.data === 'string' && err.response.data.includes('<html')
      ? `Server Error (${err.response.status})`
      : (err?.response?.data || err.message);
    console.warn('[Draft] Remote sync not available (local draft preserved):', errMsg);
    return { ok: true, localOnly: true, data: sanitized };
  }
}

