import axios from 'axios';
import mockComplaintsService from './mockComplaintsService';
import mockFindingsService from './mockFindingsService';
import mockDiagnosisService from './mockDiagnosisService';
import mockMedicinesService from './mockMedicinesService';
import mockInvestigationsService from './mockInvestigationsService';
import * as mockAdviceService from './mockAdviceService';
import * as mockDiagnosticTestsService from './mockDiagnosticTestsService';

const COMPLAINTS_BASE = '/apiV1/complaints/';
const COMPLAINT_GROUPS_BASE = '/apiV1/complaint-groups/';
const FINDING_GROUPS_BASE = '/apiV1/finding-groups/';
const DIAGNOSIS_GROUPS_BASE = '/apiV1/diagnosis-groups/';
const INVESTIGATION_GROUPS_BASE = '/apiV1/investigation-groups/';
const ADVICE_GROUPS_BASE = '/apiV1/advice-groups/';
const MEDICINE_GROUPS_BASE = '/apiV1/medicine-groups/';
const FOLLOWUP_BASE = '/apiV1/followup/';
const CLINIC_TIMINGS_BASE = '/apiV1/clinic/';

/**
 * Get doctor's default complaints (replaces hardcoded DEFAULT_COMPLAINTS)
 * @param {string} doctor - Doctor ID
 * @returns {Promise<Object>} Default complaints object
 */
export async function getComplaintDefaults(doctor) {
  if (!doctor) return [];
  try {
    console.log(`[Complaints] Fetching defaults for doctor: ${doctor}`);
    const { data } = await axios.get(`${COMPLAINTS_BASE}${doctor}/defaults`);
    console.log(`[Complaints] Defaults response:`, data);
    return data;
  } catch (err) {
    console.error('[Complaints] Error fetching complaint defaults:', err);
    return [];
  }
}


/**
 * Track complaint usage analytics
 * @param {string} doctorId - Doctor ID
 * @param {string} complaintId - Complaint ID that was used
 * @param {Object} usageData - Usage tracking data
 * @returns {Promise<Object>} Usage tracking response
 */
export async function trackComplaintUsage(doctorId, complaintId, usageData) {
  if (!doctorId || !complaintId) {
    return { success: false, error: 'Doctor ID and Complaint ID are required' };
  }

  try {
    const response = await axios.post(`${COMPLAINTS_BASE}${doctorId}/usage`, {
      complaint_id: complaintId,
      ...usageData
    });
    console.log(`[Complaints] Tracked usage for complaint ${complaintId}:`, response.data);
    return response.data;
  } catch (err) {
    console.error('[Complaints] Error tracking complaint usage:', err);
    throw err;
  }
}

/**
 * Fetch all complaints for a doctor (legacy - kept for compatibility)
 * @param {string} doctor - Doctor ID
 * @returns {Promise<Array>} Array of complaint objects
 */
export async function getComplaints(doctor) {
  if (!doctor) return [];
  try {
    console.log(`[Complaints] Fetching all complaints for doctor: ${doctor}`);
    const { data } = await axios.get(COMPLAINTS_BASE, { params: { doctor } });
    console.log(`[Complaints] Raw response:`, data);
    const complaints = Array.isArray(data) ? data : (data?.complaints || []);
    if (complaints.length === 0) {
      console.warn(`[Complaints] ⚠️ EMPTY: Backend returned 0 complaints for doctor ${doctor}. Database table may be empty.`);
    } else {
      console.log(`[Complaints] Parsed ${complaints.length} complaints:`, complaints);
    }
    return complaints;
  } catch (err) {
    console.error('[Complaints] Error fetching complaints:', err);
    return [];
  }
}

/**
 * Fetch all complaint groups for a doctor
 * @param {string} doctor - Doctor ID
 * @returns {Promise<Array>} Array of complaint group objects
 */
export async function getComplaintGroups(doctor) {
  if (!doctor) return [];
  try {
    console.log(`[Complaints] Fetching groups for doctor: ${doctor}`);
    const { data } = await axios.get(COMPLAINT_GROUPS_BASE, { params: { doctor } });
    console.log(`[Complaints] Groups raw response:`, data);
    const groups = Array.isArray(data) ? data : (data?.groups || []);
    if (groups.length === 0) {
      console.warn(`[Complaints] ⚠️ EMPTY: Backend returned 0 complaint groups for doctor ${doctor}. Database table may be empty.`);
    } else {
      console.log(`[Complaints] Parsed ${groups.length} groups:`, groups);
    }
    return groups;
  } catch (err) {
    console.error('[Complaints] Error fetching complaint groups:', err);
    return [];
  }
}

/**
 * Create a new complaint group
 * @param {string} doctor - Doctor ID
 * @param {Object} group - Group object with name and complaints array
 * @returns {Promise<Object>} Created group object
 */
export async function createComplaintGroup(doctor, group) {
  if (!doctor || !group?.name) {
    throw new Error('Doctor ID and group name are required');
  }
  try {
    const { data } = await axios.post(`${COMPLAINT_GROUPS_BASE}create/`, {
      ...group,
      doctor
    });
    return data;
  } catch (err) {
    console.error('Error creating complaint group:', err);
    throw err;
  }
}

/**
 * Update an existing complaint group
 * @param {string} doctor - Doctor ID
 * @param {string} groupId - Group ID
 * @param {Object} group - Updated group object
 * @returns {Promise<Object>} Updated group object
 */
export async function updateComplaintGroup(doctor, groupId, group) {
  if (!doctor || !groupId) {
    throw new Error('Doctor ID and group ID are required');
  }
  try {
    const { data } = await axios.put(`${COMPLAINT_GROUPS_BASE}${groupId}/`, {
      ...group,
      doctor
    });
    return data;
  } catch (err) {
    console.error('Error updating complaint group:', err);
    throw err;
  }
}

/**
 * Delete a complaint group
 * @param {string} doctor - Doctor ID
 * @param {string} groupId - Group ID
 * @returns {Promise<void>}
 */
export async function deleteComplaintGroup(doctor, groupId) {
  if (!doctor || !groupId) {
    throw new Error('Doctor ID and group ID are required');
  }
  try {
    await axios.delete(`${COMPLAINT_GROUPS_BASE}${groupId}/`, {
      params: { doctor }
    });
  } catch (err) {
    console.error('Error deleting complaint group:', err);
    throw err;
  }
}

/**
 * Fetch all finding groups for a doctor
 * @param {string} doctor - Doctor ID
 * @returns {Promise<Array>} Array of finding group objects
 */
export async function getFindingGroups(doctor) {
  if (!doctor) return [];
  try {
    const { data } = await axios.get(FINDING_GROUPS_BASE, { params: { doctor } });
    const groups = Array.isArray(data) ? data : (data?.groups || []);
    if (groups.length === 0) {
      console.warn(`[Findings] ⚠️ EMPTY: Backend returned 0 finding groups for doctor ${doctor}. Database table may be empty.`);
    }
    return groups;
  } catch (err) {
    console.error('[Findings] Error fetching finding groups:', err);
    return [];
  }
}

/**
 * Fetch all diagnosis groups for a doctor
 * @param {string} doctor - Doctor ID
 * @returns {Promise<Array>} Array of diagnosis group objects
 */
export async function getDiagnosisGroups(doctor) {
  if (!doctor) return [];
  try {
    const { data } = await axios.get(DIAGNOSIS_GROUPS_BASE, { params: { doctor } });
    const groups = Array.isArray(data) ? data : (data?.groups || []);
    if (groups.length === 0) {
      console.warn(`[Diagnosis] ⚠️ EMPTY: Backend returned 0 diagnosis groups for doctor ${doctor}. Database table may be empty.`);
    }
    return groups;
  } catch (err) {
    console.error('[Diagnosis] Error fetching diagnosis groups:', err);
    return [];
  }
}

/**
 * Fetch all investigation groups for a doctor
 * @param {string} doctor - Doctor ID
 * @returns {Promise<Array>} Array of investigation group objects
 */
