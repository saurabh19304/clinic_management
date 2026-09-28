import axios from 'axios';

const DRAFT_BASE = '/apiV1/prescription-draft/';

/**
 * Resolves a numeric ID cleanly from numbers, strings, or objects.
 * Handles cases where JSON.stringify stored quoted strings like '"12"' or objects like { id: 12 }.
 */
export function resolveNumericId(val) {
  if (val == null || val === '' || val === 'no-appointment' || val === 'null' || val === 'undefined') {
    return null;
  }
  if (typeof val === 'number') {
    return Number.isFinite(val) ? val : null;
  }
  if (typeof val === 'string') {
    const trimmed = val.replace(/^["']|["']$/g, '').trim();
    if (!trimmed || trimmed === 'null' || trimmed === 'undefined' || trimmed === 'no-appointment') {
      return null;
    }
    const num = Number(trimmed);
    return Number.isFinite(num) && num > 0 ? num : null;
  }
  if (typeof val === 'object' && val !== null) {
    return resolveNumericId(val.id ?? val.pk ?? val.doctor_id ?? val.patient_id ?? val.appointment_id);
  }
  return null;
}

/**
 * Get authenticated doctor ID from session/localStorage as a safe fallback.
 */
export function getAuthDoctorId() {
  try {
    const rawSelected = localStorage.getItem('selectedDoctor');
    const selectedParsed = resolveNumericId(rawSelected);
    if (selectedParsed) return selectedParsed;

    const rawDocId = localStorage.getItem('doctor_id');
    const docIdParsed = resolveNumericId(rawDocId);
    if (docIdParsed) return docIdParsed;

    const rawDetails = localStorage.getItem('selectedDoctorDetails');
    if (rawDetails) {
      try {
        const details = JSON.parse(rawDetails);
        const detailId = resolveNumericId(details);
        if (detailId) return detailId;
      } catch (_) {}
    }

    const rawUser = localStorage.getItem('user');
    if (rawUser) {
      try {
        const u = JSON.parse(rawUser);
        const uDocId = resolveNumericId(u?.master_data?.id ?? u?.doctor_id ?? u?.id);
        if (uDocId) return uDocId;
      } catch (_) {}
    }
  } catch (_) {}
  return null;
}

/**
 * Builds query parameters according to backend spec:
 * ?doctor={doctor_id}&patient={patient_id}&appointment={appointment_id}
 */
export function buildDraftQueryParams(doctor, patient, appointment) {
  const docId = resolveNumericId(doctor) || getAuthDoctorId();
  const patId = resolveNumericId(patient);
  const apptId = resolveNumericId(appointment);

  const params = {};
  if (docId) params.doctor = docId;
  if (patId) params.patient = patId;
  if (apptId) params.appointment = apptId;
  return params;
}

/**
 * Sanitizes payload for backend API ensuring clean types and matching query parameters.
 */
export function sanitizeDraftPayload(payload, doctorOverride, patientOverride, appointmentOverride) {
  if (!payload || typeof payload !== 'object') return payload;
  const sanitized = { ...payload };

  // Never send internal routing or detail ID artifacts
  delete sanitized._draftId;

  const docId = resolveNumericId(sanitized.doctor ?? doctorOverride) || getAuthDoctorId();
  if (docId) {
    sanitized.doctor = docId;
  }

  const patId = resolveNumericId(sanitized.patient ?? patientOverride);
  if (patId) {
    sanitized.patient = patId;
  }

  const apptId = resolveNumericId(sanitized.appointment ?? sanitized.appointment_id ?? appointmentOverride);
  if (apptId) {
    sanitized.appointment = apptId;
    sanitized.appointment_id = apptId;
  } else {
    delete sanitized.appointment;
    delete sanitized.appointment_id;
  }

  return sanitized;
}

const inFlightDraftGet = new Map();
let lastDraft500Timestamp = 0;
const DRAFT_500_COOLDOWN_MS = 30000;

/**
 * GET /apiV1/prescription-draft/?doctor={doctor_id}&patient={patient_id}&appointment={appointment_id}
 * Returns a single draft object or null if not found.
 * Never calls detail endpoint /apiV1/prescription-draft/<id>/.
 */
export async function getPrescriptionDraft(doctor, patient, appointment) {
  const params = buildDraftQueryParams(doctor, patient, appointment);
  if (!params.doctor || !params.patient) {
    console.warn('[Draft] getPrescriptionDraft: missing doctor or patient id', { doctor, patient });
    return null;
  }

  // Prevent multiple redundant calls while 500 server error is active
  if (Date.now() - lastDraft500Timestamp < DRAFT_500_COOLDOWN_MS) {
    return null;
  }

  const cacheKey = `${params.doctor}_${params.patient}_${params.appointment || 'none'}`;
  if (inFlightDraftGet.has(cacheKey)) {
    return inFlightDraftGet.get(cacheKey);
  }

  const promise = (async () => {
    try {
      const { data } = await axios.get(DRAFT_BASE, { params });
      if (!data) return null;

      const selectBestDraft = (list) => {
        if (!Array.isArray(list) || !list.length) return null;
        if (params.appointment) {
          const match = list.find(item =>
            resolveNumericId(item.appointment || item.appointment_id || item.appointment_number) === params.appointment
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
      else if (
        data.doctor !== undefined ||
        data.patient !== undefined ||
        data.medicine_details !== undefined ||
        data.medicine_json !== undefined ||
        data.id !== undefined
      ) {
        result = data;
      }

      return result;
    } catch (err) {
      if (axios.isAxiosError(err)) {
        if (err.response?.status === 404) {
          // 404 simply means no draft currently exists
          return null;
        }
        if (err.response?.status === 403) {
          console.warn(`[Draft] 403 Forbidden on GET draft: doctor ID ${params.doctor} does not match authenticated doctor.`);
          return null;
        }
        if (err.response?.status >= 500) {
          lastDraft500Timestamp = Date.now();
          console.warn(`[Draft] ${err.response.status} Server Error on GET draft; suppressing draft network polling for 30s.`);
          return null;
        }
      }
      return null;
    } finally {
      inFlightDraftGet.delete(cacheKey);
    }
  })();

  inFlightDraftGet.set(cacheKey, promise);
  return promise;
}

/**
 * Upserts a draft using PUT /apiV1/prescription-draft/?doctor={doctor_id}&patient={patient_id}&appointment={appointment_id}
 * Behaves as upsert on backend:
 * - Draft doesn't exist yet -> creates it, returns 201
 * - Draft already exists -> updates it, returns 200
 * Falls back to POST /apiV1/prescription-draft/ if PUT receives 405 Method Not Allowed.
 * NEVER calls /apiV1/prescription-draft/<id>/ as detail endpoint does not exist.
 */
export async function savePrescriptionDraftApi(payload, doctorArg, patientArg, appointmentArg, preferredMethod = 'PUT') {
  const doctor = doctorArg ?? payload?.doctor;
  const patient = patientArg ?? payload?.patient;
  const appointment = appointmentArg ?? payload?.appointment ?? payload?.appointment_id;

  const params = buildDraftQueryParams(doctor, patient, appointment);
  const sanitized = sanitizeDraftPayload(payload, params.doctor, params.patient, params.appointment);

  if (!params.doctor || !params.patient) {
    const errorMsg = 'Cannot save draft: missing doctor or patient ID';
    console.error('[Draft]', errorMsg, { params, payload });
    throw new Error(errorMsg);
  }

  // Helper for single request attempt with automatic method fallback
  const executeUpsert = async (queryParams, reqPayload, method = preferredMethod) => {
    const isPutFirst = method === 'PUT';
    const firstMethod = isPutFirst ? 'put' : 'post';
    const fallbackMethod = isPutFirst ? 'post' : 'put';

    try {
      const response = await axios[firstMethod](DRAFT_BASE, reqPayload, { params: queryParams });
      return response.data || { ok: true, id: response.data?.id };
    } catch (firstErr) {
      // If PUT receives 404 (draft doesn't exist yet / route not mapped for PUT on collection) or 405 Method Not Allowed,
      // or if POST receives 405/400 (already exists), seamlessly fallback to the alternate upsert method
      if (
        axios.isAxiosError(firstErr) &&
        (firstErr.response?.status === 404 || firstErr.response?.status === 405 || (isPutFirst ? false : firstErr.response?.status === 400))
      ) {
        console.warn(`[Draft] ${firstMethod.toUpperCase()} ${DRAFT_BASE} returned ${firstErr.response?.status}. Retrying with ${fallbackMethod.toUpperCase()} upsert...`);
        const fallbackRes = await axios[fallbackMethod](DRAFT_BASE, reqPayload, { params: queryParams });
        return fallbackRes.data || { ok: true, id: fallbackRes.data?.id };
      }
      throw firstErr;
    }
  };

  try {
    return await executeUpsert(params, sanitized);
  } catch (err) {
    if (axios.isAxiosError(err)) {
      // Check for 403 doctor ownership check applied by backend security fix
      if (err.response?.status === 403) {
        const authDocId = getAuthDoctorId();
        if (authDocId && authDocId !== params.doctor) {
          console.warn(`[Draft] 403 Forbidden with doctor ${params.doctor}. Retrying upsert with authenticated doctor ${authDocId}...`);
          const retryParams = { ...params, doctor: authDocId };
          const retryPayload = { ...sanitized, doctor: authDocId };
          try {
            return await executeUpsert(retryParams, retryPayload);
          } catch (retryErr) {
            console.error('[Draft] Retry with auth doctor failed:', retryErr?.response?.data || retryErr.message);
            throw retryErr;
          }
        } else {
          console.error(`[Draft] 403 Forbidden: Passed doctor ID ${params.doctor} does not match the authenticated session doctor.`);
        }
      }
    }
    throw err;
  }
}

/**
 * Creates or upserts a prescription draft.
 * Aligned with backend: uses PUT /apiV1/prescription-draft/?doctor=&patient=&appointment=
 * which handles both new draft creation (201) and updating existing drafts (200) without
 * triggering unique_together (doctor, patient) constraint errors on POST.
 */
export async function createPrescriptionDraft(payload) {
  return await savePrescriptionDraftApi(payload, undefined, undefined, undefined, 'PUT');
}

/**
 * Updates an existing draft (upsert).
 * Aligned with backend: PUT /apiV1/prescription-draft/?doctor=&patient=&appointment=
 * Note: draftId parameter is intentionally ignored for URL path routing because
 * detail endpoint /apiV1/prescription-draft/<id>/ DOES NOT exist on backend.
 */
export async function updatePrescriptionDraft(doctor, patient, payload, draftIdOrAppointment = null) {
  const appointment = payload?.appointment ?? payload?.appointment_id ?? (
    resolveNumericId(draftIdOrAppointment) && !payload?.id && draftIdOrAppointment !== payload?._draftId
      ? draftIdOrAppointment
      : null
  );
  return await savePrescriptionDraftApi(payload, doctor, patient, appointment);
}

/**
 * "Delete" the draft for the specified doctor, patient, and appointment.
 *
 * NOTE: The backend endpoint /apiV1/prescription-draft/ only supports
 * GET, POST, PUT, HEAD, OPTIONS — DELETE returns 405 Method Not Allowed.
 * The backend automatically clears the draft when the prescription is
 * submitted, so no explicit DELETE network call is required.
 * This function is a no-op on the network; localStorage cleanup is handled
 * by the caller before invoking this function.
 */
export async function deletePrescriptionDraft(doctor, patient, appointment) {
  const params = buildDraftQueryParams(doctor, patient, appointment);
  if (!params.doctor || !params.patient) {
    return { ok: true, skipped: true };
  }
  // Backend does not support DELETE on the collection endpoint (405).
  // Draft is cleared by the backend on prescription submission.
  // No HTTP request needed — return success immediately.
  return { ok: true, skipped: true };
}
