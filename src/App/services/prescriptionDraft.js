import axios from 'axios';

const DRAFT_BASE = '/apiV1/prescription-draft/';

// Returns a single draft object or null if not found
export async function getPrescriptionDraft(doctor, patient, appointment) {
  if (!doctor || !patient) return null;
  try {
    const params = { doctor, patient };
    if (appointment) params.appointment = appointment;
    const { data } = await axios.get(DRAFT_BASE, { params });
    // Some backends return an array; normalize to single object
    if (Array.isArray(data)) return data[0] || null;
    return data || null;
  } catch (err) {
    // Treat 404 as "no draft" to drive POST flow
    if (axios.isAxiosError(err) && err.response?.status === 404) {
      return null;
    }
    throw err;
  }
}

// Creates a new draft using POST
export async function createPrescriptionDraft(payload) {
  const params = {};
  if (payload?.doctor) params.doctor = payload.doctor;
  if (payload?.patient) params.patient = payload.patient;
  if (payload?.appointment) params.appointment = payload.appointment;
  if (payload?.appointment_number) params.appointment_number = payload.appointment_number;
  const { data } = await axios.post(DRAFT_BASE, payload, { params });
  return data;
}

// Updates an existing draft via PUT with doctor/patient in params
export async function updatePrescriptionDraft(doctor, patient, payload) {
  const params = { doctor, patient };
  if (payload?.appointment) params.appointment = payload.appointment;
  if (payload?.appointment_number) params.appointment_number = payload.appointment_number;
  try {
    const { data } = await axios.put(DRAFT_BASE, payload, { params });
    return data;
  } catch (err) {
    // If nightly purge removed the draft, backend may respond 404 on PUT. Fallback to POST to recreate.
    if (axios.isAxiosError(err) && err.response?.status === 404) {
      return await createPrescriptionDraft({ ...payload, doctor, patient });
    }
    throw err;
  }
}