export async function getInvestigationGroups(doctor) {
  if (!doctor) return [];
  try {
    const { data } = await axios.get(INVESTIGATION_GROUPS_BASE, { params: { doctor } });
    const groups = Array.isArray(data) ? data : (data?.groups || []);
    if (groups.length === 0) {
      console.warn(`[Investigations] ⚠️ EMPTY: Backend returned 0 investigation groups for doctor ${doctor}. Database table may be empty.`);
    }
    return groups;
  } catch (err) {
    console.error('[Investigations] Error fetching investigation groups:', err);
    return [];
  }
}

/**
 * Fetch all advice groups for a doctor
 * @param {string} doctor - Doctor ID
 * @returns {Promise<Array>} Array of advice group objects
 */

/**
 * Search complaints by query
 * @param {string} doctor - Doctor ID
 * @param {string} query - Search query
 * @returns {Promise<Array>} Array of matching complaints
 */
export async function searchComplaints(doctor, query) {
  if (!doctor || !query) return [];
  try {
    const { data } = await axios.get(`${COMPLAINTS_BASE}search/`, {
      params: { doctor, query }
    });
    return Array.isArray(data) ? data : (data?.complaints || []);
  } catch (err) {
    console.error('Error searching complaints:', err);
    return [];
  }
}

/**
 * Save custom complaint groups (batch operation)
 * @param {string} doctor - Doctor ID
 * @param {Array} groups - Array of group objects to save
 * @returns {Promise<Array>} Saved groups
 */
export async function saveCustomComplaintGroups(doctor, groups) {
  if (!doctor) {
    throw new Error('Doctor ID is required');
  }
  try {
    const { data } = await axios.post(`${COMPLAINT_GROUPS_BASE}batch/`, {
      doctor,
      groups: groups.map(g => ({
        name: g.name,
        complaints: g.complaints || []
      }))
    });
    return Array.isArray(data) ? data : (data?.groups || data?.data || []);
  } catch (err) {
    console.error('Error saving custom complaint groups:', err);
    throw err;
  }
}

// ─── Finding Groups ────────────────────────────────────────────

export async function createFindingGroup(doctor, group) {
  if (!doctor || !group?.name) throw new Error('Doctor ID and group name are required');
  try {
    const { data } = await axios.post(`${FINDING_GROUPS_BASE}create/`, { ...group, doctor });
    return data;
  } catch (err) {
    console.error('Error creating finding group:', err);
    throw err;
  }
}

export async function deleteFindingGroup(doctor, groupId) {
  if (!doctor || !groupId) throw new Error('Doctor ID and group ID are required');
  try {
    await axios.delete(`${FINDING_GROUPS_BASE}${groupId}/`, { params: { doctor } });
  } catch (err) {
    console.error('Error deleting finding group:', err);
    throw err;
  }
}

// ─── Diagnosis Groups ──────────────────────────────────────────

export async function createDiagnosisGroup(doctor, group) {
  if (!doctor || !group?.name) throw new Error('Doctor ID and group name are required');
  try {
    const { data } = await axios.post(`${DIAGNOSIS_GROUPS_BASE}create/`, { ...group, doctor });
    return data;
  } catch (err) {
    console.error('Error creating diagnosis group:', err);
    throw err;
  }
}

export async function deleteDiagnosisGroup(doctor, groupId) {
  if (!doctor || !groupId) throw new Error('Doctor ID and group ID are required');
  try {
    await axios.delete(`${DIAGNOSIS_GROUPS_BASE}${groupId}/`, { params: { doctor } });
  } catch (err) {
    console.error('Error deleting diagnosis group:', err);
    throw err;
  }
}

// ─── Investigation Groups ───────────────────────────────────────

export async function createInvestigationGroup(doctor, group) {
  if (!doctor || !group?.name) throw new Error('Doctor ID and group name are required');
  try {
    const { data } = await axios.post(`${INVESTIGATION_GROUPS_BASE}create/`, { ...group, doctor });
    return data;
  } catch (err) {
    console.error('Error creating investigation group:', err);
    throw err;
  }
}

export async function deleteInvestigationGroup(doctor, groupId) {
  if (!doctor || !groupId) throw new Error('Doctor ID and group ID are required');
  try {
    await axios.delete(`${INVESTIGATION_GROUPS_BASE}${groupId}/`, { params: { doctor } });
  } catch (err) {
    console.error('Error deleting investigation group:', err);
    throw err;
  }
}

// ─── Advice Groups ─────────────────────────────────────────────

export async function createAdviceGroup(doctor, group) {
  if (!doctor || !group?.name) throw new Error('Doctor ID and group name are required');
  try {
    const { data } = await axios.post(`${ADVICE_GROUPS_BASE}create/`, { ...group, doctor });
    return data;
  } catch (err) {
    console.error('Error creating advice group:', err);
    throw err;
  }
}

export async function deleteAdviceGroup(doctor, groupId) {
  if (!doctor || !groupId) throw new Error('Doctor ID and group ID are required');
  try {
    await axios.delete(`${ADVICE_GROUPS_BASE}${groupId}/`, { params: { doctor } });
  } catch (err) {
    console.error('Error deleting advice group:', err);
    throw err;
  }
}

// ─── Medicine Groups ─────────────────────────────────────────────

export async function getMedicineGroups(doctor) {
  if (!doctor) return [];
  try {
    const { data } = await axios.get(`${MEDICINE_GROUPS_BASE}`, { params: { doctor } });
    const groups = Array.isArray(data) ? data : (data?.groups || []);
    if (groups.length === 0) {
      console.warn(`[Medicines] ⚠️ EMPTY: Backend returned 0 medicine groups for doctor ${doctor}. Database table may be empty.`);
    }
    return groups;
  } catch (err) {
    console.error('[Medicines] Error fetching medicine groups:', err);
    return [];
  }
}

export async function createMedicineGroup(doctor, group) {
  if (!doctor || !group?.name) throw new Error('Doctor ID and group name are required');
  try {
    const { data } = await axios.post(`${MEDICINE_GROUPS_BASE}create/`, { ...group, doctor });
    return data;
  } catch (err) {
    console.error('Error creating medicine group:', err);
    throw err;
  }
}

export async function deleteMedicineGroup(doctor, groupId) {
  if (!doctor || !groupId) throw new Error('Doctor ID and group ID are required');
  try {
    await axios.delete(`${MEDICINE_GROUPS_BASE}${groupId}/`, { params: { doctor } });
  } catch (err) {
    console.error('Error deleting medicine group:', err);
    throw err;
  }
}

// ─── Backend-Aligned Functions (Phase 1) ─────────────────────────────────────

/**
 * Get doctor's most used complaints
 * @param {string} doctor - Doctor ID
 * @returns {Promise<Object>} Most used complaints object
 */
export async function getMostUsedComplaints(doctor) {
  if (!doctor) return { success: false, error: 'Doctor ID required' };

  try {
    // Try real API first, fall back to mock service
    const response = await axios.get(`${COMPLAINTS_BASE}${doctor}/most-used/`);
    return response.data;
  } catch (err) {
    console.warn('[Complaints] Using mock service for most used:', err.message);
    return await mockComplaintsService.getMostUsedComplaints(doctor);
  }
}

/**
 * Get complaint categories
 * @param {string} doctor - Doctor ID
 * @returns {Promise<Object>} Categories object
 */
export async function getComplaintCategories(doctor) {
  if (!doctor) return { success: false, error: 'Doctor ID required' };

  try {
    // Try real API first, fall back to mock service
    const response = await axios.get(`${COMPLAINTS_BASE}${doctor}/categories/`);
    return response.data;
  } catch (err) {
    console.warn('[Complaints] Using mock service for categories:', err.message);
    return await mockComplaintsService.getComplaintCategories(doctor);
  }
}

/**
 * Get complaints by category with pagination
 * @param {string} doctor - Doctor ID
 * @param {string} categoryId - Category ID
 * @param {Object} options - Pagination options
 * @returns {Promise<Object>} Complaints object
 */
