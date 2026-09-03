import axios from 'axios';

const DRAFT_BASE = '/apiV1/prescription-draft/';

// Returns a single draft object or null if not found
export async function getPrescriptionDraft(doctor, patient, appointment) {
  if (!doctor || !patient) return null;
  try {
    const params = { doctor, patient };
    if (appointment) params.appointment = appointment;
    const { data } = await axios.get(DRAFT_BASE, { params });

    // Normalize all DRF response shapes to a single object or null:
    // { count, results: [{...}] }  — DRF ListSerializer pagination
    // { data: [{...}] }            — some backends wrap in data array
    // { data: {...} }              — some backends wrap in data object
    // [{...}]                      — raw array
    // {...}                        — raw single object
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

    if (Array.isArray(data)) return selectBestDraft(data);
    if (data.results && Array.isArray(data.results)) return selectBestDraft(data.results);
    if (data.data && Array.isArray(data.data)) return selectBestDraft(data.data);
    if (data.data && typeof data.data === 'object' && !Array.isArray(data.data)) return data.data;
    if (data.doctor !== undefined || data.patient !== undefined || data.medicine_details !== undefined || data.medicine_json !== undefined) {
      return data;
    }
    return null;
  } catch (err) {
    // Treat 404 as "no draft" to drive POST flow
    if (axios.isAxiosError(err) && err.response?.status === 404) {
      return null;
    }
    throw err;
  }
}

// Creates a new draft using POST; auto-falls back to PUT on 400/409 conflict
export async function createPrescriptionDraft(payload) {
  const params = {};
  if (payload?.doctor) params.doctor = payload.doctor;
  if (payload?.patient) params.patient = payload.patient;
  if (payload?.appointment) params.appointment = payload.appointment;
  if (payload?.appointment_number) params.appointment_number = payload.appointment_number;
  try {
    const { data } = await axios.post(DRAFT_BASE, payload, { params });
    return data;
  } catch (err) {
    // Draft already exists — fall back to PUT to update it
    if (axios.isAxiosError(err) && (err.response?.status === 400 || err.response?.status === 409)) {
      return await updatePrescriptionDraft(payload.doctor, payload.patient, payload);
    }
    throw err;
  }
}

// Updates an existing draft via PUT/PATCH with doctor/patient in params
export async function updatePrescriptionDraft(doctor, patient, payload) {
  const params = { doctor, patient };
  if (payload?.appointment) params.appointment = payload.appointment;
  if (payload?.appointment_number) params.appointment_number = payload.appointment_number;
  try {
    // Try base URL PUT first (list-level update)
    const { data } = await axios.put(DRAFT_BASE, payload, { params });
    return data;
  } catch (err) {
    // If nightly purge removed the draft, backend may respond 404 on PUT. Fallback to POST to recreate.
    if (axios.isAxiosError(err) && err.response?.status === 404) {
      // Use a fresh POST (not recursive updatePrescriptionDraft to avoid infinite loop)
      const { data } = await axios.post(DRAFT_BASE, { ...payload, doctor, patient }, { params });
      return data;
    }
    throw err;
  }
}
