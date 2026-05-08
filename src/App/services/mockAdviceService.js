/**
 * Mock Advice Service
 * Aligned with backend requirements from ADVICE_INSTRUCTIONS_BACKEND_REQUIREMENTS.md
 * Provides fallback functionality when backend APIs are not available
 */

// Mock data for advice instruction categories
const MOCK_ADVICE_CATEGORIES = [
  {
    id: 1,
    name: 'dietary',
    display_name: 'Dietary Advice',
    icon: 'apple',
    description: 'Nutrition and dietary recommendations',
    is_active: true,
    display_order: 1
  },
  {
    id: 2,
    name: 'lifestyle',
    display_name: 'Lifestyle Advice',
    icon: 'heart',
    description: 'Daily lifestyle and activity recommendations',
    is_active: true,
    display_order: 2
  },
  {
    id: 3,
    name: 'medication',
    display_name: 'Medication Instructions',
    icon: 'medicine',
    description: 'How to take prescribed medications',
    is_active: true,
    display_order: 3
  },
  {
    id: 4,
    name: 'precautions',
    display_name: 'Precautions',
    icon: 'warning',
    description: 'Safety precautions and warnings',
    is_active: true,
    display_order: 4
  },
  {
    id: 5,
    name: 'followup',
    display_name: 'Follow-up Instructions',
    icon: 'calendar',
    description: 'Follow-up care instructions',
    is_active: true,
    display_order: 5
  }
];

// Mock data for advice instructions master catalog
const MOCK_INSTRUCTIONS_MASTER = [
  {
    id: 'avoid_cold_water',
    category_id: 1,
    text: 'Avoid cold water',
    code: 'avoid_cold_water',
    label: 'Avoid Cold Water',
    icon: 'snowflake',
    is_active: true,
    display_order: 1,
    description: 'Avoid drinking cold water as it may worsen condition'
  },
  {
    id: 'take_with_meals',
    category_id: 1,
    text: 'Take with meals',
    code: 'take_with_meals',
    label: 'Take With Meals',
    icon: 'utensils',
    is_active: true,
    display_order: 2,
    description: 'Take medication after meals for better absorption'
  },
  {
    id: 'regular_exercise',
    category_id: 2,
    text: 'Exercise regularly',
    code: 'regular_exercise',
    label: 'Exercise Regularly',
    icon: 'running',
    is_active: true,
    display_order: 3,
    description: 'Regular physical activity for health maintenance'
  },
  {
    id: 'adequate_sleep',
    category_id: 2,
    text: 'Get adequate sleep',
    code: 'adequate_sleep',
    label: 'Adequate Sleep',
    icon: 'moon',
    is_active: true,
    display_order: 4,
    description: '7-8 hours of quality sleep recommended'
  },
  {
    id: 'take_before_food',
    category_id: 3,
    text: 'Take 30 minutes before food',
    code: 'take_before_food',
    label: '30 Minutes Before Food',
    icon: 'clock',
    is_active: true,
    display_order: 5,
    description: 'Take medication 30 minutes before meals'
  },
  {
    id: 'take_with_food',
    category_id: 3,
    text: 'Take with food',
    code: 'take_with_food',
    label: 'Take With Food',
    icon: 'restaurant',
    is_active: true,
    display_order: 6,
    description: 'Take medication with meals for better absorption'
  },
  {
    id: 'with_water',
    category_id: 3,
    text: 'Take with plenty of water',
    code: 'with_water',
    label: 'With Plenty of Water',
    icon: 'glass',
    is_active: true,
    display_order: 7,
    description: 'Ensure adequate hydration with medication'
  }
];

// Mock data for doctor custom advice instructions
const MOCK_DOCTOR_CUSTOM_ADVICE = {
  "789": [
    {
      id: "cardio_before_meal",
      category_id: 3,
      text: "30 minutes before meal",
      code: "cardio_before_meal",
      label: "30 minutes before meal",
      icon: "clock",
      is_active: true,
      display_order: 100
    },
    {
      id: "cardio_with_food",
      category_id: 3,
      text: "With breakfast",
      code: "cardio_with_food",
      label: "With breakfast",
      icon: "breakfast",
      is_active: true,
      display_order: 101
    }
  ]
};