export async function getComplaintsByCategory(doctor, categoryId, options = {}) {
  if (!doctor || !categoryId) return { success: false, error: 'Doctor ID and Category ID required' };

  try {
    // Try real API first, fall back to mock service
    const response = await axios.get(`${COMPLAINTS_BASE}${doctor}/categories/${categoryId}/complaints/`, {
      params: options
    });
    return response.data;
  } catch (err) {
    console.warn('[Complaints] Using mock service for category complaints:', err.message);
    return await mockComplaintsService.getComplaintsByCategory(doctor, categoryId, options);
  }
}

/**
 * Log complaint usage for tracking most used
 * @param {string} doctor - Doctor ID
 * @param {string} patientId - Patient ID
 * @param {string} complaintId - Complaint ID
 * @param {string} complaintLabel - Complaint label
 * @param {string} severity - Severity level
 * @returns {Promise<Object>} Log result
 */
export async function logComplaintUsage(doctor, patientId, complaintId, complaintLabel, severity = null) {
  if (!doctor || !complaintId) return { success: false, error: 'Doctor ID and Complaint ID required' };

  try {
    // Try real API first, fall back to mock service
    const response = await axios.post(`${COMPLAINTS_BASE}usage-log/`, {
      doctor,
      patient_id: patientId,
      complaint_id: complaintId,
      complaint_label: complaintLabel,
      severity
    });
    return response.data;
  } catch (err) {
    console.warn('[Complaints] Using mock service for usage logging:', err.message);
    return await mockComplaintsService.logComplaintUsage(doctor, patientId, complaintId, complaintLabel, severity);
  }
}

// ─── Backend-Aligned Findings Functions (Phase 1) ─────────────────────────────────────

/**
 * Get doctor's default findings
 * @param {string} doctor - Doctor ID
 * @returns {Promise<Object>} Default findings object
 */
export async function getFindingDefaults(doctor) {
  if (!doctor) return { success: false, error: 'Doctor ID required' };

  try {
    // Try real API first, fall back to mock service
    const response = await axios.get(`/apiV1/findings/${doctor}/defaults/`);
    return response.data;
  } catch (err) {
    console.warn('[Findings] Using mock service for defaults:', err.message);
    return await mockFindingsService.getFindingDefaults(doctor);
  }
}

/**
 * Get doctor's most used findings
 * @param {string} doctor - Doctor ID
 * @returns {Promise<Object>} Most used findings object
 */
export async function getMostUsedFindings(doctor) {
  if (!doctor) return { success: false, error: 'Doctor ID required' };

  try {
    // Try real API first, fall back to mock service
    const response = await axios.get(`/apiV1/findings/${doctor}/most-used/`);
    return response.data;
  } catch (err) {
    console.warn('[Findings] Using mock service for most used:', err.message);
    return await mockFindingsService.getMostUsedFindings(doctor);
  }
}

/**
 * Get finding categories
 * @param {string} doctor - Doctor ID
 * @returns {Promise<Object>} Categories object
 */
export async function getFindingCategories(doctor) {
  if (!doctor) return { success: false, error: 'Doctor ID required' };

  try {
    // Try real API first, fall back to mock service
    const response = await axios.get(`/apiV1/findings/${doctor}/categories/`);
    return response.data;
  } catch (err) {
    console.warn('[Findings] Using mock service for categories:', err.message);
    return await mockFindingsService.getFindingCategories(doctor);
  }
}

/**
 * Get findings by category with pagination
 * @param {string} doctor - Doctor ID
 * @param {string} categoryId - Category ID
 * @param {Object} options - Pagination options
 * @returns {Promise<Object>} Findings object
 */
export async function getFindingsByCategory(doctor, categoryId, options = {}) {
  if (!doctor || !categoryId) return { success: false, error: 'Doctor ID and Category ID required' };

  try {
    // Try real API first, fall back to mock service
    const response = await axios.get(`/apiV1/findings/${doctor}/categories/${categoryId}/findings/`, {
      params: options
    });
    return response.data;
  } catch (err) {
    console.warn('[Findings] Using mock service for category findings:', err.message);
    return await mockFindingsService.getFindingsByCategory(doctor, categoryId, options);
  }
}

/**
 * Search findings (dedicated findings search)
 * @param {string} doctor - Doctor ID
 * @param {string} query - Search query
 * @returns {Promise<Object>} Search results
 */
export async function searchFindings(doctor, query) {
  if (!doctor || !query) return { success: false, error: 'Doctor ID and query required' };

  try {
    // Try real API first, fall back to mock service
    const response = await axios.get(`/apiV1/findings/${doctor}/search/`, {
      params: { query }
    });
    return response.data;
  } catch (err) {
    console.warn('[Findings] Using mock service for search:', err.message);
    return await mockFindingsService.searchFindings(doctor, query);
  }
}

/**
 * Log finding usage for tracking most used
 * @param {string} doctor - Doctor ID
 * @param {string} patientId - Patient ID
 * @param {string} findingId - Finding ID
 * @param {string} findingLabel - Finding label
 * @param {string} severity - Severity level
 * @returns {Promise<Object>} Log result
 */
export async function logFindingUsage(doctor, patientId, findingId, findingLabel, severity = null) {
  if (!doctor || !findingId) return { success: false, error: 'Doctor ID and Finding ID required' };

  try {
    // Try real API first, fall back to mock service
    const response = await axios.post(`/apiV1/findings/usage-log/`, {
      doctor,
      patient_id: patientId,
      finding_id: findingId,
      finding_label: findingLabel,
      severity
    });
    return response.data;
  } catch (err) {
    console.warn('[Findings] Using mock service for usage logging:', err.message);
    return await mockFindingsService.logFindingUsage(doctor, patientId, findingId, findingLabel, severity);
  }
}

// ─── Backend-Aligned Diagnosis Functions (Phase 1) ─────────────────────────────────────

/**
 * Get doctor's default diagnoses (replaces hardcoded DEFAULT_DIAGNOSIS)
 * @param {string} doctor - Doctor ID
 * @returns {Promise<Object>} Default diagnoses object
 */
export async function getDiagnosisDefaults(doctor) {
  if (!doctor) return { success: false, error: 'Doctor ID required' };

  try {
    const response = await axios.get(`/apiV1/diagnosis/${doctor}/defaults`);
    return response.data;
  } catch (err) {
    console.error('[Diagnosis] Error fetching diagnosis defaults:', err);
    throw err;
  }
}

/**
 * Get doctor's most used diagnoses
 * @param {string} doctor - Doctor ID
 * @returns {Promise<Object>} Most used diagnoses object
 */
export async function getMostUsedDiagnoses(doctor) {
  if (!doctor) return { success: false, error: 'Doctor ID required' };

  try {
    // Try real API first, fall back to mock service
    const response = await axios.get(`/apiV1/diagnosis/${doctor}/most-used/`);
    return response.data;
  } catch (err) {
    console.warn('[Diagnosis] Using mock service for most used:', err.message);
    return await mockDiagnosisService.getMostUsedDiagnoses(doctor);
  }
}

/**
 * Get diagnosis categories
 * @param {string} doctor - Doctor ID
 * @returns {Promise<Object>} Categories object
 */
export async function getDiagnosisCategories(doctor) {
  if (!doctor) return { success: false, error: 'Doctor ID required' };

  try {
    // Try real API first, fall back to mock service
    const response = await axios.get(`/apiV1/diagnosis/${doctor}/categories/`);
    return response.data;
  } catch (err) {
    console.warn('[Diagnosis] Using mock service for categories:', err.message);
    return await mockDiagnosisService.getDiagnosisCategories(doctor);
  }
}

/**
 * Get diagnoses by category with pagination
 * @param {string} doctor - Doctor ID
 * @param {string} categoryId - Category ID
 * @param {Object} options - Pagination options
 * @returns {Promise<Object>} Diagnoses object
 */
export async function getDiagnosesByCategory(doctor, categoryId, options = {}) {
  if (!doctor || !categoryId) return { success: false, error: 'Doctor ID and Category ID required' };

  try {
    const { limit = 20, offset = 0 } = options;
    const response = await axios.get(`/apiV1/diagnosis/${doctor}/categories/${categoryId}/diagnoses`, {
      params: { limit, offset }
    });
    return response.data;
  } catch (err) {
    console.error('[Diagnosis] Error fetching diagnoses by category:', err);
    throw err;
  }
}

