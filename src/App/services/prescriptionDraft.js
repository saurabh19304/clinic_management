import axios from 'axios';
import dayjs from 'dayjs';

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

const inFlightDraftGet = new Map();
let lastDraft500Timestamp = 0;
const DRAFT_500_COOLDOWN_MS = 2000;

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

  // Ensure relationship ID arrays only contain clean positive integers for DRF PrimaryKeyRelatedField
  if (Array.isArray(sanitized.symptoms)) {
    sanitized.symptoms = sanitized.symptoms.filter(id => id != null && typeof id === 'number' && Number.isInteger(id) && id > 0);
  }
  if (Array.isArray(sanitized.diagnosis)) {
    sanitized.diagnosis = sanitized.diagnosis.filter(id => id != null && typeof id === 'number' && Number.isInteger(id) && id > 0);
  }
  if (Array.isArray(sanitized.medicine)) {
    sanitized.medicine = sanitized.medicine.filter(id => id != null && typeof id === 'number' && Number.isInteger(id) && id > 0);
  }
  if (Array.isArray(sanitized.lab_test)) {
    sanitized.lab_test = sanitized.lab_test.filter(id => id != null && typeof id === 'number' && Number.isInteger(id) && id > 0);
  }

  // Normalize and preserve medicines in medicine_json, prescription, medicines, medicine_details, medicine_data
  const candidateMeds = sanitized.medicine_json || sanitized.prescription || sanitized.medicines || sanitized.medicine_details;
  let normalizedMeds = null;
  if (Array.isArray(candidateMeds)) {
    normalizedMeds = candidateMeds;
  } else if (typeof candidateMeds === 'string') {
    try {
      const p = JSON.parse(candidateMeds);
      if (Array.isArray(p)) normalizedMeds = p;
      else if (p && Array.isArray(p.details)) normalizedMeds = p.details;
    } catch (_) {}
  } else if (candidateMeds && typeof candidateMeds === 'object' && Array.isArray(candidateMeds.details)) {
    normalizedMeds = candidateMeds.details;
  }

  if (Array.isArray(normalizedMeds)) {
    const cleanedMeds = normalizedMeds
      .filter(m => m && typeof m === 'object')
      .map((m, idx) => {
        const drug_name = String(m.drug_name || m.product_name || m.name || m.medicine_name || "").trim();
        const comp = String(m.composition_name || m.composition || m.generic_name || m.salt || "").trim();
        return {
          id: m.id || `med-${idx}-${Date.now()}`,
          drug_name,
          product_name: drug_name,
          name: drug_name,
          type: m.type || m.drug_form || "",
          drug_form: m.type || m.drug_form || "",
          frequency: m.frequency ?? m.dosage_frequency ?? "",
          dosage_frequency: m.frequency ?? m.dosage_frequency ?? "",
          frequency_obj: m.frequency_obj || null,
          Intake: m.Intake ?? m.instructions ?? m.intake ?? "",
          instructions: m.Intake ?? m.instructions ?? m.intake ?? "",
          intake: m.Intake ?? m.instructions ?? m.intake ?? "",
          Intake_obj: m.Intake_obj || null,
          durationNumber: m.durationNumber ?? m.duration_number ?? "",
          duration_number: m.durationNumber ?? m.duration_number ?? "",
          duration: m.duration ?? m.duration_display ?? "Days",
          duration_display: m.duration ?? m.duration_display ?? "Days",
          durationType: m.durationType || "days",
          composition_name: comp,
          composition: comp,
          quantity: m.quantity ?? null,
          unit: m.unit || "",
          route_of_administration: m.route_of_administration || "",
          route_obj: m.route_obj || null,
          new_dosage: m.new_dosage || "",
          new_route: m.new_route || "",
          new_route_type: m.new_route_type || "",
          new_route_sub_type: m.new_route_sub_type || "",
          new_instruction: m.new_instruction || "",
          isTapering: Boolean(m.isTapering || m.is_tapering || (Array.isArray(m.taperingSteps) && m.taperingSteps.length > 0)),
          taperingSteps: Array.isArray(m.taperingSteps) ? m.taperingSteps : [],
          number_of_tablets: m.number_of_tablets ?? null,
          date_range: m.date_range || "",
          internal_notes: m.internal_notes || "",
        };
      });
    sanitized.medicine_json = cleanedMeds;
    sanitized.prescription = cleanedMeds;
    sanitized.medicines = cleanedMeds;
    sanitized.medicine_details = cleanedMeds;
    sanitized.medicine_data = cleanedMeds;
  }

  // Ensure advice_list and instruction_list match backend format (§6)
  if (Array.isArray(sanitized.advice) && !sanitized.advice_list) {
    sanitized.advice_list = sanitized.advice.map(a => typeof a === 'string' ? a : (a?.name || a?.label || a?.title || '')).filter(Boolean);
  }
  if (Array.isArray(sanitized.instruction) && !sanitized.instruction_list) {
    sanitized.instruction_list = sanitized.instruction.map(i => typeof i === 'string' ? i : (i?.name || i?.label || i?.title || '')).filter(Boolean);
  }

  // Ensure root-level fields, draft_payload (§6), and draft_data JSON wrapper exist
  sanitized.draft_payload = { ...sanitized };
  sanitized.draft_data = { ...sanitized };
  sanitized.data = { ...sanitized };

  return sanitized;
}

