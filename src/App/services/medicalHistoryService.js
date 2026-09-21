import axios from 'axios';

/**
 * Medical History Service
 * Handles medical history categories and items from backend
 */

const MEDICAL_HISTORY_BASE_URL = '/apiV1/medical-history';
let isMedicalHistoryItemsSupported = process.env.REACT_APP_ENABLE_MEDICAL_HISTORY_ITEMS === 'true';

/**
 * Get medical history meta information (lightweight)
 * @param {string} doctorId - Doctor ID
 * @returns {Promise<Object>} Medical history meta info
 */
export const getMedicalHistoryMeta = async (doctorId) => {
  try {
    const response = await axios.get(`${MEDICAL_HISTORY_BASE_URL}-config/${doctorId}/meta`);
    
    return response.data;
  } catch (error) {
    console.warn('Failed to fetch medical history meta:', error?.response?.data || error?.message);
    return null;
  }
};

/**
 * Get medical history most used items
 * @param {string} doctorId - Doctor ID
 * @returns {Promise<Object>} Most used medical history items
 */
export const getMedicalHistoryMostUsed = async (doctorId) => {
  try {
    const response = await axios.get(`${MEDICAL_HISTORY_BASE_URL}-config/${doctorId}/most-used`);
    
    return response.data;
  } catch (error) {
    console.warn('Failed to fetch medical history most used:', error?.response?.data || error?.message);
    return null;
  }
};

/**
 * Get medical history groups configuration
 * @param {string} doctorId - Doctor ID
 * @returns {Promise<Object>} Medical history groups
 */
export const getMedicalHistoryGroups = async (doctorId) => {
  try {
    const response = await axios.get(`${MEDICAL_HISTORY_BASE_URL}-config/${doctorId}/groups`);
    
    return response.data;
  } catch (error) {
    console.warn('Failed to fetch medical history groups:', error?.response?.data || error?.message);
    return null;
  }
};

/**
 * Get medical history categories only (lightweight)
 * @param {string} doctorId - Doctor ID
 * @returns {Promise<Object>} Medical history categories
 */
export const getMedicalHistoryCategories = async (doctorId) => {
  try {
    const response = await axios.get(`${MEDICAL_HISTORY_BASE_URL}-catalog/${doctorId}/categories`);
    
    return response.data;
  } catch (error) {
    console.warn('Failed to fetch medical history categories:', error?.response?.data || error?.message);
    return null;
  }
};

/**
 * Get chips for specific category (paginated)
 * @param {string} doctorId - Doctor ID
 * @param {string} categoryId - Category ID
 * @param {Object} options - Additional options (limit, offset)
 * @returns {Promise<Object>} Category chips
 */
export const getChipsForCategory = async (doctorId, categoryId, options = {}) => {
  try {
    const params = {
      limit: 20,
      offset: 0,
      ...options
    };
    
    const response = await axios.get(`${MEDICAL_HISTORY_BASE_URL}-catalog/${doctorId}/categories/${categoryId}/chips`, { params });
    
    return response.data;
  } catch (error) {
    console.warn('Failed to fetch category chips:', error?.response?.data || error?.message);
    return null;
  }
};

/**
 * Search medical history items
 * @param {string} doctorId - Doctor ID
 * @param {string} query - Search query
 * @param {Object} options - Additional options (limit_per_category, etc.)
 * @returns {Promise<Object>} Search results
 */
export const searchMedicalHistoryItems = async (doctorId, query, options = {}) => {
  if (!query || typeof query !== 'string' || query.trim().length < 2) {
    return { success: true, data: { results: [], results_by_category: {} }, results: [] };
  }

  try {
    const params = {
      doctor_id: doctorId,
      query: query.trim(),
      limit_per_category: 15,
      ...options
    };
    
    const response = await axios.post(`${MEDICAL_HISTORY_BASE_URL}/search/`, params);
    
    return response.data;
  } catch (error) {
    if (error?.response?.status === 400 || error?.response?.status === 404) {
      return { success: false, results: [] };
    }
    console.warn('Failed to search medical history items:', error?.response?.data || error?.message);
    return null;
  }
};

/**
 * Create a new medical history item
 * @param {string} doctorId - Doctor ID
 * @param {Object} itemData - Item data
 * @returns {Promise<Object>} Created item
 */
export const createMedicalHistoryItem = async (doctorId, itemData) => {
  if (!isMedicalHistoryItemsSupported) {
    return {
      success: true,
      data: {
        id: `custom-mh-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
        doctor_id: doctorId,
        ...itemData
      }
    };
  }

  try {
    const response = await axios.post(`${MEDICAL_HISTORY_BASE_URL}/items/`, {
      doctor_id: doctorId,
      patient_id: itemData.patient_id,
      ...itemData
    });

    return {
      success: true,
      data: response.data
    };
  } catch (error) {
    if (error?.response?.status === 404) {
      isMedicalHistoryItemsSupported = false;
      return {
        success: true,
        data: {
          id: `custom-mh-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
          doctor_id: doctorId,
          ...itemData
        }
      };
    }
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
  if (!isMedicalHistoryItemsSupported) {
    return {
      success: true,
      data: { id: itemId, ...itemData }
    };
  }

  try {
    const response = await axios.put(`${MEDICAL_HISTORY_BASE_URL}/items/${itemId}/`, itemData);
    
    return {
      success: true,
      data: response.data
    };
  } catch (error) {
    if (error?.response?.status === 404) {
      isMedicalHistoryItemsSupported = false;
      return {
        success: true,
        data: { id: itemId, ...itemData }
      };
    }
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
  if (!isMedicalHistoryItemsSupported) {
    return {
      success: true
    };
  }

  try {
    await axios.delete(`${MEDICAL_HISTORY_BASE_URL}/items/${itemId}/`);
    
    return {
      success: true
    };
  } catch (error) {
    if (error?.response?.status === 404) {
      // Item is not in database or was already removed
      return {
        success: true,
        notFound: true
      };
    }
    console.warn('Failed to delete medical history item:', error?.response?.data || error?.message);
    return {
      success: false,
      error: error?.response?.data?.message || 'Failed to delete medical history item'
    };
  }
};

// Default export for backward compatibility
const medicalHistoryService = {
  getConfig: getMedicalHistoryMeta, // Updated to use meta endpoint
  getMeta: getMedicalHistoryMeta,
  getMostUsed: getMedicalHistoryMostUsed,
  getGroups: getMedicalHistoryGroups,
  getCategories: getMedicalHistoryCategories,
  getChipsForCategory: getChipsForCategory,
  searchItems: searchMedicalHistoryItems,
  createItem: createMedicalHistoryItem,
  updateItem: updateMedicalHistoryItem,
  deleteItem: deleteMedicalHistoryItem
};

export default medicalHistoryService;