/**
 * Search diagnoses (dedicated diagnosis search)
 * @param {string} doctor - Doctor ID
 * @param {string} query - Search query
 * @returns {Promise<Object>} Search results
 */
export async function searchDiagnoses(doctor, query) {
  if (!doctor || !query) return { success: false, error: 'Doctor ID and query required' };

  try {
    // Try real API first, fall back to mock service
    const response = await axios.get(`/apiV1/diagnosis/${doctor}/search/`, {
      params: { query }
    });
    return response.data;
  } catch (err) {
    console.warn('[Diagnosis] Using mock service for search:', err.message);
    return await mockDiagnosisService.searchDiagnoses(doctor, query);
  }
}

/**
 * Get doctor's diagnosis tag list (replacing localStorage)
 * @param {string} doctor - Doctor ID
 * @returns {Promise<Object>} Tag list object
 */
export async function getDiagnosisTagList(doctor) {
  if (!doctor) return { success: false, error: 'Doctor ID required' };

  try {
    const response = await axios.get(`/apiV1/diagnosis/${doctor}/tag-list`);
    return response.data;
  } catch (err) {
    console.error('[Diagnosis] Error fetching diagnosis tag list:', err);
    throw err;
  }
}

/**
 * Save doctor's diagnosis tag list
 * @param {string} doctor - Doctor ID
 * @param {Array} tagList - Tag list array
 * @returns {Promise<Object>} Save result
 */
export async function saveDiagnosisTagList(doctor, tagList) {
  if (!doctor) return { success: false, error: 'Doctor ID required' };

  try {
    const response = await axios.post(`/apiV1/diagnosis/${doctor}/tag-list/`, {
      tag_list: tagList
    });
    return response.data;
  } catch (err) {
    console.error('[Diagnosis] Error saving diagnosis tag list:', err);
    throw err;
  }
}

/**
 * Track diagnosis usage analytics
 * @param {string} doctorId - Doctor ID
 * @param {string} diagnosisId - Diagnosis ID that was used
 * @param {Object} usageData - Usage tracking data
 * @returns {Promise<Object>} Usage tracking response
 */
export async function trackDiagnosisUsage(doctorId, diagnosisId, usageData) {
  if (!doctorId || !diagnosisId) {
    return { success: false, error: 'Doctor ID and Diagnosis ID are required' };
  }

  try {
    const response = await axios.post(`/apiV1/diagnosis/${doctorId}/usage`, {
      diagnosis_id: diagnosisId,
      ...usageData
    });
    console.log(`[Diagnosis] Tracked usage for diagnosis ${diagnosisId}:`, response.data);
    return response.data;
  } catch (err) {
    console.error('[Diagnosis] Error tracking diagnosis usage:', err);
    throw err;
  }
}

/**
 * Log diagnosis usage for tracking most used
 * @param {string} doctor - Doctor ID
 * @param {string} patientId - Patient ID
 * @param {string} diagnosisId - Diagnosis ID
 * @param {string} diagnosisLabel - Diagnosis label
 * @param {string} icd10Code - ICD-10 code
 * @returns {Promise<Object>} Log result
 */
export async function logDiagnosisUsage(doctor, patientId, diagnosisId, diagnosisLabel, icd10Code = null) {
  if (!doctor || !diagnosisId) return { success: false, error: 'Doctor ID and Diagnosis ID required' };

  try {
    // Try real API first, fall back to mock service
    const response = await axios.post(`/apiV1/diagnosis/usage-log/`, {
      doctor,
      patient_id: patientId,
      diagnosis_id: diagnosisId,
      diagnosis_label: diagnosisLabel,
      icd10_code: icd10Code
    });
    return response.data;
  } catch (err) {
    console.warn('[Diagnosis] Using mock service for usage logging:', err.message);
    return await mockDiagnosisService.logDiagnosisUsage(doctor, patientId, diagnosisId, diagnosisLabel, icd10Code);
  }
}

// ─── Backend-Aligned Medicines Functions (Phase 1) ─────────────────────────────────────

/**
 * Get medicine types
 * @returns {Promise<Object>} Medicine types object
 */
export async function getMedicineTypes() {
  try {
    // Try real API first, fall back to mock service
    const response = await axios.get('/apiV1/medicines/types');
    return response.data;
  } catch (err) {
    console.warn('[Medicines] Using mock service for types:', err.message);
    return await mockMedicinesService.getMedicineTypes();
  }
}

/**
 * Get duration configuration
 * @returns {Promise<Object>} Duration config object
 */
export async function getDurationConfig() {
  try {
    // Try real API first, fall back to mock service
    const response = await axios.get('/apiV1/medicines/duration-config');
    return response.data;
  } catch (err) {
    console.warn('[Medicines] Using mock service for duration config:', err.message);
    return await mockMedicinesService.getDurationConfig();
  }
}

/**
 * Get medicine instructions (master + doctor custom)
 * @param {string} doctor - Doctor ID
 * @returns {Promise<Object>} Instructions object
 */
export async function getMedicineInstructions(doctor) {
  if (!doctor) return { success: false, error: 'Doctor ID required' };

  try {
    // Try real API first, fall back to mock service
    const response = await axios.get(`/apiV1/medicines/instructions`, {
      params: { doctor }
    });
    return response.data;
  } catch (err) {
    console.warn('[Medicines] Using mock service for instructions:', err.message);
    return await mockMedicinesService.getMedicineInstructions(doctor);
  }
}

/**
 * Get doctor's medicine column configuration
 * @param {string} doctor - Doctor ID
 * @returns {Promise<Object>} Column config object
 */
export async function getMedicineColumnConfig(doctor) {
  if (!doctor) return { success: false, error: 'Doctor ID required' };

  try {
    // Try real API first, fall back to mock service
    const response = await axios.get(`/apiV1/medicine-column-config/${doctor}/`);
    console.log(`[Medicines] Column config response for doctor ${doctor}:`, response.data);
    return response.data;
  } catch (err) {
    console.warn('[Medicines] Backend column config failed, using mock service:', err.message);
    return await mockMedicinesService.getMedicineColumnConfig(doctor);
  }
}

/**
 * Save doctor's medicine column configuration
 * @param {string} doctor - Doctor ID
 * @param {Array} columns - Column configuration array
 * @returns {Promise<Object>} Save result
 */
export async function saveMedicineColumnConfig(doctor, columns) {
  if (!doctor) return { success: false, error: 'Doctor ID required' };

  try {
    // Try real API first, fall back to mock service
    const response = await axios.post(`/apiV1/medicine-column-config/${doctor}/`, {
      columns
    });
    console.log(`[Medicines] Column config saved for doctor ${doctor}:`, response.data);
    return response.data;
  } catch (err) {
    console.warn('[Medicines] Backend save failed, using mock service:', err.message);
    return await mockMedicinesService.saveMedicineColumnConfig(doctor, columns);
  }
}

/**
 * Get complete doctor medicine settings
 * @param {string} doctor - Doctor ID
 * @returns {Promise<Object>} Complete settings object
 */
export async function getDoctorMedicineSettings(doctor) {
  if (!doctor) return { success: false, error: 'Doctor ID required' };

  try {
    // Try real API first, fall back to mock service
    const response = await axios.get(`/apiV1/doctor-medicine-setting/${doctor}/full-config`);
    return response.data;
  } catch (err) {
    console.warn('[Medicines] Using mock service for full settings:', err.message);
    return await mockMedicinesService.getDoctorMedicineSettings(doctor);
  }
}

/**
 * Enhanced medicine prediction
 * @param {string} doctor - Doctor ID
 * @param {Object} context - Prediction context (symptoms, diagnosis, patient)
 * @returns {Promise<Object>} Prediction result
 */
