import axios from 'axios';

const COMPLAINTS_BASE = '/apiV1/complaints/';
const COMPLAINT_GROUPS_BASE = '/apiV1/complaint-groups/';
const FINDING_GROUPS_BASE = '/apiV1/finding-groups/';
const DIAGNOSIS_GROUPS_BASE = '/apiV1/diagnosis-groups/';
const INVESTIGATION_GROUPS_BASE = '/apiV1/investigation-groups/';
const ADVICE_GROUPS_BASE = '/apiV1/advice-groups/';
const MEDICINE_GROUPS_BASE = '/apiV1/medicine-groups/';

/**
 * Fetch all complaints for a doctor
 * @param {string} doctor - Doctor ID
 * @returns {Promise<Array>} Array of complaint objects
 */
export async function getComplaints(doctor) {
  if (!doctor) return [];
  try {
    console.log(`[Complaints] Fetching for doctor: ${doctor}`);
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
    return groups;
  } catch (err) {
    console.error('Error fetching finding groups:', err);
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
    return groups;
  } catch (err) {
    console.error('Error fetching diagnosis groups:', err);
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
    return groups;
  } catch (err) {
    console.error('Error fetching investigation groups:', err);
    return [];
  }
}

/**
 * Fetch all advice groups for a doctor
 * @param {string} doctor - Doctor ID
 * @returns {Promise<Array>} Array of advice group objects
 */
export async function getAdviceGroups(doctor) {
  if (!doctor) return [];
  try {
    const { data } = await axios.get(ADVICE_GROUPS_BASE, { params: { doctor } });
    const groups = Array.isArray(data) ? data : (data?.groups || []);
    return groups;
  } catch (err) {
    console.error('Error fetching advice groups:', err);
    return [];
  }
}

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
    return Array.isArray(data) ? data : (data?.groups || []);
  } catch (err) {
    console.error('Error fetching medicine groups:', err);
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