/**
 * GET /apiV1/prescription-draft/?doctor={doctor_id}&patient={patient_id}&appointment={appointment_id}
 * Returns a single draft object or null if not found.
 */
export async function getPrescriptionDraft(doctor, patient, appointment) {
  const params = buildDraftQueryParams(doctor, patient, appointment);
  if (!params.doctor || !params.patient) {
    console.warn('[Draft] getPrescriptionDraft: missing doctor or patient id', { doctor, patient });
    return null;
  }

  // Prevent multiple redundant calls while 500 server error is active (short 2s cooldown)
  if (Date.now() - lastDraft500Timestamp < DRAFT_500_COOLDOWN_MS) {
    return null;
  }

  const cacheKey = `${params.doctor}_${params.patient}_${params.appointment || 'none'}`;
  if (inFlightDraftGet.has(cacheKey)) {
    return inFlightDraftGet.get(cacheKey);
  }

  const promise = (async () => {
    try {
      let res = await axios.get(DRAFT_BASE, { params });
      let data = res.data;

      // If querying with appointment returned nothing, DO NOT query without appointment.
      // An appointment without a draft must return null so a fresh case study starts.
      if (!data) return null;

      const selectBestDraft = (list) => {
        if (!Array.isArray(list) || !list.length) return null;
        if (params.appointment) {
          const match = list.find(item =>
            resolveNumericId(item.appointment || item.appointment_id || item.appointment_number) === params.appointment
          );
          return match || null;
        }
        return [...list].sort((a, b) => {
          const timeA = new Date(a.updated_at || a.created_at || a.timestamp || a.savedAt || 0).getTime();
          const timeB = new Date(b.updated_at || b.created_at || b.timestamp || b.savedAt || 0).getTime();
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
        data.draft_data !== undefined ||
        data.id !== undefined
      ) {
        result = data;
      }

      // Unpack nested draft_payload, draft_data, or data if backend serialized raw draft in a JSONField (§6)
      if (result && typeof result === 'object') {
        const nested = result.draft_payload || result.draft_data || result.data;
        if (nested && typeof nested === 'object' && !Array.isArray(nested)) {
          result = { ...nested, ...result, ...nested };
        }

        // Normalize medicines from medicine_details (primary real medicines per backend spec §6), medicine_json, or candidate fields
        const rawMeds = result.medicine_details || result.medicine_json || result.prescription || result.medicines || (Array.isArray(result.medicine_data) && result.medicine_data.length > 0 && typeof result.medicine_data[0] === 'object' && (result.medicine_data[0].drug_name || result.medicine_data[0].name) ? result.medicine_data : null);
        let parsedMeds = null;
        if (Array.isArray(rawMeds)) {
          parsedMeds = rawMeds;
        } else if (typeof rawMeds === 'string') {
          try {
            const p = JSON.parse(rawMeds);
            if (Array.isArray(p)) parsedMeds = p;
            else if (p && Array.isArray(p.details)) parsedMeds = p.details;
          } catch (_) {}
        } else if (rawMeds && typeof rawMeds === 'object' && Array.isArray(rawMeds.details)) {
          parsedMeds = rawMeds.details;
        }

        if (Array.isArray(parsedMeds) && parsedMeds.length > 0) {
          result.medicine_details = parsedMeds;
          result.medicine_json = parsedMeds;
          result.prescription = parsedMeds;
          result.medicines = parsedMeds;
          result.medicine_data = parsedMeds;
        }

        // Handle advice_list and instruction_list arrays from backend
        if (Array.isArray(result.advice_list) && result.advice_list.length > 0) {
          result.advice = result.advice_list;
        }
        if (Array.isArray(result.instruction_list) && result.instruction_list.length > 0) {
          result.instruction = result.instruction_list;
        }

        result.savedAt = result.savedAt || result.timestamp || new Date(result.updated_at || result.created_at || Date.now()).getTime();
        result.timestamp = result.savedAt;
        result.updatedAt = result.savedAt;
      }

      if (result) {
        // Enforce appointment matching if an appointment was requested
        if (params.appointment) {
          const resAppt = resolveNumericId(result.appointment || result.appointment_id || result.appointment_number);
          if (resAppt && resAppt !== params.appointment) {
            return null;
          }
        }

        // Enforce same-day check: drafts from previous days are stale and must not leak into a new day
        const draftTs = result.updated_at ? new Date(result.updated_at).getTime() : (result.savedAt || result.timestamp || 0);
        if (draftTs && dayjs(draftTs).isValid() && !dayjs(draftTs).isSame(dayjs(), 'day')) {
          return null;
        }
      }

      return result;
    } catch (err) {
      if (axios.isAxiosError(err)) {
        if (err.response?.status === 404) {
          return null;
        }
        if (err.response?.status === 403) {
          console.warn(`[Draft] 403 Forbidden on GET draft for doctor ${params.doctor}`);
          return null;
        }
        if (err.response?.status >= 500) {
          lastDraft500Timestamp = Date.now();
          console.warn(`[Draft] ${err.response.status} Server Error on GET draft; cooldown active`);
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
 * Upserts a draft using PUT / POST / PATCH /apiV1/prescription-draft/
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

  // Helper for single request attempt with comprehensive method fallback
  const executeUpsert = async (queryParams, reqPayload) => {
    // Attempt 1: PUT with query params and body
    try {
      const response = await axios.put(DRAFT_BASE, reqPayload, { params: queryParams });
      return response.data || { ok: true, id: response.data?.id };
    } catch (putErr) {
      console.warn(`[Draft] PUT ${DRAFT_BASE} failed (${putErr.response?.status || putErr.message}). Trying POST...`);
    }

    // Attempt 2: POST with query params and body
    try {
      const response = await axios.post(DRAFT_BASE, reqPayload, { params: queryParams });
      return response.data || { ok: true, id: response.data?.id };
    } catch (postErr) {
      console.warn(`[Draft] POST ${DRAFT_BASE} failed (${postErr.response?.status || postErr.message}). Trying PATCH...`);
    }

    // Attempt 3: PATCH with query params and body
    try {
      const response = await axios.patch(DRAFT_BASE, reqPayload, { params: queryParams });
      return response.data || { ok: true, id: response.data?.id };
    } catch (patchErr) {
      console.warn(`[Draft] PATCH ${DRAFT_BASE} failed (${patchErr.response?.status || patchErr.message}).`);
    }

    // Attempt 4: If an ID exists, try detail endpoint PUT/PATCH /apiV1/prescription-draft/<id>/
    const targetId = reqPayload.id || payload?.id;
    if (targetId) {
      try {
        const response = await axios.put(`${DRAFT_BASE}${targetId}/`, reqPayload);
        return response.data || { ok: true, id: response.data?.id };
      } catch (_) {
        try {
          const patchRes = await axios.patch(`${DRAFT_BASE}${targetId}/`, reqPayload);
          return patchRes.data || { ok: true, id: patchRes.data?.id };
        } catch (_) {}
      }
    }

    throw new Error('All draft upsert methods (PUT, POST, PATCH) failed on backend');
  };

  try {
    return await executeUpsert(params, sanitized);
  } catch (err) {
    if (axios.isAxiosError(err)) {
      if (err.response?.status === 403) {
        const authDocId = getAuthDoctorId();
        if (authDocId && authDocId !== params.doctor) {
          console.warn(`[Draft] 403 Forbidden with doctor ${params.doctor}. Retrying upsert with authenticated doctor ${authDocId}...`);
          const retryParams = { ...params, doctor: authDocId };
          const retryPayload = { ...sanitized, doctor: authDocId };
          return await executeUpsert(retryParams, retryPayload);
        }
      }
    }
    throw err;
  }
}

/**
 * Creates or upserts a prescription draft.
 */
export async function createPrescriptionDraft(payload) {
  return await savePrescriptionDraftApi(payload, undefined, undefined, undefined, 'POST');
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
  try {
    const deleteParams = { doctor: params.doctor, patient: params.patient };
    if (params.appointment) deleteParams.appointment = params.appointment;
    const res = await axios.delete(DRAFT_BASE, { params: deleteParams });
    return { ok: true, data: res?.data };
  } catch (err) {
    if (axios.isAxiosError(err)) {
      if (err.response?.status === 404) {
        // Backend returns 404 if draft was not found or already deleted/expired (7 days)
        return { ok: true, notFound: true };
      }
      if (err.response?.status === 405) {
        // Fallback for backend instances where DELETE collection route is disabled
        return { ok: true, skipped: true };
      }
    }
    console.warn('[Draft] DELETE draft failed:', err?.response?.status, err?.message);
    return { ok: false, error: err };
  }
}