export async function predictMedicineUsage(doctor, context) {
  if (!doctor) return { success: false, error: 'Doctor ID required' };

  try {
    // Try real API first, fall back to mock service
    const response = await axios.post('/apiV1/medicines/predict-usage', {
      doctor,
      context
    });
    return response.data;
  } catch (err) {
    console.warn('[Medicines] Using mock service for prediction:', err.message);
    return await mockMedicinesService.predictMedicineUsage(doctor, context);
  }
}

// ─── Backend-Aligned Investigations Functions (Phase 1) ─────────────────────────────────────

/**
 * Get investigation master catalog
 * @returns {Promise<Object>} Investigation catalog object
 */
export async function getInvestigationMasterCatalog() {
  try {
    // Try real API first, fall back to mock service
    const response = await axios.get('/apiV1/investigations/master-catalog');
    return response.data;
  } catch (err) {
    console.warn('[Investigations] Using mock service for master catalog:', err.message);
    return await mockInvestigationsService.getInvestigationMasterCatalog();
  }
}

/**
 * Get investigation defaults
 * @param {string} doctor - Doctor ID
 * @returns {Promise<Object>} Investigation defaults object
 */
export async function getInvestigationDefaults(doctor) {
  if (!doctor) return { success: false, error: 'Doctor ID required' };

  try {
    // Try real API first, fall back to mock service
    const response = await axios.get(`/apiV1/investigations/${doctor}/defaults`);
    return response.data;
  } catch (err) {
    console.warn('[Investigations] Using mock service for defaults:', err.message);
    return await mockInvestigationsService.getInvestigationDefaults(doctor);
  }
}

/**
 * Get most used investigations
 * @param {string} doctor - Doctor ID
 * @returns {Promise<Object>} Most used investigations object
 */
export async function getMostUsedInvestigations(doctor) {
  if (!doctor) return { success: false, error: 'Doctor ID required' };

  try {
    // Try real API first, fall back to mock service
    const response = await axios.get(`/apiV1/investigations/${doctor}/most-used`);
    return response.data;
  } catch (err) {
    console.warn('[Investigations] Using mock service for most used:', err.message);
    return await mockInvestigationsService.getMostUsedInvestigations(doctor);
  }
}

/**
 * Get investigation categories
 * @returns {Promise<Object>} Investigation categories object
 */
export async function getInvestigationCategories() {
  try {
    // Try real API first, fall back to mock service
    const response = await axios.get('/apiV1/investigations/categories');
    return response.data;
  } catch (err) {
    console.warn('[Investigations] Using mock service for categories:', err.message);
    return await mockInvestigationsService.getInvestigationCategories();
  }
}

/**
 * Get investigations by category
 * @param {string} doctor - Doctor ID
 * @param {string} categoryId - Category ID
 * @param {Object} options - Query options (limit, offset)
 * @returns {Promise<Object>} Category investigations object
 */
export async function getInvestigationsByCategory(doctor, categoryId, options = {}) {
  if (!doctor) return { success: false, error: 'Doctor ID required' };

  try {
    // Try real API first, fall back to mock service
    const response = await axios.get(`/apiV1/investigations/${doctor}/category/${categoryId}`, {
      params: options
    });
    return response.data;
  } catch (err) {
    console.warn('[Investigations] Using mock service for category investigations:', err.message);
    return await mockInvestigationsService.getInvestigationsByCategory(doctor, categoryId, options);
  }
}

/**
 * Search investigations
 * @param {string} doctor - Doctor ID
 * @param {string} query - Search query
 * @param {Object} options - Query options (limit, offset)
 * @returns {Promise<Object>} Search results object
 */
export async function searchInvestigations(doctor, query, options = {}) {
  if (!doctor) return { success: false, error: 'Doctor ID required' };

  try {
    // Try real API first, fall back to mock service
    const response = await axios.get(`/apiV1/investigations/${doctor}/search`, {
      params: { query, ...options }
    });
    return response.data;
  } catch (err) {
    console.warn('[Investigations] Using mock service for search:', err.message);
    return await mockInvestigationsService.searchInvestigations(doctor, query, options);
  }
}

/**
 * Get patient investigation history
 * @param {string} patientId - Patient ID
 * @param {Object} options - Query options (limit, offset)
 * @returns {Promise<Object>} Patient history object
 */
export async function getPatientInvestigationHistory(patientId, options = {}) {
  if (!patientId) return { success: false, error: 'Patient ID required' };

  try {
    // Try real API first, fall back to mock service
    const response = await axios.get(`/apiV1/investigations/patient/${patientId}/history`, {
      params: options
    });
    return response.data;
  } catch (err) {
    console.warn('[Investigations] Using mock service for patient history:', err.message);
    return await mockInvestigationsService.getPatientInvestigationHistory(patientId, options);
  }
}

/**
 * Log investigation usage
 * @param {string} doctor - Doctor ID
 * @param {string} patientId - Patient ID
 * @param {string} investigationId - Investigation ID
 * @param {string} investigationName - Investigation name
 * @returns {Promise<Object>} Log result
 */
export async function logInvestigationUsage(doctor, patientId, investigationId, investigationName) {
  if (!doctor || !investigationId) return { success: false, error: 'Doctor ID and Investigation ID required' };

  try {
    // Try real API first, fall back to mock service
    const response = await axios.post('/apiV1/investigations/usage-log/', {
      doctor,
      patient_id: patientId,
      investigation_id: investigationId,
      investigation_name: investigationName
    });
    return response.data;
  } catch (err) {
    console.warn('[Investigations] Using mock service for usage logging:', err.message);
    return await mockInvestigationsService.logInvestigationUsage(doctor, patientId, investigationId, investigationName);
  }
}

/**
 * Save investigation results
 * @param {Object} investigationData - Investigation data
 * @returns {Promise<Object>} Save result
 */
export async function saveInvestigationResults(investigationData) {
  if (!investigationData.investigation_id) return { success: false, error: 'Investigation ID required' };

  try {
    // Try real API first, fall back to mock service
    const response = await axios.post('/apiV1/investigations/results/', investigationData);
    return response.data;
  } catch (err) {
    console.warn('[Investigations] Using mock service for saving results:', err.message);
    return await mockInvestigationsService.saveInvestigationResults(investigationData);
  }
}

// ===== FOLLOW-UP SERVICE FUNCTIONS =====

/**
 * Get follow-up options for a specific doctor
 * @param {string} doctorId - Doctor ID
 * @param {string} specialty - Doctor specialty (optional)
 * @returns {Promise<Object>} Follow-up options configuration
 */
export async function getFollowUpOptions(doctorId, specialty = 'general') {
  if (!doctorId) return { success: false, error: 'Doctor ID required' };

  try {
    // Use real backend API only - no mock fallback in production
    const response = await axios.get(`${FOLLOWUP_BASE}${doctorId}/options`);
    console.log(`[Follow-up] SUCCESS: Fetched options for doctor ${doctorId}:`, response.data);
    
    // Ensure the response has the expected structure
    if (response.data && response.data.success && response.data.data && response.data.data.options) {
      return response.data;
    } else {
      console.warn('[Follow-up] Backend response structure unexpected, using fallback:', response.data);
      // Return fallback data if backend response is malformed
      return {
        success: true,
        data: {
          doctor_id: doctorId,
          specialty: specialty,
          options: [
            { id: 1, days: 3, label: 'After 3 days' },
            { id: 2, days: 7, label: 'After 1 week' },
            { id: 3, days: 14, label: 'After 2 weeks' },
            { id: 4, days: 30, label: 'After 1 month' },
            { id: 5, days: 60, label: 'After 2 months' }
          ],
          allow_custom_date: true,
          min_custom_days: 1,
          max_custom_days: 365,
          default_selection: 2
        }
      };
    }
  } catch (err) {
    console.error('[Follow-up] Backend API failed, using fallback:', err.message);
    console.error('[Follow-up] Error details:', err.response?.data || err);
    // Return default follow-up options matching Figma design when backend fails
    return {
      success: true,
      data: {
        doctor_id: doctorId,
        specialty: specialty,
        options: [
          { id: 1, days: 3, label: 'After 3 days' },
          { id: 2, days: 7, label: 'After 1 week' },
          { id: 3, days: 14, label: 'After 2 weeks' },
          { id: 4, days: 30, label: 'After 1 month' },
          { id: 5, days: 60, label: 'After 2 months' }
        ],
        allow_custom_date: true,
        min_custom_days: 1,
        max_custom_days: 365,
        default_selection: 2
      }
    };
  }
}