// Mock data for advice groups
const MOCK_ADVICE_GROUPS = [
  {
    id: 1,
    name: 'General Advice',
    description: 'Common advice for all patients',
    created_at: '2024-01-01T00:00:00Z',
    is_active: true
  },
  {
    id: 2,
    name: 'Cardiac Advice',
    description: 'Heart-related advice and precautions',
    created_at: '2024-01-15T00:00:00Z',
    is_active: true
  },
  {
    id: 3,
    name: 'Diabetic Advice',
    description: 'Diabetes management advice',
    created_at: '2024-02-01T00:00:00Z',
    is_active: true
  }
];

// Mock data for patient advice history
const MOCK_PATIENT_ADVICE_HISTORY = [
  {
    id: 1,
    patient_id: 'PATIENT001',
    doctor_id: 789,
    advice_date: '2024-05-01',
    advice_items: [
      {
        text: 'Avoid cold water',
        category: 'dietary',
        category_id: 1
      },
      {
        text: 'Take with meals',
        category: 'medication',
        category_id: 3
      }
    ],
    notes: 'Patient advised to increase water intake at room temperature',
    created_at: '2024-05-01T10:30:00Z'
  },
  {
    id: 2,
    patient_id: 'PATIENT001',
    doctor_id: 789,
    advice_date: '2024-04-15',
    advice_items: [
      {
        text: 'Exercise regularly',
        category: 'lifestyle',
        category_id: 2
      }
    ],
    notes: 'Patient started morning walks',
    created_at: '2024-04-15T09:15:00Z'
  }
];

const MOCK_DELAY = 500; // Simulate network delay

/**
 * Get advice instruction categories for a doctor
 * @param {string} doctorId - Doctor ID
 * @returns {Promise<Object>} Categories response
 */
export async function getAdviceCategories(doctorId) {
  if (!doctorId) return { success: false, error: 'Doctor ID required' };
  
  await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
  
  return {
    success: true,
    data: {
      categories: MOCK_ADVICE_CATEGORIES.filter(cat => cat.is_active),
      count: MOCK_ADVICE_CATEGORIES.filter(cat => cat.is_active).length
    }
  };
}

/**
 * Get unified advice instructions catalog (master + doctor custom)
 * @param {string} doctorId - Doctor ID
 * @returns {Promise<Object>} Unified catalog response
 */
export async function getAdviceInstructionsCatalog(doctorId) {
  if (!doctorId) return { success: false, error: 'Doctor ID required' };
  
  await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
  
  const masterInstructions = MOCK_INSTRUCTIONS_MASTER.filter(inst => inst.is_active);
  const customInstructions = MOCK_DOCTOR_CUSTOM_ADVICE[doctorId] || [];
  
  return {
    success: true,
    data: {
      categories: MOCK_ADVICE_CATEGORIES.filter(cat => cat.is_active),
      recent_items: masterInstructions.slice(0, 5), // Most recent 5 items
      most_used: masterInstructions.slice(0, 10), // Top 10 most used
      doctor_custom: customInstructions,
      master_instructions: masterInstructions
    }
  };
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
  
  await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
  
  let filteredInstructions = MOCK_INSTRUCTIONS_MASTER.filter(inst => inst.is_active);
  
  // Apply category filter
  if (categoryId) {
    filteredInstructions = filteredInstructions.filter(inst => inst.category_id === parseInt(categoryId));
  }
  
  // Apply text search
  if (query) {
    const searchLower = query.toLowerCase();
    filteredInstructions = filteredInstructions.filter(inst => 
      inst.text.toLowerCase().includes(searchLower) ||
      inst.label.toLowerCase().includes(searchLower) ||
      inst.code.toLowerCase().includes(searchLower)
    );
  }
  
  return {
    success: true,
    data: {
      results: filteredInstructions.slice(0, 20), // Limit to 20 results
      total: filteredInstructions.length,
      query: query,
      category_id: categoryId
    }
  };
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
  
  await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
  
  const newAdvice = {
    id: `custom_${Date.now()}`,
    category_id: adviceData.category_id || 1,
    text: adviceData.text,
    code: adviceData.code || adviceData.text.toLowerCase().replace(/\s+/g, '_'),
    label: adviceData.text,
    icon: adviceData.icon || 'plus',
    is_active: true,
    display_order: 999, // Custom items go last
    doctor_id: doctorId,
    created_at: new Date().toISOString()
  };
  
  // Add to mock custom data
  if (!MOCK_DOCTOR_CUSTOM_ADVICE[doctorId]) {
    MOCK_DOCTOR_CUSTOM_ADVICE[doctorId] = [];
  }
  MOCK_DOCTOR_CUSTOM_ADVICE[doctorId].push(newAdvice);
  
  return {
    success: true,
    data: newAdvice
  };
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
  
  await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
  
  const doctorCustom = MOCK_DOCTOR_CUSTOM_ADVICE[doctorId] || [];
  const adviceIndex = doctorCustom.findIndex(item => item.id === adviceId);
  
  if (adviceIndex === -1) {
    return { success: false, error: 'Advice not found' };
  }
  
  // Update the advice
  doctorCustom[adviceIndex] = {
    ...doctorCustom[adviceIndex],
    ...adviceData,
    updated_at: new Date().toISOString()
  };
  
  return {
    success: true,
    data: doctorCustom[adviceIndex]
  };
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
  
  await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
  
  const doctorCustom = MOCK_DOCTOR_CUSTOM_ADVICE[doctorId] || [];
  const adviceIndex = doctorCustom.findIndex(item => item.id === adviceId);
  
  if (adviceIndex === -1) {
    return { success: false, error: 'Advice not found' };
  }
  
  // Remove the advice
  doctorCustom.splice(adviceIndex, 1);
  
  return {
    success: true,
    data: { deleted: true }
  };
}

