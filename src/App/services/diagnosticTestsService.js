import axios from 'axios';

/**
 * Diagnostic Tests Service
 * Handles diagnostic tests items from backend
 */

const DIAGNOSTIC_TESTS_BASE_URL = '/apiV1/diagnostic-tests';

/**
 * Create a new diagnostic test item
 * @param {string} doctorId - Doctor ID
 * @param {Object} itemData - Item data
 * @returns {Promise<Object>} Created item
 */
export const createDiagnosticTestItem = async (doctorId, itemData) => {
  try {
    const response = await axios.post(`${DIAGNOSTIC_TESTS_BASE_URL}/items/`, {
      doctor_id: doctorId,
      patient_id: itemData.patient_id,
      ...itemData
    });

    return {
      success: true,
      data: response.data
    };
  } catch (error) {
    console.warn('Failed to create diagnostic test item:', error?.response?.data || error?.message);
    return {
      success: false,
      error: error?.response?.data?.message || 'Failed to create diagnostic test item'
    };
  }
};