/**
 * Create custom follow-up option for a doctor
 * @param {string} doctorId - Doctor ID
 * @param {Object} optionData - Option data
 * @returns {Promise<Object>} Created option
 */
export async function createFollowUpOption(doctorId, optionData) {
  if (!doctorId) return { success: false, error: 'Doctor ID required' };

  try {
    const response = await axios.post(`${FOLLOWUP_BASE}${doctorId}/options`, optionData);
    return response.data;
  } catch (err) {
    console.error('[Follow-up] Failed to create option:', err.message);
    return {
      success: false,
      error: err.response?.data?.detail || err.message || 'Failed to create follow-up option',
      data: null
    };
  }
}

/**
 * Update follow-up option for a doctor
 * @param {string} doctorId - Doctor ID
 * @param {string} optionId - Option ID
 * @param {Object} optionData - Updated option data
 * @returns {Promise<Object>} Updated option
 */
export async function updateFollowUpOption(doctorId, optionId, optionData) {
  if (!doctorId || !optionId) {
    return { success: false, error: 'Doctor ID and Option ID are required' };
  }

  try {
    const response = await axios.put(`${FOLLOWUP_BASE}${doctorId}/options/${optionId}`, optionData);
    return response.data;
  } catch (err) {
    console.error('[Follow-up] Failed to update option:', err.message);
    return {
      success: false,
      error: err.response?.data?.detail || err.message || 'Failed to update follow-up option',
      data: null
    };
  }
}

/**
 * Delete follow-up option for a doctor
 * @param {string} doctorId - Doctor ID
 * @param {string} optionId - Option ID
 * @returns {Promise<Object>} Delete result
 */
export async function deleteFollowUpOption(doctorId, optionId) {
  if (!doctorId || !optionId) return { success: false, error: 'Doctor ID and Option ID required' };

  try {
    const response = await axios.delete(`${FOLLOWUP_BASE}${doctorId}/options/${optionId}`);
    return response.data;
  } catch (err) {
    console.error('[Follow-up] Failed to delete option:', err.message);
    return {
      success: false,
      error: err.response?.data?.detail || err.message || 'Failed to delete follow-up option',
      data: null
    };
  }
}

/**
 * Get clinic timings and holidays
 * @param {string} clinicId - Clinic ID
 * @returns {Promise<Object>} Clinic timings data
 */
export async function getClinicTimings(clinicId = 1) {
  try {
    const response = await axios.get(`${CLINIC_TIMINGS_BASE}${clinicId}/timings`);
    console.log(`[Follow-up] Fetched clinic timings for clinic ${clinicId}:`, response.data);
    return response.data;
  } catch (err) {
    console.error('[Follow-up] Failed to fetch clinic timings:', err.message);
    return {
      success: false,
      error: err.response?.data?.detail || err.message || 'Failed to fetch clinic timings',
      data: null
    };
  }
}

/**
 * Validate follow-up date/option
 * @param {Object} validationData - Validation data
 * @returns {Promise<Object>} Validation result
 */
export async function validateFollowUp(validationData) {
  if (!validationData.clinic_id || !validationData.doctor_id) {
    return { success: false, error: 'Clinic ID and Doctor ID required' };
  }

  try {
    const response = await axios.post(`${FOLLOWUP_BASE}validate`, validationData);
    return response.data;
  } catch (err) {
    console.error('[Follow-up] Failed to validate follow-up:', err.message);
    return {
      success: false,
      error: err.response?.data?.detail || err.message || 'Failed to validate follow-up',
      data: null
    };
  }
}

/**
 * Get patient follow-up history
 * @param {string} patientId - Patient ID
 * @param {number} limit - Limit results
 * @param {number} offset - Offset for pagination
 * @returns {Promise<Object>} Patient follow-up history
 */
export async function getPatientFollowUpHistory(patientId, limit = 10, offset = 0) {
  if (!patientId) return { success: false, error: 'Patient ID required' };

  try {
    const response = await axios.get(`/apiV1/patient/${patientId}/followup-history`, {
      params: { limit, offset }
    });
    console.log(`[Follow-up] Fetched history for patient ${patientId}:`, response.data);
    return response.data;
  } catch (err) {
    console.error('[Follow-up] Failed to fetch patient history:', err.message);
    return {
      success: false,
      error: err.response?.data?.detail || err.message || 'Failed to fetch patient follow-up history',
      data: null
    };
  }
}

/**
 * Get specialty-specific follow-up defaults
 * @param {string} specialty - Specialty name
 * @returns {Promise<Object>} Specialty defaults
 */
export async function getSpecialtyDefaults(specialty) {
  if (!specialty) return { success: false, error: 'Specialty required' };

  try {
    const response = await axios.get(`${FOLLOWUP_BASE}specialty/${specialty}/defaults`);
    return response.data;
  } catch (err) {
    console.error('[Follow-up] Failed to fetch specialty defaults:', err.message);
    return {
      success: false,
      error: err.response?.data?.detail || err.message || 'Failed to fetch specialty defaults',
      data: null
    };
  }
}

// ===== ADVICE SERVICE FUNCTIONS =====

/**
 * Get advice instruction categories for a doctor
 * @param {string} doctorId - Doctor ID
 * @returns {Promise<Object>} Categories response
 */
export async function getAdviceCategories(doctorId) {
  if (!doctorId) return { success: false, error: 'Doctor ID required' };

  try {
    // Try real API first, fall back to mock service
    const response = await axios.get(`/apiV1/advice-instructions/${doctorId}/categories`);
    console.log(`[Advice] Fetched categories for doctor ${doctorId}:`, response.data);
    return response.data;
  } catch (err) {
    console.warn('[Advice] Using mock service for categories:', err.message);
    return await mockAdviceService.getAdviceCategories(doctorId);
  }
}

/**
 * Get unified advice instructions catalog (master + doctor custom)
 * @param {string} doctorId - Doctor ID
 * @returns {Promise<Object>} Unified catalog response
 */
export async function getAdviceInstructionsCatalog(doctorId) {
  if (!doctorId) return { success: false, error: 'Doctor ID required' };

  try {
    // Try real API first, fall back to mock service
    const response = await axios.get(`/apiV1/advice-instructions/${doctorId}/catalog`);
    console.log(`[Advice] Fetched catalog for doctor ${doctorId}:`, response.data);
    return response.data;
  } catch (err) {
    console.warn('[Advice] Using mock service for catalog:', err.message);
    return await mockAdviceService.getAdviceInstructionsCatalog(doctorId);
  }
}

/**
 * Search advice instructions across all categories
 * @param {string} doctorId - Doctor ID
 * @param {string} query - Search query
 * @param {string} categoryId - Optional category filter
 * @returns {Promise<Object>} Search results
 */
export async function searchAdviceInstructions(doctorId, query = '', categoryId = null) {
  if (!doctorId) return { success: false, error: 'Doctor ID required' };

  try {
    // Try real API first, fall back to mock service
    const response = await axios.get(`/apiV1/advice-instructions/${doctorId}/search`, {
      params: { query, category_id: categoryId }
    });
    console.log(`[Advice] Search results for query "${query}":`, response.data);
    return response.data;
  } catch (err) {
    console.warn('[Advice] Using mock service for search:', err.message);
    return await mockAdviceService.searchAdviceInstructions(doctorId, query, categoryId);
  }
}

/**
 * Create custom advice instruction
 * @param {string} doctorId - Doctor ID
 * @param {Object} adviceData - Advice data to create
 * @returns {Promise<Object>} Created advice response
 */
