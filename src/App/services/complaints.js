import axios from 'axios';

const COMPLAINTS_BASE = '/apiV1/complaints/';
const COMPLAINT_GROUPS_BASE = '/apiV1/complaint-groups/';

/**
 * Fetch all complaints for a doctor
 * @param {string} doctor - Doctor ID
 * @returns {Promise<Array>} Array of complaint objects
 */
export async function getComplaints(doctor) {
  if (!doctor) return [];
  try {
    const { data } = await axios.get(COMPLAINTS_BASE, { params: { doctor } });
    return Array.isArray(data) ? data : (data?.complaints || []);
  } catch (err) {
    console.error('Error fetching complaints:', err);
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
    const { data } = await axios.get(COMPLAINT_GROUPS_BASE, { params: { doctor } });
    return Array.isArray(data) ? data : (data?.groups || []);
  } catch (err) {
    console.error('Error fetching complaint groups:', err);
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
    const { data } = await axios.post(COMPLAINT_GROUPS_BASE, {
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
    return Array.isArray(data) ? data : (data?.groups || []);
  } catch (err) {
    console.error('Error saving custom complaint groups:', err);
    throw err;
  }
}