/**
 * Get advice groups for a doctor
 * @param {string} doctorId - Doctor ID
 * @returns {Promise<Object>} Groups response
 */
export async function getAdviceGroups(doctorId) {
  if (!doctorId) return { success: false, error: 'Doctor ID required' };
  
  await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
  
  return {
    success: true,
    data: {
      groups: MOCK_ADVICE_GROUPS.filter(group => group.is_active)
    }
  };
}

/**
 * Create advice group
 * @param {string} doctorId - Doctor ID
 * @param {Object} groupData - Group data to create
 * @returns {Promise<Object>} Created group response
 */
export async function createAdviceGroup(doctorId, groupData) {
  if (!doctorId || !groupData?.name) {
    return { success: false, error: 'Doctor ID and group name are required' };
  }
  
  await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
  
  const newGroup = {
    id: `group_${Date.now()}`,
    name: groupData.name,
    description: groupData.description || '',
    doctor_id: doctorId,
    created_at: new Date().toISOString(),
    is_active: true
  };
  
  MOCK_ADVICE_GROUPS.push(newGroup);
  
  return {
    success: true,
    data: newGroup
  };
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
  
  await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
  
  const groupIndex = MOCK_ADVICE_GROUPS.findIndex(group => group.id === groupId);
  
  if (groupIndex === -1) {
    return { success: false, error: 'Group not found' };
  }
  
  // Update the group
  MOCK_ADVICE_GROUPS[groupIndex] = {
    ...MOCK_ADVICE_GROUPS[groupIndex],
    ...groupData,
    updated_at: new Date().toISOString()
  };
  
  return {
    success: true,
    data: MOCK_ADVICE_GROUPS[groupIndex]
  };
}

/**
 * Delete advice group
 * @param {string} doctorId - Doctor ID
 * @param {string} groupId - Group ID to delete
 * @returns {Promise<Object>} Delete response
 */
export async function deleteAdviceGroup(doctorId, groupId) {
  if (!doctorId || !groupId) {
    return { success: false, error: 'Doctor ID and Group ID are required' };
  }
  
  await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
  
  const groupIndex = MOCK_ADVICE_GROUPS.findIndex(group => group.id === groupId);
  
  if (groupIndex === -1) {
    return { success: false, error: 'Group not found' };
  }
  
  // Remove the group
  MOCK_ADVICE_GROUPS.splice(groupIndex, 1);
  
  return {
    success: true,
    data: { deleted: true }
  };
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
  
  await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
  
  const patientHistory = MOCK_PATIENT_ADVICE_HISTORY.filter(
    item => item.patient_id === patientId
  );
  
  const paginatedHistory = patientHistory.slice(offset, offset + limit);
  
  return {
    success: true,
    data: {
      advice_history: paginatedHistory,
      total: patientHistory.length,
      limit: limit,
      offset: offset
    }
  };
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
  
  await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
  
  console.log(`[Advice] Tracked usage for advice ${adviceId} by doctor ${doctorId}:`, usageData);
  
  return {
    success: true,
    data: {
      tracked: true,
      advice_id: adviceId,
      doctor_id: doctorId,
      ...usageData
    }
  };
}