export async function createCustomAdvice(doctorId, adviceData) {
  if (!doctorId || !adviceData?.text) {
    return { success: false, error: 'Doctor ID and advice text are required' };
  }

  try {
    // Try real API first, fall back to mock service
    const response = await axios.post(`/apiV1/advice-instructions/${doctorId}/custom`, adviceData);
    console.log(`[Advice] Created custom advice:`, response.data);
    return response.data;
  } catch (err) {
    console.warn('[Advice] Using mock service for creating custom advice:', err.message);
    return await mockAdviceService.createCustomAdvice(doctorId, adviceData);
  }
}

/**
 * Update custom advice instruction
 * @param {string} doctorId - Doctor ID
 * @param {string} adviceId - Advice ID to update
 * @param {Object} adviceData - Updated advice data
 * @returns {Promise<Object>} Updated advice response
 */
export async function updateCustomAdvice(doctorId, adviceId, adviceData) {
  if (!doctorId || !adviceId) {
    return { success: false, error: 'Doctor ID and Advice ID are required' };
  }

  try {
    // Try real API first, fall back to mock service
    const response = await axios.put(`/apiV1/advice-instructions/${doctorId}/custom/${adviceId}`, adviceData);
    console.log(`[Advice] Updated custom advice ${adviceId}:`, response.data);
    return response.data;
  } catch (err) {
    console.warn('[Advice] Using mock service for updating custom advice:', err.message);
    return await mockAdviceService.updateCustomAdvice(doctorId, adviceId, adviceData);
  }
}

/**
 * Delete custom advice instruction
 * @param {string} doctorId - Doctor ID
 * @param {string} adviceId - Advice ID to delete
 * @returns {Promise<Object>} Delete response
 */
export async function deleteCustomAdvice(doctorId, adviceId) {
  if (!doctorId || !adviceId) {
    return { success: false, error: 'Doctor ID and Advice ID are required' };
  }

  try {
    // Try real API first, fall back to mock service
    const response = await axios.delete(`/apiV1/advice-instructions/${doctorId}/custom/${adviceId}`);
    console.log(`[Advice] Deleted custom advice ${adviceId}:`, response.data);
    return response.data;
  } catch (err) {
    console.warn('[Advice] Using mock service for deleting custom advice:', err.message);
    return await mockAdviceService.deleteCustomAdvice(doctorId, adviceId);
  }
}

/**
 * Get advice groups for a doctor
 * @param {string} doctorId - Doctor ID
 * @returns {Promise<Object>} Groups response
 */
export async function getAdviceGroups(doctorId) {
  if (!doctorId) return { success: false, error: 'Doctor ID required' };

  try {
    const response = await axios.get(`${ADVICE_GROUPS_BASE}`, { params: { doctor: doctorId } });
    console.log(`[Advice] Fetched groups for doctor ${doctorId}:`, response.data);
    return response.data;
  } catch (err) {
    console.warn('[Advice] Using mock service for groups:', err.message);
    return await mockAdviceService.getAdviceGroups(doctorId);
  }
}

/**
 * Create advice group
 * @param {string} doctorId - Doctor ID
 * @param {Object} groupData - Group data to create
 * @returns {Promise<Object>} Created group response
 */
export async function createAdviceGroupExtended(doctorId, groupData) {
  if (!doctorId || !groupData?.name) {
    return { success: false, error: 'Doctor ID and group name are required' };
  }

  try {
    const response = await axios.post(`${ADVICE_GROUPS_BASE}create/`, { ...groupData, doctor: doctorId });
    console.log(`[Advice] Created group:`, response.data);
    return response.data;
  } catch (err) {
    console.warn('[Advice] Using mock service for creating group:', err.message);
    return await mockAdviceService.createAdviceGroup(doctorId, groupData);
  }
}


/**
 * Update advice group
 * @param {string} doctorId - Doctor ID
 * @param {string} groupId - Group ID to update
 * @param {Object} groupData - Updated group data
 * @returns {Promise<Object>} Updated group response
 */
export async function updateAdviceGroup(doctorId, groupId, groupData) {
  if (!doctorId || !groupId) {
    return { success: false, error: 'Doctor ID and Group ID are required' };
  }

  try {
    // Try real API first, fall back to mock service
    const response = await axios.put(`/apiV1/advice-instructions/${doctorId}/groups/${groupId}`, groupData);
    console.log(`[Advice] Updated group ${groupId}:`, response.data);
    return response.data;
  } catch (err) {
    console.warn('[Advice] Using mock service for updating group:', err.message);
    return await mockAdviceService.updateAdviceGroup(doctorId, groupId, groupData);
  }
}

/**
 * Get patient advice history
 * @param {string} patientId - Patient ID
 * @param {number} limit - Limit results
 * @param {number} offset - Offset for pagination
 * @returns {Promise<Object>} Patient advice history
 */
export async function getPatientAdviceHistory(patientId, limit = 10, offset = 0) {
  if (!patientId) return { success: false, error: 'Patient ID required' };

  try {
    // Try real API first, fall back to mock service
    const response = await axios.get(`/apiV1/patient/${patientId}/advice-instructions-history`, {
      params: { limit, offset }
    });
    console.log(`[Advice] Fetched history for patient ${patientId}:`, response.data);
    return response.data;
  } catch (err) {
    console.warn('[Advice] Using mock service for patient history:', err.message);
    return await mockAdviceService.getPatientAdviceHistory(patientId, limit, offset);
  }
}

/**
 * Track advice usage analytics
 * @param {string} doctorId - Doctor ID
 * @param {string} adviceId - Advice ID that was used
 * @param {Object} usageData - Usage tracking data
 * @returns {Promise<Object>} Usage tracking response
 */
export async function trackAdviceUsage(doctorId, adviceId, usageData) {
  if (!doctorId || !adviceId) {
    return { success: false, error: 'Doctor ID and Advice ID are required' };
  }

  try {
    // Try real API first, fall back to mock service
    const response = await axios.post(`/apiV1/advice-instructions/${doctorId}/usage`, {
      advice_id: adviceId,
      ...usageData
    });
    console.log(`[Advice] Tracked usage for advice ${adviceId}:`, response.data);
    return response.data;
  } catch (err) {
    console.warn('[Advice] Using mock service for usage tracking:', err.message);
    return await mockAdviceService.trackAdviceUsage(doctorId, adviceId, usageData);
  }
}

// ===== DIAGNOSTIC TESTS SERVICE FUNCTIONS =====

/**
 * Get categorised diagnostic tests catalog for a doctor
 * @param {string} doctorId
 * @returns {Promise<Object>}
 */
export async function getDiagnosticTestsCatalog(doctorId) {
  if (!doctorId) return { success: false, error: 'Doctor ID required' };
  try {
    const response = await axios.get(`/apiV1/diagnostic-tests/${doctorId}/catalog`);
    return response.data;
  } catch (err) {
    console.warn('[DiagnosticTests] Backend catalog failed, using immediate fallback:', err.message);
    // Return immediate fallback data without delay
    return {
      success: true,
      data: {
        categories: [
          { id: 'routine', name: 'Routine Tests', icon: 'test-tube', display_order: 1, tests: [
            { id: 'test_001', category_id: 'routine', name: 'Complete blood count (CBC)', is_active: true, display_order: 1 },
            { id: 'test_002', category_id: 'routine', name: 'Urine routine', is_active: true, display_order: 2 },
            { id: 'test_003', category_id: 'routine', name: 'Blood glucose', is_active: true, display_order: 3 },
          ]},
          { id: 'cardiac', name: 'Cardiac Tests', icon: 'heart', display_order: 2, tests: [
            { id: 'test_005', category_id: 'cardiac', name: 'ECG', is_active: true, display_order: 1 },
            { id: 'test_006', category_id: 'cardiac', name: 'Echocardiography', is_active: true, display_order: 2 },
          ]},
          { id: 'imaging', name: 'Imaging Studies', icon: 'x-ray', display_order: 3, tests: [
            { id: 'test_009', category_id: 'imaging', name: 'X-ray - PA view of chest', is_active: true, display_order: 1 },
            { id: 'test_010', category_id: 'imaging', name: 'CT scan', is_active: true, display_order: 2 },
          ]},
        ],
        most_used: [
          { id: 'test_001', category_id: 'routine', name: 'Complete blood count (CBC)', is_active: true, display_order: 1, usage_count: 5 },
          { id: 'test_002', category_id: 'routine', name: 'Urine routine', is_active: true, display_order: 2, usage_count: 4 },
          { id: 'test_003', category_id: 'routine', name: 'Blood glucose', is_active: true, display_order: 3, usage_count: 3 },
        ],
        recent: [
          { id: 'test_001', category_id: 'routine', name: 'Complete blood count (CBC)', is_active: true, display_order: 1 },
          { id: 'test_002', category_id: 'routine', name: 'Urine routine', is_active: true, display_order: 2 },
        ]
      }
    };
  }
}

