import axios from 'axios';

/**
 * Medical History Service
 * Handles medical history categories and items from backend
 */

const MEDICAL_HISTORY_BASE_URL = '/apiV1/medical-history';

/**
 * Get medical history configuration for a doctor
 * @param {string} doctorId - Doctor ID
 * @returns {Promise<Object>} Medical history configuration
 */
export const getMedicalHistoryConfig = async (doctorId) => {
  try {
    const response = await axios.get(`${MEDICAL_HISTORY_BASE_URL}/config/`, {
      params: { doctor_id: doctorId }
    });
    
    return {
      success: true,
      data: response.data
    };
  } catch (error) {
    console.warn('Failed to fetch medical history config:', error?.response?.data || error?.message);
    return {
      success: false,
      error: error?.response?.data?.message || 'Failed to fetch medical history configuration'
    };
  }
};

/**
 * Get all medical history categories and items
 * @param {string} doctorId - Doctor ID
 * @returns {Promise<Object>} Medical history categories and items
 */
export const getAllMedicalHistoryItems = async (doctorId) => {
  try {
    const response = await axios.get(`${MEDICAL_HISTORY_BASE_URL}/items/`, {
      params: { doctor_id: doctorId }
    });
    
    return {
      success: true,
      data: response.data
    };
  } catch (error) {
    console.warn('Failed to fetch medical history items:', error?.response?.data || error?.message);
    return {
      success: false,
      error: error?.response?.data?.message || 'Failed to fetch medical history items'
    };
  }
};

/**
 * Search medical history items
 * @param {string} doctorId - Doctor ID
 * @param {string} query - Search query
 * @param {Object} options - Additional options (limit, offset, etc.)
 * @returns {Promise<Object>} Search results
 */
export const searchMedicalHistoryItems = async (doctorId, query, options = {}) => {
  try {
    const params = {
      doctor_id: doctorId,
      q: query,
      ...options
    };
    
    const response = await axios.get(`${MEDICAL_HISTORY_BASE_URL}/search/`, { params });
    
    return {
      success: true,
      data: response.data
    };
  } catch (error) {
    console.warn('Failed to search medical history items:', error?.response?.data || error?.message);
    return {
      success: false,
      error: error?.response?.data?.message || 'Failed to search medical history items'
    };
  }
};

/**
 * Create a new medical history category
 * @param {string} doctorId - Doctor ID
 * @param {Object} categoryData - Category data
 * @returns {Promise<Object>} Created category
 */
export const createMedicalHistoryCategory = async (doctorId, categoryData) => {
  try {
    const response = await axios.post(`${MEDICAL_HISTORY_BASE_URL}/categories/`, {
      doctor_id: doctorId,
      ...categoryData
    });
    
    return {
      success: true,
      data: response.data
    };
  } catch (error) {
    console.warn('Failed to create medical history category:', error?.response?.data || error?.message);
    return {
      success: false,
      error: error?.response?.data?.message || 'Failed to create medical history category'
    };
  }
};

/**
 * Create a new medical history item
 * @param {string} doctorId - Doctor ID
 * @param {Object} itemData - Item data
 * @returns {Promise<Object>} Created item
 */
export const createMedicalHistoryItem = async (doctorId, itemData) => {
  try {
    const response = await axios.post(`${MEDICAL_HISTORY_BASE_URL}/items/`, {
      doctor_id: doctorId,
      ...itemData
    });
    
    return {
      success: true,
      data: response.data
    };
  } catch (error) {
    console.warn('Failed to create medical history item:', error?.response?.data || error?.message);
    return {
      success: false,
      error: error?.response?.data?.message || 'Failed to create medical history item'
    };
  }
};

/**
 * Update medical history item
 * @param {string} itemId - Item ID
 * @param {Object} itemData - Updated item data
 * @returns {Promise<Object>} Updated item
 */
export const updateMedicalHistoryItem = async (itemId, itemData) => {
  try {
    const response = await axios.put(`${MEDICAL_HISTORY_BASE_URL}/items/${itemId}/`, itemData);
    
    return {
      success: true,
      data: response.data
    };
  } catch (error) {
    console.warn('Failed to update medical history item:', error?.response?.data || error?.message);
    return {
      success: false,
      error: error?.response?.data?.message || 'Failed to update medical history item'
    };
  }
};

/**
 * Delete medical history item
 * @param {string} itemId - Item ID
 * @returns {Promise<Object>} Delete response
 */
export const deleteMedicalHistoryItem = async (itemId) => {
  try {
    await axios.delete(`${MEDICAL_HISTORY_BASE_URL}/items/${itemId}/`);
    
    return {
      success: true
    };
  } catch (error) {
    console.warn('Failed to delete medical history item:', error?.response?.data || error?.message);
    return {
      success: false,
      error: error?.response?.data?.message || 'Failed to delete medical history item'
    };
  }
};

// Default export for backward compatibility
const medicalHistoryService = {
  getConfig: getMedicalHistoryConfig,
  getAllItems: getAllMedicalHistoryItems,
  searchItems: searchMedicalHistoryItems,
  createCategory: createMedicalHistoryCategory,
  createItem: createMedicalHistoryItem,
  updateItem: updateMedicalHistoryItem,
  deleteItem: deleteMedicalHistoryItem
};

export default medicalHistoryService;