/**
 * Search diagnostic tests
 * @param {string} doctorId
 * @param {string} query
 * @param {string} [categoryId]
 * @param {number} [limit]
 * @returns {Promise<Object>}
 */
export async function searchDiagnosticTests(doctorId, query, categoryId = null, limit = 10) {
  if (!doctorId || !query) return { success: false, error: 'Doctor ID and query required' };
  try {
    const params = { query, limit };
    if (categoryId && categoryId !== 'all') params.category = categoryId;
    const response = await axios.get(`/apiV1/diagnostic-tests/${doctorId}/search`, { params });
    return response.data;
  } catch (err) {
    console.warn('[DiagnosticTests] Using mock search:', err.message);
    return await mockDiagnosticTestsService.searchDiagnosticTests(doctorId, query, categoryId, limit);
  }
}

/**
 * Add a custom diagnostic test for a doctor
 * @param {string} doctorId
 * @param {Object} testData - { name, category }
 * @returns {Promise<Object>}
 */
export async function createCustomDiagnosticTest(doctorId, testData) {
  if (!doctorId || !testData?.name) return { success: false, error: 'Doctor ID and test name required' };
  try {
    const response = await axios.post(`/apiV1/diagnostic-tests/${doctorId}/custom`, testData);
    return response.data;
  } catch (err) {
    console.warn('[DiagnosticTests] Using mock create custom:', err.message);
    return await mockDiagnosticTestsService.createCustomDiagnosticTest(doctorId, testData);
  }
}

/**
 * Get configurable test types for a doctor
 * @param {string} doctorId
 * @returns {Promise<Object>}
 */
export async function getDiagnosticTestTypes(doctorId) {
  if (!doctorId) return { success: false, error: 'Doctor ID required' };
  try {
    const response = await axios.get(`/apiV1/diagnostic-tests/${doctorId}/test-types`);
    return response.data;
  } catch (err) {
    console.warn('[DiagnosticTests] Backend test-types failed, using immediate fallback:', err.message);
    // Return immediate fallback data without delay
    return {
      success: true,
      data: {
        test_types: [
          { id: 'requested', name: 'Tests Requested', description: 'Tests requested during current visit', is_default: true, display_order: 1 },
          { id: 'next-visit', name: 'Test for next visit', description: 'Tests to be done in next follow-up', is_default: false, display_order: 2 },
          { id: 'routine-screening', name: 'Routine Screening', description: 'Annual/routine screening tests', is_default: false, display_order: 3 },
        ]
      }
    };
  }
}

/**
 * Get diagnostic test groups for a doctor
 * @param {string} doctorId
 * @returns {Promise<Object>}
 */
export async function getDiagnosticTestGroups(doctorId) {
  if (!doctorId) return { success: false, error: 'Doctor ID required' };
  try {
    const response = await axios.get(`/apiV1/diagnostic-tests/${doctorId}/groups`);
    return response.data;
  } catch (err) {
    console.warn('[DiagnosticTests] Backend groups failed, using immediate fallback:', err.message);
    // Return immediate fallback data without delay
    return {
      success: true,
      data: {
        groups: [
          { id: 'routine_group', name: 'Routine Tests', description: 'Common routine diagnostic tests', display_order: 1 },
          { id: 'cardiac_group', name: 'Cardiac Tests', description: 'Heart-related diagnostic tests', display_order: 2 },
          { id: 'imaging_group', name: 'Imaging Studies', description: 'Radiology and imaging tests', display_order: 3 },
        ]
      }
    };
  }
}

/**
 * Track diagnostic test usage analytics
 * @param {string} doctorId
 * @param {Object} usageData - { test_id, test_name, category, test_type, patient_id, appointment_id }
 * @returns {Promise<Object>}
 */
export async function trackDiagnosticTestUsage(doctorId, usageData) {
  if (!doctorId || !usageData?.test_id) return { success: false, error: 'Doctor ID and test_id required' };
  try {
    const response = await axios.post(`/apiV1/diagnostic-tests/${doctorId}/usage`, usageData);
    return response.data;
  } catch (err) {
    console.warn('[DiagnosticTests] Using mock usage tracking:', err.message);
    return await mockDiagnosticTestsService.trackDiagnosticTestUsage(doctorId, usageData);
  }
}

/**
 * Get patient diagnostic test history
 * @param {string} patientId
 * @param {number} [limit]
 * @param {number} [offset]
 * @returns {Promise<Object>}
 */
export async function getPatientDiagnosticHistory(patientId, limit = 20, offset = 0) {
  if (!patientId) return { success: false, error: 'Patient ID required' };
  try {
    const response = await axios.get(`/apiV1/patient/${patientId}/diagnostic-tests-history`, { params: { limit, offset } });
    return response.data;
  } catch (err) {
    console.warn('[DiagnosticTests] Using mock patient history:', err.message);
    return await mockDiagnosticTestsService.getPatientDiagnosticHistory(patientId, limit, offset);
  }
}

// ===== DEFAULT EXPORT =====
const complaintsService = {
  // Complaints
  getComplaints,
  getComplaintGroups,
  createComplaintGroup,
  updateComplaintGroup,
  deleteComplaintGroup,
  searchComplaints,
  logComplaintUsage,

  // Optimized Complaints APIs
  getComplaintDefaults,
  getMostUsedComplaints,
  getComplaintCategories,
  getComplaintsByCategory,
  trackComplaintUsage,

  // Findings
  getFindingDefaults,
  getMostUsedFindings,
  getFindingCategories,
  getFindingsByCategory,
  searchFindings,
  logFindingUsage,

  // Diagnosis
  getDiagnosisDefaults,
  getMostUsedDiagnoses,
  getDiagnosisCategories,
  getDiagnosesByCategory,
  searchDiagnoses,
  getDiagnosisTagList,
  saveDiagnosisTagList,
  trackDiagnosisUsage,
  logDiagnosisUsage,

  // Medicines
  getMedicineTypes,
  getDurationConfig,
  getMedicineInstructions,
  getMedicineColumnConfig,
  saveMedicineColumnConfig,
  getDoctorMedicineSettings,
  predictMedicineUsage,

  // Investigations
  getInvestigationMasterCatalog,
  getInvestigationDefaults,
  getMostUsedInvestigations,
  getInvestigationCategories,
  getInvestigationsByCategory,
  searchInvestigations,
  getPatientInvestigationHistory,
  logInvestigationUsage,
  saveInvestigationResults,

  // Follow-up
  getFollowUpOptions,
  createFollowUpOption,
  updateFollowUpOption,
  deleteFollowUpOption,
  getClinicTimings,
  validateFollowUp,
  getPatientFollowUpHistory,
  getSpecialtyDefaults,

  // Advice
  getAdviceCategories,
  getAdviceInstructionsCatalog,
  searchAdviceInstructions,
  createCustomAdvice,
  updateCustomAdvice,
  deleteCustomAdvice,
  getAdviceGroups,
  createAdviceGroupExtended,
  updateAdviceGroup,
  getPatientAdviceHistory,
  trackAdviceUsage,

  // Diagnostic Tests
  getDiagnosticTestsCatalog,
  searchDiagnosticTests,
  createCustomDiagnosticTest,
  getDiagnosticTestTypes,
  getDiagnosticTestGroups,
  trackDiagnosticTestUsage,
  getPatientDiagnosticHistory
};

export default complaintsService;
